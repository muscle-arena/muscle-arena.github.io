// =====================================================================
//  ステージ4:「マッスルズビーチ」(MUSCLES BEACH)
//  モデル:アメリカ・カリフォルニア州ロサンゼルスのベニスビーチにある屋外ジム(1930年代から続くボディビルの聖地)。
//  実物:黒い鉄の柵で囲った屋外のウエイトの場所(重いマシン・ダンベル・ベンチ)、ダンベルの形の建物、
//       目の前の遊歩道(土産物の店・屋台・ヤシの木)、自転車道、広い砂浜と海、つり輪・ロープ・鉄棒の体操の砂場。
//  このゲームの配置(西が海、東が遊歩道の店):
//   x 12〜20 波打ちぎわ/20〜46 砂浜(ライフガードの見張り台2つ・体操の砂場)/46〜50 自転車道/
//   52〜86 柵の中の屋外ジム(z 18〜70)/北に駐車場(マッスルカー)/南にダンベル形の建物(z 72〜100)/
//   86〜100 遊歩道(屋台・ベンチ・ヤシ)/100〜 店の並び
//  隠し要素:① ライフガードの見張り台(登ると遠くまで届く)
//           ② ダンベル形の建物の隠し扉 → 地下の古い練習場(柵の中のマンホールにもつながる)
//           ③ 遊歩道の屋台とマッスルカー(盾になる・車の中や屋台で休める)
// =====================================================================
const MBX = 4000;
const MSW = 110, MSD = 110;
const MBASE = -6;                                           // 地下の練習場の床の高さ
const MTOWER = 4.6;                                         // 見張り台の床の高さ
const M2R = { solid: [[], [], []], stairs: [[], [], []] };
const mFl = (y) => (y < -2 ? 2 : y < 3 ? 0 : 1);
const M_PEN = { x0: 52, x1: 86, z0: 18, z1: 70 };           // 柵の中のジム
const M_BASE = { x0: 70, x1: 86, z0: 56, z1: 103 };         // 地下の練習場
const M_DB = { cx: 78, cy: 4, r: 7.5, hw: 6.3, A: [72, 82], B: [90, 100] };   // ダンベル形の建物(横になったダンベル)
const M_S1 = { x0: 81.0, x1: 84.0, zt: 79.6, zb: 73.2 };   // ダンベルの建物(北)のロッカーの横の階段(上:zt y=0 → 下:zb y=-6)
const M_S2 = { x0: 72, x1: 75.2, zt: 60.4, zb: 68.4 };      // 柵の中のマンホールの階段
const M_TOWERS = [{ x: 30, z: 24, col: 0x7fc6e8, trim: 0xe8463a }, { x: 30, z: 54, col: 0xf2d46a, trim: 0x2f6fd8 }];
const M_SECRET = [], M_HOTELS = [], M_LIVE = [];
const MB_IRON = 0x15161a, MB_SAND = 0xe6d3a3;

