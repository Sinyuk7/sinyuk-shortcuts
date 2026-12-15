import { Command } from '../components/ui/controls'
import { useLanguage } from '../i18n/LanguageProvider'
import { gallery } from './messages'
import { useState } from 'react'
import { Calculator, Converter, Workspace } from '../components/patterns/pages'
import { Button, KeyValueRow, ResultDisplay, Segments } from '../components/ui/controls'
import { NumericInput } from '../components/ui/numeric-input'
import { decimal } from '../components/ui/decimal'
import { Input } from '../components/ui/input'
import { Field, Photo } from '../components/patterns/photo'
import { ToolModes } from '../components/ui/modes'

export default function Gallery() {
  const { locale } = useLanguage()
  const m = gallery[locale]
  const [draft, setDraft] = useState('35')
  const [count, setCount] = useState(0)
  const [size, setSize] = useState(160)
  const [dimension, setDimension] = useState(0)
  const [reading, change] = useState('2')
  const [long, setLong] = useState('1.33333333333333')
  const [distance, setDistance] = useState('0')
  const mm = decimal(draft, 2)
  return (
    <div className="grid gap-6 [&_h2]:mb-3">
      <section>
        <h2>
          {locale === 'en' ? 'Reference screens · Exposure studies' : '参考页面 · 曝光设计探索'}
        </h2>
        <nav className="flex flex-wrap gap-2">
          <a className="action" href="/">
            {locale === 'en' ? 'Library' : '工具库'}
          </a>
          {['A', 'B', 'C'].map((id, i) => (
            <a key={id} className="action" href={'/tools/exposure?study=' + id}>
              {id}{' '}
              {locale === 'en'
                ? ['Instrument', 'Conversion', 'Modular'][i]
                : ['仪表', '转换', '模块'][i]}
            </a>
          ))}
          <a className="action" href="/tools/false-color">
            {locale === 'en' ? 'False Color' : '伪彩明度'}
          </a>
        </nav>
      </section>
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
          <Button
            variant="preset"
            aria-pressed={dimension === 1}
            onPress={() => setDimension(dimension ? 0 : 1)}
          >
            {m.distance}
          </Button>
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
                  <Command
                    key={n}
                    className="flex-1"
                    aria-pressed={size === n}
                    onClick={() => setSize(n)}
                  >
                    {n}
                  </Command>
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
        <h2>{m.instrument}</h2>
        <ToolModes
          value={[
            { en: gallery.en.width, 'zh-Hans': gallery['zh-Hans'].width },
            { en: gallery.en.distance, 'zh-Hans': gallery['zh-Hans'].distance },
          ]}
        >
          <Photo
            label={dimension ? m.distance : m.width}
            value={decimal(reading, 2) === null ? undefined : reading + ' mm'}
            modes={{ index: dimension, change: setDimension }}
            actions={{ saved: true, reset: () => change('2') }}
          >
            <NumericInput
              instrument
              label={dimension ? m.distance : m.width}
              draft={reading}
              unit="mm"
              precision={2}
              onChange={change}
              presets={['1', '2', '5']}
              move={(dir) => change(String(Math.max(0, (decimal(reading, 2) ?? 0) + dir)))}
            />
          </Photo>
        </ToolModes>
        <div className="mx-auto mt-4 max-w-72">
          <Calculator instrument>
            <ResultDisplay label={m.narrow}>{'12,345,678.901 EV'}</ResultDisplay>
            <div className="parameters">
              <Field sign label={m.change} value={long} unit="EV" step={0.1} change={setLong} />
              <Field
                label={m.distance}
                value={distance}
                unit="m"
                change={setDistance}
                step={1}
                presets={['1', '2', '4']}
              />
              <NumericInput
                instrument
                disabled
                label={m.unavailable}
                unit="K"
                draft="5600"
                precision={0}
                onChange={() => {}}
              />
            </div>
          </Calculator>
        </div>
      </section>
    </div>
  )
}
