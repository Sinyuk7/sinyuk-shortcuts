import { positive, stopsToLight, nearestAperture } from '../../shared/photo'
export function adjust(n: number, ev: number) {
  const light = stopsToLight(ev),
    result = n * Math.sqrt(light)
  return positive(light) && positive(result) ? { light, result } : null
}
export function difference(a: number, b: number) {
  if (!positive(a) || !positive(b)) return null
  return ratio(2 * Math.log2(b / a))
}
export function ratio(ev: number) {
  const light = stopsToLight(ev),
    contrast = stopsToLight(Math.abs(ev))
  return positive(light) && positive(contrast) ? { light, contrast, ev } : null
}
export function shutter(text: string) {
  const parts = text.trim().replace(',', '.').split('/')
  if (
    parts.length > 2 ||
    !parts.every((x) => /^(?:\d+\.?\d*|\.\d+)$/.test(x) && positive(Number(x)))
  )
    return NaN
  return Number(parts[0]) / Number(parts[1] ?? 1)
}
export const speeds =
  '1/8000 1/6400 1/5000 1/4000 1/3200 1/2500 1/2000 1/1600 1/1250 1/1000 1/800 1/640 1/500 1/400 1/320 1/250 1/200 1/160 1/125 1/100 1/80 1/60 1/50 1/40 1/30 1/25 1/20 1/15 1/13 1/10 1/8 1/6 1/5 1/4 0.3 0.4 0.5 0.6 0.8 1 1.3 1.6 2 2.5 3.2 4 5 6 8 10 13 15 20 25 30'.split(
    ' ',
  )
export const isos =
  '50 64 80 100 125 160 200 250 320 400 500 640 800 1000 1250 1600 2000 2500 3200 4000 5000 6400 8000 10000 12800 16000 20000 25600 32000 40000 51200 64000 80000 102400'.split(
    ' ',
  )
type Settings = { n: number; t: number; iso: number; nd: number }
export function equivalent(from: Settings, to: Settings, solve: 'n' | 'iso' | 't') {
  const target = { ...to, [solve]: 1 }
  if (
    ![from, target].every(
      (s) => [s.n, s.iso, s.t].every(positive) && Number.isFinite(s.nd) && s.nd >= 0,
    )
  )
    return null
  const index = (s: Settings) => Math.log2(s.iso) + Math.log2(s.t) - 2 * Math.log2(s.n)
  const ev100 = Math.log2(100) - index(from)
  const delta = index(from) - index(target) + (to.nd - from.nd)
  const value = 2 ** (solve === 'n' ? -delta / 2 : delta)
  if (!positive(value)) return null
  const distance = (label: string) => Math.abs(Math.log2(shutter(label)) - Math.log2(value))
  const nearest =
    solve === 'n'
      ? nearestAperture(value)
      : (solve === 't' ? speeds : isos).reduce((a, b) => (distance(a) <= distance(b) ? a : b))
  return { ev100, value, nearest }
}