// ---------------- 絵 ----------------
const M_SAND_T = repT(canvasTex(256, 256, (g) => { g.fillStyle = '#e4d1a0'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 5000; k++) { g.fillStyle = ['rgba(200,180,130,.5)', 'rgba(250,240,210,.5)', 'rgba(170,150,110,.35)'][k % 3]; g.fillRect(srand() * 256, srand() * 256, 1.5, 1.5); } for (let k = 0; k < 30; k++) { g.strokeStyle = 'rgba(190,170,120,.25)'; g.beginPath(); const y = srand() * 256; g.moveTo(0, y); g.bezierCurveTo(80, y + 10, 170, y - 10, 256, y); g.stroke(); } }));
const M_WSAND_T = repT(canvasTex(256, 256, (g) => { g.fillStyle = '#b9a477'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 4000; k++) { g.fillStyle = k % 2 ? 'rgba(150,130,95,.5)' : 'rgba(215,200,160,.4)'; g.fillRect(srand() * 256, srand() * 256, 1.5, 1.5); } }));
const M_CONC_T = repT(canvasTex(256, 256, (g) => { g.fillStyle = '#c9c4b8'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 2500; k++) { g.fillStyle = k % 3 ? 'rgba(215,210,200,.4)' : 'rgba(150,145,135,.35)'; g.fillRect(srand() * 256, srand() * 256, 2, 2); } g.strokeStyle = 'rgba(120,115,105,.55)'; g.lineWidth = 2; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); }));
const M_ASPH_T = repT(canvasTex(256, 256, (g) => { g.fillStyle = '#4a4b50'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 3000; k++) { g.fillStyle = k % 2 ? 'rgba(110,110,116,.5)' : 'rgba(40,40,44,.5)'; g.fillRect(srand() * 256, srand() * 256, 2, 2); } }));
const M_RUB_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#2b2c30'; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 1500; k++) { g.fillStyle = k % 2 ? 'rgba(90,90,96,.6)' : 'rgba(20,20,24,.6)'; g.fillRect(srand() * 128, srand() * 128, 1.5, 1.5); } g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeRect(0, 0, 128, 128); }));
const M_WOOD_T = repT(canvasTex(256, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#a77b4c', '#9a7044', '#b08454', '#8f673f'][i % 4]; g.fillRect(0, i * 32, 256, 31); } g.fillStyle = '#3a2a1c'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 32 + 31, 256, 1); for (let k = 0; k < 300; k++) { g.fillStyle = 'rgba(60,40,20,.12)'; g.fillRect(srand() * 256, srand() * 256, 30, 1); } }));
const M_OLDW_T = repT(canvasTex(256, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#5a4330', '#4e3a29', '#634a35', '#473423'][i % 4]; g.fillRect(0, i * 32, 256, 31); } g.fillStyle = '#20160e'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 32 + 31, 256, 1); }));
const M_BRICK_T = repT(canvasTex(256, 256, (g) => { g.fillStyle = '#6a3b2c'; g.fillRect(0, 0, 256, 256); for (let j = 0; j < 16; j++) for (let i = 0; i < 9; i++) { g.fillStyle = ['#8a4a35', '#7b4231', '#94533c', '#723c2c'][(i + j * 3) % 4]; g.fillRect(i * 32 + (j % 2) * 16 - 16, j * 16 + 1, 30, 14); } }));
// 黒い鉄の柵(すき間は透明)
const M_FENCE_T = repT(canvasTex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.fillStyle = '#16171b'; g.fillRect(0, 6, 128, 7); g.fillRect(0, 112, 128, 7); g.fillRect(0, 60, 128, 4); for (let i = 0; i < 8; i++) { g.fillRect(i * 16 + 6, 0, 4, 128); g.beginPath(); g.moveTo(i * 16 + 3, 4); g.lineTo(i * 16 + 8, -6); g.lineTo(i * 16 + 13, 4); g.fill(); } }));
// 砂浜の木の柵(すき間のある板と針金)
const M_SFENCE_T = repT(canvasTex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); for (let i = 0; i < 6; i++) { g.fillStyle = ['#b08454', '#9a7044', '#a77b4c'][i % 3]; g.fillRect(i * 21 + 3, 10, 13, 112); g.beginPath(); g.moveTo(i * 21 + 3, 10); g.lineTo(i * 21 + 9.5, 2); g.lineTo(i * 21 + 16, 10); g.fill(); } g.fillStyle = '#5a5c62'; g.fillRect(0, 30, 128, 3); g.fillRect(0, 96, 128, 3); }));
const M_TILE_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#dcd8ce'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#ece9e1' : '#e6e2d9'; g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); } }));
// 金網(南のコートの柵)
const M_CHAIN_T = repT(canvasTex(64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.strokeStyle = 'rgba(170,175,182,.9)'; g.lineWidth = 2; for (let k = -2; k < 4; k++) { g.beginPath(); g.moveTo(k * 16, 0); g.lineTo(k * 16 + 64, 64); g.stroke(); g.beginPath(); g.moveTo(k * 16 + 64, 0); g.lineTo(k * 16, 64); g.stroke(); } }));
// 入口の大きな看板
const M_ARCH_T = canvasTex(1024, 256, (g) => {
  g.fillStyle = '#101114'; g.fillRect(0, 0, 1024, 256); g.strokeStyle = '#e8c547'; g.lineWidth = 8; g.strokeRect(10, 10, 1004, 236);
  const db = (x) => { g.fillStyle = '#e8c547'; g.fillRect(x - 46, 118, 92, 20); g.fillRect(x - 60, 92, 18, 72); g.fillRect(x + 42, 92, 18, 72); g.fillRect(x - 74, 104, 12, 48); g.fillRect(x + 62, 104, 12, 48); };
  db(110); db(914);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 104px "Impact","Arial Black",Arial,sans-serif'; fitText(g, 'MUSCLES BEACH', 512, 112, 640, 104, '"Impact","Arial Black",Arial,sans-serif', '900');
  g.fillStyle = '#e8c547'; g.font = '800 38px "Futura","Avenir Next",Arial,sans-serif'; g.fillText('OUTDOOR GYM  ·  CALIFORNIA', 512, 200);
});
// ダンベル形の建物のプレートの面(黒いプレートに白い文字)
const M_PLATE_T = canvasTex(512, 512, (g) => {
  g.clearRect(0, 0, 512, 512); g.fillStyle = '#141518'; g.beginPath(); g.arc(256, 256, 254, 0, Math.PI * 2); g.fill();
  for (const [r, c] of [[236, '#22242a'], [214, '#141518'], [120, '#22242a'], [100, '#141518']]) { g.fillStyle = c; g.beginPath(); g.arc(256, 256, r, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#c9cfd8'; g.beginPath(); g.arc(256, 256, 46, 0, Math.PI * 2); g.fill(); g.fillStyle = '#7d838c'; g.beginPath(); g.arc(256, 256, 24, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff'; g.font = '900 46px "Impact","Arial Black",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const arcText = (t, r, a0, up) => { const n = t.length, span = 0.13; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * span * (up ? 1 : -1); g.save(); g.translate(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); g.rotate(a + (up ? Math.PI / 2 : -Math.PI / 2)); g.fillText(t[i], 0, 0); g.restore(); } };
  arcText('MUSCLES BEACH', 168, -Math.PI / 2, true); arcText('45 LB', 168, Math.PI / 2, false);
});
const M_POSTER_T = canvasTex(512, 256, (g) => {   // 地下の古い写真(セピア)
  g.fillStyle = '#2a1f16'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 4; i++) { const x = 12 + i * 125; g.fillStyle = '#c9b48a'; g.fillRect(x, 20, 112, 150); g.fillStyle = '#8a7350'; g.fillRect(x + 6, 26, 100, 138);
    g.fillStyle = '#4a3a26'; g.beginPath(); g.arc(x + 56, 62, 16, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(x + 22, 160); g.lineTo(x + 30, 92); g.lineTo(x + 82, 92); g.lineTo(x + 90, 160); g.fill(); g.fillRect(x + 8, 88, 22, 10); g.fillRect(x + 82, 88, 22, 10); }
  g.fillStyle = '#e8d6a8'; g.font = '700 34px Georgia,serif'; g.textAlign = 'center'; g.fillText('THE GOLDEN ERA  1934 - 1959', 256, 220);
});
const M_SIGNS = [['MUSCLES BEACH', '#e8c547'], ['CHECK IN', '#ffffff'], ['MEMBERS ONLY', '#ff8a7a'], ['RESTROOM', '#bfe6ff'], ['BIKE PATH', '#ffffff'], ['OCEAN FRONT WALK', '#ffffff'], ['PARKING', '#ffffff'],
  ['TACOS', '#ffd27a'], ['LEMONADE', '#fff27a'], ['HOT DOGS', '#ff8a7a'], ['SURF SHOP', '#7fe8ff'], ['T-SHIRTS', '#ffffff'], ['SUNGLASSES', '#ffd27a'], ['TATTOO', '#ff8a7a'], ['ICE CREAM', '#ffc6dc'], ['SMOOTHIES', '#b6f03c'],
  ['LIFEGUARD', '#ff6a5a'], ['GYMNASTICS', '#ffffff'], ['OLD SCHOOL GYM', '#e8d6a8'], ['STAFF ONLY', '#ff8a7a'], ['NO DIVING', '#ff6a5a'], ['FREE WEIGHTS', '#ffffff'], ['MACHINES', '#ffffff'], ['SQUAT RACKS', '#ffffff'], ['SHOWER', '#bfe6ff'], ['RARE ITEM', '#ffe27a'], ['STRETCH AREA', '#ffffff'], ['LOCKER ROOM', '#ffffff'], ['TOILET', '#bfe6ff'], ['NO SWIMMING', '#ff6a5a']];
const MSN = M_SIGNS.length, MSIGNI = Object.fromEntries(M_SIGNS.map((s, i) => [s[0], i]));
const M_SIGN_T = canvasTex(1024, 96 * MSN, (g) => { M_SIGNS.forEach(([t, c], k) => { const y = k * 96; g.fillStyle = '#121317'; g.fillRect(0, y, 1024, 96); g.fillStyle = '#e8c547'; g.fillRect(0, y + 90, 1024, 6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; fitText(g, t, 512, y + 46, 960, 62, '"Futura","Avenir Next",Arial,sans-serif', '800'); }); });
const mSign = (name, w, x, y, z, nx, nz) => { const k = MSIGNI[name]; quad('mSign', x, y, z, nx, nz, w, w * 96 / 1024, [0, 1 - (k + 1) / MSN + 0.001, 1, 1 - k / MSN - 0.001]); };

beginStage('beach', MBX);
VOX = MBX; RADAR = { r: M2R, fl: mFl };
const M_T0 = TRAINS.length;
LABELS.length = 0; LABEL_Q.length = 0;
const M_COLOR_SAVE = { ...COLOR };
const M_BUMP_SAVE = BUMP.slice(); BUMP.splice(0, 4, 0x1c1d20, 0xb3242a, 0x1c1d20, 0x2f6fd8);
Object.assign(COLOR, { frame: 0x1c1d20, frame2: 0x2e3035, pad: 0xa8242a, accent: 0xe8c547, plate: 0x1c1d20, wood: 0x8f673f, woodD: 0x5a4330, wall: 0xf2efe6, wall2: 0xe0dccf, stair: 0xb9b4a6 });

// ---------------- 道具 ----------------
// ヤシの木(高い幹と葉)
function palm(x, z, h = 16, lean = 0.08, seed = 0) {
  const tx = x + h * lean * Math.cos(seed), tz = z + h * lean * Math.sin(seed), n = 6;
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, r = 0.42 - a * 0.14; rodW([x + (tx - x) * a, h * a, z + (tz - z) * a], [x + (tx - x) * b, h * b, z + (tz - z) * b], r, i % 2 ? 0x7a6040 : 0x8a6e4a, 'gym', 7); }
  for (let k = 0; k < 9; k++) { const a = k * 0.7 + seed, L = 4.6 + (k % 3) * 0.6, droop = 2.0 + (k % 2) * 0.8;
    const g = new THREE.ConeGeometry(0.5, L, 4, 1); g.rotateZ(-Math.PI / 2); g.scale(1, 0.25, 1); g.translate(L / 2, 0, 0); g.rotateZ(-0.45 - (k % 3) * 0.12); g.rotateY(a); g.translate(tx, h + 0.2, tz); bag('gym', colorize(g, [0x3f7a34, 0x4d8a3c, 0x356b2c][k % 3])); }
  { const g = new THREE.SphereGeometry(0.7, 8, 6); g.translate(tx, h, tz); bag('gym', colorize(g, 0x5a4a2a)); }
  VOL(x - 0.45, x + 0.45, z - 0.45, z + 0.45, 0, h); radarAdd(x - 0.5, x + 0.5, z - 0.5, z + 0.5, 0);
}
// 柵(黒い鉄の柵の絵を両面に貼り、柱と当たり判定)
function fenceRun(x0, z0, x1, z1, h = 3.2) {
  const L = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / L, nz = -(x1 - x0) / L;
  for (const s of [1, -1]) quad('mFence', (x0 + x1) / 2 + nx * 0.02 * s, h / 2, (z0 + z1) / 2 + nz * 0.02 * s, nx * s, nz * s, L, h, [0, 0, L / 1.6, 1]);
  const n = Math.max(1, Math.round(L / 3.2)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; BX(x - 0.13, x + 0.13, 0, h + 0.25, z - 0.13, z + 0.13, MB_IRON); BX(x - 0.18, x + 0.18, h + 0.25, h + 0.38, z - 0.18, z + 0.18, 0xe8c547); }
  VOL(Math.min(x0, x1) - 0.12, Math.max(x0, x1) + 0.12, Math.min(z0, z1) - 0.12, Math.max(z0, z1) + 0.12, 0, h); radarAdd(Math.min(x0, x1) - 0.12, Math.max(x0, x1) + 0.12, Math.min(z0, z1) - 0.12, Math.max(z0, z1) + 0.12, 0);
}
// 昔のアメ車(長いボンネット、空気取り入れ口、2本のしま、銀のバンパー)。ry=0 なら長い向きが z
function muscleCar(x, z, ry, col, stripe = 0xffffff) {
  const c = Math.cos(ry), s = Math.sin(ry);
  const b = (w, h, d, lx, y, lz, cc) => box('gym', w, h, d, x + lx * c + lz * s, y, z - lx * s + lz * c, cc, ry);
  b(4.2, 1.1, 10, 0, 0.95, 0, col); b(3.9, 1.0, 4.2, 0, 1.95, 0.6, col); b(3.95, 0.8, 4.3, 0, 2.0, 0.6, 0x1d2836);
  b(0.5, 0.04, 9.9, -0.45, 1.52, 0, stripe); b(0.5, 0.04, 9.9, 0.45, 1.52, 0, stripe); b(0.5, 0.04, 4.1, -0.45, 2.46, 0.6, stripe); b(0.5, 0.04, 4.1, 0.45, 2.46, 0.6, stripe);
  b(1.4, 0.35, 1.8, 0, 1.65, -3.0, 0x16171a);
  b(4.3, 0.35, 0.35, 0, 0.75, -5.05, 0xd9dde3); b(4.3, 0.35, 0.35, 0, 0.75, 5.05, 0xd9dde3);
  b(0.6, 0.3, 0.05, -1.4, 1.15, -5.03, 0xfff3c8); b(0.6, 0.3, 0.05, 1.4, 1.15, -5.03, 0xfff3c8); b(0.6, 0.25, 0.05, -1.4, 1.15, 5.03, 0xe8302a); b(0.6, 0.25, 0.05, 1.4, 1.15, 5.03, 0xe8302a);
  for (const [lx, lz] of [[-2.0, -3.2], [2.0, -3.2], [-2.0, 3.2], [2.0, 3.2]]) { const g = new THREE.CylinderGeometry(0.85, 0.85, 0.7, 14); g.rotateZ(Math.PI / 2); g.rotateY(ry); g.translate(x + lx * c + lz * s, 0.85, z - lx * s + lz * c); bag('gym', colorize(g, 0x111214)); const h2 = new THREE.CylinderGeometry(0.45, 0.45, 0.72, 10); h2.rotateZ(Math.PI / 2); h2.rotateY(ry); h2.translate(x + lx * 1.01 * c + lz * s, 0.85, z - lx * 1.01 * s + lz * c); bag('gym', colorize(h2, 0xc9cfd8)); }
  const ex = Math.abs(c) * 2.15 + Math.abs(s) * 5.2, ez = Math.abs(s) * 2.15 + Math.abs(c) * 5.2;
  VOL(x - ex, x + ex, z - ez, z + ez, 0, 2.6); radarAdd(x - ex, x + ex, z - ez, z + ez, 0);
}
// 遊歩道の屋台(カウンター・日よけ・看板)。front: 客の側の向き(+1なら+x)
function kiosk(x, z, name, col, front = -1) {
  const x0 = x - 2.2, x1 = x + 2.2, z0 = z - 2.8, z1 = z + 2.8;
  BX(x0, x1, 0, 3.2, z0, z1, col); BX(x0 - 0.1, x1 + 0.1, 3.2, 3.4, z0 - 0.1, z1 + 0.1, 0xf2efe6);
  const fx = front > 0 ? x1 : x0; BX(Math.min(fx, fx + front * 1.4), Math.max(fx, fx + front * 1.4), 1.2, 1.4, z0 + 0.3, z1 - 0.3, 0xf2efe6);
  BX(fx - 0.02, fx + 0.02, 1.4, 3.0, z0 + 0.4, z1 - 0.4, 0x1d2836);
  for (let i = 0; i < 6; i++) { const zz = z0 + i * (z1 - z0) / 6; const g = new THREE.BoxGeometry(1.8, 0.12, (z1 - z0) / 6); g.rotateZ(front * 0.35); g.translate(fx + front * 0.9, 3.9, zz + (z1 - z0) / 12); bag('gym', colorize(g, i % 2 ? 0xffffff : 0xe8463a)); }
  for (let i = 0; i < 4; i++) bottleM(fx + front * 0.5, z - 1.2 + i * 0.8, 1.4, [0xffd27a, 0xfff27a, 0xe8463a, 0x7fe8ff][i]);
  mSign(name, 3.6, x, 4.5, front > 0 ? z1 + 0.03 : z0 - 0.03, 0, front > 0 ? 1 : -1); mSign(name, 3.6, fx + front * 0.03, 2.7, z, front, 0);
  VOL(x0, x1, z0, z1, 0, 3.4); radarAdd(x0, x1, z0, z1, 0);
}
const bottleM = (x, z, y, col) => { cyl('gym', 0.12, 0.12, 0.5, x, y + 0.25, z, col, 8); cyl('gym', 0.06, 0.06, 0.12, x, y + 0.56, z, 0xffffff, 6); };
// 斜めの坂(見張り台へ):axis 'x' なら x0→x1 で y0→y1
function rampX(x0, x1, z0, z1, y0, y1) {
  const n = 12; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, ya = y0 + (y1 - y0) * a, yb = y0 + (y1 - y0) * b; const xa = x0 + (x1 - x0) * a, xb = x0 + (x1 - x0) * b; BX(Math.min(xa, xb), Math.max(xa, xb), Math.max(ya, yb) - 0.18, Math.max(ya, yb), z0, z1, i % 2 ? 0xd9cfb4 : 0xcfc4a8); }
  for (const z of [z0 - 0.08, z1 + 0.08]) rodW([x0, y0 + 1.1, z], [x1, y1 + 1.1, z], 0.06, 0xf2efe6);
  for (let i = 0; i <= 4; i++) { const xx = x0 + (x1 - x0) * i / 4, yy = y0 + (y1 - y0) * i / 4; for (const z of [z0 - 0.08, z1 + 0.08]) rodW([xx, 0, z], [xx, yy + 1.1, z], 0.06, 0xf2efe6); }
  addVol(Math.min(x0, x1), Math.max(x0, x1), z0, z1, (x) => y0 + (y1 - y0) * clamp((x - x0) / (x1 - x0), 0, 1), Math.min(y0, y1) - 0.3, 'stair');
}
// 下りる階段(zt の所が y=0、zb の所が y=MBASE)
function downStair(S, col = 0x8f8a7e) {
  const n = 20, len = S.zb - S.zt, d = len / n, za = Math.min(S.zt, S.zb), zc = Math.max(S.zt, S.zb);
  for (let i = 0; i < n; i++) { const yTop = MBASE * (i + 0.5) / n; const z = S.zt + d * (i + 0.5); BX(S.x0, S.x1, MBASE, yTop, Math.min(z - d / 2, z + d / 2), Math.max(z - d / 2, z + d / 2), i % 2 ? col : 0x9a9588); }
  addVol(S.x0, S.x1, za, zc, (x, z) => MBASE * clamp((z - S.zt) / len, 0, 1), MBASE - 0.1, 'stair');
  for (const x of [S.x0 - 0.15, S.x1 + 0.15]) { BX(x - 0.15, x + 0.15, MBASE, -0.4, za, zc, 0x5a4a3a); VOL(x - 0.15, x + 0.15, za, zc, MBASE, -0.4); rodW([x, 1.0, S.zt], [x, MBASE + 1.0, S.zb], 0.05, 0xc9a050); }
}

// ---------------- 地面 ----------------
const MH1 = { x0: M_S1.x0, x1: M_S1.x1, z0: Math.min(M_S1.zt, M_S1.zb), z1: Math.max(M_S1.zt, M_S1.zb) }, MH2 = { x0: M_S2.x0, x1: M_S2.x1, z0: M_S2.zt, z1: M_S2.zb };
UNDER.push({ x0: MBX + M_BASE.x0, x1: MBX + M_BASE.x1, z0: M_BASE.z0, z1: M_BASE.z1, y: MBASE });
// 地下の上の地面(穴をあける)
for (const r of subRects({ x0: M_BASE.x0, x1: M_BASE.x1, z0: M_BASE.z0, z1: M_BASE.z1 }, [MH1, MH2])) addVol(r.x0, r.x1, r.z0, r.z1, 0, -0.5, 'deck');
// 海・波打ちぎわ・砂浜
{ const g = new THREE.PlaneGeometry(420, 600); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x2f86c8 })); m.position.set(-196, -0.25, 55); scene.add(m);
  const g2 = new THREE.PlaneGeometry(14, 600); g2.rotateX(-Math.PI / 2); const m2 = new THREE.Mesh(g2, new THREE.MeshBasicMaterial({ color: 0x5fb8e0, transparent: true, opacity: 0.75, depthWrite: false })); m2.position.set(7, 0.03, 55); scene.add(m2); }
floorT('mWSand', -20, -200, 20, 310, -0.02, 6); floorT('mSand', 20, -200, 46, 310, -0.02, 6);
floorT('mAsph', 46, -200, 50, 310, -0.015, 6);
for (let z = -190; z < 300; z += 6) BX(47.9, 48.1, 0, 0.012, z, z + 3, 0xf2d24a);
for (const z of [12, 58, 96]) { rodW([50.6, 0, z], [50.6, 3.6, z], 0.06, 0x8a9098); mSign('BIKE PATH', 2.8, 50.6, 3.9, z, -1, 0); mSign('BIKE PATH', 2.8, 50.62, 3.9, z, 1, 0); }
floorT('mSand', 50, -200, 52, 310, -0.018, 6);
// 柵の中(コンクリート。マンホールの所はあける)・駐車場・建物のまわり・遊歩道
for (const r of subRects({ x0: 52, x1: 86, z0: 18, z1: 70 }, [MH2])) floorT('mConc', r.x0, r.z0, r.x1, r.z1, 0.004, 6);
floorT('mAsph', 52, -200, 86, 18, 0.002, 6);
for (const r of subRects({ x0: 52, x1: 86, z0: 70, z1: 310 }, [MH1])) floorT('mConc', r.x0, r.z0, r.x1, r.z1, 0.002, 6);
floorT('mConc', 86, -200, 100, 310, 0.003, 6);
// 体操の砂場の砂(少し明るく)
floorT('mSand', 22, 70, 44, 100, 0.03, 3);

