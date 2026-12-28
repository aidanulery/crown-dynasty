/* =====================================================================
   BUILDINGS THAT GROW WITH THEIR CITY. Every city building can be raised three times as the city does: a chapel becomes a parish church, then a
   cathedral, then a grand cathedral. The name, the gain, the work and the visitors grow with it. p.bld[k] is the level, 1 to 4, so whatever
   stood in an old save is simply at its first level. Every kingdom, governor and viceroy lives by the same conditions and the same prices.
   ===================================================================== */
const RANKS = {
 market:["Market","Covered market","Cloth hall","Grand bazaar"], guildhall:["Guildhall","Guild court","House of crafts","Palace of the guilds"], bank:["Counting house","Banking house","Exchange","Royal bank"], tavern:["Tavern","Coaching inn","Assembly rooms","Pleasure gardens"],
 chapel:["Chapel","Parish church","Cathedral","Grand cathedral"], hospital:["Hospital","Infirmary","Great hospital","School of physic"], library:["Library","Scholars' library","Great library","Library of the realm"], university:["University","University colleges","Great university","Royal academy"], printing:["Printing house","Press works","Publishers' row","Royal press"], observatory:["Observatory","Star tower","Royal observatory","Hall of the heavens"],
 blacksmith:["Blacksmith","Armourers' row","Royal armoury","Great arsenal"], mill:["Mill","Row of mills","Great mill","Mill quarter"], foundry:["Cannon foundry","Great foundry","Royal foundry","Ordnance works"], factory:["Factory","Steam works","Great works","Industrial quarter"], station:["Railway station","Terminus","Grand terminus","Central station"], power:["Power station","Dynamo hall","City power works","Palace of light"], architect:["Architects' tower","Master builders' tower","Great tower of plans","Royal tower of works"],
 barracks:["Barracks","Garrison house","Citadel barracks","Military academy"], watchtower:["Watchtower","Gate keep","Ring of towers","Great bastion"], granary:["Granary","Corn hall","Great storehouses","City reserve"], harbour:["Harbour","Stone quays","Great docks","Royal port"]};
const RANKMAX = 4, RANKUP = [0,1,1.8,3,4.5], RANKCOST = [0,1,1.6,2.6,4.2];
const RANKNEED = [null,{dev:1,pop:0},{dev:2,pop:1000},{dev:4,pop:1600},{dev:5,pop:2400,metro:true}];
const bl = (p,k) => { const v=p?.bld?.[k]; return v?clamp(Math.floor(+v)||1,1,RANKMAX):0; };
const rankName = (k,l) => RANKS[k][clamp(l,1,RANKMAX)-1];
const bldName = (p,k) => rankName(k,bl(p,k)||1);
/* what a building yields at its first level; RANKUP says how much more later */
const YIELDS = {market:{gold:12},tavern:{gold:6},harbour:{gold:6,food:3},mill:{food:4},granary:{food:3},library:{learn:1},university:{learn:3},printing:{learn:2,gold:5},observatory:{learn:2},architect:{learn:2},factory:{gold:30,timber:3,iron:3},station:{gold:15,food:5},power:{gold:40},guildhall:{timber:1,stone:1,iron:1,salt:1,peat:1}};
const yieldOf = (k,l,what) => { const v=YIELDS[k]?.[what]; return v&&l?Math.round(v*RANKUP[l]):0; };
const smithPts = l => [0,1,1.4,1.8,2.2][l];                    // smithies, barracks, banks and foundries count together, up to a limit
const ILL = {chapel:[1,.5,.44,.38,.32], hospital:[1,.34,.29,.24,.19]};
const illMult = p => pwIll(p)*qMul(p,"ill")*ILL.chapel[bl(p,"chapel")]*ILL.hospital[bl(p,"hospital")];
const towerDef = p => [0,.12,.17,.22,.28][bl(p,"watchtower")]+qSum(p,"wall")+gwEach(p,"wall");
const rankWork = l => l?60+40*(l-1):0;
const buildWork = p => Object.keys(BLD).reduce((s,k)=>s+rankWork(bl(p,k)),0);
/* an architects' tower draws up everything built or improved in its city, so none of it takes one of the crown's deeds. Ships, colonies, quarantines
   and moving the capital are not building, and still do. */
