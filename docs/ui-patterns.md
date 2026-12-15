# Page patterns

## Choosing a pattern

- **Library** groups tools for selection. The shell owns search, navigation, category history and Settings.
- **Instrument** puts an immediately updated result next to the controls that produce it. Use a simple Calculator or Converter for small tasks.
- **Visual Tool** prioritizes an image, direct comparison and output. Keep the canvas visible while adjusting common parameters.

These patterns describe user tasks. Existing component and registry names stay stable. Pick the simplest composition that preserves all operations.

## Instrument

Use `Photo` for a full instrument with modes, fields, derived metrics, reset and copy. It composes `<Calculator instrument>` for repeated adjustments with immediate feedback. A `ResultDisplay` pairs the working value with `secondary` context. Keep the raw draft separate from rounded output. Pair `NumericInput instrument` with unit, optional `move` callback (buttons and arrow keys) and native presets. Collapse to stacked controls in narrow containers. Keep frequent controls above secondary metrics and disclose advanced settings with a summary of active values.

Choose `layout: 'form'` once for a centered tool. Register localized mode labels in order. Pass `modes={{ index: d.mode, change: mode => update({ mode }) }}` to `Photo`. Exposure Adjust keeps one centered reading with a light multiplier, an editable EV field, a stepped scale and a choice of step. The ±3 EV scale uses integer step indices and the same tick arithmetic as the buttons. Values outside the scale remain editable and show a hollow endpoint. Keep longer comparisons and repeating controls side by side with the result when they fit.

Place repeating controls in named groups with their own contribution and state. The feature owns step semantics, limits, domain visualizations and persistence. The development gallery demonstrates the shared controls without photography logic. See [Apple steppers](https://developer.apple.com/design/human-interface-guidelines/steppers) and [Profoto Control](https://www.profoto.com/ie/en/software/profoto-control-mobile/) for interaction references.

## Layouts

`AppScaffold` supplies the back link, `PageHeader`, lazy loading and error recovery. Register a stable ID in `src/app/registry.ts`; the feature renders only the body. Use [shared layouts](../src/components/patterns/pages.tsx). Document exceptions in the feature README.

| Layout      | Compact                                                           | Wider window                                                                         |
| ----------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Calculator  | One column, named ResultDisplay and related actions               | Centered, 36rem maximum                                                              |
| Instrument  | Modes, live result, parameters, metrics and actions               | Form stays centered. Meter tools split at 50rem of content, 62rem maximum          |
| Converter   | Source then target, labels and units visible                      | Equal columns from 34rem of content, 36rem maximum                                   |
| Workspace   | Preview first, inspector below                                    | From 44rem of content, flexible preview and 19rem inspector                          |
| Visual Tool | Image with compact controls below or alongside in short landscape | Full-width image, controls below, exact bounds inline from 820px wide and 500px high |

Use [False Color](../src/features/false-color/README.md) as the Visual Tool reference. The `visual` layout policy hides the library sidebar and uses the full window. Back returns to the selected library category. After import, include `WorkspaceSettingsLink` in More so the user can change language or appearance without losing the image. ToolScaffold renders the header and return link during loading, use and recovery. Supply commands through `ToolbarActions` and use `VisualContent` for the body. Before an image is loaded, show one import action and place source choices in a sheet. Once loaded, give the canvas the remaining viewport and put repeat observation controls beside or below it. Keep mode, original, zoom and fit visible. In Luminance mode show range presets, interval and contours directly. The adjustment panel provides exact bounds and a disclosure for tone bands. Keep export, replacement and settings reachable from the header. Use `AdaptivePanel` for secondary choices, with a named dialog, Escape and focus restoration. A failed replacement should leave the current image available.

On compact landscape layouts, move observation controls alongside the image when this preserves preview height. Honor device safe areas and maintain 44px targets. Check the actual photo, controls and responsive geometry in both appearances and interface languages.

Use Calculator for exposure or distance. Compute immediately, without a Calculate button. For conversions keep one authoritative draft, switch source on edit for bidirectional flows, and round only for display. `NumericInput` takes a string draft, unit and precision. `decimal` accepts dot or comma, returns null for empty or invalid values. Clear dependent results on null; validate physical ranges separately. Test zero and extreme values.

Workspace previews should fit the full image. Let users choose local files on demand, handle cancellation, decoding and memory limits, release temporary resources and distinguish preview from export. The gallery uses a bundled icon, not an image processor.

The library switches to a sidebar at 820px wide and 500px tall. Use Segments for mutually exclusive views, links for navigation, Button for commands and native grouped radios for preferences. Use `dl.grouped` with KeyValueRow for read-only values. Empty searches offer a reset. Mark incomplete tools as demos and never simulate a successful operation.

## Shell and split navigation

Choose the layout from the available window in CSS pixels. These are application thresholds.

| Shell    | Window                                      | Behavior                                                                                                                 |
| -------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Compact  | Width below 820 or height below 500         | Library filters and Settings in the content area. Follow a tool link to its detail page and use the back link to return. |
| Regular  | Width 820–1199 and height at least 500      | Keep the category sidebar visible. Allow the search toolbar to wrap before its field becomes unusable.                   |
| Expanded | Width at least 1200 and height at least 500 | Keep the sidebar. Fit additional library columns, align list descriptions and limit overall reading width.               |

At 820px the 224px sidebar leaves 596px before page padding. This accommodates the library toolbar and a single instrument. Use the named `page` and `meter` containers for local decisions after shell padding. A wide short window can show compact navigation and side-by-side content. Never infer a keyboard or touch screen from width. Keep targets at least 44px even with a fine pointer. Hover only supplements a visible control.

`AppScaffold` owns routes, focus on route changes and the active workspace behind Settings. `LibraryScaffold` and `Sidebar` use the same category keys. Pass the selected category in history state on tool and Settings links. Explicitly push distinct categories even when both links target `/`. A copied URL opens without this state. Search and grid/list choice stay in the running session. Keep free text out of URLs.

## Choosing controls and presentations

- Use `ModeSelector` for registered modes. The shell uses `Segments` for peer views. Name the group and give each button `aria-pressed`. Tab reaches buttons, Left/Right selects adjacent enabled buttons and Enter/Space activates. Keep real links for destinations. Reserve ARIA tabs for actual associated tab panels.
- Use native select for longer lists, radio groups for preferences, labeled checkboxes for independent toggles and named outputs for live calculations. Give icon commands a localized name and title. Keep the primary action available without hover.
- Use `AdaptivePanel` with a stable return-focus callback. The default dialog handles a task like export or settings. Compact uses a bottom sheet. Long help takes the full compact viewport and a wider reading dialog otherwise.
- Use `commands` for an action list and `parameters` for a small editor. Both anchor near their trigger on wider windows and use a sheet on compact windows. They are modal dialogs with native buttons and form controls. Do not add menu roles without the complete menu keyboard model. Use the same draft when fields also appear inline. Preserve an open editor through resize.
- Focus the panel heading and keep the close command visible. Escape, backdrop and Close dismiss and return focus to the opener or a visible fallback. The immersive image viewer keeps its own native dialog so the canvas survives fullscreen. A blocking confirmation that cannot be dismissed safely needs separate handling.
- Keep inline errors next to their field, status updates near the operation and app update notices in the shell. Use a single empty-state action. Preserve the last valid preview after a failed replacement.
