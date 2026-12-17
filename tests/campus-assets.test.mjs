import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir, mkdtemp, copyFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gunzipSync, gzipSync } from 'node:zlib';
import { Script } from 'node:vm';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = new URL('../tourltu/', import.meta.url);
const sha256 = data => createHash('sha256').update(data).digest('hex');
const manifest = JSON.parse(await readFile(new URL('campus-manifest.json', root), 'utf8'));
// These identities are independent of the generated manifest and builder.
const originalSHA = '8b5012439e48cea5cee32e722afff142b87c4b608efc9bf11e8de8be3926ecfb';
const sourceCommit = 'b2a8347fd9ffb62cd017ec52aa75d75cf4fa8516';
const original = Buffer.concat(await Promise.all(Array.from({ length: 14 }, (_, index) =>
  readFile(new URL(`campus-40-${String(index).padStart(2, '0')}.bin`, root)))));
const transformed = Buffer.concat(await Promise.all(manifest.parts.map(part => readFile(new URL(part.url, root)))));
const occurrences = (source, anchor) => source.split(anchor).length - 1;

test('the 14 original v40 source shards remain the exact pinned program', () => {
  assert.equal(original.length, 19_031_248);
  assert.equal(sha256(original), originalSHA);
  assert.deepEqual(manifest.source, { version: 40, commit: sourceCommit, totalBytes: original.length, sha256: originalSHA });
});

test('four compressed program chunks reconstruct the verified extracted application', async () => {
  assert.equal(manifest.schemaVersion, 2);
  assert.equal(manifest.parts.length, 4);
  const parts = [];
  for (const part of manifest.parts) {
    assert.match(part.url, /^load-assets\/[a-f0-9]{64}\.bin$/);
    assert.match(part.gzip.url, /^load-assets\/[a-f0-9]{64}\.gz\.bin$/);
    const [raw, compressed] = await Promise.all([
      readFile(new URL(part.url, root)), readFile(new URL(part.gzip.url, root)),
    ]);
    assert.equal(raw.length, part.bytes);
    assert.equal(sha256(raw), part.sha256);
    assert.equal(compressed.length, part.gzip.bytes);
    assert.equal(sha256(compressed), part.gzip.sha256);
    assert.deepEqual(gunzipSync(compressed), raw);
    parts.push(raw);
  }
  assert.deepEqual(Buffer.concat(parts), transformed);
  assert.equal(transformed.length, manifest.totalBytes);
  assert.equal(sha256(transformed), manifest.bundleSha256);
  assert.ok(transformed.length < 5_730_000);
  assert.doesNotThrow(() => new Script(transformed.toString(), { filename: 'verified-campus.js' }));
});

