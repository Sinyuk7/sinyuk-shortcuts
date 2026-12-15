import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Copy, RotateCcw } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageProvider'
import { readDraft, saveDraft } from '../../platform/storage'
import { copyText } from '../../platform/clipboard'
import { Button, KeyValueRow, ResultDisplay, Segments } from '../ui/controls'
import { NumericInput } from '../ui/numeric-input'
import { decimal, numberDraft } from '../ui/decimal'
import { Calculator } from './pages'

export const num = (text: string) => decimal(text, 20) ?? NaN
export function usePhoto() {
  const { locale } = useLanguage()
  const tr = (en: string, zh: string) => (locale === 'en' ? en : zh)
  function fmt(value: number, digits = 2) {
    const scientific = Math.abs(value) >= 1e8 || (value !== 0 && Math.abs(value) < 10 ** -digits)
    return new Intl.NumberFormat(locale, {
      maximumFractionDigits: digits,
      notation: scientific ? 'scientific' : 'standard',
      useGrouping: false,
    }).format(value || 0)
  }
  return {
    tr,
    fmt,
    signed: (x: number) => (x > 0 ? '+' : '') + fmt(x),
    f: (x: number) => `f/${fmt(x, 3)}`,
    nearest: tr('Nearest standard', '最近标准光圈'),
  }
}
export function useDraft<T extends object>(id: string, defaults: T, valid: (draft: T) => boolean) {
  const [d, set] = useState(() => readDraft(id, defaults, valid)),
    [saved, mark] = useState(true)
  function update(patch: Partial<T>) {
    const next = { ...d, ...patch }
    set(next)
    mark(saveDraft(id, next))
  }
  return {
    d,
    update,
    actions: {
      saved,
      reset: () => {
        set(defaults)
        mark(saveDraft(id, defaults))
      },
    },
  }
}
export function Modes({
  labels,
  index,
  change,
}: {
  labels: string[]
  index: number
  change: (i: number) => void
}) {
  const { tr } = usePhoto()
  return (
    <Segments label={tr('Mode', '模式')}>
      {labels.map((text, i) => (
        <button key={i} aria-pressed={index === i} onClick={() => change(i)}>
          {text}
        </button>
      ))}
    </Segments>
  )
}
export function Field({
  label,
  unit,
  value,
  change,
  presets,
  sign = false,
  move,
  step,
  optional,
  nonnegative,
  stepped,
  accessibleLabel,
  validate,
}: {
  label: string
  unit: string
  value: string
  change: (x: string) => void
  presets?: string[]
  sign?: boolean
  move?: (direction: number) => void
  step?: number
  optional?: boolean
  nonnegative?: boolean
  stepped?: boolean
  accessibleLabel?: string
  validate?: (value: string) => string | undefined
}) {
  const { tr } = usePhoto()
  const { t } = useLanguage()
  function validateNumber(text: string) {
    if (optional && text === '') return
    const n = num(text)
    if (!Number.isFinite(n)) return t.decimal(20)
    if (nonnegative) return n < 0 ? tr('Enter 0 or more.', '请输入大于或等于 0 的数。') : undefined
    if (!sign && n <= 0) return tr('Enter a value greater than 0.', '请输入大于 0 的数。')
  }
  function increment(dir: number) {
    const next = Number((num(value) + dir * step!).toFixed(10))
    if (Number.isFinite(next) && (sign || next > 0)) change(String(next))
  }
  return (
    <NumericInput
      instrument
      label={label}
      unit={unit}
      draft={value}
      onChange={change}
      precision={20}
      presets={presets}
      signed={sign}
      move={move ?? (step ? increment : undefined)}
      displayDraft={stepped ? numberDraft(num(value), 3) : undefined}
      accessibleLabel={accessibleLabel}
      validate={validate ?? validateNumber}
    />
  )
}
export function Steps({ index, change }: { index: number; change: (i: number) => void }) {
  const { tr } = usePhoto()
  return (
    <div className="increments" role="group" aria-label={tr('Step', '步长')}>
      <span>{tr('Step', '步长')}</span>
      {['1', '½', '⅓', '0.1'].map((x, i) => (
        <button key={x} aria-pressed={index === i} onClick={() => change(i)}>
          {x}
        </button>
      ))}
      <span>{'EV'}</span>
    </div>
  )
}
export function Choice({
  label,
  items,
  index,
  change,
}: {
  label: string
  items: string[]
  index: number
  change: (i: number) => void
}) {
  return (
    <label className="number-field">
      {label}
      <select value={index} onChange={(e) => change(Number(e.target.value))}>
        {items.map((x, i) => (
          <option key={i} value={i}>
            {x}
          </option>
        ))}
      </select>
    </label>
  )
}
function Actions({ value, reset }: { value?: string; reset: () => void }) {
  const { tr } = usePhoto(),
    [copied, set] = useState<boolean>()
  return (
    <>
      <div className="instrument-actions">
        <Button
          onClick={() => {
            reset()
            set(undefined)
          }}
        >
          <RotateCcw size={17} />
          {tr('Reset', '重置')}
        </Button>
        <Button disabled={!value} onClick={async () => set(await copyText(value!))}>
          <Copy size={17} />
          {tr('Copy result', '复制结果')}
        </Button>
      </div>
      {copied !== undefined && (
        <p role="status">
          {copied
            ? tr('Copied', '已复制')
            : tr('Copy failed. Select the result manually.', '复制失败，请手动选择结果。')}
        </p>
      )}
    </>
  )
}
export function Photo({
  single = false,
  secondary,
  copy,
  modes,
  label,
  value,
  rows,
  children,
  actions,
  notice,
  hint,
}: {
  single?: boolean
  modes: ReactNode
  secondary?: ReactNode
  copy?: string
  label: string
  value?: string
  rows?: [string, ReactNode][]
  children: ReactNode
  actions: { saved: boolean; reset: () => void }
  notice?: string
  hint?: string
}) {
  const { tr } = usePhoto()
  const resultRef = useRef<HTMLOutputElement>(null)
  const [pastResult, setPastResult] = useState(false)
  useEffect(() => {
    const sync = () => setPastResult((resultRef.current?.getBoundingClientRect().bottom ?? 1) <= 0)
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [])
  return (
    <div className={single ? 'meter-layout single' : 'meter-layout'}>
      <Calculator instrument>
        <div className="compact-result" aria-hidden="true" hidden={!pastResult}>
          <span>{label}</span>
          <strong>{value ?? '–'}</strong>
        </div>
        <div className="instrument-heading">{modes}</div>
        <div className="parameters">{children}</div>
        <div className="meter-summary">
          <ResultDisplay
            outputRef={resultRef}
            label={label}
            secondary={
              value ? (
                secondary
              ) : (
                <span role="status">
                  {notice ?? tr('Check the values and range.', '请检查输入值和范围。')}
                </span>
              )
            }
          >
            {value ?? '–'}
          </ResultDisplay>
          {value && !!rows?.length && (
            <dl className="metrics">
              {rows.map(([key, v], i) => (
                <KeyValueRow key={i} label={key} value={v} />
              ))}
            </dl>
          )}
          {hint && <p>{hint}</p>}
          <Actions key={value} value={copy ?? value} reset={actions.reset} />
          {!actions.saved && (
            <p role="status">{tr('Changes could not be saved locally.', '无法在本机保存更改。')}</p>
          )}
        </div>
      </Calculator>
    </div>
  )
}
