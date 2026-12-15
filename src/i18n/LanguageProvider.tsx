import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { readLanguage, saveLanguage } from '../platform/storage'
import { resolveLocale, type LanguagePreference, type Locale } from './locale'
import { messages } from './messages'

function subscribe(refresh: () => void) {
  window.addEventListener('languagechange', refresh)
  window.addEventListener('pageshow', refresh)
  document.addEventListener('visibilitychange', refresh)
  return () => {
    window.removeEventListener('languagechange', refresh)
    window.removeEventListener('pageshow', refresh)
    document.removeEventListener('visibilitychange', refresh)
  }
}
function systemLocale() {
  return resolveLocale(
    'system',
    navigator.languages?.length ? navigator.languages : [navigator.language || 'en'],
  )
}
const Language = createContext<{
  preference: LanguagePreference
  locale: Locale
  saved: boolean
  change: (next: LanguagePreference) => void
} | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState(readLanguage)
  const [saved, setSaved] = useState(true)
  const system = useSyncExternalStore(subscribe, systemLocale)
  const locale = preference === 'system' ? system : preference
  useLayoutEffect(() => {
    document.documentElement.lang = locale
  }, [locale])
  function change(next: LanguagePreference) {
    setPreference(next)
    setSaved(saveLanguage(next))
  }
  return (
    <Language.Provider value={{ locale, preference, saved, change }}>{children}</Language.Provider>
  )
}
export function useLanguage() {
  const state = useContext(Language)
  if (!state) throw new Error('Missing LanguageProvider')
  return { ...state, t: messages[state.locale] }
}
