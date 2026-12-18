// =====================================================================
//  ステージ2:ジム「ホワイトジム(WHITE GYM)」
//  モデル:表参道の商業ビルの地下にある、ファッションブランドが作った小さな高級ジム(LYFT GYM)。
//  実物は約400㎡・1フロアだが、ゲームでは今のジムと同じ広さ(96×64)を地下3フロアに広げる。
//  内装:グレーのコンクリートとステンレス、白い光の線。マシンはすべて黒(差し色はシルバー)。
//   入口は宇宙船のような光のトンネル。天井の真ん中にシンボルの光の輪を吊るす。
//  地下1階:商業ビルの通路・入口トンネル・受付・スムージーバー・アパレルショップ(試着室)・ロッカー/パウダールーム・有酸素
//  地下2階:マシンフロア(世界14か国のマシン)・ストレッチ・腹筋コーナー・日本初上陸マシンのショールーム(隠し)
//  地下3階:フリーウエイト・ファンクショナル(人工芝)・スタッフの機械室
//  エレベーター:本当に動く箱(B1→B2→B3→B2→…を自動で往復)
//  隠し要素(前のジムとは別の仕組み):
//   ① 試着室の押し扉:いちばん奥の試着室の鏡を押すと横にすべって開き、隠し階段で地下2階の在庫倉庫へ
//   ② 的のシャッター:ショールームの上の的にダンベルを当てるとシャッターが20秒開く
//   ③ 荷物用リフト(動く床):地下3階の機械室と地下1階のカフェ裏を自動で上下する
//   ④ 動くベルト:トレッドミルのベルトに乗ると後ろへ流される
//  ローカル座標で作り、ステージの入れ物ごと x に LX だけずらす(当たり判定は VOX で足す)
// =====================================================================
const LX = 2000;
const LW = 96, LD = 64;
const LY1 = 0, LY2 = -11, LY3 = -22;            // 地下1階 / 地下2階 / 地下3階 の床
const LC1 = 10.5, LC2 = -0.5, LC3 = -11.5;      // それぞれの天井
const L2R = { solid: [[], [], []], stairs: [[], [], []] };
const lFl = (y) => (y > -5 ? 0 : y > -16 ? 1 : 2);
// 階段:zt = 上の階の端、zb = 下の階の端
const L_SA1 = { x0: 30, x1: 34.5, zt: 28, zb: 13, y0: LY2, y1: LY1 };
const L_SA2 = { x0: 61.5, x1: 66, zt: 28, zb: 13, y0: LY2, y1: LY1 };
const L_SB1 = { x0: 36, x1: 40.5, zt: 13, zb: 28, y0: LY3, y1: LY2 };
const L_SB2 = { x0: 55.5, x1: 60, zt: 13, zb: 28, y0: LY3, y1: LY2 };
const L_SS = { x0: 93.4, x1: 95.6, zt: 30, zb: 15, y0: LY2, y1: LY1 };   // 隠し階段(試着室の奥)
const L_ELV = { x0: 44, x1: 52, z0: 14, z1: 21, dx0: 46, dx1: 50, dh: 4.4 };  // エレベーター(扉は南)
const L_FRT = { x0: 1, x1: 6, z0: 37, z1: 42 };                              // 荷物用リフト
const L_SHUT = { x0: 6, x1: 14, z: 14, t: 0, k: 0, tx: 10, ty: LY2 + 6.2 };  // ショールームのシャッターと的
const L_PD = { x: 93, z0: 46.6, z1: 49.4, k: 0, hold: 0, found: false };     // 試着室の押し扉
const L_E = { y: LY1, at: LY1, d: 0, open: [0, 0, 0], car: null, leaves: [], lamps: [], ride: false };
const L_F = { y: LY3, at: LY3, d: 0, open: { [LY1]: 0, [LY3]: 0 }, plat: null, ride: false };
const L_BELTS = [], L_SECRET = [], L_HOTELS = [], L_LIVE = [];
const L_ESTOP = [LY1, LY2, LY3, LY2], L_EPER = 9, L_EDW = 5;
function lElvAt(t) {
  const k = Math.floor(t / L_EPER), u = t - k * L_EPER, a = L_ESTOP[k % 4], b = L_ESTOP[(k + 1) % 4];
  if (u < L_EDW) return { y: a, at: a, d: u };
  const s = (u - L_EDW) / (L_EPER - L_EDW), e = s * s * (3 - 2 * s);
  return { y: a + (b - a) * e, at: null, d: 0, to: b };
}
function lFrtAt(t) {
  const P = 22, u = ((t % P) + P) % P, ease = (s) => s * s * (3 - 2 * s);
  if (u < 7) return { y: LY3, at: LY3, d: u };
  if (u < 11) return { y: LY3 + (LY1 - LY3) * ease((u - 7) / 4), at: null, d: 0 };
  if (u < 18) return { y: LY1, at: LY1, d: u - 11 };
  return { y: LY1 + (LY3 - LY1) * ease((u - 18) / 4), at: null, d: 0 };
}

// ---------------- 絵 ----------------
const L_CONC_T = repT(canvasTex(256, 256, (g) => {
  g.fillStyle = '#8f9297'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 2600; k++) { g.fillStyle = k % 3 ? 'rgba(170,173,178,.3)' : 'rgba(95,98,104,.3)'; g.fillRect(srand() * 256, srand() * 256, 2, 2); }
  for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(srand() * 256, 0, 30 + srand() * 40, 256); }
  g.strokeStyle = 'rgba(60,62,66,.55)'; g.lineWidth = 2; g.strokeRect(0, 0, 256, 256);
}));
const L_RUB_T = repT(canvasTex(256, 256, (g) => {
  g.fillStyle = '#26282c'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 2600; k++) { g.fillStyle = ['rgba(90,94,102,.55)', 'rgba(60,63,70,.7)', 'rgba(220,224,230,.18)'][k % 11 === 0 ? 2 : k % 2]; g.fillRect(srand() * 256, srand() * 256, 1.5, 1.5); }
  g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = 2; g.strokeRect(0, 0, 256, 256); g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128);
}));
const L_STONE_T = repT(canvasTex(256, 256, (g) => {
  g.fillStyle = '#c9c4b9'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 1600; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.18)' : 'rgba(120,110,95,.15)'; g.fillRect(srand() * 256, srand() * 256, 2 + srand() * 3, 1); }
  g.strokeStyle = 'rgba(120,114,104,.6)'; g.lineWidth = 2; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke();
}));
const L_OAK_T = repT(canvasTex(256, 256, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = ['#c8a77c', '#bd9b6f', '#d1b187', '#b89565'][i % 4]; g.fillRect(0, i * 32, 256, 31); }
  for (let k = 0; k < 260; k++) { g.fillStyle = 'rgba(90,60,30,.12)'; g.fillRect(srand() * 256, srand() * 256, 30 + srand() * 60, 1); }
}));
const L_METAL_T = repT(canvasTex(128, 128, (g) => {
  g.fillStyle = '#3a3d44'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#41454c' : '#363940'; g.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(i * 32 + 4, j * 32 + 4, 2, 2); }
}));
const L_WALL_T = repT(canvasTex(256, 128, (g) => {   // 打ちっぱなしのコンクリート(パネルの線と穴)
  g.fillStyle = '#9b9ea3'; g.fillRect(0, 0, 256, 128);
  for (let k = 0; k < 900; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.08)' : 'rgba(40,42,46,.08)'; g.fillRect(srand() * 256, srand() * 128, 3, 3); }
  g.fillStyle = 'rgba(60,62,66,.5)'; g.fillRect(0, 0, 256, 2); g.fillRect(0, 0, 2, 128);
  g.fillStyle = 'rgba(50,52,56,.6)'; for (const x of [32, 96, 160, 224]) for (const y of [24, 104]) { g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI * 2); g.fill(); }
}));
const L_LED_T = canvasTex(1024, 256, (g) => {
  g.fillStyle = '#07080a'; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = 'rgba(235,244,255,.85)'; g.lineWidth = 6; for (let k = -4; k < 22; k++) { g.beginPath(); g.moveTo(k * 56, 256); g.lineTo(k * 56 + 120, 128); g.lineTo(k * 56, 0); g.stroke(); }
  g.fillStyle = 'rgba(7,8,10,.82)'; g.fillRect(180, 70, 664, 116);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, 'BUILD YOUR BEST', 512, 130, 620, 78, '"Futura","Avenir Next",Arial,sans-serif', '900');
});
const L_LOGO_T = canvasTex(1024, 256, (g) => {
  g.fillStyle = '#0b0c0e'; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(70, 190); g.lineTo(140, 60); g.lineTo(210, 190); g.lineTo(178, 190); g.lineTo(140, 118); g.lineTo(102, 190); g.fill();
  g.fillRect(124, 150, 32, 40);
  g.textBaseline = 'middle'; g.font = '300 124px "Futura","Avenir Next",Arial,sans-serif'; g.fillText('WHITE', 250, 128);
  g.font = '900 40px "Futura","Avenir Next",Arial,sans-serif'; g.fillStyle = '#c9cfd8'; g.fillText('G Y M   ·   T O K Y O', 258, 214);
});
const L_STACK_T = canvasTex(64, 256, (g) => {
  g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 16; i++) { g.fillStyle = '#26272b'; g.fillRect(2, i * 16 + 1, 60, 13); g.fillStyle = '#c9cfd8'; g.fillRect(4, i * 16 + 6, 9, 3); g.fillStyle = '#000'; g.fillRect(30, i * 16 + 5, 4, 4); }
});
const L_MENU_T = canvasTex(256, 192, (g) => {
  g.fillStyle = '#f2f2ef'; g.fillRect(0, 0, 256, 192); g.fillStyle = '#111'; g.font = '900 24px sans-serif'; g.fillText('SMOOTHIE BAR', 14, 34);
  g.font = '700 16px sans-serif'; ['MANGO SPLASH', 'DETOX GREEN', 'BERRY BOOST', 'CHOCO BANANA', 'PEANUT PROTEIN'].forEach((t, k) => { g.fillText(t, 16, 68 + k * 24); g.fillText('¥990', 196, 68 + k * 24); });
});
const L_CLOTH_T = repT(canvasTex(128, 64, (g) => {   // たたんだ服の山(上から)
  const C = ['#111214', '#5d6066', '#e8e6e0', '#4b5240', '#b8ab94', '#2a3550'];
  for (let i = 0; i < 4; i++) { g.fillStyle = C[i % C.length]; g.fillRect(i * 32 + 2, 4, 28, 56); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(i * 32 + 6, 22, 20, 2); }
}));
const L_TUB_T = canvasTex(256, 128, (g) => {
  g.fillStyle = '#e9e9e6'; g.fillRect(0, 0, 256, 128);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { const x = c * 42 + 4, y = r * 64 + 6; g.fillStyle = (r + c) % 3 ? '#151517' : '#f8f8f6'; g.fillRect(x, y, 34, 52); g.fillStyle = (r + c) % 3 ? '#fff' : '#111'; g.fillRect(x + 6, y + 20, 22, 8); }
});
const L_SHOE_T = canvasTex(256, 128, (g) => {
  g.fillStyle = '#d9dadc'; g.fillRect(0, 0, 256, 128);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const x = c * 42 + 5, y = r * 42 + 22; g.fillStyle = ['#111', '#f4f4f4', '#6f7680', '#c7b9a2'][(r * 6 + c) % 4]; g.beginPath(); g.ellipse(x + 16, y, 16, 7, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.fillRect(x + 4, y + 5, 24, 3); }
});
const L_TARGET_T = canvasTex(128, 128, (g) => {
  g.fillStyle = '#0b0c0e'; g.fillRect(0, 0, 128, 128);
  for (const [r, c] of [[60, '#ffffff'], [50, '#0b0c0e'], [40, '#ff4a3a'], [30, '#0b0c0e']]) { g.fillStyle = c; g.beginPath(); g.arc(64, 64, r, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(64, 36); g.lineTo(86, 70); g.lineTo(72, 70); g.lineTo(72, 92); g.lineTo(56, 92); g.lineTo(56, 70); g.lineTo(42, 70); g.fill();
});
const L_SHUT_T = repT(canvasTex(64, 64, (g) => { g.fillStyle = '#a7acb3'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 8; i++) { g.fillStyle = '#7c8188'; g.fillRect(0, i * 8, 64, 2); g.fillStyle = '#c4c8ce'; g.fillRect(0, i * 8 + 2, 64, 1); } }));
const L_SCREEN_T = canvasTex(128, 64, (g) => { g.fillStyle = '#05070a'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#ffffff'; g.fillRect(6, 6, 116, 4); g.fillStyle = '#9ad8ff'; g.font = '900 20px sans-serif'; g.fillText('10.5km/h', 10, 40); });
// ---- 落ち着いた内装用の絵(ラウンジ・ロッカー・シャワーなど) ----
const L_WAL_T = repT(canvasTex(256, 256, (g) => {   // こげ茶のフローリング(細長い板)
  g.fillStyle = '#2a1d15'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16; i++) { g.fillStyle = ['#4a3426', '#3f2b1f', '#53392a', '#3a281d'][i % 4]; g.fillRect(0, i * 16, 256, 15); const o = (i * 97) % 256; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(o, i * 16, 2, 15); g.fillRect((o + 140) % 256, i * 16, 2, 15); }
  for (let k = 0; k < 500; k++) { g.fillStyle = k % 2 ? 'rgba(255,220,180,.06)' : 'rgba(0,0,0,.12)'; g.fillRect(srand() * 256, srand() * 256, 20 + srand() * 50, 1); }
}));
const L_PANEL_T = repT(canvasTex(256, 256, (g) => {   // 灰色の大きな壁パネル(縦の目地)
  g.fillStyle = '#a3a4a2'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 600; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; g.fillRect(srand() * 256, srand() * 256, 4, 4); }
  g.fillStyle = 'rgba(70,70,70,.55)'; g.fillRect(0, 0, 3, 256); g.fillRect(128, 0, 3, 256); g.fillRect(0, 170, 256, 2);
  const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(255,255,255,.08)'); gr.addColorStop(1, 'rgba(0,0,0,.06)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
}));
const L_CARP_T = repT(canvasTex(128, 128, (g) => {   // 明るい灰色の織りのじゅうたん
  g.fillStyle = '#c9c9c6'; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { g.fillStyle = ((x + y) / 4) % 2 ? 'rgba(150,150,146,.35)' : 'rgba(235,235,232,.35)'; g.fillRect(x, y, 4, 2); }
}));
const L_DTILE_T = repT(canvasTex(128, 128, (g) => {   // 濃い灰色の大きなタイル
  g.fillStyle = '#2f3134'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#4d4f53' : '#484a4e'; g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); }
  for (let k = 0; k < 700; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.08)'; g.fillRect(srand() * 128, srand() * 128, 3, 3); }
}));
const L_LOCKG_T = repT(canvasTex(256, 256, (g) => {   // 濃い灰色のロッカー(黒いカードキー・細い取っ手)
  g.fillStyle = '#2b2c2f'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const x = i * 128, y = j * 128; g.fillStyle = '#4b4d51'; g.fillRect(x + 2, y + 2, 124, 124);
    g.fillStyle = '#141416'; g.fillRect(x + 24, y + 44, 22, 34); g.fillStyle = '#3c3e43'; g.fillRect(x + 27, y + 48, 16, 3);
    g.fillStyle = '#8f9296'; g.fillRect(x + 8, y + 40, 5, 44); g.fillStyle = 'rgba(30,30,32,.6)'; g.font = '700 14px sans-serif'; g.fillText(String(i + j * 2 + 1).padStart(2, '0'), x + 98, y + 20);
  }
}));
const L_GLOGO_T = canvasTex(1024, 384, (g) => {   // 壁に浮かぶ白く光る文字
  g.clearRect(0, 0, 1024, 384); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 150px "Futura","Avenir Next",Arial,sans-serif';
  for (const [blur, a] of [[40, 0.9], [18, 1]]) { g.shadowColor = `rgba(220,235,255,${a})`; g.shadowBlur = blur; g.fillStyle = '#ffffff'; g.fillText('W H I T E', 512, 110); g.fillText('G Y M', 512, 280); }
});
const L_SIGNS = [['WHITE GYM', '#ffffff'], ['RECEPTION', '#ffffff'], ['SMOOTHIE BAR', '#ffffff'], ['APPAREL SHOP', '#ffffff'], ['FITTING ROOM', '#c9cfd8'], ['LOCKER ROOM', '#ffffff'],
  ['POWDER ROOM', '#ffd6e4'], ['SHOWER', '#bfe6ff'], ['TOILET', '#bfe6ff'], ['CARDIO', '#ffffff'], ['ELEVATOR', '#ffffff'], ['B1 ↑', '#ffffff'], ['B2 ↓', '#ffffff'], ['B3 ↓', '#ffffff'], ['B2 ↑', '#ffffff'],
  ['MACHINE AREA', '#ffffff'], ['FREE WEIGHT', '#ffffff'], ['FUNCTIONAL', '#ffffff'], ['STRETCH', '#ffffff'], ['ABS CORNER', '#ffffff'], ['STAFF ONLY', '#ff8a7a'], ['STOCK ROOM', '#ff8a7a'],
  ['JAPAN FIRST SHOWROOM', '#ffffff'], ['14 COUNTRIES / 50+ MACHINES', '#ffffff'], ['RENTAL WEAR & SHOES', '#ffffff'], ['B1F  MALL', '#ffffff'], ['WATER', '#bfe6ff'], ['MACHINE ROOM', '#ff8a7a'], ['FREIGHT LIFT', '#ffd21f'],
  ['DUMBBELL 1-50kg', '#ffffff'], ['POWER RACK', '#ffffff'], ['SLED LANE', '#ffffff'], ['CASHIER', '#ffffff'], ['NEW ARRIVAL', '#ffffff'], ['LOUNGE', '#ffffff'], ['PERSONAL STUDIO', '#ffffff'], ['STAFF ROOM', '#ff8a7a'], ['EQUIPMENT', '#c9cfd8'], ['PROTEIN & SUPPLEMENTS', '#ffffff'], ['SHOES', '#ffffff'], ['ACCESSORIES', '#ffffff'], ['DRINKS', '#bfe6ff']];
const LSN = L_SIGNS.length, LSIGNI = Object.fromEntries(L_SIGNS.map((s, i) => [s[0], i]));
const L_SIGN_T = canvasTex(1024, 96 * LSN, (g) => {
  L_SIGNS.forEach(([t, c], k) => { const y = k * 96; g.fillStyle = '#0b0c0e'; g.fillRect(0, y, 1024, 96); g.fillStyle = '#c9cfd8'; g.fillRect(0, y + 91, 1024, 5); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; fitText(g, t, 512, y + 46, 960, 58, '"Futura","Avenir Next",' + FONT, '700'); });
});
const lSign = (name, w, x, y, z, nx, nz) => { const k = LSIGNI[name]; quad('lSign', x, y, z, nx, nz, w, w * 96 / 1024, [0, 1 - (k + 1) / LSN + 0.001, 1, 1 - k / LSN - 0.001]); };
const lSign2 = (name, w, x, y, z, ax) => { if (ax === 'x') { lSign(name, w, x, y, z + 0.06, 0, 1); lSign(name, w, x, y, z - 0.06, 0, -1); } else { lSign(name, w, x + 0.06, y, z, 1, 0); lSign(name, w, x - 0.06, y, z, -1, 0); } };

