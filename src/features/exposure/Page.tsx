import type { CSSProperties } from 'react'
import { ApertureField } from './ApertureField'
import { exposureStudy } from '../../dev/study'
if (import.meta.env.DEV) void import('../../dev/study.css')
import {
  Choice,
  Steps,
  Field,
  Modes,
  Photo,
  num,
  useDraft,
  usePhoto,
} from '../../components/patterns/photo'
import './exposure.css'
import {
  stepTicks,
  advance,
  apertures,
  standard,
  nearestAperture,
  validAdjustment,
  type Adjustment,
} from '../../shared/photo'
import { numberDraft } from '../../components/ui/decimal'
import { adjust, difference, ratio, equivalent, shutter, isos, speeds } from './math'
const defaults = {
  mode: 0,
  standard: false,
  a: '8',
  b: '5.6',
  ev: '1',
  step: 2,
  direct: false,
  delta: '1',
  solve: 1,
  n: '8',
  t: '1/125',
  iso: '100',
  nd: '0',
  newN: '4',
  newT: '1/125',
  newIso: '100',
  newNd: '0',
  alternate: { a: '8', b: '5.6', n: '8', newN: '4' },
}
type Draft = typeof defaults & { adjustment?: Adjustment }
function valid(d: Draft) {
  return (
    validAdjustment(d.adjustment) &&
    [0, 1, 2].includes(d.mode) &&
    [0, 1, 2].includes(d.solve) &&
    [0, 1, 2, 3].includes(d.step) &&
    d.alternate &&
    Object.keys(defaults.alternate).every(
      (k) => typeof d.alternate[k as keyof typeof d.alternate] === 'string',
    ) &&
    Object.keys(d.alternate).length === 4 &&
    [d.standard ? d : d.alternate].every((s) =>
      [s.a, s.b, s.n, s.newN].every((x) => apertures.includes(x)),
    )
  )
}
function ExposureScale({
  value,
  step,
  change,
}: {
  value: number
  step: number
  change: (index: number) => void
}) {
  const { tr, signed } = usePhoto()
  const divisions = 30 / stepTicks[step]!
  const limit = 3 * divisions
  const index = Number.isFinite(value)
    ? Math.max(-limit, Math.min(limit, Math.round(value * divisions)))
    : 0
  const outside = Number.isFinite(value) && Math.abs(value) > 3
  return (
    <div className="ev-scale" data-outside={outside || undefined}>
      <div className="ev-ticks" aria-hidden="true">
        {Array.from({ length: 2 * limit + 1 }, (_, i) => {
          const tick = i - limit
          const major = tick % divisions === 0
          return (
            <span key={tick} className={major ? 'ev-major' : undefined}>
              {major && <span>{signed(tick / divisions)}</span>}
            </span>
          )
        })}
      </div>
      <input
        type="range"
        min={-limit}
        max={limit}
        step={1}
        value={index}
        aria-label={tr('Quick adjustment, ±3 EV', '快速调档，正负 3 EV')}
        aria-valuetext={
          outside
            ? signed(value) + tr(' EV, outside scale', ' EV，超出标尺范围')
            : signed(index / divisions) + ' EV'
        }
        onChange={(event) => change(Number(event.target.value))}
      />
    </div>
  )
}

