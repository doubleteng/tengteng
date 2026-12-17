import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { createLoader, PartLoadError } from '../tourltu/campus-loader-core.mjs';

const sha = data => createHash('sha256').update(data).digest('hex');
const bytes = text => new TextEncoder().encode(text);
function fixture(texts = ['part one ', 'part two ', 'part three']) {
  const data = texts.map(bytes);
  return {
    data,
    manifest: {
      version: 40, totalBytes: data.reduce((n, part) => n + part.length, 0),
      bundleSha256: sha(Buffer.concat(data)),
      parts: data.map((part, i) => ({ url: `part-${i}.bin`, bytes: part.length, sha256: sha(part) }))
    }
  };
}
const partIndex = url => Number(new URL(url).pathname.match(/part-(\d+)/)[1]);
function memoryCache() {
  const entries = new Map();
  const cache = {
    async match(key) { return entries.get(key)?.clone(); },
    async put(key, response) { entries.set(key, new Response(await response.arrayBuffer())); },
    async delete(key) { return entries.delete(key); }
  };
  return { entries, cache, open: async () => cache };
}
function loaderOptions(fetch, extra = {}) {
  return { fetch, cacheStorage: null, baseURL: 'https://example.test/tourltu/', retryBaseMs: 0, ...extra };
}

test('assembles the original byte order despite out-of-order responses and runs once', async () => {
  const { data, manifest } = fixture();
  const calls = [];
  const loader = createLoader(manifest, loaderOptions(async url => {
    const i = partIndex(url); calls.push(i);
    await new Promise(resolve => setTimeout(resolve, (2 - i) * 5));
    return new Response(data[i]);
  }));
  const first = loader.load();
  assert.equal(first, loader.load());
  const result = await first;
  assert.equal(await result.blob.text(), 'part one part two part three');
  assert.equal((await loader.load()).blob, result.blob);
  assert.equal(loader.snapshot().phase, 'ready');
  assert.equal(loader.snapshot().verifiedBytes, manifest.totalBytes);
  assert.equal(calls.length, 3);
});

test('bounded concurrency limits requests', async () => {
  const { data, manifest } = fixture(Array.from({ length: 7 }, (_, i) => String(i)));
  let active = 0, maximum = 0;
  const loader = createLoader(manifest, loaderOptions(async url => {
    active++; maximum = Math.max(maximum, active);
    await new Promise(resolve => setTimeout(resolve, 5));
    active--; return new Response(data[partIndex(url)]);
  }, { concurrency: 2 }));
  await loader.load();
  assert.equal(maximum, 2);
});

test('retries only a failing file and exposes byte progress within a file', async () => {
  const { data, manifest } = fixture(['12345678', 'ab']);
  const counts = [0, 0], progress = [];
  const loader = createLoader(manifest, loaderOptions(async url => {
    const i = partIndex(url); counts[i]++;
    if (i === 0 && counts[i] === 1) return new Response('unavailable', { status: 503 });
    let step = 0;
    return new Response(new ReadableStream({
      pull(controller) {
        if (step === 0) controller.enqueue(data[i].slice(0, 1));
        else if (step === 1) controller.enqueue(data[i].slice(1));
        else controller.close();
        step++;
      }
    }));
  }, { onProgress: value => progress.push(value) }));
  await loader.load();
  assert.deepEqual(counts, [2, 1]);
  assert.ok(progress.some(state => state.parts[0].loaded === 1));
  assert.ok(progress.some(state => state.parts[0].status === 'retrying'));
  assert.equal(loader.snapshot().networkBytes, 10);
});

test('a permanent failure waits for siblings; manual retry retains all successful files', async () => {
  const { data, manifest } = fixture();
  let recovered = false;
  const counts = [0, 0, 0], progress = [];
  const loader = createLoader(manifest, loaderOptions(async url => {
    const i = partIndex(url); counts[i]++;
    if (i === 1 && !recovered) return new Response('', { status: 503 });
    await new Promise(resolve => setTimeout(resolve, i === 2 ? 10 : 0));
    return new Response(data[i]);
  }, { maxAttempts: 2, onProgress: state => progress.push(state) }));
  await assert.rejects(loader.load(), error => error instanceof PartLoadError && error.failedIndexes[0] === 1);
  assert.equal(loader.snapshot().phase, 'failed');
  assert.equal(loader.snapshot().parts[2].status, 'ready');
  assert.equal(progress.at(-1).phase, 'failed');
  recovered = true;
  await loader.retryFailed();
  assert.deepEqual(counts, [1, 3, 1]);
});