beginStage('lyft', LX);
VOX = LX; RADAR = { r: L2R, fl: lFl };
const L_T0 = TRAINS.length;
LABELS.length = 0; LABEL_Q.length = 0;
const L_COLOR_SAVE = { ...COLOR };
Object.assign(COLOR, { wood: 0x34373d, woodD: 0x24262b, accent: 0xb8bec7, wall: 0x7f8388, wall2: 0x8e9297, stair: 0x5a5d63, frame: 0x161719, frame2: 0x232428, pad: 0x101012 });
UNDER.push({ x0: LX, x1: LX + LW, z0: 0, z1: LD, y: LY3 });
const STEEL = 0xc9cfd8, WHITE = 0xe9eaec, GLOWC = 0xeef6ff;

// ---------------- 置く道具(このステージ用) ----------------
function zBox(cx, cy, cz, w, h, d, rz, col, key = 'gym') { const g = new THREE.BoxGeometry(w, h, d); g.rotateZ(rz); g.translate(cx, cy, cz); bag(key, colorize(g, col)); }
function lLine(x0, x1, z, y) { BX(x0, x1, y - 0.1, y, z - 0.08, z + 0.08, GLOWC, 'glow'); BX(x0, x1, y, y + 0.08, z - 0.12, z + 0.12, 0x101114); }
function lLineZ(x, z0, z1, y) { BX(x - 0.08, x + 0.08, y - 0.1, y, z0, z1, GLOWC, 'glow'); BX(x - 0.12, x + 0.12, y, y + 0.08, z0, z1, 0x101114); }
// 打ちっぱなしの壁を内側に貼る(外壁の4面)
function concWalls(y0, y1) {
  const h = y1 - y0, cy = (y0 + y1) / 2, uv = (w) => [0, 0, w / 8, h / 4];
  quad('lWall', LW / 2, cy, 0.27, 0, 1, LW, h, uv(LW)); quad('lWall', LW / 2, cy, LD - 0.27, 0, -1, LW, h, uv(LW));
  quad('lWall', 0.27, cy, LD / 2, 1, 0, LD, h, uv(LD)); quad('lWall', LW - 0.27, cy, LD / 2, -1, 0, LD, h, uv(LD));
}
// 鏡の壁(x 一定 / z 一定)
const mirrorX = (z, x0, x1, y0, y1, nz) => quad('gMirror', (x0 + x1) / 2, (y0 + y1) / 2, z + nz * 0.2, 0, nz, x1 - x0, y1 - y0, null);
const mirrorZ = (x, z0, z1, y0, y1, nx) => quad('gMirror', x + nx * 0.2, (y0 + y1) / 2, (z0 + z1) / 2, nx, 0, z1 - z0, y1 - y0, null);
// 天井の太いダクト(むき出しの天井)
function duct(x0, x1, z, y) { const g = new THREE.CylinderGeometry(0.6, 0.6, x1 - x0, 12); g.rotateZ(Math.PI / 2); g.translate((x0 + x1) / 2, y, z); bag('gym', colorize(g, 0x5c6066)); for (let x = x0 + 3; x < x1; x += 6) BX(x - 0.05, x + 0.05, y, y + 1.2, z - 0.05, z + 0.05, 0x222326); }
// 光の輪(天井から吊るすシンボル)。4面に看板
function haloSign(cx, cz, y, R, top) {
  const t = new THREE.TorusGeometry(R, 0.22, 8, 56); t.rotateX(Math.PI / 2); t.translate(cx, y, cz); bag('glow', colorize(t, GLOWC));
  const t2 = new THREE.TorusGeometry(R, 0.34, 8, 56); t2.rotateX(Math.PI / 2); t2.translate(cx, y + 0.35, cz); bag('gym', colorize(t2, 0x1a1b1e));
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; BX(cx + Math.cos(a) * R - 0.03, cx + Math.cos(a) * R + 0.03, y + 0.4, top, cz + Math.sin(a) * R - 0.03, cz + Math.sin(a) * R + 0.03, 0x0a0a0b); }
  BX(cx - 2.6, cx + 2.6, y - 0.7, y + 0.7, cz - 0.15, cz + 0.15, 0x0b0c0e); BX(cx - 0.15, cx + 0.15, y - 0.7, y + 0.7, cz - 2.6, cz + 2.6, 0x0b0c0e);
  for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) quad('lLogo', cx + nx * 0.17, y, cz + nz * 0.17, nx, nz, 5.0, 1.25, null);
}
// 黒い腰かけ・テーブル・観葉植物
function plant(x, z, y0, s = 1) { cyl('gym', 0.55 * s, 0.42 * s, 1.1 * s, x, y0 + 0.55 * s, z, 0x2a2b2e, 12); for (let k = 0; k < 7; k++) { const a = k * 0.9, r = 0.35 * s; const g = new THREE.SphereGeometry(0.55 * s, 8, 6); g.scale(1, 1.6, 1); g.translate(x + Math.cos(a) * r, y0 + (1.8 + (k % 3) * 0.45) * s, z + Math.sin(a) * r); bag('gym', colorize(g, [0x3d6b3a, 0x2f5a2e, 0x4a7a44][k % 3])); } VOL(x - 0.5 * s, x + 0.5 * s, z - 0.5 * s, z + 0.5 * s, y0, y0 + 2.6 * s); }
function roundTable(x, z, y0, r = 0.9) { cyl('gym', r, r, 0.08, x, y0 + 1.25, z, WHITE, 18); rodW([x, y0, z], [x, y0 + 1.22, z], 0.07, STEEL); cyl('gym', 0.45, 0.45, 0.05, x, y0 + 0.03, z, STEEL, 14); VOL(x - r * 0.7, x + r * 0.7, z - r * 0.7, z + r * 0.7, y0, y0 + 1.3); }
function lStool(x, z, y0) { cyl('gym', 0.32, 0.32, 0.1, x, y0 + 1.15, z, 0x1a1b1e, 12); rodW([x, y0, z], [x, y0 + 1.1, z], 0.05, STEEL); cyl('gym', 0.3, 0.3, 0.04, x, y0 + 0.02, z, STEEL, 12); VOL(x - 0.28, x + 0.28, z - 0.28, z + 0.28, y0, y0 + 1.2); }
function lSofa(x0, x1, z0, z1, y0, back, col = 0x2f3034) {
  BX(x0, x1, y0, y0 + 0.7, z0, z1, col); BX(x0 + 0.08, x1 - 0.08, y0 + 0.7, y0 + 0.82, z0 + 0.08, z1 - 0.08, 0x45474c);
  if (back === 's') BX(x0, x1, y0 + 0.7, y0 + 1.6, z1 - 0.3, z1, col); if (back === 'n') BX(x0, x1, y0 + 0.7, y0 + 1.6, z0, z0 + 0.3, col);
  if (back === 'e') BX(x1 - 0.3, x1, y0 + 0.7, y0 + 1.6, z0, z1, col); if (back === 'w') BX(x0, x0 + 0.3, y0 + 0.7, y0 + 1.6, z0, z1, col);
  VOL(x0, x1, z0, z1, y0, y0 + 0.82); radarAdd(x0, x1, z0, z1, y0);
}
// 服のラック(ハンガーの服が並ぶ)
function clothRack(x0, x1, z, y0, seed = 0) {
  for (const x of [x0, x1]) { rodW([x, y0, z], [x, y0 + 3.0, z], 0.05, 0x111214); BX(x - 0.35, x + 0.35, y0, y0 + 0.05, z - 0.35, z + 0.35, 0x111214); }
  rodW([x0, y0 + 3.0, z], [x1, y0 + 3.0, z], 0.04, 0x111214);
  const C = [0x111214, 0x5d6066, 0xe8e6e0, 0x4b5240, 0xb8ab94, 0x2a3550, 0x8a8f99];
  for (let x = x0 + 0.35, k = seed; x < x1 - 0.2; x += 0.28, k++) { BX(x - 0.05, x + 0.05, y0 + 1.45, y0 + 2.9, z - 0.55, z + 0.55, C[(k * 3) % C.length]); BX(x - 0.01, x + 0.01, y0 + 2.9, y0 + 3.0, z - 0.02, z + 0.02, STEEL); }
  VOL(x0 - 0.1, x1 + 0.1, z - 0.6, z + 0.6, y0, y0 + 3.0); radarAdd(x0, x1, z - 0.6, z + 0.6, y0);
}
// たたんだ服を置く低い台
function foldTable(x0, x1, z0, z1, y0) { BX(x0, x1, y0, y0 + 1.3, z0, z1, 0x1a1b1e); BX(x0 - 0.05, x1 + 0.05, y0 + 1.3, y0 + 1.36, z0 - 0.05, z1 + 0.05, L_OAK); for (let x = x0 + 0.2; x < x1 - 0.6; x += 1.4) for (let z = z0 + 0.2; z < z1 - 0.6; z += 1.2) { BX(x, x + 1.0, y0 + 1.36, y0 + 1.7, z, z + 0.8, 0x2c2d31); floorQuad('lCloth', x, z, x + 1.0, z + 0.8, y0 + 1.71, null); } VOL(x0, x1, z0, z1, y0, y0 + 1.7); radarAdd(x0, x1, z0, z1, y0); }
const L_OAK = 0xc4a275;
// マネキン(服を着た灰色の人形)
function mannequin(x, z, y0, ry, col) {
  cyl('gym', 0.45, 0.45, 0.05, x, y0 + 0.03, z, STEEL, 12); rodW([x, y0, z], [x, y0 + 1.6, z], 0.04, STEEL);
  const g = new THREE.CylinderGeometry(0.38, 0.3, 1.3, 10); g.scale(1.25, 1, 0.75); g.rotateY(ry); g.translate(x, y0 + 2.3, z); bag('gym', colorize(g, col));
  const s = new THREE.SphereGeometry(0.3, 10, 8); s.translate(x, y0 + 3.25, z); bag('gym', colorize(s, 0xb9bcc1));
  const l = new THREE.CylinderGeometry(0.28, 0.2, 1.1, 8); l.scale(1.3, 1, 0.8); l.translate(x, y0 + 1.2, z); bag('gym', colorize(l, 0x1a1b1e));
  VOL(x - 0.45, x + 0.45, z - 0.45, z + 0.45, y0, y0 + 3.5);
}
// ラベル(白い縁)
// ---------------- 落ち着いた内装の道具(ラウンジ・売店・ショップ・ロッカー) ----------------
const WAL = 0x3b2a20, CONCG = 0x8d8e8c, PEARL = 0xeeede8, LGREY = 0x4b4d51;
// 白いクッションとコンクリートの台のソファ(back: 背もたれの向き n/s/e/w)
function wSofa(x0, x1, z0, z1, y0, back) {
  BX(x0, x1, y0, y0 + 0.75, z0, z1, CONCG); BX(x0 + 0.05, x1 - 0.05, y0 + 0.75, y0 + 1.2, z0 + 0.05, z1 - 0.05, PEARL);
  const n = Math.max(1, Math.round((Math.max(x1 - x0, z1 - z0)) / 2.6));
  for (let k = 1; k < n; k++) { if (x1 - x0 > z1 - z0) { const x = x0 + (x1 - x0) * k / n; BX(x - 0.02, x + 0.02, y0 + 0.8, y0 + 1.21, z0 + 0.1, z1 - 0.1, 0xc9c8c3); } else { const z = z0 + (z1 - z0) * k / n; BX(x0 + 0.1, x1 - 0.1, y0 + 0.8, y0 + 1.21, z - 0.02, z + 0.02, 0xc9c8c3); } }
  if (back === 'n') { BX(x0, x1, y0 + 0.75, y0 + 1.25, z0, z0 + 0.35, CONCG); BX(x0 + 0.05, x1 - 0.05, y0 + 1.2, y0 + 2.2, z0 + 0.05, z0 + 0.6, PEARL); }
  if (back === 's') { BX(x0, x1, y0 + 0.75, y0 + 1.25, z1 - 0.35, z1, CONCG); BX(x0 + 0.05, x1 - 0.05, y0 + 1.2, y0 + 2.2, z1 - 0.6, z1 - 0.05, PEARL); }
  if (back === 'w') { BX(x0, x0 + 0.35, y0 + 0.75, y0 + 1.25, z0, z1, CONCG); BX(x0 + 0.05, x0 + 0.6, y0 + 1.2, y0 + 2.2, z0 + 0.05, z1 - 0.05, PEARL); }
  if (back === 'e') { BX(x1 - 0.35, x1, y0 + 0.75, y0 + 1.25, z0, z1, CONCG); BX(x1 - 0.6, x1 - 0.05, y0 + 1.2, y0 + 2.2, z0 + 0.05, z1 - 0.05, PEARL); }
  VOL(x0, x1, z0, z1, y0, y0 + 1.2); radarAdd(x0, x1, z0, z1, y0);
}
// 白い石のような丸い腰かけ(上に小さな案内のカード)
function pebble(x, z, y0, card = true) {
  const g = new THREE.SphereGeometry(0.85, 14, 10); g.scale(1, 0.62, 0.8); g.translate(x, y0 + 0.5, z); bag('gym', colorize(g, PEARL));
  if (card) { BX(x - 0.22, x + 0.22, y0 + 1.02, y0 + 1.06, z - 0.1, z + 0.1, 0x2a2b2e); BX(x - 0.18, x + 0.18, y0 + 1.06, y0 + 1.5, z - 0.02, z + 0.02, [0xd9b8c9, 0xc9d4e0, 0xe0d2b8][((x * 3) | 0) % 3]); }
  VOL(x - 0.6, x + 0.6, z - 0.5, z + 0.5, y0, y0 + 1.0);
}
// コンクリートの四角い鉢と観葉植物
function planterBox(x, z, y0, s = 1) { BX(x - 0.85 * s, x + 0.85 * s, y0, y0 + 1.5 * s, z - 0.85 * s, z + 0.85 * s, 0x7d7e7c); BX(x - 0.75 * s, x + 0.75 * s, y0 + 1.5 * s, y0 + 1.53 * s, z - 0.75 * s, z + 0.75 * s, 0x6a5038); plant(x, z, y0 + 0.9 * s, 1.0 * s); VOL(x - 0.85 * s, x + 0.85 * s, z - 0.85 * s, z + 0.85 * s, y0, y0 + 1.5 * s); radarAdd(x - 0.85 * s, x + 0.85 * s, z - 0.85 * s, z + 0.85 * s, y0); }
// 灰色のパネルの壁(壁の面に貼る)。opens はあけておく所 [a0,a1,h]
function panelX(z, x0, x1, y0, y1, nz, opens = []) {
  let cur = x0; const seg = (a, b, ya, yb) => { if (b - a > 0.05 && yb - ya > 0.05) quad('lPanel', (a + b) / 2, (ya + yb) / 2, z + nz * 0.2, 0, nz, b - a, yb - ya, [0, 0, (b - a) / 5, (yb - ya) / 7]); };
  for (const [a, b, h] of [...opens].sort((p, q) => p[0] - q[0])) { seg(cur, a, y0, y1); seg(a, b, y0 + h, y1); cur = b; } seg(cur, x1, y0, y1);
}
function panelZ(x, z0, z1, y0, y1, nx, opens = []) {
  let cur = z0; const seg = (a, b, ya, yb) => { if (b - a > 0.05 && yb - ya > 0.05) quad('lPanel', x + nx * 0.2, (ya + yb) / 2, (a + b) / 2, nx, 0, b - a, yb - ya, [0, 0, (b - a) / 5, (yb - ya) / 7]); };
  for (const [a, b, h] of [...opens].sort((p, q) => p[0] - q[0])) { seg(cur, a, y0, y1); seg(a, b, y0 + h, y1); cur = b; } seg(cur, z1, y0, y1);
}
// 壁ぎわの木の棚(ys の高さに板。板の下に光)。face: 物を置く面の向き(+z/-z/+x/-x を 'n','s','e','w' ではなく [nx,nz] で)
function shelfUnit(x0, x1, z0, z1, y0, ys) {
  const alongX = x1 - x0 >= z1 - z0, top = ys[ys.length - 1] + 1.1;
  if (alongX) { for (const x of [x0, x1 - 0.12]) BX(x, x + 0.12, y0, y0 + top, z0, z1, WAL); } else { for (const z of [z0, z1 - 0.12]) BX(x0, x1, y0, y0 + top, z, z + 0.12, WAL); }
  for (const y of ys) { BX(x0, x1, y0 + y - 0.08, y0 + y, z0, z1, WAL); if (alongX) BX(x0 + 0.15, x1 - 0.15, y0 + y - 0.11, y0 + y - 0.08, z0 + 0.1, z1 - 0.1, 0xfff1d8, 'glow'); else BX(x0 + 0.1, x1 - 0.1, y0 + y - 0.11, y0 + y - 0.08, z0 + 0.15, z1 - 0.15, 0xfff1d8, 'glow'); }
  BX(x0, x1, y0 + top - 0.1, y0 + top, z0, z1, WAL);
  VOL(x0, x1, z0, z1, y0, y0 + top); radarAdd(x0, x1, z0, z1, y0);
}
// 商品の模型
const tub = (x, z, y, col, h = 0.62) => { cyl('gym', 0.27, 0.27, h, x, y + h / 2, z, col, 12); cyl('gym', 0.28, 0.28, 0.09, x, y + h + 0.04, z, col === 0x151517 ? 0xc9cfd8 : 0x151517, 12); BX(x - 0.18, x + 0.18, y + h * 0.35, y + h * 0.6, z + 0.25, z + 0.28, col === 0x151517 ? 0xffffff : 0x151517); };
const bottle = (x, z, y, col, h = 0.55) => { cyl('gym', 0.1, 0.11, h, x, y + h / 2, z, col, 8); cyl('gym', 0.055, 0.055, 0.12, x, y + h + 0.06, z, 0x1a1b1e, 6); };
const shaker = (x, z, y, col) => { cyl('gym', 0.16, 0.14, 0.62, x, y + 0.31, z, col, 10); cyl('gym', 0.17, 0.17, 0.14, x, y + 0.69, z, 0x111214, 10); };
const pBar = (x, z, y, col) => { BX(x - 0.3, x + 0.3, y, y + 0.08, z - 0.1, z + 0.1, col); BX(x - 0.12, x + 0.12, y + 0.08, y + 0.085, z - 0.06, z + 0.06, 0xffffff); };
const shoe = (x, z, y, col, alongX = true) => { if (alongX) { BX(x - 0.48, x + 0.48, y, y + 0.1, z - 0.19, z + 0.19, 0xf4f4f2); BX(x - 0.44, x + 0.3, y + 0.1, y + 0.36, z - 0.17, z + 0.17, col); BX(x + 0.3, x + 0.46, y + 0.1, y + 0.24, z - 0.16, z + 0.16, col); } else { BX(x - 0.19, x + 0.19, y, y + 0.1, z - 0.48, z + 0.48, 0xf4f4f2); BX(x - 0.17, x + 0.17, y + 0.1, y + 0.36, z - 0.44, z + 0.3, col); BX(x - 0.16, x + 0.16, y + 0.1, y + 0.24, z + 0.3, z + 0.46, col); } };
const cap = (x, z, y, col) => { const g = new THREE.SphereGeometry(0.3, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); g.translate(x, y, z); bag('gym', colorize(g, col)); BX(x - 0.22, x + 0.22, y, y + 0.03, z + 0.2, z + 0.5, col); };
const toteBag = (x, z, y, col) => { BX(x - 0.42, x + 0.42, y, y + 0.7, z - 0.16, z + 0.16, col); rodW([x - 0.22, y + 0.7, z], [x, y + 1.05, z], 0.025, col); rodW([x + 0.22, y + 0.7, z], [x, y + 1.05, z], 0.025, col); };
// 近づくと横にすべって開く扉(スタッフ用)。axis 'x' は x=c の壁(扉は z 方向にすべる)、dir はすべる向き
const L_DOORS = [];
function lDoor(axis, c, a0, a1, y, h, col, dir = 1) {
  const w = a1 - a0, g = axis === 'x' ? new THREE.BoxGeometry(0.14, h, w - 0.04) : new THREE.BoxGeometry(w - 0.04, h, 0.14);
  const m = new THREE.Mesh(g, toon(col)); m.position.set(axis === 'x' ? c : (a0 + a1) / 2, y + h / 2, axis === 'x' ? (a0 + a1) / 2 : c); scene.add(m);
  for (const s of [-1, 1]) { const hd = new THREE.Mesh(new THREE.BoxGeometry(axis === 'x' ? 0.06 : 0.08, 1.1, axis === 'x' ? 0.08 : 0.06), toon(STEEL)); hd.position.set(axis === 'x' ? s * 0.11 : -dir * (w / 2 - 0.4), 0, axis === 'x' ? -dir * (w / 2 - 0.4) : s * 0.11); m.add(hd); }
  const D = { axis, c, a0, a1, y, h, dir, k: 0, m, base: axis === 'x' ? m.position.z : m.position.x };
  addVol(axis === 'x' ? c - 0.1 : a0, axis === 'x' ? c + 0.1 : a1, axis === 'x' ? a0 : c - 0.1, axis === 'x' ? a1 : c + 0.1, () => (D.k > 0.6 ? -99 : y + h), y, 'sdoor');
  L_DOORS.push(D); return D;
}
// 自動ドア(ガラス2枚。近くに人が来ると左右にすべって開く。上にセンサー)
const L_ADOORS = [];
function autoDoorX(z, x0, x1, y0, h = 4.6) {
  const m = (x0 + x1) / 2, dh = 3.7;
  BX(x0, x1, y0 + dh, y0 + h, z - 0.15, z + 0.15, 0x16171a); BX(m - 0.35, m + 0.35, y0 + 3.45, y0 + dh, z + 0.15, z + 0.3, 0x16171a);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.02), new THREE.MeshBasicMaterial({ color: 0xff4a3a })); lamp.position.set(m, y0 + 3.53, z + 0.31); scene.add(lamp);
  for (const x of [x0, x1]) BX(x - 0.08, x + 0.08, y0, y0 + dh, z - 0.1, z + 0.1, 0x16171a);
  BX(x0 - 0.3, x1 + 0.3, y0 + 0.005, y0 + 0.03, z + 0.25, z + 1.8, 0x1a1b1e); BX(x0 - 0.3, x1 + 0.3, y0 + 0.005, y0 + 0.03, z - 1.8, z - 0.25, 0x1a1b1e);
  const glass = new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.25, depthWrite: false }), fr = toon(0x16171a), bar = toon(0xd9dde3);
  const leaf = (a, b, edge) => {
    const g = new THREE.Group(), w = b - a;
    const gl = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, dh - 0.1, 0.05), glass); gl.position.y = dh / 2; g.add(gl);
    for (const [bw, bh, bx, by] of [[w, 0.08, 0, 0.04], [w, 0.08, 0, dh - 0.04], [0.08, dh, -w / 2 + 0.04, dh / 2], [0.08, dh, w / 2 - 0.04, dh / 2]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.09), fr); f.position.set(bx, by, 0); g.add(f); }
    const hb = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.08, 0.1), bar); hb.position.set(0, 1.55, 0); g.add(hb);
    g.position.set((a + b) / 2, y0, z + 0.14); scene.add(g); return g;
  };
  const D = { x0, x1, m, z, y: y0, k: 0, hold: 0, lamp, l: leaf(x0 + 0.08, m), r: leaf(m, x1 - 0.08) };
  D.lx = D.l.position.x; D.rx = D.r.position.x;
  addVol(x0, x1, z - 0.2, z + 0.2, () => (D.k > 0.7 ? -99 : y0 + dh), y0, 'sdoor'); VOL(x0, x1, z - 0.2, z + 0.2, y0 + dh, y0 + h);
  L_ADOORS.push(D); return D;
}
// ---------------- 新しいマシン(前のジムにない形) ----------------
function lGlute(x, z, ry, y0) {
  place(x, y0, z, ry); stackTower(0, -0.72, 2.0);
  LBY(0.9, 0.07, 1.5, 0, 0, 0.1, COLOR.frame); LBY(0.1, 0.8, 0.1, 0, 0, 0.25, COLOR.frame2); pad(0.45, 0.1, 0.62, 0, 0.86, 0.3, -0.35);
  for (const s of [-1, 1]) hhandle(s * 0.3, 1.1, 0.56, 0.14);
  ROD([0.26, 0.35, -0.3], [0.26, 0.62, 0.5], 0.035, COLOR.frame2); pad(0.24, 0.3, 0.1, 0.26, 0.6, 0.56);
  labelAt('グルートキックバック', 0, 2.0, -0.53, 0.72, 1); labelAt('グルートキックバック', 0, 2.0, -0.92, 0.72, -1);
  footprint(-0.55, 0.55, -0.9, 0.85, 2.1); trainSpot('グルートキックバック', 'speed', 0, 1.45);
}
function lMulti(x, z, y0) {
  const st = ['range', 'power', 'speed', 'def'];
  for (let i = 0; i < 4; i++) {
    place(x, y0, z, i * Math.PI / 2); stackTower(0, 0.5, 2.5, 0.66);
    LBY(0.9, 0.06, 0.55, 0, 0, 0.95, COLOR.frame); for (const s of [-1, 1]) { ROD([s * 0.25, 2.3, 0.62], [s * 0.42, 1.35, 0.8], 0.006, 0x111111, 4); handle(s * 0.42, 1.3, 0.82); }
    labelAt('4スタック マルチステーション', 0, 2.66, 0.72, 0.95, 1);
    trainSpot('4スタック マルチステーション', st[i], 0, 1.75);
  }
  place(x, y0, z, 0); LBY(0.42, 2.7, 0.42, 0, 0, 0, COLOR.frame); LB(1.7, 0.12, 1.7, 0, 2.72, 0, COLOR.frame); LB(1.72, 0.04, 1.72, 0, 2.62, 0, COLOR.accent);
  footprint(-0.95, 0.95, -0.95, 0.95, 2.8);
}
function lWidePull(x, z, ry, y0, name = 'ワイドプルダウン・リア') {
  place(x, y0, z, ry); LBY(1.8, 0.08, 1.8, 0, 0, 0, COLOR.frame);
  for (const s of [-1, 1]) {
    LBY(0.12, 2.7, 0.12, s * 0.85, 0, -0.6, COLOR.frame); ROD([s * 0.85, 2.6, -0.6], [s * 0.72, 2.15, 0.45], 0.05, COLOR.frame2);
    ROD([s * 0.72, 2.15, 0.45], [s * 0.95, 1.9, 0.52], 0.03, COLOR.frame2); handle(s * 0.98, 1.84, 0.54); horn(s * 0.95, 1.25, -0.72, s, 3);
  }
  LB(1.82, 0.12, 0.12, 0, 2.7, -0.6, COLOR.frame); LB(1.4, 0.05, 0.02, 0, 2.5, -0.53, COLOR.accent);
  LBY(0.1, 0.5, 0.1, 0, 0, 0.35, COLOR.frame2); pad(0.48, 0.1, 0.44, 0, 0.52, 0.35); pad(0.55, 0.14, 0.14, 0, 0.86, 0.22);
  labelAt(name, 0, 2.98, -0.53, 1.0, 1); labelAt(name, 0, 2.98, -0.67, 1.0, -1);
  footprint(-0.95, 0.95, -0.9, 0.9, 2.8); trainSpot(name, 'range', 0, 1.55);
}
function lCurlStation(x, z, y0) {
  place(x, y0, z, 0); LBY(1.7, 0.06, 0.6, 0, 0, -0.4, COLOR.frame);
  for (const s of [-1, 1]) LBY(0.08, 1.45, 0.08, s * 0.75, 0, -0.4, COLOR.frame);
  for (let k = 0; k < 4; k++) { HCYL(0.016, 1.3, 0, 0.45 + k * 0.28, -0.32, COLOR.chrome, 'x', 6); for (const s of [-1, 1]) HCYL(0.12, 0.05, s * 0.55, 0.45 + k * 0.28, -0.32, COLOR.plate, 'x', 14); }
  LBY(0.5, 0.05, 0.5, 0, 0, 0.45, COLOR.frame); LBY(0.08, 0.9, 0.08, 0, 0, 0.45, COLOR.frame2); pad(0.5, 0.1, 0.3, 0, 0.95, 0.42, 0.7);
  labelAt('スタンディングアームカール', 0, 1.65, -0.35, 0.85, 1); labelAt('スタンディングアームカール', 0, 1.65, -0.45, 0.85, -1);
  footprint(-0.85, 0.85, -0.7, -0.1, 1.5); footprint(-0.25, 0.25, 0.2, 0.7, 1.0); trainSpot('スタンディングアームカール', 'power', 0, 1.15);
}
function lBulgarian(x, z, ry, y0) {
  place(x, y0, z, ry); LBY(0.6, 0.05, 0.8, 0, 0, -0.3, COLOR.frame); LBY(0.08, 0.55, 0.08, 0, 0, -0.45, COLOR.frame2); HCYL(0.09, 0.42, 0, 0.6, -0.45, COLOR.pad);
  footprint(-0.3, 0.3, -0.7, 0.1, 0.7, 'bench'); trainSpot('ブルガリアンスクワット', 'speed', 0, 0.75);
}
function lSeat(x, z, y0) { place(x, y0, z, 0); LBY(0.45, 0.45, 0.45, 0, 0, 0, COLOR.frame2); pad(0.45, 0.08, 0.45, 0, 0.47, 0); footprint(-0.23, 0.23, -0.23, 0.23, 0.52, 'bench'); }
// ベルトが動くトレッドミル(ベルトの上に乗れる。後ろへ流される)
function lTreadmill(x, z, y0) {
  place(x, y0, z, 0);
  LBY(0.85, 0.24, 2.1, 0, 0, 0, COLOR.frame); LBY(0.64, 0.02, 1.85, 0, 0.24, 0.05, 0x0b0b0d);
  for (const s of [-1, 1]) ROD([s * 0.38, 0.22, -0.85], [s * 0.38, 1.38, -1.0], 0.032, COLOR.frame2);
  LB(0.85, 0.38, 0.12, 0, 1.43, -1.0, COLOR.frame); { const [sx, sy, sz] = W(0, 1.45, -0.93); quad('lScreen', sx, sy, sz, Math.sin(O.ry), Math.cos(O.ry), 0.62 * K, 0.3 * K, null); }
  for (const s of [-1, 1]) ROD([s * 0.4, 1.15, -0.95], [s * 0.4, 1.15, -0.45], 0.022, COLOR.chrome);
  // 当たり判定:ベルト(上に乗れる高さ)と、前の操作盤
  const zA = z - 1.05 * K, zB = z + 1.05 * K;
  VOL(x - 0.425 * K, x + 0.425 * K, zA, zB, y0, y0 + 0.5, 'belt'); radarAdd(x - 0.85, x + 0.85, zA, zB, y0);
  VOL(x - 0.45 * K, x + 0.45 * K, zA - 0.3, zA + 0.5, y0, y0 + 3.0, 'machine');
  L_BELTS.push({ x0: x - 0.32 * K + LX, x1: x + 0.32 * K + LX, z0: zA + 0.4, z1: zB, y: y0 + 0.5, dz: 3.4 });
  trainSpot('トレッドミル', 'regen', 0, 1.7, 0x9dffb0);
}
// 縦にすべる扉(エレベーター・リフトの戸)。open は外から 0〜1 で動かす
function slideLeaf(x0, x1, z, y0, h, col = 0xb8bec7) { const g = new THREE.BoxGeometry(x1 - x0 - 0.02, h, 0.12); const m = new THREE.Mesh(g, toon(col)); m.position.set((x0 + x1) / 2, y0 + h / 2, z); const s = new THREE.Mesh(new THREE.BoxGeometry(0.04, h - 0.6, 0.14), new THREE.MeshBasicMaterial({ color: 0x6a7078 })); s.position.x = (x1 - x0) / 2 - 0.25 * Math.sign(x1 - x0); m.add(s); scene.add(m); return m; }