// ---------------- 柵の中の屋外ジム ----------------
{
  const P = M_PEN;
  // 柵(東は大きな看板の入口、西は自転車道の方、南は建物の方に入口)
  fenceRun(P.x0, P.z0, P.x1, P.z0);
  fenceRun(P.x0, P.z0, P.x0, 26); fenceRun(P.x0, 32, P.x0, P.z1);
  fenceRun(P.x1, P.z0, P.x1, 39.6); fenceRun(P.x1, 48.4, P.x1, P.z1);
  fenceRun(P.x0, P.z1, 74.5, P.z1); fenceRun(80.5, P.z1, P.x1, P.z1);
  // 入口の門(大きな看板)
  for (const z of [38.8, 48.4]) { BX(85.2, 86.8, 0, 10.6, z, z + 0.8, MB_IRON); VOL(85.2, 86.8, z, z + 0.8, 0, 10.6); radarAdd(85.2, 86.8, z, z + 0.8, 0); }
  BX(85.1, 86.9, 8.0, 10.8, 38.6, 49.4, MB_IRON); quad('mArch', 86.95, 9.4, 44, 1, 0, 10.4, 2.6, null); quad('mArch', 85.05, 9.4, 44, -1, 0, 10.4, 2.6, null);
  // 小さな門柱(西・南)
  for (const [x, z] of [[P.x0, 26], [P.x0, 32], [74.5, P.z1], [80.5, P.z1]]) { BX(x - 0.35, x + 0.35, 0, 4.2, z - 0.35, z + 0.35, MB_IRON); BX(x - 0.45, x + 0.45, 4.2, 4.5, z - 0.45, z + 0.45, 0xe8c547); VOL(x - 0.35, x + 0.35, z - 0.35, z + 0.35, 0, 4.2); }
  // 重いマシンの下のゴムマット
  for (const [x0, z0, x1, z1] of [[54, 22, 84, 30], [54, 31, 84, 37], [54, 52, 72, 60]]) floorT('mRub', x0, z0, x1, z1, 0.012, 3);
  // 北の柵ぎわ:ダンベルラック
  mSign('FREE WEIGHTS', 4.0, 68, 4.4, 18.25, 0, 1);
  dumbbellRack(55, 67, 20.2, 0); dumbbellRack(70, 83, 20.2, 0);
  // 1列目:ベンチプレス・パワーラック・スミス
  benchPress(57, 26, 0); benchPress(62.5, 26, 0, true); powerRack(68.5, 26, 0); powerRack(75, 26, 0); smith(81.5, 26, 0);
  mSign('SQUAT RACKS', 3.6, 71.8, 5.6, 29.6, 0, 1);
  // 2列目:脚のプレートロード
  plateLoaded('legpress', 57, 34, Math.PI, 0); plateLoaded('hack', 62.5, 34, Math.PI, 0); plateLoaded('pendulum', 68, 34, Math.PI, 0); plateLoaded('tbar', 73.5, 34, Math.PI, 0); plateLoaded('beltsquat', 79, 34, Math.PI, 0);
  // 3列目:ケーブル・ラットプル(入口の前はあけておく)
  cableCross(58, 43, 0); dualPulley(66, 43, 0, 0); selectorized('latpull', 71.5, 42.5, 0, 0); selectorized('row', 76, 42.5, 0, 0);
  mSign('MACHINES', 3.4, 66, 5.2, 41.0, 0, 1);
  // 4列目:胸・肩
  plateLoaded('isobench', 57, 51, 0, 0); plateLoaded('incline', 62.5, 51, 0, 0); plateLoaded('pshoulder', 68, 51, 0, 0); plateLoaded('frontpull', 73.5, 51, 0, 0); plateLoaded('highrow', 79, 51, 0, 0);
  // 5列目:ディップ・腹筋・腕・デッドリフト台
  dipStation(56.5, 58, 0); abBench(60.5, 58, 0); selectorized('bicep', 64.5, 58, 0, 0); selectorized('tricep', 68.5, 58, 0, 0);
  platform(80, 58.5, 0); plateTree(84, 54, 0); plateTree(84, 63, 0);
  adjBench(57, 64.5, 0, 0); adjBench(61.5, 64.5, 0, 1); adjBench(66, 64.5, 0, 0);
  dumbbellRack(55, 68, 68.4, 0, true);
  // 柵の中のヤシの木と日よけ
  palm(53.6, 19.8, 15, 0.06, 1.2); palm(84.4, 19.8, 16, 0.07, 2.4); palm(53.6, 68.4, 14, 0.06, 4.0);
  for (const [x, z] of [[62, 38], [76, 46]]) { rodW([x, 0, z], [x, 6.5, z], 0.12, 0xd9dde3); const g = new THREE.ConeGeometry(4.2, 1.2, 4); g.rotateY(Math.PI / 4); g.translate(x, 6.9, z); bag('gym', colorize(g, 0xf2efe6)); VOL(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 0, 6.5); }
  // マンホール(地下の練習場への階段。ふたが開いている)
  downStair(M_S2);
  for (const [x0, x1, z0, z1] of [[M_S2.x0 - 0.5, M_S2.x0 - 0.3, M_S2.zt, M_S2.zb + 0.3], [M_S2.x1 + 0.3, M_S2.x1 + 0.5, M_S2.zt, M_S2.zb + 0.3], [M_S2.x0 - 0.5, M_S2.x1 + 0.5, M_S2.zb + 0.1, M_S2.zb + 0.3]]) { BX(x0, x1, 0, 1.1, z0, z1, 0xe8c547); VOL(x0, x1, z0, z1, 0, 1.1); }
  { const g = new THREE.BoxGeometry(3.4, 0.12, 3.4); g.rotateX(1.25); g.translate((M_S2.x0 + M_S2.x1) / 2, 1.6, M_S2.zt - 0.6); bag('gym', colorize(g, 0x3a3c41)); }
  mSign('STAFF ONLY', 2.4, (M_S2.x0 + M_S2.x1) / 2, 1.5, M_S2.zb + 0.32, 0, 1);
}

// ---------------- ダンベル形の建物(横になった大きなダンベル) ----------------
{
  const D = M_DB, shellMat = new THREE.MeshLambertMaterial({ color: 0x17181c }), inMat = new THREE.MeshLambertMaterial({ color: 0xece8dc, side: THREE.BackSide });
  const plateMat = new THREE.MeshLambertMaterial({ map: M_PLATE_T, transparent: true, alphaTest: 0.5 }), inCap = new THREE.MeshLambertMaterial({ color: 0xece8dc });
  const aLow = Math.asin(-D.cy / D.r), thS = Math.acos(D.cy / D.r);
  const capShape = (door) => { const s = new THREE.Shape(); s.absarc(0, 0, D.r, aLow, Math.PI - aLow, false); s.closePath(); if (door) { const h = new THREE.Path(); h.moveTo(door[0] - D.cx, -D.cy); h.lineTo(door[1] - D.cx, -D.cy); h.lineTo(door[1] - D.cx, door[2] - D.cy); h.lineTo(door[0] - D.cx, door[2] - D.cy); h.closePath(); s.holes.push(h); } return s; };
  const fixUV = (g) => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * D.r) + 0.5, p.getY(i) / (2 * D.r) + 0.5); return g; };
  const cap = (z, face, door) => {   // face: +1 なら +z 向きが外
    const go = fixUV(new THREE.ShapeGeometry(capShape(door), 40)); if (face < 0) go.rotateY(Math.PI); const mo = new THREE.Mesh(go, plateMat); mo.position.set(D.cx, D.cy, z + face * 0.02); scene.add(mo);
    const gi = new THREE.ShapeGeometry(capShape(door), 40); if (face > 0) gi.rotateY(Math.PI); const mi = new THREE.Mesh(gi, inCap); mi.position.set(D.cx, D.cy, z - face * 0.25); scene.add(mi);
    // 面の当たり判定(扉のところはあける)
    const segs = door ? [[D.cx - D.hw, door[0]], [door[1], D.cx + D.hw]] : [[D.cx - D.hw, D.cx + D.hw]];
    for (const [a, b] of segs) { VOL(a, b, Math.min(z, z - face * 0.3), Math.max(z, z - face * 0.3), 0, D.cy + D.r); radarAdd(a, b, Math.min(z, z - face * 0.3), Math.max(z, z - face * 0.3), 0); }
    if (door) { VOL(door[0], door[1], Math.min(z, z - face * 0.3), Math.max(z, z - face * 0.3), door[2], D.cy + D.r); BX(door[0] - 0.15, door[1] + 0.15, door[2], door[2] + 0.3, z - 0.2, z + 0.2, 0xc9cfd8); }
  };
  for (const [z0, z1, doorOut, doorIn] of [[D.A[0], D.A[1], [76, 80, 4.2], [76.6, 79.4, 4.0]], [D.B[0], D.B[1], [76, 80, 4.2], [76.6, 79.4, 4.0]]]) {
    const L = z1 - z0, zc = (z0 + z1) / 2;
    const go = new THREE.CylinderGeometry(D.r, D.r, L, 48, 1, true, thS, Math.PI * 2 - 2 * thS); go.rotateX(Math.PI / 2); const mo = new THREE.Mesh(go, shellMat); mo.position.set(D.cx, D.cy, zc); scene.add(mo);
    for (const dz of [-L / 2 + 0.4, L / 2 - 0.4]) { const tg = new THREE.TorusGeometry(D.r, 0.12, 6, 48, Math.PI - 2 * aLow); tg.rotateZ(aLow); const ring = new THREE.Mesh(tg, new THREE.MeshLambertMaterial({ color: 0x2a2c31 })); ring.position.set(D.cx, D.cy, zc + dz); scene.add(ring); }
    const gi = new THREE.CylinderGeometry(D.r - 0.25, D.r - 0.25, L - 0.5, 48, 1, true, thS, Math.PI * 2 - 2 * thS); gi.rotateX(Math.PI / 2); const mi = new THREE.Mesh(gi, inMat); mi.position.set(D.cx, D.cy, zc); scene.add(mi);
    const outer = z0 === D.A[0] ? -1 : 1;
    cap(outer < 0 ? z0 : z1, outer, doorOut); cap(outer < 0 ? z1 : z0, -outer, doorIn);
    // 丸いへりの当たり判定(床の高さで切った幅)と天井
    VOL(D.cx - D.hw - 0.3, D.cx - D.hw, z0, z1, 0, D.cy + D.r); VOL(D.cx + D.hw, D.cx + D.hw + 0.3, z0, z1, 0, D.cy + D.r);
    radarAdd(D.cx - D.hw - 0.3, D.cx - D.hw, z0, z1, 0); radarAdd(D.cx + D.hw, D.cx + D.hw + 0.3, z0, z1, 0);
    VOL(D.cx - D.hw, D.cx + D.hw, z0, z1, D.cy + D.r - 0.6, D.cy + D.r, 'ceil');
    // 中の床
    for (const r of subRects({ x0: D.cx - D.hw, x1: D.cx + D.hw, z0: z0 + 0.3, z1: z1 - 0.3 }, [MH1])) floorT('mWood', r.x0, r.z0, r.x1, r.z1, 0.02, 4);
    // 天井の明かり
    cyl('glow', 1.2, 1.2, 0.05, D.cx, D.cy + 5.4, zc, 0xfff3dc, 16);
  }
  // 持ち手(真ん中の通路の筒)
  { const L = D.B[0] - D.A[1], zc = (D.A[1] + D.B[0]) / 2, cy = 2.8, r = 3.2;
    const th2 = Math.acos(cy / r); const go = new THREE.CylinderGeometry(r, r, L, 32, 1, true, th2, Math.PI * 2 - 2 * th2); go.rotateX(Math.PI / 2); const mo = new THREE.Mesh(go, new THREE.MeshLambertMaterial({ color: 0xb9bfc8 })); mo.position.set(D.cx, cy, zc); scene.add(mo);
    for (let k = 0; k < 7; k++) { const a2 = Math.asin(-cy / r), tg2 = new THREE.TorusGeometry(r + 0.03, 0.05, 4, 32, Math.PI - 2 * a2); tg2.rotateZ(a2); const t = new THREE.Mesh(tg2, new THREE.MeshLambertMaterial({ color: 0x8a9098 })); t.position.set(D.cx, cy, D.A[1] + 0.6 + k * (L - 1.2) / 6); scene.add(t); }
    const gi = new THREE.CylinderGeometry(r - 0.2, r - 0.2, L, 32, 1, true, th2, Math.PI * 2 - 2 * th2); gi.rotateX(Math.PI / 2); const mi = new THREE.Mesh(gi, new THREE.MeshLambertMaterial({ color: 0xd9dde3, side: THREE.BackSide })); mi.position.set(D.cx, cy, zc); scene.add(mi);
    const hw = Math.sqrt(r * r - cy * cy);
    VOL(D.cx - hw - 0.4, D.cx - hw + 0.05, D.A[1], D.B[0], 0, cy + r); VOL(D.cx + hw - 0.05, D.cx + hw + 0.4, D.A[1], D.B[0], 0, cy + r); VOL(D.cx - hw, D.cx + hw, D.A[1], D.B[0], cy + r - 0.4, cy + r, 'ceil');
    radarAdd(D.cx - hw - 0.4, D.cx - hw, D.A[1], D.B[0], 0); radarAdd(D.cx + hw, D.cx + hw + 0.4, D.A[1], D.B[0], 0);
    floorT('mConc', D.cx - hw, D.A[1], D.cx + hw, D.B[0], 0.02, 2);
    cyl('glow', 0.4, 0.4, 0.04, D.cx, cy + r - 0.3, zc, 0xfff3dc, 10);
  }
  // 北のプレートの中:受付とロッカー。ロッカーの横に地下の練習場へ下りる階段
  { const z0 = D.A[0] + 0.3, z1 = D.A[1] - 0.3;
    BX(72.6, 75.6, 0, 2.2, 75, 79.5, 0x8f673f); BX(72.5, 75.7, 2.2, 2.35, 74.9, 79.6, 0xf2efe6); VOL(72.6, 75.6, 75, 79.5, 0, 2.35); quad('gScreen', 74.6, 2.75, 77.2, 1, 0, 0.9, 0.55, null);
    mSign('CHECK IN', 3.0, 74, 4.6, z0 + 0.05, 0, 1);
    BX(80.0, 80.9, 0, 4.4, 73.0, 79.4, 0x2b2c2f); BX(79.98, 80.92, 4.4, 4.48, 72.98, 79.42, 0x1d1e20);
    quad('mLock', 79.97, 2.2, 76.2, -1, 0, 6.4, 4.4, [0, 0, 6.4 / 2.4, 4.4 / 2.4]); VOL(80.0, 80.9, 73.0, 79.4, 0, 4.4); radarAdd(80.0, 80.9, 73.0, 79.4, 0);
    downStair(M_S1, 0x6a5a48);
    BX(M_S1.x0, M_S1.x1, 0, 1.1, 72.95, 73.15, 0xc9a050); VOL(M_S1.x0, M_S1.x1, 72.95, 73.15, 0, 1.1);
    mSign('OLD SCHOOL GYM', 3.0, 82.5, 4.9, z1 + 0.04, 0, -1);
  }
  // 南のプレートの中:会員ラウンジと、めずらしいアイテムが出る光る台
  { const z1 = D.B[1] - 0.3;
    for (const [x, z] of [[73.6, 93.2], [73.6, 97.0]]) { cyl('gym', 1.0, 1.25, 1.2, x, 0.6, z, 0xc9a050, 20); cyl('glow', 0.9, 0.9, 0.04, x, 1.22, z, 0xffe9a0, 20); VOL(x - 1.0, x + 1.0, z - 1.0, z + 1.0, 0, 1.2); radarAdd(x - 1.0, x + 1.0, z - 1.0, z + 1.0, 0); cyl('glow', 0.5, 0.5, 0.04, x, 6.2, z, 0xfff3dc, 14); }
    mSign('RARE ITEM', 3.0, 71.9 + 0.2, 4.6, 95.1, 1, 0);
    lSofa(80.6, 84.2, 92.4, 94.6, 0, 'e', 0x8a3a2a); lSofa(80.6, 84.2, 95.6, 97.8, 0, 'e', 0x8a3a2a); roundTable(78.6, 95.1, 0, 0.8);
    mSign('RESTROOM', 2.8, 82, 4.8, z1 - 0.05, 0, -1);
  }
  M_SECRET.push({ x: 73.6, z: 93.2, y: 1.2, type: 'rocket', t: 3 }, { x: 73.6, z: 97.0, y: 1.2, type: 'tequila', t: 3 });
  mSign('MUSCLES BEACH', 6, D.cx, D.cy + D.r + 0.8, D.A[0] - 0.4, 0, -1);
  mSign('MUSCLES BEACH', 6, D.cx, D.cy + D.r + 0.8, D.B[1] + 0.4, 0, 1);
  BX(D.cx - 3, D.cx + 3, D.cy + D.r - 0.2, D.cy + D.r + 0.3, D.A[0] - 0.5, D.A[0] - 0.3, MB_IRON); BX(D.cx - 3, D.cx + 3, D.cy + D.r - 0.2, D.cy + D.r + 0.3, D.B[1] + 0.3, D.B[1] + 0.5, MB_IRON);
}

