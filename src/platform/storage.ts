export const appearances = ['System', 'Light', 'Dark'] as const
export type Appearance = (typeof appearances)[number]
const key = 'sinyuk.appearance'
export function readAppearance(): Appearance {
  try {
    const value = window.localStorage.getItem(key)
    return appearances.find((x) => x === value) ?? 'System'
  } catch {
    return 'System'
  }
}
export function saveAppearance(value: Appearance) {
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}
