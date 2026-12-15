import { CircleHelp, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useLanguage } from '../i18n/LanguageProvider'
export function Help({ load, title }: { load: () => Promise<string>; title: string }) {
  const { locale, t } = useLanguage(),
    zh = locale === 'zh-Hans'
  const label = zh ? '帮助' : 'Help',
    close = zh ? '关闭' : 'Close'
  const dialog = useRef<HTMLDialogElement>(null)
  const [html, setHtml] = useState<string | null>('')
  function open() {
    dialog.current?.showModal()
    dialog.current?.scrollTo(0, 0)
    setHtml('')
    void load()
      .then(setHtml)
      .catch(() => setHtml(null))
  }
  return (
    <>
      <button className="help-open" title={label} aria-label={label} onClick={open}>
        <CircleHelp />
      </button>
      <dialog ref={dialog} className="help" aria-label={`${title} · ${label}`}>
        <div>
          <strong>{title}</strong>
          <button title={close} aria-label={close} onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        {html === null ? (
          <p role="alert">{t.loadError}</p>
        ) : html ? (
          <article dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <p role="status">{t.loading}</p>
        )}
      </dialog>
    </>
  )
}
