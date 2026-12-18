// =====================================================================
//  ステージ3:ジム「エブリデイフィットネス(EVERYDAY FITNESS 24)」
//  モデル:愛知県高浜市の24時間ジム(エニタイムフィットネス高浜店)。日本初の「ブラック・サイン」の店。
//  公式のフロアマップと館内写真どおり:「リングを思わせるオクタゴン」、真ん中は大きな吹き抜けで開放的。全80台以上のマシン。
//  内装(写真より):明るいグレーの床、白い壁にスポットライト、木目の壁(入口・パワーラックの奥)、
//   黒い天井とむき出しのダクト、吹き抜けを囲むグレーの丸い柱、グレーの横棒の手すりに金色の手すり、
//   ストレッチエリアは紫の床・こげ茶の木目の壁・赤青紫の天井パネル、有酸素は床に紫・水色・赤の線。
//   マシンはハンマー風(黒いフレーム、ウエイトスタックは銀色のカバー、黒いプレート)。
//  真ん中の階段:1階から真っ直ぐ上がり、踊り場で左右の2本に分かれて2階へ。2階は吹き抜けを囲む輪(広すぎない)。
//  1階:北に入口(青い枠のガラスの風除室・木目の壁・テーブル)/入口の左にオフィス/西にロッカールーム(シャワー・トイレ・
//      パウダー・自販機・タンニング・フリーロッカー・荷物棚)と女性専用エリア/吹き抜けの西に水素水サーバー/南西に有酸素/
//      南にウエイトスタック(上半身)/南東にウエイトスタック(下半身)/北東にストレッチ、東にファンクショナル
//  2階:北西〜北にプレートロード(下半身)/北東〜東にプレートロード(上半身)/東にスミスマシン/南東〜南にパワーラック/
//      南西〜西にダンベル/西の壁に水素水サーバー
//  隠し要素:① セキュリティキー(屋上と隠しリング部屋)で鍵の扉(1階スタッフルーム・2階の非常口)が開く
//           ② 隠しスイッチの床3枚を12秒以内に踏むと、隠しリング部屋の壁が開く ③ 屋外の非常階段と屋上
// =====================================================================
const OX = 3000;
const OCX = 55, OCZ = 62, OA = 43, OR8 = OA / Math.cos(Math.PI / 8);
const OF2 = 11, OC1 = 10.5, OC2 = 21.5, ORF = 22.1;
const OSW = 110, OSD = 112;
const OVOID = 20;                                          // 2階の吹き抜けの半径(2階は広くしすぎない)
const OMID = 5.5;                                          // 階段の踊り場の高さ
const O2R = { solid: [[], [], []], stairs: [[], [], []] };
const oFl = (y) => (y < 4.8 ? 0 : y < 16 ? 1 : 2);
const oV = (deg) => { const t = deg * Math.PI / 180; return { x: OCX + OR8 * Math.sin(t), z: OCZ - OR8 * Math.cos(t) }; };
const inOct = (x, z, m = 0) => { const dx = Math.abs(x - OCX), dz = Math.abs(z - OCZ), A = OA - m; return dx <= A && dz <= A && dx + dz <= A * Math.SQRT2; };
// 階段:axis='z' なら a0..a1 が x の幅、lo(低い端)→hi(高い端)が z。axis='x' なら逆
const O_STM = { axis: 'z', a0: 51.5, a1: 58.5, lo: 47, hi: 60, y0: 0, y1: OMID };          // 真ん中:真っ直ぐ上がる
const O_STW = { axis: 'x', a0: 60, a1: 66, lo: 47, hi: 35.6, y0: OMID, y1: OF2 };          // 踊り場から西へ
const O_STE = { axis: 'x', a0: 60, a1: 66, lo: 63, hi: 74.4, y0: OMID, y1: OF2 };          // 踊り場から東へ
const O_LAND = { x0: 47, x1: 63, z0: 60, z1: 66 };                                          // 踊り場
const O_EX1 = { axis: 'z', a0: 99.5, a1: 104, lo: 79, hi: 64, y0: 0, y1: OF2 };
const O_EX2 = { axis: 'z', a0: 99.5, a1: 104, lo: 58, hi: 43, y0: OF2, y1: ORF };
const O_STH = { axis: 'x', a0: 28.6, a1: 32.4, lo: 46, hi: 35, y0: 0, y1: OF2 };              // 受付の裏の隠し階段
const O_STAIRS = [O_STM, O_STW, O_STE, O_EX1, O_EX2, O_STH];
const O_PANEL = { x: 47.5, z0: 28.6, z1: 32.4, k: 0, hold: 0, found: false };                  // 隠し階段の木目の扉
const O_EL = { x0: 51, x1: 58, z0: 98, z1: 104.6, dx0: 52.5, dx1: 56.5, dh: 4.4, y: 0, at: 0, d: 0, to: 0, open: [0, 0], leaves: [], lamps: [], ride: false };   // エレベーター(南の奥)
const O_ESTOP = [0, OF2], O_EPER = 8, O_EDW = 5;
function oElvAt(t) { const k = Math.floor(t / O_EPER), u = t - k * O_EPER, a = O_ESTOP[k % 2], b = O_ESTOP[(k + 1) % 2]; if (u < O_EDW) return { y: a, at: a, d: u }; const q = (u - O_EDW) / (O_EPER - O_EDW), e = q * q * (3 - 2 * q); return { y: a + (b - a) * e, at: null, d: 0, to: b }; }
const stRect = (S) => (S.axis === 'z' ? { x0: S.a0, x1: S.a1, z0: Math.min(S.lo, S.hi), z1: Math.max(S.lo, S.hi) } : { x0: Math.min(S.lo, S.hi), x1: Math.max(S.lo, S.hi), z0: S.a0, z1: S.a1 });
const O_DOORS = [
  { name: 'スタッフルーム', c: 47.5, a0: 20.5, a1: 24, y: 0, h: 3.8, t: 0, k: 0 },
  { name: '2階の非常口', c: 98, a0: 60.5, a1: 63.5, y: OF2, h: 3.8, t: 0, k: 0 },
];
const O_KEYS = [{ x: 82, z: 88, y: ORF, on: true, t: 0 }, { x: 91, z: 54, y: 0.5, on: true, t: 0 }];
const O_PLATES = [{ x: 69, z: 31 }, { x: 80, z: 50 }, { x: 89, z: 69 }];
const O_RING = { x: 84, z0: 50.5, z1: 57.5, t: 0, k: 0 };
const O_SECRET = [], O_HOTELS = [], O_LIVE = [];
const PURPLE = 0x6b2fb3, PGLOW = 0xb48cff, OWALL = 0xe4e2de, OBLK = 0x0d0d10, OAK = 0xc79c66, DWOOD = 0x3b2c22, RGREY = 0xb9bdc2, GOLD = 0xc9a050;

