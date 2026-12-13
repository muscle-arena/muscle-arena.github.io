// =====================================================================
//  ステージ2:体操アリーナ(全日本の体操大会が開かれる地方の大アリーナがモデル。実寸)
//  1単位 ≒ 0.8m。メインアリーナ 85m×42m(106×52.5単位)、天井19m。2階は固定席で四方を囲み、
//  その外側の通路にランニングコース。同じ1階にサブアリーナ(ウォームアップ場)、器具庫は7か所。
//  大会の器具は高い演技台(ポディウム)の上:ゆか・跳馬・段違い平行棒・平均台・あん馬・つり輪・平行棒・鉄棒
//  ローカル座標で作り、ステージの入れ物ごと x に AX だけずらす(当たり判定は VOX で足す)
// =====================================================================
const AX = 1000;
const AF = { x0: 24, x1: 130, z0: 16, z1: 68.5 };     // メインアリーナの床
const A_F = 6, A_C2 = 9, A_H = 24, A_CW = 19, A_PH = 1.0; // 2階席の最前列 / 2階の通路 / 屋根 / キャットウォーク / 演技台の高さ
const A_SUB = { x0: 152, x1: 185.5, z0: 18, z1: 66, h: 18.75 };
const A2R = { solid: [[], [], []], stairs: [[], [], []] };
const aFl = (y) => (y < 4 ? 0 : y < 15 ? 1 : 2);
const A_STAIRS = [
  { x0: 5, x1: 9.5, zb: 64, zt: 47, y0: 0, y1: A_C2 },        // 西の階段
  { x0: 144.5, x1: 149, zb: 64, zt: 47, y0: 0, y1: A_C2 },    // 東の階段
  { x0: 5, x1: 9.5, zb: 22, zt: 5, y0: 0, y1: A_C2 },         // 西北の階段
  { x0: 144.5, x1: 149, zb: 22, zt: 5, y0: 0, y1: A_C2 },     // 東北の階段
];
const A_TRAINS = [], A_LAUNCH = [], A_TELE = [], A_SECRET = [], A_HOTELS = [];
const APP = { floor: 'ゆか', vault: '跳馬', ubars: '段違い平行棒', beam: '平均台', pommel: 'あん馬', rings: 'つり輪', pbars: '平行棒', hbar: '鉄棒', tramp: 'トランポリン', tumble: 'タンブリング', rope: 'ロープ登り' };

// 看板(アリーナ専用)
const ASIGNS = [['GYMNASTICS ARENA', '#ffffff'], ['ARTISTIC GYMNASTICS CHAMPIONSHIP', '#ffd21f'], ['STORAGE', '#ffffff'], ['ATHLETES', '#9ad8ff'], ['JUDGES', '#ffffff'], ['MEDICAL', '#ff8a8a'], ['PRESS', '#ffffff'],
  ['HEADQUARTERS / BROADCAST', '#ffd21f'], ['TOILET', '#9ad8ff'], ['SUB ARENA', '#9dffb0'], ['WARM UP', '#9dffb0'], ['SPORTS LOUNGE', '#ffd21f'], ['SHOP', '#ffffff'], ['TICKETS', '#ffffff'], ['RUNNING COURSE', '#4fd8ff'],
  ['2F SEATS ↑', '#ffd21f'], ['1F ↓', '#ffd21f'], ['FLOOR', '#ffffff'], ['VAULT', '#ffffff'], ['UNEVEN BARS', '#ffffff'], ['BALANCE BEAM', '#ffffff'], ['POMMEL HORSE', '#ffffff'], ['RINGS', '#ffffff'], ['PARALLEL BARS', '#ffffff'], ['HORIZONTAL BAR', '#ffffff'],
  ['FOAM PIT', '#ffd21f'], ['TRAMPOLINE', '#ffd21f'], ['TUMBLE TRACK', '#ffd21f'], ['ROPE CLIMB', '#ffd21f'], ['ENTRANCE', '#ffffff'], ['LOCKER', '#ffffff'], ['GALLERY', '#ffffff']];
