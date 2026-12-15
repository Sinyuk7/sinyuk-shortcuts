import type { ComponentProps, ReactNode, Ref } from 'react'

export function Button({ primary, ...props }: ComponentProps<'button'> & { primary?: boolean }) {
  return <button type="button" className={primary ? 'action primary' : 'action'} {...props} />
}

export function Segments({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="modes">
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
