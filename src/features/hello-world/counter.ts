const key = 'sinyuk.hello-world.count'

export function readCount() {
  try {
    const raw = window.localStorage.getItem(key)
    const count = Number(raw)
    return {
      count: Number.isSafeInteger(count) && count >= 0 && String(count) === raw ? count : 0,
      saved: true,
    }
  } catch {
    return { count: 0, saved: false }
  }
}

export function changeCount(current: number, action: 'increment' | 'reset') {
  const count = action === 'reset' ? 0 : Math.min(current + 1, Number.MAX_SAFE_INTEGER)
  try {
    window.localStorage.setItem(key, String(count))
    return { count, saved: true }
  } catch {
    return { count, saved: false }
  }
}
