import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Maximize2, Minimize2, Scan, ZoomIn, ZoomOut, Layers2 } from 'lucide-react'
import { WorkspaceCommand } from '../patterns/workspace'
import { useLanguage } from '../../i18n/LanguageProvider'
import './image.css'

const copy = {
  en: {
    original: 'Original',
    result: 'Result',
    fit: 'Fit',
    zoom: 'Zoom in',
    out: 'Zoom out',
    expand: 'Fullscreen',
    close: 'Exit fullscreen',
    controls: 'Image controls',
  },
  'zh-Hans': {
    original: '原图',
    result: '结果',
    fit: '适合窗口',
    zoom: '放大',
    out: '缩小',
    expand: '全屏',
    close: '退出全屏',
    controls: '图像观察',
  },
}

const initial = { x: 0, y: 0, z: 1 }
type Point = { x: number; y: number }
const distance = ([a, b]: Point[]) => (a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0)

export function Viewer({
  image,
  result,
  children,
}: {
  image: ImageData
  result?: ImageData
  children: ReactNode
}) {
  const m = copy[useLanguage().locale]
  const canvas = useRef<HTMLCanvasElement>(null)
  const fullscreen = useRef<HTMLDialogElement>(null)
  const fullscreenButton = useRef<HTMLButtonElement>(null)
  const points = useRef(new Map<number, Point>())
  const [view, set] = useState(initial)
  const [original, toggle] = useState(false)
  const [full, expand] = useState(false)
  const pixels = original ? image : (result ?? image)
  useEffect(() => {
    const element = canvas.current!
    const draw = () => element.getContext('2d')?.putImageData(pixels, 0, 0)
    draw()
    element.addEventListener('contextrestored', draw)
    return () => element.removeEventListener('contextrestored', draw)
  }, [pixels])
  useEffect(() => {
    const dialog = fullscreen.current!
    dialog.setAttribute('open', '')
    return () => dialog.close()
  }, [])

  function setFullscreen(open: boolean) {
    const dialog = fullscreen.current!
    if (open) {
      dialog.removeAttribute('open')
      dialog.showModal()
    } else {
      dialog.close()
      dialog.setAttribute('open', '')
    }
    expand(open)
    fullscreenButton.current?.focus({ preventScroll: true })
  }

  function move(factor: number, dx = 0, dy = 0) {
    const el = canvas.current
    if (!el) return
    const { clientWidth, clientHeight } = el
    set((v) => {
      const z = Math.max(1, Math.min(12, v.z * factor))
      const clamp = (p: number, size: number) =>
        Math.sign(p) * Math.min(Math.abs(p), ((z - 1) * size) / 2)
      return {
        z,
        x: clamp((v.x * z) / v.z + dx, clientWidth),
        y: clamp((v.y * z) / v.z + dy, clientHeight),
      }
    })
  }

  // An open nonmodal dialog becomes modal only for immersive viewing. The canvas never remounts.
  return (
    <dialog
      ref={fullscreen}
      role={full ? 'dialog' : 'region'}
      className={full ? 'image-view image-view-full' : 'image-view'}
      aria-label={m.controls}
      onCancel={(event) => {
        event.preventDefault()
        setFullscreen(false)
      }}
    >
      <div
        className="image-stage"
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          points.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
        }}
        onLostPointerCapture={(e) => points.current.delete(e.pointerId)}
        onPointerMove={(e) => {
          const map = points.current
          const point = map.get(e.pointerId)
          if (!point) return
          const before = distance([...map.values()])
          map.set(e.pointerId, { x: e.clientX, y: e.clientY })
          move(
            before ? distance([...map.values()]) / before : 1,
            (e.clientX - point.x) / map.size,
            (e.clientY - point.y) / map.size,
          )
        }}
        onDoubleClick={() => set(initial)}
      >
        <canvas
          ref={canvas}
          role="img"
          aria-label={original || !result ? m.original : m.result}
          width={image.width}
          height={image.height}
          style={
            {
              '--image-ratio': image.width / image.height,
              transform: `translate(${view.x}px,${view.y}px) scale(${view.z})`,
            } as CSSProperties
          }
        />
      </div>
      {!full && children}
      <div className="image-controls" role="group" aria-label={m.controls}>
        <WorkspaceCommand
          icon={Layers2}
          label={m.original}
          showLabel
          disabled={!result}
          aria-pressed={original}
          onClick={() => toggle(!original)}
        />
        <div className="image-zoom">
          <WorkspaceCommand
            icon={ZoomOut}
            label={m.out}
            disabled={view.z === 1}
            onClick={() => move(1 / 1.5)}
          />
          <WorkspaceCommand
            icon={ZoomIn}
            label={m.zoom}
            disabled={view.z === 12}
            onClick={() => move(1.5)}
          />
        </div>
        <WorkspaceCommand icon={Scan} label={m.fit} onClick={() => set(initial)} />
        <WorkspaceCommand
          icon={full ? Minimize2 : Maximize2}
          label={full ? m.close : m.expand}
          ref={fullscreenButton}
          onClick={() => setFullscreen(!full)}
        />
      </div>
    </dialog>
  )
}
