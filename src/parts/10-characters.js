/* =====================================================================
   CHARACTERS. Everyone with a name is a whole person: traits, five skills, an ambition, sometimes a secret,
   and an opinion of the sovereign and of each other that is always the sum of reasons you can read.
   ===================================================================== */
const TRAITS = {
 ambitious:{n:"Ambitious", x:"content",  d:"Always wants the next rung. Plots more readily.", sk:{int:1}, pl:12},
 content:  {n:"Content",   x:"ambitious",d:"Happy with their lot. Rarely plots.", pl:-20},
 cruel:    {n:"Cruel",     x:"kind",     d:"Enjoys the hurt of others.", sk:{int:1}, pl:8},
 kind:     {n:"Kind",      x:"cruel",    d:"Gentle, and quick to forgive.", sk:{dip:1}, pl:-10},
 pious:    {n:"Pious",     x:"cynical",  d:"Fears God and is shocked by scandal.", sk:{lea:1}},
 cynical:  {n:"Cynical",   x:"pious",    d:"Believes in very little.", sk:{int:1}},
 romantic: {n:"Romantic",  x:"cold",     d:"Loves deeply and is easily hurt."},
 cold:     {n:"Cold",      x:"romantic", d:"Hard to charm, hard to wound.", sk:{stw:1}},
 lustful:  {n:"Lustful",   x:"chaste",   d:"Easily tempted."},
 chaste:   {n:"Chaste",    x:"lustful",  d:"Will not be tempted."},
 paranoid: {n:"Paranoid",  x:"trusting", d:"Sees daggers everywhere, some of them real.", sk:{int:1}, pl:6},
 trusting: {n:"Trusting",  x:"paranoid", d:"Thinks the best of people.", pl:-8},
 honest:   {n:"Honest",    x:"deceitful",d:"Keeps their word and cannot be bribed.", sk:{dip:1,int:-1}, pl:-12},
 deceitful:{n:"Deceitful", x:"honest",   d:"Lies as easily as breathing.", sk:{int:2}, pl:14},
 greedy:   {n:"Greedy",    x:"generous", d:"Gold opens every door with them.", sk:{stw:1}, pl:4},
 generous: {n:"Generous",  x:"greedy",   d:"Gives freely and is well liked.", sk:{dip:1}},
 brave:    {n:"Brave",     x:"craven",   d:"First into the breach.", sk:{mar:2}},
 craven:   {n:"Craven",    x:"brave",    d:"Folds when threatened.", sk:{mar:-2}, pl:-6},
 wrathful: {n:"Wrathful",  x:"patient",  d:"Slights cut deep and are repaid.", sk:{mar:1}, pl:8},
 patient:  {n:"Patient",   x:"wrathful", d:"Lets insults fade.", sk:{lea:1}, pl:-4},
 proud:    {n:"Proud",     x:"humble",   d:"Must be honoured. Hates being passed over."},
 humble:   {n:"Humble",    x:"proud",    d:"Asks for nothing.", pl:-8},
 merry:    {n:"Merry",     x:"gloomy",   d:"The life of any feast.", sk:{dip:1}},
 gloomy:   {n:"Gloomy",    x:"merry",    d:"Sees the end of all things."},
 shy:      {n:"Shy",       d:"Dreads a crowd.", sk:{dip:-1,lea:1}},
 clever:   {n:"Clever",    x:"dull",     d:"Quick at everything.", sk:{stw:1,int:1,lea:1}},
 dull:     {n:"Dull",      x:"clever",   d:"Slow to learn.", sk:{stw:-1,int:-1,lea:-1}},
 frail:    {n:"Frail",     d:"Born of blood too near. Sickly, and often dies young.", sk:{mar:-2}, born:true}
};
const GROWN = ["lustful","chaste"];   // never said of anyone under 18
const TKEYS = Object.keys(TRAITS).filter(k=>!TRAITS[k].born), LOVE_TO_TRAIT = {Romantic:"romantic",Greedy:"greedy",Merry:"merry",Shy:"shy",Proud:"proud",Pious:"pious"};
const SKILLS = {dip:"Diplomacy", mar:"Martial", stw:"Stewardship", int:"Intrigue", lea:"Learning"};
const SKILL_FOR = {spymaster:"int", chancellor:"dip", jester:"dip", assassin:"int"};
const AMB = {
 crown:  {n:"to wear the crown", w:p=>S.disinherited?.[p.id]?1:successionLine().slice(0,8).includes(p)?4:0},
 land:   {n:"to rule a duchy", w:p=>dukeOf(p)?0:3},
 office: {n:"to hold an office of state", w:p=>officeOf(p)?0:3},
 gold:   {n:"to grow rich", w:p=>has(p,"greedy")?6:2},
 love:   {n:"to be loved", w:p=>has(p,"romantic")||has(p,"lustful")?6:1.5},
 revenge:{n:"to see an enemy ruined", w:p=>has(p,"wrathful")||has(p,"cruel")?3:0.7},
 war:    {n:"to win glory in war", w:p=>has(p,"brave")?5:1},
 peace:  {n:"to live in peace", w:p=>has(p,"craven")||has(p,"content")||has(p,"kind")?4:1},
 faith:  {n:"to serve God", w:p=>has(p,"pious")?6:0.5},
 family: {n:"to raise their house", w:p=>p.children.length?3:1}
};
const SECDEF = {
 affair:  {n:"a secret love affair", hook:35, cause:false},
 bastard: {n:"a child born out of wedlock", hook:40, cause:false},
 embezzle:{n:"thefts from the treasury", hook:55, cause:true},
 heresy:  {n:"heretical beliefs", hook:60, cause:true},
 murder:  {n:"a murder", hook:80, cause:true},
 treason: {n:"treasonous letters to a foreign court", hook:85, cause:true},
 debts:   {n:"ruinous gambling debts", hook:30, cause:false},
 coward:  {n:"flight from a battlefield, and the lie told about it", hook:30, cause:false}
};
const BOND = {friend:{n:"Friend", v:30, c:"#2f7a2a"}, rival:{n:"Rival", v:-35, c:"#b0603a"}, nemesis:{n:"Nemesis", v:-70, c:"#8a0f0f"}, lover:{n:"Lover", v:40, c:"#c9416a"},
 mentor:{n:"Mentor", v:25, c:"#2f5a9a"}, confidant:{n:"Confidant", v:25, c:"#7a5ab0"}};
