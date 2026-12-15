import { chromium, webkit } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import process from 'node:process'
import { Buffer } from 'node:buffer'
/* global document, FileReader, window, Blob, ImageData, AbortController */

const [, , dir, limit] = process.argv
for (const engine of [webkit, chromium]) {
  const browser = await engine.launch()
  try {
    const page = await browser.newPage()
    await page.goto(`http://127.0.0.1:${process.env.PW_PORT || 5173}/`)
    await page.exposeFunction('saveStage', (name, data) =>
      writeFile(join(dir, `${engine.name()}-${name}`), Buffer.from(data, 'base64')),
    )
    await page.evaluate(() => {
      const input = document.createElement('input')
      input.type = 'file'
      input.multiple = true
      document.body.append(input)
    })
    await page
      .locator('input[type=file]')
      .last()
      .setInputFiles(
        ['source.jpg', 'untagged.jpg', 'tagged.png', 'normalized.png'].map((n) => join(dir, n)),
      )
    await page.evaluate(async (limit) => {
      const { decode } = await import('/src/components/image/pipeline.ts')
      const { encode } = await import('/src/components/image/export.ts')
      const { classic, tones } = await import('/src/features/false-color/mapping.ts')
      const { assets, load } = await import('/src/features/false-color/lut.ts')
      const signal = new AbortController().signal
      const [source, raw, tagged, normalized] = document.querySelector('input[type=file]').files
      const save = async (name, blob) => {
        const reader = new FileReader()
        const done = new Promise((resolve, reject) => {
          reader.onload = resolve
          reader.onerror = reject
        })
        reader.readAsDataURL(blob)
        await done
        await window.saveStage(name, reader.result.split(',')[1])
      }
      const dump = async (name, pixels) => {
        await save(name, new Blob([pixels.data]))
        return pixels
      }
      await dump('decode', await decode(raw, 65535, signal))
      await dump('icc', await decode(tagged, 65535, signal))
      await dump('full', await decode(source, 65535, signal))
      await dump('resize', await decode(normalized, limit, signal))
      const working = await dump('working', await decode(source, limit, signal))
      await save('gray', new Blob([tones(working.data)]))
      const result = await dump(
        'lut',
        new ImageData(
          classic(working.data, await load(assets[0], signal)),
          working.width,
          working.height,
        ),
      )
      for (const format of ['jpeg', 'png'])
        await save(format, await encode(result, 'test', `image/${format}`))
    }, Number(limit))
  } finally {
    await browser.close()
  }
}
