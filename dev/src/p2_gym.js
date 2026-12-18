// =====================================================================
//  ステージ:ジム「ジャイアントジム(GIANT GYM)」  地下1階〜2階。1単位 ≒ 0.8m(人の身長 ≒ 2.2単位)
//  内装は FIT PLACE24 風(黒が基調・木目・黄色のアクセント・一直線のライン照明と間接照明で少し薄暗い)
//  部屋とマシンの配置はゴールドジム風。マシンは実物の約1.6倍。
//  通路:太い通路(明るいグレーの床+黄色の線)と、マシンの間の狭い通路をはっきり分ける
//  階段:壁ぎわではなくフロアの内側に「階段の島」として置き、入口は太い通路に向ける
//  地下1階:ハイブリッドレースの会場(周回トラック+8種目のステーション+観客席)
//  隠し扉・隠し通路:1階の北の裏通路、2階のVIPルーム、地下の倉庫、ダストシュートとはしご
//  建物 96 × 64(= 77m × 51m)。北 = -Z、南に入口
// =====================================================================
beginStage('gym');
const K = 2.0;                        // マシンの寸法 m → 単位(実物の約1.6倍)
const GW = 96, GD = 64;
const B1 = -10, H0 = -0.5, H1 = 10.5, F2 = 11, H2 = 21.5;   // 地下の床 / 1階の床の下 / 1階の天井 / 2階の床 / 2階の天井
// 階段:zb = 下の端、zt = 上の端。どれも1階の太い通路(z 44〜51)に入口を向ける
const ST1 = { x0: 50, x1: 54.5, zb: 43.5, zt: 28.5, y0: 0, y1: F2 };     // 1階→2階(入口側)
const SB1 = { x0: 56, x1: 60.5, zb: 29.5, zt: 43.5, y0: B1, y1: 0 };     // 地下→1階(入口側)
const ST2 = { x0: 74, x1: 78.5, zb: 43.5, zt: 28.5, y0: 0, y1: F2 };     // 1階→2階(奥)
const SB2 = { x0: 80, x1: 84.5, zb: 29.5, zt: 43.5, y0: B1, y1: 0 };     // 地下→1階(奥)
const G2R = { solid: [[], [], []], stairs: [[], [], []] };           // レーダー用(0=1階,1=2階,2=地下)
const G_SPECIAL = { all: [], lobby: [] };
const COLOR = {
  frame: 0x1d1e22, frame2: 0x2c2e33, chrome: 0xc9cfd8, pad: 0x161619, accent: 0xf5c400, wall: 0x1c1d21, wall2: 0x26272c,
  wood: 0x9a7048, woodD: 0x6e4c2e, white: 0xe9e9e6, stair: 0x2c2e33, plate: 0x222326, porcelain: 0xf2f3f5, room: 0x34373e,
};
const floorOf = (y) => (y < -4 ? 2 : y > F2 - 2 ? 1 : 0);
UNDER.push({ x0: 0, x1: GW, z0: 0, z1: GD, y: B1 });