// ---------------- 地下の古い練習場(1930〜50年代の雰囲気) ----------------
{
  const B = M_BASE, Y = MBASE, H = -0.5;
  floorT('mOldW', B.x0, B.z0, B.x1, B.z1, Y + 0.01, 4);
  BX(B.x0, B.x1, H, 0, B.z0, B.z1, 0x2a2018);
  for (let z = B.z0 + 2; z < B.z1; z += 4) BX(B.x0, B.x1, H - 0.45, H, z - 0.3, z + 0.3, 0x4a3a2a);
  for (const [x0, x1, z0, z1] of [[B.x0 - 0.4, B.x0, B.z0, B.z1], [B.x1, B.x1 + 0.4, B.z0, B.z1], [B.x0, B.x1, B.z0 - 0.4, B.z0], [B.x0, B.x1, B.z1, B.z1 + 0.4]]) { BX(x0, x1, Y, H, z0, z1, 0x6a3b2c); VOL(x0, x1, z0, z1, Y, H); radarAdd(x0, x1, z0, z1, Y); }
  quad('mBrick', B.x0 + 0.02, (Y + H) / 2, (B.z0 + B.z1) / 2, 1, 0, B.z1 - B.z0, H - Y, [0, 0, (B.z1 - B.z0) / 5, (H - Y) / 5]);
  quad('mBrick', B.x1 - 0.02, (Y + H) / 2, (B.z0 + B.z1) / 2, -1, 0, B.z1 - B.z0, H - Y, [0, 0, (B.z1 - B.z0) / 5, (H - Y) / 5]);
  quad('mPoster', B.x1 - 0.05, Y + 3.0, 78, -1, 0, 8, 4, null); quad('mPoster', B.x0 + 0.05, Y + 3.0, 72, 1, 0, 8, 4, null);
  mSign('OLD SCHOOL GYM', 4.2, B.x1 - 0.06, Y + 5.0, 84, -1, 0);
  // はだか電球
  for (let z = B.z0 + 4; z < B.z1; z += 7) { rodW([78, H, z], [78, H - 0.8, z], 0.02, 0x111111); const g = new THREE.SphereGeometry(0.22, 8, 6); g.translate(78, H - 1.0, z); bag('glow', colorize(g, 0xffd890)); }
  // 昔の道具:丸いプレートのバーベル、木のベンチ、インディアンクラブ、古いダンベル、ロープ
  const globe = (x, z, y, ax = 'x') => { const L = 2.6; rodW(ax === 'x' ? [x - L / 2, y, z] : [x, y, z - L / 2], ax === 'x' ? [x + L / 2, y, z] : [x, y, z + L / 2], 0.05, 0x5a5c62); for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(0.42, 10, 8); g.translate(ax === 'x' ? x + s * L / 2 : x, y, ax === 'x' ? z : z + s * L / 2); bag('gym', colorize(g, 0x1c1d20)); } };
  for (const z of [74, 80.4]) { BX(72, 74.4, Y, Y + 0.8, z - 2.2, z + 2.2, 0x6a4a30); VOL(72, 74.4, z - 2.2, z + 2.2, Y, Y + 0.8); for (const dz of [-1.6, 1.6]) { BX(71.8, 74.6, Y, Y + 2.2, z + dz - 0.1, z + dz + 0.1, 0x3a2a1c); } globe(73.2, z, Y + 2.0, 'x'); }
  for (let z = 85; z < 101; z += 2.4) globe(85, z, Y + 0.45, 'x');
  VOL(83.6, 86, 84, 101.5, Y, Y + 0.9);
  for (let z = 58; z < 70; z += 1.2) { cyl('gym', 0.12, 0.06, 1.6, 85.3, Y + 0.8, z, 0xe8d6a8, 8); cyl('gym', 0.16, 0.16, 0.2, 85.3, Y + 1.65, z, 0xb3242a, 8); }
  VOL(84.8, 86, 57.5, 70.5, Y, Y + 1.8);
  for (const z of [64, 72]) { rodW([79, H, z], [79, Y + 0.2, z], 0.08, 0xc9b48a); }
  for (let z = 84; z < 96; z += 3.0) { const g = new THREE.CylinderGeometry(0.7, 0.7, 1.4, 12); g.translate(78.5, Y + 0.7, z); bag('gym', colorize(g, 0x5a3a24)); VOL(77.8, 79.2, z - 0.7, z + 0.7, Y, Y + 1.4); }   // 木のたる
  BX(72, 77, Y, Y + 4.5, 86, 87, 0x5a4330); for (let z = 86; z < 87; z++) for (const y of [1.2, 2.6, 4.0]) BX(72, 77, Y + y - 0.08, Y + y, 85.9, 87.1, 0x3a2a1c); VOL(72, 77, 86, 87, Y, Y + 4.5);
  M_SECRET.push({ x: 79, z: 80, y: Y, type: 'tequila', t: 3 }, { x: 79, z: 66, y: Y, type: 'rocket', t: 5 }, { x: 74, z: 89, y: Y, type: 'champagne', t: 8 });
}

// ---------------- 駐車場とマッスルカー(北) ----------------
{
  for (let x = 54; x <= 84; x += 5) BX(x - 0.07, x + 0.07, 0, 0.015, 3, 12, 0xf2efe6);
  BX(52, 86, 0, 0.6, 0, 0.8, 0xb9b4a6); VOL(52, 86, -0.6, 0.8, 0, 0.6);
  muscleCar(56.5, 7.5, 0, 0xe8302a); muscleCar(66.5, 7.5, 0, 0x1f3a8a, 0xffffff); muscleCar(76.5, 7.5, Math.PI, 0xf2b81a, 0x111214); muscleCar(81.5, 7.5, 0, 0x111214, 0xe8302a);
  mSign('PARKING', 3.2, 69, 3.2, 0.82, 0, 1);
  for (const x of [52.6, 85.4]) palm(x, 15.5, 15, 0.07, x);
}

// ---------------- 遊歩道(屋台・ベンチ・ヤシ) ----------------
{
  for (const z of [2.6, 107.4]) { rodW([88.6, 0, z], [88.6, 4.4, z], 0.07, 0x2a2c31); mSign('OCEAN FRONT WALK', 4.4, 88.6, 4.7, z, 0, 1); mSign('OCEAN FRONT WALK', 4.4, 88.6, 4.7, z - 0.02, 0, -1); }
  kiosk(93, 12, 'TACOS', 0xe8a03a, -1); kiosk(93, 60, 'LEMONADE', 0xf2e05a, -1); kiosk(93, 96, 'HOT DOGS', 0xd8402a, -1);
  muscleCar(92.6, 87.6, 0, 0x3a8a5a, 0xf2efe6);   // 遊歩道に置いてある車
  for (const z of [4, 24, 48, 72, 84, 104]) palm(88.2, z, 14 + (z % 3), 0.07, z * 0.3);
  for (const z of [38, 52, 88]) { BX(97.6, 99.2, 0, 0.7, z - 1.8, z + 1.8, 0x8f673f); BX(98.9, 99.2, 0.7, 1.6, z - 1.8, z + 1.8, 0x8f673f); VOL(97.6, 99.2, z - 1.8, z + 1.8, 0, 0.8); }
}

