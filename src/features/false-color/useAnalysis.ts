import { useEffect, useRef, useState } from 'react'
import { gpu } from './gpu'
import { assets, load } from './lut'
import { ramp, type RangeOptions, type RGB, type Lut } from './mapping'

type Output = { pixels: ImageData; size?: number; colors?: RGB[]; engine: string }
export function useAnalysis(
  image: ImageData | undefined,
  precision: string,
  range: RangeOptions | null,
  retry: number,
) {
  const worker = useRef<Worker | null>(null),
    seq = useRef(0)
  const [state, set] = useState<{
    image: ImageData
    precision: string
    range: RangeOptions | null
    retry: number
    result?: Output
    error?: 'missing' | 'failed'
  }>()
  const isLuminance = !!range
  useEffect(
    () => () => {
      worker.current?.terminate()
      worker.current = null
    },
    [image, isLuminance],
  )
  useEffect(() => {
    if (!image) return
    const working = image
    const controller = new AbortController(),
      { signal } = controller,
      id = ++seq.current
    const key = { image, precision, range, retry }
    function fail(error: 'missing' | 'failed') {
      if (!signal.aborted) set({ ...key, error })
    }
    function cpu(options: RangeOptions | Lut, colors?: RGB[]) {
      const first = !worker.current || 'size' in options
      const w = (worker.current ??= new Worker(new URL('./process.worker.ts', import.meta.url), {
        type: 'module',
      }))
      w.onerror = () => {
        if (worker.current !== w) return
        w.terminate()
        worker.current = null
        fail('failed')
      }
      w.onmessage = ({ data }) => {
        if (signal.aborted || data.id !== id) return
        if ('size' in options) {
          w.terminate()
          worker.current = null
        }
        set({
          ...key,
          result: {
            pixels: new ImageData(data.pixels, working.width, working.height),
            size: 'size' in options ? options.size : undefined,
            colors,
            engine: 'CPU',
          },
        })
      }
      w.postMessage({ image: first ? working : undefined, options, id })
    }
    async function run() {
      if (range) {
        cpu(range)
        return
      }
      const choices = assets.filter((a) => a.size <= Number(precision))
      let backup: Lut | undefined
      for (const asset of choices) {
        const lut = await load(asset, signal).catch(() => null)
        if (signal.aborted) return
        if (!lut) continue
        const colors = ramp(lut)
        try {
          const pixels = gpu(working, lut)
          if (pixels) {
            set({ ...key, result: { pixels, colors, size: lut.size, engine: 'GPU' } })
            return
          }
        } catch {
          if (asset !== choices.at(-1)) {
            backup = lut
            continue
          }
        }
        cpu(lut, colors)
        return
      }
      if (backup) cpu(backup, ramp(backup))
      else fail('missing')
    }
    void run().catch(() => fail('failed'))
    return () => controller.abort()
  }, [image, precision, range, retry])
  return state &&
    state.image === image &&
    state.precision === precision &&
    state.range === range &&
    state.retry === retry
    ? state
    : undefined
}
