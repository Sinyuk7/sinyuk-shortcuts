import { expect, it, vi, afterEach } from 'vitest'
import { filterTools, tools } from '../src/app/registry'
import { locales, resolveLocale } from '../src/i18n/locale'
import { messages } from '../src/i18n/messages'
import { readLanguage, saveLanguage } from '../src/platform/storage'

afterEach(() => vi.unstubAllGlobals())
it('uses ordered browser preferences, Chinese fallback and explicit overrides', () => {
  for (const tag of ['zh', 'zh-Hans-CN', 'zh-Hant', 'zh-TW', 'zh-HK', 'ZH-SG'])
    expect(resolveLocale('system', ['fr', tag, 'en'])).toBe('zh-Hans')
  expect(resolveLocale('system', ['en-GB', 'zh'])).toBe('en')
  expect(resolveLocale('system', ['ja'])).toBe('en')
  expect(resolveLocale('system', [])).toBe('en')
  expect(resolveLocale('en', ['zh'])).toBe('en')
  expect(resolveLocale('zh-Hans', ['en'])).toBe('zh-Hans')
})
it('handles invalid or blocked preferences', () => {
  vi.stubGlobal('window', { localStorage: { getItem: () => 'unknown' } })
  expect(readLanguage()).toBe('system')
  vi.stubGlobal('window', {
    get localStorage() {
      throw Error('blocked')
    },
  })
  expect(readLanguage()).toBe('system')
  expect(saveLanguage('zh-Hans')).toBe(false)
})
it('indexes both languages independently of the display locale', () => {
  expect(filterTools('光圈 photography').map((t) => t.id)).toEqual(['exposure', 'aperture'])
  expect(filterTools('', 'Photography').slice(0,4).map(t=>t.id)).toEqual(['exposure','light-summation','light-falloff','color-temperature'])
  expect(tools.slice(tools.findIndex(t=>t.demo)).every(t=>t.demo)).toBe(true)
  for (const term of ['摄影　ＤｏＦ 镜头', '焦距 lens', '景深 focus'])
    expect(filterTools(term).map((t) => t.id)).toEqual(['aperture'])
  expect(filterTools('色卡 ＲＧＢ', 'Photography')).toEqual([])
  expect(filterTools('色卡 ＲＧＢ')[0]?.id).toBe('palette')
  for (const tool of tools) {
    for (const locale of locales) {
      expect(tool.name[locale].trim()).toBeTruthy()
      expect(tool.description[locale].trim()).toBeTruthy()
      expect(filterTools(tool.name[locale])).toContain(tool)
    }
    expect(tool.keywords.join(' ')).toMatch(/[a-z]/i)
    expect(tool.keywords.join(' ')).toMatch(/\p{Script=Han}/u)
  }
})
it('requires nonblank messages and preserves interpolation arguments', () => {
  const modules = import.meta.glob('../src/**/messages.ts', { eager: true })
  function check(value: unknown) {
    if (typeof value === 'string') expect(value.trim()).toBeTruthy()
    if (value && typeof value === 'object') for (const child of Object.values(value)) check(child)
  }
  check(modules)
  for (const locale of locales) {
    expect(messages[locale].decimal(3)).toContain('3')
    expect(messages[locale].title('Example')).toContain('Example')
  }
})