// ---------------- マッスルズビーチの建物(遊歩道の東。ビーチ側の1階の部屋と、2階のベランダ) ----------------
const M_BLD = { x0: 100, x1: 120, z0: 3, z1: 107, fh: 6.6 };
const M_STN = { x0: 91.4, x1: 94.6, za: 18, zb: 29 }, M_STS = { x0: 91.4, x1: 94.6, za: 81, zb: 70 };   // ベランダへ上がる外の階段(za:地面 → zb:2階)
const M_ADOORS = [];
// ガラスの自動ドア(x=一定の壁。近くに人が来ると左右にすべって開く)
function mAutoDoorZ(x, z0, z1, h = 4.4) {
  const m = (z0 + z1) / 2, dh = 3.9;
  BX(x - 0.22, x + 0.22, dh, h, z0, z1, 0x16171a); BX(x - 0.4, x - 0.22, 3.6, dh, m - 0.35, m + 0.35, 0x16171a);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 0.24), new THREE.MeshBasicMaterial({ color: 0xff4a3a })); lamp.position.set(x - 0.41, 3.68, m); scene.add(lamp);
  for (const z of [z0, z1]) BX(x - 0.12, x + 0.12, 0, dh, z - 0.08, z + 0.08, 0x16171a);
  BX(x - 1.8, x - 0.25, 0.005, 0.03, z0 - 0.3, z1 + 0.3, 0x1a1b1e); BX(x + 0.25, x + 1.8, 0.005, 0.03, z0 - 0.3, z1 + 0.3, 0x1a1b1e);
  const glass = new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.25, depthWrite: false }), fr = toon(0x16171a), bar = toon(0xd9dde3);
  const leaf = (a, b) => {
    const g = new THREE.Group(), w = b - a;
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.05, dh - 0.1, w - 0.1), glass); gl.position.y = dh / 2; g.add(gl);
    for (const [bw, bh, bz, by] of [[w, 0.08, 0, 0.04], [w, 0.08, 0, dh - 0.04], [0.08, dh, -w / 2 + 0.04, dh / 2], [0.08, dh, w / 2 - 0.04, dh / 2]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.09, bh, bw), fr); f.position.set(0, by, bz); g.add(f); }
    const hb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, w - 0.2), bar); hb.position.set(0, 1.55, 0); g.add(hb);
    g.position.set(x - 0.05, 0, (a + b) / 2); scene.add(g); return g;
  };
  const D = { x, z0, z1, m, k: 0, hold: 0, lamp, l: leaf(z0 + 0.08, m), r: leaf(m, z1 - 0.08) };
  D.lz = D.l.position.z; D.rz = D.r.position.z;
  addVol(x - 0.2, x + 0.2, z0, z1, () => (D.k > 0.7 ? -99 : dh), 0, 'sdoor'); VOL(x - 0.2, x + 0.2, z0, z1, dh, h);
  M_ADOORS.push(D); return D;
}
// 上がる階段(z 方向。za で地面、zb で y1)
function upStairZ(S, y1) {
  const n = 18, len = S.zb - S.za, d = len / n;
  for (let i = 0; i < n; i++) { const z = S.za + d * (i + 0.5), h = y1 * (i + 1) / n; BX(S.x0, S.x1, h - 0.3, h, Math.min(z - d / 2, z + d / 2), Math.max(z - d / 2, z + d / 2), i % 2 ? 0xd9d3c4 : 0xcfc8b8); }
  BX(S.x0 + 0.2, S.x1 - 0.2, 0, 0.2, Math.min(S.za, S.zb), Math.max(S.za, S.zb), 0xb9b4a6);
  for (const x of [S.x0 - 0.06, S.x1 + 0.06]) { rodW([x, 1.1, S.za], [x, y1 + 1.1, S.zb], 0.06, 0x2a2c31); for (let i = 0; i <= 4; i++) { const z = S.za + len * i / 4, y = y1 * i / 4; rodW([x, y, z], [x, y + 1.1, z], 0.05, 0x2a2c31); } }
  addVol(S.x0, S.x1, Math.min(S.za, S.zb), Math.max(S.za, S.zb), (x, z) => y1 * clamp((z - S.za) / len, 0, 1), 0, 'stair');
}
{
  const B = M_BLD, FH = B.fh, TOP = 14.5, WC = 0xf2efe6, CH = FH - 0.4;
  // ----- 外壁:ビーチ側(西)は入口の自動ドアと大きな窓(低い段をまたいで入れる) -----
  const winN = [[6, 11], [14, 19], [22, 27], [30, 35], [38, 43]], winS = [[67, 72], [75, 80], [83, 88], [91, 96], [99, 104]];
  wallZ(B.x0, B.z0, B.z1, 0, CH, [...winN, ...winS].map(([a, b]) => [a, b, 4.8]).concat([[52, 58, 4.4], [47, 51.6, 4.6], [58.4, 63, 4.6]]), 0.4, WC);
  for (const [a, b] of [...winN, ...winS]) { BX(B.x0 - 0.3, B.x0 + 0.3, 0, 0.3, a, b, 0xd9d3c4); VOL(B.x0 - 0.3, B.x0 + 0.3, a, b, 0, 0.3); BX(B.x0 - 0.25, B.x0 + 0.25, 4.7, 4.9, a, b, 0x2a2b30); for (const z of [a, b]) BX(B.x0 - 0.25, B.x0 + 0.25, 0, 4.9, z - 0.1, z + 0.1, 0x2a2b30); }
  for (const [a, b] of [[47, 51.6], [58.4, 63]]) { BX(B.x0 - 0.04, B.x0 + 0.04, 0, 4.6, a, b, 0xbfe6ff, 'glassWall'); BX(B.x0 - 0.12, B.x0 + 0.12, 4.5, 4.6, a, b, 0x16171a); VOL(B.x0 - 0.2, B.x0 + 0.2, a, b, 0, 4.6); }
  mAutoDoorZ(B.x0, 52, 58);
  // 2階(入れない):窓とベランダ、大きな看板
  BX(B.x0 - 0.2, B.x1, CH, TOP, B.z0, B.z1, WC); VOL(B.x0 - 0.2, B.x1, B.z0, B.z1, CH, TOP); radarAdd(B.x0, B.x1, B.z0, B.z1, FH);
  for (let z = B.z0 + 4; z < B.z1 - 3; z += 8) { BX(B.x0 - 0.26, B.x0 - 0.2, FH + 1.0, FH + 4.4, z, z + 5, 0x2a3646); BX(B.x0 - 0.3, B.x0 - 0.2, FH + 0.95, FH + 1.05, z - 0.1, z + 5.1, 0x2a2b30); }
  quad('mArch', B.x0 - 0.3, TOP - 2.3, 55, -1, 0, 16, 4, null);
  BX(B.x0, B.x1, TOP, TOP + 0.3, B.z0, B.z1, 0xcfcac0); BX(B.x0 - 0.4, B.x0 + 0.6, TOP, TOP + 0.9, B.z0, B.z1, 0xe8c547); BX(B.x0 - 0.5, B.x0 - 0.3, CH - 0.6, CH, B.z0, B.z1, 0xe8c547);
  wallZ(B.x1, B.z0, B.z1, 0, TOP, [], 0.4, WC); wallX(B.z0, B.x0, B.x1, 0, TOP, [], 0.4, WC); wallX(B.z1, B.x0, B.x1, 0, TOP, [], 0.4, WC);
  BX(B.x0, B.x1, CH - 0.05, CH, B.z0, B.z1, 0xe8e6df); VOL(B.x0, B.x1, B.z0, B.z1, CH - 0.3, CH, 'ceil');
  // ----- 中の仕切り:北のジム/真ん中のロビー(奥にロッカーとトイレ)/南のジムとストレッチ -----
  wallX(46, B.x0, B.x1, 0, CH, [[105, 109, 4.2]], 0.3, WC); wallX(64, B.x0, B.x1, 0, CH, [[105, 109, 4.2]], 0.3, WC);
  wallZ(110, 46, 64, 0, CH, [[47.5, 50.5, 4.2], [59.5, 62.5, 4.2]], 0.3, WC); wallX(55, 110, B.x1, 0, CH, [], 0.3, WC);
  floorT('mRub', B.x0 + 0.2, B.z0 + 0.2, B.x1 - 0.2, 46, 0.02, 3); floorT('mTile', B.x0 + 0.2, 46, 110, 64, 0.02, 2.5);
  floorT('mWood', 110, 46, B.x1 - 0.2, 55, 0.02, 3); floorT('mTile', 110, 55, B.x1 - 0.2, 64, 0.02, 2);
  floorT('mRub', B.x0 + 0.2, 64, B.x1 - 0.2, 91, 0.02, 3); floorT('mWood', B.x0 + 0.2, 91, B.x1 - 0.2, B.z1 - 0.2, 0.02, 3);
  for (let x = 104; x < 120; x += 6) for (let z = B.z0 + 5; z < B.z1; z += 8) cyl('glow', 0.35, 0.35, 0.03, x, CH - 0.07, z, 0xfff3dc, 10);
  // 北の部屋:フリーウエイト
  mSign('FREE WEIGHTS', 4.2, 119.75, 5.0, 24, -1, 0); mirrorZ(B.x1, 6, 20, 0.3, 4.6, -1); mirrorZ(B.x1, 30, 44, 0.3, 4.6, -1);
  dumbbellRack(104, 117, 4.6, 0);
  powerRack(116.5, 13, 0); powerRack(116.5, 25, 0); powerRack(116.5, 37, 0);
  benchPress(110, 13, 0); benchPress(110, 21, 0, true); smith(110, 31, 0); benchPress(110, 39, 0);
  for (const z of [18, 26, 34]) adjBench(104.8, z, 0, z % 4 ? 1 : 0);
  dumbbellRack(111, 118, 44.6, 0, true);
  // ロビー:受付・看板・ソファ
  BX(106.6, 108.4, 0, 2.2, 51, 59, 0x2a2b2e); BX(106.5, 108.5, 2.2, 2.35, 50.9, 59.1, 0xf2efe6); VOL(106.6, 108.4, 51, 59, 0, 2.35); radarAdd(106.6, 108.4, 51, 59, 0);
  quad('gScreen', 106.55, 2.75, 55, -1, 0, 0.9, 0.55, null);
  quad('mArch', 109.82, 4.5, 55, -1, 0, 6.4, 1.6, null);
  wSofa(100.6, 102.8, 47.2, 50.8, 0, 'w'); wSofa(100.6, 102.8, 59.2, 62.8, 0, 'w'); planterBox(105, 47.2, 0, 0.7); planterBox(105, 62.8, 0, 0.7);
  mSign('LOCKER ROOM', 2.6, 109.82, 4.9, 49, -1, 0); mSign('TOILET', 2.2, 109.82, 4.9, 61, -1, 0);
  mSign('FREE WEIGHTS', 3.0, 107, 4.9, 46.18, 0, 1); mSign('MACHINES', 3.0, 107, 4.9, 63.82, 0, -1);
  // ロッカールーム
  BX(118.6, 119.8, 0, 4.4, 46.5, 54.5, 0x2b2c2f); quad('mLock', 118.58, 2.2, 50.5, -1, 0, 8, 4.4, [0, 0, 8 / 2.4, 4.4 / 2.4]); VOL(118.6, 119.8, 46.5, 54.5, 0, 4.4); radarAdd(118.6, 119.8, 46.5, 54.5, 0);
  BX(113, 117, 0, 0.7, 50.4, 51.2, 0x8f673f); VOL(113, 117, 50.4, 51.2, 0, 0.75);
  // トイレ
  toiletStall(113.2, 116.5, 55.2, 58.6, 0); toiletStall(116.6, 119.8, 55.2, 58.6, 0); sinkRow('x', 63.8, 112, 118, 0, 2, -1);
  // 南の部屋:マシン
  [['chest', 69], ['shoulder', 75], ['legext', 81], ['legcurl', 87]].forEach(([k, z]) => selectorized(k, 106, z, 0, 0));
  [['pecfly', 69], ['latpull', 75], ['row', 81], ['abd', 87]].forEach(([k, z]) => selectorized(k, 112.5, z, 0, 0));
  plateLoaded('legpress', 117.6, 70, 0, 0); plateLoaded('hack', 117.6, 78.5, 0, 0); plateLoaded('beltsquat', 117.6, 87, 0, 0);
  mSign('MACHINES', 3.4, 119.75, 5.0, 78, -1, 0);
  // ストレッチエリア(南の奥):マット・ストレッチポール・バランスボール・鏡
  mSign('STRETCH AREA', 4.2, 119.75, 5.0, 99, -1, 0); mirrorZ(B.x1, 93, 105, 0.3, 4.6, -1);
  for (let x = 104; x < 117; x += 3.4) for (const z of [95, 101]) { BX(x, x + 2.6, 0.02, 0.07, z - 2.2, z + 2.2, [0x2f6fd8, 0x6b2fb3, 0x2fa04a][((x + z) | 0) % 3]); }
  for (let z = 93; z < 105; z += 1.5) { const g = new THREE.CylinderGeometry(0.3, 0.3, 1.8, 10); g.rotateZ(Math.PI / 2); g.translate(118.4, 0.32, z); bag('gym', colorize(g, [0x2f6fd8, 0x111214, 0xe8463a][((z * 2) | 0) % 3])); }
  VOL(117.4, 119.4, 92.6, 105, 0, 0.7);
  for (const [x, z, c] of [[103, 93, 0xe8463a], [103, 104.5, 0x2f6fd8]]) { const g = new THREE.SphereGeometry(1.1, 14, 10); g.translate(x, 1.1, z); bag('gym', colorize(g, c)); VOL(x - 0.9, x + 0.9, z - 0.9, z + 0.9, 0, 2.2); }
  // ----- 2階のベランダ(ビーチ側に張り出す。ここから砂浜の方へ投げられる) -----
  BX(95, B.x0, FH - 0.4, FH, B.z0, B.z1, 0xd9d3c4); addVol(95, B.x0 + 0.2, B.z0, B.z1, FH, FH - 0.4, 'deck'); radarAdd(95, B.x0, B.z0, B.z1, FH);
  floorT('mWood', 95, B.z0, 99.8, B.z1, FH + 0.012, 3);
  for (let z = B.z0 + 0.5; z < B.z1; z += 10.4) { BX(95.1, 95.7, 0, FH - 0.4, z - 0.3, z + 0.3, WC); VOL(95.1, 95.7, z - 0.3, z + 0.3, 0, FH - 0.4); radarAdd(95.1, 95.7, z - 0.3, z + 0.3, 0); }
  for (let z = B.z0 + 5; z < B.z1; z += 10) cyl('glow', 0.3, 0.3, 0.03, 97.5, FH - 0.43, z, 0xfff3dc, 10);
  const rail = (x0, x1, z0, z1) => { BX(x0, x1, FH + 1.0, FH + 1.12, z0, z1, 0xf2efe6); BX(x0, x1, FH, FH + 0.12, z0, z1, 0xf2efe6); const L = Math.max(x1 - x0, z1 - z0), n = Math.ceil(L / 0.5); for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; BX(x - 0.03, x + 0.03, FH, FH + 1.0, z - 0.03, z + 0.03, 0xf2efe6); } VOL(x0, x1, z0, z1, FH, FH + 1.1); };
  rail(95.0, 95.2, B.z0, M_STN.zb); rail(95.0, 95.2, M_STN.zb + 2.6, M_STS.zb - 2.6); rail(95.0, 95.2, M_STS.zb, B.z1);
  rail(95.0, B.x0, B.z0, B.z0 + 0.2); rail(95.0, B.x0, B.z1 - 0.2, B.z1);
  mSign('MUSCLES BEACH', 5, 94.98, FH + 1.5, 55, -1, 0);
  // 外の階段(北と南)と、ベランダにつながる踊り場
  for (const [S, lz0, lz1] of [[M_STN, M_STN.zb, M_STN.zb + 2.6], [M_STS, M_STS.zb - 2.6, M_STS.zb]]) {
    upStairZ(S, FH);
    BX(S.x0, 95.1, FH - 0.4, FH, lz0, lz1, 0xd9d3c4); addVol(S.x0, 95.1, lz0, lz1, FH, FH - 0.4, 'deck'); floorT('mWood', S.x0, lz0, 95.1, lz1, FH + 0.012, 3);
    for (const [x, z] of [[S.x0 + 0.2, lz0 + 0.2], [S.x0 + 0.2, lz1 - 0.2]]) { BX(x - 0.2, x + 0.2, 0, FH - 0.4, z - 0.2, z + 0.2, WC); VOL(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 0, FH - 0.4); }
    rail(S.x0 - 0.2, S.x0, lz0, lz1); const far = S === M_STN ? lz1 : lz0; rail(S.x0, 95.1, far - 0.1, far + 0.1);
  }
}

