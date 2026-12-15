# Development

## Frontend checks

Follow [localization](localization.md) and the [glossary](glossary.md). After `pnpm build`, run `node tests/e2e/offline-language.mjs` for the production service worker in Chromium and WebKit.

Read [design system](design-system.md) and [patterns](ui-patterns.md). Run `pnpm exec playwright install chromium webkit` once, then `pnpm test:ui`. Local tests reuse the project at 127.0.0.1:5173 or start Vite there. `pnpm dev` exposes `/dev/design-system` only in development. Browser specs use `.pw.ts` to stay separate from Vitest.

- `pnpm test:e2e`: interaction tests. `pnpm test:layout`: axe checks and WebKit layout assertions at 320×568, 393×852, 402×874, 440×956, 600×900, 820×1180, 1180×820, 1440×900 and 1920×1080 in both languages and appearances. Check the shell, gallery, four photography instruments and empty image workspace. The adaptive interaction specs also resize open panels and check category history, focus return, input and canvas preservation. `pnpm test:ui` runs both, saving screenshots only on failure.
- `pnpm test:review --tool hello-world`: two temporary WebKit views (compact dark and desktop light) in `output/review/hello-world/`. Substitute a registered ID. No approval or commit.
- `pnpm test:visual`: three [representative views](references/README.md). `pnpm exec playwright show-report` opens the latest HTML report.
- `pnpm test:full`: release checks including build, browser suites and offline language tests. Automated checks do not certify accessibility or installed Safari behavior.

For a design review, identify the first visible result, count actions for the common adjustment and check label alignment, visual balance and density. Remove redundant frames and instructions. Check that resizing preserves a comfortable reading size and the current draft. Use the same criteria in both appearances.

For Visual Tool changes, sample the compact and wide controls with a local image. Add `REVIEW_ALL=1` to the photo review command only when diagnosing other visual states. Routine interaction checks run independently of the screenshot count.

## Add a feature

For production tools use the stable ID as the feature directory. Keep pure TypeScript math and its Vitest examples next to the page. Register `help: help(id)` and provide `README.md` and `README.zh-Hans.md` with Overview, Usage, Inputs and Outputs, Formulas, Examples, Limitations and References. The shell loads these via Vite `?raw&help`. The build plugin converts Markdown (no HTML or images, HTTPS links only) and fenced `math` LaTeX blocks to HTML and native MathML. No runtime renderer or remote fonts. Test opening, keyboard dismissal, draft preservation and offline first access after precache.

1. Create `src/features/<name>/` with a default-exported React page. Use PascalCase components and camelCase helpers. Follow strict types and Prettier. Keep feature-only controls local until shared use is real.
2. Register `id`, `name`, `category`, `description`, `keywords`, Lucide `icon` and `Page: lazy(() => import('../features/<name>/Page'))`. Do not rename IDs. Use an existing accent or the default blue. Mark placeholders `demo: true`. Add categories only as needed.
3. Put algorithms outside JSX. Cover examples, boundaries, invalid input and failure paths in Vitest. Run the checks in [AGENTS.md](../AGENTS.md), then test a production preview including a previously unopened route offline.
4. Prefer standards and existing packages. Review official docs, stable peer ranges, Safari compatibility and bundle impact. Commit the pnpm lockfile with dependency changes; review install-script approvals in `pnpm-workspace.yaml` individually. Do not assume `VITE_` values are secret.

## Manual checklist

For False Color run `pnpm exec playwright test false-color` (GPU comparison prints per-channel errors), then the production offline check above. Set `PW_PORT` to a free port if another checkout uses 5173. Use `REVIEW_PHOTO=/absolute/path/to/photo.jpg pnpm test:review --tool false-color` for the loaded workspace matrix. An optional `REVIEW_ICC_REFERENCE` PNG of the same size prints per-channel comparison data. Check camera, clipboard permission, pinch and system file sharing on hardware. Do not publish until the ICC source is cleared.

Use a trusted HTTPS test origin approved by the owner. A phone visiting a Mac over plain LAN HTTP is not localhost. Do not bypass security checks. Record OS, browser, app mode and result. Chromium emulation does not verify WebKit.

- iPhone Safari and Home Screen: verify icon, standalone launch, status bar, safe areas, portrait, landscape, keyboard opening, search, back navigation and touch feedback.
- iPad Safari and Home Screen: rotate, resize Split View, switch from compact navigation to sidebar and test keyboard, pointer and touch.
- Mac Safari and Dock: verify window resizing, icon, keyboard focus, dark/light/system changes, reduced motion and VoiceOver reading order.
- In each context start online with fresh storage, wait for service worker activation and precache, then disconnect. Reopen, enter a never-opened demo and reload its deep link. Confirm unknown routes recover and missing assets do not return application HTML on subresource fetches.
- With two approved builds, keep the first open. Check Later preserves work, then reopen to accept Update. Check other open windows, old cache removal and offline launch again.
- Verify storage refusal and eviction, independent installed-app preferences, no startup permission prompts, and real network reachability. Long-term retention, actual device performance and production routing require separate verification.
## Registry acceptance

`pnpm test:ui` discovers all tools and their ordered modes through the running Vite registry. It compares the Library destinations with the registry, exercises the same shell in WebKit and Chromium at 393, 820 and 1440 CSS pixels in both languages and schemes, and checks mounted identity, layout, scroll ownership, header pixels and control targets. Image tools with a file input receive a local PNG. The nine-size WebKit pass and axe checks also read the registry. No new test list is needed. Domain workflows and unusual prerequisites still need their own scenarios. Run `pnpm test:run` to exercise the ESLint and CSS rejection fixtures. Run `node tests/e2e/offline-language.mjs` after a production build.