const has = (p,t) => !!p?.tr?.includes(t);
const idOf = x => typeof x==="object" ? x?.id : x;
const sk = (p,k) => flesh(p)?.sk?.[k] ?? 4;
const dukeOf = p => (S.districts||[]).find(d=>d.duke===p?.id) || null;
const officeOf = p => Object.keys(S.court||{}).find(k=>S.court[k]===p?.id) || null;
const knightOf = p => S.knights.find(k=>k && k.pid===p?.id) || null;
const jailed = p => !!p?.jail;
const isForeign = p => !!(p?.ruledRealm || p?.foreign);
const realmOfRuler = p => p?.ruledRealm && living(p) && S.realms[p.ruledRealm]?.alive && S.realms[p.ruledRealm].ruler?.pid===p.id ? S.realms[p.ruledRealm] : null;
const he = p => p.gender==="f"?"she":"he", his = p => p.gender==="f"?"her":"his", him = p => p.gender==="f"?"her":"him";
const cap1 = t => t[0].toUpperCase()+t.slice(1);
const nm = p => `<a class="who" data-who="${p.id}">${p.name}</a>`;

/* A person is filled in the first time anyone looks at them; children take after their parents. */
function rollTrait(p, pool=TKEYS){ for(let n=0;n<40;n++){ const t=pick(pool); if(!TRAITS[t].born && !(age(p)<18&&GROWN.includes(t)) && !p.tr.includes(t) && !p.tr.includes(TRAITS[t].x)) return t; } return null; }
function gainTrait(p, t){ if(!t || p.tr.includes(t) || (age(p)<18&&GROWN.includes(t))) return false; p.tr=p.tr.filter(x=>x!==TRAITS[t].x); p.tr.push(t); if(p.tr.length>5) p.tr.shift(); for(const k in TRAITS[t].sk||{}) p.sk[k]=clamp(p.sk[k]+TRAITS[t].sk[k],1,10); return true; }
function flesh(p){
 if(!p) return p; if(p.sk && p.tr) return p;
 const par=[person(p.father),person(p.mother)].filter(x=>x?.sk), a=age(p), n = a<6?0:a<11?1:a<16?2:RI(2,4);
 p.tr=[]; p.sk={}; for(const k in SKILLS){ const b=par.length?par.reduce((s,x)=>s+x.sk[k],0)/par.length:5; p.sk[k]=clamp(Math.round(par.length?b*0.45+R(1,7):R(1.5,8.5)),1,10); if(a<16) p.sk[k]=clamp(Math.round(p.sk[k]*(0.3+a*0.044)),1,10); }
 if(p.trait && LOVE_TO_TRAIT[p.trait]) gainTrait(p, LOVE_TO_TRAIT[p.trait]);
 for(let i=p.tr.length;i<n;i++){ const inh=par.length&&Math.random()<0.4?pick(par).tr:null; gainTrait(p, inh?.length ? rollTrait(p,inh)||rollTrait(p) : rollTrait(p)); }
 if(p.skill!=null) for(const k of ["int","dip"]) p.sk[k]=clamp(p.skill+RI(-1,1),1,10);
 if(a>=16) newAmbition(p);
 if(a>=20 && Math.random()<0.24 && p.id!==S.rulerId) giveSecret(p, pick(["embezzle","heresy","debts","coward","murder","treason","debts","embezzle"]));
 return p;
}
function newAmbition(p){ const E=Object.entries(AMB).map(([k,A])=>[k,A.w(p)]).filter(x=>x[1]>0); let t=Math.random()*E.reduce((s,x)=>s+x[1],0); for(const [k,w] of E){ t-=w; if(t<=0){ p.amb=k; break; } } p.amb ||= "peace"; p.ambK=false; }
function giveSecret(p,k,w){ p.sec ||= []; if(p.sec.some(s=>s.k===k && s.w===w)) return; p.sec.push({k,w,kn:false,t:turn()}); }
const knownSecrets = p => (p?.sec||[]).filter(s=>s.kn);
const secretText = s => `${SECDEF[s.k].n}${s.w&&person(s.w)?` with ${person(s.w).name}`:""}`;

