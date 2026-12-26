/* A reign begun on the map of v0.5.3 to v0.5.8 is carried over: every land, road, army and district moves to the same
   spot on the larger map, and the kingdoms of the east appear where they always were. Returns how many appeared. */
function toNewMap(){
 const M=OLDMAP, o=S, inv=new Map(); M.forEach((n,i)=>{ if(!inv.has(n)||o.tiles[i]===o.player) inv.set(n,i); });
 const keyed=x=>{ const y={}; for(const k in x||{}) if(M[+k]!=null) y[M[+k]]=x[k]; return y; }, one=i=>i==null?i:M[i]??i;
 const oldTiles=o.tiles, oldSeen=o.seen||[], oldHomes=o.homes||[];
 o.tiles=CELLS.map((c,n)=>inv.has(n)?oldTiles[inv.get(n)]??null:null); o.seen=CELLS.map((c,n)=>inv.has(n)?oldSeen[inv.get(n)]||0:0); o.homes=CELLS.map((c,n)=>inv.has(n)?oldHomes[inv.get(n)]??-1:-1);
 for(const k of ["devs","occ","unint"]) if(o[k]) o[k]=keyed(o[k]);
 const raw=Object.fromEntries(PLACES_RAW.map((p,k)=>[p.id,k])); for(const p of o.places) p.tile = raw[p.id]!=null&&PLACES_RAW[raw[p.id]].id===p.id ? TOWNCELL[raw[p.id]] : one(p.tile); for(const p of o.places){ o.tiles[p.tile]=p.owner; }
 const roads=L=>[...new Set((L||[]).map(k=>{ const [a,b]=k.split("-").map(x=>M[+x]); return a!=null&&b!=null&&a!==b&&NEI[a].includes(b)?rkey(a,b):null; }).filter(Boolean))];
 if(o.routes) o.routes=roads(o.routes); for(const r of Object.values(o.realms)) if(r.routes) r.routes=roads(r.routes);
 for(const d of o.districts||[]) d.tiles=[...new Set(d.tiles.map(one))]; for(const a of o.armies||[]){ a.tile=one(a.tile); if(a.dest!=null) a.dest=one(a.dest); } for(const e of o.expeditions||[]) if(e.tile!=null) e.tile=one(e.tile);
 // the east
 const taken=new Set(o.places.map(p=>p.tile)), born=new Set(); PLACES_RAW.forEach((p,k)=>{ if(o.places.some(q=>q.id===p.id)) return; const t=TOWNCELL[k]; if(taken.has(t)) return; const holder=o.tiles[t]; if(!holder&&o.realms[p.realm]&&!o.realms[p.realm].alive) return; const owner=holder||p.realm;
  o.places.push({id:p.id,name:o.histNames?HIST_TOWN[p.id]||p.name:p.name,x:p.x,y:p.y,owner,dev:1,base:p.capital?CAPITAL_PEOPLE:CITY_PEOPLE,fort:1,port:!!p.port,capital:!holder&&!!p.capital,tile:t}); taken.add(t); if(!holder){ o.tiles[t]=owner; born.add(owner); } });
 const at=Object.fromEntries(o.places.map((p,k)=>[p.id,k])); CELLS.forEach((c,n)=>{ if(c[1]<0) return; const p=PLACES_RAW[c[1]]; if(!inv.has(n)||!(o.homes[n]>=0)||REALMS[p.realm]?.east) if(at[p.id]!=null) o.homes[n]=at[p.id]; if(c[4]&&o.tiles[n]==null&&REALMS[p.realm]?.east&&born.has(p.realm)) o.tiles[n]=p.realm; });
 let made=0; for(const id of born) if(!o.realms[id]){ const r=REALMS[id], n=o.places.filter(p=>p.owner===id).length, ru=randomRuler(null,id); made++; const cap=o.places.filter(p=>p.owner===id); if(!cap.some(p=>p.capital)) cap[0].capital=true;
  o.realms[id]={id,name:o.histNames?HIST_REALM[id]?.[0]||r.name:r.name,color:r.color,gold:80*n,food:80,res:60,alive:true,atWar:[],truce:{},warStart:{},lost:{},ruler:ru,knights:Array.from({length:KNIGHT_SLOTS},()=>newKnight())}; }
 TOWNAT=new Map(o.places.map((p,k)=>[p.tile,k])); const old=new Set(o.places.filter(p=>!born.has(p.owner)).map(p=>p.id)); for(const p of o.places) if(!old.has(p.id)){ const ns=freeNeighbours(p.tile,p.owner).filter(j=>!devsAt(j).farm); for(const j of ns.slice(0,2)) (o.devs[j] ||= {}).farm={}; }
 fixHomes(); RLKEY=""; return made; }
