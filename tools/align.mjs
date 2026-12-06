// Splits a word-level transcript (ElevenLabs / Whisper style: {words:[{text,start,end,type}]})
// across the scenes in src/script.ts by narration word count, and writes src/timing.json:
// per scene {durationSec, words:[{text,start,end}] relative to the scene start}.
// Usage: node tools/align.mjs out/words.json public/vo.mp3
import fs from 'fs';
import {execSync} from 'child_process';

const [wordsFile, audioFile] = process.argv.slice(2);
const all = JSON.parse(fs.readFileSync(wordsFile, 'utf8')).words.filter((w) => (w.type ?? 'word') === 'word');
const src = fs.readFileSync('src/script.ts', 'utf8');
const narr = [...src.matchAll(/narration: '((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]);
const counts = narr.map((n) => n.split(/\s+/).filter(Boolean).length);
const total = counts.reduce((a, b) => a + b, 0);
if (total !== all.length) {
  console.error(`Word count mismatch: script ${total} vs transcript ${all.length}. Fix narration text to match the voiceover.`);
  process.exit(1);
}
const audioEnd = audioFile
  ? Number(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 ${audioFile}`).toString())
  : all.at(-1).end;
let i = 0;
const starts = counts.map((c) => {
  const s = all[i].start;
  i += c;
  return s;
});
starts[0] = 0;
i = 0;
const timing = counts.map((c, k) => {
  const start = starts[k];
  const end = k + 1 < starts.length ? starts[k + 1] : audioEnd + 0.35;
  const words = all.slice(i, i + c).map((w) => ({text: w.text, start: +(w.start - start).toFixed(3), end: +(w.end - start).toFixed(3)}));
  i += c;
  return {durationSec: +(end - start).toFixed(3), words};
});
fs.writeFileSync('src/timing.json', JSON.stringify(timing, null, 1));
console.log(timing.map((t, k) => `${k + 1}: ${t.durationSec}s`).join('  '));
console.log('total', timing.reduce((a, t) => a + t.durationSec, 0).toFixed(2), 's');
