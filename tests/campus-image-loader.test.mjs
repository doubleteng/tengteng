import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createImageLoader, ImageLoadError } from '../tourltu/campus-image-loader.mjs';

const hash = data => createHash('sha256').update(data).digest('hex');
const encode = value => new TextEncoder().encode(value);

function fixture(count = 3) {
  const data = Array.from({ length: count }, (_, i) => encode(`exact image bytes ${i}`));
  return {
    data,
    images: data.map((bytes, i) => ({
      id: hash(bytes), url: `image-assets/image-${i}.png`, bytes: bytes.length,
      sha256: hash(bytes), mime: 'image/png', role: i === 0 ? 'overview' : 'texture'
    }))
  };
}
function assetIndex(url) { return Number(new URL(url).pathname.match(/image-(\d+)/)[1]); }

class FakeImage extends EventTarget {
  constructor() {
    super(); this.assignments = []; this.complete = false; this.naturalWidth = 0; this.failDecode = false;
    this.captureListeners = new Map();
  }
  // Node's EventTarget does not model DOM capture ordering. Images invoke capture
  // listeners before ordinary target listeners, independent of registration order.
  addEventListener(type, callback, options) {
    if (options === true || options?.capture) {
      if (!this.captureListeners.has(type)) this.captureListeners.set(type, new Set());
      this.captureListeners.get(type).add(callback);
    } else super.addEventListener(type, callback, options);
  }
  removeEventListener(type, callback, options) {
    if (options === true || options?.capture) this.captureListeners.get(type)?.delete(callback);
    else super.removeEventListener(type, callback, options);
  }
  dispatchEvent(event) {
    let stopped = false;
    const stop = event.stopImmediatePropagation.bind(event);
    event.stopImmediatePropagation = () => { stopped = true; stop(); };
    for (const listener of this.captureListeners.get(event.type) || []) {
      listener.call(this, event);
      if (stopped) return !event.defaultPrevented;
    }
    return super.dispatchEvent(event);
  }
  set onload(callback) {
    if (this._onload) this.removeEventListener('load', this._onload);
    this._onload = callback;
    if (callback) this.addEventListener('load', callback);
  }
  get onload() { return this._onload; }
  set onerror(callback) {
    if (this._onerror) this.removeEventListener('error', this._onerror);
    this._onerror = callback;
    if (callback) this.addEventListener('error', callback);
  }
  get onerror() { return this._onerror; }
  set src(value) {
    this.value = value; this.assignments.push(value); this.complete = false; this.naturalWidth = 0;
    queueMicrotask(() => {
      this.complete = true;
      if (this.failDecode) this.dispatchEvent(new Event('error'));
      else { this.naturalWidth = 128; this.dispatchEvent(new Event('load')); }
    });
  }
  get src() { return this.value; }
}

function options(fetch, extra = {}) {
  const blobs = new Map(), revoked = [];
  return {
    fetch, cacheStorage: null, baseURL: 'https://example.test/tourltu/', retryBaseMs: 0,
    createObjectURL: blob => { const url = `blob:test-${blobs.size}`; blobs.set(url, blob); return url; },
    revokeObjectURL: url => { revoked.push(url); }, blobs, revoked,
    ...extra
  };
}

test('overview URL is available before application startup and preserves exact MIME and bytes', async () => {
  const { data, images } = fixture();
  const opts = options(async url => new Response(data[assetIndex(url)]));
  const manager = createImageLoader(images, opts);
  assert.equal(manager.overviewURL, null);
  const url = await manager.prepareOverview();
  assert.equal(url, manager.overviewURL);
  assert.equal(opts.blobs.get(url).type, 'image/png');
  assert.deepEqual(new Uint8Array(await opts.blobs.get(url).arrayBuffer()), data[0]);
  assert.equal(manager.snapshot().requestedCount, 1);
  assert.equal(manager.snapshot().readyCount, 1);
  manager.dispose();
});

