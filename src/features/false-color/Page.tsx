import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import {
  Download,
  Ellipsis,
  ImagePlus,
  Images,
  Settings2,
  Share,
  SlidersHorizontal,
} from 'lucide-react'
import {
  WorkspaceHeader,
  WorkspaceSettingsLink,
  WorkspaceCommand,
  AdaptivePanel,
} from '../../components/patterns/workspace'
import { Button, Segments } from '../../components/ui/controls'
import { Viewer } from '../../components/image/Viewer'
import { useImageImport } from '../../components/image/ImageImport'
import { decode, ImageSizeError } from '../../components/image/pipeline'
import { encode, download, shareable, type Legend } from '../../components/image/export'
import { useLanguage } from '../../i18n/LanguageProvider'
import { read, save } from '../../platform/storage'
import { metadata } from './metadata'
import { assets, high } from './lut'
import { messages, type Copy } from './messages'
import { bands, type RangeOptions } from './mapping'
import { useAnalysis } from './useAnalysis'
import './style.css'

const defaults = { precision: high, size: '2560', format: 'JPEG', legend: 'on' }
const choices = {
  precision: assets.map((a) => String(a.size)),
  size: ['2048', '2560', '3072'],
  format: ['JPEG', 'PNG'],
  legend: ['on', 'off'],
}
const prefix = 'sinyuk.false-color.'
const keys = Object.keys(defaults) as (keyof typeof defaults)[]
function settings() {
  const prefs = { ...defaults }
  for (const k of keys) prefs[k] = read(prefix + k, choices[k], defaults[k])
  return prefs
}
const presets = { all: [0, 255], shadows: [0, 79], mid: [80, 199], lights: [200, 255] } as const

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="fc-row">
      {label}
      {children}
    </label>
  )
}
function Parameters({
  boundsOnly = false,
  m,
  value,
  change,
  draft,
  setDraft,
}: {
  m: Copy
  boundsOnly?: boolean
  value: RangeOptions
  change: (v: RangeOptions) => void
  draft: string[]
  setDraft: (draft: string[]) => void
}) {
  const [a, b] = draft.map(Number)
  const valid = draft.every((s) => /^\d{1,3}$/.test(s)) && a! < b! && b! <= 255
  const preset = Object.entries(presets).find(([, p]) => p[0] === a && p[1] === b)?.[0]
  const bounds = (
    <div className="fc-bounds">
      {[m.low, m.high].map((label, i) => (
        <Row label={label} key={i}>
          <input
            inputMode="numeric"
            aria-invalid={!valid}
            value={draft[i]}
            onChange={(e) => {
              const next = [...draft]
              next[i] = e.target.value
              setDraft(next)
              const low = Number(next[0]),
                high = Number(next[1])
              if (next.every((s) => /^\d{1,3}$/.test(s)) && low < high && high <= 255)
                change({ ...value, low, high })
            }}
          />
        </Row>
      ))}
      {!valid && <p role="alert">{m.invalid}</p>}
    </div>
  )
  if (boundsOnly) return <div className="fc-group">{bounds}</div>
  return (
    <div className="fc-quick">
      <Row label={m.range}>
        <select
          aria-label={m.range}
          value={preset ?? 'custom'}
          onChange={(e) => {
            const [low, high] = presets[e.target.value as keyof typeof presets]
            setDraft([String(low), String(high)])
            change({ ...value, low, high })
          }}
        >
          {Object.keys(presets).map((k) => (
            <option key={k} value={k}>
              {m[k as keyof typeof presets]}
            </option>
          ))}
          <option disabled value="custom">
            {m.custom}
          </option>
        </select>
      </Row>
      {bounds}
      <Row label={m.step}>
        <select
          aria-label={m.step}
          value={value.step}
          onChange={(e) => change({ ...value, step: Number(e.target.value) })}
        >
          {[2, 5, 10, 15, 20, 32, 64].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </Row>
      <Row label={m.contour}>
        <input
          type="checkbox"
          checked={value.contour}
          onChange={(e) => change({ ...value, contour: e.target.checked })}
        />
      </Row>
    </div>
  )
}

function Export({
  image,
  prefs,
  legend,
  m,
}: {
  image: ImageData
  prefs: typeof defaults
  legend: Legend
  m: Copy
}) {
  const request = useRef<Promise<File> | null>(null)
  const [file, setFile] = useState<File>()
  const [error, setError] = useState(false)
  useEffect(() => {
    let active = true
    request.current ??= encode(
      image,
      'false-color',
      `image/${prefs.format.toLowerCase()}`,
      prefs.legend === 'on' ? legend : undefined,
    )
    void request.current.then(
      (value) => {
        if (active) setFile(value)
      },
      () => {
        if (active) setError(true)
      },
    )
    return () => {
      active = false
    }
  }, [image, prefs, legend])

  return (
    <div className="fc-export">
      <p>{m.exportSummary(prefs.format, prefs.legend === 'on')}</p>
      {file ? (
        <div className="fc-export-actions">
          {shareable(file) && (
            <Button
              primary
              onClick={async () => {
                setError(false)
                try {
                  await navigator.share({ files: [file] })
                } catch (error) {
                  if (!(error instanceof DOMException && error.name === 'AbortError'))
                    setError(true)
                }
              }}
            >
              <Share size={18} />
              {m.share}
            </Button>
          )}
          <Button primary={!shareable(file)} onClick={() => download(file)}>
            <Download size={18} />
            {m.download}
          </Button>
        </div>
      ) : (
        !error && <p role="status">{m.preparing}</p>
      )}
      {error && <p role="alert">{file ? m.shareError : m.error}</p>}
    </div>
  )
}

type Panel = 'import' | 'more' | 'settings' | 'parameters' | 'export'
type Request = { file: Blob; size: string; id: number }
type Photo = Request & { image: ImageData }

export default function Page() {
  const { locale } = useLanguage()
  const m = messages[locale]
  const [prefs, setPrefs] = useState(settings)
  const [warning, warn] = useState(false)
  const [request, setRequest] = useState<Request>()
  const [photo, setPhoto] = useState<Photo>()
  const [error, setError] = useState<'decode' | 'tooLarge' | 'paste'>()
  const [classic, setClassic] = useState(true)
  const [range, setRange] = useState({ low: 200, high: 255, step: 5, contour: false })
  const [draft, setDraft] = useState(['200', '255'])
  const [retry, setRetry] = useState(0)
  const [panel, setPanel] = useState<Panel>()
  const queue = useRef(Promise.resolve())
  const opener = useRef<HTMLElement | null>(null)
  const emptyAction = useRef<HTMLButtonElement>(null)
  const moreAction = useRef<HTMLButtonElement>(null)
  const imageId = useRef(0)
  const pending = !!request

  const startDecode = useCallback((file: Blob, size: string) => {
    setError(undefined)
    setRequest({ file, size, id: ++imageId.current })
  }, [])
  const importFile = useCallback(
    (file: Blob) => startDecode(file, prefs.size),
    [startDecode, prefs.size],
  )
  const pasteError = useCallback(() => setError('paste'), [])
  const source = useImageImport(importFile, pasteError)

  useEffect(() => {
    if (!request) return
    const controller = new AbortController()
    const { signal } = controller
    queue.current = queue.current.then(async () => {
      const current = () => !signal.aborted && request.id === imageId.current
      if (!current()) return
      try {
        const image = await decode(request.file, Number(request.size), signal)
        if (current()) setPhoto({ ...request, image })
      } catch (error) {
        if (current()) setError(error instanceof ImageSizeError ? 'tooLarge' : 'decode')
      } finally {
        if (current()) setRequest(undefined)
      }
    })
    return () => controller.abort()
  }, [request])

  function update(next: typeof defaults) {
    if (next.size !== prefs.size) {
      const file = pending ? request?.file : photo?.file
      if (file) startDecode(file, next.size)
    }
    setPrefs(next)
    warn(!keys.map((key) => save(prefix + key, next[key])).every(Boolean))
  }

  function open(next: Panel, event: MouseEvent<HTMLElement>) {
    opener.current = event.currentTarget
    setPanel(next)
  }
  const close = () => setPanel(undefined)
  const restoreFocus = useCallback(() => {
    if (opener.current?.isConnected) return opener.current
    return moreAction.current ?? emptyAction.current
  }, [])

  const analysis = useAnalysis(
    photo?.image,
    classic ? prefs.precision : '',
    classic ? null : range,
    retry,
  )
  const result = analysis?.result
  const steps = classic ? [] : bands(range)
  const legend: Legend = {
    title: classic
      ? `${m.classic} ${result?.size}³ · ${m.neutral}`
      : `${m.lum} · ${m.step} ${range.step}${range.contour ? ` · ${m.contour}` : ''}`,
    left: String(classic ? 0 : range.low),
    right: String(classic ? 255 : range.high),
    colors: (result?.colors ?? steps.map((step) => step.color)).map(
      (color) => `rgb(${color.join(',')})`,
    ),
  }
  const caption =
    photo && result
      ? `${photo.image.width} × ${photo.image.height} px · ${result.engine}${result.size && String(result.size) !== prefs.precision ? ` · ${m.fallback}` : ''}`
      : undefined
  const alert = error ? <p role="alert">{m[error]}</p> : null
  const parameterProps = { m, value: range, change: setRange, draft, setDraft }
  const parameters = !classic && (
    <>
      <Parameters {...parameterProps} boundsOnly />
      <details className="fc-bands">
        <summary>{m.bands}</summary>
        <ul>
          {steps.map(({ start, end, color }) => (
            <li key={start}>
              <span aria-hidden="true" style={{ backgroundColor: `rgb(${color.join(',')})` }} />
              {start === end ? start : `${start}–${end}`}
            </li>
          ))}
        </ul>
      </details>
    </>
  )
  const panelTitles = {
    import: m.import,
    more: m.more,
    settings: m.settings,
    parameters: m.parameters,
    export: m.export,
  }

  return (
    <div
      className="fc"
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes('Files')) event.preventDefault()
      }}
      onDrop={(event) => {
        if (!event.dataTransfer.files.length) return
        event.preventDefault()
        if (!panel) source.accept(event.dataTransfer.files[0]!)
      }}
    >
      <WorkspaceHeader title={metadata.name[locale]}>
        {photo ? (
          <>
            <WorkspaceCommand
              icon={Share}
              label={m.export}
              disabled={!result || pending}
              aria-haspopup="dialog"
              onClick={(event) => open('export', event)}
            />
            <WorkspaceCommand
              ref={moreAction}
              icon={Ellipsis}
              label={m.more}
              aria-haspopup="dialog"
              onClick={(event) => open('more', event)}
            />
          </>
        ) : (
          <WorkspaceCommand
            icon={Settings2}
            label={m.settings}
            aria-haspopup="dialog"
            onClick={(event) => open('settings', event)}
          />
        )}
      </WorkspaceHeader>

      {photo ? (
        <Viewer key={photo.id} image={photo.image} result={result?.pixels}>
          <div className="fc-observe">
            {pending && (
              <p role="status" className="fc-feedback">
                {m.opening}
              </p>
            )}
            {error && <div className="fc-feedback">{alert}</div>}
            {!result &&
              !pending &&
              (analysis?.error ? (
                <div className="fc-feedback" role="alert">
                  {m[analysis.error]}{' '}
                  <button className="fc-retry" onClick={() => setRetry(retry + 1)}>
                    {m.retry}
                  </button>
                </div>
              ) : (
                <p role="status" className="fc-feedback">
                  {m.loading}
                </p>
              ))}
            {result && (
              <div className="fc-scale">
                <div className="fc-swatches" aria-hidden="true">
                  {legend.colors.map((color, i) => (
                    <span
                      key={i}
                      style={{ backgroundColor: color }}
                      title={classic ? String(i) : `${steps[i]!.start}–${steps[i]!.end}`}
                    />
                  ))}
                </div>
                <div className="fc-scale-labels">
                  <span>{legend.left}</span>
                  <span>{legend.title}</span>
                  <span>{legend.right}</span>
                </div>
              </div>
            )}
            <div className="fc-mode">
              <Segments label={m.mode}>
                <button aria-pressed={classic} onClick={() => setClassic(true)}>
                  {m.classic}
                </button>
                <button aria-pressed={!classic} onClick={() => setClassic(false)}>
                  {m.lum}
                </button>
              </Segments>
              {!classic && (
                <WorkspaceCommand
                  icon={SlidersHorizontal}
                  label={m.parameters}
                  aria-haspopup="dialog"
                  onClick={(event) => open('parameters', event)}
                />
              )}
            </div>
            {!classic && <Parameters {...parameterProps} />}
          </div>
        </Viewer>
      ) : (
        <section className="fc-empty" aria-labelledby="fc-empty-title">
          <div className="fc-empty-symbol" aria-hidden="true">
            <Images size={42} strokeWidth={1.45} />
            <span>
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
          <div>
            <h2 id="fc-empty-title">{m.empty}</h2>
            <p>{m.description}</p>
          </div>
          <Button
            ref={emptyAction}
            primary
            aria-haspopup="dialog"
            onClick={(event) => open('import', event)}
          >
            <ImagePlus size={20} />
            {m.import}
          </Button>
          {pending ? (
            <p role="status">{m.opening}</p>
          ) : (
            (alert ?? <p className="fc-private">{m.local}</p>)
          )}
        </section>
      )}
      {source.inputs}

      {panel && (
        <AdaptivePanel
          title={panelTitles[panel]}
          presentation={
            panel === 'more' ? 'commands' : panel === 'parameters' ? 'parameters' : 'dialog'
          }
          closeLabel={m.cancel}
          onClose={close}
          returnFocus={restoreFocus}
        >
          {panel === 'import' && (
            <div className="command-list">
              {source.sources.map(({ id, icon, label }) => (
                <WorkspaceCommand
                  key={id}
                  icon={icon}
                  label={label}
                  showLabel
                  onClick={(event) => {
                    event.currentTarget.closest('dialog')?.close()
                    void source.choose(id)
                    close()
                  }}
                />
              ))}
            </div>
          )}
          {panel === 'more' && (
            <>
              <div className="command-list">
                <WorkspaceCommand
                  icon={ImagePlus}
                  label={m.replace}
                  showLabel
                  onClick={() => setPanel('import')}
                />
                <WorkspaceCommand
                  icon={Settings2}
                  label={m.settings}
                  showLabel
                  onClick={() => setPanel('settings')}
                />
                <WorkspaceSettingsLink onClose={close}/>
              </div>
              {caption && <p className="fc-caption">{caption}</p>}
            </>
          )}
          {panel === 'settings' && (
            <>
              <div className="fc-group">
                {(['precision', 'size', 'format'] as const).map((key) => (
                  <Row key={key} label={m[key]}>
                    <select
                      aria-label={m[key]}
                      value={prefs[key]}
                      onChange={(event) => update({ ...prefs, [key]: event.target.value })}
                    >
                      {choices[key].map((value) => (
                        <option key={value} value={value}>
                          {value}
                          {key === 'size' ? ' px' : key === 'precision' ? '³' : ''}
                        </option>
                      ))}
                    </select>
                  </Row>
                ))}
                <Row label={m.legend}>
                  <input
                    type="checkbox"
                    checked={prefs.legend === 'on'}
                    onChange={(event) =>
                      update({ ...prefs, legend: event.target.checked ? 'on' : 'off' })
                    }
                  />
                </Row>
                <div className="fc-row">
                  {m.watermark}
                  <span>{m.fixed}</span>
                </div>
              </div>
              <WorkspaceCommand
                icon={Settings2}
                label={m.reset}
                showLabel
                onClick={() => update(defaults)}
              />
              {warning && <p role="alert">{m.warning}</p>}
            </>
          )}
          {panel === 'parameters' && parameters}
          {panel === 'export' && result && (
            <Export image={result.pixels} prefs={prefs} legend={legend} m={m} />
          )}
        </AdaptivePanel>
      )}
    </div>
  )
}
