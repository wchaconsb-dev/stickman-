import timing from './timing.json';

// ─────────────────────────────────────────────────────────────
//  THE ONLY FILE YOU EDIT PER VIDEO.
//  Each scene = one camera shot. Narration drives the captions.
//  Positions (z) of characters, signs and carts are relative to the hero car;
//  +z = behind the hero car, -z = ahead of it.
// ─────────────────────────────────────────────────────────────

export type CameraPreset =
  | 'drone' | 'drone-rise' | 'chase' | 'drone-pull' | 'side-track' | 'fpv' | 'orbit' | 'closeup' | 'low-angle';
export type Mood = 'day' | 'sunset' | 'night';
export type Expression = 'happy' | 'shocked' | 'angry' | 'sleepy' | 'neutral';
export type Accessory = 'sash' | 'mustache-hat' | 'cash' | 'pepe';

export type Word = {text: string; start: number; end: number}; // seconds, relative to scene start
// A time in seconds from the scene start, or 'wN' = the moment word N (0-based) of this scene is spoken.
export type At = number | `w${number}`;

export type Sign = {text: string; kind: 'plain' | 'clock' | 'neon'; x: number; z: number; big?: boolean; rotY?: number};

export type Scene = {
  id: string;
  durationSec: number;
  narration: string;
  words?: Word[];
  camera: {preset: CameraPreset; target?: 'hero' | 'jam'; dist?: number; lookZ?: number};
  mood: Mood;
  hero?: {speed: number; startZ?: number; color?: string; brakeAt?: At; brakeFor?: number; stopAt?: At; hidden?: boolean};
  traffic?: {
    rows: number; lanes: number[]; spacing: number; speed?: number;
    wave?: {startSec: At; speed: number}; // rows per second the brake wave travels backwards
    allBraking?: boolean; growSec?: number; brakeBars?: boolean;
  };
  road?: {lanes?: 2 | 3; cones?: boolean};
  characters?: {expression: Expression; x: number; z: number; y?: number; label?: string; accessory?: Accessory; scale?: number}[];
  signs?: Sign[];
  cart?: {x: number; z: number};
  hud?: {speedometer?: {from: number; to: number; dropAt: At}; waveArrows?: boolean};
  impactAt?: At;  // shake + white flash
  bigText?: string;
  sfx?: {file: string; at: At; volume?: number}[]; // files in /public
};

export const VIDEO = {
  fps: 30,
  voiceover: 'vo.mp3' as string | null,
  music: 'music.mp3' as string | null,
  musicVolume: 0.1,
  cutWhoosh: 'sfx/whoosh.wav' as string | null, // soft whoosh on every cut
};

