import type { ComponentProps, ReactNode } from 'react'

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
  label,
  children,
  secondary,
}: {
  label: string
  children: ReactNode
  secondary?: ReactNode
}) {
  return (
    <div className="result">
      <span>{label}</span>
      <output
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
