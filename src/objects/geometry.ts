import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const material = (color: T.ColorRepresentation, roughness = 0.48, metalness = 0) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });

export function mesh(parent: T.Object3D, geometry: T.BufferGeometry, surface: T.Material, x = 0, y = 0, z = 0) {
  const part = new T.Mesh(geometry, surface);
  part.position.set(x, y, z);
  part.castShadow = true;
  part.receiveShadow = true;
  parent.add(part);
  return part;
}

const sphere = new T.SphereGeometry(1, 22, 15);
export function oval(parent: T.Object3D, surface: T.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number) {
  const part = mesh(parent, sphere, surface, x, y, z);
  part.scale.set(sx, sy, sz);
  return part;
}

const rounded = new Map<string, RoundedBoxGeometry>();
export function block(parent: T.Object3D, surface: T.Material, w: number, h: number, d: number, radius: number, x = 0, y = 0, z = 0) {
  const key = [w, h, d, radius].join('/');
  let geometry = rounded.get(key);
  if (!geometry) {
    geometry = new RoundedBoxGeometry(w, h, d, 2, radius);
    rounded.set(key, geometry);
  }
  return mesh(parent, geometry, surface, x, y, z);
}

export function tube(parent: T.Object3D, surface: T.Material, points: [number, number, number][], radius: number) {
  const path = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
  return mesh(parent, new T.TubeGeometry(path, Math.max(12, points.length * 3), radius, 7), surface);
}

export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
