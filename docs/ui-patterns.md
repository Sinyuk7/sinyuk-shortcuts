# Page patterns

## Calculator: Instrument

Use `<Calculator instrument>` for repeated adjustments with immediate feedback. A `ResultDisplay` pairs the working value with `secondary` context. Keep the raw draft separate from rounded output. Pair `NumericInput instrument` with unit, optional `move` callback (buttons and arrow keys) and native presets. Collapse to stacked controls in narrow containers. Keep frequent controls above secondary metrics and disclose advanced settings with a summary of active values.

Place repeating controls in named groups with their own contribution and state. The feature owns step semantics, limits, domain visualizations and persistence. The development gallery demonstrates the shared controls without photography logic. See [Apple steppers](https://developer.apple.com/design/human-interface-guidelines/steppers) and [Profoto Control](https://www.profoto.com/ie/en/software/profoto-control-mobile/) for interaction references.

## Layouts

`App` supplies the back link, `PageHeader`, lazy loading and error recovery. Register a stable ID in `src/app/registry.ts`; the feature renders only the body. Use [shared layouts](../src/components/patterns/pages.tsx). Document exceptions in the feature README.

| Layout     | Compact                                             | Wider window                                      |
| ---------- | --------------------------------------------------- | ------------------------------------------------- |
| Calculator | One column, named ResultDisplay and related actions | Centered, 36rem maximum                           |
| Converter  | Source then target, labels and units visible        | Equal columns from 700px, 36rem maximum           |
| Workspace  | Preview first, inspector below                      | From 1000px, flexible preview and 17rem inspector |
| Image workspace | Compact navigation, canvas and bottom controls | Same content-first layout with library sidebar when it fits |

Use [False Color](../src/features/false-color/README.md) as the image-workspace reference. The registry entry opts into compact navigation. A tool uses `WorkspaceHeader` for its title, return link and contextual actions, including during lazy loading and recovery. Before an image is loaded, show one import action and place source choices in a sheet. Once loaded, give the canvas the remaining viewport and put repeat observation controls beside or below it. Keep export, replacement and settings reachable from the header. Use `WorkspaceSheet` for secondary choices, with a named dialog, Escape and focus restoration. A failed replacement should leave the current image available.

On compact landscape layouts, move observation controls alongside the image when this preserves preview height. Honor device safe areas and maintain 44px targets. Check the actual photo, controls and responsive geometry in both appearances and interface languages.

Use Calculator for exposure or distance. Compute immediately, without a Calculate button. For conversions keep one authoritative draft, switch source on edit for bidirectional flows, and round only for display. `NumericInput` takes a string draft, unit and precision. `decimal` accepts dot or comma, returns null for empty or invalid values. Clear dependent results on null; validate physical ranges separately. Test zero and extreme values.

Workspace previews should fit the full image. Let users choose local files on demand, handle cancellation, decoding and memory limits, release temporary resources and distinguish preview from export. The gallery uses a bundled icon, not an image processor.

The library switches to a sidebar at 820px wide and 500px tall. Use Segments for mutually exclusive views, links for navigation, Button for commands and native grouped radios for preferences. Use `dl.grouped` with KeyValueRow for read-only values. Empty searches offer a reset. Mark incomplete tools as demos and never simulate a successful operation.
