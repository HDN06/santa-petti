import * as T from 'three';
import { block, material, mesh, oval, tube } from './geometry';

export function makeSanta() {
  const root = new T.Group();
  const figure = new T.Group();
  root.add(figure);
  const coat = material('#af2539', 0.68);
  const coatShade = material('#821f2f', 0.66);
  const ivory = material('#fff0d8', 0.82);
  const beard = material('#fff3df', 0.74);
  const skin = material('#ecab89', 0.66);
  const pink = material('#df776b', 0.72);
  const leather = material('#22191c', 0.43);
  const eyeInk = material('#17171c', 0.23);
  const gold = material('#d9ae65', 0.3, 0.7);

  for (const side of [-1, 1]) {
    block(figure, leather, .255, .185, .41, .087, side * .156, .097, .076).rotation.y = side * .09;
    oval(figure, coatShade, side * .15, .227, 0, .125, .135, .135);
  }
  oval(figure, coat, 0, .48, 0, .413, .342, .299);
  oval(figure, ivory, 0, .275, .015, .338, .079, .253);
  oval(figure, leather, 0, .422, .013, .396, .07, .295);
  block(figure, gold, .196, .131, .034, .022, 0, .428, .306);
  block(figure, leather, .117, .072, .018, .012, 0, .429, .328);
  block(figure, gold, .068, .012, .016, .005, -.021, .429, .34);
  oval(figure, gold, 0, .57, .295, .028, .028, .016);
  oval(figure, ivory, 0, .713, 0, .303, .091, .231);

  const arms = [-1, 1].map(side => {
    const arm = new T.Group();
    figure.add(arm);
    arm.position.set(side * .302, .655, -.009);
    oval(arm, coat, side * .092, -.091, .005, .132, .207, .128).rotation.z = side * .33;
    oval(arm, ivory, side * .145, -.226, .025, .117, .071, .111);
    oval(arm, coatShade, side * .154, -.301, .036, .099, .106, .09);
    oval(arm, coat, side * .093, -.285, .096, .052, .061, .048);
    return arm;
  });

  const head = new T.Group();
  head.position.set(0, .979, .022);
  figure.add(head);
  oval(head, skin, 0, .033, .015, .365, .326, .288);
  for (const side of [-1, 1]) {
    oval(head, skin, side * .343, .009, .013, .074, .093, .07);
    oval(head, pink, side * .252, -.005, .215, .079, .055, .035);
    oval(head, beard, side * .292, -.105, .118, .083, .151, .125).rotation.z = side * .19;
  }
  // Overlapping volumes follow the outline of a single sculpted beard.
  oval(head, beard, 0, -.179, .156, .306, .222, .205);
  for (const [x, y, z, sx, sy] of [
    [-.23, -.178, .221, .108, .143], [.23, -.178, .221, .108, .143],
    [-.137, -.25, .25, .118, .142], [.135, -.251, .25, .119, .138],
    [0, -.272, .261, .108, .147],
  ]) oval(head, beard, x, y, z, sx, sy, .111);
  oval(head, coatShade, 0, -.126, .361, .065, .038, .014);
  oval(head, pink, 0, -.139, .371, .036, .014, .01);
  for (const side of [-1, 1]) {
    const whisker = oval(head, ivory, side * .106, -.071, .311, .149, .062, .078);
    whisker.rotation.z = side * .26;
  }
  oval(head, skin, 0, .006, .319, .088, .066, .079);
  oval(head, pink, 0, .018, .377, .047, .032, .022);
  const eyes = [-1, 1].map(side => {
    const eye = new T.Group();
    eye.position.set(side * .139, .078, .282);
    eye.rotation.y = side * .24;
    head.add(eye);
    oval(eye, eyeInk, 0, 0, 0, .034, .044, .021);
    oval(eye, ivory, -.009, .014, .017, .01, .012, .007);
    tube(head, ivory, [[side * .093, .153, .286], [side * .144, .171, .275], [side * .198, .154, .251]], .019);
    return eye;
  });

  const hat = new T.Group();
  head.add(hat);
  hat.rotation.z = -.09;
  const brim = mesh(hat, new T.TorusGeometry(.313, .059, 12, 52), ivory, 0, .245, 0);
  brim.rotation.x = Math.PI / 2;
  brim.scale.y = .84;
  const profile = [
    [0, .253, 0, .313, .261], [-.007, .327, -.007, .296, .25],
    [.003, .421, -.012, .238, .207], [.039, .515, -.009, .173, .156],
    [.115, .574, .009, .115, .112], [.215, .576, .035, .082, .079],
    [.29, .525, .065, .053, .052], [.321, .466, .084, .026, .033],
  ];
  const vertices: number[] = [];
  const indices: number[] = [];
  const segments = 40;
  profile.forEach(([x, y, z, rx, rz], ring) => {
    for (let i = 0; i < segments; i++) {
      const angle = i * Math.PI * 2 / segments;
      vertices.push(x + rx * Math.cos(angle), y + .013 * Math.sin(angle * 3), z + rz * Math.sin(angle));
      if (ring === 0) continue;
      const next = (i + 1) % segments;
      const a = (ring - 1) * segments + i;
      const b = (ring - 1) * segments + next;
      indices.push(a, a + segments, b, b, a + segments, b + segments);
    }
  });
  const cap = new T.BufferGeometry();
  cap.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  cap.setIndex(indices);
  cap.computeVertexNormals();
  mesh(hat, cap, coat);
  oval(hat, ivory, .323, .44, .095, .092, .093, .084);

  let wavingSince = -10;
  return {
    root,
    wave(time: number) { wavingSince = time; },
    reset() { wavingSince = -10; },
    update(time: number, reduced: boolean) {
      const elapsed = time - wavingSince;
      const wave = T.MathUtils.smoothstep(elapsed, 0, .28) * (1 - T.MathUtils.smoothstep(elapsed, 1.18, 1.65));
      const idle = reduced ? 0 : Math.sin(time * 2);
      figure.scale.y = 1 + idle * .012;
      head.rotation.z = reduced ? 0 : .034 * Math.sin(time * 1.2) - wave * .078;
      head.rotation.y = reduced ? 0 : .08 * Math.sin(time * .73);
      arms[1].rotation.z = wave * (1.96 + (reduced ? 0 : .34 * Math.sin(elapsed * 17)));
      arms[1].rotation.x = -wave * .32;
      const blink = reduced ? 0 : Math.max(0, 1 - Math.abs(time % 4.6 - 2.7) / .092);
      eyes.forEach(eye => eye.scale.y = 1 - blink * .92);
    },
  };
}
