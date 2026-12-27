/* =====================================================================
   LIVING CITIES. People come, stay and multiply where there is bread, health, work and quiet, and they need roofs. How many a city can give
   work to follows from its development, its buildings and the works around it; how fast it fills depends on how life is there.
   People may crowd in beyond the homes for a while, which breeds sickness and anger, and then they leave. Every kingdom lives by this.
   ===================================================================== */
const HOMES = {house:{n:"house",cap:25,g:8}, row:{n:"row house",cap:60,g:22,r:1,dev:3,from:"plain houses"}, ten:{n:"tenement",cap:140,g:55,r:3,dev:5,from:"row houses, then plain houses"}};
const rowsOf = p => p.rows||0, tensOf = p => p.tens||0, plainOf = p => Math.max(0,(p.houses||0)-rowsOf(p)-tensOf(p));
const housing = p => plainOf(p)*HOMES.house.cap+rowsOf(p)*HOMES.row.cap+tensOf(p)*HOMES.ten.cap+landHomes(p);
/* in plain houses: what is standing, and what is still missing (or, below that, to spare) */
const housesNeeded = p => (p.houses||0)+Math.ceil(((p.pop??townPeople(p))-housing(p))/PEOPLE_PER_HOUSE);
const crowding = p => (p.pop??townPeople(p))/Math.max(1,housing(p));
const cityWorks = p => { let n=0; const seen=new Set([p.tile]); let ring=[p.tile]; for(let d=0;d<2;d++){ const nx=[]; for(const i of ring) for(const j of NEI[i]) if(!seen.has(j)&&S.tiles[j]===p.owner){ seen.add(j); nx.push(j); if(hasDevs(j)&&!devsAt(j).village) n++; } ring=nx; } return n; };
/* how many people the city can give work to */
const cityWork = p => townPeople(p)+buildWork(p)+landWork(p)+25*Math.min(10,cityWorks(p))+(specOf(p)?80*specLvl(p):0);

function cityGrowth(p){ const mine=p.owner===S.player, pop=p.pop??townPeople(p), work=cityWork(p), b=p.bld||{}, d=mine?districtOf(p.tile):null, un=d?.unrest||0, r=S.realms[p.owner], starving=mine?S.starving:r?.starving, L=[], add=(n,v)=>{ if(v) L.push({n,v}); };
 add("Families and newcomers",0.010); if(starving) add("Hunger",-0.03); else if((mine?S.food:r?.food||0)>60) add("Full granaries",0.003); if(mine&&relief()) add("Food relief",0.003);
 if(p.sick) add("Sickness",-0.012); if(b.hospital) add("Hospital",0.002); if(b.chapel) add("Chapel",0.002); if(b.tavern) add("Tavern",0.001); if(b.power) add("Electric light",0.003);
 add("Clean water",0.001*pw(p,"water")); add("Green places to walk",0.001*pw(p,"park")); add(pop<work*0.92?"Work to be had":"",pop<work*0.92?0.006:0); if(pop<townPeople(p)*0.6) add("Empty streets to fill",0.015);
 if(mine){ if(d) add(un===0?"A contented district":un>=4?"Riots":un>=2?"Unrest":"",un===0?0.003:un>=4?-0.014:un>=2?-0.006:0); const t=taxOf().regrow; if(t!==1) add(t>1?"Low taxes":"Heavy taxes",+((t-1)*0.008).toFixed(4)); }
 const s=specOf(p); if(s==="fort") add("Soldiers' town",-0.002*specLvl(p)); if(s==="port") add("Ships and strangers",0.002*specLvl(p));
 let g=L.reduce((a,x)=>a+x.v,0); const c=crowding(p), hold=[]; if(starving) hold.push("hunger"); if(p.sick) hold.push("sickness"); if(un>=2) hold.push("unrest");
 if(g>0&&pop>=work){ g=0; hold.push("no more work: develop the city, or put up or raise buildings"); } if(pop>work*1.12) g=Math.min(g,-0.005);
 if(c>1.12&&g>0){ g=0; hold.push("no homes left"); } else if(c>=1&&g>0){ g*=0.4; hold.push("too few homes"); }
 return {rate:clamp(g,-0.03,0.035), L, hold, work, crowd:c, homes:Math.max(0,housesNeeded(p)-(p.houses||0)), next:Math.round(pop*clamp(g,-0.03,0.035))}; }
