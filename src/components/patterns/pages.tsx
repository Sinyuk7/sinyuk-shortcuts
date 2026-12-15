import type { ReactNode } from 'react'

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header>
      <h1>{title}</h1>
      {children}
    </header>
  )
}

export function Calculator({
  children,
  instrument = false,
}: {
  children: ReactNode
  instrument?: boolean
}) {
  return <div className={instrument ? 'calculator instrument' : 'calculator'}>{children}</div>
}

export function Converter({ source, target }: { source: ReactNode; target: ReactNode }) {
  return (
    <div className="converter">
      {source}
      {target}
    </div>
  )
}

export function Workspace({ preview, inspector }: { preview: ReactNode; inspector: ReactNode }) {
  return (
    <div className="workspace">
      <div className="preview">{preview}</div>
      <div className="inspector">{inspector}</div>
    </div>
  )
}
