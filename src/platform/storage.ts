import { locales, type LanguagePreference } from '../i18n/locale'

export const appearances = ['System', 'Light', 'Dark'] as const
export type Appearance = (typeof appearances)[number]
const key = 'sinyuk.appearance'
export function read<T extends string>(key: string, options: readonly T[], fallback: T): T {
  try {
    const value = window.localStorage.getItem(key)
    return options.find((x) => x === value) ?? fallback
  } catch {
    return fallback
  }
}
export function save(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}
export const readAppearance = () => read(key, appearances, 'System')
export const saveAppearance = (value: Appearance) => save(key, value)
const languageKey = 'sinyuk.language'
export const readLanguage = () => read<LanguagePreference>(languageKey, locales, 'system')
export const saveLanguage = (value: LanguagePreference) => save(languageKey, value)
export function readDraft<T>(id: string, defaults: T, validate: (data: T) => boolean): T {
  try {
    const data = JSON.parse(window.localStorage.getItem(`sinyuk.${id}.v1`) ?? 'null')
    if (
      data &&
      typeof data === 'object' &&
      !Array.isArray(data) &&
      Object.entries(defaults as object).every(
        ([key, value]) => typeof data[key] === typeof value,
      ) &&
      validate(data)
    )
      return data
  } catch {
    /* Storage may be unavailable or contain an incomplete record. */
  }
  return defaults
}
export const saveDraft = (id: string, data: unknown) =>
  save(`sinyuk.${id}.v1`, JSON.stringify(data))
