import { classic, luminance, smooth, tones, type Lut, type RangeOptions } from './mapping'
let values: Uint8Array | undefined, blur: Uint8Array | undefined
let width = 0
self.onmessage = ({
  data,
}: {
  data: { image?: ImageData; options: RangeOptions | Lut; id: number }
}) => {
  const { image, options, id } = data
  if (image) {
    width = image.width
    values = blur = undefined
  }
  let pixels: Uint8ClampedArray<ArrayBuffer>
  if ('size' in options) pixels = classic(image!.data, options)
  else {
    values ??= tones(image!.data)
    if (options.contour) blur ??= smooth(values, width)
    pixels = luminance(values, width, options, blur)
  }
  self.postMessage({ id, pixels }, { transfer: [pixels.buffer] })
}
