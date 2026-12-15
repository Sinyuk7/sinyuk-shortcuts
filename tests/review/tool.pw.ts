import { test, expect } from '@playwright/test'
test.use({ locale: 'en' })
test('temporary tool review', async ({ page }) => {
  const id = process.env.REVIEW_TOOL
  if (!id || !/^[a-z0-9-]+$/.test(id)) throw new Error('Invalid tool id')
  await page.goto('/')
  await page.locator('.tiles').waitFor()
  const link = page.locator(`.tiles a[href="/tools/${id}"]`)
  if (!(await link.count())) throw new Error(`Unknown tool: ${id}`)
  await link.click()
  const tool = page.locator(`[data-tool="${id}"]`)
  await tool.waitFor()
  await tool.locator('[data-loading]').waitFor({ state: 'detached' })
  await expect(tool.getByRole('alert')).toHaveCount(0)
  for (const [width, height, colorScheme] of [
    [393, 852, 'light'],
    [393, 852, 'dark'],
    [1440, 900, 'light'],
  ] as const) {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ colorScheme })
    await page.waitForFunction(
      (dark) => document.documentElement.classList.contains('dark') === dark,
      colorScheme === 'dark',
    )
    await page.screenshot({
      path: `output/review/${id}/${width}-${colorScheme}.png`,
      fullPage: true,
      animations: 'disabled',
    })
  }
})
