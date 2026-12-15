import { locales, type LanguagePreference } from '../i18n/locale'

export const appearances = ['System', 'Light', 'Dark'] as const
export type Appearance = (typeof appearances)[number]
const key = 'sinyuk.appearance'
function read<T extends string>(key: string, options: readonly T[], fallback: T): T {
  try {
    const value = window.localStorage.getItem(key)
    return options.find((x) => x === value) ?? fallback
  } catch {
    return fallback
  }
}
function save(key: string, value: string) {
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