/* ---------- bonds ---------- */
const bondsOf = p => (S.bonds ||= []).filter(b=>(b.a===p.id||b.b===p.id) && living(person(b.a)) && living(person(b.b)));
const other = (b,p) => person(b.a===p.id?b.b:b.a);
const bond = (a,b,k) => (S.bonds||[]).find(x=>((x.a===idOf(a)&&x.b===idOf(b))||(x.a===idOf(b)&&x.b===idOf(a))) && (!k||x.k===k)) || null;
function addBond(a,b,k){ a=idOf(a); b=idOf(b); if(a===b||a==null||b==null||bond(a,b,k)) return false; S.bonds ||= []; if(k==="lover"){ const A=person(a), B=person(b); if(!A||!B||age(A)<18||age(B)<18||closeKin(A,B)) return false; }
 if(k==="friend") dropBond(a,b,"rival"), dropBond(a,b,"nemesis"); if(k==="rival"||k==="nemesis"){ for(const x of ["friend","confidant","mentor",k==="nemesis"?"rival":"nemesis"]) dropBond(a,b,x); }
 S.bonds.push({a,b,k,t:turn()}); return true; }
function dropBond(a,b,k){ a=idOf(a); b=idOf(b); S.bonds=(S.bonds||[]).filter(x=>!(((x.a===a&&x.b===b)||(x.a===b&&x.b===a)) && (!k||x.k===k))); }
const loversOf = p => bondsOf(p).filter(b=>b.k==="lover").map(b=>other(b,p));

