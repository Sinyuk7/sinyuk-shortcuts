import { expect, it } from 'vitest'
import { combine } from './math'
it('adds intensities and handles residuals', () => {
  expect(combine([8,5.6,4])).toMatchObject({value:expect.closeTo(10.55)})
  expect(combine([8,5.6,4],12)).toMatchObject({value:expect.closeTo(5.71)})
  expect(combine([8,5.6,4],8)).toBe('exceeded')
  for (const [a, b, value] of [
    [8, 5.6, 9.77],
    [8, 8, 11.31],
  ] as const) {
    const r = combine([a, b])
    if (typeof r === 'string') throw Error(r)
    expect(r.value).toBeCloseTo(value)
    expect(r.shares.reduce((x, y) => x + y)).toBeCloseTo(1)
  }
  expect(combine([8], 9)).toMatchObject({ value: expect.closeTo(4.12) })
  expect(combine([11], 8)).toBe('exceeded')
  expect(combine([0.3, 0.4], 0.5)).toBe('met')
  expect(combine([])).toBe('empty')
  for (const x of [0, -1, NaN, Infinity, 1e200]) expect(combine([x])).toBe('invalid')
})
