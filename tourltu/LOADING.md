# Campus Walk v40 loading changes

Review build based on `b2a8347fd9ffb62cd017ec52aa75d75cf4fa8516`.
This document records the pre-publication review. Consult the GitHub commit and deployment history for the current release status.

## Run locally

Use Node 22 or newer (measured with Node 24.24.0) and Python 3 for the optional static server. The core tests and build tools have no npm dependencies.

```bash
npm run test:campus
python3 -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080/tourltu/`. Use HTTP on localhost or HTTPS; Web Crypto is required for integrity checks. The delivered review archive already contains the generated application and image assets.

To rebuild them from the original v40 shards:

```bash
npm run build:campus
```

To apply the separate source patch to the original repository:

```bash
git apply --check /path/to/LTU_Campus_Walk_v40_changes.patch
git apply /path/to/LTU_Campus_Walk_v40_changes.patch
npm run build:campus
npm run test:campus
```

The small source patch excludes generated binary files. `build:campus` creates them from the original v40 files already in the repository. It performs no network requests or publication. The full review archive includes those files for immediate local use.

## What changed

The original 14 `.bin` files are consecutive pieces of one 19,031,248-byte JavaScript program. They are not independent campus areas. Approximately 70% of the program consists of 27 Base64 image literals. Both the 7680 × 7680 and 2560 × 2560 terrain images previously traveled inside every program download.

The build now extracts each image's exact PNG/WebP bytes without resampling or recompressing the image. It emits four program chunks totaling 5,725,454 bytes, lossless gzip alternatives, and a content-hash manifest. The unchanged application's own quality predicate chooses its terrain variant, so the unused terrain image is never requested.

Only 27 image URL literals and three loading assignments in the generated application differ from the original source:

1. The bundled Three.js ImageLoader assigns known image URLs through `campusAssets.setImageSource`.
2. The eight-image surface texture bank uses the same verified image adapter.
3. The overview receives a prepared Blob URL before the original `Image.decode()` call.

All geometry data, material/shader parameters, NPC code, exhibit metadata, Christmas decorations, mobile layout, camera transitions, and interactions remain in the original program. The preservation test reverses the substitutions and matches the original complete SHA-256. The 134 exhibition images retain their original byte hashes and existing visibility-based loading.

## Runtime behavior

| Area | Behavior |
| --- | --- |
| Program and overview | Loaded together before program execution |
| Textures | Requested by the original scene initialization; four concurrent image transports |
| Integrity | Exact length and SHA-256 checks on transport files, decompressed program chunks, reconstructed program and images |
| Persistent cache | Content-addressed CacheStorage, verified again on reads |
| Bad cache entry | Only that entry is removed and refetched |
| Cache denied or quota exhausted | Continue from network/in-memory data and display an informational note |
| Transient failure | Three attempts, exponential backoff with jitter and bounded Retry-After |
| Stalled request | 15 seconds without incoming data aborts that attempt; covers headers and bodies |
| Exhausted attempts | Show failed resources and allow either individual retry or retry-all-failed |
| Successful siblings | Stay in memory and cache; not downloaded again during a retry |
| Native image decode failure | Keep the application's original callback and retry verified bytes using a fresh Blob URL |
| Progress | Real bytes consumed, verified bytes, requested/ready counts and cache bytes; discarded attempts do not inflate completion |
| Startup | Execute the complete checked program once; record first model frame separately from selected-texture readiness |
| Ready gate | Keep loading UI visible until all requested startup textures have loaded and two rendering frames have passed |
| Browser history | BFCache suspension keeps resource URLs and loaders usable |

The progress total describes the resources requested in the current startup stage. Additional texture resources become known when the unchanged application requests them. There is no invented percentage for GPU/scene construction. Fetch-body byte counts can differ from physical HTTP transfer sizes because browsers transparently decode HTTP gzip; the benchmark records actual encoded body sizes separately.

The cache covers application resources and selected extracted images. It does not implement an offline navigation shell or cache external weather/iframe content. Normal HTTP caching still applies to the HTML and loader. Original production responses already used `Cache-Control: max-age=600` and HTTP gzip.

## Tests

Executed in this workspace:

```bash
npm run test:campus
node scripts/build-campus-loader.mjs --check
node scripts/build-campus-ui.mjs --check
```

