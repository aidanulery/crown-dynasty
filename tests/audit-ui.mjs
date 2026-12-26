// Lists every button on every tab at several points of a reign: node tests/audit-ui.mjs > file
import {launch} from './lib.mjs';
const g=await launch(); const all=new Map();
const tabs=await (await g.start(), g.ev(()=>[...document.querySelectorAll('#notches button')].map(b=>b.dataset.p||null)));
const grab=async where=>{ for(const x of await g.ev(()=>[...document.querySelectorAll('#panel .btn,#card .btn,#cpanel .btn,.cside .btn')].filter(b=>b.offsetParent).map(b=>{ const s=b.querySelector('small')?.textContent||''; return {l:b.textContent.replace(s,'').trim(), s, d:b.disabled}; }))){
  const key=where+' :: '+x.l.replace(/\d[\d,]*/g,'#').replace(/[A-Z][\p{L}’'-]+( (of|the) [A-Z][\p{L}’'-]+)*/gu,(m,_,__,o)=>o===0?m:'@'); const v=all.get(key)||{n:0,dis:0,noReason:0,ex:x}; v.n++; if(x.d){ v.dis++; if(!x.s) v.noReason++; } all.set(key,v); } };
for(const stage of [0,1,2]){
 if(stage){ await g.ev(st=>{ const s=cdState(); s.gold=st===1?0:20000; for(const k in s.goods) s.goods[k]=st===1?0:2000; s.ap=st===1?0:3; render(); },stage); }
 for(const t of tabs.filter(Boolean)){ await g.page(t); await g.wait(30); await grab(t); }
 await g.ev(()=>{ document.querySelector('#notches .on')?.click(); });
 const {mine,town}=await g.S(s=>({mine:s.tiles.map((o,i)=>o===s.player&&!s.places.some(p=>p.tile===i)?i:-1).filter(i=>i>=0).slice(0,12), town:s.places.find(p=>p.owner===s.player).id}));
 for(const i of mine){ await g.ev(i=>actHireCrew(i),i); await g.ev(()=>[...document.querySelectorAll('#card .btn')].find(b=>/^Done/.test(b.textContent))?.click()); await grab('land card'); }
 await g.ev(id=>{ openCity(id); render(); },town); await grab('city map'); await g.ev(()=>{ closeCity(); render(); });
 if(stage===0) await g.season(6);
}
console.log('tabs',tabs.length,'blank',tabs.filter(x=>!x).length);
for(const [k,v] of [...all].sort()) console.log(`${k} | seen ${v.n} disabled ${v.dis} noReason ${v.noReason} | ${v.ex.s.slice(0,110)}`);
console.log('ERR',g.errs); await g.done();
