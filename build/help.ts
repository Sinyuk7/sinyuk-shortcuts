import MarkdownIt from 'markdown-it'
import katex from 'katex'
import { readFile } from 'node:fs/promises'
import type { Plugin } from 'vite'

const md = new MarkdownIt({ html: false }).disable('image')
md.validateLink = (url) => /^https:\/\//i.test(url)
const fence = md.renderer.rules.fence!
md.renderer.rules.fence = (tokens, i, options, env, self) => {
  const token = tokens[i]!
  return token.info.trim() === 'math'
    ? katex.renderToString(token.content, {
        displayMode: true,
        output: 'mathml',
        trust: false,
        maxExpand: 500,
      })
    : fence(tokens, i, options, env, self)
}
export const renderHelp = (source: string) => md.render(source)
export const helpPlugin: Plugin = {
  name: 'tool-help',
  enforce: 'pre',
  async load(id) {
    const [path, query] = id.split('?')
    if (!path?.endsWith('.md') || !new URLSearchParams(query).has('help')) return
    this.addWatchFile(path)
    return `export default ${JSON.stringify(renderHelp(await readFile(path, 'utf8')))}`
  },
}
