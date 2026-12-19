// 使い方: npm install three@0.187.0 peerjs@1.5.5 esbuild && node build.mjs → dist/index.html
import { build } from 'esbuild';
import fs from 'fs';
const parts = ['p1_core.js', 'p2a_base.js', 'p2c_base.js', 'p2_gym.js', 'p2_lyft.js', 'p2_oct.js', 'p2_beach.js', 'p3_chars.js', 'p3b_fx.js', 'p4_game.js'];
fs.writeFileSync('src/main.js', parts.map((p) => fs.readFileSync('src/' + p, 'utf8')).join('\n'));
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = fs.readFileSync('src/template.html', 'utf8').replace('/*BUNDLE*/', () => js);
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html', html);
console.log('ok', (html.length / 1024).toFixed(0) + 'KB');
