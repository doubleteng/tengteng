import { createLoader } from './campus-loader-core.mjs';

export class ImageLoadError extends Error {
  constructor(failedIds, message = 'Some campus images could not be loaded.') {
    super(message);
    this.name = 'ImageLoadError';
    this.failedIds = failedIds;
  }
}

/**
 * Verified image transport with the application's existing native Image callbacks.
 * Only URLs in this manifest are intercepted. Other image sources pass through.
 * A failed transport does not set img.src, so retry can finish that same Image.
 */
export function createImageLoader(images, options = {}) {
  if (!Array.isArray(images)) throw new TypeError('The campus image manifest must be an array.');
  const baseURL = options.baseURL || globalThis.document?.baseURI || globalThis.location?.href || 'http://localhost/';
  const origin = new URL(baseURL).origin;
  const concurrency = Math.max(1, Math.min(8, Math.trunc(options.concurrency ?? 4)));
  const decodeTimeoutMs = Math.max(1, options.decodeTimeoutMs ?? 30000);
  const createObjectURL = options.createObjectURL || (blob => URL.createObjectURL(blob));
  const revokeObjectURL = options.revokeObjectURL || (url => URL.revokeObjectURL(url));
  const lifecycle = options.lifecycleTarget || globalThis.window;
  const byID = new Map(), byURL = new Map(), bindings = new WeakMap(), objectURLs = new Set();
  const queue = [], waiters = new Set();
  let active = 0, scheduled = false, disposed = false, overviewURL = null;

  for (const asset of images) {
    if (!asset || typeof asset.id !== 'string' || !asset.id || !Number.isSafeInteger(asset.bytes) || asset.bytes <= 0 ||
        !/^[a-f0-9]{64}$/i.test(asset.sha256 || '') || typeof asset.url !== 'string' || !/^image\//.test(asset.mime || '')) {
      throw new TypeError('Every campus image needs an ID, URL, MIME type, exact byte length and SHA-256.');
    }
    const url = new URL(asset.url, baseURL).href;
    if (new URL(url).origin !== origin || byID.has(asset.id) || byURL.has(url)) {
      throw new TypeError('Campus image URLs must be unique, same-origin manifest entries.');
    }
    const record = {
      asset, url, requested: false, state: 'idle', core: null, progress: null,
      blob: null, objectURL: null, error: null, targets: new Set(),
      transportPromise: null, resolveTransport: null, rejectTransport: null,
      token: null, activeTransfer: false
    };
    byID.set(asset.id, record); byURL.set(url, record);
  }
  const overview = images.find(asset => asset.role === 'overview');

  function status(record) {
    if (['failed', 'cancelled'].includes(record.state)) return record.state;
    if (!record.blob) return record.state;
    if ([...record.targets].some(target => target.state === 'failed')) return 'failed';
    if ([...record.targets].some(target => target.state === 'cancelled')) return 'cancelled';
    if ([...record.targets].some(target => target.state !== 'ready')) return 'decoding';
    return 'ready';
  }

  function snapshot() {
    const requested = [...byID.values()].filter(record => record.requested);
    const parts = requested.map(record => {
      const progress = record.progress;
      return {
        id: record.asset.id, url: record.asset.url, role: record.asset.role, bytes: record.asset.bytes,
        status: status(record), source: progress?.parts[0]?.source || null,
        loaded: progress?.receivedBytes || 0, verifiedBytes: progress?.verifiedBytes || 0,
        networkBytes: progress?.networkBytes || 0, cachedBytes: progress?.cachedBytes || 0,
        attempt: progress?.parts[0]?.attempt || 0,
        error: record.error, targets: record.targets.size,
        readyTargets: [...record.targets].filter(target => target.state === 'ready').length
      };
    });
    const pending = parts.some(part => !['ready', 'failed', 'cancelled'].includes(part.status));
    const failed = parts.filter(part => ['failed', 'cancelled'].includes(part.status));
    const warnings = [...new Set(requested.flatMap(record => record.progress?.warnings || []))];
    return {
      phase: disposed ? 'disposed' : !parts.length ? 'idle' : pending ? 'loading' : failed.length ? 'failed' : 'ready',
      requestedCount: parts.length, readyCount: parts.filter(part => part.status === 'ready').length,
      totalBytes: parts.reduce((sum, part) => sum + part.bytes, 0),
      receivedBytes: parts.reduce((sum, part) => sum + part.loaded, 0),
      verifiedBytes: parts.reduce((sum, part) => sum + part.verifiedBytes, 0),
      networkBytes: parts.reduce((sum, part) => sum + part.networkBytes, 0),
      cachedBytes: parts.reduce((sum, part) => sum + part.cachedBytes, 0),
      warnings, parts
    };
  }

  function settleWaiters() {
    if (!waiters.size) return;
    const state = snapshot();
    if (state.phase === 'loading') return;
    const failedIds = state.parts.filter(part => ['failed', 'cancelled'].includes(part.status)).map(part => part.id);
    for (const waiter of waiters) {
      if (disposed || failedIds.length) waiter.reject(new ImageLoadError(failedIds, disposed ? 'Campus image loading was disposed.' : undefined));
      else waiter.resolve(state);
    }
    waiters.clear();
  }

  function emit() {
    try { options.onProgress?.(snapshot()); } catch { /* Progress observers cannot stop native image loading. */ }
    settleWaiters();
  }

  function whenSettled() {
    return new Promise((resolve, reject) => { waiters.add({ resolve, reject }); settleWaiters(); });
  }

  function cleanupTarget(target) {
    clearTimeout(target.timer);
    target.image.removeEventListener('load', target.onLoad);
    target.image.removeEventListener('error', target.onError, true);
  }

  function assignTarget(record, target) {
    cleanupTarget(target);
    target.state = 'decoding';
    target.onLoad = () => {
      if (bindings.get(target.image) !== target) return;
      cleanupTarget(target); target.state = 'ready';
      if (![...record.targets].some(item => item.state === 'failed')) record.error = null;
      emit();
    };
    target.onError = event => {
      if (bindings.get(target.image) !== target) return;
      // Three.js removes its own load callback when its native error handler
      // runs. Catch a managed-image decode error first and preserve that callback
      // so an independent retry can still finish the original Texture.
      event?.stopImmediatePropagation?.();
      cleanupTarget(target); target.state = 'failed';
      record.error = 'The verified image could not be decoded. Retry this image.';
      emit();
    };
    target.image.addEventListener('load', target.onLoad);
    target.image.addEventListener('error', target.onError, true);
    target.timer = setTimeout(target.onError, decodeTimeoutMs);
    try {
      target.image.src = record.objectURL;
      // Native load remains responsible for the application's existing callback.
      // This handles an already completed cached image without dispatching fake events.
      queueMicrotask(() => {
        if (target.state === 'decoding' && target.image.complete && target.image.naturalWidth > 0) target.onLoad();
      });
    } catch { target.onError(); }
  }

  function createImageURL(record) {
    const blob = record.blob.type === record.asset.mime ? record.blob : new Blob([record.blob], { type: record.asset.mime });
    record.objectURL = createObjectURL(blob);
    objectURLs.add(record.objectURL);
    if (record.asset.role === 'overview') overviewURL = record.objectURL;
  }

  function schedule() {
    if (scheduled || disposed) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      while (active < concurrency && queue.length && !disposed) {
        const runnable = queue.findIndex(record => !record.activeTransfer);
        if (runnable < 0) break;
        const [record] = queue.splice(runnable, 1);
        if (record.state !== 'queued') continue;
        active++;
        transfer(record).finally(() => { active--; schedule(); });
      }
    });
  }

  function enqueue(record) {
    if (disposed) throw new Error('Campus image loading was disposed.');
    if (['queued', 'loading'].includes(record.state)) return;
    record.requested = true; record.state = 'queued'; record.error = null;
    record.token = Symbol('image transfer');
    record.transportPromise = new Promise((resolve, reject) => { record.resolveTransport = resolve; record.rejectTransport = reject; });
    // setImageSource intentionally returns synchronously. Observe a failed
    // transport even when nobody is awaiting prepareOverview/whenSettled.
    record.transportPromise.catch(() => {});
    queue.push(record); emit(); schedule();
  }

  async function transfer(record) {
    record.state = 'loading'; record.activeTransfer = true;
    const token = record.token, resolve = record.resolveTransport, reject = record.rejectTransport;
    try {
      if (!record.core) {
        record.core = createLoader({
          version: 'image-' + record.asset.id, totalBytes: record.asset.bytes,
          bundleSha256: record.asset.sha256,
          parts: [{ url: record.asset.url, bytes: record.asset.bytes, sha256: record.asset.sha256 }]
        }, {
          ...options, baseURL, concurrency: 1,
          onProgress: progress => { record.progress = progress; emit(); }
        });
      }
      const { blob } = await record.core.load();
      if (disposed || token !== record.token || record.state === 'cancelled') return;
      record.blob = blob; record.state = 'verified'; record.error = null;
      createImageURL(record);
      for (const target of record.targets) if (target.state !== 'ready') assignTarget(record, target);
      resolve(record.objectURL);
    } catch (error) {
      if (token !== record.token) return;
      record.state = record.state === 'cancelled' ? 'cancelled' : 'failed';
      record.error = record.progress?.parts[0]?.error || (error instanceof Error ? error.message : String(error));
      reject?.(new ImageLoadError([record.asset.id], record.error));
    } finally { record.activeTransfer = false; emit(); }
  }

  function detachPrevious(image) {
    const previous = bindings.get(image);
    if (!previous) return;
    cleanupTarget(previous); previous.record.targets.delete(previous); bindings.delete(image);
  }

  function setImageSource(image, url) {
    if (disposed) throw new Error('Campus image loading was disposed.');
    let record;
    try { record = byURL.get(new URL(String(url), baseURL).href); } catch { /* Preserve native URL handling. */ }
    const previous = bindings.get(image);
    if (record && previous?.record === record) return;
    detachPrevious(image);
    if (!record) { image.src = url; emit(); return; }
    const target = {
      image, record, state: 'waiting', timer: null,
      onLoad: () => {}, onError: () => {}
    };
    record.targets.add(target); bindings.set(image, target); record.requested = true;
    if (record.blob) assignTarget(record, target);
    else if (record.state === 'idle') enqueue(record);
    emit();
  }

  async function prepareOverview() {
    if (disposed) throw new Error('Campus image loading was disposed.');
    if (!overview) throw new Error('The image manifest has no overview image.');
    const record = byID.get(overview.id);
    if (record.blob) {
      if (!record.objectURL) {
        try { record.state = 'verified'; createImageURL(record); record.error = null; }
        catch (error) { record.state = 'failed'; record.error = error.message; throw error; }
        finally { emit(); }
      }
      return record.objectURL;
    }
    if (['idle', 'failed', 'cancelled'].includes(record.state)) enqueue(record);
    return record.transportPromise;
  }

  function retryFailed(ids) {
    if (disposed) return Promise.reject(new Error('Campus image loading was disposed.'));
    if (ids && (!Array.isArray(ids) || ids.some(id => !byID.has(id)))) {
      return Promise.reject(new TypeError('Retry IDs must identify existing campus images.'));
    }
    const selected = ids ? new Set(ids) : null;
    for (const record of byID.values()) {
      if (!record.requested || (selected && !selected.has(record.asset.id)) || !['failed', 'cancelled'].includes(status(record))) continue;
      record.error = null;
      if (record.blob) {
        // Bytes already passed their exact hash. A fresh Blob URL retries the
        // native decoder without downloading unchanged data again.
        try {
          record.state = 'verified';
          createImageURL(record);
          for (const target of record.targets) if (target.state !== 'ready') assignTarget(record, target);
        } catch (error) {
          record.state = 'failed'; record.error = error instanceof Error ? error.message : String(error);
        }
      } else {
        for (const target of record.targets) if (target.state !== 'ready') target.state = 'waiting';
        enqueue(record);
      }
    }
    emit();
    return whenSettled();
  }

  function cancel() {
    queue.length = 0;
    for (const record of byID.values()) {
      if (!record.requested || status(record) === 'ready') continue;
      record.core?.cancel(); record.state = 'cancelled'; record.error = 'Campus image loading was cancelled.';
      for (const target of record.targets) {
        if (target.state === 'ready') continue;
        cleanupTarget(target); target.state = 'cancelled';
      }
      record.rejectTransport?.(new ImageLoadError([record.asset.id], record.error));
    }
    emit();
  }

  function dispose() {
    if (disposed) return;
    cancel(); disposed = true;
    for (const record of byID.values()) for (const target of record.targets) cleanupTarget(target);
    for (const url of objectURLs) revokeObjectURL(url);
    objectURLs.clear(); lifecycle?.removeEventListener('pagehide', pagehide); emit();
  }
  const pagehide = event => { if (!event.persisted) dispose(); };
  lifecycle?.addEventListener('pagehide', pagehide);

  return {
    prepareOverview, setImageSource, retryFailed, snapshot, whenSettled, cancel, dispose,
    whenCacheSettled: () => Promise.allSettled([...byID.values()].filter(record => record.core).map(record => record.core.whenCacheSettled())),
    get overviewURL() { return overviewURL; }
  };
}
