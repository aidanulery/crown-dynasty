// Phase 2: every room opens, every action does what it says, and the people in the rooms are the real court.
import {launch,ok,finish} from './lib.mjs';
const g=await launch(); await g.start('albion','Edmund','m',{age:34});
await g.ev(()=>{ const s=cdState(); s.gold=9000; for(const k in s.goods) s.goods[k]=900; for(const o in OFFICES) actAppointOfficer(o,courtCandidates(o)[0].id); render(); });
await g.page('palace'); await g.wait(900); await g.shot('palace'); 
ok(await g.p.$$eval('.prm',e=>e.length)===12,'twelve rooms in the cutaway');
const ks=await g.ev(()=>Object.keys(ROOMS)); 
// put two in the dungeon, start a plot
await g.ev(()=>{ const A=atCourt().filter(p=>age(p)>17&&!officeOf(p)&&p.id!==S.spouseId); imprison(A[0],'for treason'); imprison(A[1],'for debt'); S.schemes.push({id:99901,k:'murder',by:A[2].id,tgt:S.rulerId,mem:[A[3].id],p:20,kn:false}); render(); });
for(const k of ks){ await g.p.evaluate(k=>{ (document.querySelector(`.prm[data-room="${k}"]`)||[...document.querySelectorAll('.roomnav .btn')][0])?.dispatchEvent(new MouseEvent('click',{bubbles:true})); },k); await g.ev(k=>{ ROOM=k; PWHO=null; render(); },k); await g.wait(120); await g.shot('room-'+k);
 const n=await g.p.$$eval('.scene [data-pw]',e=>e.length); ok(n>=1,`${k} drawn`,n+' figures'); }
ok(await g.ev(()=>{ const c=palaceCast(); return Object.values(c.C).flat().length+c.away.length===atCourt().length; }),'everyone at court is somewhere, once');
ok(await g.ev(()=>{ const c=palaceCast(); return Object.keys(ROOMS).some(k=>c.C[k].filter(p=>p._why==='plot').length>=2); }),'conspirators stand together');
// click a person in a room: their dealings open
await g.ev(()=>{ const c=palaceCast(); ROOM=Object.keys(ROOMS).find(k=>k!=='dungeon'&&c.C[k].some(p=>age(p)>17)); PWHO=null; render(); }); await g.p.evaluate(()=>{ const e=[...document.querySelectorAll('.scene [data-pw]')].find(x=>x.dataset.pw!==cdState().rulerId); e.dispatchEvent(new MouseEvent('click',{bubbles:true})); }); await g.wait(100); ok(await g.p.$('.herebox'),'clicking a figure opens their dealings'); await g.shot('room-person');
// every action button in every room, several seasons and moods, always changes something and never throws
const acted={out:{},dead:[]}; for(let round=0;round<10;round++) for(const k of ks){ const a=await g.ev((k,round,out)=>{ const dead=[]; S.season=round%4; if(k==='spies'&&S.season===0) S.year+=2; for(let i=0;i<8;i++){ PWHO=null; S.warplan=null; S.pal={}; S.att=5; S.ap=3; S.gold=5000; S.marches=3; ruler().hurt=0; if(age(ruler())<25) ruler().born=S.year-35; S.over=false; ensureCast(); page='palace'; ROOM=k; render(); const nmOf=b=>k+': '+b.childNodes[0].textContent.trim().slice(0,30).replace(/ [A-Z][a-zà-ü]+$/,''); const B=[...document.querySelectorAll('#panel .acts .btn')].filter(b=>!b.disabled&&!/ledgers|War Council page|Romance page|Improve the room|Execute/.test(b.textContent)); const b=B.find(x=>!out[nmOf(x)])||B[Math.floor(Math.random()*B.length)]; if(!b) break; const name=nmOf(b), was=JSON.stringify(S); b.click(); for(let n=0;n<30&&document.getElementById('modalbg').style.display==='flex';n++){ const M=[...document.querySelectorAll('#mch .btn:not([disabled])')]; M[Math.floor(Math.random()*Math.max(1,M.length-1))].click(); } out[name]=(out[name]||0)+1; if(JSON.stringify(S)===was) dead.push(name); } return {out,dead}; },k,round,acted.out); acted.out=a.out; acted.dead.push(...a.dead); }
console.log('   ',Object.keys(acted.out).length,'actions used:',Object.keys(acted.out).join(' | ')); ok(Object.keys(acted.out).length>=45,'a wide choice of actions',Object.keys(acted.out).length); ok(!acted.dead.length,'every action changes something',acted.dead.slice(0,5).join(', '));
// a very crowded court still fits
ok(await g.ev(()=>{ const n0=S.courtiers.length; for(let i=0;i<60;i++) joins(newcomer(i%2?'m':'f',20+i%30)); for(let i=0;i<14;i++) imprison(person(S.courtiers.at(-1-i)),'x'); let n=0; for(const k of [null,...Object.keys(ROOMS)]) for(let t=0;t<4;t++){ S.year++; ROOM=k; render(); n++; } const c=palaceCast(), all=Object.values(c.C).flat().length+c.away.length===atCourt().length; for(const id of S.courtiers.slice(n0)) person(id).gone=true; S.prison=[]; ensureCast(); return all; }),'a crowd of eighty fits in the palace');
// improving
ok(await g.ev(()=>{ S.palace={}; for(const k in ROOMS) for(let l=0;l<3;l++){ S.ap=3; S.gold=5000; for(const x in S.goods) S.goods[x]=500; ROOM=k; render(); const b=[...document.querySelectorAll('#panel .btn')].find(b=>/Improve the room/.test(b.textContent)); b.click(); } return Object.values(S.palace).every(v=>v===3)&&Object.keys(S.palace).length===12; }),'every room can be improved three times');
ok(await g.ev(()=>attMax()===6&&palaceMight()>1.08),'improvements have their effects');
await g.ev(()=>{ S.season=3; S.over=false; ROOM=null; render(); }); await g.wait(150); await g.shot('palace-winter'); for(const k of ['throne','gardens','bed']){ await g.ev(k=>{ ROOM=k; render(); },k); await g.wait(100); await g.shot('fine-'+k); }
ok(await g.ev(()=>{ let bad=0; for(const p of Object.values(S.people)) if(living(p)&&age(p)<18&&p.tr&&atCourt().includes(p)&&p.tr.some(t=>GROWN.includes(t))) bad++; return bad===0; }),'no child is called lustful or chaste');
await g.ev(()=>{ ROOM=null; page=null; S.season=0; render(); }); await g.season(24); ok(true,'24 more seasons played');
await finish(g);
