// 3D moment 1: the 84-bead hormone as glossy beads; the first 34 (teriparatide) ignite gold.
import { hasWebGL, stage } from './three-common.js';

export async function initMolecule(mount) {
  if (!hasWebGL()) return null;
  const THREE = await import('three');
  const { scene, camera, onTick } = await stage(THREE, mount, { z: 16, bloom: { strength: .7, radius: .4, threshold: .78 } });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const group = new THREE.Group();
  scene.add(group);
  const geo = new THREE.SphereGeometry(.34, 32, 24);
  const dim = new THREE.Color('#2a3555'), gold = new THREE.Color('#ffc83d');
  const beads = [];
  const pos = i => {
    const t = i / 83, a = i * .55;
    return new THREE.Vector3(
      (t - .5) * 8.5 + Math.cos(a) * .85,
      Math.sin(t * Math.PI * 2) * 1.5 + Math.sin(a) * .85,
      Math.cos(t * Math.PI * 1.5) * 1.3 + Math.sin(a * .5) * .6,
    );
  };
  for (let i = 0; i < 84; i++) {
    const mat = new THREE.MeshPhysicalMaterial({ color: dim.clone(), roughness: .18, metalness: .1, clearcoat: 1, clearcoatRoughness: .1, emissive: new THREE.Color(0) });
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(pos(i));
    group.add(m);
    beads.push(m);
  }
  const curve = new THREE.CatmullRomCurve3(beads.map(b => b.position));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 400, .05, 6), new THREE.MeshStandardMaterial({ color: 0x6f7fa8, roughness: .5 })));

  let target = 0, current = 0;
  onTick(t => {
    current += (target - current) * .07;
    beads.forEach((b, i) => {
      const lit = i < 34 ? Math.min(1, Math.max(0, current * 34 - i + 1)) : 0;
      b.material.color.copy(dim).lerp(gold, lit);
      b.material.emissive.copy(gold).multiplyScalar(lit * .28);
      b.material.metalness = .1 + lit * .5;
      b.scale.setScalar(i < 34 ? 1 + lit * .1 : 1 - current * .12);
    });
    if (!reduce) { group.rotation.y = Math.sin(t * .25) * .45; group.rotation.x = Math.sin(t * .18) * .15; }
  });
  camera.lookAt(0, 0, 0);
  return { setProgress(p) { target = p; } };
}