/* ---------- opinions: a list of reasons that fade ---------- */
const modVal = m => m.d ? m.v*Math.max(0,1-(turn()-m.at)/m.d) : m.v;
function addOp(a, b, v, t, d=28){   // a feels v towards b, because t; the feeling fades over d seasons (0: never)
 const A=person(idOf(a)), key=idOf(b); if(!A || !living(A) || A.id===key || !v) return 0; flesh(A);
 if(v<0){ if(has(A,"wrathful")) { v*=1.35; d*=1.4; } if(has(A,"patient")||has(A,"kind")) { v*=0.8; d*=0.7; } if(has(A,"proud")&&/passed over|insult|dismiss|refus/i.test(t)) v*=1.4; }
 v=Math.round(v); d=Math.round(d); const L=((A.op ||= {})[key] ||= []), same=L.find(m=>m.t===t);
 if(same){ same.v=clamp(Math.round(modVal(same)+v),-100,100); same.at=turn(); same.d=d; } else L.push({v,t,at:turn(),d});
 if(L.length>9){ L.sort((x,y)=>Math.abs(modVal(y))-Math.abs(modVal(x))); L.length=9; }
 if(key===S.rulerId){ const R0=realmOfRuler(A); if(R0) R0.rel=clamp(Math.round((R0.rel||0)+v*0.4),-100,100); }
 return v; }
const nearBlood = (a,b) => a.father===b.id||a.mother===b.id||b.father===a.id||b.mother===a.id ? 2 : (a.father!=null&&a.father===b.father)||(a.mother!=null&&a.mother===b.mother) ? 1 : 0;
function closeKin(a,b){ if(nearBlood(a,b)) return true; const g=x=>[x.father,x.mother].filter(Boolean), G=x=>g(x).flatMap(y=>person(y)?g(person(y)):[]); const A=new Set([a.id,...g(a),...G(a)]); return [b.id,...g(b),...G(b)].some(x=>A.has(x)); }
const single = p => !p.spouses.some(x=>living(person(x)) && !person(x).left);
function attraction(a,b){ if(age(a)<18||age(b)<18||closeKin(a,b)) return 0; const h=(hashStr(a.id+b.id)%31)-10; return Math.round((a.gender!==b.gender?h:h-14)*(has(a,"lustful")?1.5:has(a,"chaste")?0.3:1) - Math.max(0,Math.abs(age(a)-age(b))-12)*0.8); }
function opParts(a,b){
 const P=[]; if(!a||!b||a===b) return P; flesh(a); flesh(b); const add=(v,t)=>{ v=Math.round(v); if(v) P.push({v,t}); };
 let same=[],opp=[]; for(const t of a.tr){ if(b.tr.includes(t) && !["ambitious","paranoid","proud","greedy"].includes(t)) same.push(TRAITS[t].n.toLowerCase()); if(TRAITS[t].x && b.tr.includes(TRAITS[t].x)) opp.push(`${TRAITS[t].n.toLowerCase()} and ${TRAITS[TRAITS[t].x].n.toLowerCase()}`); }
 if(same.length) add(8*same.length,`both ${same.join(", ")}`); if(opp.length) add(-9*opp.length,`${opp.join("; ")}: ill matched`);
 const nb=nearBlood(a,b); if(nb===2) add(25,"parent and child"); else if(nb) add(12,"brothers and sisters");
 if(b.tr.includes("generous")) add(5,"known to be generous"); if(b.tr.includes("cruel")&&!a.tr.includes("cruel")) add(-7,"known to be cruel");
 for(const x of S.bonds||[]) if((x.a===a.id&&x.b===b.id)||(x.b===a.id&&x.a===b.id)) add(BOND[x.k].v, BOND[x.k].n.toLowerCase());
 { const ch=(hashStr(a.id+"~"+b.id)%37)-18; const c2=b.id===S.rulerId?ch*0.7:ch*1.1; if(Math.abs(c2)>=4) add(c2, c2>0?"takes to them by nature":"something about them grates"); }
 const at=attraction(a,b); if(at>6) add(at,"finds them handsome");
 if(b.id===S.rulerId){
  if(S.spouseId===a.id) add((S.spouseAff-40)*0.9, "how the marriage goes"); else if(a.spouses.includes(b.id)) add(-10,"estranged");
  const o=officeOf(a), D=dukeOf(a); if(o) add(12,`${OFFICES[o].name.toLowerCase()} by your gift`); if(D) add(12,`holds ${D.name} from you`); if(knightOf(a)) add(10,"sworn knight");
  if(D){ const T=S.tax||"fair"; add(T==="oppressive"?-18:T==="heavy"?-8:T==="generous"?8:0, `${TAX[T].name.toLowerCase()} taxes`); }
  const R0=realmOfRuler(a); if(R0){ add((R0.rel||0)*0.6,"relations between our realms"); if(atWar(S.player,R0.id)) add(-30,"we are at war"); if(R0.vassal===S.player) add(S.empire?-20:-15,S.empire?"made to kneel to an emperor":"made to kneel"); }
  else { if(S.empire&&(D||knightOf(a))&&has(a,"proud")) add(-8,"an emperor over them"); add(-(S.tyr||0)*0.5, "fears a tyrant"); add((S.renown||0)*0.15,"your renown"); if(has(a,"pious")) add(4*palaceLvl("chapel"),"your fine chapel"); }
  if(!R0 && a.amb==="office" && !o && a.ambK) add(-8,"wants an office of state"); if(!R0 && a.amb==="land" && !D && a.ambK) add(-8,"wants a duchy");
  if(!R0 && a.amb==="crown") add(-14,"covets what is yours"); if(!R0 && has(a,"proud") && !o && !D && !knightOf(a) && !nearBlood(a,b) && a.id!==S.spouseId && power(a)<6) add(-6,"thinks too little is made of them");
  if(S.disinherited?.[a.id]) add(-40,"you disinherited "+(a.gender==="f"?"her":"him"));
  if(a.jail) add(-25,"in your dungeon"); if(a.hostage) add(-10,"your hostage"); }
 for(const m of (a.op?.[b.id])||[]) add(modVal(m), m.t);
 return P; }
