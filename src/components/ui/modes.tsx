import { createContext, useContext } from 'react'
import type { Localized } from '../../i18n/locale'
import { useLanguage } from '../../i18n/LanguageProvider'
import { Command, Segments } from './controls'

export type ModeLabels = readonly [Localized, Localized, ...Localized[]]
export const ToolModes = createContext<ModeLabels | undefined>(undefined)
export type ModeSelection = { index: number; change: (index: number) => void }

export function ModeSelector({ index, change, label }: ModeSelection & { label?: string }) {
  const labels = useContext(ToolModes)
  const { locale } = useLanguage()
  if (!labels?.[index]) throw Error('Register the selected mode in the tool registry')
  return (
    <Segments label={label ?? (locale === 'en' ? 'Mode' : '模式')} mode>
      {labels.map((text, i) => (
        <Command key={i} aria-pressed={index === i} onPress={() => change(i)}>
          {text[locale]}
        </Command>
      ))}
    </Segments>
  )
}
