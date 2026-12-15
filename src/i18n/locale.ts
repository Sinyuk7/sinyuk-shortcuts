export const locales = ['zh-Hans', 'en'] as const
export type Locale = (typeof locales)[number]
export type Localized<T = string> = Record<Locale, T>
export type LanguagePreference = 'system' | Locale
export const languageNames: Localized = { en: 'English', 'zh-Hans': '简体中文' }

export function resolveLocale(
  preference: LanguagePreference,
  languages: readonly string[],
): Locale {
  if (preference !== 'system') return preference
  for (const language of languages) {
    const primary = language.toLowerCase().split('-')[0]
    if (primary === 'zh') return 'zh-Hans'
    if (primary === 'en') return 'en'
  }
  return 'en'
}
