import { test, expect } from '@playwright/test'
import { catalog, loadedBody } from '../catalog'

for (const locale of ['en', 'zh-Hans'] as const)
  test.describe(locale, () => {
    test.use({ locale })
    for (const [width, height] of [
      [320, 568],
      [393, 852],
      [402, 874],
      [600, 900],
      [1920, 1080],
      [440, 956],
      [820, 1180],
      [1180, 820],
      [1440, 900],
    ] as const) {
      for (const colorScheme of ['light', 'dark'] as const) {
        test(`${width} ${colorScheme}`, async ({ page }) => {
          await page.setViewportSize({ width, height })
          await page.emulateMedia({ colorScheme })
          await page.goto('/')
          const registered = await catalog(page)
          for (const [name, path, selector] of [
            ['home', '/', '.tiles'],
            ['list', '/', '.rows'],
            ['settings', '/settings', 'fieldset'],
            ...registered.map((tool) => [tool.id, tool.path, loadedBody] as const),
            ['gallery', '/dev/design-system', '.preview img'],
          ] as const) {
            if (name === 'list')
              await page.getByLabel(locale === 'en' ? 'List view' : '列表视图').click()
            else if (name !== 'home') await page.goto(path)
            await page.locator(selector).first().waitFor()
            await expect(page.locator('[data-loading]')).toHaveCount(0)
            await expect(page.locator('html')).toHaveAttribute('lang', locale)
            await page.evaluate(() => document.fonts.ready)
            const small = await page
              .locator(
                'button:visible,a:visible,input:not(.sr-only):visible,fieldset label,select:visible',
              )
              .evaluateAll((nodes) =>
                nodes
                  .filter((node) => {
                    const target = node.matches('input[type="checkbox"]')
                      ? (node.closest('label') ?? node)
                      : node
                    const box = target.getBoundingClientRect()
                    return box.width < 44 || box.height < 44
                  })
                  .map((node) => node.outerHTML.slice(0, 100)),
              )
            expect.soft(small, name).toEqual([])
            if (selector === loadedBody && (await page.locator('.meter-layout output').count())) {
              const params = (await page
                .locator(name === 'exposure' ? '.parameters > .reading' : '.parameters')
                .boundingBox())!
              const result = (await page.locator('.result').boundingBox())!
              expect
                .soft(
                  width >= 1180 && registered.find((tool) => tool.id === name)?.layout === 'meter'
                    ? result.x >= params.x + params.width
                    : result.y + result.height <= params.y,
                  name,
                )
                .toBe(true)
            }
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