const opinion = (a,b=ruler()) => clamp(opParts(a,b).reduce((s,x)=>s+x.v,0),-100,100);
const opWord = v => v>=75?"devoted":v>=45?"warm":v>=15?"friendly":v>-15?"indifferent":v>-45?"cool":v>-75?"hostile":"hateful";
const opCol = v => v>=15?"#24581a":v<=-15?"#8a1a14":"#4d3d1c";
const opTag = v => `<b style="color:${opCol(v)}">${v>0?"+":""}${v}</b>`;

/* ---------- foreign courts: every ruler is a person with a family, a heir and a memory ---------- */
function foreignRuler(rid){
 const r=S.realms[rid], ru=r?.ruler; if(!ru) return null; let p=person(ru.pid); if(p && living(p)) return p;
 p=Object.values(S.people).find(x=>x.ruledRealm===rid && living(x) && x.ruled?.[1]==null);
 if(!p) p=newPerson({name:ru.name, gender:ru.gender||"m", born:S.year-ru.age, house:ru.house, origin:rid, realm:rid, inlaw:true, foreign:true, ruled:[S.year-RI(1,Math.max(2,ru.age-20)),null], ruledRealm:rid});
 p.foreign=true; ru.pid=p.id; ru.age=age(p); flesh(p);
 { const ET={"the Bold":"brave","the Pious":"pious","the Wise":"clever","the Learned":"clever","the Stern":"cold","the Generous":"generous","the Lion":"brave","the Good":"kind","the Cruel":"cruel","the Quiet":"shy","Ironhand":"wrathful","the Unready":"craven"}[ru.epithet]; if(ET) gainTrait(p,ET); }
 if(!p.spouses.length && age(p)>=20 && Math.random()<0.85){ const g=p.gender==="m"?"f":"m", q=newPerson({name:nameIn(rid,g), gender:g, born:p.born+RI(-4,6), house:houseIn(rid), origin:rid, realm:rid, inlaw:true, foreign:true}); p.spouses.push(q.id); q.spouses.push(p.id);
  const mo=p.gender==="f"?p:q, fa=p.gender==="f"?q:p; let y=mo.born+RI(18,24); for(let n=RI(0,4);n>0&&y<S.year&&y<mo.born+42;n--){ foreignChild(rid,fa,mo,y); y+=RI(1,5); } }
 return p; }
