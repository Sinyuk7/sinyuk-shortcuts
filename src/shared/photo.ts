export const positive = (x: number) => Number.isFinite(x) && x > 0
export const stopsToLight = (ev: number) => 2 ** ev
// 30 ticks per EV represents all four step sizes exactly, even when mixed.
export type Adjustment = { base: number; ticks: number }
export function validAdjustment(value?: Adjustment) {
  return (
    value === undefined ||
    (value != null && Number.isFinite(value.base) && Number.isSafeInteger(value.ticks))
  )
}
export const stepTicks = [30, 15, 10, 3] as const
export function advance(
  base: number,
  previous: Adjustment | undefined,
  step: number,
  direction: number,
) {
  return {
    base: previous?.base ?? base,
    ticks: (previous?.ticks ?? 0) + direction * stepTicks[step]!,
  }
}
export const apertures =
  '1 1.1 1.2 1.4 1.6 1.8 2 2.2 2.5 2.8 3.2 3.5 4 4.5 5 5.6 6.3 7.1 8 9 10 11 13 14 16 18 20 22 25 29 32 36 40 45 51 57 64'.split(
    ' ',
  )
export function standard(label: string) {
  const index = apertures.indexOf(label)
  return index < 0 ? NaN : 2 ** (index / 6)
}
export function nearestAperture(n: number) {
  const i = Math.round(6 * Math.log2(n))
  return apertures[Math.max(0, Math.min(i, apertures.length - 1))]!
}
