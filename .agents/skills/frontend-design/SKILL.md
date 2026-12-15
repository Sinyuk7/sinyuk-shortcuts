---
name: frontend-design
description: Use for any Sinyuk Shortcuts feature, layout, component, visual review or responsive UI change.
---

1. Read AGENTS.md, docs/design-system.md, docs/ui-patterns.md and the feature requirements. Inspect the registry, existing controls and development gallery. Pick Calculator, Converter or Workspace for a tool.
2. Read docs/localization.md and docs/glossary.md. Reuse the shell and semantic roles. Provide bilingual metadata, search terms, accessible names, errors and empty states. Verify both locales in both appearances, preserving drafts across switches. Keep local processing independent of rendering. Update the feature README, tests and gallery when applicable.
3. Run lint, typecheck, test:run and build. For UI work run `pnpm test:ui` and add focused behavioral or layout assertions. Do not expand the permanent screenshot matrix for each tool.
4. Inspect `pnpm test:review --tool <id>` captures for the changed tool (mobile light/dark and desktop light). Add tablet or translated views only for specific risks. Check hierarchy, consistency, adaptation and usability. No routine owner sign-off. For shared changes run `pnpm test:visual` and inspect relevant candidates or diffs. Never claim visual inspection from DOM checks alone.
5. Fix recurring issues in shared code and add focused checks. Rerun gates and inspect again. Follow docs/references/README.md for approval. Report evidence, unavailable devices and remaining risks.