// ---------------- 絵 ----------------
const O_FLOOR_T = repT(canvasTex(256, 256, (g) => {   // 明るいグレーの床(コンクリート調)
  g.fillStyle = '#b3b1ac'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 2200; k++) { g.fillStyle = k % 3 ? 'rgba(210,208,203,.35)' : 'rgba(130,128,124,.3)'; g.fillRect(srand() * 256, srand() * 256, 3, 3); }
  for (let k = 0; k < 7; k++) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(srand() * 256, 0, 20 + srand() * 50, 256); }
  g.strokeStyle = 'rgba(120,118,114,.35)'; g.lineWidth = 1; g.strokeRect(0, 0, 256, 256);
}));
const O_RUB_T = repT(canvasTex(256, 256, (g) => {   // パワーラックの所の濃いグレーのゴム床
  g.fillStyle = '#4a4b4f'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 3000; k++) { g.fillStyle = ['rgba(110,110,116,.6)', 'rgba(40,40,44,.6)', 'rgba(170,170,176,.3)'][k % 3]; g.fillRect(srand() * 256, srand() * 256, 1.5, 1.5); }
}));
const O_PURP_T = repT(canvasTex(128, 128, (g) => { const gr = g.createLinearGradient(0, 0, 128, 128); gr.addColorStop(0, '#8d6bb0'); gr.addColorStop(1, '#7a5aa0'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(60,40,90,.35)'; g.strokeRect(0, 0, 128, 128); }));
const O_WFLOOR_T = repT(canvasTex(256, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#d8c6a8', '#cfbb9b', '#dccbae', '#c9b594'][i % 4]; g.fillRect(0, i * 32, 256, 31); } for (let k = 0; k < 200; k++) { g.fillStyle = 'rgba(120,90,50,.1)'; g.fillRect(srand() * 256, srand() * 256, 40 + srand() * 60, 1); } }));
const O_SLATE_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#2e3034'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#3a3c41'; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); for (let k = 0; k < 500; k++) { g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(srand() * 128, srand() * 128, 2, 2); } }));
const O_ASPH_T = repT(canvasTex(256, 256, (g) => { g.fillStyle = '#3a3b40'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 3000; k++) { g.fillStyle = k % 2 ? 'rgba(100,100,106,.5)' : 'rgba(30,30,34,.5)'; g.fillRect(srand() * 256, srand() * 256, 2, 2); } }));
const O_GRASS_T = repT(canvasTex(256, 256, (g) => { g.fillStyle = '#3f6a34'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 4000; k++) { g.fillStyle = ['rgba(90,140,70,.55)', 'rgba(40,80,35,.55)', 'rgba(120,160,80,.35)'][k % 3]; g.fillRect(srand() * 256, srand() * 256, 1.5, 3); } }));
const O_WALK_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#b4b3ae'; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 900; k++) { g.fillStyle = k % 2 ? 'rgba(200,199,194,.5)' : 'rgba(140,139,134,.4)'; g.fillRect(srand() * 128, srand() * 128, 2, 2); } g.strokeStyle = 'rgba(90,90,88,.6)'; g.lineWidth = 2; g.strokeRect(0, 0, 128, 128); }));
const O_ROOF_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#5a5c62'; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 900; k++) { g.fillStyle = k % 2 ? 'rgba(130,132,140,.4)' : 'rgba(50,52,56,.4)'; g.fillRect(srand() * 128, srand() * 128, 2, 2); } g.strokeStyle = 'rgba(40,40,44,.6)'; g.strokeRect(0, 0, 128, 128); }));
const O_CEIL_T = repT(canvasTex(256, 256, (g) => { g.fillStyle = '#16171a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#26272b'; for (let i = 0; i < 4; i++) g.fillRect(i * 64 + 30, 0, 5, 256); g.fillStyle = '#2e2f34'; g.fillRect(0, 124, 256, 8); }));
const O_CEIL2_T = repT(canvasTex(256, 256, (g) => { g.fillStyle = '#3a3b3f'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#45464b'; g.fillRect(0, 0, 256, 2); g.fillRect(0, 0, 2, 256); }));
const O_GRATE_T = repT(canvasTex(64, 64, (g) => { g.fillStyle = '#4a4c52'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#2c2d32'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) g.fillRect(i * 8 + 1, j * 8 + 1, 5, 5); }));
const O_OAKW_T = repT(canvasTex(256, 256, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = ['#c99f68', '#bf935c', '#d1a872', '#b98d55'][i % 4]; g.fillRect(i * 16, 0, 15, 256); } for (let k = 0; k < 160; k++) { g.fillStyle = 'rgba(90,60,30,.12)'; g.fillRect(srand() * 256, srand() * 256, 1, 30 + srand() * 60); } }));
const O_DWOOD_T = repT(canvasTex(256, 256, (g) => { g.fillStyle = '#3b2c22'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let k = -4; k < 8; k++) { g.beginPath(); g.moveTo(k * 48, 256); g.lineTo(k * 48 + 120, 0); g.stroke(); } for (let k = 0; k < 300; k++) { g.fillStyle = 'rgba(120,90,60,.12)'; g.fillRect(srand() * 256, srand() * 256, 1, 20); } }));
const O_LOGO_T = canvasTex(1024, 256, (g) => {
  g.fillStyle = '#050507'; g.fillRect(0, 0, 1024, 256);
  g.save(); g.translate(128, 128); g.strokeStyle = '#b48cff'; g.lineWidth = 14; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; const x = Math.cos(a) * 82, y = Math.sin(a) * 82; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.stroke();
  g.fillStyle = '#ffffff'; g.font = '900 64px "Futura","Avenir Next",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('24', 0, 4); g.restore();
  g.fillStyle = '#ffffff'; g.textBaseline = 'middle'; g.font = '900 96px "Futura","Avenir Next",Arial,sans-serif'; g.fillText('EVERYDAY', 250, 100);
  g.fillStyle = '#b48cff'; g.font = '800 54px "Futura","Avenir Next",Arial,sans-serif'; g.fillText('FITNESS  24/7', 256, 190);
});
const O_OF_T = canvasTex(512, 256, (g) => { g.clearRect(0, 0, 512, 256); g.fillStyle = '#efefef'; g.font = '900 190px "Futura","Avenir Next",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OF', 256, 136); });
const O_STRIPE_T = canvasTex(1024, 256, (g) => {   // 2階の白い壁のしま模様のグラフィック(人のシルエット)
  g.fillStyle = '#ecebe8'; g.fillRect(0, 0, 1024, 256);
  g.save(); g.beginPath(); for (const [cx, cy, r] of [[220, 70, 46], [380, 80, 40], [560, 60, 44], [740, 76, 42]]) { g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, Math.PI * 2); g.moveTo(cx - 90, 256); g.lineTo(cx - 70, 140); g.lineTo(cx + 70, 140); g.lineTo(cx + 90, 256); } g.clip();
  g.strokeStyle = '#7e86a6'; g.lineWidth = 5; for (let k = -40; k < 80; k++) { g.beginPath(); g.moveTo(k * 16, 256); g.lineTo(k * 16 + 140, 0); g.stroke(); } g.restore();
});
const O_STACK_T = canvasTex(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, '#b7bbc1'); gr.addColorStop(0.5, '#d9dce0'); gr.addColorStop(1, '#a9adb3'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); g.fillStyle = '#2a2b2f'; g.fillRect(14, 30, 36, 10); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 3, 256); g.fillRect(61, 0, 3, 256); });
const O_SCREEN_T = canvasTex(128, 64, (g) => { g.fillStyle = '#0b1220'; g.fillRect(0, 0, 128, 64); const gr = g.createLinearGradient(0, 20, 0, 64); gr.addColorStop(0, '#3a6a9a'); gr.addColorStop(1, '#2c4a3a'); g.fillStyle = gr; g.fillRect(4, 14, 120, 46); g.fillStyle = '#fff'; g.font = '800 12px sans-serif'; g.fillText('8.0km/h', 8, 28); });
const O_CCTV_T = canvasTex(256, 128, (g) => { g.fillStyle = '#05070a'; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { g.fillStyle = ['#2e3a32', '#32343e', '#3a3234', '#2f3840'][(i + j) % 4]; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); g.fillStyle = 'rgba(200,255,200,.6)'; g.font = '700 9px monospace'; g.fillText('CAM' + (i + j * 4 + 1), i * 64 + 5, j * 64 + 12); } });
const O_KIOSK_T = canvasTex(80, 120, (g) => { g.fillStyle = '#0a0a10'; g.fillRect(0, 0, 80, 120); g.fillStyle = '#6b2fb3'; g.fillRect(6, 8, 68, 16); g.fillStyle = '#fff'; g.font = '900 11px sans-serif'; g.textAlign = 'center'; g.fillText('KEY TOUCH', 40, 20); g.beginPath(); g.arc(40, 70, 22, 0, Math.PI * 2); g.strokeStyle = '#b48cff'; g.lineWidth = 4; g.stroke(); });
const O_VEND_T = canvasTex(128, 256, (g) => { g.fillStyle = '#f2f2f0'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#dfe8f2'; g.fillRect(8, 30, 112, 130); for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { g.fillStyle = ['#2f6fd8', '#e8303a', '#2fae4a', '#ffffff', '#ff9a2f'][(r * 6 + c) % 5]; g.fillRect(14 + c * 18, 38 + r * 32, 12, 22); } g.fillStyle = '#6b2fb3'; g.fillRect(8, 6, 112, 18); g.fillStyle = '#333'; g.fillRect(20, 196, 88, 30); });
const O_LOCKW_T = repT(canvasTex(256, 256, (g) => { g.fillStyle = '#d9d6cf'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64, y = j * 64; g.fillStyle = '#ecebe6'; g.fillRect(x + 2, y + 2, 60, 60); g.fillStyle = '#9aa0a8'; g.fillRect(x + 46, y + 24, 6, 14); g.fillStyle = '#c9a050'; g.fillRect(x + 20, y + 8, 12, 8); } }));
const O_SHELF_T = repT(canvasTex(128, 128, (g) => { g.fillStyle = '#d6b88c'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#a8895f'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.fillRect(i * 32 + 3, j * 32 + 3, 26, 26); }));
const O_SIGNS = [['EVERYDAY FITNESS 24', '#ffffff'], ['ENTRANCE', '#ffffff'], ['OFFICE / STAFF ROOM', '#ff8a7a'], ['LOCKER ROOM', '#ffffff'], ['SHOWER', '#bfe6ff'], ['TOILET', '#bfe6ff'], ['POWDER ROOM', '#ffffff'],
  ['CARDIO', '#ffffff'], ['WEIGHT STACK  UPPER BODY', '#ffffff'], ['WEIGHT STACK  LOWER BODY', '#ffffff'], ['FUNCTIONAL AREA', '#b48cff'], ['STRETCH AREA', '#ffffff'], ['HYDROGEN WATER', '#bfe6ff'],
  ['PLATE LOADED  LOWER BODY', '#ffffff'], ['PLATE LOADED  UPPER BODY', '#ffffff'], ['SMITH MACHINE', '#ffffff'], ['POWER RACK', '#ffffff'], ['DUMBBELL', '#ffffff'], ['2F ↑', '#b48cff'], ['1F ↓', '#b48cff'],
  ['EMERGENCY EXIT', '#9dffb0'], ['LADIES AREA', '#ffc6dc'], ['TANNING', '#ffd27a'], ['FREE LOCKER', '#ffffff'], ['PARKING', '#ffffff'], ['ROOF', '#ffffff'], ['SECRET RING', '#b48cff'], ['SLED LANE', '#ffffff'], ['OFFICIAL TRAINING CENTER', '#ffffff'], ['ELEVATOR', '#ffffff'], ['RECEPTION', '#ffffff'], ['LOUNGE', '#ffffff'], ['PRIVATE', '#ffffff'], ['SHOWER 01', '#bfe6ff'], ['SHOWER 02', '#bfe6ff'], ['SHOWER 03', '#bfe6ff'], ['CHANGING ROOM', '#ffffff'], ['OPEN 24 HOURS', '#b48cff'], ['BICYCLE PARKING', '#ffffff'], ['MEMBERS PARKING', '#ffffff'], ['KEY ENTRY', '#bfe6ff']];
const OSN = O_SIGNS.length, OSIGNI = Object.fromEntries(O_SIGNS.map((s, i) => [s[0], i]));
const O_SIGN_T = canvasTex(1024, 96 * OSN, (g) => { O_SIGNS.forEach(([t, c], k) => { const y = k * 96; g.fillStyle = '#0d0d10'; g.fillRect(0, y, 1024, 96); g.fillStyle = '#6b2fb3'; g.fillRect(0, y + 90, 1024, 6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; fitText(g, t, 512, y + 46, 960, 58, '"Futura","Avenir Next",' + FONT, '800'); }); });
const oSign = (name, w, x, y, z, nx, nz) => { const k = OSIGNI[name]; quad('oSign', x, y, z, nx, nz, w, w * 96 / 1024, [0, 1 - (k + 1) / OSN + 0.001, 1, 1 - k / OSN - 0.001]); };

beginStage('oct', OX);
VOX = OX; RADAR = { r: O2R, fl: oFl };
const O_T0 = TRAINS.length;
LABELS.length = 0; LABEL_Q.length = 0;
const O_COLOR_SAVE = { ...COLOR };
const O_BUMP_SAVE = BUMP.slice(); BUMP.splice(0, 4, 0x1c1d20, 0x26272b, 0x1c1d20, 0x26272b);
Object.assign(COLOR, { frame: 0x1c1d20, frame2: 0x2c2d31, pad: 0x141416, accent: 0x9aa0a8, plate: 0x1c1d20, wood: 0x3a3b3f, woodD: 0x2a2b2e, wall: OWALL, wall2: 0xd6d4d0, stair: RGREY });

// ---------------- 道具 ----------------
// 八角形の床(穴あき)。up=false なら下向き(天井)
function octFloor(y, holeR, map, rep, opt = {}) {
  const s = new THREE.Shape(), sg = opt.down ? 1 : -1;
  for (let k = 0; k < 8; k++) { const v = oV(45 * k - 22.5); if (k) s.lineTo(v.x, sg * v.z); else s.moveTo(v.x, sg * v.z); }
  s.closePath();
  if (holeR) { const h = new THREE.Path(); h.absarc(OCX, sg * OCZ, holeR, 0, Math.PI * 2, true); s.holes.push(h); }
  const g = new THREE.ShapeGeometry(s, 48); g.rotateX(opt.down ? Math.PI / 2 : -Math.PI / 2); g.translate(0, y, 0);
  const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / rep; uv[i * 2 + 1] = p.getZ(i) / rep; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g, opt.basic ? new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }) : toon(0xffffff, { map })); scene.add(m); return m;
}
// 八角形の床の当たり判定(1単位ごとの帯。外側に少しはみ出してすき間を作らない)
function octSlab(y0, y1, holeR, cut = [], tag = 'deck') {
  for (let z = OCZ - OA; z < OCZ + OA - 1e-6; z += 1) {
    const z1 = Math.min(z + 1, OCZ + OA), dn = (z < OCZ && z1 > OCZ) ? 0 : Math.min(Math.abs(z - OCZ), Math.abs(z1 - OCZ)), df = Math.max(Math.abs(z - OCZ), Math.abs(z1 - OCZ));
    const hw = Math.min(OA, OA * Math.SQRT2 - dn), rows = [];
    if (holeR && df < holeR) { const c = Math.sqrt(holeR * holeR - df * df); rows.push({ x0: OCX - hw, x1: OCX - c, z0: z, z1 }, { x0: OCX + c, x1: OCX + hw, z0: z, z1 }); }
    else rows.push({ x0: OCX - hw, x1: OCX + hw, z0: z, z1 });
    for (const r of rows) for (const q of subRects(r, cut)) VOL(q.x0, q.x1, q.z0, q.z1, y0, y1, tag);
  }
}
// 八角形の中だけに貼る床(帯に切って、はみ出さないように内側で切る)
function octRect(key, x0, x1, z0, z1, y, rep) {
  for (let z = z0; z < z1 - 1e-6; z += 1) {
    const zz = Math.min(z + 1, z1), d = Math.max(Math.abs(z - OCZ), Math.abs(zz - OCZ)); if (d > OA) continue;
    const hw = Math.min(OA, OA * Math.SQRT2 - d), a = Math.max(x0, OCX - hw + 0.25), b = Math.min(x1, OCX + hw - 0.25);
    if (b > a) floorT(key, a, z, b, zz, y, rep);
  }
}
// 斜めの壁(見た目は回した箱、当たり判定は小さな箱を並べる)
function diagWall(a, b, y0, y1, t, col, rad = true) {
  const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz), g = new THREE.BoxGeometry(len, y1 - y0, t);
  g.rotateY(Math.atan2(-dz, dx)); g.translate((a.x + b.x) / 2, (y0 + y1) / 2, (a.z + b.z) / 2); bag('gym', colorize(g, col));
  const n = Math.ceil(len / 0.6);
  for (let i = 0; i <= n; i++) { const x = a.x + dx * i / n, z = a.z + dz * i / n; VOL(x - 0.42, x + 0.42, z - 0.42, z + 0.42, y0, y1); if (rad && i % 2 === 0) radarAdd(x - 0.5, x + 0.5, z - 0.5, z + 0.5, y0); }
}
function car(x, z, ry, col) {   // まとめて描く(1台ずつの物にしない)
  const c = Math.cos(ry), sn = Math.sin(ry), P = (lx, lz) => [x + lx * c + lz * sn, z - lx * sn + lz * c];
  const b = (w, h, d, lx, y, lz, cc) => { const [px, pz] = P(lx, lz); box('gym', w, h, d, px, y, pz, cc, ry); };
  b(4.2, 1.3, 9.0, 0, 1.0, 0, col); b(3.8, 1.2, 4.6, 0, 2.2, -0.4, 0x1a2030);
  for (const [sx, sz] of [[-1.9, -3], [1.9, -3], [-1.9, 3], [1.9, 3]]) { const [px, pz] = P(sx, sz); const g = new THREE.CylinderGeometry(0.75, 0.75, 0.5, 12); g.rotateZ(Math.PI / 2); g.rotateY(ry); g.translate(px, 0.75, pz); bag('gym', colorize(g, 0x0c0c0e)); }
  const cc = Math.abs(Math.cos(ry)) > 0.5; VOL(x - (cc ? 2.1 : 4.5), x + (cc ? 2.1 : 4.5), z - (cc ? 4.5 : 2.1), z + (cc ? 4.5 : 2.1), 0, 2.8); radarAdd(x - 2.1, x + 2.1, z - 4.5, z + 4.5, 0);
}

// 内側の壁の仕上げ(白・木目・こげ茶)。八角形の辺 p→q にそって、建物の内側へ少しずらして貼る
function lining(p, q, y0, y1, col, inset = 0.3) {
  const dx = q.x - p.x, dz = q.z - p.z, len = Math.hypot(dx, dz), mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2, nx = OCX - mx, nz = OCZ - mz, nl = Math.hypot(nx, nz);
  const g = new THREE.BoxGeometry(Math.max(0.1, len - 0.2), y1 - y0, 0.06); g.rotateY(Math.atan2(-dz, dx)); g.translate(mx + nx / nl * inset, (y0 + y1) / 2, mz + nz / nl * inset); bag('gym', colorize(g, col));
}
function wallQuad(key, p, q, y0, y1, rep = 4, inset = 0.36) {   // 辺にそって絵を貼る(木目・しま模様など)
  const dx = q.x - p.x, dz = q.z - p.z, len = Math.hypot(dx, dz), mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2;
  let nx = dz / len, nz = -dx / len; if (nx * (OCX - mx) + nz * (OCZ - mz) < 0) { nx = -nx; nz = -nz; }
  quad(key, mx + nx * inset, (y0 + y1) / 2, mz + nz * inset, nx, nz, len - 0.3, y1 - y0, rep ? [0, 0, len / rep, (y1 - y0) / rep] : null);
}
// 手すり:グレーの横棒と金色の手すり。coll=true なら当たり判定(平らな所だけ)
function railRun(ax, az, ay, bx, bz, by, coll = true) {
  const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(len / 1.6));
  for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = ay + (by - ay) * t; rodW([x, y, z], [x, y + 1.15, z], 0.04, RGREY); }
  for (const h of [0.22, 0.42, 0.62, 0.82]) rodW([ax, ay + h, az], [bx, by + h, bz], 0.022, RGREY);
  rodW([ax, ay + 1.15, az], [bx, by + 1.15, bz], 0.05, GOLD);
  if (coll) { const m = Math.max(1, Math.ceil(len / 0.55)); for (let i = 0; i <= m; i++) { const t = i / m, x = ax + (bx - ax) * t, z = az + (bz - az) * t; VOL(x - 0.22, x + 0.22, z - 0.22, z + 0.22, ay, ay + 1.3, 'rail'); } }
}
// 階段:明るいグレーの段と白い踏み面、横棒の手すり
function octStair(S, rails = true) {
  const L = S.hi - S.lo, n = Math.max(12, Math.round(Math.abs(L) / 0.5)), d = L / n, ad = Math.abs(d), ramp = (u) => S.y0 + (S.y1 - S.y0) * clamp((u - S.lo) / L, 0, 1);
  for (let i = 0; i < n; i++) {
    const h = (S.y1 - S.y0) * (i + 1) / n, u = S.lo + d * (i + 0.5);
    const yb = S.y0 > 0.5 ? Math.max(S.y0, S.y0 + h - 0.5) : S.y0;   // 宙に浮いた階段は段だけ(下が抜けて見える)
    if (S.axis === 'z') { BX(S.a0, S.a1, yb, S.y0 + h - 0.06, u - ad / 2, u + ad / 2, RGREY); BX(S.a0, S.a1, S.y0 + h - 0.06, S.y0 + h, u - ad / 2, u + ad / 2, 0xe6e6e4); }
    else { BX(u - ad / 2, u + ad / 2, yb, S.y0 + h - 0.06, S.a0, S.a1, RGREY); BX(u - ad / 2, u + ad / 2, S.y0 + h - 0.06, S.y0 + h, S.a0, S.a1, 0xe6e6e4); }
  }
  if (S.y0 > 0.5) {   // 横の板(ささら)
    const dy = S.y1 - S.y0, hyp = Math.hypot(dy, L), ym = (S.y0 + S.y1) / 2, um = (S.lo + S.hi) / 2;
    for (const a of [S.a0 + 0.07, S.a1 - 0.07]) { const g = S.axis === 'x' ? new THREE.BoxGeometry(hyp, 0.7, 0.14) : new THREE.BoxGeometry(0.14, 0.7, hyp); if (S.axis === 'x') { g.rotateZ(Math.atan2(dy, L)); g.translate(um, ym - 0.1, a); } else { g.rotateX(Math.atan2(-dy, L)); g.translate(a, ym - 0.1, um); } bag('gym', colorize(g, 0x9ea2a8)); }
  }
  const R = stRect(S);
  if (S.axis === 'z') {
    addVol(R.x0, R.x1, R.z0, R.z1, (x, z) => ramp(z), S.y0, 'stair');
    if (rails) for (const x of [S.a0 - 0.1, S.a1 + 0.1]) { railRun(x, S.lo, S.y0, x, S.hi, S.y1, false); addVol(x - 0.12, x + 0.12, R.z0, R.z1, (xx, z) => ramp(z) + 1.3, S.y0, 'rail'); }
  } else {
    addVol(R.x0, R.x1, R.z0, R.z1, (x) => ramp(x), S.y0, 'stair');
    if (rails) for (const z of [S.a0 - 0.1, S.a1 + 0.1]) { railRun(S.lo, z, S.y0, S.hi, z, S.y1, false); addVol(R.x0, R.x1, z - 0.12, z + 0.12, (x) => ramp(x) + 1.3, S.y0, 'rail'); }
  }
  for (const fl of [oFl(S.y0 + 0.5), oFl(S.y1 + 0.5)]) O2R.stairs[fl].push(R);
}
// 天井のレールのスポットライト
function track(x0, x1, z, y) {
  BX(x0, x1, y - 0.05, y + 0.05, z - 0.05, z + 0.05, 0x111114);
  for (let x = x0 + 1.2; x < x1; x += 3.2) { cyl('gym', 0.14, 0.14, 0.35, x, y - 0.25, z, 0x111114, 8); cyl('glow', 0.11, 0.11, 0.02, x, y - 0.43, z, 0xfff0d0, 8); }
}
function column(x, z, y0, y1, r = 0.7) { cyl('gym', r, r, y1 - y0, x, (y0 + y1) / 2, z, 0xb3b7bd, 16); VOL(x - r * 0.85, x + r * 0.85, z - r * 0.85, z + r * 0.85, y0, y1); radarAdd(x - r, x + r, z - r, z + r, y0); }
function chair(x, z, y0, ry) { const c = Math.cos(ry), sn = Math.sin(ry), b = (w, h, d, lx, y, lz) => box('gym', w, h, d, x + lx * c + lz * sn, y0 + y, z - lx * sn + lz * c, 0x2a2b2e, ry); b(0.9, 0.1, 0.9, 0, 0.95, 0); b(0.9, 0.9, 0.1, 0, 1.45, -0.42); for (const [sx, sz] of [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]]) b(0.07, 0.95, 0.07, sx, 0.47, sz); VOL(x - 0.45, x + 0.45, z - 0.45, z + 0.45, y0, y0 + 1.0); }

