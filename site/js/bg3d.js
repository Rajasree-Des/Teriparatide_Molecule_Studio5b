// The cinematic backdrop for scenes 0–3: a glossy bone lattice we fly into,
// with glowing builder (teal) and demolition (magenta) crews moving along it.
import { hasWebGL, stage } from './three-common.js';
import { rng } from './art.js';

export async function initBackdrop(mount) {
  if (!hasWebGL()) return null;
  const THREE = await import('three');
  const S = await stage(THREE, mount, { fov: 45, z: 18, fog: .055, bloom: { strength: .85, radius: .45, threshold: .82 } });
  const { scene, camera, onTick } = S;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = rng(31);
  const isSmall = innerWidth < 760;

  // --- Lattice points inside a sphere ---
  const R = 7, gap = isSmall ? 1.55 : 1.3, pts = [], idx = new Map(), K = (x, y, z) => `${x},${y},${z}`;
  const n = Math.ceil(R / gap);
  for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) for (let z = -n; z <= n; z++) {
    const p = new THREE.Vector3(x * gap, y * gap, z * gap).add(new THREE.Vector3(rand() - .5, rand() - .5, rand() - .5).multiplyScalar(gap * .6));
    if (p.length() < R) { idx.set(K(x, y, z), pts.length); pts.push(p); }
  }
  const edges = [];
  for (const [k, i] of idx) {
    const [x, y, z] = k.split(',').map(Number);
    for (const d of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1]]) {
      const j = idx.get(K(x + d[0], y + d[1], z + d[2]));
      const w = rand();
      if (j === undefined) continue;
      const diag = d[0] + d[1] + d[2] > 1;
      if ((diag && w < .7) || (!diag && w < .18)) continue;
      edges.push({ a: pts[i], b: pts[j], w, weak: w < .45 });
    }
  }

  const group = new THREE.Group();
  scene.add(group);
  const boneMat = new THREE.MeshPhysicalMaterial({ color: 0xb3a891, roughness: .42, metalness: 0, clearcoat: .7, clearcoatRoughness: .25, sheen: .25, sheenColor: new THREE.Color(0x9fe9da) });
  const tube = new THREE.CylinderGeometry(1, 1, 1, isSmall ? 6 : 9, 1);
  const struts = new THREE.InstancedMesh(tube, boneMat, edges.length);
  const up = new THREE.Vector3(0, 1, 0), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), mid = new THREE.Vector3();
  const radius = e => .085 + e.w * .09;
  const writeStruts = thin => {
    edges.forEach((e, i) => {
      const dir = e.b.clone().sub(e.a), len = dir.length();
      q.setFromUnitVectors(up, dir.normalize());
      const r = radius(e) * (e.weak ? Math.max(0, 1 - thin * 1.15) : 1 - thin * .25);
      sc.set(r, r > 0.001 ? len : 0, r);
      mid.copy(e.a).add(e.b).multiplyScalar(.5);
      m4.compose(mid, q, sc);
      struts.setMatrixAt(i, m4);
    });
    struts.instanceMatrix.needsUpdate = true;
  };
  writeStruts(0);
  group.add(struts);
  const nodes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), boneMat, pts.length);
  pts.forEach((p, i) => { m4.compose(p, q.identity(), sc.setScalar(.15 + rand() * .06)); nodes.setMatrixAt(i, m4); });
  group.add(nodes);

  // --- Crews: glowing points that travel along struts ---
  const makeCrew = (color, count) => {
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.2, roughness: .3 });
    const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.3, 16, 12), mat, count);
    const routes = Array.from({ length: count }, () => ({ e: edges[Math.floor(rand() * edges.length)], t: rand(), v: (.08 + rand() * .12) * (rand() < .5 ? -1 : 1) }));
    group.add(mesh);
    return { mesh, mat, routes };
  };
  const builders = makeCrew(new THREE.Color(0x2ee6c2), isSmall ? 50 : 90);
  const demos = makeCrew(new THREE.Color(0xff3d7f), isSmall ? 50 : 90);
  const moveCrew = (c, dt, speed, size) => {
    c.routes.forEach((r, i) => {
      r.t += r.v * dt * speed;
      if (r.t > 1 || r.t < 0) { r.v *= -1; r.t = Math.min(1, Math.max(0, r.t)); }
      mid.copy(r.e.a).lerp(r.e.b, r.t);
      m4.compose(mid, q.identity(), sc.setScalar(size));
      c.mesh.setMatrixAt(i, m4);
    });
    c.mesh.instanceMatrix.needsUpdate = true;
  };

  // Floating dust for depth.
  const dustGeo = new THREE.BufferGeometry();
  const dust = new Float32Array(900);
  for (let i = 0; i < dust.length; i++) dust[i] = (rand() - .5) * 40;
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3));
  scene.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0x9fb4d8, size: .05, transparent: true, opacity: .5 })));

  // --- State driven by the story ---
  const target = { x: 4.5, y: 0, z: 18, buildHL: .5, demoHL: .5, thin: 0, crew: 0, spin: 1 };
  const cur = { ...target };
  let lastThin = -1, last = 0;
  onTick(t => {
    const dt = Math.min(.05, t - last || 0); last = t;
    for (const k in target) cur[k] += (target[k] - cur[k]) * .06;
    group.position.set(cur.x, cur.y, 0);
    camera.position.set(cur.x * .15, 0, cur.z);
    camera.lookAt(cur.x * .6, 0, 0);
    const fov = camera.aspect < 1 ? Math.min(80, 45 / Math.sqrt(camera.aspect)) : 45;
    if (Math.abs(camera.fov - fov) > .1) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const near = cur.z < 11 ? 3 : .05;
    if (camera.near !== near) { camera.near = near; camera.updateProjectionMatrix(); }
    if (!reduce) group.rotation.y += dt * .05 * cur.spin;
    group.rotation.x = .25;
    if (Math.abs(cur.thin - lastThin) > .004) { writeStruts(cur.thin); lastThin = cur.thin; }
    moveCrew(builders, dt, reduce ? 0 : 1, cur.crew * (.45 + cur.buildHL * .55));
    moveCrew(demos, dt, reduce ? 0 : 1 + cur.thin * 1.5, cur.crew * (.45 + cur.demoHL * .55));
    builders.mat.emissiveIntensity = .6 + cur.buildHL * 1.8;
    demos.mat.emissiveIntensity = .6 + cur.demoHL * 1.8;
  });

  return {
    set(v) { Object.assign(target, v); },
    debug: () => ({ target: { ...target }, cur: { ...cur } }),
    setEnabled: S.setEnabled,
  };
}
