import { it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import report from './false-color-reference.json'
import manifest from '../src/features/false-color/assets/lut-manifest.json'
import { bands, classic, gray, luminance, ramp, smooth } from '../src/features/false-color/mapping'
import { fit } from '../src/components/image/pipeline'

for (const [key, asset] of Object.entries(manifest.assets))
  it(`verifies ${key} against the supplied CPU report`, () => {
    const packed = readFileSync(`src/features/false-color/assets/${asset.file}`),
      bytes = gunzipSync(packed)
    const hash = (data: Buffer) => createHash('sha256').update(data).digest('hex')
    const ref = report.tests[key as keyof typeof report.tests]
    expect(hash(packed)).toBe(ref.gzip_sha256)
    expect(hash(bytes)).toBe(ref.raw_sha256)
    expect(asset.raw_sha256).toBe(ref.raw_sha256)
    expect(bytes.length).toBe(asset.size ** 3 * 4)
    const lut = { bytes, size: asset.size }
    for (const [i, axis] of [1, lut.size, lut.size ** 2].entries()) {
      const input = new Uint8ClampedArray(4)
      input[i] = 255
      const offset = 4 * axis * (lut.size - 1)
      expect([...classic(input, lut)]).toEqual([...bytes.subarray(offset, offset + 4)])
    }
    expect(ramp(lut)).toHaveLength(256)
  })
it('suppresses isolated contours but keeps long transitions without changing tones', () => {
  const data = Uint8Array.from({ length: 256 * 256 }, (_, i) => (i % 256 < 128 ? 205 : 240))
  data[4000] = 205
  const original = data.slice()
  const options = { low: 200, high: 255, step: 5, contour: true }
  const plain = luminance(data, 256, { ...options, contour: false })
  for (const field of [data, smooth(data, 256)]) {
    const result = luminance(data, 256, options, field)
    expect(result.slice(4000 * 4, 4002 * 4)).toEqual(plain.slice(4000 * 4, 4002 * 4))
    for (let i = 0; i < 256; i++)
      expect(result[(i * 256 + 128) * 4]).not.toBe(plain[(i * 256 + 128) * 4])
    expect(result.every((v, i) => i % 4 !== 3 || v === 255)).toBe(true)
  }
  expect(data).toEqual(original)
})
it('matches every highlight pair and truncated final interval to its swatch', () => {
  for (const low of [0, 200, 201, 254]) {
    const opts = { low, high: 255, step: 2, contour: false }
    const values = Uint8Array.from({ length: 256 }, (_, i) => i)
    const pixels = luminance(values, 256, opts)
    const palette = bands(opts)
    expect(palette).toHaveLength(Math.ceil((256 - low) / 2))
    for (const v of values) {
      const segment = palette.find((b) => v >= b.start && v <= b.end)
      expect(segment?.start).toBe(v < low ? undefined : v - ((v - low) % 2))
      expect([...pixels.slice(v * 4, v * 4 + 3)]).toEqual(segment?.color ?? [v, v, v])
    }
  }
})
it('encodes Y and uses inclusive clipped bins', () => {
  for (let i = 0; i < 256; i++) expect(gray(i, i, i)).toBe(i)
  expect([gray(255, 0, 0), gray(0, 255, 0), gray(0, 0, 255)]).toEqual([127, 220, 76])
  const opts = { low: 200, high: 255, step: 5, contour: false },
    legend = bands(opts)
  const input = Uint8Array.from({ length: 256 }, (_, i) => i),
    out = luminance(input, 256, opts)
  expect(legend.at(-1)).toMatchObject({ start: 255, end: 255 })
  for (const i of input)
    expect([...out.slice(4 * i, 4 * i + 3)]).toEqual(
      legend.find((b) => i >= b.start && i <= b.end)?.color ?? [i, i, i],
    )
  const lines = luminance(input, 256, { ...opts, contour: true })
  expect(lines[205 * 4]).toBe(255)
  expect(lines[204 * 4]).toBe(out[204 * 4])
  expect(input[205]).toBe(205)
  expect(fit(12000, 8000, 2560)).toEqual({ width: 2560, height: 1707 })
  expect(fit(10, 5, 2048)).toEqual({ width: 10, height: 5 })
})
