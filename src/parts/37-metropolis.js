/* =====================================================================
   METROPOLISES. A city that has stood for thirty years, grown crowded, filled with buildings, and draws people from elsewhere to trade
   or study can be raised once more. Its hinterland yields far more, and its walls are far harder to take; but it eats food and goods
   every season, and one that goes hungry loses its shine, then its name. p.metro = {since, short}. The same rules hold for every kingdom.
   ===================================================================== */
const METRO = {people:2000, blds:8, spec:2, visitors:300, years:30, g:1500, r:250, levels:4, near:25, far:10, gold:40, learn:3, food:20, goods:{timber:6,stone:4,iron:2,salt:4,peat:4}, falls:8, siege:2.5, men:1.6, walls:0.6};
const metroLive = p => !!p?.metro && !p.metro.short;
let METROS=[];   // rebuilt with the town list
function syncMetros(){ METROS=(S?.places||[]).filter(p=>p.metro); }
/* what a metropolis adds to works on this land: 2 beside it, 1 a land further, 0 otherwise */
function metroNear(i){ if(!METROS.length||!S.tiles[i]) return 0; let r=0; for(const p of METROS){ if(!metroLive(p)||p.owner!==S.tiles[i]) continue; if(NEI[i].includes(p.tile)) return 2; if(NEI[i].some(j=>NEI[j].includes(p.tile))) r=1; } return r; }
const metroBeside = i => METROS.find(p=>metroLive(p)&&p.owner===S.tiles[i]&&(NEI[i].includes(p.tile)||NEI[i].some(j=>NEI[j].includes(p.tile))));
const metrosOf = rid => METROS.filter(p=>p.owner===rid);
const metroNeed = (k,rid=S.player) => metrosOf(rid).length*(METRO.goods[k]||0);

/* ---------- who comes, and why ---------- */
const DRAWS = {market:["trade",60],harbour:["trade",80],bank:["trade",40],guildhall:["trade",30],tavern:["trade",25],station:["trade",60],factory:["trade",20], university:["study",140],library:["study",50],observatory:["study",70],printing:["study",40],architect:["study",25],chapel:["study",15]};
function metroVisitors(p){ const L=[]; for(const k in DRAWS) if(bl(p,k)) L.push({n:bldName(p,k),w:DRAWS[k][0],v:drawOf(k,bl(p,k))}); for(const k of gws(p)) if(GW[k].vis) L.push({n:GW[k].n,w:GW[k].give.learn?"study":"trade",v:GW[k].vis}); if(pw(p,"mon")) L.push({n:pwName("mon",pw(p,"mon")),w:"trade",v:8*pw(p,"mon")});
 const n=Math.min(6,routesOf(p.owner).filter(k=>k.split("-").includes(String(p.tile))).length); if(n) L.push({n:`${n} trade route${n>1?"s":""} into the city`,w:"trade",v:n*15});
 if(p.bld?.market&&p.owner===S.player){ const a=Object.keys(S.trade||{}).filter(r=>S.realms[r]?.alive).length+myDeals().length; if(a) L.push({n:"Trade with other kingdoms",w:"trade",v:Math.min(100,a*25)}); }
 const sum=w=>L.filter(x=>x.w===w).reduce((s,x)=>s+x.v,0); return {L, trade:sum("trade"), study:sum("study"), all:sum("trade")+sum("study")}; }
const cityYears = p => Math.floor((turn()-(p.founded??6000))/4);
const cityBlds = p => Object.keys(p.bld||{}).filter(k=>k!=="castle"&&p.bld[k]).length;
function metroTests(p){ const V=metroVisitors(p), pop=p.pop??townPeople(p); return [
 {n:"People",a:pop,b:METRO.people}, {n:"Buildings",a:cityBlds(p),b:METRO.blds}, {n:"Visitors a season",a:V.all,b:METRO.visitors,V}, {n:"Years as a city",a:cityYears(p),b:METRO.years}, {n:"Known for something (level)",a:specLvl(p),b:METRO.spec}].map(t=>({...t,ok:t.a>=t.b})); }
const metroReady = p => !p.metro && !(p.owner===S.player&&districtOf(p.tile)?.colonial) && metroTests(p).every(t=>t.ok);
function raiseMetro(p){ p.metro={since:turn(),short:0}; syncMetros(); }
function actMetro(p){ if(p.owner!==S.player||!metroReady(p)||S.over||!canPay(METRO.g,METRO.r,"charter")||!useAP(p)) return; payCost(METRO.g,METRO.r,"charter"); raiseMetro(p); bump(12); log(`${p.name} becomes a metropolis.`,true);
 modal({title:`${p.name}, a Metropolis`, body:`<p>The mayor asks for a larger chair. Three foreign guidebooks now describe ${p.name}, and two of them have been there.</p><div class="row"><span>Works beside it</span><span>+${METRO.near} or more</span></div><div class="row"><span>Works a land further</span><span>+${METRO.far} or more</span></div><div class="row"><span>The city</span><span>+${METRO.gold} gold, +${METRO.learn} learning, room for ${METRO.levels*PEOPLE_PER_DEV} more people</span></div><div class="row"><span>It consumes</span><span>${metroBill()}</span></div>`, choices:[{label:"Long may it grow"}]}); after(); }
