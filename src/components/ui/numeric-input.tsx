import { Command, Select } from './controls'
import { useLanguage } from '../../i18n/LanguageProvider'
import { useId } from 'react'
import { decimal } from './decimal'
import { Input } from './input'
import { ChevronDown, Minus, Plus } from 'lucide-react'

interface Props {
  label: string
  unit: string
  draft: string
  displayDraft?: string
  onChange: (draft: string) => void
  precision: number
  instrument?: boolean
  presets?: string[]
  move?: (direction: number) => void
  signed?: boolean
  disabled?: boolean
  accessibleLabel?: string
  validate?: (draft: string) => string | undefined
}

export function NumericInput({
  label,
  unit,
  draft,
  displayDraft,
  onChange,
  precision,
  instrument,
  presets,
  move,
  signed,
  disabled,
  accessibleLabel = label,
  validate,
}: Props) {
  const { t, locale } = useLanguage()
  const inputId = useId(),
    errorId = useId()
  const errorText = validate
    ? validate(draft)
    : draft !== '' && decimal(draft, precision) === null
      ? t.decimal(precision)
      : undefined
  const invalid = Boolean(errorText)
  const shownDraft = displayDraft ?? draft
  if (instrument) {
    const zh = locale === 'zh-Hans',
      menu = `${accessibleLabel} · ${zh ? '预设' : 'Presets'}`
    function step(direction: number) {
      const Icon = direction < 0 ? Minus : Plus
      const name = `${direction < 0 ? (zh ? '减少' : 'Decrease') : zh ? '增加' : 'Increase'} ${accessibleLabel}`
      return (
        move && (
          <Command
            disabled={disabled}
            type="button"
            title={name}
            aria-label={name}
            onClick={() => move(direction)}
          >
            <Icon size={20} />
          </Command>
        )
      )
    }
    return (
      <div className="reading">
        <label htmlFor={inputId}>{label}</label>
        <div className="dial">
          {step(-1)}
          <Input
            className={shownDraft.length > 5 ? 'wide-draft' : undefined}
            id={inputId}
            disabled={disabled}
            inputMode={signed ? 'text' : 'decimal'}
            value={shownDraft}
            aria-label={accessibleLabel}
            aria-invalid={invalid}
            aria-describedby={errorText ? errorId : undefined}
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
              <Select
                disabled={disabled}
                aria-label={menu}
                value=""
                onChange={(e) => onChange(e.target.value)}
              >
                <option disabled value="">
                  {menu}
                </option>
                {presets.map((p) => (
                  <option key={p} value={p}>
                    {p} {unit}
                  </option>
                ))}
              </Select>
            </div>
          )}
        </div>
        {errorText && (
          <p id={errorId} className="field-error" aria-live="polite">
            {errorText}
          </p>
        )}
      </div>
    )
  }
  return (
    <div>
      <label className="number-field" htmlFor={inputId}>
        {label}
        <Input
          id={inputId}
          disabled={disabled}
          inputMode="decimal"
          value={shownDraft}
          aria-label={accessibleLabel}
          aria-invalid={invalid}
          aria-describedby={errorText ? errorId : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
        <span>{unit}</span>
      </label>
      {errorText && (
        <p id={errorId} role="alert">
          {errorText}
        </p>
      )}
    </div>
  )
}
