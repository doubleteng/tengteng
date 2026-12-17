import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { existsSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { Worker } from 'node:worker_threads';
import { createHash } from 'node:crypto';
import { createLoader } from '../tourltu/campus-loader-core.mjs';
import { createCampusServer } from './campus-test-server.mjs';

const require = createRequire(import.meta.url);
export function getChromium() {
  try { return require('playwright').chromium; }
  catch { throw new Error('Install Playwright with npm install --no-save playwright, then npx playwright install chromium; or expose a runtime installation through NODE_PATH.'); }
}
export async function launchBrowser() {
  const bundledPath = getChromium().executablePath();
  const executablePath = process.env.CHROMIUM_PATH || (existsSync(bundledPath) ? bundledPath : process.platform === 'linux' ? '/usr/bin/chromium' : undefined);
  return getChromium().launch({ executablePath, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
}

/** Observe the unmodified app. Do not change quality, geometry, rendering or features. */
export function installProbe() {
  const probe = window.__campusProbe = { startAt: performance.now(), readyAt: null, scriptAppends: 0, scriptLoads: 0, blobBytes: 0, longTasks: [], errors: [], progress: [], renderer: null };
  try { new PerformanceObserver(list => list.getEntries().forEach(e => probe.longTasks.push({ start: e.startTime, duration: e.duration }))).observe({ type: 'longtask', buffered: true }); } catch {}
  const seenScripts = new WeakSet();
  const appended = node => {
    if (node instanceof HTMLScriptElement && node.src.startsWith('blob:') && !seenScripts.has(node)) {
      seenScripts.add(node); probe.scriptAppends++; probe.scriptAppendAt = performance.now();
    }
  };
  const append = Node.prototype.appendChild;
  Node.prototype.appendChild = function(node) {
    appended(node);
    return append.call(this, node);
  };
  const appendElements = Element.prototype.append;
  Element.prototype.append = function(...nodes) { nodes.forEach(appended); return appendElements.apply(this, nodes); };
  const blobURL = URL.createObjectURL;
  URL.createObjectURL = function(blob) {
    if (/javascript/.test(blob.type)) { probe.blobBytes = blob.size; probe.blobAt = performance.now(); }
    return blobURL.call(this, blob);
  };
  document.addEventListener('load', event => {
    if (event.target instanceof HTMLScriptElement && event.target.src.startsWith('blob:')) { probe.scriptLoads++; probe.scriptLoadedAt = performance.now(); }
  }, true);
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function(type, ...args) {
    const context = getContext.call(this, type, ...args);
    if (context && /^webgl/.test(type) && !probe.renderer) {
      try { const ext = context.getExtension('WEBGL_debug_renderer_info'); probe.renderer = { vendor: context.getParameter(ext?.UNMASKED_VENDOR_WEBGL || context.VENDOR), renderer: context.getParameter(ext?.UNMASKED_RENDERER_WEBGL || context.RENDERER), version: context.getParameter(context.VERSION) }; } catch {}
    }
    return context;
  };
  const inspect = () => {
    const load = document.getElementById('load');
    if (load?.hidden && probe.readyAt === null) probe.readyAt = performance.now();
    const message = load?.querySelector('p')?.textContent;
    if (message && probe.progress.at(-1)?.text !== message) {
      probe.progress.push({ at: performance.now(), text: message });
      if (probe.progress.length > 250) probe.progress.splice(1, 1);
    }
  };
  new MutationObserver(inspect).observe(document, { childList: true, subtree: true, attributes: true, characterData: true, attributeFilter: ['hidden'] });
  window.addEventListener('error', e => { if (e.message) probe.errors.push(e.message); });
  window.addEventListener('unhandledrejection', e => probe.errors.push(String(e.reason)));
}

export async function measurePage(page, server, pathname, { timeout = 180000, disableHttpCache = false } = {}) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: disableHttpCache });
  server.reset();
  await page.goto(server.url + pathname, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction(() => window.campusLoaderState ? window.campusLoaderState.phase === 'ready' : Number.isFinite(window.__campusProbe?.readyAt), null, { timeout, polling: 100 });
  const result = await page.evaluate(() => {
    const p = window.__campusProbe;
    const resources = performance.getEntriesByType('resource').filter(r => /\/campus-\d+-\d+\.bin(?:\?|$)|\/load-assets\/[^/]+\.bin(?:\?|$)/.test(r.name));
    const imageResources = performance.getEntriesByType('resource').filter(r => /\/image-assets\//.test(r.name));
    const downloadEnd = resources.length ? Math.max(...resources.map(r => r.responseEnd)) : null;
    const firstFrameMs = window.campusLoadMetrics?.firstFrameMs ?? p.readyAt;
    const readyMs = window.campusLoadMetrics?.readyMs ?? p.readyAt;
    return {
      readyMs,
      firstFrameMs,
      downloadStartMs: resources.length ? Math.min(...resources.map(r => r.startTime)) : null,
      downloadEndMs: downloadEnd,
      downloadSpanMs: resources.length ? downloadEnd - Math.min(...resources.map(r => r.startTime)) : null,
      assemblyToScriptMs: p.scriptAppendAt - p.blobAt,
      scriptAppendMs: p.scriptAppendAt,
      scriptLoadedMs: p.scriptLoadedAt,
      initializationMs: firstFrameMs - p.scriptAppendAt,
      firstFrameToReadyMs: readyMs - firstFrameMs,
      scriptAppends: p.scriptAppends,
      scriptLoads: p.scriptLoads,
      blobBytes: p.blobBytes,
      longTaskCount: p.longTasks.length,
      longTaskTotalMs: p.longTasks.reduce((sum, t) => sum + t.duration, 0),
      longestTaskMs: Math.max(0, ...p.longTasks.map(t => t.duration)),
      longTasks: p.longTasks,
      renderer: p.renderer,
      errors: p.errors,
      progress: p.progress,
      resources: resources.map(r => ({ name: new URL(r.name).pathname, startTime: r.startTime, responseEnd: r.responseEnd, transferSize: r.transferSize, encodedBodySize: r.encodedBodySize, decodedBodySize: r.decodedBodySize })),
      imageResources: imageResources.map(r => ({ name: new URL(r.name).pathname, startTime: r.startTime, responseEnd: r.responseEnd, transferSize: r.transferSize, encodedBodySize: r.encodedBodySize, decodedBodySize: r.decodedBodySize })),
      loaderMetrics: window.campusLoadMetrics || null,
      loaderState: window.campusLoaderState ? { phase: window.campusLoaderState.phase, totalBytes: window.campusLoaderState.totalBytes, networkBytes: window.campusLoaderState.networkBytes, cachedBytes: window.campusLoaderState.cachedBytes, receivedBytes: window.campusLoaderState.receivedBytes, verifiedBytes: window.campusLoaderState.verifiedBytes } : null,
      viewport: { width: innerWidth, height: innerHeight, devicePixelRatio },
      qualityParameter: new URLSearchParams(location.search).get('quality')
    };
  });
  try { result.heap = await cdp.send('Runtime.getHeapUsage'); } catch {}
  result.server = {
    allRequests: server.requests.length,
    partRequests: server.requests.filter(r => r.part).length,
    partBodyBytes: server.requests.filter(r => r.part).reduce((sum, r) => sum + r.sentBytes, 0),
    imageRequests: server.requests.filter(r => r.image).length,
    imageBodyBytes: server.requests.filter(r => r.image).reduce((sum, r) => sum + r.sentBytes, 0),
    allBodyBytes: server.requests.reduce((sum, r) => sum + r.sentBytes, 0),
    failures: server.requests.filter(r => r.status !== 200).map(r => ({ path: r.path, status: r.status })),
    parts: server.requests.filter(r => r.part).map(r => ({ path: r.path, status: r.status, sentBytes: r.sentBytes, httpGzip: !!r.httpGzip, fault: r.fault })),
    images: server.requests.filter(r => r.image).map(r => ({ path: r.path, status: r.status, sentBytes: r.sentBytes, fault: r.fault }))
  };
  // A warm visit deliberately starts only after successful asynchronous writes.
  // Timing values above were already captured; this wait is not part of readyMs.
  await page.evaluate(() => Promise.all([
    window.campusLoader?.whenCacheSettled(), window.campusAssets?.whenCacheSettled()
  ]));
  await cdp.detach();
  return result;
}

function getArg(name, fallback) { const i = process.argv.indexOf(name); return i < 0 ? fallback : process.argv[i + 1]; }

class MemoryCacheStorage {
  constructor() { this.data = new Map(); }
  async open(name) {
    if (!this.data.has(name)) this.data.set(name, new Map());
    const data = this.data.get(name);
    return {
      async match(key) { return data.get(String(key))?.clone(); },
      async put(key, response) { data.set(String(key), response.clone()); },
      async delete(key) { return data.delete(String(key)); }
    };
  }
}

async function compileInFreshIsolate(source) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(`const {parentPort,workerData}=require('node:worker_threads');const vm=require('node:vm');const {performance}=require('node:perf_hooks');const started=performance.now();new vm.Script(workerData,{filename:'campus.js'});parentPort.postMessage(performance.now()-started);`, { eval: true, workerData: source });
    worker.once('message', resolve); worker.once('error', reject);
    worker.once('exit', code => { if (code !== 0) reject(new Error('Compile worker exited with code ' + code)); });
  });
}