// ---------------- 建物の南の広場(シャワー・ベンチ・ヤシ) ----------------
{
  for (const x of [56, 62]) { rodW([x, 0, 104], [x, 5, 104], 0.1, 0xc9cfd8); rodW([x, 5, 104], [x + 0.8, 5, 104], 0.06, 0xc9cfd8); cyl('gym', 0.3, 0.2, 0.15, x + 0.8, 4.9, 104, 0xc9cfd8, 10); BX(x - 1, x + 1.8, 0, 0.08, 103, 105, 0x9fb8c8); VOL(x - 0.15, x + 0.15, 103.85, 104.15, 0, 5); }
  mSign('SHOWER', 2.4, 59, 5.6, 104, 0, -1);
  for (const [x, z] of [[54, 76], [54, 96], [68.5, 106]]) palm(x, z, 15, 0.07, x + z);
  for (const z of [84, 92]) { BX(58, 64, 0, 0.7, z - 0.6, z + 0.6, 0x8f673f); VOL(58, 64, z - 0.6, z + 0.6, 0, 0.75); }
  // 南の端:金網の柵とバスケットコート(外の景色)
  floorQuad('mCourt', 52, 111, 86, 140, 0.01, null, 0x3a6aa0);
  for (const z of [116, 134]) { rodW([70, 0, z], [70, 6, z], 0.12, 0xd9dde3); BX(68.8, 71.2, 6, 7.6, z - 0.05, z + 0.05, 0xffffff); }
}

// ---------------- 砂浜:ライフガードの見張り台・体操の砂場・パラソル ----------------
{
  for (const T of M_TOWERS) {
    const { x, z } = T, y = MTOWER;
    // 脚と床
    for (const [dx, dz] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) { rodW([x + dx, 0, z + dz], [x + dx, y, z + dz], 0.16, 0xd9cfb4); VOL(x + dx - 0.2, x + dx + 0.2, z + dz - 0.2, z + dz + 0.2, 0, y); }
    rodW([x - 2.6, 0.6, z - 2.6], [x + 2.6, y - 0.4, z + 2.6], 0.07, 0xd9cfb4); rodW([x + 2.6, 0.6, z - 2.6], [x - 2.6, y - 0.4, z + 2.6], 0.07, 0xd9cfb4);
    BX(x - 3.2, x + 3.2, y - 0.3, y, z - 3.2, z + 3.2, 0xcfc4a8); addVol(x - 3.2, x + 3.2, z - 3.2, z + 3.2, y, y - 0.3, 'deck'); radarAdd(x - 3.2, x + 3.2, z - 3.2, z + 3.2, y);
    // 小屋(海の側があいている)
    BX(x - 0.8, x + 2.6, y, y + 4.0, z - 2.4, z - 2.2, T.col); BX(x - 0.8, x + 2.6, y, y + 4.0, z + 2.2, z + 2.4, T.col);
    BX(x + 2.4, x + 2.6, y, y + 4.0, z - 2.4, z - 0.9, T.col); BX(x + 2.4, x + 2.6, y, y + 4.0, z + 0.9, z + 2.4, T.col); BX(x + 2.4, x + 2.6, y + 3.0, y + 4.0, z - 0.9, z + 0.9, T.col);
    VOL(x - 0.8, x + 2.6, z - 2.4, z - 2.2, y, y + 4); VOL(x - 0.8, x + 2.6, z + 2.2, z + 2.4, y, y + 4); VOL(x + 2.4, x + 2.6, z - 2.4, z - 0.9, y, y + 4); VOL(x + 2.4, x + 2.6, z + 0.9, z + 2.4, y, y + 4);
    BX(x - 0.9, x + 2.7, y + 2.0, y + 2.25, z - 2.45, z + 2.45, T.trim);
    BX(x - 1.4, x + 3.0, y + 4.0, y + 4.35, z - 2.9, z + 2.9, 0xf2efe6); BX(x - 1.5, x + 3.1, y + 4.35, y + 4.5, z - 3.0, z + 3.0, T.trim);
    for (const s of [-1, 1]) BX(x - 3.2, x - 0.8, y, y + 1.1, z + s * 3.1 - 0.06, z + s * 3.1 + 0.06, 0xf2efe6);
    BX(x - 3.26, x - 3.14, y, y + 1.1, z - 3.1, z + 3.1, 0xf2efe6); VOL(x - 3.3, x - 3.1, z - 3.2, z + 3.2, y, y + 1.1);
    mSign('LIFEGUARD', 3.0, x - 0.82, y + 3.2, z, -1, 0);
    cyl('gym', 0.5, 0.5, 0.15, x - 2.4, y + 1.2, z - 2.0, 0xe8463a, 12);   // 浮き輪
    // 陸の側から上がる坂
    rampX(x + 11, x + 3.2, z - 1.0, z + 1.0, 0, y);
  }
  // 体操の砂場(木のふち、つり輪、ロープ、鉄棒、平行棒、うんてい)
  { const x0 = 22, x1 = 44, z0 = 70, z1 = 100;
    for (const [a, b, c, d] of [[x0, x1, z0, z0 + 0.4], [x0, x1, z1 - 0.4, z1], [x0, x0 + 0.4, z0, z1], [x1 - 0.4, x1, z0, z1]]) { BX(a, b, 0, 0.4, c, d, 0x8f673f); VOL(a, b, c, d, 0, 0.4); }
    mSign('GYMNASTICS', 4, (x0 + x1) / 2, 0.42, z0 - 0.02, 0, -1);
    const frame = (xa, xb, z, h) => { for (const x of [xa, xb]) { rodW([x, 0, z - 1.4], [x, h, z], 0.12, 0xc9cfd8); rodW([x, 0, z + 1.4], [x, h, z], 0.12, 0xc9cfd8); VOL(x - 0.2, x + 0.2, z - 1.5, z - 1.1, 0, h); VOL(x - 0.2, x + 0.2, z + 1.1, z + 1.5, 0, h); } rodW([xa, h, z], [xb, h, z], 0.1, 0xc9cfd8); };
    // つり輪(2組)
    for (const z of [76, 84]) { frame(25, 33, z, 8); for (const x of [28, 30]) { rodW([x, 8, z], [x, 4.6, z], 0.03, 0xe8d6a8); const r = new THREE.TorusGeometry(0.35, 0.06, 6, 16); r.translate(x, 4.25, z); bag('gym', colorize(r, 0x8f673f)); } }
    place(29, 0, 76, 0); trainSpot('つり輪', 'power', 0, 0); place(29, 0, 84, 0); trainSpot('つり輪', 'power', 0, 0);
    // ロープ登り
    frame(36, 42, 78, 10); for (const x of [37.5, 39, 40.5]) rodW([x, 10, 78], [x, 0.4, 78], 0.09, 0xd9c08a);
    place(39, 0, 79.6, 0); trainSpot('ロープ登り', 'range', 0, 0);
    // 鉄棒(高さちがい)
    for (const [x, h] of [[37, 5.2], [40.5, 4.0]]) { rodW([x - 1.4, 0, 88], [x - 1.4, h, 88], 0.08, 0xc9cfd8); rodW([x + 1.4, 0, 88], [x + 1.4, h, 88], 0.08, 0xc9cfd8); rodW([x - 1.4, h, 88], [x + 1.4, h, 88], 0.05, 0xd9dde3); VOL(x - 1.55, x - 1.25, 87.85, 88.15, 0, h); VOL(x + 1.25, x + 1.55, 87.85, 88.15, 0, h); }
    place(38.7, 0, 89.6, 0); trainSpot('鉄棒(けんすい)', 'range', 0, 0);
    // 平行棒
    for (const zz of [92.8, 94.0]) { rodW([25, 2.6, zz], [31, 2.6, zz], 0.06, 0x8f673f); for (const x of [25.6, 30.4]) rodW([x, 0, zz], [x, 2.6, zz], 0.08, 0xc9cfd8); }
    VOL(25.4, 30.6, 92.6, 94.2, 0, 1.0); place(28, 0, 95.6, 0); trainSpot('平行棒(ディップ)', 'power', 0, 0);
    // うんてい
    for (const x of [35, 43]) for (const z of [93, 96]) { rodW([x, 0, z], [x, 4.4, z], 0.08, 0xc9cfd8); VOL(x - 0.15, x + 0.15, z - 0.15, z + 0.15, 0, 4.4); }
    for (let x = 35; x <= 43; x += 0.8) rodW([x, 4.4, 93], [x, 4.4, 96], 0.04, 0xd9dde3);
    rodW([35, 4.4, 93], [43, 4.4, 93], 0.06, 0xc9cfd8); rodW([35, 4.4, 96], [43, 4.4, 96], 0.06, 0xc9cfd8);
    place(39, 0, 94.5, 0); trainSpot('うんてい', 'speed', 0, 0);
  }
  // パラソルとタオル(海に近い所)
  for (const [x, z, c] of [[22, 8, 0xe8463a], [24, 40, 0x2f6fd8], [21, 66, 0xf2b81a], [23, 104, 0x2fa04a], [38, 10, 0xff8ac8], [40, 40, 0x6fb8d8]]) {
    rodW([x, 0, z], [x, 4.2, z], 0.06, 0xf2efe6); const g = new THREE.ConeGeometry(2.6, 0.9, 10); g.translate(x, 4.4, z); bag('gym', colorize(g, c)); VOL(x - 0.12, x + 0.12, z - 0.12, z + 0.12, 0, 4.2);
    BX(x + 1.2, x + 2.2, 0, 0.03, z - 1.4, z + 1.4, c === 0xf2efe6 ? 0x2f6fd8 : 0xffffff);
  }
  // ----- 歩ける所のふち:はっきりした柵 -----
  // 砂浜の木の柵(海の側・北・南)
  const sandFence = (x0, z0, x1, z1, h = 1.7) => {
    const L = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / L, nz = -(x1 - x0) / L;
    for (const s of [1, -1]) quad('mSFence', (x0 + x1) / 2 + nx * 0.03 * s, h / 2, (z0 + z1) / 2 + nz * 0.03 * s, nx * s, nz * s, L, h, [0, 0, L / 2.4, 1]);
    const n = Math.max(1, Math.round(L / 2.4)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; BX(x - 0.12, x + 0.12, 0, h + 0.2, z - 0.12, z + 0.12, 0x8a6a48); }
    VOL(Math.min(x0, x1) - 0.12, Math.max(x0, x1) + 0.12, Math.min(z0, z1) - 0.12, Math.max(z0, z1) + 0.12, 0, h); radarAdd(Math.min(x0, x1) - 0.12, Math.max(x0, x1) + 0.12, Math.min(z0, z1) - 0.12, Math.max(z0, z1) + 0.12, 0);
  };
  sandFence(12.2, 1.2, 12.2, 108.8);
  for (const z of [1.2, 108.8]) { sandFence(12.2, z, 46, z); sandFence(50, z, 52, z); }
  for (const z of [30, 80]) { mSign('NO SWIMMING', 2.6, 12.36, 2.2, z, 1, 0); mSign('NO SWIMMING', 2.6, 12.04, 2.2, z, -1, 0); }
  // 自転車道:赤白のしまの車止め
  for (const z of [1.2, 108.8]) { for (const x of [46.2, 49.8]) { BX(x - 0.15, x + 0.15, 0, 1.3, z - 0.15, z + 0.15, 0xd9dde3); } for (let k = 0; k < 6; k++) BX(46.2 + k * 0.6, 46.8 + k * 0.6, 0.95, 1.2, z - 0.1, z + 0.1, k % 2 ? 0xffffff : 0xe8302a); VOL(46, 50, z - 0.2, z + 0.2, 0, 1.3); radarAdd(46, 50, z - 0.2, z + 0.2, 0); }
  // 駐車場の北:鉄の柵
  fenceRun(52, 1.0, 86, 1.0, 2.6);
  // 遊歩道とベランダの下と建物の横:鉄の仮設の柵(北と南)
  const barrier = (x0, x1, z) => { for (let x = x0; x < x1 - 0.1; x += 2.4) { const xb = Math.min(x + 2.3, x1); BX(x, xb, 1.0, 1.1, z - 0.04, z + 0.04, 0xb9bfc8); BX(x, xb, 0.25, 0.32, z - 0.04, z + 0.04, 0xb9bfc8); for (let xx = x + 0.2; xx < xb; xx += 0.3) BX(xx - 0.02, xx + 0.02, 0.3, 1.0, z - 0.02, z + 0.02, 0xb9bfc8); for (const xe of [x + 0.1, xb - 0.1]) { BX(xe - 0.04, xe + 0.04, 0, 1.1, z - 0.04, z + 0.04, 0x8a9098); BX(xe - 0.04, xe + 0.04, 0.02, 0.06, z - 0.4, z + 0.4, 0x8a9098); } } VOL(x0, x1, z - 0.15, z + 0.15, 0, 1.2); radarAdd(x0, x1, z - 0.15, z + 0.15, 0); };
  barrier(86, 120, 1.2); barrier(86, 120, 108.8);
  // 南:金網(コートとの境目)
  quad('mChain', 69, 3, 109.2, 0, -1, 34, 6, [0, 0, 34 / 2, 6 / 2]); quad('mChain', 69, 3, 109.2, 0, 1, 34, 6, [0, 0, 34 / 2, 6 / 2]);
  for (let x = 52; x <= 86; x += 4.25) rodW([x, 0, 109.2], [x, 6, 109.2], 0.06, 0x8a9098);
  rodW([52, 6, 109.2], [86, 6, 109.2], 0.05, 0x8a9098); VOL(52, 86, 109.0, 109.4, 0, 6); radarAdd(52, 86, 109.0, 109.4, 0);
  // ----- 歩ける所の外:ビーチらしい景色 -----
  // 北と南の砂浜:ビーチバレーのコート、パラソル、タオル、サーフボード、ヤシ
  const vball = (x, z) => { for (const [a, b] of [[x - 6, x + 6]]) { BX(a, b, 0, 0.02, z - 0.06, z + 0.06, 0x2f6fd8); BX(a, b, 0, 0.02, z - 12, z - 11.88, 0x2f6fd8); BX(a, b, 0, 0.02, z + 11.88, z + 12, 0x2f6fd8); } BX(x - 6, x - 5.88, 0, 0.02, z - 12, z + 12, 0x2f6fd8); BX(x + 5.88, x + 6, 0, 0.02, z - 12, z + 12, 0x2f6fd8);
    for (const xx of [x - 6.6, x + 6.6]) rodW([xx, 0, z], [xx, 4.6, z], 0.08, 0xd9dde3); BX(x - 6.6, x + 6.6, 3.6, 4.4, z - 0.02, z + 0.02, 0x111214); BX(x - 6.6, x + 6.6, 4.35, 4.45, z - 0.04, z + 0.04, 0xffffff); };
  vball(30, -16); vball(30, 128);
  const umb = (x, z, c) => { rodW([x, 0, z], [x, 4.2, z], 0.06, 0xf2efe6); const g = new THREE.ConeGeometry(2.6, 0.9, 10); g.translate(x, 4.4, z); bag('gym', colorize(g, c)); BX(x + 1.2, x + 2.2, 0, 0.03, z - 1.4, z + 1.4, 0xffffff); };
  [[20, -6, 0xe8463a], [40, -8, 0x2f6fd8], [22, -34, 0xf2b81a], [42, -40, 0x2fa04a], [18, 116, 0xff8ac8], [42, 118, 0xe8463a], [24, 140, 0x6fb8d8], [44, 146, 0xf2b81a]].forEach(([x, z, c]) => umb(x, z, c));
  for (const [x, z, c] of [[16, -24, 0xf2b81a], [17, -25.5, 0x2f6fd8], [16, 136, 0xe8463a]]) { const g = new THREE.CapsuleGeometry(0.5, 5.2, 4, 8); g.scale(1, 1, 0.25); g.rotateZ(0.15); g.translate(x, 2.6, z); bag('gym', colorize(g, c)); }
  for (const [x, z] of [[51, -12], [51, -34], [51, -58], [51, 122], [51, 146], [88, -10], [88, -32], [88, 122], [88, 144]]) palm(x, z, 15 + (Math.abs(z) % 3), 0.07, z);
  // 北の見張り台(景色)と南の見張り台
  for (const [x, z, c] of [[30, -48, 0xe8463a], [30, 152, 0x7fc6e8]]) { for (const dx of [-2, 2]) for (const dz of [-2, 2]) rodW([x + dx, 0, z + dz], [x + dx, 4.4, z + dz], 0.14, 0xd9cfb4); BX(x - 2.8, x + 2.8, 4.1, 4.4, z - 2.8, z + 2.8, 0xcfc4a8); BX(x - 0.6, x + 2.4, 4.4, 8.2, z - 2, z + 2, c); BX(x - 1.2, x + 2.9, 8.2, 8.6, z - 2.6, z + 2.6, 0xf2efe6); }
  // 海:オレンジのブイの列、ヨット、遠くの桟橋と観覧車、北の山
  for (let z = -40; z <= 150; z += 7) { const g = new THREE.SphereGeometry(0.45, 8, 6); g.translate(3, 0.1, z); bag('gym', colorize(g, 0xff8a2a)); }
  const boat = (x, z, s, c) => { const g = new THREE.BoxGeometry(2.2 * s, 0.9 * s, 7 * s); g.translate(x, 0.2 * s, z); bag('gym', colorize(g, c)); rodW([x, 0.6 * s, z], [x, 8 * s, z], 0.08 * s, 0xd9dde3); const sail = new THREE.BufferGeometry(); sail.setAttribute('position', new THREE.Float32BufferAttribute([x, 0.9 * s, z - 2.8 * s, x, 7.8 * s, z - 0.2 * s, x, 0.9 * s, z + 0.4 * s, x, 7.8 * s, z - 0.2 * s, x, 0.9 * s, z - 2.8 * s, x, 0.9 * s, z + 0.4 * s], 3)); sail.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); sail.computeVertexNormals(); bag('gym', colorize(sail, 0xffffff)); };
  boat(-30, 20, 1.2, 0xffffff); boat(-75, 70, 1.5, 0x2f6fd8); boat(-50, 125, 1.1, 0xe8463a); boat(-110, 30, 1.8, 0xffffff);
  { const PZ = -92, y = 2.6;
    BX(-70, 22, y - 0.4, y, PZ - 5, PZ + 5, 0x8f673f); for (let x = -68; x <= 20; x += 6) for (const dz of [-4.4, 4.4]) cyl('gym', 0.3, 0.3, y + 3, x, (y - 3) / 2, PZ + dz, 0x5a4330, 6);
    for (let x = -68; x <= 20; x += 2) for (const dz of [-5, 5]) BX(x - 0.06, x + 0.06, y, y + 1.1, PZ + dz - 0.06, PZ + dz + 0.06, 0xf2efe6);
    const cx = -40, cy = y + 15, R = 13;
    { const g = new THREE.TorusGeometry(R, 0.35, 6, 48); g.translate(cx, cy, PZ); bag('gym', colorize(g, 0xe8e8e8)); const g2 = new THREE.TorusGeometry(R - 1.2, 0.2, 6, 48); g2.translate(cx, cy, PZ); bag('gym', colorize(g2, 0xe8302a)); }
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; rodW([cx, cy, PZ], [cx + Math.cos(a) * R, cy + Math.sin(a) * R, PZ], 0.12, 0xd9dde3); BX(cx + Math.cos(a) * R - 0.8, cx + Math.cos(a) * R + 0.8, cy + Math.sin(a) * R - 2.2, cy + Math.sin(a) * R - 0.6, PZ - 0.8, PZ + 0.8, [0xe8302a, 0xf2b81a, 0x2f6fd8, 0x2fa04a][k % 4]); }
    for (const s of [-1, 1]) { rodW([cx + s * 6, y, PZ - 3], [cx, cy, PZ], 0.3, 0xb9bfc8); rodW([cx + s * 6, y, PZ + 3], [cx, cy, PZ], 0.3, 0xb9bfc8); }
    for (const [x, c] of [[-10, 0xf2efe6], [4, 0xe8c547]]) BX(x - 4, x + 4, y, y + 5, PZ - 3.5, PZ + 3.5, c);
  }
  for (let k = 0; k < 9; k++) { const g = new THREE.ConeGeometry(60 + (k % 3) * 25, 40 + (k % 4) * 14, 5); g.translate(-160 + k * 55, 14, -320 - (k % 2) * 40); bag('glow', colorize(g, [0x8aa6c0, 0x7d9ab6, 0x95b0c8][k % 3])); }
  for (const [x, z] of [[49.6 + 1.4, 6], [51, 36], [51, 64], [51, 100]]) palm(x, z, 16, 0.08, z);
}