// =====================================================================
//  建物を作る
// =====================================================================
{
  // ----- 地面・床・天井・屋上 -----
  floorT('oGrass', -60, -60, OSW + 60, OSD + 60, -0.014, 10);
  // 駐車場(入口の左右だけ)のアスファルト
  for (const [x0, z0, x1, z1] of [[-13.5, -7.5, 111.5, 19.2], [-13.5, 19, 38, 24.2], [72, 19, 111.5, 45], [97, 44, 111.5, 87.5]]) floorT('oAsph', x0, z0, x1, z1, -0.006, 8);
  octFloor(0.004, 0, O_FLOOR_T, 3);
  octFloor(OF2 + 0.004, OVOID, O_FLOOR_T, 3);
  octFloor(OC1 - 0.01, OVOID, O_CEIL_T, 6, { down: true, basic: true });
  octFloor(OC2 - 0.01, 0, O_CEIL2_T, 4, { down: true, basic: true });
  octFloor(ORF + 0.004, 0, O_ROOF_T, 4);
  octSlab(OC1, OF2, OVOID, [stRect(O_STW), stRect(O_STE), { x0: 35, x1: 46.2, z0: 28.2, z1: 32.8 }, { x0: O_EL.x0, x1: O_EL.x1, z0: O_EL.z0, z1: O_EL.z1 }]);
  octSlab(OC2, ORF, 0, [], 'deck');
  // 吹き抜けの天井:白い丸い縁と明るい天井
  { const c = new THREE.CircleGeometry(OVOID - 0.5, 48); c.rotateX(Math.PI / 2); c.translate(OCX, OC2 - 0.9, OCZ); scene.add(new THREE.Mesh(c, new THREE.MeshBasicMaterial({ color: 0xd9d9d6, side: THREE.DoubleSide })));
    const r = new THREE.CylinderGeometry(OVOID - 0.5, OVOID + 0.5, 0.9, 48, 1, true); r.translate(OCX, OC2 - 0.45, OCZ); scene.add(new THREE.Mesh(r, new THREE.MeshBasicMaterial({ color: 0xf0efec, side: THREE.DoubleSide })));
    const t = new THREE.TorusGeometry(OVOID - 0.8, 0.1, 6, 64); t.rotateX(Math.PI / 2); t.translate(OCX, OC2 - 0.95, OCZ); bag('glow', colorize(t, 0xfff3dc));
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; cyl('glow', 0.25, 0.25, 0.03, OCX + Math.sin(a) * 12, OC2 - 0.92, OCZ + Math.cos(a) * 12, 0xfff3dc, 10); }
    const e = new THREE.CylinderGeometry(OVOID, OVOID, 0.55, 48, 1, true); e.translate(OCX, OC1 + 0.27, OCZ); scene.add(new THREE.Mesh(e, new THREE.MeshBasicMaterial({ color: 0xe9e9e6, side: THREE.DoubleSide }))); }
  // 吹き抜けを囲むグレーの丸い柱(1階から2階の天井まで)
  for (let k = 0; k < 8; k++) { const a = (22.5 + k * 45) * Math.PI / 180; column(OCX + Math.sin(a) * (OVOID + 1.3), OCZ - Math.cos(a) * (OVOID + 1.3), 0, OC2); }
  // 2階の吹き抜けの手すり(左右の階段が着く所はあける)
  { const N = 96; for (let i = 0; i < N; i++) {
    const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2, x0 = OCX + Math.sin(a0) * OVOID, z0 = OCZ - Math.cos(a0) * OVOID, x1 = OCX + Math.sin(a1) * OVOID, z1 = OCZ - Math.cos(a1) * OVOID, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    if (Math.abs(mz - 63) < 3.4 && (mx < 40 || mx > 70)) continue;
    railRun(x0, z0, OF2, x1, z1, OF2);
  } }
  // ----- 真ん中の階段:真っ直ぐ上がって、踊り場で左右に分かれる -----
  octStair(O_STM); octStair(O_STW); octStair(O_STE);
  { const L = O_LAND;
    BX(L.x0, L.x1, OMID - 0.45, OMID, L.z0, L.z1, RGREY); floorT('oWFloor', L.x0, L.z0, L.x1, L.z1, OMID + 0.006, 4); VOL(L.x0, L.x1, L.z0, L.z1, OMID - 0.45, OMID, 'deck');
    const bay = new THREE.CylinderGeometry(4, 4, 0.45, 24, 1, false, -Math.PI / 2, Math.PI); bay.translate(OCX, OMID - 0.22, L.z1); bag('gym', colorize(bay, RGREY));
    const bt = new THREE.CircleGeometry(4, 24, -Math.PI / 2, Math.PI); bt.rotateX(-Math.PI / 2); bt.rotateY(Math.PI / 2); bt.translate(OCX, OMID + 0.007, L.z1); bag('gym', colorize(bt, 0xd8c6a8));
    for (let z = L.z1; z < L.z1 + 4; z += 0.5) { const hw = Math.sqrt(Math.max(0, 16 - (z + 0.5 - L.z1) ** 2)); VOL(OCX - hw, OCX + hw, z, z + 0.5, OMID - 0.45, OMID, 'deck'); }
    railRun(L.x0, L.z0, OMID, O_STM.a0 - 0.1, L.z0, OMID); railRun(O_STM.a1 + 0.1, L.z0, OMID, L.x1, L.z0, OMID);
    railRun(L.x0, L.z1, OMID, OCX - 4, L.z1, OMID); railRun(OCX + 4, L.z1, OMID, L.x1, L.z1, OMID);
    for (let k = 0; k < 8; k++) { const a0 = -Math.PI / 2 + k / 8 * Math.PI, a1 = -Math.PI / 2 + (k + 1) / 8 * Math.PI; railRun(OCX - Math.sin(a0) * 4, L.z1 + Math.cos(a0) * 4, OMID, OCX - Math.sin(a1) * 4, L.z1 + Math.cos(a1) * 4, OMID); }
    for (const [x, z] of [[L.x0 + 0.3, L.z0 + 0.3], [L.x1 - 0.3, L.z0 + 0.3], [L.x0 + 0.3, L.z1 - 0.3], [L.x1 - 0.3, L.z1 - 0.3], [OCX, L.z1 + 3.4]]) column(x, z, 0, OMID - 0.45, 0.3);
    for (const S of [O_STW, O_STE]) { const m = (S.lo + S.hi) / 2; column(m, S.a0 + 0.4, 0, (OMID + OF2) / 2 - 0.4, 0.25); column(m, S.a1 - 0.4, 0, (OMID + OF2) / 2 - 0.4, 0.25); }
    // 2階のふちとのすき間をうめる床
    for (const [x0, x1] of [[34.4, O_STW.hi], [O_STE.hi, 75.6]]) { BX(x0, x1, OC1, OF2, 60, 66, 0xe9e9e6); VOL(x0, x1, 60, 66, OC1, OF2, 'deck'); }
    oSign('2F ↑', 2.4, OCX, 3.2, O_STM.lo - 0.4, 0, -1);
  }

  // ----- 外壁(外は黒いブラック・サイン、中は白い壁) -----
  for (let k = 0; k < 8; k++) {
    const p = oV(45 * k - 22.5), q = oV(45 * k + 22.5);
    if (k === 0) wallX(OCZ - OA, p.x, q.x, 0, ORF + 1.3, [[51, 59, 5.0]], 0.5, OBLK);
    else if (k === 2) { wallZ(OCX + OA, p.z, q.z, 0, OF2, [], 0.5, OBLK); wallZ(OCX + OA, p.z, q.z, OF2, ORF, [[O_DOORS[1].a0, O_DOORS[1].a1, 3.8]], 0.5, OBLK); }
    else if (k === 4) wallX(OCZ + OA, Math.min(p.x, q.x), Math.max(p.x, q.x), 0, ORF, [], 0.5, OBLK);
    else if (k === 6) { wallZ(OCX - OA, 62, Math.max(p.z, q.z), 0, OF2, [], 0.5, OBLK); wallZ(OCX - OA, Math.min(p.z, q.z), Math.max(p.z, q.z), OF2, ORF, [], 0.5, OBLK); }
    else if (k === 7) { diagWall({ x: 32.2, z: 24 }, q, 0, OF2, 0.5, OBLK); diagWall(p, q, OF2, ORF, 0.5, OBLK); }
    else diagWall(p, q, 0, ORF, 0.5, OBLK);
    // 中の白い壁(入口と非常口はあける)
    if (k === 0) { lining(p, { x: 51, z: p.z }, 0, OC1, OWALL); lining({ x: 59, z: p.z }, q, 0, OC1, OWALL); lining({ x: 51, z: p.z }, { x: 59, z: p.z }, 5.0, OC1, OWALL); }
    else if (k === 6) lining({ x: p.x, z: 62 }, p, 0, OC1, OWALL);
    else if (k === 7) lining({ x: 32.2, z: 24 }, q, 0, OC1, OWALL);
    else lining(p, q, 0, OC1, OWALL);
    if (k === 2) { lining(p, { x: p.x, z: O_DOORS[1].a0 }, OF2, OC2, OWALL); lining({ x: p.x, z: O_DOORS[1].a1 }, q, OF2, OC2, OWALL); lining({ x: p.x, z: O_DOORS[1].a0 }, { x: p.x, z: O_DOORS[1].a1 }, OF2 + 3.8, OC2, OWALL); }
    else lining(p, q, OF2, OC2, OWALL);
    // 外の帯(青紫)
    { const dx = q.x - p.x, dz = q.z - p.z, len = Math.hypot(dx, dz), mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2, nx = mx - OCX, nz = mz - OCZ, nl = Math.hypot(nx, nz); const g = new THREE.BoxGeometry(len, 0.45, 0.08); g.rotateY(Math.atan2(-dz, dx)); g.translate(mx + nx / nl * 0.3, OF2 - 0.3, mz + nz / nl * 0.3); bag('glow', colorize(g, 0x5a5ae0)); }
  }
  // 屋上の手すり(非常階段の着く所はあける)
  for (let k = 1; k < 8; k++) { let p = oV(45 * k - 22.5), q = oV(45 * k + 22.5); if (k === 1) q = { x: q.x - 4, z: q.z - 4 }; if (k === 2) p = { x: p.x, z: p.z + 2.8 }; diagWall(p, q, ORF, ORF + 1.2, 0.25, 0x2a2b30, false); }
  // 北の入口:青い枠のガラスの風除室
  wallZ(51, 13, 19, 0, 6, [], 0.3, 0xbfe6ff); wallZ(59, 13, 19, 0, 6, [], 0.3, 0xbfe6ff); BX(50.6, 59.4, 6, 6.6, 12.6, 19, 0xe9e9e6); VOL(50.6, 59.4, 12.6, 19, 6, 6.6);
  for (const x of [51, 59]) for (const z of [13.1, 16, 18.9]) BX(x - 0.18, x + 0.18, 0, 6, z - 0.12, z + 0.12, 0x9aa0a8);
  for (const x of [51.05, 58.95]) { BX(x - 0.03, x + 0.03, 0.4, 5.6, 13.6, 18.4, 0x4a4ae0, 'glow'); }
  for (const x of [52.6, 57.4]) BX(x - 0.08, x + 0.08, 0, 5, 13, 13.15, 0x1a1b1e);
  BX(51.2, 52.6, 0, 5, 13.0, 13.1, 0xbfe6ff, 'glassWall'); BX(57.4, 58.8, 0, 5, 13.0, 13.1, 0xbfe6ff, 'glassWall');
  floorT('oGrate', 51, 13, 59, 19, 0.012, 2); floorT('oGrate', 53, 19.2, 57, 22, 0.013, 2);
  quad('oLogo', 55, 9.2, OCZ - OA - 0.3, 0, -1, 16, 4, null);
  quad('oKiosk', 51.2, 2.2, 16, 1, 0, 0.6, 0.9, null);
  for (const x of [52.8, 55, 57.2]) { BX(x - 0.18, x + 0.18, 0, 1.6, 22.4, 23.6, 0xc9cfd8); BX(x - 0.2, x + 0.2, 1.55, 1.62, 22.4, 23.6, PGLOW, 'glow'); VOL(x - 0.18, x + 0.18, 22.4, 23.6, 0, 1.6); }
  // 屋上の黒い看板・室外機
  for (const x of [41, 69]) { BX(x - 0.3, x + 0.3, ORF, ORF + 9, 21.5, 22.3, OBLK); VOL(x - 0.3, x + 0.3, 21.5, 22.3, ORF, ORF + 9); }
  BX(39, 71, ORF + 3, ORF + 9.2, 20.9, 21.4, 0x050507); quad('oLogo', 55, ORF + 6.1, 20.85, 0, -1, 30, 6.0, null); quad('oLogo', 55, ORF + 6.1, 21.45, 0, 1, 30, 6.0, null);
  for (const [x, z] of [[36, 44], [72, 86], [30, 78], [80, 48]]) { BX(x - 2, x + 2, ORF, ORF + 2.4, z - 1.5, z + 1.5, 0x9aa0a8); BX(x - 1.4, x + 1.4, ORF + 2.4, ORF + 2.5, z - 1.0, z + 1.0, 0x2a2b30); VOL(x - 2, x + 2, z - 1.5, z + 1.5, ORF, ORF + 2.5); radarAdd(x - 2, x + 2, z - 1.5, z + 1.5, ORF); }
  { const g = new THREE.CircleGeometry(OVOID - 2, 40); g.rotateX(-Math.PI / 2); g.translate(OCX, ORF + 0.02, OCZ); scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x9ad8ff, transparent: true, opacity: 0.35, depthWrite: false }))); }
  oSign('ROOF', 2.4, 96, ORF + 2.0, 40.8, 0, -1);

  // ----- 屋外:実際の店の外観をまねる(黒い外壁・紫の看板・ガラスの入口・ひさし・ポール看板) -----
  // 辺 p→q の t0..t1 の所に、外側へ少し出した板を貼る(ガラス窓・看板の台)
  const edgeBox = (p, q, t0, t1, y0, y1, col, out = 0.32, key = 'gym', th = 0.12) => {
    const ax = p.x + (q.x - p.x) * t0, az = p.z + (q.z - p.z) * t0, bx = p.x + (q.x - p.x) * t1, bz = p.z + (q.z - p.z) * t1;
    const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz), mx = (ax + bx) / 2, mz = (az + bz) / 2, sg = (dz * (mx - OCX) - dx * (mz - OCZ)) > 0 ? 1 : -1, nx = dz * sg, nz = -dx * sg, nl = len;
    const g = new THREE.BoxGeometry(len, y1 - y0, th); g.rotateY(Math.atan2(-dz, dx)); g.translate(mx + nx / nl * out, (y0 + y1) / 2, mz + nz / nl * out); bag(key, colorize(g, col));
    return { x: mx + nx / nl * (out + th / 2 + 0.02), z: mz + nz / nl * (out + th / 2 + 0.02), nx: nx / nl, nz: nz / nl };
  };
  // 1階の正面と斜めの面:大きなガラス窓(白い縦の枠)
  { const N0 = oV(-22.5), N1 = oV(22.5), NE1 = oV(67.5), NW0 = oV(-67.5);
    for (const [p, q, t0, t1] of [[N0, N1, 0.05, 0.36], [N0, N1, 0.64, 0.95], [N1, NE1, 0.06, 0.5], [NW0, N0, 0.81, 0.95]]) {
      edgeBox(p, q, t0, t1, 0.5, 8.6, 0x1d2836, 0.3, 'gym', 0.1);
      edgeBox(p, q, t0, t1, 8.6, 9.0, 0x2a2b30, 0.34, 'gym', 0.16); edgeBox(p, q, t0, t1, 0.2, 0.5, 0x2a2b30, 0.34, 'gym', 0.16);
      const n = Math.max(2, Math.round((t1 - t0) * 35.6 / 2.8)); for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; edgeBox(p, q, t - 0.004, t + 0.004, 0.5, 8.6, 0x2a2b30, 0.36, 'gym', 0.14); }
    }
    // 斜めの面の「OPEN 24 HOURS」看板
    const s1 = edgeBox(N1, NE1, 0.58, 0.9, 5.2, 8.0, 0x050507, 0.34, 'gym', 0.16); oSign('OPEN 24 HOURS', 9.0, s1.x, 6.6, s1.z, s1.nx, s1.nz);
    // 斜めの面の上の方にもロゴ
    const l1 = edgeBox(N1, NE1, 0.2, 0.8, 13.2, 17.4, 0x050507, 0.32, 'gym', 0.12); quad('oLogo', l1.x, 15.3, l1.z, l1.nx, l1.nz, 16, 4, null);
    const l2 = edgeBox(NW0, N0, 0.2, 0.8, 13.2, 17.4, 0x050507, 0.32, 'gym', 0.12); quad('oLogo', l2.x, 15.3, l2.z, l2.nx, l2.nz, 16, 4, null);
  }
  // ロッカー棟の屋根より上で、1階の外壁がなかった所をふさぐ(西・北西の面)
  { const p7 = oV(45 * 7 - 22.5); diagWall(p7, { x: 32.2, z: 24 }, 4.9, OF2 + 0.1, 0.5, OBLK, false); wallZ(OCX - OA, p7.z, 62, 4.9, OF2 + 0.1, [], 0.5, OBLK); }
  // 入口の黒いひさし(下が紫に光る)と柱
  BX(47.5, 62.5, 6.45, 7.1, 8.2, 13.0, OBLK); VOL(47.5, 62.5, 8.2, 13.0, 6.45, 7.1);
  BX(48, 62, 6.38, 6.45, 8.7, 12.6, PGLOW, 'glow'); BX(47.5, 62.5, 6.9, 7.12, 8.15, 8.3, 0x5a5ae0, 'glow');
  for (const x of [48.2, 61.8]) { rodW([x, 0, 8.9], [x, 6.45, 8.9], 0.16, 0x1a1b1e); VOL(x - 0.25, x + 0.25, 8.65, 9.15, 0, 6.45); }
  oSign('ENTRANCE', 3.0, 55, 7.75, 8.1, 0, -1);
  oSign('KEY ENTRY', 2.6, 51.1, 3.6, 14.2, -1, 0);
  // 建物の前の歩道(少し高い)・点字ブロック
  for (const [x0, x1] of [[30, 51], [59, 74]]) { BX(x0, x1, 0, 0.12, 12.2, 19.2, 0xb4b3ae); floorT('oWalk', x0, 12.2, x1, 19.2, 0.125, 2.5); VOL(x0, x1, 12.2, 19.2, 0, 0.12); }
  BX(51, 59, 0, 0.12, 8.2, 13, 0xb4b3ae); floorT('oWalk', 51, 8.2, 59, 13, 0.125, 2.5); VOL(51, 59, 8.2, 13, 0, 0.12);
  BX(54.4, 55.6, 0.12, 0.14, 8.4, 13, 0xe8c540);
  // ----- 駐車場:入口の左(西)と右(東)だけ -----
  const LINE = 0xe8e8e8, LN = (x0, x1, z0, z1) => BX(x0, x1, 0, 0.018, z0, z1, LINE);
  const stalls = (xa, xb, z0, z1, head) => {   // head: 車止めのある側のz
    const xs = []; for (let x = xa; x <= xb + 0.01; x += 5.2) xs.push(x);
    for (const x of xs) LN(x - 0.07, x + 0.07, z0, z1);
    for (let i = 0; i + 1 < xs.length; i++) { const c = (xs[i] + xs[i + 1]) / 2, hz = head < (z0 + z1) / 2 ? z0 + 1.0 : z1 - 1.4; BX(c - 1.5, c + 1.5, 0, 0.22, hz, hz + 0.4, 0xc9c7c0); }
    return xs;
  };
  // 北の列(植木側に頭を向ける)・建物側の列
  const rA = stalls(-12, 45.6, -6, 3.2, -6), rAE = stalls(64.4, 110, -6, 3.2, -6);
  const rB = stalls(-12, 30, 12, 21, 21), rBE = stalls(77, 108.2, 12, 21, 21);
  // 車いすの区画(入口に一番近い所を青く)
  BX(rA[rA.length - 2] + 0.1, rA[rA.length - 1] - 0.1, 0, 0.012, -5.9, 3.1, 0x2a5fb0); BX(rAE[0] + 0.1, rAE[1] - 0.1, 0, 0.012, -5.9, 3.1, 0x2a5fb0);
  // 通路の矢印と入口の前の横断歩道
  for (let x = 51.2; x < 59; x += 1.3) BX(x, x + 0.7, 0, 0.02, 3.6, 8.1, LINE);
  for (const [x, d] of [[10, 1], [30, 1], [80, -1], [100, -1]]) { BX(x - 1.6, x + 1.6, 0, 0.02, 7.45, 7.75, LINE); BX(x + d * 1.2, x + d * 1.7, 0, 0.02, 6.9, 8.3, LINE); }
  // 止まっている車(全部の区画は埋めない)
  const CARC = [0xe9e9e6, 0x2a3550, 0x8a1c22, 0x1a1b1e, 0xc9cfd8, 0x3a5a3a, 0x6a6e76, 0xd8d2c0, 0x1f3a5a];
  let ci = 0;
  const park = (xs, z, skip) => { for (let i = 0; i + 1 < xs.length; i++) if (!skip.includes(i)) car((xs[i] + xs[i + 1]) / 2, z, 0, CARC[ci++ % CARC.length]); };
  park(rA, -1.25, [1, 4, 5, 8, 10]); park(rAE, -1.25, [0, 2, 3, 6]); park(rB, 16.5, [0, 3, 5]); park(rBE, 16.5, [1, 4]);
  // 真ん中の植え込みとポール看板
  { const x0 = 46, x1 = 64.4, z0 = -6, z1 = -1;
    BX(x0, x1, 0, 0.35, z0, z1, 0x8f8b84); VOL(x0, x1, z0, z1, 0, 0.9); radarAdd(x0, x1, z0, z1, 0);
    for (let x = x0 + 0.9; x < x1 - 0.5; x += 1.5) for (const z of [z0 + 1.1, z1 - 1.1]) { const g = new THREE.IcosahedronGeometry(0.85, 0); g.translate(x, 0.9, z); bag('gym', colorize(g, (x * 7 | 0) % 2 ? 0x3b6b34 : 0x2f5a2c)); }
    BX(51.5, 58.5, 0.35, 13, -4.1, -2.9, OBLK); VOL(51.5, 58.5, -4.1, -2.9, 0, 13); radarAdd(51.5, 58.5, -4.1, -2.9, 0);
    for (const nz of [1, -1]) { const zz = nz > 0 ? -2.88 : -4.12; quad('oLogo', 55, 11.0, zz, 0, nz, 6.6, 1.65, null); oSign('OPEN 24 HOURS', 6.4, 55, 8.9, zz, 0, nz); oSign('MEMBERS PARKING', 6.4, 55, 7.9, zz, 0, nz); }
    BX(51.3, 58.7, 12.8, 13.1, -4.3, -2.7, 0x5a5ae0, 'glow'); }
  oSign('PARKING', 3.0, 20, 2.6, -5.9, 0, 1); oSign('PARKING', 3.0, 90, 2.6, -5.9, 0, 1);
  // 入口の横の自転車置き場(歩道の上)
  for (let x = 37; x < 45; x += 1.2) rodW([x, 0.12, 14.5], [x, 1.0, 14.5], 0.05, 0xc9cfd8);
  BX(36.5, 45.5, 0.12, 0.6, 14.3, 14.7, 0x8f959e); VOL(36.5, 45.5, 14.2, 14.8, 0, 0.9);
  // 右奥の屋根つき駐輪場
  { const X0 = 84, X1 = 97, Z0 = 24, Z1 = 28.5;
    BX(X0, X1, 4.2, 4.45, Z0 - 0.5, Z1 + 0.5, 0x9aa0a8); BX(X0, X1, 4.45, 4.5, Z0 - 0.4, Z1 + 0.4, 0x5a5ae0, 'glow');
    for (const [x, z] of [[X0 + 0.3, Z0], [X1 - 0.3, Z0], [X0 + 0.3, Z1], [X1 - 0.3, Z1]]) { rodW([x, 0, z], [x, 4.2, z], 0.1, 0x5a5f68); VOL(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 0, 4.2); }
    BX(X0 + 0.5, X1 - 0.5, 0, 0.5, Z1 - 0.3, Z1, 0x8f959e); VOL(X0 + 0.5, X1 - 0.5, Z1 - 0.3, Z1, 0, 0.9);
    for (let x = X0 + 1.2; x < X1 - 1; x += 1.6) { rodW([x, 0, Z1 - 0.15], [x, 1.1, Z1 - 0.15], 0.05, 0xc9cfd8);
      if (((x * 3) | 0) % 2) { for (const dz of [-0.9, 0.9]) { const w = new THREE.TorusGeometry(0.55, 0.06, 5, 14); w.rotateY(Math.PI / 2); w.translate(x, 0.6, Z1 - 1.3 + dz); bag('gym', colorize(w, 0x151518)); }
        rodW([x, 0.6, Z1 - 2.2], [x, 1.1, Z1 - 1.3], 0.04, 0x2a5fb0); rodW([x, 1.1, Z1 - 1.3], [x, 0.6, Z1 - 0.4], 0.04, 0x2a5fb0); VOL(x - 0.25, x + 0.25, Z1 - 2.3, Z1 - 0.3, 0, 1.2); } }
    oSign('BICYCLE PARKING', 4.0, (X0 + X1) / 2, 3.7, Z0 - 0.55, 0, -1); }
  // 非常階段への通路(白い線)
  LN(104.6, 104.75, 21, 86); LN(97.5, 110, 82.2, 82.35);
  // ----- 植木:駐車場の外側をぐるりと囲んで、通れないようにする -----
  const HG = [0x2f5a2c, 0x3b6b34, 0x285027];
  const hedge = (x0, x1, z0, z1, h = 2.0) => {
    BX(x0 - 0.15, x1 + 0.15, 0, 0.45, z0 - 0.15, z1 + 0.15, 0x8f8b84);
    BX(x0, x1, 0.45, h - 0.3, z0, z1, HG[0]);
    const L = Math.max(x1 - x0, z1 - z0), alongX = x1 - x0 >= z1 - z0, n = Math.max(1, Math.round(L / 1.6));
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = alongX ? x0 + (x1 - x0) * t : (x0 + x1) / 2, z = alongX ? (z0 + z1) / 2 : z0 + (z1 - z0) * t;
      const g = new THREE.IcosahedronGeometry(1.0, 0); g.scale(alongX ? 1.0 : (x1 - x0) / 1.7, 0.7, alongX ? (z1 - z0) / 1.7 : 1.0); g.rotateY(i * 1.3); g.translate(x, h - 0.45, z); bag('gym', colorize(g, HG[1 + (i % 2)])); }
    VOL(x0, x1, z0, z1, 0, h); radarAdd(x0, x1, z0, z1, 0);
  };
  hedge(-13.5, 111.5, -7.6, -6);           // 北
  hedge(-13.5, -11.9, -6, 24.1);           // 西
  hedge(-11.9, -1.6, 22.4, 24.1);          // 西:ロッカー棟の角まで
  hedge(110, 111.5, -6, 87.6);             // 東
  hedge(91.2, 110, 86, 87.6);              // 南東:建物の斜めの壁まで
  // 植木の外の木(外の景色)
  const tree = (x, z, s = 1) => {
    cyl('gym', 0.28 * s, 0.36 * s, 3.4 * s, x, 1.7 * s, z, 0x5a4232, 6);
    for (const [ox, oy, oz, r] of [[0, 4.6, 0, 2.4], [0.9, 3.8, 0.6, 1.7], [-0.8, 3.9, -0.5, 1.6]]) { const g = new THREE.IcosahedronGeometry(r * s, 1); g.translate(x + ox * s, oy * s, z + oz * s); bag('gym', colorize(g, (x + z) % 3 > 1.5 ? 0x2d5a2a : 0x386b30)); }
  };
  for (let x = -16; x <= 116; x += 9) tree(x, -10.5, 1.1 + ((x * 13) % 5) * 0.06);
  for (let z = 0; z <= 90; z += 10) { tree(-17, z, 1.15); tree(115, z, 1.15); }
  for (const [x, z, s] of [[-8, 34, 1.2], [-7, 52, 1.0], [-6, 72, 1.3], [2, 90, 1.1], [14, 104, 1.2], [30, 113, 1.3], [50, 116, 1.1], [70, 114, 1.2], [88, 106, 1.0], [104, 96, 1.2], [114, 104, 1.3], [-14, 98, 1.2]]) tree(x, z, s);
  // 建物の南・西側は芝生と低い植え込み(人は入れない)
  for (let x = 40; x < 72; x += 1.8) { const g = new THREE.IcosahedronGeometry(0.9, 0); g.translate(x, 0.6, 107.2); bag('gym', colorize(g, HG[1 + ((x * 5) | 0) % 2])); }
  for (let z = 64; z < 80; z += 1.8) { const g = new THREE.IcosahedronGeometry(0.9, 0); g.translate(9.8, 0.6, z); bag('gym', colorize(g, HG[1 + ((z * 5) | 0) % 2])); }
  // 街灯(植木の列の中)
  for (const [x, z] of [[-12.7, 0], [-12.7, 18], [25, -6.8], [85, -6.8], [110.7, 0], [110.7, 32], [110.7, 62], [110.7, 84]]) { rodW([x, 0, z], [x, 8, z], 0.12, 0x3a3c42); BX(x - 0.5, x + 0.5, 7.8, 8.1, z - 0.3, z + 0.3, 0xfff1c8, 'glow'); VOL(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 0, 8); }
  // 屋上:駐車場の上でない面には高い柵(落ちて植木の外に出ないように)
  for (let k = 3; k < 8; k++) {
    const p = oV(45 * k - 22.5), q = oV(45 * k + 22.5), dx = q.x - p.x, dz = q.z - p.z, len = Math.hypot(dx, dz), ang = Math.atan2(-dz, dx);
    for (const [yy, hh] of [[2.2, 0.08], [3.1, 0.12]]) { const g = new THREE.BoxGeometry(len, hh, 0.1); g.rotateY(ang); g.translate((p.x + q.x) / 2, ORF + yy, (p.z + q.z) / 2); bag('gym', colorize(g, 0x2a2b30)); }
    { const g = new THREE.BoxGeometry(len, 1.85, 0.04); g.rotateY(ang); g.translate((p.x + q.x) / 2, ORF + 2.15, (p.z + q.z) / 2); bag('glassWall', colorize(g, 0xbfe6ff)); }
    const n = Math.ceil(len / 3); for (let i = 0; i <= n; i++) { const x = p.x + dx * i / n, z = p.z + dz * i / n; rodW([x, ORF, z], [x, ORF + 3.15, z], 0.07, 0x2a2b30); }
    const m = Math.ceil(len / 0.6); for (let i = 0; i <= m; i++) { const x = p.x + dx * i / m, z = p.z + dz * i / m; VOL(x - 0.4, x + 0.4, z - 0.4, z + 0.4, ORF, ORF + 3.2); }
  }
  octStair(O_EX1); octStair(O_EX2);
  BX(98.3, 104.6, OF2 - 0.4, OF2, 58, 64, 0x4a4c52); floorT('oGrate', 98.3, 58, 104.6, 64, OF2 + 0.01, 2); VOL(98.3, 104.6, 58, 64, OF2 - 0.4, OF2, 'deck'); O2R.stairs[1].push({ x0: 98.3, x1: 104.6, z0: 58, z1: 64 });
  railRun(104.5, 58, OF2, 104.5, 64, OF2);
  BX(96, 104.6, ORF - 0.4, ORF, 41, 43, 0x4a4c52); floorT('oGrate', 96, 41, 104.6, 43, ORF + 0.01, 2); VOL(96, 104.6, 41, 43, ORF - 0.4, ORF, 'deck');
  railRun(98, 41, ORF, 104.6, 41, ORF); railRun(104.6, 41, ORF, 104.6, 43, ORF);
  for (let z = 64; z <= 79; z += 3) rodW([104.3, OF2 * (79 - z) / 15, z], [104.3, 0, z], 0.08, 0x5a5f68);
  for (let z = 43; z <= 58; z += 3) rodW([104.3, OF2 + (ORF - OF2) * (58 - z) / 15, z], [104.3, 0, z], 0.08, 0x5a5f68);
  oSign('EMERGENCY EXIT', 3.0, 98.3, OF2 + 4.4, 62, 1, 0);

  // ===================== 1階 =====================
  const IW = 0xe9e7e3;   // 中の壁
  // ----- 入口:入ってすぐ右(西)にロゴの木目の壁と受付のデスク -----
  BX(49, 50.6, 0, 2.1, 25, 32, OAK); BX(48.9, 50.7, 2.1, 2.22, 24.9, 32.1, 0xf0efec); VOL(49, 50.6, 25, 32, 0, 2.22); radarAdd(49, 50.6, 25, 32, 0);
  BX(49.3, 49.4, 2.22, 2.8, 26, 27.2, 0x111114); BX(49.3, 49.4, 2.22, 2.8, 29.5, 30.7, 0x111114); BX(49.4, 49.45, 2.3, 2.7, 26.1, 27.1, 0x9ad8ff, 'glow');
  quad('oOakW', 47.7, 5.5, 29, 1, 0, 9.4, 2.2, [0, 0, 2.3, 0.55]); quad('oOakW', 47.7, 2.2, 26.4, 1, 0, 3.6, 4.4, [0, 0, 0.9, 1.1]); quad('oOakW', 47.7, 2.2, 33.1, 1, 0, 1.2, 4.4, [0, 0, 0.3, 1.1]);
  quad('oLogo', 47.72, 5.5, 29, 1, 0, 8.4, 2.1, null); oSign('RECEPTION', 2.8, 50.7, 3.2, 28.5, 1, 0);
  // オフィス(受付の北・鍵の扉)
  wallZ(47.5, 19, 28, 0, OC1, [[O_DOORS[0].a0, O_DOORS[0].a1, 3.8]], 0.35, IW); wallX(28, 34, 47.5, 0, OC1, [], 0.35, IW);
  octRect('oWFloor', 34, 47.5, 19, 28, 0.012, 4);
  BX(39, 43, 0, 1.6, 23, 26.5, 0x2a2b30); VOL(39, 43, 23, 26.5, 0, 1.6); radarAdd(39, 43, 23, 26.5, 0);
  quad('oCctv', 41, 3.6, 27.78, 0, -1, 4.4, 2.2, null); BX(44, 47, 0, 4.0, 26.6, 27.7, 0x5a5f68); VOL(44, 47, 26.6, 27.7, 0, 4.0);
  oSign('OFFICE / STAFF ROOM', 4.0, 47.7, 5.0, 22.25, 1, 0);
  O_SECRET.push({ x: 41, z: 21.5, y: 0, type: 'rocket', t: 3 });
  // 受付の裏の隠し階段(木目の壁が開く → 2階へ)
  wallX(33, 34, 47.5, 0, OC1, [], 0.35, IW); wallZ(O_PANEL.x, 28, 33, 0, OC1, [[O_PANEL.z0, O_PANEL.z1, 4.4]], 0.35, IW);
  octStair(O_STH);
  { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.4, O_PANEL.z1 - O_PANEL.z0), toon(OAK)); m.position.set(O_PANEL.x, 2.2, (O_PANEL.z0 + O_PANEL.z1) / 2); scene.add(m); O_PANEL.m = m; O_PANEL.z = m.position.z;
    addVol(O_PANEL.x - 0.15, O_PANEL.x + 0.15, O_PANEL.z0, O_PANEL.z1, () => (O_PANEL.k > 0.6 ? -99 : 4.4), 0, 'sdoor'); }
  // 入口のテーブルといす
  BX(42, 45, 0, 1.45, 37, 40, 0x3a3b3f); BX(41.9, 45.1, 1.45, 1.55, 36.9, 40.1, 0x2a2b2e); VOL(42, 45, 37, 40, 0, 1.55);
  chair(41.2, 37.8, 0, Math.PI / 2); chair(41.2, 39.2, 0, Math.PI / 2); chair(45.8, 37.8, 0, -Math.PI / 2); chair(45.8, 39.2, 0, -Math.PI / 2);
  // ----- ロッカー・シャワー・トイレ・タンニング:八角形の外へ張り出した箱(受付の少し奥、西) -----
  {
    const X0 = -2, Z0 = 24, Z1 = 62, CH = 5.0, WH = 0xf2f1ee, GRAYD = 0x8f959c;
    BX(X0 - 0.2, 34, CH, CH + 0.4, Z0 - 0.2, Z1 + 0.2, 0x7c7f84); VOL(X0, 34, Z0, Z1, CH, CH + 0.4, 'ceil');
    wallX(Z0, X0, 32.2, 0, CH + 0.4, [], 0.4, OBLK); wallZ(X0, Z0, Z1, 0, CH + 0.4, [], 0.4, OBLK); wallX(Z1, X0, 12, 0, CH + 0.4, [], 0.4, OBLK);
    BX(X0 + 0.2, X0 + 0.26, 0, CH, Z0, Z1, WH); BX(X0, 32, 0, CH, Z0 + 0.2, Z0 + 0.26, WH); BX(X0, 12, 0, CH, Z1 - 0.26, Z1 - 0.2, WH);
    wallX(Z1, 12, 34, 0, OC1, [], 0.35, IW); wallZ(34, 22.4, Z1, 0, OC1, [[35, 39.5, 4.2]], 0.35, IW);
    floorT('oWFloor', X0, Z0, 34, Z1, 0.012, 4); floorT('oSlate', 14, 48, 34, Z1, 0.015, 1.6); floorT('oSlate', X0, Z0, 8, Z1, 0.015, 1.6);
    oSign('LOCKER ROOM', 3.6, 34.2, 5.0, 37.25, 1, 0);
    for (const z of [28, 37, 46, 55]) track(15, 33, z, CH - 0.1); track(9, 13, 30, CH - 0.1); track(9, 13, 44, CH - 0.1); track(9, 13, 58, CH - 0.1);
    // ロッカールーム(最初の部屋):白いフリーロッカー(金色の番号)、木の荷物棚、ベンチ
    wallZ(14, Z0, Z1, 0, CH, [[36, 39.5, 3.8]], 0.25, WH);
    BX(15, 33, 0, 4.4, Z0 + 0.3, Z0 + 1.4, WH); quad('oLockW', 24, 2.2, Z0 + 1.42, 0, 1, 18, 4.4, [0, 0, 4.5, 1.1]); VOL(15, 33, Z0 + 0.3, Z0 + 1.4, 0, 4.4);
    for (const z of [31, 41.5]) { BX(18, 30, 0, 4.4, z, z + 1.6, WH); quad('oLockW', 24, 2.2, z - 0.02, 0, -1, 12, 4.4, [0, 0, 3, 1.1]); quad('oLockW', 24, 2.2, z + 1.62, 0, 1, 12, 4.4, [0, 0, 3, 1.1]); VOL(18, 30, z, z + 1.6, 0, 4.4); radarAdd(18, 30, z, z + 1.6, 0); }
    for (const [z0, z1] of [[25.6, 35], [40.5, 47.5]]) { BX(14.15, 15.5, 0, 4.0, z0, z1, 0xd6b88c); quad('oShelf', 15.52, 2.0, (z0 + z1) / 2, 1, 0, z1 - z0, 4.0, [0, 0, (z1 - z0) / 3, 1.3]); VOL(14.15, 15.5, z0, z1, 0, 4.0); }
    for (const z of [35.6, 44.6]) { BX(20, 28, 0, 0.7, z, z + 0.8, 0x6a6e74); VOL(20, 28, z, z + 0.8, 0, 0.7); }
    oSign('FREE LOCKER', 3.0, 24, 4.7, Z0 + 1.45, 0, 1);
    // パウダーコーナー(黒いタイル):洗面と鏡、自販機、水素水サーバー
    BX(14, 34, 0.016, 0.03, 47.8, 48.2, 0x5a5ae0);
    sinkRow('x', Z1 - 0.2, 15.5, 25.5, 0, 3, -1);
    BX(27.2, 30, 0, 3.4, Z1 - 1.6, Z1 - 0.2, 0xf2f2f0); quad('oVend', 28.6, 1.7, Z1 - 1.62, 0, -1, 2.4, 3.3, null); VOL(27.2, 30, Z1 - 1.6, Z1 - 0.2, 0, 3.4);
    BX(31, 32.4, 0, 3.0, Z1 - 1.3, Z1 - 0.2, WH); BX(31.2, 32.2, 2.0, 2.6, Z1 - 1.33, Z1 - 1.3, 0x5fa8ff, 'glow'); VOL(31, 32.4, Z1 - 1.3, Z1 - 0.2, 0, 3.0);
    oSign('POWDER ROOM', 3.0, 24, 4.6, 48.1, 0, 1);
    // 奥の通路(右にグレーの扉の個室、左に木の棚と白いロッカー)
    for (const [z0, z1] of [[24.6, 35.6], [40, 47]]) { BX(12.4, 13.85, 0, 4.0, z0, z1, 0xd6b88c); quad('oShelf', 12.38, 2.0, (z0 + z1) / 2, -1, 0, z1 - z0, 4.0, [0, 0, (z1 - z0) / 3, 1.3]); VOL(12.4, 13.85, z0, z1, 0, 4.0); }
    BX(12.4, 13.85, 0, 4.4, 47.5, 61.6, WH); quad('oLockW', 12.38, 2.2, 54.55, -1, 0, 14, 4.4, [0, 0, 3.5, 1.1]); VOL(12.4, 13.85, 47.5, 61.6, 0, 4.4);
    BX(9.2, 12.2, 0, 3.8, Z1 - 0.32, Z1 - 0.2, WH); BX(9.4, 12, 0.6, 1.0, Z1 - 0.34, Z1 - 0.32, 0x8a8a8a); oSign('PRIVATE', 1.6, 10.7, 3.2, Z1 - 0.36, 0, -1);
    BX(9.2, 12.2, 0, 0.3, Z1 - 1.2, Z1 - 0.32, 0xc4a070); VOL(9.2, 12.2, Z1 - 1.2, Z1 - 0.32, 0, 0.3);
    // 個室(シャワー3・更衣室・トイレ・タンニング)。1つずつ壁で仕切り、通路側に扉
    const ROOMS = [[24, 30.5, 'SHOWER 01'], [30.5, 37, 'SHOWER 02'], [37, 43.5, 'SHOWER 03'], [43.5, 50, 'CHANGING ROOM'], [50, 56, 'TOILET'], [56, 62, 'TANNING']];
    wallZ(8, Z0, Z1, 0, CH, ROOMS.map(([a, b]) => [(a + b) / 2 - 1.3, (a + b) / 2 + 1.3, 3.8]), 0.22, GRAYD);
    for (const [a] of ROOMS.slice(1)) wallX(a, X0, 8, 0, CH, [], 0.2, WH);
    ROOMS.forEach(([a, b, nm], i) => {
      const zc = (a + b) / 2;
      BX(5.5, 7.9, 0, 3.7, zc - 1.42, zc - 1.32, GRAYD); BX(7.95, 8.0, 3.2, 3.6, zc + 0.9, zc + 1.3, 0x4fc8e0, 'glow');   // 開いた扉と番号
      oSign(nm, 2.2, 8.14, 4.3, zc, 1, 0);
      if (nm.startsWith('SHOWER')) {
        BX(1.9, 2.0, 0, 3.6, a + 0.3, zc, 0xbfe6ff, 'glassWall'); VOL(1.85, 2.05, a + 0.3, zc, 0, 3.6);
        rodW([X0 + 0.3, 3.6, zc], [X0 + 0.9, 3.6, zc], 0.04, 0xc9cfd8); cyl('gym', 0.22, 0.16, 0.08, X0 + 0.95, 3.55, zc, 0xc9cfd8, 10); BX(X0 + 0.3, X0 + 0.42, 1.3, 1.6, zc - 0.3, zc + 0.3, 0xc9cfd8);
        BX(X0 + 1.2, X0 + 1.6, 0.016, 0.02, zc - 0.2, zc + 0.2, 0x111114);
        BX(4.0, 6.5, 0, 0.7, b - 1.2, b - 0.3, 0xd6b88c); VOL(4.0, 6.5, b - 1.2, b - 0.3, 0, 0.7);
        quad('gMirror', 5.2, 2.6, a + 0.15, 0, 1, 2.2, 1.6, null); BX(4.4, 4.6, 1.6, 2.2, a + 0.12, a + 0.3, 0x2a2b30);
      } else if (nm === 'TOILET') {
        BX(X0 + 0.25, X0 + 0.85, 0.9, 1.7, zc - 0.45, zc + 0.45, COLOR.porcelain); cyl('gym', 0.34, 0.24, 0.55, X0 + 1.4, 0.28, zc, COLOR.porcelain, 12); cyl('gym', 0.38, 0.38, 0.07, X0 + 1.4, 0.6, zc, 0xdfe2e6, 14); VOL(X0, X0 + 1.9, zc - 0.5, zc + 0.5, 0, 0.7);
        BX(3.5, 5.5, 1.2, 1.4, a + 0.2, a + 0.8, WH); cyl('gym', 0.3, 0.22, 0.1, 4.5, 1.45, a + 0.5, COLOR.porcelain, 12); quad('gMirror', 4.5, 2.6, a + 0.14, 0, 1, 1.6, 1.2, null);
      } else if (nm === 'TANNING') {
        const g = new THREE.CylinderGeometry(1.1, 1.2, 4.4, 18); g.translate(1.8, 2.2, zc); bag('gym', colorize(g, 0xc9962e)); cyl('glow', 0.55, 0.55, 2.2, 1.8, 2.3, zc + 0.7, 0xfff0d0, 10); cyl('gym', 1.25, 1.25, 0.3, 1.8, 0.15, zc, 0x8a6a22, 18); VOL(0.6, 3.0, zc - 1.2, zc + 1.2, 0, 4.4);
        quad('gMirror', X0 + 0.32, 2.4, zc, 1, 0, 3.6, 3.2, null); BX(5.2, 5.8, 2.0, 2.8, b - 0.3, b - 0.2, WH);
      } else { BX(X0 + 0.3, X0 + 1.2, 0, 0.7, a + 0.6, b - 0.6, 0x6a6e74); VOL(X0 + 0.3, X0 + 1.2, a + 0.6, b - 0.6, 0, 0.7); quad('gMirror', 3.5, 2.4, a + 0.14, 0, 1, 2.2, 3.0, null); for (let z = a + 1.2; z < b - 0.8; z += 1.2) BX(X0 + 0.26, X0 + 0.5, 3.2, 3.3, z, z + 0.1, 0xc9cfd8); }
    });
  }
  // 水素水サーバー(吹き抜けの西)
  BX(34.2, 35.4, 0, 2.8, 57.4, 58.6, 0xf0f0ee); BX(35.4, 35.45, 1.9, 2.5, 57.6, 58.4, 0x5fa8ff, 'glow'); VOL(34.2, 35.4, 57.4, 58.6, 0, 2.8); oSign('HYDROGEN WATER', 3.0, 34.3, 4.0, 60.2, 1, 0);
  // 有酸素(南西):床に紫・水色・赤の線、白い壁を照らすライト
  oSign('CARDIO', 3.0, 12.3, 6.0, 72, 1, 0);
  for (const [x, c] of [[27.4, 0x6b3fc0], [28.2, 0x4fc8e0], [29.0, 0xe8503a]]) BX(x - 0.3, x + 0.3, 0.012, 0.03, 66, 94, c);
  for (const z of [67.5, 70.9, 74.3, 77.7]) treadmill(17, z, 0, Math.PI / 2);
  for (const z of [67.5, 70.9, 74.3, 77.7, 81.1, 84.5]) treadmill(24, z, 0, Math.PI / 2);
  uprightBike(32, 68, 0, Math.PI / 2); uprightBike(32, 72, 0, Math.PI / 2); recumbent(32, 76, 0, Math.PI / 2); recumbent(32, 80, 0, Math.PI / 2); crossTrainer(32, 84.5, 0, Math.PI / 2); stairClimber(32, 89.5, 0, Math.PI / 2);
  rower(35, 94, 0, 0); rower(38, 97.5, 0, 0);
  for (let z = 66; z < 80; z += 3) cyl('glow', 0.5, 0.2, 0.02, 12.7, 6.5, z, 0xfff0d0, 8);
  // ウエイトスタック(上半身・南)/(下半身・南東):銀色のカバーのマシン
  oSign('WEIGHT STACK  UPPER BODY', 6.5, 55, 6.2, OCZ + OA - 0.35, 0, -1);
  ['chest', 'pecfly', 'shoulder', 'latpull', 'row', 'tricep', 'bicep'].forEach((k, i) => selectorized(k, 41 + i * 4.6, 87, Math.PI, 0));
  ['assist', 'chest', 'latpull', 'row', 'pecfly', 'shoulder', 'torso'].forEach((k, i) => { if (i !== 2 && i !== 3) selectorized(k, 41 + i * 4.6, 95, 0, 0); });
  ['bicep', 'tricep', 'abd', 'torso', 'chest', 'row', 'pecfly'].forEach((k, i) => { if (i !== 2 && i !== 3) selectorized(k, 41 + i * 4.6, 102, Math.PI, 0); });
  oSign('WEIGHT STACK  LOWER BODY', 6.5, 84.5, 6.2, 92.5, -0.7071, -0.7071);
  ['legext', 'legcurl', 'lyingcurl', 'adduct', 'calf'].forEach((k, i) => selectorized(k, 74 + i * 4, 80, Math.PI, 0));
  ['legext', 'legcurl', 'adduct'].forEach((k, i) => selectorized(k, 74 + i * 4.6, 89, 0, 0)); lGlute(70.5, 97.5, Math.PI, 0);
  // ストレッチエリア(北東):紫の床、こげ茶の木目の壁、赤・青・紫の天井パネル
  octRect('oPurp', 60, 82, 19, 40, 0.013, 3);
  { const p = oV(-22.5), q = oV(22.5), r = oV(67.5); wallQuad('oDWood', { x: 60, z: p.z }, q, 0, 7.5, 4); wallQuad('oDWood', q, { x: q.x + 9, z: q.z + 9 }, 0, 7.5, 4); quad('oOF', 66, 4.2, OCZ - OA + 0.4, 0, 1, 7, 3.5, null); }
  for (let k = 0; k < 18; k++) { const x = 61 + (k * 7.3) % 20, z = 22 + (k * 5.1) % 16; BX(x - 1.6, x + 1.6, 8.4 + (k % 3) * 0.3, 8.55 + (k % 3) * 0.3, z - 0.35, z + 0.35, [0xd9584a, 0x5ab0d8, 0x7a63c0][k % 3]); }
  BX(62, 64.4, 0, 0.35, 34, 35, 0x2a2b2e); VOL(62, 64.4, 34, 35, 0, 0.35); { const g = new THREE.CylinderGeometry(0.4, 0.4, 2.2, 12); g.translate(61.2, 1.1, 37.5); bag('gym', colorize(g, 0x1c2a4a)); VOL(60.8, 61.6, 37.1, 37.9, 0, 2.2); }
  oSign('STRETCH AREA', 3.4, 72, 6.0, OCZ - OA + 0.35, 0, 1);
  dualPulley(76, 34, 0, -Math.PI / 2); selectorized('assist', 72, 38.5, Math.PI, 0);
  // ファンクショナル(東):人工芝・リグ・ソリ・ケトルベル・サンドバッグ・バトルロープ
  octRect('gTurf', 76, 84, 42, 76, 0.013, 2); octRect('gTurf', 84, 98, 62, 76, 0.013, 2); octRect('gTurf', 82, 98, 28, 46, 0.013, 2);
  oSign('FUNCTIONAL AREA', 5.0, 97.65, 6.0, 70, -1, 0); oSign('SLED LANE', 3.0, 80, 4.6, 76.2, 0, 1);
  for (const x of [77.2, 80, 82.8]) BX(x - 0.06, x + 0.06, 0.014, 0.04, 60, 75.6, 0xe8e8e8);
  for (const [x, z] of [[78.6, 72], [81.4, 63]]) { place(x, 0, z, 0); sled(0, 0); VOL(x - 0.8, x + 0.8, z - 1.1, z + 1.1, 0, 1.3, 'machine'); }
  for (const z of [44, 48.5, 53, 57.5]) { BX(76.88, 77.12, 0, 5.2, z - 0.12, z + 0.12, COLOR.frame); VOL(76.85, 77.15, z - 0.15, z + 0.15, 0, 5.2); }
  BX(76.88, 77.12, 5.1, 5.3, 44, 57.5, COLOR.frame); rodW([77.6, 4.8, 44], [77.6, 4.8, 57.5], 0.06, 0xc9cfd8);
  BX(86, 95, 0, 0.15, 74.4, 75.6, 0x2a2b2e); for (let x = 86.7; x < 94.5; x += 1.25) { cyl('gym', 0.42, 0.42, 0.7, x, 0.5, 75, 0x111214, 10); BX(x - 0.06, x + 0.06, 0.85, 1.2, 74.9, 75.1, 0x111214); } VOL(86, 95, 74.4, 75.6, 0, 1.2);
  rodW([97, 0.25, 68.4], [88, 0.06, 65.2], 0.12, 0x2a2b2e); rodW([97, 0.25, 68.8], [88.5, 0.06, 67.4], 0.12, 0x2a2b2e); BX(96.8, 97.7, 0, 0.8, 67.8, 69.4, 0x3a3c42); VOL(96.8, 97.7, 67.8, 69.4, 0, 0.8);
  for (const [x, z] of [[87, 38], [92, 44]]) { rodW([x, 4.2, z], [x, OC1, z], 0.04, 0x8a8f99); cyl('gym', 0.6, 0.6, 3.0, x, 2.6, z, 0x1a1b1e, 12); cyl('gym', 0.62, 0.62, 0.2, x, 3.0, z, 0x6b3fc0, 12); VOL(x - 0.6, x + 0.6, z - 0.6, z + 0.6, 1.1, 4.1); }
  // 隠しスイッチの床(3枚)
  for (const P of O_PLATES) { const g = new THREE.CylinderGeometry(0.95, 0.95, 0.03, 8); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x5a4a78 })); m.position.set(P.x, 0.035, P.z); m.rotation.y = Math.PI / 8; scene.add(m); P.m = m; }
  // 隠しリング部屋(東):スイッチで壁が開く
  wallX(46, O_RING.x, 98, 0, OC1, [], 0.35, IW); wallX(62, O_RING.x, 98, 0, OC1, [], 0.35, IW); wallZ(O_RING.x, 46, 62, 0, OC1, [[O_RING.z0, O_RING.z1, 5.0]], 0.35, IW);
  octRect('oRub', O_RING.x, 98, 46, 62, 0.012, 3);
  {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.0, O_RING.z1 - O_RING.z0), toon(IW)); p.position.set(O_RING.x, 2.5, (O_RING.z0 + O_RING.z1) / 2); scene.add(p); O_RING.m = p; O_RING.z = p.position.z;
    addVol(O_RING.x - 0.18, O_RING.x + 0.18, O_RING.z0, O_RING.z1, () => (O_RING.k > 0.8 ? -99 : 5.0), 0, 'sdoor');
    const cx = 91, cz = 54, a = 4.5, R = a / Math.cos(Math.PI / 8);
    const s = new THREE.Shape(); for (let k = 0; k < 8; k++) { const t = (45 * k - 22.5) * Math.PI / 180; const x = cx + R * Math.sin(t), z = cz - R * Math.cos(t); k ? s.lineTo(x, -z) : s.moveTo(x, -z); } s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }); g.rotateX(-Math.PI / 2); bag('gym', colorize(g, 0x2a2b30));
    const top = new THREE.ShapeGeometry(s); top.rotateX(-Math.PI / 2); top.translate(0, 0.505, 0); bag('gym', colorize(top, PURPLE));
    for (let z = cz - a; z < cz + a; z += 1) { const d = Math.min(Math.abs(z - cz), Math.abs(z + 1 - cz)), hw = Math.min(a, a * Math.SQRT2 - d); VOL(cx - hw, cx + hw, z, z + 1, 0, 0.5, 'deck'); }
    for (let k = 0; k < 8; k++) { const t = (45 * k - 22.5) * Math.PI / 180, t2 = (45 * k + 22.5) * Math.PI / 180, x = cx + R * Math.sin(t), z = cz - R * Math.cos(t), x2 = cx + R * Math.sin(t2), z2 = cz - R * Math.cos(t2); rodW([x, 0.5, z], [x, 2.3, z], 0.1, 0xc9cfd8); for (const y of [1.1, 1.6, 2.1]) rodW([x, y, z], [x2, y, z2], 0.04, k % 2 ? 0xffffff : 0xc8102e); }
    cyl('glow', 0.6, 0.6, 0.15, cx, OC1 - 0.2, cz, 0xfff1c8, 12);
    oSign('SECRET RING', 3.2, 91, 5.6, 46.2, 0, 1);
  }
  O_SECRET.push({ x: 86, z: 49, y: 0, type: 'tequila', t: 3 });
  // 1階の天井:黒いダクトとレールのスポットライト(吹き抜けの下はなし)
  for (let z = 24; z < 102; z += 6.5) { const hw = Math.min(OA, OA * Math.SQRT2 - Math.abs(z - OCZ)) - 2; const dz = Math.abs(z - OCZ); if (dz < OVOID + 1) { const c = Math.sqrt(Math.max(0, (OVOID + 1) ** 2 - dz * dz)); track(OCX - hw, OCX - c, z, OC1 - 0.4); track(OCX + c, OCX + hw, z, OC1 - 0.4); } else track(OCX - hw, OCX + hw, z, OC1 - 0.4); }
  for (const z of [27, 97]) { const hw = Math.min(OA, OA * Math.SQRT2 - Math.abs(z - OCZ)) - 3; const g = new THREE.CylinderGeometry(0.7, 0.7, hw * 2, 12); g.rotateZ(Math.PI / 2); g.translate(OCX, OC1 - 1.3, z); bag('gym', colorize(g, 0x8a8e94)); }

  // ===================== 2階 =====================
  const Y2 = OF2;
  octRect('oRub', 56, 98, 84, 106, Y2 + 0.012, 3);   // パワーラックの所
  oSign('1F ↓', 2.4, 36, Y2 + 2.8, 66.4, 0, 1); oSign('1F ↓', 2.4, 74, Y2 + 2.8, 66.4, 0, 1);
  quad('oSign', OCX, Y2 + 0.75, OCZ + OVOID - 0.05, 0, -1, 4.2, 0.4, [0, 1 - (OSIGNI['OFFICIAL TRAINING CENTER'] + 1) / OSN + 0.001, 1, 1 - OSIGNI['OFFICIAL TRAINING CENTER'] / OSN - 0.001]);
  // しま模様のグラフィックの壁(北西)
  wallQuad('oStripe', oV(-67.5), oV(-22.5), Y2 + 0.8, Y2 + 7.8, 0);
  // プレートロード(下半身・北西〜北)
  oSign('PLATE LOADED  LOWER BODY', 6.5, 55, Y2 + 7.8, OCZ - OA + 0.35, 0, 1);
  ['legpress', 'hack', 'pendulum', 'beltsquat', 'seatedcalf', 'legpress', 'hack'].forEach((k, i) => { if (i > 1) plateLoaded(k, 40 + i * 5.2, 27, 0, Y2); });
  ['beltsquat', 'seatedcalf'].forEach((k, i) => plateLoaded(k, 21, 46 + i * 5.2, Math.PI / 2, Y2));
  // プレートロード(上半身・北東〜東)
  oSign('PLATE LOADED  UPPER BODY', 6.5, 86, Y2 + 6.0, 30.5, -0.7071, 0.7071);
  ['lowrow', 'highrow', 'dyrow', 'tbar', 'isobench'].forEach((k, i) => plateLoaded(k, 82, 34 + i * 5.2, -Math.PI / 2, Y2));
  ['incline', 'decline'].forEach((k, i) => plateLoaded(k, 92, 46 + i * 5.2, -Math.PI / 2, Y2));
  plateLoaded('incline', 21, 56.6, Math.PI / 2, Y2);
  // スミスマシン(東)
  oSign('SMITH MACHINE', 3.6, 97.65, Y2 + 5.5, 72, -1, 0);
  smith(92, 68, Y2); smith(92, 76, Y2, true);
  // パワーラック(南東〜南):奥の壁は木目
  oSign('POWER RACK', 3.6, 77, Y2 + 7.2, 100.6, -0.7071, -0.7071);
  wallQuad('oOakW', oV(157.5), oV(202.5), Y2 + 0.1, Y2 + 7.0, 4); wallQuad('oOakW', oV(112.5), oV(157.5), Y2 + 0.1, Y2 + 7.0, 4);
  powerRack(62, 98, Y2); powerRack(71, 96.5, Y2); powerRack(80, 91, Y2); powerRack(87.5, 84, Y2);
  // ダンベル(南西〜西)
  oSign('DUMBBELL', 3.0, 12.35, Y2 + 5.5, 74, 1, 0);
  dumbbellRack(16, 30, 70, Y2); [17, 21, 25].forEach((x, i) => adjBench(x, 74.7, Y2, i % 2));
  dumbbellRack(34, 50, 100.5, Y2, true); [36, 40.5, 45, 49.5].forEach((x, i) => adjBench(x, 95.4, Y2, (i + 1) % 2));
  mirrorZ(12, 66, 80, Y2 + 0.3, Y2 + 5.2, 1);
  // 水素水サーバー(2階・西の壁)
  BX(12.3, 13.5, Y2, Y2 + 2.8, 61.4, 62.6, 0xf0f0ee); BX(13.5, 13.55, Y2 + 1.9, Y2 + 2.5, 61.6, 62.4, 0x5fa8ff, 'glow'); VOL(12.3, 13.5, 61.4, 62.6, Y2, Y2 + 2.8); oSign('HYDROGEN WATER', 3.0, 12.35, Y2 + 4.0, 62, 1, 0);
  // 隠し階段の穴のまわりの手すり
  railRun(35, 28.05, Y2, 46.3, 28.05, Y2); railRun(35, 32.95, Y2, 46.3, 32.95, Y2); railRun(46.3, 28.05, Y2, 46.3, 32.95, Y2);
  // 2階のトイレ(北西)
  wallX(34, 22.2, 32, Y2, OC2, [], 0.3, IW); wallZ(32, 34, 43, Y2, OC2, [[37, 40, 3.8]], 0.3, IW); wallX(43, 13.2, 32, Y2, OC2, [], 0.3, IW);
  octRect('oSlate', 13, 32, 34, 43, Y2 + 0.012, 1.6);
  toiletStall(24.2, 27.6, 34.3, 37.7, Y2); toiletStall(27.8, 31.2, 34.3, 37.7, Y2); sinkRow('x', 42.8, 22, 30, Y2, 2, -1);
  oSign('TOILET', 2.2, 32.2, Y2 + 4.6, 38.5, 1, 0);
  // 2階のラウンジ(南西・吹き抜けを見下ろすソファ)とベンチ
  lSofa(33, 41, 84.5, 86.5, Y2, 's', 0x3a3b3f); lSofa(30.5, 32.5, 76, 84, Y2, 'w', 0x3a3b3f); roundTable(37, 81.6, Y2, 0.9);
  BX(41.6, 44.4, Y2, Y2 + 3.4, 86.6, 88, 0xf2f2f0); quad('oVend', 43, Y2 + 1.7, 86.58, 0, -1, 2.4, 3.3, null); VOL(41.6, 44.4, 86.6, 88, Y2, Y2 + 3.4);
  oSign('LOUNGE', 2.4, 36, Y2 + 4.2, 86.6, 0, -1);
  for (const x0 of [46.5, 59.5]) { BX(x0, x0 + 4, Y2, Y2 + 0.75, 38.4, 39.4, OAK); BX(x0 + 0.2, x0 + 0.4, Y2, Y2 + 0.7, 38.5, 39.3, 0x2a2b2e); BX(x0 + 3.6, x0 + 3.8, Y2, Y2 + 0.7, 38.5, 39.3, 0x2a2b2e); VOL(x0, x0 + 4, 38.4, 39.4, Y2, Y2 + 0.75); }
  // ----- エレベーター(南の奥・1階 ⇄ 2階を自動で往復) -----
  {
    const E = O_EL, SC = 0x9aa0a8;
    for (const [i, fy, top] of [[0, 0, OC1], [1, OF2, OC2]]) {
      wallX(E.z0, E.x0, E.x1, fy, top, [[E.dx0, E.dx1, E.dh]], 0.35, SC); wallZ(E.x0, E.z0, E.z1, fy, top, [], 0.35, SC); wallZ(E.x1, E.z0, E.z1, fy, top, [], 0.35, SC);
      BX(E.dx0 - 0.3, E.dx1 + 0.3, fy + E.dh, fy + E.dh + 0.3, E.z0 - 0.3, E.z0 - 0.15, 0xc9cfd8);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.06), new THREE.MeshBasicMaterial({ color: 0x33363c })); lamp.position.set((E.x0 + E.x1) / 2, fy + E.dh + 0.85, E.z0 - 0.22); scene.add(lamp); E.lamps.push(lamp);
      oSign('ELEVATOR', 3.0, (E.x0 + E.x1) / 2, fy + E.dh + 1.7, E.z0 - 0.22, 0, -1);
      const mk = (x0, x1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 - 0.02, E.dh, 0.12), toon(0xc9cfd8)); m.position.set((x0 + x1) / 2, fy + E.dh / 2, E.z0 - 0.02); scene.add(m); return m; };
      const l = mk(E.dx0, (E.dx0 + E.dx1) / 2), r = mk((E.dx0 + E.dx1) / 2, E.dx1); E.leaves.push({ l, r, x0: l.position.x, x1: r.position.x });
      addVol(E.dx0, E.dx1, E.z0 - 0.2, E.z0 + 0.2, () => (E.open[i] > 0.75 ? -99 : fy + E.dh), fy, 'sdoor');
      radarAdd(E.x0, E.x1, E.z0, E.z1, fy);
      BX(E.dx1 + 0.5, E.dx1 + 0.8, fy + 1.9, fy + 2.5, E.z0 - 0.22, E.z0 - 0.15, 0x2a2c31); BX(E.dx1 + 0.58, E.dx1 + 0.72, fy + 2.05, fy + 2.2, E.z0 - 0.25, E.z0 - 0.22, 0xeef6ff, 'glow');
    }
    const car = new THREE.Group(), w = E.x1 - E.x0 - 0.7, d = E.z1 - E.z0 - 0.7;
    const add = (gw, gh, gd, x, y, z, col, basic) => { const m = new THREE.Mesh(new THREE.BoxGeometry(gw, gh, gd), basic ? new THREE.MeshBasicMaterial({ color: col }) : toon(col)); m.position.set(x, y, z); car.add(m); };
    add(w, 0.3, d, 0, -0.15, 0, 0x5a5c62); add(w - 0.4, 0.02, d - 0.4, 0, 0.01, 0, 0x8a8c90);
    add(w, 4.6, 0.12, 0, 2.3, d / 2, 0xaab0b8); add(0.12, 4.6, d, -w / 2, 2.3, 0, 0xc9cfd8); add(0.12, 4.6, d, w / 2, 2.3, 0, 0xc9cfd8);
    add(w, 0.2, d, 0, 4.7, 0, 0x5a5c62); add(w - 1.2, 0.05, d - 1.4, 0, 4.58, 0, 0xfff3dc, true);
    add(w - 0.6, 0.08, 0.08, 0, 1.6, d / 2 - 0.2, GOLD);
    const mir = new THREE.Mesh(new THREE.PlaneGeometry(w - 1.0, 3.0), new THREE.MeshBasicMaterial({ map: MIRROR_T })); mir.position.set(0, 2.5, d / 2 - 0.07); mir.rotation.y = Math.PI; car.add(mir);
    car.position.set((E.x0 + E.x1) / 2, 0, (E.z0 + E.z1) / 2); scene.add(car); E.car = car;
    addVol(E.x0 + 0.18, E.x1 - 0.18, E.z0 + 0.18, E.z1 - 0.18, () => O_EL.y, -1, 'elv');
  }
  for (let z = 24; z < 102; z += 6.5) { const hw = Math.min(OA, OA * Math.SQRT2 - Math.abs(z - OCZ)) - 2; const dz = Math.abs(z - OCZ); if (dz < OVOID + 1) { const c = Math.sqrt(Math.max(0, (OVOID + 1) ** 2 - dz * dz)); track(OCX - hw, OCX - c, z, OC2 - 0.3); track(OCX + c, OCX + hw, z, OC2 - 0.3); } else track(OCX - hw, OCX + hw, z, OC2 - 0.3); }
}