// =====================================================================
//  建物を作る
// =====================================================================
{
  const full = { x0: 0, x1: LW, z0: 0, z1: LD };
  const E = { x0: L_ELV.x0, x1: L_ELV.x1, z0: L_ELV.z0, z1: L_ELV.z1 }, F = { x0: L_FRT.x0, x1: L_FRT.x1, z0: L_FRT.z0, z1: L_FRT.z1 };
  // ----- 床と天井 -----
  for (const r of subRects(full, [holeOf(L_SA1), holeOf(L_SA2), holeOf(L_SS), E, F])) {
    floorT('lConc', r.x0, r.z0, r.x1, r.z1, LY1 + 0.002, 4);
    VOL(r.x0, r.x1, r.z0, r.z1, LY1 - 0.5, LY1, 'deck'); BX(r.x0, r.x1, LY1 - 0.5, LY1 - 0.01, r.z0, r.z1, 0x101114);
    floorT('lCeil', r.x0, r.z0, r.x1, r.z1, LC2 - 0.01, 6);
  }
  for (const r of subRects(full, [holeOf(L_SB1), holeOf(L_SB2), E, F])) {
    floorT('lRub', r.x0, r.z0, r.x1, r.z1, LY2 + 0.002, 2.5);
    VOL(r.x0, r.x1, r.z0, r.z1, LY2 - 0.5, LY2, 'deck'); BX(r.x0, r.x1, LY2 - 0.5, LY2 - 0.01, r.z0, r.z1, 0x101114);
    floorT('lCeil', r.x0, r.z0, r.x1, r.z1, LC3 - 0.01, 6);
  }
  floorT('lRub', 0, 0, LW, LD, LY3 + 0.002, 2.5);
  floorT('lCeil', 0, 0, LW, LD, LC1 - 0.01, 6); BX(-0.4, LW + 0.4, LC1, LC1 + 0.6, -0.4, LD + 0.4, 0x2a2b30); VOL(-1, LW + 1, -1, LD + 1, LC1, LC1 + 0.6, 'ceil');
  // 外の地面(念のため)
  floorT('lConc', -60, -60, LW + 60, 0, LY1 - 0.02, 8); floorT('lConc', -60, LD, LW + 60, LD + 60, LY1 - 0.02, 8);
  // ----- 外壁(地下3階から地下1階の天井まで) -----
  wallX(0, 0, LW, LY3, LY1, [], 0.5); wallX(0, 0, LW, LY1, LC1, [[45, 51, 4.4]], 0.5); wallX(LD, 0, LW, LY3, LC1, [], 0.5); wallZ(0, 0, LD, LY3, LC1, [], 0.5); wallZ(LW, 0, LD, LY3, LC1, [], 0.5);
  concWalls(LY2, LC2); concWalls(LY3, LC3);
  // ----- エレベーターの昇降路(全部の階で壁。南に扉) -----
  for (const fy of [LY1, LY2, LY3]) {
    const top = fy === LY1 ? LC1 : fy === LY2 ? LC2 + 0.5 : LC3 + 0.5;
    const SC = 0x3a3d44;
    wallX(E.z0, E.x0, E.x1, fy, top, [], 0.35, SC); wallZ(E.x0, E.z0, E.z1, fy, top, [], 0.35, SC); wallZ(E.x1, E.z0, E.z1, fy, top, [], 0.35, SC);
    wallX(E.z1, E.x0, E.x1, fy, top, [[L_ELV.dx0, L_ELV.dx1, L_ELV.dh]], 0.35, SC);
    for (const x of [E.x0 + 0.05, E.x1 - 0.05]) BX(x - 0.08, x + 0.08, fy, top, E.z1 + 0.15, E.z1 + 0.25, STEEL);
    BX(L_ELV.dx0 - 0.35, L_ELV.dx0 - 0.15, fy, fy + L_ELV.dh, E.z1 + 0.12, E.z1 + 0.28, STEEL); BX(L_ELV.dx1 + 0.15, L_ELV.dx1 + 0.35, fy, fy + L_ELV.dh, E.z1 + 0.12, E.z1 + 0.28, STEEL);
    BX(L_ELV.dx0 - 0.35, L_ELV.dx1 + 0.35, fy + L_ELV.dh - 0.05, fy + L_ELV.dh + 0.02, E.z1 + 0.28, E.z1 + 0.32, GLOWC, 'glow');
    quad('lMirrorS', (E.x0 + E.x1) / 2, fy + L_ELV.dh + 3.2, E.z1 + 0.19, 0, 1, E.x1 - E.x0 - 0.6, 2.2, null);
    BX(L_ELV.dx0 - 0.25, L_ELV.dx1 + 0.25, fy + L_ELV.dh, fy + L_ELV.dh + 0.35, E.z1 + 0.15, E.z1 + 0.3, 0x2a2c31);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.06), new THREE.MeshBasicMaterial({ color: 0x33363c })); lamp.position.set((E.x0 + E.x1) / 2, fy + L_ELV.dh + 0.9, E.z1 + 0.22); scene.add(lamp); L_E.lamps.push({ m: lamp, y: fy });
    lSign('ELEVATOR', 3.0, (E.x0 + E.x1) / 2, fy + L_ELV.dh + 1.8, E.z1 + 0.22, 0, 1);
    const leafs = [slideLeaf(L_ELV.dx0, (L_ELV.dx0 + L_ELV.dx1) / 2, E.z1 + 0.05, fy, L_ELV.dh), slideLeaf((L_ELV.dx0 + L_ELV.dx1) / 2, L_ELV.dx1, E.z1 + 0.05, fy, L_ELV.dh)];
    L_E.leaves.push({ y: fy, l: leafs[0], r: leafs[1], x0: leafs[0].position.x, x1: leafs[1].position.x });
    const fi = [LY1, LY2, LY3].indexOf(fy);
    addVol(L_ELV.dx0, L_ELV.dx1, E.z1 - 0.2, E.z1 + 0.2, () => (L_E.open[fi] > 0.75 ? -99 : fy + L_ELV.dh), fy, 'sdoor');
    // 呼びボタン
    BX(L_ELV.dx1 + 0.5, L_ELV.dx1 + 0.8, fy + 1.9, fy + 2.5, E.z1 + 0.15, E.z1 + 0.22, 0x2a2c31); BX(L_ELV.dx1 + 0.58, L_ELV.dx1 + 0.72, fy + 2.05, fy + 2.2, E.z1 + 0.22, E.z1 + 0.25, GLOWC, 'glow');
  }
  // かご(箱):床・壁・天井・手すり。動かすのは update で
  {
    const car = new THREE.Group(), w = E.x1 - E.x0 - 0.7, d = E.z1 - E.z0 - 0.7, cx = (E.x0 + E.x1) / 2, cz = (E.z0 + E.z1) / 2;
    const add = (gw, gh, gd, x, y, z, col, basic) => { const m = new THREE.Mesh(new THREE.BoxGeometry(gw, gh, gd), basic ? new THREE.MeshBasicMaterial({ color: col }) : toon(col)); m.position.set(x, y, z); car.add(m); };
    add(w, 0.3, d, 0, -0.15, 0, 0x2c2e33); add(w - 0.4, 0.02, d - 0.4, 0, 0.01, 0, 0x55585e);
    add(w, 4.6, 0.12, 0, 2.3, -d / 2, 0xaab0b8); add(0.12, 4.6, d, -w / 2, 2.3, 0, STEEL); add(0.12, 4.6, d, w / 2, 2.3, 0, STEEL);
    add(w, 0.2, d, 0, 4.7, 0, 0x2c2e33); add(w - 1.2, 0.05, d - 1.4, 0, 4.58, 0, GLOWC, true);
    add(w - 0.6, 0.08, 0.08, 0, 1.6, -d / 2 + 0.2, 0x1a1b1e); add(0.08, 0.08, d - 0.6, -w / 2 + 0.2, 1.6, 0, 0x1a1b1e); add(0.08, 0.08, d - 0.6, w / 2 - 0.2, 1.6, 0, 0x1a1b1e);
    const mir = new THREE.Mesh(new THREE.PlaneGeometry(w - 1.0, 3.0), new THREE.MeshBasicMaterial({ map: MIRROR_T })); mir.position.set(0, 2.5, -d / 2 + 0.07); car.add(mir);
    add(0.5, 1.0, 0.06, w / 2 - 0.5, 2.0, d / 2 - 0.1, 0x111114); add(0.25, 0.08, 0.02, w / 2 - 0.5, 2.3, d / 2 - 0.06, GLOWC, true);
    for (const s of [-1, 1]) add(0.06, 30, 0.06, s * 0.6, 4.8 + 15, -d / 2 + 0.5, 0x444850);   // ワイヤー
    car.position.set(cx, LY1, cz); scene.add(car); L_E.car = car;
    addVol(E.x0 + 0.18, E.x1 - 0.18, E.z0 + 0.18, E.z1 - 0.18, () => L_E.y, LY3 - 3, 'elv');
    radarAdd(E.x0, E.x1, E.z0, E.z1, LY1); radarAdd(E.x0, E.x1, E.z0, E.z1, LY2); radarAdd(E.x0, E.x1, E.z0, E.z1, LY3);
    BX(E.x0, E.x1, LY3 - 3, LY3 - 0.01, E.z0, E.z1, 0x101114);
  }
  // ----- 荷物用リフト(地下3階の機械室 ⇄ 地下1階のカフェ裏)。動く床 -----
  {
    const pg = new THREE.Group(), w = F.x1 - F.x0 - 0.1, d = F.z1 - F.z0 - 0.1;
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, d), toon(0x3a3d44)); p1.position.y = -0.15; pg.add(p1);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: HAZARD_T })); p2.rotation.x = -Math.PI / 2; p2.position.y = 0.012; pg.add(p2);
    const p3 = new THREE.Mesh(new THREE.BoxGeometry(w - 1.2, 0.04, d - 1.2), toon(0x2a2c31)); p3.position.y = 0.03; pg.add(p3);
    for (const [x, z] of [[-w / 2 + 0.1, -d / 2 + 0.1], [w / 2 - 0.1, -d / 2 + 0.1], [-w / 2 + 0.1, d / 2 - 0.1], [w / 2 - 0.1, d / 2 - 0.1]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.4, 0.12), toon(0xffd21f)); r.position.set(x, 0.7, z); pg.add(r); }
    pg.position.set((F.x0 + F.x1) / 2, LY3, (F.z0 + F.z1) / 2); scene.add(pg); L_F.plat = pg;
    addVol(F.x0 + 0.05, F.x1 - 0.05, F.z0 + 0.05, F.z1 - 0.05, () => L_F.y, LY3 - 2, 'lift');
    BX(F.x0, F.x1, LY3 - 2, LY3 - 0.01, F.z0, F.z1, 0x101114);
    // 地下1階と地下3階:3方は手すり、東は動く柵(リフトがいる時だけ開く)
    for (const fy of [LY1, LY3]) {
      BX(F.x0, F.x1, fy, fy + 1.4, F.z0 - 0.12, F.z0, 0xffd21f); VOL(F.x0, F.x1, F.z0 - 0.2, F.z0, fy, fy + 1.6, 'rail');
      BX(F.x0, F.x1, fy, fy + 1.4, F.z1, F.z1 + 0.12, 0xffd21f); VOL(F.x0, F.x1, F.z1, F.z1 + 0.2, fy, fy + 1.6, 'rail');
      BX(F.x0 - 0.12, F.x0, fy, fy + 1.4, F.z0, F.z1, 0xffd21f); VOL(F.x0 - 0.2, F.x0, F.z0, F.z1, fy, fy + 1.6, 'rail');
      const gate = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, F.z1 - F.z0), new THREE.MeshBasicMaterial({ map: HAZARD_T })); gate.position.set(F.x1 + 0.1, fy + 0.75, (F.z0 + F.z1) / 2); scene.add(gate);
      L_F['gate' + fy] = gate;
      addVol(F.x1 + 0.02, F.x1 + 0.22, F.z0, F.z1, () => (L_F.open[fy] > 0.7 ? -99 : fy + 1.6), fy, 'sdoor');
      lSign('FREIGHT LIFT', 3.0, F.x1 + 0.3, fy + 3.2, (F.z0 + F.z1) / 2, 1, 0);
      radarAdd(F.x0, F.x1, F.z0, F.z1, fy);
    }
  }

  // ===================== 地下1階 =====================
  const Y = LY1;
  // 床(場所ごとに貼りかえ)
  floorT('lStone', 0, 54, LW, LD, Y + 0.012, 6);           // 商業ビルの通路
  floorT('lMetal', 42, 46, 54, 54, Y + 0.013, 2);          // 入口トンネル
  floorT('lWal', 0, 36, 34, 54, Y + 0.012, 4);             // スムージーバー(こげ茶の床)
  floorT('lWal', 62, 36, 93, 54, Y + 0.012, 4);            // ショップ
  floorT('lRub', 0, 0, 26, 36, Y + 0.012, 2.5);           // パーソナルスタジオ
  floorT('lRub', 70, 0, 93, 36, Y + 0.012, 2.5);           // 有酸素
  floorT('lMetal', 93, 30, 96, 54, Y + 0.012, 2);          // 隠し通路
  BX(47.8, 48.2, Y + 0.013, Y + 0.035, 46, 54, GLOWC, 'glow');   // トンネルの床の光の線
  // ----- 商業ビルの通路(南) -----
  for (let x = 2; x < LW - 6; x += 12) {   // 向かいの店のショーウインドー
    BX(x, x + 10, Y, Y + 6, LD - 0.6, LD - 0.26, 0x1a1b1e); BX(x + 0.4, x + 9.6, Y + 0.5, Y + 5.4, LD - 0.62, LD - 0.58, [0xb8a890, 0xa0aab8, 0xb39ea6, 0xa4b2a2][(x / 12) % 4 | 0], 'glow');
    BX(x + 1, x + 9, Y + 6.3, Y + 7.1, LD - 0.65, LD - 0.55, 0x0b0c0e);
    for (let k = 0; k < 3; k++) mannequin(x + 2.5 + k * 2.5, LD - 1.6, Y, 0, [0x111214, 0xe8e6e0, 0x5d6066][k]);
  }
  for (const x of [14, 38, 58, 82]) { BX(x - 2.2, x + 2.2, Y, Y + 1.1, 58.2, 59.4, 0x2a2b2e); BX(x - 2.2, x + 2.2, Y + 1.1, Y + 1.25, 58.2, 59.4, L_OAK); VOL(x - 2.2, x + 2.2, 58.2, 59.4, Y, Y + 1.25); }   // ベンチ
  for (const x of [26, 70]) plant(x, 59, Y, 1.2);
  for (let x = 6; x < LW; x += 12) lLine(x, x + 8, 59, LC1 - 0.6);
  lSign('B1F  MALL', 4.5, 8, 5.8, LD - 0.65, 0, -1);
  // ----- 正面の壁(通路側)。カフェは通路に開いている -----
  wallX(54, 0, LW, Y, LC1, [[4, 32, 4.6], [42, 54, 6.0], [62, 68, 4.6], [68, 72, 4.4], [72, 93, 4.6], [93, 96, 4.6]], 0.4, 0x1a1b1e);
  for (const [a, b] of [[62, 68], [72, 93]]) { BX(a, b, Y, Y + 4.6, 53.95, 54.05, 0xbfe6ff, 'glassWall'); VOL(a, b, 53.8, 54.2, Y, Y + 4.6); radarAdd(a, b, 53.8, 54.2, Y); }
  BX(93, 96, Y, Y + 4.6, 53.8, 54.2, 0x1a1b1e); VOL(93, 96, 53.8, 54.2, Y, Y + 4.6); radarAdd(93, 96, 53.8, 54.2, Y);
  // 売店の正面もガラスにして、通路からの入口は開かない自動ドア(中のジムからだけ入れる)
  for (const [a, b] of [[4, 16], [20, 32]]) { BX(a, b, Y, Y + 4.6, 53.95, 54.05, 0xbfe6ff, 'glassWall'); VOL(a, b, 53.8, 54.2, Y, Y + 4.6); radarAdd(a, b, 53.8, 54.2, Y); }
  for (let x = 4; x <= 32; x += 4) if (x !== 16 && x !== 20) BX(x - 0.06, x + 0.06, Y, Y + 4.6, 53.9, 54.1, 0x16171a);
  BX(4, 32, Y + 4.5, Y + 4.6, 53.85, 54.15, 0x16171a);
  for (let x = 62; x <= 93; x += 3.1) BX(x - 0.06, x + 0.06, Y, Y + 4.6, 53.9, 54.1, 0x16171a);
  autoDoorX(54, 16, 20, Y); autoDoorX(54, 68, 72, Y);
  quad('lLogo', 48, 8.0, 54.25, 0, 1, 10, 2.5, null);
  lSign('SMOOTHIE BAR', 6, 18, 5.6, 54.25, 0, 1); lSign('APPAREL SHOP', 6, 78, 5.6, 54.25, 0, 1);
  // ----- 入口:宇宙船のような光のトンネル(八角形の枠が並ぶ) -----
  wallZ(42, 46, 54, Y, LC1, [], 0.35, 0x1a1b1e); wallZ(54, 46, 54, Y, LC1, [], 0.35, 0x1a1b1e);
  {
    const cx = 48, a = 5.2, cy = Y + a, s = 2 * a * Math.tan(Math.PI / 8), L = 8, cz = 50;
    for (let k = 1; k < 8; k++) { const ang = k * Math.PI / 4; zBox(cx + Math.sin(ang) * (a + 0.12), cy - Math.cos(ang) * (a + 0.12), cz, s + 0.1, 0.2, L, ang, 0x2a2d33); }   // 八角形の筒
    for (let z = 46.6; z < 54; z += 1.45) for (let k = 1; k < 8; k++) {
      const ang = k * Math.PI / 4;
      zBox(cx + Math.sin(ang) * a, cy - Math.cos(ang) * a, z, s + 0.35, 0.45, 0.32, ang, 0xd9dde3);
      zBox(cx + Math.sin(ang) * (a - 0.24), cy - Math.cos(ang) * (a - 0.24), z, s * 0.85, 0.05, 0.12, ang, GLOWC, 'glow');
    }
    VOL(42, 44.4, 46, 54, Y, Y + 8); VOL(51.6, 54, 46, 54, Y, Y + 8);
    radarAdd(42, 44.4, 46, 54, Y); radarAdd(51.6, 54, 46, 54, Y);
  }
  // ----- 受付ホール(トンネルの奥) -----
  floorT('lConc', 34, 36, 62, 46, Y + 0.013, 3);
  BX(35.5, 41, Y, Y + 2.2, 36.6, 39.6, WHITE); BX(35.4, 41.1, Y + 2.2, Y + 2.3, 36.5, 39.7, 0xf8f8f6); BX(35.5, 41, Y + 0.2, Y + 0.3, 39.62, 39.66, GLOWC, 'glow');
  VOL(35.5, 41, 36.6, 39.6, Y, Y + 2.3); radarAdd(35.5, 41, 36.6, 39.6, Y);
  BX(36.5, 37.5, Y + 2.3, Y + 2.9, 37.6, 37.75, 0x111114); BX(38.5, 39.6, Y + 2.3, Y + 2.35, 38, 38.8, 0x1a1b1e);   // 受付のモニター
  lSign('RECEPTION', 4.0, 38.25, 4.6, 39.75, 0, 1);
  quad('lLogo', 34.27, 7.6, 41, 1, 0, 8, 2.0, null);
  for (const x of [43, 46.5, 49.5, 53]) { BX(x - 0.25, x + 0.25, Y, Y + 2.0, 44.4, 45.6, STEEL); BX(x - 0.27, x + 0.27, Y + 1.9, Y + 2.02, 44.4, 45.6, GLOWC, 'glow'); VOL(x - 0.25, x + 0.25, 44.4, 45.6, Y, Y + 2.0); }   // ゲート
  for (const x of [44.7, 51.3]) BX(x - 0.6, x + 0.6, Y + 1.0, Y + 1.8, 44.95, 45.05, 0xbfe6ff, 'glassWall');
  haloSign(48, 40, Y + 7.2, 3.6, LC1);
  lLine(36, 60, 37, LC1 - 0.5); lLine(36, 60, 44, LC1 - 0.5);
  // 受付ホールの左右の壁(カフェ側・ショップ側)
  wallZ(34, 36, 54, Y, LC1, [[40, 44.6, 4.4]], 0.35, 0x2a2b2e); wallZ(62, 36, 54, Y, LC1, [[40, 44.6, 4.4]], 0.35, 0x2a2b2e);
  // トンネルの横のすき間:レンタルシューズの壁(西)と新作の展示(東)
  quad('lShoe', 34.26, 3.0, 50, 1, 0, 6, 3, null); lSign('RENTAL WEAR & SHOES', 5.5, 34.26, 5.4, 50, 1, 0);
  BX(34.2, 35.4, Y, Y + 1.2, 47, 53, 0x1a1b1e); VOL(34.2, 35.4, 47, 53, Y, Y + 1.2);
  mannequin(58, 50, Y, 0, 0x111214); mannequin(60, 48, Y, 0, 0xe8e6e0); lSign('NEW ARRIVAL', 3.2, 61.74, 5.0, 50, -1, 0);
  // ----- スムージーバー(西)。通路に開いていて、会員でなくても入れる -----
  wallX(36, 0, 34, Y, LC1, [], 0.35, 0x2a2b2e);   // カウンターの裏は壁(通り道なし)
  wallZ(8, 36, 46, Y, LC1, [[37, 39.6, 3.6]], 0.3, 0x2a2b2e); wallX(46, 0, 8, Y, LC1, [], 0.3, 0x2a2b2e);   // カフェ裏(リフトが着く)
  lSign('STAFF ONLY', 2.2, 8.18, 4.2, 38.3, 1, 0); lDoor('x', 8, 37, 39.6, Y, 3.6, 0x3a3c41, 1);
  BX(9, 27, Y, Y + 2.2, 39, 40.4, WAL); BX(8.9, 27.1, Y + 2.2, Y + 2.32, 38.9, 40.5, 0xf2f2ef); VOL(9, 27, 39, 40.4, Y, Y + 2.32); radarAdd(9, 27, 39, 40.4, Y);
  BX(8.4, 27.6, Y, Y + 2.0, 36.2, 37.4, 0x2a2b2e); BX(8.3, 27.7, Y + 2.0, Y + 2.08, 36.2, 37.5, 0xf2f2ef); VOL(8.4, 27.6, 36.2, 37.4, Y, Y + 2.0);   // 奥のカウンター
  for (let x = 10; x < 27; x += 2.4) { cyl('gym', 0.22, 0.25, 0.7, x, Y + 2.35, 36.8, [0x9ad8ff, 0xffd2a0, 0xb6f03c][(x | 0) % 3], 10); cyl('gym', 0.3, 0.3, 0.25, x, Y + 2.12, 36.8, 0x1a1b1e, 10); }   // ミキサー
  // 飲み物の冷蔵ケース2台(中にボトルが並んで見える)
  for (const fx0 of [27.8, 30.3]) { const fx1 = fx0 + 2.3;
    BX(fx0, fx1, Y, Y + 4.2, 36.2, 36.4, 0x1a1b1e); BX(fx0, fx0 + 0.12, Y, Y + 4.2, 36.2, 37.7, 0x1a1b1e); BX(fx1 - 0.12, fx1, Y, Y + 4.2, 36.2, 37.7, 0x1a1b1e); BX(fx0, fx1, Y, Y + 0.35, 36.2, 37.7, 0x1a1b1e); BX(fx0, fx1, Y + 3.8, Y + 4.2, 36.2, 37.7, 0x1a1b1e);
    BX(fx0 + 0.12, fx1 - 0.12, Y + 0.35, Y + 3.8, 36.4, 36.45, 0xeef6ff, 'glow');
    for (const y of [0.35, 1.2, 2.05, 2.9]) { BX(fx0 + 0.12, fx1 - 0.12, Y + y, Y + y + 0.04, 36.4, 37.6, 0xc9cfd8); for (let x = fx0 + 0.35; x < fx1 - 0.2; x += 0.32) bottle(x, 37.05, Y + y + 0.04, [0x9ad8ff, 0xffd2a0, 0xb6f03c, 0xffffff, 0xff9ac8][((x * 7 + y * 3) | 0) % 5], 0.62); }
    BX(fx0 + 0.12, fx1 - 0.12, Y + 0.35, Y + 3.8, 37.66, 37.7, 0xbfe6ff, 'glassWall'); VOL(fx0, fx1, 36.2, 37.7, Y, Y + 4.2); radarAdd(fx0, fx1, 36.2, 37.7, Y); }
  lSign('DRINKS', 3.0, 29.45, 4.75, 37.72, 0, 1);
  quad('lMenu', 18, 5.6, 36.2, 0, 1, 6.4, 4.8, null);
  for (let x = 11; x < 27; x += 2.6) lStool(x, 41.4, Y);
  for (const x of [11, 17, 23]) { const g = new THREE.CylinderGeometry(0.5, 0.25, 0.6, 10); g.translate(x, LC1 - 3.0, 39.7); bag('glow', colorize(g, 0xffe6bf)); BX(x - 0.02, x + 0.02, LC1 - 2.7, LC1, 39.68, 39.72, 0x111111); }
  lSofa(1, 9, 47, 49, Y, 'w'); lSofa(1, 9, 50, 52.6, Y, 'w'); roundTable(5.5, 48.5 + 1.4, Y, 0.8);
  // 写真のような白いソファ(コンクリートの台)と白い石の腰かけ、四角い鉢
  wSofa(8.6, 15.2, 51.5, 53.7, Y, 's'); wSofa(20.8, 27.4, 51.5, 53.7, Y, 's'); planterBox(28.9, 52.6, Y);
  for (const x of [10.6, 13.6, 22.6, 25.6]) pebble(x, 49.4, Y);
  // プロテイン・サプリの棚(東の壁)と、プロテインバーとシェーカーの台
  shelfUnit(32.4, 33.8, 46, 53.4, Y, [0.6, 1.6, 2.6, 3.6]);
  for (const [y, k] of [[0.6, 0], [1.6, 1], [2.6, 2], [3.6, 3]]) for (let z = 46.6; z < 53; z += 0.75) { if (k < 2) tub(33.1, z, Y + y, [0x151517, 0xf2f2ef, 0x6a6e76][((z * 3) | 0 + k) % 3], k ? 0.55 : 0.68); else if (k === 2) shaker(33.1, z, Y + y, [0x151517, 0xeeede8][((z * 2) | 0) % 2]); else bottle(33.1, z, Y + y, [0x111214, 0xc9cfd8, 0xeeede8][((z * 4) | 0) % 3], 0.6); }
  lSign('PROTEIN & SUPPLEMENTS', 5.6, 32.35, 5.6, 49.7, -1, 0);
  { const x0 = 27.2, x1 = 31.2, z0 = 43.4, z1 = 45.4; BX(x0, x1, Y, Y + 1.6, z0, z1, WAL); BX(x0 - 0.05, x1 + 0.05, Y + 1.6, Y + 1.7, z0 - 0.05, z1 + 0.05, 0xf2f2ef); VOL(x0, x1, z0, z1, Y, Y + 1.7); radarAdd(x0, x1, z0, z1, Y);
    for (let x = x0 + 0.5; x < x1 - 0.3; x += 0.7) for (const z of [z0 + 0.35, z0 + 0.65]) pBar(x, z, Y + 1.7, [0x151517, 0x8a6a44, 0xc9cfd8][((x * 3) | 0) % 3]);
    for (let x = x0 + 0.4; x < x1 - 0.2; x += 0.6) shaker(x, z1 - 0.5, Y + 1.7, [0x151517, 0xeeede8, 0x6a6e76][((x * 5) | 0) % 3]); }
  panelX(36, 8, 34, Y, LC1, 1); panelZ(34, 36, 54, Y, LC1, -1, [[40, 44.6, 4.4]]); panelZ(0, 46, 54, Y, LC1, 1);
  plant(31.5, 38.5, Y); plant(1.6, 44.8, Y, 0.9);
  lSign('LOUNGE', 3.0, 0.3, 5.0, 50, 1, 0);
  // カフェ裏(荷物用リフトの到着場所)
  for (let z = 43; z < 46; z += 1.2) { BX(1, 3, Y, Y + 1.0, z, z + 1.0, [0x8a6a44, 0x7a5c3a][(z * 10 | 0) % 2]); VOL(1, 3, z, z + 1.0, Y, Y + 1.0); }
  BX(6.6, 7.8, Y, Y + 3.0, 43.2, 45.8, 0xd9dde3); VOL(6.6, 7.8, 43.2, 45.8, Y, Y + 3.0);
  // スタッフ用スペース:在庫の棚とカップ
  shelfUnit(3.4, 6.4, 45.2, 45.9, Y, [0.6, 1.6, 2.6]); for (let x = 3.7; x < 6.2; x += 0.55) { tub(x, 45.55, Y + 0.6, 0x151517, 0.5); cyl('gym', 0.18, 0.15, 0.5, x, Y + 1.85, 45.55, 0xeeede8, 8); BX(x - 0.2, x + 0.2, Y + 2.6, Y + 3.0, 45.3, 45.8, 0x8a6a44); }
  lSign('STAFF ROOM', 2.4, 4.5, 4.6, 36.2, 0, 1);
  // ----- アパレルショップ(東) -----
  wallX(36, 62, 93, Y, LC1, [[74, 80, 4.4]], 0.35, 0x2a2b2e);
  wallZ(93, 0, 54, Y, LC1, [[L_PD.z0, L_PD.z1, 3.6]], 0.35, 0x2a2b2e);
  for (let z = 37; z < 53; z += 4) lLine(64, 85, z + 1.5, LC1 - 0.6);
  clothRack(64.5, 69.5, 46.5, Y, 1); clothRack(64.5, 69.5, 50.5, Y, 4); clothRack(72, 78, 39.5, Y, 2); clothRack(80, 84.5, 39.5, Y, 5);
  foldTable(72, 77, 45, 48, Y); foldTable(79, 84, 45, 48, Y); foldTable(73, 83, 50.5, 52.5, Y);
  mannequin(71, 42.5, Y, 0, 0x111214); mannequin(84.5, 43, Y, 0, 0x4b5240); mannequin(66, 41.5, Y, 0.4, 0xe8e6e0);
  BX(63, 69, Y, Y + 2.2, 37, 38.6, 0x1a1b1e); BX(62.9, 69.1, Y + 2.2, Y + 2.3, 36.9, 38.7, 0xf2f2ef); VOL(63, 69, 37, 38.6, Y, Y + 2.3); radarAdd(63, 69, 37, 38.6, Y);   // レジ
  BX(65, 66.2, Y + 2.3, Y + 2.8, 37.4, 38.2, 0x111114); lSign('CASHIER', 2.6, 66, 4.6, 38.75, 0, 1);
  quad('lTub', 62.26, 2.6, 49, 1, 0, 6, 3.0, null); BX(62.2, 63.2, Y, Y + 1.0, 46, 52, 0x1a1b1e); VOL(62.2, 63.2, 46, 52, Y, Y + 1.0);
  // 試着室3つ(東)。いちばん奥(南)の鏡が押し扉
  for (const z of [38, 42, 46, 50]) wallX(z, 86, 93, Y, Y + 5.0, [], 0.25, 0xe6e6e3);
  for (const [z0, z1] of [[38, 42], [42, 46], [46, 50]]) {
    BX(86, 86.08, Y + 0.4, Y + 4.6, z0 + 0.2, z0 + 1.6, [0x2a2b2e, 0x3a3b40, 0x2a2b2e][((z0 - 38) / 4) | 0]);   // カーテン(半分開いている)
    rodW([86, Y + 4.7, z0 + 0.1], [86, Y + 4.7, z1 - 0.1], 0.03, STEEL);
    BX(91.8, 92.6, Y + 1.3, Y + 1.36, z0 + 1.0, z1 - 1.0, L_OAK);   // 小さな棚
    BX(86.6, 88.0, Y, Y + 0.8, z1 - 1.2, z1 - 0.2, 0x45474c); VOL(86.6, 88.0, z1 - 1.2, z1 - 0.2, Y, Y + 0.8);   // いす
    if (z0 < 46) mirrorZ(92.8, z0 + 0.5, z1 - 0.5, Y + 0.4, Y + 4.4, -1);
  }
  lSign('FITTING ROOM', 4.0, 85.9, 5.6, 44, -1, 0);
  // 少しシックに:灰色のパネルの壁、光る文字、木の棚に靴・帽子・バッグ・ボトルの模型
  panelX(36, 62, 86, Y, LC1, 1, [[74, 80, 4.4]]); panelZ(62, 36, 54, Y, LC1, 1, [[40, 44.6, 4.4]]);
  quad('lGlogo', 62.35, 7.0, 49.5, 1, 0, 8, 3.0, null);
  shelfUnit(80.4, 85.8, 36.2, 37.4, Y, [0.6, 1.5, 2.4, 3.3, 4.2]);
  [0.6, 1.5, 2.4, 3.3].forEach((y, r) => { for (let x = 81.0; x < 85.4; x += 1.15) shoe(x, 36.85, Y + y, [0x111214, 0xeeede8, 0x6a6e76, 0xb8ab94][(r + ((x * 2) | 0)) % 4]); });
  for (let x = 81.2; x < 85.6; x += 0.9) cap(x, 36.7, Y + 4.2, [0x111214, 0xeeede8, 0x4b5240][((x * 3) | 0) % 3]);
  lSign('SHOES', 2.4, 83.1, 6.0, 36.25, 0, 1);
  shelfUnit(69.8, 74, 36.2, 37.4, Y, [0.6, 1.7, 2.8, 3.9]);
  for (let x = 70.4; x < 73.6; x += 1.0) { toteBag(x, 36.8, Y + 0.6, [0x111214, 0xe8e6e0, 0x8d8e8c][((x * 2) | 0) % 3]); cap(x, 36.75, Y + 1.7, [0x111214, 0xeeede8][((x * 3) | 0) % 2]); }
  for (let x = 70.3; x < 73.7; x += 0.55) { shaker(x, 36.8, Y + 2.8, [0x151517, 0xeeede8][((x * 4) | 0) % 2]); bottle(x, 36.8, Y + 3.9, [0x111214, 0xc9cfd8][((x * 4) | 0) % 2], 0.55); }
  lSign('ACCESSORIES', 3.2, 71.9, 6.0, 36.25, 0, 1);
  pebble(88.5, 52, Y); planterBox(91.6, 52.4, Y, 0.85);
  {   // 押し扉(鏡に見える板)。押すと北へすべって開く
    const mm = new THREE.MeshBasicMaterial({ map: MIRROR_T }), dk = toon(0x2a2b2e), g = new THREE.BoxGeometry(0.16, 3.6, L_PD.z1 - L_PD.z0), m = new THREE.Mesh(g, [mm, mm, dk, dk, dk, dk]);
    m.position.set(L_PD.x, Y + 1.8, (L_PD.z0 + L_PD.z1) / 2); scene.add(m); L_PD.m = m; L_PD.z = m.position.z;
    addVol(L_PD.x - 0.12, L_PD.x + 0.12, L_PD.z0, L_PD.z1, () => (L_PD.k > 0.6 ? -99 : Y + 3.6), Y, 'sdoor');
  }
  // 隠し通路(東の壁ぞい)→隠し階段で地下2階の在庫倉庫へ
  for (let z = 34; z < 53; z += 6) BX(95.4, 95.7, Y + 3.6, Y + 3.7, z, z + 2.5, 0xffe6bf, 'glow');
  for (const z of [32, 36, 40]) { BX(93.25, 94.0, Y, Y + 1.2, z, z + 1.4, 0x5a4a30); VOL(93.25, 94.0, z, z + 1.4, Y, Y + 1.2); }
  stairs(L_SS);
  // ----- 西:パーソナルスタジオ(前のロッカー・シャワーの場所。新しいロッカー・シャワーはエレベーターの奥へ移した) -----
  wallZ(26, 0, 36, Y, LC1, [[24, 28.4, 4.2]], 0.35, 0x2a2b2e);
  wallX(18, 0, 26, Y, LC1, [[18, 22, 3.6]], 0.3, 0x2a2b2e);
  lSign('PERSONAL STUDIO', 4.6, 26.2, 5.2, 26.2, 1, 0); lSign('PERSONAL STUDIO', 4.0, 20, 4.4, 18.18, 0, 1);
  panelX(36, 0, 26, Y, LC1, -1, [[26, 32, 4.4]]);
  mirrorZ(0, 19, 34, Y + 0.3, Y + 5.6, 1); mirrorX(0, 1, 24, Y + 0.3, Y + 5.6, 1);
  adjBench(7, 26, Y, 0); adjBench(12, 26, Y, 1); adjBench(17, 26, Y, 0);
  dumbbellRack(3, 18, 33.4, Y);
  BX(21.4, 25.6, Y, Y + 4.0, 34.6, 35.75, 0xe6e6e3); quad('lCloth', 23.5, Y + 2.8, 34.58, 0, -1, 4.0, 1.6, null); quad('lShoe', 23.5, Y + 1.1, 34.58, 0, -1, 4.0, 1.4, null); VOL(21.4, 25.6, 34.6, 35.75, Y, Y + 4.0);   // レンタルウェアの棚
  powerRack(8, 6, Y);
  for (const [x, z] of [[17, 7], [21.5, 7], [17, 12.5], [21.5, 12.5]]) BX(x - 1.6, x + 1.6, Y + 0.012, Y + 0.05, z - 2.4, z + 2.4, 0x1a1b1e);   // ヨガマット
  for (let x = 14.5; x < 24; x += 1.4) { cyl('gym', 0.36, 0.36, 0.55, x, Y + 0.4, 16.6, 0x151517, 10); rodW([x - 0.2, Y + 0.7, 16.6], [x + 0.2, Y + 0.7, 16.6], 0.06, 0x151517); }   // ケトルベル
  VOL(14, 24.2, 16.2, 17.0, Y, Y + 0.9);
  for (const z of [6, 27]) lLine(2, 24, z, LC1 - 0.6);

  // ----- エレベーターの奥:ラウンジ(写真1:灰色のパネルの壁、こげ茶の床、白いソファ、白い石の腰かけ、光る文字) -----
  floorT('lWal', 26.2, 0.2, 70, 13, Y + 0.013, 4);
  panelX(0, 26.2, 70, Y, LC1, 1, [[45, 51, 4.4]]); panelZ(26, 0, 13, Y, LC1, 1);
  quad('lGlogo', 48, 7.2, 0.5, 0, 1, 10, 3.75, null);
  BX(45, 51, Y + 4.4, Y + 4.55, 0.25, 0.4, GLOWC, 'glow');
  lSign('LOCKER ROOM', 3.4, 48, 5.0, 0.48, 0, 1);
  wSofa(27, 35, 0.4, 2.7, Y, 'n'); planterBox(36.3, 1.5, Y); wSofa(37.6, 44.2, 0.4, 2.7, Y, 'n');
  wSofa(51.8, 58.4, 0.4, 2.7, Y, 'n'); planterBox(59.7, 1.5, Y); wSofa(61, 69.4, 0.4, 2.7, Y, 'n');
  for (const x of [29.5, 33, 40, 43]) pebble(x, 5.0, Y); for (const x of [54, 57.5, 64, 67.5]) pebble(x, 5.0, Y);
  for (let x = 30; x < 68; x += 5) cyl('glow', 0.22, 0.22, 0.02, x, LC1 - 0.03, 8.5, 0xfff3dc, 10);

  // ----- ラウンジの奥(建物の外へ少し出す):ロッカールーム → シャワー・パウダールーム・トイレ -----
  const RC = Y + 6.5, WG = 0x55575b;
  // 外の壁と天井
  wallX(-22, 23.4, 72.6, Y, RC + 0.4, [], 0.4, 0x2a2b2e); wallZ(23.6, -22, 0, Y, RC + 0.4, [], 0.4, 0x2a2b2e); wallZ(72.4, -22, 0, Y, RC + 0.4, [], 0.4, 0x2a2b2e);
  BX(23.4, 72.6, RC, RC + 0.4, -22.2, -0.2, 0xd6d6d2); VOL(23.4, 72.6, -22.2, -0.2, RC, RC + 0.4, 'ceil');
  // ロッカールームと奥の3部屋の仕切り
  wallX(-11, 23.6, 72.4, Y, RC, [[28, 31.6, 4.2], [44, 52, 4.2], [64.4, 68, 4.2]], 0.3, WG);
  wallZ(39, -22, -11, Y, RC, [], 0.3, WG); wallZ(57, -22, -11, Y, RC, [], 0.3, WG);
  // 床
  floorT('lCarp', 23.8, -10.85, 72.2, -0.2, Y + 0.012, 3);
  floorT('lDTile', 23.8, -21.8, 38.85, -11.15, Y + 0.012, 2.6); floorT('lDTile', 57.15, -21.8, 72.2, -11.15, Y + 0.012, 2.6);
  floorT('lCarp', 39.15, -21.8, 56.85, -11.15, Y + 0.012, 3);
  for (let x = 27; x < 72; x += 4.5) for (const z of [-3, -8]) cyl('glow', 0.2, 0.2, 0.02, x, RC - 0.02, z, 0xfff3dc, 10);
  // --- ロッカールーム(写真2・3:濃い灰色のロッカー、黒いカードキー) ---
  const locker = (x0, x1, z0, z1, h, faces) => {
    BX(x0, x1, Y, Y + h, z0, z1, 0x2b2c2f); BX(x0 - 0.02, x1 + 0.02, Y + h, Y + h + 0.06, z0 - 0.02, z1 + 0.02, 0x1d1e20);
    for (const f of faces) { const L = f[0] ? z1 - z0 : x1 - x0, px = f[0] > 0 ? x1 + 0.01 : f[0] < 0 ? x0 - 0.01 : (x0 + x1) / 2, pz = f[1] > 0 ? z1 + 0.01 : f[1] < 0 ? z0 - 0.01 : (z0 + z1) / 2; quad('lLockG', px, Y + h / 2, pz, f[0], f[1], L, h, [0, 0, L / 2.4, h / 2.4]); }
    VOL(x0, x1, z0, z1, Y, Y + h); radarAdd(x0, x1, z0, z1, Y);
  };
  locker(23.8, 25.3, -10.6, -0.6, 4.8, [[1, 0]]); locker(70.7, 72.2, -10.6, -0.6, 4.8, [[-1, 0]]);
  locker(31.6, 43, -10.85, -9.6, 4.8, [[0, 1]]); locker(52.4, 64.4, -10.85, -9.6, 4.8, [[0, 1]]);
  locker(30.5, 41.5, -6.3, -4.9, 4.4, [[0, 1], [0, -1]]); locker(54.5, 65.5, -6.3, -4.9, 4.4, [[0, 1], [0, -1]]);
  for (const [x0, x1] of [[31.5, 40.5], [55.5, 64.5]]) for (const z of [-3.3, -8.0]) { BX(x0, x1, Y, Y + 0.55, z - 0.35, z + 0.35, 0x1d1e20); BX(x0 - 0.05, x1 + 0.05, Y + 0.55, Y + 0.72, z - 0.42, z + 0.42, WAL); VOL(x0, x1, z - 0.4, z + 0.4, Y, Y + 0.72); }
  // 黒い枠のハンガーラック
  { const x0 = 26.5, x1 = 29.5, z = -2.0; for (const x of [x0, x1]) rodW([x, Y, z], [x, Y + 4.2, z], 0.05, 0x111214); rodW([x0, Y + 4.2, z], [x1, Y + 4.2, z], 0.05, 0x111214); rodW([x0, Y + 0.05, z], [x1, Y + 0.05, z], 0.05, 0x111214);
    for (let x = x0 + 0.5; x < x1 - 0.3; x += 0.6) { BX(x - 0.04, x + 0.04, Y + 2.4, Y + 4.0, z - 0.5, z + 0.5, [0xeeede8, 0x2b2c2f, 0x8d8e8c][((x * 5) | 0) % 3]); } VOL(x0 - 0.1, x1 + 0.1, z - 0.55, z + 0.55, Y, Y + 4.2); }
  planterBox(68.6, -1.6, Y, 0.8);
  lSign('SHOWER', 2.6, 29.8, 4.9, -10.83, 0, 1); lSign('POWDER ROOM', 3.4, 48, 4.9, -10.83, 0, 1); lSign('TOILET', 2.4, 66.2, 4.9, -10.83, 0, 1);
  // --- シャワー(西):1つずつ区切った個室。手前が着がえ、奥がシャワー(黒いカーテン) ---
  quad('lDTileW', 31.4, Y + RC / 2, -21.78, 0, 1, 15.2, RC - Y, [0, 0, 15.2 / 2.6, (RC - Y) / 2.6]);
  for (let k = 0; k <= 4; k++) { const x = 24.0 + k * 3.72; BX(x - 0.1, x + 0.1, Y, RC, -22, -15, 0x4d4f53); VOL(x - 0.1, x + 0.1, -22, -15, Y, RC); if (k > 0 && k < 4) { quad('lDTileW', x - 0.11, Y + RC / 2, -18.5, -1, 0, 7, RC - Y, [0, 0, 7 / 2.6, (RC - Y) / 2.6]); quad('lDTileW', x + 0.11, Y + RC / 2, -18.5, 1, 0, 7, RC - Y, [0, 0, 7 / 2.6, (RC - Y) / 2.6]); } }
  for (let k = 0; k < 4; k++) {
    const x0 = 24.1 + k * 3.72, x1 = x0 + 3.52, cx = (x0 + x1) / 2;
    // 入口の壁(真ん中があいている)と半分あいた黒いカーテン
    BX(x0, x0 + 0.55, Y, RC, -15.1, -14.9, 0x4d4f53); BX(x1 - 0.55, x1, Y, RC, -15.1, -14.9, 0x4d4f53); BX(x0 + 0.55, x1 - 0.55, Y + 4.6, RC, -15.1, -14.9, 0x4d4f53);
    VOL(x0, x0 + 0.55, -15.15, -14.85, Y, RC); VOL(x1 - 0.55, x1, -15.15, -14.85, Y, RC); VOL(x0 + 0.55, x1 - 0.55, -15.15, -14.85, Y + 4.6, RC);
    rodW([x0 + 0.55, Y + 4.5, -15.2], [x1 - 0.55, Y + 4.5, -15.2], 0.025, STEEL);
    for (let i = 0; i < 4; i++) BX(x1 - 0.6 - (i + 1) * 0.2, x1 - 0.6 - i * 0.2 + 0.03, Y + 0.25, Y + 4.45, -15.34 + (i % 2) * 0.08, -15.24 + (i % 2) * 0.08, 0x111113);
    // 着がえの所:小さな木のベンチとフック
    BX(x1 - 0.9, x1 - 0.1, Y, Y + 0.9, -18.0, -15.6, WAL); VOL(x1 - 0.9, x1 - 0.1, -18.0, -15.6, Y, Y + 0.9);
    for (const z of [-17.4, -16.4]) BX(x0 + 0.1, x0 + 0.25, Y + 3.3, Y + 3.45, z - 0.05, z + 0.05, STEEL);
    BX(x0 + 0.1, x0 + 0.14, Y + 2.0, Y + 3.2, -17.6, -16.9, 0xeeede8);   // 掛けたタオル
    // 奥のシャワー:段差・黒いカーテン・水栓・棚のボトル
    BX(x0, x1, Y, Y + 0.1, -22, -18.6, 0x3a3c40); floorT('lDTile', x0, -21.9, x1, -18.6, Y + 0.105, 1.3);
    rodW([x0 + 0.1, Y + 5.0, -18.6], [x1 - 0.1, Y + 5.0, -18.6], 0.03, STEEL);
    for (let i = 0; i < 7; i++) BX(x0 + 0.12 + i * 0.2, x0 + 0.35 + i * 0.2, Y + 0.4, Y + 4.95, -18.72 + (i % 2) * 0.1, -18.62 + (i % 2) * 0.1, 0x0d0d0f);
    rodW([cx, Y + 4.8, -21.95], [cx, Y + 4.8, -21.4], 0.04, STEEL); cyl('gym', 0.32, 0.26, 0.06, cx, Y + 4.74, -21.3, STEEL, 14);
    BX(cx - 0.3, cx + 0.3, Y + 2.3, Y + 2.6, -21.95, -21.82, STEEL); rodW([cx + 0.7, Y + 1.6, -21.9], [cx + 0.7, Y + 4.0, -21.9], 0.025, STEEL);
    BX(cx - 1.2, cx - 0.5, Y + 2.9, Y + 2.95, -21.95, -21.6, STEEL); [0xeeede8, 0x2b2c2f, 0x9aa0a8].forEach((c, i) => cyl('gym', 0.08, 0.08, 0.38, cx - 1.1 + i * 0.22, Y + 3.15, -21.75, c, 8));
    cyl('glow', 0.22, 0.22, 0.02, cx, RC - 0.02, -20.2, 0xfff3dc, 10); cyl('glow', 0.18, 0.18, 0.02, cx, RC - 0.02, -16.8, 0xfff3dc, 10);
  }
  // 通路:タオルの棚
  BX(23.8, 24.8, Y, Y + 3.6, -14.4, -11.6, WAL); for (let y = 0.9; y < 3.6; y += 0.9) for (let z = -14.1; z < -11.8; z += 0.7) BX(23.85, 24.75, Y + y, Y + y + 0.35, z, z + 0.55, 0xf2f2ef); VOL(23.8, 24.8, -14.4, -11.6, Y, Y + 3.6);
  // --- パウダールーム(真ん中):写真2の洗面台(白い天板、木の引き出し、下が光る、明かりつきの鏡) ---
  { const x0 = 39.8, x1 = 56.2, zw = -21.85;
    BX(x0, x1, Y + 0.75, Y + 2.0, zw, zw + 1.15, 0x5a3b26); BX(x0 + 0.2, x1 - 0.2, Y + 0.7, Y + 0.75, zw + 0.1, zw + 1.05, 0xfff3dc, 'glow');
    floorQuad('lGlowF', x0, zw, x1, zw + 1.9, Y + 0.02, null, 0xfff3dc);
    for (let x = x0 + 0.3; x < x1 - 1; x += 2.05) { BX(x, x + 1.9, Y + 0.8, Y + 1.95, zw + 1.15, zw + 1.18, 0x6b4630); BX(x + 0.55, x + 1.35, Y + 1.6, Y + 1.7, zw + 1.18, zw + 1.24, 0x7a7d80); }
    BX(x0 - 0.1, x1 + 0.1, Y + 2.0, Y + 2.22, zw, zw + 1.35, 0xf3f2ee); BX(x0, x1, Y + 2.22, Y + 3.1, zw, zw + 0.06, 0xb9b4ad);
    quad('gMirror', 48, Y + 4.4, zw + 0.08, 0, 1, 15.6, 2.4, null); BX(x0, x1, Y + 3.15, Y + 3.22, zw, zw + 0.14, 0xfff3dc, 'glow'); BX(x0, x1, Y + 5.6, Y + 5.66, zw, zw + 0.14, 0xfff3dc, 'glow');
    for (const x of [42, 46, 50, 54]) { BX(x - 0.1, x + 0.1, Y + 2.22, Y + 2.75, zw + 0.15, zw + 0.3, 0xd9dde3); BX(x - 0.06, x + 0.06, Y + 2.62, Y + 2.7, zw + 0.3, zw + 0.62, 0xd9dde3); BX(x - 0.5, x + 0.5, Y + 2.21, Y + 2.225, zw + 0.45, zw + 1.0, 0xe9e8e4); }
    for (const x of [44, 52]) { BX(x - 0.5, x + 0.5, Y + 2.22, Y + 2.3, zw + 0.3, zw + 0.9, 0x6a6b6d); BX(x - 0.35, x + 0.05, Y + 2.3, Y + 2.5, zw + 0.4, zw + 0.8, 0x8a7a68); bottle(x + 0.25, zw + 0.5, Y + 2.3, 0xeeede8, 0.42); bottle(x + 0.42, zw + 0.72, Y + 2.3, 0xeeede8, 0.42); }
    { const g = new THREE.CylinderGeometry(0.32, 0.32, 0.06, 16); g.rotateX(Math.PI / 2); g.translate(55.1, Y + 1.35, zw + 1.18); bag('gym', colorize(g, 0x0d0d0f)); }
    VOL(x0 - 0.1, x1 + 0.1, zw, zw + 1.35, Y, Y + 2.22); radarAdd(x0, x1, zw, zw + 1.35, Y);
    // 横の壁:ロッカーと全身の鏡、白いソファ
    locker(39.15, 40.4, -19.5, -12.5, 4.8, [[1, 0]]);
    mirrorZ(56.85, -19.5, -13.5, Y + 0.3, Y + 5.2, -1); BX(56.5, 56.85, Y + 5.2, Y + 5.3, -19.5, -13.5, 0xfff3dc, 'glow');
    pebble(45.5, -17.6, Y, false); pebble(50.5, -17.6, Y, false); planterBox(54.8, -12.6, Y, 0.7);
    // ドライヤーの棚
    BX(53, 56.2, Y + 2.0, Y + 2.12, -18.6, -17.6, WAL); BX(53.4, 53.8, Y + 2.12, Y + 2.5, -18.3, -17.9, 0xeeede8); BX(55, 55.4, Y + 2.12, Y + 2.5, -18.3, -17.9, 0xeeede8); VOL(53, 56.2, -18.6, -17.6, Y, Y + 2.12);
  }
  // --- トイレ(東):1つずつ区切った個室(壁かけの便器、木の扉) ---
  for (let k = 0; k <= 3; k++) { const x = 57.2 + k * 4.95; BX(x - 0.1, x + 0.1, Y, RC, -22, -16.5, 0x4d4f53); VOL(x - 0.1, x + 0.1, -22, -16.5, Y, RC); }
  quad('lDTileW', 64.6, Y + RC / 2, -21.78, 0, 1, 14.8, RC - Y, [0, 0, 14.8 / 2.6, (RC - Y) / 2.6]);
  for (let k = 0; k < 3; k++) {
    const x0 = 57.3 + k * 4.95, x1 = x0 + 4.75, cx = (x0 + x1) / 2;
    BX(x0, x0 + 0.6, Y, RC, -16.6, -16.4, 0x4d4f53); BX(x0 + 2.8, x1, Y, RC, -16.6, -16.4, 0x4d4f53); BX(x0 + 0.6, x0 + 2.8, Y + 4.6, RC, -16.6, -16.4, 0x4d4f53);
    VOL(x0, x0 + 0.6, -16.65, -16.35, Y, RC); VOL(x0 + 2.8, x1, -16.65, -16.35, Y, RC); VOL(x0 + 0.6, x0 + 2.8, -16.65, -16.35, Y + 4.6, RC);
    box('gym', 2.2, 4.4, 0.1, x0 + 2.42, Y + 2.25, -17.53, 0x5a3b26, 1.92);   // 開いた木の扉
    BX(cx - 0.55, cx + 0.55, Y + 1.0, Y + 1.5, -21.9, -21.0, 0xf6f6f4); { const g = new THREE.SphereGeometry(0.55, 12, 8); g.scale(1, 0.55, 1.3); g.translate(cx, Y + 1.25, -20.7); bag('gym', colorize(g, 0xf6f6f4)); }
    BX(cx - 0.52, cx + 0.52, Y + 1.5, Y + 1.56, -21.5, -20.0, 0xe9e9e6); BX(cx - 0.3, cx + 0.3, Y + 2.4, Y + 2.85, -21.95, -21.88, 0xd9dde3);
    BX(x1 - 0.15, x1 - 0.1, Y + 1.6, Y + 1.9, -19.4, -19.0, STEEL); cyl('gym', 0.16, 0.16, 0.3, x1 - 0.3, Y + 1.7, -19.2, 0xffffff, 10);
    VOL(cx - 0.55, cx + 0.55, -22, -20.0, Y, Y + 1.56);
    cyl('glow', 0.22, 0.22, 0.02, cx, RC - 0.02, -19.5, 0xfff3dc, 10);
  }
  sinkRow('z', 72.2, -16.0, -11.6, Y, 2, -1);
  planterBox(58.5, -12.4, Y, 0.7);
  L_SECRET.push({ x: 48, z: -13, y: Y, type: 'water', t: 5 });
  // ----- 中央:階段とエレベーター -----
  stairs(L_SA1); stairs(L_SA2);
  lSign('B2 ↓', 2.4, (L_SA1.x0 + L_SA1.x1) / 2, Y + 3.0, L_SA1.zt + 0.4, 0, 1); lSign('B2 ↓', 2.4, (L_SA2.x0 + L_SA2.x1) / 2, Y + 3.0, L_SA2.zt + 0.4, 0, 1);
  for (const x of [L_SA1.x0 + 2.25, L_SA2.x0 + 2.25]) BX(x - 0.03, x + 0.03, Y + 3.3, LC1, L_SA1.zt + 0.37, L_SA1.zt + 0.43, 0x111111);
  for (const x of [38, 52]) { BX(x, x + 4, Y, Y + 0.9, 32, 33.2, 0x2a2b2e); BX(x, x + 4, Y + 0.9, Y + 1.0, 32, 33.2, L_OAK); VOL(x, x + 4, 32, 33.2, Y, Y + 1.0); }
  BX(67.5, 68.7, Y, Y + 2.6, 30, 31.2, 0xd9dde3); BX(67.6, 68.6, Y + 2.0, Y + 2.5, 29.95, 30.0, 0x5fa8ff, 'glow'); VOL(67.5, 68.7, 30, 31.2, Y, Y + 2.6);   // ウォーターサーバー
  for (let z = 4; z < 34; z += 7) lLine(28, 68, z, LC1 - 0.6);
  // ----- 北東:有酸素(トレッドミル12台が北の光の壁を向く) -----
  lSign('CARDIO', 3.6, 81.5, 7.5, 0.3, 0, 1);
  for (const z of [6, 14.6]) for (let k = 0; k < 6; k++) lTreadmill(73.2 + k * 3.4, z, Y);
  stairClimber(73.5, 25, Y); crossTrainer(77, 25, Y); crossTrainer(80.5, 25, Y); uprightBike(84, 25, Y); uprightBike(87, 25, Y); recumbent(90.2, 25, Y);
  mirrorZ(93, 2, 34, Y + 0.3, Y + 5.6, -1);
  for (let z = 3; z < 34; z += 6) lLine(71, 92, z, LC1 - 0.6);

  // ===================== 地下2階:マシンフロア =====================
  const Y2 = LY2;
  stairs(L_SB1); stairs(L_SB2);
  lSign('B1 ↑', 2.4, (L_SA1.x0 + L_SA1.x1) / 2, Y2 + 3.0, L_SA1.zb - 0.4, 0, -1); lSign('B1 ↑', 2.4, (L_SA2.x0 + L_SA2.x1) / 2, Y2 + 3.0, L_SA2.zb - 0.4, 0, -1);
  lSign('B3 ↓', 2.4, (L_SB1.x0 + L_SB1.x1) / 2, Y2 + 3.0, L_SB1.zt - 0.4, 0, -1); lSign('B3 ↓', 2.4, (L_SB2.x0 + L_SB2.x1) / 2, Y2 + 3.0, L_SB2.zt - 0.4, 0, -1);
  floorT('lConc', 20, 9, 84, 13, Y2 + 0.012, 3); floorT('lConc', 20, 28, 84, 32, Y2 + 0.012, 3); floorT('lConc', 40.5, 21, 55.5, 28, Y2 + 0.012, 3);
  // 日本初上陸マシンのショールーム(北西・シャッターの奥)
  wallX(L_SHUT.z, 0, 20, Y2, LC2, [[L_SHUT.x0, L_SHUT.x1, 4.6]], 0.35, 0x2a2b2e); wallZ(20, 0, 14, Y2, LC2, [], 0.35, 0x2a2b2e);
  floorT('lConc', 0.25, 0.25, 19.8, 13.8, Y2 + 0.013, 3);
  lWidePull(5.5, 5, 0, Y2, 'ワイドプルダウン・リア(日本初)'); plateLoaded('pendulum', 11.5, 5, 0, Y2); selectorized('pecfly', 17, 5, 0, Y2);
  for (const x of [5.5, 11.5, 17]) { BX(x - 1.9, x + 1.9, Y2 + 0.02, Y2 + 0.06, 2.2, 9.6, 0x3a3d44); lLineZ(x, 1, 13, LC2 - 0.6); }
  lSign('JAPAN FIRST SHOWROOM', 8, 10, Y2 + 8.2, L_SHUT.z + 0.2, 0, 1);
  BX(L_SHUT.tx - 1.0, L_SHUT.tx + 1.0, L_SHUT.ty - 1.0, L_SHUT.ty + 1.0, L_SHUT.z + 0.17, L_SHUT.z + 0.25, 0x111114);
  quad('lTarget', L_SHUT.tx, L_SHUT.ty, L_SHUT.z + 0.27, 0, 1, 1.8, 1.8, null);
  BX(L_SHUT.x0 - 0.2, L_SHUT.x1 + 0.2, Y2 + 4.6, Y2 + 5.1, L_SHUT.z - 0.5, L_SHUT.z + 0.4, 0x2a2c31);   // シャッターの箱
  {
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(L_SHUT.x1 - L_SHUT.x0, 4.6), new THREE.MeshBasicMaterial({ map: L_SHUT_T, side: THREE.DoubleSide }));
    sh.material.map.repeat.set(2, 6); sh.position.set((L_SHUT.x0 + L_SHUT.x1) / 2, Y2 + 2.3, L_SHUT.z); scene.add(sh); L_SHUT.m = sh;
    addVol(L_SHUT.x0, L_SHUT.x1, L_SHUT.z - 0.15, L_SHUT.z + 0.15, () => (L_SHUT.k > 0.85 ? -99 : Y2 + 4.6), Y2, 'sdoor');
  }
  L_SECRET.push({ x: 14.5, z: 11.5, y: Y2, type: 'rocket', t: 3 });
  // 在庫倉庫(北東)と隠し階段の囲い
  wallZ(84, 0, 15, Y2, LC2, [[6, 9.6, 3.6]], 0.35, 0x2a2b2e); wallX(15, 84, 93, Y2, LC2, [], 0.35, 0x2a2b2e); wallZ(93, 15, 30, Y2, LC2, [], 0.35, 0x2a2b2e); wallX(30, 93, 96, Y2, LC2, [], 0.35, 0x2a2b2e);
  lSign('STOCK ROOM', 3.0, 83.82, Y2 + 4.6, 7.8, -1, 0);
  floorT('lConc', 84, 0, 96, 15, Y2 + 0.013, 3);
  for (const z of [2, 6.5]) { BX(86, 92, Y2, Y2 + 4.2, z - 0.6, z + 0.6, 0x3a3b40); VOL(86, 92, z - 0.6, z + 0.6, Y2, Y2 + 4.2); radarAdd(86, 92, z - 0.6, z + 0.6, Y2); for (let k = 0; k < 4; k++) for (let x = 86.3; x < 91.6; x += 1.3) BX(x, x + 1.1, Y2 + 0.2 + k * 1.0, Y2 + 0.95 + k * 1.0, z - 0.55, z + 0.55, [0xd8c7a6, 0xc9b28a, 0x1a1b1e][((x * 3 + k) | 0) % 3]); }
  L_SECRET.push({ x: 88.5, z: 11.5, y: Y2, type: 'champagne', t: 3 });
  lLine(85, 95, 11, LC2 - 0.6);
  // 荷物用リフトの昇降路(この階は通過するだけ)
  wallX(35, 0, 8, Y2, LC2, [], 0.35, 0x2a2b2e); wallX(44, 0, 8, Y2, LC2, [], 0.35, 0x2a2b2e); wallZ(8, 35, 44, Y2, LC2, [], 0.35, 0x2a2b2e);
  // ストレッチエリア(西)
  floorT('lConc', 0.25, 15, 20, 34.6, Y2 + 0.012, 3);
  for (let x = 1.5; x < 18; x += 4.2) for (const z of [17.5, 23.5, 29.5]) { BX(x, x + 3.4, Y2 + 0.012, Y2 + 0.06, z, z + 4.8, [0x2a2d33, 0x3a3d44][((x + z) | 0) % 2]); }
  for (let x = 2; x < 18; x += 3) { const g = new THREE.CylinderGeometry(0.35, 0.35, 2.0, 12); g.rotateZ(Math.PI / 2); g.translate(x, Y2 + 0.36, 33.6); bag('gym', colorize(g, [0x111214, 0xc9cfd8, 0x2a3550][(x | 0) % 3])); }
  lSign('STRETCH', 3.2, 0.3, Y2 + 6.0, 25, 1, 0); mirrorZ(0, 15.5, 34, Y2 + 0.3, Y2 + 5.8, 1);
  // マシン(すべて黒)
  lSign('MACHINE AREA', 4.5, 52, Y2 + 7.6, 0.3, 0, 1); lSign('14 COUNTRIES / 50+ MACHINES', 9, 52, Y2 + 6.3, 0.3, 0, 1);
  const lm = (k, x, z, ry) => (k === 'glute' ? lGlute(x, z, ry, Y2) : SELECT[k] ? selectorized(k, x, z, ry, Y2) : plateLoaded(k, x, z, ry, Y2));
  ['chest', 'pecfly', 'shoulder', 'latpull', 'row', 'assist', 'tricep', 'bicep', 'legext', 'legcurl', 'adduct', 'calf', 'lyingcurl'].forEach((k, i) => lm(k, 23 + i * 4.6, 5, 0));
  ['abd', 'torso', 'glute', 'adduct', 'legext', 'legcurl'].forEach((k, i) => lm(k, 24, 36 + i * 4.6, Math.PI / 2));
  ['isobench', 'incline', 'decline', 'pshoulder', 'frontpull', 'lowrow', 'highrow', 'dyrow', 'legpress', 'hack'].forEach((k, i) => lm(k, 32 + i * 5.2, 34.5, 0));
  ['chest', 'shoulder', 'pecfly', 'latpull', 'row', 'tricep', 'bicep', 'torso', 'abd', 'glute', 'assist'].forEach((k, i) => lm(k, 32 + i * 4.6, 45, Math.PI));
  ['legext', 'legcurl', 'lyingcurl', 'adduct', 'calf', 'glute', 'chest', 'latpull', 'row', 'shoulder', 'pecfly'].forEach((k, i) => lm(k, 32 + i * 4.6, 50.5, 0));
  ['pendulum', 'beltsquat', 'seatedcalf', 'tbar', 'legpress', 'hack', 'incline', 'isobench', 'highrow', 'lowrow'].forEach((k, i) => lm(k, 32 + i * 5.2, 59.5, Math.PI));
  lMulti(89, 38, Y2); lWidePull(89, 47, Math.PI, Y2); cableCross(89.5, 54.5, Y2);
  // 腹筋コーナー(南西)
  floorT('lConc', 0.25, 44.5, 20, 63.75, Y2 + 0.012, 3); lSign('ABS CORNER', 3.6, 0.3, Y2 + 5.6, 54, 1, 0);
  abBench(4, 50, Y2); abBench(8, 50, Y2); backExt(12.5, 50, Y2); backExt(16.5, 50, Y2);
  selectorized('abd', 4.5, 59.2, Math.PI, Y2); selectorized('torso', 10, 59.2, Math.PI, Y2); lGlute(15.5, 59.2, Math.PI, Y2);
  mirrorZ(0, 45, 63, Y2 + 0.3, Y2 + 5.6, 1); mirrorX(LD, 22, 82, Y2 + 0.3, Y2 + 5.0, -1); mirrorZ(LW, 32, 62, Y2 + 0.3, Y2 + 5.6, -1);
  haloSign(56, 42, Y2 + 7.0, 4.2, LC2);
  for (let z = 4; z < 62; z += 6.5) lLine(21, 83, z, LC2 - 0.7);
  for (const z of [8, 30, 56]) duct(1, 95, z, LC2 - 1.6);
  for (let z = 34; z < 62; z += 6) lLine(85, 95, z, LC2 - 0.7);

  // ===================== 地下3階:フリーウエイト・ファンクショナル =====================
  const Y3 = LY3;
  lSign('B2 ↑', 2.4, (L_SB1.x0 + L_SB1.x1) / 2, Y3 + 3.0, L_SB1.zb + 0.4, 0, 1); lSign('B2 ↑', 2.4, (L_SB2.x0 + L_SB2.x1) / 2, Y3 + 3.0, L_SB2.zb + 0.4, 0, 1);
  floorT('lConc', 12, 28, 92, 31.6, Y3 + 0.012, 3); floorT('lConc', 40.5, 21, 55.5, 28, Y3 + 0.012, 3); floorT('lConc', 12, 12, 92, 13, Y3 + 0.012, 3);
  lSign('POWER RACK', 4.0, 21.5, Y3 + 7.6, 0.3, 0, 1); lSign('FREE WEIGHT', 4.5, 70, Y3 + 7.6, 0.3, 0, 1);
  mirrorX(0, 2, 94, Y3 + 0.3, Y3 + 5.6, 1);
  for (const x of [8, 17, 26, 35]) powerRack(x, 6, Y3);
  platform(48, 6, Y3); platform(56.5, 6, Y3); smith(66, 6, Y3); smith(76, 6, Y3, true); benchPress(86, 6, Y3); benchPress(91.5, 6, Y3, true);
  // ダンベル(1〜50kg)とベンチ8台以上
  lSign('DUMBBELL 1-50kg', 4.8, 29, Y3 + 4.2, 33.0, 0, -1);
  dumbbellRack(16, 42, 34, Y3); dumbbellRack(54, 82, 34, Y3); mirrorX(LD, 12, 94, Y3 + 0.3, Y3 + 5.0, -1);
  [18, 22.5, 27, 31.5, 36, 40].forEach((x, i) => adjBench(x, 39, Y3, i % 2 ? 1 : 0)); [56, 60.5, 65, 69.5, 74, 78.5].forEach((x, i) => adjBench(x, 39, Y3, i % 2 ? 0 : 1));
  // マシンとフリーウエイトの道具の列
  plateLoaded('hack', 18, 47, 0, Y3); plateLoaded('legpress', 23.5, 47, 0, Y3); plateLoaded('incline', 29, 47, 0, Y3); selectorized('row', 34.5, 47, 0, Y3);
  lCurlStation(40.5, 46.5, Y3); dipStation(46.5, 47, Y3); abBench(51, 47, Y3); backExt(55, 47, Y3); plateLoaded('beltsquat', 61, 47, 0, Y3); plateLoaded('tbar', 66.5, 47, 0, Y3);
  lBulgarian(71.5, 47.5, 0, Y3); lBulgarian(74.5, 47.5, 0, Y3); lSeat(78, 47, Y3); lSeat(80, 47, Y3);
  // 人工芝のファンクショナルエリアとソリのレーン
  floorT('gTurf', 12.5, 53, 93, 63.75, Y3 + 0.013, 2); lSign('FUNCTIONAL', 4.0, 52, Y3 + 6.4, LD - 0.3, 0, -1); lSign('SLED LANE', 3.4, 30, Y3 + 6.4, LD - 0.3, 0, -1);
  for (const z of [55.8, 58.6, 61.4]) BX(13, 92.5, Y3 + 0.014, Y3 + 0.04, z - 0.06, z + 0.06, 0xe8e8e8);
  for (const [x, z] of [[18, 54.4], [26, 57.2], [34, 60.0]]) { place(x, Y3, z, Math.PI / 2); sled(0, 0); VOL(x - 1.0, x + 1.0, z - 0.75, z + 0.75, Y3, Y3 + 1.3, 'machine'); }
  for (let k = 0; k < 5; k++) { const x = 46 + k * 2.2, h = 0.9 + k * 0.35; BX(x - 0.9, x + 0.9, Y3, Y3 + h, 61.2, 63.4, [0x2a2b2e, 0x111214][k % 2]); VOL(x - 0.9, x + 0.9, 61.2, 63.4, Y3, Y3 + h); }   // プライオボックス(乗れる段)
  for (let x = 60; x < 72; x += 1.3) { cyl('gym', 0.42, 0.42, 0.7, x, Y3 + 0.5, 62.6, 0x111214, 10); BX(x - 0.06, x + 0.06, Y3 + 0.85, Y3 + 1.2, 62.5, 62.7, 0x111214); }
  BX(59.5, 72.5, Y3, Y3 + 0.15, 62, 63.3, 0x2a2b2e); VOL(59.5, 72.5, 62, 63.3, Y3, Y3 + 1.2);
  for (const x of [76, 80, 84, 88]) { BX(x - 0.12, x + 0.12, Y3, Y3 + 5.0, 61.6, 61.84, COLOR.frame); VOL(x - 0.15, x + 0.15, 61.55, 61.9, Y3, Y3 + 5.0); }   // リグ
  BX(75.8, 88.2, Y3 + 4.9, Y3 + 5.1, 61.6, 61.84, COLOR.frame); rodW([76, Y3 + 4.6, 61.2], [88, Y3 + 4.6, 61.2], 0.06, STEEL);
  rodW([90, Y3 + 0.2, 62.6], [80, Y3 + 0.05, 56], 0.12, 0x2a2b2e); rodW([90, Y3 + 0.2, 62.9], [81, Y3 + 0.05, 59], 0.12, 0x2a2b2e);   // バトルロープ
  // ブルガリアン台とポータブルシート(北西)
  for (const x of [3, 6.5, 10]) lBulgarian(x, 20, 0, Y3);
  lSeat(3, 27, Y3); lSeat(6, 27, Y3);
  // スタッフの機械室(西)。荷物用リフトの乗り場
  wallX(32, 0, 12, Y3, LC3, [], 0.35, 0x2a2b2e); wallX(48, 0, 12, Y3, LC3, [], 0.35, 0x2a2b2e); wallZ(12, 32, 48, Y3, LC3, [[44, 47, 3.6]], 0.35, 0x2a2b2e);
  // スタッフの控え室・用具室(前の機械室)。荷物用リフトはここから地下1階の売店の裏へ
  floorT('lWal', 0.25, 32, 12, 48, Y3 + 0.013, 4); lSign('STAFF ROOM', 3.2, 12.2, Y3 + 4.6, 45.5, 1, 0); lSign('STAFF ONLY', 2.2, 12.2, Y3 + 3.8, 42.0, 1, 0);
  lDoor('x', 12, 44, 47, Y3, 3.6, 0x3a3c41, -1);
  // 用具の棚(予備のプレート・ダンベル・ケトルベル)
  shelfUnit(6.6, 11.6, 32.3, 33.6, Y3, [0.7, 1.9, 3.1]); lSign('EQUIPMENT', 2.6, 9.1, Y3 + 5.0, 33.65, 0, 1);
  for (let x = 7.0; x < 11.4; x += 0.55) { const g = new THREE.CylinderGeometry(0.48, 0.48, 0.12, 14); g.rotateX(Math.PI / 2); g.translate(x, Y3 + 1.25, 32.95); bag('gym', colorize(g, 0x111214)); }
  for (let x = 7.0; x < 11.4; x += 0.7) { rodW([x - 0.2, Y3 + 2.1, 32.95], [x + 0.2, Y3 + 2.1, 32.95], 0.05, STEEL); cyl('gym', 0.14, 0.14, 0.18, x - 0.25, Y3 + 2.1, 32.95, 0x111214, 8); cyl('gym', 0.14, 0.14, 0.18, x + 0.25, Y3 + 2.1, 32.95, 0x111214, 8); }
  for (let x = 7.0; x < 11.4; x += 0.9) cyl('gym', 0.3, 0.3, 0.5, x, Y3 + 3.4, 32.95, 0x151517, 10);
  for (let x = 1.2; x < 5.8; x += 1.1) { cyl('gym', 0.38, 0.38, 0.6, x, Y3 + 0.4, 33.2, 0x151517, 10); rodW([x - 0.22, Y3 + 0.78, 33.2], [x + 0.22, Y3 + 0.78, 33.2], 0.06, 0x151517); }
  VOL(0.6, 6.2, 32.6, 33.8, Y3, Y3 + 0.9);
  // 控え室:テーブルといす、スタッフのロッカー
  roundTable(3.2, 45.2, Y3, 1.0); lStool(1.6, 45.2, Y3); lStool(4.8, 45.2, Y3);
  BX(6.4, 11.4, Y3, Y3 + 4.6, 47.0, 47.75, 0x2b2c2f); quad('lLockG', 8.9, Y3 + 2.3, 46.99, 0, -1, 5.0, 4.6, [0, 0, 5 / 2.4, 4.6 / 2.4]); VOL(6.4, 11.4, 47.0, 47.75, Y3, Y3 + 4.6); radarAdd(6.4, 11.4, 47.0, 47.75, Y3);
  BX(0.4, 1.6, Y3, Y3 + 2.6, 46.3, 47.6, 0xd9dde3); BX(0.5, 1.5, Y3 + 2.0, Y3 + 2.4, 46.25, 46.3, 0x5fa8ff, 'glow'); VOL(0.4, 1.6, 46.3, 47.6, Y3, Y3 + 2.6);
  lLine(1, 11, 40, LC3 - 0.6);
  L_SECRET.push({ x: 9, z: 41.5, y: Y3, type: 'tequila', t: 3 });
  // 給水(東)
  BX(93.5, 94.7, Y3, Y3 + 2.6, 36, 37.2, 0xd9dde3); BX(93.45, 93.5, Y3 + 2.0, Y3 + 2.5, 36.1, 37.1, 0x5fa8ff, 'glow'); VOL(93.5, 94.7, 36, 37.2, Y3, Y3 + 2.6); lSign('WATER', 2.0, 93.4, Y3 + 4.0, 38.5, -1, 0);
  dualPulley(90.5, 20, Y3, -Math.PI / 2); dualPulley(90.5, 46, Y3, -Math.PI / 2);
  for (let z = 4; z < 62; z += 6.5) lLine(13, 93, z, LC3 - 0.7);
  for (const z of [12, 32, 52]) duct(13, 95, z, LC3 - 1.6);
}

