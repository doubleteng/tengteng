import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const source = dirname(fileURLToPath(import.meta.url));
const site = resolve(source, '..');
const digest = bytes => createHash('sha256').update(bytes).digest('hex').slice(0, 12);
const { outputFiles } = await build({
  entryPoints: [resolve(source, 'viewer.js')],
  outfile: resolve(site, 'app.js'),
  bundle: true,
  minify: true,
  target: 'es2020',
  write: false,
});
const script = outputFiles[0].contents;
const name = 'taubman-' + digest(script) + '.js';
const htmlPath = resolve(site, 'index.html');
const html = await readFile(htmlPath, 'utf8');
const css = await readFile(resolve(site, 'style.css'));
const scriptTag = /src="(?:app\.js|taubman-[\da-f]+\.js)(?:\?[^"]*)?"/g;
if ([...html.matchAll(scriptTag)].length !== 1) throw new Error('Expected one Taubman viewer script');
const next = html.replace(scriptTag, 'src="' + name + '"')
  .replace(/href="style\.css(?:\?[^"]*)?"/, 'href="style.css?v=' + digest(css) + '"');
await Promise.all([writeFile(resolve(site, name), script), writeFile(resolve(site, 'app.js'), script)]);
await writeFile(htmlPath, next);
console.log(name);
