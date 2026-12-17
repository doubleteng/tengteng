import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

const defaultRoot = fileURLToPath(new URL('../', import.meta.url));
export const isCampusPart = pathname => /\/campus-\d+-\d+\.bin$/.test(pathname) || /\/load-assets\/[^/]+\.bin$/.test(pathname);
export const isCampusImage = pathname => /\/image-assets\//.test(pathname);

/** Local fixture server. The bandwidth budget is SHARED by all responses. */
export async function createCampusServer(options = {}) {
  const root = path.resolve(options.root || defaultRoot);
  const latencyMs = options.latencyMs ?? 0;
  const bytesPerSecond = options.bytesPerSecond ?? 0;
  const cacheControl = options.cacheControl ?? 'public, max-age=600';
  const requests = [], active = new Set(), sockets = new Set(), timers = new Set();
  const fileCache = new Map();
  let fault = options.fault, faultHits = 0, cursor = 0;
  let lastTick = performance.now(), tokens = 0;
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  function finish(item) {
    active.delete(item);
    item.record.finishedAt = performance.now();
    item.res.end();
  }
  const ticker = bytesPerSecond ? setInterval(() => {
    const now = performance.now();
    // A 50 ms token cap prevents idle time from creating an initial burst.
    tokens = Math.min(bytesPerSecond * 0.05, tokens + bytesPerSecond * (now - lastTick) / 1000);
    lastTick = now;
    let spins = 0;
    while (active.size && tokens >= 1 && spins++ < 256) {
      const list = [...active];
      const item = list[(cursor++) % list.length];
      if (item.res.destroyed) { active.delete(item); continue; }
      if (item.res.writableNeedDrain) continue;
      const size = Math.min(16384, Math.floor(tokens), item.body.length - item.offset);
      if (size <= 0) { finish(item); continue; }
      item.res.write(item.body.subarray(item.offset, item.offset + size));
      item.offset += size; item.record.sentBytes += size; tokens -= size;
      if (item.offset === item.body.length) finish(item);
    }
    if (!active.size) tokens = 0;
  }, 10) : null;
  ticker?.unref();

  const server = http.createServer(async (req, res) => {
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
    catch { res.writeHead(400).end(); return; }
    const record = { path: pathname, at: performance.now(), status: 200, sentBytes: 0, bodyBytes: 0, part: isCampusPart(pathname), image: isCampusImage(pathname), fault: null };
    requests.push(record);
    res.on('close', () => { record.closedAt = performance.now(); for (const item of active) if (item.res === res) active.delete(item); });
    const relative = pathname === '/tourltu/baseline.html' ? 'tests/fixtures/campus-v40-original.html' : pathname.slice(1) + (pathname.endsWith('/') ? 'index.html' : '');
    const filename = path.resolve(root, relative);
    if (!filename.startsWith(root + path.sep)) { record.status = 403; res.writeHead(403).end(); return; }
    let body;
    try {
      if (!fileCache.has(filename)) fileCache.set(filename, await readFile(filename));
      body = fileCache.get(filename);
    } catch { record.status = 404; res.writeHead(404).end('Not found'); return; }
    let currentFault;
    if ((record.part || record.image) && fault && (typeof fault.match === 'function' ? fault.match(pathname) : fault.match instanceof RegExp ? fault.match.test(pathname) : pathname.includes(fault.match || '__no_match__')) && faultHits < (fault.count ?? Infinity)) {
      faultHits++; currentFault = fault; record.fault = fault.mode;
    }
    const headers = { 'Cache-Control': cacheControl, 'Cross-Origin-Resource-Policy': 'same-origin' };
    const ext = path.extname(filename);
    headers['Content-Type'] = ({ '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css; charset=utf-8' })[ext] || 'application/octet-stream';
    if (currentFault?.mode === 'corrupt') { body = Buffer.from(body); body[Math.floor(body.length / 2)] ^= 1; }
    if (options.httpCompression && /gzip/.test(req.headers['accept-encoding'] || '') && !pathname.endsWith('.gz.bin') && !/\.(webp|png|jpg)$/.test(pathname)) {
      const key = filename + ':http-gzip' + (currentFault ? ':fault' : '');
      if (!fileCache.has(key)) fileCache.set(key, gzipSync(body, { level: 9 }));
      body = fileCache.get(key); headers['Content-Encoding'] = 'gzip'; headers.Vary = 'Accept-Encoding'; record.httpGzip = true;
    }
    record.bodyBytes = body.length;
    headers['Content-Length'] = body.length;
    const begin = () => {
      if (res.destroyed) return;
      if (currentFault?.mode === 'stall-headers') return;
      if (currentFault?.mode === 'status') {
        record.status = currentFault.status || 503;
        const errorBody = Buffer.from('Injected fixture failure');
        res.writeHead(record.status, { 'Content-Length': errorBody.length, 'Cache-Control': 'no-store', ...(currentFault.retryAfter ? { 'Retry-After': currentFault.retryAfter } : {}) });
        res.end(errorBody); record.sentBytes = errorBody.length; record.finishedAt = performance.now(); return;
      }
      res.writeHead(200, headers);
      if (currentFault?.mode === 'stall-body') { res.write(body.subarray(0, 1024)); record.sentBytes = 1024; return; }
      if (currentFault?.mode === 'truncate') { res.write(body.subarray(0, Math.floor(body.length / 2))); record.sentBytes = Math.floor(body.length / 2); later(() => res.destroy(), 20); return; }
      if (bytesPerSecond) active.add({ res, body, offset: 0, record });
      else { res.end(body); record.sentBytes = body.length; record.finishedAt = performance.now(); }
    };
    if (latencyMs) later(begin, latencyMs); else begin();
  });
  server.on('connection', socket => { sockets.add(socket); socket.on('close', () => sockets.delete(socket)); });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    requests,
    options: { latencyMs, bytesPerSecond, httpCompression: !!options.httpCompression, cacheControl },
    reset() { requests.length = 0; faultHits = 0; },
    setFault(value) { fault = value; faultHits = 0; },
    async close() { if (ticker) clearInterval(ticker); timers.forEach(clearTimeout); active.clear(); sockets.forEach(s => s.destroy()); await new Promise(resolve => server.close(resolve)); }
  };
}