// ----- 休憩所(3秒休憩して疲労0%) -----
L_HOTELS.push(
  { name: 'スムージーバー', zx: LX + 20, zz: 48.3, zy: LY1, sign: { x: LX + 18, y: 3.2, z: 40.55, ry: 0 } },
  { name: 'パウダールーム', zx: LX + 48, zz: -14.2, zy: LY1, sign: { x: LX + 48, y: 3.0, z: -11.2, ry: Math.PI } },
  { name: 'ストレッチエリア', zx: LX + 10, zz: 26.5, zy: LY2, sign: { x: LX + 0.45, y: LY2 + 3.2, z: 26.5, ry: Math.PI / 2 } },
  { name: 'ウォーターサーバー', zx: LX + 91.5, zz: 36.6, zy: LY3, sign: { x: LX + 93.4, y: LY3 + 3.0, z: 36.6, ry: -Math.PI / 2 } },
);
for (const h of L_HOTELS) { h.stage = 'lyft'; h.closed = 0; h.col = 0x4fd8ff; h.nx = 0; h.nz = 1; HOTELS.push(h); buildHotelVisual(h, LX); }
for (let i = L_T0; i < TRAINS.length; i++) { TRAINS[i].stage = 'lyft'; if (TRAINS[i].col === 0xf5c400) TRAINS[i].col = 0xe8eef6; }
buildTrainVisuals(TRAINS.slice(L_T0), LX);

