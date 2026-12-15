import { ESLint } from 'eslint'
import { readFileSync } from 'node:fs'
import { it, expect } from 'vitest'
import { scopeFeatureCss } from '../build/feature-css'
import { tools } from '../src/app/registry'

const eslint = new ESLint()
it.each([
  ['features/example/Page.tsx', '<header><h1 /></header>'],
  ['features/example/Page.tsx', '<button />'],
  ['features/example/Page.tsx', '<WorkspaceCommand className="size-5"/>'],
  ['features/example/Page.tsx', 'import("react-router")'],
  ['features/example/Page.tsx', 'createElement("button")'],
  ['features/example/Page.tsx', '<div role="button" />'],
  ['features/example/Page.tsx', '<main className="tool-main"/>'],
  ['features/example/Page.tsx', '<div style={{overflow:"auto"}}/>'],
  ['features/example/Page.tsx', 'import {Button} from "react-aria-components"'],
  [
    'features/example/Page.tsx',
    'import {PageHeader as Custom} from "../../components/patterns/pages"',
  ],
  ['features/example/Page.tsx', 'import {Route as Custom} from "react-router"'],
  ['app/App.tsx', '<Route path="/tools/unregistered" element={<Extra/>}/>'],
  ['app/App.tsx', '<Route path={toolPath(t)} element={<t.Page/>}/>'],
  ['app/Library.tsx', '<Route path="/extra"/>'],
])('rejects bypass in %s: %s', async (file, source) => {
  const [report] = await eslint.lintText(source, { filePath: `src/${file}` })
  expect(
    report?.messages.some(
      (m) => m.ruleId === 'no-restricted-imports' || m.ruleId === 'no-restricted-syntax',
    ),
  ).toBe(true)
})
it.each([
  'main:has(.local)',
  'body',
  '.local, header',
  '.tool-body',
  '.local .modes',
  '.local:has(input)',
])('rejects %s', (selector) => {
  expect(() => scopeFeatureCss(`${selector}{padding:0}`, 'example')).toThrow(/domain class/)
})
it('scopes every branch inside media queries and rejects viewport ownership', () => {
  const scoped = scopeFeatureCss('@media (width > 10px){.a, .b{color:red}}', 'example')
  expect(scoped.match(/data-tool="example"/g)).toHaveLength(2)
  expect(() => scopeFeatureCss('.local{height:100dvh}', 'example')).toThrow(/viewport/)
})
it('registers each production page and scopes all feature styles', () => {
  const ids = tools
    .filter((t) => !t.demo)
    .map((t) => t.id)
    .sort()
  const pages = Object.keys(import.meta.glob('../src/features/*/Page.tsx'))
  expect(pages.map((p) => p.split('/').at(-2)).sort()).toEqual(ids)
  for (const path of Object.keys(import.meta.glob('../src/features/**/*.css'))) {
    const css = readFileSync(new URL(path, import.meta.url), 'utf8')
    const id = path.split('/')[3]!
    expect(ids).toContain(id)
    expect(scopeFeatureCss(css, id)).toContain(`[data-tool="${id}"]`)
  }
})
