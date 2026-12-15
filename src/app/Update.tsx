import { useRegisterSW } from 'virtual:pwa-register/react'
import { useState } from 'react'
export function Update() {
  const [failed, setFailed] = useState(false)
  const {
    needRefresh: [ready, setReady],
    updateServiceWorker,
  } = useRegisterSW({ onRegisterError: () => setFailed(true) })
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