/** Real HTTP/body/verification timings. No browser, image decode or GPU is simulated. */
async function transportMain() {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const manifest = JSON.parse(await readFile(path.join(root, 'tourltu/campus-manifest.json'), 'utf8'));
  const profile = getArg('--profile', '10mbps-80ms');
  const runs = Number(getArg('--runs', '3'));
  const output = path.resolve(getArg('--output', path.join(root, 'tests/results/campus-transport.json')));
  const server = await createCampusServer({ root, latencyMs: profile === '10mbps-80ms' ? 80 : 0, bytesPerSecond: profile === '10mbps-80ms' ? 1250000 : 0, httpCompression: true });
  const report = {
    generatedAt: new Date().toISOString(), baselineCommit: manifest.source?.commit,
    environment: { node: process.version, v8: process.versions.v8, platform: process.platform, cpu: os.cpus()[0]?.model },
    method: {
      type: 'Node real HTTP transport and isolated V8 compile; NOT a browser startup benchmark', profile, runs, ...server.options,
      exclusions: ['No DOM, WebGL, shader compilation, image decode, GPU upload, frame or interaction timings', 'HTTP cache is not implemented in Node Fetch; baseline reload always requests bodies', 'The optimized cache is an in-memory CacheStorage-compatible test double; no browser disk-cache timings', 'Selected terrain variants follow existing source predicates, not a lower quality override'],
      stages: 'Original: 14 parallel HTTP fetches, Blob assembly, V8 compile. Optimized: program loader + overview, V8 compile, selected remaining image body fetches with max 4 concurrency and SHA-256 checks.',
      compile: 'Each source compiles in a fresh Node worker/V8 isolate. This measures vm.Script construction, not program execution.'
    }, samples: []
  };
  const sha = bytes => createHash('sha256').update(bytes).digest('hex');
  async function original() {
    server.reset();
    const start = performance.now();
    const parts = await Promise.all(Array.from({ length: 14 }, (_, i) => fetch(`${server.url}/tourltu/campus-40-${String(i).padStart(2, '0')}.bin`).then(response => { if (!response.ok) throw new Error(String(response.status)); return response.arrayBuffer(); })));
    const blob = new Blob(parts, { type: 'text/javascript' });
    if (blob.size !== manifest.source.totalBytes) throw new Error('Original source size mismatch');
    const transportedAt = performance.now();
    const source = await blob.text();
    const compileMs = await compileInFreshIsolate(source);
    return { programAndOverviewMs: transportedAt - start, allSelectedBodiesMs: transportedAt - start, compileMs, sourceBytes: blob.size };
  }
  async function optimized(cache, terrain) {
    server.reset();
    const baseURL = `${server.url}/tourltu/`;
    const loader = createLoader(manifest, { baseURL, cacheStorage: cache });
    const imageCache = await cache.open('node-image-test-double');
    const start = performance.now();
    let imageCacheHits = 0;
    async function imageBody(image) {
      let response = await imageCache.match(image.sha256);
      if (response) imageCacheHits++;
      else {
        response = await fetch(new URL(image.url, baseURL));
        if (!response.ok) throw new Error('Image HTTP ' + response.status);
      }
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.length !== image.bytes || sha(bytes) !== image.sha256) throw new Error('Image integrity failure: ' + image.url);
      await imageCache.put(image.sha256, new Response(bytes));
    }
    const overview = manifest.images.find(image => image.role === 'overview');
    const [{ blob, metrics }] = await Promise.all([loader.load(), imageBody(overview)]);
    const programAndOverviewMs = performance.now() - start;
    const compileMs = await compileInFreshIsolate(await blob.text());
    const selected = manifest.images.filter(image => image.role !== 'overview' && image.role !== (terrain === 'low' ? 'terrain-high' : 'terrain-low'));
    let cursor = 0;
    await Promise.all(Array.from({ length: 4 }, async () => { while (cursor < selected.length) await imageBody(selected[cursor++]); }));
    const allSelectedBodiesMs = performance.now() - start;
    await loader.whenCacheSettled();
    return { programAndOverviewMs, allSelectedBodiesMs, compileMs, sourceBytes: blob.size, programMetrics: metrics, imageCacheHits, selectedImages: selected.length + 1 };
  }
  try {
    for (let run = 1; run <= runs; run++) {
      for (const version of run % 2 ? ['baseline', 'optimized-low', 'optimized-high'] : ['optimized-high', 'optimized-low', 'baseline']) {
        const cache = new MemoryCacheStorage();
        const temperatures = version === 'baseline' ? ['cold'] : ['cold', 'warm-storage-test-double'];
        for (const temperature of temperatures) {
          process.stdout.write(`Transport ${profile} ${run}/${runs} ${version} ${temperature}\n`);
          const result = version === 'baseline' ? await original() : await optimized(cache, version.endsWith('low') ? 'low' : 'high');
          const network = { requests: server.requests.length, partRequests: server.requests.filter(r => r.part).length, imageRequests: server.requests.filter(r => r.image).length, bodyBytes: server.requests.reduce((n, r) => n + r.sentBytes, 0) };
          report.samples.push({ run, version, temperature, ...result, network });
          await mkdir(path.dirname(output), { recursive: true });
          await writeFile(output, JSON.stringify(report, null, 2) + '\n');
          process.stdout.write(`program+overview=${result.programAndOverviewMs.toFixed(0)} ms, all bodies=${result.allSelectedBodiesMs.toFixed(0)} ms, compile=${result.compileMs.toFixed(1)} ms, bytes=${network.bodyBytes}\n`);
        }
      }
    }
  } finally { await server.close(); }
  process.stdout.write(`Saved ${output}\n`);
}

