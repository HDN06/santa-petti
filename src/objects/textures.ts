import * as T from 'three';
import { seeded } from './geometry';

export function painted(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function woodgrain() {
  return painted(1024, 512, ctx => {
    const random = seeded(25);
    const grain = ctx.createLinearGradient(0, 0, 0, 512);
    grain.addColorStop(0, '#65402e');
    grain.addColorStop(.42, '#825038');
    grain.addColorStop(.75, '#593323');
    grain.addColorStop(1, '#784832');
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 1950; i++) {
      const y = random() * 530 - 9;
      const phase = random() * 7;
      const amplitude = 2 + random() * 12;
      ctx.beginPath();
      for (let x = 0; x <= 1024; x += 8) {
        const knot = Math.exp(-(((x - 624) / 145) ** 2)) * Math.sin(y * .023) * 17;
        const line = y + Math.sin(x * .012 + phase) * amplitude + knot + Math.cos(x * .045 + phase) * 1.3;
        if (x === 0) ctx.moveTo(x, line);
        else ctx.lineTo(x, line);
      }
      ctx.lineWidth = .3 + random() * 2.5;
      ctx.strokeStyle = i % 4 ? `rgba(24,7,3,${random() * .23})` : `rgba(251,158,87,${random() * .26})`;
      ctx.stroke();
    }
  });
}

export function nightscape(w: number, h: number, windowView = false) {
  return painted(w, h, ctx => {
    const random = seeded(windowView ? 230 : 404);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#080f20');
    sky.addColorStop(.66, '#182c43');
    sky.addColorStop(1, '#4c6680');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const moonX = w * (windowView ? .23 : .77);
    const moonY = h * .22;
    const moonSize = h * .099;
    const halo = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, moonSize * 4);
    halo.addColorStop(0, '#f4c78153');
    halo.addColorStop(1, '#f4c78100');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonSize, -.85, 3.9);
    ctx.quadraticCurveTo(moonX + moonSize * .54, moonY + moonSize * .67, moonX + Math.cos(-.85) * moonSize, moonY + Math.sin(-.85) * moonSize);
    ctx.fillStyle = '#ffd589';
    ctx.fill();

    for (let i = 0; i < 185; i++) {
      const x = random() * w;
      const y = random() * h * .77;
      const r = .35 + random() ** 4 * 2.1;
      ctx.fillStyle = `rgba(255,226,171,${.15 + random() * .72})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let row = 0; row < 3; row++) {
      const horizon = h * (.68 + row * .14);
      ctx.fillStyle = ['#243b53', '#182b3d', '#101d2a'][row];
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 48; x += 32) ctx.lineTo(x, horizon - random() * h * (.19 - row * .039));
      ctx.lineTo(w, h);
      ctx.fill();
    }
    for (let i = 0; i < (windowView ? 24 : 34); i++) {
      const x = i * w / (windowView ? 23 : 33) + random() * 24;
      const foot = h * (.86 + random() * .13);
      const height = h * (.1 + random() ** 2 * (windowView ? .53 : .22));
      for (let level = 0; level < 5; level++) {
        const y = foot - height + level * height * .14;
        const span = height * (.062 + level * .038);
        ctx.fillStyle = i % 3 ? '#0b1720' : '#142634';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + span, y + height * .36);
        ctx.quadraticCurveTo(x, y + height * .31, x - span, y + height * .36);
        ctx.fill();
        if (windowView) {
          ctx.strokeStyle = '#6f8da38a';
          ctx.lineWidth = Math.max(1, height * .013);
          ctx.beginPath();
          ctx.moveTo(x, y + 1);
          ctx.quadraticCurveTo(x + span * .64, y + height * .24, x + span, y + height * .32);
          ctx.stroke();
        }
      }
    }
    if (windowView) {
      const x = w * .75;
      const y = h * .83;
      const s = h * .22;
      ctx.fillStyle = '#263d50';
      ctx.fillRect(x - s * .43, y - s * .37, s * .86, s * .43);
      ctx.beginPath();
      ctx.moveTo(x - s * .55, y - s * .37);
      ctx.lineTo(x, y - s * .85);
      ctx.lineTo(x + s * .55, y - s * .37);
      ctx.fillStyle = '#58758d';
      ctx.fill();
      for (const offset of [-.25, .09]) {
        ctx.shadowBlur = 18;
        ctx.shadowColor = '#fbaa4a';
        ctx.fillStyle = '#ffd58a';
        ctx.fillRect(x + s * offset, y - s * .22, s * .15, s * .16);
      }
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#b4c9da';
      ctx.fillRect(0, h * .97, w, h * .03);
    }
  });
}
