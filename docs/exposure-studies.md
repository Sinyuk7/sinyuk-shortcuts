# Exposure design review · provisional

Open [the development gallery](http://127.0.0.1:5173/dev/design-system) with Vite running. All three studies use the same isolated exposure-preview draft. Reset before comparing defaults. The normal exposure route keeps its own draft. Only Adjust changes composition. Difference and Equivalent share the compact heading and keep their existing controls.

| Screen | What to evaluate | Decision under review |
| --- | --- | --- |
| Library | Search, category history and return to the selected category | Keep navigation visible when space permits. Avoid adding another destination for each mode. |
| Exposure A | Read the final value from a distance | Strongest single reading, with the starting aperture in a separate strip. |
| Exposure B | Compare a meter reading with the target while changing EV | Preferred for comparisons. Test large apertures and longer translations before adopting. |
| Exposure C | Find both editable values quickly | Clear grouping at the cost of narrower fields and an extra surface. |
| False Color | Compare original and analysis, change range without covering the photo | Keep the photograph primary. Check loaded images separately from the library and meter. |

## Visual checks for this experiment

Keep a 44px header row plus safe areas. Give the segmented control 44px hit targets with a quieter inset selection. Use tabular figures, 48–76px for a standalone reading and 30–52px when comparing values. Keep editable decimals at least 16px and labels at 14px. Separate groups by 12px on compact windows and 20px on expanded windows. Keep the stepper, ruler and step selector together. Use neutral secondary text for the multiplier and reserve accent for actions and selection. Disclose precision on demand. Check invalid drafts, visible focus, pressed and disabled states in both themes. Hover must not be required.

## Component assessment

The existing input preserves unfinished strings and the exposure math accumulates ticks in thirtieths of a stop. A native range handles the current single-thumb task. The native dialog already supports keyboard dismissal and focus restoration. The unresolved design issue is grouping these pieces.

Consider [React Aria NumberField](https://react-aria.adobe.com/NumberField) or [Base UI Number Field](https://base-ui.com/react/components/number-field) if numeric editing requires broader locale or pointer behavior. Compare [Radix Slider](https://www.radix-ui.com/primitives/docs/components/slider) if a future range needs multiple thumbs. Prototype against decimal commas, incomplete drafts, mixed fractional steps and touch assistive technology before adding dependencies. No library migration or shared template is proposed for approval here.