async function main() {
  if (process.argv.includes('--transport-only')) return transportMain();
  const versions = getArg('--version', 'both') === 'both' ? ['baseline', 'optimized'] : [getArg('--version', 'baseline')];
  const profile = getArg('--profile', 'unthrottled');
  const runs = Number(getArg('--runs', '3'));
  const root = fileURLToPath(new URL('../', import.meta.url));
  const output = path.resolve(getArg('--output', path.join(root, 'tests/results/campus-benchmark.json')));
  // Production GitHub Pages was observed serving the original .bin bodies with
  // Content-Encoding: gzip. Compare that baseline by default, not raw 19 MB.
  const server = await createCampusServer({ root, latencyMs: profile === '10mbps-80ms' ? 80 : 0, bytesPerSecond: profile === '10mbps-80ms' ? 1250000 : 0, httpCompression: !process.argv.includes('--no-http-gzip') });
  let browser;
  try { browser = await launchBrowser(); } catch (error) { await server.close(); throw error; }
  const report = {
    generatedAt: new Date().toISOString(),
    baselineCommit: 'b2a8347fd9ffb62cd017ec52aa75d75cf4fa8516',
    environment: { node: process.version, chromium: browser.version(), platform: process.platform, cpu: os.cpus()[0]?.model, logicalCpus: os.cpus().length, memoryGiB: os.totalmem() / 2 ** 30 },
    method: { profile, ...server.options, runs, viewport: '1280x800 @ DPR 1', renderer: 'headless Chromium SwiftShader; app uses its original automatic quality choice', browserReuse: 'One browser process; fresh context for each version and repetition. Version order alternates each repetition.', externalServices: 'No feature or geometry changes; normal app requests.', warmModes: ['normal HTTP cache', 'HTTP cache disabled, CacheStorage retained'] },
    samples: []
  };
  try {
    for (let run = 1; run <= runs; run++) for (const version of run % 2 ? versions : [...versions].reverse()) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
      await context.addInitScript(installProbe);
      const page = await context.newPage();
      for (const temperature of ['cold', 'warm-http', 'warm-storage-only']) {
        process.stdout.write(`Measuring ${version} ${profile} ${run}/${runs} ${temperature}\n`);
        const measured = await measurePage(page, server, version === 'baseline' ? '/tourltu/baseline.html' : '/tourltu/index.html', { disableHttpCache: temperature === 'warm-storage-only' });
        report.samples.push({ version, run, temperature, ...measured });
        await mkdir(path.dirname(output), { recursive: true });
        await writeFile(output, JSON.stringify(report, null, 2) + '\n');
        process.stdout.write(`ready=${measured.readyMs.toFixed(0)} ms; network parts=${measured.server.partRequests}; bytes=${measured.server.partBodyBytes}; initialization=${measured.initializationMs.toFixed(0)} ms\n`);
      }
      await context.close();
    }
  } finally { await browser.close(); await server.close(); }
  process.stdout.write(`Saved ${output}\n`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(error); process.exitCode = 1; });