test('duplicate URLs share one download and preserve each original native onload callback', async () => {
  const { data, images } = fixture();
  let calls = 0, firstLoads = 0, secondLoads = 0;
  const manager = createImageLoader(images, options(async url => { calls++; return new Response(data[assetIndex(url)]); }));
  const first = new FakeImage(), second = new FakeImage();
  first.onload = () => firstLoads++; second.onload = () => secondLoads++;
  manager.setImageSource(first, images[1].url);
  manager.setImageSource(second, new URL(images[1].url, 'https://example.test/tourltu/').href);
  await manager.whenSettled();
  assert.equal(calls, 1);
  assert.equal(firstLoads, 1); assert.equal(secondLoads, 1);
  assert.equal(first.src, second.src);
  assert.equal(manager.snapshot().requestedCount, 1);
  assert.equal(manager.snapshot().parts[0].readyTargets, 2);
  manager.dispose();
});

test('failed transport leaves the original Image pending and individual retry fires its onload', async () => {
  const { data, images } = fixture();
  let available = false, loads = 0, errors = 0;
  const calls = [0, 0, 0];
  const manager = createImageLoader(images, options(async url => {
    const i = assetIndex(url); calls[i]++;
    return i === 1 && !available ? new Response('', { status: 503 }) : new Response(data[i]);
  }, { maxAttempts: 2 }));
  const failed = new FakeImage(), good = new FakeImage();
  failed.onload = () => loads++; failed.onerror = () => errors++;
  manager.setImageSource(failed, images[1].url);
  manager.setImageSource(good, images[2].url);
  await assert.rejects(manager.whenSettled(), error => error instanceof ImageLoadError && error.failedIds[0] === images[1].id);
  assert.equal(failed.assignments.length, 0);
  assert.equal(loads, 0); assert.equal(errors, 0);
  available = true;
  await manager.retryFailed([images[1].id]);
  assert.equal(loads, 1);
  assert.deepEqual(calls, [0, 3, 1]);
  assert.equal(manager.snapshot().readyCount, 2);
  manager.dispose();
});

test('image request queue has an aggregate concurrency bound', async () => {
  const { data, images } = fixture(9);
  let active = 0, maximum = 0;
  const manager = createImageLoader(images, options(async url => {
    active++; maximum = Math.max(maximum, active);
    await new Promise(resolve => setTimeout(resolve, 5)); active--;
    return new Response(data[assetIndex(url)]);
  }, { concurrency: 3 }));
  for (const image of images) manager.setImageSource(new FakeImage(), image.url);
  await manager.whenSettled();
  assert.equal(maximum, 3);
  assert.equal(manager.snapshot().readyCount, 9);
  manager.dispose();
});

test('unrelated id3 and external URLs use native src without entering the asset queue', () => {
  const { images } = fixture();
  const manager = createImageLoader(images, options(() => { throw new Error('must not fetch'); }));
  const exhibition = new FakeImage(), external = new FakeImage();
  manager.setImageSource(exhibition, 'id3/student-board.webp');
  manager.setImageSource(external, 'https://other.test/image-assets/image-1.png');
  assert.equal(exhibition.src, 'id3/student-board.webp');
  assert.equal(external.src, 'https://other.test/image-assets/image-1.png');
  assert.equal(manager.snapshot().requestedCount, 0);
  manager.dispose();
});

test('native decode failure can retry the same verified bytes with a fresh Blob URL', async () => {
  const { data, images } = fixture();
  let calls = 0, loads = 0;
  const opts = options(async url => { calls++; return new Response(data[assetIndex(url)]); });
  const manager = createImageLoader(images, opts);
  const image = new FakeImage(); image.failDecode = true; image.onload = () => loads++;
  manager.setImageSource(image, images[1].url);
  await assert.rejects(manager.whenSettled(), ImageLoadError);
  const oldURL = image.src;
  image.failDecode = false;
  await manager.retryFailed([images[1].id]);
  assert.notEqual(image.src, oldURL);
  assert.equal(loads, 1); assert.equal(calls, 1);
  assert.equal(opts.revoked.length, 0);
  manager.dispose();
  assert.equal(opts.revoked.length, 2);
});

test('managed decode errors preserve the original Three-style load handler until retry succeeds', async () => {
  const { data, images } = fixture();
  const manager = createImageLoader(images, options(async url => new Response(data[assetIndex(url)])));
  const image = new FakeImage();
  let applicationLoads = 0, applicationErrors = 0;
  function cleanup() { image.removeEventListener('load', onLoad); image.removeEventListener('error', onError); }
  function onLoad() { applicationLoads++; cleanup(); }
  function onError() { applicationErrors++; cleanup(); }
  image.addEventListener('load', onLoad);
  image.addEventListener('error', onError);
  image.failDecode = true;
  manager.setImageSource(image, images[1].url);
  await assert.rejects(manager.whenSettled(), ImageLoadError);
  assert.equal(applicationErrors, 0);
  assert.equal(applicationLoads, 0);
  image.failDecode = false;
  await manager.retryFailed([images[1].id]);
  assert.equal(applicationLoads, 1);
  assert.equal(applicationErrors, 0);
  manager.dispose();
});

