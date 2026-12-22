// 3D moment 2: a block of bone lattice whose struts thicken or crumble.
import { hasWebGL, stage } from './three-common.js';
import { rng } from './art.js';

export async function initLattice(mount) {
  if (!hasWebGL()) return null;
  const THREE = await import('three');
  const { scene, camera, onTick } = await stage(THREE, mount, { z: 17, fov: 38, bloom: { strength: .3, radius: .4, threshold: .92 } });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = rng(17);

  const N = 5, gap = 1.6, pts = [], key = (x, y, z) => `${x},${y},${z}`, idx = new Map();
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
    const p = new THREE.Vector3((x - 2) * gap, (y - 2) * gap, (z - 2) * gap)
      .add(new THREE.Vector3(rand() - .5, rand() - .5, rand() - .5).multiplyScalar(.7));
    if (p.length() < 4.3) { idx.set(key(x, y, z), pts.length); pts.push(p); }
  }
  const group = new THREE.Group();
  scene.add(group);
  const unit = new THREE.CylinderGeometry(1, 1, 1, 18, 1);
  const boneCol = new THREE.Color('#d8c9ad'), newCol = new THREE.Color('#2ee6c2'), lostCol = new THREE.Color('#ff3d7f');
  const struts = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (const [k, i] of idx) {
    const [x, y, z] = k.split(',').map(Number);
    for (const [dx, dy, dz] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
      const j = idx.get(key(x + dx, y + dy, z + dz));
      if (j === undefined || rand() < .2) continue;
      const a = pts[i], b = pts[j], dir = b.clone().sub(a), len = dir.length();
      const mat = new THREE.MeshPhysicalMaterial({ color: boneCol.clone(), roughness: .8, sheen: .5, sheenRoughness: .6, sheenColor: new THREE.Color('#fff1d6'), transparent: true, emissive: new THREE.Color(0) });
      const m = new THREE.Mesh(unit, mat);
      m.position.copy(a).add(b).multiplyScalar(.5);
      m.quaternion.setFromUnitVectors(up, dir.normalize());
      m.userData = { len, w: rand() };
      group.add(m);
      struts.push(m);
    }
  }
  const nodeGeo = new THREE.SphereGeometry(1, 24, 18), nodeMat = new THREE.MeshPhysicalMaterial({ color: boneCol, roughness: .8, sheen: .5, sheenRoughness: .6, sheenColor: new THREE.Color('#fff1d6') });
  const nodes = pts.map(p => { const n = new THREE.Mesh(nodeGeo, nodeMat); n.position.copy(p); group.add(n); return n; });

  let target = 1, bone = 1;
  const apply = b => {
    for (const s of struts) {
      const weak = s.userData.w < .45;
      let r = .19 * (.7 + s.userData.w * .6) * Math.max(.2, 1 + (b - 1) * (weak ? 7 : 3.5));
      let o = 1;
      if (b < 1 && weak) o = Math.max(0, 1 - (1 - b) * 9);
      s.scale.set(r, s.userData.len * (o < 1 ? .6 + o * .4 : 1), r);
      s.material.opacity = o;
      s.visible = o > .02;
      const k = Math.min(1, Math.abs(b - 1) * (weak ? 9 : 3));
      s.material.color.copy(boneCol).lerp(b >= 1 ? newCol : lostCol, k * .6);
      s.material.emissive.copy(b >= 1 ? newCol : lostCol).multiplyScalar(weak ? k * .18 : 0);
    }
    nodes.forEach(n => n.scale.setScalar(.27 * Math.max(.5, 1 + (b - 1) * 3)));
  };
  apply(1);
  onTick(t => {
    bone += (target - bone) * .15;
    apply(bone);
    if (!reduce) { group.rotation.y = t * .18; group.rotation.x = .35 + Math.sin(t * .2) * .08; }
  });
  camera.lookAt(0, 0, 0);
  return { setBone(b) { target = b; } };
}
