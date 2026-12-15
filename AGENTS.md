# Project rules

- Maintain a personal, local-first, offline-capable PWA for iPhone, iPad and Mac. Prioritize Safari/WebKit, adaptive Apple-inspired interaction and accessible controls. Use English for UI and code names.
- Add independent feature modules through `src/app/registry.ts`. Preserve IDs. Keep algorithms in pure TypeScript where possible, separate from rendering. Test core calculations and nontrivial behavior.
- Process user data and images locally. Do not add uploads, backend, cloud databases, authentication, tracking or telemetry by default.
- Reuse existing components, tokens and conventions. Avoid speculative abstractions and dependencies. Check current official docs before adding dependencies or unfamiliar APIs. Handle missing support, permission denial and runtime failure; request access only on user action.
- Keep changes scoped. Do not edit or delete unrelated user files. Never deploy remotely or incur costs without explicit approval.
- Run `pnpm lint`, `pnpm typecheck`, `pnpm test:run` and `pnpm build` after development. Document unverified compatibility, performance and functional limits. See [development](docs/development.md) for device checks.
