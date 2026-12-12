import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Peer } from 'peerjs';

// =====================================================================
//  MUSCLE ARENA — ジムの中でダンベルを投げ合う3人称シューティング
//  (エンジンは「呑ませろ!二丁目アルコール大乱闘」と同じ作り)
// =====================================================================
const $ = (id) => document.getElementById(id);
let SEED = 20261211;
const srand = () => { SEED = (SEED * 1664525 + 1013904223) >>> 0; return SEED / 4294967296; };
const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
const srnd = (a = 0, b = 1) => a + srand() * (b - a);
const spick = (arr) => arr[(srand() * arr.length) | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };

// ---------------------------------------------------------------------
//  武器(中の名前は呑ませと同じ。lv = 持つのに必要な筋力)・アイテム・ルール
// ---------------------------------------------------------------------
const DRINKS = {
  // 手で投げるダンベルは近〜中距離向け。遠いほど威力が落ちる(射程の55%から先は最大で半分まで)
  beer: { name: '5kgダンベル', abv: 5, unit: 'kg', dmg: 8, cd: 0.38, speed: 22, range: 15, color: 0x2b2d33, size: 1.0, ammo: Infinity, count: 1, spread: 0, lv: 1 },
  highball: { name: '10kgダンベル', abv: 10, unit: 'kg', dmg: 12, cd: 0.42, speed: 22, range: 17, color: 0x2f6fd8, size: 1.25, ammo: 16, count: 1, spread: 0, lv: 2 },
  champagne: { name: '1kgダンベル×5', abv: 1, unit: 'kg', dmg: 6, cd: 0.65, speed: 21, range: 11, color: 0xff7a1f, size: 0.7, ammo: 8, count: 5, spread: 0.11, lv: 1 },
  tequila: { name: '30kgダンベル', abv: 30, unit: 'kg', dmg: 22, cd: 0.75, speed: 19, range: 18, color: 0xd8342c, size: 1.7, ammo: 6, count: 1, spread: 0, lv: 4 },
  // たたく:すぐ近く(4.5以内)の相手にだけ使える接近戦。筋トレの後(パンプ中)はバーベルで大ダメージ
  chamisul: { name: 'ストレッチポール', abv: 0, unit: '', dmg: 13, cd: 0.7, speed: 24, range: 6, color: 0x4fb3ff, size: 1, ammo: 0, count: 1, spread: 0, lv: 1 },
};
const ITEMS = {
  highball: { kind: 'drink', w: 3, label: '10kgダンベル Lv2から' },
  champagne: { kind: 'drink', w: 2, label: '1kgダンベル×5 近距離' },
  tequila: { kind: 'drink', w: 1.4, label: '30kgダンベル Lv4から' },
  ukon: { kind: 'buff', w: 1.6, label: 'プロテイン 疲れにくく' },
  water: { kind: 'heal', w: 2.2, label: 'スポドリ 疲労回復' },
  rocket: { kind: 'rocket', w: 1.3, label: '20kgプレート 遠距離 Lv3から' },
  chamisul: { kind: 'chami', w: 0, label: 'ストレッチポール' },
  present: { kind: 'present', w: 0, label: 'ジムの福袋 中身は?' },
};
// 20kgプレート:遠くまで水平に飛んで、当たると衝撃波。近すぎると威力が出ない、衝撃波は自分にも当たる
const ROCKET = { speed: 34, range: 70, cd: 1.4, arm: 8, radius: 4.2, base: 20, mul: 0.9, pick: 4, max: 8, grav: 2.0, lv: 3 };
const UKON_TIME = 22, UKON_MUL = 0.55;
const DIFF = {
  easy: { err: 0.17, react: 0.8, lead: 0, cdMul: 1.8, sight: 22 },
  normal: { err: 0.11, react: 0.5, lead: 0.5, cdMul: 1.35, sight: 26 },
  hard: { err: 0.06, react: 0.3, lead: 0.9, cdMul: 1.1, sight: 30 },
};
const LAST_ORDER = 180;          // 3分で追い込みタイム
const BASE_TOL = 0.75;           // 基本のタフさ(受ける疲労を25%カット)
const HOTEL_REST = 3, HOTEL_COOLDOWN = 35;
const TRAIN_TIME = 2.6, TRAIN_COOLDOWN = 18, PUMP_TIME = 40, MAX_LV = 5; // 筋トレ:円の中で2.6秒 → 筋力Lv+1とパワーアップ
const EVENT_FIRST = 45, EVENT_EVERY = 60;
const RADAR_R = 24;
const CHAMI_R = 4.5, CHAMI_PICK = 2, CHAMI_MAX = 3;
const RUN_MUL = 1.6, STAMINA = 5;              // この距離に入った相手だけレーダーに映る
const GRAV = 12;                 // 投げたダンベルにかかる重力
const STEP = 0.55;               // 乗り越えられる段差
const DRINK_IDS = Object.keys(DRINKS), ITEM_IDS = Object.keys(ITEMS);
const EVENTS = {
  happy: { name: 'ダンベル大放出', icon: '🏋️', dur: 20, desc: 'ジム中にダンベルが追加!投げる速さもアップ' },
  champ: { name: '1kgダンベル祭り', icon: '🎉', dur: 14, desc: '全員が1kgダンベル×5を投げ放題' },
  king: { name: 'ジム王決定戦', icon: '👑', dur: 20, desc: 'ジム王は1.6倍疲れる。逃げ切れば疲労0%+30kgダンベル' },
  tequila: { name: '30kgダンベル入荷', icon: '📦', dur: 10, desc: 'フリーウェイトに30kgダンベルが届いた!' },
  full: { name: '清掃タイム', icon: '🧹', dur: 18, desc: 'しばらく休憩所が使えない' },
  night: { name: '停電', icon: '🔦', dur: 20, desc: '照明が落ちて非常灯だけに!相手が見えにくい' },
  protein: { name: 'プロテイン配布', icon: '🥤', dur: 14, desc: '受付のまわりにアイテムがたくさん!' },
  pump: { name: 'パンプアップタイム', icon: '💪', dur: 18, desc: 'マシンがすぐ空く!筋トレのチャンス' },
};
const EVENT_IDS = Object.keys(EVENTS);