test('truncated and same-length corrupted responses are rejected before execution', async () => {
  const { data, manifest } = fixture(['123456']);
  for (const body of [data[0].slice(0, 2), bytes('654321')]) {
    const loader = createLoader(manifest, loaderOptions(async () => new Response(body), { maxAttempts: 1 }));
    await assert.rejects(loader.load(), PartLoadError);
    assert.equal(loader.snapshot().verifiedBytes, 0);
    assert.equal(loader.snapshot().receivedBytes, 0);
  }
});

test('retryFailed(indexes) retries one chosen file without touching ready or other failed files', async () => {
  const { data, manifest } = fixture();
  const recovered = new Set([0]);
  const counts = [0, 0, 0];
  const loader = createLoader(manifest, loaderOptions(async url => {
    const index = partIndex(url); counts[index]++;
    return recovered.has(index) ? new Response(data[index]) : new Response('', { status: 503 });
  }, { maxAttempts: 1 }));
  await assert.rejects(loader.load(), PartLoadError);
  recovered.add(1);
  await assert.rejects(loader.retryFailed([0, 1]), error => error instanceof PartLoadError && assert.deepEqual(error.failedIndexes, [2]) === undefined);
  assert.deepEqual(counts, [1, 2, 1]);
  recovered.add(2);
  await loader.retryFailed([2]);
  assert.deepEqual(counts, [1, 2, 2]);
});

test('retries discard current progress while networkBytes includes discarded transfer', async () => {
  const { data, manifest } = fixture(['123456']);
  let count = 0;
  const progress = [];
  const loader = createLoader(manifest, loaderOptions(async () => new Response(++count === 1 ? data[0].slice(0, 3) : data[0]), {
    onProgress: value => progress.push(value)
  }));
  await loader.load();
  assert.equal(loader.snapshot().receivedBytes, 6);
  assert.equal(loader.snapshot().networkBytes, 9);
  assert.ok(progress.some(state => state.parts[0].status === 'retrying' && state.receivedBytes === 0));
  assert.ok(progress.every(state => state.receivedBytes <= state.totalBytes));
});

test('validated persistent cache removes all shard fetches on a warm visit', async () => {
  const { data, manifest } = fixture();
  const cacheStorage = memoryCache();
  let calls = 0;
  const options = loaderOptions(async url => { calls++; return new Response(data[partIndex(url)]); }, { cacheStorage });
  const cold = createLoader(manifest, options);
  await cold.load(); await cold.whenCacheSettled();
  assert.equal(calls, 3);
  const warm = createLoader(manifest, options);
  await warm.load();
  assert.equal(calls, 3);
  assert.equal(warm.snapshot().cachedBytes, manifest.totalBytes);
  assert.equal(warm.snapshot().networkBytes, 0);
});

test('corrupted cache is discarded, only that file is downloaded again', async () => {
  const { data, manifest } = fixture();
  const cacheStorage = memoryCache();
  const calls = [0, 0, 0];
  const options = loaderOptions(async url => { const i = partIndex(url); calls[i]++; return new Response(data[i]); }, { cacheStorage });
  const cold = createLoader(manifest, options);
  await cold.load(); await cold.whenCacheSettled();
  cacheStorage.entries.set(`https://example.test/__ltu-campus-cache__/sha256-${manifest.parts[1].sha256}`, new Response(bytes('corrupt!!')));
  const warm = createLoader(manifest, options);
  await warm.load();
  assert.deepEqual(calls, [1, 2, 1]);
  assert.ok(warm.snapshot().warnings.some(message => message.includes('invalid cached')));
});

test('cache denial and quota errors do not prevent startup', async () => {
  const { data, manifest } = fixture();
  for (const cacheStorage of [
    { open: async () => { throw new Error('SecurityError'); } },
    { open: async () => ({ match: async () => undefined, put: async () => { throw new Error('QuotaExceededError'); } }) }
  ]) {
    const loader = createLoader(manifest, loaderOptions(async url => new Response(data[partIndex(url)]), { cacheStorage }));
    await loader.load(); await loader.whenCacheSettled();
    assert.equal(loader.snapshot().phase, 'ready');
    assert.ok(loader.snapshot().warnings.length);
  }
});

test('a new manifest at the same URLs reuses only identical content hashes', async () => {
  const original = fixture();
  const updated = fixture(['part one ', 'updated part two ', 'part three']);
  const cacheStorage = memoryCache();
  const calls = [0, 0, 0];
  let current = original;
  const options = loaderOptions(async url => {
    const index = partIndex(url); calls[index]++;
    return new Response(current.data[index]);
  }, { cacheStorage });
  const cold = createLoader(current.manifest, options);
  await cold.load(); await cold.whenCacheSettled();
  current = updated;
  const next = createLoader(current.manifest, options);
  assert.equal(await (await next.load()).blob.text(), 'part one updated part two part three');
  assert.deepEqual(calls, [1, 2, 1]);
});

