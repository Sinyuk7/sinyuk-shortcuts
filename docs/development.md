# Development

## Add a feature

1. Create `src/features/<name>/` with a default-exported React page. Use PascalCase components and camelCase helpers. Follow strict types and Prettier. Keep feature-only controls local until shared use is real.
2. Register `id`, `name`, `category`, `description`, `keywords`, Lucide `icon` and `Page: lazy(() => import('../features/<name>/Page'))`. Do not rename IDs. Use an existing accent or the default blue. Mark placeholders `demo: true`. Add categories only as needed.
3. Put algorithms outside JSX. Cover examples, boundaries, invalid input and failure paths in Vitest. Run the checks in [AGENTS.md](../AGENTS.md), then test a production preview including a previously unopened route offline.
4. Prefer standards and existing packages. Review official docs, stable peer ranges, Safari compatibility and bundle impact. Commit the pnpm lockfile with dependency changes; review install-script approvals in `pnpm-workspace.yaml` individually. Do not assume `VITE_` values are secret.

## Manual checklist

Use a trusted HTTPS test origin approved by the owner. A phone visiting a Mac over plain LAN HTTP is not localhost. Do not bypass security checks. Record OS, browser, app mode and result. Chromium emulation does not verify WebKit.

- iPhone Safari and Home Screen: verify icon, standalone launch, status bar, safe areas, portrait, landscape, keyboard opening, search, back navigation and touch feedback.
- iPad Safari and Home Screen: rotate, resize Split View, switch from compact navigation to sidebar and test keyboard, pointer and touch.
- Mac Safari and Dock: verify window resizing, icon, keyboard focus, dark/light/system changes, reduced motion and VoiceOver reading order.
- In each context start online with fresh storage, wait for service worker activation and precache, then disconnect. Reopen, enter a never-opened demo and reload its deep link. Confirm unknown routes recover and missing assets do not return application HTML on subresource fetches.
- With two approved builds, keep the first open. Check Later preserves work, then reopen to accept Update. Check other open windows, old cache removal and offline launch again.
- Verify storage refusal and eviction, independent installed-app preferences, no startup permission prompts, and real network reachability. Long-term retention, actual device performance and production routing require separate verification.
