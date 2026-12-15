export type Legend = { colors: string[]; left: string; right: string; title: string }
export async function encode(image: ImageData, name: string, type: string, legend?: Legend) {
  const canvas = document.createElement('canvas')
  const w = (canvas.width = Math.max(image.width, 320)),
    y = image.height
  const font = Math.max(12, Math.round(w / 65)),
    line = Math.ceil(font * 1.6)
  canvas.height = y + line * (legend ? 5 : 2)
  const ctx = canvas.getContext('2d')!
  try {
    ctx.fillStyle = '#171719'
    ctx.fillRect(0, 0, w, canvas.height)
    ctx.putImageData(image, Math.floor((w - image.width) / 2), 0)
    ctx.font = `${font}px system-ui`
    ctx.fillStyle = 'white'
    ctx.fillText('Sinyuk Shortcuts', font, canvas.height - line * 0.75)
    if (legend) {
      ctx.fillText(legend.title, font, y + line, w - 2 * font)
      const dx = (w - 2 * font) / legend.colors.length
      legend.colors.forEach((color, i) => {
        ctx.fillStyle = color
        ctx.fillRect(font + Math.floor(i * dx), y + line * 1.4, Math.ceil(dx), line * 0.75)
      })
      ctx.fillStyle = 'white'
      ctx.fillText(legend.left, font, y + line * 3)
      ctx.textAlign = 'right'
      ctx.fillText(legend.right, w - font, y + line * 3)
    }
    if (ctx.isContextLost?.()) throw Error('canvas')
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(Error('encode'))), type, 0.92),
    )
    if (blob.type !== type || !blob.size) throw Error('encode')
    return new File([blob], `${name}.${blob.type === 'image/png' ? 'png' : 'jpg'}`, {
      type: blob.type,
    })
  } finally {
    canvas.width = canvas.height = 1
  }
}
export function download(file: File) {
  const a = document.createElement('a'),
    url = URL.createObjectURL(file)
  a.href = url
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
export function shareable(file: File) {
  try {
    return !!navigator.share && !!navigator.canShare?.({ files: [file] })
  } catch {
    return false
  }
}
