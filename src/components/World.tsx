import {Billboard} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {useMemo} from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import type {Scene, Sign} from '../script';
import {n} from '../resolve';
import {Stickman} from './Stickman';

// 3-step gradient = cel / toon shading look
const toonRamp = (() => {
  const d = new Uint8Array([90, 170, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

const Toon: React.FC<{color: string}> = ({color}) => <meshToonMaterial color={color} gradientMap={toonRamp} />;

const MOODS = {
  day: {sky: '#7cc8ff', sun: 2.6, amb: 0.9, grass: '#5cc24a', road: '#55595e'},
  sunset: {sky: '#ff9a5c', sun: 1.8, amb: 0.75, grass: '#8aa63e', road: '#4d4a50'},
  night: {sky: '#16203a', sun: 0.45, amb: 0.45, grass: '#24432f', road: '#2b2f38'},
};

const CAR_COLORS = ['#3a86ff', '#ffbe0b', '#8338ec', '#06d6a0', '#fb5607', '#f1faee', '#118ab2', '#ef476f'];
const LANE_X = [0.9, -0.9, -2.9]; // right lane, left lane, new (3rd) lane

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const LowPolyTree: React.FC<{p: [number, number, number]}> = ({p}) => (
  <group position={p}>
    <mesh position={[0, 0.6, 0]}>
      <cylinderGeometry args={[0.18, 0.25, 1.2, 6]} />
      <Toon color="#7a4a26" />
    </mesh>
    <mesh position={[0, 2, 0]}>
      <coneGeometry args={[1.1, 2.4, 6]} />
      <Toon color="#2f9e44" />
    </mesh>
  </group>
);

const Car: React.FC<{x: number; z: number; color: string; braking: boolean; scale?: number; brakeBar?: number}> = ({
  x,
  z,
  color,
  braking,
  scale = 1,
  brakeBar = 0,
}) => (
  <group position={[x, 0, z]} scale={scale}>
    <mesh position={[0, 0.55, 0]}>
      <boxGeometry args={[1.5, 0.6, 3.2]} />
      <Toon color={color} />
    </mesh>
    <mesh position={[0, 1.05, 0.2]}>
      <boxGeometry args={[1.25, 0.5, 1.6]} />
      <Toon color="#e9f1f7" />
    </mesh>
    {/* brake lights on the back (+z) */}
    {[-0.5, 0.5].map((bx) => (
      <mesh key={bx} position={[bx, 0.65, 1.61]}>
        <boxGeometry args={[0.38, 0.18, 0.04]} />
        <meshBasicMaterial color={braking ? '#ff1a1a' : '#5a1010'} toneMapped={false} />
      </mesh>
    ))}
    {braking && (
      <mesh position={[0, 0.65, 1.9]} rotation={[0, 0, 0]}>
        <planeGeometry args={[1.8, 0.7]} />
        <meshBasicMaterial color="#ff2a2a" transparent opacity={0.35} toneMapped={false} depthWrite={false} />
      </mesh>
    )}
    {[-0.75, 0.75].flatMap((wx) =>
      [-1.05, 1.05].map((wz) => (
        <mesh key={`${wx}${wz}`} position={[wx, 0.3, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.3, 0.3, 0.25, 10]} />
          <Toon color="#1d1d1d" />
        </mesh>
      )),
    )}
    {brakeBar > 0 && braking && (
      // 2D "how hard am I braking" bar floating above the car
      <Billboard position={[0, 2.4, 0]}>
        <mesh>
          <planeGeometry args={[brakeBar, 0.45]} />
          <meshBasicMaterial color="#ff2a2a" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, -0.01]}>
          <planeGeometry args={[brakeBar + 0.2, 0.65]} />
          <meshBasicMaterial color="#111" />
        </mesh>
      </Billboard>
    )}
  </group>
);

function signTexture(s: Sign) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d')!;
  const neon = s.kind === 'neon';
  g.fillStyle = neon ? '#14141c' : s.kind === 'clock' ? '#111' : '#f7f7f2';
  g.fillRect(0, 0, 1024, 512);
  g.lineWidth = 28;
  g.strokeStyle = neon ? '#ff2bd6' : '#111';
  g.strokeRect(14, 14, 996, 484);
  const lines = s.text.split('\n');
  let size = lines.length > 1 ? 150 : 210;
  g.font = `900 ${size}px sans-serif`;
  // shrink text until the widest line fits inside the board
  const widest = Math.max(...lines.map((l) => g.measureText(l).width));
  if (widest > 900) size = Math.floor((size * 900) / widest);
  g.font = `900 ${size}px sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = neon ? '#ffef5a' : s.kind === 'clock' ? '#ff3b30' : '#111';
  if (neon) {
    g.shadowColor = '#ff7a00';
    g.shadowBlur = 40;
  }
  lines.forEach((l, i) => g.fillText(l, 512, 256 + (i - (lines.length - 1) / 2) * size * 1.05));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const SignBoard: React.FC<{s: Sign; z: number}> = ({s, z}) => {
  const frame = useCurrentFrame();
  const tex = useMemo(() => signTexture(s), [s]);
  const on = s.kind !== 'neon' || Math.floor(frame / 6) % 2 === 0;
  const w = s.big ? 9 : 5;
  return (
    <group position={[s.x, 0, z]} rotation={[0, s.rotY ?? 0, 0]}>
      {[-w / 2.6, w / 2.6].map((px) => (
        <mesh key={px} position={[px, (s.big ? 6 : 3.5) / 2, 0]}>
          <cylinderGeometry args={[0.12, 0.12, s.big ? 6 : 3.5, 6]} />
          <Toon color="#9aa0a6" />
        </mesh>
      ))}
      <mesh position={[0, s.big ? 6.5 : 4, 0]}>
        <planeGeometry args={[w, w / 2]} />
        <meshBasicMaterial map={tex} color={on ? '#ffffff' : '#555555'} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

const Cone: React.FC<{x: number; z: number}> = ({x, z}) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.4, 0]}>
      <coneGeometry args={[0.28, 0.8, 8]} />
      <Toon color="#ff7b00" />
    </mesh>
    <mesh position={[0, 0.45, 0]}>
      <cylinderGeometry args={[0.17, 0.2, 0.12, 8]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>
  </group>
);

const TamaleCart: React.FC<{x: number; z: number}> = ({x, z}) => {
  const tex = useMemo(() => signTexture({text: 'TAMALES', kind: 'plain', x: 0, z: 0}), []);
  return (
    <group position={[x, 0, z]} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 0.9, 0]}>
        <boxGeometry args={[1.8, 0.9, 1]} />
        <Toon color="#f4a261" />
      </mesh>
      <mesh position={[0, 0.95, 0.51]}>
        <planeGeometry args={[1.6, 0.6]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.25, 10]} />
        <Toon color="#c0c0c0" />
      </mesh>
      {/* steam puffs */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[(i - 1) * 0.2, 1.75 + i * 0.25, 0]}>
          <icosahedronGeometry args={[0.16 + i * 0.04, 0]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 2.6, 0]}>
        <coneGeometry args={[1.5, 0.6, 8]} />
        <Toon color="#e63946" />
      </mesh>
      <mesh position={[0, 1.9, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 1.4, 6]} />
        <Toon color="#555" />
      </mesh>
      {[-0.7, 0.7].map((wx) => (
        <mesh key={wx} position={[wx, 0.3, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.1, 10]} />
          <Toon color="#222" />
        </mesh>
      ))}
    </group>
  );
};

// Camera presets — functions of scene progress (0..1) and the target
const CameraRig: React.FC<{scene: Scene; heroZ: number; jamLen: number; shake: number}> = ({scene, heroZ, jamLen, shake}) => {
  const {camera} = useThree();
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames;
  const s = Math.sin(frame * 2.3) * shake;
  const cam = scene.camera;
  const d = cam.dist ?? 1;
  const tz = cam.target === 'jam' ? heroZ + jamLen / 2 : heroZ;
  const target = new THREE.Vector3(0.4, 0.8, tz);
  switch (cam.preset) {
    case 'drone':
      camera.position.set(7 * d + s, 16 * d - t * 3, tz + 12 * d);
      break;
    case 'drone-rise':
      camera.position.set(4 * d + s, interpolate(t, [0, 1], [3, 26]) * d, tz + interpolate(t, [0, 1], [8, 20]) * d);
      break;
    case 'drone-pull':
      camera.position.set(6 * d + s, interpolate(t, [0, 1], [10, 34]) * d, tz + interpolate(t, [0, 1], [8, 26]) * d);
      break;
    case 'side-track':
      camera.position.set(14 * d + s, 3.2 * d, tz - 1.5);
      break;
    case 'fpv':
      camera.position.set(0.9 + s, 1.45, heroZ - 0.4);
      target.set(0.9, 1.0, heroZ - 30);
      break;
    case 'orbit':
      camera.position.set(Math.cos(0.6 + t * 2) * 13 * d, 5 * d, tz + Math.sin(0.6 + t * 2) * 13 * d);
      break;
    case 'chase':
      camera.position.set(2.2 * d + s, 3 * d, heroZ + 9 * d);
      target.set(0, 2.2, heroZ - 12);
      break;
    case 'closeup':
      camera.position.set(4.5 * d + s, 2 * d, tz + 4 * d);
      target.y = 1.4;
      break;
    case 'low-angle':
      camera.position.set(3.5 * d + s, 0.4, tz - 9 * d);
      target.y = 3;
      break;
  }
  if (cam.lookZ !== undefined) target.z = heroZ + cam.lookZ;
  camera.lookAt(target);
  return null;
};

export const World: React.FC<{scene: Scene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const m = MOODS[scene.mood];

  // hero car motion (optionally decelerating to a stop after braking)
  const hero = scene.hero ?? {speed: 0};
  const startZ = hero.startZ ?? 10;
  let heroZ = startZ - t * hero.speed;
  const stopAt = n(hero.stopAt);
  if (stopAt !== undefined && t > stopAt) {
    const dt = Math.min(t - stopAt, 0.8);
    heroZ = startZ - stopAt * hero.speed - (hero.speed * dt - (hero.speed / 1.6) * dt * dt);
  }
  const brakeAt = n(hero.brakeAt);
  const heroBraking = brakeAt !== undefined && t >= brakeAt && t < brakeAt + (hero.brakeFor ?? 99);

  const tr = scene.traffic;
  const jamLen = tr ? tr.rows * tr.spacing : 0;
  // traffic.speed is absolute; undefined = moves together with the hero car
  const trafficZ = tr && tr.speed !== undefined ? (hero.speed - tr.speed) * t : 0;

  const impact = n(scene.impactAt);
  const shake =
    impact !== undefined
      ? interpolate(t, [impact, impact + 0.1, impact + 0.5], [0, 0.35, 0], clamp)
      : 0;

  const trees = useMemo(
    () =>
      Array.from({length: 70}, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const x = side > 0 ? 20 + ((i * 37) % 9) : -(8 + ((i * 37) % 9));
        return [x, 0, 30 - i * 5] as [number, number, number];
      }),
    [],
  );
  const lanes = scene.road?.lanes ?? 2;
  const roadW = lanes === 3 ? 7.2 : 4.6;
  const roadX = lanes === 3 ? -1 : 0;

  return (
    <>
      <color attach="background" args={[m.sky]} />
      <fog attach="fog" args={[m.sky, 45, 160]} />
      <ambientLight intensity={m.amb} />
      <directionalLight position={[10, 20, 8]} intensity={m.sun} />
      <CameraRig scene={scene} heroZ={heroZ} jamLen={jamLen} shake={shake} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -100]}>
        <planeGeometry args={[600, 600]} />
        <Toon color={m.grass} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[roadX, 0.01, -100]}>
        <planeGeometry args={[roadW, 600]} />
        <Toon color={m.road} />
      </mesh>
      {Array.from({length: 120}, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 60 - i * 5]}>
          <planeGeometry args={[0.15, 2]} />
          <meshBasicMaterial color="#ffd400" />
        </mesh>
      ))}
      {lanes === 3 &&
        Array.from({length: 120}, (_, i) => (
          <mesh key={`l${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[-1.9, 0.02, 60 - i * 5]}>
            <planeGeometry args={[0.12, 1.4]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
      {trees.map((p, i) => (
        <LowPolyTree key={i} p={p} />
      ))}

      {scene.road?.cones &&
        Array.from({length: 14}, (_, i) => <Cone key={i} x={-1.9} z={heroZ - 10 + i * 3} />)}

      {hero.speed !== undefined && !hero.hidden && (
        <Car x={LANE_X[0]} z={heroZ} color={hero.color ?? '#e63946'} braking={heroBraking} brakeBar={tr?.brakeBars ? 0.8 : 0} />
      )}

      {tr &&
        Array.from({length: tr.rows}).flatMap((_, row) =>
          tr.lanes.map((lane, li) => {
            const visibleAt = tr.growSec ? (row / tr.rows) * tr.growSec : -1;
            if (t < visibleAt) return null;
            const pop = tr.growSec ? interpolate(t, [visibleAt, visibleAt + 0.25], [0.2, 1], clamp) : 1;
            const waveAt = tr.wave ? n(tr.wave.startSec)! + row / tr.wave.speed : 0;
            const braking = tr.wave ? t >= waveAt : !!tr.allBraking;
            const z = heroZ + (row + 1) * tr.spacing + trafficZ + ((row * 7 + li * 3) % 5) * 0.25;
            return (
              <Car
                key={`${row}-${li}`}
                x={LANE_X[lane]}
                z={z}
                color={CAR_COLORS[(row * 3 + li * 5) % CAR_COLORS.length]}
                braking={braking}
                scale={pop}
                brakeBar={tr.brakeBars ? 0.8 + row * 0.9 : 0}
              />
            );
          }),
        )}

      {scene.signs?.map((s, i) => (
        <SignBoard key={i} s={s} z={heroZ + s.z} />
      ))}
      {scene.cart && <TamaleCart x={scene.cart.x} z={heroZ + scene.cart.z} />}

      {scene.characters?.map((c, i) => (
        <Stickman
          key={i}
          expression={c.expression}
          label={c.label}
          accessory={c.accessory}
          scale={c.scale}
          position={[c.x, c.y ?? 0, heroZ + c.z]}
        />
      ))}
    </>
  );
};
