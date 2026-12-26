import * as T from 'three';
import { block, material, mesh, oval, seeded, tube } from './geometry';
import { makeSanta } from './santa';

const snow = material('#f3e6d4', .94);
const pine = material('#244e3c', .82);
const brass = material('#c6a36a', .38, .65);
const iron = material('#543529', .52);
const glow = new T.MeshBasicMaterial({ color: '#ffd68c' });
const bulbGeometry = new T.SphereGeometry(.024, 10, 8);

function tree(parent: T.Group, x: number, z: number, scale: number, seed: number) {
  const stand = new T.Group();
  stand.position.set(x, .636, z);
  stand.scale.setScalar(scale);
  parent.add(stand);
  mesh(stand, new T.CylinderGeometry(.056, .085, .32, 12), iron, 0, .15);
  const random = seeded(seed);
  for (let layer = 0; layer < 4; layer++) {
    const radius = .337 - layer * .063;
    const height = .42 - layer * .042;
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
    for (let i = 0; i < 4; i++) {
      const angle = i * Math.PI / 2 + random() * .68;
      mesh(stand, bulbGeometry, glow, Math.sin(angle) * radius * .88, y + .104, Math.cos(angle) * radius * .88);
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
  mesh(stand, new T.ExtrudeGeometry(star, { depth: .017, bevelSize: .007, bevelThickness: .007, bevelSegments: 1, steps: 1 }), brass, 0, 1.095);
}

function present(parent: T.Group, x: number, z: number, width: number, height: number, color: string, angle: number) {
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
  block(stage, snow, 3.84, .074, 2.35, .035, 0, .611);
  for (const [x, z, scale, seed] of [[-1.32,-.61,1.06,25], [1.34,-.67,1.01,26], [-1.63,.17,.72,27], [1.58,.06,.69,28]]) {
    tree(stage, x, z, scale, seed);
  }
  present(stage, -1.23, .73, .28, .25, '#a32d3d', .14);
  present(stage, 1.04, .71, .23, .196, '#244e3c', -.35);
  present(stage, 1.36, .66, .33, .27, '#9f3442', .18);
  const turntable = new T.Group();
  turntable.position.set(0, .719, .23);
  stage.add(turntable);
  mesh(turntable, new T.CylinderGeometry(.826, .878, .147, 64), brass);
  mesh(turntable, new T.CylinderGeometry(.767, .795, .04, 64), snow, 0, .083);
  const ring = mesh(turntable, new T.TorusGeometry(.81, .017, 8, 64), brass, 0, .052);
  ring.rotation.x = Math.PI * .5;
  const santa = makeSanta();
  santa.root.position.y = .103;
  turntable.add(santa.root);
  return { root, stage, turntable, santa };
}
