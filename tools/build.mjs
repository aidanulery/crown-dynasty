// Build index.html from src/game.src.html + src/mapdata.js + src/parts/*.js (in name order).  Usage: node tools/build.mjs [out.html]
import fs from 'fs';
const src = fs.readFileSync('src/game.src.html','utf8'), data = fs.readFileSync('src/mapdata.js','utf8');
const out = process.argv[2] || 'index.html';
const parts = fs.readdirSync('src/parts').filter(f=>f.endsWith('.js')).sort().map(f=>`/* ===== src/parts/${f} ===== */\n`+fs.readFileSync('src/parts/'+f,'utf8')).join('\n');
fs.writeFileSync(out, src.replace('/*MAPDATA*/', ()=>data).replace('/*PARTS*/', ()=>parts));
const v = (src.match(/const VERSION = "([^"]+)"/)||[])[1];
console.log(`built ${out} (${v}, ${fs.statSync(out).size} bytes)`);
