import * as T from 'three';
import { block, material, mesh, oval, seeded, tube } from './geometry';
import { makeLantern } from './lantern';
import { nightscape, painted } from './textures';

const evergreen = material('#203a2a', .84);
const holly = material('#355333', .6);
const berry = material('#940f24', .28);
const twig = material('#674825', .86);
const ribbon = material('#a72c38', .53);
const cones = material('#784423', .76);

function surface(parent: T.Group, w: number, h: number, mat: T.Material, x: number, y: number, z: number) {
  const plane = mesh(parent, new T.PlaneGeometry(w, h), mat, x, y, z);
  plane.castShadow = false;
  return plane;
}

function garland(parent: T.Group, x: number, y: number, z: number, angle: number, scale = 1) {
  const branch = new T.Group();
  parent.add(branch);
  branch.position.set(x, y, z);
  branch.rotation.y = angle;
  branch.scale.setScalar(scale);
  tube(branch, twig, [[-.85,0,0],[-.2,.03,.01],[.45,.035,.07],[.93,.08,.12]], .021);
  const random = seeded(214);
  const needle = new T.ConeGeometry(.023, .32, 4);
  const needles = new T.InstancedMesh(needle, evergreen, 116);
  const transform = new T.Object3D();
  const direction = new T.Vector3();
  const axis = new T.Vector3(0, 1, 0);
  for (let i = 0; i < needles.count; i++) {
    const end = i % 2 ? -1 : 1;
    const along = -.73 + random() * 1.58;
    const offset = random() * .17 + .045;
    transform.position.set(along, .045 + random() * .07, offset * end);
    direction.set(.44, .10 + random() * .4, end * (.27 + random() * .51)).normalize();
    transform.quaternion.setFromUnitVectors(axis, direction);
    transform.scale.setScalar(.55 + random() * .85);
    transform.updateMatrix();
    needles.setMatrixAt(i, transform.matrix);
  }
  needles.receiveShadow = true;
  branch.add(needles);
  for (const [px, pz] of [[-.38,.13],[-.12,.25],[-.19,-.17],[.33,.06]]) {
    const leaf = oval(branch, holly, px, .10, pz, .17, .029, .075);
    leaf.rotation.y = pz > 0 ? -.6 : .7;
  }
  for (const [px, py, pz] of [[-.21,.13,.06],[-.32,.16,.102],[-.16,.17,.155],[-.27,.22,.13]]) oval(branch, berry, px, py, pz, .063, .064, .061);
  return branch;
}

function parcel(parent: T.Group, x: number, z: number, w: number, h: number, paper: string, angle: number) {
  const gift = new T.Group();
  gift.position.set(x, h / 2 - .06, z);
  gift.rotation.y = angle;
  parent.add(gift);
  block(gift, material(paper, .77), w, h, w * .77, .049);
  block(gift, ribbon, w * .13, h + .02, w * .79, .013);
  block(gift, ribbon, w + .02, h + .022, .11, .013);
  for (const side of [-1, 1]) tube(gift, ribbon, [
    [0,h/2+.013,0],[side*w*.23,h/2+.16,-.04],[side*w*.32,h/2+.087,.035],[0,h/2+.015,0],
  ], .026);
}

function cone(parent: T.Group, x: number, z: number, scale: number) {
  const root = new T.Group();
  root.position.set(x, -.055, z);
  root.rotation.z = -.19;
  root.scale.setScalar(scale);
  parent.add(root);
  const seeds = new T.InstancedMesh(new T.SphereGeometry(1, 9, 6), cones, 55);
  const transform = new T.Object3D();
  for (let i = 0; i < 55; i++) {
    const angle = i * 2.39996;
    const fraction = i / 54;
    const radius = .16 * Math.sin(Math.PI * (.18 + fraction * .8));
    transform.position.set(Math.cos(angle) * radius, .035 + fraction * .45, Math.sin(angle) * radius);
    transform.rotation.set(0, -angle, -.45);
    transform.scale.set(.106 * (1 - fraction * .52), .044, .066);
    transform.updateMatrix();
    seeds.setMatrixAt(i, transform.matrix);
  }
  seeds.receiveShadow = true;
  root.add(seeds);
}

