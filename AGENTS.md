# Project rules

- For each new production tool use `src/features/<id>/` with a lazy page, pure calculation module, colocated example and boundary tests, `README.md` and `README.zh-Hans.md`. Register `help: help(id)` for shell Help; verify both documents offline.

- Maintain a personal, local-first, offline-capable PWA for iPhone, iPad and Mac. Prioritize Safari/WebKit, adaptive Apple-inspired interaction and accessible controls. Keep code names in English. Ship complete English and Simplified Chinese UI, accessibility labels and searchable metadata for every feature. Follow [localization](docs/localization.md) and the [glossary](docs/glossary.md).
- Add independent feature modules through `src/app/registry.ts`. Preserve IDs. Keep algorithms in pure TypeScript where possible, separate from rendering. Test core calculations and nontrivial behavior.
- Process user data and images locally. Do not add uploads, backend, cloud databases, authentication, tracking or telemetry by default.
- Reuse existing components, tokens and conventions. Avoid speculative abstractions and dependencies. Check current official docs before adding dependencies or unfamiliar APIs. Handle missing support, permission denial and runtime failure; request access only on user action.
- Keep changes scoped. Do not edit or delete unrelated user files. Never deploy remotely or incur costs without explicit approval.
- Run `pnpm lint`, `pnpm typecheck`, `pnpm test:run` and `pnpm build` after development. Document unverified compatibility, performance and functional limits. See [development](docs/development.md) for device checks.

## Frontend design

- Before UI work read [design system](docs/design-system.md), [patterns](docs/ui-patterns.md) and follow the [frontend-design skill](.agents/skills/frontend-design/SKILL.md). Reuse tokens, controls and patterns. No parallel UI systems.
- Run `pnpm test:ui` for UI changes. Review changed tools with `pnpm test:review --tool <id>`; these temporary captures need no approval. Run `pnpm test:visual` for shared UI changes. Do not add per-tool baselines. Require owner approval only for permanent reference changes; never replace references to silence failures.
