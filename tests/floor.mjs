// Every good is made, at least three a season, whatever happens
import {launch,ok,finish} from './lib.mjs';
const g=await launch(); await g.start('magyara','Mátyás','m',{age:30}); await g.close('Continue|Not');
const low=()=>g.ev(()=>Object.values(S.realms).filter(r=>r.alive&&owned(r.id).length).flatMap(r=>{ const E=economy(r.id); return [...GOOD_KEYS.map(k=>[r.id,k,E.goods[k]]),[r.id,'food',E.royalFood]]; }).filter(x=>!(x[2]>=3)));
ok(!(await low()).length,'every realm makes three of everything at the start');
const big=await g.ev(()=>{ const i=S.tiles.findIndex((o,i)=>o===S.player&&!TOWNAT.has(i)&&!hasDevs(i)); S.devs[i]={ironworks:{lvl:1}}; const v=economy(S.player).goods.iron; delete S.devs[i]; return v; }); ok(big===12||big===18,'it is a floor, not a bonus',big);
await g.ev(()=>{ S.routes=[]; S.devs={}; const cap=owned(S.player)[0].tile; for(let i=0;i<S.tiles.length;i++) if(S.tiles[i]===S.player&&!TOWNAT.has(i)) S.tiles[i]=null; for(const p of owned(S.player)) if(p.bld) p.bld={}; render(); });
ok(!(await low()).length,'even with no land, no roads and no buildings');
const d=await g.ev(()=>{ S.season=0; S.events=[]; S.deals=[]; S.offerT=9e9; const a={...S.goods}; endSeason(); return GOOD_KEYS.map(k=>S.goods[k]-a[k]); }); ok(d.every(x=>x===3),'and it reaches the stores',d.join()); await g.close();
await g.page('treasury'); ok(/at least 3 of each/.test(await g.text()),'the treasury says so'); await finish(g);