function snowGlobe(parent: T.Group) {
  const globe = new T.Group();
  globe.position.set(-3.22, -.05, 1.02);
  parent.add(globe);
  const timber = material('#4b2919', .37);
  const trim = material('#ad8151', .44, .52);
  const snow = material('#d1d8d4', .9);
  mesh(globe, new T.CylinderGeometry(.327, .364, .12, 36), timber, 0, .06);
  mesh(globe, new T.CylinderGeometry(.32, .345, .04, 36), trim, 0, .128);
  oval(globe, snow, 0, .163, 0, .269, .066, .269);
  const house = block(globe, material('#976039', .87), .19, .19, .16, .009, .05, .279);
  house.rotation.y = -.13;
  const roof = mesh(globe, new T.ConeGeometry(.158, .118, 4), snow, .05, .425);
  roof.rotation.y = Math.PI / 4 - .13;
  const window = new T.MeshBasicMaterial({ color: '#ffca76', toneMapped: false });
  for (const x of [.015,.08]) block(globe, window, .032, .054, .009, .002, x, .285, .083);
  for (let i = 0; i < 3; i++) mesh(globe, new T.ConeGeometry(.112 - i * .023, .13, 10), evergreen, -.11, .23 + i * .063, .052);
  const shell = mesh(globe, new T.SphereGeometry(.329, 30, 20), new T.MeshPhysicalMaterial({
    color: '#d7e9ee', roughness: .13, metalness: .24, transparent: true, opacity: .23, depthWrite: false,
  }), 0, .455);
  shell.castShadow = shell.receiveShadow = false;
  const random = seeded(52);
  const points = new T.BufferGeometry();
  points.setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 75 }, () => {
    const radius = random() ** (1 / 3) * .30;
    const polarY = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const edge = radius * Math.sqrt(1 - polarY * polarY);
    return [Math.cos(angle) * edge, .455 + polarY * radius, Math.sin(angle) * edge];
  }).flat(), 3));
  globe.add(new T.Points(points, new T.PointsMaterial({ color: '#ffe1af', size: .010 })));
}

