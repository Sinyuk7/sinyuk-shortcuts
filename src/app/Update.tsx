import { Command } from '../components/ui/controls'
import { useLanguage } from '../i18n/LanguageProvider'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { useEffect, useRef, useState } from 'react'
export type OfflineState = 'unconfirmed' | 'preparing' | 'prepared' | 'setupFailed'
export function Update({ onOffline }: { onOffline: (state: OfflineState) => void }) {
  const { t } = useLanguage()
  const [phase, setPhase] = useState<'idle' | 'updating' | 'stalled'>('idle')
  const reloading = useRef(false)
  function reload() {
    if (reloading.current) return
    reloading.current = true
    window.location.reload()
  }
  const [failed, setFailed] = useState(false)
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>()
  const {
    needRefresh: [ready, setReady],
    updateServiceWorker,
  } = useRegisterSW({
    onNeedReload: reload,
    onRegisteredSW: (_, reg) => setRegistration(reg),
    onOfflineReady: () => onOffline('prepared'),
    onRegisterError: () => {
      onOffline('setupFailed')
      setFailed(true)
    },
  })
  useEffect(() => {
    if (!registration) return
    let worker: ServiceWorker | null
    function report() {
      if (
        registration?.active?.state === 'activated' ||
        worker?.state === 'installed' ||
        worker?.state === 'activated' ||
        worker?.state === 'activating'
      )
        onOffline('prepared')
      else if (worker?.state === 'redundant') onOffline('setupFailed')
      else onOffline(worker ? 'preparing' : 'unconfirmed')
    }
    function observe() {
      worker?.removeEventListener('statechange', report)
      worker = registration!.installing ?? registration!.waiting ?? registration!.active
      worker?.addEventListener('statechange', report)
      report()
    }
    observe()
    registration.addEventListener('updatefound', observe)
    return () => {
      registration.removeEventListener('updatefound', observe)
      worker?.removeEventListener('statechange', report)
    }
  }, [registration, onOffline])
  useEffect(() => {
    if (!registration) return
    function check() {
      if (document.hidden || !registration?.active || registration.installing) return
      if (registration.waiting) setReady(true)
      else if (navigator.onLine)
        void registration.update().catch(() => {
          // A transient network failure should not disable the cached app.
        })
    }
    document.addEventListener('visibilitychange', check)
    window.addEventListener('online', check)
    const timer = window.setInterval(check, 3600000)
    return () => {
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('online', check)
      window.clearInterval(timer)
    }
  }, [registration, setReady])
  useEffect(() => {
    if (phase !== 'updating') return
    if (!registration?.waiting) {
      reload()
      return
    }
    const workers = navigator.serviceWorker
    workers.addEventListener('controllerchange', reload)
    const timer = window.setTimeout(() => setPhase('stalled'), 10000)
    void updateServiceWorker().catch(() => setPhase('stalled'))
    return () => {
      window.clearTimeout(timer)
      workers.removeEventListener('controllerchange', reload)
    }
  }, [phase, registration, updateServiceWorker])
  if (phase === 'updating')
    return (
      <aside className="toast" role="status">
        {t.updating}
      </aside>
    )
  if (phase === 'stalled')
    return (
      <aside className="toast" role="status">
        {t.delayed} <Command onClick={reload}>{t.reload}</Command>
      </aside>
    )
  if (!ready && !failed) return null
  return (
    <aside className="toast" role="status">
      {failed ? t.setupError : t.ready}
      <Command
        onClick={() => {
          setReady(false)
          setFailed(false)
        }}
      >
        {failed ? t.dismiss : t.later}
      </Command>
      {!failed && <Command onClick={() => setPhase('updating')}>{t.update}</Command>}
    </aside>
  )
}
