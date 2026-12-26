import * as T from 'three';
import { seeded } from '../objects/geometry';

function sprite() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, '#fff');
  gradient.addColorStop(.27, '#fffe');
  gradient.addColorStop(.6, '#fff6');
  gradient.addColorStop(1, '#fff0');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 32, 32);
  return new T.CanvasTexture(canvas);
}

export function makeParticles(scene: T.Scene, mobile: boolean) {
  const random = seeded(1225);
  const map = sprite();
  function cloud(count: number, color: string, size: number, area: [number, number, number], origin: [number, number, number]) {
    const geometry = new T.BufferGeometry();
    const points = new Float32Array(count * 3);
    const speed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < 3; j++) points[i * 3 + j] = (random() - .5) * area[j] + origin[j];
      speed[i] = .1 + random() * .34;
    }
    const positions = new T.BufferAttribute(points, 3).setUsage(T.DynamicDrawUsage);
    geometry.setAttribute('position', positions);
    const material = new T.PointsMaterial({ color, size, map, transparent: true, opacity: 0, depthWrite: false });
    const group = new T.Points(geometry, material);
    group.frustumCulled = false;
    scene.add(group);
    return {
      material,
      update(dt: number, time: number, direction: number) {
        if (material.opacity < .005) return;
        const limit = origin[1] - area[1] / 2;
        for (let i = 0; i < count; i++) {
          points[i * 3] += Math.cos(time * .84 + i) * dt * .075;
          points[i * 3 + 1] += speed[i] * dt * direction;
          if (points[i * 3 + 1] < limit) points[i * 3 + 1] += area[1];
          if (points[i * 3 + 1] >= limit + area[1]) points[i * 3 + 1] -= area[1];
        }
        positions.needsUpdate = true;
      },
    };
  }
  const ambient = cloud(mobile ? 65 : 130, '#e8d5b6', .038, [18, 8, 11], [0, 3, -.7]);
  const flakes = cloud(mobile ? 36 : 84, '#fff4de', .042, [4.5, 3.8, 2.8], [0, 2.38, .15]);
  const sparks = cloud(mobile ? 23 : 54, '#f9bd68', .06, [4.4, 2.4, 2.7], [0, 1.73, .18]);
  return (dt: number, time: number, magic: number, snow: number, reduced: boolean) => {
    ambient.material.opacity = reduced ? .24 : .48;
    flakes.material.opacity = snow * .69;
    sparks.material.opacity = magic * .82;
    if (reduced) return;
    ambient.update(dt, time, -1);
    flakes.update(dt, time, -1);
    sparks.update(dt, time, 1);
  };
}