export function makeRoom(scene: T.Scene, grain: T.Texture) {
  const room = new T.Group();
  scene.add(room);
  const wallWood = material('#3c2722', .87);
  wallWood.map = grain;
  const wall = surface(room, 36, 13, wallWood, 0, 4, -4.12);
  wall.receiveShadow = false;
  const table = material('#9c6541', .40, .06);
  const tableGrain = grain.clone();
  tableGrain.wrapS = tableGrain.wrapT = T.RepeatWrapping;
  tableGrain.repeat.set(3.4, 1.65);
  table.map = tableGrain;
  table.bumpMap = tableGrain;
  table.bumpScale = .039;
  surface(room, 44, 18, table, 0, -.075, 2.8).rotation.x = -Math.PI / 2;
  for (const z of [-2.9,-1.2,.79,2.3,3.8,5.4]) {
    const seam = block(room, wallWood, 26, .008, .016, .002, 0, -.069, z);
    seam.castShadow = false;
  }

  const plaid = painted(512, 320, ctx => {
    const rng = seeded(25);
    ctx.fillStyle = '#7c2028';
    ctx.fillRect(0, 0, 512, 320);
    for (let y = 0; y < 320; y += 48) {
      ctx.fillStyle = '#302d22a8';
      ctx.fillRect(0, y, 512, 13);
      ctx.fillStyle = '#ffc180c0';
      ctx.fillRect(0, y + 13, 512, 2);
      ctx.fillRect(0, y + 25, 512, 1);
    }
    for (let x = 0; x < 512; x += 49) {
      ctx.fillStyle = '#282d22ad';
      ctx.fillRect(x, 0, 14, 320);
      ctx.fillStyle = '#f5c083ce';
      ctx.fillRect(x + 14, 0, 2, 320);
      ctx.fillRect(x + 26, 0, 1, 320);
    }
    for (let i = 0; i < 26000; i++) {
      ctx.fillStyle = i % 2 ? '#e8bd8034' : '#1b100f50';
      ctx.fillRect(rng() * 512, rng() * 320, .8, 1.4);
    }
  });
  const fabric = material('#f2d1b8', .98);
  fabric.map = plaid;
  fabric.bumpMap = plaid;
  fabric.bumpScale = .015;
  block(room, fabric, 5.42, .085, 3.5, .041, .025, -.033, .13);
  const clothRim = block(room, material('#5c2020', .91), 5.47, .03, 3.56, .014, .025, -.057, .13);
  clothRim.castShadow = false;

  const trim = material('#835438', .40, .05);
  trim.map = grain;
  const windowX = 4.77;
  const windowY = 3.18;
  const windowWidth = 4.75;
  const windowHeight = 4.8;
  const windowPlane = surface(room, windowWidth, windowHeight, new T.MeshBasicMaterial({
    map: nightscape(768, 768, true), toneMapped: false,
  }), windowX, windowY, -4.01);
  windowPlane.receiveShadow = false;
  for (const side of [-1, 1]) {
    block(room, trim, .26, windowHeight + .4, .29, .04, windowX + side * windowWidth / 2, windowY, -3.94);
    block(room, trim, windowWidth + .43, .25, .32, .03, windowX, windowY + side * windowHeight / 2, -3.94);
  }
  block(room, trim, .14, windowHeight, .22, .029, windowX, windowY, -3.86);
  block(room, trim, windowWidth, .15, .22, .026, windowX, windowY + .42, -3.86);
  block(room, trim, windowWidth + .5, .14, .63, .043, windowX, windowY - windowHeight / 2 - .11, -3.83);

  const snowCount = 100;
  const snowGeometry = new T.BufferGeometry();
  const snowPositions = new Float32Array(snowCount * 3);
  const random = seeded(626);
  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = windowX + (random() - .5) * (windowWidth - .16);
    snowPositions[i * 3 + 1] = windowY + (random() - .5) * (windowHeight - .14);
    snowPositions[i * 3 + 2] = -3.988;
  }
  const snowBuffer = new T.BufferAttribute(snowPositions, 3).setUsage(T.DynamicDrawUsage);
  snowGeometry.setAttribute('position', snowBuffer);
  room.add(new T.Points(snowGeometry, new T.PointsMaterial({ size: .035, color: '#bddef8', transparent: true, opacity: .68, depthWrite: false })));

  const sides = new T.Group();
  room.add(sides);
  for (let i = 0; i < 5; i++) {
    const cover = ['#734634','#573024','#6d3c28','#55432a','#443228'][i];
    const book = new T.Group();
    book.position.set(-4.13 + i * .224, -.06, -.94 - i * .034);
    book.rotation.z = (i % 3 - 1) * .072;
    sides.add(book);
    const h = 2.1 - i * .23;
    const leather = material(cover, .68);
    block(book, material('#ad8763', .84), .208, h - .068, .59, .028, 0, h / 2);
    block(book, leather, .224, h, .125, .037, 0, h / 2, .31);
    for (const side of [-1, 1]) block(book, leather, .021, h, .66, .009, side * .116, h / 2, .04);
    for (const offset of [.123,.24,h - .26,h - .14]) block(book, material('#977046', .57, .39), .182, .019, .02, .008, 0, offset, .377);
  }
  const lantern = makeLantern(sides, [-4.17, -.065, .54], 1.85);
  const lanternLight = new T.PointLight('#ffac50', 15, 8.5, 2);
  lanternLight.position.copy(lantern.glowPosition).z += .29;
  sides.add(lanternLight);
  snowGlobe(sides);
  parcel(sides, 4.31, .77, 1.25, .67, '#bd8c56', -.17);
  parcel(sides, 5.18, -.04, .92, .81, '#77343c', .2);
  cone(sides, 3.64, 1.93, 1.24);
  cone(sides, 4.74, 2.07, .92);
  garland(sides, -4.29, -.053, 2.13, -.30, 1.35);
  garland(sides, 4.34, -.054, 2.71, .57, 1.1);
  garland(sides, -4.61, 3.97, -2.2, -.42, 1.27).rotation.z = -.41;
  garland(sides, -5.1, 3.64, -2.08, -.1, .98).rotation.z = .28;
  const candleWax = material('#8a3223', .56);
  mesh(sides, new T.CylinderGeometry(.188, .198, .38, 28), candleWax, 5.04, .13, 2.28);
  oval(sides, material('#bf7660', .61), 5.04, .313, 2.28, .163, .02, .162);
  const candle = oval(sides, new T.MeshBasicMaterial({ color: '#ffe4a0', toneMapped: false }), 5.04, .397, 2.28, .027, .071, .027);
  candle.castShadow = false;
  const candleLight = new T.PointLight('#ffc17b', 4, 3.1, 2);
  candleLight.position.set(5.04, .47, 2.28);
  sides.add(candleLight);

  return {
    update(dt: number, time: number, reduced: boolean, compact: boolean) {
      sides.visible = !compact;
      if (reduced) return;
      for (let i = 0; i < snowCount; i++) {
        const index = i * 3 + 1;
        snowPositions[index] -= dt * (.079 + i % 7 * .011);
        if (snowPositions[index] < windowY - windowHeight / 2 + .07) snowPositions[index] += windowHeight - .14;
      }
      snowBuffer.needsUpdate = true;
      candle.scale.y = .069 + Math.sin(time * 9) * .008;
      lantern.wick.scale.y = .064 + Math.sin(time * 11) * .005;
      lanternLight.intensity = 15 + Math.sin(time * 13) * .8 + Math.cos(time * 7) * .6;
    },
  };
}

export function reflectionMap() {
  const texture = painted(320, 160, ctx => {
    ctx.fillStyle = '#b49b88';
    ctx.fillRect(0, 0, 320, 160);
    for (const [x, y, radius, color] of [[70, 76, 104, '#ffe4be'], [244, 65, 76, '#a2caff']] as const) {
      const light = ctx.createRadialGradient(x, y, 3, x, y, radius);
      light.addColorStop(0, color);
      light.addColorStop(1, color + '00');
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, 320, 160);
    }
    ctx.fillStyle = '#fff0cd';
    ctx.fillRect(35, 53, 37, 32);
    ctx.fillStyle = '#b9d7f4';
    ctx.fillRect(214, 44, 45, 54);
  });
  texture.mapping = T.EquirectangularReflectionMapping;
  return texture;
}
