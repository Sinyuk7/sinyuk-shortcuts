import { afterEach, expect, it, vi } from 'vitest'
import { matchPath } from 'react-router'
import { tools, filterTools, toolPath, categories } from '../src/app/registry'
import { readAppearance, saveAppearance } from '../src/platform/storage'
import { capabilities } from '../src/platform/capabilities'

afterEach(() => vi.unstubAllGlobals())
it('maps unique stable ids to reachable routes independent of titles', () => {
  expect(new Set(tools.map(toolPath)).size).toBe(tools.length)
  for (const tool of tools) {
    expect(tool.id).toMatch(/^[a-z0-9-]+$/)
    expect(matchPath('/tools/:id', toolPath({ ...tool, name: 'Renamed' }))?.params.id).toBe(tool.id)
    expect(categories[tool.category]).toBeDefined()
  }
})
it('combines terms across metadata and restricts by category', () => {
  expect(filterTools('   ')).toEqual(tools)
  expect(filterTools('  DoF   Lens ', 'Photography').map((t) => t.id)).toEqual(['aperture'])
  expect(filterTools('lens', 'Design')).toEqual([])
  expect(filterTools('missing-tool')).toEqual([])
})
it('rejects invalid preferences and round trips known values', () => {
  const map = new Map<string, string>()
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => map.get(k) ?? 'invalid',
      setItem: (k: string, v: string) => map.set(k, v),
    },
  })
  expect(readAppearance()).toBe('System')
  expect(saveAppearance('Dark')).toBe(true)
  expect(readAppearance()).toBe('Dark')
})
it('tolerates a blocked storage getter and a full quota', () => {
  vi.stubGlobal('window', {
    get localStorage() {
      throw Error('blocked')
    },
  })
  expect(readAppearance()).toBe('System')
  expect(saveAppearance('Light')).toBe(false)
  vi.stubGlobal('window', {
    localStorage: {
      setItem() {
        throw Error('quota')
      },
    },
  })
  expect(saveAppearance('Dark')).toBe(false)
})
it('distinguishes insecure contexts, missing APIs and gated APIs without requesting access', () => {
  const getUserMedia = vi.fn()
  const navigator = { mediaDevices: { getUserMedia }, serviceWorker: {} } as unknown as Navigator
  expect(capabilities({ isSecureContext: false, navigator })['Offline API']).toBe('HTTPS required')
  expect(capabilities({ isSecureContext: true, navigator })).toEqual({
    'Camera and microphone API': 'Permission required',
    'Offline API': 'Available',
    'Share API': 'Unsupported',
  })
  expect(getUserMedia).not.toHaveBeenCalled()
})
