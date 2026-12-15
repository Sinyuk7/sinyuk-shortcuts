# False Color RC checks

Run `pnpm dev --host 127.0.0.1` and, with local Pillow/LittleCMS and NumPy, `python3 tests/review/pipeline.py '/path/to/False Color.icc' 2560 photo.jpg [more.jpg ...]`. Match `PW_PORT` to Vite. Use modest RGB JPEG fixtures only: this diagnostic intentionally decodes full-size intermediates. It prints input SHA-256 and removes temporary files on exit. No test photo is bundled. The tests below use desktop Playwright WebKit and Chromium, not iOS Safari.

## Isolation

Reference: EXIF transpose, embedded ICC to sRGB, Pillow Lanczos at the same rounded working dimensions, kit ICC **as input** to sRGB (RGB8, perceptual, flags 0). Decode control disables JPEG ICC signatures without recompression. Conversion control uses the same decoded samples in a tagged PNG; resize control uses a normalized untagged PNG. These controls isolate effects, not necessarily the exact internal JPEG codec path. Browser resize kernels are not specified. LUT-only uses LittleCMS on the exact browser working bytes. Combined uses CPU 129³ against the independent reference, not the earlier GPU screenshot. Export reopens actual files with Pillow, comparing only the image area to the pre-encode result.

Mean absolute RGB channel error; percentiles, maximum and exceedance use the worst absolute channel per pixel. WebKit, 1100 × 1375 portrait (SHA-256 prefix e0e8aecfdfc9; derived P3 8ad4ea1fa418). No resizing except last two rows.

| Stage | MAE | P95 | P99 | Max | % >8 | % >32 |
|---|---:|---:|---:|---:|---:|---:|
| sRGB decode / working | .1602 | 2 | 3 | 28 | .0438 | 0 |
| sRGB conversion only | 0 | 0 | 0 | 0 | 0 | 0 |
| LUT only | .7485 | 4 | 5 | 9 | .0181 | 0 |
| Combined | 1.0248 | 6 | 16 | 52 | 3.2983 | .0247 |
| PNG export | 0 | 0 | 0 | 0 | 0 | 0 |
| JPEG Q92 export | 4.259 | 41 | 71 | 183 | 24.7824 | 7.3137 |
| P3 decode | .1192 | 2 | 2 | 22 | .014 | 0 |
| P3 conversion only | .1237 | 1 | 1 | 1 | 0 | 0 |
| P3 working | .256 | 2 | 3 | 24 | .0253 | 0 |
| P3 LUT only | .7662 | 4 | 5 | 10 | .0201 | 0 |
| P3 combined | 1.3562 | 11 | 17 | 71 | 7.3404 | .0504 |
| sRGB resize only, 550 × 688 | .2975 | 2 | 4 | 37 | .0658 | .0005 |
| Resized JPEG combined | 2.4007 | 22 | 42 | 248 | 17.0735 | 1.8935 |

WebKit sRGB combined % >8 by thirds (top to bottom): `0.053 3.066 0.573 / 0.085 2.721 0.182 / 5.568 8.991 8.457`. Decode alone peaks in the center (.215%). For combined errors >32, median input error is 2 (P3: 3). Even exact LittleCMS on browser vs reference bytes peaks at 52/70. Chromium combined MAE/P95/P99/max/%>8 is .749/4/5/9/.0074 and .8899/5/9/24/1.1625. Evidence points to codec and rounding differences amplified by steep transitions, not a missing profile conversion. Resampling adds another source of disagreement. JPEG introduces separate lossy artifacts; use PNG for exact pixels. No new codec or LUT change.

WebKit changed-bin percentages for steps 5 / 2: sRGB portrait 1.43 / 3.66, P3 4.29 / 9.67; warm skin-like pixels in the sRGB portrait 2.42 / 5.99 (43,789 samples). Light product photo 92f5c035ad6a: neutral mid-grays 1.52 / 3.91 (1,842), neutral highlights 1.54 / 3.95 (17,913). Neutral means channel spread ≤3, mid-gray 60–199, highlights ≥200. Warm is an RGB heuristic, not annotated skin. Keep 5 as default; 2 is useful for narrow highlights but more sensitive to decoding. No calibrated white sweep or native wide-gamut claim.

## Contours

On Pillow RGB decodes at step 5, independent 8-connected line groups under 25 pixels fell from 220/634/2057 to zero on portrait/studio (80–199) and light product (200–255). Total line pixels changed 93814→80393, 206467→154215, 96161→35903. Large connected groups persist; this does not prove all useful boundaries survive. Review the light background especially. Keep the tonal overlay: lines alone lose polarity and bin context. Candidate captures are under `output/review/false-color` and `false-color-pre-rc`, not approved baselines.

## Device sign-off pending

Record model, OS, Safari vs installed PWA, source profile/dimensions and failures separately for iPhone and iPad. Use a secure production build.

1. Compare a measured white sweep, background spot, face and negative-fill pair at fixed framing and exposure. Check 5 then 2, contours off/on at fit and zoom. Confirm highlight pairs, shadow boundary continuity, hair fragmentation and light falloff. Include a native P3 camera JPEG and rotated EXIF file.
2. Repeat imports from camera, Photos, Files and paste; cancel, deny, rapidly replace, try corrupt data and a >50 MP JPEG. Prior image and viewport must survive failure. Watch memory across ten cycles at 3072, background/resume and rotate in Split View. Check pinch, pan, fullscreen and original/result alignment.
3. Test both languages and appearances, VoiceOver names, focus return, large text and safe areas. Share JPEG and PNG to Photos/Files, cancel and retry. Confirm actual format, legend on/off, mandatory footer and PNG image fidelity.
4. After SW activation reload online and open both precisions, then cold start offline, import and switch modes. Confirm no photo survives reload. New hashed LUT URLs require warming again; cache holds at most four versions/files. Verify missing-cache recovery online. Keep distribution blocked until derived asset rights are cleared.