// ----- セキュリティキー・鍵の扉の見た目 -----
for (const K of O_KEYS) {
  const g = new THREE.Group(); const fob = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.18), new THREE.MeshBasicMaterial({ color: 0x8a4dff })); g.add(fob);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 6, 16), new THREE.MeshBasicMaterial({ color: 0xc9cfd8 })); ring.position.y = 0.65; g.add(ring);
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.95, 24), new THREE.MeshBasicMaterial({ color: PGLOW, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })); halo.rotation.x = -Math.PI / 2; halo.position.y = -1.0; g.add(halo);
  g.position.set(K.x, K.y + 1.1, K.z); scene.add(g); K.m = g;
}
for (const D of O_DOORS) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, D.h, D.a1 - D.a0), toon(0x2a2340)); m.position.set(D.c, D.y + D.h / 2, (D.a0 + D.a1) / 2); scene.add(m); D.m = m; D.z = m.position.z;
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.35, 0.25), new THREE.MeshBasicMaterial({ color: 0xff3a3a })); lamp.position.set(D.c + (D.c < 70 ? 0.25 : -0.25), D.y + 1.9, D.a1 + 0.4); scene.add(lamp); D.lamp = lamp;
  addVol(D.c - 0.15, D.c + 0.15, D.a0, D.a1, () => (D.k > 0.7 ? -99 : D.y + D.h), D.y, 'sdoor');
}

