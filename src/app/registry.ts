import type { Localized } from '../i18n/locale'
import { messages } from '../i18n/messages'
import { metadata } from '../features/hello-world/metadata'
import { demos } from '../features/mock/metadata'
import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import {
  Aperture,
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
  Page: LazyExoticComponent<ComponentType>
}
export const toolPath = ({ id }: Tool) => `/tools/${id}`
export const tools: Tool[] = [
  {
    id: 'hello-world',
    ...metadata,
    category: 'Utilities',
    icon: Hand,
    accent: 'blue',
    Page: lazy(() => import('../features/hello-world/Page')),
  },
  {
    id: 'aperture',
    ...demos.aperture,
    category: 'Photography',
    icon: Aperture,
    accent: 'blue',
    demo: true,
    Page: lazy(() => import('../features/mock/Focus')),
  },
  {
    id: 'palette',
    ...demos.palette,
    category: 'Design',
    icon: SwatchBook,
    accent: 'purple',
    demo: true,
    Page: lazy(() => import('../features/mock/Colors')),
  },
  {
    id: 'sunlight',
    ...demos.sunlight,
    category: 'Photography',
    icon: SunMedium,
    accent: 'orange',
    demo: true,
    Page: lazy(() => import('../features/mock/Sunlight')),
  },
  {
    id: 'ratio',
    ...demos.ratio,
    category: 'Design',
    icon: Ratio,
    accent: 'teal',
    demo: true,
    Page: lazy(() => import('../features/mock/Ratio')),
  },
  {
    id: 'timer',
    ...demos.timer,
    category: 'Utilities',
    icon: Clock3,
    accent: 'pink',
    demo: true,
    Page: lazy(() => import('../features/mock/Timer')),
  },
  {
    id: 'units',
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
