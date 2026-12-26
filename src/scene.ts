import * as T from 'three';
import { makeMusicBox } from './objects/musicBox';
import { makeDiorama } from './objects/diorama';
import { makeRoom, reflectionMap } from './objects/room';
import { makeParticles } from './systems/particles';
import { painted } from './objects/textures';

export function makeScene(stage: HTMLElement) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)').matches;
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;

  const scene = new T.Scene();
  scene.background = new T.Color('#101923');
  scene.environment = reflectionMap();
  scene.environmentIntensity = .39;
  const camera = new T.PerspectiveCamera(34, 1, .1, 58);
  const box = makeMusicBox();
  const diorama = makeDiorama();
  box.group.add(diorama.root);
  scene.add(box.group);
  const room = makeRoom(scene, box.woodMap);
  scene.add(new T.HemisphereLight('#e5d9ce', '#887790', .97));
  const keyLight = new T.DirectionalLight('#ffd5a0', 2.35);
  keyLight.position.set(-4.6, 5.4, 3.7);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(coarse ? 768 : 1536, coarse ? 768 : 1536);
  Object.assign(keyLight.shadow.camera, { left: -7, right: 7, top: 5.5, bottom: -5.5, near: .5, far: 22 });
  keyLight.shadow.camera.updateProjectionMatrix();
  keyLight.shadow.normalBias = .018;
  keyLight.shadow.bias = -.00025;
  keyLight.shadow.radius = 3;
  scene.add(keyLight);

  const moon = new T.DirectionalLight('#9bc5fc', 2.0);
  moon.position.set(5, 5, -4);
  scene.add(moon);
  const fill = new T.DirectionalLight('#ffefe0', 1.22);
  fill.position.set(1, 4, 6);
  scene.add(fill);
  const magicLight = new T.PointLight('#ffca81', 0, 4.6, 2);
  magicLight.position.set(-.62, 2.25, .93);
  scene.add(magicLight);

  const glowTexture = painted(96, 96, ctx => {
    const falloff = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    falloff.addColorStop(0, '#ffd371ba');
    falloff.addColorStop(.19, '#ffbd5b68');
    falloff.addColorStop(.5, '#ff923217');
    falloff.addColorStop(1, '#ff923200');
    ctx.fillStyle = falloff;
    ctx.fillRect(0, 0, 96, 96);
  });
  const lanternHalo = new T.Sprite(new T.SpriteMaterial({
    map: glowTexture, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .64, toneMapped: false,
  }));
  lanternHalo.position.set(-4.17, .57, 1.08);
  lanternHalo.scale.set(1.38, 1.45, 1);
  scene.add(lanternHalo);
  const tabletopGlow = new T.Mesh(new T.PlaneGeometry(2.35, 3.5), new T.MeshBasicMaterial({
    map: glowTexture, transparent: true, depthWrite: false, opacity: .39, toneMapped: false,
    blending: T.AdditiveBlending, color: '#f5a54e',
  }));
  tabletopGlow.position.set(-3.97, -.0575, 1.52);
  tabletopGlow.rotation.x = -Math.PI / 2;
  scene.add(tabletopGlow);
  const candleHalo = lanternHalo.clone();
  candleHalo.material = lanternHalo.material.clone();
  candleHalo.material.opacity = .43;
  candleHalo.position.set(5.04, .41, 2.33);
  candleHalo.scale.set(.57, .63, 1);
  scene.add(candleHalo);
  const tinyHalo = lanternHalo.clone();
  tinyHalo.material = lanternHalo.material.clone();
  tinyHalo.position.set(-.73, 1.55, -.025);
  tinyHalo.scale.set(.35, .37, 1);
  box.group.add(tinyHalo);
  const keyHalo = lanternHalo.clone();
  keyHalo.material = lanternHalo.material.clone();
  keyHalo.position.set(0, 0, .56);
  keyHalo.scale.set(.77, .70, 1);
  box.spindle.add(keyHalo);
  const particles = makeParticles(scene, coarse);
  const target = new T.Vector3();
  const pointer = new T.Vector2();
  const raycaster = new T.Raycaster();
  const keyHit = new T.Mesh(new T.SphereGeometry(.43, 12, 8), new T.MeshBasicMaterial({ visible: false }));
  keyHit.position.z = .49;
  box.spindle.add(keyHit);
  const santaHit = new T.Mesh(new T.BoxGeometry(1.2, 1.71, .94), new T.MeshBasicMaterial({ visible: false }));
  santaHit.position.y = .83;
  diorama.santa.root.add(santaHit);

  const modelMaterials = new Set<T.MeshStandardMaterial | T.MeshBasicMaterial>();
  let modelMeshes = 0;
  box.group.traverse(object => {
    if (object instanceof T.Mesh && object.material.visible && !Array.isArray(object.material)) {
      modelMeshes++;
      modelMaterials.add(object.material);
    }
  });
  let width = 1;
  let height = 1;
  let elapsed = 0;
  let waveUntil = 0;
  let hasContext = true;
  let keyHover = false;
  let orbitTarget = 0;
  let verticalTarget = 0;
  let zoomTarget = 1;
  let orbit = 0;
  let vertical = 0;
  let zoom = 1;
  let compact = false;

  function resize() {
    const bounds = stage.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    compact = width < 690;
    renderer.setPixelRatio(Math.min(devicePixelRatio, compact || coarse ? 1.25 : 1.65));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
  }
  const canvas = renderer.domElement;
  const observer = new ResizeObserver(resize);
  stage.append(canvas);
  observer.observe(stage);
  resize();
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    hasContext = false;
    stage.classList.remove('has-webgl');
  });
  canvas.addEventListener('webglcontextrestored', () => { hasContext = true; });

  return {
    canvas,
    hit(event: PointerEvent, part: 'key' | 'santa') {
      const bounds = canvas.getBoundingClientRect();
      pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, 1 - (event.clientY - bounds.top) / bounds.height * 2);
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObject(part === 'key' ? keyHit : santaHit).length > 0;
    },
    hoverKey(value: boolean) { keyHover = value; },
    orbit(dx: number, dy: number) {
      orbitTarget = T.MathUtils.clamp(orbitTarget - dx * .0047, -.56, .57);
      verticalTarget = T.MathUtils.clamp(verticalTarget + dy * .0037, -.085, .22);
    },
    zoom(delta: number) { zoomTarget = T.MathUtils.clamp(zoomTarget * Math.exp(delta * .0015), .91, 1.46); },
    wireframe(enabled: boolean) {
      modelMaterials.forEach(surface => { surface.wireframe = enabled; });
      box.label.visible = !enabled;
    },
    stats() { return { objects: modelMeshes, triangles: renderer.info.render.triangles }; },
    wave() {
      waveUntil = elapsed + 1.7;
      diorama.santa.wave(elapsed);
    },
    reset() {
      orbitTarget = verticalTarget = 0;
      zoomTarget = 1;
      diorama.santa.reset();
    },
    render(dt: number, wind: number, reveal: number, found: boolean) {
      if (!hasContext) return;
      const reduced = motion.matches;
      elapsed += dt;
      const lid = T.MathUtils.smootherstep(reveal, .1, .79);
      const rise = T.MathUtils.smootherstep(reveal, .28, .84);
      const glow = Math.sin(Math.PI * T.MathUtils.smoothstep(reveal, .03, .94));
      const tension = reduced || reveal > .02 ? 0 : Math.sin(wind * Math.PI * 16) * wind;
      box.group.rotation.y = tension * .012;
      box.group.position.y = Math.abs(tension) * .017;
      box.key.rotation.z = -wind * Math.PI * 7;
      box.hinge.rotation.x = -lid * 1.82;
      box.catchRing.rotation.x = T.MathUtils.smoothstep(reveal, 0, .18) * 1.2;
      box.seam.opacity = (1 - lid) * (wind * .58 + glow * .36);
      box.starLight.opacity = lid * (reduced ? .62 : .57 + .24 * Math.sin(elapsed * 2.2));
      box.key.scale.setScalar(keyHover ? 1.035 : 1);
      keyHalo.visible = reveal < .16;
      keyHalo.material.opacity = keyHover ? .35 : reduced ? .12 : .15 + Math.sin(elapsed * 1.84) * .06;
      keyLight.intensity = 2.12 + wind * .34 + rise * .15;
      if (reveal < .22 && diorama.root.visible) diorama.resetRotation();
      diorama.root.visible = reveal >= .22;
      diorama.stage.scale.y = .05 + .95 * rise;
      diorama.stage.position.y = 1.11 - .61 * diorama.stage.scale.y;
      if (found && !reduced) {
        diorama.rotateTrees(dt);
        const turn = diorama.turntable.rotation;
        if (elapsed < waveUntil) {
          const facing = Math.atan2(camera.position.x, camera.position.z) - box.group.rotation.y;
          const difference = facing - turn.y;
          turn.y += Math.atan2(Math.sin(difference), Math.cos(difference)) * (1 - Math.exp(-dt * 8));
        } else {
          turn.y += dt * .43;
        }
      }
      diorama.santa.update(elapsed, reduced);
      diorama.setLights(rise);
      tinyHalo.visible = reveal > .4;
      tinyHalo.material.opacity = rise * .43;
      lanternHalo.visible = candleHalo.visible = tabletopGlow.visible = !compact;
      magicLight.intensity = rise * 2.7 + glow * 4.4;
      room.update(dt, elapsed, reduced, compact);
      particles(dt, elapsed, Math.min(1, glow + wind * .32 + rise * .22), rise, reduced);

      const follow = reduced ? 1 : 1 - Math.exp(-dt * 12);
      orbit = T.MathUtils.lerp(orbit, orbitTarget, follow);
      vertical = T.MathUtils.lerp(vertical, verticalTarget, follow);
      zoom = T.MathUtils.lerp(zoom, zoomTarget, follow);
      const angle = .24 - rise * .12 + orbit;
      const elevation = .37 - rise * .123 + vertical;
      const shortViewport = 1 - T.MathUtils.smoothstep(height, 610, compact ? 805 : 790);
      const screenOffset = (compact ? .012 : .009 + (1 - rise) * .052) - shortViewport * (compact ? .049 : .026);
      camera.setViewOffset(width, height, 0, -height * screenOffset, width, height);
      const framing = Math.max(5.96 + rise * 1.40, 5.86 / camera.aspect);
      const verticalSpan = framing * (1 + shortViewport * (compact ? .30 : .24));
      const distance = verticalSpan / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2))) / zoom;
      target.set(.12, .82 + rise * 1.13, 0);
      camera.position.set(
        Math.sin(angle) * Math.cos(elevation) * distance + target.x,
        Math.sin(elevation) * distance + target.y,
        Math.cos(angle) * Math.cos(elevation) * distance,
      );
      camera.lookAt(target);
      renderer.render(scene, camera);
      if (!stage.classList.contains('has-webgl')) stage.classList.add('has-webgl');
    },
    dispose() {
      observer.disconnect();
      renderer.dispose();
      const resources = new Set<{ dispose(): void }>();
      scene.traverse(object => {
        if (!(object instanceof T.Mesh || object instanceof T.Points || object instanceof T.Sprite)) return;
        if ('geometry' in object) resources.add(object.geometry);
        const materials: T.Material[] = Array.isArray(object.material) ? object.material : [object.material];
        for (const surface of materials) {
          resources.add(surface);
          for (const value of Object.values(surface)) if (value instanceof T.Texture) resources.add(value);
        }
      });
      if (scene.environment) resources.add(scene.environment);
      resources.forEach(resource => resource.dispose());
    },
  };
}
