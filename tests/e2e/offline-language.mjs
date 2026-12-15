import { preview } from 'vite'
import { chromium, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import console from 'node:console'
import process from 'node:process'

const server = await preview({ preview: { host: '127.0.0.1', port: 4188 } })
try {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch()
    try {
      const context = await browser.newContext({
        locale: 'en-US',
        baseURL: server.resolvedUrls.local[0],
      })
      const page = await context.newPage()
      page.setDefaultTimeout(10000)
      await page.goto('/')
      await page.waitForFunction(() =>
        globalThis.navigator.serviceWorker.ready.then((reg) => !!reg.active),
      )
      await page.reload()
      assert.ok(await page.evaluate(() => !!globalThis.navigator.serviceWorker.controller))
      await context.setOffline(true)
      for (const colorScheme of ['dark', 'light']) {
        await page.emulateMedia({ colorScheme })
        await page.setViewportSize(
          colorScheme === 'dark' ? { width: 320, height: 568 } : { width: 1280, height: 800 },
        )
        for (const id of ['exposure', 'light-summation', 'light-falloff', 'color-temperature']) {
          await page.goto(`/tools/${id}`)
          await page.reload()
          await page.locator('output').waitFor()
          await page.getByLabel('Help', { exact: true }).click()
          await page.locator('dialog math').first().waitFor()
          await page.keyboard.press('Escape')
        }
      }
      await page.goto('/settings')
      await page.getByText('简体中文', { exact: true }).click()
      await page.goto('/tools/aperture')
      await page.getByText(/仅供演示/).waitFor()
      await page.reload()
      assert.equal(await page.locator('h1').innerText(), '景深计算')
      await page.goto('/settings')
      await page.getByText('English', { exact: true }).click()
      await page.goto('/tools/hello-world')
      await page.getByText('Increment').click()
      assert.equal(await page.locator('output').innerText(), '1')
      console.log(engine.name(), 'offline language passed')
    } catch (error) {
      console.error(engine.name(), error)
      process.exitCode = 1
    } finally {
      await browser.close()
    }
  }
} finally {
  await server.close()
}
