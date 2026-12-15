import { positive } from '../../shared/photo'
export function combine(readings: number[], target?: number) {
  if (!readings.length) return 'empty'
  if (!readings.every(positive) || (target !== undefined && !positive(target))) return 'invalid'
  const powers = readings.map((n) => n * n),
    sum = powers.reduce((a, b) => a + b, 0)
  if (!positive(sum) || !powers.every(positive)) return 'invalid'
  const total = Math.sqrt(sum)
  if (target === undefined) return { value: total, shares: powers.map((p) => p / sum) }
  if (Math.abs(total - target) <= Number.EPSILON * 4 * Math.max(target, total)) return 'met'
  if (total > target) return 'exceeded'
  const value = Math.sqrt(target ** 2 - sum)
  return positive(value) ? { value, shares: [] } : 'invalid'
}
