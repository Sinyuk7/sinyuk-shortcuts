# Sinyuk Shortcuts

A personal, installable toolbox for iPhone, iPad and Mac. Hello World (`/tools/hello-world`) saves its count locally and displays the package version. Six other tools are labeled **demos**.

## Local development

[False Color](src/features/false-color/README.md) (`/tools/false-color`) analyzes local photos. Open Classic with each precision online before offline use. **Confirm LUT redistribution rights before publishing any build.**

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
- `src/features/`: isolated tools and `mock/` demos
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
3. For [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), connect only `Sinyuk7/sinyuk-shortcuts` in Workers & Pages. Use Workers Free, name `sinyuk-shortcuts`, production branch `main`, root `/`, automatic dependency installation, build `pnpm build`, deploy `pnpm exec wrangler deploy`. Disable non-production branch builds. Node and pnpm are pinned in `.node-version` and `package.json`. Pushes to `main` publish automatically once connected.
