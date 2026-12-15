import { useLanguage } from '../i18n/LanguageProvider'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { useEffect, useRef, useState } from 'react'
export function Update() {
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
    onRegisterError: () => setFailed(true),
  })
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
        {t.delayed} <button onClick={reload}>{t.reload}</button>
      </aside>
    )
  if (!ready && !failed) return null
  return (
    <aside className="toast" role="status">
      {failed ? t.setupError : t.ready}
      <button
        onClick={() => {
          setReady(false)
          setFailed(false)
        }}
      >
        {failed ? t.dismiss : t.later}
      </button>
      {!failed && <button onClick={() => setPhase('updating')}>{t.update}</button>}
    </aside>
  )
}