function foreignChild(rid,fa,mo,y){ const g=Math.random()<0.5?"m":"f", k=newPerson({name:nameIn(rid,g), gender:g, born:y, house:S.realms[rid].ruler.house, origin:rid, realm:rid, inlaw:true, foreign:true, father:fa.id, mother:mo.id}); fa.children.push(k.id); mo.children.push(k.id); return k; }
function foreignHeir(rid){ const p=foreignRuler(rid); return p?.children.map(person).filter(c=>living(c) && c.house===p.house && !c.spouses.some(x=>person(x)?.house===S.dynasty)).sort((a,b)=>(a.gender==="m"?0:1)-(b.gender==="m"?0:1)||a.born-b.born)[0] || null; }
/* the crown of a foreign kingdom passes to a real heir, who inherits half of every grudge */
function crownForeign(rid, dead){ const r=S.realms[rid], h=foreignHeir(rid), old=person(dead.pid); let p=h;
 if(!h){ r.ruler=randomRuler(Math.random()<0.5?dead.house:null,rid); r.ruler.age=RI(18,45); p=foreignRuler(rid); }
 else { h.ruled=[S.year,null]; h.ruledRealm=rid; r.ruler={name:h.name, gender:h.gender, epithet:"", house:h.house, age:age(h), pid:h.id}; flesh(h); }
 for(const m of old?.op?.[S.rulerId]||[]){ const v=modVal(m)*0.5; if(Math.abs(v)>=4) addOp(p, S.rulerId, v, h?`inherited: ${m.t}`:`the old court's memory: ${m.t}`, 40); }
 return p; }
/* the person a suitor becomes at the altar */
function spouseFrom(s){ let p=person(s.pid);
 if(p && living(p)){ p.wed=S.year; p.rel=s.rel; p.realm=s.realm||p.realm; p.married=true; }
 else p=newPerson({name:s.name, gender:s.gender, born:s.born, house:s.house, origin:s.realm||"noble", realm:s.realm, rel:s.rel, wed:S.year});
 p.trait=s.trait; if(p.sk && s.trait) gainTrait(p, LOVE_TO_TRAIT[s.trait]); flesh(p); return p; }

