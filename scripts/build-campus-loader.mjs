#!/usr/bin/env node
/**
 * Extract the original image bytes from the pinned Campus Walk application.
 * Geometry, shaders, NPCs, exhibitions and interaction logic are unchanged.
 * The only source substitutions are image literals and three loading adapters.
 *
 * Run with Node 20+: node scripts/build-campus-loader.mjs [--check]
 * --check verifies the existing compressed assets against the stored manifest
 * and exact regenerated source; it does not require a particular compressor.
 * Rebuilding with a different Node/zlib version may produce different gzip
 * hashes while preserving the same verified source and image bytes.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import { Script } from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = path.join(root, 'tourltu');
const args = process.argv.slice(2);
const check = args.includes('--check');
const versionArg = args.indexOf('--version');
if (versionArg >= 0 && args[versionArg + 1] !== '40') throw new Error('This extraction is pinned to campus version 40.');
const normalizedArgs = versionArg < 0 ? args : args.filter((value, index) => index !== versionArg && index !== versionArg + 1);
if (normalizedArgs.some(value => value !== '--check')) throw new Error('Usage: node scripts/build-campus-loader.mjs [--check] [--version 40]');

const SOURCE = Object.freeze({
  version: 40,
  commit: 'b2a8347fd9ffb62cd017ec52aa75d75cf4fa8516',
  totalBytes: 19_031_248,
  sha256: '8b5012439e48cea5cee32e722afff142b87c4b608efc9bf11e8de8be3926ecfb',
});
const SHARD_BYTES = 1_450_000;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const originals = await Promise.all(Array.from({ length: 14 }, (_, index) =>
  readFile(path.join(directory, `campus-40-${String(index).padStart(2, '0')}.bin`))));
const original = Buffer.concat(originals);
if (original.length !== SOURCE.totalBytes || sha256(original) !== SOURCE.sha256) {
  throw new Error('The original v40 shards differ from the pinned source. Review extraction anchors before rebuilding.');
}
const originalText = original.toString('utf8');
if (!Buffer.from(originalText, 'utf8').equals(original)) throw new Error('Original source is not valid UTF-8.');
const storedManifest = check ? JSON.parse(await readFile(path.join(directory, 'campus-manifest.json'), 'utf8')) : null;

function dimensions(bytes, format) {
  if (format === 'png') {
    if (!bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) || bytes.subarray(12, 16).toString() !== 'IHDR') {
      throw new Error('An extracted PNG has an invalid header.');
    }
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  if (bytes.subarray(0, 4).toString() !== 'RIFF' || bytes.subarray(8, 12).toString() !== 'WEBP' ||
      bytes.readUInt32LE(4) + 8 !== bytes.length || bytes.subarray(12, 16).toString() !== 'VP8 ' ||
      !bytes.subarray(23, 26).equals(Buffer.from([0x9d, 0x01, 0x2a]))) {
    throw new Error('An extracted WebP differs from the pinned VP8 asset format.');
  }
  return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
}

const generated = new Map();
const images = [];
const imageRestorations = [];
const imagePattern = /(["'])(data:image\/(png|webp);base64,([A-Za-z0-9+/=]+))\1/g;
let transformed = originalText.replace(imagePattern, (literal, quote, uri, format, base64, offset) => {
  const bytes = Buffer.from(base64, 'base64');
  if (bytes.toString('base64') !== base64) throw new Error('Image Base64 is not canonical; extraction would not be reversible.');
  const hash = sha256(bytes);
  if (images.some(image => image.id === hash)) throw new Error('Unexpected duplicate embedded image; review the manifest mapping.');
  const prefix = originalText.slice(Math.max(0, offset - 20), offset);
  const role = prefix.endsWith('var ji=') ? 'terrain-high'
    : prefix.endsWith(',Zi=') ? 'terrain-low'
    : prefix.endsWith(',Wi=') ? 'overview' : 'texture';
  const url = `image-assets/${hash}.${format}`;
  const replacement = `${quote}${url}${quote}`;
  images.push({ id: hash, url, bytes: bytes.length, sha256: hash, mime: `image/${format}`, role, ...dimensions(bytes, format) });
  generated.set(url, bytes);
  imageRestorations.push([replacement, literal]);
  return replacement;
});
if (images.length !== 27) throw new Error(`Expected 27 embedded images, found ${images.length}.`);
for (const role of ['overview', 'terrain-high', 'terrain-low']) {
  if (images.filter(image => image.role === role).length !== 1) throw new Error(`Expected exactly one ${role} image.`);
}
if (transformed.includes('data:image/')) throw new Error('An embedded image was not extracted.');

const adapters = [
  ['E.manager.itemStart(A),e.src=A,e', 'E.manager.itemStart(A),window.campusAssets.setImageSource(e,A),e'],
  ['C.src=ft[E]', 'window.campusAssets.setImageSource(C,ft[E])'],
  ['Lt.src=Wi', 'Lt.src=window.campusAssets.overviewURL'],
];
const occurrences = (source, anchor) => source.split(anchor).length - 1;
for (const [before, after] of adapters) {
  if (occurrences(transformed, before) !== 1 || occurrences(transformed, after) !== 0) {
    throw new Error(`Image loading adapter anchor is no longer unique: ${before}`);
  }
  transformed = transformed.replace(before, after);
}
// Fail before writing if a literal or adapter has changed anything else.
let restored = transformed;
for (const [before, after] of adapters) restored = restored.replace(after, before);
for (const [urlLiteral, originalLiteral] of imageRestorations) {
  if (occurrences(restored, urlLiteral) !== 1) throw new Error('Generated image URL is not uniquely reversible.');
  restored = restored.replace(urlLiteral, originalLiteral);
}
if (!Buffer.from(restored, 'utf8').equals(original)) throw new Error('Restoring image substitutions did not reconstruct the original program.');
new Script(transformed, { filename: 'campus-40-extracted.js' }); // Compile only; never execute application code in Node.

const bundle = Buffer.from(transformed, 'utf8');
const parts = [];
for (let offset = 0; offset < bundle.length; offset += SHARD_BYTES) {
  const raw = bundle.subarray(offset, offset + SHARD_BYTES);
  const hash = sha256(raw);
  const url = `load-assets/${hash}.bin`;
  let compressed, gzip;
  if (check) {
    const stored = storedManifest.parts?.[parts.length]?.gzip;
    if (!stored || !/^[a-f0-9]{64}$/.test(stored.sha256 || '') || !Number.isSafeInteger(stored.bytes) || stored.bytes <= 0 ||
        stored.url !== `load-assets/${stored.sha256}.gz.bin`) throw new Error('Invalid stored compressed asset metadata.');
    compressed = await readFile(path.join(directory, stored.url));
    if (compressed.length !== stored.bytes || sha256(compressed) !== stored.sha256) throw new Error(`Corrupt compressed asset: ${stored.url}`);
    gzip = { url: stored.url, bytes: stored.bytes, sha256: stored.sha256 };
  } else {
    compressed = gzipSync(raw, { level: 9 });
    compressed[9] = 255; // Gzip OS byte: remove a platform-specific header difference.
    const compressedHash = sha256(compressed);
    gzip = { url: `load-assets/${compressedHash}.gz.bin`, bytes: compressed.length, sha256: compressedHash };
  }
  if (!gunzipSync(compressed).equals(raw)) throw new Error(`Lossless gzip round trip failed: ${url}`);
  generated.set(url, raw);
  generated.set(gzip.url, compressed);
  parts.push({ url, bytes: raw.length, sha256: hash, gzip });
}
const manifest = {
  schemaVersion: 2,
  version: `campus-40-extracted-${sha256(bundle).slice(0, 12)}`,
  source: SOURCE,
  totalBytes: bundle.length,
  bundleSha256: sha256(bundle),
  parts,
  images,
};
generated.set('campus-manifest.json', Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`));
if (!check) {
  await mkdir(path.join(directory, 'load-assets'), { recursive: true });
  await mkdir(path.join(directory, 'image-assets'), { recursive: true });
}
for (const [url, bytes] of generated) {
  const target = path.join(directory, url);
  if (check) {
    if (!(await readFile(target)).equals(bytes)) throw new Error(`Stale generated asset: ${url}`);
  } else {
    await writeFile(target, bytes);
  }
}

const compressedBytes = parts.reduce((sum, part) => sum + part.gzip.bytes, 0);
const imageBytes = images.reduce((sum, image) => sum + image.bytes, 0);
console.log(JSON.stringify({
  checked: check, version: manifest.version, parts: parts.length, images: images.length,
  sourceBytes: original.length, scriptBytes: bundle.length, compressedScriptBytes: compressedBytes,
  imageBytes, mobileResourceBytes: compressedBytes + imageBytes - images.find(image => image.role === 'terrain-high').bytes,
  desktopHighResourceBytes: compressedBytes + imageBytes - images.find(image => image.role === 'terrain-low').bytes,
  restoredSourceSha256: SOURCE.sha256, bundleSha256: manifest.bundleSha256,
}, null, 2));
