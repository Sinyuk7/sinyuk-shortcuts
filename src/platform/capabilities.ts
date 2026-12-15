// Presence is not permission, device availability, or a successful invocation.
export function capabilities(env: Pick<Window, 'isSecureContext' | 'navigator'> = window) {
  const secure = env.isSecureContext
  const status = (present: boolean): 'https' | 'available' | 'unsupported' =>
    !secure ? 'https' : present ? 'available' : 'unsupported'
  return {
    offline: status('serviceWorker' in env.navigator),
    media: !secure
      ? 'https'
      : typeof env.navigator.mediaDevices?.getUserMedia === 'function'
        ? 'permission'
        : 'unsupported',
    share: status(typeof env.navigator.share === 'function'),
  } as const
}
