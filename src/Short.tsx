import {ThreeCanvas} from '@remotion/three';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {BigText, Captions} from './components/Captions';
import {Hud} from './components/Hud';
import {World} from './components/World';
import {n, resolveScene} from './resolve';
import {SCENES, VIDEO, type Scene} from './script';

const Shot: React.FC<{scene: Scene}> = ({scene: raw}) => {
  const scene = resolveScene(raw);
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  // punch-in on every cut (keeps retention high)
  const punch = interpolate(frame, [0, 5], [1.12, 1], {extrapolateRight: 'clamp'});
  const flash =
    scene.impactAt !== undefined
      ? interpolate(frame / fps, [n(scene.impactAt)!, n(scene.impactAt)! + 0.06, n(scene.impactAt)! + 0.3], [0, 0.85, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${punch})`}}>
        <ThreeCanvas width={width} height={height} camera={{fov: 55, near: 0.1, far: 300}}>
          <World scene={scene} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      <Hud scene={scene} />
      {scene.bigText && <BigText text={scene.bigText} />}
      <Captions scene={scene} />
      {scene.sfx?.map((s, i) => (
        <Sequence key={i} from={Math.round(n(s.at)! * fps)} layout="none">
          <Audio src={staticFile(s.file)} volume={s.volume ?? 1} />
        </Sequence>
      ))}
      {VIDEO.cutWhoosh && <Audio src={staticFile(VIDEO.cutWhoosh)} volume={0.35} />}
    </AbsoluteFill>
  );
};

const bounds = () => {
  let acc = 0;
  return SCENES.map((s) => {
    const from = Math.round(acc * VIDEO.fps);
    acc += s.durationSec;
    return {from, dur: Math.round(acc * VIDEO.fps) - from};
  });
};
export const totalFrames = () => bounds().reduce((a, b) => a + b.dur, 0);

export const Short: React.FC = () => {
  const b = bounds();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SCENES.map((s, i) => (
        <Sequence key={s.id} from={b[i].from} durationInFrames={b[i].dur}>
          <Shot scene={s} />
        </Sequence>
      ))}
      {VIDEO.voiceover && <Audio src={staticFile(VIDEO.voiceover)} />}
      {VIDEO.music && <Audio src={staticFile(VIDEO.music)} volume={VIDEO.musicVolume} loop />}
    </AbsoluteFill>
  );
};
