import * as T from 'three';
import { makeMusicBox } from './objects/musicBox';
import { makeDiorama } from './objects/diorama';
import { makeParticles } from './systems/particles';

export function makeScene(stage: HTMLElement) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(pointer: coarse)').matches;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.23;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  stage.append(renderer.domElement);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34, 1, .1, 60);
  const box = makeMusicBox();
  const diorama = makeDiorama();
  box.group.add(diorama.root);
  scene.add(box.group);
  scene.add(new T.HemisphereLight('#fff1df', '#725059', 2));
  const keyLight = new T.DirectionalLight('#ffe0ba', 3.25);
  keyLight.position.set(-3.3, 6, 4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(mobile ? 512 : 1024, mobile ? 512 : 1024);
  Object.assign(keyLight.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 20 });
  keyLight.shadow.normalBias = .025;
  scene.add(keyLight);
  const rim = new T.DirectionalLight('#f29d70', 2.15);
  rim.position.set(3, 2.8, -5);
  scene.add(rim);
  const fill = new T.DirectionalLight('#b2c4ff', 1.15);
  fill.position.set(5, 3, 3);
  scene.add(fill);
  const magicLight = new T.PointLight('#ffc577', 0, 6, 2);
  magicLight.position.set(0, 2.25, 1.2);
  scene.add(magicLight);

  const floor = new T.Mesh(new T.PlaneGeometry(180, 180), new T.ShadowMaterial({ opacity: .44 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const particles = makeParticles(scene, mobile);
  const target = new T.Vector3();
  const pointer = new T.Vector2();
  const raycaster = new T.Raycaster();
  const keyHit = new T.Mesh(new T.SphereGeometry(.36, 12, 8), new T.MeshBasicMaterial({ visible: false }));
  keyHit.position.z = .49;
  box.spindle.add(keyHit);
  const santaHit = new T.Mesh(new T.BoxGeometry(1.08, 1.65, .94), new T.MeshBasicMaterial({ visible: false }));
  santaHit.position.y = .83;
  diorama.santa.root.add(santaHit);
  let width = 1;
  let height = 1;
  let elapsed = 0;
  let waveUntil = 0;
  let hasContext = true;

  function resize() {
    ({ width, height } = stage.getBoundingClientRect());
    width = Math.max(1, width);
    height = Math.max(1, height);
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.4 : 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.setViewOffset(width, height, 0, -height * .066, width, height);
  }
  new ResizeObserver(resize).observe(stage);
  resize();
  const canvas = renderer.domElement;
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
    wave() {
      waveUntil = elapsed + 1.8;
      diorama.santa.wave(elapsed);
    },
    reset() {
      waveUntil = 0;
      diorama.santa.reset();
    },
    render(dt: number, wind: number, reveal: number, found: boolean) {
      if (!hasContext) return;
      const reduced = motion.matches;
      elapsed += dt;
      const lid = T.MathUtils.smootherstep(reveal, .08, .77);
      const rise = T.MathUtils.smootherstep(reveal, .24, .88);
      const glow = Math.sin(Math.PI * T.MathUtils.smoothstep(reveal, 0, 1));
      box.key.rotation.z = -wind * Math.PI * 8;
      box.hinge.rotation.x = -lid * 1.99;
      box.seam.opacity = (1 - lid) * (wind * .52 + glow * .43);
      diorama.root.visible = reveal >= .22;
      diorama.stage.scale.y = .04 + .96 * rise;
      diorama.stage.position.y = .61 * (1 - diorama.stage.scale.y);
      if (!found) diorama.turntable.rotation.y = 0;
      else if (!reduced) {
        const angle = diorama.turntable.rotation.y;
        diorama.turntable.rotation.y = elapsed < waveUntil
          ? angle - Math.atan2(Math.sin(angle), Math.cos(angle)) * (1 - Math.exp(-dt * 7))
          : (angle + dt * .49) % (Math.PI * 2);
      }
      diorama.santa.update(elapsed, reduced);
      magicLight.intensity = rise * 8 + glow * 12;
      particles(dt, elapsed, Math.min(1, glow + rise * .35), rise, reduced);

      const angle = .44 - rise * .25;
      const elevation = .47 - rise * .105;
      camera.setViewOffset(width, height, 0, -height * (.066 - rise * .044), width, height);
      const verticalSpan = Math.max(6.25 + rise * 2.25, 6.15 / camera.aspect);
      const distance = verticalSpan / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)));
      target.set(.12 * (1 - rise), .92 + rise * .81, 0);
      camera.position.set(
        Math.sin(angle) * Math.cos(elevation) * distance + target.x,
        Math.sin(elevation) * distance + target.y,
        Math.cos(angle) * Math.cos(elevation) * distance,
      );
      camera.lookAt(target);
      renderer.render(scene, camera);
      stage.classList.add('has-webgl');
    },
  };
}