const ASN = ASIGNS.length, ASIGNI = Object.fromEntries(ASIGNS.map((s, i) => [s[0], i]));
const ASIGN_T = canvasTex(1024, 96 * ASN, (g) => { ASIGNS.forEach(([t, c], k) => { const y = k * 96; g.fillStyle = '#10141f'; g.fillRect(0, y, 1024, 96); g.fillStyle = '#2f6fd8'; g.fillRect(0, y + 90, 1024, 6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; fitText(g, t, 512, y + 46, 960, 62, FONT, '900'); }); });
const aSign = (name, w, x, y, z, nx, nz) => { const k = ASIGNI[name]; quad('aSign', x, y, z, nx, nz, w, w * 96 / 1024, [0, 1 - (k + 1) / ASN + 0.001, 1, 1 - k / ASN - 0.001]); };
const MAPLE_T = repT(canvasTex(256, 256, (g) => { g.fillStyle = '#c99a62'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#c2925a' : '#cfa26b'; g.fillRect(0, i * 16, 256, 15); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(120,80,40,.12)'; g.fillRect(srand() * 256, i * 16 + srand() * 14, 40 + srand() * 60, 1); } g.fillStyle = 'rgba(90,60,30,.35)'; g.fillRect(((i * 97) % 256), i * 16, 1, 15); } }));
const FXC_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#2f5fbf'; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 600; k++) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(srand() * 128, srand() * 128, 2, 2); } }));
const PODIUM_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#5a6578'; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 500; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.06)'; g.fillRect(srand() * 128, srand() * 128, 2, 2); } }));
const RUNC_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#2e6db8'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, 62, 128, 4); }));
const ASCORE_T = canvasTex(512, 256, (g) => { g.fillStyle = '#05070c'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#2f6fd8'; g.fillRect(0, 0, 512, 46); g.fillStyle = '#fff'; g.font = '900 30px sans-serif'; g.fillText('GYMNASTICS', 18, 34); g.fillStyle = '#ffd21f'; g.font = '900 92px monospace'; g.fillText('14.533', 40, 150); g.fillStyle = '#9dffb0'; g.font = '800 28px sans-serif'; g.fillText('D 5.8   E 8.733', 40, 210); });
const BANNER_T = canvasTex(1024, 128, (g) => { g.fillStyle = '#10204a'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#ffd21f'; g.fillRect(0, 0, 1024, 8); g.fillRect(0, 120, 1024, 8); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, 'ARTISTIC GYMNASTICS CHAMPIONSHIP', 512, 66, 980, 70, FONT, '900'); });
const CUBES_T = repT(canvasTex(128, 128, (g) => { const C = ['#2f6fd8', '#e8303a', '#ffd21f', '#2fae4a', '#f4f4f0', '#ff7a2f']; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = C[(i * 3 + j * 5 + (i * j) % 4) % 6]; g.fillRect(i * 16, j * 16, 15, 15); } }));

beginStage('arena', AX);
VOX = AX; RADAR = { r: A2R, fl: aFl };
// ---------------- 体操の器具(実寸 × 1.25) ----------------
const AM = 1.25, BLUE = 0x2f5fbf, MAT = 0x2a4aa8, MATS = 0xd8342c, STEEL = 0xc9cfd8, WHITE = 0xf2f3f5;
function landingMat(x0, x1, z0, z1, y0, col = MAT) { BX(x0, x1, y0, y0 + 0.3, z0, z1, col); BX(x0, x1, y0 + 0.3, y0 + 0.32, z0, z1, 0x3b5ccc); VOL(x0, x1, z0, z1, y0, y0 + 0.32, 'mat'); }
function chalkBowl(x, z, y0) { rodW([x, y0, z], [x, y0 + 1.0, z], 0.07, STEEL); cyl('gym', 0.42, 0.3, 0.3, x, y0 + 1.15, z, 0x9aa0aa, 14); cyl('gym', 0.36, 0.36, 0.04, x, y0 + 1.28, z, 0xf4f4f0, 14); VOL(x - 0.4, x + 0.4, z - 0.4, z + 0.4, y0, y0 + 1.3); }
function guyWires(cx, cz, top, y0, spanX, spanZ) { for (const [dx, dz] of [[-spanX, -spanZ], [spanX, -spanZ], [-spanX, spanZ], [spanX, spanZ]]) { rodW([cx + Math.sign(dx) * 0.2, top, cz + Math.sign(dz) * 0.2], [cx + dx, y0 + 0.05, cz + dz], 0.025, 0x8a8f99); BX(cx + dx - 0.25, cx + dx + 0.25, y0, y0 + 0.06, cz + dz - 0.25, cz + dz + 0.25, 0x5a5f68); } }
function scoreTower(x, z, y0, face) { BX(x - 0.5, x + 0.5, y0, y0 + 2.6, z - 0.25, z + 0.25, 0x10141f); quad('aScore', x, y0 + 2.0, z + face * 0.26, 0, face, 1.4, 0.7, null); VOL(x - 0.5, x + 0.5, z - 0.25, z + 0.25, y0, y0 + 2.6); }
function judgeTable(x0, x1, z, y0, face) { BX(x0, x1, y0, y0 + 0.95, z - 0.5, z + 0.5, 0x10141f); BX(x0, x1, y0 + 0.95, y0 + 1.0, z - 0.55, z + 0.55, 0xf2f3f5); for (let x = x0 + 0.6; x < x1 - 0.3; x += 1.4) { BX(x - 0.35, x + 0.35, y0 + 1.0, y0 + 1.04, z - 0.25, z + 0.15, 0x2a2c31); BX(x - 0.35, x + 0.35, y0 + 1.04, y0 + 1.5, z - 0.3 * face, z - 0.27 * face, 0x111114); } VOL(x0, x1, z - 0.55, z + 0.55, y0, y0 + 1.0); radarAdd(x0, x1, z - 0.55, z + 0.55, y0); }
function aTrain(app, stat, x, z, y) { const t = { name: APP[app], app, stat, zx: x + AX, zz: z, zy: y, closed: 0, col: 0x9dffb0, r: 0.85, stage: 'arena' }; A_TRAINS.push(t); TRAINS.push(t); }
// ゆか(12m四方+枠1m)
function floorEx(x0, z0, y0) {
  const S = 14 * AM, A = 12 * AM, o = (S - A) / 2;
  floorQuad('aFxc', x0, z0, x0 + S, z0 + S, y0 + 0.03, [0, 0, S / 3, S / 3]);
  for (const [a, b, c, d] of [[x0 + o, z0 + o, x0 + S - o, z0 + o + 0.08], [x0 + o, z0 + S - o - 0.08, x0 + S - o, z0 + S - o], [x0 + o, z0 + o, x0 + o + 0.08, z0 + S - o], [x0 + S - o - 0.08, z0 + o, x0 + S - o, z0 + S - o]]) BX(a, c, y0 + 0.03, y0 + 0.05, b, d, WHITE);
  for (const [a, b, c, d] of [[x0, z0, x0 + S, z0 + 0.3], [x0, z0 + S - 0.3, x0 + S, z0 + S], [x0, z0, x0 + 0.3, z0 + S], [x0 + S - 0.3, z0, x0 + S, z0 + S]]) BX(a, c, y0, y0 + 0.06, b, d, MATS);
  aSign('FLOOR', 4, x0 + S / 2, y0 + 3.2, z0 - 0.4, 0, 1);
  const c = (k) => [x0 + o + 1.2 + (k % 2) * (A - 2.4), z0 + o + 1.2 + Math.floor(k / 2) * (A - 2.4)];
  for (let k = 0; k < 3; k++) { const [x, z] = c(k); aTrain('floor', 'speed', x, z, y0 + 0.05); }
  return { x0, x1: x0 + S, z0, z1: z0 + S };
}
// 跳馬:助走路25m → 踏み切り板 → 跳馬 → 着地マット(-z の向きに跳ぶ)
function vault(x, zRun0, y0) {
  const L = 25 * AM; floorQuad('aFxc', x - 0.6, zRun0 - L, x + 0.6, zRun0, y0 + 0.03, [0, 0, 1, L / 3]);
  for (let z = zRun0 - L; z < zRun0; z += 2.5) BX(x - 0.6, x + 0.6, y0 + 0.03, y0 + 0.045, z, z + 0.05, WHITE);
  const zb = zRun0 - L;   // 踏み切り板(助走路の終わり)
  const g = new THREE.BoxGeometry(0.75, 0.25, 1.5); g.rotateX(0.14); g.translate(x, y0 + 0.17, zb - 0.75); bag('gym', colorize(g, 0xf2f3f5));
  BX(x - 0.38, x + 0.38, y0, y0 + 0.08, zb - 1.5, zb, 0xd8342c);
  const zt = zb - 2.6;    // 跳馬
  rodW([x, y0, zt], [x, y0 + 1.35 * AM - 0.3, zt], 0.12, STEEL); BX(x - 0.9, x + 0.9, y0, y0 + 0.1, zt - 0.7, zt + 0.7, 0x5a5f68);
  BX(x - 0.6, x + 0.6, y0 + 1.35 * AM - 0.35, y0 + 1.35 * AM, zt - 0.6, zt + 0.6, 0x1f3d8a); BX(x - 0.62, x + 0.62, y0 + 1.35 * AM - 0.37, y0 + 1.35 * AM - 0.3, zt - 0.62, zt + 0.62, 0xf2f3f5);
  VOL(x - 0.6, x + 0.6, zt - 0.6, zt + 0.6, y0, y0 + 1.35 * AM);
  landingMat(x - 1.5, x + 1.5, zt - 8.5, zt - 1.0, y0);
  aSign('VAULT', 3.2, x, y0 + 3.4, zRun0 + 0.3, 0, 1);
  aTrain('vault', 'speed', x, zRun0 - 2, y0 + 0.05); aTrain('vault', 'speed', x + 2.2, zRun0 - 6, y0);
  A_LAUNCH.push({ kind: 'vault', x0: x - 0.75, x1: x + 0.75, z0: zb - 1.6, z1: zb, y: y0, app: 'vault' });
  return zt;
}
// 段違い平行棒(バーは x 方向。高い棒 2.5m・低い棒 1.7m)
function unevenBars(cx, cz, y0) {
  const hi = cz - 0.9 * AM, lo = cz + 0.9 * AM, hw = 1.2 * AM;
  for (const [z, h] of [[hi, 2.5 * AM], [lo, 1.7 * AM]]) { for (const s of [-1, 1]) { rodW([cx + s * hw, y0, z], [cx + s * hw, y0 + h, z], 0.07, STEEL); VOL(cx + s * hw - 0.15, cx + s * hw + 0.15, z - 0.15, z + 0.15, y0, y0 + h); } rodW([cx - hw, y0 + h, z], [cx + hw, y0 + h, z], 0.045, 0xd9b07a); }
  BX(cx - hw - 0.3, cx + hw + 0.3, y0, y0 + 0.08, hi - 0.4, lo + 0.4, 0x5a5f68);
  guyWires(cx, cz, y0 + 2.5 * AM, y0, hw + 2.2, 3.4);
  landingMat(cx - 3, cx + 3, hi - 4.2, hi - 0.3, y0); landingMat(cx - 3, cx + 3, lo + 0.3, lo + 4.2, y0);
  aSign('UNEVEN BARS', 4, cx, y0 + 4.6, lo + 4.4, 0, 1);
  aTrain('ubars', 'range', cx - 2, lo + 2.2, y0 + 0.32); aTrain('ubars', 'range', cx + 2, hi - 2.2, y0 + 0.32);
  A_LAUNCH.push({ kind: 'bar', x0: cx - hw, x1: cx + hw, z0: hi - 0.7, z1: hi + 0.7, y: y0 + 0.32, app: 'ubars' });
}
// 平均台(5m・高さ1.25m)
function beam(cx, cz, y0) {
  const hl = 2.5 * AM, h = 1.25 * AM;
  for (const s of [-1, 1]) { rodW([cx + s * (hl - 0.5), y0, cz], [cx + s * (hl - 0.5), y0 + h - 0.15, cz], 0.08, STEEL); BX(cx + s * (hl - 0.5) - 0.5, cx + s * (hl - 0.5) + 0.5, y0, y0 + 0.08, cz - 0.6, cz + 0.6, 0x5a5f68); }
  BX(cx - hl, cx + hl, y0 + h - 0.2, y0 + h, cz - 0.07, cz + 0.07, 0xd9c7a8);
  VOL(cx - hl, cx + hl, cz - 0.1, cz + 0.1, y0, y0 + h); radarAdd(cx - hl, cx + hl, cz - 0.1, cz + 0.1, y0);
  landingMat(cx - hl - 3.2, cx - hl - 0.2, cz - 1.5, cz + 1.5, y0); landingMat(cx + hl + 0.2, cx + hl + 3.2, cz - 1.5, cz + 1.5, y0);
  aSign('BALANCE BEAM', 4, cx, y0 + 3.6, cz + 2.4, 0, 1);
  aTrain('beam', 'def', cx - 1.6, cz + 1.4, y0); aTrain('beam', 'def', cx + 1.6, cz - 1.4, y0);
}
// あん馬
function pommel(cx, cz, y0) {
  const hl = 0.8 * AM, h = 1.15 * AM;
  for (const s of [-1, 1]) { rodW([cx + s * 0.6, y0, cz], [cx + s * 0.6, y0 + h - 0.3, cz], 0.08, STEEL); BX(cx + s * 0.6 - 0.5, cx + s * 0.6 + 0.5, y0, y0 + 0.08, cz - 0.6, cz + 0.6, 0x5a5f68); }
  const g = new THREE.CylinderGeometry(0.22, 0.22, hl * 2, 14); g.rotateZ(Math.PI / 2); g.translate(cx, y0 + h - 0.22, cz); bag('gym', colorize(g, 0x3a2a1c));
  for (const s of [-1, 1]) { rodW([cx + s * 0.28 - 0.1, y0 + h, cz - 0.12], [cx + s * 0.28 - 0.1, y0 + h + 0.15, cz - 0.12], 0.03, 0xd9b07a); rodW([cx + s * 0.28 + 0.1, y0 + h, cz - 0.12], [cx + s * 0.28 + 0.1, y0 + h + 0.15, cz - 0.12], 0.03, 0xd9b07a); rodW([cx + s * 0.28 - 0.1, y0 + h + 0.15, cz - 0.12], [cx + s * 0.28 + 0.1, y0 + h + 0.15, cz - 0.12], 0.03, 0xd9b07a); }
  VOL(cx - hl, cx + hl, cz - 0.25, cz + 0.25, y0, y0 + h); radarAdd(cx - hl, cx + hl, cz - 0.25, cz + 0.25, y0);
  landingMat(cx - 3, cx + 3, cz - 3.2, cz - 0.4, y0); landingMat(cx - 3, cx + 3, cz + 0.4, cz + 3.2, y0);
  aSign('POMMEL HORSE', 4, cx, y0 + 3.2, cz + 3.4, 0, 1);
  aTrain('pommel', 'power', cx - 1.8, cz + 1.8, y0 + 0.32); aTrain('pommel', 'power', cx + 1.8, cz - 1.8, y0 + 0.32);
}
// つり輪(枠の高さ5.75m、輪は床から2.8m)
function rings(cx, cz, y0) {
  const H = 5.75 * AM, hw = 2.4;
  for (const s of [-1, 1]) { rodW([cx + s * hw, y0, cz - 1.6], [cx + s * 1.2, y0 + H, cz], 0.09, STEEL); rodW([cx + s * hw, y0, cz + 1.6], [cx + s * 1.2, y0 + H, cz], 0.09, STEEL); VOL(cx + s * hw - 0.2, cx + s * hw + 0.2, cz - 1.8, cz - 1.4, y0, y0 + 2); VOL(cx + s * hw - 0.2, cx + s * hw + 0.2, cz + 1.4, cz + 1.8, y0, y0 + 2); }
  rodW([cx - 1.4, y0 + H, cz], [cx + 1.4, y0 + H, cz], 0.1, STEEL);
  for (const s of [-1, 1]) { const x = cx + s * 0.31; rodW([x, y0 + H, cz], [x, y0 + 2.8 * AM + 0.15, cz], 0.015, 0x2a2c31); const t = new THREE.TorusGeometry(0.15, 0.025, 6, 16); t.translate(x, y0 + 2.8 * AM, cz); bag('gym', colorize(t, 0xd9b07a)); }
  guyWires(cx, cz, y0 + H, y0, 4.2, 3.0);
  landingMat(cx - 2.6, cx + 2.6, cz - 2.6, cz + 2.6, y0);
  aSign('RINGS', 3, cx, y0 + 4.0, cz + 3.4, 0, 1);
  aTrain('rings', 'power', cx - 1.4, cz + 1.4, y0 + 0.32); aTrain('rings', 'power', cx + 1.4, cz - 1.4, y0 + 0.32);
  A_LAUNCH.push({ kind: 'rings', x0: cx - 1.0, x1: cx + 1.0, z0: cz - 1.0, z1: cz + 1.0, y: y0 + 0.32, app: 'rings', need: 3 });
}
// 平行棒(3.5m・高さ2m)
function pbars(cx, cz, y0) {
  const hl = 1.75 * AM, h = 2.0 * AM;
  for (const z of [cz - 0.3, cz + 0.3]) { for (const s of [-1, 1]) { rodW([cx + s * (hl - 0.6), y0 + 0.3, z], [cx + s * (hl - 0.6), y0 + h, z], 0.05, STEEL); } rodW([cx - hl, y0 + h, z], [cx + hl, y0 + h, z], 0.05, 0xd9b07a); }
  BX(cx - hl + 0.2, cx + hl - 0.2, y0, y0 + 0.3, cz - 0.7, cz + 0.7, 0x5a5f68); VOL(cx - hl + 0.2, cx + hl - 0.2, cz - 0.7, cz + 0.7, y0, y0 + 0.3);
  for (const s of [-1, 1]) VOL(cx + s * (hl - 0.6) - 0.1, cx + s * (hl - 0.6) + 0.1, cz - 0.4, cz + 0.4, y0, y0 + h);
  landingMat(cx - hl - 3, cx - hl - 0.1, cz - 1.6, cz + 1.6, y0); landingMat(cx + hl + 0.1, cx + hl + 3, cz - 1.6, cz + 1.6, y0);
  aSign('PARALLEL BARS', 4, cx, y0 + 3.8, cz + 2.4, 0, 1);
  aTrain('pbars', 'regen', cx - 1.4, cz + 1.6, y0); aTrain('pbars', 'regen', cx + 1.4, cz - 1.6, y0);
  A_LAUNCH.push({ kind: 'hop', x0: cx - hl, x1: cx + hl, z0: cz - 0.6, z1: cz + 0.6, y: y0 + 0.3, app: 'pbars' });
}
// 鉄棒(高さ2.8m・2.4m。棒は z 方向)
function hbar(cx, cz, y0) {
  const H = 2.8 * AM, hl = 1.2 * AM;
  for (const s of [-1, 1]) { rodW([cx, y0, cz + s * hl], [cx, y0 + H, cz + s * hl], 0.07, STEEL); VOL(cx - 0.15, cx + 0.15, cz + s * hl - 0.15, cz + s * hl + 0.15, y0, y0 + H); }
  rodW([cx, y0 + H, cz - hl], [cx, y0 + H, cz + hl], 0.035, 0xe0e4ea);
  guyWires(cx, cz, y0 + H, y0, 3.6, hl + 2.0);
  landingMat(cx - 6, cx - 0.4, cz - 3, cz + 3, y0); landingMat(cx + 0.4, cx + 6, cz - 3, cz + 3, y0);
  aSign('HORIZONTAL BAR', 4.4, cx, y0 + 4.8, cz + hl + 2.6, 0, 1);
  aTrain('hbar', 'range', cx - 2.2, cz + 2, y0 + 0.32); aTrain('hbar', 'range', cx + 2.2, cz - 2, y0 + 0.32);
  A_LAUNCH.push({ kind: 'bar', x0: cx - 0.7, x1: cx + 0.7, z0: cz - hl, z1: cz + hl, y: y0 + 0.32, app: 'hbar' });
}
function springboard(x, z, y0, dirZ) { const g = new THREE.BoxGeometry(0.75, 0.25, 1.5); g.rotateX(-0.14 * dirZ); g.translate(x, y0 + 0.17, z); bag('gym', colorize(g, 0xf2f3f5)); BX(x - 0.38, x + 0.38, y0, y0 + 0.08, z - 0.75, z + 0.75, 0xd8342c); A_LAUNCH.push({ kind: 'spring', x0: x - 0.6, x1: x + 0.6, z0: z - 0.8, z1: z + 0.8, y: y0, dz: dirZ }); }
function seatRow(x0, x1, z0, z1, y, alongX, cols) {   // 座席の列(背もたれつき)
  if (alongX) for (let x = x0 + 0.5; x < x1 - 0.4; x += 1.0) { const c = cols[Math.floor(x / 1.0) % cols.length]; BX(x - 0.4, x + 0.4, y, y + 0.45, z0 + 0.25, z1 - 0.35, c); }
  else for (let z = z0 + 0.5; z < z1 - 0.4; z += 1.0) { const c = cols[Math.floor(z / 1.0) % cols.length]; BX(x0 + 0.25, x1 - 0.35, y, y + 0.45, z - 0.4, z + 0.4, c); }
}

// =====================================================================
{
  // ----- 外の地面と夜景 -----
  floorT('gConc', -60, -60, 240, -4, -0.02, 6); floorT('gConc', -60, 92, 240, 160, -0.02, 6); floorT('gConc', -60, -4, 4, 92, -0.02, 6); floorT('gConc', 185.5, -4, 240, 92, -0.02, 6);
  for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2, r = 150 + srand() * 30, h = 20 + srand() * 50, w = 14 + srand() * 16; BX(92 + Math.cos(a) * r - w / 2, 92 + Math.cos(a) * r + w / 2, 0, h, 44 + Math.sin(a) * r - w / 2, 44 + Math.sin(a) * r + w / 2, [0x2a2e38, 0x23262f, 0x30343e][k % 3], 'city'); }

  // ----- 床 -----
  const holes1 = A_STAIRS.map((S) => ({ x0: S.x0, x1: S.x1, z0: Math.min(S.zb, S.zt), z1: Math.max(S.zb, S.zt) }));
  floorT('aMaple', AF.x0, AF.z0, AF.x1, AF.z1, 0.002, 3);                 // メインアリーナ(木の床)
  floorT('gTile', 4, -4, 150, AF.z0, 0.001, 1.6); floorT('gTile', 4, AF.z1, 150, 92, 0.001, 1.6); floorT('gTile', 4, AF.z0, AF.x0, AF.z1, 0.001, 1.6); floorT('gTile', AF.x1, AF.z0, 152, AF.z1, 0.001, 1.6);
  for (const r of subRects({ x0: A_SUB.x0, x1: A_SUB.x1, z0: A_SUB.z0, z1: A_SUB.z1 }, [{ x0: 157, x1: 169, z0: 26, z1: 34 }])) floorT('aMaple', r.x0, r.z0, r.x1, r.z1, 0.002, 3);     // サブアリーナ(ピットの穴をあける)
  floorT('gTile', 150, 38, 152, 44, 0.002, 1.6);
  floorT('gWood', 4, 78.5, 150, 92, 0.004, 4);                            // 南のロビー(プロムナード)
  // 屋根
  floorT('gCeil', 4, -4, 150, 92, A_H - 0.01, 6); BX(3.5, 150.5, A_H, A_H + 0.6, -4.5, 92.5, 0x2a2b30); VOL(-1 + 4, 151, -5, 93, A_H, A_H + 0.6, 'ceil');
  floorT('gCeil', A_SUB.x0, A_SUB.z0, A_SUB.x1, A_SUB.z1, A_SUB.h - 0.01, 6); BX(150, A_SUB.x1 + 0.4, A_SUB.h, A_SUB.h + 0.6, A_SUB.z0 - 0.4, A_SUB.z1 + 0.4, 0x2a2b30); VOL(150, A_SUB.x1 + 1, A_SUB.z0 - 1, A_SUB.z1 + 1, A_SUB.h, A_SUB.h + 0.6, 'ceil');

  // ----- 外壁 -----
  wallX(-4, 4, 150, 0, A_H, [], 0.5); wallZ(4, -4, 92, 0, A_H, [], 0.5);
  wallZ(150, -4, 92, 0, A_C2, [[38, 44, 4.6]], 0.5); wallZ(150, -4, 92, A_C2, A_H, [[18.5, 22.5, 3.4]], 0.5);
  // 南:ガラス張りの正面と自動ドア
  VOL(4, 70, 91.7, 92.3, 0, 18); VOL(84, 150, 91.7, 92.3, 0, 18); BX(4, 150, 0, 0.4, 91.7, 92.3, 0x2a2c31); BX(4, 150, 17.6, 18.2, 91.6, 92.4, 0x2a2c31); radarAdd(4, 70, 91.7, 92.3, 0); radarAdd(84, 150, 91.7, 92.3, 0);
  BX(4, 150, 0.4, 17.6, 91.97, 92.03, 0xbfe6ff, 'glassWall'); for (let x = 4; x <= 150; x += 6) BX(x - 0.1, x + 0.1, 0, 18, 91.8, 92.2, 0x8f959e); BX(4, 150, A_C2 - 0.4, A_C2, 91.8, 92.2, 0x8f959e);
  autoDoor(70, 77, 92, 0, 3.4); autoDoor(77, 84, 92, 0, 3.4); BX(70, 84, 3.4, 18, 91.7, 92.3, 0x2a2c31); VOL(70, 84, 91.7, 92.3, 4.0, 18);
  quad('aBanner', 77, 21.5, 92.35, 0, 1, 40, 5, null);
  // サブアリーナの外壁
  wallX(A_SUB.z0, 150, A_SUB.x1, 0, A_SUB.h, [], 0.5); wallX(A_SUB.z1, 150, A_SUB.x1, 0, A_SUB.h, [], 0.5); wallZ(A_SUB.x1, A_SUB.z0, A_SUB.z1, 0, A_SUB.h, [], 0.5);
  wallZ(A_SUB.x0, A_SUB.z0, A_SUB.z1, 0, A_C2, [[38, 44, 4.6]], 0.3); wallZ(A_SUB.x0, A_SUB.z0, A_SUB.z1, A_C2, A_SUB.h, [[18.5, 22.5, 3.4]], 0.3);
  for (const z of [37.8, 44.2]) { BX(150, 152, 0, 4.6, z - 0.15, z + 0.15, COLOR.wall2); VOL(150, 152, z - 0.15, z + 0.15, 0, 4.6); }
  BX(150, 152, A_C2 - 0.5, A_C2, 18.5, 22.5, 0x111114); VOL(150, 152, 18.5, 22.5, A_C2 - 0.5, A_C2, 'deck'); floorT('gTile', 150, 18.5, 152, 22.5, A_C2 + 0.01, 1.6);

  // ----- メインアリーナの壁(1階)と2階席の手すり -----
  wallZ(AF.x0, AF.z0, AF.z1, 0, A_F, [[24, 28, 4.5], [39, 45.5, 4.8], [56, 60, 4.5]], 0.35, 0x1f2a44);
  wallZ(AF.x1, AF.z0, AF.z1, 0, A_F, [[24, 28, 4.5], [56, 60, 4.5]], 0.35, 0x1f2a44);
  wallX(AF.z0, AF.x0, AF.x1, 0, A_F, [[44, 48, 4.5], [75, 79, 4.5], [106, 110, 4.5]], 0.35, 0x1f2a44);
  wallX(AF.z1, AF.x0, AF.x1, 0, A_F, [[74, 80, 4.8]], 0.35, 0x1f2a44);
  for (const [x0, x1, z0, z1] of [[AF.x0 - 0.15, AF.x0 + 0.15, AF.z0, AF.z1], [AF.x1 - 0.15, AF.x1 + 0.15, AF.z0, AF.z1], [AF.x0, AF.x1, AF.z0 - 0.15, AF.z0 + 0.15], [AF.x0, AF.x1, AF.z1 - 0.15, AF.z1 + 0.15]]) {
    BX(x0, x1, A_F, A_F + 1.1, z0, z1, 0xbfe6ff, 'glassWall'); BX(x0 - 0.02, x1 + 0.02, A_F + 1.1, A_F + 1.18, z0 - 0.02, z1 + 0.02, 0x8f959e); VOL(x0, x1, z0, z1, A_F - 0.3, A_F + 1.2, 'rail');
  }
  // 大会本部室・放送室(東の真ん中)の窓
  BX(AF.x1 - 0.05, AF.x1 + 0.05, 1.4, 4.4, 33, 51, 0xbfe6ff, 'glassWall');
  // 器具庫の引き戸(幅3.2m)・入口の看板
  for (const [x, z, nx, nz] of [[AF.x0 + 0.2, 26, 1, 0], [AF.x0 + 0.2, 58, 1, 0], [AF.x1 - 0.2, 26, -1, 0], [AF.x1 - 0.2, 58, -1, 0], [46, AF.z0 + 0.2, 0, 1], [77, AF.z0 + 0.2, 0, 1], [108, AF.z0 + 0.2, 0, 1]]) aSign('STORAGE', 3, x, 5.0, z, nx, nz);
  aSign('ATHLETES', 4, AF.x0 + 0.2, 5.3, 42.2, 1, 0); aSign('ENTRANCE', 4, 77, 5.3, AF.z1 - 0.2, 0, -1); aSign('HEADQUARTERS / BROADCAST', 7, AF.x1 - 0.2, 5.1, 42, -1, 0);

  // ----- 2階の固定席(四方を囲む。前が低く、うしろの通路へ上がる) -----
  const rampTop = (x, z) => { const d = Math.min(x < AF.x0 ? AF.x0 - x : x > AF.x1 ? x - AF.x1 : 99, z < AF.z0 ? AF.z0 - z : z > AF.z1 ? z - AF.z1 : 99); const dd = Math.max(x < AF.x0 ? AF.x0 - x : x > AF.x1 ? x - AF.x1 : 0, z < AF.z0 ? AF.z0 - z : z > AF.z1 ? z - AF.z1 : 0); return A_F + (A_C2 - A_F) * clamp(dd / 10, 0, 1) + 0 * d; };
  for (const [x0, x1, z0, z1] of [[14, AF.x0, 6, 78.5], [AF.x1, 140, 6, 78.5], [AF.x0, AF.x1, 6, AF.z0], [AF.x0, AF.x1, AF.z1, 78.5]]) { addVol(x0, x1, z0, z1, rampTop, A_F - 1.0, 'seat'); BX(x0, x1, A_F - 1.0, A_F - 0.6, z0, z1, 0x16171a); }
  const SC = [[0x2f6fd8, 0x3a7ae0], [0x2a5cc0, 0x3468cc], [0x24509f, 0x2c5bb0], [0x1f4590, 0x274f9e], [0x1a3a7e, 0x22448c], [0x16326e, 0x1d3a7a]];
  for (let r = 0; r < 6; r++) {
    const d0 = r * 10 / 6, d1 = (r + 1) * 10 / 6, y = A_F + (A_C2 - A_F) * (r + 1) / 6, col = r % 2 ? 0x2a2c31 : 0x34363b;
    const rects = [[AF.x0 - d1, AF.x0 - d0, AF.z0 - d1, AF.z1 + d1, false], [AF.x1 + d0, AF.x1 + d1, AF.z0 - d1, AF.z1 + d1, false], [AF.x0 - d0, AF.x1 + d0, AF.z0 - d1, AF.z0 - d0, true], [AF.x0 - d0, AF.x1 + d0, AF.z1 + d0, AF.z1 + d1, true]];
    for (const [x0, x1, z0, z1, ax] of rects) {
      BX(x0, x1, A_F - 0.6, y - 0.02, z0, z1, col);
      if (ax) { for (const [a, b] of [[x0, 46], [48.5, 75], [79, 106], [108.5, x1]]) if (b - a > 1.5) seatRow(a, b, z0, z1, y - 0.02, true, SC[r]); }
      else { for (const [a, b] of [[z0, 30], [32.5, 52], [54.5, z1]]) if (b - a > 1.5) seatRow(x0, x1, a, b, y - 0.02, false, SC[r]); }
    }
  }
  // 客席の通路(階段)の手すり
  for (const x of [47.25, 77, 107.25]) for (const [z0, z1] of [[6, AF.z0], [AF.z1, 78.5]]) rodW([x, A_C2 + 1, z0 < 10 ? 6.5 : 78], [x, A_F + 1, z0 < 10 ? AF.z0 - 0.5 : AF.z1 + 0.5], 0.04, COLOR.chrome);
  // ----- 2階の通路(外まわり)とランニングコース -----
  const conc = [[4, 14, -4, 92 - 13.5 + 8], [140, 150, -4, 86.5], [14, 140, -4, 6], [14, 140, 78.5, 86.5]];
  for (const [x0, x1, z0, z1] of conc) {
    for (const r of subRects({ x0, x1, z0, z1 }, holes1)) { VOL(r.x0, r.x1, r.z0, r.z1, A_C2 - 0.5, A_C2, 'deck'); BX(r.x0, r.x1, A_C2 - 0.5, A_C2, r.z0, r.z1, 0x111114); floorT('gTile', r.x0, r.z0, r.x1, r.z1, A_C2 + 0.01, 1.6); floorT('gCeil', r.x0, r.z0, r.x1, r.z1, A_C2 - 0.51, 6); }
  }
  // ランニングコース(外壁ぞいの青い帯)
  for (const [x0, x1, z0, z1] of [[9.6, 13.4, 1.6, 82.6], [140.6, 144.4, 1.6, 82.6], [9.6, 144.4, -3.6, 1.6], [9.6, 144.4, 82.6, 86.2]]) floorT('aRun', x0, z0, x1, z1, A_C2 + 0.02, 3.8);
  aSign('RUNNING COURSE', 7, 77, A_C2 + 3.2, -3.72, 0, 1); aSign('RUNNING COURSE', 7, 4.28, A_C2 + 3.2, 30, 1, 0);
  for (const [x0, x1, z0, z1] of [[4, 150, -4, -3.6], [4, 4.4, -4, 86.5], [149.6, 150, -4, 86.5]]) BX(x0, x1, A_C2 + 4.2, A_C2 + 4.35, z0, z1, 0x4fd8ff, 'glow');
  // 2階の南(ロビーの上)の手すり
  BX(14, 140, A_C2, A_C2 + 1.1, 86.45, 86.55, 0xbfe6ff, 'glassWall'); VOL(4, 150, 86.4, 86.6, A_C2 - 0.3, A_C2 + 1.2, 'rail');
  for (const S of A_STAIRS) stairs(S);
  aSign('2F SEATS ↑', 4, 7.25, 4.6, 64.3, 0, 1); aSign('2F SEATS ↑', 4, 146.75, 4.6, 64.3, 0, 1); aSign('2F SEATS ↑', 4, 7.25, 4.6, 22.3, 0, 1); aSign('2F SEATS ↑', 4, 146.75, 4.6, 22.3, 0, 1);

  // ----- 1階:客席の下の部屋(控室・器具庫・審判室・医務室・記者室・本部室・トイレ) -----
  const RH = A_F - 1.0;
  wallZ(14, 6, 78.5, 0, RH, [[10, 13, 3.4], [33, 36, 3.4], [41, 44, 3.4], [47, 50, 3.4], [66, 69, 3.4], [72, 75, 3.4]]);
  wallZ(140, 6, 78.5, 0, RH, [[10, 13, 3.4], [33, 36, 3.4], [47, 50, 3.4], [66, 69, 3.4], [72, 75, 3.4]]);
  wallX(6, 14, 140, 0, RH, [[18, 21, 3.4], [33, 36, 3.4], [56, 59, 3.4], [76.2, 77.8, 3.2], [86, 89, 3.4], [96, 99, 3.4], [126, 129, 3.4]]);
  wallX(78.5, 14, 140, 0, RH, [[20, 23, 3.4], [74, 80, 4.8], [124, 127, 3.4]]);
  // 西:器具庫1・選手入場口・控室(女子)・器具庫2・控室(男子)
  for (const z of [20, 32, 39, 45.5, 52, 64]) wallX(z, 14, AF.x0, 0, RH, z === 39 || z === 45.5 ? [] : []);
  // 北:審判室・器具庫3・医務室・器具庫4・記者室・器具庫5・トイレ
  for (const x of [24, 40, 52, 71, 83, 102, 114]) wallZ(x, 6, AF.z0, 0, RH, x === 24 ? [[9, 12, 3.4]] : []);
  // 東:器具庫6・本部室・器具庫7・審判控室
  for (const z of [20, 32, 52, 64]) wallX(z, AF.x1, 140, 0, RH);
  // 南:ロッカー/入口通路/スポーツラウンジ
  for (const x of [74, 80]) wallZ(x, AF.z1, 78.5, 0, RH);
  for (const [x0, x1, z0, z1] of [[14, AF.x0, 6, 78.5], [AF.x1, 140, 6, 78.5], [AF.x0, AF.x1, 6, AF.z0], [AF.x0, AF.x1, AF.z1, 78.5]]) BX(x0, x1, RH, RH + 0.4, z0, z1, 0x16171a);   // 部屋の天井(客席の下だけ)
  floorT('gCeil', 14, 6, 140, AF.z0, RH - 0.01, 6); floorT('gCeil', 14, AF.z1, 140, 78.5, RH - 0.01, 6); floorT('gCeil', 14, AF.z0, AF.x0, AF.z1, RH - 0.01, 6); floorT('gCeil', AF.x1, AF.z0, 140, AF.z1, RH - 0.01, 6);
  // 器具庫の中身:マットの山・踏み切り板・跳び箱・台車
  for (const [x0, x1, z0, z1] of [[14.4, 23.6, 20.4, 31.6], [14.4, 23.6, 52.4, 63.6], [40.4, 51.6, 6.4, 15.6], [71.4, 82.6, 6.4, 15.6], [102.4, 113.6, 6.4, 15.6], [130.4, 139.6, 20.4, 31.6], [130.4, 139.6, 52.4, 63.6]]) {
    for (let k = 0; k < 6; k++) BX(x0 + 0.4, x0 + 3.4, k * 0.32, k * 0.32 + 0.3, z0 + 0.4, z0 + 5.4, k % 2 ? MAT : 0x3b5ccc);
    VOL(x0 + 0.4, x0 + 3.4, z0 + 0.4, z0 + 5.4, 0, 1.92); radarAdd(x0 + 0.4, x0 + 3.4, z0 + 0.4, z0 + 5.4, 0);
    for (let k = 0; k < 5; k++) BX(x1 - 2.2, x1 - 0.4, k * 0.28, k * 0.28 + 0.26, z1 - 2.4 - k * 0.08, z1 - 0.4 + k * 0.08, k === 4 ? 0xf2f3f5 : 0xb88a52);
    VOL(x1 - 2.2, x1 - 0.4, z1 - 2.8, z1 - 0.1, 0, 1.4);
    springboardDeco(x0 + 5, z1 - 1.2);
  }
  function springboardDeco(x, z) { const g = new THREE.BoxGeometry(0.75, 0.25, 1.5); g.rotateX(0.14); g.translate(x, 0.17, z); bag('gym', colorize(g, 0xf2f3f5)); }
  // 控室(西):ベンチ・ロッカー・鏡
  for (const [z0, z1] of [[45.5, 52], [64, 78.5]]) { quad('gLocker', 14.25, 1.6, (z0 + z1) / 2, 1, 0, z1 - z0 - 1, 3.2, [0, 0, (z1 - z0) / 3.5, 1]); BX(14.2, 14.5, 0, 3.2, z0 + 0.5, z1 - 0.5, 0x16171a); BX(17, 21, 0, 0.55, (z0 + z1) / 2 - 0.4, (z0 + z1) / 2 + 0.4, COLOR.wood); VOL(17, 21, (z0 + z1) / 2 - 0.4, (z0 + z1) / 2 + 0.4, 0, 0.55); quad('gMirror', 23.6, 2.4, (z0 + z1) / 2, -1, 0, 4, 2.4, null); }
  aSign('ATHLETES', 3.6, 13.8, 4.2, 48.5, -1, 0); aSign('LOCKER', 3, 13.8, 4.2, 70.5, -1, 0);
  // 北の部屋
  judgeTable(26, 38, 11, 0, 1); aSign('JUDGES', 3, 32, 4.2, 5.8, 0, -1);
  for (const x of [55, 59, 63]) { BX(x - 0.8, x + 0.8, 0, 0.9, 7, 9.5, 0xf2f3f5); BX(x - 0.8, x + 0.8, 0.9, 1.05, 7, 9.5, 0x9ad8ff); VOL(x - 0.8, x + 0.8, 7, 9.5, 0, 1.05); } aSign('MEDICAL', 3, 57.5, 4.2, 5.8, 0, -1);
  BX(66, 70.5, 0, 1.8, 6.4, 7.2, 0xf2f3f5); BX(67.6, 68.4, 1.0, 1.6, 7.2, 7.25, 0xd8342c); VOL(66, 70.5, 6.4, 7.2, 0, 1.8);
  for (let x = 85; x < 100; x += 3.5) { BX(x, x + 2.6, 0, 0.95, 9, 10.2, 0x16171a); BX(x + 0.6, x + 1.6, 0.95, 1.6, 9.3, 9.35, 0x111114); BX(x + 0.65, x + 1.55, 1.0, 1.55, 9.35, 9.37, 0x5fa8ff, 'glow'); VOL(x, x + 2.6, 9, 10.2, 0, 0.95); } aSign('PRESS', 3, 92.5, 4.2, 5.8, 0, -1);
  for (let i = 0; i < 6; i++) toiletStall(116 + i * 2.6, 118.6 + i * 2.6, 6.3, 9.7, 0); aSign('TOILET', 3, 127, 4.2, 5.8, 0, -1);
  sinkRow('x', AF.z0 - 0.2, 125, 135, 0, 3, -1);
  // 東:大会本部室・放送室(窓からアリーナが見える)
  for (let z = 34; z < 51; z += 4) { BX(AF.x1 + 1.0, AF.x1 + 2.4, 0, 0.95, z, z + 3, 0x16171a); BX(AF.x1 + 1.2, AF.x1 + 1.25, 0.95, 1.6, z + 0.6, z + 2.4, 0x111114); BX(AF.x1 + 1.25, AF.x1 + 1.27, 1.0, 1.55, z + 0.65, z + 2.35, 0x5fa8ff, 'glow'); VOL(AF.x1 + 1.0, AF.x1 + 2.4, z, z + 3, 0, 0.95); }
  for (let z = 34; z < 51; z += 2) stool(AF.x1 + 0.6, z + 0.5, 0);
  // 南:スポーツラウンジ
  sofa(82, 90, 74, 76, 0, 's'); sofa(92, 100, 74, 76, 0, 's'); BX(84, 88, 0, 0.55, 71.5, 73, COLOR.wood); VOL(84, 88, 71.5, 73, 0, 0.55);
  for (const x of [131, 134]) { BX(x - 1.2, x + 1.2, 0, 2.6, 76.6, 78.3, 0xd8342c); quad('gVend', x, 1.3, 76.58, 0, -1, 2.2, 2.4, null); VOL(x - 1.2, x + 1.2, 76.6, 78.3, 0, 2.6); }
  aSign('SPORTS LOUNGE', 5, 107, 4.3, 78.7, 0, 1);
  // 1階の通路の照明
  for (let z = -2; z < 90; z += 8) lineLight(5, 13, z, A_C2 - 1.2);
  for (let x = 15; x < 140; x += 8) { lineLight(x, x + 6, 1, A_C2 - 1.2); lineLight(x, x + 6, 83, 6.8); }
  for (let z = 8; z < 78; z += 8) lineLight(141, 149, z, A_C2 - 1.2);

  // ----- ロビー(南のプロムナード) -----
  BX(56, 66, 0, 1.2, 84, 85.4, 0x16171a); BX(55.9, 66.1, 1.2, 1.3, 83.9, 85.5, COLOR.wood); VOL(55.9, 66.1, 83.9, 85.5, 0, 1.3); aSign('TICKETS', 3, 61, 3.0, 85.55, 0, 1);
  for (let k = 0; k < 3; k++) { BX(20 + k * 5, 24 + k * 5, 0, 2.2, 88.8, 90.2, 0x16171a); for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) BX(20.3 + k * 5 + c * 0.75, 20.8 + k * 5 + c * 0.75, 0.4 + r * 0.6, 0.85 + r * 0.6, 88.7, 88.8, [0xffd21f, 0x2f6fd8, 0xe8303a, 0xf2f3f5][(r + c + k) % 4]); VOL(20 + k * 5, 24 + k * 5, 88.8, 90.2, 0, 2.2); }
  aSign('SHOP', 3, 27, 3.4, 88.65, 0, 1);
  for (const x of [110, 120]) { sofa(x, x + 6, 88.6, 90.6, 0, 's'); }
  for (let x = 10; x < 146; x += 9) lineLight(x, x + 6, 89, 16.5);
  aSign('GYMNASTICS ARENA', 12, 77, 13, 91.6, 0, -1);

  // ----- メインアリーナ:演技台(ポディウム)と8種目 -----
  const P = { x0: 32, x1: 122, z0: 17.5, z1: 60 }, PY = A_PH;
  VOL(P.x0, P.x1, P.z0, P.z1, 0, PY, 'podium'); BX(P.x0, P.x1, 0, PY - 0.02, P.z0, P.z1, 0x1f2f5a); floorT('aPodium', P.x0, P.z0, P.x1, P.z1, PY, 3);
  BX(P.x0 - 0.05, P.x1 + 0.05, PY - 0.25, PY - 0.15, P.z0 - 0.05, P.z1 + 0.05, 0xffd21f, 'glow');
  // 演技台のまわりの段(どこからでも2段で上がれる)
  for (const [x0, x1, z0, z1] of [[P.x0 - 0.9, P.x1 + 0.9, P.z0 - 0.9, P.z0], [P.x0 - 0.9, P.x1 + 0.9, P.z1, P.z1 + 0.9], [P.x0 - 0.9, P.x0, P.z0, P.z1], [P.x1, P.x1 + 0.9, P.z0, P.z1]]) { VOL(x0, x1, z0, z1, 0, PY / 2, 'step'); BX(x0, x1, 0, PY / 2, z0, z1, 0x2a3a66); }
  radarAdd(P.x0, P.x1, P.z0, P.z0 + 0.3, 0); radarAdd(P.x0, P.x1, P.z1 - 0.3, P.z1, 0); radarAdd(P.x0, P.x0 + 0.3, P.z0, P.z1, 0); radarAdd(P.x1 - 0.3, P.x1, P.z0, P.z1, 0);
  // 上り下りのスロープ(演技台は高さ0.8m)
  const ramps = [[48, 52, P.z1, P.z1 + 3.5, 'z+'], [75, 79, P.z1, P.z1 + 3.5, 'z+'], [102, 106, P.z1, P.z1 + 3.5, 'z+'], [P.x0 - 3.5, P.x0, 40, 44, 'x-'], [P.x1, P.x1 + 3.5, 40, 44, 'x+']];
  for (const [x0, x1, z0, z1, d] of ramps) {
    const top = d === 'z+' ? (x, z) => PY * clamp((z1 - z) / (z1 - z0), 0, 1) : d === 'z-' ? (x, z) => PY * clamp((z - z0) / (z1 - z0), 0, 1) : d === 'x-' ? (x, z) => PY * clamp((x - x0) / (x1 - x0), 0, 1) : (x, z) => PY * clamp((x1 - x) / (x1 - x0), 0, 1);
    addVol(x0, x1, z0, z1, top, 0, 'stair');
    const n = 5; for (let i = 0; i < n; i++) { const h = PY * (i + 1) / n, a = i / n, b = (i + 1) / n; if (d === 'z+') BX(x0, x1, 0, h, z1 - (z1 - z0) * b, z1 - (z1 - z0) * a, 0x2a3a66); else if (d === 'z-') BX(x0, x1, 0, h, z0 + (z1 - z0) * a, z0 + (z1 - z0) * b, 0x2a3a66); else if (d === 'x-') BX(x0 + (x1 - x0) * a, x0 + (x1 - x0) * b, 0, h, z0, z1, 0x2a3a66); else BX(x1 - (x1 - x0) * b, x1 - (x1 - x0) * a, 0, h, z0, z1, 0x2a3a66); }
  }
  floorEx(36, 23, PY);
  vault(62, 60, PY);
  unevenBars(84, 30.5, PY); beam(102, 30.5, PY); pommel(44, 52, PY); rings(78, 51, PY); pbars(96, 51, PY); hbar(114, 44, PY);
  for (const [x, z] of [[55.5, 30], [64.5, 57.5], [84, 35.2], [102, 33.4], [47, 55.6], [81.6, 54.8], [99.6, 54], [117.5, 48]]) chalkBowl(x, z, PY);
  // 審判席(演技台の下)と得点の表示
  judgeTable(36, 46, P.z1 + 2.2, 0, -1); judgeTable(56, 72, P.z1 + 2.2, 0, -1); judgeTable(82, 98, P.z1 + 2.2, 0, -1); judgeTable(109, 120, P.z1 + 2.2, 0, -1);
  for (const [x, z, f] of [[42, P.z0 + 0.6, 1], [70, P.z0 + 0.6, 1], [92, P.z1 - 0.6, -1], [110, P.z0 + 0.6, 1], [52, P.z1 - 0.6, -1], [120, 52, -1]]) scoreTower(x, z, PY, f);
  // 移動式の観客席(南側。前が低い段々。下はくぐれない)
  for (let r = 0; r < 4; r++) { const z0 = 64 + r * 1.1, y = 0.6 * (r + 1); BX(34, 72, 0, y, z0, z0 + 1.1, r % 2 ? 0x2a2c31 : 0x34363b); BX(82, 120, 0, y, z0, z0 + 1.1, r % 2 ? 0x2a2c31 : 0x34363b); seatRow(34, 72, z0, z0 + 1.1, y, true, [0x2f6fd8, 0x24509f]); seatRow(82, 120, z0, z0 + 1.1, y, true, [0x2f6fd8, 0x24509f]); }
  addVol(34, 72, 64, 68.4, (x, z) => 0.6 * clamp(Math.ceil((z - 64) / 1.1), 1, 4), 0, 'seat'); addVol(82, 120, 64, 68.4, (x, z) => 0.6 * clamp(Math.ceil((z - 64) / 1.1), 1, 4), 0, 'seat');
  radarAdd(34, 72, 64, 68.4, 0); radarAdd(82, 120, 64, 68.4, 0);
  // 観客席へ跳べる練習用の踏み切り板(北側)
  springboard(28, 19.5, 0, -1); springboard(126, 19.5, 0, -1);
  // テレビカメラの台
  for (const [x, z] of [[28, 63], [126, 63]]) { BX(x - 1, x + 1, 0, 1.6, z - 1, z + 1, 0x2a2c31); BX(x - 0.4, x + 0.4, 1.6, 2.2, z - 0.6, z + 0.2, 0x111114); VOL(x - 1, x + 1, z - 1, z + 1, 0, 1.6); }
  // 天井:真ん中の大きな得点画面・照明・旗・キャットウォーク
  { const cx = 77, cz = 42.25, y = 15.5; BX(cx - 4, cx + 4, y, y + 4, cz - 4, cz + 4, 0x10141f); for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) quad('aScore', cx + nx * 4.02, y + 2, cz + nz * 4.02, nx, nz, 7.4, 3.6, null); for (const s of [-1, 1]) for (const t of [-1, 1]) BX(cx + s * 3 - 0.03, cx + s * 3 + 0.03, y + 4, A_H, cz + t * 3 - 0.03, cz + t * 3 + 0.03, 0x0a0a0a); }
  for (let x = AF.x0 + 6; x < AF.x1; x += 10) for (let z = AF.z0 + 6; z < AF.z1; z += 10) { BX(x - 0.5, x + 0.5, 21.6, 22, z - 0.5, z + 0.5, 0x111114); BX(x - 0.4, x + 0.4, 21.55, 21.6, z - 0.4, z + 0.4, 0xfff6e0, 'glow'); }
  for (let x = AF.x0 + 4; x < AF.x1; x += 8) BX(x, x + 3, 13.5, 17.5, AF.z0 + 0.3, AF.z0 + 0.34, [0xffd21f, 0x2f6fd8, 0xe8303a, 0xf2f3f5][Math.round(x / 8) % 4]);
  quad('aBanner', 77, 14.5, AF.z1 - 0.3, 0, -1, 44, 5.5, null); quad('aBanner', 77, 14.5, AF.z0 + 0.6, 0, 1, 44, 5.5, null);
  for (const [nx, x] of [[1, 6.5], [-1, 147.5]]) quad('aBanner', x, A_C2 + 7.5, 42, nx, 0, 30, 3.75, null);
  // キャットウォーク(3階の照明の通路):アリーナのまわりと2本の橋。はしごで上がる隠れた高台
  const cw = [[AF.x0, AF.x1, AF.z0, AF.z0 + 1.6], [AF.x0, AF.x1, AF.z1 - 1.6, AF.z1], [AF.x0, AF.x0 + 1.6, AF.z0, AF.z1], [AF.x1 - 1.6, AF.x1, AF.z0, AF.z1], [60, 61.6, AF.z0, AF.z1], [94, 95.6, AF.z0, AF.z1]];
  for (const [x0, x1, z0, z1] of cw) { BX(x0, x1, A_CW - 0.3, A_CW, z0, z1, 0x2a2c31); VOL(x0, x1, z0, z1, A_CW - 0.3, A_CW, 'deck'); radarAdd(x0, x1, z0, z0 + 0.05, A_CW); }
  for (const [x0, x1, z0, z1] of [[AF.x0 + 1.6, AF.x1 - 1.6, AF.z0 + 1.55, AF.z0 + 1.65], [AF.x0 + 1.6, AF.x1 - 1.6, AF.z1 - 1.65, AF.z1 - 1.55]]) { for (const [a, b] of [[x0, 60], [61.6, 94], [95.6, x1]]) { BX(a, b, A_CW + 1.0, A_CW + 1.08, z0, z1, COLOR.accent); VOL(a, b, z0, z1, A_CW, A_CW + 1.1, 'rail'); } }
  for (const [x0, x1] of [[AF.x0 + 1.55, AF.x0 + 1.65], [AF.x1 - 1.65, AF.x1 - 1.55]]) { BX(x0, x1, A_CW + 1.0, A_CW + 1.08, AF.z0 + 1.6, AF.z1 - 1.6, COLOR.accent); VOL(x0, x1, AF.z0 + 1.6, AF.z1 - 1.6, A_CW, A_CW + 1.1, 'rail'); }
  for (const xb of [60, 95.6]) for (const [z0, z1] of [[AF.z0 + 1.6, AF.z1 - 1.6]]) { BX(xb - 0.05, xb + 0.05, A_CW + 1.0, A_CW + 1.08, z0, z1, COLOR.accent); VOL(xb - 0.05, xb + 0.05, z0, z1, A_CW, A_CW + 1.1, 'rail'); }
  for (const [x0, x1, z0, z1] of cw) for (let x = x0 + 2; x < x1; x += 7) if (z1 - z0 < 2) { BX(x - 0.3, x + 0.3, A_CW - 0.8, A_CW - 0.3, (z0 + z1) / 2 - 0.3, (z0 + z1) / 2 + 0.3, 0x111114); BX(x - 0.25, x + 0.25, A_CW - 0.85, A_CW - 0.8, (z0 + z1) / 2 - 0.25, (z0 + z1) / 2 + 0.25, 0xfff6e0, 'glow'); }
  // はしご(2階の北西・南東の角 ⇔ キャットウォーク)
  for (const [x, z] of [[11.5, -2.5], [142.5, 85]]) { for (const s of [-0.5, 0.5]) BX(x + s - 0.05, x + s + 0.05, A_C2, A_H - 1, z - 0.05, z + 0.05, 0x8f959e); for (let y = A_C2 + 0.4; y < A_H - 1; y += 0.5) BX(x - 0.5, x + 0.5, y, y + 0.05, z - 0.04, z + 0.04, 0x8f959e); floorQuad('gHazard', x - 1, z - 0.9, x + 1, z + 0.9, A_C2 + 0.03, [0, 0, 2, 2]); }
  A_TELE.push({ x0: 10.5, x1: 12.5, z0: -3.6, z1: -1.4, y: A_C2, to: { x: AF.x0 + 0.8, z: AF.z0 + 0.8, y: A_CW }, msg: '🪜 はしごでキャットウォークへ!' });
  A_TELE.push({ x0: 141.5, x1: 143.5, z0: 84, z1: 86, y: A_C2, to: { x: AF.x1 - 0.8, z: AF.z1 - 0.8, y: A_CW }, msg: '🪜 はしごでキャットウォークへ!' });
  A_TELE.push({ x0: AF.x0, x1: AF.x0 + 1.6, z0: AF.z0 + 3, z1: AF.z0 + 4.6, y: A_CW, to: { x: 12.5, z: 1, y: A_C2 }, msg: '🪜 はしごで2階の通路へ' });
  A_TELE.push({ x0: AF.x1 - 1.6, x1: AF.x1, z0: AF.z1 - 4.6, z1: AF.z1 - 3, y: A_CW, to: { x: 142.5, z: 82, y: A_C2 }, msg: '🪜 はしごで2階の通路へ' });
  for (const [x0, z0] of [[AF.x0, AF.z0 + 3], [AF.x1 - 1.6, AF.z1 - 4.6]]) floorQuad('gHazard', x0, z0, x0 + 1.6, z0 + 1.6, A_CW + 0.02, [0, 0, 2, 2]);
  A_SECRET.push({ x: 77.8, z: AF.z0 + 0.8, y: A_CW, type: 'rocket', t: 4 }, { x: 60.8, z: 42, y: A_CW, type: 'tequila', t: 4 }, { x: 94.8, z: 42, y: A_CW, type: 'highball', t: 4 });
  // 器具庫4の奥の隠し扉(北の通路への近道)
  secretDoor('wall', 'x', 6, 76.2, 77.8, 0, 3.2, 1, 0.35);

  // ----- サブアリーナ(ウォームアップ場) -----
  const SY = 0;
  aSign('SUB ARENA', 5, A_SUB.x0 - 2.3, 5.4, 41, -1, 0); aSign('WARM UP', 5, A_SUB.x0 + 0.2, 6.2, 41, 1, 0);
  // 着地ピット(ウレタンブロックが詰まった穴)
  { const x0 = 157, x1 = 169, z0 = 26, z1 = 34, D = 1.6;
    for (const r of [[x0 - 0.4, x1 + 0.4, z0 - 0.4, z0], [x0 - 0.4, x1 + 0.4, z1, z1 + 0.4], [x0 - 0.4, x0, z0, z1], [x1, x1 + 0.4, z0, z1]]) { BX(r[0], r[1], -D, 0.3, r[2], r[3], 0x2a4aa8); addVol(r[0], r[1], r[2], r[3], 0.3, -D, 'pitrim'); }
    addVol(x0, x0 + 3.2, z0, z1, (x, z) => -D + (D + 0.3) * clamp((x0 + 3.2 - x) / 3.2, 0, 1), -D, 'stair');   // 西側はゆるい坂で出られる
    UNDER.push({ x0: x0 + AX, x1: x1 + AX, z0, z1, y: -D });
    floorQuad('aCubes', x0, z0, x1, z1, -0.2, [0, 0, (x1 - x0) / 1.2, (z1 - z0) / 1.2]);
    for (let k = 0; k < 40; k++) { const x = x0 + 0.4 + srand() * (x1 - x0 - 0.8), z = z0 + 0.4 + srand() * (z1 - z0 - 0.8); box('gym', 0.6, 0.6, 0.6, x, -0.05 + srand() * 0.25, z, [0x2f6fd8, 0xe8303a, 0xffd21f, 0x2fae4a, 0xf4f4f0][k % 5], srand()); }
    aSign('FOAM PIT', 4, (x0 + x1) / 2, 3.4, z1 + 0.6, 0, 1);
  }
  // トランポリン(床に埋め込み)
  for (const x of [173, 178.5]) { BX(x - 1.6, x + 1.6, 0, 0.05, 25, 30, 0x2a4aa8); BX(x - 1.2, x + 1.2, 0.05, 0.07, 25.4, 29.6, 0x111114); for (let z = 25.4; z <= 29.6; z += 4.2) BX(x - 1.2, x + 1.2, 0.05, 0.12, z - 0.05, z + 0.05, 0xd8342c); A_LAUNCH.push({ kind: 'tramp', x0: x - 1.2, x1: x + 1.2, z0: 25.4, z1: 29.6, y: 0, app: 'tramp' }); aTrain('tramp', 'speed', x, 31.4, 0); }
  aSign('TRAMPOLINE', 4.4, 175.75, 3.4, 30.8, 0, 1);
  // ロープ登り(北のギャラリーへ)
  for (const x of [161, 165]) { rodW([x, 0.3, 23.8], [x, A_SUB.h - 0.6, 23.8], 0.07, 0xc9a26a); BX(x - 1, x + 1, 0, 0.12, 22.8, 24.8, MAT); A_LAUNCH.push({ kind: 'rope', x0: x - 0.7, x1: x + 0.7, z0: 23.1, z1: 24.5, y: 0 }); }
  aTrain('rope', 'power', 163, 25.6, 0); aSign('ROPE CLIMB', 4, 163, 4.4, 22.65, 0, 1);
  // タンブリングのレーン(速く走れる)
  floorQuad('aFxc', 154, 62.5, 184, 64.5, 0.04, [0, 0, 10, 1]); for (let x = 156; x < 184; x += 3) BX(x, x + 0.06, 0.04, 0.06, 62.5, 64.5, WHITE); aTrain('tumble', 'speed', 156, 61, 0); aSign('TUMBLE TRACK', 5, 169, 3.2, 65.6, 0, -1);
  // 練習用のゆか・低い平均台・器具
  floorQuad('aFxc', 156, 40, 172, 56, 0.035, [0, 0, 5, 5]); aTrain('floor', 'speed', 159, 43, 0.04); aTrain('floor', 'speed', 169, 53, 0.04);
  { const cx = 178, cz = 46; BX(cx - 2.5, cx + 2.5, 0.35, 0.55, cz - 0.07, cz + 0.07, 0xd9c7a8); for (const s of [-1, 1]) BX(cx + s * 2 - 0.3, cx + s * 2 + 0.3, 0, 0.35, cz - 0.4, cz + 0.4, 0x5a5f68); VOL(cx - 2.5, cx + 2.5, cz - 0.1, cz + 0.1, 0, 0.55); aTrain('beam', 'def', cx, cz + 1.4, 0); }
  for (let k = 0; k < 5; k++) BX(176 + k * 0.2, 183, k * 0.32, k * 0.32 + 0.3, 56 + k * 0.1, 60 - k * 0.1, k % 2 ? MAT : 0x3b5ccc); VOL(176, 183, 56, 60, 0, 1.6);
  // 北のギャラリー(2階・観覧席100席)
  VOL(A_SUB.x0, A_SUB.x1, A_SUB.z0, 22.5, A_C2 - 0.5, A_C2, 'deck'); BX(A_SUB.x0, A_SUB.x1, A_C2 - 0.5, A_C2, A_SUB.z0, 22.5, 0x111114); floorT('gTile', A_SUB.x0, A_SUB.z0, A_SUB.x1, 22.5, A_C2 + 0.01, 1.6);
  BX(A_SUB.x0, A_SUB.x1, A_C2, A_C2 + 1.1, 22.45, 22.55, 0xbfe6ff, 'glassWall'); VOL(A_SUB.x0, A_SUB.x1, 22.4, 22.6, A_C2 - 0.3, A_C2 + 1.1, 'rail');
  for (let r = 0; r < 2; r++) seatRow(A_SUB.x0 + 4, A_SUB.x1 - 1, 18.5 + r * 1.6, 20 + r * 1.6, A_C2 + 0.02, true, [0x2f6fd8, 0x24509f]);
  aSign('GALLERY', 3.6, A_SUB.x0 + 0.2, A_C2 + 3, 20.5, 1, 0);
  for (let x = A_SUB.x0 + 4; x < A_SUB.x1; x += 8) for (let z = A_SUB.z0 + 6; z < A_SUB.z1; z += 8) lineLight(x, x + 5, z, A_SUB.h - 1.4);
}

// ----- 休憩所 -----
A_HOTELS.push(
  { name: '選手控室', zx: 19 + AX, zz: 48.8, zy: 0, sign: { x: 19 + AX, y: 2.4, z: 45.72, ry: 0 }, stage: 'arena', closed: 0, col: 0x4fd8ff },
  { name: '医務室', zx: 59 + AX, zz: 12.5, zy: 0, sign: { x: 59 + AX, y: 2.4, z: 15.6, ry: Math.PI }, stage: 'arena', closed: 0, col: 0x4fd8ff },
  { name: 'スポーツラウンジ', zx: 95 + AX, zz: 71, zy: 0, sign: { x: 95 + AX, y: 2.6, z: 68.95, ry: 0 }, stage: 'arena', closed: 0, col: 0x4fd8ff },
  { name: 'サブアリーナ 給水所', zx: 180 + AX, zz: 38, zy: 0, sign: { x: 180 + AX, y: 2.2, z: 36.2, ry: 0 }, stage: 'arena', closed: 0, col: 0x4fd8ff },
);
BX(178, 182, 0, 1.2, 35, 36, 0x16171a); for (let k = 0; k < 5; k++) cyl('gym', 0.15, 0.15, 0.5, 178.4 + k * 0.8, 1.45, 35.5, 0x4fd8ff, 8); VOL(178, 182, 35, 36, 0, 1.4);
for (const h of A_HOTELS) { h.nx = 0; h.nz = 1; HOTELS.push(h); buildHotelVisual(h, AX); }
buildTrainVisuals(A_TRAINS, AX);

// ----- まとめて描く -----
flushBag('gym', toon(0xffffff, { vertexColors: true }));
flushBag('city', new THREE.MeshBasicMaterial({ vertexColors: true }));
flushBag('glow', new THREE.MeshBasicMaterial({ vertexColors: true }));
flushBag('glassWall', new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.22, depthWrite: false }));
{
  const qm = (map, extra = {}) => toon(0xffffff, { map, vertexColors: true, ...extra });
  flushQuads('gConc', new THREE.MeshLambertMaterial({ color: 0x3a3b40 }));
  flushQuads('aMaple', qm(MAPLE_T)); flushQuads('gTile', qm(TILE_T)); flushQuads('gWood', qm(WOOD_T)); flushQuads('aPodium', qm(PODIUM_T)); flushQuads('aFxc', qm(FXC_T)); flushQuads('aRun', qm(RUNC_T)); flushQuads('aCubes', qm(CUBES_T));
  flushQuads('gCeil', new THREE.MeshBasicMaterial({ map: CEIL_T, side: THREE.DoubleSide }));
  flushQuads('gMirror', new THREE.MeshBasicMaterial({ map: MIRROR_T, polygonOffset: true, polygonOffsetFactor: -1 }));
  flushQuads('gLocker', qm(repT(LOCKER_T))); flushQuads('gVend', new THREE.MeshBasicMaterial({ map: VEND_T, polygonOffset: true, polygonOffsetFactor: -1 }));
  flushQuads('gAdoor', new THREE.MeshBasicMaterial({ map: ADOOR_T, transparent: true, depthWrite: false }));
  flushQuads('gHazard', new THREE.MeshBasicMaterial({ map: HAZARD_T, polygonOffset: true, polygonOffsetFactor: -1 }));
  flushQuads('aScore', new THREE.MeshBasicMaterial({ map: ASCORE_T }));
  flushQuads('aBanner', new THREE.MeshBasicMaterial({ map: BANNER_T, polygonOffset: true, polygonOffsetFactor: -2 }));
  flushQuads('aSign', new THREE.MeshBasicMaterial({ map: ASIGN_T, polygonOffset: true, polygonOffsetFactor: -2 }));
}

// =====================================================================
//  CPUの道案内(床の高さに合わせて点を置く。段々の客席・スロープもつなぐ)
// =====================================================================
const A_LIVE = [];
{
  const S = (x, z, y) => surfaceAt(x + AX, z, y);
  const clearAt = (x, z, y) => {
    if (Math.abs(S(x, z, y + 0.6) - y) > 0.35) return false;
    for (const v of volsIn(x + AX - 0.6, x + AX + 0.6, z - 0.6, z + 0.6)) if (v.tag !== 'ceil' && inRect(x + AX, z, v, 0.5) && topAt(v, x + AX, z) > y + STEP && v.y0 < y + 1.9) return false;
    return true;
  };
  const clearSeg = (a, b) => { const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(2, Math.ceil(L / 0.45)); for (let k = 1; k < n; k++) { const t = k / n, x = a.lx + (b.lx - a.lx) * t, z = a.z + (b.z - a.z) * t, y = S(x, z, Math.max(a.y, b.y) + 0.8); if (Math.abs(y - (a.y + (b.y - a.y) * t)) > 0.9 || !clearAt(x, z, y)) return false; } return true; };
  const nodes = [[], [], []], step = 2.6;
  const mk = (lx, z, y) => { const n = addNode(lx, z, y); n.lx = lx; return n; };
  const bands = [[-1, 3.2, 2.6], [12.5, 4.5, 11.5], [21, 17, 21]];   // [見る高さ, 下限, 上限]
  for (let fi = 0; fi < 3; fi++) {
    const [probe, lo, hi] = bands[fi], G2 = new Map();
    for (let i = 0; i * step <= 186; i++) for (let j = 0; j * step <= 96; j++) {
      const x = 5 + i * step, z = -3 + j * step;
      if (x > 185 || z > 91.5) continue;
      const y = fi === 0 ? S(x, z, 3.5) : S(x, z, probe);
      if (y < (fi === 0 ? -2 : lo) || y > (fi === 0 ? 2.6 : hi)) continue;
      if (!clearAt(x, z, y)) continue;
      const n = mk(x, z, y); G2.set(i + ',' + j, n); nodes[fi].push(n);
    }
    for (const [k, n] of G2) { const [i, j] = k.split(',').map(Number); for (const [di, dj] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const m = G2.get((i + di) + ',' + (j + dj)); if (m && clearSeg(n, m)) link(n, m); } }
  }
  const near = (list, p, maxD = 5) => list.filter((n) => n !== p && Math.hypot(n.lx - p.lx, n.z - p.z) < maxD && Math.abs(n.y - p.y) < 1.5 && clearSeg(p, n)).sort((a, b) => Math.hypot(a.lx - p.lx, a.z - p.z) - Math.hypot(b.lx - p.lx, b.z - p.z)).slice(0, 3);
  for (const t of A_TRAINS) { const lx = t.zx - AX; if (!clearAt(lx, t.zz, t.zy)) continue; const n = mk(lx, t.zz, t.zy); const fi = aFl(t.zy + 0.5); for (const m of near(nodes[fi], n, 4.5)) link(n, m); nodes[fi].push(n); }
  const doors = [[14, 11.5, 'x'], [14, 34.5, 'x'], [14, 42.5, 'x'], [14, 48.5, 'x'], [14, 67.5, 'x'], [14, 73.5, 'x'], [140, 11.5, 'x'], [140, 34.5, 'x'], [140, 48.5, 'x'], [140, 67.5, 'x'], [140, 73.5, 'x'],
    [19.5, 6, 'z'], [34.5, 6, 'z'], [57.5, 6, 'z'], [87.5, 6, 'z'], [97.5, 6, 'z'], [127.5, 6, 'z'], [21.5, 78.5, 'z'], [77, 78.5, 'z', 0, 1.6], [125.5, 78.5, 'z'],
    [AF.x0, 26, 'x'], [AF.x0, 42.2, 'x'], [AF.x0, 58, 'x'], [AF.x1, 26, 'x'], [AF.x1, 58, 'x'], [46, AF.z0, 'z'], [77, AF.z0, 'z'], [108, AF.z0, 'z'], [77, AF.z1, 'z', 0, 1.6],
    [151, 41, 'x', 0, 2.2], [151, 20.5, 'x', A_C2, 2.2], [77, 6, 'z', 0, 1.4]];
  for (const [x, z, ax, y = 0, o = 1.4] of doors) {
    const a = ax === 'z' ? [x, z - o] : [x - o, z], b = ax === 'z' ? [x, z + o] : [x + o, z];
    const fl = nodes[aFl(y + 0.5)]; const na = mk(a[0], a[1], S(a[0], a[1], y + 1.5)), nb = mk(b[0], b[1], S(b[0], b[1], y + 1.5)); link(na, nb);
    for (const m of near(fl, na)) link(na, m); for (const m of near(fl, nb)) link(nb, m); fl.push(na, nb);
  }
  for (const St of A_STAIRS) {
    const cx = (St.x0 + St.x1) / 2, dir = Math.sign(St.zt - St.zb);
    const nb = mk(cx, St.zb - dir * 1.5, St.y0), nm = mk(cx, (St.zb + St.zt) / 2, (St.y0 + St.y1) / 2), nt = mk(cx, St.zt + dir * 1.5, St.y1);
    link(nb, nm); link(nm, nt); nodes[0].push(nb); nodes[1].push(nt);
    for (const m of near(nodes[0], nb)) link(nb, m); for (const m of near(nodes[1], nt)) link(nt, m);
  }
  const mine = new Set([...nodes[0], ...nodes[1], ...nodes[2]]);
  const start = nodes[0].find((n) => Math.abs(n.lx - 77) < 3 && Math.abs(n.z - 42) < 4) || nodes[0][0];
  const seen = new Set([start]), q = [start]; while (q.length) for (const v of q.pop().n) if (!seen.has(v)) { seen.add(v); q.push(v); }
  for (let i = NODES.length - 1; i >= 0; i--) { const n = NODES[i]; if (mine.has(n) && !seen.has(n)) { for (const v of n.n) v.n = v.n.filter((u) => u !== n); NODES.splice(i, 1); } }
  A_LIVE.push(...[...seen]);
}
VOX = 0; RADAR = { r: G2R, fl: floorOf };
endStage();

function arenaPoint(area) {
  const list = area === 'lobby' ? A_LIVE.filter((n) => n.z > 79 && n.y < 1) : A_LIVE;
  const n = list[(Math.random() * list.length) | 0] || A_LIVE[0];
  return { x: n.x + rand(-0.4, 0.4), z: n.z + rand(-0.4, 0.4), y: n.y };
}
const A_SPAWNS = (() => {
  const pick = (y0, y1, pts) => pts.map(([x, z]) => { const c = A_LIVE.filter((n) => n.y >= y0 && n.y <= y1).sort((a, b) => Math.hypot(a.x - AX - x, a.z - z) - Math.hypot(b.x - AX - x, b.z - z))[0]; return { x: c.x, z: c.z, y: c.y, yaw: Math.atan2(77 + AX - c.x, 42 - c.z) }; });
  const a = pick(-0.5, 1.5, [[28, 30], [126, 56], [77, 85], [168, 48]]), b = pick(5, 11, [[9, 30], [145, 60], [77, 0]]), c = pick(-0.5, 1.5, [[100, 64], [20, 72], [60, 10]]);
  return [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2], a[3]];
})();
// 2階のランニングコース(外まわりの通路)
const aOnTrack = (p) => p.x > AX && p.y > A_C2 - 0.6 && p.y < A_C2 + 1.2 && (p.x - AX < 14 || p.x - AX > 140 || p.z < 6 || p.z > 78.5) && p.x - AX < 150;
const aTrackSector = (p) => ((Math.floor((Math.atan2(p.z - 42, p.x - AX - 77) + Math.PI) / (Math.PI / 2)) % 4) + 4) % 4;
const ARENA_SCORE = () => { const d = (4.5 + Math.random() * 2).toFixed(1), e = (7.6 + Math.random() * 1.6).toFixed(3); return `${(+d + +e).toFixed(3)}<span style="font-size:.5em"> (D ${d} / E ${e})</span>`; };
let A_SECRET_T = 0;
const ARENA_SKILL_TXT = { floor: 'ゆかの上を速く走れる(ばね床)', vault: '跳馬の踏み切り板で2階の観客席まで跳べる', ubars: '段違い平行棒の高い棒で振られて遠くへ飛べる', hbar: '鉄棒で大車輪 → 遠くへ飛べる', pbars: '平行棒で前へ跳べる', tramp: 'トランポリンでさらに高く跳べる' };
// アリーナで動く物:隠し扉・はしご・隠し場所の道具
function updateArena(dt, t, ev) {
  const night = ev && ev.id === 'night';
  G_DIMMER.k = lerp(G_DIMMER.k, night ? 1 : 0, Math.min(1, dt * 2));
  const play = typeof G !== 'undefined' && G.mode === 'play' && G.fighters && G.fighters.length;
  for (const d of SDOORS) {
    if (d.cx < AX - 50) continue;
    let near = false, meNear = false;
    if (play) { if (G.t < d.lastT) d.found = false; d.lastT = G.t; for (const f of G.fighters) { if (!f.alive || f.hidden) continue; if (Math.abs(f.pos.y - d.y0) < 2 && Math.hypot(f.pos.x - d.cx, f.pos.z - d.cz) < 2.1) { near = true; if (f === G.me) meNear = true; } } }
    d.hold = near ? 1.0 : d.hold - dt; d.k = clamp(d.k + (d.hold > 0 ? 1 : -1) * dt * 3.5, 0, 1); d.piv.rotation.y = d.dir * d.k * Math.PI / 2 * 0.95;
    if (meNear && !d.found && d.k > 0.3) { d.found = true; banner('🚪 隠し扉を発見!<small>器具庫の奥から通路へ抜けられる</small>', 1.6); SFX.beep(660); }
  }
  if (!play || (typeof NET !== 'undefined' && NET.role === 'guest')) return;
  for (const f of G.fighters) {
    if (!f.alive || f.hidden) continue;
    if (f.tpCD > 0) { f.tpCD -= dt; continue; }
    for (const T of A_TELE) if (f.pos.x - AX > T.x0 && f.pos.x - AX < T.x1 && f.pos.z > T.z0 && f.pos.z < T.z1 && Math.abs(f.pos.y - T.y) < 1.2) {
      f.pos.x = T.to.x + AX; f.pos.z = T.to.z; f.pos.y = T.to.y; f.pos.vy = 0; f.vel.x = f.vel.z = 0; f.fly = null; f.tpCD = 1.5;
      if (f.ai) { f.ai.path = []; f.ai.think = 0; }
      if (f === G.me) { banner(T.msg, 1.4); SFX.beep(520); }
      break;
    }
  }
  A_SECRET_T -= dt;
  if (A_SECRET_T <= 0) { A_SECRET_T = 1; for (const s of A_SECRET) { if (G.items.some((it) => Math.hypot(it.x - s.x - AX, it.z - s.z) < 2.5 && Math.abs(it.y - s.y) < 2)) { s.t = 20; continue; } s.t -= 1; if (s.t <= 0) { s.t = 20; spawnItem(s.type, { x: s.x + AX, z: s.z, y: s.y }); } } }
}
// 踏み切り板・トランポリン・鉄棒・つり輪・ロープなど:乗ると飛ぶ(体操技を覚えていると、より高く・遠くへ)
function launchFighter(f, vy, vx, vz, msg) {
  f.pos.vy = vy; f.fly = { vx, vz, t: 0 }; f.lcd = 1.0; f.pos.y += 0.1;
  if (f.ai) { f.ai.path = []; f.ai.think = 0.6; }
  fx({ k: 'launch', x: +f.pos.x.toFixed(1), y: +f.pos.y.toFixed(1), z: +f.pos.z.toFixed(1), i: f.idx, m: msg || '' });
}
function arenaOnFighter(f, dt) {
  if (f.lcd > 0) { f.lcd -= dt; return; }
  if (f.fly || f.pos.vy) return;
  const lx = f.pos.x - AX, sk = f.skill || {};
  for (const L of A_LAUNCH) {
    if (lx < L.x0 || lx > L.x1 || f.pos.z < L.z0 || f.pos.z > L.z1 || Math.abs(f.pos.y - L.y) > 0.7) continue;
    const fw = { x: Math.sin(f.yaw), z: Math.cos(f.yaw) }, sp = Math.hypot(f.vel.x, f.vel.z);
    if (L.kind === 'spring') { if (sp < 2) return; launchFighter(f, 20.5, 0, L.dz * 9.5, '踏み切り板!'); return; }
    if (L.kind === 'vault') { if (sp < 2) return; if (sk.vault >= 1) launchFighter(f, 20, 0, -14, '跳馬から観客席へ!'); else launchFighter(f, 9, 0, -8, ''); return; }
    if (L.kind === 'tramp') { launchFighter(f, sk.tramp >= 1 ? 25 : 20, f.vel.x, f.vel.z, ''); return; }
    if (L.kind === 'rope') { launchFighter(f, 23.5, 0, -2.6, 'ロープを登ってギャラリーへ!'); return; }
    if (L.kind === 'bar' && sk[L.app] >= 1 && sp > 1) { launchFighter(f, 15.5, fw.x * 16, fw.z * 16, L.app === 'hbar' ? '大車輪!' : '振り出し!'); return; }
    if (L.kind === 'hop' && sk.pbars >= 1 && sp > 1) { launchFighter(f, 12, fw.x * 10, fw.z * 10, ''); return; }
    if (L.kind === 'rings' && (sk.rings || 0) >= (L.need || 3)) {
      const tx = clamp(lx, AF.x0, AF.x1), cands = [[lx, AF.z1 + 3], [lx, AF.z0 - 3], [AF.x0 - 3, f.pos.z], [AF.x1 + 3, f.pos.z]];
      let best = cands[0], bd = 1e9; for (const c of cands) { const d = Math.hypot(c[0] - lx, c[1] - f.pos.z); if (d < bd) { bd = d; best = c; } }
      const T = 1.55; launchFighter(f, 23, (best[0] - lx) / T, (best[1] - f.pos.z) / T, '🤸 隠し技!つり輪から観客席へ'); return;
    }
  }
}
// 演技が終わったとき:体操技を覚える
function arenaOnTrain(f, t) {
  f.skill = f.skill || {};
  const n = (f.skill[t.app] = (f.skill[t.app] || 0) + 1);
  if (t.app === 'rings') return n >= 3 ? (n === 3 ? '隠し技を習得!つり輪から観客席へ飛び移れる' : '') : `つり輪の練習 ${n}/3`;
  return n === 1 && ARENA_SKILL_TXT[t.app] ? `体操技を習得:${ARENA_SKILL_TXT[t.app]}` : '';
}
function arenaSpeedMul(f) {
  const lx = f.pos.x - AX;
  if (f.pos.y > 0.8 && f.pos.y < 1.3 && lx > 36 && lx < 53.5 && f.pos.z > 23 && f.pos.z < 40.5) return (f.skill && f.skill.floor) ? 1.6 : 1.25;
  if (f.pos.y < 0.3 && lx > 154 && lx < 184 && f.pos.z > 62.5 && f.pos.z < 64.5) return 1.5;
  return 1;
}
const ARENA_STAGE = {
  name: '体操アリーナ', sub: 'メインアリーナ・2階席・サブアリーナ',
  bound: { x0: AX - 1, x1: AX + 187, z0: -5, z1: 93 },
  spawns: A_SPAWNS,
  events: ['happy', 'champ', 'king', 'full', 'night', 'protein', 'pump'],
  tequila: { x: AX + 77, z: 42, y: A_PH },
  items: () => ['highball', 'highball', 'highball', 'champagne', 'champagne', 'champagne', 'tequila', 'tequila', 'tequila', 'rocket', 'rocket', 'rocket', 'ukon', 'ukon', 'water', 'water', 'water', 'highball', 'tequila', 'water', 'champagne', 'rocket'].map((t) => [arenaPoint(), t]),
  roadPoint: () => arenaPoint(),
  lobbyPoint: () => arenaPoint('lobby'),
  special: () => A_LIVE.filter((_, i) => i % 5 === 0),
  R: { r: A2R, fl: aFl, ox: AX, x0: 4, z0: -4, w: 186, h: 92, names: ['1F', '2F', '3F'], track: { fl: 1, x0: 9, z0: -2, x1: 145, z1: 84 } },
  floorName: (p) => { const lx = p.x - AX, f = aFl(p.y); if (f === 2) return '3階 キャットウォーク'; if (f === 1) return lx > 150 ? 'サブアリーナ 2階ギャラリー' : (lx < 14 || lx > 140 || p.z < 6 || p.z > 78.5) ? '2階 通路' : '2階 観客席'; return lx > 150 ? 'サブアリーナ' : (lx > AF.x0 && lx < AF.x1 && p.z > AF.z0 && p.z < AF.z1) ? (p.y > 0.6 ? 'メインアリーナ 演技台' : 'メインアリーナ') : p.z > 78.5 ? '1階 ロビー' : '1階'; },
  onTrack: aOnTrack, trackSector: aTrackSector, trackName: 'ランニングコース',
  update: (dt, t, ev) => updateArena(dt, t, ev),
  titleCam: (a) => { camera.position.set(AX + 77 + Math.sin(a) * 18, 13, 74); camera.lookAt(AX + 77 + Math.sin(a * 0.7) * 10, 2, 36); },
  lvName: '演技', trainVerb: '演技', style: 'arena',
  onFighter: arenaOnFighter, onTrain: arenaOnTrain, speedMul: arenaSpeedMul,
  bandName: (p, id) => (id === 'tequila' ? `(${['黄', '赤', '緑', '青', '黒'][clamp(p.lv, 1, 5) - 1]})` : ''),
  env: { hemi: 1.6, amb: 0.45, sun: 0.7, bg: 0x10131a, fog: 0x141822, hc: 0xfff6e8, near: 90, far: 260 },
  evNames: { happy: ['スポンジ大放出', '🧽', 'アリーナ中にスポンジが追加!投げる速さもアップ'], champ: ['炭酸マグネシウム祭り', '🌫️', '全員が炭酸マグネシウムを投げ放題'], king: ['体操王決定戦', '👑', '体操王は1.6倍疲れる。逃げ切れば疲労0%+ごほうび'], full: ['会場整備タイム', '🧹', 'しばらく休憩所が使えない'], protein: ['テーピング配布', '🩹', 'ロビーにアイテムがたくさん!'], pump: ['ゾーン突入', '✨', '器具がすぐ空く!演技のチャンス'] },
  weapons: {
    drinks: {
      beer: { name: 'スポンジ', dmg: 7, cd: 0.34, speed: 21, range: 15, color: 0x2f6fd8, size: 1.0 },
      champagne: { name: '炭酸マグネシウム', dmg: 5, cd: 0.8, speed: 18, range: 14, color: 0xf4f4f0, size: 1.2, ammo: 6, count: 1, spread: 0, lv: 1, cloud: true },
      highball: { name: '倒立バー', dmg: 13, cd: 0.5, speed: 20, range: 16, color: 0xd9b07a, size: 1.3, ammo: 12, lv: 2 },
      tequila: { name: 'ストレッチバンド', dmg: 12, cd: 0.45, speed: 32, range: 22, color: 0xffd21f, size: 1.4, ammo: 10, lv: 1, band: true },
      chamisul: { name: 'ストレッチポール' },
    },
    items: {
      highball: { label: '倒立バー Lv2から' }, champagne: { label: '炭酸マグネシウム 白い煙で見えなくする' }, tequila: { label: 'ストレッチバンド 色=演技Lv' },
      ukon: { label: 'テーピング 疲れにくく' }, water: { label: '水のスプレー 疲労回復' }, rocket: { label: 'はちみつ べたべたの罠 Lv3から' }, present: { label: '体操の福袋 中身は?' },
    },
    rocket: { speed: 19, range: 26, cd: 1.2, grav: 16, base: 8, honey: true, lv: 3 },
  },
};
