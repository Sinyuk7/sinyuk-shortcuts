import { useLanguage } from '../../i18n/LanguageProvider'
import { labels } from './messages'
import { useState } from 'react'
import { Plus, RotateCcw } from 'lucide-react'
import { version } from '../../../package.json'
import { changeCount, readCount } from './counter'
import { Calculator } from '../../components/patterns/pages'
import { Button, ResultDisplay } from '../../components/ui/controls'

export default function Page() {
  const { locale } = useLanguage()
  const [{ count, saved }, setCounter] = useState(readCount)
  return (
    <Calculator>
      <ResultDisplay label={labels.count[locale]}>
        {new Intl.NumberFormat(locale).format(count)}
      </ResultDisplay>
      <div className="flex flex-wrap justify-center gap-2 font-medium">
        <Button
          primary
          disabled={count === Number.MAX_SAFE_INTEGER}
          onClick={() => setCounter(changeCount(count, 'increment'))}
        >
          <Plus size={19} /> {labels.increment[locale]}
        </Button>
        <Button onClick={() => setCounter(changeCount(count, 'reset'))}>
          <RotateCcw size={17} /> {labels.reset[locale]}
        </Button>
      </div>
      {!saved && <p role="status">{labels.error[locale]}</p>}
      <small>v{version}</small>
    </Calculator>
  )
}
