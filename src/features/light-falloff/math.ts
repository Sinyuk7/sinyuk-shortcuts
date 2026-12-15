import { positive, stopsToLight } from '../../shared/photo'
export function distance(start: number, ev: number) {
  const result = start * stopsToLight(-ev / 2)
  return positive(result) ? result : null
}
export function falloff(start: number, end: number, n?: number) {
  const scale = start / end,
    light = scale ** 2,
    power = 1 / light,
    reading = n === undefined ? undefined : n * scale
  if (
    ![start, end, light * 100, power].every(positive) ||
    (reading !== undefined && !positive(reading))
  )
    return null
  return { light, power, reading, ev: Math.log2(light) }
}
