import type { Localized } from '../../i18n/locale'
export const labels = {
  count: { en: 'Count', 'zh-Hans': '当前计数' },
  increment: { en: 'Increment', 'zh-Hans': '加一' },
  reset: { en: 'Reset', 'zh-Hans': '重置' },
  error: {
    en: 'Local storage unavailable. Count not saved.',
    'zh-Hans': '本地存储不可用，计数未保存。',
  },
} satisfies Record<string, Localized>