const noDeeds = p => bl(p,"architect")>0;
const deedOf = p => noDeeds(p)?"no deed":"1 deed";
/* in words, for one level */
function rankText(k,l){ const Y=YIELDS[k]||{}, L=[], names={gold:"gold",food:"food",learn:"learning",timber:"timber",iron:"iron"}; if(k==="guildhall") L.push(`+${yieldOf(k,l,"timber")} of every good`); else for(const x in Y) L.push(`+${yieldOf(k,l,x)} ${names[x]}`);
 if(k==="architect") L.unshift("building in this city costs no deeds"); if(k==="blacksmith") L.push(`fighting quality +${(.08*smithPts(l)).toFixed(2)}`); if(k==="foundry") L.push(`fighting quality +${(.1*smithPts(l)).toFixed(2)}`); if(k==="barracks") L.push(`${Math.round(6*smithPts(l))}% more militants rally`); if(k==="bank") L.push(`+${Math.round(8*smithPts(l))}% gold in the realm`);
 if(k==="chapel") L.push(`plague kills ${Math.round(100*(1-ILL.chapel[l]))}% fewer`); if(k==="hospital") L.push(`plague kills ${Math.round(100*(1-ILL.hospital[l]))}% fewer`); if(k==="watchtower") L.push(`walls ${Math.round(100*[0,.12,.17,.22,.28][l])}% stronger`); if(k==="harbour"&&l>1) L.push(`${l*4+4} moorings`);
 L.push(`work for ${rankWork(l)}`); if(DRAWS[k]) L.push(`${drawOf(k,l)} visitors`); if(l===RANKMAX) L.push("the realm's renown grows"); return L.join(", "); }
const drawOf = (k,l) => l?Math.round(DRAWS[k][1]*(1+.35*(l-1))):0;
/* ---------- raising one ---------- */
const rankPrice = (k,l) => ({g:Math.round(BLD[k].g*RANKCOST[l]/10)*10, r:Math.round(BLD[k].r*RANKCOST[l]/5)*5, kind:BLD[k].kind});
/* why it cannot be raised to the next level yet: "" if it can */
function rankWhy(p,k,l=bl(p,k)+1){ const N=RANKNEED[l], pop=p.pop??townPeople(p); if(!N) return "At its height"; const L=[]; if(N.metro&&!p.metro) L.push("a metropolis"); if(pop<N.pop) L.push(`${N.pop.toLocaleString()} people`); if(p.dev<N.dev) L.push(`development ${N.dev}`); return L.length?`Needs ${L.length>1?L.slice(0,-1).join(", ")+" and "+L.at(-1):L[0]}`:""; }
const canRaise = (p,k) => bl(p,k)>0&&bl(p,k)<RANKMAX&&!rankWhy(p,k);
function actRaise(p,k){ cityInit(p); const l=bl(p,k)+1; if(p.owner!==S.player||S.over||!canRaise(p,k)) return; const c=rankPrice(k,l), was=bldName(p,k); if(!canPay(c.g,c.r,c.kind)||!useAP(p)) return; payCost(c.g,c.r,c.kind); p.bld[k]=l; if(l>=3) bump(l-1); log(`The ${was.toLowerCase()} of ${p.name} is now ${aThing(rankName(k,l))}.`,l>=3); toast(`${p.name} has ${aThing(rankName(k,l))}.`); after(); }
const aThing = n => /s$/i.test(n)&&!/ of /.test(n)?n.toLowerCase():`${/^[aeiou]/i.test(n)&&!/^univ/i.test(n)?"an":"a"} ${n.toLowerCase()}`;
/* others: what could be built or raised here, with its price */
function cityChoices(p,inv){ const L=[]; for(const k in BLD){ const b=BLD[k], l=bl(p,k); if(!l){ if((!b.inv||inv(b.inv))&&(!b.port||p.port)&&!(b.dev&&p.dev<b.dev)) L.push({k,l:1,g:b.g,r:b.r,kind:b.kind}); } else if(canRaise(p,k)) L.push({k,l:l+1,...rankPrice(k,l+1)}); } return L; }
/* great buildings of a metropolis are talked about */
function rankSeason(){ let n=0; for(const p of owned(S.player)) for(const k in BLD) if(bl(p,k)===RANKMAX) n++; if(n) S.renown=clamp((S.renown||0)+Math.min(2,.25*n),-100,100); }

