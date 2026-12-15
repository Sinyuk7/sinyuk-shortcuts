import { it, expect } from 'vitest'
import { distance, falloff } from './math'
it('separates compensation from falloff', () => {
  expect(falloff(2, 1)).toMatchObject({ev:2,light:4})
  expect(distance(2,-2)).toBe(4)
  expect(falloff(2, 4, 8)).toEqual({ light: 0.25, power: 4, reading: 4, ev: -2 })
  expect(falloff(3, 4.5)?.ev).toBeCloseTo(-1.17)
  expect(falloff(3, 4.5)!.light * 100).toBeCloseTo(44.44)
  expect(distance(2, -1)).toBeCloseTo(2.828, 3)
  for (const x of [0, -1, Infinity, NaN, 1e300]) expect(falloff(2, x)).toBeNull()
  expect(distance(2, 3000)).toBeNull()
})
