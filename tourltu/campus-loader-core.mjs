/** Lossless, independently retryable transport for the campus application's byte shards.
 * This module never evaluates code. The caller owns the script and scene-ready lifecycle.
 */

export class PartLoadError extends Error {
  constructor(failedIndexes, message = 'Some campus files could not be loaded.') {
    super(message);
    this.name = 'PartLoadError';
    this.failedIndexes = failedIndexes;
  }
}

const abortError = () => new DOMException('Campus loading was cancelled.', 'AbortError');
const errorText = error => error instanceof Error ? error.message : String(error);
const hex = buffer => Array.from(new Uint8Array(buffer), n => n.toString(16).padStart(2, '0')).join('');

function abortableDelay(ms, signal) {
  if (signal.aborted) return Promise.reject(abortError());
  return new Promise((resolve, reject) => {
    const abort = () => { clearTimeout(timer); reject(abortError()); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, ms);
    signal.addEventListener('abort', abort, { once: true });
  });
}

function bounded(promise, ms) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Cache operation timed out.')), ms); })
  ]).finally(() => clearTimeout(timer));
}

function validateManifest(manifest) {
  if (!manifest || !Array.isArray(manifest.parts) || !manifest.parts.length) {
    throw new TypeError('The campus manifest contains no files.');
  }
  const check = resource => {
    if (!resource || typeof resource.url !== 'string' || !resource.url ||
        !Number.isSafeInteger(resource.bytes) || resource.bytes <= 0 ||
        !/^[a-f0-9]{64}$/i.test(resource.sha256 || '')) {
      throw new TypeError('Every campus file needs a URL, exact byte length and SHA-256.');
    }
  };
  manifest.parts.forEach(part => { check(part); if (part.gzip) check(part.gzip); });
  if (manifest.parts.reduce((n, part) => n + part.bytes, 0) !== manifest.totalBytes ||
      !/^[a-f0-9]{64}$/i.test(manifest.bundleSha256 || '')) {
    throw new TypeError('The campus bundle size or checksum is invalid.');
  }
}

/**
 * Options permit deterministic testing without modifying browser globals.
 * onProgress(snapshot) is observational; its exceptions cannot stop loading.
 * cacheStorage:null disables Cache Storage. HTTP caching still uses fetch's defaults.
 */
