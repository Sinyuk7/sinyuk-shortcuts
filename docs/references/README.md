# Visual references

`pnpm test:visual` covers seven English WebKit views in light and dark: mobile grid, desktop library with sidebar, mobile Settings, mobile Calculator and Converter, and mobile and desktop Workspace. Gallery examples are cropped to the pattern. Do not add individual tool baselines. Missing references generate candidates under `output/candidates/<platform>/webkit/`. Use the Linux CI artifact for Linux approval; font rasterization and WebKit builds vary by OS. Never substitute macOS captures for Linux.

After explicit owner approval, commit the reviewed PNGs under `docs/references/<platform>/webkit/` with unchanged names. Existing files automatically use Playwright screenshot comparisons. When a platform's full set is approved, add an `APPROVED` text file alongside it recording date, reviewer and Playwright version. Missing images then fail too. Keep the marker in place. Review intentional changes individually, including browser upgrades. Never bulk-update references just to pass CI.

Before approval, a green run means geometry, behavior and accessibility checks passed, not visual equivalence. Inspect `test-results` for failed comparisons.
