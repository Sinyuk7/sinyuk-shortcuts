import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageProvider'
import { locales, languageNames } from '../i18n/locale'
import { PageHeader } from '../components/patterns/pages'
import { KeyValueRow } from '../components/ui/controls'
import { appearances, type Appearance } from '../platform/storage'
import { capabilities } from '../platform/capabilities'
import type { OfflineState } from './Update'

export function Preferences({
  offline,
  value,
  change,
  saved,
}: {
  offline: OfflineState
  value: Appearance
  change: (v: Appearance) => void
  saved: boolean
}) {
  const { t, locale, preference, saved: languageSaved, change: setLanguage } = useLanguage()
  const support = capabilities()
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine)
    window.addEventListener('online', sync)
    window.addEventListener('offline', sync)
    return () => {
      window.removeEventListener('online', sync)
      window.removeEventListener('offline', sync)
    }
  }, [])
  return (
    <>
      <PageHeader title={t.settings} />
      <div className="preferences">
        <fieldset>
          <legend>{t.appearance}</legend>
          {appearances.map((option) => (
            <label key={option}>
              {t[option]}
              <input
                className="sr-only"
                type="radio"
                name="appearance"
                checked={option === value}
                onChange={() => change(option)}
              />
              {option === value && <Check className="text-accent" />}
            </label>
          ))}
        </fieldset>
        {!saved && <p role="status">{t.appearanceError}</p>}
        <fieldset>
          <legend>{t.language}</legend>
          {(['system', ...locales] as const).map((option) => (
            <label key={option}>
              {option === 'system' ? t.System : <span lang={option}>{languageNames[option]}</span>}
              <input
                type="radio"
                className="sr-only"
                name="language"
                checked={option === preference}
                onChange={() => setLanguage(option)}
              />
              {option === 'system' && preference === 'system' && (
                <span className="resolved-language" lang={locale}>
                  {languageNames[locale]}
                </span>
              )}
              {option === preference && <Check className="text-accent" aria-hidden="true" />}
            </label>
          ))}
        </fieldset>
        {!languageSaved && <p role="status">{t.languageError}</p>}
        <h2>{t.support}</h2>
        <dl className="grouped">
          {(Object.keys(support) as (keyof typeof support)[]).map((key) => (
            <KeyValueRow key={key} label={t[key]} value={t[support[key]]} />
          ))}
        </dl>
        <p>{t.supportNote}</p>
        <h2>{t.offlineAccess}</h2>
        <dl className="grouped" aria-live="polite">
          <KeyValueRow
            label={t.coreFiles}
            value={t[support.offline === 'available' ? offline : support.offline]}
          />
          <KeyValueRow label={t.connection} value={online ? t.connected : t.disconnected} />
        </dl>
        <p>{t.cacheNote}</p>
      </div>
    </>
  )
}
