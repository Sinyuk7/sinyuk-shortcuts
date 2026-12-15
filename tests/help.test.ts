import { expect, it } from 'vitest'
import { renderHelp } from '../build/help'
import { tools } from '../src/app/registry'
it('escapes HTML and omits unsafe links and remote images', () => {
  const html = renderHelp(
    '<script>alert(1)</script>\n\n[x](javascript:alert(1)) ![x](https://example.com/img)\n\n```js\nx\n```',
  )
  expect(html).not.toMatch(/<script|href="javascript|<img/)
  expect(html).toContain('<pre>')
})
it('loads both help documents for each photography calculator', async () => {
  for (const id of ['exposure', 'light-summation', 'light-falloff', 'color-temperature']) {
    const tool = tools.find((t) => t.id === id)!
    for (const load of Object.values(tool.help!)) {
      const html = await load()
      expect(html.match(/<h2>/g)).toHaveLength(7)
      expect(html).toContain('<math')
    }
  }
})
