import { useLanguage } from '../../i18n/LanguageProvider'
import { notices } from './messages'
export default function Colors() {
  const { locale } = useLanguage()
  return <p>{notices.palette[locale]}</p>
}