test('received bytes and totals include only images actually requested', async () => {
  const { data, images } = fixture();
  const events = [];
  const manager = createImageLoader(images, options(async url => new Response(data[assetIndex(url)]), { onProgress: state => events.push(state) }));
  manager.setImageSource(new FakeImage(), images[2].url);
  await manager.whenSettled();
  const state = manager.snapshot();
  assert.equal(state.totalBytes, images[2].bytes);
  assert.equal(state.verifiedBytes, images[2].bytes);
  assert.equal(state.networkBytes, images[2].bytes);
  assert.equal(state.parts.length, 1);
  assert.ok(events.some(event => event.parts[0]?.status === 'decoding'));
  manager.dispose();
});

test('pagehide cleanup releases Blob URLs; bfcache suspension retains them', async () => {
  const { data, images } = fixture();
  const lifecycleTarget = new EventTarget();
  const opts = options(async url => new Response(data[assetIndex(url)]), { lifecycleTarget });
  const manager = createImageLoader(images, opts);
  await manager.prepareOverview();
  const suspended = new Event('pagehide'); suspended.persisted = true;
  lifecycleTarget.dispatchEvent(suspended);
  assert.equal(opts.revoked.length, 0);
  lifecycleTarget.dispatchEvent(new Event('pagehide'));
  assert.equal(opts.revoked.length, 1);
  assert.equal(manager.snapshot().phase, 'disposed');
});

test('cancelled queued images can be retried without firing a native error', async () => {
  const { data, images } = fixture();
  let calls = 0, nativeErrors = 0;
  const manager = createImageLoader(images, options(async url => { calls++; return new Response(data[assetIndex(url)]); }));
  const image = new FakeImage(); image.onerror = () => nativeErrors++;
  manager.setImageSource(image, images[1].url);
  manager.cancel();
  await assert.rejects(manager.whenSettled(), ImageLoadError);
  assert.equal(calls, 0); assert.equal(nativeErrors, 0);
  await manager.retryFailed();
  assert.equal(calls, 1);
  manager.dispose();
});

test('manifest rejects ambiguous IDs and cross-origin managed URLs', () => {
  const { images } = fixture();
  assert.throws(() => createImageLoader([images[0], images[0]], options(() => {})), /unique/);
  assert.throws(() => createImageLoader([{ ...images[0], url: 'https://other.test/x.png' }], options(() => {})), /same-origin/);
});

test('a retry immediately after cancelling active transport cannot be overwritten by the old rejection', async () => {
  const { data, images } = fixture();
  let calls = 0;
  let requested;
  const requestStarted = new Promise(resolve => { requested = resolve; });
  const manager = createImageLoader(images, options(async url => {
    if (++calls === 1) { requested(); return new Promise(() => {}); }
    return new Response(data[assetIndex(url)]);
  }));
  manager.setImageSource(new FakeImage(), images[1].url);
  await requestStarted;
  manager.cancel();
  await manager.retryFailed();
  assert.equal(calls, 2);
  assert.equal(manager.snapshot().readyCount, 1);
  manager.dispose();
});

test('Blob URL creation failure remains reviewable and can retry verified bytes', async () => {
  const { data, images } = fixture();
  let fail = true;
  const opts = options(async url => new Response(data[assetIndex(url)]));
  const createURL = opts.createObjectURL;
  opts.createObjectURL = blob => { if (fail) throw new Error('Blob URL unavailable'); return createURL(blob); };
  const manager = createImageLoader(images, opts);
  manager.setImageSource(new FakeImage(), images[1].url);
  await assert.rejects(manager.whenSettled(), ImageLoadError);
  assert.equal(manager.snapshot().phase, 'failed');
  fail = false;
  await manager.retryFailed();
  assert.equal(manager.snapshot().readyCount, 1);
  manager.dispose();
});