export function createLoader(manifest, options = {}) {
  validateManifest(manifest);
  const fetcher = options.fetch || globalThis.fetch?.bind(globalThis);
  const cryptoAPI = options.crypto || globalThis.crypto;
  const digest = options.digest || (async bytes => hex(await cryptoAPI.subtle.digest('SHA-256', bytes)));
  if (!fetcher || (!options.digest && !cryptoAPI?.subtle)) {
    throw new Error('Campus Walk needs HTTPS or localhost with Fetch and Web Crypto support.');
  }
  const now = options.now || (() => performance.now());
  const sleep = options.sleep || abortableDelay;
  const random = options.random || Math.random;
  const baseURL = options.baseURL || globalThis.document?.baseURI || globalThis.location?.href || 'http://localhost/';
  const concurrency = Math.max(1, Math.min(8, Math.trunc(options.concurrency ?? 4)));
  const maxAttempts = Math.max(1, Math.trunc(options.maxAttempts ?? 3));
  const timeoutMs = Math.max(1, options.timeoutMs ?? 15000);
  const cacheTimeoutMs = Math.max(1, options.cacheTimeoutMs ?? 1500);
  const retryBaseMs = Math.max(0, options.retryBaseMs ?? 500);
  const cacheStorage = Object.hasOwn(options, 'cacheStorage') ? options.cacheStorage : globalThis.caches;
  const Decompressor = options.DecompressionStream || globalThis.DecompressionStream;
  let gzipSupported = options.allowGzip !== false && (Boolean(options.decompress) || Boolean(Decompressor));
  if (gzipSupported && !options.decompress) {
    try { new Decompressor('gzip'); } catch { gzipSupported = false; }
  }
  const decompress = options.decompress || (async bytes => new Uint8Array(await new Response(
    new Blob([bytes]).stream().pipeThrough(new Decompressor('gzip'))
  ).arrayBuffer()));

  const parts = manifest.parts.map((part, index) => ({
    index, raw: part, resource: gzipSupported && part.gzip ? part.gzip : part,
    compressed: Boolean(gzipSupported && part.gzip), status: 'queued', attempt: 0,
    attemptsTotal: 0, loaded: 0, data: null, error: null, source: null, durationMs: 0
  }));
  const totalBytes = parts.reduce((n, part) => n + part.resource.bytes, 0);
  const warnings = new Set();
  const controllers = new Set();
  const pendingWrites = new Set();
  const timings = { startedAt: null, finishedAt: null, cacheReadMs: 0, verificationMs: 0, decompressionMs: 0, bundleMs: 0 };
  let phase = 'idle', activeRun = null, result = null, runController = null;
  let networkBytes = 0, cache = null, cachePromise = null;
  let cacheState = cacheStorage ? 'pending' : 'unavailable';

  function snapshot() {
    return {
      version: manifest.version, phase, totalBytes, decodedBytes: manifest.totalBytes,
      receivedBytes: parts.reduce((n, part) => n + part.loaded, 0),
      verifiedBytes: parts.reduce((n, part) => n + (part.status === 'ready' ? part.resource.bytes : 0), 0),
      networkBytes,
      cachedBytes: parts.reduce((n, part) => n + (part.status === 'ready' && part.source === 'cache' ? part.resource.bytes : 0), 0),
      cacheState, warnings: [...warnings], timings: { ...timings },
      parts: parts.map(part => ({
        index: part.index, url: part.resource.url, bytes: part.resource.bytes,
        decodedBytes: part.raw.bytes, compressed: part.compressed, status: part.status,
        attempt: part.attempt, attemptsTotal: part.attemptsTotal, loaded: part.loaded,
        source: part.source, error: part.error, durationMs: part.durationMs
      }))
    };
  }
  function emit() { try { options.onProgress?.(snapshot()); } catch { /* Observers do not own transport. */ } }
  function warn(message) { warnings.add(message); emit(); }
  function checkCancelled(signal) { if (signal.aborted) throw abortError(); }
  const cacheKey = part => new URL('/__ltu-campus-cache__/sha256-' + part.resource.sha256, baseURL).href;

  async function getCache() {
    if (!cacheStorage) return null;
    if (!cachePromise) {
      cachePromise = bounded(Promise.resolve().then(() => cacheStorage.open('ltu-campus-parts-v1')), cacheTimeoutMs)
        .then(value => { cache = value; cacheState = 'available'; return value; })
        .catch(() => { cacheState = 'unavailable'; warn('Persistent cache unavailable; loading continues.'); return null; });
    }
    return cachePromise;
  }

  async function verify(bytes, expected) {
    const started = now();
    try {
      if (bytes.byteLength !== expected.bytes) throw new Error(`Incomplete file: expected ${expected.bytes} bytes, received ${bytes.byteLength}.`);
      if ((await digest(bytes)).toLowerCase() !== expected.sha256.toLowerCase()) throw new Error('File checksum did not match.');
    } finally { timings.verificationMs += now() - started; }
  }

  async function decode(part, bytes) {
    await verify(bytes, part.resource);
    if (!part.compressed) return bytes;
    const started = now();
    let raw;
    try { raw = await decompress(bytes); }
    finally { timings.decompressionMs += now() - started; }
    await verify(raw, part.raw);
    return raw;
  }

  async function deleteCached(part) {
    try { await bounded(cache.delete(cacheKey(part)), cacheTimeoutMs); }
    catch { warn('A cached file could not be removed; network loading continues.'); }
  }

  async function readCached(part, signal) {
    const store = await getCache();
    checkCancelled(signal);
    if (!store) return null;
    const started = now();
    let response;
    try { response = await bounded(store.match(cacheKey(part)), cacheTimeoutMs); }
    catch { warn('A cached file could not be read; network loading continues.'); return null; }
    if (!response) return null;
    try {
      const bytes = new Uint8Array(await bounded(response.arrayBuffer(), cacheTimeoutMs));
      checkCancelled(signal);
      const raw = await decode(part, bytes);
      checkCancelled(signal);
      return raw;
    } catch (error) {
      if (signal.aborted) throw error;
      await deleteCached(part);
      warn('An invalid cached file was discarded and will be downloaded again.');
      return null;
    } finally { timings.cacheReadMs += now() - started; }
  }

  function writeCached(part, bytes) {
    if (!cache) return;
    const promise = bounded(Promise.resolve().then(() => cache.put(cacheKey(part), new Response(bytes, {
      headers: { 'Content-Type': 'application/octet-stream', 'X-Campus-SHA256': part.resource.sha256 }
    }))), cacheTimeoutMs).catch(() => warn('A campus file could not be cached; this visit continues.'));
    pendingWrites.add(promise);
    promise.finally(() => pendingWrites.delete(promise));
  }

  async function download(part, signal, bypassHTTP) {
    checkCancelled(signal);
    const controller = new AbortController();
    controllers.add(controller);
    let timer, timedOut = false, reader, rejectInterrupted;
    const interrupted = new Promise((_, reject) => { rejectInterrupted = reject; });
    const cancel = () => { controller.abort(); rejectInterrupted(abortError()); };
    signal.addEventListener('abort', cancel, { once: true });
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
        rejectInterrupted(new Error(`No data received for ${timeoutMs} ms.`));
      }, timeoutMs);
    };
    const wait = promise => Promise.race([promise, interrupted]);
    const chunks = [];
    let received = 0;
    arm();
    try {
      const response = await wait(fetcher(new URL(part.resource.url, baseURL).href, {
        signal: controller.signal, cache: bypassHTTP ? 'reload' : 'default', credentials: 'same-origin'
      }));
      if (!response.ok) {
        const error = new Error(`HTTP ${response.status} while loading campus file ${part.index + 1}.`);
        const retryAfter = response.headers?.get('Retry-After');
        if (retryAfter) {
          const seconds = Number(retryAfter);
          error.retryAfterMs = Math.min(30000, Math.max(0, Number.isFinite(seconds) ? seconds * 1000 : Date.parse(retryAfter) - Date.now()));
        }
        throw error;
      }
      // Content-Length may describe HTTP-compressed bytes. The manifest describes
      // the fetch body after HTTP decoding, and is the authoritative progress total.
      const accept = chunk => {
        networkBytes += chunk.byteLength;
        received += chunk.byteLength;
        if (received > part.resource.bytes) throw new Error('Campus file is larger than its manifest entry.');
        chunks.push(chunk);
        part.loaded = received;
        arm();
        emit();
      };
      if (response.body?.getReader) {
        reader = response.body.getReader();
        for (;;) {
          const chunk = await wait(reader.read());
          if (chunk.done) break;
          if (chunk.value.byteLength) accept(chunk.value);
        }
      } else {
        accept(new Uint8Array(await wait(response.arrayBuffer())));
      }
      clearTimeout(timer);
      checkCancelled(signal);
      const bytes = new Uint8Array(received);
      let offset = 0;
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
      return bytes;
    } catch (error) {
      if (signal.aborted) throw abortError();
      if (timedOut) throw new Error(`No data received for ${timeoutMs} ms.`);
      throw error;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', cancel);
      controllers.delete(controller);
      controller.abort();
      // A stalled source may also stall cancel(). Do not let cleanup undo the
      // inactivity deadline; native fetch is aborted above and the rejection is observed.
      if (reader) { try { Promise.resolve(reader.cancel()).catch(() => {}); } catch { /* Already closed. */ } }
    }
  }

  async function loadPart(part, signal) {
    const started = now();
    part.status = 'checking-cache'; part.error = null; part.loaded = 0; part.attempt = 0;
    emit();
    try {
      const cached = await readCached(part, signal);
      if (cached) {
        part.data = cached; part.source = 'cache'; part.loaded = part.resource.bytes; part.status = 'ready';
        return;
      }
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        checkCancelled(signal);
        part.attempt = attempt; part.attemptsTotal++; part.loaded = 0;
        part.status = 'downloading'; part.error = null; emit();
        try {
          const bytes = await download(part, signal, part.attemptsTotal > 1);
          part.status = 'verifying'; emit();
          const raw = await decode(part, bytes);
          checkCancelled(signal);
          part.data = raw; part.source = 'network'; part.status = 'ready'; part.loaded = part.resource.bytes;
          writeCached(part, bytes);
          return;
        } catch (error) {
          part.loaded = 0;
          if (signal.aborted) throw abortError();
          part.error = errorText(error);
          if (attempt === maxAttempts) { part.status = 'failed'; return; }
          part.status = 'retrying'; emit();
          const backoff = retryBaseMs * 2 ** (attempt - 1) * (0.75 + random() * 0.5);
          await sleep(Math.max(backoff, error.retryAfterMs || 0), signal);
        }
      }
    } catch (error) {
      part.loaded = 0; part.error = errorText(error);
      part.status = signal.aborted ? 'cancelled' : 'failed';
    } finally { part.durationMs += now() - started; emit(); }
  }

  async function run(indexes) {
    if (result) return result;
    phase = 'loading';
    const signal = runController.signal;
    if (timings.startedAt === null) timings.startedAt = now();
    timings.finishedAt = null;
    const selected = indexes ? new Set(indexes) : null;
    const pending = parts.filter(part => part.status !== 'ready' && (!selected || selected.has(part.index)));
    pending.forEach(part => { part.status = 'queued'; part.error = null; part.loaded = 0; });
    emit();
    let next = 0;
    const worker = async () => {
      while (next < pending.length && !signal.aborted) await loadPart(pending[next++], signal);
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, pending.length) }, worker));
    if (signal.aborted) {
      phase = 'cancelled'; emit(); throw abortError();
    }
    const failedIndexes = parts.filter(part => part.status !== 'ready').map(part => part.index);
    if (failedIndexes.length) {
      phase = 'failed'; timings.finishedAt = now(); emit(); throw new PartLoadError(failedIndexes);
    }
    const started = now();
    const blob = new Blob(parts.map(part => part.data), { type: 'text/javascript' });
    try {
      await verify(new Uint8Array(await blob.arrayBuffer()), { bytes: manifest.totalBytes, sha256: manifest.bundleSha256 });
      checkCancelled(signal);
    } catch (error) {
      phase = signal.aborted ? 'cancelled' : 'failed';
      // Keep verified parts for a retry; a manifest/bundle-order problem must
      // never execute an unchecked application or erase the user's valid cache.
      emit(); throw error;
    } finally { timings.bundleMs += now() - started; }
    parts.forEach(part => { part.data = null; });
    phase = 'ready'; timings.finishedAt = now();
    result = { blob, metrics: snapshot() };
    emit();
    return result;
  }

  function start(indexes) {
    if (result) return Promise.resolve(result);
    if (indexes && (!Array.isArray(indexes) || indexes.some(index => !Number.isInteger(index) || index < 0 || index >= parts.length))) {
      return Promise.reject(new TypeError('Retry indexes must identify existing campus files.'));
    }
    // Queue the run after activeRun is set, so even a progress observer that
    // immediately calls load() shares the existing operation.
    if (!activeRun) {
      runController = new AbortController();
      activeRun = Promise.resolve().then(() => run(indexes)).finally(() => { activeRun = null; });
    }
    return activeRun;
  }
  function cancel() {
    if (!runController || phase === 'ready') return;
    runController.abort();
    for (const controller of controllers) controller.abort();
  }
  return {
    load: () => start(), retryFailed: indexes => start(indexes), snapshot, cancel,
    whenCacheSettled: () => Promise.allSettled([...pendingWrites])
  };
}