/* ---------- who is at court ---------- */
function ensureCast(){
 if(!S?.people) return; S.bonds ||= []; S.schemes ||= []; S.whispers ||= []; S.renown ??= 10; S.lastPlotT ??= turn(); S.tyr ??= 0; S.att ??= attMax(); S.prison ||= [];
 flesh(ruler()); if(spouse()) flesh(spouse());
 for(const k of S.knights) if(k && !person(k.pid)){ const f=/^Dame/.test(k.name), p=newPerson({name:k.name, gender:f?"f":"m", born:S.year-RI(20,42), house:pick(NOBLE_HOUSES), origin:"noble", noble:true, knight:true}); k.pid=p.id; flesh(p); p.sk.mar=k.str; p.sk.int=k.int; k.lastLoy=k.loy; }
 S.courtiers=(S.courtiers||[]).filter(id=>{ const p=person(id); return living(p)&&!p.gone; });
 while(S.courtiers.length<7){ const g=Math.random()<0.5?"m":"f", p=newPerson({name:freshName(g), gender:g, born:S.year-RI(18,50), house:pick(NOBLE_HOUSES), origin:"noble", noble:true}); flesh(p); S.courtiers.push(p.id); }
 for(const r of Object.values(S.realms)) if(r.alive && r.id!==S.player && known(r.id)) foreignRuler(r.id);
 atCourt().forEach(p=>{ flesh(p); if(age(p)<18&&p.tr.some(t=>GROWN.includes(t))) p.tr=p.tr.filter(t=>!GROWN.includes(t)); });
}
function family(){ const r=ruler(), B=[...bloodOf(r)].map(person).filter(p=>living(p)&&p!==r&&!p.foreign); return [...new Set([...B, ...[r,...B].flatMap(p=>p.spouses.map(person)).filter(p=>living(p)&&p!==r&&!p.left)])]; }
function atCourt(){ const L=new Set(); const add=p=>{ if(living(p) && p.id!==S.rulerId && !p.gone && !p.exiled && !p.captive) L.add(p); };
 family().forEach(add); for(const k in OFFICES) add(officer(k)); for(const d of S.districts||[]) add(person(d.duke)); for(const k of S.knights) if(k) add(person(k.pid)); (S.courtiers||[]).forEach(i=>add(person(i))); (S.prison||[]).forEach(i=>add(person(i))); bondsOf(ruler()).forEach(b=>add(other(b,ruler())));
 for(const p of [...L]) if(realmOfRuler(p)&&!jailed(p)) L.delete(p); return [...L]; }
const adultsAtCourt = () => atCourt().filter(p=>age(p)>=16 && !jailed(p));
const foreignPeople = () => Object.values(S.realms).filter(r=>r.alive&&r.id!==S.player&&known(r.id)).flatMap(r=>[foreignRuler(r.id),foreignHeir(r.id)]).filter(Boolean);
function rolesOf(p){ const L=[], r=ruler(); if(p===r) return [`${rulerTitle()} of ${pr().name}`]; const R0=realmOfRuler(p);
 if(R0) L.push(`${kingWord(p.gender,R0.id)} of ${R0.name}`); else if(p.foreign && p.realm && S.realms[p.realm]?.alive && !p.spouses.some(x=>person(x)?.house===S.dynasty)) L.push(foreignHeir(p.realm)===p?`heir to ${S.realms[p.realm].name}`:`of the house of ${S.realms[p.realm].name}`);
 if(p.id===S.spouseId) L.push(p.gender==="f"?"queen consort":"consort"); else { const k=relLabel(p); if(k && k!=="kin") L.push(k); }
 if(p.bastard) L.push(p.legit?"legitimised":"bastard"); const o=officeOf(p); if(o) L.push(OFFICES[o].name.toLowerCase()); const d=dukeOf(p); if(d) L.push(`${dukeTitle(p).toLowerCase()} of ${d.name}`); { const t=governs(p); if(t) L.unshift(`governor of ${t.name}`); } if(knightOf(p)) L.push("knight");
 if(p.jail) L.push("prisoner"); if(p.hostage) L.push("hostage"); if(p.captive) L.push(p.captive.hostage?`hostage in ${S.realms[p.captive.by]?.name}`:`prisoner of ${S.realms[p.captive.by]?.name}`); if(p.exiled) L.push("exile"); if(!L.length) L.push(p.noble||p.origin==="noble"?"courtier":"noble"); return L; }
