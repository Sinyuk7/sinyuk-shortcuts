import { test, expect } from '@playwright/test'

test.use({ locale: 'en', hasTouch: true })
test('category follows history across navigation modes and workspace', async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 900 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Photography' }).tap()
  await page.setViewportSize({ width: 820, height: 1180 })
  const selected = page.locator('.sidebar [aria-current]')
  await expect(selected).toContainText('Photography')
  await page.reload()
  await expect(selected).toContainText('Photography')
  await page.getByRole('link', { name: /False Color/i }).click()
  await page.locator('.workspace-heading a').click()
  await expect(selected).toContainText('Photography')
  await page.getByRole('link', { name: /Utilities/ }).click()
  await page.goBack()
  await expect(selected).toContainText('Photography')
  await page.goForward()
  await expect(selected).toContainText('Utilities')
  await page.setViewportSize({ width: 1180, height: 400 })
  await expect(page.locator('.sidebar')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Utilities' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('resizing preserves the input and open help, including keyboard return', async ({ page }) => {
  await page.goto('/tools/exposure')
  const field = page.getByRole('textbox', { name: 'Initial aperture' })
  await field.fill('9.20')
  const help = page.getByRole('button', { name: 'Help' })
  await help.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading').first()).toBeFocused()
  for (const width of [1920, 1200, 1199, 820, 819, 320, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    await expect(dialog).toBeInViewport({ ratio: 0.99 })
    await expect(field).toHaveValue('9.20')
  }
  await page.keyboard.press('Escape')
  await expect(help).toBeFocused()
  await help.click()
  await page.mouse.click(8, 8)
  await expect(dialog).toHaveCount(0)
  await expect(help).toBeFocused()
})

test('image controls and anchored commands adapt without replacing the canvas', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/tools/false-color')
  await page.locator('input[type=file]').first().setInputFiles('public/icons/512.png')
  await expect(page.locator('.fc-scale')).toBeVisible()
  const canvas = await page.locator('canvas').elementHandle()
  const stage = (await page.locator('.image-stage').boundingBox())!
  await expect(page.locator('.sidebar')).toBeHidden()
  expect(stage.width).toBeGreaterThan(1350)
  expect((await page.locator('.fc-observe').boundingBox())!.y).toBeGreaterThanOrEqual(
    stage.y + stage.height - 1,
  )
  await page.getByRole('button', { name: 'Classic' }).press('ArrowRight')
  const interval = page.getByRole('combobox', { name: 'Interval' })
  await interval.selectOption('10')
  await page.getByRole('textbox', { name: 'Minimum' }).fill('120')
  await page.setViewportSize({ width: 402, height: 874 })
  await expect(interval).toHaveValue('10')
  await interval.selectOption('15')
  const adjust = page.getByRole('button', { name: 'Luminance settings' })
  await adjust.click()
  const minimum = page.getByRole('dialog').getByRole('textbox', { name: 'Minimum' })
  await expect(minimum).toHaveValue('120')
  await minimum.fill('101')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.keyboard.press('Escape')
  await expect(interval).toHaveValue('15')
  await expect(page.getByRole('textbox', { name: 'Minimum' })).toHaveValue('101')
  await expect(adjust).toBeFocused()
  const more = page.getByRole('button', { name: 'More actions' })
  await more.click()
  const panel = page.getByRole('dialog', { name: 'More actions' })
  const anchor = (await more.boundingBox())!
  const box = (await panel.boundingBox())!
  expect(Math.abs(box.x + box.width - anchor.x - anchor.width)).toBeLessThan(2)
  await page.setViewportSize({ width: 402, height: 874 })
  await expect
    .poll(async () => {
      const b = (await panel.boundingBox())!
      return Math.round(b.y + b.height)
    })
    .toBe(874)
  await page.keyboard.press('Escape')
  await expect(more).toBeFocused()
  await more.click()
  await page.getByRole('link', { name: 'App settings' }).click()
  await page.getByText('简体中文', { exact: true }).click()
  await page.locator('.back').click()
  await expect(page.getByRole('combobox', { name: '间隔' })).toHaveValue('15')
  await page.setViewportSize({ width: 568, height: 320 })
  expect((await page.locator('.image-stage').boundingBox())!.height).toBeGreaterThan(200)
  await expect(page.getByRole('checkbox', { name: '等明度线' })).toBeInViewport()
  expect(await canvas!.isVisible()).toBe(true)
})

test('exposure scale follows step choice without limiting typed EV', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 })
  await page.goto('/tools/exposure')
  const slider = page.getByRole('slider', { name: /Quick adjustment/ })
  const ev = page.getByRole('textbox', { name: 'Light change' })
  await slider.press('ArrowRight')
  await expect(ev).toHaveValue('1.333')
  await expect(page.locator('output')).toHaveText('f/12.7')
  await slider.press('Home')
  await expect(ev).toHaveValue('-3')
  await expect(page.locator('output')).toHaveText('f/2.83')
  await slider.press('End')
  await expect(ev).toHaveValue('3')
  const box = (await slider.boundingBox())!
  await slider.tap({ position: { x: box.width / 2, y: box.height / 2 } })
  await expect(ev).toHaveValue('0')
  await page.getByRole('button', { name: '0.1', exact: true }).click()
  await slider.press('ArrowLeft')
  await expect(ev).toHaveValue('-0.1')
  await ev.fill('4.25')
  await expect(page.locator('output')).toHaveText('f/34.9')
  await page.getByRole('button', { name: 'Increase Light change' }).click()
  await expect(ev).toHaveValue('4.35')
  await page.reload()
  await expect(ev).toHaveValue('4.35')
})

test('conversion keeps the aperture size stable and offers common presets first', async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 852 })
  await page.goto('/tools/exposure?study=B')
  const field = page.getByRole('textbox', { name: 'Initial aperture' })
  const size = await field.evaluate((el) => getComputedStyle(el).fontSize)
  for (const value of ['8', '1.6', '11.31']) {
    await field.fill(value)
    await expect(field).toHaveCSS('font-size', size)
    await field.blur()
    await expect(field).toHaveCSS('font-size', size)
  }
  await expect(page.locator('output')).toHaveCSS('font-size', size)
  await expect(page.getByText('Precision', { exact: true })).toHaveCount(0)
  const trigger = page.getByRole('button', { name: /Initial aperture.*Presets/ })
  await trigger.tap()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('f/64', { exact: true })).toHaveCount(0)
  await dialog.getByText(/All stops/).tap()
  await expect(dialog.getByText('f/64', { exact: true })).toBeVisible()
  await dialog.getByText('f/8', { exact: true }).tap()
  await expect(field).toHaveValue('8')
  await expect(trigger).toBeFocused()
})
