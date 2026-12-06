import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {n} from '../resolve';
import type {Scene} from '../script';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const outline = '0 0 2px #000, 4px 4px 0 #000, -4px 4px 0 #000, 4px -4px 0 #000, -4px -4px 0 #000';

// 2D dashboard speedometer (flat graphic over the 3D FPV shot)
const Speedometer: React.FC<{from: number; to: number; dropAt: number}> = ({from, to, dropAt}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const kmh = interpolate(t, [dropAt, dropAt + 0.5], [from, to], clamp) + Math.sin(frame * 0.7) * (t < dropAt ? 1 : 0);
  const angle = interpolate(kmh, [0, 160], [-120, 120]);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 120}}>
      <svg width={420} height={300} viewBox="-210 -210 420 300">
        <circle r={190} fill="#111" stroke="#fff" strokeWidth={14} />
        {Array.from({length: 9}, (_, i) => {
          const a = ((-120 + i * 30 - 90) * Math.PI) / 180;
          return (
            <line key={i} x1={Math.cos(a) * 150} y1={Math.sin(a) * 150} x2={Math.cos(a) * 178} y2={Math.sin(a) * 178}
              stroke={i > 6 ? '#ff3b30' : '#fff'} strokeWidth={10} strokeLinecap="round" />
          );
        })}
        <line x1={0} y1={0} x2={0} y2={-150} stroke="#ff3b30" strokeWidth={14} strokeLinecap="round"
          transform={`rotate(${angle})`} />
        <circle r={22} fill="#fff" />
        <text y={75} textAnchor="middle" fill="#fff" fontFamily="Montserrat" fontWeight={900} fontSize={64}>
          {Math.round(kmh)}
        </text>
      </svg>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, color: '#fff', textShadow: outline, marginTop: -10}}>km/h</div>
    </AbsoluteFill>
  );
};

// Big 2D arrows: red braking wave goes back, cars go forward
const WaveArrows: React.FC = () => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 5) * 18;
  const label = (txt: string, color: string) => (
    <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 64, color, textShadow: outline}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingTop: 0}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${-bob}px)`}}>
        <svg width={170} height={260} viewBox="0 0 170 260">
          <polygon points="85,0 170,110 115,110 115,260 55,260 55,110 0,110" fill="#fff" stroke="#111" strokeWidth={10} />
        </svg>
        {label('AUTOS', '#fff')}
      </div>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${bob}px)`}}>
        {label('FRENAZO', '#ff3b30')}
        <svg width={170} height={260} viewBox="0 0 170 260">
          <polygon points="85,260 170,150 115,150 115,0 55,0 55,150 0,150" fill="#ff3b30" stroke="#111" strokeWidth={10} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const Hud: React.FC<{scene: Scene}> = ({scene}) => (
  <>
    {scene.hud?.speedometer && <Speedometer {...scene.hud.speedometer} dropAt={n(scene.hud.speedometer.dropAt)!} />}
    {scene.hud?.waveArrows && <WaveArrows />}
  </>
);
