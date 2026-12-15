import { test, expect } from '@playwright/test'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'

const gallery = '/dev/design-system'
test.use({ locale: 'en' })
for (const [name, path, selector, width] of [
  ['grid', '/', '.tiles', 393],
  ['sidebar', '/', '.sidebar', 1440],
  ['settings', '/settings', '.preferences', 393],
  ['calculator', gallery, '.calculator:not(.instrument)', 393],
  ['converter', gallery, '.converter', 393],
  ['workspace', gallery, '.workspace', 393],
  ['workspace', gallery, '.workspace', 1440],
] as const) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${name} ${width} ${colorScheme}`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: width === 393 ? 852 : 900 })
      await page.emulateMedia({ colorScheme })
      await page.goto(path)
      const section = page.locator(selector)
      await section.waitFor()
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all(Array.from(document.images, (img) => img.decode()))
      })
      const file = `${name}-${width}-${colorScheme}.png`
      const baseline = info.snapshotPath(file)
      const target = path === gallery ? section : page.locator('body')
      if (existsSync(baseline) || existsSync(join(dirname(baseline), 'APPROVED'))) {
        await expect(target).toHaveScreenshot(file)
      } else {
        info.annotations.push({ type: 'candidate', description: 'No approved baseline' })
        await target.screenshot({
          path: `output/candidates/${process.platform}/${info.project.name}/${file}`,
        })
      }
    })
  }
}
