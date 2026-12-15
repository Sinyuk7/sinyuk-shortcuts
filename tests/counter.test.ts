import { afterEach, expect, it, vi } from 'vitest'
import { changeCount, readCount } from '../src/features/hello-world/counter'

afterEach(() => vi.unstubAllGlobals())

it('persists increments and resets across reads', () => {
  const localStorage = new Map<string, string>()
  vi.stubGlobal('window', {
    localStorage: {
      getItem: localStorage.get.bind(localStorage),
      setItem: localStorage.set.bind(localStorage),
    },
  })
  expect(readCount().count).toBe(0)
  changeCount(0, 'increment')
  expect(readCount()).toEqual({ count: 1, saved: true })
  changeCount(1, 'reset')
  expect(readCount().count).toBe(0)
})

it.each(['-1', '1.2', 'NaN', '9007199254740992'])('ignores invalid count %s', (raw) => {
  vi.stubGlobal('window', { localStorage: { getItem: () => raw } })
  expect(readCount().count).toBe(0)
})

it('keeps counting without storage and stops at the safe integer limit', () => {
  vi.stubGlobal('window', {
    get localStorage() {
      throw Error('blocked')
    },
  })
  expect(readCount().saved).toBe(false)
  expect(changeCount(3, 'increment')).toEqual({ count: 4, saved: false })
  expect(changeCount(Number.MAX_SAFE_INTEGER, 'increment').count).toBe(Number.MAX_SAFE_INTEGER)
})
