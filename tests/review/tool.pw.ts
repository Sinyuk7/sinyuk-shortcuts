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
  await page.setViewportSize({ width: 393, height: 852 })
  await page.emulateMedia({ colorScheme: 'light' })
  await page.screenshot({ path: `output/review/${id}/393-light.png`, fullPage: true })
  const modes = tool.locator('[data-mode-selector] button')
  for (let index = 0; index < (await modes.count()); index++) {
    await modes.nth(index).click()
    await expect(modes.nth(index)).toHaveAttribute('aria-pressed', 'true')
    await page.screenshot({
      path: `output/review/${id}/393-light-mode-${index}.png`,
      fullPage: true,
      animations: 'disabled',
    })
  }
  if (await modes.count()) await modes.first().click()
  for (const [width, height, colorScheme] of [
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
  if (id === 'false-color' && process.env.REVIEW_PHOTO) {
    await page.setViewportSize({ width: 393, height: 852 })
    await page.emulateMedia({ colorScheme: 'dark' })
    const capture = async (state: string) => {
      if (
        !process.env.REVIEW_ALL &&
        state !== '393-dark-contour' &&
        state !== '1440-light-controls'
      )
        return
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      )
      await page.screenshot({ path: `output/review/${id}/${state}.png`, animations: 'disabled' })
    }
    const press = (name: string) => page.getByRole('button', { name, exact: true }).click()
    const photo = page.locator('input[type=file]').first()
    await press('Import Image')
    await capture('393-dark-import')
    await press('Close')

    let release = () => {}
    const wait = new Promise<void>((resolve) => {
      release = resolve
    })
    await page.route(
      '**/*129*.gz',
      async (route) => {
        await wait
        await route.continue()
      },
      { times: 1 },
    )
    await photo.setInputFiles(process.env.REVIEW_PHOTO)
    await expect(tool.getByRole('status')).toHaveText('Processing…')
    await capture('393-dark-loading')
    release()
    const scale = tool.locator('.fc-scale')
    await expect(scale).toContainText('129³')
    await capture('393-dark-classic')
    const reference = process.env.REVIEW_ICC_REFERENCE
    if (reference) {
      const { readFile } = await import('node:fs/promises')
      const referenceURL = `data:image/png;base64,${(await readFile(reference)).toString('base64')}`
      const stats = await page.evaluate(async (url) => {
        const canvas = document.querySelector<HTMLCanvasElement>('.image-stage canvas')!
        const { width, height } = canvas
        const ref = new Image()
        ref.src = url
        await ref.decode()
        if (ref.width !== width || ref.height !== height) throw Error('Reference dimensions differ')
        const actual = canvas.getContext('2d')!.getImageData(0, 0, width, height).data
        const temp = document.createElement('canvas')
        temp.width = width
        temp.height = height
        const ctx = temp.getContext('2d')!
        ctx.drawImage(ref, 0, 0)
        const expected = ctx.getImageData(0, 0, width, height).data
        let total = 0
        let max = 0
        const worst = Array<number>(256).fill(0)
        for (let i = 0; i < expected.length; i += 4) {
          const dr = Math.abs(expected[i]! - actual[i]!)
          const dg = Math.abs(expected[i + 1]! - actual[i + 1]!)
          const db = Math.abs(expected[i + 2]! - actual[i + 2]!)
          total += dr + dg + db
          const error = Math.max(dr, dg, db)
          max = Math.max(max, error)
          worst[error]!++
        }
        let count = 0
        const p95 = worst.findIndex((n) => (count += n) >= width * height * 0.95)
        return { width, height, mae: total / (3 * width * height), max, p95 }
      }, referenceURL)
      console.log('Classic vs Pillow/LittleCMS on review photo', stats)
    }
    await press('Original')
    await capture('393-dark-original')
    await press('Original')
    await press('Export')
    await expect(page.getByRole('button', { name: 'Download', exact: true })).toBeEnabled()
    await capture('393-dark-export')
    await press('Close')
    await press('More actions')
    await press('Tool settings')
    await capture('393-dark-settings')
    await press('Close')
    await press('Luminance')
    await expect(scale).toContainText('Interval 5')
    await capture('393-dark-luminance')
    await page.getByRole('combobox', { name: /^Range/ }).selectOption('mid')
    await page.getByRole('combobox', { name: /^Interval/ }).selectOption('10')
    await page.getByLabel('Contours').check()
    await press('Luminance settings')
    await capture('393-dark-parameters')
    await press('Close')
    await expect(scale).toContainText('Contours')
    await capture('393-dark-contour')
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.emulateMedia({ colorScheme: 'light' })
    await capture('768-light-contour')
    await page.setViewportSize({ width: 1024, height: 768 })
    await capture('1024-light-contour')
    await page.setViewportSize({ width: 852, height: 393 })
    await capture('852-landscape-contour')
    await page.setViewportSize({ width: 1440, height: 900 })
    await capture('1440-light-controls')
    await press('Classic')
    await expect(scale).toContainText('129³')
    await capture('1440-light-classic')

    if (process.env.REVIEW_STUDIO_PHOTO) {
      const previous = await page.locator('.image-stage canvas').elementHandle()
      await photo.setInputFiles(process.env.REVIEW_STUDIO_PHOTO)
      await previous!.waitForElementState('hidden')
      await expect(scale).toContainText('129³')
      await page.setViewportSize({ width: 768, height: 1024 })
      await press('Original')
      await capture('768-light-studio-original')
      await press('Original')
      await press('Luminance')
      await expect(scale).toContainText('Contours')
      await capture('768-light-studio-contour')
      await page.getByRole('combobox', { name: /^Range/ }).selectOption('lights')
      await page.getByRole('combobox', { name: /^Interval/ }).selectOption('5')
      await expect(scale).toContainText('Interval 5')
      await capture('768-light-highlights-contour')
    }

    await page.setViewportSize({ width: 320, height: 568 })
    await page.evaluate(() => window.localStorage.setItem('sinyuk.language', 'zh-Hans'))
    await page.reload()
    await expect(page.getByRole('button', { name: '导入图像', exact: true })).toBeVisible()
    await capture('320-zh-empty')
    await photo.setInputFiles(process.env.REVIEW_PHOTO)
    await expect(scale).toContainText('129³')
    await capture('320-zh-classic')
    await photo.setInputFiles({
      name: 'broken.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from('broken'),
    })
    await expect(tool.getByRole('alert')).toContainText('无法解码')
    await capture('320-zh-error')
  }
})
