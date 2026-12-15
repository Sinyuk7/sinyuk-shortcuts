import manifest from './assets/lut-manifest.json'
import type { Lut } from './mapping'
const urls = import.meta.glob<string>('./assets/*.gz', {
  query: '?url',
  import: 'default',
  eager: true,
})
export const assets = Object.values(manifest.assets).sort((a, b) => b.size - a.size)
export const high = String(manifest.default_size)
export async function load(asset: (typeof assets)[number], signal: AbortSignal): Promise<Lut> {
  const url = urls[`./assets/${asset.file}`]!
  const response = await fetch(url, { signal })
  if (!response.ok) throw Error('fetch')
  const payload = await response.arrayBuffer()
  signal.throwIfAborted()
  const header = new Uint8Array(payload, 0, 2)
  const raw =
    header[0] === 31 && header[1] === 139
      ? await new Response(
          new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip')),
        ).arrayBuffer()
      : payload
  signal.throwIfAborted()
  if (raw.byteLength !== asset.raw_bytes || raw.byteLength !== asset.size ** 3 * 4)
    throw Error('length')
  if (crypto.subtle) {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', raw))
    if (Array.from(digest, (v) => v.toString(16).padStart(2, '0')).join('') !== asset.raw_sha256)
      throw Error('digest')
  }
  return { size: asset.size, bytes: new Uint8Array(raw) }
}
