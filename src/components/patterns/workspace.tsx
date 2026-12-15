import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from 'react'
import { ChevronLeft, X, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { useLanguage } from '../../i18n/LanguageProvider'
import './workspace.css'

export function WorkspaceHeader({ title, children }: { title: string; children?: ReactNode }) {
  const { t } = useLanguage()
  return (
    <header className="workspace-heading">
      <Link to="/" className="workspace-command" aria-label={t.home} title={t.home}>
        <ChevronLeft aria-hidden="true" />
      </Link>
      <h1>{title}</h1>
      <div className="workspace-heading-actions">{children}</div>
    </header>
  )
}

export function WorkspaceCommand({
  icon: Icon,
  label,
  showLabel = false,
  ...props
}: Omit<ComponentProps<'button'>, 'children'> & {
  icon: LucideIcon
  label: string
  showLabel?: boolean
}) {
  return (
    <button type="button" className="workspace-command" aria-label={label} title={label} {...props}>
      <Icon aria-hidden="true" />
      {showLabel && <span>{label}</span>}
    </button>
  )
}

export function WorkspaceSheet({
  title,
  closeLabel,
  onClose,
  returnFocus,
  children,
}: {
  title: string
  closeLabel: string
  onClose: () => void
  returnFocus: () => HTMLElement | null
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const id = useId()
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => {
      element.close()
      returnFocus()?.focus({ preventScroll: true })
    }
  }, [returnFocus])
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [title])
  return (
    <dialog
      ref={dialog}
      className="workspace-sheet"
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="workspace-sheet-content">
        <div className="workspace-sheet-heading">
          <h2 id={id} ref={heading} tabIndex={-1}>
            {title}
          </h2>
          <WorkspaceCommand icon={X} label={closeLabel} onClick={onClose} />
        </div>
        <div className="workspace-sheet-body">{children}</div>
      </div>
    </dialog>
  )
}