// ---------------- 絵 ----------------
const repT = (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const RUBBER_T = repT(canvasTex(256, 256, (g) => {
  g.fillStyle = '#18191c'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 2400; k++) { g.fillStyle = ['rgba(80,82,90,.6)', 'rgba(55,57,64,.8)', 'rgba(245,196,0,.22)'][k % 9 === 0 ? 2 : k % 2]; g.fillRect(srand() * 256, srand() * 256, 1.5, 1.5); }
  g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 2; g.strokeRect(0, 0, 256, 256);
}));
const WOOD_T = repT(canvasTex(256, 256, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = ['#8f6640', '#7d5733', '#9c7148', '#73502e'][i % 4]; g.fillRect(0, i * 32, 256, 31); }
  for (let k = 0; k < 300; k++) { g.fillStyle = 'rgba(40,20,5,.14)'; g.fillRect(srand() * 256, srand() * 256, 30 + srand() * 60, 1); }
}));
const WOODWALL_T = repT(canvasTex(256, 256, (g) => {
  for (let i = 0; i < 16; i++) { g.fillStyle = ['#8f6640', '#7d5733', '#9c7148', '#6e4c2e'][i % 4]; g.fillRect(i * 16, 0, 15, 256); }
  for (let k = 0; k < 200; k++) { g.fillStyle = 'rgba(40,20,5,.12)'; g.fillRect(srand() * 256, srand() * 256, 1, 20 + srand() * 50); }
}));
const TILE_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#3a3b40'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#55565c'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); }));
const CEIL_T = repT(canvasTex(256, 256, (g) => { g.fillStyle = '#0f1013'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1a1b1f'; g.fillRect(0, 120, 256, 10); g.fillRect(120, 0, 10, 256); g.fillStyle = '#23242a'; for (let i = 0; i < 4; i++) g.fillRect(i * 64 + 28, 0, 3, 256); }));
const TURF_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#2f5a2c'; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 900; k++) { g.fillStyle = k % 2 ? 'rgba(90,150,70,.5)' : 'rgba(20,40,18,.5)'; g.fillRect(srand() * 128, srand() * 128, 1, 3); } }));
const TRACK_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#1e2a4a'; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 700; k++) { g.fillStyle = 'rgba(90,110,170,.4)'; g.fillRect(srand() * 128, srand() * 128, 1.5, 1.5); } }));
const CARPET_T = repT(canvasTex(64, 256, (g) => { g.fillStyle = '#20232a'; g.fillRect(0, 0, 64, 256); g.fillStyle = '#f5c400'; g.fillRect(0, 0, 4, 256); g.fillRect(60, 0, 4, 256); g.fillStyle = 'rgba(255,255,255,.08)'; for (let k = 0; k < 400; k++) g.fillRect(srand() * 64, srand() * 256, 1, 2); }));
const MIRROR_T = canvasTex(256, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#5f6a78'); gr.addColorStop(0.45, '#9ea9b6'); gr.addColorStop(1, '#4f5a68');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(40, 0); g.lineTo(90, 0); g.lineTo(0, 150); g.lineTo(0, 70); g.fill();
});
const WINDOW_T = canvasTex(512, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#2a3a5a'); gr.addColorStop(0.7, '#5a6a8a'); gr.addColorStop(1, '#8a8aa0');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 18; k++) { const w = 20 + srand() * 40, h = 40 + srand() * 140, x = srand() * 512; g.fillStyle = 'rgba(20,24,36,.85)'; g.fillRect(x, 256 - h, w, h); g.fillStyle = 'rgba(255,220,140,.6)'; for (let j = 0; j < h / 12; j++) if (srand() < 0.5) g.fillRect(x + 4 + srand() * (w - 12), 256 - h + 6 + j * 12, 5, 3); }
  g.fillStyle = '#111'; g.fillRect(0, 0, 512, 8); g.fillRect(0, 248, 512, 8); g.fillRect(0, 0, 8, 256); g.fillRect(504, 0, 8, 256); g.fillRect(252, 0, 8, 256);
});
const LOCKER_T = canvasTex(256, 256, (g) => {
  g.fillStyle = '#16171a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const x = i * 64, y = j * 128; g.fillStyle = '#24252a'; g.fillRect(x + 3, y + 3, 58, 122); g.fillStyle = '#c9cfd8'; g.fillRect(x + 50, y + 54, 4, 18);
    g.fillStyle = '#f5c400'; g.fillRect(x + 8, y + 10, 16, 8);
  }
});
const STACK_T = canvasTex(64, 256, (g) => {
  g.fillStyle = '#141416'; g.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 16; i++) { g.fillStyle = '#3a3c42'; g.fillRect(2, i * 16 + 1, 60, 13); g.fillStyle = '#f5c400'; g.fillRect(4, i * 16 + 5, 6, 5); g.fillStyle = '#000'; g.fillRect(30, i * 16 + 5, 4, 4); }
});
const SCREEN_T = canvasTex(128, 64, (g) => { g.fillStyle = '#0b1220'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#f5c400'; g.fillRect(6, 6, 116, 5); g.fillStyle = '#9dffb0'; g.font = '900 20px sans-serif'; g.fillText('9.2km/h', 10, 40); });
const TAN_T = canvasTex(64, 64, (g) => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#b06bff'); gr.addColorStop(1, '#5a2bd6'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 8; i++) { g.fillStyle = '#f0e0ff'; g.fillRect(0, i * 8 + 3, 64, 2); } });
const TARGET_T = canvasTex(128, 128, (g) => { g.fillStyle = '#111'; g.fillRect(0, 0, 128, 128); for (const [r, c] of [[60, '#f5c400'], [44, '#111'], [30, '#f5c400'], [14, '#111']]) { g.fillStyle = c; g.beginPath(); g.arc(64, 64, r, 0, Math.PI * 2); g.fill(); } });
// 太い通路の床(明るいコンクリート)
const AISLE_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#5a5c63'; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 900; k++) { g.fillStyle = k % 3 ? 'rgba(120,122,130,.5)' : 'rgba(40,42,48,.5)'; g.fillRect(srand() * 128, srand() * 128, 1.5, 1.5); } g.strokeStyle = 'rgba(30,30,34,.6)'; g.lineWidth = 1; g.strokeRect(0, 0, 128, 128); }));
const TILEW_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#9ea3ab'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#d9dce0'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); }));
const SLATE_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#1f2125'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#2d3036'; for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) g.fillRect(i * 64 + 1 + (j % 2) * 32, j * 32 + 1, 62, 30); }));
const MON_T = canvasTex(128, 80, (g) => { g.fillStyle = '#0b1a33'; g.fillRect(0, 0, 128, 80); g.fillStyle = '#f5c400'; g.fillRect(0, 0, 128, 10); g.fillStyle = '#5fa8ff'; for (let k = 0; k < 5; k++) g.fillRect(8, 18 + k * 11, 40 + (k * 23) % 60, 6); g.fillStyle = '#9dffb0'; g.fillRect(96, 20, 24, 50); });
const KIOSK_T = canvasTex(80, 120, (g) => { g.fillStyle = '#101820'; g.fillRect(0, 0, 80, 120); g.fillStyle = '#f5c400'; g.fillRect(8, 10, 64, 14); g.fillStyle = '#fff'; g.font = '900 12px sans-serif'; g.textAlign = 'center'; g.fillText('CHECK IN', 40, 50); g.fillStyle = '#2f6fd8'; g.fillRect(14, 64, 52, 40); g.fillStyle = '#fff'; g.fillText('TOUCH', 40, 89); });
const MENU_T = canvasTex(256, 192, (g) => { g.fillStyle = '#0e0f11'; g.fillRect(0, 0, 256, 192); g.fillStyle = '#f5c400'; g.font = '900 28px sans-serif'; g.fillText('PROTEIN BAR', 14, 36); g.font = '700 18px sans-serif'; g.fillStyle = '#fff'; ['CHOCOLATE', 'BANANA', 'BERRY MIX', 'MATCHA LATTE', 'SMOOTHIE'].forEach((t, k) => { g.fillText(t, 18, 72 + k * 24); g.fillText('¥' + (300 + k * 50), 190, 72 + k * 24); }); });
const POSTER_T = canvasTex(128, 256, (g) => { g.fillStyle = '#16171a'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#f5c400'; g.fillRect(10, 10, 108, 236); g.fillStyle = '#0e0f11'; g.fillRect(16, 16, 96, 224); g.fillStyle = '#f5c400'; g.font = '900 30px sans-serif'; g.textAlign = 'center'; g.fillText('NO', 64, 70); g.fillText('PAIN', 64, 108); g.fillStyle = '#fff'; g.fillText('NO', 64, 160); g.fillText('GAIN', 64, 198); });
const VEND_T = canvasTex(128, 256, (g) => { g.fillStyle = '#d8342c'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#e9eef5'; g.fillRect(8, 10, 112, 150); for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { g.fillStyle = ['#2f6fd8', '#f5c400', '#2fa04a', '#ffffff', '#ff7a2f'][(r * 6 + c) % 5]; g.fillRect(14 + c * 18, 18 + r * 36, 12, 24); g.fillStyle = '#333'; g.fillRect(14 + c * 18, 44 + r * 36, 12, 3); } g.fillStyle = '#111'; g.fillRect(20, 196, 88, 30); g.fillStyle = '#9dffb0'; g.fillRect(88, 172, 22, 12); });
const SHOE_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#6e4c2e'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = '#2a1d10'; g.fillRect(i * 32 + 3, j * 32 + 3, 26, 26); if ((i + j) % 3) { g.fillStyle = ['#e9e9e6', '#2f6fd8', '#d8342c', '#111'][(i * 4 + j) % 4]; g.fillRect(i * 32 + 6, j * 32 + 18, 20, 8); } g.fillStyle = '#c9cfd8'; g.fillRect(i * 32 + 13, j * 32 + 5, 6, 3); } }));
const ADOOR_T = canvasTex(128, 64, (g) => { g.clearRect(0, 0, 128, 64); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(64, 32, 30, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1f6fd0'; g.font = '900 15px sans-serif'; g.textAlign = 'center'; g.fillText('自動ドア', 64, 30); g.font = '700 8px sans-serif'; g.fillText('AUTOMATIC DOOR', 64, 44); });
const HAZARD_T = repT(canvasTex(64, 64, (g) => { g.fillStyle = '#111'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#f5c400'; for (let k = -2; k < 4; k++) { g.beginPath(); g.moveTo(k * 32, 64); g.lineTo(k * 32 + 16, 64); g.lineTo(k * 32 + 80, 0); g.lineTo(k * 32 + 64, 0); g.fill(); } }));
const SIGNS = [['GIANT GYM', '#f5c400'], ['FRONT / PROTEIN BAR', '#ffffff'], ['LOCKER & BATH', '#ffffff'], ['STUDIO', '#ffffff'], ['TOILET', '#9ad8ff'],
  ['TANNING', '#ffb070'], ['STAFF ONLY', '#ff6a5a'], ['FREE WEIGHT', '#f5c400'], ['MACHINE', '#ffffff'], ['CARDIO', '#9dffb0'], ['STRETCH', '#9ad8ff'],
  ['2F ↑', '#f5c400'], ['B1 RACE ZONE ↓', '#f5c400'], ['NO PAIN NO GAIN', '#ffffff'], ['PLATE LOADED', '#f5c400'], ['PRO SHOP', '#ffffff'],
  ['HYBRID RACE ZONE', '#f5c400'], ['START / FINISH', '#ffffff'], ['TRANSITION ZONE', '#f5c400'], ['1 LAP = トラック1周', '#ffffff'], ['STATION 1-8', '#f5c400'], ['WALL BALLS', '#ffffff'],
  ['SHOWER', '#9ad8ff'], ['POWDER ROOM', '#ffc6dc'], ['B1 ↓', '#4fd8ff'], ['1F ↓', '#f5c400'], ['1F ↑', '#f5c400'], ['VIP ROOM', '#f5c400'], ['JUDGE', '#ffffff'], ['WARM UP', '#9dffb0'],
  ['SLED PUSH / PULL', '#f5c400'], ['BURPEE BROAD JUMP', '#ffffff'], ['SKI / ROW', '#4fd8ff'], ['FARMERS CARRY', '#ffffff'], ['SANDBAG LUNGES', '#ffffff'], ['SHOES OFF', '#ffffff'], ['WELCOME', '#f5c400'], ['DUMBBELL', '#f5c400'], ['POWER RACK', '#f5c400']];
const SN = SIGNS.length;
const SIGN_T = canvasTex(1024, 96 * SN, (g) => {
  SIGNS.forEach(([t, c], k) => { const y = k * 96; g.fillStyle = '#0e0f11'; g.fillRect(0, y, 1024, 96); g.fillStyle = '#f5c400'; g.fillRect(0, y + 90, 1024, 6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; fitText(g, t, 512, y + 46, 960, 62, FONT, '900'); });
});
const SIGNI = Object.fromEntries(SIGNS.map((s, i) => [s[0], i]));
const LABELS = [];
const label = (name) => { if (!LABELS.includes(name)) LABELS.push(name); return name; };
let LABEL_T = null;
const sign = (name, w, x, y, z, nx, nz) => { const k = SIGNI[name]; quad('gSign', x, y, z, nx, nz, w, w * 96 / 1024, [0, 1 - (k + 1) / SN + 0.001, 1, 1 - k / SN - 0.001]); };
const LOGO_T = canvasTex(1024, 256, (g) => {
  g.fillStyle = '#0e0f11'; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = '#f5c400'; g.fillRect(60, 118, 150, 20); g.fillRect(44, 86, 22, 84); g.fillRect(204, 86, 22, 84); g.fillRect(24, 100, 16, 56); g.fillRect(230, 100, 16, 56);
  g.fillStyle = '#ffffff'; g.font = '900 108px "Futura","Avenir Next",Arial,sans-serif'; g.textBaseline = 'middle'; g.fillText('GIANT', 290, 86); g.fillStyle = '#f5c400'; g.fillText('GYM', 290, 190);
});

// ---------------- 置く道具 ----------------
const BX = (x0, x1, y0, y1, z0, z1, col, key = 'gym') => box(key, x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, col);
const VOL = (x0, x1, z0, z1, y0, y1, tag = 'bldg') => addVol(x0, x1, z0, z1, y1, y0, tag);
// レーダーの間取り:今作っているステージの入れ物に入れる(座標はステージの中の座標)
let RADAR = { r: G2R, fl: floorOf };
const radarAdd = (x0, x1, z0, z1, y0) => RADAR.r.solid[RADAR.fl(y0 + 0.5)].push({ x0, x1, z0, z1 });
function wallZ(x, z0, z1, y0, y1, opens = [], t = 0.35, col = COLOR.wall) {
  let cur = z0;
  for (const [a, b, h] of [...opens].sort((p, q) => p[0] - q[0])) { if (a > cur) { BX(x - t / 2, x + t / 2, y0, y1, cur, a, col); VOL(x - t / 2, x + t / 2, cur, a, y0, y1); radarAdd(x - t / 2, x + t / 2, cur, a, y0); } BX(x - t / 2, x + t / 2, y0 + h, y1, a, b, col); VOL(x - t / 2, x + t / 2, a, b, y0 + h, y1); cur = b; }
  if (cur < z1) { BX(x - t / 2, x + t / 2, y0, y1, cur, z1, col); VOL(x - t / 2, x + t / 2, cur, z1, y0, y1); radarAdd(x - t / 2, x + t / 2, cur, z1, y0); }
}
function wallX(z, x0, x1, y0, y1, opens = [], t = 0.35, col = COLOR.wall) {
  let cur = x0;
  for (const [a, b, h] of [...opens].sort((p, q) => p[0] - q[0])) { if (a > cur) { BX(cur, a, y0, y1, z - t / 2, z + t / 2, col); VOL(cur, a, z - t / 2, z + t / 2, y0, y1); radarAdd(cur, a, z - t / 2, z + t / 2, y0); } BX(a, b, y0 + h, y1, z - t / 2, z + t / 2, col); VOL(a, b, z - t / 2, z + t / 2, y0 + h, y1); cur = b; }
  if (cur < x1) { BX(cur, x1, y0, y1, z - t / 2, z + t / 2, col); VOL(cur, x1, z - t / 2, z + t / 2, y0, y1); radarAdd(cur, x1, z - t / 2, z + t / 2, y0); }
}
// FIT PLACE 風の照明:一直線のライン照明(天井から吊る)
function lineLight(x0, x1, z, y) { BX(x0, x1, y - 0.12, y, z - 0.09, z + 0.09, 0xfff1c8, 'glow'); BX(x0, x1, y, y + 0.1, z - 0.14, z + 0.14, 0x0a0a0a); for (let x = x0 + 1; x < x1; x += 6) BX(x - 0.02, x + 0.02, y + 0.1, y + 1.4, z - 0.02, z + 0.02, 0x0a0a0a); }
// 間接照明(壁の上と床ぎわの光の帯)
function coveX(z, x0, x1, y, nz) { BX(x0, x1, y, y + 0.12, z + nz * 0.2 - 0.06, z + nz * 0.2 + 0.06, 0xffd88a, 'glow'); floorQuad('gGlowW', x0, z + nz * 0.25 - (nz > 0 ? 0 : 1.6), x1, z + nz * 0.25 + (nz > 0 ? 1.6 : 0), y - 0.01, null, 0xffd88a); }
const floorT = (key, x0, z0, x1, z1, y, rep) => floorQuad(key, x0, z0, x1, z1, y, [0, 0, (x1 - x0) / rep, (z1 - z0) / rep]);
// 木目の壁パネル(x = 一定 / z = 一定 の壁に貼る)
const woodPanelX = (z, x0, x1, y0, y1, nz) => quad('gWoodW', (x0 + x1) / 2, (y0 + y1) / 2, z + nz * 0.2, 0, nz, x1 - x0, y1 - y0, [0, 0, (x1 - x0) / 4, (y1 - y0) / 4]);
const woodPanelZ = (x, z0, z1, y0, y1, nx) => quad('gWoodW', x + nx * 0.2, (y0 + y1) / 2, (z0 + z1) / 2, nx, 0, z1 - z0, y1 - y0, [0, 0, (z1 - z0) / 4, (y1 - y0) / 4]);

// ---------- 機械の座標(置き場所 O、向き ry。ローカルはメートル、正面 = +Z) ----------
let O = { x: 0, y: 0, z: 0, ry: 0, c: 1, s: 0 };
const place = (x, y, z, ry = 0) => { O = { x, y, z, ry, c: Math.cos(ry), s: Math.sin(ry) }; };
const W = (lx, ly, lz) => [O.x + (lx * O.c + lz * O.s) * K, O.y + ly * K, O.z + (-lx * O.s + lz * O.c) * K];
const LB = (w, h, d, lx, ly, lz, col) => { const [x, y, z] = W(lx, ly, lz); box('gym', w * K, h * K, d * K, x, y, z, col, O.ry); };
const LBY = (w, h, d, lx, y0, lz, col) => LB(w, h, d, lx, y0 + h / 2, lz, col);
function ROD(a, b, r, col, seg = 8) {
  const A = W(...a), Bp = W(...b); const d = new THREE.Vector3(Bp[0] - A[0], Bp[1] - A[1], Bp[2] - A[2]); const len = d.length();
  if (len < 1e-4) return;
  const g = new THREE.CylinderGeometry(r * K, r * K, len, seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  g.translate((A[0] + Bp[0]) / 2, (A[1] + Bp[1]) / 2, (A[2] + Bp[2]) / 2); bag('gym', colorize(g, col));
}
const HCYL = (r, len, lx, ly, lz, col, axis = 'x', seg = 14) => { const a = axis === 'x' ? [lx - len / 2, ly, lz] : axis === 'z' ? [lx, ly, lz - len / 2] : [lx, ly - len / 2, lz]; const b = axis === 'x' ? [lx + len / 2, ly, lz] : axis === 'z' ? [lx, ly, lz + len / 2] : [lx, ly + len / 2, lz]; ROD(a, b, r, col, seg); };
const BALL = (r, lx, ly, lz, col) => { const [x, y, z] = W(lx, ly, lz); const g = new THREE.SphereGeometry(r * K, 12, 8); g.translate(x, y, z); bag('gym', colorize(g, col)); };
function footprint(lx0, lx1, lz0, lz1, h, tag = 'machine') {
  const pts = [W(lx0, 0, lz0), W(lx1, 0, lz0), W(lx0, 0, lz1), W(lx1, 0, lz1)];
  const x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0])), z0 = Math.min(...pts.map((p) => p[2])), z1 = Math.max(...pts.map((p) => p[2]));
  VOL(x0, x1, z0, z1, O.y, O.y + h * K, tag); radarAdd(x0, x1, z0, z1, O.y);
}
const LABEL_Q = [];
function labelAt(name, lx, ly, lz, w = 0.9, face = 1) { label(name); const [x, y, z] = W(lx, ly, lz); LABEL_Q.push([name, x, y, z, Math.sin(O.ry) * face, Math.cos(O.ry) * face, w * K]); }
function trainSpot(name, stat, lx, lz, col = 0xf5c400) { const [x, y, z] = W(lx, 0, lz); TRAINS.push({ name, stat, zx: x + VOX, zz: z, zy: O.y, closed: 0, col, r: 0.85, beamH: 1.0, beamOp: 0.04 }); }
// 部位 → パワーアップの種類
const STAT_OF = { chest: 'power', shoulder: 'power', arm: 'power', back: 'range', leg: 'speed', core: 'def', cardio: 'regen' };

// ---------------- 部品 ----------------
const pad = (w, h, d, lx, ly, lz, rx = 0) => { const [x, y, z] = W(lx, ly, lz); const g = new THREE.BoxGeometry(w * K, h * K, d * K); g.rotateX(rx); g.rotateY(O.ry); g.translate(x, y, z); bag('gym', colorize(g, COLOR.pad)); const g2 = new THREE.BoxGeometry((w + 0.015) * K, h * 0.25 * K, (d + 0.015) * K); g2.translate(0, -h * 0.42 * K, 0); g2.rotateX(rx); g2.rotateY(O.ry); g2.translate(x, y, z); bag('gym', colorize(g2, COLOR.accent)); };
function stackTower(x, z, h = 2.1, w = 0.72) {
  for (const s of [-1, 1]) LBY(0.08, h, 0.08, x + s * (w / 2 - 0.04), 0, z, COLOR.frame);
  LB(w, 0.1, 0.14, x, h, z, COLOR.frame);
  for (const s of [-1, 1]) HCYL(0.012, h - 0.25, x + s * 0.12, (h - 0.25) / 2 + 0.1, z, COLOR.chrome, 'y', 6);
  const [sx, sy, sz] = W(x, 0.62, z + 0.06); quad('gStack', sx, sy, sz, Math.sin(O.ry), Math.cos(O.ry), 0.42 * K, 1.0 * K, null);
  const [bx, by, bz] = W(x, 0.62, z - 0.06); quad('gStack', bx, by, bz, -Math.sin(O.ry), -Math.cos(O.ry), 0.42 * K, 1.0 * K, null);
  for (const s of [-1, 1]) LBY(0.02, h - 0.35, 0.34, x + s * (w / 2 - 0.08), 0.1, z, COLOR.frame2);
  LB(w - 0.1, 0.12, 0.02, x, h - 0.25, z + 0.18, COLOR.accent);
  HCYL(0.08, 0.035, x, h - 0.08, z + 0.1, COLOR.chrome, 'z', 16);
}
function seat(x, z, y, back = true, by = 0.65, tilt = 0) {
  LBY(0.9, 0.06, 0.16, x, 0, z + 0.1, COLOR.frame); LBY(0.09, y - 0.05, 0.09, x, 0, z + 0.2, COLOR.frame2); pad(0.5, 0.1, 0.48, x, y, z + 0.25);
  if (back) { LBY(0.08, by, 0.08, x, y, z - 0.08, COLOR.frame2); pad(0.48, by + 0.05, 0.1, x, y + 0.05 + by / 2, z - 0.05 - tilt * 0.3, -tilt); }
}
const handle = (x, y, z, len = 0.22) => HCYL(0.024, len, x, y, z, 0x111111, 'y', 8);
const hhandle = (x, y, z, len = 0.22) => HCYL(0.024, len, x, y, z, 0x111111, 'x', 8);
function plates(x, y, z, n = 3, dir = 1) { for (let i = 0; i < n; i++) HCYL(0.23 - i * 0.035, 0.04, x + dir * i * 0.05, y, z, i % 2 ? COLOR.plate : 0x34363b, 'x', 20); }
function horn(x, y, z, dir, n = 3) { HCYL(0.025, 0.32, x + dir * 0.16, y, z, COLOR.chrome); plates(x + dir * 0.12, y, z, n, dir); }

// ---------------- セレクタライズド(ピンで重さを選ぶマシン)。1台ずつ形が違う ----------------
const SELECT = {
  chest: ['チェストプレス', 'chest', () => { stackTower(0, -0.6); seat(0, 0, 0.5, true, 0.75); for (const s of [-1, 1]) { ROD([s * 0.38, 1.75, -0.5], [s * 0.4, 1.2, 0.55], 0.04, COLOR.frame2); ROD([s * 0.4, 1.2, 0.55], [s * 0.28, 1.15, 0.62], 0.028, COLOR.frame2); handle(s * 0.28, 1.15, 0.66); hhandle(s * 0.34, 1.32, 0.6, 0.14); } ROD([-0.38, 1.75, -0.5], [0.38, 1.75, -0.5], 0.045, COLOR.frame2); }],
  pecfly: ['ペックフライ/リアデルト', 'chest', () => { stackTower(0, -0.6, 2.25); seat(0, 0, 0.5, true, 0.95); for (const s of [-1, 1]) { ROD([s * 0.1, 2.05, -0.4], [s * 0.62, 2.05, 0.2], 0.035, COLOR.frame2); LBY(0.08, 0.75, 0.08, s * 0.62, 1.15, 0.2, COLOR.frame2); handle(s * 0.62, 1.55, 0.32, 0.5); } }],
  latpull: ['ラットプルダウン', 'back', () => { stackTower(0, -0.65, 2.5); LBY(1.0, 0.07, 1.3, 0, 0, 0.1, COLOR.frame); LBY(0.1, 2.5, 0.1, 0, 0, -0.1, COLOR.frame); ROD([0, 2.5, -0.15], [0, 2.5, 0.6], 0.05, COLOR.frame); LBY(0.1, 0.45, 0.1, 0, 0, 0.35, COLOR.frame2); pad(0.46, 0.09, 0.44, 0, 0.48, 0.35); pad(0.5, 0.12, 0.12, 0, 0.8, 0.25); ROD([0, 2.45, 0.6], [0, 1.8, 0.6], 0.006, 0x111111, 4); ROD([-0.62, 1.83, 0.6], [0.62, 1.83, 0.6], 0.022, COLOR.chrome); ROD([-0.62, 1.83, 0.6], [-0.72, 1.72, 0.6], 0.022, COLOR.chrome); ROD([0.62, 1.83, 0.6], [0.72, 1.72, 0.6], 0.022, COLOR.chrome); }],
  row: ['シーテッドロー', 'back', () => { stackTower(0, -0.65); LBY(1.0, 0.07, 1.4, 0, 0, 0.2, COLOR.frame); LBY(0.09, 0.45, 0.09, 0, 0, 0.55, COLOR.frame2); pad(0.46, 0.09, 0.42, 0, 0.48, 0.55); LBY(0.08, 1.15, 0.08, 0, 0, 0.05, COLOR.frame2); pad(0.42, 0.45, 0.1, 0, 1.15, 0.12); for (const s of [-1, 1]) { ROD([s * 0.25, 1.05, -0.35], [s * 0.3, 1.05, 0.05], 0.03, COLOR.frame2); handle(s * 0.3, 1.05, 0.08); } }],
  shoulder: ['ショルダープレス', 'shoulder', () => { stackTower(0, -0.6, 2.35); seat(0, 0, 0.5, true, 0.85); for (const s of [-1, 1]) { ROD([s * 0.36, 2.0, -0.5], [s * 0.38, 1.62, 0.12], 0.036, COLOR.frame2); handle(s * 0.38, 1.62, 0.18); hhandle(s * 0.44, 1.7, 0.1, 0.14); } }],
  tricep: ['トライセプスプレス', 'arm', () => { stackTower(0, -0.6); seat(0, 0, 0.45, true, 0.7); for (const s of [-1, 1]) { ROD([s * 0.32, 1.3, -0.4], [s * 0.34, 0.85, 0.2], 0.034, COLOR.frame2); handle(s * 0.34, 0.85, 0.26, 0.18); } pad(0.4, 0.15, 0.12, 0, 1.25, 0.25); }],
  bicep: ['バイセップスカール', 'arm', () => { stackTower(0, -0.65); LBY(0.09, 0.55, 0.09, 0, 0, 0.45, COLOR.frame2); pad(0.42, 0.09, 0.42, 0, 0.58, 0.45); LBY(0.08, 0.95, 0.08, 0, 0, -0.05, COLOR.frame2); pad(0.65, 0.08, 0.35, 0, 1.05, 0.05, 0.6); ROD([-0.4, 1.25, 0.0], [0.4, 1.25, 0.0], 0.025, COLOR.chrome); for (const s of [-1, 1]) ROD([s * 0.4, 1.25, 0.0], [s * 0.34, 1.6, -0.45], 0.03, COLOR.frame2); }],
  assist: ['アシストディップ/チン', 'back', () => { stackTower(0, -0.7, 2.6); for (const s of [-1, 1]) { LBY(0.1, 2.6, 0.1, s * 0.5, 0, -0.2, COLOR.frame); ROD([s * 0.5, 2.45, -0.2], [s * 0.45, 2.45, 0.45], 0.03, COLOR.chrome); ROD([s * 0.25, 1.35, -0.1], [s * 0.25, 1.35, 0.4], 0.03, COLOR.chrome); } LB(1.1, 0.1, 0.1, 0, 2.6, -0.2, COLOR.frame); pad(0.45, 0.08, 0.3, 0, 0.62, 0.25); LBY(1.0, 0.07, 1.3, 0, 0, 0, COLOR.frame); }],
  torso: ['ロータリートルソー', 'core', () => { stackTower(0, -0.6); LBY(0.15, 0.45, 0.15, 0, 0, 0.25, COLOR.frame2); HCYL(0.32, 0.08, 0, 0.48, 0.25, COLOR.frame2, 'y', 20); pad(0.45, 0.09, 0.4, 0, 0.55, 0.25); LBY(0.08, 1.0, 0.08, 0, 0.55, -0.1, COLOR.frame2); for (const s of [-1, 1]) pad(0.12, 0.35, 0.28, s * 0.25, 1.25, 0.2); }],
  legext: ['レッグエクステンション', 'leg', () => { stackTower(-0.25, -0.6); seat(0, 0, 0.55, true, 0.75); LBY(0.08, 0.5, 0.08, 0, 0, 0.62, COLOR.frame2); ROD([0, 0.55, 0.62], [0, 0.3, 0.88], 0.035, COLOR.frame2); HCYL(0.085, 0.46, 0, 0.3, 0.92, COLOR.pad); for (const s of [-1, 1]) hhandle(s * 0.32, 0.6, 0.2, 0.12); }],
  legcurl: ['シーテッドレッグカール', 'leg', () => { stackTower(-0.25, -0.6); seat(0, 0, 0.55, true, 0.75); HCYL(0.085, 0.46, 0, 0.85, 0.45, COLOR.pad); HCYL(0.085, 0.46, 0, 0.35, 0.92, COLOR.pad); ROD([0.27, 0.88, 0.2], [0.27, 0.35, 0.92], 0.032, COLOR.frame2); }],
  lyingcurl: ['ライイングレッグカール', 'leg', () => { stackTower(0, -0.85, 1.6); LBY(0.5, 0.07, 1.8, 0, 0, 0.2, COLOR.frame); for (const z of [-0.4, 0.6]) LBY(0.1, 0.6, 0.1, 0, 0, z, COLOR.frame2); pad(0.45, 0.1, 1.5, 0, 0.72, 0.15, -0.12); HCYL(0.085, 0.45, 0, 0.75, 1.0, COLOR.pad); for (const s of [-1, 1]) hhandle(s * 0.3, 0.75, -0.55, 0.12); }],
  adduct: ['アダクション/アブダクション', 'leg', () => { stackTower(0, -0.7); seat(0, 0, 0.55, true, 0.75); for (const s of [-1, 1]) { LBY(0.06, 0.45, 0.06, s * 0.24, 0.35, 0.65, COLOR.frame2); pad(0.08, 0.38, 0.28, s * 0.18, 0.78, 0.62); ROD([s * 0.24, 0.4, 0.3], [s * 0.24, 0.4, 0.8], 0.03, COLOR.frame2); } }],
  abd: ['アブドミナルクランチ', 'core', () => { stackTower(0, -0.6); seat(0, 0, 0.5, true, 0.8); for (const s of [-1, 1]) { ROD([s * 0.28, 1.65, -0.1], [s * 0.26, 1.52, 0.32], 0.03, COLOR.frame2); pad(0.1, 0.1, 0.32, s * 0.2, 1.48, 0.32); } HCYL(0.07, 0.45, 0, 0.3, 0.65, COLOR.pad); }],
  calf: ['スタンディングカーフレイズ', 'leg', () => { stackTower(0, -0.55, 2.4); LBY(0.8, 0.15, 0.4, 0, 0, 0.35, COLOR.frame2); for (const s of [-1, 1]) { LBY(0.08, 1.9, 0.08, s * 0.38, 0, 0.05, COLOR.frame); pad(0.2, 0.1, 0.25, s * 0.2, 1.65, 0.25); } LB(0.8, 0.08, 0.08, 0, 1.75, 0.05, COLOR.frame); }],
};
function selectorized(kind, x, z, ry, y0) {
  const [name, part, fn] = SELECT[kind]; place(x, y0, z, ry); fn();
  labelAt(name, 0, 2.0, -0.53, 0.72, 1); labelAt(name, 0, 2.0, -0.68, 0.72, -1);
  footprint(-0.58, 0.58, -0.82, 0.82, 2.2); trainSpot(name, STAT_OF[part], 0, 1.4);
}
// ---------------- プレートロード(プレートを差すマシン) ----------------
const PLATE = {
  isobench: ['アイソラテラル・ベンチプレス', 'chest', () => { LBY(1.5, 0.08, 1.9, 0, 0, 0, COLOR.frame); LBY(0.1, 0.4, 0.1, 0, 0, 0.3, COLOR.frame2); pad(0.35, 0.1, 1.25, 0, 0.45, 0.3); for (const s of [-1, 1]) { LBY(0.1, 1.5, 0.1, s * 0.62, 0, -0.65, COLOR.frame); ROD([s * 0.62, 1.4, -0.65], [s * 0.42, 1.05, 0.55], 0.05, COLOR.frame2); handle(s * 0.38, 1.0, 0.6); horn(s * 0.68, 1.2, -0.2, s); } }],
  incline: ['インクラインプレス', 'chest', () => { LBY(1.4, 0.08, 1.7, 0, 0, 0, COLOR.frame); seat(0, 0.35, 0.5, true, 0.85, 0.35); for (const s of [-1, 1]) { LBY(0.1, 2.0, 0.1, s * 0.62, 0, -0.55, COLOR.frame); ROD([s * 0.62, 1.9, -0.55], [s * 0.4, 1.6, 0.6], 0.048, COLOR.frame2); handle(s * 0.36, 1.55, 0.66); horn(s * 0.7, 1.75, 0, s, 2); } }],
  decline: ['デクラインプレス', 'chest', () => { LBY(1.4, 0.08, 1.7, 0, 0, 0, COLOR.frame); seat(0, 0.2, 0.6, true, 0.7, -0.2); HCYL(0.08, 0.5, 0, 0.55, 0.85, COLOR.pad); for (const s of [-1, 1]) { LBY(0.1, 1.7, 0.1, s * 0.62, 0, -0.55, COLOR.frame); ROD([s * 0.62, 1.6, -0.55], [s * 0.38, 1.05, 0.62], 0.048, COLOR.frame2); handle(s * 0.34, 1.0, 0.66); horn(s * 0.7, 1.45, -0.1, s, 2); } }],
  pshoulder: ['ショルダープレス(プレート)', 'shoulder', () => { LBY(1.4, 0.08, 1.6, 0, 0, 0, COLOR.frame); seat(0, 0.2, 0.5, true, 0.95); for (const s of [-1, 1]) { LBY(0.1, 1.6, 0.1, s * 0.62, 0, -0.55, COLOR.frame); ROD([s * 0.62, 1.5, -0.55], [s * 0.4, 1.85, 0.3], 0.048, COLOR.frame2); handle(s * 0.38, 1.85, 0.36); horn(s * 0.7, 1.55, -0.4, s, 2); } }],
  frontpull: ['フロントラットプルダウン', 'back', () => { LBY(1.4, 0.08, 1.6, 0, 0, 0, COLOR.frame); LBY(0.1, 0.5, 0.1, 0, 0, 0.35, COLOR.frame2); pad(0.46, 0.09, 0.42, 0, 0.52, 0.35); pad(0.5, 0.14, 0.14, 0, 0.85, 0.22); for (const s of [-1, 1]) { LBY(0.1, 2.5, 0.1, s * 0.6, 0, -0.5, COLOR.frame); ROD([s * 0.6, 2.4, -0.5], [s * 0.35, 2.1, 0.45], 0.048, COLOR.frame2); handle(s * 0.32, 2.05, 0.5); horn(s * 0.66, 1.7, -0.6, s, 3); } LB(1.3, 0.1, 0.1, 0, 2.5, -0.5, COLOR.frame); }],
  lowrow: ['ローロウ', 'back', () => { LBY(1.4, 0.08, 1.6, 0, 0, 0, COLOR.frame); LBY(0.1, 0.45, 0.1, 0, 0, 0.45, COLOR.frame2); pad(0.46, 0.09, 0.42, 0, 0.48, 0.45); LBY(0.1, 1.1, 0.1, 0, 0, 0.0, COLOR.frame2); pad(0.4, 0.5, 0.1, 0, 1.05, 0.06); for (const s of [-1, 1]) { LBY(0.1, 1.3, 0.1, s * 0.62, 0, -0.55, COLOR.frame); ROD([s * 0.62, 0.3, -0.55], [s * 0.36, 0.75, 0.2], 0.048, COLOR.frame2); handle(s * 0.33, 0.8, 0.24); horn(s * 0.7, 0.45, -0.45, s, 3); } }],
  highrow: ['ハイロウ', 'back', () => { LBY(1.4, 0.08, 1.6, 0, 0, 0, COLOR.frame); LBY(0.1, 0.5, 0.1, 0, 0, 0.4, COLOR.frame2); pad(0.46, 0.09, 0.42, 0, 0.52, 0.4); pad(0.5, 0.14, 0.14, 0, 0.82, 0.25); for (const s of [-1, 1]) { LBY(0.1, 2.3, 0.1, s * 0.6, 0, -0.55, COLOR.frame); ROD([s * 0.6, 2.2, -0.55], [s * 0.4, 1.75, 0.45], 0.048, COLOR.frame2); handle(s * 0.38, 1.7, 0.5); horn(s * 0.66, 1.5, -0.4, s, 3); } }],
  dyrow: ['チェストサポートロウ', 'back', () => { LBY(1.3, 0.08, 1.7, 0, 0, 0, COLOR.frame); LBY(0.1, 0.6, 0.1, 0, 0, 0.55, COLOR.frame2); pad(0.4, 0.09, 0.4, 0, 0.62, 0.6); LBY(0.1, 1.2, 0.1, 0, 0, 0.15, COLOR.frame2); pad(0.4, 0.6, 0.1, 0, 1.15, 0.22, 0.35); for (const s of [-1, 1]) { LBY(0.1, 1.5, 0.1, s * 0.58, 0, -0.5, COLOR.frame); ROD([s * 0.58, 1.4, -0.5], [s * 0.3, 0.75, 0.0], 0.048, COLOR.frame2); handle(s * 0.28, 0.72, 0.05); horn(s * 0.66, 1.1, -0.5, s, 2); } }],
  tbar: ['Tバーロウ', 'back', () => { LBY(0.8, 0.08, 2.2, 0, 0, 0, COLOR.frame); LBY(0.12, 0.8, 0.12, 0, 0, 0.35, COLOR.frame2); pad(0.38, 0.55, 0.12, 0, 1.05, 0.4, 0.55); ROD([0, 0.15, -1.0], [0, 0.95, 0.15], 0.04, COLOR.chrome); hhandle(0, 0.95, 0.2, 0.7); horn(0, 0.55, -0.45, 1, 3); LBY(0.6, 0.05, 0.4, 0, 0.08, 0.85, COLOR.frame2); }],
  legpress: ['45度レッグプレス', 'leg', () => { LBY(1.3, 0.08, 2.6, 0, 0, 0, COLOR.frame); for (const s of [-1, 1]) { ROD([s * 0.48, 0.2, 1.0], [s * 0.48, 1.9, -1.05], 0.055, COLOR.frame2); LBY(0.09, 1.75, 0.09, s * 0.48, 0, -1.1, COLOR.frame); } LB(0.9, 0.7, 0.07, 0, 1.35, -0.45, COLOR.frame2); LB(0.62, 0.07, 0.55, 0, 0.48, 1.0, COLOR.pad); LB(0.62, 0.65, 0.09, 0, 0.8, 1.33, COLOR.pad); for (const s of [-1, 1]) { horn(s * 0.55, 1.4, -0.5, s, 4); hhandle(s * 0.4, 0.55, 1.1, 0.14); } }],
  hack: ['ハックスクワット', 'leg', () => { LBY(1.2, 0.08, 2.0, 0, 0, 0, COLOR.frame); for (const s of [-1, 1]) ROD([s * 0.42, 0.1, 0.85], [s * 0.42, 2.25, -0.45], 0.055, COLOR.frame2); LB(0.52, 0.95, 0.09, 0, 1.3, 0.15, COLOR.pad); for (const s of [-1, 1]) { pad(0.15, 0.1, 0.28, s * 0.18, 1.85, -0.12); horn(s * 0.55, 1.25, 0.05, s, 3); } LB(0.75, 0.06, 0.55, 0, 0.16, 0.9, COLOR.frame2); }],
  beltsquat: ['ベルトスクワット', 'leg', () => { LBY(1.6, 0.1, 1.6, 0, 0, 0, COLOR.frame); LBY(1.0, 0.08, 0.9, 0, 0.1, 0.2, 0x34363b); for (const s of [-1, 1]) { LBY(0.1, 1.3, 0.1, s * 0.7, 0, 0.2, COLOR.frame); hhandle(s * 0.7, 1.25, 0.35, 0.2); } ROD([0, 0.4, -0.7], [0, 0.6, 0.2], 0.05, COLOR.frame2); horn(0, 0.45, -0.75, 1, 3); HCYL(0.01, 0.6, 0, 0.6, 0.25, 0x111111, 'y', 4); }],
  seatedcalf: ['シーテッドカーフレイズ', 'leg', () => { LBY(0.7, 0.08, 1.3, 0, 0, 0, COLOR.frame); LBY(0.09, 0.45, 0.09, 0, 0, 0.35, COLOR.frame2); pad(0.4, 0.09, 0.4, 0, 0.5, 0.35); LB(0.5, 0.1, 0.25, 0, 0.12, -0.2, COLOR.frame2); ROD([0.0, 0.25, -0.45], [0.0, 0.72, 0.15], 0.04, COLOR.frame2); pad(0.45, 0.1, 0.18, 0, 0.75, 0.05); horn(0, 0.7, -0.35, 1, 2); }],
  pendulum: ['ペンデュラムスクワット', 'leg', () => { LBY(1.3, 0.08, 1.9, 0, 0, 0, COLOR.frame); for (const s of [-1, 1]) LBY(0.12, 2.2, 0.12, s * 0.55, 0, -0.7, COLOR.frame); LB(1.2, 0.12, 0.12, 0, 2.2, -0.7, COLOR.frame); ROD([0, 2.1, -0.7], [0, 1.2, 0.3], 0.06, COLOR.frame2); LB(0.5, 0.8, 0.09, 0, 1.2, 0.3, COLOR.pad); for (const s of [-1, 1]) pad(0.14, 0.1, 0.26, s * 0.18, 1.65, 0.2); horn(0, 1.9, -0.9, 1, 3); LB(0.7, 0.06, 0.5, 0, 0.2, 0.8, COLOR.frame2); }],
};
function plateLoaded(kind, x, z, ry, y0) {
  const [name, part, fn] = PLATE[kind]; place(x, y0, z, ry); fn();
  labelAt(name, 0, 2.3, -1.1, 0.8, -1); labelAt(name, 0, 2.3, -1.08, 0.8, 1);
  footprint(-0.8, 0.8, -1.25, 1.25, 2.3); trainSpot(name, STAT_OF[part], 0, 1.85);
}
// ---------------- フリーウエイト ----------------
const BUMP = [0xd8342c, 0x2f6fd8, 0xf5c400, 0x2fa04a];
function barbell(lx, ly, lz, len = 2.2, n = 2, black = false) {
  HCYL(0.016, len, lx, ly, lz, COLOR.chrome, 'x', 8);
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) HCYL(0.225 - (black ? i * 0.04 : 0), 0.06, lx + s * (len / 2 - 0.25 - i * 0.07), ly, lz, black ? COLOR.plate : BUMP[i % 4], 'x', 20);
}
function bench(lx, lz, incline = 0) {
  LBY(0.08, 0.38, 0.08, lx, 0, lz - 0.45, COLOR.frame2); LBY(0.08, 0.38, 0.08, lx, 0, lz + 0.45, COLOR.frame2);
  LBY(0.5, 0.05, 0.08, lx, 0, lz - 0.45, COLOR.frame); LBY(0.5, 0.05, 0.08, lx, 0, lz + 0.45, COLOR.frame);
  if (!incline) pad(0.3, 0.09, 1.2, lx, 0.44, lz);
  else { pad(0.3, 0.09, 0.45, lx, 0.44, lz + 0.35); pad(0.3, 0.09, 0.8, lx, 0.44 + 0.25 * incline, lz - 0.18, incline * 0.7); }
}
function adjBench(x, z, y0, incline) { place(x, y0, z, 0); bench(0, 0, incline); footprint(-0.3, 0.3, -0.7, 0.7, 0.55, 'bench'); trainSpot(incline ? 'インクラインダンベルプレス' : 'ダンベルプレス', 'power', 0, 1.15); }
function benchPress(x, z, y0, incline = false) {
  place(x, y0, z, 0);
  LBY(1.4, 0.06, 0.4, 0, 0, -0.55, COLOR.frame);
  for (const s of [-1, 1]) { LBY(0.08, incline ? 1.55 : 1.15, 0.08, s * 0.55, 0, -0.55, COLOR.frame); LB(0.1, 0.12, 0.14, s * 0.55, incline ? 1.4 : 1.0, -0.48, COLOR.accent); for (let k = 0; k < 4; k++) HCYL(0.02, 0.18, s * 0.66, 0.35 + k * 0.2, -0.6, COLOR.chrome, 'x', 6); }
  barbell(0, incline ? 1.45 : 1.05, -0.45, 2.2, 2, true);
  if (incline) { pad(0.3, 0.09, 0.45, 0, 0.5, 0.25); pad(0.3, 0.09, 0.9, 0, 0.85, -0.25, 0.6); } else bench(0, 0);
  labelAt(incline ? 'インクラインベンチプレス' : 'ベンチプレス', 0, incline ? 1.75 : 1.35, -0.66, 0.7, -1);
  footprint(-0.62, 0.62, -0.7, -0.4, 1.6); footprint(-0.3, 0.3, -0.4, 0.75, 0.55, 'bench');
  trainSpot(incline ? 'インクラインベンチプレス' : 'ベンチプレス', 'power', 0, 1.25);
}
function powerRack(x, z, y0, half = false) {
  place(x, y0, z, 0);
  LBY(2.7, 0.04, 2.9, 0, 0, 0.3, COLOR.wood);
  const zs = half ? [-0.6] : [-0.6, 0.6];
  for (const sx of [-1, 1]) for (const sz of zs) { LBY(0.08, 2.5, 0.08, sx * 0.62, 0, sz, COLOR.frame); for (let k = 0; k < 18; k++) LB(0.082, 0.03, 0.03, sx * 0.62, 0.45 + k * 0.1, sz + 0.035, 0x000000); }
  if (!half) { for (const sx of [-1, 1]) { LB(0.08, 0.08, 1.28, sx * 0.62, 2.46, 0, COLOR.frame); LB(0.06, 0.06, 1.25, sx * 0.62, 0.75, 0, COLOR.chrome); } LB(1.32, 0.08, 0.08, 0, 2.46, 0.6, COLOR.frame); }
  else for (const sx of [-1, 1]) { ROD([sx * 0.62, 0.05, 0.4], [sx * 0.62, 1.4, -0.6], 0.04, COLOR.frame2); }
  LB(1.32, 0.08, 0.08, 0, 2.46, -0.6, COLOR.frame); HCYL(0.02, 1.3, 0, 2.32, -0.6, COLOR.chrome);
  for (const sx of [-1, 1]) LB(0.1, 0.12, 0.12, sx * 0.62, 1.42, -0.53, COLOR.accent);
  barbell(0, 1.5, half ? -0.45 : 0.0, 2.2, 3);
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) HCYL(0.025, 0.2, sx * 0.74, 0.5 + i * 0.4, -0.6, COLOR.chrome, 'x', 6);
  labelAt(half ? 'スクワットラック' : 'パワーラック', 0, 2.62, -0.64, 0.7, -1);
  if (half) footprint(-0.72, 0.72, -0.7, -0.5, 2.5); else { footprint(-0.72, 0.72, -0.7, -0.5, 2.5); footprint(-0.72, -0.52, -0.7, 0.7, 2.5); footprint(0.52, 0.72, -0.7, 0.7, 2.5); }
  trainSpot(half ? 'スクワットラック' : 'パワーラック', half ? 'speed' : 'power', 0, half ? 0.4 : 1.35);
}
function smith(x, z, y0, angled = false) {
  place(x, y0, z, 0); const t = angled ? 0.12 : 0;
  for (const sx of [-1, 1]) { LBY(0.1, 2.45, 0.1, sx * 0.95, 0, -0.55, COLOR.frame); LBY(0.1, 2.45, 0.1, sx * 0.95, 0, 0.55, COLOR.frame); ROD([sx * 0.85, 0.05, -0.1 - t], [sx * 0.85, 2.35, 0.1 + t], 0.025, COLOR.chrome); LB(0.1, 0.1, 1.2, sx * 0.95, 2.45, 0, COLOR.frame); LB(0.14, 0.14, 0.14, sx * 0.85, 1.3, 0, COLOR.accent); }
  LB(2.0, 0.1, 0.1, 0, 2.45, -0.55, COLOR.frame); LB(2.0, 0.1, 0.1, 0, 2.45, 0.55, COLOR.frame); LBY(2.1, 0.06, 1.3, 0, 0, 0, COLOR.frame); barbell(0, 1.3, 0, 2.2, 1, true);
  for (let i = 0; i < 4; i++) HCYL(0.02, 0.2, -1.05, 0.4 + i * 0.35, 0.4, COLOR.chrome, 'x', 6);
  const nm = angled ? 'スミスマシン(斜め)' : 'スミスマシン';
  labelAt(nm, 0, 2.3, -0.61, 0.7, -1); footprint(-1.05, 1.05, -0.65, 0.65, 2.5); trainSpot(nm, 'power', 0, 1.15);
}
function backExt(x, z, y0) { place(x, y0, z, 0); LBY(0.7, 0.06, 1.4, 0, 0, 0, COLOR.frame); ROD([0, 0.06, 0.6], [0, 0.95, -0.2], 0.05, COLOR.frame2); pad(0.45, 0.1, 0.35, 0, 0.95, -0.25, -0.8); HCYL(0.07, 0.4, 0, 0.3, 0.55, COLOR.pad); LBY(0.4, 0.05, 0.35, 0, 0.06, 0.55, COLOR.frame2); labelAt('バックエクステンション', 0, 1.3, -0.4, 0.6, -1); footprint(-0.35, 0.35, -0.7, 0.7, 1.1); trainSpot('バックエクステンション', 'def', 0, 1.15); }
function abBench(x, z, y0) { place(x, y0, z, 0); LBY(0.5, 0.05, 1.6, 0, 0, 0, COLOR.frame); ROD([0, 0.05, -0.7], [0, 0.85, -0.6], 0.04, COLOR.frame2); pad(0.32, 0.09, 1.45, 0, 0.62, 0.0, -0.32); HCYL(0.07, 0.4, 0, 0.88, -0.75, COLOR.pad); footprint(-0.3, 0.3, -0.85, 0.85, 1.0, 'bench'); trainSpot('アブドミナルベンチ', 'core' === 'core' ? 'def' : 'def', 0, 1.15); label('アブドミナルベンチ'); }
function dipStation(x, z, y0) { place(x, y0, z, 0); for (const s of [-1, 1]) { LBY(0.1, 2.4, 0.1, s * 0.55, 0, 0, COLOR.frame); ROD([s * 0.28, 1.3, -0.3], [s * 0.28, 1.3, 0.3], 0.03, COLOR.chrome); ROD([s * 0.55, 1.3, 0.0], [s * 0.28, 1.3, 0.0], 0.03, COLOR.frame2); } HCYL(0.02, 1.3, 0, 2.35, 0, COLOR.chrome); LBY(1.3, 0.05, 0.9, 0, 0, 0, COLOR.frame); labelAt('ディップス/チンニング', 0, 2.55, -0.06, 0.7, -1); footprint(-0.65, 0.65, -0.45, 0.45, 2.4); trainSpot('ディップス/チンニング', 'power', 0, 0.9); }
function platform(x, z, y0) { place(x, y0, z, 0); LBY(2.6, 0.06, 2.6, 0, 0, 0, COLOR.wood); LBY(0.9, 0.065, 2.6, 0, 0, 0, COLOR.woodD); barbell(0, 0.23, 0, 2.2, 3); footprint(-1.0, 1.0, -0.2, 0.2, 0.45); trainSpot('デッドリフト台', 'power', 0, 0.9); label('デッドリフト台'); }
function dumbbell(lx, ly, lz, s, heavy) { HCYL(0.05 * s, 0.065 * s, lx, ly, lz - 0.09 * s, 0x141416, 'z', 6); HCYL(0.05 * s, 0.065 * s, lx, ly, lz + 0.09 * s, 0x141416, 'z', 6); HCYL(0.014 * s, 0.14 * s, lx, ly, lz, COLOR.chrome, 'z', 6); if (heavy) HCYL(0.03 * s, 0.01, lx, ly, lz + 0.125 * s, COLOR.accent, 'z', 6); }
function dumbbellRack(x0, x1, z, y0, flip = false) {
  place(0, y0, z, flip ? Math.PI : 0);
  const lx0 = (flip ? -x1 : x0) / K, lx1 = (flip ? -x0 : x1) / K, len = lx1 - lx0, cx = (lx0 + lx1) / 2;
  LBY(len, 0.06, 0.95, cx, 0, 0, COLOR.frame);
  for (let x = lx0 + 0.1; x <= lx1; x += 1.5) { LBY(0.08, 0.88, 0.08, x, 0, -0.37, COLOR.frame); LBY(0.08, 0.56, 0.08, x, 0, 0.37, COLOR.frame); }
  LB(len, 0.05, 0.47, cx, 0.82, -0.18, COLOR.frame2); LB(len, 0.05, 0.47, cx, 0.52, 0.2, COLOR.frame2);
  const n = Math.floor(len / 0.62);
  for (let i = 0; i < n; i++) { const kg = 1 + Math.round(i / (n - 1) * 49), x = lx0 + (len / n) * (i + 0.5), s = 0.6 + kg / 50 * 1.0, tier = kg > 20; for (const o of [-0.12, 0.12]) dumbbell(x + o * s, tier ? 0.64 : 0.94, tier ? 0.2 : -0.18, s, kg >= 30); }
  LB(len, 0.15, 0.02, cx, 0.3, 0.48, COLOR.accent);
  VOL(x0, x1, z - 0.48 * K, z + 0.48 * K, y0, y0 + 0.95 * K, 'machine'); radarAdd(x0, x1, z - 0.75, z + 0.75, y0);
}
function plateTree(x, z, y0) { place(x, y0, z, 0); LBY(0.6, 0.06, 0.6, 0, 0, 0, COLOR.frame); LBY(0.07, 1.3, 0.07, 0, 0, 0, COLOR.frame); for (const [s, y] of [[1, 0.35], [-1, 0.35], [1, 0.8], [-1, 0.8]]) { HCYL(0.02, 0.25, s * 0.12, y, 0, COLOR.chrome, 'x', 6); for (let i = 0; i < 3; i++) HCYL(0.22 - i * 0.04 - (y > 0.5 ? 0.06 : 0), 0.03, s * (0.08 + i * 0.035), y, 0, COLOR.plate, 'x', 18); } footprint(-0.3, 0.3, -0.3, 0.3, 1.3); }
function cableCross(x, z, y0) {
  for (const sx of [-1, 1]) { place(x + sx * 2.1 * K, y0, z, sx > 0 ? -Math.PI / 2 : Math.PI / 2); stackTower(0, 0, 2.7); LBY(0.6, 0.06, 0.6, 0, 0, 0, COLOR.frame); handle(0, 1.6, 0.38); for (let k = 0; k < 6; k++) LB(0.05, 0.04, 0.03, 0, 0.5 + k * 0.33, 0.12, COLOR.accent); footprint(-0.38, 0.38, -0.38, 0.38, 2.8); }
  place(x, y0, z, 0); LB(4.4, 0.12, 0.12, 0, 2.76, 0, COLOR.frame); HCYL(0.022, 1.0, 0, 2.45, 0.35, COLOR.chrome);
  labelAt('ケーブルクロスオーバー', 0, 2.95, 0.08, 1.2, 1); trainSpot('ケーブルクロスオーバー', 'power', 0, 0.2);
}
function dualPulley(x, z, y0, ry) { place(x, y0, z, ry); for (const s of [-1, 1]) { LBY(0.25, 2.3, 0.25, s * 0.55, 0, 0, COLOR.frame); ROD([s * 0.55, 0.3, 0.14], [s * 0.55, 2.1, 0.14], 0.02, COLOR.chrome); handle(s * 0.55, 1.4, 0.3); } stackTower(0, -0.25, 2.3, 0.6); LB(1.35, 0.1, 0.3, 0, 2.35, 0, COLOR.frame); labelAt('デュアルアジャスタブルプーリー', 0, 2.55, 0.17, 1.0, 1); footprint(-0.7, 0.7, -0.45, 0.35, 2.4); trainSpot('デュアルアジャスタブルプーリー', 'range', 0, 1.0); }
// 有酸素
function treadmill(x, z, y0, ry = Math.PI) { place(x, y0, z, ry); LBY(0.85, 0.24, 2.1, 0, 0, 0, COLOR.frame); LBY(0.62, 0.02, 1.85, 0, 0.24, 0.05, 0x0b0b0d); for (const s of [-1, 1]) ROD([s * 0.38, 0.22, -0.85], [s * 0.38, 1.38, -1.0], 0.032, COLOR.frame2); LB(0.85, 0.38, 0.12, 0, 1.43, -1.0, COLOR.frame); { const [sx, sy, sz] = W(0, 1.45, -0.93); quad('gScreen', sx, sy, sz, Math.sin(O.ry), Math.cos(O.ry), 0.52 * K, 0.26 * K, null); } for (const s of [-1, 1]) ROD([s * 0.38, 1.12, -0.95], [s * 0.38, 1.12, -0.42], 0.02, COLOR.chrome); LB(0.86, 0.04, 0.12, 0, 0.26, 1.0, COLOR.accent); footprint(-0.45, 0.45, -1.1, 1.05, 1.5); trainSpot('トレッドミル', 'regen', 0, 1.7, 0x9dffb0); label('トレッドミル'); }
function uprightBike(x, z, y0, ry = Math.PI) { place(x, y0, z, ry); LBY(0.5, 0.06, 1.2, 0, 0, 0, COLOR.frame); HCYL(0.28, 0.07, 0, 0.45, -0.35, COLOR.frame2, 'x', 20); ROD([0, 0.1, 0.35], [0, 0.85, 0.2], 0.045, COLOR.frame); pad(0.3, 0.08, 0.32, 0, 0.9, 0.2); ROD([0, 0.1, -0.3], [0, 1.1, -0.45], 0.045, COLOR.frame); ROD([-0.25, 1.15, -0.45], [0.25, 1.15, -0.45], 0.022, COLOR.chrome); LB(0.3, 0.2, 0.06, 0, 1.25, -0.52, 0x0b0b0d); footprint(-0.3, 0.3, -0.65, 0.65, 1.3); trainSpot('エアロバイク', 'regen', 0, 1.25, 0x9dffb0); label('エアロバイク'); }
function recumbent(x, z, y0, ry = Math.PI) { place(x, y0, z, ry); LBY(0.55, 0.06, 1.7, 0, 0, 0, COLOR.frame); HCYL(0.26, 0.07, 0, 0.42, -0.6, COLOR.frame2, 'x', 20); pad(0.45, 0.09, 0.45, 0, 0.55, 0.35); pad(0.45, 0.6, 0.1, 0, 0.9, 0.62, 0.3); ROD([0, 0.1, -0.5], [0, 0.95, -0.65], 0.045, COLOR.frame); LB(0.32, 0.2, 0.06, 0, 1.05, -0.7, 0x0b0b0d); footprint(-0.35, 0.35, -0.85, 0.85, 1.2); trainSpot('リカンベントバイク', 'regen', 0, 1.5, 0x9dffb0); label('リカンベントバイク'); }
function crossTrainer(x, z, y0, ry = Math.PI) { place(x, y0, z, ry); LBY(0.7, 0.08, 2.0, 0, 0, 0, COLOR.frame); HCYL(0.3, 0.12, 0, 0.45, -0.75, COLOR.frame2, 'x', 20); for (const s of [-1, 1]) { LB(0.16, 0.05, 0.45, s * 0.2, 0.35, 0.2, COLOR.frame2); ROD([s * 0.25, 0.4, -0.2], [s * 0.3, 1.6, -0.4], 0.025, COLOR.chrome); } LB(0.3, 0.2, 0.06, 0, 1.35, -0.75, 0x0b0b0d); ROD([0, 0.1, -0.75], [0, 1.3, -0.72], 0.04, COLOR.frame); footprint(-0.4, 0.4, -1.0, 1.0, 1.6); trainSpot('クロストレーナー', 'regen', 0, 1.6, 0x9dffb0); label('クロストレーナー'); }
function stairClimber(x, z, y0, ry = Math.PI) { place(x, y0, z, ry); LBY(0.9, 0.08, 1.4, 0, 0, 0, COLOR.frame); for (let k = 0; k < 4; k++) LB(0.7, 0.05, 0.3, 0, 0.25 + k * 0.3, 0.1 - k * 0.22, 0x222226); for (const s of [-1, 1]) { LBY(0.08, 2.1, 0.08, s * 0.42, 0, -0.6, COLOR.frame); ROD([s * 0.42, 1.3, -0.6], [s * 0.42, 1.3, 0.2], 0.025, COLOR.chrome); } LB(0.9, 0.3, 0.1, 0, 1.7, -0.62, COLOR.frame2); footprint(-0.48, 0.48, -0.75, 0.75, 2.1); trainSpot('ステアクライマー', 'regen', 0, 1.25, 0x9dffb0); label('ステアクライマー'); }

// ---------------- ハイブリッドレース(HYROX 風)の道具 ----------------
function skiErg(x, z, y0, ry = 0) { place(x, y0, z, ry); LBY(0.7, 0.05, 0.9, 0, 0, 0, COLOR.frame); LBY(0.2, 2.2, 0.16, 0, 0, -0.25, 0x111114); HCYL(0.2, 0.1, 0, 1.95, -0.15, 0x1a1a1d, 'z', 20); LB(0.2, 0.14, 0.04, 0, 1.6, -0.15, 0x0b0b0d); for (const s of [-1, 1]) { ROD([s * 0.08, 2.0, -0.12], [s * 0.18, 1.7, 0.15], 0.006, 0x111111, 4); handle(s * 0.18, 1.6, 0.15, 0.2); } LB(0.2, 0.04, 0.17, 0, 2.21, -0.25, COLOR.accent); footprint(-0.35, 0.35, -0.45, 0.45, 2.2); trainSpot('スキー', 'regen', 0, 0.85, 0x4fd8ff); label('スキー'); }
function rower(x, z, y0, ry = 0) { place(x, y0, z, ry); LBY(0.2, 0.25, 2.4, 0, 0, 0, 0x111114); HCYL(0.28, 0.32, 0, 0.42, -1.05, 0x1a1a1d, 'x', 20); LB(0.3, 0.06, 0.32, 0, 0.32, 0.3, 0x0b0b0d); for (const s of [-1, 1]) LB(0.14, 0.04, 0.24, s * 0.15, 0.28, -0.55, 0x222226); hhandle(0, 0.5, -0.78, 0.5); LB(0.24, 0.16, 0.04, 0, 0.75, -0.9, 0x0b0b0d); ROD([0, 0.25, -0.95], [0, 0.72, -0.9], 0.02, 0x111114); footprint(-0.3, 0.3, -1.3, 1.25, 0.8); trainSpot('ローイング', 'regen', 0.75, 0.35, 0x4fd8ff); label('ローイング'); }
function sled(lx, lz) { LBY(0.7, 0.08, 1.0, lx, 0, lz, 0x111114); for (const s of [-1, 1]) { LBY(0.08, 0.6, 0.08, s * 0.25, 0.08, lz, COLOR.chrome); ROD([s * 0.2, 0.25, lz + 0.4], [s * 0.3, 1.05, lz + 0.6], 0.03, COLOR.chrome); } for (let i = 0; i < 3; i++) HCYL(0.22, 0.04, 0, 0.12 + i * 0.05, lz, COLOR.plate, 'y', 18); }
function wallballRig(x0, x1, z, y0) {
  // リグ(鉄骨)に的を並べる。ボールを的に投げ上げる種目
  place(0, y0, z, 0);
  const lx0 = x0 / K, lx1 = x1 / K, n = Math.floor((lx1 - lx0) / 1.6);
  for (let i = 0; i <= n; i++) LBY(0.1, 3.4, 0.1, lx0 + i * 1.6, 0, 0, COLOR.frame);
  LB(lx1 - lx0, 0.1, 0.1, (lx0 + lx1) / 2, 3.4, 0, COLOR.frame); LB(lx1 - lx0, 0.06, 0.06, (lx0 + lx1) / 2, 2.2, 0, COLOR.frame2);
  for (let i = 0; i < n; i++) { const lx = lx0 + i * 1.6 + 0.8; const [qx, qy, qz] = W(lx, 3.0, 0.07); quad('gTarget', qx, qy, qz, 0, 1, 0.55 * K, 0.55 * K, null); BALL(0.17, lx, 0.17, 0.7, i % 2 ? 0x222226 : 0x3a3a3e); }
  VOL(x0, x1, z - 0.25, z + 0.25, y0, y0 + 3.5 * K, 'machine'); radarAdd(x0, x1, z - 0.25, z + 0.25, y0);
  for (let i = 0; i < n; i += 2) TRAINS.push({ name: 'ウォールボール', stat: 'power', zx: (lx0 + i * 1.6 + 0.8) * K, zz: z + 1.6, zy: y0, closed: 0, col: 0x4fd8ff, r: 0.85, beamH: 1.0, beamOp: 0.04 });
}

// ---------------- 世界座標の棒 ----------------
function rodW(a, b, r, col, key = 'gym', seg = 6) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = d.length(); if (len < 1e-4) return;
  const g = new THREE.CylinderGeometry(r, r, len, seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); bag(key, colorize(g, col));
}
// ---------------- 階段(フロアの内側に置く島。手すりは段に沿って斜め) ----------------
function stairs(S) {
  const { y0, y1 } = S, n = 28, len = S.zt - S.zb, dz = len / n, adz = Math.abs(dz);
  const ramp = (z) => y0 + (y1 - y0) * clamp((z - S.zb) / len, 0, 1);
  for (let i = 0; i < n; i++) {
    const h = (y1 - y0) * (i + 1) / n, z = S.zb + dz * (i + 0.5);
    BX(S.x0, S.x1, y0, y0 + h, z - adz / 2, z + adz / 2, i % 2 ? 0x34363b : COLOR.stair);
    BX(S.x0, S.x1, y0 + h - 0.02, y0 + h + 0.03, z - dz / 2 - 0.05, z - dz / 2 + 0.05, COLOR.accent);
    for (const x of [S.x0 - 0.1, S.x1 + 0.1]) { BX(x - 0.1, x + 0.1, y0, y0 + h + 0.25, z - adz / 2, z + adz / 2, 0x0e0f11); BX(x - 0.03, x + 0.03, y0 + h + 0.25, y0 + h + 1.2, z - adz / 2, z + adz / 2, 0xbfe6ff, 'glassWall'); }
  }
  const za = Math.min(S.zb, S.zt), zc = Math.max(S.zb, S.zt);
  addVol(S.x0, S.x1, za, zc, (x, z) => ramp(z), y0, 'stair');
  for (const x of [S.x0 - 0.1, S.x1 + 0.1]) {
    rodW([x, y0 + 1.3, S.zb], [x, y1 + 1.3, S.zt], 0.07, COLOR.accent);
    addVol(x - 0.12, x + 0.12, za, zc, (xx, z) => ramp(z) + 1.3, y0, 'rail');
    BX(x - 0.03, x + 0.03, y1, y1 + 1.15, za, zc, 0xbfe6ff, 'glassWall'); rodW([x, y1 + 1.18, za], [x, y1 + 1.18, zc], 0.05, COLOR.chrome);
    VOL(x - 0.12, x + 0.12, za, zc, y1 - 0.3, y1 + 1.4, 'rail');
  }
  BX(S.x0 - 0.12, S.x1 + 0.12, y1, y1 + 1.15, S.zb - 0.05, S.zb + 0.05, 0xbfe6ff, 'glassWall'); VOL(S.x0 - 0.12, S.x1 + 0.12, S.zb - 0.08, S.zb + 0.08, y1 - 0.3, y1 + 1.4, 'rail');
  for (const fl of [RADAR.fl(y0 + 0.5), RADAR.fl(y1 + 0.5)]) RADAR.r.stairs[fl].push({ x0: S.x0, x1: S.x1, z0: za, z1: zc });
}
const holeOf = (S) => ({ x0: S.x0, x1: S.x1, z0: Math.min(S.zb, S.zt), z1: Math.max(S.zb, S.zt) });

// ---------------- 隠し扉(近づくとくるっと開く壁・鏡・ポスター) ----------------
const SDOORS = [];
const SD_MAT = { mirror: new THREE.MeshBasicMaterial({ map: MIRROR_T }), wood: toon(0xffffff, { map: WOODWALL_T }), wall: toon(COLOR.wall), poster: new THREE.MeshBasicMaterial({ map: POSTER_T }) };
function secretDoor(look, ax, c, a0, a1, y0, h, dir = 1, t = 0.3) {
  const w = a1 - a0, piv = new THREE.Group();
  if (ax === 'x') piv.position.set(a0, y0, c); else piv.position.set(c, y0, a0);
  const geo = ax === 'x' ? new THREE.BoxGeometry(w, h, t) : new THREE.BoxGeometry(t, h, w);
  geo.translate(ax === 'x' ? w / 2 : 0, h / 2, ax === 'x' ? 0 : w / 2);
  piv.add(new THREE.Mesh(geo, SD_MAT[look])); scene.add(piv);
  const d = { ax, c, a0, a1, y0, h, piv, k: 0, hold: 0, dir, found: false, cx: (ax === 'x' ? (a0 + a1) / 2 : c) + VOX, cz: ax === 'x' ? c : (a0 + a1) / 2, lastT: 0 };
  const x0 = ax === 'x' ? a0 : c - t / 2, x1 = ax === 'x' ? a1 : c + t / 2, z0 = ax === 'x' ? c - t / 2 : a0, z1 = ax === 'x' ? c + t / 2 : a1;
  addVol(x0, x1, z0, z1, () => (d.k > 0.55 ? -99 : y0 + h), y0, 'sdoor');
  radarAdd(x0, x1, z0, z1, y0);
  SDOORS.push(d); return d;
}
// ワープ(ダストシュート・床のふた・はしご)と、隠し部屋で湧く道具
const G_TELE = [], G_SECRET_ITEMS = [];

// ---------------- 設備(トイレ・シャワー・タンニング・自動ドアなど。人の大きさに合わせる) ----------------
function toiletStall(x0, x1, z0, z1, y0) {
  const cx = (x0 + x1) / 2, P = 0x5a5f68;
  for (const x of [x0, x1]) { BX(x - 0.05, x + 0.05, y0 + 0.2, y0 + 2.9, z0, z1, P); VOL(x - 0.05, x + 0.05, z0, z1, y0, y0 + 2.9); }
  BX(x0, x0 + 0.35, y0 + 0.2, y0 + 2.9, z1 - 0.05, z1 + 0.05, P); BX(x1 - 0.35, x1, y0 + 0.2, y0 + 2.9, z1 - 0.05, z1 + 0.05, P);
  VOL(x0, x0 + 0.35, z1 - 0.05, z1 + 0.05, y0, y0 + 2.9); VOL(x1 - 0.35, x1, z1 - 0.05, z1 + 0.05, y0, y0 + 2.9);
  BX(x0, x1, y0 + 2.9, y0 + 3.0, z1 - 0.06, z1 + 0.06, 0x3a3d44);
  box('gym', 0.07, 2.5, 1.5, x1 - 0.5, y0 + 1.45, z1 - 0.72, 0x6a707a, 0.18);                       // 開いた扉
  BX(x1 - 0.55, x1 - 0.45, y0 + 1.3, y0 + 1.45, z1 - 1.3, z1 - 1.2, COLOR.chrome);
  BX(cx - 0.42, cx + 0.42, y0 + 0.9, y0 + 1.65, z0 + 0.05, z0 + 0.42, COLOR.porcelain);            // タンク
  BX(cx - 0.2, cx + 0.2, y0 + 1.65, y0 + 1.7, z0 + 0.12, z0 + 0.36, COLOR.chrome);
  cyl('gym', 0.34, 0.24, 0.55, cx, y0 + 0.28, z0 + 0.95, COLOR.porcelain, 12);                    // 便器
  cyl('gym', 0.38, 0.38, 0.07, cx, y0 + 0.6, z0 + 0.95, 0xdfe2e6, 14);                              // 便座
  BX(cx - 0.36, cx + 0.36, y0 + 0.62, y0 + 0.72, z0 + 0.42, z0 + 0.62, 0xdfe2e6);
  BX(x0 + 0.06, x0 + 0.12, y0 + 1.0, y0 + 1.4, z0 + 1.0, z0 + 1.45, 0xdfe2e6); BX(x0 + 0.04, x0 + 0.13, y0 + 1.05, y0 + 1.12, z0 + 1.1, z0 + 1.35, 0x2f6fd8); // 洗浄のボタン
  cyl('gym', 0.12, 0.12, 0.12, x1 - 0.16, y0 + 0.85, z0 + 1.0, 0xffffff, 10);                    // 紙
  VOL(cx - 0.42, cx + 0.42, z0, z0 + 1.3, y0, y0 + 0.7);
}
function urinal(xw, z, y0, nx) {
  const xa = Math.min(xw, xw + nx * 0.55), xb = Math.max(xw, xw + nx * 0.55);
  BX(xa, xb, y0 + 0.95, y0 + 2.0, z - 0.36, z + 0.36, COLOR.porcelain);
  BX(Math.min(xw, xw + nx * 0.65), Math.max(xw, xw + nx * 0.65), y0 + 0.8, y0 + 1.0, z - 0.3, z + 0.3, COLOR.porcelain);
  BX(Math.min(xw, xw + nx * 0.12), Math.max(xw, xw + nx * 0.12), y0 + 2.1, y0 + 2.3, z - 0.12, z + 0.12, 0x2a2c31);
  BX(Math.min(xw, xw + nx * 0.14), Math.max(xw, xw + nx * 0.14), y0 + 2.16, y0 + 2.2, z - 0.03, z + 0.03, 0xff4a3a, 'glow');
  for (const s of [-1, 1]) BX(Math.min(xw, xw + nx * 0.95), Math.max(xw, xw + nx * 0.95), y0 + 0.75, y0 + 2.5, z + s * 0.75 - 0.03, z + s * 0.75 + 0.03, 0x5a5f68);
  VOL(xa, xb, z - 0.36, z + 0.36, y0 + 0.75, y0 + 2.0);
}
function showerBooth(x0, x1, z0, z1, y0) {
  const cx = (x0 + x1) / 2;
  for (const x of [x0, x1]) { BX(x - 0.06, x + 0.06, y0, y0 + 2.9, z0, z1, 0x3a3d44); VOL(x - 0.06, x + 0.06, z0, z1, y0, y0 + 2.9); }
  rodW([cx, y0 + 2.75, z0 + 0.02], [cx, y0 + 2.75, z0 + 0.45], 0.03, COLOR.chrome); cyl('gym', 0.16, 0.12, 0.06, cx, y0 + 2.7, z0 + 0.5, COLOR.chrome, 12);
  rodW([cx - 0.45, y0 + 0.9, z0 + 0.05], [cx - 0.45, y0 + 2.4, z0 + 0.05], 0.025, COLOR.chrome);   // スライドバー
  BX(cx - 0.18, cx + 0.18, y0 + 1.25, y0 + 1.5, z0 + 0.02, z0 + 0.12, COLOR.chrome);               // 水栓
  BX(cx + 0.25, cx + 0.95, y0 + 1.55, y0 + 1.6, z0 + 0.02, z0 + 0.25, COLOR.chrome);                // 棚とボトル
  [0xffffff, 0xff9ac8, 0x9dffb0].forEach((c, k) => cyl('gym', 0.08, 0.08, 0.32, cx + 0.38 + k * 0.22, y0 + 1.76, z0 + 0.14, c, 8));
  BX(cx - 0.2, cx + 0.2, y0 + 0.01, y0 + 0.02, z0 + 0.9, z0 + 1.3, 0x0b0b0c);                       // 排水口
  BX(x0 + 0.08, x0 + 0.14, y0 + 0.1, y0 + 2.5, z1 - 0.02, z1 + 1.0, 0xbfe6ff, 'glassWall');         // 開いたガラス扉
  BX(x0 + 0.04, x0 + 0.18, y0 + 1.1, y0 + 1.6, z1 + 0.85, z1 + 0.9, COLOR.chrome);
}
function sinkRow(axis, c, a0, a1, y0, n, face) {   // 洗面台:axis='z' は x=c の壁ぞい(face=+1 なら +x 向き)
  const L = a1 - a0, step = L / n;
  if (axis === 'z') {
    const xa = Math.min(c, c + face * 1.1), xb = Math.max(c, c + face * 1.1);
    BX(xa, xb, y0 + 1.15, y0 + 1.3, a0, a1, 0x2a2c31); BX(xa, xb, y0 + 0.35, y0 + 1.15, a0, a1, 0x16171a); BX(xa, xb, y0 + 1.3, y0 + 1.33, a0, a1, COLOR.wood);
    VOL(xa, xb, a0, a1, y0, y0 + 1.33); radarAdd(xa, xb, a0, a1, y0);
    quad('gMirror', c + face * 0.04, y0 + 2.6, (a0 + a1) / 2, face, 0, L - 0.2, 1.7, null);
    BX(Math.min(c, c + face * 0.06), Math.max(c, c + face * 0.06), y0 + 3.45, y0 + 3.55, a0, a1, 0xfff1c8, 'glow');
    for (let k = 0; k < n; k++) { const z = a0 + step * (k + 0.5); cyl('gym', 0.32, 0.24, 0.12, c + face * 0.6, y0 + 1.36, z, COLOR.porcelain, 14); rodW([c + face * 0.15, y0 + 1.33, z], [c + face * 0.15, y0 + 1.65, z], 0.035, COLOR.chrome); rodW([c + face * 0.15, y0 + 1.65, z], [c + face * 0.4, y0 + 1.62, z], 0.03, COLOR.chrome); }
  } else {
    const za = Math.min(c, c + face * 1.1), zb = Math.max(c, c + face * 1.1);
    BX(a0, a1, y0 + 1.15, y0 + 1.3, za, zb, 0x2a2c31); BX(a0, a1, y0 + 0.35, y0 + 1.15, za, zb, 0x16171a); BX(a0, a1, y0 + 1.3, y0 + 1.33, za, zb, COLOR.wood);
    VOL(a0, a1, za, zb, y0, y0 + 1.33); radarAdd(a0, a1, za, zb, y0);
    quad('gMirror', (a0 + a1) / 2, y0 + 2.6, c + face * 0.04, 0, face, L - 0.2, 1.7, null);
    for (let k = 0; k < n; k++) { const x = a0 + step * (k + 0.5); cyl('gym', 0.32, 0.24, 0.12, x, y0 + 1.36, c + face * 0.6, COLOR.porcelain, 14); rodW([x, y0 + 1.33, c + face * 0.15], [x, y0 + 1.65, c + face * 0.15], 0.035, COLOR.chrome); }
  }
}
function tanBed(cx, z0, z1, y0) {
  BX(cx - 0.95, cx + 0.95, y0, y0 + 0.85, z0, z1, 0xd9dde3); BX(cx - 0.97, cx + 0.97, y0 + 0.2, y0 + 0.3, z0, z1, 0x7a5cff, 'glow');
  floorQuad('gTan', cx - 0.75, z0 + 0.2, cx + 0.75, z1 - 0.2, y0 + 0.87, null);
  const L = z1 - z0, g = new THREE.BoxGeometry(1.9, 0.35, L); g.translate(0, 0, L / 2); g.rotateX(-0.55); g.translate(cx, y0 + 1.15, z0); bag('gym', colorize(g, 0xd9dde3));
  const g2 = new THREE.BoxGeometry(1.5, 0.03, L - 0.4); g2.translate(0, -0.2, L / 2); g2.rotateX(-0.55); g2.translate(cx, y0 + 1.15, z0); bag('glow', colorize(g2, 0xb38bff));
  BX(cx - 0.95, cx - 0.6, y0 + 0.85, y0 + 1.25, z0, z0 + 0.4, 0x2a2c31);
  VOL(cx - 0.95, cx + 0.95, z0, z1, y0, y0 + 1.3); radarAdd(cx - 0.95, cx + 0.95, z0, z1, y0);
}
function tanStand(cx, cz, y0) {
  cyl('gym', 1.0, 1.0, 3.0, cx, y0 + 1.5, cz, 0xd9dde3, 8); cyl('gym', 1.05, 1.05, 0.25, cx, y0 + 3.1, cz, 0x2a2c31, 8);
  quad('gTan', cx, y0 + 1.5, cz + 1.0, 0, 1, 1.1, 2.5, null); BX(cx - 0.6, cx + 0.6, y0 + 2.85, y0 + 2.95, cz + 0.95, cz + 1.05, 0xb38bff, 'glow');
  VOL(cx - 1.0, cx + 1.0, cz - 1.0, cz + 1.0, y0, y0 + 3.2); radarAdd(cx - 1.0, cx + 1.0, cz - 1.0, cz + 1.0, y0);
}
function autoDoor(x0, x1, z, y0, h) {   // 南向きの壁(z 一定)の自動ドア。閉まった状態
  const cx = (x0 + x1) / 2, AL = 0x8f959e, leaf = 1.45, a = cx - leaf, b = cx + leaf;
  BX(x0 - 0.15, x1 + 0.15, y0 + h, y0 + h + 0.6, z - 0.25, z + 0.25, 0x2a2c31);
  for (const s of [-1, 1]) { BX(cx - 0.35, cx + 0.35, y0 + h + 0.12, y0 + h + 0.4, z + s * 0.25, z + s * 0.32, 0x111114); BX(cx - 0.05, cx + 0.05, y0 + h + 0.22, y0 + h + 0.3, z + s * 0.32, z + s * 0.34, 0xff4a3a, 'glow'); }
  for (const x of [x0, x1]) BX(x - 0.12, x + 0.12, y0, y0 + h, z - 0.15, z + 0.15, AL);
  for (const [l, r] of [[x0 + 0.12, a], [b, x1 - 0.12]]) if (r - l > 0.2) { BX(l, r, y0, y0 + h, z - 0.03, z + 0.03, 0xbfe6ff, 'glassWall'); BX(l, r, y0, y0 + 0.15, z - 0.08, z + 0.08, AL); }
  for (const [l, r] of [[a, cx], [cx, b]]) {
    BX(l + 0.06, r - 0.06, y0 + 0.12, y0 + h - 0.1, z - 0.03, z + 0.03, 0xbfe6ff, 'glassWall');
    BX(l, l + 0.06, y0, y0 + h, z - 0.07, z + 0.07, AL); BX(r - 0.06, r, y0, y0 + h, z - 0.07, z + 0.07, AL);
    BX(l, r, y0, y0 + 0.12, z - 0.07, z + 0.07, AL); BX(l, r, y0 + h - 0.1, y0 + h, z - 0.07, z + 0.07, AL);
    quad('gAdoor', (l + r) / 2, y0 + 1.5, z + 0.075, 0, 1, 0.9, 0.45, null); quad('gAdoor', (l + r) / 2, y0 + 1.5, z - 0.075, 0, -1, 0.9, 0.45, null);
  }
  BX(x0, x1, y0, y0 + 0.02, z - 0.3, z + 0.3, AL);
  VOL(x0 - 0.1, x1 + 0.1, z - 0.2, z + 0.2, y0, y0 + h + 0.6); radarAdd(x0, x1, z - 0.2, z + 0.2, y0);
}
function sofa(x0, x1, z0, z1, y0, back) {   // back: 背もたれの側 'n'|'s'|'e'|'w'
  const C = 0x2a2b30; BX(x0, x1, y0, y0 + 0.75, z0, z1, C); BX(x0 + 0.1, x1 - 0.1, y0 + 0.75, y0 + 0.85, z0 + 0.1, z1 - 0.1, 0x3a3c42);
  if (back === 's') BX(x0, x1, y0 + 0.75, y0 + 1.6, z1 - 0.3, z1, C); if (back === 'n') BX(x0, x1, y0 + 0.75, y0 + 1.6, z0, z0 + 0.3, C);
  if (back === 'e') BX(x1 - 0.3, x1, y0 + 0.75, y0 + 1.6, z0, z1, C); if (back === 'w') BX(x0, x0 + 0.3, y0 + 0.75, y0 + 1.6, z0, z1, C);
  VOL(x0, x1, z0, z1, y0, y0 + 0.85); radarAdd(x0, x1, z0, z1, y0);
}
function stool(x, z, y0) { cyl('gym', 0.32, 0.32, 0.12, x, y0 + 1.15, z, 0x2a2b30, 12); rodW([x, y0, z], [x, y0 + 1.1, z], 0.05, COLOR.chrome); cyl('gym', 0.3, 0.3, 0.04, x, y0 + 0.02, z, COLOR.chrome, 12); VOL(x - 0.3, x + 0.3, z - 0.3, z + 0.3, y0, y0 + 1.2); }
const aisleLine = (x0, z0, x1, z1, y) => BX(x0, x1, y + 0.014, y + 0.04, z0, z1, COLOR.accent);
function aisle(x0, z0, x1, z1, y, edges) {   // 太い通路:明るい床+縁の黄色い線(edges = 'NSWE' のうち線を引く辺)
  floorT('gAisle', x0, z0, x1, z1, y + 0.013, 4);
  if (edges.includes('N')) aisleLine(x0, z0 + 0.15, x1, z0 + 0.3, y); if (edges.includes('S')) aisleLine(x0, z1 - 0.3, x1, z1 - 0.15, y);
  if (edges.includes('W')) aisleLine(x0 + 0.15, z0, x0 + 0.3, z1, y); if (edges.includes('E')) aisleLine(x1 - 0.3, z0, x1 - 0.15, z1, y);
}
function hangSign(name, w, x, y, z, nz, top) { sign(name, w, x, y, z, 0, nz); for (const s of [-1, 1]) BX(x + s * w * 0.4 - 0.02, x + s * w * 0.4 + 0.02, y, top, z - 0.02, z + 0.02, 0x0a0a0a); }

// =====================================================================
//  建物を作る
// =====================================================================
{
  // 外の地面と街(夜)
  floorT('gConc', -100, -80, 200, 0, -0.02, 6); floorT('gConc', -100, GD, 200, 150, -0.02, 6); floorT('gConc', -100, 0, 0, GD, -0.02, 6); floorT('gConc', GW, 0, 200, GD, -0.02, 6);
  for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2, r = 130 + srand() * 30, h = 25 + srand() * 70, w = 14 + srand() * 16; BX(48 + Math.cos(a) * r - w / 2, 48 + Math.cos(a) * r + w / 2, 0, h, 32 + Math.sin(a) * r - w / 2, 32 + Math.sin(a) * r + w / 2, [0x2a2e38, 0x23262f, 0x30343e][k % 3], 'city'); }

  // ----- 床 -----
  const h1 = [holeOf(SB1), holeOf(SB2)], h2 = [holeOf(ST1), holeOf(ST2)];
  for (const r of subRects({ x0: 0, x1: GW, z0: 0, z1: GD }, h1)) {
    floorT('gRubber', r.x0, r.z0, r.x1, r.z1, -0.002, 1.25);
    VOL(r.x0, r.x1, r.z0, r.z1, H0, 0, 'deck'); BX(r.x0, r.x1, H0, -0.01, r.z0, r.z1, 0x111114);
    floorT('gCeil', r.x0, r.z0, r.x1, r.z1, H0 - 0.01, 6);
  }
  floorT('gWood', 0, 44, 36, GD, 0.012, 4);            // ロビー
  floorT('gTile', 0, 16, 17, 44, 0.012, 1.6);          // ロッカー
  floorT('gWood', 17, 16, 36, 44, 0.012, 4);           // スタジオ
  floorT('gSlate', 0, 2.6, 13, 16, 0.012, 1.6);        // シャワー
  floorT('gTileW', 13, 2.6, 24, 16, 0.012, 1.4);       // トイレ
  floorT('gTile', 24, 2.6, 36, 16, 0.012, 1.6);        // タンニング
  floorT('gConc', 0, 0, GW, 2.6, 0.012, 3);            // 裏通路
  for (const r of subRects({ x0: 0, x1: GW, z0: 0, z1: GD }, h2)) {
    floorT('gRubber', r.x0, r.z0, r.x1, r.z1, F2 + 0.01, 1.25); floorT('gCeil', r.x0, r.z0, r.x1, r.z1, H1 - 0.01, 6);
    BX(r.x0, r.x1, H1, F2, r.z0, r.z1, 0x111114); VOL(r.x0, r.x1, r.z0, r.z1, H1, F2, 'deck');
  }
  floorT('gCeil', 0, 0, GW, GD, H2 - 0.01, 6); BX(-0.4, GW + 0.4, H2, H2 + 0.6, -0.4, GD + 0.4, 0x2a2b30); VOL(-1, GW + 1, -1, GD + 1, H2, H2 + 0.6, 'ceil');
  // 太い通路(1階:入口から東西 + 南北、2階:東西2本 + 南北)
  aisle(36.2, 44, GW - 0.25, 51, 0, 'NS'); aisle(62, 2.75, 69, 44, 0, 'WE'); aisle(62, 51, 69, GD - 0.25, 0, 'WE');
  aisle(0.25, 21.5, GW - 0.25, 28.5, F2, 'NS'); aisle(0.25, 46, GW - 0.25, 52, F2, 'NS'); aisle(62, 28.5, 69, 46, F2, 'WE');
  // 地下の床:周回トラックと人工芝
  floorT('gTrack', 0.3, 0.3, GW - 0.3, 3.7, B1 + 0.01, 3); floorT('gTrack', 0.3, GD - 3.7, GW - 0.3, GD - 0.3, B1 + 0.01, 3);
  floorT('gTrack', 0.3, 3.7, 3.7, GD - 3.7, B1 + 0.01, 3); floorT('gTrack', GW - 3.7, 3.7, GW - 0.3, GD - 3.7, B1 + 0.01, 3);
  floorT('gTurf', 3.7, 3.7, GW - 3.7, GD - 3.7, B1 + 0.01, 2);
  for (const [x0, z0, x1, z1] of [[0.3, 2.0, GW - 0.3, 2.06], [0.3, GD - 2.06, GW - 0.3, GD - 2.0], [2.0, 2.0, 2.06, GD - 2.0], [GW - 2.06, 2.0, GW - 2.0, GD - 2.0]]) BX(x0, x1, B1 + 0.01, B1 + 0.03, z0, z1, 0xe8e8e8);

  // ----- 外壁(地下から屋上まで) -----
  wallX(0, 0, GW, B1, H2, [], 0.5); wallZ(0, 0, GD, B1, H2, [], 0.5); wallZ(GW, 0, GD, B1, H2, [], 0.5);
  wallX(GD, 0, GW, B1, 0, [], 0.5); wallX(GD, 0, GW, 0, F2, [[14, 22, 4.6]], 0.5); wallX(GD, 0, GW, F2, H2, [], 0.5);
  for (let x = 12; x < 92; x += 8.4) quad('gWin', x + 3.7, F2 + 4.2, GD - 0.28, 0, -1, 7.4, 3.7, null);
  for (let z = 14; z < 60; z += 8.4) quad('gWin', GW - 0.28, F2 + 4.2, z + 3.7, -1, 0, 7.4, 3.7, null);
  for (let z = 52; z < 60; z += 8.4) quad('gWin', GW - 0.28, 4.0, z + 3.7, -1, 0, 7.4, 3.7, null);
  quad('gLogo', 48, F2 + 7.8, GD + 0.28, 0, 1, 22, 5.5, null);
  for (const y of [H1 - 0.6, H2 - 0.6, H0 - 0.6]) coveX(0, 0.3, GW - 0.3, y, 1);

  // ===== 1階 =====
  // 北の裏通路(スタッフ用)。隠し扉で シャワー室・フリーウエイトの西・東 とつながる
  wallX(2.6, 0, GW, 0, H1, [[8.25, 9.85, 3.2], [37.2, 38.8, 4.8], [93.6, 95.2, 4.8]], 0.3);
  secretDoor('wall', 'x', 2.6, 8.25, 9.85, 0, 3.2, 1); secretDoor('mirror', 'x', 2.6, 37.2, 38.8, 0, 4.8, 1); secretDoor('mirror', 'x', 2.6, 93.6, 95.2, 0, 4.8, 1);
  for (let x = 4; x < 92; x += 11) { BX(x, x + 2.4, 0, 1.6, 0.3, 1.0, [0x3a3b40, 0x5a4a30, 0x2f3a4a][Math.round(x) % 3]); VOL(x, x + 2.4, 0.3, 1.0, 0, 1.6); }   // 段ボール・道具箱
  for (const y of [7.5, 8.3]) BX(0.3, GW - 0.3, y, y + 0.25, 0.4, 0.65, 0x50535a);   // 配管
  for (let x = 6; x < 92; x += 16) { BX(x, x + 1.2, 6.8, 6.9, 1.2, 1.5, 0xffe2a8, 'glow'); }
  floorQuad('gHazard', 22, 0.5, 24, 2.3, 0.03, [0, 0, 2, 2]); BX(22.6, 23.4, 0.03, 0.06, 1.25, 1.55, 0x111114);   // 床のふた(地下の倉庫へ)
  G_TELE.push({ x0: 22.2, x1: 23.8, z0: 0.6, z1: 2.2, y: 0, to: { x: 67.5, z: 8.6, y: B1 }, msg: '🕳️ 床のふたから地下の倉庫へ!' });

  // 西:受付・ロッカー・水まわり・スタジオの壁
  wallZ(36, 2.6, GD, 0, H1, [[24, 28, 4.2], [44.6, 50.4, 5.0]]);
  wallX(44, 0, 36, 0, H1, [[2.5, 6, 3.4], [29, 32.5, 3.4]]);
  wallX(16, 0, 36, 0, H1, [[3, 6, 3.4], [14, 16.4, 3.4], [29, 31.4, 3.4]]);
  wallZ(17, 16, 44, 0, H1, []); wallZ(13, 2.6, 16, 0, H1, []); wallZ(24, 2.6, 16, 0, H1, []);
  woodPanelX(44, 0, 36, 0, 5.5, 1); woodPanelZ(36, 51, 64, 0, 5.5, -1);
  sign('LOCKER & BATH', 4.8, 4.25, 4.4, 44.22, 0, 1); sign('STUDIO', 3.6, 30.75, 4.4, 44.22, 0, 1);
  sign('SHOWER', 3.2, 4.5, 4.2, 16.22, 0, 1); sign('TOILET', 3.2, 15.2, 4.2, 16.22, 0, 1); sign('TANNING', 3.2, 30.2, 4.2, 16.22, 0, 1);

  // --- 風除室と自動ドア(2重) ---
  autoDoor(14, 22, GD - 0.1, 0, 3.4); BX(14, 22, 3.4, 4.6, GD - 0.3, GD + 0.1, 0x2a2c31);
  wallX(59.5, 13, 23, 0, 4.6, [[14.5, 21.5, 3.4]], 0.2, 0x2a2c31); autoDoor(14.5, 21.5, 59.5, 0, 3.4);
  for (const x of [13, 23]) { BX(x - 0.06, x + 0.06, 0, 4.6, 59.5, GD - 0.25, 0xbfe6ff, 'glassWall'); BX(x - 0.1, x + 0.1, 4.4, 4.6, 59.5, GD - 0.25, 0x8f959e); VOL(x - 0.1, x + 0.1, 59.5, GD, 0, 4.6); }
  BX(13.1, 22.9, 0.012, 0.03, 59.7, GD - 0.3, 0x1a1a1d); sign('WELCOME', 5, 18, 5.4, 59.38, 0, 1);
  // --- 下駄箱とベンチ(靴を履きかえる) ---
  BX(1, 12.5, 0, 2.4, GD - 1.4, GD - 0.25, 0x6e4c2e); quad('gShoe', 6.75, 1.2, GD - 1.42, 0, -1, 11.4, 2.3, [0, 0, 5, 1]); VOL(1, 12.5, GD - 1.4, GD, 0, 2.4); radarAdd(1, 12.5, GD - 1.4, GD, 0);
  BX(2, 11, 0, 0.55, 59.8, 60.6, COLOR.wood); VOL(2, 11, 59.8, 60.6, 0, 0.55); sign('SHOES OFF', 3.2, 6.75, 3.2, GD - 0.27, 0, -1);
  // --- 自販機・ウォーターサーバー・AED ---
  for (const x of [24.6, 26.8]) { BX(x - 1.0, x + 1.0, 0, 2.6, GD - 1.6, GD - 0.25, 0xd8342c); quad('gVend', x, 1.3, GD - 1.62, 0, -1, 1.8, 2.4, null); VOL(x - 1.0, x + 1.0, GD - 1.6, GD, 0, 2.6); radarAdd(x - 1.0, x + 1.0, GD - 1.6, GD, 0); }
  BX(34.9, 35.75, 0, 1.4, 53.5, 54.3, 0xe9e9e6); cyl('gym', 0.3, 0.3, 0.7, 35.3, 1.75, 53.9, 0x6fc8ff, 12); VOL(34.9, 35.75, 53.5, 54.3, 0, 2.1);
  BX(35.6, 35.8, 1.6, 2.4, 55.2, 55.9, 0xd8342c); BX(35.55, 35.6, 1.85, 2.15, 55.35, 55.75, 0xffffff);
  // --- 受付カウンター(西)とプロテインバー(東) ---
  BX(8, 28, 0, 1.45, 49.8, 51.2, 0x0e0f11); BX(7.9, 28.1, 1.45, 1.56, 49.7, 51.3, COLOR.wood); BX(8, 28, 0.7, 0.82, 51.2, 51.24, COLOR.accent, 'glow');
  BX(8, 18, 1.56, 1.9, 51.0, 51.4, 0x2a2c31); BX(7.95, 18.05, 1.9, 1.95, 50.95, 51.45, COLOR.wood);   // 受付の高い台
  VOL(7.9, 28.1, 49.7, 51.45, 0, 1.95); radarAdd(7.9, 28.1, 49.7, 51.45, 0);
  quad('gLogo', 13, 0.8, 51.25, 0, 1, 4.4, 1.1, null);
  for (const x of [10.5, 14.5]) { BX(x - 0.06, x + 0.06, 1.56, 2.0, 50.35, 50.45, 0x111114); BX(x - 0.55, x + 0.55, 2.0, 2.65, 50.4, 50.5, 0x111114); quad('gMon', x, 2.32, 50.38, 0, -1, 1.0, 0.6, null); }
  BX(16.6, 17.0, 1.95, 2.05, 51.0, 51.3, 0x2a2c31); BX(16.65, 16.95, 2.05, 2.07, 51.05, 51.25, 0x9dffb0, 'glow');        // カードリーダー
  BX(12.2, 12.9, 1.95, 2.6, 51.15, 51.25, 0x111114); quad('gKiosk', 12.55, 2.27, 51.27, 0, 1, 0.6, 0.6, null);         // タブレット
  cyl('gym', 0.1, 0.12, 0.08, 9, 1.99, 51.2, COLOR.chrome, 10);                                                        // 呼び鈴
  BX(19, 27.5, 1.56, 1.62, 50.0, 50.8, 0x2a2c31);
  for (let k = 0; k < 9; k++) cyl('gym', 0.12, 0.1, 0.42, 19.4 + k * 0.6, 1.83, 50.3, [0x111114, 0xf5c400, 0xffffff, 0x2f6fd8][k % 4], 10);  // シェイカー
  BX(26.4, 27.2, 1.56, 1.9, 50.1, 50.7, 0x2a2c31); cyl('gym', 0.22, 0.16, 0.55, 26.8, 2.2, 50.4, 0xbfe6ff, 10);         // ブレンダー
  for (const x of [19.6, 21.3, 25.7, 27.4]) stool(x, 52.4, 0);
  // 後ろの壁:ロゴ・商品棚・メニュー
  quad('gLogo', 13, 4.6, 44.24, 0, 1, 10, 2.5, null); quad('gMenu', 23.5, 4.4, 44.24, 0, 1, 5.2, 3.9, null); sign('FRONT / PROTEIN BAR', 6, 13, 6.4, 44.24, 0, 1);
  for (let r = 0; r < 3; r++) { BX(8.5, 30, 1.0 + r * 0.9, 1.08 + r * 0.9, 44.2, 45.0, COLOR.woodD); for (let k = 0; k < 26; k++) cyl('gym', 0.22, 0.22, 0.6, 9 + k * 0.8, 1.38 + r * 0.9, 44.6, [0x111114, 0xf5c400, 0xd8342c, 0x2f6fd8, 0xe9e9e6][(k + r) % 5], 10); }
  VOL(8.5, 30, 44.2, 45.0, 0, 3.0); radarAdd(8.5, 30, 44.2, 45.0, 0);
  // プロショップ(西の壁の棚)
  for (let k = 0; k < 4; k++) { BX(0.25, 1.3, 0, 2.6, 46 + k * 3.2, 48.6 + k * 3.2, 0x16171a); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) BX(0.9, 1.3, 0.4 + r * 0.8, 0.9 + r * 0.8, 46.3 + k * 3.2 + c * 0.6, 46.75 + k * 3.2 + c * 0.6, [COLOR.accent, 0xe9e9e6, 0x2f6fd8, 0xd8342c][(r + c + k) % 4]); }
  VOL(0.25, 1.3, 46, 58.8, 0, 2.6); radarAdd(0.25, 1.3, 46, 58.8, 0); sign('PRO SHOP', 4, 1.45, 4.0, 52.4, 1, 0);
  // ラウンジ
  sofa(29.5, 35.6, 61.6, 63.7, 0, 's'); sofa(33.5, 35.6, 57, 61.6, 0, 'e'); BX(30.5, 32.8, 0, 0.6, 58.4, 60.4, COLOR.wood); VOL(30.5, 32.8, 58.4, 60.4, 0, 0.6);
  // 入館ゲート(フラッパーゲート)
  for (const z of [44.75, 47.5, 50.25]) { BX(33.2, 35.7, 0, 1.25, z - 0.17, z + 0.17, 0xd9dde3); BX(33.2, 35.7, 1.25, 1.32, z - 0.17, z + 0.17, COLOR.accent, 'glow'); BX(33.4, 33.9, 1.32, 1.36, z - 0.12, z + 0.12, 0x111114); VOL(33.2, 35.7, z - 0.17, z + 0.17, 0, 1.32); if (z < 50) BX(34.9, 35.0, 0.5, 1.1, z + 0.17, z + 0.45, 0xbfe6ff, 'glassWall'); }
  BX(30.2, 30.8, 0, 1.3, 52.2, 52.8, 0x2a2c31); BX(30.1, 30.9, 1.3, 1.9, 52.45, 52.55, 0x111114); quad('gKiosk', 30.5, 1.6, 52.57, 0, 1, 0.6, 0.55, null); VOL(30.2, 30.8, 52.2, 52.8, 0, 1.9);
  for (let x = 3; x < 34; x += 7) lineLight(x, x + 5, 47, H1 - 1.5), lineLight(x, x + 5, 55, H1 - 1.5);

  // --- ロッカールームとパウダールーム ---
  for (const z of [20, 26, 32]) {
    for (const s of [-1, 1]) quad('gLocker', 5.75, 1.6, z + s * 0.92, 0, s, 9.5, 3.2, [0, 0, 9.5 / 3.5, 1]);
    BX(1, 10.5, 0, 3.2, z - 0.9, z + 0.9, 0x16171a); BX(1, 10.5, 3.2, 3.3, z - 0.95, z + 0.95, COLOR.accent); VOL(1, 10.5, z - 0.9, z + 0.9, 0, 3.3); radarAdd(1, 10.5, z - 0.9, z + 0.9, 0);
  }
  for (const z of [23, 29, 35.5]) { BX(2, 9.5, 0, 0.55, z - 0.3, z + 0.3, COLOR.wood); VOL(2, 9.5, z - 0.3, z + 0.3, 0, 0.55); }
  sinkRow('z', 16.8, 32.5, 43.5, 0, 4, -1); sign('POWDER ROOM', 4.4, 16.62, 4.6, 38, -1, 0);
  for (let k = 0; k < 4; k++) { const z = 32.5 + 2.75 * (k + 0.5); BX(15.95, 16.15, 1.9, 2.15, z + 0.7, z + 1.0, 0x111114); stool(14.6, z, 0); }   // ドライヤー・いす
  BX(13.4, 14.4, 0, 0.12, 29.6, 30.6, 0xe9e9e6); BX(13.7, 14.1, 0.12, 1.1, 29.65, 29.8, 0xe9e9e6); BX(13.6, 14.2, 1.1, 1.35, 29.6, 29.9, 0x111114); BX(13.7, 14.1, 1.2, 1.28, 29.9, 29.92, 0x9dffb0, 'glow');   // 体重計
  for (const z of [24, 30, 38]) lineLight(2, 15, z, H1 - 1.5);

  // --- シャワールーム(個室ブース5つと湯船) ---
  for (let i = 0; i < 5; i++) showerBooth(0.3 + i * 2.5, 2.8 + i * 2.5, 2.75, 6.3, 0);
  BX(0.25, 7.6, 0, 0.9, 9.3, 15.6, 0x3a3b40); floorQuad('gBath', 0.7, 9.7, 7.2, 15.2, 0.75, null, 0x4fa8d8); VOL(0.25, 7.6, 9.3, 15.6, 0, 0.9); radarAdd(0.25, 7.6, 9.3, 15.6, 0);
  rodW([3.9, 0.9, 9.35], [3.9, 1.6, 9.35], 0.06, COLOR.chrome); rodW([3.9, 1.6, 9.35], [3.9, 1.5, 9.8], 0.06, COLOR.chrome);
  for (const z of [8.5, 11.2, 13.9]) { quad('gMirror', 12.62, 2.2, z, -1, 0, 1.0, 1.2, null); BX(12.4, 12.65, 1.0, 1.2, z - 0.25, z + 0.25, COLOR.chrome); }
  lineLight(2, 11, 8, H1 - 2.5); lineLight(2, 11, 13, H1 - 2.5);

  // --- トイレ(個室3・小便器3・洗面台) ---
  for (let i = 0; i < 3; i++) toiletStall(13.3 + i * 2.6, 15.9 + i * 2.6, 2.75, 6.2, 0);
  for (const z of [8.6, 10.8, 13.0]) urinal(23.82, z, 0, -1);
  sinkRow('z', 13.18, 8.0, 13.0, 0, 2, 1);
  BX(13.2, 13.6, 1.6, 2.4, 14.0, 15.0, 0x2a2c31); BX(13.6, 13.65, 1.65, 1.75, 14.1, 14.9, 0x111114);   // ハンドドライヤー
  lineLight(14, 23, 8, H1 - 2.5); lineLight(14, 23, 12.5, H1 - 2.5);

  // --- タンニング(個室3:ベッド型2つ・立ち型1つ) ---
  for (const x of [28, 32]) { BX(x - 0.06, x + 0.06, 0, 3.0, 2.75, 9.5, 0x3a3d44); VOL(x - 0.06, x + 0.06, 2.75, 9.5, 0, 3.0); }
  for (const [x0, x1] of [[24.2, 28], [28, 32], [32, 35.8]]) {
    BX(x0, x0 + 0.6, 0, 3.0, 9.45, 9.55, 0x3a3d44); BX(x1 - 1.6, x1, 0, 3.0, 9.45, 9.55, 0x3a3d44); VOL(x0, x0 + 0.6, 9.45, 9.55, 0, 3.0); VOL(x1 - 1.6, x1, 9.45, 9.55, 0, 3.0);
    BX(x0, x1, 3.0, 3.1, 9.4, 9.6, 0x3a3d44); BX(x1 - 1.55, x1 - 0.05, 0.3, 2.9, 9.6, 9.66, 0x6b3fa0);   // カーテン
    BX(x0 + 0.1, x0 + 0.5, 1.3, 1.9, 9.3, 9.42, 0x111114); BX(x0 + 0.15, x0 + 0.45, 1.55, 1.7, 9.42, 9.44, 0x9dffb0, 'glow');   // タイマー
  }
  tanBed(26.1, 3.1, 7.5, 0); tanBed(30.0, 3.1, 7.5, 0); tanStand(33.9, 5.2, 0);
  BX(24.6, 30, 0, 0.55, 14.4, 15.2, COLOR.wood); VOL(24.6, 30, 14.4, 15.2, 0, 0.55); BX(32.5, 35.6, 0, 1.0, 14.6, 15.6, 0x16171a); for (let k = 0; k < 5; k++) BX(32.8 + k * 0.55, 33.2 + k * 0.55, 1.0, 1.12, 14.9, 15.2, 0x111114); VOL(32.5, 35.6, 14.6, 15.6, 0, 1.12);
  lineLight(25, 35, 12, H1 - 2.5);

  // --- スタジオ ---
  quad('gMirror', 17.4, 2.6, 30, 1, 0, 26, 3.8, null); rodW([17.6, 1.6, 17], [17.6, 1.6, 43], 0.05, COLOR.chrome);
  for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) BX(20.5 + j * 4.5, 23.5 + j * 4.5, 0.014, 0.05, 18.5 + k * 5.5, 20.3 + k * 5.5, [0x2f6fd8, 0x3a3b40, COLOR.accent][(k + j) % 3]);
  BX(30, 35.6, 0, 0.35, 17, 22, 0x2a2b30); VOL(30, 35.6, 17, 22, 0, 0.35);
  for (const [x, z] of [[18.2, 17.2], [35, 42.8]]) { BX(x - 0.5, x + 0.5, 4.5, 5.6, z - 0.4, z + 0.4, 0x111114); }
  for (let z = 19; z < 43; z += 6) lineLight(19, 34, z, H1 - 1.5);

  // ----- 1階:東(フリーウエイトエリア) -----
  // 北の壁:鏡(隠し扉の部分は扉そのものが鏡)
  quad('gMirror', 36.75, 2.4, 2.78, 0, 1, 0.9, 4.8, null); quad('gMirror', 66.2, 2.4, 2.78, 0, 1, 54.8, 4.8, null); quad('gMirror', 95.47, 2.4, 2.78, 0, 1, 0.5, 4.8, null);
  BX(36.2, GW - 0.25, 4.85, 5.0, 2.75, 2.88, COLOR.accent, 'glow'); woodPanelX(2.6, 36.2, GW - 0.25, 5.4, H1 - 1.2, 1);
  sign('DUMBBELL', 8, 50, 8.0, 2.82, 0, 1); sign('POWER RACK', 9, 82, 8.0, 2.82, 0, 1); quad('gLogo', 65.5, 7.6, 2.82, 0, 1, 12, 3, null);
  // 北西:ダンベルとベンチ(狭い通路)
  dumbbellRack(40, 61, 4.0, 0);
  for (let k = 0; k < 8; k++) adjBench(38.5 + k * 3, 9.6, 0, k % 2 ? 0.5 : 0);
  for (let k = 0; k < 8; k++) adjBench(38.5 + k * 3, 15.2, 0, k % 3 === 1 ? 0.8 : 0);
  cableCross(45, 22, 0); dualPulley(57.5, 22, 0, 0);
  dipStation(40, 31, 0); backExt(44.5, 30.5, 0); backExt(47.8, 30.5, 0); abBench(40, 38.5, 0); abBench(44.5, 38.5, 0); plateTree(48, 38.5, 0);
  // 北東:パワーラック・ベンチプレス・スミス
  for (let k = 0; k < 4; k++) powerRack(72.5 + k * 6.2, 6.5, 0);
  for (let k = 0; k < 4; k++) benchPress(71.5 + k * 5.2, 14.5, 0);
  benchPress(92.3, 14.5, 0, true);
  smith(74, 22, 0); smith(80.5, 22, 0, true); powerRack(87.5, 22, 0, true); powerRack(93, 22, 0, true);
  platform(90.5, 31.8, 0); platform(90.5, 39.2, 0); plateTree(71.2, 31, 0); plateTree(71.2, 37.5, 0);
  // 南:ダンベル(2つ目)・ベンチ・ラック・背筋/腹筋
  dumbbellRack(39, 60, GD - 1.4, 0, true);
  for (let k = 0; k < 7; k++) adjBench(39.5 + k * 3.3, 56.6, 0, k % 2 ? 0.5 : 0);
  powerRack(74, 57.5, 0); powerRack(80.5, 57.5, 0); backExt(87.5, 57.5, 0); backExt(91, 57.5, 0); dipStation(94.1, 54.0, 0);
  quad('gLogo', GW - 0.28, 6.0, 30, -1, 0, 14, 3.5, null); sign('FREE WEIGHT', 10, GW - 0.32, 8.4, 46, -1, 0);
  // 階段の島:通路に向いた看板
  for (const [S, T] of [[ST1, SB1], [ST2, SB2]]) {
    BX(S.x0 - 0.6, T.x1 + 0.6, 6.4, 6.65, 43.85, 44.1, COLOR.accent, 'glow'); for (const x of [S.x0 - 0.5, T.x1 + 0.5]) BX(x - 0.02, x + 0.02, 6.65, H1, 43.95, 44.0, 0x0a0a0a);
    sign('2F ↑', 4.0, (S.x0 + S.x1) / 2, 5.7, 44.12, 0, 1); sign('B1 ↓', 4.0, (T.x0 + T.x1) / 2, 5.7, 44.12, 0, 1);
    sign('2F ↑', 4.0, (S.x0 + S.x1) / 2, 5.7, 43.83, 0, -1); sign('B1 ↓', 4.0, (T.x0 + T.x1) / 2, 5.7, 43.83, 0, -1);
  }
  for (let x = 37; x < 94; x += 8) for (const z of [6, 12, 18, 25, 33, 40, 47.5, 56, 61]) lineLight(x, x + 6, z, H1 - 1.6);

  // ----- 階段 -----
  for (const S of [ST1, ST2, SB1, SB2]) stairs(S);

  // ===== 2階(マシンと有酸素) =====
  const Y = F2;
  quad('gMirror', 43, Y + 2.8, 0.28, 0, 1, 85, 4.0, null); BX(0.3, 86, Y + 4.8, Y + 4.95, 0.25, 0.38, COLOR.accent, 'glow');
  woodPanelX(0, 0.3, 86, Y + 5.4, H2 - 1.2, 1); sign('MACHINE', 10, 24, Y + 8.0, 0.5, 0, 1); quad('gLogo', 60, Y + 7.6, 0.5, 0, 1, 16, 4, null);
  // 北:ピンで重さを選ぶマシン 3列(列の間は狭い通路)
  const SEL = Object.keys(SELECT);
  for (let i = 0; i < 19; i++) selectorized(SEL[i % SEL.length], 3 + i * 4.4, 3.6, 0, Y);
  for (let i = 0; i < 19; i++) selectorized(SEL[(i + 7) % SEL.length], 3 + i * 4.4, 10.8, 0, Y);
  for (let i = 0; i < 21; i++) selectorized(SEL[(i + 3) % SEL.length], 3 + i * 4.4, 18.0, 0, Y);
  // 2階のトイレ(北東)
  wallZ(86, 0.25, 12.5, Y, H2, [[8.8, 11.2, 3.4]], 0.3); wallX(12.5, 86, GW - 0.25, Y, H2, [], 0.3); sign('TOILET', 3, 85.83, Y + 4.4, 10, -1, 0);
  floorT('gTileW', 86, 0.25, GW - 0.25, 12.5, Y + 0.012, 1.4);
  toiletStall(88.4, 91.0, 0.3, 3.75, Y); toiletStall(91.0, 93.6, 0.3, 3.75, Y); urinal(GW - 0.27, 6.5, Y, -1); sinkRow('x', 12.32, 88.5, 93.5, Y, 2, -1);
  // 真ん中:プレートを差すマシン 2列(マシンの間は人ひとり分)
  const PL = Object.keys(PLATE);
  for (let i = 0; i < 11; i++) plateLoaded(PL[i % PL.length], 2.2 + i * 4.4, 32.2, 0, Y);
  for (let i = 0; i < 11; i++) plateLoaded(PL[(i + 11) % PL.length], 2.2 + i * 4.4, 41.0, 0, Y);
  sign('PLATE LOADED', 9, 24, Y + 6.5, 28.6, 0, 1);
  cableCross(87.6, 32.5, Y); dualPulley(83.5, 41.5, Y, 0); dualPulley(91.5, 41.5, Y, 0); plateTree(71.3, 32, Y); plateTree(71.3, 39, Y);
  // ストレッチエリア(2つの階段の穴の間)
  for (let z = 29.5; z < 45; z += 3.1) BX(55.6, 61.4, Y + 0.012, Y + 0.05, z, z + 2.6, [0x2f6fd8, 0x3a3b40, COLOR.accent][Math.round(z) % 3]);
  hangSign('STRETCH', 4, 58.5, Y + 4.8, 29.2, 1, H2);
  for (const S of [ST1, ST2]) { hangSign('1F ↓', 3.6, (S.x0 + S.x1) / 2, Y + 4.4, 28.2, -1, H2); }
  // 南:有酸素(窓の方を向いて走る)
  for (let k = 0; k < 18; k++) treadmill(12.5 + k * 2.8, 60.4, Y);
  [uprightBike, uprightBike, recumbent, recumbent, crossTrainer, crossTrainer, crossTrainer, stairClimber, stairClimber].forEach((fn, k) => fn(70.5 + k * 3, 60.4, Y));
  for (let k = 0; k < 16; k++) [uprightBike, recumbent, crossTrainer, uprightBike][k % 4](12.5 + k * 3.1, 54.8, Y);
  sign('CARDIO', 7, 36, Y + 7.4, GD - 0.3, 0, -1);
  // VIPルーム(南西の隠し部屋):木目の壁に見える隠し扉、奥にダストシュート
  wallZ(10, 52, GD, Y, H2, [[55.2, 56.8, 3.2]], 0.3); wallX(52, 0.25, 10, Y, H2, [], 0.3);
  woodPanelZ(10, 52.2, 55.2, Y, Y + 4.2, 1); woodPanelZ(10, 56.8, 63.7, Y, Y + 4.2, 1); woodPanelZ(10, 55.2, 56.8, Y + 3.2, Y + 4.2, 1);
  secretDoor('wood', 'z', 10, 55.2, 56.8, Y, 3.2, -1);
  floorT('gWood', 0.25, 52, 10, GD - 0.25, Y + 0.012, 4); sign('VIP ROOM', 4, 5.1, Y + 4.2, 52.17, 0, 1);
  sofa(0.3, 2.3, 53, 58, Y, 'w'); sofa(2.3, 7, 52.3, 54.2, Y, 'n'); BX(3.4, 6.2, Y, Y + 0.55, 55.2, 57.2, COLOR.wood); VOL(3.4, 6.2, 55.2, 57.2, Y, Y + 0.55);
  BX(7.8, 9.7, Y, Y + 3.2, 59, 63.7, 0x16171a); for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) cyl('gym', 0.15, 0.2, 0.55, 7.7, Y + 0.9 + r * 0.9, 59.6 + k * 1.1, COLOR.accent, 8); VOL(7.8, 9.7, 59, 63.7, Y, Y + 3.2); radarAdd(7.8, 9.7, 59, 63.7, Y);
  floorQuad('gHazard', 0.6, 60.8, 3.2, 63.4, Y + 0.03, [0, 0, 2.5, 2.5]); BX(0.9, 2.9, Y + 0.03, Y + 0.05, 61.1, 63.1, 0x050505);
  BX(0.4, 3.4, Y + 2.6, Y + 2.9, 60.6, 63.6, 0x2a2c31); sign('B1 ↓', 2.4, 1.9, Y + 2.2, 60.55, 0, 1);
  G_TELE.push({ x0: 0.9, x1: 2.9, z0: 61.1, z1: 63.1, y: Y, to: { x: 74, z: 8.6, y: B1 }, msg: '🌀 ダストシュートで地下の倉庫へ!' });
  G_SECRET_ITEMS.push({ x: 4.8, z: 59.5, y: Y, type: 'tequila', t: 3 });
  lineLight(2, 8, 57, H2 - 2);
  for (let x = 3; x < 94; x += 8) for (const z of [6, 14, 25, 33, 41, 49, 57]) lineLight(x, x + 6, z, H2 - 1.6);

  // ===== 地下1階:ハイブリッドレースの会場 =====
  const Yb = B1;
  quad('gLogo', 48, -3.5, 0.3, 0, 1, 18, 4.5, null); sign('HYBRID RACE ZONE', 14, 20, -2.5, 0.3, 0, 1); sign('1 LAP = トラック1周', 10, 78, -2.5, 0.3, 0, 1);
  sign('SKI / ROW', 8, 0.32, -3.2, 12, 1, 0); sign('WALL BALLS', 8, 0.32, -3.2, 26, 1, 0); sign('BURPEE BROAD JUMP', 10, 0.32, -3.2, 36, 1, 0); sign('WARM UP', 7, 0.32, -3.2, 50, 1, 0);
  sign('FARMERS CARRY', 9, GW - 0.32, -3.2, 18, -1, 0); sign('SANDBAG LUNGES', 9, GW - 0.32, -3.2, 10, -1, 0); sign('SLED PUSH / PULL', 10, GW - 0.32, -3.2, 52, -1, 0); sign('STATION 1-8', 8, GW - 0.32, -3.2, 34, -1, 0);
  // スタート/フィニッシュのゲート(南のトラックの上)
  for (const x of [18, 28]) { BX(x - 0.3, x + 0.3, Yb, Yb + 6, GD - 4, GD - 3.6, 0x0e0f11); BX(x - 0.3, x + 0.3, Yb, Yb + 6, GD - 0.4, GD - 0.1, 0x0e0f11); }
  BX(17.7, 28.3, Yb + 5.4, Yb + 6.4, GD - 4, GD - 0.1, 0x0e0f11); BX(17.8, 28.2, Yb + 5.3, Yb + 5.45, GD - 3.9, GD - 0.2, COLOR.accent, 'glow');
  sign('START / FINISH', 9, 23, Yb + 5.9, GD - 4.02, 0, -1); BX(18, 28, Yb + 0.012, Yb + 0.04, GD - 2.1, GD - 1.7, 0xffffff);
  // 1. スキー 13台 / 5. ローイング 13台(北西)
  for (let k = 0; k < 13; k++) skiErg(7 + k * 3.6, 8.2, Yb, 0);
  for (let k = 0; k < 13; k++) rower(7 + k * 3.6, 16.6, Yb, 0);
  // 8. ウォールボール(長いリグ)
  wallballRig(6, 52, 25.2, Yb);
  // 4. バーピーブロードジャンプ(4レーン)
  for (let k = 0; k < 4; k++) { const z = 31.5 + k * 3; floorT('gCarpet', 8, z - 1.25, 52, z + 1.25, Yb + 0.02, 2.5); for (let x = 10; x < 52; x += 2.4) BX(x, x + 0.08, Yb + 0.03, Yb + 0.05, z - 1.15, z + 1.15, 0xe8e8e8); }
  TRAINS.push({ name: 'バーピーブロードジャンプ', stat: 'speed', zx: 6, zz: 33, zy: Yb, closed: 0, col: 0x4fd8ff, r: 0.85 }, { name: 'バーピーブロードジャンプ', stat: 'speed', zx: 6, zz: 39, zy: Yb, closed: 0, col: 0x4fd8ff, r: 0.85 });
  // 2. スレッドプッシュ 4レーン / 3. スレッドプル 2レーン(南)
  for (let k = 0; k < 6; k++) {
    const z = 46.7 + k * 2.3; floorT('gCarpet', 30, z - 1.1, 90, z + 1.1, Yb + 0.02, 2.2);
    for (const sx of [33, 88]) { place(sx, Yb, z, sx < 50 ? Math.PI / 2 : -Math.PI / 2); sled(0, 0); footprint(-0.4, 0.4, -0.55, 0.55, 0.8); if (k >= 4) ROD([0, 0.2, 0.6], [0, 0.02, 7], 0.02, 0xc9a26a); }
    TRAINS.push({ name: k < 4 ? 'スレッドプッシュ' : 'スレッドプル', stat: k < 4 ? 'power' : 'range', zx: 29.4, zz: z, zy: Yb, closed: 0, col: 0x4fd8ff, r: 0.85 });
  }
  // 6. ファーマーズキャリー(ケトルベルのレーン)
  for (let k = 0; k < 3; k++) { const z = 15.3 + k * 3; floorT('gCarpet', 63, z - 1.2, 78, z + 1.2, Yb + 0.02, 2.4); for (const x of [64.5, 76.5]) { place(x, Yb, z, 0); for (const s of [-1, 1]) { BALL(0.16, s * 0.25, 0.16, 0, 0x1a1a1d); ROD([s * 0.25 - 0.08, 0.3, 0], [s * 0.25 + 0.08, 0.3, 0], 0.02, 0x1a1a1d); } footprint(-0.45, 0.45, -0.2, 0.2, 0.35); } }
  TRAINS.push({ name: 'ファーマーズキャリー', stat: 'def', zx: 70.5, zz: 18.3, zy: Yb, closed: 0, col: 0x4fd8ff, r: 0.85 });
  // 7. サンドバッグランジ
  floorT('gCarpet', 86.2, 5, 91.8, 24, Yb + 0.02, 2.8);
  for (let k = 0; k < 8; k++) { place(87.5 + (k % 2) * 3, Yb, 6.5 + Math.floor(k / 2) * 4.5, Math.PI / 2); LB(0.65, 0.26, 0.32, 0, 0.13, 0, 0x4a4a3a); LB(0.5, 0.04, 0.05, 0, 0.27, 0, 0x1a1a1d); }
  TRAINS.push({ name: 'サンドバッグランジ', stat: 'speed', zx: 89, zz: 15.2, zy: Yb, closed: 0, col: 0x4fd8ff, r: 0.85 });
  // 審判席とトランジション(柵で区切ったレーン)
  BX(63, 77, Yb, Yb + 1.2, 30.6, 31.8, 0x16171a); BX(62.9, 77.1, Yb + 1.2, Yb + 1.28, 30.5, 31.9, COLOR.accent); VOL(63, 77, 30.6, 31.8, Yb, Yb + 1.28); radarAdd(63, 77, 30.6, 31.8, Yb);
  for (let k = 0; k < 5; k++) { BX(64 + k * 3, 64.9 + k * 3, Yb + 1.28, Yb + 1.33, 30.9, 31.5, 0x2a2c31); BX(64 + k * 3, 64.9 + k * 3, Yb + 1.33, Yb + 1.9, 30.85, 30.92, 0x111114); }
  hangSign('JUDGE', 4, 70, Yb + 4.2, 30.45, -1, H0);
  for (const x of [64, 68.5, 73, 77.5]) { for (let z = 34; z <= 42; z += 2) BX(x - 0.05, x + 0.05, Yb, Yb + 1.1, z - 0.05, z + 0.05, 0x8f959e); BX(x - 0.03, x + 0.03, Yb + 1.0, Yb + 1.08, 34, 42, 0xf5c400); BX(x - 0.03, x + 0.03, Yb + 0.5, Yb + 0.56, 34, 42, 0x8f959e); VOL(x - 0.08, x + 0.08, 34, 42, Yb, Yb + 1.1); radarAdd(x - 0.08, x + 0.08, 34, 42, Yb); }
  for (let x = 64.6; x < 77.5; x += 1.2) BX(x, x + 0.6, Yb + 0.02, Yb + 0.04, 42.6, 43.2, 0x111114);   // 計測マット
  // 観客席(3段)とウォームアップ
  for (let t = 0; t < 3; t++) { const z0 = 53 + t * 2.2; BX(5, 27, Yb, Yb + 0.7 * (t + 1), z0, z0 + 2.2, [0x2a2c31, 0x34363b, 0x2a2c31][t]); for (let x = 5.6; x < 26.6; x += 1.4) BX(x, x + 1.0, Yb + 0.7 * (t + 1), Yb + 0.7 * (t + 1) + 0.18, z0 + 0.4, z0 + 1.3, [0xd8342c, 0x2f6fd8, 0xf5c400][(t + Math.round(x)) % 3]); VOL(5, 27, z0, z0 + 2.2, Yb, Yb + 0.7 * (t + 1)); radarAdd(5, 27, z0, z0 + 2.2, Yb); }
  for (let k = 0; k < 4; k++) BX(6 + k * 5.4, 10.4 + k * 5.4, Yb + 0.02, Yb + 0.06, 46.5, 50.5, [0x2f6fd8, 0x3a3b40][k % 2]);
  // 給水所(休憩所)
  BX(86.5, 91.5, Yb, Yb + 1.2, 33.6, 34.8, 0x16171a); for (let k = 0; k < 6; k++) cyl('gym', 0.15, 0.15, 0.5, 87 + k * 0.8, Yb + 1.45, 34.2, 0x4fd8ff, 8); VOL(86.5, 91.5, 33.6, 34.8, Yb, Yb + 1.4); radarAdd(86.5, 91.5, 33.6, 34.8, Yb);
  for (let k = 0; k < 3; k++) { BX(87 + k * 1.6, 88 + k * 1.6, Yb, Yb + 1.0, 30, 31, 0x2f6fd8); cyl('gym', 0.35, 0.35, 0.3, 87.5 + k * 1.6, Yb + 1.15, 30.5, 0x9ad8ff, 10); } VOL(87, 91.2, 30, 31, Yb, Yb + 1.3);
  // トラス(天井の骨組み)と旗
  for (const z of [27.6, 44.6]) {
    BX(4, 92, Yb + 7.0, Yb + 7.6, z - 0.3, z + 0.3, 0x0e0f11); for (let x = 4; x < 92; x += 3) rodW([x, Yb + 7.0, z], [x + 1.5, Yb + 7.6, z], 0.04, 0x3a3c42);
    for (let x = 6; x < 92; x += 4) { BX(x - 0.18, x + 0.18, Yb + 6.6, Yb + 7.0, z - 0.18, z + 0.18, 0x111114); BX(x - 0.12, x + 0.12, Yb + 6.55, Yb + 6.6, z - 0.12, z + 0.12, 0xfff1c8, 'glow'); }
    for (let x = 8; x < 90; x += 6) BX(x, x + 1.6, Yb + 5.2, Yb + 7.0, z - 0.02, z + 0.02, [0xf5c400, 0x111114, 0x2f6fd8][Math.round(x / 6) % 3]);
  }
  for (const x of [4, 92]) for (const z of [27.6, 44.6]) { BX(x - 0.3, x + 0.3, Yb, Yb + 7.6, z - 0.3, z + 0.3, 0x0e0f11); VOL(x - 0.3, x + 0.3, z - 0.3, z + 0.3, Yb, Yb + 7.6); }
  // 大きな画面(タイム表示)
  for (const [x, z, nx] of [[0.32, 18, 1], [0.32, 44, 1], [GW - 0.32, 26, -1], [GW - 0.32, 44, -1]]) quad('gScreenBig', x, -4.2, z, nx, 0, 9, 4, null);
  for (const S of [SB1, SB2]) hangSign('1F ↑', 3.6, (S.x0 + S.x1) / 2, Yb + 4.6, 29.2, -1, H0);
  // 倉庫(隠し部屋):ポスターの壁が回る。中にはしご(1階の裏通路へ)
  wallX(4.2, 63, 77, Yb, H0, [], 0.3); wallX(11.5, 63, 77, Yb, H0, [[69.2, 70.8, 3.2]], 0.3); wallZ(63, 4.2, 11.5, Yb, H0, [], 0.3); wallZ(77, 4.2, 11.5, Yb, H0, [], 0.3);
  secretDoor('poster', 'x', 11.5, 69.2, 70.8, Yb, 3.2, 1);
  quad('gPoster', 66, Yb + 1.7, 11.67, 0, 1, 1.6, 3.2, null); quad('gPoster', 74, Yb + 1.7, 11.67, 0, 1, 1.6, 3.2, null);
  for (let k = 0; k < 4; k++) { BX(72 + (k % 2) * 2.2, 73.6 + (k % 2) * 2.2, Yb, Yb + 1.2 + (k >> 1) * 0.8, 4.5 + (k >> 1) * 1.6, 5.9 + (k >> 1) * 1.6, [0x5a4a30, 0x3a3b40][k % 2]); }
  VOL(72, 76, 4.5, 7.5, Yb, Yb + 2.0); radarAdd(72, 76, 4.5, 7.5, Yb);
  for (let i = 0; i < 6; i++) cyl('gym', 0.9, 0.9, 0.12, 66.5, Yb + 0.06 + i * 0.13, 9.8, i % 2 ? 0x222326 : 0x34363b, 18); VOL(65.6, 67.4, 8.9, 10.7, Yb, Yb + 0.8);
  for (const x of [63.9, 65.1]) BX(x - 0.05, x + 0.05, Yb, H0, 4.4, 4.5, 0x8f959e); for (let y = Yb + 0.4; y < H0; y += 0.5) BX(63.9, 65.1, y, y + 0.05, 4.42, 4.48, 0x8f959e);
  floorQuad('gHazard', 63.4, 4.5, 65.6, 6.5, Yb + 0.03, [0, 0, 2, 2]);
  G_TELE.push({ x0: 63.5, x1: 65.5, z0: 4.5, z1: 6.4, y: Yb, to: { x: 27, z: 1.4, y: 0 }, msg: '🪜 はしごで1階の裏通路へ!' });
  G_SECRET_ITEMS.push({ x: 70, z: 7.8, y: Yb, type: 'rocket', t: 3 });
  lineLight(66, 74, 8, H0 - 1.2);
  for (let x = 4; x < 92; x += 8) for (const z of [8, 18, 36, 52, 58]) lineLight(x, x + 6, z, H0 - 1.4);
}

// ----- 休憩所(3秒休憩して疲労0%) -----
HOTELS.push(
  { name: 'プロテインバー', zx: 23.5, zz: 53.6, zy: 0, sign: { x: 23.5, y: 2.3, z: 51.47, ry: 0 }, stage: 'gym', closed: 0, col: 0x4fd8ff },
  { name: 'シャワールーム', zx: 10.4, zz: 12, zy: 0, sign: { x: 10.4, y: 2.6, z: 15.78, ry: Math.PI }, stage: 'gym', closed: 0, col: 0x4fd8ff },
  { name: 'スタジオ', zx: 26.5, zz: 31, zy: 0, sign: { x: 17.45, y: 2.6, z: 31, ry: Math.PI / 2 }, stage: 'gym', closed: 0, col: 0x4fd8ff },
  { name: '2階 ストレッチエリア', zx: 58.5, zz: 37.5, zy: F2, sign: { x: 58.5, y: F2 + 3.4, z: 29.25, ry: 0 }, stage: 'gym', closed: 0, col: 0x4fd8ff },
  { name: '給水所', zx: 89, zz: 36.5, zy: B1, sign: { x: 89, y: B1 + 2.0, z: 34.85, ry: 0 }, stage: 'gym', closed: 0, col: 0x4fd8ff },
);
for (const h of HOTELS) { h.nx = 0; h.nz = 1; buildHotelVisual(h); }
buildTrainVisuals(TRAINS.slice());

// ----- まとめて描く -----
{
  const LN = LABELS.length;
  LABEL_T = canvasTex(512, 64 * LN, (g) => { LABELS.forEach((t, k) => { const y = k * 64; g.fillStyle = '#f5c400'; g.fillRect(0, y, 512, 64); g.fillStyle = '#0e0f11'; g.fillRect(5, y + 5, 502, 54); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, t, 256, y + 33, 480, 32, FONT, '900'); }); });
  for (const [name, x, y, z, nx, nz, w] of LABEL_Q) { const k = LABELS.indexOf(name); quad('gLabel', x, y, z, nx, nz, w, w / 8, [0, 1 - (k + 1) / LN + 0.001, 1, 1 - k / LN - 0.001]); }
}
const SCREENBIG_T = canvasTex(512, 228, (g) => { g.fillStyle = '#05070c'; g.fillRect(0, 0, 512, 228); g.fillStyle = '#f5c400'; g.font = '900 30px sans-serif'; g.fillText('HYBRID RACE', 24, 50); g.fillStyle = '#fff'; g.font = '900 64px monospace'; g.fillText('58:42.7', 24, 140); g.fillStyle = '#9dffb0'; g.font = '800 26px sans-serif'; g.fillText('RUN 8 / STATION 8', 24, 196); });
flushBag('gym', toon(0xffffff, { vertexColors: true }));
flushBag('city', new THREE.MeshBasicMaterial({ vertexColors: true }));
flushBag('glow', new THREE.MeshBasicMaterial({ vertexColors: true }));
flushBag('glassWall', new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.22, depthWrite: false }));
const qmat = (map, extra = {}) => toon(0xffffff, { map, vertexColors: true, ...extra });
flushQuads('gConc', new THREE.MeshLambertMaterial({ color: 0x3a3b40 }));
flushQuads('gWood', qmat(WOOD_T)); flushQuads('gTile', qmat(TILE_T)); flushQuads('gRubber', qmat(RUBBER_T));
flushQuads('gAisle', qmat(AISLE_T)); flushQuads('gTileW', qmat(TILEW_T)); flushQuads('gSlate', qmat(SLATE_T));
flushQuads('gTurf', qmat(TURF_T)); flushQuads('gTrack', qmat(TRACK_T)); flushQuads('gCarpet', qmat(repT(CARPET_T)));
flushQuads('gCeil', new THREE.MeshBasicMaterial({ map: CEIL_T, side: THREE.DoubleSide }));
flushQuads('gWoodW', qmat(WOODWALL_T, { polygonOffset: true, polygonOffsetFactor: -1 }));
flushQuads('gGlowW', new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.0, depthWrite: false }));
flushQuads('gWin', new THREE.MeshBasicMaterial({ map: WINDOW_T }));
flushQuads('gMirror', new THREE.MeshBasicMaterial({ map: MIRROR_T, polygonOffset: true, polygonOffsetFactor: -1 }));
flushQuads('gLocker', qmat(repT(LOCKER_T)));
flushQuads('gShoe', qmat(SHOE_T));
flushQuads('gStack', new THREE.MeshBasicMaterial({ map: STACK_T }));
flushQuads('gScreen', new THREE.MeshBasicMaterial({ map: SCREEN_T }));
flushQuads('gScreenBig', new THREE.MeshBasicMaterial({ map: SCREENBIG_T }));
flushQuads('gMon', new THREE.MeshBasicMaterial({ map: MON_T }));
flushQuads('gKiosk', new THREE.MeshBasicMaterial({ map: KIOSK_T }));
flushQuads('gMenu', new THREE.MeshBasicMaterial({ map: MENU_T, polygonOffset: true, polygonOffsetFactor: -2 }));
flushQuads('gVend', new THREE.MeshBasicMaterial({ map: VEND_T, polygonOffset: true, polygonOffsetFactor: -1 }));
flushQuads('gPoster', new THREE.MeshBasicMaterial({ map: POSTER_T, polygonOffset: true, polygonOffsetFactor: -1 }));
flushQuads('gAdoor', new THREE.MeshBasicMaterial({ map: ADOOR_T, transparent: true, depthWrite: false }));
flushQuads('gHazard', new THREE.MeshBasicMaterial({ map: HAZARD_T, polygonOffset: true, polygonOffsetFactor: -1 }));
flushQuads('gTan', new THREE.MeshBasicMaterial({ map: TAN_T }));
flushQuads('gBath', new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 }));
flushQuads('gTarget', new THREE.MeshBasicMaterial({ map: TARGET_T, polygonOffset: true, polygonOffsetFactor: -1 }));
flushQuads('gLogo', new THREE.MeshBasicMaterial({ map: LOGO_T, polygonOffset: true, polygonOffsetFactor: -2 }));
flushQuads('gSign', new THREE.MeshBasicMaterial({ map: SIGN_T, polygonOffset: true, polygonOffsetFactor: -2 }));
flushQuads('gLabel', new THREE.MeshBasicMaterial({ map: LABEL_T, side: THREE.DoubleSide }));