// ----- まとめて描く -----
{
  const LN = LABELS.length;
  LABEL_T = canvasTex(512, 64 * LN, (g) => { LABELS.forEach((t, k) => { const y = k * 64; g.fillStyle = '#c9cfd8'; g.fillRect(0, y, 512, 64); g.fillStyle = '#0b0c0e'; g.fillRect(4, y + 4, 504, 56); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, t, 256, y + 33, 480, 30, FONT, '700'); }); });
  for (const [name, x, y, z, nx, nz, w] of LABEL_Q) { const k = LABELS.indexOf(name); quad('gLabel', x, y, z, nx, nz, w, w / 8, [0, 1 - (k + 1) / LN + 0.001, 1, 1 - k / LN - 0.001]); }
}
flushBag('gym', toon(0xffffff, { vertexColors: true }));
flushBag('city', new THREE.MeshBasicMaterial({ vertexColors: true }));
flushBag('glow', new THREE.MeshBasicMaterial({ vertexColors: true }));
flushBag('glassWall', new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.22, depthWrite: false }));
{
  const qm = (map, extra = {}) => toon(0xffffff, { map, vertexColors: true, ...extra });
  flushQuads('lConc', qm(L_CONC_T)); flushQuads('lWal', qm(L_WAL_T)); flushQuads('lCarp', qm(L_CARP_T)); flushQuads('lDTile', qm(L_DTILE_T)); flushQuads('lDTileW', qm(L_DTILE_T, { polygonOffset: true, polygonOffsetFactor: -1 })); flushQuads('lPanel', qm(L_PANEL_T, { polygonOffset: true, polygonOffsetFactor: -1 })); flushQuads('lRub', qm(L_RUB_T)); flushQuads('lStone', qm(L_STONE_T)); flushQuads('lOak', qm(L_OAK_T)); flushQuads('lMetal', qm(L_METAL_T));
  flushQuads('gTile', qm(TILE_T)); flushQuads('gTileW', qm(TILEW_T)); flushQuads('gSlate', qm(SLATE_T)); flushQuads('gTurf', qm(TURF_T));
  flushQuads('lCeil', new THREE.MeshBasicMaterial({ map: CEIL_T, side: THREE.DoubleSide }));
  flushQuads('lWall', qm(L_WALL_T, { polygonOffset: true, polygonOffsetFactor: -1 }));
  flushQuads('gMirror', new THREE.MeshBasicMaterial({ map: MIRROR_T, polygonOffset: true, polygonOffsetFactor: -1 }));
  flushQuads('lMirrorS', new THREE.MeshBasicMaterial({ map: MIRROR_T, polygonOffset: true, polygonOffsetFactor: -1 }));
  flushQuads('lLocker', new THREE.MeshBasicMaterial({ map: repT(canvasTex(256, 256, (g) => { g.fillStyle = '#1a1b1e'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = i * 64, y = j * 128; g.fillStyle = '#2c2e33'; g.fillRect(x + 3, y + 3, 58, 122); g.fillStyle = '#c9cfd8'; g.fillRect(x + 50, y + 54, 3, 18); g.fillStyle = '#e9eaec'; g.fillRect(x + 8, y + 10, 14, 6); } })), polygonOffset: true, polygonOffsetFactor: -1 }));
  flushQuads('lLockG', new THREE.MeshBasicMaterial({ map: L_LOCKG_T, polygonOffset: true, polygonOffsetFactor: -2 }));
  flushQuads('lGlogo', new THREE.MeshBasicMaterial({ map: L_GLOGO_T, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
  flushQuads('lGlowF', new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false }));
  flushQuads('gStack', new THREE.MeshBasicMaterial({ map: L_STACK_T }));
  flushQuads('lScreen', new THREE.MeshBasicMaterial({ map: L_SCREEN_T })); flushQuads('gScreen', new THREE.MeshBasicMaterial({ map: L_SCREEN_T }));
  flushQuads('lMenu', new THREE.MeshBasicMaterial({ map: L_MENU_T, polygonOffset: true, polygonOffsetFactor: -2 }));
  flushQuads('lCloth', new THREE.MeshBasicMaterial({ map: L_CLOTH_T, polygonOffset: true, polygonOffsetFactor: -2 }));
  flushQuads('lTub', new THREE.MeshBasicMaterial({ map: L_TUB_T, polygonOffset: true, polygonOffsetFactor: -2 }));
  flushQuads('lShoe', new THREE.MeshBasicMaterial({ map: L_SHOE_T, polygonOffset: true, polygonOffsetFactor: -2 }));
  flushQuads('lLed', new THREE.MeshBasicMaterial({ map: L_LED_T, polygonOffset: true, polygonOffsetFactor: -2 }));
  flushQuads('lTarget', new THREE.MeshBasicMaterial({ map: L_TARGET_T, polygonOffset: true, polygonOffsetFactor: -3 }));
  flushQuads('lLogo', new THREE.MeshBasicMaterial({ map: L_LOGO_T, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide }));
  flushQuads('lSign', new THREE.MeshBasicMaterial({ map: L_SIGN_T, polygonOffset: true, polygonOffsetFactor: -3 }));
  flushQuads('gLabel', new THREE.MeshBasicMaterial({ map: LABEL_T, side: THREE.DoubleSide }));
}

