import { it, expect } from 'vitest'
import { convert, correct } from './math'
it('uses reciprocal values and signed catalog shifts', () => {
  expect(convert(200)).toBe(5000)
  expect(Math.round(correct(5600,3200)!.difference!)).toBe(-306)
  expect(Math.round(correct(3200,5600)!.difference!)).toBe(-90)
  expect(correct(5500,5500)?.difference).toBeNull()
  expect(convert(3200)).toBe(312.5)
  expect(convert(312.5)).toBe(3200)
  expect(convert(5600)).toBeCloseTo(178.57)
  expect(correct(5600, 3200)?.shift).toBeCloseTo(133.93)
  expect(correct(3200, 5600)?.shift).toBeCloseTo(-133.93)
  expect(correct(5600, 3200)?.filter?.shift).toBe(167)
  expect(correct(3200, 5600)?.estimate).toBeCloseTo(1e6 / (312.5 - 131))
  expect(correct(5500, 5500)?.filter).toBeUndefined()
  for (const x of [0, -1, NaN, Infinity, Number.MIN_VALUE]) expect(convert(x)).toBeNull()
})