// ----- 休憩所 -----
M_HOTELS.push(
  { name: 'マッスルカー(運転席で休む)', zx: MBX + 66.5, zz: 14.2, zy: 0, sign: { x: MBX + 66.5, y: 3.0, z: 12.95, ry: 0 } },
  { name: 'レモネードの屋台', zx: MBX + 89.4, zz: 60, zy: 0, sign: { x: MBX + 90.7, y: 2.4, z: 60, ry: -Math.PI / 2 } },
  { name: 'ロッカールーム', zx: MBX + 114.5, zz: 48.6, zy: 0, sign: { x: MBX + 114.5, y: 3.2, z: 46.2, ry: 0 } },
  { name: 'ストレッチエリア', zx: MBX + 110, zz: 98, zy: 0, sign: { x: MBX + 119.7, y: 3.0, z: 96, ry: -Math.PI / 2 } },
  { name: 'ビーチのシャワー', zx: MBX + 59, zz: 101.5, zy: 0, sign: { x: MBX + 59, y: 2.4, z: 104.4, ry: Math.PI } },
  { name: '地下の古いロッカー', zx: MBX + 76, zz: 74, zy: MBASE, sign: { x: MBX + 70.1, y: MBASE + 2.6, z: 74, ry: Math.PI / 2 } },
);
for (const h of M_HOTELS) { h.stage = 'beach'; h.closed = 0; h.col = 0x4fd8ff; h.nx = 0; h.nz = 1; HOTELS.push(h); buildHotelVisual(h, MBX); }
for (let i = M_T0; i < TRAINS.length; i++) { TRAINS[i].stage = 'beach'; if (TRAINS[i].col === 0xf5c400) TRAINS[i].col = 0xe8c547; }
buildTrainVisuals(TRAINS.slice(M_T0), MBX);

// ----- まとめて描く -----
{
  const LN = LABELS.length;
  LABEL_T = canvasTex(512, 64 * LN, (g) => { LABELS.forEach((t, k) => { const y = k * 64; g.fillStyle = '#e8c547'; g.fillRect(0, y, 512, 64); g.fillStyle = '#0a0a0d'; g.fillRect(4, y + 4, 504, 56); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, t, 256, y + 33, 480, 30, 'sans-serif', '800'); }); });
  for (const [name, x, y, z, nx, nz, w] of LABEL_Q) { const k = LABELS.indexOf(name); quad('gLabel', x, y, z, nx, nz, w, w / 8, [0, 1 - (k + 1) / LN + 0.001, 1, 1 - k / LN - 0.001]); }
}
flushBag('gym', toon(0xffffff, { vertexColors: true }));
flushBag('glow', new THREE.MeshBasicMaterial({ vertexColors: true }));
flushBag('glassWall', new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.22, depthWrite: false }));
{
  const qm = (map, extra = {}) => toon(0xffffff, { map, vertexColors: true, ...extra });
  flushQuads('mSand', qm(M_SAND_T)); flushQuads('mWSand', qm(M_WSAND_T)); flushQuads('mAsph', qm(M_ASPH_T)); flushQuads('mConc', qm(M_CONC_T)); flushQuads('mRub', qm(M_RUB_T)); flushQuads('mWood', qm(M_WOOD_T)); flushQuads('mOldW', qm(M_OLDW_T));
  flushQuads('mTile', qm(M_TILE_T)); flushQuads('mSFence', new THREE.MeshLambertMaterial({ map: M_SFENCE_T, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }));
  flushQuads('gMirror', new THREE.MeshBasicMaterial({ map: MIRROR_T, polygonOffset: true, polygonOffsetFactor: -1 })); flushQuads('gStack', new THREE.MeshBasicMaterial({ map: O_STACK_T }));
  flushQuads('mBrick', qm(M_BRICK_T, { polygonOffset: true, polygonOffsetFactor: -1 })); flushQuads('mCourt', toon(0xffffff, { vertexColors: true }));
  flushQuads('mLock', new THREE.MeshBasicMaterial({ map: typeof L_LOCKG_T !== 'undefined' ? L_LOCKG_T : null, color: 0x9ab4e0, polygonOffset: true, polygonOffsetFactor: -2 }));
  flushQuads('mFence', new THREE.MeshLambertMaterial({ map: M_FENCE_T, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }));
  flushQuads('mChain', new THREE.MeshBasicMaterial({ map: M_CHAIN_T, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }));
  flushQuads('mArch', new THREE.MeshBasicMaterial({ map: M_ARCH_T, polygonOffset: true, polygonOffsetFactor: -3 }));
  flushQuads('mPoster', new THREE.MeshBasicMaterial({ map: M_POSTER_T, polygonOffset: true, polygonOffsetFactor: -3 }));
  flushQuads('mSign', new THREE.MeshBasicMaterial({ map: M_SIGN_T, polygonOffset: true, polygonOffsetFactor: -3, side: THREE.DoubleSide }));
  flushQuads('gScreen', new THREE.MeshBasicMaterial({ color: 0x3a6a9a }));
  flushQuads('gLabel', new THREE.MeshBasicMaterial({ map: LABEL_T, side: THREE.DoubleSide }));
}

