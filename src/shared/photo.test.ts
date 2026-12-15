import { expect, it } from 'vitest'
import { nearestAperture, standard, stopsToLight } from './photo'
it('maps labels to thirds without rounding meter values', () => {
  expect(standard('5.6')).toBeCloseTo(Math.sqrt(32), 12)
  expect(standard('6.4')).toBeNaN()
  expect(nearestAperture(6.364)).toBe('6.3')
  expect(stopsToLight(-1)).toBe(0.5)
})
