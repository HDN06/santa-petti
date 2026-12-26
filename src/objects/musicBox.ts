import * as T from 'three';
import { block, material, mesh, oval, seeded, tube } from './geometry';

function walnut() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const context = canvas.getContext('2d')!;
  const random = seeded(25);
  context.fillStyle = '#6e422f';
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < 1540; i++) {
    const y = random() * 400 - 8;
    const shift = random() * 800;
    const amplitude = 1 + random() * 13;
    context.beginPath();
    for (let x = 0; x <= 768; x += 6) {
      const wave = y + Math.sin((x + shift) / 115) * amplitude + Math.cos((x - shift) / 39) * 1.25;
      if (x === 0) context.moveTo(x, wave);
      else context.lineTo(x, wave);
    }
    context.lineWidth = .35 + random() * 2.6;
    context.strokeStyle = i % 3 ? `rgba(33,13,14,${random() * .15})` : `rgba(235,154,90,${random() * .12})`;
    context.stroke();
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function inscription() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 190;
  const ctx = canvas.getContext('2d')!;
  ctx.strokeStyle = '#543823';
  ctx.fillStyle = '#301c16';
  ctx.lineWidth = 3;
  ctx.strokeRect(110, 24, 548, 142);
  ctx.strokeRect(121, 34, 526, 122);
  ctx.textAlign = 'center';
  ctx.font = '50px Georgia';
  ctx.fillText('December No. 25', 384, 103);
  ctx.font = '17px Georgia';
  ctx.fillText('✦   M U S I C A L   C O L L E C T I O N   ✦', 384, 137);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function makeMusicBox() {
  const group = new T.Group();
  const wood = material('#d4ab92', .42);
  wood.map = walnut();
  wood.bumpMap = wood.map;
  wood.bumpScale = .024;
  const edge = material('#86513c', .36);
  edge.map = wood.map;
  const dark = material('#331b1b', .6);
  const brass = material('#c6a36a', .32, .7);
  const gold = material('#edc783', .29, .58);
  const oxidized = material('#775034', .44, .62);
  const lining = material('#5c2430', .89);
  const seam = new T.MeshBasicMaterial({ color: '#ffbd66', transparent: true, opacity: 0 });
  const width = 4.24;
  const depth = 2.72;
  const top = 1.13;
  const face = depth / 2;

  block(group, dark, 4.15, .22, 2.64, .1, 0, .24);
  block(group, wood, 4.3, .19, 2.78, .085, 0, .34);
  block(group, edge, 4.36, .085, 2.82, .04, 0, .425);
  block(group, dark, 4.14, .045, 2.65, .021, 0, .486);
  block(group, wood, width, .64, .18, .073, 0, .796, face - .092);
  block(group, wood, width, .64, .18, .073, 0, .796, -face + .092);
  for (const side of [-1, 1]) {
    block(group, wood, .2, .64, 2.61, .075, side * 2.015, .796);
    for (const end of [-1, 1]) {
      oval(group, oxidized, side * 1.74, .155, end * 1.03, .225, .15, .203);
      oval(group, brass, side * 1.74, .119, end * 1.03, .173, .112, .16);
      block(group, brass, .11, .53, .21, .046, side * 2.073, .814, end * 1.258);
      block(group, brass, .22, .53, .068, .032, side * 1.99, .814, end * 1.346);
      for (const y of [.619, .998]) oval(group, gold, side * 1.99, y, end * 1.384, .031, .031, .014);
    }
  }
  block(group, lining, 3.91, .11, 2.48, .053, 0, .556);
  block(group, edge, 4.33, .079, 2.8, .032, 0, 1.091);
  const glowSeam = block(group, seam, 4.26, .024, 2.734, .011, 0, 1.139);
  glowSeam.castShadow = false;

  block(group, oxidized, 1.87, .431, .068, .031, 0, .787, 1.364);
  block(group, gold, 1.79, .367, .065, .03, 0, .786, 1.396);
  const label = mesh(group, new T.PlaneGeometry(1.75, .352), new T.MeshBasicMaterial({
    map: inscription(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
  }), 0, .786, 1.43);
  label.castShadow = false;
  for (const side of [-1, 1]) {
    oval(group, oxidized, side * .79, .784, 1.432, .027, .027, .011);
    const filigree = new T.Group();
    group.add(filigree);
    filigree.scale.x = side;
    const z = 1.366;
    tube(filigree, brass, [[.99,.751,z],[1.14,.749,z],[1.37,.914,z],[1.57,.906,z],[1.62,.826,z],[1.54,.793,z],[1.49,.851,z]], .012);
    tube(filigree, brass, [[1.03,.715,z],[1.24,.71,z],[1.43,.665,z],[1.64,.69,z],[1.67,.755,z]], .009);
    for (let i = 0; i < 3; i++) oval(filigree, gold, 1.73 + i * .062, .786, z, .018 - i * .003, .018 - i * .003, .009);
    const lock = block(group, brass, .11, .055, .04, .014, side * .34, 1.088, 1.4);
    lock.rotation.z = side * .11;
  }

  const hinge = new T.Group();
  hinge.position.set(0, top, -1.36);
  group.add(hinge);
  block(hinge, wood, 4.35, .245, 2.81, .103, 0, .128, 1.36);
  block(hinge, edge, 4.11, .1, 2.57, .045, 0, .253, 1.36);
  block(hinge, wood, 3.96, .078, 2.42, .037, 0, .307, 1.36);
  block(hinge, brass, 4.27, .029, 2.735, .013, 0, .09, 1.36);
  for (const side of [-1, 1]) {
    block(hinge, brass, 3.59, .009, .021, .004, 0, .35, 1.36 + side * .999);
    block(hinge, brass, .021, .009, 1.99, .004, side * 1.79, .35, 1.36);
    block(hinge, brass, .43, .014, .43, .006, side * 1.795, .35, 1.36 + side * 1.004).rotation.y = Math.PI / 4;
    const pin = mesh(group, new T.CylinderGeometry(.074, .074, .6, 20), brass, side * 1.27, top, -1.38);
    pin.rotation.z = Math.PI / 2;
    block(hinge, brass, .39, .075, .24, .025, side * 1.27, .04, .11);
  }
  const crest = mesh(hinge, new T.TorusGeometry(.305, .016, 8, 40), gold, 0, .35, 1.36);
  crest.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    const radius = i % 2 ? .12 : .192;
    const petal = oval(hinge, gold, Math.sin(angle) * radius / 2, .35, 1.36 + Math.cos(angle) * radius / 2, .018, .01, radius * .58);
    petal.rotation.y = angle;
  }
  block(hinge, lining, 3.84, .051, 2.31, .025, 0, -.004, 1.36);
  const innerFrame = mesh(hinge, new T.TorusGeometry(.48, .022, 10, 48), brass, 0, -.034, 1.36);
  innerFrame.rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6;
    oval(hinge, brass, Math.sin(angle) * .36, -.037, 1.36 + Math.cos(angle) * .36, .035, .013, .036);
  }

  const spindle = new T.Group();
  spindle.position.set(2.16, .795, .54);
  spindle.rotation.y = Math.PI / 2;
  group.add(spindle);
  const socket = mesh(spindle, new T.CylinderGeometry(.179, .179, .104, 24), oxidized);
  socket.rotation.x = Math.PI / 2;
  const key = new T.Group();
  spindle.add(key);
  const shaft = mesh(key, new T.CylinderGeometry(.061, .082, .49, 20), gold, 0, 0, .254);
  shaft.rotation.x = Math.PI / 2;
  block(key, gold, .128, .43, .12, .054, 0, 0, .49);
  for (const side of [-1, 1]) {
    const loop = mesh(key, new T.TorusGeometry(.144, .044, 12, 34), gold, 0, side * .221, .49);
    loop.scale.x = .86;
    oval(key, oxidized, 0, side * .402, .492, .048, .045, .047);
  }
  return { group, hinge, key, spindle, seam };
}