**40 Node tests passed, zero failed, zero skipped.** See `tests/results/campus-node-tests.tap`. They cover program ordering, partial failures, retries, cache integrity/denial/quota, byte accounting, cancellation, stalled headers/bodies, gzip fallback, image callbacks, native-event ordering modeled by a test Image, and byte-for-byte source/asset preservation. `--check` validates stored gzip representations without requiring an identical compressor version.

Browser suite, supplied but not successfully executed in this environment:

```bash
npm install --no-save playwright@1.62.1
npx playwright install chromium
npm run test:campus:browser
```

An existing Chromium installation can be selected with `CHROMIUM_PATH`. The launcher prefers an installed Playwright browser. The full application suite checks rendering-ready state, cache reuse with HTTP cache disabled, corruption recovery, failed-image recovery, repeated retry clicks, Aerial/Walk/Interiors/Directory/Weather, and mobile landscape controls. The smaller UI suite checks startup races, missing/invalid manifests, overview recovery, BFCache lifecycle and native image decode retries.

The launch attempt failed before browser scenarios began: the local Chromium wrapper points to a missing executable, and the official download was rejected by the environment's network policy. The supported cloud browser could observe production, but could not access the local test server or `file:` fixtures. No optimized-browser render, interaction pass, real-device frame rate or disk-cache startup time is claimed. See `tests/results/campus-browser-attempt.tap` and `campus-browser-runtime-status.json`.

## Reproduce measurements

Actual Node HTTP transport + verification + isolated V8 compilation:

```bash
npm run bench:campus:transport
node scripts/campus-benchmark.mjs --transport-only --profile unthrottled --runs 3 --output tests/results/campus-transport-local.json
```

The server shares a single 10 Mbps bandwidth budget across all responses and adds 80 ms response latency for the controlled profile. Original `.bin` files are served with HTTP gzip, matching production. `--no-http-gzip` is an explicitly hypothetical comparison and was not used for the reported results.

Full browser measurements, when Chromium is available:

```bash
node scripts/campus-benchmark.mjs --version both --profile 10mbps-80ms --runs 3 --output tests/results/campus-browser-benchmark.json
```

This records first frame, selected-texture ready, renderer, long tasks, encoded transfers and heap measurements. Default headless Chromium uses SwiftShader; the application retains its original automatic quality selection. No `quality=light` parameter is injected. Browser results must be labeled as headless/software-rendered, not phone measurements.

Read-only live origin audit:

```bash
python3 scripts/campus-origin-audit.py
```

## Diagnostics and file map

`window.campusLoaderState` exposes current aggregate progress. `window.campusLoadMetrics` exposes stage timestamps, requested resource data and available long-task observations. `window.campusLoader` and `window.campusAssets` expose resource snapshots, retries, cache-write settlement and cancellation. A `campus-ready` event is emitted only at complete selected-texture readiness. Diagnostics remain available in developer tools without adding technical controls to the campus experience.

| File | Responsibility |
| --- | --- |
| `tourltu/index.html` | Original v40 UI plus loading panel and bounded bootstrap retry |
| `tourltu/campus-loader-core.mjs` | Verified program/resource transport and content-addressed cache |
| `tourltu/campus-image-loader.mjs` | Native Image integration, queued selected textures and independent recovery |
| `tourltu/campus-loader.mjs` | Progress, startup stages, first-frame/texture gate and diagnostics |
| `tourltu/campus-loader.bundle.js` | Generated single-file bootstrap runtime; edit `.mjs` sources |
| `tourltu/campus-manifest.json` | Source identity, program parts, exact image hashes/dimensions |
| `tourltu/load-assets/` | Generated raw and gzip program chunks |
| `tourltu/image-assets/` | Exact extracted image binaries |
| `scripts/build-campus-loader.mjs` | Pinned, reversible extraction and integrity build |
| `scripts/build-campus-ui.mjs` | Deterministic dependency-free bundling of our three loader modules |
| `scripts/campus-test-server.mjs` | Local static server, shared bandwidth and failure injection |
| `scripts/campus-benchmark.mjs` | Node component and optional Chromium measurements |
| `tests/campus-*.test.mjs` | Core, image, preservation and browser suites |
| `tests/fixtures/campus-v40-original.html` | Immutable original entry for comparison |
| `tests/results/` | Raw successful tests, blocked browser attempt and measurement samples |

The extraction build is intentionally pinned to v40. It refuses changed source hashes or nonunique loading anchors; a future campus release needs its extraction anchors reviewed before rebuilding. Generated assets and the matching manifest/entry must travel together when an approved deployment is eventually made.
