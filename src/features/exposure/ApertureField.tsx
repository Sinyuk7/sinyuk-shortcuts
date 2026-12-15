import {Button} from '../../components/ui/controls'
import { useCallback, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Field, usePhoto, num } from '../../components/patterns/photo'
import { AdaptivePanel, WorkspaceCommand } from '../../components/patterns/workspace'
import { apertures } from '../../shared/photo'

const common = ['1', '1.4', '1.8', '2', '2.8', '3.5', '4', '5.6', '8', '11', '16', '22']
export function ApertureField({
  label,
  value,
  standard,
  change,
}: {
  label: string
  value: string
  standard: boolean
  change: (value: string) => void
}) {
  const { tr } = usePhoto()
  const [open, setOpen] = useState(false)
  const [all, setAll] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const restore = useCallback(() => trigger.current, [])
  const show = () => {
    setAll(false)
    setOpen(true)
  }
  const title = label + tr(' · Presets', ' · 预设')
  return (
    <div className="aperture-field">
      {standard ? (
        <Button ref={trigger} variant="picker" aria-haspopup="dialog" onClick={show}>
          <span>{label}</span>
          <strong>{'f/' + value}</strong>
          <ChevronDown size={18} />
        </Button>
      ) : (
        <>
          <Field label={label} value={value} change={change} unit="" />
          <WorkspaceCommand
            ref={trigger}
            icon={ChevronDown}
            label={title}
            aria-haspopup="dialog"
            onClick={show}
          />
        </>
      )}
      {open && (
        <AdaptivePanel
          presentation="parameters"
          title={title}
          closeLabel={tr('Close', '关闭')}
          returnFocus={restore}
          onClose={() => setOpen(false)}
        >
          <div className="aperture-options">
            {(all ? apertures : common).map((x) => (
              <Button variant="preset"
                key={x}
                aria-pressed={Number(x) === num(value)}
                onClick={() => {
                  change(x)
                  setOpen(false)
                }}
              >
                {'f/' + x}
              </Button>
            ))}
          </div>
          <Button variant="quiet" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? tr('Common stops', '常用档位') : tr('All stops · ⅓ EV', '全部档位 · ⅓ EV')}
          </Button>
        </AdaptivePanel>
      )}
    </div>
  )
}