// =====================================================================
//  CPUの道案内(各階に格子状に点を置き、ぶつからずに歩ける所だけつなぐ)
// =====================================================================
{
  const clearAt = (lx, z, y) => {
    const x = lx + LX;
    if (Math.abs(surfaceAt(x, z, y + 0.4) - y) > 0.3) return false;
    for (const v of volsIn(x - 0.6, x + 0.6, z - 0.6, z + 0.6)) if (v.tag !== 'ceil' && inRect(x, z, v, 0.5) && topAt(v, x, z) > y + STEP && v.y0 < y + 1.9) return false;
    return true;
  };
  const clearSeg = (a, b) => { const L = Math.hypot(b.lx - a.lx, b.z - a.z), n = Math.max(2, Math.ceil(L / 0.45)); for (let k = 1; k < n; k++) if (!clearAt(a.lx + (b.lx - a.lx) * k / n, a.z + (b.z - a.z) * k / n, a.y)) return false; return true; };
  const mk = (lx, z, y) => { const n = addNode(lx, z, y); n.lx = lx; return n; };
  const floors = [[], [], []], step = 2.6;
  for (const [fi, y] of [[0, LY1], [1, LY2], [2, LY3]]) {
    const G2 = new Map();
    for (let i = 0; i * step <= LW; i++) for (let j = 0; j * step <= LD + 22; j++) {
      const x = 1.0 + i * step, z = -20.8 + j * step;
      if (z < 0.3 && (fi > 0 || x < 24.5 || x > 71.5)) continue;
      if (x > LW - 0.8 || z > LD - 0.8 || !clearAt(x, z, y)) continue;
      const n = mk(x, z, y); G2.set(i + ',' + j, n); floors[fi].push(n);
    }
    for (const [k, n] of G2) { const [i, j] = k.split(',').map(Number); for (const [di, dj] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const m = G2.get((i + di) + ',' + (j + dj)); if (m && clearSeg(n, m)) link(n, m); } }
  }
  const near = (list, p, maxD = 5) => list.filter((n) => n !== p && Math.hypot(n.lx - p.lx, n.z - p.z) < maxD && clearSeg(p, n)).sort((a, b) => Math.hypot(a.lx - p.lx, a.z - p.z) - Math.hypot(b.lx - p.lx, b.z - p.z)).slice(0, 3);
  for (let i = L_T0; i < TRAINS.length; i++) { const t = TRAINS[i], lx = t.zx - LX; if (!clearAt(lx, t.zz, t.zy)) continue; const fi = lFl(t.zy + 0.5); const n = mk(lx, t.zz, t.zy); const ms = near(floors[fi], n, 4.5); floors[fi].push(n); for (const m of ms) link(n, m); }
  const doors = [[34, 42.3, 'x'], [62, 42.3, 'x'], [18, 54, 'z'], [70, 54, 'z'], [77, 36, 'z'], [8, 38.3, 'x'], [26, 26.2, 'x'], [20, 18, 'z'], [48, 0, 'z'], [29.8, -11, 'z'], [48, -11, 'z'], [66.2, -11, 'z'],
    [93, 48, 'x', LY1, 1.3], [84, 7.8, 'x', LY2], [12, 45.5, 'x', LY3]];
  for (const [x, z, ax, y = LY1, o = 1.4] of doors) {
    const a = ax === 'z' ? [x, z - o] : [x - o, z], b = ax === 'z' ? [x, z + o] : [x + o, z];
    const fl = floors[lFl(y + 0.5)]; const na = mk(a[0], a[1], y), nb = mk(b[0], b[1], y); link(na, nb);
    for (const m of near(fl, na)) link(na, m); for (const m of near(fl, nb)) link(nb, m); fl.push(na, nb);
  }
  for (const S of [L_SA1, L_SA2, L_SB1, L_SB2, L_SS]) {
    const cx = (S.x0 + S.x1) / 2, dir = Math.sign(S.zt - S.zb);
    const lo = floors[lFl(S.y0 + 0.5)], hi = floors[lFl(S.y1 + 0.5)];
    const nb = mk(cx, S.zb - dir * 1.5, S.y0), nm = mk(cx, (S.zb + S.zt) / 2, (S.y0 + S.y1) / 2), nt = mk(cx, S.zt + dir * 1.5, S.y1);
    link(nb, nm); link(nm, nt); lo.push(nb); hi.push(nt);
    for (const m of near(lo, nb)) link(nb, m); for (const m of near(hi, nt)) link(nt, m);
  }
  const mine = new Set([...floors[0], ...floors[1], ...floors[2]]);
  for (const n of NODES) if (n.lx !== undefined && n.x > LX - 10) mine.add(n);
  const start = floors[0].find((n) => Math.abs(n.lx - 48) < 3 && Math.abs(n.z - 40) < 3) || floors[0][0];
  const seen = new Set([start]), q = [start]; while (q.length) for (const v of q.pop().n) if (!seen.has(v)) { seen.add(v); q.push(v); }
  for (let i = NODES.length - 1; i >= 0; i--) { const n = NODES[i]; if (mine.has(n) && !seen.has(n)) { for (const v of n.n) v.n = v.n.filter((u) => u !== n); NODES.splice(i, 1); } }
  L_LIVE.push(...seen);
}
Object.assign(COLOR, L_COLOR_SAVE);
VOX = 0; RADAR = { r: G2R, fl: floorOf };
endStage();

