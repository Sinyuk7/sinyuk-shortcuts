// Keep the user's draft separate from the number used for calculations.
export function decimal(draft: string, precision: number) {
  const normalized = draft.trim().replace(',', '.')
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) return null
  const value = Number(normalized)
  const digits = normalized.split('.')[1]?.length ?? 0
  return Number.isFinite(value) && digits <= precision ? value : null
}

export function numberDraft(value: number, precision = 20) {
  return value.toLocaleString('en-US', {
    maximumFractionDigits: Math.abs(value) < 10 ** -precision ? 20 : precision,
    useGrouping: false,
  })
}
