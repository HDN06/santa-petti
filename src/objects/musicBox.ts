import * as T from 'three';
import { block, material, mesh, oval, seeded, tube } from './geometry';

import { nightscape, painted, woodgrain } from './textures';

const malayalamFace = '"Noto Sans Malayalam", "Malayalam Sangam MN", "Kartika", "Nirmala UI", sans-serif';

function plateShape() {
  const shape = new T.Shape();
  shape.moveTo(-.88, -.191);
  shape.lineTo(.88, -.191);
  shape.quadraticCurveTo(.919, -.125, .98, -.105);
  shape.lineTo(.98, .105);
  shape.quadraticCurveTo(.918, .122, .88, .191);
  shape.lineTo(-.88, .191);
  shape.quadraticCurveTo(-.919, .124, -.98, .105);
  shape.lineTo(-.98, -.105);
  shape.quadraticCurveTo(-.919, -.124, -.88, -.191);
  return shape;
}

function inscription() {
  return painted(1024, 216, ctx => {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#68411c';
    for (const inset of [18, 25]) {
      ctx.beginPath();
      ctx.roundRect(inset, inset, 1024 - inset * 2, 216 - inset * 2, 24);
      ctx.stroke();
    }
    function engrave(text: string, y: number) {
      ctx.fillStyle = '#ffe1a7';
      ctx.fillText(text, 512, y + 2);
      ctx.fillStyle = '#3e2413';
      ctx.fillText(text, 512, y);
    }
    ctx.font = 'bold 91px Georgia';
    engrave('Santa Petti', 82);
    ctx.font = '600 41px ' + malayalamFace;
    engrave('സാന്റാ പെട്ടി', 157);
  });
}

export function makeMusicBox() {
  const group = new T.Group();
  const wood = material('#dda783', .36);
  wood.map = woodgrain();
  wood.bumpMap = wood.map;
  wood.bumpScale = .024;
  const edge = material('#86513c', .36);
  edge.map = wood.map;
  const dark = material('#331b1b', .6);
  const brass = material('#c6a36a', .31, .73);
  const gold = material('#f1c780', .26, .63);
  const oxidized = material('#775034', .44, .62);
  const lining = material('#5c2430', .89);
  const seam = new T.MeshBasicMaterial({ depthWrite: false, color: '#ffbd66', transparent: true, opacity: 0 });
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

  const plaque = new T.ExtrudeGeometry(plateShape(), {
    depth: .025, bevelThickness: .014, bevelSize: .014, bevelSegments: 3, steps: 1,
  });
  mesh(group, plaque, oxidized, 0, .788, 1.347).scale.set(1.025, 1.15, 1);
  mesh(group, plaque, gold, 0, .788, 1.38);
  const label = mesh(group, new T.PlaneGeometry(1.73, .365), new T.MeshBasicMaterial({
    map: inscription(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
  }), 0, .787, 1.424);
  label.castShadow = false;
  const latch = new T.Group();
  latch.position.set(0, 1.094, 1.426);
  group.add(latch);
  block(latch, oxidized, .56, .135, .053, .033);
  block(latch, gold, .52, .112, .045, .024, 0, .001, .021);
  const catchRing = mesh(latch, new T.TorusGeometry(.047, .013, 8, 24), brass, 0, -.006, .049);
  for (const side of [-1, 1]) oval(latch, oxidized, side * .192, 0, .052, .017, .017, .008);
  for (const side of [-1, 1]) {
    oval(group, oxidized, side * .911, .784, 1.431, .027, .027, .011);
    const filigree = new T.Group();
    group.add(filigree);
    filigree.scale.x = side;
    const z = 1.366;
    tube(filigree, brass, [[.99,.751,z],[1.14,.749,z],[1.37,.914,z],[1.57,.906,z],[1.62,.826,z],[1.54,.793,z],[1.49,.851,z]], .012);
    tube(filigree, brass, [[1.03,.715,z],[1.24,.71,z],[1.43,.665,z],[1.64,.69,z],[1.67,.755,z]], .009);
    for (const [x, y, angle] of [[1.17,.77,-.8],[1.29,.85,.72],[1.41,.92,1.05],[1.55,.9,-.8],[1.29,.691,-1],[1.44,.674,.8],[1.62,.72,-.65],[1.73,.769,1.4]]) {
      const leaf = oval(filigree, gold, x, y, z + .005, .023, .06, .011);
      leaf.rotation.z = angle;
    }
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
  block(hinge, lining, 4.04, .052, 2.5, .045, 0, -.009, 1.36);
  const picture = mesh(hinge, new T.PlaneGeometry(3.8, 2.25), new T.MeshBasicMaterial({
    map: nightscape(768, 464), toneMapped: false,
  }), 0, -.047, 1.36);
  picture.rotation.x = Math.PI / 2;
  picture.castShadow = picture.receiveShadow = false;
  for (const side of [-1, 1]) {
    block(hinge, brass, .034, .026, 2.31, .011, side * 1.918, -.04, 1.36);
    block(hinge, brass, 3.87, .026, .033, .011, 0, -.04, 1.36 + side * 1.15);
  }
  const random = seeded(189);
  const stars = new T.BufferGeometry();
  stars.setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 37 }, () => [
    (random() - .5) * 3.57, -.054, 1.13 + random() * 1.23,
  ]).flat(), 3));
  const starLight = new T.PointsMaterial({ color: '#ffce85', size: .023, transparent: true, opacity: .6, depthWrite: false });
  hinge.add(new T.Points(stars, starLight));

  const spindle = new T.Group();
  spindle.position.set(2.16, .795, .54);
  spindle.rotation.y = Math.PI / 2;
  group.add(spindle);
  const socket = mesh(spindle, new T.CylinderGeometry(.179, .179, .104, 24), oxidized);
  const socketTrim = mesh(spindle, new T.TorusGeometry(.139, .018, 9, 28), brass, 0, 0, .055);
  socketTrim.castShadow = false;
  socket.rotation.x = Math.PI / 2;
  const key = new T.Group();
  spindle.add(key);
  const shaft = mesh(key, new T.CylinderGeometry(.061, .082, .49, 20), gold, 0, 0, .254);
  shaft.rotation.x = Math.PI / 2;
  for (const z of [.115, .376]) mesh(key, new T.TorusGeometry(.074, .017, 8, 24), brass, 0, 0, z);
  block(key, gold, .128, .43, .12, .054, 0, 0, .49);
  for (const side of [-1, 1]) {
    const loop = mesh(key, new T.TorusGeometry(.144, .044, 12, 34), gold, 0, side * .221, .49);
    loop.scale.x = .86;
    oval(key, oxidized, 0, side * .402, .492, .048, .045, .047);
  }
  return { group, hinge, key, spindle, seam, catchRing, starLight, woodMap: wood.map, label };
}