export default function Page() {
  const study = import.meta.env.DEV && exposureStudy()
  const { tr, fmt, signed, f, nearest } = usePhoto(),
    { d, update, actions } = useDraft<Draft>(
      study ? 'exposure-preview' : 'exposure',
      defaults,
      valid,
    )
  const modes = (
    <Modes
      labels={[tr('Adjust', '调档'), tr('Difference', '档位差'), tr('Equivalent', '等效曝光')]}
      index={d.mode}
      change={(mode) => update({ mode })}
    />
  )
  const read = d.standard ? standard : num
  const type = (
    <Choice
      label={tr('Aperture input', '光圈输入')}
      items={[tr('Exact F', '精确 F 值'), tr('Standard', '标准档位')]}
      index={Number(d.standard)}
      change={(i) => {
        const { a, b, n, newN } = d
        update({ ...d.alternate, standard: !!i, alternate: { a, b, n, newN } })
      }}
    />
  )
  function aperture(label: string, key: 'a' | 'b' | 'n' | 'newN') {
    const change = (x: string) => update({ [key]: x })
    return <ApertureField label={label} value={d[key]} standard={d.standard} change={change} />
  }
  const exact = tr('Exact', '精确值')
  if (d.mode === 0) {
    const r = adjust(read(d.a), num(d.ev))
    const move = (steps: number, absolute = false) => {
      const adjustment = advance(
        absolute ? 0 : num(d.ev),
        absolute ? undefined : d.adjustment,
        d.step,
        steps,
      )
      const value = adjustment.base + adjustment.ticks / 30
      if (Number.isFinite(value)) update({ ev: numberDraft(value), adjustment })
    }
    return (
      <Photo
        single
        modes={modes}
        actions={actions}
        label={tr('Meter reading', '测光读数')}
        value={r ? `f/${d.standard ? nearestAperture(r.result) : fmt(r.result)}` : undefined}
        copy={r ? f(r.result) : undefined}
        secondary={
          r && (
            <>
              <strong className="ev-light">
                {tr('Light', '光量')} ×{fmt(r.light, 3)}
              </strong>
              {!study && (
                <span>
                  {d.standard ? '' : nearest + ' f/' + nearestAperture(r.result) + ' · '}
                  {exact} {f(r.result)}
                </span>
              )}
            </>
          )
        }
        hint={
          study
            ? undefined
            : tr(
                'More light raises the meter F value. This is not opening the lens.',
                '增加灯光光量会提高测光 F 值，不是开大镜头光圈。',
              )
        }
      >
        {study && (
          <div
            className="study-start"
            style={
              {
                '--draft-width':
                  Math.max(1.2, d.a.length + 0.15 - (/[.,]/.test(d.a) ? 0.45 : 0)) + 'ch',
              } as CSSProperties
            }
          >
            {aperture(tr('Initial aperture', '初始光圈'), 'a')}
            {type}
          </div>
        )}
        <Field
          sign
          label={tr('Light change', '光量变化')}
          unit="EV"
          value={d.ev}
          move={move}
          stepped={!!d.adjustment}
          change={(ev) => update({ ev, adjustment: undefined })}
        />
        <ExposureScale value={num(d.ev)} step={d.step} change={(index) => move(index, true)} />
        <Steps index={d.step} change={(step) => update({ step })} />
        {!study && (
          <>
            {aperture(tr('Initial aperture', '初始光圈'), 'a')}
            {type}
          </>
        )}
      </Photo>
    )
  }
  if (d.mode === 1) {
    const r = d.direct ? ratio(num(d.delta)) : difference(read(d.a), read(d.b))
    return (
      <Photo
        modes={modes}
        actions={actions}
        label={tr('Light ratio · high : low', '光比 · 强 : 弱')}
        value={r ? `${fmt(r.contrast)}:1` : undefined}
        rows={
          r
            ? [
                [tr('B − A', 'B − A'), `${signed(r.ev)} EV`],
                [tr('Absolute difference', '绝对档位差'), `${fmt(Math.abs(r.ev))} EV`],
                ['B / A', `${fmt(r.light)}×`],
                [
                  tr('Brighter reading', '较亮读数'),
                  r.ev > 0 ? 'B' : r.ev < 0 ? 'A' : tr('Equal', '相同'),
                ],
              ]
            : []
        }
        hint={tr(
          'Match ISO, shutter and metering conditions. JPEG brightness cannot recover this ratio.',
          '保持 ISO、快门和测光条件一致，不能从 JPEG 亮度还原光比。',
        )}
      >
        <Choice
          label={tr('Compare', '比较方式')}
          items={[tr('Readings', '测光读数'), 'EV']}
          index={Number(d.direct)}
          change={(i) => update({ direct: !!i })}
        />
        {d.direct ? (
          <Field
            label={'B − A'}
            sign
            value={d.delta}
            step={0.1}
            change={(delta) => update({ delta })}
            unit="EV"
            presets={['0.1', '0.5', '1', '2']}
          />
        ) : (
          <>
            {type}
            <details>
              <summary>{tr('Why do the ratios differ?', '为什么光比不同？')}</summary>
              <p>
                {tr(
                  'Exact F uses the entered decimal. Standard uses the ideal stop value, so f/5.6 counts as f/5.657.',
                  '精确 F 值按输入的小数计算。标准档位按理想值计算，例如 f/5.6 对应约 f/5.657。',
                )}
              </p>
            </details>
            {aperture('A', 'a')}
            {aperture('B', 'b')}
          </>
        )}
      </Photo>
    )
  }
  const solve = (['n', 't', 'iso'] as const)[d.solve]!,
    labels = [tr('Aperture', '光圈'), tr('Shutter speed', '快门速度'), 'ISO']
  const r = equivalent(
    { n: read(d.n), t: shutter(d.t), iso: num(d.iso), nd: num(d.nd) },
    { n: read(d.newN), t: shutter(d.newT), iso: num(d.newIso), nd: num(d.newNd) },
    solve,
  )
  const show = (x: string) => (solve === 'n' ? `f/${x}` : solve === 't' ? `${x} s` : `ISO ${x}`)
  return (
    <Photo
      modes={modes}
      actions={actions}
      label={labels[d.solve]!}
      value={
        r
          ? show(
              solve === 't' && Math.abs(shutter(r.nearest) - r.value) < 1e-10 * r.value
                ? r.nearest
                : solve === 'n' && d.standard
                  ? r.nearest
                  : fmt(r.value, solve === 't' ? 6 : 2),
            )
          : undefined
      }
      secondary={r && `${exact} ${show(fmt(r.value, 6))}`}
      copy={r ? show(fmt(r.value, 6)) : undefined}
      rows={
        r
          ? [
              [tr('Nearest setting', '最近常用设置'), show(r.nearest)],
              [tr('Original EV100 (before ND)', '原始 EV100（不含 ND）'), fmt(r.ev100)],
            ]
          : []
      }
      hint={tr(
        'Continuous light only. Normal synced flash, HSS and mixed light respond differently to shutter speed.',
        '仅适用于持续光。普通同步闪光、HSS 和混合光不能按快门速度等比例换算。',
      )}
    >
      <Choice
        label={tr('Solve for', '求解')}
        items={labels}
        index={d.solve}
        change={(solve) => update({ solve })}
      />
      {type}
      {[false, true].map((target) => {
        const prefix = target ? tr('Target', '目标') : tr('Original', '原始')
        return (
          <fieldset key={prefix} className="grid min-w-0">
            <legend className="py-1">{prefix}</legend>
            {(!target || solve !== 'n') && aperture(labels[0]!, target ? 'newN' : 'n')}
            {(!target || solve !== 't') && (
              <Field
                sign
                label={labels[1]!}
                unit="s"
                validate={(x) =>
                  Number.isFinite(shutter(x)) && shutter(x) > 0
                    ? undefined
                    : tr(
                        'Enter positive seconds or a fraction such as 1/125.',
                        '请输入正秒数或分数，例如 1/125。',
                      )
                }
                presets={speeds}
                value={target ? d.newT : d.t}
                change={(t) => update(target ? { newT: t } : { t })}
              />
            )}
            {(!target || solve !== 'iso') && (
              <Field
                label={'ISO'}
                unit=""
                presets={isos}
                value={target ? d.newIso : d.iso}
                change={(iso) => update(target ? { newIso: iso } : { iso })}
              />
            )}
          </fieldset>
        )
      })}
      <details>
        <summary>{`ND · ${d.nd} → ${d.newNd} EV`}</summary>
        <Field
          nonnegative
          label={tr('Original ND', '原始 ND')}
          unit="EV"
          presets={['0', '1', '2', '3', '6', '10']}
          value={d.nd}
          change={(nd) => update({ nd })}
        />
        <Field
          nonnegative
          label={tr('Target ND', '目标 ND')}
          unit="EV"
          presets={['0', '1', '2', '3', '6', '10']}
          value={d.newNd}
          change={(newNd) => update({ newNd })}
        />
      </details>
    </Photo>
  )
}
