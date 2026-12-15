import { useState } from 'react'
import { Plus, RotateCcw } from 'lucide-react'
import { version } from '../../../package.json'
import { changeCount, readCount } from './counter'

export default function Page() {
  const [{ count, saved }, setCounter] = useState(readCount)
  return (
    <>
      <output
        aria-label="Count"
        className="max-w-full break-all text-5xl font-semibold tabular-nums text-(--fg)"
      >
        {count}
      </output>
      <div className="flex flex-wrap justify-center gap-2 font-medium">
        <button
          className="flex items-center gap-1 rounded-xl bg-accent px-4 text-(--bg)! active:scale-95"
          disabled={count === Number.MAX_SAFE_INTEGER}
          onClick={() => setCounter(changeCount(count, 'increment'))}
        >
          <Plus size={19} /> Increment
        </button>
        <button
          className="flex items-center gap-1 rounded-xl bg-(--surface) px-4 active:scale-95"
          onClick={() => setCounter(changeCount(count, 'reset'))}
        >
          <RotateCcw size={17} /> Reset
        </button>
      </div>
      {!saved && <p role="status">Local storage unavailable. Count not saved.</p>}
      <small>v{version}</small>
    </>
  )
}
