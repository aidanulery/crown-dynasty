/* =====================================================================
   WHAT PEOPLE DIE OF. Every death leaves p.cod = {k: kind, how: the words after the name}. What is written is what happened: the battle, the
   cup, the birth, the wound that never closed. When nothing in the game did it, age, the season and a weak body decide.
   ===================================================================== */
const COD = {age:["Old age","Old age"],illness:["Illness","Illness"],plague:["The pestilence","Plague"],wound:["A wound that never healed","Old wound"],battle:["Killed in battle","Battle"],duel:["Killed in a duel","Duel"],murder:["Murder","Murder"],poison:["Murder, by poison","Poison"],childbirth:["Childbirth","Childbirth"],accident:["An accident","Accident"],executed:["Execution","Executed"],prison:["Died in prison","Prison"],fire:["Fire","Fire"],physic:["A cure that killed","Bad cure"],unknown:["No one can say","Unexplained"]};
const CODWORDS = [["wound",/^died of (a|the) wound/],["battle",/battle/],["duel",/duel|single combat|at the ford|'s sword/],["poison",/poison/],["murder",/murder|coup|killed by/],["executed",/block|executed/],["prison",/dungeon|under the question/],["plague",/pestilence/],["physic",/miraculous cure/],["fire",/fire/],["childbirth",/childb/],["accident",/fall|foot of the stairs|accident/],["unknown",/cannot agree/],["illness",/fever|sick|stroke|heart|lung/],["age",/old age|in bed|in peace|sleep|surrounded by family/]];
const codKind = how => (CODWORDS.find(([,re])=>re.test(how))||["unknown"])[0];
const setCod = (p,how,k) => { if(p) p.cod={k:k||codKind(how),how}; return how; };
/* what is on record; for sovereigns buried before this was kept, the old log still knows */
function codOf(p){ if(!p||p.died==null) return null; if(p.cod) return p.cod; if(!p.ruled||p.ruledRealm) return null; const re=new RegExp(`(?:King|Queen|Emperor|Empress) ${p.name.replace(/[^\p{L}\d ]/gu,".")} (.+), aged \\d+\\.?$`,"u"); for(const e of [...(S.annals||[]),...(S.log||[])]){ if(e.y!==p.died) continue; const m=re.exec(e.t); if(m) return p.cod={k:codKind(m[1]),how:m[1]}; } return null; }
const codLine = p => { const c=codOf(p); return c ? `<b>Cause of death: ${COD[c.k][0].toLowerCase()}.</b> ${p.name} ${c.how}.` : ""; };

/* ---------- wounds are remembered, and may kill later ---------- */
const WOUND_RISK = 0.012, BIRTH_RISK = 0.7;   // a season with an open wound; percent for every birth
function wounded(p,n,by,k="wound"){ p.hurt=turn()+n; p.hurtBy={by,k}; }
const openWound = p => (p.hurt||0)>turn();
const mortal = p => deathChance(age(p))+(openWound(p)?WOUND_RISK*(1-0.25*palaceLvl("physic")):0);
function naturalCause(p){ const a=age(p), w=openWound(p), winter=S.season===3, summer=S.season===1; if(w&&Math.random()<WOUND_RISK/(WOUND_RISK+deathChance(a))){ const b=p.hurtBy; return b?{k:b.k,how:`died of ${b.by}`}:{k:"wound",how:"died of a wound that would not close"}; }
 if(a<5) return {k:"illness",how:pick(["died of a childhood fever","died in the cradle, of a fever"])}; const o=Math.max(0,a-56)*4, ill=p.frail?70:34, acc=a<14||a>66?3:12, x=Math.random()*(o+ill+acc);
 if(x<o) return {k:"age",how:pick(["died in the night, of old age","died of old age, in a chair by the fire","died of old age, with the family around the bed"])};
 if(x<o+ill) return {k:"illness",how:p.frail?"died of a weakness carried from birth":pick([...(winter?["died of a winter fever","died of a sickness of the lungs"]:summer?["died of the sweating sickness","died of a summer fever"]:["died of a sudden fever","died of a wasting sickness"]),...(a>=45?["died of a stroke","died when their heart gave out".replace("their",p.gender==="f"?"her":"his")]:[])])};
 return {k:"accident",how:winter?"died after a fall on the ice":a<14?"died after a fall from a pony":pick(["died after a fall while hunting","died after a fall from a horse"])}; }
/* marks someone dead of whatever took them, and gives back the words */
function passAway(p, how, k){ const c=how?{k:k||codKind(how),how}:naturalCause(p); p.died=S.year; p.cod=c; return c.how; }
