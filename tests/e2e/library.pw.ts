import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { catalog, loadedBody } from '../catalog'

test('library, filtering, persistent count and appearance', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 })
  await page.goto('/')
  await page.getByRole('button', { name: 'List view' }).click()
  await page.getByRole('button', { name: 'Utilities' }).click()
  await page.getByRole('searchbox').fill('missing')
  await page.getByText('Clear filters').click()
  await page.getByRole('searchbox').fill('counter')
  await page.getByText('Hello World').click()
  await page.getByText('Increment').click()
  await page.locator('.back').click()
  await expect(page.getByRole('searchbox')).toHaveValue('counter')
  await page.getByText('Hello World').click()
  await page.reload()
  await expect(page.getByLabel('Count')).toHaveText('1')
  await page.getByText('Reset').click()
  await expect(page.getByLabel('Count')).toHaveText('0')
  await page.locator('.back').click()
  await expect(page.getByRole('searchbox')).toHaveValue('')
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.getByText('Dark', { exact: true }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveClass('dark')
})
test('converter clears stale output and preview responds', async ({ page }) => {
  await page.goto('/dev/design-system')
  const input = page.getByRole('textbox', { name: /Length/ })
  await input.fill('1.234')
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByLabel('Centimeters')).toHaveText('–')
  await input.fill('2,5')
  await expect(page.getByLabel('Centimeters')).toHaveText('0.25')
  await page.getByRole('button', { name: '240' }).click()
  await expect(page.locator('.preview img')).toHaveAttribute('width', '240')
})
for (const colorScheme of ['light', 'dark'] as const) {
  test(`accessibility ${colorScheme}`, async ({ page }) => {
    test.setTimeout(90000)
    await page.emulateMedia({ colorScheme })
    await page.goto('/')
    const tools = await catalog(page)
    for (const [path, selector] of [
      ['/', '.tiles'],
      ['/settings', 'fieldset'],
      ['/dev/design-system', '.preview'],
      ...tools.map((tool) => [tool.path, loadedBody] as const),
    ] as const) {
      await page.goto(path)
      await page.locator(selector).first().waitFor()
      await expect(page.locator('[data-loading]')).toHaveCount(0)
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect
        .soft(
          violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          path,
        )
        .toEqual([])
    }
  })
}
