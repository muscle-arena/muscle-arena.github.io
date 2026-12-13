// =====================================================================
//  共通の部品(当たり判定・まとめ描き・文字・休憩所・CPUの道案内)
//  呑ませろ!のエンジンから、ステージに関係ない所だけを取り出したもの
// =====================================================================
const BOUND = { x0: -10, x1: 70, z0: -10, z1: 50 };
const inRect = (x, z, r, pad = 0) => x > r.x0 - pad && x < r.x1 + pad && z > r.z0 - pad && z < r.z1 + pad;

// ---------------------------------------------------------------------
//  当たり判定の立体(建物・歩道・階段・歩道橋・車など)
// ---------------------------------------------------------------------
const VOLS = [], GRID = new Map(), CELL = 8, EMPTY = [];
const gk = (i, j) => i * 1000 + j;
// ステージを別の場所(x方向にずらした所)に作るときのずれ。見た目はステージの入れ物ごとずらし、当たり判定はここで足す
let VOX = 0;
function addVol(x0, x1, z0, z1, top, y0 = 0, tag = '') {
  if (VOX) { x0 += VOX; x1 += VOX; if (typeof top === 'function') { const f = top, o = VOX; top = (x, z) => f(x - o, z); } }
  const v = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), top, y0, tag, stamp: 0 };
  VOLS.push(v);
  for (let i = Math.floor(v.x0 / CELL); i <= Math.floor(v.x1 / CELL); i++) for (let j = Math.floor(v.z0 / CELL); j <= Math.floor(v.z1 / CELL); j++) {
    const k = gk(i, j); let a = GRID.get(k); if (!a) GRID.set(k, (a = [])); a.push(v);
  }
  return v;
}
const volsAt = (x, z) => GRID.get(gk(Math.floor(x / CELL), Math.floor(z / CELL))) || EMPTY;
let STAMP = 1;
function volsIn(x0, x1, z0, z1) {
  STAMP++; const out = [];
  for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) {
    const a = GRID.get(gk(i, j)); if (!a) continue;
    for (const v of a) if (v.stamp !== STAMP) { v.stamp = STAMP; out.push(v); }
  }
  return out;
}
const topAt = (v, x, z) => (typeof v.top === 'number' ? v.top : v.top(clamp(x, v.x0, v.x1), clamp(z, v.z0, v.z1)));
// 地面が下がっている所(駅の地下通路など)
const UNDER = [];
function groundAt(x, z) { for (const r of UNDER) if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return r.y; return 0; }
function surfaceAt(x, z, y) {
  let s = UNDER.length ? groundAt(x, z) : 0;
  for (const v of volsAt(x, z)) {
    if (x < v.x0 || x > v.x1 || z < v.z0 || z > v.z1 || v.tag === 'water') continue;
    const t = topAt(v, x, z);
    if (t <= y + STEP && t > s) s = t;
  }
  return s;
}
function pointBlocked(x, y, z) {
  if (y < (UNDER.length ? groundAt(x, z) : 0)) return true;
  for (const v of volsAt(x, z)) {
    if (x < v.x0 || x > v.x1 || z < v.z0 || z > v.z1) continue;
    if (y >= v.y0 && y <= topAt(v, x, z)) return true;
  }
  return false;
}
function los3(ax, ay, az, bx, by, bz, stepLen = 0.6) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz), n = Math.ceil(L / stepLen);
  for (let k = 1; k < n; k++) { const t = k / n; if (pointBlocked(ax + dx * t, ay + dy * t, az + dz * t)) return false; }
  return true;
}
// キャラ(円柱)を立体から押し出す
function resolveChar(p, r = 0.45) {
  for (let it = 0; it < 2; it++) {
    for (const v of volsIn(p.x - r, p.x + r, p.z - r, p.z + r)) {
      const cx = clamp(p.x, v.x0, v.x1), cz = clamp(p.z, v.z0, v.z1);
      const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      if (!(topAt(v, cx, cz) > p.y + STEP && v.y0 < p.y + 1.9)) continue;
      if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x = cx + dx / d * r; p.z = cz + dz / d * r; }
      else {
        const l = p.x - v.x0, rr = v.x1 - p.x, t = p.z - v.z0, bb = v.z1 - p.z, m = Math.min(l, rr, t, bb);
        if (m === l) p.x = v.x0 - r; else if (m === rr) p.x = v.x1 + r; else if (m === t) p.z = v.z0 - r; else p.z = v.z1 + r;
      }
    }
  }
  p.x = clamp(p.x, BOUND.x0 + r, BOUND.x1 - r);
  p.z = clamp(p.z, BOUND.z0 + r, BOUND.z1 - r);
}
function followGround(p, dt) {
  const s = surfaceAt(p.x, p.z, p.y);
  if (p.y - s <= 0.6 && (p.vy || 0) <= 0) { p.y = s; p.vy = 0; }
  else { p.vy = (p.vy || 0) - 25 * dt; p.y += p.vy * dt; if (p.y <= s) { p.y = s; p.vy = 0; } }
}

// ---------------------------------------------------------------------
//  まとめて描くための入れ物(描画の回数を減らしてスマホでも軽く)
// ---------------------------------------------------------------------
const BAG = new Map();
function bag(key, geo) { if (!BAG.has(key)) BAG.set(key, []); BAG.get(key).push(geo); }
function colorize(geo, col) {
  const c = new THREE.Color(col), n = geo.attributes.position.count, arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}
