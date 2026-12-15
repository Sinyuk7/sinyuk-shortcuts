# Architecture

One static Web app, one origin, no server logic. `main.tsx` starts BrowserRouter. `app/App.tsx` owns navigation, search, view mode and appearance via React hooks. Search stays in memory, not URLs or storage. Neither shared UI nor platform helpers import features. Features do not import another feature's internals.

## Registry and routes

`tools` is a static typed array. The sidebar, compact category bar, counts, search, list, grid and tool routes use it. Stable lowercase IDs determine `/tools/:id`; names and sort order can change without breaking bookmarks. `/` lists tools, `/settings` shows preferences, and unknown pages have a return link. Lazy imports use a loading fallback and a per-tool error boundary. No runtime plugin discovery.

## Presentation

Use [semantic tokens](../src/styles/tokens.css) and [page patterns](ui-patterns.md); keep component behavior in React. System follows the live dark-mode media query. Narrow or short windows use compact navigation. Wider windows share a sidebar and workspace. Use real links for navigation, buttons for actions and native form controls. Keep safe-area padding, visible focus and reduced motion intact.

## Platform and data

`platform/capabilities.ts` exposes API presence and constraints, not a permission grant. Never prompt at startup. A feature must check actual operation success, including cancellation, refusal and unavailable hardware. `storage.ts` validates appearance and [language](localization.md) separately. Failed reads use System; failed writes retain session state and show a notice.

Cache Storage is for application assets, not user data. Keep temporary work in memory or Blobs. Introduce IndexedDB only when structured data needs it, OPFS only for justified large local files. Before storing important data, design import, export, recovery and migration. Do not rely on durable browser storage or cross-device sharing.

## Delivery

Vite emits root-relative assets. [Workbox via generateSW](https://vite-pwa-org.netlify.app/frameworks/react.html) precaches the shell, manifest, icons and all current chunks, including lazy imports. Navigation falls back to the shell except asset paths and file-like requests. Cloudflare handles first visits; the service worker handles controlled offline navigation. The browser checks registration for updates; the prompt explicitly activates a waiting worker. Workbox cleans obsolete precaches on activation. Revisit the bundle budget before adding large models or media. Never cache private inputs as deployment assets.

## Imaging

`components/image` owns local import, bounded sRGB decode, viewer transforms, encoding and sharing helpers. False Color owns mapping, worker, LUTs, legend and preferences. The lazy feature chunk embeds the manifest; Workbox runtime-caches only requested hashed LUT URLs, not image inputs or outputs. See the [measurement notes](../src/features/false-color/README.md).

Start with a tested TypeScript kernel. Specify color space, transfer function, precision and independent preview, processing and export sizes. Display-referred JPEG brightness is not raw scene exposure. Budget decoded memory; release object URLs, ImageBitmaps and temporary buffers. Measure on Apple hardware before adopting workers, Canvas, GPU or WASM paths. Provide a supported fallback or a clear unavailable state.
