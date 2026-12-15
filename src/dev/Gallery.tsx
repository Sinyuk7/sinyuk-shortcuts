import { useLanguage } from '../i18n/LanguageProvider'
import { gallery } from './messages'
import { useState } from 'react'
import { Calculator, Converter, Workspace } from '../components/patterns/pages'
import { Button, KeyValueRow, ResultDisplay, Segments } from '../components/ui/controls'
import { NumericInput } from '../components/ui/numeric-input'
import { decimal } from '../components/ui/decimal'
import { Input } from '../components/ui/input'

export default function Gallery() {
  const { locale } = useLanguage()
  const m = gallery[locale]
  const [draft, setDraft] = useState('35')
  const [count, setCount] = useState(0)
  const [size, setSize] = useState(160)
  const [reading, change] = useState('2')
  const mm = decimal(draft, 2)
  return (
    <div className="grid gap-6 [&_h2]:mb-3">
      <section>
        <h2>{m.typography}</h2>
        <div className="flex flex-wrap items-baseline gap-4">
          {['heading', 'title', 'section', 'body', 'detail', 'caption'].map((name) => (
            <span key={name} style={{ fontSize: `var(--${name})` }} className="capitalize">
              {name}
            </span>
          ))}
        </div>
      </section>
      <section>
        <h2>{m.colors}</h2>
        <div className="flex flex-wrap gap-4">
          {[
            'background',
            'surface',
            'surface-elevated',
            'text-primary',
            'text-secondary',
            'text-tertiary',
            'separator',
            'accent',
            'accent-foreground',
            'success',
            'warning',
            'destructive',
            'focus-ring',
          ].map((name) => (
            <span key={name} className="text-sm">
              <span
                className="block h-8 rounded-lg border border-(--separator)"
                style={{ background: `var(--${name})` }}
              />
              {name}
            </span>
          ))}
        </div>
      </section>
      <section>
        <h2>{m.controls}</h2>
        <div className="flex flex-wrap gap-3">
          <Button disabled>{m.unavailable}</Button>
          <Input aria-label={m.example} placeholder={m.text} className="w-40 bg-(--surface)" />
        </div>
      </section>
      <section>
        <h2>{m.calculator}</h2>
        <Calculator>
          <ResultDisplay label={m.count}>{count}</ResultDisplay>
          <div className="flex flex-wrap gap-2 justify-center">
            <Button primary onClick={() => setCount(count + 1)}>
              {m.increment}
            </Button>
            <Button onClick={() => setCount(0)}>{m.reset}</Button>
          </div>
        </Calculator>
      </section>
      <section>
        <h2>{m.converter}</h2>
        <Converter
          source={
            <NumericInput
              label={m.length}
              unit="mm"
              draft={draft}
              onChange={setDraft}
              precision={2}
            />
          }
          target={
            <ResultDisplay label={m.centimeters}>
              {mm === null
                ? '–'
                : new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format(mm / 10)}
            </ResultDisplay>
          }
        />
      </section>
      <section>
        <h2>{m.workspace}</h2>
        <Workspace
          preview={<img src="/icons/512.png" alt={m.shortcuticon} width={size} />}
          inspector={
            <>
              <Segments label={m.previewsize}>
                {[80, 160, 240].map((n) => (
                  <button
                    key={n}
                    className="flex-1"
                    aria-pressed={size === n}
                    onClick={() => setSize(n)}
                  >
                    {n}
                  </button>
                ))}
              </Segments>
              <dl className="grouped">
                <KeyValueRow label={m.width} value={`${size} px`} />
              </dl>
            </>
          }
        />
      </section>
      <section>
        <h2>{locale === 'en' ? 'Instrument' : '仪器式计算'}</h2>
        <Calculator instrument>
          <ResultDisplay label={m.width} secondary={'mm'}>
            {decimal(reading, 2) ?? '–'}
          </ResultDisplay>
          <NumericInput
            instrument
            label={m.width}
            draft={reading}
            unit="mm"
            precision={2}
            onChange={change}
            presets={['1', '2', '5']}
            move={(dir) => change(String(Math.max(0, (decimal(reading, 2) ?? 0) + dir)))}
          />
        </Calculator>
      </section>
    </div>
  )
}
