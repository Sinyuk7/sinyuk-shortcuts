import { useLanguage } from '../../i18n/LanguageProvider'
import { notices } from './messages'
export default function Timer() {
  const { locale } = useLanguage()
  return <p>{notices.timer[locale]}</p>
}
