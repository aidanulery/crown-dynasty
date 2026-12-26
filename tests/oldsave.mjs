// A save from the last released version must still load and play on: node tests/oldsave.mjs [version]
import {launch,ok,finish} from './lib.mjs'; import fs from 'fs';
const v=process.argv[2]||'v0.5.3', g=await launch(); const old=await g.b.newPage(); await old.goto('file://'+process.cwd()+'/versions/'+v+'/index.html');
await old.evaluate(()=>{ document.getElementById('title').classList.add('hide'); newGame('albion','Edmund','m','Ashcombe',{age:30}); }); await old.evaluate(()=>{ for(let i=0;i<12;i++){ document.getElementById('endyear').click(); for(let n=0;n<40&&document.getElementById('modalbg').style.display==='flex';n++) document.querySelector('#mch .btn:not([disabled])').click(); } });
const sv=await old.evaluate(()=>localStorage.getItem('crown-dynasty-save-v12')); ok(sv,'old save made with '+v); await old.close();
await g.p.evaluate(s=>localStorage.setItem('crown-dynasty-save-v12',s),sv); await g.p.reload(); await g.wait(400); ok(!await g.p.$eval('#tcont',b=>b.disabled),'continue offered'); await g.p.$eval('#tcont',b=>b.click()); await g.wait(300);
const y=await g.S(s=>s.year*4+s.season); await g.season(8); ok(await g.S(s=>s.over)||await g.S(s=>s.year*4+s.season)===y+8,'eight more seasons played'); await finish(g);
