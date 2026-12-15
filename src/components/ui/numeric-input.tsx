import { useLanguage } from '../../i18n/LanguageProvider'
import { useId } from 'react'
import { decimal } from './decimal'
import { Input } from './input'
import { ChevronDown, Minus, Plus } from 'lucide-react'

interface Props {
  label: string
  unit: string
  draft: string
  onChange: (draft: string) => void
  precision: number
  instrument?: boolean
  presets?: string[]
  move?: (direction: number) => void
  signed?: boolean
  invalidValue?: boolean
}

export function NumericInput({
  label,
  unit,
  draft,
  onChange,
  precision,
  instrument,
  presets,
  move,
  signed,
  invalidValue,
}: Props) {
  const { t, locale } = useLanguage()
  const id = useId()
  const invalid = draft !== '' && decimal(draft, precision) === null
  if (instrument) {
    const zh = locale === 'zh-Hans',
      menu = `${label} · ${zh ? '预设' : 'Presets'}`
    function step(direction: number) {
      const Icon = direction < 0 ? Minus : Plus
      const name = `${direction < 0 ? (zh ? '减少' : 'Decrease') : zh ? '增加' : 'Increase'} ${label}`
      return (
        move && (
          <button type="button" title={name} aria-label={name} onClick={() => move(direction)}>
            <Icon size={20} />
          </button>
        )
      )
    }
    return (
      <div className="reading">
        <label htmlFor={id}>{label}</label>
        <div className="dial">
          {step(-1)}
          <Input
            className={draft.length > 5 ? 'wide-draft' : undefined}
            id={id}
            inputMode={signed ? 'text' : 'decimal'}
            value={draft}
            aria-invalid={invalidValue ?? invalid}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (move && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
                e.preventDefault()
                move(e.key === 'ArrowUp' ? 1 : -1)
              }
            }}
          />
          {unit && <span>{unit}</span>}
          {step(1)}
          {presets && (
            <div className="preset" title={menu}>
              <ChevronDown size={18} />
              <select aria-label={menu} value="" onChange={(e) => onChange(e.target.value)}>
                <option disabled value="">
                  {menu}
                </option>
                {presets.map((p) => (
                  <option key={p} value={p}>
                    {p} {unit}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>
    )
  }
  return (
    <div>
      <label className="number-field">
        {label}
        <Input
          inputMode="decimal"
          value={draft}
          aria-invalid={invalid}
          aria-describedby={invalid ? id : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
        <span>{unit}</span>
      </label>
      {invalid && (
        <p id={id} role="alert">
          {t.decimal(precision)}
        </p>
      )}
    </div>
  )
}
