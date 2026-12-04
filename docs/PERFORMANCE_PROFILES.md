# Performance profiles and media candidates

- Auto: Fire TV / AFT devices use Lightweight; Linux ARM devices and reported memory up to 4 GB use Balanced, unless an earlier rule selects Lightweight. Unknown devices retain Cinematic. Device signals are hints, not definitive hardware benchmarks.
- Manual preference is stored locally per origin. The `?performance=balanced` (or `lightweight`, `cinematic`, `auto`) query can preview a mode; the header selector persists the preference and reloads the page.
- Balanced and Lightweight skip the introductory movie, stop idle main-spinner RAF and mount only the selected spinner video, disable selected decorative effects, and detach offscreen decorative media. Cinematic retains the existing behavior. Native user-controlled media is unchanged.
- Two homepage identity clips have preview alternatives: full-resolution Main-profile H.264 for Balanced, smaller H.264 for Lightweight. Original WebM stays in Cinematic and is the fallback if H.264 cannot play. Posters are shown in constrained mode. Other clips are unchanged.
- This is not a global simultaneous decoder cap. Other visible decorative panels can still play concurrently. Hardware decoding and actual CPU/RAM improvement must be measured on the target devices.

## Reusable candidate pipeline

Requires FFmpeg and FFprobe. Run from the repository:
```
node scripts/optimize-media.mjs INPUT OUTPUT_DIRECTORY balanced --silent
node scripts/optimize-media.mjs INPUT OUTPUT_DIRECTORY lightweight --silent
```
Use original masters, never overwrite files. Omit `--silent` for audio that must be retained. Set FFMPEG_PATH and FFPROBE_PATH if the executables are not on PATH. The script emits a candidate MP4, WebP poster, size, dimensions, duration and SSIM at candidate resolution. It is not a production asset replacement script.

## Candidate measurements (bytes)

| Clip | Existing WebM | Balanced H.264 | Lightweight H.264 |
| --- | ---: | ---: | ---: |
| WitchPennyAndKandy2 | 1086822 | 1084705 | 958325 |
| KandyKandle | 1719502 | 1462188 | 1054293 |

Full-resolution SSIM versus the corresponding master, after frame-rate alignment: existing WebMs 0.966395 / 0.954504; Balanced candidates 0.973553 / 0.966931. At lightweight resolution, candidates 0.972855 / 0.967613. These are objective comparisons, not a claim of mathematically lossless or perceptually identical playback. Visual and hardware review required before release.

Preserve original masters and WebM assets. No production rollout until Owner Gate.

## Ecosystem optimization, December 4, 2026

- Auto additionally recognizes slow effective connection types and watch-sized viewports. Existing explicit profile preferences remain authoritative.
- Balanced/Lightweight choose existing reduced-motion still artwork for the homepage social cards, Commander counters, Bitcoin emblem and concierge launcher; Cinematic retains motion.
- Lightweight starts budgeted decorative clips with available posters only after the first page interaction; watch-sized constrained views suppress their motion. Previously exempt decorative clips participate in the Lightweight one-decoder limit. User-controlled playback is unchanged.
- Shared Messenger launcher leaves its bridge unconnected until opened on constrained devices. After opening, the existing unread flow remains available. Cinematic retains background unread notifications.
- Related Party changes: constrained feed defaults to still images (manual toggle preserved); Stripagram reuses viewport playback/budget logic, releasing offscreen sources, including on tab hide and DOM removal. Native user-controlled players are not enrolled.

Candidate Firefox measurements (requested 390x780 window, actual 500x695 inner viewport, cache disabled; recorded decoded media resource bytes, not compressed total network traffic):
- Lightweight homepage: live baseline 2,927,230 bytes, candidate idle 1,304,068 bytes; zero GIF requests and zero active video before interaction. Candidate after interaction 2,351,741 bytes with one active decoder.
- Balanced: live baseline 3,149,423 bytes, initial candidate 2,388,773 bytes; no GIF requests.
- Party: candidate lightweight entry 24,116 measured same-origin poster bytes, zero video requests/playback. Explicit animation toggle tested.
- Stripagram: baseline three offscreen playing videos; candidate zero. Visible clip playback and repeated scroll-away source release passed.

The 750 KB lightweight entry target is not yet met on Main. Current asset ceiling checks prevent regressions while further static-thumbnail and background optimization is planned. Actual Pi/Watch/Fire TV timing and authenticated playback remain pending. No media masters modified.

## Static thumbnail follow-up, December 4, 2026

- Twelve constrained-mode homepage stills use new versioned WebP derivatives; original PNG/JPEG and Cinematic animations remain untouched. Eleven pixel-art PNGs were encoded losslessly at their original dimensions; the large photographic JPEG uses a 416px-wide derivative.
- Asset total: 747,844 to 218,552 bytes. Same-session Chromium (390x780, Lightweight, four-second idle, fresh browser pages, local static build): 2,031,236 to 1,501,944 decoded media bytes, zero GIF requests and zero playing videos in both; 12/12 new thumbnails loaded. Different browser/viewport from the earlier Firefox test, so these are separate comparisons.
- 750 KB target remains unmet. Candidate build succeeded; the local full suite was blocked by missing @vercel/functions in the reused dependency directory. CI on the isolated candidate must pass before release.
