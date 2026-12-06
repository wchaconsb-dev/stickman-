import {Billboard} from '@react-three/drei';
import {useMemo} from 'react';
import * as THREE from 'three';
import type {Accessory, Expression} from '../script';

// A flat 2D hand-drawn-style sprite living inside the 3D world (always faces camera).
function drawStickman(expr: Expression, label?: string, accessory?: Accessory) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 768;
  const g = c.getContext('2d')!;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = '#111';
  const line = (a: number, b: number, c2: number, d: number) => {
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(c2, d);
    g.stroke();
  };

  // body + limbs
  g.lineWidth = 20;
  line(256, 280, 256, 520);
  const armsUp = expr === 'shocked' || expr === 'angry';
  line(256, 340, 130, armsUp ? 230 : 450);
  line(256, 340, 382, armsUp ? 230 : 450);
  line(256, 520, 170, 720);
  line(256, 520, 342, 720);

  if (accessory === 'sash') {
    // mayor's sash: diagonal red/white/green band
    const cols = ['#2e9e44', '#ffffff', '#e63946'];
    cols.forEach((col, i) => {
      g.strokeStyle = col;
      g.lineWidth = 16;
      line(200 + i * 14, 300, 300 + i * 14, 500);
    });
    g.strokeStyle = '#111';
  }
  if (accessory === 'cash' || accessory === 'pepe') {
    // green bills fanned in the right hand
    for (let i = 0; i < 3; i++) {
      g.save();
      g.translate(388, armsUp ? 225 : 445);
      g.rotate(-0.4 + i * 0.35);
      g.fillStyle = '#4caf50';
      g.lineWidth = 6;
      g.fillRect(-10, -70, 46, 80);
      g.strokeRect(-10, -70, 46, 80);
      g.fillStyle = '#1b5e20';
      g.font = '900 40px sans-serif';
      g.fillText('$', 2, -18);
      g.restore();
    }
  }

  // head
  g.fillStyle = '#fff';
  g.lineWidth = 16;
  g.beginPath();
  g.arc(256, 170, 110, 0, Math.PI * 2);
  g.fill();
  g.stroke();

  // face
  g.lineWidth = 12;
  g.fillStyle = '#111';
  const eye = (x: number) => {
    g.beginPath();
    if (expr === 'sleepy') {
      line(x - 18, 150, x + 18, 150);
    } else {
      g.arc(x, 150, expr === 'shocked' ? 16 : 11, 0, Math.PI * 2);
      g.fill();
    }
  };
  eye(215);
  eye(297);
  if (expr === 'angry') {
    line(190, 115, 235, 132);
    line(322, 115, 277, 132);
  }
  if (accessory === 'mustache-hat' || accessory === 'pepe') {
    // big mustache + straw hat
    g.beginPath();
    g.ellipse(232, 200, 30, 12, 0.2, 0, Math.PI * 2);
    g.ellipse(280, 200, 30, 12, -0.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f2c94c';
    g.beginPath();
    g.ellipse(256, 78, 150, 26, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(256, 50, 70, 50, 0, Math.PI, 0);
    g.fill();
    g.stroke();
    g.fillStyle = '#111';
  }
  g.beginPath();
  if (expr === 'happy') g.arc(256, 205, 45, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (expr === 'shocked') g.ellipse(256, 225, 22, 32, 0, 0, Math.PI * 2);
  else if (expr === 'angry') g.arc(256, 250, 40, 1.15 * Math.PI, 1.85 * Math.PI);
  else {
    g.moveTo(225, 228);
    g.lineTo(287, 228);
  }
  g.stroke();

  if (label) {
    g.font = '900 64px sans-serif';
    g.textAlign = 'center';
    g.lineWidth = 14;
    g.strokeStyle = '#111';
    g.fillStyle = '#ffd400';
    g.strokeText(label, 256, 60);
    g.fillText(label, 256, 60);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const Stickman: React.FC<{
  expression: Expression;
  position: [number, number, number];
  label?: string;
  accessory?: Accessory;
  scale?: number;
}> = ({expression, position, label, accessory, scale = 2.4}) => {
  const tex = useMemo(() => drawStickman(expression, label, accessory), [expression, label, accessory]);
  return (
    <Billboard position={position}>
      <mesh position={[0, scale * 0.75, 0]}>
        <planeGeometry args={[scale, scale * 1.5]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.05} toneMapped={false} />
      </mesh>
    </Billboard>
  );
};
