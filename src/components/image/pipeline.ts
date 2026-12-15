export function fit(width: number, height: number, limit: number) {
  const scale = Math.min(1, limit / Math.max(width, height))
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

// Inspect common JPEG frames before asking the browser to allocate decoded pixels.
function frame(d: DataView) {
  if (d.byteLength < 4 || d.getUint16(0) !== 0xffd8) return
  let swap = false
  for (let i = 2; i + 9 < d.byteLength && d.getUint8(i) === 255;) {
    const marker = d.getUint8(i + 1),
      length = d.getUint16(i + 2)
    if (marker >= 192 && marker <= 194)
      return { width: d.getUint16(i + (swap ? 5 : 7)), height: d.getUint16(i + (swap ? 7 : 5)) }
    if (
      marker === 225 &&
      length >= 16 &&
      i + 2 + length <= d.byteLength &&
      d.getUint32(i + 4) === 0x45786966
    ) {
      const base = i + 10,
        little = d.getUint16(base) === 0x4949,
        dir = base + d.getUint32(base + 4, little),
        end = i + length + 2
      if (dir + 2 <= end) {
        const count = d.getUint16(dir, little)
        for (let p = dir + 2; p + 12 <= end && p < dir + 2 + count * 12; p += 12) {
          if (d.getUint16(p, little) === 274) swap = d.getUint16(p + 8, little) >= 5
        }
      }
    }
    if (marker === 218 || length < 2) return
    i += length + 2
  }
}
export class ImageSizeError extends Error {}

function conservativeDecodeBudget() {
  // Keep the lower guard on iPhone/iPad, including Safari's desktop-style iPad UA.
  return /iP(?:hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    ? 50_000_000
    : 110_000_000
}

export async function decode(file: Blob, limit: number, signal: AbortSignal) {
  const header = new DataView(await file.slice(0, 1024 * 1024).arrayBuffer())
  const dimensions = frame(header)
  const pixels = dimensions
    ? dimensions.width * dimensions.height
    : header.byteLength >= 24 && header.getUint32(0) === 0x89504e47
      ? header.getUint32(16) * header.getUint32(20)
      : 0
  signal.throwIfAborted()
  let source: ImageBitmap | HTMLImageElement | undefined,
    url = ''
  const canvas = document.createElement('canvas')
  try {
    if (pixels > conservativeDecodeBudget())
      throw new ImageSizeError('Image exceeds the decode budget')
    if (dimensions && typeof createImageBitmap === 'function') {
      const { width, height } = fit(dimensions.width, dimensions.height, limit)
      source = await createImageBitmap(file, {
        imageOrientation: 'from-image',
        resizeWidth: width,
        resizeHeight: height,
        resizeQuality: 'high',
      })
    } else {
      source = new Image()
      url = URL.createObjectURL(file)
      source.src = url
      await source.decode()
    }
    signal.throwIfAborted()
    const { width, height } = fit(source.width, source.height, limit)
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d', { colorSpace: 'srgb', alpha: false })!
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(source, 0, 0, width, height)
    if (ctx.isContextLost?.()) throw Error('canvas')
    return ctx.getImageData(0, 0, width, height)
  } finally {
    if (source instanceof HTMLImageElement) source.removeAttribute('src')
    else source?.close()
    if (url) URL.revokeObjectURL(url)
    canvas.width = canvas.height = 1
  }
}
