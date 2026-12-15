import type { Localized } from '../../i18n/locale'
import type { demos } from './metadata'
export const notices = {
  aperture: {
    en: 'Demo only. Lens calculations are unavailable.',
    'zh-Hans': '仅供演示，暂不支持景深计算。',
  },
  palette: { en: 'Demo only. No palettes are stored.', 'zh-Hans': '仅供演示，不会保存调色板。' },
  sunlight: {
    en: 'Demo only. Location is not requested.',
    'zh-Hans': '仅供演示，不会请求定位权限。',
  },
  ratio: {
    en: 'Demo only. Frame calculations are unavailable.',
    'zh-Hans': '仅供演示，暂不支持画面比例计算。',
  },
  timer: { en: 'Demo only. No timer is running.', 'zh-Hans': '仅供演示，计时器未运行。' },
  units: {
    en: 'Demo only. Unit conversion is unavailable.',
    'zh-Hans': '仅供演示，暂不支持单位换算。',
  },
} satisfies Record<keyof typeof demos, Localized>
