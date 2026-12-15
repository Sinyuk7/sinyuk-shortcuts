import { positive } from '../../shared/photo'
// Rosco Filter Facts, Quick Reference Guide to Cinegel Correction Filters.
export const filters = [
  { name: '3407 Full CTO', shift: 167 },
  { name: '3408 Half CTO', shift: 81 },
  { name: '3409 Quarter CTO', shift: 42 },
  { name: '3410 Eighth CTO', shift: 20 },
  { name: '3202 Full Blue CTB', shift: -131 },
  { name: '3204 Half Blue CTB', shift: -68 },
  { name: '3208 Quarter Blue CTB', shift: -30 },
  { name: '3216 Eighth Blue CTB', shift: -12 },
]
export function convert(value: number) {
  const result = 1e6 / value
  return positive(result) ? result : null
}
export function correct(source: number, target: number) {
  const from = convert(source),
    to = convert(target)
  if (!from || !to) return null
  const shift = to - from
  const filter = filters
    .filter((f) => shift * f.shift > 0 && convert(from + f.shift) !== null)
    .sort((a, b) => Math.abs(a.shift - shift) - Math.abs(b.shift - shift))[0]
  const estimate = filter ? convert(from + filter.shift) : null
  return { from, to, shift, filter, estimate, difference: estimate === null ? null : estimate - target }
}
