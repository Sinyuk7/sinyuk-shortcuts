import { spawnSync } from 'node:child_process'
import process from 'node:process'
import console from 'node:console'

const [flag, id, ...extra] = process.argv.slice(2)
if (flag !== '--tool' || !id || !/^[a-z0-9-]+$/.test(id) || extra.length) {
  throw new Error('Usage: pnpm test:review --tool <id>')
}
const result = spawnSync(
  'playwright',
  ['test', '--project=webkit', '--reporter=dot', '--output=output/review-results'],
  {
    env: { ...process.env, REVIEW_TOOL: id },
    stdio: 'inherit',
  },
)
if (result.error) throw result.error
process.exitCode = result.status ?? 1
if (!process.exitCode) console.log(`Review: output/review/${id}/`)
