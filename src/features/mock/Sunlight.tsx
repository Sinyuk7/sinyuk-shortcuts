import { useLanguage } from '../../i18n/LanguageProvider'
import { notices } from './messages'
export default function Sunlight() {
  const { locale } = useLanguage()
  return <p>{notices.sunlight[locale]}</p>
}
