// Shared Three.js setup: filmic lighting, environment reflections, bloom glow,
// renders only while visible.
export function hasWebGL() {
  if (new URLSearchParams(location.search).has('nowebgl')) return false;
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}

export const BG = 0x05070b;
const small = () => innerWidth < 760;

export async function stage(THREE, mount, { fov = 40, z = 10, bloom = { strength: .9, radius: .6, threshold: .55 }, fog = 0 } = {}) {
  const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }, { RoomEnvironment }] = await Promise.all([
    import('three/addons/postprocessing/EffectComposer.js'),
    import('three/addons/postprocessing/RenderPass.js'),
    import('three/addons/postprocessing/UnrealBloomPass.js'),
    import('three/addons/postprocessing/OutputPass.js'),
    import('three/addons/environments/RoomEnvironment.js'),
  ]);
  const renderer = new THREE.WebGLRenderer({ antialias: !small(), powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small() ? 1.25 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .85;
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  if (fog) scene.fog = new THREE.FogExp2(BG, fog);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .3;

  const camera = new THREE.PerspectiveCamera(fov, 1, .05, 200);
  camera.position.set(0, 0, z);
  const key = new THREE.DirectionalLight(0xfff1dc, 1.6); key.position.set(5, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fb4ff, 2.6); rim.position.set(-6, 2, -8); scene.add(rim);
  scene.add(new THREE.AmbientLight(0x223355, .5));

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), bloom.strength, bloom.radius, bloom.threshold);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  const resize = () => {
    const w = mount.clientWidth || 1, h = mount.clientHeight || 1;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloomPass.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  new ResizeObserver(resize).observe(mount);

  let visible = false, raf = 0, tick = () => {}, enabled = true;
  const loop = t => {
    tick(t / 1000);
    composer.render();
    raf = visible && enabled ? requestAnimationFrame(loop) : 0;
  };
  const kick = () => { if (visible && enabled && !raf) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(mount);

  return {
    renderer, scene, camera, bloomPass,
    onTick: f => { tick = f; },
    setEnabled: v => { enabled = v; kick(); },
  };
}
