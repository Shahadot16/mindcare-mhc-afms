// Builds every diagram: writes ../svg/<name>.svg and renders ../png/<name>.png (3x) with headless Chrome.
// Usage:  node build.mjs            (all diagrams)
//         node build.mjs dfd use    (only names containing "dfd" or "use")
import { readdirSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const svgDir = join(here, '..', 'svg');
const pngDir = join(here, '..', 'png');
mkdirSync(svgDir, { recursive: true });
mkdirSync(pngDir, { recursive: true });

const CHROMES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
];
const chrome = CHROMES.find(existsSync);
const SCALE = 3;

const filters = process.argv.slice(2);
const files = readdirSync(join(here, 'diagrams')).filter((f) => f.endsWith('.mjs')).sort();

for (const f of files) {
  const mod = await import(pathToFileURL(join(here, 'diagrams', f)).href);
  const { name, svg, w, h } = mod.default();
  if (filters.length && !filters.some((x) => name.includes(x))) continue;
  const svgPath = join(svgDir, `${name}.svg`);
  writeFileSync(svgPath, svg);
  if (chrome) {
    const profile = join(tmpdir(), `mc-diag-${process.pid}`);
    execFileSync(chrome, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${profile}`,
      `--force-device-scale-factor=${SCALE}`, `--window-size=${w},${h}`,
      `--screenshot=${join(pngDir, `${name}.png`)}`, pathToFileURL(svgPath).href,
    ], { stdio: 'ignore' });
    rmSync(profile, { recursive: true, force: true });
  }
  console.log(`built ${name} (${w}x${h})`);
}