// =====================================================================
//  CPUの道案内(地上・地下・見張り台)
// =====================================================================
{
  const clearAt = (lx, z, y) => {
    const x = lx + MBX;
    if (Math.abs(surfaceAt(x, z, y + 0.4) - y) > 0.3) return false;
    for (const v of volsIn(x - 0.6, x + 0.6, z - 0.6, z + 0.6)) if (v.tag !== 'ceil' && inRect(x, z, v, 0.5) && topAt(v, x, z) > y + STEP && v.y0 < y + 1.9) return false;
    return true;
  };
  const clearSeg = (a, b) => { const L = Math.hypot(b.lx - a.lx, b.z - a.z), n = Math.max(2, Math.ceil(L / 0.45)); for (let k = 1; k < n; k++) if (!clearAt(a.lx + (b.lx - a.lx) * k / n, a.z + (b.z - a.z) * k / n, a.y)) return false; return true; };
  const mk = (lx, z, y) => { const n = addNode(lx, z, y); n.lx = lx; return n; };
  const floors = [[], [], []], step = 2.6;
  for (const [fi, y, xa, xb, za, zb] of [[0, 0, 13.2, 119.2, 2.4, 107.6], [1, M_BLD.fh, 95.6, 99.6, 3.6, 106.4], [2, MBASE, M_BASE.x0 + 0.8, M_BASE.x1 - 0.8, M_BASE.z0 + 0.8, M_BASE.z1 - 0.8]]) {
    const G2 = new Map();
    for (let i = 0; xa + i * step <= xb; i++) for (let j = 0; za + j * step <= zb; j++) { const x = xa + i * step, z = za + j * step; if (!clearAt(x, z, y)) continue; const n = mk(x, z, y); G2.set(i + ',' + j, n); floors[fi].push(n); }
    for (const [k, n] of G2) { const [i, j] = k.split(',').map(Number); for (const [di, dj] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const m = G2.get((i + di) + ',' + (j + dj)); if (m && clearSeg(n, m)) link(n, m); } }
  }
  const near = (list, p, maxD = 5) => list.filter((n) => n !== p && Math.hypot(n.lx - p.lx, n.z - p.z) < maxD && Math.abs(n.y - p.y) < 1 && clearSeg(p, n)).sort((a, b) => Math.hypot(a.lx - p.lx, a.z - p.z) - Math.hypot(b.lx - p.lx, b.z - p.z)).slice(0, 3);
  for (let i = M_T0; i < TRAINS.length; i++) { const t = TRAINS[i], lx = t.zx - MBX; if (!clearAt(lx, t.zz, t.zy)) continue; const fi = mFl(t.zy + 0.5); const n = mk(lx, t.zz, t.zy); const ms = near(floors[fi], n, 4.5); floors[fi].push(n); for (const m of ms) link(n, m); }
  // 入口・扉
  const doors = [[86, 44, 'x'], [52, 29, 'x'], [77.5, 70, 'z'], [78, 72, 'z'], [78, 82, 'z', 0, 1.0], [78, 90, 'z', 0, 1.0], [78, 100, 'z'], [100, 55, 'x'], [100, 8.5, 'x'], [100, 24.5, 'x'], [100, 40.5, 'x'], [100, 69.5, 'x'], [100, 85.5, 'x'], [100, 101.5, 'x'], [107, 46, 'z'], [107, 64, 'z'], [110, 49, 'x'], [110, 61, 'x']];
  for (const [x, z, ax, y = 0, o = 1.4] of doors) {
    const a = ax === 'z' ? [x, z - o] : [x - o, z], b = ax === 'z' ? [x, z + o] : [x + o, z];
    const fl = floors[mFl(y + 0.5)]; const na = mk(a[0], a[1], y), nb = mk(b[0], b[1], y); link(na, nb);
    for (const m of near(fl, na)) link(na, m); for (const m of near(fl, nb)) link(nb, m); fl.push(na, nb);
  }
  // 地下への階段・見張り台の坂
  for (const S of [M_S1, M_S2]) {
    const c = (S.x0 + S.x1) / 2, dz = Math.sign(S.zb - S.zt), nt = mk(c, S.zt - dz * 1.2, 0), nm = mk(c, (S.zt + S.zb) / 2, MBASE / 2), nb = mk(c, S.zb + dz * 1.3, MBASE);
    link(nt, nm); link(nm, nb); floors[0].push(nt); floors[2].push(nb);
    for (const m of near(floors[0], nt)) link(nt, m); for (const m of near(floors[2], nb)) link(nb, m);
  }
  for (const S of [M_STN, M_STS]) {
    const c = (S.x0 + S.x1) / 2, dz = Math.sign(S.zb - S.za), nb = mk(c, S.za - dz * 1.4, 0), nm = mk(c, (S.za + S.zb) / 2, M_BLD.fh / 2), nt = mk(c, S.zb + dz * 1.3, M_BLD.fh), nt2 = mk(96.6, S.zb + dz * 1.3, M_BLD.fh);
    link(nb, nm); link(nm, nt); link(nt, nt2); floors[0].push(nb); floors[1].push(nt, nt2);
    for (const m of near(floors[0], nb)) link(nb, m); for (const m of near(floors[1], nt2)) link(nt2, m);
  }
  for (const T of M_TOWERS) {
    const nb = mk(T.x + 12.4, T.z, 0), nm = mk(T.x + 7, T.z, MTOWER * 0.5), nt = mk(T.x + 1.6, T.z, MTOWER), nt2 = mk(T.x - 2, T.z, MTOWER);
    link(nb, nm); link(nm, nt); link(nt, nt2); floors[0].push(nb); floors[1].push(nt, nt2);
    for (const m of near(floors[0], nb)) link(nb, m);
  }
  const mine = new Set([...floors[0], ...floors[1], ...floors[2]]);
  const start = floors[0].find((n) => Math.abs(n.lx - 92) < 3 && Math.abs(n.z - 44) < 3) || floors[0][0];
  const seen = new Set([start]), q = [start]; while (q.length) for (const v of q.pop().n) if (!seen.has(v)) { seen.add(v); q.push(v); }
  for (let i = NODES.length - 1; i >= 0; i--) { const n = NODES[i]; if (mine.has(n) && !seen.has(n)) { for (const v of n.n) v.n = v.n.filter((u) => u !== n); NODES.splice(i, 1); } }
  M_LIVE.push(...seen);
}
Object.assign(COLOR, M_COLOR_SAVE); BUMP.splice(0, 4, ...M_BUMP_SAVE);
VOX = 0; RADAR = { r: G2R, fl: floorOf };
endStage();

function beachPoint(area) {
  const list = area === 'pen' ? M_LIVE.filter((n) => n.y > -1 && n.y < 1 && inRect(n.x - MBX, n.z, M_PEN)) : area === 'lobby' ? M_LIVE.filter((n) => n.y > -1 && n.y < 1 && n.x - MBX > 87 && n.x - MBX < 97 && n.z > 20 && n.z < 50) : M_LIVE.filter((n) => n.y > -1);
  const n = list[(Math.random() * list.length) | 0] || M_LIVE[0];
  return { x: n.x + rand(-0.4, 0.4), z: n.z + rand(-0.4, 0.4), y: n.y };
}
const M_SPAWNS = (() => {
  const pick = (y, pts) => pts.map(([x, z]) => { const c = M_LIVE.filter((n) => Math.abs(n.y - y) < 1).sort((a, b) => Math.hypot(a.x - MBX - x, a.z - z) - Math.hypot(b.x - MBX - x, b.z - z))[0]; return { x: c.x, z: c.z, y: c.y, yaw: Math.atan2(MBX + 66 - c.x, 50 - c.z) }; });
  return pick(0, [[69, 46], [30, 40], [93, 24], [60, 88], [70, 14], [36, 86], [93, 80], [24, 14], [57, 62], [16, 100]]);
})();
let M_BAL_HINT = false, M_LASTT = 0, M_TOWER_HINT = false, M_BASE_HINT = false, M_SECRET_T = 0, M_FOAM = null;
function updateBeach(dt, t, ev) {
  G_DIMMER.k = lerp(G_DIMMER.k, 0, Math.min(1, dt * 2));
  const play = typeof G !== 'undefined' && G.mode === 'play' && G.fighters && G.fighters.length;
  if (t < M_LASTT - 1) { M_TOWER_HINT = false; M_BASE_HINT = false; M_BAL_HINT = false; M_SECRET_T = 0; } M_LASTT = t;
  // 建物の自動ドア:近く(内側・外側)に人がいると開く
  for (const D of M_ADOORS) {
    let near = false;
    if (play) for (const f of G.fighters) { if (!f.alive || f.hidden || Math.abs(f.pos.y) > 1.5) continue; if (Math.abs(f.pos.x - MBX - D.x) < 2.6 && Math.abs(f.pos.z - D.m) < 2.6) near = true; }
    D.hold = near ? 1.0 : D.hold - dt; D.k = clamp(D.k + (D.hold > 0 ? 1 : -1) * dt * 2.5, 0, 1);
    const o = D.k * ((D.z1 - D.z0) / 2 - 0.15); D.l.position.z = D.lz - o; D.r.position.z = D.rz + o;
    D.lamp.material.color.set(D.k > 0 ? 0x5cff8a : 0xff4a3a);
  }
  if (!play) return;
  const me = G.me;
  if (me && me.alive) {
    if (!M_BAL_HINT && me.pos.y > M_BLD.fh - 0.5 && me.pos.x - MBX > 94) { M_BAL_HINT = true; banner('🏢 2階のベランダ<small>ここから砂浜の方まで投げられる(射程アップ)</small>', 2.2); SFX.beep(760); }
    if (!M_TOWER_HINT && me.pos.y > MTOWER - 0.5 && me.pos.y < MTOWER + 1.5) { M_TOWER_HINT = true; banner('🏖️ ライフガードの見張り台<small>遠くまで見渡せる/ここから投げると遠くまで届く</small>', 2.2); SFX.beep(720); }
    if (!M_BASE_HINT && me.pos.y < MBASE + 1) { M_BASE_HINT = true; banner('🏚️ 地下の古い練習場<small>昔のボディビルダーの道具。めずらしい物が落ちていることも</small>', 2.2); SFX.beep(520); }
  }
  if (typeof NET !== 'undefined' && NET.role === 'guest') return;
  // 地下にときどきめずらしい物が出る
  M_SECRET_T -= dt;
  if (M_SECRET_T <= 0) { M_SECRET_T = 1; for (const s of M_SECRET) { if (G.items.some((it) => Math.hypot(it.x - s.x - MBX, it.z - s.z) < 2.5 && Math.abs(it.y - s.y) < 2)) { s.t = 20; continue; } s.t -= 1; if (s.t <= 0) { s.t = 20; spawnItem(s.type, { x: s.x + MBX, z: s.z, y: s.y }); } } }
}
const BEACH_STAGE = {
  name: 'マッスルズビーチ', sub: '海辺の屋外ジム(カリフォルニア)',
  bound: { x0: MBX + 12.6, x1: MBX + 119.6, z0: 1.8, z1: 108.2 },
  spawns: M_SPAWNS,
  events: ['happy', 'champ', 'king', 'tequila', 'full', 'protein', 'pump'],
  tequila: { x: MBX + 69, z: 44, y: 0 },
  items: () => ['highball', 'highball', 'highball', 'champagne', 'champagne', 'tequila', 'tequila', 'rocket', 'rocket', 'rocket', 'ukon', 'ukon', 'water', 'water', 'water', 'highball', 'champagne', 'tequila', 'rocket', 'water'].map((t, i) => [beachPoint(i % 3 ? '' : 'pen'), t]),
  roadPoint: () => beachPoint(),
  lobbyPoint: () => beachPoint('lobby'),
  special: () => M_LIVE.filter((_, i) => i % 5 === 0),
  R: { r: M2R, fl: mFl, ox: MBX, x0: 12, z0: 0, w: 120, h: MSD, names: ['地上', '見張り台・ベランダ', '地下'] },
  floorName: (p) => {
    const lx = p.x - MBX, f = mFl(p.y);
    if (f === 2) return '地下の古い練習場';
    if (f === 1) return lx > 90 ? '2階のベランダ(砂浜まで届く)' : 'ライフガードの見張り台(遠くまで届く)';
    if (lx > 100) return p.z < 46 ? '建物 フリーウエイトの部屋' : p.z < 64 ? (lx > 110 ? (p.z < 55 ? '建物 ロッカールーム' : '建物 トイレ') : '建物 ロビー') : p.z < 91 ? '建物 マシンの部屋' : '建物 ストレッチエリア';
    if (inRect(lx, p.z, M_PEN)) return '柵の中の屋外ジム';
    if (lx > 70 && lx < 86 && p.z > 72 && p.z < 100) return p.z < 82 ? 'ダンベルの建物(受付・地下への階段)' : p.z < 90 ? 'ダンベルの建物(持ち手の通路)' : 'ダンベルの建物(めずらしいアイテム)';
    if (lx > 86) return '遊歩道(屋台・ベランダの下)'; if (p.z < 17 && lx > 50) return '駐車場'; if (lx > 46 && lx < 50) return '自転車道';
    if (lx > 22 && lx < 44 && p.z > 70 && p.z < 100) return '体操の砂場'; if (lx < 20) return '波打ちぎわ'; if (lx < 50) return '砂浜'; return '建物のまわり';
  },
  onTrack: () => false, trackSector: () => 0, trackName: '',
  update: (dt, t, ev) => updateBeach(dt, t, ev),
  titleCam: (a) => { camera.position.set(MBX + 100 + Math.sin(a) * 6, 6, 44 + Math.cos(a * 0.7) * 6); camera.lookAt(MBX + 70, 4, 44); },
  lvName: '筋力', trainVerb: '筋トレ', style: 'gym',
  rangeMul: (f) => (f.pos.y > M_BLD.fh - 0.6 && f.pos.y < M_BLD.fh + 2 ? 1.5 : f.pos.y > MTOWER - 0.6 && f.pos.y < MTOWER + 2 ? 1.35 : 1),
  env: { hemi: 1.9, amb: 0.62, sun: 1.1, bg: 0x86c8ee, fog: 0xb4dcf2, hc: 0xfff4e0, near: 110, far: 320 },
};
