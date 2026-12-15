# False Color / 伪彩明度

`/tools/false-color` analyzes finished SDR images, not incident light, exposure stops, RAW or Log. Browser decoding handles embedded profiles and orientation; a black matte flattens transparency. JPEG and PNG are primary; other formats depend on the browser. One working image (2048/2560/3072 long edge, no upscale) feeds both modes. Only scalar tool preferences persist. Drop, paste, pick or capture a photo. Drag or pinch in the viewer. Export prepares a file; the next click shares or downloads it. JPEG Q92 or PNG uses the same pixels plus a mandatory footer (centered horizontal padding below 320px width).

The compact toolbar shows tool settings on first entry. After import it shows Export and More actions, where Replace Image and Tool settings are available. Compare with the original, fit or enter fullscreen using the image controls. In Luminance mode, adjust the range preset, interval and contours directly below the image. Open Luminance settings for exact bounds and tone bands. Wider windows also show the bounds inline. The back button returns to the library. A failed replacement retains the prior working image, including its current viewport.

Classic uses kit v2 encoded sRGB RGBA8, R fastest. Verify decoded length and SHA-256 on secure origins. A one-shot WebGL 2 draw uses regular 3D linear filtering and texel centers; readback keeps comparison and export independent of later context loss. Allocation or context failure tries the smaller grid, then CPU. Without WebGL the worker can use the requested grid directly. The ramp samples the neutral axis, not a luminance key. Open each precision online under a controlling production service worker before offline use. Missing or evicted resources require reconnecting; Luminance needs no LUT.

Luminance rounds encoded linear-sRGB Y to a byte. Inclusive integer bins start at the minimum, truncating the last bin (200–204, ..., 250–254, 255 by default). Interval 2 gives 28 highlight pairs, including 254–255. A sampled Viridis palette is shared with the legend. For contours only, the worker caches a separate field filtered twice with a separable box (radius ~0.5% of the short edge, 2–12 px). Short 8-connected runs are suppressed using the output alpha as scratch space. Dense steps can merge visually; this is a raster overlay, not vector isolines. See [RC measurements and hardware checks](../../../docs/false-color-rc.md).

## Local verification

`pnpm test:run` checks both compressed and decoded hashes against `tests/false-color-reference.json`, the kit's CPU reference. Its random LittleCMS MAEs (129/65) are 0.46391/0.51685, not measured GPU errors. Source photos were not included; no Capture One equivalence claim. `pnpm exec playwright test false-color` compares 65,536 synthetic RGB pixels including a neutral ramp and primaries. Local WebKit MAE 0.024816/0.026438, Chromium 0.000010/0.000020; all max 1 byte. `pnpm build` then `node tests/e2e/offline-language.mjs` checks missing LUTs and cached restart.

### Photo review

Run `REVIEW_PHOTO=/absolute/path/to/photo.jpg pnpm test:review --tool false-color`. Choose a photo no larger than 2560 px when using a same-size `REVIEW_ICC_REFERENCE` PNG. Generate the reference by applying EXIF orientation, converting any embedded profile to sRGB and then applying the kit ICC in Pillow/LittleCMS (RGB8 to RGB8, perceptual, flags 0). An optional `REVIEW_STUDIO_PHOTO` exercises another subject and background. Captures are temporary and photos are outside the application and suite.

For a 1100 × 1375 [portrait](https://images.unsplash.com/photo-1534528741775-53994a69daeb), these are 129³ Classic errors against LittleCMS on 8-bit channels. P95 is taken over the largest channel error at each pixel.

| Input | WebKit MAE / P95 / max | Chromium MAE / P95 / max |
| --- | --- | --- |
| sRGB JPEG | 1.040 / 6 / 52 | 0.749 / 4 / 9 |
| Same portrait encoded as Display P3 JPEG | 1.365 / 10 / 71 | 0.890 / 5 / 24 |
| Lossless sRGB PNG from Pillow's decode | 0.765 / 4 / 9 | 0.749 / 4 / 9 |

Before the LUT, WebKit's decoded sRGB differed from Pillow by an MAE of 0.160 for the sRGB JPEG and 0.256 for the P3 JPEG. Sharp LUT transitions amplify small input differences. The Display P3 file was converted from the sRGB portrait. A native wide-gamut camera sample remains to be checked. In visual review, contours followed the light falloff on the portrait background and the shadow on a light product background. Hair, fabric and shallow background gradients showed fragmented contours, including at interval 10. A measured white cyclorama and studio test series are still needed.

### Large JPEG evaluation

One local run: `ffmpeg -f lavfi -i testsrc2=size=12000x8332:rate=1 -frames:v 1 -q:v 3 /tmp/fc-100m.jpg`. The earlier Playwright `ps` sample at 2560 × 1777 showed an increase of roughly 511 MiB in Chromium and 774 MiB in WebKit. These are process-family RSS samples and may double-count shared pages.

This round used libjpeg-turbo 3.2.0 `djpeg`, streaming output to `/dev/null`, with separate processes and `ru_maxrss` measured on macOS. The same image was encoded as progressive with `jpegtran -progressive`.

| JPEG | Full scale max RSS / time | 1/4 scale max RSS / time |
| --- | --- | --- |
| Sequential | 2.75 MiB / 81 ms | 2.33 MiB / 44 ms |
| Progressive | 289.00 MiB / 270 ms | 288.59 MiB / 234 ms |

The CLI measurements exclude a retained image, WASM linear memory and browser upload. The progressive stream retains a large coefficient buffer at either scale. Any browser integration would also need to preserve the ICC profile and apply EXIF orientation, then be measured with a packaged WASM build in installed iPhone and iPad Safari. Bundle cost and browser memory gains remain unverified. The current guard uses a conservative 50 MP for iPhone and iPad identifiers, including desktop-mode iPad Safari, and 110 MP elsewhere. Header inspection covers common JPEG frames in the first MiB and PNG dimensions. A 61 MP or 100 MP original may require a smaller copy on Apple mobile devices.

## Release restriction

The supplied False Color ICC tag reads “No copyright, use freely”; upstream provenance and permission to redistribute derived LUTs are unverified. Local validation only pending clearance. No source ICC or user photos are shipped.
