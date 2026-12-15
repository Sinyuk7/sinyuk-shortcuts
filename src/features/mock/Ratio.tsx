import { useLanguage } from '../../i18n/LanguageProvider'
import { notices } from './messages'
export default function Ratio() {
  const { locale } = useLanguage()
  return <p>{notices.ratio[locale]}</p>
}
