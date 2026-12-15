import {
  createContext,
  useContext,
  useLayoutEffect,
  useId,
  useRef,
  type ComponentProps,
  type ReactNode,
  type Ref,
} from 'react'
import { createPortal } from 'react-dom'
import { Command } from '../ui/controls'
import { ChevronLeft, Settings, X, type LucideIcon } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { useLanguage } from '../../i18n/LanguageProvider'
import './workspace.css'

export const ToolbarSlot = createContext<HTMLDivElement | null>(null)
export function VisualContent({
  children,
  onDragOver,
  onDrop,
}: Pick<ComponentProps<'div'>, 'children' | 'onDragOver' | 'onDrop'>) {
  return (
    <div className="visual-content" onDragOver={onDragOver} onDrop={onDrop}>
      {children}
    </div>
  )
}
type ToolbarAction = Pick<
  ComponentProps<typeof WorkspaceCommand>,
  'label' | 'icon' | 'disabled' | 'ref' | 'onClick' | 'aria-haspopup'
>
export function ToolbarActions({
  items,
}: {
  items: [ToolbarAction] | [ToolbarAction, ToolbarAction]
}) {
  const slot = useContext(ToolbarSlot)
  return (
    slot &&
    createPortal(
      items.map(({ icon, label, disabled, ref, onClick, 'aria-haspopup': popup }, i) => (
        <WorkspaceCommand
          key={i}
          icon={icon}
          label={label}
          disabled={disabled}
          ref={ref}
          onClick={onClick}
          aria-haspopup={popup}
        />
      )),
      slot,
    )
  )
}
export function WorkspaceHeader({
  title,
  toolbar,
}: {
  title: string
  toolbar: Ref<HTMLDivElement>
}) {
  const { state } = useLocation()
  const { t } = useLanguage()
  return (
    <header className="workspace-heading">
      <Link
        to="/"
        state={{ category: state?.category }}
        className="workspace-command"
        aria-label={t.home}
        title={t.home}
      >
        <ChevronLeft aria-hidden="true" />
      </Link>
      <h1>{title}</h1>
      <div className="workspace-heading-actions" ref={toolbar} />
    </header>
  )
}

export function WorkspaceSettingsLink({ onClose }: { onClose: () => void }) {
  const { pathname, state } = useLocation()
  const { locale } = useLanguage()
  return (
    <Link
      className="workspace-command"
      to="/settings"
      state={{ from: pathname, category: state?.category }}
      onClick={onClose}
    >
      <Settings aria-hidden="true" />
      {locale === 'en' ? 'App settings' : '应用设置'}
    </Link>
  )
}

export function WorkspaceCommand({
  icon: Icon,
  label,
  showLabel = false,
  className = '',
  ...props
}: Omit<ComponentProps<typeof Command>, 'children' | 'className' | 'style'> & {
  className?: string
  icon: LucideIcon
  label: string
  showLabel?: boolean
}) {
  return (
    <Command
      type="button"
      className={`workspace-command ${className}`}
      aria-label={label}
      title={label}
      {...props}
    >
      <Icon aria-hidden="true" />
      {showLabel && <span>{label}</span>}
    </Command>
  )
}

export function AdaptivePanel({
  title,
  closeLabel,
  presentation = 'dialog',
  onClose,
  returnFocus,
  children,
}: {
  title: string
  closeLabel: string
  presentation?: 'dialog' | 'commands' | 'parameters' | 'help'
  onClose: () => void
  returnFocus: () => HTMLElement | null
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const id = useId()
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => {
      element.close()
      returnFocus()?.focus({ preventScroll: true })
    }
  }, [returnFocus])
  useLayoutEffect(() => {
    const element = dialog.current!
    element.scrollTop = 0
    heading.current?.focus({ preventScroll: true })
    if (presentation !== 'commands' && presentation !== 'parameters') return
    const position = () => {
      const anchor = returnFocus()
      if (!anchor) return
      const rect = anchor.getBoundingClientRect()
      const gap = parseFloat(getComputedStyle(element).getPropertyValue('--space-3'))
      const left = Math.max(
        gap,
        Math.min(rect.right, window.innerWidth - gap) - element.offsetWidth,
      )
      const below = rect.bottom + gap
      const top =
        below + element.offsetHeight <= window.innerHeight - gap
          ? below
          : Math.max(gap, rect.top - gap - element.offsetHeight)
      element.style.setProperty('--panel-x', left + 'px')
      element.style.setProperty('--panel-y', top + 'px')
    }
    position()
    const observer = new ResizeObserver(position)
    observer.observe(element)
    window.addEventListener('resize', position)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', position)
    }
  }, [title, presentation, returnFocus])
  return (
    <dialog
      ref={dialog}
      className="workspace-sheet"
      data-presentation={presentation}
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
