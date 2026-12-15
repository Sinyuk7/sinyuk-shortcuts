# Design system

Design for repeated use on iPhone, iPad and Mac. Borrow library navigation from Shortcuts, grouped preferences from Settings, numeric hierarchy from Calculator and image priority from Photos. Keep the first action or result visible without introductory copy.

## Sources of truth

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
