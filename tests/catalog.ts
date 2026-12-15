import type { Page } from '@playwright/test'

// Vite resolves the production registry's lazy imports and help globs.
export async function catalog(page: Page) {
  return page.evaluate(async (path) => {
    const registry: typeof import('../src/app/registry') = await import(/* @vite-ignore */ path)
    return registry.tools.map((tool) => ({
      id: tool.id,
      name: tool.name,
      layout: tool.layout,
      modes: tool.modes ?? [],
      path: registry.toolPath(tool),
      help: !!tool.help,
    }))
  }, '/src/app/registry.ts')
}

export const loadedBody = '.tool-body > :not([data-loading])'
