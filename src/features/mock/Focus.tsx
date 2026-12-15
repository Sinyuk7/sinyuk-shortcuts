import { useLanguage } from '../../i18n/LanguageProvider'
import { notices } from './messages'
export default function Focus() {
  const { locale } = useLanguage()
  return <p>{notices.aperture[locale]}</p>
}
