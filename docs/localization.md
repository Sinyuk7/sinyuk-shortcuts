# Localization

Settings stores `system` (default), `en` or `zh-Hans` in `sinyuk.language`. Never persist the resolved locale in place of System. Appearance and counter keys are unchanged. Failed writes keep the selection in memory for this session. The provider uses the first supported browser preference, falling back to English. All `zh` variants including Traditional Chinese currently use the Simplified Chinese translation by product choice. A manual choice overrides browser changes. Recheck on language changes, visibility changes and page restoration.

## Adding a tool

1. Follow `src/features/hello-world/metadata.ts`. Export localized `name` and `description`, plus English and Chinese keywords with relevant abbreviations. Register once in `src/app/registry.ts`. Never translate IDs, category keys, paths, storage keys or serialized data. Search normalizes NFKC and case, matches all space-separated terms across languages and ranks names and keywords above description and category matches.
2. Keep tool copy in its own `messages.ts` with `satisfies Record<string, Localized>` or use `satisfies Localized<typeof en>` for complete dictionaries. Use typed functions for interpolation, not placeholder replacement. Only shared UI belongs in `src/i18n/messages.ts`. Import feature messages from the lazy page, not the registry. Both languages ship with the code and are precached.
3. Read `locale` and `t` from `useLanguage()`. Translate labels, errors, statuses, placeholders, titles and accessible names. Keep keys stable. Use concise Chinese verbs, no redundant bilingual subtitles. Refer to the [glossary](glossary.md). Preserve Sinyuk Shortcuts, language autonyms and standard notation.
4. Store raw drafts separately from numbers. Format only output with `Intl.NumberFormat` or `Intl.DateTimeFormat`, specifying precision and time zone when relevant. Never parse formatted results back into calculations. Preserve units, EXIF, exports and precision across switches.

## Checks and limits

Run the [frontend checks](development.md). TypeScript checks resource shapes and call arguments. ESLint flags literal JSX text and common label attributes; computed strings, semantic accuracy and technical exceptions still require review. Vitest checks nonblank messages and tool metadata. Include interpolation examples and mixed search tests. Playwright covers live switching, drafts and visual candidates. Keep only the active workspace mounted behind Settings; leaving the tool for the library or reloading is not draft persistence.

For offline checks first allow installation, then reload online so the page is controlled. Disconnect, switch language, visit an unopened route and refresh. Check actual Safari, Home Screen and Dock independently: browser preferences may be abbreviated, language events delayed and storage separate or evicted. Verify VoiceOver pronunciation, focus, zoom, safe areas, font rendering, return from background and update prompts on hardware. OS dialogs and installed names are platform-controlled. No real-device performance guarantee.