// ----- 休憩所 -----
O_HOTELS.push(
  { name: '水素水サーバー(1階)', zx: OX + 36.7, zz: 58, zy: 0, sign: { x: OX + 34.45, y: 3.1, z: 58, ry: Math.PI / 2 } },
  { name: 'シャワールーム', zx: OX + 10.8, zz: 27.6, zy: 0, sign: { x: OX + 12.35, y: 4.3, z: 27.6, ry: -Math.PI / 2 } },
  { name: '2階ラウンジ', zx: OX + 37, zz: 78.6, zy: OF2, sign: { x: OX + 36, y: OF2 + 3.4, z: 86.55, ry: Math.PI } },
  { name: 'ストレッチエリア', zx: OX + 66, zz: 30, zy: 0, sign: { x: OX + 66, y: 2.4, z: 19.6, ry: 0 } },
  { name: '水素水サーバー(2階)', zx: OX + 14.8, zz: 62, zy: OF2, sign: { x: OX + 12.4, y: OF2 + 3.1, z: 63.8, ry: Math.PI / 2 } },
);
for (const h of O_HOTELS) { h.stage = 'oct'; h.closed = 0; h.col = 0x4fd8ff; h.nx = 0; h.nz = 1; HOTELS.push(h); buildHotelVisual(h, OX); }
for (let i = O_T0; i < TRAINS.length; i++) { TRAINS[i].stage = 'oct'; if (TRAINS[i].col === 0xf5c400) TRAINS[i].col = 0xb48cff; }
buildTrainVisuals(TRAINS.slice(O_T0), OX);

