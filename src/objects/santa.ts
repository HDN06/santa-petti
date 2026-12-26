import * as T from 'three';
import { block, material, mesh, oval, tube } from './geometry';

export function makeSanta() {
  const root = new T.Group();
  const figure = new T.Group();
  root.add(figure);
  const coat = material('#b9232c', .74);
  const coatShade = material('#821f2f', 0.66);
  const ivory = material('#fff0d8', 0.82);
  const beard = material('#fff3df', 0.74);
  const skin = material('#efad7a', .62);
  const pink = material('#de7261', .78);
  const leather = material('#22191c', 0.43);
  const eyeInk = material('#151012', .18);
  const gold = material('#d9ae65', 0.3, 0.7);

  for (const side of [-1, 1]) {
    block(figure, leather, .255, .185, .41, .087, side * .156, .097, .076).rotation.y = side * .09;
    oval(figure, coatShade, side * .15, .227, 0, .125, .135, .135);
  }
  oval(figure, coat, 0, .475, 0, .434, .33, .317);
  oval(figure, ivory, 0, .275, .015, .338, .079, .253);
  oval(figure, leather, 0, .417, .015, .427, .074, .313);
  block(figure, gold, .196, .131, .034, .022, 0, .428, .325);
  block(figure, leather, .117, .072, .018, .012, 0, .429, .345);
  block(figure, gold, .068, .012, .016, .005, -.021, .429, .357);
  tube(figure, ivory, [[0,.49,.309],[0,.55,.317],[0,.619,.295]], .032);
  oval(figure, gold, 0, .555, .346, .023, .023, .012);
  oval(figure, ivory, 0, .713, 0, .303, .091, .231);

  const arms = [-1, 1].map(side => {
    const arm = new T.Group();
    figure.add(arm);
    arm.position.set(side * .302, .655, -.009);
    oval(arm, coat, side * .092, -.091, .005, .132, .207, .128).rotation.z = side * .33;
    oval(arm, ivory, side * .145, -.226, .025, .117, .071, .111);
    oval(arm, coat, side * .154, -.304, .046, .096, .103, .079);
    oval(arm, coatShade, side * .095, -.283, .10, .044, .059, .041).rotation.z = side * .3;
    tube(arm, coatShade, [[side*.105,-.322,.112],[side*.151,-.356,.117],[side*.198,-.338,.109]], .006);
    return arm;
  });

  const head = new T.Group();
  head.position.set(0, .974, .034);
  head.scale.set(1.06, 1.035, 1.035);
  figure.add(head);
  oval(head, skin, 0, .033, .015, .365, .326, .288);
  for (const side of [-1, 1]) {
    oval(head, skin, side * .343, .009, .013, .074, .093, .07);
    oval(head, pink, side * .252, -.005, .215, .079, .055, .035);
    oval(head, beard, side * .292, -.105, .118, .083, .151, .125).rotation.z = side * .19;
  }
  // The scalloped rings share normals and give the beard one continuous silhouette.
  const beardRings = [
    [.032,.087,.157,.028], [-.046,.224,.17,.109], [-.112,.318,.186,.159],
    [-.217,.308,.183,.181], [-.308,.236,.185,.152], [-.375,.128,.193,.093],
    [-.399,.008,.194,.009],
  ];
  const beardPositions: number[] = [];
  const beardIndices: number[] = [];
  const beardSegments = 64;
  beardRings.forEach(([y, width, z, depth], ring) => {
    for (let segment = 0; segment < beardSegments; segment++) {
      const angle = segment / beardSegments * Math.PI * 2;
      const scallop = Math.sin(angle * 11) * .014 + Math.cos(angle * 6) * .008;
      const taper = Math.sin(ring / (beardRings.length - 1) * Math.PI);
      beardPositions.push((width + scallop * taper) * Math.cos(angle), y + scallop * taper, z + (depth + scallop * taper) * Math.sin(angle));
      if (!ring) continue;
      const a = (ring - 1) * beardSegments + segment;
      const b = (ring - 1) * beardSegments + (segment + 1) % beardSegments;
      beardIndices.push(a, b, a + beardSegments, b, b + beardSegments, a + beardSegments);
    }
  });
  const beardGeometry = new T.BufferGeometry();
  beardGeometry.setAttribute('position', new T.Float32BufferAttribute(beardPositions, 3));
  beardGeometry.setIndex(beardIndices);
  beardGeometry.computeVertexNormals();
  mesh(head, beardGeometry, beard);
  for (const side of [-1, 1]) {
    oval(head, beard, side * .159, -.227, .292, .109, .122, .065).rotation.z = -side * .33;
    oval(head, ivory, side * .229, -.17, .265, .079, .109, .068).rotation.z = -side * .4;
  }
  const smile = oval(head, leather, 0, -.128, .362, .064, .041, .022);
  oval(head, pink, 0, -.148, .383, .029, .01, .006);
  for (const side of [-1, 1]) {
    const whisker = oval(head, ivory, side * .104, -.073, .326, .142, .055, .077);
    whisker.rotation.z = side * .37;
  }
  oval(head, pink, 0, .012, .324, .082, .065, .075);
  oval(head, skin, -.018, .04, .38, .024, .012, .01);
  const eyes = [-1, 1].map(side => {
    const eye = new T.Group();
    eye.position.set(side * .141, .087, .281);
    eye.rotation.y = side * .24;
    head.add(eye);
    oval(eye, eyeInk, 0, 0, 0, .041, .049, .028);
    oval(eye, ivory, -.014, .016, .025, .011, .012, .006);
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
  const pom = new T.Group();
  pom.position.set(.323, .442, .096);
  hat.add(pom);
  oval(pom, ivory, 0, 0, 0, .093, .091, .088);
  for (let i = 0; i < 7; i++) {
    const angle = i * Math.PI * 2 / 7;
    oval(pom, ivory, Math.cos(angle) * .061, Math.sin(angle) * .059, .022, .035, .035, .035);
  }

  let wavingSince = -10;
  return {
    root,
    wave(time: number) { wavingSince = time; },
    reset() { wavingSince = -10; },
    update(time: number, reduced: boolean) {
      const elapsed = time - wavingSince;
      const wave = T.MathUtils.smoothstep(elapsed, 0, .28) * (1 - T.MathUtils.smoothstep(elapsed, 1.18, 1.65));
      const idle = reduced ? 0 : Math.sin(time * 2);
      figure.scale.y = 1 + idle * .012 + (reduced ? 0 : wave * .028);
      figure.position.y = reduced ? 0 : .009 * idle + wave * .022;
      smile.scale.y = .041 + wave * .008;
      pom.position.y = .442 + (reduced ? 0 : .012 * Math.sin(time * 2.3) + wave * .019 * Math.sin(elapsed * 12));
      head.rotation.z = reduced ? 0 : .034 * Math.sin(time * 1.2) - wave * .078;
      head.rotation.y = reduced ? 0 : .08 * Math.sin(time * .73);
      arms[1].rotation.z = wave * (1.96 + (reduced ? 0 : .34 * Math.sin(elapsed * 17)));
      arms[1].rotation.x = -wave * .32;
      const blink = reduced ? 0 : Math.max(0, 1 - Math.abs(time % 4.6 - 2.7) / .092);
      eyes.forEach(eye => eye.scale.y = 1 - blink * .92);
    },
  };
}