test('gzip transport is lossless, verifies raw bytes, and reports compressed download totals', async () => {
  const { data, manifest } = fixture(['const campus = "' + 'x'.repeat(2000) + '";']);
  const compressed = new Uint8Array(gzipSync(data[0]));
  manifest.parts[0].gzip = { url: 'part-0.gz', bytes: compressed.length, sha256: sha(compressed) };
  const loader = createLoader(manifest, loaderOptions(async url => { assert.match(url, /\.gz$/); return new Response(compressed); }));
  const result = await loader.load();
  assert.equal(sha(new Uint8Array(await result.blob.arrayBuffer())), manifest.bundleSha256);
  assert.equal(loader.snapshot().totalBytes, compressed.length);
  assert.equal(loader.snapshot().decodedBytes, data[0].length);
});

test('unsupported gzip uses unchanged original shards', async () => {
  const { data, manifest } = fixture(['original JS bytes']);
  const compressed = gzipSync(data[0]);
  manifest.parts[0].gzip = { url: 'part-0.gz', bytes: compressed.length, sha256: sha(compressed) };
  const loader = createLoader(manifest, loaderOptions(async url => { assert.match(url, /\.bin$/); return new Response(data[0]); }, { allowGzip: false }));
  await loader.load();
  assert.equal(loader.snapshot().totalBytes, data[0].length);
});

test('header and body stalls time out independently and can be retried', async () => {
  const { data, manifest } = fixture(['abc']);
  for (const stall of ['headers', 'body']) {
    let count = 0;
    const loader = createLoader(manifest, loaderOptions(async () => {
      if (++count > 1) return new Response(data[0]);
      if (stall === 'headers') return new Promise(() => {});
      return new Response(new ReadableStream({ start(controller) { controller.enqueue(bytes('a')); } }));
    }, { timeoutMs: 25, maxAttempts: 2 }));
    await loader.load();
    assert.equal(count, 2);
  }
});

test('cancel stops a stalled request; retry resumes missing files', async () => {
  const { data, manifest } = fixture(['abc']);
  let count = 0;
  const loader = createLoader(manifest, loaderOptions(async () => {
    if (++count > 1) return new Response(data[0]);
    return new Promise(() => {});
  }));
  const promise = loader.load();
  setTimeout(() => loader.cancel(), 10);
  await assert.rejects(promise, { name: 'AbortError' });
  assert.equal(loader.snapshot().phase, 'cancelled');
  await loader.retryFailed();
  assert.equal(loader.snapshot().phase, 'ready');
});

test('an immediate cancel prevents queued network requests', async () => {
  const { manifest } = fixture();
  let calls = 0;
  const loader = createLoader(manifest, loaderOptions(async () => { calls++; return new Response(); }));
  const promise = loader.load();
  loader.cancel();
  await assert.rejects(promise, { name: 'AbortError' });
  assert.equal(calls, 0);
});

test('a stalled stream cancellation cannot defeat the inactivity timeout', async () => {
  const { data, manifest } = fixture(['abc']);
  let count = 0;
  const loader = createLoader(manifest, loaderOptions(async () => {
    if (++count > 1) return new Response(data[0]);
    return new Response(new ReadableStream({ cancel() { return new Promise(() => {}); } }));
  }, { timeoutMs: 25, maxAttempts: 2 }));
  await loader.load();
  assert.equal(count, 2);
});

test('Retry-After is honored by the independent retry scheduler', async () => {
  const { data, manifest } = fixture(['abc']);
  let count = 0;
  const delays = [];
  const loader = createLoader(manifest, loaderOptions(async () => {
    return ++count === 1 ? new Response('', { status: 429, headers: { 'Retry-After': '2' } }) : new Response(data[0]);
  }, { sleep: async ms => { delays.push(ms); } }));
  await loader.load();
  assert.deepEqual(delays, [2000]);
});

test('a wrong complete bundle hash never produces executable output', async () => {
  const { data, manifest } = fixture();
  manifest.bundleSha256 = '0'.repeat(64);
  const loader = createLoader(manifest, loaderOptions(async url => new Response(data[partIndex(url)])));
  await assert.rejects(loader.load(), /checksum/);
  assert.equal(loader.snapshot().phase, 'failed');
});

test('invalid manifest is rejected before making requests', () => {
  const { manifest } = fixture();
  manifest.totalBytes++;
  assert.throws(() => createLoader(manifest, loaderOptions(() => { throw new Error('must not fetch'); })), /bundle size/);
});
