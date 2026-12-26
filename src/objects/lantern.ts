import * as T from 'three';
import { block, material, mesh, oval } from './geometry';

const bronze = material('#6e4429', .32, .64);
const brass = material('#d2a260', .29, .62);
const glass = new T.MeshPhysicalMaterial({ color: '#ffe6b2', roughness: .19, metalness: .05, transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide });
const amber = new T.MeshBasicMaterial({ color: '#ffb34a', toneMapped: false });
const flame = new T.MeshBasicMaterial({ color: '#fff2b5', toneMapped: false });

export function makeLantern(parent: T.Group, position: [number, number, number], scale: number, pole = false) {
  const lamp = new T.Group();
  lamp.position.set(...position);
  lamp.scale.setScalar(scale);
  parent.add(lamp);
  const top = new T.Group();
  lamp.add(top);
  if (pole) {
    mesh(lamp, new T.CylinderGeometry(.034, .045, .68, 12), bronze, 0, .35);
    mesh(lamp, new T.CylinderGeometry(.09, .12, .067, 14), brass, 0, .032);
    top.position.y = .61;
  }
  block(top, bronze, .48, .075, .48, .032, 0, .036);
  block(top, brass, .443, .041, .443, .018, 0, .087);
  block(top, bronze, .47, .063, .47, .023, 0, .659);
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) block(top, brass, .035, .575, .035, .011, side * .202, .369, end * .202);
    const pane = mesh(top, new T.PlaneGeometry(.377, .54), glass, 0, .367, side * .202);
    pane.castShadow = pane.receiveShadow = false;
    const sidePane = mesh(top, new T.PlaneGeometry(.377, .54), glass, side * .202, .367);
    sidePane.rotation.y = Math.PI / 2;
    sidePane.castShadow = sidePane.receiveShadow = false;
  }
  const roof = mesh(top, new T.CylinderGeometry(.115, .32, .217, 4), bronze, 0, .796);
  roof.rotation.y = Math.PI / 4;
  mesh(top, new T.CylinderGeometry(.084, .085, .064, 16), brass, 0, .923);
  mesh(top, new T.TorusGeometry(.088, .014, 9, 24), brass, 0, 1.013);
  const wax = material('#ddb580', .8);
  mesh(top, new T.CylinderGeometry(.065, .079, .153, 18), wax, 0, .153);
  oval(top, amber, 0, .281, 0, .048, .088, .044).castShadow = false;
  const wick = oval(top, flame, 0, .297, .007, .027, .064, .026);
  wick.castShadow = false;
  return { lamp, wick, glowPosition: new T.Vector3(0, .38, 0).add(top.position).multiplyScalar(scale).add(lamp.position) };
}
