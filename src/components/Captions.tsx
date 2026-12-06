import {loadFont} from '@remotion/fonts';
import {AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Scene, Word} from '../script';

// Bundled locally (public/fonts) so renders work offline.
const fontFamily = 'Montserrat';
loadFont({family: fontFamily, url: staticFile('fonts/Montserrat-Black.woff2'), weight: '900'});

// Spread words evenly when no transcription timings exist.
const autoWords = (text: string, dur: number): Word[] => {
  const w = text.split(/\s+/).filter(Boolean);
  const step = dur / w.length;
  return w.map((t, i) => ({text: t, start: i * step, end: (i + 1) * step}));
};

const stroke = '0 0 2px #000, 4px 4px 0 #000, -4px 4px 0 #000, 4px -4px 0 #000, -4px -4px 0 #000, 0 8px 12px rgba(0,0,0,.6)';

// Word-by-word captions: bold white, thick black outline, ~3 words on screen, active word pops yellow.
export const Captions: React.FC<{scene: Scene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const words = scene.words ?? autoWords(scene.narration, scene.durationSec);
  const idx = Math.max(0, words.findIndex((w) => t >= w.start && t < w.end));
  const groupStart = Math.floor(idx / 3) * 3;
  const group = words.slice(groupStart, groupStart + 3);

  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', top: 380}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22, width: 950}}>
        {group.map((w, i) => {
          const active = groupStart + i === idx;
          const pop = spring({frame: frame - Math.round(w.start * fps), fps, config: {damping: 12, mass: 0.5}});
          return (
            <span
              key={groupStart + i}
              style={{
                fontFamily,
                fontWeight: 900,
                fontSize: 96,
                color: active ? '#ffd400' : '#fff',
                textShadow: stroke,
                transform: `scale(${active ? interpolate(pop, [0, 1], [0.7, 1.08]) : 1})`,
                textTransform: 'uppercase',
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const BigText: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - 8, fps, config: {damping: 9}});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', top: -450}}>
      <div
        style={{
          fontFamily,
          fontWeight: 900,
          fontSize: 150,
          lineHeight: 1,
          textAlign: 'center',
          whiteSpace: 'pre-line',
          color: '#ff3b30',
          textShadow: stroke,
          transform: `scale(${s}) rotate(${interpolate(s, [0, 1], [-12, -4])}deg)`,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