// ---------------------------------------------------------------------
//  描画の準備
// ---------------------------------------------------------------------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
const scene = new THREE.Scene();
// ステージごとの入れ物。作っている間は scene.add をそのステージの入れ物に向ける
const STAGE_ROOTS = {};
function beginStage(id, ox = 0) {
  const g = new THREE.Group(); g.name = 'stage-' + id; g.position.x = ox;
  THREE.Object3D.prototype.add.call(scene, g); STAGE_ROOTS[id] = g;
  scene.add = function (...o) { g.add(...o); return this; };
}
function endStage() { delete scene.add; }
const SKY = 0x26282e;
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(0x2a2c33, 80, 200);
const camera = new THREE.PerspectiveCamera(66, 1, 0.1, 600);
const HEMI = new THREE.HemisphereLight(0xf4f2ff, 0x55505a, 1.9); scene.add(HEMI);
const AMB = new THREE.AmbientLight(0xffffff, 0.45); scene.add(AMB);
const SUN = new THREE.DirectionalLight(0xfff4e4, 1.1);
SUN.position.set(-30, 80, 20);
scene.add(SUN);

const GRAD = (() => {
  const t = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: GRAD, ...extra });
const MAXANI = Math.min(8, renderer.capabilities.getMaxAnisotropy());
function canvasTex(w, h, draw, srgb = true) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = MAXANI;
  return t;
}
const FONT = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",Meiryo,sans-serif';
const FONT_M = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
const FONT_R = '"Hiragino Maru Gothic ProN","M PLUS Rounded 1c","Hiragino Sans","Noto Sans JP",sans-serif';