function box(key, w, h, d, x, y, z, col, ry = 0) {
  const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); bag(key, colorize(g, col));
}
function cyl(key, rt, rb, h, x, y, z, col, seg = 8) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(x, y, z); bag(key, colorize(g, col));
}
// 板(看板など):中心c、外向きの法線n、幅w・高さh、テクスチャ上の範囲uv
const QUADS = new Map();
function quad(key, cx, cy, cz, nx, nz, w, h, uv, col = 0xffffff) {
  if (!QUADS.has(key)) QUADS.set(key, { p: [], u: [], c: [], i: [] });
  const q = QUADS.get(key), base = q.p.length / 3;
  const rx = nz, rz = -nx; // 見る人から見て右向き
  const hw = w / 2, hh = h / 2;
  const pts = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
  for (const [a, b] of pts) q.p.push(cx + rx * a, cy + b, cz + rz * a);
  const [u0, v0, u1, v1] = uv || [0, 0, 1, 1];
  q.u.push(u0, v0, u1, v0, u1, v1, u0, v1);
  const c = new THREE.Color(col); for (let k = 0; k < 4; k++) q.c.push(c.r, c.g, c.b);
  q.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
}
// 床に貼る板(上向き)
function floorQuad(key, x0, z0, x1, z1, y, uv, col = 0xffffff) {
  if (!QUADS.has(key)) QUADS.set(key, { p: [], u: [], c: [], i: [] });
  const q = QUADS.get(key), base = q.p.length / 3;
  q.p.push(x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0);
  if (uv && uv.length === 8) q.u.push(...uv);
  else { const [u0, v0, u1, v1] = uv || [0, 0, 1, 1]; q.u.push(u0, v0, u1, v0, u1, v1, u0, v1); }
  const c = new THREE.Color(col); for (let k = 0; k < 4; k++) q.c.push(c.r, c.g, c.b);
  q.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
}
function flushQuads(key, material, order = 0) {
  const q = QUADS.get(key); if (!q || !q.i.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(q.u, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(q.c, 3));
  g.setIndex(q.i); g.computeVertexNormals();
  const m = new THREE.Mesh(g, material); m.renderOrder = order; scene.add(m); QUADS.delete(key);
  return m;
}
function flushBag(key, material) {
  let list = BAG.get(key); if (!list || !list.length) return null;
  if (list.some((g) => !g.index) && list.some((g) => g.index)) list = list.map((g) => (g.index ? g.toNonIndexed() : g));
  const m = new THREE.Mesh(mergeGeometries(list, false), material); scene.add(m); BAG.delete(key);
  return m;
}

// ---------------------------------------------------------------------
//  文字の描き方
// ---------------------------------------------------------------------
function fitText(g, text, x, y, maxW, size, font, weight = '800') {
  let s = size; g.font = `${weight} ${s}px ${font}`;
  while (g.measureText(text).width > maxW && s > 7) { s -= 1; g.font = `${weight} ${s}px ${font}`; }
  g.fillText(text, x, y);
  return s;
}
function vText(g, text, cx, cy, maxH, size, font, weight = '800', maxW = 999) {
  const chars = [...text.replace(/\s+/g, '')];
  const n = chars.length; if (!n) return;
  const step = Math.min(size * 1.06, maxH / n), fs = Math.min(size, step * 0.98, maxW);
  g.font = `${weight} ${fs}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  chars.forEach((ch, i) => g.fillText(ch === 'ー' ? '|' : ch, cx, cy + (i - (n - 1) / 2) * step));
}
function glowText(g, color, blur, fn) { g.save(); g.shadowColor = color; g.shadowBlur = blur; fn(); g.restore(); fn(); }
function noiseFill(g, x, y, w, h, base, amt = 18, n = 400) {
  g.fillStyle = base; g.fillRect(x, y, w, h);
  for (let i = 0; i < n; i++) { const v = (srand() - 0.5) * amt; g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) / 255})`; g.fillRect(x + srand() * w, y + srand() * h, 1 + srand() * 3, 1 + srand() * 3); }
}
const HOTELS = [];  // 休憩所(床の円に入ると3秒休憩して疲労0%)
const SOLIDS = [], FACADES = [];
const POOL_MESH = null, PARK_POOL_MESH = null;
const TOWER_MAT = new THREE.MeshBasicMaterial({ color: 0x141020 });
function subRects(r, holes) {
  let out = [r];
  for (const h of holes) out = out.flatMap((q) => {
    if (h.x1 <= q.x0 || h.x0 >= q.x1 || h.z1 <= q.z0 || h.z0 >= q.z1) return [q];
    const a = [];
    if (h.x0 > q.x0) a.push({ x0: q.x0, x1: h.x0, z0: q.z0, z1: q.z1 });
    if (h.x1 < q.x1) a.push({ x0: h.x1, x1: q.x1, z0: q.z0, z1: q.z1 });
    const mx0 = Math.max(q.x0, h.x0), mx1 = Math.min(q.x1, h.x1);
    if (h.z0 > q.z0) a.push({ x0: mx0, x1: mx1, z0: q.z0, z1: h.z0 });
    if (h.z1 < q.z1) a.push({ x0: mx0, x1: mx1, z0: h.z1, z1: q.z1 });
    return a;
  });
  return out.filter((q) => q.x1 - q.x0 > 0.05 && q.z1 - q.z0 > 0.05);
}
const TRAINS = [];  // 筋トレのマシン(床の円で筋トレ)
