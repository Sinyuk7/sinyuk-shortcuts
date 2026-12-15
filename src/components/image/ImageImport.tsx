import { useEffect, useRef } from 'react'
import { Camera, ClipboardPaste, FolderOpen, Images } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageProvider'

const copy = {
  en: {
    photo: 'Photo library',
    camera: 'Take a photo',
    files: 'Browse files',
    paste: 'Paste image',
  },
  'zh-Hans': { photo: '照片图库', camera: '拍摄照片', files: '浏览文件', paste: '粘贴图像' },
}

const sources = { photo: Images, camera: Camera, files: FolderOpen, paste: ClipboardPaste }
type Source = keyof typeof sources
const options = Object.keys(sources) as Source[]

export function useImageImport(onFile: (file: Blob) => void, onPasteError: () => void) {
  const root = useRef<HTMLDivElement>(null)
  const photo = useRef<HTMLInputElement>(null)
  const camera = useRef<HTMLInputElement>(null)
  const files = useRef<HTMLInputElement>(null)
  const sequence = useRef(0)
  const m = copy[useLanguage().locale]

  function accept(file: Blob) {
    sequence.current++
    onFile(file)
  }

  useEffect(() => {
    function receive(event: ClipboardEvent) {
      const file = Array.from(event.clipboardData?.files ?? []).find((f) =>
        f.type.startsWith('image/'),
      )
      if (
        !file ||
        !root.current?.parentElement?.getClientRects().length ||
        document.querySelector(':modal')
      )
        return
      event.preventDefault()
      sequence.current++
      onFile(file)
    }
    window.addEventListener('paste', receive)
    return () => {
      // Invalidate the newest clipboard read when the importer goes away.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      sequence.current++
      window.removeEventListener('paste', receive)
    }
  }, [onFile])

  async function choose(source: Source) {
    const id = ++sequence.current
    if (source !== 'paste') {
      const input = source === 'photo' ? photo : source === 'camera' ? camera : files
      input.current?.click()
      return
    }
    try {
      for (const item of await navigator.clipboard.read()) {
        const mime = item.types.find((t) => t.startsWith('image/'))
        if (!mime) continue
        const file = await item.getType(mime)
        if (id === sequence.current) accept(file)
        return
      }
    } catch {
      // Denied, unavailable, and empty clipboard use the same recovery action.
    }
    if (id === sequence.current) onPasteError()
  }

  const inputs = (
    <div ref={root} className="image-inputs">
      {[0, 1, 2].map((i) => (
        <input
          key={i}
          hidden
          ref={i === 0 ? photo : i === 1 ? camera : files}
          type="file"
          accept={i === 2 ? undefined : 'image/*'}
          capture={i === 1 ? 'environment' : undefined}
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) accept(file)
          }}
        />
      ))}
    </div>
  )

  return {
    accept,
    choose,
    inputs,
    sources: options.map((id) => ({ id, label: m[id], icon: sources[id] })),
  }
}
