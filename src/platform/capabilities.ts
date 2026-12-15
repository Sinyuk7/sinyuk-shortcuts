// Presence is not permission, device availability, or a successful invocation.
export function capabilities(env: Pick<Window, 'isSecureContext' | 'navigator'> = window) {
  const secure = env.isSecureContext
  const status = (present: boolean) =>
    !secure ? 'HTTPS required' : present ? 'Available' : 'Unsupported'
  return {
    'Offline API': status('serviceWorker' in env.navigator),
    'Camera and microphone API': !secure
      ? 'HTTPS required'
      : typeof env.navigator.mediaDevices?.getUserMedia === 'function'
        ? 'Permission required'
        : 'Unsupported',
    'Share API': status(typeof env.navigator.share === 'function'),
  }
}