function regrow(rid){ for(const t of owned(rid)){ if(t.hungryT===turn()) continue; cityInit(t); const G=cityGrowth(t); t.pop=Math.max(MIN_TOWN_PEOPLE,Math.min(Math.max(t.pop,Math.ceil(G.work)),t.pop+(G.rate>0?Math.ceil(t.pop*G.rate):Math.round(t.pop*G.rate)))); } }
/* sickness finds crowded rooms, foreign ships and smoke */
const sickRisk = p => { const c=crowding(p), s=specOf(p), l=specLvl(p); return pwSick(p)*(c>1.12?2.2:c>1?1.4:1)*(1+0.3*Math.min(1,tensOf(p)/20))*(s==="port"?1+0.25*l:s==="craft"?1+0.15*l:s==="holy"?1-0.2*l:1); };
function housingSeason(summary){ for(const p of S.places){ if(!S.realms[p.owner]?.alive) continue; cityInit(p); specSeason(p,summary); const c=crowding(p); if(c<=1.2) { if(p.owner===S.player&&c>1.08&&turn()-(p.cryT??-99)>=4){ p.cryT=turn(); summary.push(`<b>${p.name} is crowded.</b> ${p.pop.toLocaleString()} people share homes for ${housing(p).toLocaleString()}. Build ${housesNeeded(p)-p.houses} more houses.`); } continue; }
  const leave=Math.ceil((p.pop-housing(p)*1.2)*0.35); p.pop=Math.max(MIN_TOWN_PEOPLE,p.pop-leave); if(p.owner===S.player){ S.left=(S.left||0)+leave; summary.push(`<b>${leave.toLocaleString()} people left ${p.name}</b>, tired of sleeping four to a bed. Build more houses there.`); } } }
/* homes of a larger kind take the place of smaller ones on the same plots */
function rebuildCount(p,k){ return k==="row"?plainOf(p):plainOf(p)+rowsOf(p); }
function rebuildHomes(p,k,n){ if(k==="row"){ p.rows=rowsOf(p)+n; } else { const a=Math.min(n,rowsOf(p)); p.rows=rowsOf(p)-a; p.tens=tensOf(p)+n; } }
function actRebuild(p,k,n){ const H=HOMES[k]; n=Math.min(n,rebuildCount(p,k)); if(n<1||p.dev<H.dev||S.over||!canPay(H.g*n,H.r*n,"build")||!useAP()) return; payCost(H.g*n,H.r*n,"build"); rebuildHomes(p,k,n); toast(`${n} ${H.n}s now stand in ${p.name}: homes for ${housing(p).toLocaleString()}.`); after(); }
function actHouses(p, n){ cityInit(p); const free = plotsOf(p) - p.houses; n = Math.min(n, free); if(n<=0 || S.over || S.gold < n*HOUSE_COST || !useAP()) return; S.gold -= n*HOUSE_COST; p.houses += n; toast(`${n} new house${n>1?"s":""} raised in ${p.name}.`); after(); }

/* ---------- what a city is known for ----------
   Earned by what is built there. The first building of each list is the one it cannot do without; two of the list make it known, three make it
   famous, four make it great (and that takes 1,500 people). A city is known for one thing at a time. */
const SPEC = {
 port:{n:"Trade port",of:["harbour","market","tavern","guildhall","bank","station"],gain:l=>`+${10*l} gold a season, and faster growth`,pain:"ships bring sickness more often",ic:"ship"},
 univ:{n:"University town",of:["university","library","printing","observatory","chapel"],gain:l=>`+${2*l} learning a season`,pain:l=>`scholars pay no tax: −${4*l} gold`,ic:"book"},
 fort:{n:"Fortress city",of:["barracks","watchtower","blacksmith","granary","foundry"],gain:l=>`walls ${15*l}% stronger, garrison ${10*l}% larger, levy ${3*l}% larger`,pain:l=>`slower growth, and −${4*l} gold for the garrison`,ic:"shield"},
 holy:{n:"Holy city",of:["chapel","hospital","library","granary","university"],gain:l=>`renown grows, less sickness${l>=2?", and its district grows calm":""}`,pain:l=>`alms and pilgrims cost ${4*l} gold`,ic:"star"},
 craft:{n:"City of crafts",of:["guildhall","blacksmith","mill","foundry","factory"],gain:l=>`+${2*l} timber, stone and iron a season`,pain:"smoke and foul water: more sickness",ic:"town"},
 bank:{n:"City of bankers",of:["bank","market","guildhall","printing"],gain:l=>`+${3*l}% gold in the whole realm`,pain:"worth nothing while we are at war",ic:"gold"}};
