import { test, expect } from '@playwright/test'

for (const locale of ['en', 'zh-Hans'] as const)
  test.describe(locale, () => {
    test.use({ locale })
    for (const [width, height] of [
      [320, 568],
      [393, 852],
      [440, 956],
      [820, 1180],
      [1180, 820],
      [1440, 900],
    ] as const) {
      for (const colorScheme of ['light', 'dark'] as const) {
        test(`${width} ${colorScheme}`, async ({ page }) => {
          await page.setViewportSize({ width, height })
          await page.emulateMedia({ colorScheme })
          for (const [name, path, selector] of [
            ['home', '/', '.tiles'],
            ['list', '/', '.rows'],
            ['settings', '/settings', 'fieldset'],
            ['counter', '/tools/hello-world', 'output'],
            ['demo', '/tools/aperture', '.center p:not([role="status"])'],
            ['gallery', '/dev/design-system', '.preview img'],
          ] as const) {
            if (name === 'list')
              await page.getByLabel(locale === 'en' ? 'List view' : '列表视图').click()
            else await page.goto(path)
            await page.locator(selector).first().waitFor()
            await expect(page.locator('html')).toHaveAttribute('lang', locale)
            await page.evaluate(() => document.fonts.ready)
            const small = await page
              .locator('button:visible,a:visible,input:not(.sr-only):visible,fieldset label')
              .evaluateAll((nodes) =>
                nodes
                  .filter((node) => {
                    const box = node.getBoundingClientRect()
                    return box.width < 44 || box.height < 44
                  })
                  .map((node) => node.outerHTML.slice(0, 100)),
              )
            expect.soft(small, name).toEqual([])
            if (name === 'gallery') {
              const preview = await page.locator('.preview').boundingBox()
              const inspector = await page.locator('.inspector').boundingBox()
              expect(
                width >= 1000
                  ? inspector!.x >= preview!.x + preview!.width
                  : inspector!.y >= preview!.y + preview!.height,
              ).toBe(true)
            }
            expect
              .soft(await page.evaluate(() => document.documentElement.scrollWidth), name)
              .toBeLessThanOrEqual(width)
          }
        })
      }
    }
  })
