// ---------------------------------------------------------------------
//  休憩所(床の円に入ると休憩)・筋トレのマシン(床の円で筋トレ)の目印
// ---------------------------------------------------------------------
const statusTex = (txt, col) => canvasTex(128, 64, (g) => {
  g.fillStyle = '#14161c'; g.fillRect(0, 0, 128, 64); g.fillStyle = col; g.font = `900 34px ${FONT}`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; glowText(g, col, 10, () => g.fillText(txt, 64, 34));
});
const TEX_OPEN = statusTex('空き', '#6bff9e'), TEX_FULL = statusTex('使用中', '#ff6a4f');
// h:{zx,zz,zy, sign:{x,y,z,ry}, col}
function buildHotelVisual(h, ox = 0) {
  if (h.zy === undefined) h.zy = surfaceAt(h.zx, h.zz, 1);
  const col = h.col || 0x4fd8ff;
  if (h.sign) { h.status = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: TEX_OPEN })); h.status.position.set(h.sign.x - ox, h.sign.y, h.sign.z); h.status.rotation.y = h.sign.ry; scene.add(h.status); }
  const R = h.r || 1;
  h.ring = new THREE.Mesh(new THREE.RingGeometry(0.75 * R, 1.0 * R, 32), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8, depthWrite: false }));
  h.ring.rotation.x = -Math.PI / 2; h.ring.position.set(h.zx - ox, h.zy + 0.04, h.zz); scene.add(h.ring);
  h.fill = new THREE.Mesh(new THREE.CircleGeometry(0.75 * R, 24), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.2, depthWrite: false }));
  h.fill.rotation.x = -Math.PI / 2; h.fill.position.set(h.zx - ox, h.zy + 0.035, h.zz); scene.add(h.fill);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.75 * R, 0.75 * R, h.beamH || 3.0, 24, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: h.beamOp ?? 0.12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  beam.position.set(h.zx - ox, h.zy + (h.beamH || 3.0) / 2, h.zz); scene.add(beam); h.beam = beam;
  h.wasFull = false; h.baseCol = col;
}
// 筋トレ・演技の円:数が多いので、ステージごとに1つのまとめた形(インスタンス)で描く
const TRAIN_SETS = [];
function buildTrainVisuals(list, ox = 0) {
  const n = list.length; if (!n) return;
  const ring = new THREE.InstancedMesh(new THREE.RingGeometry(0.75, 1.0, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }), n);
  const fill = new THREE.InstancedMesh(new THREE.CircleGeometry(0.75, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false }), n);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  list.forEach((h, i) => {
    if (h.zy === undefined) h.zy = surfaceAt(h.zx, h.zz, 1);
    const R = h.r || 1; m.makeScale(R, 1, R); m.setPosition(h.zx - ox, h.zy + 0.04, h.zz); ring.setMatrixAt(i, m); m.setPosition(h.zx - ox, h.zy + 0.035, h.zz); fill.setMatrixAt(i, m);
    h.baseCol = h.col || 0xf5c400; h.wasFull = null; c.set(h.baseCol); ring.setColorAt(i, c); fill.setColorAt(i, c);
  });
  ring.frustumCulled = fill.frustumCulled = false;
  scene.add(ring); scene.add(fill); TRAIN_SETS.push({ list, ring, fill });
}
function updateHotelVisuals(t) {
  const c = new THREE.Color();
  for (const S of TRAIN_SETS) {
    let dirty = false;
    S.list.forEach((h, i) => { const full = h.closed > 0; if (full !== h.wasFull) { h.wasFull = full; c.set(full ? 0x55555f : h.baseCol); S.ring.setColorAt(i, c); S.fill.setColorAt(i, c); dirty = true; } });
    if (dirty) { S.ring.instanceColor.needsUpdate = true; S.fill.instanceColor.needsUpdate = true; }
    S.ring.material.opacity = 0.55 + Math.sin(t * 4) * 0.25;
  }
  for (const h of HOTELS) {
    const full = h.closed > 0;
    if (full !== h.wasFull && !h.status) h.wasFull = full;
    if (full !== h.wasFull && h.status) { h.status.material.map = full ? TEX_FULL : TEX_OPEN; h.status.material.needsUpdate = true; h.wasFull = full; }
    h.ring.material.color.set(full ? 0x777788 : h.baseCol);
    h.ring.material.opacity = full ? 0.35 : 0.6 + Math.sin(t * 4) * 0.25;
    h.fill.material.opacity = full ? 0.05 : 0.2;
    h.beam.visible = !full;
  }
}

// ---------------------------------------------------------------------
//  移動の目印(CPUの道案内)
// ---------------------------------------------------------------------
const NODES = [];
const addNode = (x, z, y = 0) => { x += VOX; const n = { x, z, y, n: [], id: NODES.length }; NODES.push(n); return n; };
const link = (a, b) => { if (a === b || a.n.includes(b)) return; a.n.push(b); b.n.push(a); };
const losNav = (a, b) => los3(a.x, a.y + 1.0, a.z, b.x, b.y + 1.0, b.z, 0.5) && los3(a.x, a.y + 0.35, a.z, b.x, b.y + 0.35, b.z, 0.5);
function nearestNode(p) {
  let cands = NODES.filter((n) => Math.abs(n.y - (p.y || 0)) < 1.3).map((n) => [n, Math.hypot(n.x - p.x, n.z - p.z)]).sort((a, b) => a[1] - b[1]);
  if (!cands.length || cands[0][1] > 40) cands = NODES.map((n) => [n, Math.hypot(n.x - p.x, n.z - p.z, (n.y - (p.y || 0)) * 2)]).sort((a, b) => a[1] - b[1]);
  for (const [n] of cands.slice(0, 8)) if (losNav(p, n)) return n;
  return (cands[0] || [NODES[0]])[0];
}
// 途中の床の高さが同じか(階段の穴や段差を飛ばして近道しないように)
function flatTo(a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), n = Math.max(2, Math.ceil(L / 0.7)), px = L ? -dz / L * 0.45 : 0, pz = L ? dx / L * 0.45 : 0, y = b.y || 0;
  for (let k = 1; k < n; k++) {
    const t = k / n, x = a.x + dx * t, z = a.z + dz * t;
    for (const s of [0, 1, -1]) if (Math.abs(surfaceAt(x + px * s, z + pz * s, y + 0.5) - y) > 0.45) return false;
  }
  return true;
}
function findPath(from, to) {
  const s = nearestNode(from), g = nearestNode(to);
  const dist = new Map([[s, 0]]), prev = new Map(), open = [s], done = new Set();
  while (open.length) {
    open.sort((a, b) => dist.get(a) - dist.get(b));
    const u = open.shift();
    if (u === g) break;
    done.add(u);
    for (const v of u.n) {
      if (done.has(v)) continue;
      const nd = dist.get(u) + Math.hypot(u.x - v.x, u.z - v.z, (u.y - v.y) * 2);
      if (!dist.has(v) || nd < dist.get(v)) { dist.set(v, nd); prev.set(v, u); if (!open.includes(v)) open.push(v); }
    }
  }
  const path = [];
  let c = g;
  while (c) { path.unshift({ x: c.x, z: c.z, y: c.y }); c = prev.get(c); }
  path.push({ x: to.x, z: to.z, y: to.y || 0 });
  return path;
}
const randomRoadPoint = () => STAGE.roadPoint();
