# Sinyuk Shortcuts

A personal, installable toolbox for iPhone, iPad and Mac. Phase 0 provides an offline shell, search, categories, settings and six explicitly labeled **demos**. There are no working calculators, image processors, accounts or cloud services.

## Local development

Use Node **22.23+** (tested on 22.23.4) and pnpm **11.7.0**. Use the project package manager, not a second lockfile.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite. For offline testing, use `pnpm build` followed by `pnpm preview` on localhost. Development does not install a service worker.

| Command                               | Purpose                                                       |
| ------------------------------------- | ------------------------------------------------------------- |
| `pnpm dev` / `pnpm preview`           | Serve source / serve the last production build                |
| `pnpm lint` / `pnpm format`           | Check ESLint / rewrite formatting with Prettier               |
| `pnpm typecheck` / `pnpm build`       | Check strict TypeScript / check and bundle to `dist/`         |
| `pnpm test` / `pnpm test:run`         | Vitest watch / single pass                                    |
| `pnpm exec wrangler deploy --dry-run` | Validate a built site locally                                 |
| `pnpm run deploy`                     | Build and **publish** with Wrangler, only after authorization |

## Project map

React and React Router run on Vite with strict TypeScript. Tailwind CSS, a locally adapted [shadcn/ui Input](https://ui.shadcn.com/docs/components/input) and Lucide provide the UI. `vite-plugin-pwa` generates the Workbox service worker.

- `src/app/`: shell, registry, React routes and update prompt
- `src/features/`: isolated tools (currently `mock/` only)
- `src/components/ui/`, `src/styles/`: shared controls and tokens
- `src/platform/`: availability checks and local preferences
- `public/icons/`: original PNGs for browser, Apple and manifest use
- `tests/`: foundation tests

To add a tool, create a default-exported page in its own feature folder, put computations in pure TypeScript and add one lazy entry in [registry.ts](src/app/registry.ts). See [architecture](docs/architecture.md) and [development](docs/development.md) for boundaries and verification.

## Install and work offline

Target modern Safari/WebKit (Safari 16.4+ build target, not a verified minimum). In iPhone or iPad Safari use Share → Add to Home Screen and enable Open as Web App when offered. In supported macOS Safari use File → Add to Dock. Browser tabs work without installation.

Use trusted HTTPS on devices. Open each installed instance online first and allow its service worker to finish caching. Reopen offline to check it. The shell and all current demos should work even before first use. Select **Update** to reload a waiting release or **Later** to keep working. A waiting release may activate after all old windows close.

Browsers can evict local data. There is no sync or backup; Safari and installed apps may have separate stores. Keep a stable origin: changing the scheme, host or port can make existing preferences inaccessible. The free `workers.dev` address must be tested on your actual networks before adopting it. Apple installation, storage longevity and device behavior remain [manual checks](docs/development.md#manual-checklist).

## Deployment (optional)

[Wrangler](wrangler.jsonc) serves only `dist/` with [SPA navigation fallback](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/). No Worker script or database is required. A private GitHub repository **does not** make the deployed site private. Assume public access. Keep secrets, source images and personal files out of the repository and build. Check free-tier usage before enabling builds or publishing.

1. Validate locally: `pnpm build`, then `pnpm exec wrangler deploy --dry-run`. For local routing checks use `pnpm exec wrangler dev`.
2. For an explicitly authorized manual release, run `pnpm exec wrangler login`, verify the intended account and Worker name `sinyuk-shortcuts`, then `pnpm run deploy`.
3. For private source hosting, inspect `git remote -v` and verify visibility in GitHub settings first. Only for a new unconnected checkout, create an empty **Private** repository, add it with `git remote add origin git@github.com:OWNER/sinyuk-shortcuts.git`, review tracked files and push the approved commit with `git push -u origin main`. Never replace an existing remote blindly.
4. Optional [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/): connecting Git can publish immediately and on future pushes. Only after explicitly approving automatic releases, connect the selected private repo in Workers & Pages, restrict GitHub access to this repo, choose `main`, root `/`, the Node and pnpm versions above, build `pnpm install --frozen-lockfile && pnpm build`, deploy `pnpm exec wrangler deploy`. Review branch and preview triggers before enabling. No deployment workflow is included here.
