export type Lut = { size: number; bytes: Uint8Array }
export type RangeOptions = { low: number; high: number; step: number; contour: boolean }
export type RGB = [number, number, number]

// R is the innermost axis. At the final node use the preceding cell with weight 1.
export function sample(
  { size: n, bytes: d }: Lut,
  r: number,
  g: number,
  b: number,
  out: Uint8ClampedArray,
  i: number,
) {
  const k = (n - 1) / 255,
    row = n * 4,
    plane = n * row
  const x = Math.min(n - 2, Math.floor(r * k)),
    y = Math.min(n - 2, Math.floor(g * k)),
    z = Math.min(n - 2, Math.floor(b * k))
  const u = r * k - x,
    v = g * k - y,
    w = b * k - z
  const base = x * 4 + y * row + z * plane
  for (let c = 0; c < 3; c++) {
    const a = base + c,
      h = a + plane
    out[i + c] =
      (1 - w) *
        ((1 - v) * ((1 - u) * d[a]! + u * d[a + 4]!) +
          v * ((1 - u) * d[a + row]! + u * d[a + row + 4]!)) +
      w *
        ((1 - v) * ((1 - u) * d[h]! + u * d[h + 4]!) +
          v * ((1 - u) * d[h + row]! + u * d[h + row + 4]!))
  }
  out[i + 3] = 255
}
export function classic(input: Uint8ClampedArray, lut: Lut) {
  const out = new Uint8ClampedArray(input.length)
  for (let i = 0; i < input.length; i += 4)
    sample(lut, input[i]!, input[i + 1]!, input[i + 2]!, out, i)
  return out
}
export function ramp(lut: Lut) {
  const out = new Uint8ClampedArray(4)
  return Array.from({ length: 256 }, (_, i): RGB => {
    sample(lut, i, i, i, out, 0)
    return [out[0]!, out[1]!, out[2]!]
  })
}
const linear = Float64Array.from({ length: 256 }, (_, i) => {
  const s = i / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
})
export function gray(r: number, g: number, b: number) {
  const y = 0.2126 * linear[r]! + 0.7152 * linear[g]! + 0.0722 * linear[b]!
  return Math.round(255 * (y <= 0.0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - 0.055))
}
// Viridis (Smith & van der Walt), sampled at tenths, interpolated in encoded RGB.
const viridis: RGB[] = [
  [68, 1, 84],
  [72, 36, 117],
  [65, 68, 135],
  [53, 95, 141],
  [42, 120, 142],
  [33, 145, 140],
  [34, 168, 132],
  [68, 191, 112],
  [122, 209, 81],
  [189, 223, 38],
  [253, 231, 37],
]
export function bands({ low, high, step }: RangeOptions) {
  const count = Math.ceil((high - low + 1) / step)
  return Array.from({ length: count }, (_, i) => {
    const start = low + i * step,
      t = count === 1 ? 5 : (10 * i) / (count - 1),
      j = Math.min(9, Math.floor(t))
    const color = viridis[j]!.map((c, k) =>
      Math.round(c + (t - j) * (viridis[j + 1]![k]! - c)),
    ) as RGB
    return { start, end: Math.min(high, start + step - 1), color }
  })
}
export function tones(input: Uint8ClampedArray) {
  return Uint8Array.from({ length: input.length / 4 }, (_, i) =>
    gray(input[i * 4]!, input[i * 4 + 1]!, input[i * 4 + 2]!),
  )
}
// Two box passes approximate a tent kernel. Keep intermediate sums unrounded.
export function smooth(data: Uint8Array, width: number) {
  const height = data.length / width
  const radius = Math.min(12, Math.max(2, Math.round(Math.min(width, height) / 200)))
  const area = (2 * radius + 1) ** 2
  const pass = new Uint16Array(data.length),
    out = new Uint8Array(data.length)
  function box(
    input: Uint8Array | Uint16Array,
    target: Uint8Array | Uint16Array,
    length: number,
    stride: number,
    divisor: number,
  ) {
    for (let line = 0; line < data.length / length; line++) {
      const start = stride === 1 ? line * length : line
      const at = (x: number) => input[start + Math.min(length - 1, Math.max(0, x)) * stride]!
      let sum = 0
      for (let k = -radius; k <= radius; k++) sum += at(k)
      for (let x = 0; x < length; x++) {
        target[start + x * stride] = Math.round(sum / divisor)
        sum += at(x + radius + 1) - at(x - radius)
      }
    }
  }
  for (const input of [data, out]) {
    box(input, pass, width, 1, 1)
    box(pass, out, height, width, area)
  }
  return out
}

// Alpha doubles as a temporary mask: 1 candidate, 2 visiting, 3 retained.
// Stop at a known long line or the minimum length, bounding the queue even on noise.
function trace(out: Uint8ClampedArray, field: Uint8Array, width: number, split: number) {
  const height = field.length / width
  const min = Math.min(width, height, Math.max(8, Math.round(Math.min(width, height) / 40)))
  const queue = new Uint32Array(min)
  for (let i = 0; i < field.length; i++) {
    if (out[i * 4 + 3] !== 1) continue
    queue[0] = i
    out[i * 4 + 3] = 2
    let count = 1,
      keep = false
    search: for (let k = 0; k < count && count < min; k++) {
      const p = queue[k]!,
        x = p % width
      for (let row = p - width; row <= p + width; row += width) {
        if (row < 0 || row >= field.length) continue
        for (let j = row - Number(x > 0); j <= row + Number(x < width - 1); j++) {
          const a = 4 * j + 3
          if (out[a] === 3) {
            keep = true
            break search
          }
          if (out[a] !== 1) continue
          out[a] = 2
          queue[count++] = j
          if (count === min) break search
        }
      }
    }
    for (let k = 0; k < count; k++) {
      const p = queue[k]!
      out[4 * p + 3] = keep || count === min ? 3 : 0
    }
  }
  for (let i = 0; i < field.length; i++) {
    if (out[i * 4 + 3] === 3) out.fill(field[i]! < split ? 255 : 0, i * 4, i * 4 + 3)
    out[i * 4 + 3] = 255
  }
}
export function luminance(data: Uint8Array, width: number, opts: RangeOptions, blur?: Uint8Array) {
  const legend = bands(opts),
    out = new Uint8ClampedArray(data.length * 4)
  const idx = (v: number) => Math.floor((v - opts.low) / opts.step)
  const edges = opts.contour ? (blur ?? smooth(data, width)) : null
  for (let i = 0; i < data.length; i++) {
    const v = data[i]!,
      inside = v >= opts.low && v <= opts.high
    const color = inside ? legend[idx(v)]!.color : null
    const s = edges?.[i] ?? 0
    const edge =
      edges &&
      inside &&
      s >= opts.low &&
      s <= opts.high &&
      ((i % width !== 0 && idx(s) !== idx(edges[i - 1]!)) ||
        (i >= width && idx(s) !== idx(edges[i - width]!)))
    for (let c = 0; c < 3; c++) out[4 * i + c] = color?.[c] ?? v
    out[4 * i + 3] = edge ? 1 : 255
  }
  if (edges) trace(out, edges, width, opts.low + Math.ceil(legend.length / 2) * opts.step)
  return out
}