// =====================================================================
//  CPUの道案内(各階に格子状に点を置き、ぶつからずに歩ける所だけつなぐ)
// =====================================================================
const G_LIVE = [];
{
  const BLK = (v) => v.tag !== 'ceil';
  const clearAt = (x, z, y) => {
    if (Math.abs(surfaceAt(x, z, y + 0.4) - y) > 0.3) return false;
    for (const v of volsIn(x - 0.6, x + 0.6, z - 0.6, z + 0.6)) if (BLK(v) && inRect(x, z, v, 0.5) && topAt(v, x, z) > y + STEP && v.y0 < y + 1.9) return false;
    return true;
  };
  const clearSeg = (a, b) => { const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(2, Math.ceil(L / 0.45)); for (let k = 1; k < n; k++) if (!clearAt(a.x + (b.x - a.x) * k / n, a.z + (b.z - a.z) * k / n, a.y)) return false; return true; };
  const floors = [[], [], []], step = 2.6;
  for (const [fi, y] of [[0, 0], [1, F2], [2, B1]]) {
    const G2 = new Map();
    for (let i = 0; i * step <= GW; i++) for (let j = 0; j * step <= GD; j++) {
      const x = 1.0 + i * step, z = 1.0 + j * step;
      if (x > GW - 0.8 || z > GD - 0.8 || !clearAt(x, z, y)) continue;
      const n = addNode(x, z, y); G2.set(i + ',' + j, n); floors[fi].push(n);
    }
    for (const [k, n] of G2) { const [i, j] = k.split(',').map(Number); for (const [di, dj] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const m = G2.get((i + di) + ',' + (j + dj)); if (m && clearSeg(n, m)) link(n, m); } }
  }
  const near = (list, p, maxD = 5) => list.filter((n) => n !== p && Math.hypot(n.x - p.x, n.z - p.z) < maxD && clearSeg(p, n)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)).slice(0, 3);
  // 筋トレの円(狭い通路の中にもある)にも点を置く
  for (const t of TRAINS) { const fi = floorOf(t.zy + 0.5); if (!clearAt(t.zx, t.zz, t.zy)) continue; const n = addNode(t.zx, t.zz, t.zy); const ms = near(floors[fi], n, 4.5); floors[fi].push(n); for (const m of ms) link(n, m); }
  // 出入口(普通の戸・ゲート・隠し扉)。隠し扉はCPUが近づくと開く
  const doors = [[4.25, 44, 'z'], [30.75, 44, 'z'], [4.5, 16, 'z'], [15.2, 16, 'z'], [30.2, 16, 'z'], [36, 26, 'x'], [36, 46.1, 'x', 0, 2.2], [36, 48.9, 'x', 0, 2.2], [86, 10, 'x', F2],
    [9.05, 2.6, 'z', 0, 1.3], [38, 2.6, 'z', 0, 1.3], [94.4, 2.6, 'z', 0, 1.3], [10, 56, 'x', F2], [70, 11.5, 'z', B1]];
  for (const [x, z, ax, y = 0, o = 1.4] of doors) {
    const a = ax === 'z' ? [x, z - o] : [x - o, z], b = ax === 'z' ? [x, z + o] : [x + o, z];
    const fl = floors[floorOf(y + 0.5)]; const na = addNode(a[0], a[1], y), nb = addNode(b[0], b[1], y); link(na, nb);
    for (const m of near(fl, na)) link(na, m); for (const m of near(fl, nb)) link(nb, m); fl.push(na, nb);
  }
  for (const S of [ST1, ST2, SB1, SB2]) {
    const cx = (S.x0 + S.x1) / 2, dir = Math.sign(S.zt - S.zb);
    const lo = floors[floorOf(S.y0 + 0.5)], hi = floors[floorOf(S.y1 + 0.5)];
    const nb = addNode(cx, S.zb - dir * 1.5, S.y0), nm = addNode(cx, (S.zb + S.zt) / 2, (S.y0 + S.y1) / 2), nt = addNode(cx, S.zt + dir * 1.5, S.y1);
    link(nb, nm); link(nm, nt); lo.push(nb); hi.push(nt);
    for (const m of near(lo, nb)) link(nb, m); for (const m of near(hi, nt)) link(nt, m);
  }
  const start = floors[0].find((n) => Math.abs(n.x - 65.5) < 3 && Math.abs(n.z - 47.5) < 3) || floors[0][0];
  const seen = new Set([start]), q = [start]; while (q.length) for (const v of q.pop().n) if (!seen.has(v)) { seen.add(v); q.push(v); }
  for (let i = NODES.length - 1; i >= 0; i--) if (!seen.has(NODES[i])) { for (const v of NODES[i].n) v.n = v.n.filter((u) => u !== NODES[i]); NODES.splice(i, 1); }
  G_LIVE.push(...NODES);
  G_SPECIAL.all = G_LIVE.filter((_, i) => i % 5 === 0);
  G_SPECIAL.lobby = G_LIVE.filter((n) => Math.abs(n.y) < 1 && n.x < 33 && n.z > 46);
}
function gymPoint(area) {
  const list = area === 'lobby' && G_SPECIAL.lobby.length ? G_SPECIAL.lobby : G_LIVE;
  const n = list[(Math.random() * list.length) | 0];
  return { x: n.x + rand(-0.5, 0.5), z: n.z + rand(-0.5, 0.5), y: n.y };
}
// スタート地点(1階4・2階3・地下3)
const G_SPAWNS = (() => {
  const pick = (y, xs) => xs.map(([x, z]) => { const c = G_LIVE.filter((n) => Math.abs(n.y - y) < 1).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; return { x: c.x, z: c.z, y: c.y, yaw: Math.atan2(48 - c.x, 32 - c.z) }; });
  const a = pick(0, [[65.5, 30], [46, 19], [22, 55], [88, 48]]), b = pick(F2, [[30, 25], [72, 49], [58.5, 33]]), c = pick(B1, [[58, 14], [24, 43], [70, 26]]);
  return [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2], a[3]];
})();
// 周回トラック(地下)の上にいるか
const onTrack = (p) => p.y < -7 && p.y > B1 - 1 && (p.x < 3.9 || p.x > GW - 3.9 || p.z < 3.9 || p.z > GD - 3.9);
const trackSector = (p) => ((Math.floor((Math.atan2(p.z - GD / 2, p.x - GW / 2) + Math.PI) / (Math.PI / 2)) % 4) + 4) % 4;
const G_DIMMER = { k: 0 };
let G_SECRET_T = 0;
function updateGym(dt, t, ev) {
  const night = ev && ev.id === 'night';
  G_DIMMER.k = lerp(G_DIMMER.k, night ? 1 : 0, Math.min(1, dt * 2));
  const play = typeof G !== 'undefined' && G.mode === 'play' && G.fighters && G.fighters.length;
  // 隠し扉:誰かが近くにいると開き、いなくなると1秒で閉まる
  for (const d of SDOORS) {
    let near = false, meNear = false;
    if (play) {
      if (G.t < d.lastT) d.found = false; d.lastT = G.t;
      for (const f of G.fighters) { if (!f.alive || f.hidden) continue; if (Math.abs(f.pos.y - d.y0) < 2 && Math.hypot(f.pos.x - d.cx, f.pos.z - d.cz) < 2.1) { near = true; if (f === G.me) meNear = true; } }
    }
    d.hold = near ? 1.0 : d.hold - dt;
    d.k = clamp(d.k + (d.hold > 0 ? 1 : -1) * dt * 3.5, 0, 1);
    d.piv.rotation.y = d.dir * d.k * Math.PI / 2 * 0.95;
    if (meNear && !d.found && d.k > 0.3) { d.found = true; banner('🚪 隠し扉を発見!<small>裏の通路や隠し部屋につながっている</small>', 1.6); SFX.beep(660); }
  }
  if (!play || (typeof NET !== 'undefined' && NET.role === 'guest')) return;
  // ワープ(ダストシュート・床のふた・はしご)
  for (const f of G.fighters) {
    if (!f.alive || f.hidden) continue;
    if (f.tpCD > 0) { f.tpCD -= dt; continue; }
    for (const T of G_TELE) {
      if (f.pos.x > T.x0 && f.pos.x < T.x1 && f.pos.z > T.z0 && f.pos.z < T.z1 && Math.abs(f.pos.y - T.y) < 1.2) {
        burst(f.pos.x, f.pos.y + 1, f.pos.z, 0xf5c400, 10, 2);
        f.pos.x = T.to.x; f.pos.z = T.to.z; f.pos.y = T.to.y; f.pos.vy = 0; f.vel.x = f.vel.z = 0; f.tpCD = 1.5;
        if (f.ai) { f.ai.path = []; f.ai.think = 0; }
        if (f === G.me) { banner(T.msg, 1.4); SFX.beep(520); }
        break;
      }
    }
  }
  // 隠し部屋の道具(なくなるとしばらくして また置かれる)
  G_SECRET_T -= dt;
  if (G_SECRET_T <= 0) {
    G_SECRET_T = 1;
    for (const s of G_SECRET_ITEMS) {
      if (G.items.some((it) => Math.hypot(it.x - s.x, it.z - s.z) < 2.5 && Math.abs(it.y - s.y) < 2)) { s.t = 18; continue; }
      s.t -= 1; if (s.t <= 0) { s.t = 18; spawnItem(s.type, { x: s.x, z: s.z, y: s.y }); }
    }
  }
}
endStage();