// ----- まとめて描く -----
{
  const LN = LABELS.length;
  LABEL_T = canvasTex(512, 64 * LN, (g) => { LABELS.forEach((t, k) => { const y = k * 64; g.fillStyle = '#6b2fb3'; g.fillRect(0, y, 512, 64); g.fillStyle = '#0a0a0d'; g.fillRect(4, y + 4, 504, 56); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, t, 256, y + 33, 480, 30, FONT, '800'); }); });
  for (const [name, x, y, z, nx, nz, w] of LABEL_Q) { const k = LABELS.indexOf(name); quad('gLabel', x, y, z, nx, nz, w, w / 8, [0, 1 - (k + 1) / LN + 0.001, 1, 1 - k / LN - 0.001]); }
}
flushBag('gym', toon(0xffffff, { vertexColors: true }));
flushBag('city', new THREE.MeshBasicMaterial({ vertexColors: true }));
flushBag('glow', new THREE.MeshBasicMaterial({ vertexColors: true }));
flushBag('glassWall', new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.22, depthWrite: false }));
{
  const qm = (map, extra = {}) => toon(0xffffff, { map, vertexColors: true, ...extra });
  flushQuads('oGrass', qm(O_GRASS_T)); flushQuads('oWalk', qm(O_WALK_T)); flushQuads('oAsph', qm(O_ASPH_T)); flushQuads('oGrate', qm(O_GRATE_T)); flushQuads('oWFloor', qm(O_WFLOOR_T)); flushQuads('oSlate', qm(O_SLATE_T)); flushQuads('oPurp', qm(O_PURP_T)); flushQuads('oRub', qm(O_RUB_T)); flushQuads('gTurf', qm(TURF_T));
  flushQuads('gMirror', new THREE.MeshBasicMaterial({ map: MIRROR_T, polygonOffset: true, polygonOffsetFactor: -1 }));
  flushQuads('oLockW', qm(O_LOCKW_T, { polygonOffset: true, polygonOffsetFactor: -1 })); flushQuads('oShelf', qm(O_SHELF_T, { polygonOffset: true, polygonOffsetFactor: -1 }));
  flushQuads('oOakW', qm(O_OAKW_T, { polygonOffset: true, polygonOffsetFactor: -1 })); flushQuads('oDWood', qm(O_DWOOD_T, { polygonOffset: true, polygonOffsetFactor: -1 }));
  flushQuads('oOF', new THREE.MeshBasicMaterial({ map: O_OF_T, transparent: true, polygonOffset: true, polygonOffsetFactor: -3 }));
  flushQuads('oStripe', new THREE.MeshBasicMaterial({ map: O_STRIPE_T, polygonOffset: true, polygonOffsetFactor: -1 }));
  flushQuads('oVend', new THREE.MeshBasicMaterial({ map: O_VEND_T, polygonOffset: true, polygonOffsetFactor: -2 }));
  flushQuads('gStack', new THREE.MeshBasicMaterial({ map: O_STACK_T }));
  flushQuads('gScreen', new THREE.MeshBasicMaterial({ map: O_SCREEN_T }));
  flushQuads('oCctv', new THREE.MeshBasicMaterial({ map: O_CCTV_T, polygonOffset: true, polygonOffsetFactor: -2 }));
  flushQuads('oKiosk', new THREE.MeshBasicMaterial({ map: O_KIOSK_T, polygonOffset: true, polygonOffsetFactor: -2 }));
  flushQuads('oLogo', new THREE.MeshBasicMaterial({ map: O_LOGO_T, polygonOffset: true, polygonOffsetFactor: -3 }));
  flushQuads('oSign', new THREE.MeshBasicMaterial({ map: O_SIGN_T, polygonOffset: true, polygonOffsetFactor: -3 }));
  flushQuads('gLabel', new THREE.MeshBasicMaterial({ map: LABEL_T, side: THREE.DoubleSide }));
}

