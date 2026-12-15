import type { ComponentProps, ReactNode, Ref } from 'react'
import { Button as AriaButton, type ButtonProps } from 'react-aria-components'

type CommandProps = ButtonProps & {
  ref?: Ref<HTMLButtonElement>
  disabled?: boolean
  title?: string
}
export function Command({ disabled, className = '', ...props }: CommandProps) {
  return <AriaButton isDisabled={disabled} className={className} {...props} />
}
type ActionProps = Omit<CommandProps, 'style' | 'className' | 'isDisabled'>
const variants = {
  standard: 'action',
  primary: 'action primary',
  quiet: 'quiet-action',
  preset: 'preset-action',
  picker: 'picker-action',
}
export function Button({
  primary,
  variant = 'standard',
  ...props
}: ActionProps & { primary?: boolean; variant?: keyof typeof variants }) {
  return <Command {...props} className={variants[primary ? 'primary' : variant]} />
}
type NativeProps<T extends 'input' | 'select'> = Omit<
  ComponentProps<T>,
  'style' | 'className' | 'type'
>
export function Select(props: NativeProps<'select'>) {
  return <select {...props} />
}
export function Checkbox(props: NativeProps<'input'>) {
  return <input {...props} type="checkbox" />
}
export function Slider(props: NativeProps<'input'>) {
  return <input {...props} type="range" />
}
export function Disclosure({
  label,
  children,
  className,
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <details className={className}>
      <summary>{label}</summary>
      {children}
    </details>
  )
}
export function FormRow({
  label,
  children,
  grouped,
}: {
  label: string
  children: ReactNode
  grouped?: boolean
}) {
  return (
    <label className={grouped ? 'form-row' : 'number-field'}>
      {label}
      {children}
    </label>
  )
}
export function FormSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="grid min-w-0">
      <legend className="py-1">{label}</legend>
      {children}
    </fieldset>
  )
}

export function Segments({
  label,
  children,
  mode,
}: {
  label: string
  children: ReactNode
  mode?: boolean
}) {
  return (
    <div
      role="group"
      data-mode-selector={mode || undefined}
      aria-label={label}
      className="modes"
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
        const buttons = Array.from(
          event.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'),
        )
        const index = buttons.indexOf(event.target as HTMLButtonElement)
        if (index < 0) return
        const offset = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
        if (!offset) return
        event.preventDefault()
        const next = buttons[(index + offset + buttons.length) % buttons.length]!
        next.focus()
        next.click()
      }}
    >
      {children}
    </div>
  )
}

export function ResultDisplay({
  outputRef,
  label,
  children,
  secondary,
}: {
  outputRef?: Ref<HTMLOutputElement>
  label: string
  children: ReactNode
  secondary?: ReactNode
}) {
  return (
    <div className="result">
      <span>{label}</span>
      <output
        ref={outputRef}
        aria-label={label}
        className={typeof children === 'string' && children.length > 10 ? 'long-value' : undefined}
      >
        {children}
      </output>
      {secondary && <div className="secondary">{secondary}</div>}
    </div>
  )
}

export function KeyValueRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