const metroBill = () => `${METRO.food} food, ${goodsText(METRO.goods)} a season`;

/* ---------- each season ---------- */
function metroSeason(rid, out){ const G=rid===S.player?goodsOf(S):goodsOf(S.realms[rid]), hungry=rid===S.player?S.starving:S.realms[rid].starving; for(const p of metrosOf(rid)){ const lack=Object.keys(METRO.goods).filter(k=>(G[k]||0)<METRO.goods[k]); for(const k in METRO.goods) G[k]=Math.max(0,(G[k]||0)-METRO.goods[k]);
  if(!lack.length&&!hungry){ if(p.metro.short&&out) out.push(`${p.name} has all it needs again, and its markets are full.`); p.metro.short=0; continue; }
  p.metro.short=(p.metro.short||0)+1; const what=[hungry?"food":"",...lack.map(k=>GOODS[k].name.toLowerCase())].filter(Boolean).join(", "); if(p.metro.short>=3) p.pop=Math.max(MIN_TOWN_PEOPLE,Math.round(p.pop*0.96));
  if(p.metro.short>=METRO.falls){ delete p.metro; log(`${p.name} is a metropolis no longer.`,rid===S.player); out?.push(`<b>${p.name} is a metropolis no longer.</b> Two years without enough ${what} have emptied its grand streets.`); }
  else out?.push(`<b>${p.name} goes short of ${what}.</b> Its hinterland yields as any other land until it is supplied${p.metro.short>=3?", and people are leaving":""}. ${METRO.falls-p.metro.short} more season${METRO.falls-p.metro.short>1?"s":""} like this and it is a metropolis no longer.`); } syncMetros(); }

/* ---------- other kingdoms: the same tests, the same price, the same deed ---------- */
function aiMetro(r){ if(r.gold<METRO.g||metrosOf(r.id).length>=1) return; const E=economy(r.id); for(const p of owned(r.id)) if((r.ap>0||noDeeds(p))&&metroReady(p)&&E.netFood>=METRO.food+5&&Object.keys(METRO.goods).every(k=>E.goods[k]>=METRO.goods[k]||goodsOf(r)[k]>=METRO.goods[k]*20)){ if(!aiPay(r,METRO.g,METRO.r,!noDeeds(p),"charter")){ aiMarket(r,METRO.r,"charter"); return; } raiseMetro(p); log(`${p.name} in ${r.name} becomes a metropolis.`); if(known(r.id)) ABROAD.push(`${p.name}, in ${r.name}, has become a metropolis.`); return; } }
function aiCityBuild(r,p){ if(!p.capital&&p.dev<4) return; cityInit(p); const L=cityChoices(p,()=>false).filter(c=>r.gold>=c.g*2), c=pick(L); if(c&&aiPay(r,c.g,c.r,!noDeeds(p),c.kind)){ p.bld[c.k]=c.l; if(c.l>=3&&known(r.id)) ABROAD.push(`${p.name}, in ${r.name}, now has ${aThing(rankName(c.k,c.l))}.`); } }

/* ---------- the panel, in the city and on the Cities page ---------- */
function metroPanel(p){ if(p.metro){ const s=p.metro.short||0; return `<div class="inset">${sec("The metropolis",`since ${when(p.metro.since)}`)}${s?`<div class="notice bad">${ic("warn",16)}<span>It went short ${s} season${s>1?"s":""} running. At ${METRO.falls} it is a metropolis no longer.</span></div>`:""}<div class="facts"><span>${ic("star",14)} works beside it +${METRO.near}, a land further +${METRO.far}</span><span>${ic("gold",14)} +${METRO.gold} gold, +${METRO.learn} learning</span><span>${ic("shield",14)} far harder to take</span></div><div class="meta">Consumes ${metroBill()}.</div></div>`; }
 const T=metroTests(p), ok=T.filter(t=>t.ok).length, V=T[2].V, col=districtOf(p.tile)?.colonial;
 return `<details class="led metro" data-led="m_${p.id}"${OPENLED.has("m_"+p.id)?" open":""}><summary>Road to a metropolis: ${ok} of ${T.length}</summary>${T.map(t=>`<div class="lab"><span>${ic(t.ok?"ok":"clock",14)} ${t.n}</span><b class="${t.ok?"good":""}">${t.a.toLocaleString()} of ${t.b.toLocaleString()}</b></div>${meter(Math.min(100,100*t.a/t.b),t.ok?"good":"")}`).join("")}<div class="meta">${V.L.length?`Visitors: ${V.L.map(x=>`${x.n.toLowerCase()} ${x.v}`).join(", ")}. ${V.trade} come to trade, ${V.study} to study.`:"No one comes here to trade or study yet. Markets, harbours and trade routes bring merchants; libraries and universities bring scholars."}</div><div class="btnrow">${btn("Raise it to a metropolis",`${costText(METRO.g,METRO.r,"charter")} · ${deedOf(p)} · then ${metroBill()}`,()=>actMetro(p),col?"Not in a colonial district":ok<T.length?`${T.length-ok} condition${ok<T.length-1?"s":""} still to meet`:S.over||!canAct(p)||!canPay(METRO.g,METRO.r,"charter"))}</div></details>`; }