// ── "El freno que crea atascos de la nada" ──
const BASE: Scene[] = [
  {
    id: '01-hook', durationSec: 2.5, mood: 'day',
    narration: 'Este conductor tocó el freno una sola vez.',
    camera: {preset: 'side-track'},
    hero: {speed: 16, brakeAt: 'w4', brakeFor: 0.7},
    sfx: [{file: 'sfx/brake.wav', at: 'w4', volume: 0.8}],
    characters: [{expression: 'neutral', x: 0.9, z: 0.3, y: 0.3, scale: 1.3}],
  },
  {
    id: '02-jam', durationSec: 2.5, mood: 'day',
    narration: 'Y diez minutos después, mil autos quedaron atrapados.',
    camera: {preset: 'drone-rise', target: 'jam', dist: 1.3},
    hero: {speed: 0},
    traffic: {rows: 30, lanes: [0, 1], spacing: 4.2, allBraking: true},
    sfx: [{file: 'sfx/horns.wav', at: 'w5', volume: 0.45}],
  },
  {
    id: '03-every-day', durationSec: 2.5, mood: 'sunset',
    narration: 'Cada tarde, esta autopista se detiene.',
    camera: {preset: 'chase', dist: 1.4},
    hero: {speed: 0},
    traffic: {rows: 20, lanes: [0, 1], spacing: 4.2, allBraking: true},
    sfx: [{file: 'sfx/pop.wav', at: 0.3}],
    signs: [{text: '5:00 PM', kind: 'clock', x: 0.3, z: -14, big: true}],
  },
  {
    id: '04-nothing', durationSec: 2.5, mood: 'sunset',
    narration: 'No hay choque. No hay obras. No hay nada.',
    camera: {preset: 'chase'},
    hero: {speed: 0, hidden: true},
    sfx: [{file: 'sfx/pop.wav', at: 'w2'}, {file: 'sfx/pop.wav', at: 'w5'}, {file: 'sfx/pop.wav', at: 'w8'}],
    signs: [{text: 'ACCIDENTES HOY:\n0', kind: 'plain', x: 1, z: -10}],
  },
  {
    id: '05-appears', durationSec: 2.5, mood: 'sunset',
    narration: 'Pero el tráfico aparece... de la nada.',
    camera: {preset: 'drone', target: 'jam', dist: 1.4},
    hero: {speed: 0},
    traffic: {rows: 26, lanes: [0, 1], spacing: 4.2, allBraking: true, growSec: 1.8},
    sfx: [{file: 'sfx/poof.wav', at: 'w3'}],
  },
  {
    id: '06-idea', durationSec: 3, mood: 'day',
    narration: 'Entonces el alcalde tuvo una idea brillante: otro carril.',
    camera: {preset: 'closeup', dist: 1.3},
    hero: {speed: 0, hidden: true},
    road: {lanes: 3, cones: true},
    sfx: [{file: 'sfx/construction.wav', at: 'w7', volume: 0.6}],
    characters: [{expression: 'happy', x: -2.9, z: 0, label: 'ALCALDE', accessory: 'sash'}],
  },
  {
    id: '07-worse', durationSec: 3, mood: 'day',
    narration: 'Resultado: más autos... y un atasco el doble de largo.',
    camera: {preset: 'drone-pull', target: 'jam'},
    hero: {speed: 0},
    road: {lanes: 3},
    traffic: {rows: 45, lanes: [0, 1, 2], spacing: 4.2, allBraking: true},
    sfx: [{file: 'sfx/trombone.wav', at: 'w6', volume: 0.5}],
  },
  {
    id: '08-sign', durationSec: 3, mood: 'night',
    narration: 'Después pusieron un letrero gigante que dice: NO FRENES.',
    camera: {preset: 'chase', dist: 1.2},
    hero: {speed: 6},
    traffic: {rows: 6, lanes: [0, 1], spacing: 5, speed: 6},
    sfx: [{file: 'sfx/neon.wav', at: 'w7', volume: 0.6}],
    signs: [{text: 'NO FRENES', kind: 'neon', x: 0.3, z: -16, big: true}],
  },
  {
    id: '09-all-brake', durationSec: 2, mood: 'night',
    narration: 'Todos frenaron para leerlo.',
    camera: {preset: 'drone', target: 'jam', dist: 1.1},
    hero: {speed: 0},
    traffic: {rows: 10, lanes: [0], spacing: 4.4, wave: {startSec: 'w1', speed: 7}},
    sfx: [{file: 'sfx/screech-chain.wav', at: 'w1', volume: 0.6}],
    signs: [{text: 'NO FRENES', kind: 'neon', x: -4, z: -4, big: true}],
  },
  {
    id: '10-pepe', durationSec: 3, mood: 'night',
    narration: 'El único feliz: don Pepe, vendiendo tamales.',
    camera: {preset: 'side-track', dist: 0.75, lookZ: 3},
    hero: {speed: 0},
    traffic: {rows: 6, lanes: [0, 1], spacing: 4.2, allBraking: true},
    cart: {x: 3.4, z: 4.6},
    sfx: [{file: 'sfx/chaching.wav', at: 'w3', volume: 0.7}],
    characters: [{expression: 'happy', x: 3.2, z: 1.6, label: 'DON PEPE', accessory: 'pepe'}],
  },
  {
    id: '11-mayor-goes', durationSec: 3, mood: 'day',
    narration: 'Hasta que el alcalde decidió ir a revisar en persona.',
    camera: {preset: 'side-track'},
    hero: {speed: 12, color: '#111111'},
    characters: [{expression: 'angry', x: 0.9, z: 0.3, y: 0.3, scale: 1.3, accessory: 'sash'}],
  },
  {
    id: '12-calm', durationSec: 2.5, mood: 'day',
    narration: 'Iba tranquilo, a velocidad perfecta, sin nadie adelante.',
    camera: {preset: 'fpv'},
    hero: {speed: 22, color: '#111111'},
    hud: {speedometer: {from: 80, to: 80, dropAt: 99}},
  },
  {
    id: '13-tamal', durationSec: 2.5, mood: 'day',
    narration: 'Vio un tamal, tocó el freno...',
    camera: {preset: 'fpv'},
    hero: {speed: 22, color: '#111111', brakeAt: 'w3', stopAt: 'w3'},
    sfx: [{file: 'sfx/scratch.wav', at: 'w2'}, {file: 'sfx/brake.wav', at: 'w3', volume: 0.8}],
    cart: {x: 3.6, z: -22},
    characters: [{expression: 'happy', x: 3.4, z: -24, label: 'DON PEPE', accessory: 'pepe'}],
    hud: {speedometer: {from: 80, to: 15, dropAt: 'w3'}},
  },
  {
    id: '14-biggest', durationSec: 4, mood: 'sunset',
    narration: 'y detrás de él, el atasco más grande de la historia.',
    camera: {preset: 'drone-pull', target: 'jam', dist: 1.2},
    hero: {speed: 0, color: '#111111', brakeAt: 0},
    traffic: {rows: 60, lanes: [0, 1], spacing: 4.2, wave: {startSec: 'w4', speed: 16}},
    impactAt: 'w4',
    sfx: [{file: 'sfx/boom.wav', at: 'w4'}, {file: 'sfx/horns.wav', at: 'w6', volume: 0.35}],
  },
  {
    id: '15-term', durationSec: 3, mood: 'night',
    narration: 'Esto se llama onda de choque del tráfico.',
    camera: {preset: 'orbit', target: 'jam', dist: 1.6},
    hero: {speed: 0},
    traffic: {rows: 18, lanes: [0, 1], spacing: 4.2, wave: {startSec: 0, speed: 8}},
    bigText: 'ONDA DE\nCHOQUE',
    impactAt: 'w3',
    sfx: [{file: 'sfx/boom.wav', at: 'w3', volume: 0.8}],
  },
  {
    id: '16-each', durationSec: 4, mood: 'night',
    narration: 'Cada conductor frena un poquito tarde y un poquito más fuerte.',
    camera: {preset: 'drone', target: 'jam', dist: 0.75},
    hero: {speed: 0, brakeAt: 'w2'},
    traffic: {rows: 4, lanes: [0], spacing: 5, wave: {startSec: 'w2', speed: 1.3}, brakeBars: true},
    sfx: [{file: 'sfx/brake.wav', at: 'w2', volume: 0.5}, {file: 'sfx/brake.wav', at: 'w7', volume: 0.8}],
    characters: [{expression: 'neutral', x: 0.9, z: 0.3, y: 0.3, scale: 1.2},
      {expression: 'shocked', x: 0.9, z: 20.3, y: 0.3, scale: 1.2}],
  },
  {
    id: '17-backwards', durationSec: 4, mood: 'night',
    narration: 'El frenazo crece y viaja hacia atrás, aunque todos van hacia adelante.',
    camera: {preset: 'drone', target: 'jam', dist: 1.5},
    hero: {speed: 4},
    traffic: {rows: 24, lanes: [0, 1], spacing: 4.6, speed: 4, wave: {startSec: 0, speed: 6}},
    hud: {waveArrows: true},
    sfx: [{file: 'sfx/whoosh.wav', at: 'w4'}],
  },
  {
    id: '18-culprit', durationSec: 4, mood: 'day',
    narration: 'Por eso el atasco sigue, aunque el culpable ya se fue.',
    camera: {preset: 'drone', dist: 1.5, lookZ: 6},
    hero: {speed: 18},
    sfx: [{file: 'sfx/pop.wav', at: 'w7'}],
    traffic: {rows: 20, lanes: [0, 1], spacing: 4.2, allBraking: true, speed: 0},
    characters: [{expression: 'happy', x: 0.9, z: 0.3, y: 0.3, scale: 1.3, label: 'CULPABLE'}],
  },
  {
    id: '19-loop', durationSec: 4.5, mood: 'day',
    narration: 'La solución: deja espacio. Porque el próximo que toque el freno...',
    camera: {preset: 'side-track'},
    hero: {speed: 16, brakeAt: 'w10', brakeFor: 0.7},
    sfx: [{file: 'sfx/brake.wav', at: 'w10', volume: 0.8}],
    characters: [{expression: 'neutral', x: 0.9, z: 0.3, y: 0.3, scale: 1.3}],
  },
];

// Durations + word timings come from the real voiceover (node tools/align.mjs ...).
export const SCENES: Scene[] = BASE.map((sc, i) => {
  const t = (timing as {durationSec: number; words: Word[]}[])[i];
  return t ? {...sc, durationSec: t.durationSec, words: t.words} : sc;
});
