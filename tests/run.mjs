// Runs every test in this folder, two at a time. Build first: node tools/build.mjs && node tests/run.mjs
import {spawn} from 'child_process'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)), root=path.resolve(here,'..'); let bad=0;
const L=fs.readdirSync(here).filter(f=>f.endsWith('.mjs')&&!['run.mjs','lib.mjs','audit-ui.mjs','sim.mjs'].includes(f));
const again=new Set();   // a reign is full of accidents: a test must fail twice to count
const one=f=>new Promise(done=>{ const T0=Date.now(); let out=''; const p=spawn('node',[path.join(here,f)],{cwd:root}), t=setTimeout(()=>p.kill('SIGKILL'),600000); p.stdout.on('data',d=>out+=d); p.stderr.on('data',d=>out+=d); p.on('close',code=>{ clearTimeout(t); const o=out.split('\n').filter(l=>/FAIL|Error|^ {3}/.test(l)).slice(0,14).join('\n').slice(0,1800); console.log(`== ${f} ${Math.round((Date.now()-T0)/1000)}s\n${o?o+'\n':''}   -> ${code?'FAILED':'passed'}`); if(code&&!again.has(f)){ again.add(f); console.log('   (played with chance: tried once more)'); L.push(f); } else if(code) bad++; done(); }); });
const work=async()=>{ while(L.length) await one(L.shift()); }; await Promise.all([work(),work()]);
process.exit(bad?1:0);
