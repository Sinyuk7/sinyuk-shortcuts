import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
test.use({ locale: 'en-US', hasTouch: true })
test.beforeEach(async ({ page }) => {
  await page.goto('/tools/false-color')
})
test('EXIF orientation and P3 to sRGB', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const path = '/src/components/image/pipeline.ts'
    const { decode } = await import(path)
    const canvas = document.createElement('canvas')
    canvas.width = 64
    canvas.height = 32
    const ctx = canvas.getContext('2d', { colorSpace: 'display-p3' })!
    ctx.fillStyle = 'color(display-p3 0.8 0.4 0.2)'
    ctx.fillRect(0, 0, 64, 32)
    const blob = (type: string) =>
      new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!), type))
    const signal = new AbortController().signal
    const png = await decode(await blob('image/png'), 2560, signal)
    const jpeg = await blob('image/jpeg')
    const tag = new Uint8Array([
      255, 225, 0, 34, 69, 120, 105, 102, 0, 0, 73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 18, 1, 3, 0, 1, 0,
      0, 0, 6, 0, 0, 0, 0, 0, 0, 0,
    ])
    const rotated = await decode(
      new Blob([jpeg.slice(0, 2), tag, jpeg.slice(2)], { type: 'image/jpeg' }),
      2560,
      signal,
    )
    return {
      width: rotated.width,
      height: rotated.height,
      rgb: Array.from(png.data.slice(0, 3)) as number[],
    }
  })
  expect([result.width, result.height]).toEqual([32, 64])
  for (const [i, v] of [219, 95, 31].entries()) expect(Math.abs(result.rgb[i]! - v)).toBeLessThan(5)
})
test('GPU and CPU encoded RGB interpolation', async ({ page, browserName }) => {
  const stats = await page.evaluate(async () => {
    const moduleAt = (file: string) => import(`/src/features/false-color/${file}.ts`)
    const { gpu } = await moduleAt('gpu'),
      { classic } = await moduleAt('mapping'),
      { assets, load } = await moduleAt('lut')
    const image = new ImageData(256, 256),
      out = []
    for (let i = 0; i < 65536; i++) {
      const x = i % 256,
        y = i >> 8
      image.data.set(y === 0 ? [x, x, x, 255] : [x, y, (x * 73 + y * 41) % 256, 255], 4 * i)
    }
    image.data.set([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255], 1024)
    for (const asset of assets) {
      const lut = await load(asset, new AbortController().signal),
        actual = gpu(image, lut)?.data
      if (!actual) return []
      const ref = classic(image.data, lut)
      let max = 0,
        sum = 0
      for (let i = 0; i < ref.length; i++) {
        const d = Math.abs(actual[i] - ref[i])
        max = Math.max(max, d)
        sum += d
      }
      out.push({ size: lut.size, max, mae: sum / (3 * 65536) })
    }
    return out
  })
  test.skip(!stats.length, 'No WebGL 2 context')
  console.log(browserName, stats)
  for (const s of stats) {
    expect(s.max).toBeLessThanOrEqual(3)
    expect(s.mae).toBeLessThan(0.6)
  }
})
test('compare, preferences, contours and exports at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  const file = page.locator('input[type=file]').first()
  await expect(page.getByRole('button', { name: 'Import Image' })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Mode' })).toHaveCount(0)
  await click('Import Image')
  await expect(page.getByRole('dialog', { name: 'Import Image' }).getByRole('button')).toHaveCount(
    5,
  )
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Import Image' })).toBeFocused()
  await click('Import Image')
  const chooser = page.waitForEvent('filechooser')
  await click('Photo library')
  await (await chooser).setFiles('public/icons/512.png')
  await expect(page.locator('.fc-scale')).toContainText('129³')
  await click('Zoom in')
  await click('Original')
  const canvas = page.locator('canvas')
  await expect.poll(async () => (await canvas.boundingBox())?.height ?? 0).toBeGreaterThan(300)
  const box = (await canvas.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 20, box.y + box.height / 2)
  await page.mouse.up()
  const transform = await canvas.getAttribute('style')
  expect(transform).toContain('20px')
  await expect(canvas).toHaveAttribute('aria-label', 'Original')
  await click('Original')
  await expect(canvas).toHaveAttribute('style', /scale\(1.5\)/)
  expect(await canvas.getAttribute('style')).toBe(transform)
  await click('Fullscreen')
  await expect(page.getByRole('dialog', { name: 'Image controls' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Fullscreen' })).toBeFocused()
  expect(await canvas.getAttribute('style')).toBe(transform)
  const openSettings = async () => {
    await click('More actions')
    await click('Tool settings')
  }
  await openSettings()
  await page.getByLabel('Classic precision').selectOption('65')
  await click('Close')
  await expect(page.locator('.fc-scale')).toContainText('65³')
  await click('Luminance')
  await page.getByLabel('Contours').check()
  await click('Luminance settings')
  await expect(page.getByRole('dialog').getByRole('textbox', { name: 'Minimum' })).toBeVisible()
  await expect(page.locator('.fc-scale')).toContainText('Contours')
  await expect(page.locator('.fc-scale [title]')).toHaveCount(12)
  await click('Close')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  for (const format of ['JPEG', 'PNG']) {
    await openSettings()
    await page.getByLabel('Export format').selectOption(format)
    if (format === 'PNG') await page.getByLabel('Export legend').uncheck()
    await click('Close')
    await click('Export')
    const ready = page.waitForEvent('download')
    await click('Download')
    const dl = await ready
    const bytes = await readFile(await dl.path())
    expect(bytes[0]).toBe(format === 'JPEG' ? 255 : 137)
    const footer = await page.evaluate(
      async ({ b, format }) => {
        const bitmap = await createImageBitmap(await (await fetch(b)).blob())
        const c = document.createElement('canvas')
        c.width = bitmap.width
        c.height = bitmap.height
        const ctx = c.getContext('2d')!
        ctx.drawImage(bitmap, 0, 0)
        if (format === 'PNG') {
          const view = document.querySelector('.image-stage canvas') as HTMLCanvasElement
          const preview = view.getContext('2d')!.getImageData(0, 0, view.width, view.height).data
          const exported = ctx.getImageData(0, 0, view.width, view.height).data
          if (!preview.every((value, i) => value === exported[i]))
            throw Error('PNG differs from preview')
        }
        return [
          bitmap.height,
          ctx
            .getImageData(0, bitmap.height - 30, 180, 30)
            .data.some((v, i) => i % 4 === 0 && v > 170),
        ]
      },
      { format, b: `data:image/${format.toLowerCase()};base64,${bytes.toString('base64')}` },
    )
    expect(footer).toEqual([format === 'JPEG' ? 612 : 552, true])
    await click('Close')
  }
  await file.setInputFiles('public/icons/192.png')
  await expect(canvas).toHaveAttribute('width', '192')
  await page.reload()
  await click('Tool settings')
  await expect(canvas).toHaveCount(0)
  await expect(page.getByLabel('Classic precision')).toHaveValue('65')
  await click('Restore defaults')
  await expect(page.getByLabel('Classic precision')).toHaveValue('129')
})
test('restored preview, highlight pairs, denied share and exported legend', async ({ page }) => {
  const press = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await page.evaluate(() => {
    Object.defineProperties(navigator, {
      canShare: { value: () => true },
      share: {
        value: async () => {
          throw new DOMException('Denied', 'NotAllowedError')
        },
      },
    })
  })
  await page.locator('input[type=file]').first().setInputFiles('public/icons/512.png')
  await press('Luminance')
  await page.getByRole('combobox', { name: /^Interval/ }).selectOption('2')
  const swatches = page.locator('.fc-scale [title]')
  await expect(swatches).toHaveCount(28)
  await expect(swatches.last()).toHaveAttribute('title', '254–255')
  const canvas = page.locator('.image-stage canvas')
  await expect(canvas).toHaveAttribute('aria-label', 'Result')
  expect(
    await canvas.evaluate((el: HTMLCanvasElement) => {
      const before = el.toDataURL()
      el.getContext('2d')!.clearRect(0, 0, 512, 512)
      const blank = el.toDataURL()
      el.dispatchEvent(new Event('contextrestored'))
      return before !== blank && before === el.toDataURL()
    }),
  ).toBe(true)
  await press('More actions')
  await press('Tool settings')
  await page.getByLabel('Export format').selectOption('PNG')
  await press('Close')
  await press('Export')
  await press('Share')
  await expect(page.getByRole('alert')).toContainText('Sharing failed')
  const ready = page.waitForEvent('download')
  await press('Download')
  const bytes = await readFile(await (await ready).path())
  const colors = await page.evaluate(async (data) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const c = document.createElement('canvas')
    c.width = image.width
    c.height = image.height
    const ctx = c.getContext('2d')!
    ctx.drawImage(image, 0, 0)
    return Array.from({ length: 28 }, (_, i) => {
      const rgb = ctx.getImageData(12 + ((i + 0.5) * 488) / 28, 547, 1, 1).data
      return `rgb(${rgb.slice(0, 3).join(', ')})`
    })
  }, bytes.toString('base64'))
  expect(colors).toEqual(
    await swatches.evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).backgroundColor)),
  )
})
test('missing high LUT and disabled GPU', async ({ page }) => {
  await page.route('**/*129*.gz', (r) => r.abort())
  await page.evaluate(() => {
    const proto = HTMLCanvasElement.prototype,
      orig = proto.getContext
    Object.defineProperty(proto, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        return type === 'webgl2' ? null : Reflect.apply(orig, this, [type, ...args])
      },
    })
  })
  await page.locator('input[type=file]').first().setInputFiles('public/icons/192.png')
  await page.getByRole('button', { name: 'More actions' }).click()
  await expect(page.locator('.fc-caption')).toContainText('CPU · Using compatibility')
})
test('context loss falls back to standard CPU', async ({ page }) => {
  await page.evaluate(() => {
    WebGL2RenderingContext.prototype.isContextLost = () => true
  })
  await page.locator('input[type=file]').first().setInputFiles('public/icons/192.png')
  await page.getByRole('button', { name: 'More actions' }).click()
  await expect(page.locator('.fc-caption')).toContainText('CPU · Using compatibility')
  await expect(page.locator('.fc-scale')).toContainText('65³')
})

