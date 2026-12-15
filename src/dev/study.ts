export function exposureStudy() {
  const id = new URLSearchParams(location.search).get('study')
  return location.pathname === '/tools/exposure' && id && ['A', 'B', 'C'].includes(id)
    ? id
    : undefined
}
