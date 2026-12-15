import { ArrowUpDown } from 'lucide-react'
import './temperature.css'
import { Button } from '../../components/ui/controls'
import { Field, Modes, Photo, num, useDraft, usePhoto } from '../../components/patterns/photo'
import { convert, correct } from './math'
const presets = ['2800', '3200', '4500', '5500', '5600', '6500', '7500']
const defaults = { mode: 0, source: '5600', target: '3200', draft: '3200', kelvin: true }
export default function Page() {
  const { tr, fmt, signed } = usePhoto(),
    { d, update, actions } = useDraft('color-temperature', defaults, (x) => [0, 1].includes(x.mode))
  const modes = (
    <Modes
      labels={[tr('Conversion', '换算'), tr('Correction', '校正')]}
      index={d.mode}
      change={(mode) => update({ mode })}
    />
  )
  const mired = tr('Mired', '迈尔德'),
    kelvin = tr('Kelvin', '开尔文')
  if (!d.mode) {
    const r = convert(num(d.draft))
    const temperature = d.kelvin ? num(d.draft) : r
    return (
      <Photo
        actions={actions}
        modes={modes}
        label={d.kelvin ? mired : kelvin}
        value={r ? fmt(r) : undefined}
        copy={r ? `${fmt(r)} ${d.kelvin ? 'Mired' : 'K'}` : undefined}
        hint={tr(
          'The scale shows warmth only, not a spectral simulation.',
          '色带仅表示冷暖趋势，不模拟实际光谱。',
        )}
      >
        <div className="temperature-scale" aria-hidden="true">
          {r && temperature && (
            <i style={{ left: `${Math.min(100, Math.max(0, (temperature - 2800) / 47))}%` }} />
          )}
        </div>
        <div className="kelvin-presets">
          {['3200', '4500', '5600', '6500'].map((x) => (
            <button
              key={x}
              aria-pressed={temperature === Number(x)}
              onClick={() => update({ draft: x, kelvin: true })}
            >
              {x}
              {' K'}
            </button>
          ))}
        </div>
        {[true, false].map((k) => (
          <Field
            key={String(k)}
            optional={k !== d.kelvin}
            label={k ? kelvin : mired}
            unit={k ? 'K' : 'Mired'}
            step={k ? 100 : 1}
            presets={k ? presets : undefined}
            value={k === d.kelvin ? d.draft : r ? fmt(r, 6) : ''}
            change={(draft) => update({ kelvin: k, draft })}
          />
        ))}
      </Photo>
    )
  }
  const r = correct(num(d.source), num(d.target))
  return (
    <Photo
      modes={modes}
      actions={actions}
      label={tr('Mired shift', '迈尔德偏移')}
      value={r ? signed(r.shift) : undefined}
      copy={r ? `${signed(r.shift)} Mired` : undefined}
      rows={
        r
          ? [
              [tr('Source → target', '原始 → 目标'), `${fmt(r.from)} → ${fmt(r.to)} Mired`],
              [
                tr('Direction', '方向'),
                r.shift > 0
                  ? tr('CTO · Warmer', 'CTO · 降低色温')
                  : r.shift < 0
                    ? tr('CTB · Cooler', 'CTB · 提高色温')
                    : tr('No correction required', '无需校正'),
              ],
              [
                tr('Nearest Cinegel', '最接近的 Cinegel'),
                r.filter ? `${r.filter.name} (${signed(r.filter.shift)} Mired)` : '–',
              ],
              [tr('Estimated result', '预计色温'), r.estimate ? `${fmt(r.estimate, 0)} K` : '–'],
              [tr('Difference from target', '与目标温差'), r.difference === null ? '–' : `${signed(Math.round(r.difference))} K`],
            ]
          : []
      }
      hint={tr(
        'Rosco Cinegel · Approximate single-filter match, not a spectral simulation.',
        'Rosco Cinegel · 单片色纸近似匹配，不模拟光谱。',
      )}
    >
      <Field
        label={tr('Source', '原始色温')}
        unit="K"
        value={d.source}
        step={100}
        change={(source) => update({ source })}
        presets={presets}
      />
      <Button onClick={() => update({ source: d.target, target: d.source })}>
        <ArrowUpDown size={18} />
        {tr('Swap', '交换')}
      </Button>
      <Field
        label={tr('Target', '目标色温')}
        unit="K"
        value={d.target}
        step={100}
        change={(target) => update({ target })}
        presets={presets}
      />
    </Photo>
  )
}
