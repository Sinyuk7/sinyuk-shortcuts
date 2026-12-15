import type { Localized } from '../i18n/locale'
import type { ModeLabels } from '../components/ui/modes'
import { messages } from '../i18n/messages'
import { metadata } from '../features/hello-world/metadata'
import { demos } from '../features/mock/metadata'
import { metadata as falseColor } from '../features/false-color/metadata'
import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import {
  SunMoon,
  LampDesk,
  Thermometer,
  MoveHorizontal,
  Aperture,
  Blend,
  Hand,
  SunMedium,
  SwatchBook,
  Ratio,
  Clock3,
  Calculator,
  Camera,
  Palette,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

export const categories = { Photography: Camera, Design: Palette, Utilities: Wrench }
export type Category = keyof typeof categories
export interface Tool {
  id: string
  name: Localized
  description: Localized
  category: Category
  icon: LucideIcon
  keywords: string[]
  accent?: string
  demo?: boolean
  help?: Localized<() => Promise<string>>
  readonly layout: 'form' | 'meter' | 'visual'
  readonly modes?: ModeLabels
  Page: LazyExoticComponent<ComponentType>
}
export const toolPath = ({ id }: Tool) => `/tools/${id}`
const docs = import.meta.glob<string>('../features/*/README*.md', {
  query: '?raw&help',
  import: 'default',
})
function help(id: string) {
  const base = `../features/${id}/README`
  return { en: docs[`${base}.md`]!, 'zh-Hans': docs[`${base}.zh-Hans.md`]! }
}
export const tools: Tool[] = [
  {
    id: 'hello-world',
    layout: 'form',
    ...metadata,
    category: 'Utilities',
    icon: Hand,
    accent: 'blue',
    Page: lazy(() => import('../features/hello-world/Page')),
  },
  {
    id: 'exposure',
    modes: [
      { en: 'Adjust', 'zh-Hans': '调档' },
      { en: 'Difference', 'zh-Hans': '档位差' },
      { en: 'Equivalent', 'zh-Hans': '等效曝光' },
    ],
    layout: 'form',
    category: 'Photography',
    icon: SunMoon,
    accent: 'orange',
    name: { en: 'Exposure Calculator', 'zh-Hans': '曝光计算' },
    description: {
      en: 'Adjust readings, compare stops and match exposure.',
      'zh-Hans': '调整测光值、比较档位和计算等效曝光。',
    },
    keywords: ['aperture shutter ISO EV ND lighting ratio', '光圈 快门 光比 减光镜'],
    help: help('exposure'),
    Page: lazy(() => import('../features/exposure/Page')),
  },
  {
    id: 'light-summation',
    modes: [
      { en: 'Combine lights', 'zh-Hans': '合计光量' },
      { en: 'Missing light', 'zh-Hans': '反求单灯' },
    ],
    layout: 'meter',
    category: 'Photography',
    icon: LampDesk,
    accent: 'teal',
    name: { en: 'Light Summation', 'zh-Hans': '多灯叠加' },
    description: {
      en: 'Combine meter readings or find a missing light.',
      'zh-Hans': '合计测光值或反求单灯读数。',
    },
    keywords: ['flash contribution aperture', '闪光灯 测光 占比'],
    help: help('light-summation'),
    Page: lazy(() => import('../features/light-summation/Page')),
  },
  {
    id: 'light-falloff',
    modes: [
      { en: 'Distance change', 'zh-Hans': '距离变化' },
      { en: 'Target falloff', 'zh-Hans': '目标衰减' },
    ],
    layout: 'meter',
    category: 'Photography',
    icon: MoveHorizontal,
    accent: 'indigo',
    name: { en: 'Light Falloff', 'zh-Hans': '光线衰减' },
    description: {
      en: 'Estimate distance, light loss and power compensation.',
      'zh-Hans': '估算灯距、光量变化和功率补偿。',
    },
    keywords: ['inverse square stops', '平方反比 距离 衰减'],
    help: help('light-falloff'),
    Page: lazy(() => import('../features/light-falloff/Page')),
  },
  {
    id: 'color-temperature',
    modes: [
      { en: 'Conversion', 'zh-Hans': '换算' },
      { en: 'Correction', 'zh-Hans': '校正' },
    ],
    layout: 'meter',
    category: 'Photography',
    icon: Thermometer,
    accent: 'pink',
    name: { en: 'Color Temperature', 'zh-Hans': '色温转换' },
    description: {
      en: 'Convert Kelvin and Mired or choose a correction gel.',
      'zh-Hans': '换算开尔文与迈尔德，查找校色色纸。',
    },
    keywords: ['CTO CTB Rosco Cinegel Kelvin Mired', '滤镜 色温纸 校正'],
    help: help('color-temperature'),
    Page: lazy(() => import('../features/color-temperature/Page')),
  },
  {
    id: 'false-color',
    modes: [
      { en: 'Classic', 'zh-Hans': '经典' },
      { en: 'Luminance', 'zh-Hans': '明度' },
    ],
    ...falseColor,
    category: 'Photography',
    icon: Blend,
    accent: 'teal',
    layout: 'visual',
    Page: lazy(() => import('../features/false-color/Page')),
  },
  {
    id: 'aperture',
    layout: 'form',
    ...demos.aperture,
    category: 'Photography',
    icon: Aperture,
    accent: 'blue',
    demo: true,
    Page: lazy(() => import('../features/mock/Focus')),
  },
  {
    id: 'sunlight',
    layout: 'form',
    ...demos.sunlight,
    category: 'Photography',
    icon: SunMedium,
    accent: 'orange',
    demo: true,
    Page: lazy(() => import('../features/mock/Sunlight')),
  },
  {
    id: 'palette',
    layout: 'form',
    ...demos.palette,
    category: 'Design',
    icon: SwatchBook,
    accent: 'purple',
    demo: true,
    Page: lazy(() => import('../features/mock/Colors')),
  },
  {
    id: 'ratio',
    layout: 'form',
    ...demos.ratio,
    category: 'Design',
    icon: Ratio,
    accent: 'teal',
    demo: true,
    Page: lazy(() => import('../features/mock/Ratio')),
  },
  {
    id: 'timer',
    layout: 'form',
    ...demos.timer,
    category: 'Utilities',
    icon: Clock3,
    accent: 'pink',
    demo: true,
    Page: lazy(() => import('../features/mock/Timer')),
  },
  {
    id: 'units',
    layout: 'form',
    ...demos.units,
    category: 'Utilities',
    icon: Calculator,
    accent: 'indigo',
    demo: true,
    Page: lazy(() => import('../features/mock/Units')),
  },
]
function normalize(text: string) {
  return text.normalize('NFKC').toLowerCase()
}
const index = tools.map((tool) => ({
  tool,
  primary: normalize([...Object.values(tool.name), ...tool.keywords].join(' ')),
  secondary: normalize(
    [
      ...Object.values(tool.description),
      ...Object.values(messages).map((m) => m[tool.category]),
    ].join(' '),
  ),
}))
export function filterTools(query: string, category: Category | '' = '') {
  const words = normalize(query).trim().split(/\s+/)
  const matches: { tool: Tool; score: number }[] = []
  for (const { tool, primary, secondary } of index) {
    if (category && category !== tool.category) continue
    if (words.every((w) => primary.includes(w) || secondary.includes(w)))
      matches.push({ tool, score: words.filter((w) => primary.includes(w)).length })
  }
  return matches.sort((a, b) => b.score - a.score).map((m) => m.tool)
}
