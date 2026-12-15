import { defineConfig } from '@playwright/test'
const port = Number(process.env.PLAYWRIGHT_PORT ?? process.env.PW_PORT ?? 5173)
const baseURL = `http://127.0.0.1:${port}`
export default defineConfig({
  reporter: [['dot'], ['html', { open: 'never' }]],
  testDir: 'tests',
  testMatch: process.env.REVIEW_TOOL ? '**/review/*.pw.ts' : '**/{layout,e2e,visual}/**/*.pw.ts',
  workers: 3,
  fullyParallel: true,
  updateSnapshots: 'none',
  snapshotPathTemplate: 'docs/references/{platform}/{projectName}/{arg}{ext}',
  use: {
    baseURL,
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'webkit', use: { browserName: 'webkit' } },
    {
      name: 'chromium',
      use: { browserName: 'chromium' },
      testIgnore: ['**/visual/**', '**/layout/**'],
    },
  ],
  webServer: {
    command: `pnpm dev --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
})
