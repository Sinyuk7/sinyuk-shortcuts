import { CircleHelp } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { useLanguage } from '../i18n/LanguageProvider'
import { AdaptivePanel, WorkspaceCommand } from '../components/patterns/workspace'

export function Help({ load, title }: { load: () => Promise<string>; title: string }) {
  const { locale, t } = useLanguage(),
    zh = locale === 'zh-Hans'
  const label = zh ? '帮助' : 'Help',
    close = zh ? '关闭' : 'Close'
  const trigger = useRef<HTMLButtonElement>(null)
  const restore = useCallback(() => trigger.current, [])
  const [visible, show] = useState(false)
  const [html, setHtml] = useState<string | null>('')
  function open() {
    show(true)
    setHtml('')
    void load()
      .then(setHtml)
      .catch(() => setHtml(null))
  }
  return (
    <>
      <WorkspaceCommand
        ref={trigger}
        className="help-open"
        icon={CircleHelp}
        label={label}
        aria-haspopup="dialog"
        onClick={open}
      />
      {visible && (
        <AdaptivePanel
          title={title + ' · ' + label}
          presentation="help"
          closeLabel={close}
          returnFocus={restore}
          onClose={() => show(false)}
        >
          {html === null ? (
            <p role="alert">{t.loadError}</p>
          ) : html ? (
            <article dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <p role="status">{t.loading}</p>
          )}
        </AdaptivePanel>
      )}
    </>
  )
}
