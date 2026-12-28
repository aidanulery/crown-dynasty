/* =====================================================================
   QUARTERS. Buildings of a kind stand together, and the more there are and the greater they grow, the more their quarter becomes a place of its
   own: a name, roofs and trades of its own, something it gives the city, and at the second rank a charter that turns it one way or another.
   Nothing here is bought except the charter: the rank follows from the buildings. p.chart = {quarter: "a"|"b"}, p.qn = names we chose.
   The rules are the same for every kingdom.
   ===================================================================== */
const QTR = {
 square:{at:[3,7,12], pal:"bank", names:["Goldsmiths' Row","The Mercers","Market Side","The Exchange","Silk Street","Saturday Side"], give:[{},{gold:5},{gold:11},{gold:18}],
  a:{n:"Free fairs",d:"+10 gold, and anger grows a little",g:{gold:10},un:.08}, b:{n:"Sworn guilds",d:"+2 of every good",g:{timber:2,stone:2,iron:2,salt:2,peat:2}}},
 cloister:{at:[3,8,14], pal:"univ", names:["The Close","Scholars' Hill","St Anne's","The Cloisters","Bell Yard","Candle Hill"], give:[{},{learn:1},{learn:2},{learn:4}],
  a:{n:"Free schools",d:"+3 learning",g:{learn:3}}, b:{n:"Almshouses",d:"sickness kills 15% fewer, people come faster",ill:.85,grow:.001}},
 works:{at:[3,8,14], pal:"craft", names:["Hammer Side","Smoke End","The Tanneries","Anvil Row","Bellows Lane","Soot Hill"], give:[{},{timber:2,iron:2},{timber:4,iron:4},{timber:6,iron:6,stone:3}],
  a:{n:"Night shifts",d:"+5 timber, stone and iron, but fewer people come",g:{timber:5,stone:5,iron:5},grow:-.002}, b:{n:"The apprentices' holiday",d:"people come faster, and anger cools",grow:.002,un:-.15}},
 garrison:{at:[3,6,10], pal:"fort", names:["Drum Hill","The Ramparts","Pike Street","Captain's Side","Powder End","Trumpet Yard"], give:[{},{wall:.05},{wall:.1},{wall:.16}],
  a:{n:"The town watch",d:"anger cools",un:-.3}, b:{n:"The drill yard",d:"5% more militants rally",rally:.05}},
 water:{at:[2,4,6], pal:"port", names:["Rope Walk","The Strand","Herring Side","Anchor Quay","Tar Lane","The Moorings"], give:[{},{food:2},{food:4},{food:7}],
  a:{n:"Free port",d:"+10 gold, but ships bring sickness more often",g:{gold:10},sick:1.15}, b:{n:"The fish market",d:"+6 food",g:{food:6}}}};
const QRANK = ["","A quarter of its own","A renowned quarter","A famous quarter"], CHARTER = {g:150,r:0};
const qPts = (p,q) => q==="water"?bl(p,"harbour")+(specOf(p)==="port"?1:0)+landOf(p).filter(x=>x.k==="fish").reduce((s,x)=>s+(x.l||1),0):Object.keys(QUARTER).reduce((s,k)=>s+(QUARTER[k]===q?bl(p,k):0),0);
const qRank = (p,q) => q==="water"&&!bl(p,"harbour")?0:QTR[q].at.filter(n=>qPts(p,q)>=n).length;
const qChart = (p,q) => qRank(p,q)>=2&&p.chart?.[q]?QTR[q][p.chart[q]]:null;
const qName = (p,q) => p.qn?.[q]||QTR[q].names[hashStr(p.id+q+(p.seed||0))%QTR[q].names.length];
const qSum = (p,k) => Object.keys(QTR).reduce((s,q)=>s+(QTR[q].give[qRank(p,q)][k]||0)+(qChart(p,q)?.g?.[k]||0),0);
const qEach = (p,k) => Object.keys(QTR).reduce((s,q)=>s+(qChart(p,q)?.[k]||0),0);
const qMul = (p,k) => Object.keys(QTR).reduce((s,q)=>s*(qChart(p,q)?.[k]||1),1);
function qBonus(p,B){ for(const k of ["gold","food","learn"]) B[k]+=qSum(p,k); for(const k in B.goods) B.goods[k]+=qSum(p,k); B.rally+=qEach(p,"rally"); }
const qGives = (q,r) => { const L=Object.entries(QTR[q].give[r]).map(([k,v])=>k==="wall"?`walls ${Math.round(v*100)}% stronger`:`+${v} ${k==="learn"?"learning":k}`); return L.join(", "); };
function actCharter(p,q,k){ if(p.owner!==S.player||S.over||qRank(p,q)<2||p.chart?.[q]===k||!canPay(CHARTER.g,0,"build")||!useAP(p)) return; payCost(CHARTER.g,0,"build"); (p.chart ||= {})[q]=k; log(`${qName(p,q)} in ${p.name} receives a charter: ${QTR[q][k].n.toLowerCase()}.`); toast(`${qName(p,q)} has its charter.`); after(); }
function renameQuarter(p,q){ modal({title:"Name the Quarter", body:`<label for="qname">What people call it</label><input id="qname" value="${qName(p,q).replace(/&/g,"&amp;").replace(/"/g,"&quot;")}" maxlength="24">`, choices:[{label:"Save",fn:()=>{ const n=cleanName($("qname")?.value); if(n) (p.qn ||= {})[q]=n; after(); }},{label:"Leave it"}]}); }
/* once a season, everywhere: charters stir or soothe, others grant theirs, and fire finds wooden streets */
function quarterSeason(out){ for(const p of S.places){ const r=S.realms[p.owner], mine=p.owner===S.player; if(!r?.alive||!p.bld) continue;
  if(mine){ const d=districtOf(p.tile), u=qEach(p,"un"); if(d&&u&&Math.random()<Math.abs(u)) d.unrest=clamp((d.unrest||0)+Math.sign(u),0,6); for(const q in QTR){ const n=qRank(p,q), was=p.qr?.[q]||0; if(n!==was){ (p.qr ||= {})[q]=n; if(n>was){ out?.push(`<b>${qName(p,q)}</b> in ${p.name} is now ${["","a quarter of its own","renowned","famous"][n]}: ${qGives(q,n)}.${n===2?" It can be given a charter.":""}`); if(n===3) bump(3); } } } }
  else { for(const q in QTR) if(qRank(p,q)>=2&&!p.chart?.[q]&&r.gold>CHARTER.g*3&&Math.random()<.1&&aiPay(r,CHARTER.g,0,!noDeeds(p),"build")){ (p.chart ||= {})[q]=pick(["a","b"]); break; }
   if(Math.random()<fireRisk(p)) burnHouses(p,.12); } } }
