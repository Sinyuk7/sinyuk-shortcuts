# Design system

Build a local-first personal toolbox for iPhone, iPad and Mac. Photography is one category. Design for repeated use with touch, a pointer and a keyboard. Borrow library navigation from Shortcuts, grouped preferences from Settings, numeric hierarchy from Calculator and image priority from Photos. Keep the first action or result visible without introductory copy.

## Quick tools

A person should be able to open a tool, do one job and leave. Use Shortcuts as a reference for finding tools, Apple platform conventions for interaction and Profoto for the relationship between a reading and its controls. Keep the interface quiet enough to see the effect of each adjustment.

- Establish one visual focus. Make the live number or image the first thing a person can identify. Keep units, status and the next action nearby.
- Put frequent changes directly on the page. Leave unusual settings and explanations one action away. A scale supplements precise input. Neither should silently rewrite a draft.
- Use extra space for a clearer preview, alignment or legibility. Add a column only when it helps compare or adjust information at the same time.
- Keep shared colors, typography, spacing, motion, interaction states and hit areas. Vary numeric emphasis, scales, meaningful data colors and grouping with the task. Add a shared abstraction once a second use demonstrates the same need.

## Sources of truth

### Framework contract

`AppScaffold` owns history, focus, safe insets, document scrolling, responsive sidebar and the background route behind Settings. `LibraryScaffold` owns the library title, toolbar, search and view choice. Only the registry creates tool destinations. The same `ToolScaffold` keeps `ToolHeader` mounted outside lazy loading, error recovery and mode changes. Tools never supply a header or page geometry. In the visual shell `ToolbarActions` projects one or two named icon commands; it cannot replace navigation or inject arbitrary children.

The old shell inferred width from `.meter-layout:not(.single)` using `:has()`. Only Adjust set `single`, so changing a reading mode changed the back link, header, available columns and numeric type. Now all document tools use the same navigation axis. Only `.tool-body` follows `form` (36rem) or `meter` (up to 62rem); visual tools use a full-window photo surface with a compact header. Reserve a stable scrollbar gutter only on document tools. Never infer a policy from rendered descendants or mode state.

Use [controls](../src/components/ui/controls.tsx) for buttons, presets, pickers, rows, sections, select, checkbox, slider and disclosure. React Aria Button supplies press, hover, disabled and keyboard focus states, including icon commands, segmented choices and steppers. Use native select for platform pickers and native range/checkbox/details semantics. `NumericInput` retains string drafts (including fractions); `Field`, `Steps`, `ResultDisplay` and the `Photo` action bar provide measurement behavior. `AdaptivePanel` retains native dialog focus containment and responsive sheets. Avoid speculative components for unused interactions.

Feature CSS is parsed by [the Vite transform](../build/feature-css.ts) in development and production. Every selector branch is scoped to its tool body; global rules, shell overrides and viewport ownership fail validation. Keep local graphics, e.g. EV ticks, temperature gradients and tonal swatches, with the tool. Do not style the shell from feature code. Development studies are not production policies.

The Quality workflow runs ESLint and actual invalid examples, page registration checks, browser geometry, accessibility, visual candidates and offline production tests. A passing local run does not configure branch protection. Require the `check` job in repository rules. Only human-approved per-platform references belong under `docs/references`; missing references produce candidates, not approval. Real Safari, VoiceOver, zoom, OS pickers and subjective visual quality require device review.

Use [one interface language](localization.md) at a time. Preserve native language names, brand, units and standard abbreviations. Use local system fonts with PingFang SC fallback, natural spacing, 1.5 body and 1.3 Chinese heading line height. Allow labels to wrap without clipping. Review both languages in both appearances.

- [Tokens](../src/styles/tokens.css) define semantic roles. [App](../src/styles/app.css) owns the shell, responsive library and preferences. [Patterns](../src/styles/patterns.css) owns shared tool layouts and controls. Keep feature-specific styles next to the feature.
- Use background for the window, surface for grouped controls and surface-elevated for selection. Use primary text for content, secondary for context, tertiary for minor labels, separator for dividers. Pair accent with accent-foreground. Explain success, warning and destructive states with text as well as color. Preserve focus-ring and live System/Light/Dark behavior.
- System type: heading 30/34 bold, title 24, section 18 semibold, body 16, detail 14, caption 12. Align numbers with tabular figures. Allow wrapping and zoom. Never shrink a numeric input below 16px.
- Use space steps 1/2/3/4/5/6/8 (4px each), radii 8/12/16/20 for small controls, groups, tiles and larger surfaces. Use 44 CSS px minimum hit areas, not necessarily 44px glyphs. Motion defaults to 150ms and must respect reduced motion.
- Use native controls and Lucide icons. Provide accessible names and titles for icon buttons, keyboard focus, pressed/checked state, named outputs and inline recoverable errors. Preserve safe areas. Test actual keyboard and VoiceOver separately.

## Limits

Instrument uses `--numeric-display` (52px) and `--numeric-control` (28px) for tabular values, with smaller compact and long result treatments. Use existing detail, body, separator, target and spacing roles. Reserve accent for direct manipulation and selection. Keep copy and reset secondary. Temperature scales belong to the measured domain, not the theme.

No nested cards, decorative gradients, ornamental badges, oversized hero copy, default pills, heavy shadows, pervasive glass or tool-specific themes. Keep color coding on library tiles; reserve independent palettes for meaningful data such as false color, RGB or temperature. Never tint the image being measured. Keep content opaque and controls quiet.

See the development gallery at `/dev/design-system` and [page patterns](ui-patterns.md). Add examples for new shared states. Check both appearances before changing shared tokens.

For image tools, use `--image-stage` for the matte around the photo and keep the source pixels visually unmodified by interface chrome. Group icon commands in a compact toolbar with accessible names, localized tooltips and visible focus. Reserve the prominent button for the next action in the current state. Check that the image, grouped controls and transient messages remain readable at actual tool sizes.

## Layout and elevation

Use the shared sidebar, form, meter, inspector and library width tokens. Keep shell thresholds in viewport queries and component fit in container queries as described in [page patterns](ui-patterns.md). The sticky layer holds local summaries and panel headers. The notice layer holds app-wide nonmodal updates. Native modal dialogs occupy the browser top layer with the shared scrim and panel shadow. Avoid competing feature z-index scales. Use opaque surfaces and separators for grouped content.

See the [UI review](ui-review.md) for the changes and regression coverage.
