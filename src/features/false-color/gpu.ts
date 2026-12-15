import type { Lut } from './mapping'

// Upload and read back in the same row order. The intermediate framebuffer is never displayed.
export function gpu(image: ImageData, lut: Lut) {
  const canvas = document.createElement('canvas')
  const { width, height } = image
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, alpha: false })
  if (!gl) return null
  try {
    if (
      gl.getParameter(gl.MAX_3D_TEXTURE_SIZE) < lut.size ||
      gl.getParameter(gl.MAX_TEXTURE_SIZE) < Math.max(width, height)
    )
      throw Error('size')
    canvas.width = width
    canvas.height = height
    if (gl.drawingBufferWidth !== width || gl.drawingBufferHeight !== height) throw Error('buffer')
    gl.viewport(0, 0, width, height)
    gl.disable(gl.DITHER)
    const program = gl.createProgram()!
    for (const [type, source] of [
      [
        gl.VERTEX_SHADER,
        `#version 300 es
      void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`,
      ],
      [
        gl.FRAGMENT_SHADER,
        `#version 300 es
      precision highp float;
      uniform highp sampler2D photo;
      uniform highp sampler3D grid;
      out vec4 color;
      void main(){
        vec3 rgb=texelFetch(photo,ivec2(gl_FragCoord.xy),0).rgb;
        float n=float(textureSize(grid,0).x);
        color=texture(grid,(rgb*(n-1.)+0.5)/n);
      }`,
      ],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('shader')
    gl.useProgram(program)
    for (const [unit, target, name] of [
      [0, gl.TEXTURE_2D, 'photo'],
      [1, gl.TEXTURE_3D, 'grid'],
    ] as const) {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(target, gl.createTexture())
      gl.uniform1i(gl.getUniformLocation(program, name), unit)
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R])
        gl.texParameteri(target, axis, gl.CLAMP_TO_EDGE)
    }
    gl.activeTexture(gl.TEXTURE0)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      width,
      height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array(image.data.buffer),
    )
    gl.activeTexture(gl.TEXTURE1)
    gl.texImage3D(
      gl.TEXTURE_3D,
      0,
      gl.RGBA8,
      lut.size,
      lut.size,
      lut.size,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      lut.bytes,
    )
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    const result = new ImageData(width, height)
    gl.readPixels(
      0,
      0,
      width,
      height,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array(result.data.buffer),
    )
    if (gl.getError() !== gl.NO_ERROR || gl.isContextLost()) throw Error('gpu')
    return result
  } finally {
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    canvas.width = canvas.height = 1
  }
}
