import { parse } from 'postcss'
import type { Plugin } from 'vite'

// Lazy CSS outlives its route. Scope each selector, including lists inside media queries.
export function scopeFeatureCss(source: string, id: string) {
  const root = parse(source)
  root.walkAtRules((rule) => {
    if (!['media', 'container', 'supports'].includes(rule.name))
      throw rule.error('Global at-rule in tool CSS')
  })
  root.walkRules((rule) => {
    rule.selectors = rule.selectors.map((selector) => {
      if (
        !/^\.[\w-]+/.test(selector) ||
        /:has\s*\(|:global|:root|[&\\]|\b(?:html|body|main|header|h1|nav)\b|\.(?:tool-body|back|sidebar|workspace-heading|modes|result|instrument|meter-layout|parameters|action|primary)\b|\[data-(?:tool|layout|mode-selector)\b/i.test(
          selector,
        )
      )
        throw rule.error(`Use a local domain class, not a scaffold or shared selector: ${selector}`)
      return `:where([data-tool="${id}"] > .tool-body) ${selector}`
    })
  })
  root.walkDecls((decl) => {
    if (
      decl.important ||
      decl.prop.startsWith('--') ||
      (decl.prop === 'position' && /fixed|sticky/.test(decl.value)) ||
      /\d(?:[dls]?v[hw])\b/.test(decl.value)
    )
      throw decl.error('Scaffold owns viewport, elevation and tokens')
  })
  return root.toString()
}

export const featureCss: Plugin = {
  name: 'scope-feature-css',
  enforce: 'pre',
  transform(code, path) {
    const id = path.match(/\/src\/features\/([\w-]+)\/.*\.css(?:\?|$)/)?.[1]
    if (id) return { code: scopeFeatureCss(code, id), map: null }
  },
}
