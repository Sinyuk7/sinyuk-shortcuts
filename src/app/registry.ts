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
  name: string
  description: string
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
    name: 'Hello World',
    description: 'Keep a simple count on this device.',
    category: 'Utilities',
    icon: Hand,
    keywords: ['counter', 'increment', 'reset'],
    accent: 'blue',
    Page: lazy(() => import('../features/hello-world/Page')),
  },
  {
    id: 'aperture',
    name: 'Depth of Field',
    description: 'Explore focus and lens settings.',
    category: 'Photography',
    icon: Aperture,
    keywords: ['lens', 'focus', 'aperture', 'dof'],
    accent: 'blue',
    demo: true,
    Page: lazy(() => import('../features/mock/Focus')),
  },
  {
    id: 'palette',
    name: 'Color Palette',
    description: 'Organize a collection of colors.',
    category: 'Design',
    icon: SwatchBook,
    keywords: ['swatch', 'hex', 'rgb'],
    accent: 'purple',
    demo: true,
    Page: lazy(() => import('../features/mock/Colors')),
  },
  {
    id: 'sunlight',
    name: 'Golden Hour',
    description: 'Plan a shoot around sunrise or sunset.',
    category: 'Photography',
    icon: SunMedium,
    keywords: ['light', 'sun'],
    accent: 'orange',
    demo: true,
    Page: lazy(() => import('../features/mock/Sunlight')),
  },
  {
    id: 'ratio',
    name: 'Aspect Ratio',
    description: 'Compare frame dimensions.',
    category: 'Design',
    icon: Ratio,
    keywords: ['crop', 'size', 'format'],
    accent: 'teal',
    demo: true,
    Page: lazy(() => import('../features/mock/Ratio')),
  },
  {
    id: 'timer',
    name: 'Studio Timer',
    description: 'Keep time during a session.',
    category: 'Utilities',
    icon: Clock3,
    keywords: ['clock', 'countdown'],
    accent: 'pink',
    demo: true,
    Page: lazy(() => import('../features/mock/Timer')),
  },
  {
    id: 'units',
    name: 'Unit Converter',
    description: 'Convert between measurement units.',
    category: 'Utilities',
    icon: Calculator,
    keywords: ['length', 'math', 'distance'],
    accent: 'indigo',
    demo: true,
    Page: lazy(() => import('../features/mock/Units')),
  },
]
export function filterTools(query: string, category: string = '') {
  const words = query.trim().toLowerCase().split(/\s+/)
  return tools.filter((t) => {
    const text = [t.name, t.description, t.category, ...t.keywords].join(' ').toLowerCase()
    return (!category || category === t.category) && words.every((word) => text.includes(word))
  })
}
