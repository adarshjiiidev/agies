// Generate exhaustive Jarvis UI inventories from source. No dependencies.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SRC = path.resolve('sources/jarvis');
const OUT = path.resolve('audits');
const sh = (cmd) => execSync(cmd, { cwd: SRC, encoding: 'utf8' }).trim();
const files = sh("find . -path ./.git -prune -o -path ./node_modules -prune -o -type f -print").split('\n').map(s => s.replace(/^\.\//, ''));

const pages = files.filter(f => f.endsWith('.html')).sort();
const jsmods = files.filter(f => /\.m?js$/.test(f) && !f.includes('.git/')).sort();
const assets = files.filter(f => /\.(png|jpe?g|gif|svg|webp|ico|woff2?|ttf|otf|eot|pdf|mp3|wav|ogg|mp4|pcm)$/i.test(f)).sort();
const css = files.filter(f => f.endsWith('.css')).sort();

// keyboard shortcuts
const kbd = new Set();
for (const f of jsmods) {
  const t = fs.readFileSync(path.join(SRC, f), 'utf8');
  for (const m of t.matchAll(/\.key\s*===\s*['"]([^'"]+)['"]/g)) kbd.add(m[1]);
  for (const m of t.matchAll(/key:\s*['"]([a-zA-Z0-9])['"]/g)) kbd.add('Ctrl/Cmd+' + m[1].toUpperCase());
}
// endpoints consumed
const endpoints = new Set();
for (const f of [...jsmods, ...pages]) {
  const t = fs.readFileSync(path.join(SRC, f), 'utf8');
  for (const m of t.matchAll(/fetch\(\s*['"`]([^'"`]+)['"`]/g)) endpoints.add(m[1]);
  for (const m of t.matchAll(/EventSource\(\s*['"`]([^'"`]+)['"`]/g)) endpoints.add('SSE ' + m[1]);
  for (const m of t.matchAll(/invoke\(\s*['"`]([^'"`]+)['"`]/g)) endpoints.add('tauri:' + m[1]);
  for (const m of t.matchAll(/send\(\s*\{\s*type:\s*['"`]([^'"`]+)['"`]/g)) endpoints.add('sidecar:' + m[1]);
}

const license = fs.existsSync(path.join(SRC, 'LICENSE')) ? fs.readFileSync(path.join(SRC, 'LICENSE'), 'utf8').split('\n')[0] : 'none';

fs.writeFileSync(path.join(OUT, 'jarvis-inventory-data.json'), JSON.stringify({
  pages, jsmods, assets, css, keyboard: [...kbd].sort(), endpoints: [...endpoints].sort(), license,
}, null, 2));
console.log('pages', pages.length, 'jsmods', jsmods.length, 'assets', assets.length, 'css', css.length, 'kbd', kbd.size, 'endpoints', endpoints.size);
