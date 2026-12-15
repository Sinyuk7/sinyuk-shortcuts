import { useLanguage } from '../../i18n/LanguageProvider'
import { useId } from 'react'
import { decimal } from './decimal'
import { Input } from './input'

interface Props {
  label: string
  unit: string
  draft: string
  onChange: (draft: string) => void
  precision: number
}

export function NumericInput({ label, unit, draft, onChange, precision }: Props) {
  const { t } = useLanguage()
  const id = useId()
  const invalid = draft !== '' && decimal(draft, precision) === null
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
