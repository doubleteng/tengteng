/**
 * Small real-DOM integration tests for the loading UI. The transport stubs avoid
 * GPU/model startup so races and failures can be exercised deterministically.
 * The final test uses the real image loader and native Chromium Image events.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Script } from 'node:vm';
import { launchBrowser } from '../scripts/campus-benchmark.mjs';
import { createCampusServer } from '../scripts/campus-test-server.mjs';

const coreStub = `
export function createLoader(manifest, options) {
  const test = window.__campusUITest;
  let state = {
    phase: 'idle', totalBytes: 10, receivedBytes: 0, verifiedBytes: 0,
    networkBytes: 0, cachedBytes: 0, warnings: [],
    parts: [{ index: 0, url: 'test.bin', bytes: 10, loaded: 0, status: 'queued', source: null }]
  };
  const api = {
    snapshot() { return structuredClone(state); },
    async load() {
      state = { ...state, phase: 'ready', receivedBytes: 10, verifiedBytes: 10, networkBytes: 10,
        parts: [{ index: 0, url: 'test.bin', bytes: 10, loaded: 10, status: 'ready', source: 'network' }] };
      options.onProgress(api.snapshot());
      if (['aggregate-failure', 'mixed-failure'].includes(test.mode)) throw new Error('Injected aggregate checksum mismatch');
      return { blob: new Blob([
        'window.__campusUITest.scriptCount++;window.__campusUITest.requestTextures();document.getElementById("load").hidden=true;'
      ], { type: 'text/javascript' }) };
    },
    retryFailed() { return api.load(); },
    cancel() { test.programCancelCount++; },
    whenCacheSettled() { return Promise.resolve(); }
  };
  return api;
}
`;

const imagesStub = `
export function createImageLoader(images, options) {
  const test = window.__campusUITest;
  let overviewURL = null;
  const records = [];
  function snapshot() {
    return {
      phase: records.some(p => p.status === 'failed') ? 'failed' : records.some(p => p.status !== 'ready') ? 'loading' : 'ready',
      requestedCount: records.length, readyCount: records.filter(p => p.status === 'ready').length,
      totalBytes: records.length * 10,
      receivedBytes: records.reduce((sum, p) => sum + p.loaded, 0),
      verifiedBytes: records.reduce((sum, p) => sum + p.loaded, 0),
      networkBytes: records.reduce((sum, p) => sum + p.loaded, 0),
      cachedBytes: 0, warnings: [], parts: structuredClone(records)
    };
  }
  const emit = () => options.onProgress(snapshot());
  function prepareReadyOverview() {
    records[0] = { id: 'overview', role: 'overview', url: 'overview.png', bytes: 10, loaded: 10, status: 'ready', source: 'network' };
    overviewURL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
    emit();
  }
  test.requestTextures = () => {
    records.push({ id: 'texture', role: 'texture', url: 'texture.png', bytes: 10, loaded: 10, status: 'decoding', source: 'network' });
    emit();
  };
  test.finishTextures = () => { records.forEach(p => { p.status = 'ready'; p.loaded = 10; }); emit(); };
  return {
    snapshot,
    get overviewURL() { return overviewURL; },
    async prepareOverview() {
      test.overviewAttempts++;
      if (test.mode === 'missing-overview') throw new Error('Injected missing overview manifest entry');
      if ((test.mode === 'overview-retry' && test.overviewAttempts === 1) || test.mode === 'mixed-failure') {
        records[0] = { id: 'overview', role: 'overview', url: 'overview.png', bytes: 10, loaded: 0, status: 'failed', error: 'Injected map failure' };
        emit(); throw new Error('Injected map failure');
      }
      prepareReadyOverview();
      return overviewURL;
    },
    async retryFailed() {
      test.overviewRetries++;
      if (!overviewURL) prepareReadyOverview();
      return snapshot();
    },
    cancel() { test.imageCancelCount++; },
    dispose() { test.imageDisposeCount++; },
    whenCacheSettled() { return Promise.resolve(); }
  };
}
`;

const fixtureManifest = { version: 'ui-fixture', source: { version: 40 }, images: [], parts: [] };
// Execute the actual UI body with controlled transport boundaries. This does not
// replace the DOM, MutationObserver, animation frames, or script load events.
const uiSource = await readFile(new URL('../tourltu/campus-loader.mjs', import.meta.url), 'utf8');
const uiBody = uiSource
  .replace(/^import \{ (?:createLoader|createImageLoader) \} from '\.\/campus-(?:loader-core|image-loader)\.mjs';\n/gm, '')
  .replace(/^export async function start\(/m, 'async function start(')
  .replace("new URL('./', import.meta.url)", "new URL('./', document.baseURI)");
const uiFixtureBundle = `(()=>{\n'use strict';\n${coreStub.replace('export function', 'function')}\n${imagesStub.replace('export function', 'function')}\n${uiBody}\nwindow.CampusBoot={start};\n})();`;
new Script(uiFixtureBundle, { filename: 'campus-ui-test-fixture.js' });

test('startup UI preserves readiness, error states, retries and page lifecycle', { timeout: 60_000 }, async t => {
  const browser = await launchBrowser();
  const server = await createCampusServer();
  t.after(() => browser.close());
  t.after(() => server.close());

  async function fixture(mode = 'normal') {
    const context = await browser.newContext({ serviceWorkers: 'block' });
    await context.addInitScript(mode => {
      window.__campusUITest = { mode, scriptCount: 0, overviewAttempts: 0, overviewRetries: 0,
        programCancelCount: 0, imageCancelCount: 0, imageDisposeCount: 0, readyEvents: 0 };
      window.addEventListener('campus-ready', () => window.__campusUITest.readyEvents++);
    }, mode);
    await context.route('**/campus-loader.bundle.js*', route => route.fulfill({ contentType: 'text/javascript', body: uiFixtureBundle }));
    await context.route('**/campus-manifest.json*', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify(fixtureManifest) }));
    const page = await context.newPage();
    await page.goto(server.url + '/tourltu/', { waitUntil: 'domcontentloaded' });
    return { context, page };
  }
  async function firstFrame(page) {
    await page.waitForFunction(() => Number.isFinite(window.campusLoadMetrics?.firstFrameMs), null, { timeout: 5_000 });
  }
  async function flushFrames(page) {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
  }

  await t.test('download and first frame cannot hide the panel before selected textures finish', async () => {
    const { context, page } = await fixture();
    try {
      await firstFrame(page);
      const pending = await page.evaluate(() => ({ hidden: document.getElementById('load').hidden, phase: window.campusLoaderState.phase,
        readyMs: window.campusLoadMetrics.readyMs, events: window.__campusUITest.readyEvents }));
      assert.equal(pending.hidden, false);
      assert.equal(pending.phase, 'textures');
      assert.equal(pending.readyMs, null);
      assert.equal(pending.events, 0);
      await page.evaluate(() => window.__campusUITest.finishTextures());
      await page.waitForFunction(() => window.campusLoaderState.phase === 'ready', null, { timeout: 5_000 });
      assert.equal(await page.evaluate(() => document.getElementById('load').hidden), true);
      assert.equal(await page.evaluate(() => window.__campusUITest.readyEvents), 1);
      assert.equal(await page.evaluate(() => window.__campusUITest.scriptCount), 1);
    } finally { await context.close(); }
  });

  await t.test('a startup error cannot be overwritten by an already scheduled ready frame', async () => {
    const { context, page } = await fixture();
    try {
      await firstFrame(page);
      await page.evaluate(() => {
        window.__campusUITest.finishTextures();
        window.dispatchEvent(new ErrorEvent('error', { message: 'Injected late startup failure' }));
      });
      await flushFrames(page);
      assert.equal(await page.evaluate(() => window.campusLoaderState.phase), 'start-failed');
      assert.equal(await page.evaluate(() => document.getElementById('load').hidden), false);
      assert.equal(await page.evaluate(() => window.__campusUITest.readyEvents), 0);
      assert.equal(await page.locator('#restart-campus').isVisible(), true);
    } finally { await context.close(); }
  });

  for (const mode of ['aggregate-failure', 'missing-overview', 'mixed-failure']) {
    await t.test(mode + ' surfaces an error even when no individual part is marked failed', async () => {
      const { context, page } = await fixture(mode);
      try {
        await page.waitForFunction(() => ['start-failed', 'manifest-failed'].includes(window.campusLoaderState?.phase), null, { timeout: 5_000 });
        assert.equal(await page.evaluate(() => document.getElementById('load').hidden), false);
        assert.equal(await page.evaluate(() => window.__campusUITest.scriptCount), 0);
        const canRecover = await page.locator('#restart-campus').isVisible() || await page.locator('#retry-load').isVisible();
        assert.equal(canRecover, true);
      } finally { await context.close(); }
    });
  }

  await t.test('retrying the overview resumes startup and executes the program once', async () => {
    const { context, page } = await fixture('overview-retry');
    try {
      await page.waitForFunction(() => window.campusLoaderState?.phase === 'failed', null, { timeout: 5_000 });
      assert.equal(await page.evaluate(() => window.__campusUITest.scriptCount), 0);
      await page.locator('#retry-load').click();
      await firstFrame(page);
      await page.evaluate(() => window.__campusUITest.finishTextures());
      await page.waitForFunction(() => window.campusLoaderState.phase === 'ready', null, { timeout: 5_000 });
      assert.equal(await page.evaluate(() => window.__campusUITest.scriptCount), 1);
      assert.equal(await page.evaluate(() => window.__campusUITest.overviewRetries), 1);
    } finally { await context.close(); }
  });

  await t.test('BFCache pagehide retains live resource loaders; final pagehide disposes them', async () => {
    const { context, page } = await fixture();
    try {
      await firstFrame(page);
      await page.evaluate(() => {
        const event = new Event('pagehide');
        Object.defineProperty(event, 'persisted', { value: true });
        window.dispatchEvent(event);
      });
      assert.deepEqual(await page.evaluate(() => [window.__campusUITest.programCancelCount, window.__campusUITest.imageCancelCount, window.__campusUITest.imageDisposeCount]), [0, 0, 0]);
      await page.evaluate(() => {
        const event = new Event('pagehide');
        Object.defineProperty(event, 'persisted', { value: false });
        window.dispatchEvent(event);
      });
      assert.deepEqual(await page.evaluate(() => [window.__campusUITest.programCancelCount, window.__campusUITest.imageCancelCount, window.__campusUITest.imageDisposeCount]), [1, 1, 1]);
    } finally { await context.close(); }
  });

  await t.test('native image decode retry preserves the original Three-style load callback', async () => {
    const context = await browser.newContext({ serviceWorkers: 'block' });
    try {
      await context.route('**/native-image-probe', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Image retry test</title>' }));
      const page = await context.newPage();
      await page.goto(server.url + '/native-image-probe');
      const result = await page.evaluate(async () => {
        const { createImageLoader } = await import('/tourltu/campus-image-loader.mjs');
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        const bytes = new Uint8Array(await blob.arrayBuffer());
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        const hash = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
        let objectURLCalls = 0, fetches = 0, applicationLoads = 0, applicationErrors = 0;
        const manager = createImageLoader([{ id: hash, url: '/test-image.png', bytes: bytes.length, sha256: hash, mime: 'image/png', role: 'texture' }], {
          cacheStorage: null, baseURL: location.href,
          fetch: async () => { fetches++; return new Response(bytes); },
          createObjectURL: value => ++objectURLCalls === 1 ? 'data:image/png;base64,AA==' : URL.createObjectURL(value),
        });
        const image = new Image();
        function cleanup() { image.removeEventListener('load', appLoad); image.removeEventListener('error', appError); }
        function appLoad() { applicationLoads++; cleanup(); }
        function appError() { applicationErrors++; cleanup(); }
        image.addEventListener('load', appLoad);
        image.addEventListener('error', appError);
        manager.setImageSource(image, '/test-image.png');
        let failed = false;
        try { await manager.whenSettled(); } catch { failed = true; }
        await manager.retryFailed([hash]);
        const state = manager.snapshot();
        manager.dispose();
        return { failed, phase: state.phase, fetches, applicationLoads, applicationErrors, width: image.naturalWidth };
      });
      assert.deepEqual(result, { failed: true, phase: 'ready', fetches: 1, applicationLoads: 1, applicationErrors: 0, width: 1 });
    } finally { await context.close(); }
  });
});
