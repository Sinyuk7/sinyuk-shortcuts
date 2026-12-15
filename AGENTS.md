# Project rules

- For each new production tool use `src/features/<id>/` with a lazy page, pure calculation module, colocated example and boundary tests, `README.md` and `README.zh-Hans.md`. Register `help: help(id)` for shell Help; verify both documents offline.

- Maintain a personal, local-first, offline-capable PWA for iPhone, iPad and Mac. Prioritize Safari/WebKit, adaptive Apple-inspired interaction and accessible controls. Keep code names in English. Ship complete English and Simplified Chinese UI, accessibility labels and searchable metadata for every feature. Follow [localization](docs/localization.md) and the [glossary](docs/glossary.md).
- Add independent feature modules through `src/app/registry.ts`. Preserve IDs. Keep algorithms in pure TypeScript where possible, separate from rendering. Test core calculations and nontrivial behavior.
- Process user data and images locally. Do not add uploads, backend, cloud databases, authentication, tracking or telemetry by default.
- Reuse existing components, tokens and conventions. Avoid speculative abstractions and dependencies. Check current official docs before adding dependencies or unfamiliar APIs. Handle missing support, permission denial and runtime failure; request access only on user action.
- Keep changes scoped. Do not edit or delete unrelated user files. Never deploy remotely or incur costs without explicit approval.
- Run `pnpm lint`, `pnpm typecheck`, `pnpm test:run` and `pnpm build` after development. Document unverified compatibility, performance and functional limits. See [development](docs/development.md) for device checks.

## Frontend design

- Register each lazy tool once. Choose `layout: 'form' | 'meter' | 'visual'` and declare ordered, localized `modes` in the registry. Never add a tool route, header, back link, viewport, scroll root, size override or per-mode layout. AppScaffold and ToolScaffold own these. Visual toolbar actions are data only.
- Use `components/ui` and `components/patterns` public controls. Pass `Photo` an index and change callback; use `ModeSelector` for other tool modes. Do not import router, React Aria, shell internals or private controls in features. No raw controls, global CSS, `:has()`, token overrides, inline shell styles or lint suppression. Scope domain CSS to local classes under the feature directory.
- Keep `tests/architecture.test.ts` negative fixtures and the registry-driven `tests/e2e/scaffold.pw.ts` checks green. Do not special-case a tool, weaken assertions or regenerate visual references to pass CI. Extend a shared pattern and gallery before adding a control variant.

- Before UI work read [design system](docs/design-system.md) and [patterns](docs/ui-patterns.md). Reuse tokens, controls and patterns. No parallel UI systems.
- Start from the task. Use Library for finding a tool, Instrument for adjusting live values and Visual Tool for working on an image. Keep the result or image prominent and common controls directly accessible. Extra room alone does not justify another pane.
- Choose a [layout pattern](docs/ui-patterns.md) before adding UI. Keep route history in the shell and use AdaptivePanel for modal tasks. Document exceptions with a concrete interaction need. Check content width separately from pointer capability.
- For shared changes include a resize test that preserves draft or selection, keyboard dismissal and focus return for overlays, and both languages and appearances. Update the gallery for new shared states.
- Run `pnpm test:ui` for UI changes. Review shared UI once with `pnpm test:visual` (three examples). Use `pnpm test:review --tool <id>` for a new layout or a tool-specific risk. Sample one tool per changed pattern. Reusing an unchanged layout needs no extra captures. Keep screenshots temporary and do not create baselines. Ask for design review only when a new interaction or an exception needs a product decision.