const specCount = (p,k) => p.bld?.[SPEC[k].of[0]] ? SPEC[k].of.filter(b=>p.bld[b]).length : 0;
const specRank = (p,k) => { const n=specCount(p,k); return n>=4&&(p.pop??0)>=1500?3:n>=3?2:n>=2?1:0; };
const specOf = p => p?.spec&&SPEC[p.spec]&&specRank(p,p.spec)>0?p.spec:null;
const specLvl = p => specOf(p)?specRank(p,p.spec):0;
const SPECWORD = ["","known","famous","great"];
function specSeason(p,out){ if(p.spec&&!specOf(p)) p.spec=null; if(!p.spec){ const k=Object.keys(SPEC).filter(k=>specRank(p,k)>0).sort((a,b)=>specRank(p,b)-specRank(p,a)||specCount(p,b)-specCount(p,a))[0]; if(k){ p.spec=k; if(p.owner===S.player){ out?.push(`<b>${p.name} is becoming known as a ${SPEC[k].n.toLowerCase()}.</b> ${cap1(SPEC[k].gain(1))}.`); log(`${p.name} becomes a ${SPEC[k].n.toLowerCase()}.`,true); } } }
 if(p.owner===S.player&&specOf(p)==="holy"){ S.renown=clamp((S.renown||0)+0.2*specLvl(p),-100,100); const d=districtOf(p.tile); if(specLvl(p)>=2&&d?.unrest) d.unrest=Math.max(0,d.unrest-1); } }
function specBonus(p,B,rid){ const k=specOf(p), l=specLvl(p); if(!k) return; if(k==="port") B.gold+=10*l; if(k==="univ"){ B.learn+=2*l; B.gold-=4*l; } if(k==="fort"){ B.gold-=4*l; B.rally+=0.03*l; } if(k==="holy") B.gold-=4*l; if(k==="craft") for(const g of ["timber","stone","iron"]) B.goods[g]+=2*l; if(k==="bank"&&!S.realms[rid].atWar.length) B.goldMul+=0.03*l; }
function actSpec(p,k){ if(p.owner!==S.player||S.over||p.spec===k||!specRank(p,k)||turn()-(p.specT??-99)<8) return; p.spec=k; p.specT=turn(); log(`${p.name} turns to being a ${SPEC[k].n.toLowerCase()}.`); toast(`${p.name} will be known as a ${SPEC[k].n.toLowerCase()}.`); after(); }

/* ---------- panels ---------- */
const txt = (x,l) => typeof x==="function"?x(l):x;
function growthPanel(p){ const G=cityGrowth(p), pop=p.pop??townPeople(p), h=housing(p); return `<div class="inset growth"><div class="lab"><span>People</span><b>${pop.toLocaleString()} <span class="${G.next>0?"good":G.next<0?"bad":""}">${G.next>0?"+":""}${G.next} a season</span></b></div>${meter(Math.min(100,100*pop/G.work),pop>=G.work?"warn":"good","How much of the city's work is taken")}<div class="meta">Work for ${G.work.toLocaleString()}</div>
 <div class="lab"><span>Homes</span><b class="${G.homes?"bad":""}">${G.homes?`${G.homes} houses short`:`room for ${Math.max(0,h-pop).toLocaleString()} more`}</b></div>${meter(Math.min(100,100*pop/Math.max(1,h)),G.crowd>1.12?"bad":G.crowd>0.97?"warn":"good","How full the homes are")}
 ${G.hold.length?`<div class="notice ${G.crowd>1.12||p.sick?"bad":"warn"}">${ic("warn",16)}<span>Held back by ${G.hold.join(", ")}.</span></div>`:""}<details class="led" data-led="g_${p.id}"${OPENLED.has("g_"+p.id)?" open":""}><summary>Why it grows</summary>${G.L.filter(x=>x.n).map(x=>`<div class="row"><span>${x.n}</span><span class="${x.v>0?"good":"bad"}">${x.v>0?"+":"−"}${(Math.abs(x.v)*100).toFixed(1)}%</span></div>`).join("")}</details></div>`; }
