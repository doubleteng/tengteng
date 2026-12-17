import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { launchBrowser, installProbe, measurePage } from '../scripts/campus-benchmark.mjs';
import { createCampusServer } from '../scripts/campus-test-server.mjs';

const manifest = JSON.parse(await readFile(new URL('../tourltu/campus-manifest.json', import.meta.url)));
const compressedBytes = manifest.parts.reduce((sum, p) => sum + (p.gzip?.bytes || p.bytes), 0);
const brokenPart = manifest.parts[Math.min(5, manifest.parts.length - 1)];
const brokenPath = '/tourltu/' + (brokenPart.gzip?.url || brokenPart.url);
const partRequests = server => server.requests.filter(r => r.part);

test('v40 browser loading, recovery, cache and existing controls', { timeout: 600000 }, async t => {
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const server = await createCampusServer({ httpCompression: true });
  t.after(() => server.close());
  async function context(options = {}) {
    const value = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, serviceWorkers: 'block', ...options });
    await value.addInitScript(installProbe);
    return value;
  }
  async function ready(page) {
    await page.waitForFunction(() => window.campusLoaderState?.phase === 'ready' && document.querySelector('#load').hidden, null, { timeout: 180000 });
  }
  function verifyStart(result) {
    assert.equal(result.blobBytes, manifest.totalBytes, 'executed complete manifest-verified program');
    assert.equal(result.scriptAppends, 1, 'application inserted exactly once');
    assert.equal(result.scriptLoads, 1, 'application completed script load once');
    assert.deepEqual(result.errors, [], 'no uncaught application error');
    assert.equal(result.qualityParameter, null, 'no quality reduction used');
    assert.ok(result.readyMs >= result.scriptAppendMs, 'ready follows execution and first draw');
  }

  await t.test('cold start, actual first frame and primary interactions', async () => {
    const ctx = await context();
    try {
      const page = await ctx.newPage();
      const result = await measurePage(page, server, '/tourltu/index.html');
      verifyStart(result);
      assert.equal(result.server.partRequests, manifest.parts.length);
      assert.equal(result.server.partBodyBytes, compressedBytes);
      assert.equal(result.server.imageRequests, manifest.images.length - 1, 'unused terrain variant is not transferred');
      assert.equal(result.loaderState.receivedBytes, result.loaderState.totalBytes);
      assert.equal(result.loaderState.verifiedBytes, result.loaderState.totalBytes);
      assert.equal(await page.evaluate(() => window.campusAssets.snapshot().readyCount === window.campusAssets.snapshot().requestedCount), true);
      await page.locator('#walk').click();
      await page.waitForFunction(() => document.body.classList.contains('walk') && !document.body.classList.contains('flying'));
      await page.locator('#air').click();
      await page.waitForFunction(() => !document.body.classList.contains('walk') && !document.body.classList.contains('flying'));
      await page.locator('#directory').click();
      assert.equal(await page.locator('#drawer').isVisible(), true);
      assert.ok(await page.locator('#inner .row').count() > 0);
      await page.locator('#drawer .close').click();
      await page.locator('#interiors').click();
      assert.equal(await page.locator('#drawer').isVisible(), true);
      assert.ok(await page.locator('#inner').innerText());
      await page.locator('#drawer .close').click();
      await page.locator('#sky').click();
      assert.equal(await page.locator('#drawer .solar').isVisible(), true);
      await page.locator('#drawer .close').click();
      assert.deepEqual(await page.evaluate(() => window.__campusProbe.errors), []);

      const warm = await measurePage(page, server, '/tourltu/index.html', { disableHttpCache: true });
      verifyStart(warm);
      assert.equal(warm.server.partRequests, 0, 'durable app cache works without HTTP cache');
      assert.equal(warm.server.imageRequests, 0, 'selected images also reuse durable cache');
      assert.equal(warm.loaderState.cachedBytes, warm.loaderState.totalBytes);
      assert.equal(warm.loaderState.networkBytes, 0);

      await page.evaluate(async hash => {
        const cache = await caches.open('ltu-campus-parts-v1');
        const key = new URL('/__ltu-campus-cache__/sha256-' + hash, location.href).href;
        const response = await cache.match(key);
        const bytes = new Uint8Array(await response.arrayBuffer());
        bytes[Math.floor(bytes.length / 2)] ^= 1;
        await cache.put(key, new Response(bytes, { headers: response.headers }));
      }, manifest.parts[0].gzip?.sha256 || manifest.parts[0].sha256);
      const repaired = await measurePage(page, server, '/tourltu/index.html', { disableHttpCache: true });
      verifyStart(repaired);
      assert.equal(repaired.server.partRequests, 1, 'one corrupt cached part causes one download');
      assert.ok(repaired.loaderState.cachedBytes > 0);
    } finally { await ctx.close(); }
  });

  await t.test('one transient server failure retries only that part', async () => {
    const ctx = await context();
    server.setFault({ match: brokenPath, mode: 'status', count: 1 });
    try {
      const page = await ctx.newPage();
      const result = await measurePage(page, server, '/tourltu/index.html');
      verifyStart(result);
      assert.equal(result.server.partRequests, manifest.parts.length + 1);
      assert.equal(partRequests(server).filter(r => r.path === brokenPath).length, 2);
      assert.equal(new Set(partRequests(server).filter(r => r.path !== brokenPath).map(r => r.path)).size, manifest.parts.length - 1);
    } finally { server.setFault(null); await ctx.close(); }
  });

  await t.test('exhausted part has manual recovery without reload or duplicate execution', async () => {
    const ctx = await context();
    server.setFault({ match: brokenPath, mode: 'status' });
    server.reset();
    try {
      const page = await ctx.newPage();
      let navigations = 0;
      page.on('framenavigated', frame => { if (frame === page.mainFrame()) navigations++; });
      await page.goto(server.url + '/tourltu/index.html', { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => window.campusLoaderState?.phase === 'failed', null, { timeout: 30000 });
      assert.equal(await page.locator('#retry-load').isVisible(), true);
      assert.equal(await page.evaluate(() => window.__campusProbe.scriptAppends), 0);
      assert.equal(partRequests(server).filter(r => r.path === brokenPath).length, 3);
      assert.equal(partRequests(server).filter(r => r.path !== brokenPath).length, manifest.parts.length - 1);
      const before = partRequests(server).length;
      server.setFault(null);
      await page.evaluate(() => { const retry = document.getElementById('retry-load'); retry.click(); retry.click(); retry.click(); });
      await ready(page);
      assert.equal(navigations, 1, 'recovery never navigated or reloaded');
      assert.equal(partRequests(server).length - before, 1, 'only missing part downloaded');
      assert.equal(await page.evaluate(() => window.__campusProbe.scriptAppends), 1);
      assert.deepEqual(await page.evaluate(() => window.__campusProbe.errors), []);
    } finally { server.setFault(null); await ctx.close(); }
  });

  await t.test('CacheStorage denial does not prevent campus startup', async () => {
    const ctx = await context();
    await ctx.addInitScript(() => { CacheStorage.prototype.open = () => Promise.reject(new DOMException('Injected storage restriction', 'SecurityError')); });
    try {
      const page = await ctx.newPage();
      const result = await measurePage(page, server, '/tourltu/index.html');
      verifyStart(result);
      assert.equal(result.server.partRequests, manifest.parts.length);
      assert.equal(result.loaderState.cachedBytes, 0);
      assert.ok(await page.evaluate(() => window.campusLoaderState.program.warnings.length + window.campusLoaderState.textures.warnings.length > 0));
    } finally { await ctx.close(); }
  });

  await t.test('failed extracted texture remains visible and recovers without rerunning the app', async () => {
    const ctx = await context();
    const imagePath = '/tourltu/' + manifest.images.find(image => image.role === 'texture').url;
    server.setFault({ match: imagePath, mode: 'status' });
    server.reset();
    try {
      const page = await ctx.newPage();
      await page.goto(server.url + '/tourltu/index.html', { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => window.campusLoaderState?.phase === 'failed' && window.campusLoaderState.textures?.parts.some(part => part.status === 'failed'), null, { timeout: 60000 });
      assert.equal(await page.locator('#load').isVisible(), true, 'first frame is not reported as all-texture ready');
      assert.equal(await page.evaluate(() => window.__campusProbe.scriptAppends), 1);
      assert.equal(server.requests.filter(r => r.path === imagePath).length, 3);
      const before = server.requests.length;
      server.setFault(null);
      await page.locator('#retry-load').click();
      await ready(page);
      assert.equal(await page.evaluate(() => window.__campusProbe.scriptAppends), 1, 'texture retry never duplicates application execution');
      const retriedAssets = server.requests.slice(before).filter(r => r.part || r.image);
      assert.equal(retriedAssets.length, 1);
      assert.equal(retriedAssets[0].path, imagePath);
    } finally { server.setFault(null); await ctx.close(); }
  });

  await t.test('mobile landscape keeps touch controls and working map toggle', async () => {
    const ctx = await context({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    try {
      const page = await ctx.newPage();
      const result = await measurePage(page, server, '/tourltu/index.html');
      verifyStart(result);
      assert.equal(await page.locator('#mapToggle').isVisible(), true);
      await page.locator('#mapToggle').tap();
      assert.equal(await page.locator('#bottom').evaluate(el => el.classList.contains('opened')), true);
      await page.locator('#walk').tap();
      await page.waitForFunction(() => document.body.classList.contains('walk') && !document.body.classList.contains('flying'));
      assert.equal(await page.locator('#stick').isVisible(), true);
      assert.equal(await page.locator('#thumbs').isVisible(), true);
      assert.equal(await page.locator('#leap').isVisible(), true);
      assert.equal(await page.locator('#duck').isVisible(), true);
    } finally { await ctx.close(); }
  });
});