test('latest import wins and a failed replacement keeps the current canvas', async ({ page }) => {
  const file = page.locator('input[type=file]').first()
  await file.waitFor({ state: 'attached' })
  await page.evaluate(() => {
    const decode = HTMLImageElement.prototype.decode
    HTMLImageElement.prototype.decode = async function () {
      await new Promise((resolve) => setTimeout(resolve, 80))
      return decode.call(this)
    }
  })
  await file.setInputFiles('public/icons/512.png')
  await file.setInputFiles('public/icons/192.png')
  const canvas = page.locator('.image-stage canvas')
  await expect(canvas).toHaveAttribute('width', '192')
  await expect(canvas).toHaveAttribute('aria-label', 'Result')
  const originalClassic = await canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL())
  const mode = page.getByRole('group', { name: 'Mode' })
  await mode.getByRole('button', { name: 'Luminance' }).click()
  await expect(page.locator('.fc-scale')).toContainText('Interval 5')
  await mode.getByRole('button', { name: 'Classic' }).click()
  await expect(page.locator('.fc-scale')).toContainText('129³')
  await expect
    .poll(() => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL()))
    .toBe(originalClassic)
  await file.setInputFiles({
    name: 'broken.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from('broken'),
  })
  await expect(page.getByRole('alert')).toContainText('Could not decode')
  await expect(canvas).toHaveAttribute('width', '192')
  await expect(canvas).toHaveAttribute('aria-label', 'Result')
})
