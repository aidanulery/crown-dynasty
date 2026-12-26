// Runs every test in this folder. Build first: node tools/build.mjs && node tests/run.mjs
import {spawnSync} from 'child_process'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)), root=path.resolve(here,'..'); let bad=0;
for(const f of fs.readdirSync(here).filter(f=>f.endsWith('.mjs')&&!['run.mjs','lib.mjs','audit-ui.mjs','sim.mjs'].includes(f))){ console.log('== '+f); const r=spawnSync('node',[path.join(here,f)],{cwd:root,encoding:'utf8',timeout:600000}); const out=(r.stdout+r.stderr).split('\n').filter(l=>/FAIL|Error|^ {3}/.test(l)).slice(0,14).join('\n'); if(out) console.log(out.slice(0,1800)); if(r.status){ bad++; console.log('   -> FAILED'); } else console.log('   -> passed'); }
process.exit(bad?1:0);