// =====================================================================
//  CPUの道案内(1階と屋外・2階・屋上に格子状に点を置く)
// =====================================================================
{
  const clearAt = (lx, z, y) => {
    const x = lx + OX;
    if (Math.abs(surfaceAt(x, z, y + 0.4) - y) > 0.3) return false;
    for (const v of volsIn(x - 0.6, x + 0.6, z - 0.6, z + 0.6)) if (v.tag !== 'ceil' && inRect(x, z, v, 0.5) && topAt(v, x, z) > y + STEP && v.y0 < y + 1.9) return false;
    return true;
  };
  const clearSeg = (a, b) => { const L = Math.hypot(b.lx - a.lx, b.z - a.z), n = Math.max(2, Math.ceil(L / 0.45)); for (let k = 1; k < n; k++) if (!clearAt(a.lx + (b.lx - a.lx) * k / n, a.z + (b.z - a.z) * k / n, a.y)) return false; return true; };
  const mk = (lx, z, y) => { const n = addNode(lx, z, y); n.lx = lx; return n; };
  const floors = [[], [], []], step = 2.6;
  for (const [fi, y] of [[0, 0], [1, OF2], [2, ORF]]) {
    const G2 = new Map();
    for (let i = 0; i * step <= OSW + 12; i++) for (let j = 0; j * step <= OSD + 6; j++) {
      const x = -11.8 + i * step, z = -5.6 + j * step;
      if (x > 109.8 || z > OSD - 0.8 || !clearAt(x, z, y)) continue;
      const n = mk(x, z, y); G2.set(i + ',' + j, n); floors[fi].push(n);
    }
    for (const [k, n] of G2) { const [i, j] = k.split(',').map(Number); for (const [di, dj] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const m = G2.get((i + di) + ',' + (j + dj)); if (m && clearSeg(n, m)) link(n, m); } }
  }
  const near = (list, p, maxD = 5) => list.filter((n) => n !== p && Math.hypot(n.lx - p.lx, n.z - p.z) < maxD && Math.abs(n.y - p.y) < 1 && clearSeg(p, n)).sort((a, b) => Math.hypot(a.lx - p.lx, a.z - p.z) - Math.hypot(b.lx - p.lx, b.z - p.z)).slice(0, 3);
  for (let i = O_T0; i < TRAINS.length; i++) { const t = TRAINS[i], lx = t.zx - OX; if (!clearAt(lx, t.zz, t.zy)) continue; const fi = oFl(t.zy + 0.5); const n = mk(lx, t.zz, t.zy); const ms = near(floors[fi], n, 4.5); floors[fi].push(n); for (const m of ms) link(n, m); }
  const doors = [[55, 13, 'z'], [55, 19, 'z'], [34, 37.25, 'x'], [14, 37.75, 'x'], [O_PANEL.x, 30.5, 'x', 0, 1.3], [32, 38.5, 'x', OF2], ...[27.25, 33.75, 40.25, 46.75, 53, 59].map((z) => [8, z, 'x', 0, 1.2])];
  for (const [x, z, ax, y = 0, o = 1.4] of doors) {
    const a = ax === 'z' ? [x, z - o] : [x - o, z], b = ax === 'z' ? [x, z + o] : [x + o, z];
    const fl = floors[oFl(y + 0.5)]; const na = mk(a[0], a[1], y), nb = mk(b[0], b[1], y); link(na, nb);
    for (const m of near(fl, na)) link(na, m); for (const m of near(fl, nb)) link(nb, m); fl.push(na, nb);
  }
  for (const S of O_STAIRS) {
    const c = (S.a0 + S.a1) / 2, dir = Math.sign(S.hi - S.lo), lo = floors[oFl(S.y0 + 0.5)], hi = floors[oFl(S.y1 + 0.5)];
    const P = (u, y) => (S.axis === 'z' ? mk(c, u, y) : mk(u, c, y));
    const nb = P(S.lo - dir * 1.5, S.y0), nm = P((S.lo + S.hi) / 2, (S.y0 + S.y1) / 2), nt = P(S.hi + dir * 1.5, S.y1);
    link(nb, nm); link(nm, nt); lo.push(nb); hi.push(nt);
    for (const m of near(lo, nb)) link(nb, m); for (const m of near(hi, nt)) link(nt, m);
  }
  const mine = new Set([...floors[0], ...floors[1], ...floors[2]]);
  const start = floors[0].find((n) => Math.abs(n.lx - 55) < 3 && Math.abs(n.z - 40) < 3) || floors[0][0];
  const seen = new Set([start]), q = [start]; while (q.length) for (const v of q.pop().n) if (!seen.has(v)) { seen.add(v); q.push(v); }
  for (let i = NODES.length - 1; i >= 0; i--) { const n = NODES[i]; if (mine.has(n) && !seen.has(n)) { for (const v of n.n) v.n = v.n.filter((u) => u !== n); NODES.splice(i, 1); } }
  O_LIVE.push(...seen);
}
Object.assign(COLOR, O_COLOR_SAVE); BUMP.splice(0, 4, ...O_BUMP_SAVE);
VOX = 0; RADAR = { r: G2R, fl: floorOf };
endStage();