/* ---------- the panel: buildings by quarter ---------- */
const QNAME = {square:"Around the square",cloister:"Church and learning",works:"The workshops",garrison:"The garrison",water:"The waterfront"};
const quarterOf = k => k==="harbour"?"water":QUARTER[k];
function buildCard(p,k){ const B=BLD[k], l=bl(p,k), c=rankPrice(k,l+1), why=l?rankWhy(p,k):(B.dev&&p.dev<B.dev?`Needs development ${B.dev}`:""), pay=S.over||!canAct(p)||!canPay(c.g,c.r,c.kind);
 return `<div class="bcard ${l?"has":""}${CSEL===k?" sel":""}" data-bcard="${k}"><div class="ct"><b>${rankName(k,l||1)}</b>${l?dots(l,RANKMAX):""}</div><div class="meta">${l?cap1(rankText(k,l)):B.blurb}</div>${l>=RANKMAX?`<div class="meta">At its height.</div>`:l?btn(`Raise to ${aThing(rankName(k,l+1))}`,why?`${cap1(rankText(k,l+1))}`:`${costText(c.g,c.r,c.kind)} · ${deedOf(p)} · ${rankText(k,l+1)}`,()=>actRaise(p,k),why||pay):btn(`Build ${aThing(rankName(k,1))}`,`${costText(B.g,B.r,B.kind)} · ${deedOf(p)}`,()=>actBuilding(p,k),why||pay)}</div>`; }
function buildingsPanel(p){ const b=p.bld||{}, open=k=>OPENLED.has(`q_${p.id}_${k}`); let h=`<h4>Quarters and buildings</h4><p class="note">Buildings grow with their city: the second level needs ${RANKNEED[2].pop.toLocaleString()} people, the third ${RANKNEED[3].pop.toLocaleString()}, the fourth a metropolis of ${RANKNEED[4].pop.toLocaleString()}.</p>`;
 for(const q in QNAME){ const ks=Object.keys(BLD).filter(k=>quarterOf(k)===q&&(!BLD[k].port||p.port)&&(!BLD[k].inv||hasInv(BLD[k].inv)||b[k])); if(!ks.length) continue; const n=ks.filter(k=>bl(p,k)).length, up=ks.filter(k=>canRaise(p,k)).length; h+=`<details class="led quarter" data-led="q_${p.id}_${q}"${open(q)?" open":""}><summary>${QNAME[q]}${qRank(p,q)?`: ${qName(p,q)}`:""} <span class="meta">${n} of ${ks.length} built${up?` · <b class="good">${up} can be raised</b>`:""}</span></summary>${quarterCard(p,q)}${ks.sort((a,c)=>!!bl(p,c)-!!bl(p,a)).map(k=>buildCard(p,k)).join("")}</details>`; }
 const locked=INVENTIONS.filter(v=>!hasInv(v.k)&&Object.values(BLD).some(B=>B.inv===v.k)); if(locked.length) h+=`<p class="note">Still to be invented: ${locked.map(v=>`${Object.values(BLD).find(B=>B.inv===v.k).name.toLowerCase()} (${v.name.replace(/^The /,"").toLowerCase()})`).join(", ")}.</p>`; return h; }
