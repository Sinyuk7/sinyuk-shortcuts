import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { numberDraft } from '../../components/ui/decimal'
import { Input } from '../../components/ui/input'
import { Button } from '../../components/ui/controls'
import { Field, Modes, Photo, Steps, num, useDraft, usePhoto } from '../../components/patterns/photo'
import { advance, nearestAperture, stopsToLight, validAdjustment, type Adjustment } from '../../shared/photo'
import { combine } from './math'
type Light = { name: string; n: string; on: boolean; adjustment?: Adjustment }
function nextName(lights: Light[]) {
  const names = new Set(lights.map(l => l.name.trim().toUpperCase()))
  for (let i = 1; ; i++) {
    let name = ''
    for (let n = i; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + (n - 1) % 26) + name
    if (!names.has(name)) return name
  }
}
const defaults: {mode:number;target:string;lights:Light[]} = {
  mode: 0,
  target: '12',
  lights: [
    { name: 'A', n: '8', on: true },
    { name: 'B', n: '5.6', on: true },
  ],
}
const presets = ['2.8', '4', '5.6', '8', '11', '16']
function valid(d: typeof defaults) {
  return (
    [0, 1].includes(d.mode) &&
    Array.isArray(d.lights) &&
    d.lights.every(
      (l) =>
        l && typeof l.name === 'string' && typeof l.n === 'string' && typeof l.on === 'boolean' && validAdjustment(l.adjustment),
    )
  )
}
export default function Page() {
  const [step, setStep] = useState(3)
  const { tr, fmt, f, nearest } = usePhoto(),
    { d, update, actions } = useDraft('light-summation', defaults, valid)
  const active = d.lights.filter((l) => l.on)
  const result = combine(
    active.map((l) => num(l.n)),
    d.mode ? num(d.target) : undefined,
  )
  const r = typeof result === 'object' ? result : null
  const light = tr('Light', '灯'),
    notice =
      result === 'empty'
        ? tr('No active lights', '没有已启用的灯')
        : result === 'met'
          ? tr('No additional light required', '已达到目标，无需补光')
          : result === 'exceeded'
            ? tr('Known lights exceed the target', '已知光量超过目标，无法补光')
            : undefined
  return (
    <Photo
      compact
      actions={{
        ...actions,
        reset: () => {
          actions.reset()
          setStep(3)
        },
      }}
      modes={
        <Modes
          labels={[tr('Combine lights', '合计光量'), tr('Missing light', '反求单灯')]}
          index={d.mode}
          change={(mode) => update({ mode })}
        />
      }
      label={d.mode ? tr('Required reading', '所需单灯读数') : tr('Combined reading', '合计测光值')}
      value={r ? `f/${fmt(r.value)}` : undefined}
      copy={r ? f(r.value) : undefined}
      secondary={
        r &&
        `${active.length} ${tr(active.length === 1 ? 'active light' : 'active lights', '盏灯已启用')} · ${tr('Exact', '精确值')} ${f(r.value)} · ${nearest} f/${nearestAperture(r.value)}`
      }
      notice={notice}
      hint={tr(
        'Exact F readings at the same position, direction, ISO and shutter speed.',
        '使用同位置、同方向、同 ISO 和快门速度下的精确 F 读数。',
      )}
    >
      {d.mode === 1 && (
        <Field
          label={tr('Target total', '目标总读数')}
          unit="F"
          presets={presets}
          value={d.target}
          change={(target) => update({ target })}
        />
      )}
      <Steps index={step} change={setStep} />
      {d.lights.map((l, i) => {
        const share = r?.shares[active.indexOf(l)]
        const edit = (patch: Partial<typeof l>) =>
          update({ lights: d.lights.map((old, j) => (i === j ? { ...old, ...patch } : old)) })
        const id = `${light} ${i + 1}${l.name.trim() ? ` · ${l.name.trim()}` : ''}`,
          remove = `${tr('Remove', '删除')} ${id}`
        return (
          <div key={i} role="group" aria-label={id} className="min-w-0 py-1">
            <div className="flex items-center">
              <label className="grid size-11 shrink-0 place-items-center">
                <input
                  type="checkbox"
                  className="size-5"
                  checked={l.on}
                  aria-label={`${tr('Enable', '启用')} ${id}`}
                  onChange={() => edit({ on: !l.on })}
                />
              </label>
              <Input
                value={l.name}
                aria-label={`${id} · ${tr('Name', '名称')}`}
                onChange={(e) => edit({ name: e.target.value })}
              />
              {share !== undefined && <span className="text-sm">{fmt(share * 100, 1)}%</span>}
              <button
                className="grid size-11 shrink-0 place-items-center"
                title={remove}
                aria-label={remove}
                onClick={() => update({ lights: d.lights.filter((_, j) => i !== j) })}
              >
                <Trash2 size={18} />
              </button>
            </div>
            <Field
              label={tr('Reading', '测光值')}
              accessibleLabel={`${tr('Reading', '测光值')} · ${id}`}
              move={(dir) => {
                const adjustment = advance(num(l.n), l.adjustment, step, dir)
                const n = adjustment.base * stopsToLight(adjustment.ticks / 60)
                if (n >= 1e-6 && n < 1e20) edit({ n: numberDraft(n), adjustment })
              }}
              unit="F"
              presets={presets}
              value={l.n}
              stepped={!!l.adjustment}
              change={(n) => edit({ n, adjustment: undefined })}
            />
          </div>
        )
      })}
      <Button
        onClick={() => {
          update({ lights: [...d.lights, { name: nextName(d.lights), n: '4', on: true }] })
        }}
      >
        <Plus size={18} />
        {tr('Add light', '添加灯')}
      </Button>
    </Photo>
  )
}