const fireRisk = p => (p.houses||0)<30?0:.006*(1-.25*pw(p,"water"));
function burnHouses(p,part){ const n=Math.max(2,Math.round(plainOf(p)*part*(1-.25*pw(p,"water")))), k=Math.min(n,plainOf(p)); p.houses-=k; return k; }
/* ---------- the panel: a card at the head of each quarter's buildings ---------- */
function quarterCard(p,q){ const r=qRank(p,q), Q=QTR[q], pts=qPts(p,q), next=Q.at[r], ch=p.chart?.[q]; return `<div class="qcard" data-qcard="${q}"><div class="ct"><b>${qName(p,q)}</b>${dots(r,3)}</div><div class="meta">${r?`${QRANK[r]}: ${qGives(q,r)}. `:""}${next?`${next-pts} more building level${next-pts===1?"":"s"}${q==="water"?" of the harbor or fishing hamlets":""} make${next-pts===1?"s":""} it ${["a quarter of its own","renowned","famous"][r]} (${qGives(q,r+1)}).`:""}</div>${r>=2?["a","b"].map(k=>btn(`${ch===k?"✓ ":""}${Q[k].n}`,ch===k?`${Q[k].d}`:`${costText(CHARTER.g,0,"build")} · ${deedOf(p)} · ${Q[k].d}${ch?" · takes the place of the other":""}`,()=>actCharter(p,q,k),ch===k?"Its charter":S.over||!canAct(p)||!canPay(CHARTER.g,0,"build"))).join(""):""}<button class="linkish" data-qren="${q}">Rename</button></div>`; }

/* ---------- on the map: which homes belong to which quarter, and the life in its streets ---------- */
function quarterOfLots(L,p){ const Z=Object.keys(QTR).map(q=>[q,qRank(p,q),q==="water"?(L.sea?[CX+L.sea.nx*(L.sea.d-34),CY+L.sea.ny*(L.sea.d-34)]:null):L.at[q]]).filter(z=>z[1]&&z[2]); return q=>{ let b=null, bd=1e9; for(const [k,r,c] of Z){ const d=k==="water"?Math.max(0,L.sea.d-28-((q.c[0]-CX)*L.sea.nx+(q.c[1]-CY)*L.sea.ny))*1.7:Math.hypot(q.c[0]-c[0],q.c[1]-c[1]); if(d<48+24*r&&d<bd){ b=k; bd=d; } } return b; }; }
function quarterLife(k,q){ const x=q.c[0], y=q.c[1], t=(dx,dy,s)=>`<g transform="translate(${(x+dx).toFixed(1)} ${(y+dy).toFixed(1)})">${s}</g>`, h=Math.floor(q.h*1000);
 if(k==="square") return t(0,0,`<rect x="-4" y="-2.500" width="8" height="5" fill="${["#c9483a","#3f6f9a","#d9a83a"][h%3]}" stroke="#3a2616" stroke-width=".5"/><path d="M-2 -2.500V2.500M2 -2.500V2.500" stroke="#fbf4e2" stroke-width="1.400"/>`);
 if(k==="cloister") return t(0,0,h%2?`<circle r="3.300" fill="#7da04c" stroke="#3f5a26" stroke-width=".6"/>`:`<path d="M0 -3.500V3.500M-2.400 -1.200H2.400" stroke="#fbf4e2" stroke-width="1.500"/><path d="M0 -3.500V3.500M-2.400 -1.200H2.400" stroke="#6a5a3a" stroke-width=".4"/>`);
 if(k==="works") return t(0,0,`<circle r="1.900" fill="#5a3a2c" stroke="#1d140a" stroke-width=".6"/><circle cx="3" cy="-4" r="2.600" fill="#efe9de" opacity=".45"/><circle cx="6.500" cy="-7.500" r="3.600" fill="#efe9de" opacity=".28"/>`);
 if(k==="garrison") return t(0,0,`<path d="M0 3V-7" stroke="#2a1d12" stroke-width=".9"/><path d="M0 -7l6 1.800 -6 2Z" fill="${pr().color}" stroke="#2a1d12" stroke-width=".4"/>`);
 return t(0,0,h%2?`<g fill="#8a5f34" stroke="#33210f" stroke-width=".5"><circle cx="-2.500" r="1.900"/><circle cx="1.500" cy="1" r="1.900"/><circle cx="-.5" cy="-2.500" r="1.900"/></g>`:`<path d="M-5 0Q0 4 5 0Q0 -3 -5 0Z" fill="#6a4a2c" stroke="#2a1a0c" stroke-width=".6"/>`); }
