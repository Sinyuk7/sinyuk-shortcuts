import { useLanguage } from '../../i18n/LanguageProvider'
import { notices } from './messages'
export default function Units() {
  const { locale } = useLanguage()
  return <p>{notices.units[locale]}</p>
}
