import type {At, Scene} from './script';

// Turn every word-anchored time ('w3') into seconds from the scene start.
export const atToSec = (scene: Scene, v: At | undefined): number | undefined => {
  if (v === undefined || typeof v === 'number') return v;
  const idx = parseInt(v.slice(1), 10);
  return scene.words?.[idx]?.start ?? 0;
};

export const resolveScene = (s: Scene): Scene => ({
  ...s,
  hero: s.hero && {...s.hero, brakeAt: atToSec(s, s.hero.brakeAt), stopAt: atToSec(s, s.hero.stopAt)},
  traffic: s.traffic && {
    ...s.traffic,
    wave: s.traffic.wave && {...s.traffic.wave, startSec: atToSec(s, s.traffic.wave.startSec)!},
  },
  hud: s.hud && {
    ...s.hud,
    speedometer: s.hud.speedometer && {...s.hud.speedometer, dropAt: atToSec(s, s.hud.speedometer.dropAt)!},
  },
  impactAt: atToSec(s, s.impactAt),
  sfx: s.sfx?.map((x) => ({...x, at: atToSec(s, x.at)!})),
});

// After resolveScene every At is a number.
export const n = (v: At | undefined) => v as number | undefined;