function octPoint(area) {
  const list = area === '2f' ? O_LIVE.filter((n) => Math.abs(n.y - OF2) < 0.3 && inOct(n.x - OX, n.z, 1)) : area === 'lobby' ? O_LIVE.filter((n) => n.y < 1 && n.z < 42 && n.x - OX > 50 && n.x - OX < 60 && n.z > 19) : O_LIVE.filter((n) => inOct(n.x - OX, n.z, -0.5) || Math.random() < 0.15);
  const n = list[(Math.random() * list.length) | 0] || O_LIVE[0];
  return { x: n.x + rand(-0.4, 0.4), z: n.z + rand(-0.4, 0.4), y: n.y };
}
const O_SPAWNS = (() => {
  const pick = (y, pts) => pts.map(([x, z]) => { const c = O_LIVE.filter((n) => Math.abs(n.y - y) < 1).sort((a, b) => Math.hypot(a.x - OX - x, a.z - z) - Math.hypot(b.x - OX - x, b.z - z))[0]; return { x: c.x, z: c.z, y: c.y, yaw: Math.atan2(OCX + OX - c.x, OCZ - c.z) }; });
  const a = pick(0, [[55, 36], [27, 75], [79, 67], [55, 91]]), b = pick(OF2, [[35, 35], [86, 45], [42, 88]]), c = pick(0, [[20, 10], [90, 12], [60, 72]]);
  return [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2], a[3]];
})();
let O_SECRET_T = 0, O_LASTT = 0, O_HINT_T = 0, O_2F_HINT = false, O_DROP_T = 30;
function updateOct(dt, t, ev) {
  const night = ev && ev.id === 'night';
  G_DIMMER.k = lerp(G_DIMMER.k, night ? 1 : 0, Math.min(1, dt * 2));
  const play = typeof G !== 'undefined' && G.mode === 'play' && G.fighters && G.fighters.length;
  if (t < O_LASTT - 1) { for (const K of O_KEYS) { K.on = true; K.t = 0; } for (const D of O_DOORS) D.t = 0; O_RING.t = 0; O_PANEL.found = false; O_2F_HINT = false; O_DROP_T = 30; } O_LASTT = t;
  // キー(くるくる回る)
  for (const K of O_KEYS) { K.m.visible = K.on; if (K.on) { K.m.rotation.y = t * 2; K.m.position.y = K.y + 1.1 + Math.sin(t * 3) * 0.15; } }
  // 鍵の扉
  for (const D of O_DOORS) { D.t = Math.max(0, D.t - dt); D.k = clamp(D.k + (D.t > 0 ? 1 : -1) * dt * 3, 0, 1); D.m.position.z = D.z - D.k * (D.a1 - D.a0 - 0.1); D.lamp.material.color.set(D.t > 0 ? 0x5cff8a : 0xff3a3a); }
  // 隠しリング部屋の壁
  O_RING.t = Math.max(0, O_RING.t - dt); O_RING.k = clamp(O_RING.k + (O_RING.t > 0 ? 1 : -1) * dt * 1.2, 0, 1); O_RING.m.position.z = O_RING.z - O_RING.k * (O_RING.z1 - O_RING.z0 - 0.2);
  // エレベーター
  { const e = oElvAt(t); O_EL.y = e.y; O_EL.at = e.at; O_EL.car.position.y = e.y;
    O_ESTOP.forEach((fy, i) => { const o = e.at === fy ? clamp(Math.min(e.d - 0.3, O_EDW - 0.5 - e.d) / 0.6, 0, 1) : 0; O_EL.open[i] = o; const lv = O_EL.leaves[i]; lv.l.position.x = lv.x0 - o * 1.9; lv.r.position.x = lv.x1 + o * 1.9; O_EL.lamps[i].material.color.set(e.at === fy ? 0xeef6ff : e.to === fy ? 0x9ad8ff : 0x33363c); });
    if (play && G.me && G.me.alive) { const me = G.me, lx = me.pos.x - OX, inE = lx > O_EL.x0 && lx < O_EL.x1 && me.pos.z > O_EL.z0 && me.pos.z < O_EL.z1 && Math.abs(me.pos.y - e.y) < 0.8; if (inE && e.at === null && !O_EL.ride) { O_EL.ride = true; banner(`🛗 エレベーター<small>${e.to > 5 ? '2階' : '1階'}へ</small>`, 1.3); } if (!inE || e.at !== null) O_EL.ride = false; } }
  // 受付の裏の木目の壁:近くに人がいると横にすべって開く(隠し階段)
  { let near = false, meNear = false;
    if (play) for (const f of G.fighters) { if (!f.alive || f.hidden || Math.abs(f.pos.y) > 1.5) continue; const lx = f.pos.x - OX; if (Math.abs(lx - O_PANEL.x) < 1.3 && f.pos.z > O_PANEL.z0 - 0.3 && f.pos.z < O_PANEL.z1 + 0.3) { near = true; if (f === G.me) meNear = true; } }
    O_PANEL.hold = near ? 1.6 : O_PANEL.hold - dt; O_PANEL.k = clamp(O_PANEL.k + (O_PANEL.hold > 0 ? 1 : -1) * dt * 3, 0, 1); O_PANEL.m.position.z = O_PANEL.z + O_PANEL.k * (O_PANEL.z1 - O_PANEL.z0 - 0.1);
    if (meNear && !O_PANEL.found && O_PANEL.k > 0.3) { O_PANEL.found = true; banner('🚪 受付の裏の壁が開いた!<small>隠し階段で2階へ近道</small>', 1.8); SFX.beep(660); } }
  // 2階に初めて上がったときの案内
  if (play && G.me && G.me.alive && !O_2F_HINT && G.me.pos.y > 10 && G.me.pos.y < 13 && inOct(G.me.pos.x - OX, G.me.pos.z)) { O_2F_HINT = true; banner('⬆️ 2階<small>高い所から投げると遠くまで届く/ときどき重いダンベルが届く</small>', 2.2); }
  // 床のスイッチ:踏んでいると光る
  for (const P of O_PLATES) { let on = false; if (play) for (const f of G.fighters) if (f.alive && !f.hidden && Math.abs(f.pos.y) < 0.6 && Math.hypot(f.pos.x - OX - P.x, f.pos.z - P.z) < 1.0) on = true; P.m.material.color.set(on ? PGLOW : (O_RING.t > 0 ? 0x6b2fb3 : 0x3a2a55)); }
  if (!play) return;
  // 鍵のかかった扉に近づいたときのヒント
  const me = G.me;
  if (me && me.alive && !me.oKey && G.t > O_HINT_T) for (const D of O_DOORS) if (D.t <= 0 && Math.abs(me.pos.y - D.y) < 1.5 && Math.abs(me.pos.x - OX - D.c) < 1.6 && me.pos.z > D.a0 - 0.5 && me.pos.z < D.a1 + 0.5) { O_HINT_T = G.t + 8; banner(`🔒 ${D.name}は鍵がかかっている<small>セキュリティキーがあれば開く</small>`, 1.6); break; }
  if (typeof NET !== 'undefined' && NET.role === 'guest') return;
  for (const f of G.fighters) {
    if (!f.alive || f.hidden) continue;
    const lx = f.pos.x - OX;
    // キーを拾う
    O_KEYS.forEach((K, p) => { if (K.on && Math.abs(f.pos.y - K.y) < 1.5 && Math.hypot(lx - K.x, f.pos.z - K.z) < 1.1) fx({ k: 'stg', s: 'okey', p, i: f.idx }); });
    // キーを持っていると扉が開く
    if (f.oKey) O_DOORS.forEach((D, d) => { if (D.t < 0.8 && Math.abs(f.pos.y - D.y) < 1.5 && Math.abs(lx - D.c) < 1.8 && f.pos.z > D.a0 - 0.8 && f.pos.z < D.a1 + 0.8) fx({ k: 'stg', s: 'odoor', d }); });
    // 床のスイッチ
    if (Math.abs(f.pos.y) < 0.6) O_PLATES.forEach((P, p) => { if (Math.hypot(lx - P.x, f.pos.z - P.z) < 1.0) { f.oSw = f.oSw || {}; f.oSw[p] = G.t; } });
    if (f.oSw && O_RING.t < 2 && O_PLATES.every((_, p) => f.oSw[p] !== undefined && G.t - f.oSw[p] < 12)) { f.oSw = {}; fx({ k: 'stg', s: 'oring', i: f.idx }); }
  }
  for (const K of O_KEYS) if (!K.on) { K.t -= dt; if (K.t <= 0) fx({ k: 'stg', s: 'okeyon', p: O_KEYS.indexOf(K) }); }
  // 2階に重いダンベルが届く(約35秒ごと)
  O_DROP_T -= dt;
  if (O_DROP_T <= 0 && G.countdown <= 0) { O_DROP_T = 35; const up = O_LIVE.filter((n) => Math.abs(n.y - OF2) < 0.3 && inOct(n.x - OX, n.z, 1)); for (let i = 0; i < 2 && up.length; i++) { const n = up[(Math.random() * up.length) | 0]; spawnItem(['tequila', 'rocket', 'highball'][(Math.random() * 3) | 0], { x: n.x, z: n.z, y: n.y }); } fx({ k: 'stg', s: 'drop' }); }
  O_SECRET_T -= dt;
  if (O_SECRET_T <= 0) { O_SECRET_T = 1; for (const s of O_SECRET) { if (G.items.some((it) => Math.hypot(it.x - s.x - OX, it.z - s.z) < 2.5 && Math.abs(it.y - s.y) < 2)) { s.t = 20; continue; } s.t -= 1; if (s.t <= 0) { s.t = 20; spawnItem(s.type, { x: s.x + OX, z: s.z, y: s.y }); } } }
}
function octOnFx(ev) {
  const me = typeof G !== 'undefined' ? G.me : null;
  if (ev.s === 'okey') { const K = O_KEYS[ev.p]; if (!K || !K.on) return; K.on = false; K.t = 25; const f = G.fighters[ev.i]; if (f) f.oKey = true; burst(OX + K.x, K.y + 1.2, K.z, 0xb48cff, 18, 3); if (ev.i === G.myIdx) { banner('🔑 セキュリティキーを手に入れた!<small>1階のスタッフルームと2階の非常口の扉が開けられる</small>', 2.2); SFX.win(); } else feed(`🔑 ${colName(ev.i)} がセキュリティキーを拾った`); }
  if (ev.s === 'drop') { feed('📦 2階に重いダンベルとプレートが届いた!'); if (me && me.pos.y > 9) SFX.beep(600); }
  if (ev.s === 'okeyon') { const K = O_KEYS[ev.p]; if (K) { K.on = true; K.t = 0; } }
  if (ev.s === 'odoor') { const D = O_DOORS[ev.d]; if (!D) return; if (D.t <= 0 && me && Math.hypot(me.pos.x - OX - D.c, me.pos.z - (D.a0 + D.a1) / 2) < 6) SFX.beep(880); D.t = 3; }
  if (ev.s === 'oring') { O_RING.t = 25; if (me && Math.abs(me.pos.y) < 3 && Math.hypot(me.pos.x - OX - 75, me.pos.z - 54) < 30) { banner(ev.i === G.myIdx ? '🟪 3つのスイッチを踏んだ!<small>隠しリング部屋の壁が25秒だけ開く</small>' : '🟪 どこかで壁が開いた…!<small>ファンクショナルエリアの奥</small>', 2.0); SFX.beep(700); } }
}
const OCT_STAGE = {
  name: 'エブリデイフィットネス', sub: '八角形の2階建てジム',
  bound: { x0: OX - 13.5, x1: OX + 111.5, z0: -7.5, z1: OSD + 1 },
  spawns: O_SPAWNS,
  events: ['happy', 'champ', 'king', 'tequila', 'full', 'night', 'protein', 'pump'],
  tequila: { x: OX + 55, z: 72, y: 0 },
  items: () => ['highball', 'highball', 'highball', 'champagne', 'champagne', 'tequila', 'tequila', 'rocket', 'rocket', 'rocket', 'ukon', 'ukon', 'water', 'water', 'water', 'highball', 'champagne', 'tequila', 'rocket', 'water'].map((t, i) => [octPoint(i % 2 ? '2f' : ''), t]),
  roadPoint: () => octPoint(),
  lobbyPoint: () => octPoint('lobby'),
  special: () => O_LIVE.filter((_, i) => i % 5 === 0),
  R: { r: O2R, fl: oFl, ox: OX, x0: -13.5, z0: -7.5, w: 111.5, h: OSD, names: ['1F', '2F', '屋上'] },
  floorName: (p) => {
    const lx = p.x - OX, f = oFl(p.y), inside = inOct(lx, p.z, -0.3) || (lx > -2.5 && lx < 34 && p.z > 23.5 && p.z < 62.5);
    if (f === 2) return lx > 96 ? '非常階段' : '屋上';
    if (!inside) return f === 1 ? '非常階段(2階の非常口の前)' : '屋外(駐車場)';
    if (f === 1) return '2階(高い所から投げると遠くまで届く)';
    if (lx < 8 && p.z > 24 && p.z < 62) return '1階 シャワー・トイレ・タンニング'; if (lx < 14 && p.z > 24 && p.z < 62) return '1階 ロッカーの奥の通路'; if (lx < 34 && p.z > 24 && p.z < 62) return '1階 ロッカールーム'; if (lx > 34 && lx < 47.5 && p.z < 28) return '1階 スタッフルーム'; if (lx > 34 && lx < 47.5 && p.z < 33) return '1階 ??? (受付の裏)'; if (lx > O_RING.x && p.z > 46 && p.z < 62) return '1階 ??? (リング)';
    if (p.y > 1 && p.y < 10) return '真ん中の階段'; if (lx > 58 && p.z < 41) return '1階 ストレッチエリア'; if (lx > 75 && p.z < 76) return '1階 ファンクショナル'; if (lx < 36 && p.z > 64) return '1階 有酸素'; return '1階';
  },
  onTrack: () => false, trackSector: () => 0, trackName: '',
  update: (dt, t, ev) => updateOct(dt, t, ev),
  titleCam: (a) => { camera.position.set(OX + OCX + Math.sin(a) * 8, 3.5, OCZ + 18); camera.lookAt(OX + OCX + Math.sin(a * 0.7) * 4, 9, OCZ - 6); },
  lvName: '筋力', trainVerb: '筋トレ', style: 'gym',
  onFx: octOnFx,
  rangeMul: (f) => (f.pos.y > 9 && f.pos.y < 14 ? 1.35 : 1),
  env: { hemi: 1.6, amb: 0.5, sun: 0.6, bg: 0x101116, fog: 0x14151b, hc: 0xfff6ea, near: 80, far: 220 },
};
