import * as T from 'three';
import { block, material, mesh, oval, seeded, tube } from './geometry';
import { makeSanta } from './santa';
import { makeLantern } from './lantern';
import { painted } from './textures';

const snow = material('#f3e6d4', .94);
const pine = material('#244e3c', .82);
const brass = material('#c6a36a', .38, .65);
const iron = material('#543529', .52);
const glow = new T.MeshBasicMaterial({ color: '#805226', toneMapped: false });
const ornament = material('#ae2735', .31, .32);
const bark = new T.CylinderGeometry(.056, .085, .32, 12);
const snowSpecks = () => painted(256, 256, ctx => {
  const random = seeded(512);
  ctx.fillStyle = '#eee6d6';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = i % 3 ? '#ffffff75' : '#9ba8b63b';
    ctx.fillRect(random() * 256, random() * 256, .5 + random() * 2.4, .5 + random() * 1.8);
  }
});
const bulbGeometry = new T.SphereGeometry(.024, 10, 8);

function tree(parent: T.Group, x: number, z: number, scale: number, seed: number) {
  const stand = new T.Group();
  stand.position.set(x, .636, z);
  stand.scale.setScalar(scale);
  parent.add(stand);
  mesh(stand, bark, iron, 0, .15);
  const random = seeded(seed);
  const bulbs = new T.InstancedMesh(bulbGeometry, glow, 32);
  const transform = new T.Matrix4();
  stand.add(bulbs);
  for (let layer = 0; layer < 4; layer++) {
    const radius = .395 - layer * .074;
    const height = .47 - layer * .043;
    const y = .21 + layer * .18;
    const bough = mesh(stand, new T.LatheGeometry([
      new T.Vector2(.018, 0), new T.Vector2(radius * .75, .006), new T.Vector2(radius, .064),
      new T.Vector2(radius * .72, height * .46), new T.Vector2(.024, height), new T.Vector2(0, height),
    ], 22), pine, 0, y);
    bough.rotation.y = layer * .19;
    mesh(stand, new T.LatheGeometry([
      new T.Vector2(radius * .89, .093), new T.Vector2(radius * .76, .143),
      new T.Vector2(radius * .52, height * .65), new T.Vector2(.022, height + .014), new T.Vector2(0, height + .014),
    ], 22), snow, 0, y);
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4 + random() * .32;
      const px = Math.sin(angle) * radius * .88;
      const pz = Math.cos(angle) * radius * .88;
      bulbs.setMatrixAt(layer * 8 + i, transform.makeTranslation(px, y + .12, pz));
      if (i % 3 === 0) oval(stand, ornament, px, y + .062, pz, .028, .029, .028).castShadow = false;
    }
  }
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? .046 : .107;
    const angle = i * Math.PI / 5 + Math.PI / 2;
    if (i === 0) star.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    else star.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  star.closePath();
  mesh(stand, new T.ExtrudeGeometry(star, { depth: .017, bevelSize: .007, bevelThickness: .007, bevelSegments: 1, steps: 1 }), new T.MeshStandardMaterial({ color: '#efbb64', emissive: '#a46126', emissiveIntensity: .65, roughness: .37, metalness: .4 }), 0, 1.13);
  return stand;
}

export function present(parent: T.Group, x: number, z: number, width: number, height: number, color: string, angle: number) {
  const gift = new T.Group();
  gift.position.set(x, .62, z);
  gift.rotation.y = angle;
  parent.add(gift);
  const paper = material(color, .71);
  const ribbon = material('#e7b978', .38, .37);
  block(gift, paper, width, height, width, .025, 0, height / 2);
  block(gift, paper, width + .034, .043, width + .034, .017, 0, height);
  block(gift, ribbon, width * .17, height + .036, width + .039, .012, 0, height / 2 + .007);
  block(gift, ribbon, width + .039, height + .035, width * .17, .012, 0, height / 2 + .008);
  for (const side of [-1, 1]) tube(gift, ribbon, [
    [0,height+.026,0],[side*.063,height+.079,-.022],[side*.1,height+.068,.003],[side*.061,height+.038,.034],[0,height+.027,0],
  ], .012);
}

export function makeDiorama() {
  const root = new T.Group();
  const stage = new T.Group();
  root.add(stage);
  const snowSurface = snow.clone();
  snowSurface.map = snowSpecks();
  snowSurface.bumpMap = snowSurface.map;
  snowSurface.bumpScale = .021;
  block(stage, snowSurface, 3.86, .097, 2.39, .043, 0, .609);
  const trees: { stand: T.Group; speed: number }[] = [];
  for (const [x, z, scale, seed] of [[-1.29,-.18,1.02,25], [1.25,-.29,1.08,26], [-1.61,-.76,.62,27], [1.62,-.8,.67,28], [.77,-.85,.55,29]]) {
    trees.push({ stand: tree(stage, x, z, scale, seed), speed: 0 });
    oval(stage, snowSurface, x, .648, z, .31 * scale, .047, .25 * scale);
  }
  function resetRotation() {
    turntable.rotation.y = 0;
    for (const tree of trees) {
      tree.stand.rotation.y = 0;
      tree.speed = (.27 + Math.random() * .37) * (Math.random() < .5 ? -1 : 1);
    }
    const [first, ...others] = trees;
    if (others.every(tree => Math.sign(tree.speed) === Math.sign(first.speed))) first.speed *= -1;
  }
  const lamp = makeLantern(stage, [-.73, .647, -.11], .44, true);
  present(stage, -1.06, .72, .33, .27, '#a32d3d', .14);
  present(stage, .95, .73, .31, .22, '#ba3632', -.35);
  present(stage, 1.28, .51, .24, .19, '#b38c53', .18);
  const turntable = new T.Group();
  turntable.scale.setScalar(.90);
  turntable.position.set(0, .719, .23);
  stage.add(turntable);
  mesh(turntable, new T.CylinderGeometry(.826, .878, .147, 64), brass);
  mesh(turntable, new T.CylinderGeometry(.767, .795, .04, 64), snow, 0, .083);
  const ring = mesh(turntable, new T.TorusGeometry(.81, .017, 8, 64), brass, 0, .052);
  ring.rotation.x = Math.PI * .5;
  const santa = makeSanta();
  santa.root.position.y = .103;
  turntable.add(santa.root);
  root.visible = false;
  resetRotation();
  return {
    root, stage, turntable, santa, lamp, resetRotation,
    rotateTrees(dt: number) {
      for (const { stand, speed } of trees) stand.rotation.y += speed * dt;
    },
    setLights(amount: number) {
      glow.color.setRGB(.25 + amount * .75, .11 + amount * .51, .025 + amount * .22);
    },
  };
}
