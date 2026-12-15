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

export function ResultDisplay({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="result">
      <span>{label}</span>
      <output aria-label={label}>{children}</output>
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
