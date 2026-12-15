import { expect, it } from 'vitest'
import { decimal } from '../src/components/ui/decimal'
it('accepts decimal keyboard drafts within precision', () => {
  expect(decimal('-.25', 2)).toBe(-0.25)
  expect(decimal('0,1', 1)).toBe(0.1)
  expect(decimal('0.', 0)).toBe(0)
})
it.each(['', ' ', '-', '1e3', '1.234', '2.3.4', '9'.repeat(400)])(
  'rejects invalid drafts: %.12s',
  (draft) => expect(decimal(draft, 2)).toBeNull(),
)
