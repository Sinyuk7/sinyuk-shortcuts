import { useRegisterSW } from 'virtual:pwa-register/react'
import { useEffect, useState } from 'react'
export function Update() {
  const [failed, setFailed] = useState(false)
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>()
  const {
    needRefresh: [ready, setReady],
    updateServiceWorker,
  } = useRegisterSW({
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
  if (!ready && !failed) return null
  return (
    <aside className="toast" role="status">
      {failed ? 'Offline setup failed.' : 'Update available'}
      <button
        onClick={() => {
          setReady(false)
          setFailed(false)
        }}
      >
        {failed ? 'Dismiss' : 'Later'}
      </button>
      {!failed && (
        <button onClick={() => void updateServiceWorker(true).catch(() => setFailed(true))}>
          Update
        </button>
      )}
    </aside>
  )
}