const figRole = p => p.id===S.rulerId||realmOfRuler(p)?"monarch":p.id===S.spouseId?"consort":officeOf(p)||(heir()===p?"heir":dukeOf(p)?"duke":knightOf(p)||p.knight?"knight":"court");
const fullName = p => { const R0=realmOfRuler(p); return R0?rulerOf(R0.id):`${p.name}${p.knight?"":` ${p.house===S.dynasty?"of House ":""}${p.house}`}`; };
function whisper(t){ (S.whispers ||= []).unshift({at:turn(),t}); if(S.whispers.length>40) S.whispers.length=40; }
const attMax = () => (S.rulerId && age(ruler())<16 ? 4 : 5) + (palaceLvl("throne")>=2?1:0) + (S.empire?EMPIRE.audiences:0);
const power = p => { let v=0; const d=dukeOf(p), k=knightOf(p); if(d) v+=10+d.tiles.length*1.1; { const t=governs(p); if(t) v+=8+terrTiles(t).length*0.6; } if(k) v+=k.pop*1.6; if(officeOf(p)) v+=8; if(p.id===S.spouseId) v+=8; if(successionLine().slice(0,3).includes(p)) v+=9; else if(p.house===S.dynasty) v+=4; return Math.round(v+2); };

/* ---------- speech: a line to fit the temper ---------- */
const SAY = {
 good:{romantic:"You do not know what this means to me.", merry:"Ha! I knew there was a reason I came to court.", proud:"It is no more than I am owed. But I thank you.", greedy:"Most generous. Most generous indeed.", pious:"God will remember this kindness.", gloomy:"I had expected worse of today.", wrathful:"Then we understand each other.", shy:"I… thank you, Majesty.", _:"You honour me, Majesty."},
 bad:{wrathful:"Say that again and I shall forget who wears the crown.", proud:"I will not be spoken to like a stable boy.", craven:"Please, Majesty, I meant no offence.", cruel:"I shall enjoy remembering this.", cold:"I see. Is that all?", honest:"You are wrong, and you know you are.", kind:"I am sorry you think so little of me.", _:"I shall not forget this."},
 flirt:{lustful:"Bolt the door, then.", romantic:"I have dreamed of hearing you say that.", shy:"Someone will see us…", chaste:"Majesty! You forget yourself.", _:"You are bold tonight."}
};
const say = (p,k) => { const L=SAY[k], t=(p.tr||[]).find(x=>L[x]); return `“${L[t]||L._}”`; };
let TALK = {};   // person id -> what last passed between us, shown on their page
function told2(p, txt, kind){ TALK[p.id]={t:turn(), txt:`${txt}${kind?` ${say(p,kind)}`:""}`}; toast(txt.replace(/<[^>]+>/g,"")); }

/* ---------- opening a person's page from anywhere ---------- */
let CHAR = null, CFILT = "court", CQ = "";
function openChar(id){ if(!person(id)) return; ensureCast(); CHAR=id; if(mq.length) return; closeCityQuiet(); page="people"; selected=null; render(); $("panel").scrollTop=0; }
function closeCityQuiet(){ if(cityId) closeCity(); }
const palaceLvl = k => ROOMS[k]?.lvl>castleLvl() ? 0 : S?.palace?.[k]||0;
const kinWith = rid => Object.values(S.people).some(p=>living(p) && p.realm===rid && p.spouses.some(x=>person(x)?.house===S.dynasty));
/* suitors from foreign houses become the real sons and daughters of their rulers wherever one is free */
function fixSuitors(list, want, born=null, also=[]){ const used=[...list,...also].map(s=>s.pid).filter(Boolean); for(const s of list){ if(!s.realm||s.pid||!S.realms[s.realm]?.alive) continue; const p=foreignRuler(s.realm); const c=p?.children.map(person).find(x=>living(x)&&x.gender===want&&single(x)&&!x.ruledRealm&&!used.includes(x.id)&&(born==null?age(x)>=18&&age(x)<=34:Math.abs(x.born-born)<=6)); if(!c) continue; used.push(c.id); Object.assign(s,{pid:c.id,name:c.name,born:c.born,house:c.house,rel:c.gender==="f"?"daughter":"son"}); } }
/* a name nobody living at court already answers to */
function freshName(g){ const used=new Set(Object.values(S.people).filter(p=>living(p)&&!p.foreign).map(p=>p.name)), L=g==="m"?MALE:FEMALE; for(let n=0;n<30;n++){ const x=pick(L); if(!used.has(x)) return x; } return pick(L); }