test('all 27 images are original binary bytes, with no resampling or recompression', async () => {
  const originalImages = [...original.toString().matchAll(/(["'])(data:image\/(png|webp);base64,([A-Za-z0-9+/=]+))\1/g)];
  assert.equal(originalImages.length, 27);
  assert.equal(manifest.images.length, 27);
  assert.equal(new Set(manifest.images.map(image => image.id)).size, 27);
  let total = 0;
  for (const [index, image] of manifest.images.entries()) {
    const binary = await readFile(new URL(image.url, root));
    const [, , uri, format, base64] = originalImages[index];
    assert.equal(image.id, sha256(binary));
    assert.equal(image.sha256, image.id);
    assert.equal(image.url, `image-assets/${image.id}.${format}`);
    assert.equal(image.mime, `image/${format}`);
    assert.equal(binary.length, image.bytes);
    assert.deepEqual(binary, Buffer.from(base64, 'base64'));
    assert.equal(`data:${image.mime};base64,${binary.toString('base64')}`, uri);
    const width = format === 'png' ? binary.readUInt32BE(16) : binary.readUInt16LE(26) & 0x3fff;
    const height = format === 'png' ? binary.readUInt32BE(20) : binary.readUInt16LE(28) & 0x3fff;
    assert.equal(image.width, width);
    assert.equal(image.height, height);
    total += binary.length;
  }
  assert.equal(total, 9_980_586);
  for (const [role, width, height, bytes] of [
    ['terrain-high', 7680, 7680, 4_073_012],
    ['terrain-low', 2560, 2560, 1_022_096],
    ['overview', 2048, 2048, 220_062],
  ]) {
    const images = manifest.images.filter(image => image.role === role);
    assert.equal(images.length, 1);
    assert.deepEqual([images[0].width, images[0].height, images[0].bytes], [width, height, bytes]);
  }
});

test('reversing only 27 image literals and three source adapters restores the original program byte for byte', async () => {
  let restored = transformed.toString('utf8');
  assert.equal(restored.includes('data:image/'), false);
  const adapters = [
    ['E.manager.itemStart(A),window.campusAssets.setImageSource(e,A),e', 'E.manager.itemStart(A),e.src=A,e'],
    ['window.campusAssets.setImageSource(C,ft[E])', 'C.src=ft[E]'],
    ['Lt.src=window.campusAssets.overviewURL', 'Lt.src=Wi'],
  ];
  assert.equal(occurrences(restored, 'window.campusAssets.'), 3);
  for (const [after, before] of adapters) {
    assert.equal(occurrences(restored, after), 1);
    assert.equal(occurrences(original.toString(), before), 1);
    restored = restored.replace(after, before);
  }
  for (const image of manifest.images) {
    const binary = await readFile(new URL(image.url, root));
    const literal = JSON.stringify(image.url);
    assert.equal(occurrences(restored, literal), 1);
    restored = restored.replace(literal, JSON.stringify(`data:${image.mime};base64,${binary.toString('base64')}`));
  }
  const restoredBytes = Buffer.from(restored, 'utf8');
  assert.equal(restoredBytes.length, 19_031_248);
  assert.equal(sha256(restoredBytes), originalSHA);
  assert.deepEqual(restoredBytes, original);
});

test('all 134 student exhibition references and original WebP files remain intact', async () => {
  const references = source => [...new Set([...source.matchAll(/file:"([^"]+\.webp)"/g)].map(match => match[1]))];
  const names = references(transformed.toString());
  assert.deepEqual(names, references(original.toString()));
  assert.equal(names.length, 134);
  let bytes = 0;
  const exhibitionHash = createHash('sha256');
  for (const name of names.toSorted()) {
    const content = await readFile(new URL(`id3/${name}`, root));
    assert.equal(content.subarray(0, 4).toString(), 'RIFF');
    assert.equal(content.subarray(8, 12).toString(), 'WEBP');
    bytes += content.length;
    exhibitionHash.update(name).update('\0').update(content);
  }
  assert.equal(bytes, 28_615_760);
  // Pin the original file names AND every original image byte, not just sizes.
  assert.equal(exhibitionHash.digest('hex'), '58e44abbbe4c1a3d3f0f99922086e313cb35ebaa70b2497e9012c4cf2716f675');
});

test('the builder verifies stored compression and exact regenerated source without changing files', async () => {
  const { stdout } = await promisify(execFile)(process.execPath, ['scripts/build-campus-loader.mjs', '--check'], {
    cwd: fileURLToPath(new URL('../', import.meta.url)), timeout: 30_000,
  });
  const result = JSON.parse(stdout);
  assert.equal(result.checked, true);
  assert.equal(result.parts, 4);
  assert.equal(result.images, 27);
  assert.equal(result.restoredSourceSha256, originalSHA);
  assert.equal(result.bundleSha256, manifest.bundleSha256);
});

test('build --check accepts another valid gzip representation without changing semantic source identity', async () => {
  const temporary = await mkdtemp(path.join(tmpdir(), 'campus-compression-test-'));
  try {
    await mkdir(path.join(temporary, 'scripts'), { recursive: true });
    for (const folder of ['tourltu/load-assets', 'tourltu/image-assets']) await mkdir(path.join(temporary, folder), { recursive: true });
    await copyFile(new URL('../scripts/build-campus-loader.mjs', import.meta.url), path.join(temporary, 'scripts/build-campus-loader.mjs'));
    const files = [
      ...Array.from({ length: 14 }, (_, i) => `campus-40-${String(i).padStart(2, '0')}.bin`),
      ...manifest.parts.flatMap(part => [part.url, part.gzip.url]),
      ...manifest.images.map(image => image.url),
    ];
    await Promise.all(files.map(file => copyFile(new URL(file, root), path.join(temporary, 'tourltu', file))));
    const alternate = structuredClone(manifest);
    const raw = await readFile(new URL(alternate.parts[0].url, root));
    const compressed = gzipSync(raw, { level: 1 });
    const hash = sha256(compressed);
    assert.notEqual(hash, alternate.parts[0].gzip.sha256);
    alternate.parts[0].gzip = { url: `load-assets/${hash}.gz.bin`, bytes: compressed.length, sha256: hash };
    await writeFile(path.join(temporary, 'tourltu', alternate.parts[0].gzip.url), compressed);
    await writeFile(path.join(temporary, 'tourltu/campus-manifest.json'), `${JSON.stringify(alternate, null, 2)}\n`);
    const { stdout } = await promisify(execFile)(process.execPath, ['scripts/build-campus-loader.mjs', '--check'], { cwd: temporary, timeout: 30_000 });
    assert.equal(JSON.parse(stdout).bundleSha256, manifest.bundleSha256);
    assert.equal(JSON.parse(stdout).restoredSourceSha256, originalSHA);
  } finally { await rm(temporary, { recursive: true, force: true }); }
});