function specPanel(p){ const cur=specOf(p), l=specLvl(p), wait=8-(turn()-(p.specT??-99)); let h=`<div class="inset">${sec("What it is known for",cur?`${SPECWORD[l]}: level ${l} of 3`:"nothing yet")}`; if(cur){ const s=SPEC[cur]; h+=`<div class="ct"><b>${ic(s.ic,18)} ${s.n}</b><span>${dots(l,3)}</span></div><div class="facts"><span class="good">${ic("ok",14)} ${txt(s.gain,l)}</span><span class="bad">${ic("warn",14)} ${txt(s.pain,l)}</span></div>`; }
 h+=`<details class="led" data-led="s_${p.id}"${OPENLED.has("s_"+p.id)?" open":""}><summary>${cur?"Others it could be":"What it could be"}</summary>${Object.keys(SPEC).filter(k=>k!==cur&&(k!=="port"||p.port)).map(k=>{ const s=SPEC[k], n=specCount(p,k), r=specRank(p,k); return `<div class="lab"><span>${ic(s.ic,14)} ${s.n}</span>${dots(r,3)}</div><div class="meta">${s.of.map((b,i)=>`<span class="${p.bld?.[b]?"good":""}">${p.bld?.[b]?"✓ ":""}${BLD[b].name}${i?"":" (needed)"}</span>`).join(", ")}</div><div class="meta">${cap1(txt(s.gain,Math.max(1,r)))}; ${txt(s.pain,Math.max(1,r))}.</div>${r&&cur?`<div class="btnrow">${btn(`Become a ${s.n.toLowerCase()}`,"free · at most once in two years",()=>actSpec(p,k),S.over||(wait>0?`Not for ${wait} more season${wait>1?"s":""}`:false))}</div>`:""}`; }).join("")}<p class="note">Two buildings of a kind make a city known, three famous. Four make it great, once 1,500 people live there.</p></details></div>`; return h; }
function homesPanel(p,L){ const free=L.houseSlots-p.houses, need=Math.max(0,housesNeeded(p)-p.houses), all=Math.min(free,Math.max(5,need+Math.ceil(p.houses*0.06))), b=(n)=>btn(n===1?"Build a house":`Build ${n} houses`,`${n*HOUSE_COST} gold · 1 deed · homes for ${n*PEOPLE_PER_HOUSE}`,()=>actHouses(p,n),S.over||!canAct()||free<n||S.gold<n*HOUSE_COST), kinds=["row","ten"].map(k=>{ const H=HOMES[k], can=rebuildCount(p,k), n=Math.min(10,can), less=k==="row"?HOMES.house.cap:rowsOf(p)>=n?HOMES.row.cap:HOMES.house.cap; return btn(`Rebuild ${n||10} as ${H.n}s`,`${costText(H.g*(n||10),H.r*(n||10),"build")} · 1 deed · homes for ${(n||10)*(H.cap-less)} more on the same plots${k==="ten"?" · sickness finds them sooner":""}`,()=>actRebuild(p,k,10),S.over||(p.dev<H.dev?`Needs a city of development ${H.dev}`:!n?"No smaller houses left":!canAct()||!canPay(H.g*n,H.r*n,"build"))); }).join("");
 return `<h4>Homes</h4><div class="facts"><span>${plainOf(p)} houses</span>${rowsOf(p)?`<span>${rowsOf(p)} row houses</span>`:""}${tensOf(p)?`<span>${tensOf(p)} tenements</span>`:""}<span>homes for ${housing(p).toLocaleString()}</span></div><p class="note">${free>0?`Room for ${free} more along the streets; developing the city lays out more.`:"Every plot along the streets is built. Develop the city, or rebuild with larger homes."}</p><div class="btnrow">${free>0?btn(`Build what is needed: ${all}`,`${all*HOUSE_COST} gold · 1 deed · a few to spare`,()=>actHouses(p,all),S.over||!canAct()||S.gold<all*HOUSE_COST):""}${b(1)}${b(20)}${kinds}</div>`; }
