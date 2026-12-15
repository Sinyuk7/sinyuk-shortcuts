import { test, expect, type Page } from '@playwright/test'
import { catalog, loadedBody } from '../catalog'

async function geometry(page: Page) {
  return page.evaluate(async () => {
    await document.fonts.ready
    window.scrollTo(0, 0)
    await new Promise(requestAnimationFrame)
    function box(selector: string) {
      const node = document.querySelector(selector)!
      const { x, y, width, height } = node.getBoundingClientRect()
      const { fontSize, fontWeight, lineHeight } = getComputedStyle(node)
      return { x, y, width, height, fontSize, fontWeight, lineHeight }
    }
    const body = box('.tool-body')
    const mode = document.querySelector('[data-mode-selector]')
    const small = Array.from(
      document.querySelectorAll<HTMLElement>('main :is(button,select,input,summary,a)'),
    )
      .filter((el) => {
        const hit = el.matches('[type=checkbox]') ? (el.closest('label') ?? el) : el
        const rect = hit.getBoundingClientRect()
        return el.getClientRects().length && (rect.width < 44 || rect.height < 44)
      })
      .map((el) => el.outerHTML.slice(0, 100))
    const scrollOwners = Array.from(
      document.querySelectorAll('main,main > div,[data-tool],.tool-body,.meter-layout,.instrument'),
    )
      .filter((el) => /auto|scroll|hidden/.test(getComputedStyle(el).overflowY))
      .map((el) => el.className)
    return {
      navigation: {
        back: box('.back, .workspace-heading a'),
        header: box('[data-tool] > header'),
        title: box('main h1'),
      },
      content: { x: body.x, y: body.y, width: body.width },
      selector: mode ? box('[data-mode-selector]') : null,
      small,
      scrollOwners,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      scroll: window.scrollY,
    }
  })
}

for (const locale of ['en', 'zh-Hans'] as const)
  for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`${locale} ${colorScheme}`, () => {
      test.use({ locale, colorScheme })
      for (const [width, height] of [
        [393, 852],
        [820, 1180],
        [1440, 900],
      ] as const) {
        test.describe(`${width}`, () => {
          test.use({ viewport: { width, height }, hasTouch: width === 393 })
          test('registry and mode invariance', async ({ page }) => {
            test.setTimeout(90000)
            await page.goto('/')
            await page.locator('.tiles').waitFor()
            const tools = await catalog(page)
            expect(tools.length).toBeGreaterThan(0)
            expect(
              await page
                .locator('.tiles a')
                .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href'))),
            ).toEqual(tools.map((t) => `/tools/${t.id}`))
            const axes = new Map()
            for (const tool of tools)
              await test.step(tool.id, async () => {
                await page.goto(`/tools/${tool.id}`)
                const root = page.locator(`[data-tool="${tool.id}"]`)
                await expect(root).toHaveAttribute('data-layout', tool.layout)
                await expect(page.locator('main h1')).toHaveText(tool.name[locale])
                await expect(page.locator('html')).toHaveAttribute('lang', locale)
                expect(
                  await page.locator('html').evaluate((n) => n.classList.contains('dark')),
                ).toBe(colorScheme === 'dark')
                await root.locator(loadedBody).first().waitFor()
                await expect(root.locator('[data-loading]')).toHaveCount(0)
                await expect(root.getByRole('alert')).toHaveCount(0)
                const visual = tool.layout === 'visual'
                const initial = await geometry(page)
                const { back, header, title } = initial.navigation
                const axis = {
                  back,
                  headerX: header.x,
                  width: header.width,
                  y: header.y,
                  titleX: title.x,
                  font: title.fontSize,
                }
                if (!axes.has(visual)) axes.set(visual, axis)
                expect(axis).toEqual(axes.get(visual))
                if (!visual) expect(back.x).toBe(header.x)
                if (visual && (await root.locator('input[type=file]').count())) {
                  await root
                    .locator('input[type=file]')
                    .first()
                    .setInputFiles('public/icons/512.png')
                  await root.locator('canvas').first().waitFor()
                }
                const buttons = root.locator('[data-mode-selector] button')
                await expect(buttons).toHaveText(tool.modes.map((m) => m[locale]))
                const frame = await root.elementHandle()
                const processing = root.locator('.workspace-heading-actions button:disabled')
                await expect(processing).toHaveCount(0)
                const selector = (await root.locator('[data-mode-selector]').count())
                  ? await root.locator('[data-mode-selector]').elementHandle()
                  : null
                const start = await geometry(page)
                const heading = root.locator(':scope > header')
                const pixels = tool.modes.length
                  ? await heading.screenshot({ animations: 'disabled' })
                  : null
                for (let i = 0; i < Math.max(1, tool.modes.length); i++) {
                  if (tool.modes.length) {
                    const button = buttons.nth(i)
                    if (width === 393) await button.tap()
                    else if (width === 820) await button.press('Enter')
                    else await button.click()
                    await expect(button).toHaveAttribute('aria-pressed', 'true')
                    await expect(
                      root.locator('[data-mode-selector] [aria-pressed=true]'),
                    ).toHaveCount(1)
                    expect(await selector!.evaluate((el) => el.isConnected)).toBe(true)
                  }
                  await expect(processing).toHaveCount(0)
                  const current = await geometry(page)
                  expect(await frame!.evaluate((el) => el.isConnected)).toBe(true)
                  expect(current.navigation).toEqual(initial.navigation)
                  expect(current.content).toEqual(initial.content)
                  expect(current.scroll).toBe(0)
                  expect(current.overflow).toBeLessThanOrEqual(0)
                  expect(current.scrollOwners).toEqual([])
                  expect(current.small).toEqual([])
                  expect(current.selector).toEqual(start.selector)
                  if (pixels)
                    expect(
                      (await heading.screenshot({ animations: 'disabled' })).equals(pixels),
                    ).toBe(true)
                }
              })
          })
        })
      }
    })
  }

test('gallery command interaction states', async ({ page }) => {
  await page.goto('/dev/design-system')
  const button = page.locator('.preset-action').first()
  await expect(page.locator('button.action:disabled').first()).toBeDisabled()
  await button.hover()
  await expect(button).toHaveAttribute('data-hovered', 'true')
  await page.mouse.down()
  await expect(button).toHaveAttribute('data-pressed', 'true')
  await page.mouse.up()
  await button.focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
  await expect(button).toHaveAttribute('data-focus-visible', 'true')
})
