import { it, expect } from 'vitest'
import { standard, nearestAperture } from '../../shared/photo'
import { adjust, difference, equivalent, ratio, shutter } from './math'
const s = { n: 8, t: 1 / 125, iso: 100, nd: 0 }
it('distinguishes exact, standard and directional readings', () => {
  expect(adjust(8, 1)?.result).toBeCloseTo(11.31)
  expect(adjust(8, 4/3)?.result).toBeCloseTo(12.70)
  expect(difference(8, 4)).toMatchObject({contrast:4,ev:-2})
  expect(difference(8, 5.6)?.contrast).toBeCloseTo(2.04)
  expect(adjust(9, -1)?.result).toBeCloseTo(6.364, 3)
  expect(nearestAperture(adjust(8, 1)!.result)).toBe('11')
  expect(difference(8, 4.5)?.ev).toBeCloseTo(-1.66)
  expect(difference(8, standard('5.6'))?.contrast).toBeCloseTo(2)
  expect(difference(8, 5.6)?.ev).not.toBeCloseTo(-1)
  for (const [ev, factor] of [
    [0.1, 1.07],
    [0.5, 1.41],
    [1, 2],
    [2, 4],
  ] as const)
    expect(ratio(ev)?.light).toBeCloseTo(factor)
})
it('solves all parameters including ND in both directions', () => {
  expect(equivalent(s, { ...s, iso: 200 }, 'n')?.nearest).toBe('11')
  expect(equivalent(s, { ...s, n: 4 }, 't')?.nearest).toBe('1/500')
  expect(equivalent(s, { ...s, nd: 3 }, 't')?.value).toBeCloseTo(0.064, 10)
  expect(equivalent({ ...s, nd: 3 }, s, 'iso')?.value).toBeCloseTo(12.5)
  expect(equivalent(s, s, 'iso')?.ev100).toBeCloseTo(Math.log2(8000))
  expect(shutter('1/250')).toBe(0.004)
  expect(shutter('30')).toBe(30)
  for (const x of ['', '0', '-1', '1/0', '1/2/3', 'Infinity']) expect(shutter(x)).toBeNaN()
  for (const x of [0, -1, Infinity, NaN]) expect(equivalent({ ...s, t: x }, s, 'iso')).toBeNull()
  expect(equivalent(s, { ...s, nd: 9999 }, 't')).toBeNull()
  expect(adjust(8, 1024)).toBeNull()
  expect(ratio(-2000)).toBeNull()
})