function lyftPoint(area) {
  const list = area === 'lobby' ? L_LIVE.filter((n) => n.y > -1 && n.z > 36 && n.z < 54) : L_LIVE;
  const n = list[(Math.random() * list.length) | 0] || L_LIVE[0];
  return { x: n.x + rand(-0.4, 0.4), z: n.z + rand(-0.4, 0.4), y: n.y };
}
const L_SPAWNS = (() => {
  const pick = (y, pts) => pts.map(([x, z]) => { const c = L_LIVE.filter((n) => Math.abs(n.y - y) < 1).sort((a, b) => Math.hypot(a.x - LX - x, a.z - z) - Math.hypot(b.x - LX - x, b.z - z))[0]; return { x: c.x, z: c.z, y: c.y, yaw: Math.atan2(48 + LX - c.x, 32 - c.z) }; });
  const a = pick(LY1, [[48, 40], [18, 58], [80, 30], [78, 44]]), b = pick(LY2, [[56, 30], [10, 24], [88, 60]]), c = pick(LY3, [[48, 30], [30, 57], [70, 42]]);
  return [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2], a[3]];
})();
let L_SECRET_T = 0, L_LASTT = 0;
function updateLyft(dt, t, ev) {
  const night = ev && ev.id === 'night';
  G_DIMMER.k = lerp(G_DIMMER.k, night ? 1 : 0, Math.min(1, dt * 2));
  const play = typeof G !== 'undefined' && G.mode === 'play' && G.fighters && G.fighters.length;
  if (t < L_LASTT - 1) { L_SHUT.t = 0; L_PD.found = false; } L_LASTT = t;
  // エレベーター
  const e = lElvAt(t); L_E.y = e.y; L_E.at = e.at; L_E.d = e.d;
  L_E.car.position.y = e.y;
  [LY1, LY2, LY3].forEach((fy, i) => {
    const o = e.at === fy ? clamp(Math.min(e.d - 0.3, L_EDW - 0.5 - e.d) / 0.6, 0, 1) : 0;
    L_E.open[i] = o; const lv = L_E.leaves[i]; lv.l.position.x = lv.x0 - o * 1.9; lv.r.position.x = lv.x1 + o * 1.9;
    L_E.lamps[i].m.material.color.set(e.at === fy ? 0xeef6ff : (e.to === fy ? 0x9ad8ff : 0x33363c));
  });
  // 荷物用リフト
  const fr = lFrtAt(t); L_F.y = fr.y; L_F.plat.position.y = fr.y;
  for (const fy of [LY1, LY3]) { const o = fr.at === fy ? clamp(Math.min(fr.d - 0.4, 6.4 - fr.d) / 0.5, 0, 1) : 0; L_F.open[fy] = o; L_F['gate' + fy].position.z = (L_FRT.z0 + L_FRT.z1) / 2 + o * 4.6; L_F['gate' + fy].visible = o < 0.98; }
  // スタッフ用の扉:近くに人がいるとすべって開く
  for (const D of L_DOORS) {
    let near = false;
    if (play) for (const f of G.fighters) { if (!f.alive || f.hidden || Math.abs(f.pos.y - D.y) > 1.5) continue; const lx = f.pos.x - LX, m = (D.a0 + D.a1) / 2; if (D.axis === 'x' ? Math.abs(lx - D.c) < 1.6 && Math.abs(f.pos.z - m) < (D.a1 - D.a0) / 2 + 0.6 : Math.abs(f.pos.z - D.c) < 1.6 && Math.abs(lx - m) < (D.a1 - D.a0) / 2 + 0.6) near = true; }
    D.hold = near ? 1.2 : (D.hold || 0) - dt; D.k = clamp(D.k + (D.hold > 0 ? 1 : -1) * dt * 3, 0, 1);
    const off = D.dir * D.k * (D.a1 - D.a0 - 0.1); if (D.axis === 'x') D.m.position.z = D.base + off; else D.m.position.x = D.base + off;
  }
  // 売店・ショップの自動ドア:近く(内側・外側)に人がいると開く
  for (const D of L_ADOORS) {
    let near = false;
    if (play) for (const f of G.fighters) { if (!f.alive || f.hidden || Math.abs(f.pos.y - D.y) > 1.5) continue; if (Math.abs(f.pos.x - LX - D.m) < 2.6 && Math.abs(f.pos.z - D.z) < 2.6) near = true; }
    D.hold = near ? 1.0 : D.hold - dt; D.k = clamp(D.k + (D.hold > 0 ? 1 : -1) * dt * 2.5, 0, 1);
    const o = D.k * ((D.x1 - D.x0) / 2 - 0.15); D.l.position.x = D.lx - o; D.r.position.x = D.rx + o;
    D.lamp.material.color.set(D.k > 0 ? 0x5cff8a : 0xff4a3a);
  }
  // シャッター
  L_SHUT.t = Math.max(0, L_SHUT.t - dt); L_SHUT.k = clamp(L_SHUT.k + (L_SHUT.t > 0 ? 1 : -1) * dt * 0.9, 0, 1);
  L_SHUT.m.scale.y = (4.6 - L_SHUT.k * 4.3) / 4.6; L_SHUT.m.position.y = LY2 + (L_SHUT.k * 4.3 + 4.6) / 2;
  // 試着室の押し扉:鏡のすぐ前(または裏)まで来た人がいると、すべって開く
  let push = false, mePush = false;
  if (play) for (const f of G.fighters) { if (!f.alive || f.hidden || Math.abs(f.pos.y - LY1) > 1.5) continue; const lx = f.pos.x - LX; if (Math.abs(lx - L_PD.x) < 0.85 && f.pos.z > L_PD.z0 - 0.2 && f.pos.z < L_PD.z1 + 0.2) { push = true; if (f === G.me) mePush = true; } }
  L_PD.hold = push ? 1.6 : L_PD.hold - dt; L_PD.k = clamp(L_PD.k + (L_PD.hold > 0 ? 1 : -1) * dt * 3, 0, 1);
  L_PD.m.position.z = L_PD.z - L_PD.k * (L_PD.z1 - L_PD.z0 - 0.1);
  if (play) {
    if (mePush && !L_PD.found && L_PD.k > 0.3) { L_PD.found = true; banner('🚪 試着室の鏡が開いた!<small>奥の隠し階段は地下2階の倉庫へ</small>', 1.8); SFX.beep(660); }
    const me = G.me;
    if (me && me.alive) {
      const lx = me.pos.x - LX, inE = lx > L_ELV.x0 && lx < L_ELV.x1 && me.pos.z > L_ELV.z0 && me.pos.z < L_ELV.z1 && Math.abs(me.pos.y - e.y) < 0.8;
      if (inE && e.at === null && !L_E.ride) { L_E.ride = true; banner(`🛗 エレベーター<small>${['地下1階', '地下2階', '地下3階'][[LY1, LY2, LY3].indexOf(e.to)]}へ</small>`, 1.4); }
      if (!inE || e.at !== null) L_E.ride = false;
      const inF = lx > L_FRT.x0 && lx < L_FRT.x1 && me.pos.z > L_FRT.z0 && me.pos.z < L_FRT.z1 && Math.abs(me.pos.y - fr.y) < 0.8;
      if (inF && fr.at === null && !L_F.ride) { L_F.ride = true; banner(`📦 荷物用リフト<small>${fr.y < -11 ? '地下1階のカフェ裏へ' : '地下3階の機械室へ'}</small>`, 1.4); }
      if (!inF || fr.at !== null) L_F.ride = false;
    }
  }
  if (!play || (typeof NET !== 'undefined' && NET.role === 'guest')) return;
  L_SECRET_T -= dt;
  if (L_SECRET_T <= 0) { L_SECRET_T = 1; for (const s of L_SECRET) { if (G.items.some((it) => Math.hypot(it.x - s.x - LX, it.z - s.z) < 2.5 && Math.abs(it.y - s.y) < 2)) { s.t = 20; continue; } s.t -= 1; if (s.t <= 0) { s.t = 20; spawnItem(s.type, { x: s.x + LX, z: s.z, y: s.y }); } } }
}
// トレッドミルのベルト:乗ると後ろへ流される
function lyftOnFighter(f, dt) {
  for (const b of L_BELTS) if (f.pos.x > b.x0 && f.pos.x < b.x1 && f.pos.z > b.z0 && f.pos.z < b.z1 && Math.abs(f.pos.y - b.y) < 0.25) { f.pos.z += b.dz * dt; break; }
}
// 投げたダンベルが壁に当たった:ショールームの的ならシャッターを開ける
function lyftOnWallHit(p) {
  if (Math.abs(p.x - LX - L_SHUT.tx) < 1.2 && Math.abs(p.y - L_SHUT.ty) < 1.2 && Math.abs(p.z - L_SHUT.z) < 1.0 && L_SHUT.t < 2) fx({ k: 'stg', s: 'shut', i: p.owner ? p.owner.idx : -1 });
}
function lyftOnFx(ev) {
  if (ev.s !== 'shut') return;
  L_SHUT.t = 20; burst(LX + L_SHUT.tx, L_SHUT.ty, L_SHUT.z + 0.4, 0xff4a3a, 16, 3);
  if (typeof G !== 'undefined' && G.me && Math.abs(G.me.pos.y - LY2) < 3 && Math.hypot(G.me.pos.x - LX - 10, G.me.pos.z - 14) < 30) { banner(ev.i === G.myIdx ? '🎯 的に命中!<small>ショールームのシャッターが20秒だけ開く</small>' : '🎯 シャッターが開いた!<small>日本初上陸マシンのショールーム</small>', 1.8); SFX.beep(780); }
}
const LYFT_STAGE = {
  name: 'ホワイトジム', sub: '地下1階〜3階のおしゃれジム',
  bound: { x0: LX - 1, x1: LX + LW + 1, z0: -22.5, z1: LD + 1 },
  spawns: L_SPAWNS,
  events: ['happy', 'champ', 'king', 'tequila', 'full', 'night', 'protein', 'pump'],
  tequila: { x: LX + 48, z: 40, y: LY1 },
  items: () => ['highball', 'highball', 'highball', 'champagne', 'champagne', 'tequila', 'tequila', 'rocket', 'rocket', 'rocket', 'ukon', 'ukon', 'water', 'water', 'water', 'highball', 'champagne', 'tequila', 'rocket', 'water'].map((t) => [lyftPoint(), t]),
  roadPoint: () => lyftPoint(),
  lobbyPoint: () => lyftPoint('lobby'),
  special: () => L_LIVE.filter((_, i) => i % 5 === 0),
  R: { r: L2R, fl: lFl, ox: LX, z0: -22.5, w: LW, h: LD, names: ['B1', 'B2', 'B3'] },
  floorName: (p) => {
    const lx = p.x - LX, f = lFl(p.y);
    if (f === 0 && p.z < 0) return p.z > -11 ? '地下1階 ロッカールーム' : lx < 39 ? '地下1階 シャワールーム' : lx > 57 ? '地下1階 トイレ' : '地下1階 パウダールーム';
    if (f === 0 && p.z < 13 && lx > 26 && lx < 70) return '地下1階 ラウンジ';
    if (f === 0 && lx < 26 && p.z < 36) return '地下1階 パーソナルスタジオ';
    if (f === 0 && lx < 8 && p.z > 36 && p.z < 46) return '地下1階 スタッフスペース(売店の裏)';
    if (f === 2 && lx < 12 && p.z > 32 && p.z < 48) return '地下3階 スタッフ控え室・用具室';
    if (f === 0) return p.z > 54 ? '地下1階 ビルの通路' : lx < 34 && p.z > 36 ? '地下1階 売店(スムージーバー)' : lx > 62 && p.z > 36 && lx < 93 ? '地下1階 ショップ' : lx > 93 ? '地下1階 ???' : lx > 70 && p.z < 36 ? '地下1階 有酸素' : '地下1階';
    if (f === 1) return lx < 20 && p.z < 14 ? '地下2階 ショールーム' : lx > 84 && p.z < 15 ? '地下2階 在庫倉庫' : '地下2階 マシン';
    return lx < 12 && p.z > 32 && p.z < 48 ? '地下3階 機械室' : p.z > 53 ? '地下3階 ファンクショナル' : '地下3階 フリーウエイト';
  },
  onTrack: () => false, trackSector: () => 0, trackName: '',
  update: (dt, t, ev) => updateLyft(dt, t, ev),
  titleCam: (a) => { camera.position.set(LX + 48 + Math.sin(a) * 4, 4.2, 33); camera.lookAt(LX + 48 + Math.sin(a * 0.7) * 3, 4.2, 54); },
  lvName: '筋力', trainVerb: '筋トレ', style: 'gym',
  onFighter: lyftOnFighter, onWallHit: lyftOnWallHit, onFx: lyftOnFx,
  env: { hemi: 1.55, amb: 0.42, sun: 0.6, bg: 0x0e1013, fog: 0x13161b, hc: 0xf0f6ff, near: 65, far: 175 },
};
