import { test, expect } from '@playwright/test'
test('instrument controls update the active draft and preserve advanced settings', async ({
  page,
}) => {
  await page.goto('/tools/exposure')
  await page.getByRole('button', { name: '0.1', exact: true }).click()
  const ev = page.getByLabel('Light change', { exact: true })
  await ev.press('ArrowDown')
  await expect(ev).toHaveValue('0.9')
  await page.getByText('Equivalent', { exact: true }).click()
  await expect(page.locator('output')).toHaveText('1/500 s')
  await page.locator('summary').click()
  await page.getByRole('textbox', { name: 'Target ND' }).fill('3')
  await page.locator('summary').click()
  await expect(page.locator('summary')).toContainText('3 EV')
  await page.goto('/tools/color-temperature')
  await page.getByText('5600 K', { exact: true }).filter({ visible: true }).first().click()
  await expect(page.locator('output')).toHaveText('178.57')
  await page.goto('/tools/light-falloff')
  await expect(page.locator('output')).toHaveText('-2 EV')
  await page.getByRole('button', { name: 'Increase New distance' }).click()
  await expect(page.getByRole('textbox', { name: 'New distance' })).toHaveValue('4.1')
  await page.goto('/tools/light-summation')
  await page.getByRole('button', { name: '1', exact: true }).click()
  await page
    .getByRole('group', { name: 'Light 1' })
    .getByRole('button', { name: 'Increase Reading' })
    .click()
  await expect(page.locator('output')).toHaveText('f/12.62')
})
test('blocked storage and clipboard leave calculations usable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('blocked')
      },
    })
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  await page.goto('/tools/exposure')
  const down = page.getByRole('button', { name: 'Decrease' })
  for (let i = 0; i < 3; i++) await down.click()
  await expect(page.getByRole('textbox', { name: /Light change/ })).toHaveValue('0')
  await expect(page.locator('output')).toHaveText('f/8')
  await expect(page.getByText(/could not be saved/)).toBeVisible()
  await page.getByText('Copy result').click()
  await expect(page.getByText(/Copy failed/)).toBeVisible()
})
test.use({ locale: 'en', viewport: { width: 320, height: 568 } })
test('meter draft survives help, reload and switching to standards', async ({ page }) => {
  await page.goto('/tools/exposure')
  const a = page.getByRole('textbox', { name: /Initial aperture/ })
  await a.fill('9.2')
  const help = page.getByRole('button', { name: 'Help' })
  await help.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('dialog math').first()).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(help).toBeFocused()
  await expect(a).toHaveValue('9.2')
  await page.reload()
  await expect(a).toHaveValue('9.2')
  const mode = page.getByRole('combobox', { name: 'Aperture input' })
  await mode.selectOption('1')
  await mode.selectOption('0')
  await expect(a).toHaveValue('9.2')
  await page.getByText('Reset', { exact: true }).click()
  await expect(a).toHaveValue('8')
  await a.fill('')
  await expect(page.locator('output')).toHaveText('–')
  await expect(page.getByText('Copy result')).toBeDisabled()
})
test('light list and invalid stored record', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() =>
    localStorage.setItem(
      'sinyuk.light-summation.v1',
      JSON.stringify({ lights: [null], mode: 0, target: '9' }),
    ),
  )
  await page.goto('/tools/light-summation')
  const lights = page.getByRole('checkbox')
  await expect(lights).toHaveCount(2)
  await lights.last().uncheck()
  await expect(page.locator('output')).toHaveText('f/8')
  await lights.first().uncheck()
  await expect(page.getByText('No active lights')).toBeVisible()
  await page.getByText('Add light').click()
  await expect(page.locator('output')).toHaveText('f/4')
  await page.getByLabel('Remove Light 3').click()
  await page.reload()
  await expect(page.getByText('No active lights')).toBeVisible()
})
for (const locale of ['en', 'zh-Hans'])
  test(`compact photo modes ${locale}`, async ({ page }) => {
    await page.addInitScript((lang) => localStorage.setItem('sinyuk.language', lang), locale)
    for (const id of ['exposure', 'light-summation', 'color-temperature', 'light-falloff']) {
      await page.goto(`/tools/${id}`)
      await page.locator('output').waitFor()
      for (const mode of await page.locator('.instrument .modes button').all()) {
        await mode.click()
        expect
          .soft(await page.evaluate(() => document.documentElement.scrollWidth), id)
          .toBeLessThanOrEqual(320)
      }
      await page.locator('.help-open').click()
      await expect(page.locator('article h2')).toHaveCount(7)
      await page.locator('dialog button').click()
    }
  })
