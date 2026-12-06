// Renders one still from the middle of every scene and tiles them into out/contact.png
// Usage: node tools/contact-sheet.mjs [scale=0.3] [position=0.6]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execSync} from 'child_process';
import fs from 'fs';
import path from 'path';

const scale = Number(process.argv[2] ?? 0.3);
const pos = Number(process.argv[3] ?? 0.6);
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const opts = fs.existsSync(browserExecutable) ? {browserExecutable} : {};
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const comp = await selectComposition({serveUrl, id: 'Short', ...opts});
const {SCENES, VIDEO} = await import('../out/.scenes.mjs').catch(() => ({}));
const durations = JSON.parse(fs.readFileSync('out/.durations.json', 'utf8'));
fs.mkdirSync('out/sheet', {recursive: true});
let from = 0;
const files = [];
for (const [i, d] of durations.entries()) {
  const frame = from + Math.floor(d * pos);
  const f = `out/sheet/${String(i + 1).padStart(2, '0')}.png`;
  await renderStill({composition: comp, serveUrl, output: f, frame, scale, chromiumOptions: {gl: 'angle'}, ...opts});
  files.push(f);
  from += d;
}
execSync(`ffmpeg -y -loglevel error ${files.map((f) => `-i ${f}`).join(' ')} -filter_complex "${files.map((_, i) => `[${i}:v]`).join('')}xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % 5) ? Array.from({length: i % 5}, () => 'w0').join('+') : 0}_${Math.floor(i / 5) ? Array.from({length: Math.floor(i / 5)}, () => 'h0').join('+') : 0}`).join('|')}:fill=black" out/contact.png`);
console.log('out/contact.png');
