import { Field, Modes, Photo, num, useDraft, usePhoto } from '../../components/patterns/photo'
import { distance, falloff } from './math'
const defaults = { mode: 0, start: '2', end: '4', n: '8', ev: '-1' }
const meters = ['1', '1.5', '2', '3', '4', '4.5', '5', '6', '8']
export default function Page() {
  const { tr, fmt, signed, f } = usePhoto(),
    { d, update, actions } = useDraft('light-falloff', defaults, (x) => [0, 1].includes(x.mode))
  const next = distance(num(d.start), num(d.ev)),
    r = falloff(num(d.start), num(d.end), d.n === '' ? undefined : num(d.n))
  return (
    <Photo
      actions={actions}
      modes={
        <Modes
          labels={[tr('Distance change', '距离变化'), tr('Target falloff', '目标衰减')]}
          index={d.mode}
          change={(mode) => update({ mode })}
        />
      }
      label={d.mode ? tr('New distance', '新距离') : tr('Light change', '光量变化')}
      secondary={
        !d.mode && r
          ? `${fmt(r.light * 100)}% ${tr('remaining', '剩余光量')} · ${fmt(r.light, 4)}×`
          : undefined
      }
      value={
        d.mode ? (next ? `${fmt(next, 3)} m` : undefined) : r ? `${signed(r.ev)} EV` : undefined
      }
      rows={
        !d.mode && r
          ? [
              [tr('New reading', '新测光值'), r.reading ? f(r.reading) : '–'],
              [tr('Power compensation', '功率补偿'), `${signed(-r.ev)} EV · ${fmt(r.power)}×`],
            ]
          : []
      }
      hint={tr(
        'Point source estimate. Large modifiers and reflections can change the reading.',
        '点光源估算。大型柔光附件和反射会影响实际读数。',
      )}
    >
      <Field
        label={tr('Original distance', '原距离')}
        unit="m"
        value={d.start}
        step={0.1}
        presets={meters}
        change={(start) => update({ start })}
      />
      {d.mode ? (
        <Field
          sign
          label={tr('Light change', '光量变化')}
          unit="EV"
          value={d.ev}
          step={0.1}
          presets={['-3', '-2', '-1', '1', '2']}
          change={(ev) => update({ ev })}
        />
      ) : (
        <>
          <Field
            label={tr('New distance', '新距离')}
            unit="m"
            value={d.end}
            step={0.1}
            presets={meters}
            change={(end) => update({ end })}
          />
          <Field
            optional
            label={tr('Initial reading (optional)', '原测光值（可选）')}
            unit="F"
            value={d.n}
            change={(n) => update({ n })}
          />
        </>
      )}
    </Photo>
  )
}
