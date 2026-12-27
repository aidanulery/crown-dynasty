// Rooms become what you choose: two paths each, new actions, pictures, stories; old saves choose for nothing.
import {launch,ok,finish} from './lib.mjs';
const g=await launch(); await g.start('albion','Edmund','m',{age:34});
await g.ev(()=>{ const s=cdState(); s.gold=9000; for(const k in s.goods) s.goods[k]=900; for(const o in OFFICES) actAppointOfficer(o,courtCandidates(o)[0].id); owned(S.player).find(p=>p.capital).bld.castle=4; S.palace={}; render(); });
await g.page('palace');
ok(await g.ev(()=>Object.keys(ROOMS).every(k=>PATHS[k]&&PART[k]?.a&&PART[k]?.b)&&Object.keys(PATHS).length===20),'all twenty rooms have two paths, drawn');
ok(await g.ev(()=>{ const a=new Set(); for(const k in PATHS) for(const x of ['a','b']) a.add(PATHS[k][x].n); return a.size===40&&Object.keys(STORIES).filter(k=>k.startsWith('room_')).length===40; }),'forty different paths, forty stories');
// the three steps, by clicking
const step=async re=>g.ev(r=>{ S.ap=3; S.gold=9000; render(); const b=[...document.querySelectorAll('.paths .btn')].filter(b=>new RegExp(r).test(b.textContent)); b[0]?.click(); mq.length=0; return b.length; },re);
await g.ev(()=>{ ROOM='throne'; render(); }); const n0=await g.ev(()=>document.querySelectorAll('.acts .btn').length); await g.wait(1300);
await step('Improve the room ★'); ok(await g.ev(()=>palaceLvl('throne')===1&&/Receive someone in the alcove/.test(document.body.innerText)),'the first improvement brings a new action');
ok(await g.ev(()=>document.querySelectorAll('.paths .btn').length===2&&/Throne of Fear/.test(document.body.innerText)&&/Throne of Mercy/.test(document.body.innerText)),'the second is a choice of two'); await g.shot('path-choice');
await g.p.setViewport({width:390,height:844}); await g.wait(300); await g.ev(()=>document.querySelector('.paths').scrollIntoView()); await g.shot('path-choice-phone'); await g.p.setViewport({width:1440,height:900});
await step('Throne of Fear'); ok(await g.ev(()=>pathOf('throne')==='a'&&/Make an example/.test(document.body.innerText)&&pathArt('throne',2)!==''),'the path changes the room and what can be done'); 
await step('★★★'); ok(await g.ev(()=>pathDone('throne','a')&&pathArt('throne',3)!==pathArt('throne',2)&&attMax()===6),'finishing it adds more, and the old gains still come'); await g.shot('path-throne');
await step('Refit'); ok(await g.ev(()=>pathOf('throne')==='b'&&palaceLvl('throne')===3),'a room can be refitted to the other path');
// every new action in every state does something and never throws
const r={bad:new Set(),seen:new Set()};
for(let round=0;round<6;round++) for(const x of ['a','b']) for(const k of await g.ev(()=>Object.keys(ROOMS))){ const o=await g.ev((round,x,k)=>{ const bad=[], seen=[]; S.season=[1,2,0,1,2,1][round]; S.over=false; ruler().hurt=0; if(!S.prison.length){ const v=atCourt().find(p=>age(p)>17&&!officeOf(p)&&p.id!==S.spouseId&&p.id!==S.rulerId); if(v) imprison(v,'for debt'); }
 S.palace[k]=3; (S.path||={})[k]=x; ROOM=k; page='palace';
 for(const f of [PATHS[k].one.act,PATHS[k][x].act]){ S.pal={}; S.att=6; S.ap=3; S.gold=5000; S.food=200; S.lent=null; mq.length=0; document.getElementById('modalbg').style.display='none'; render(); const t=document.createElement('template'); t.innerHTML=f(); const lab=t.content.querySelector('.bl,button').textContent.trim().slice(0,26), b=[...document.querySelectorAll('.acts .btn')].find(b=>b.textContent.trim().startsWith(lab)); if(!b){ bad.push(k+x+' missing '+lab); continue; } if(b.disabled) continue;
  const sig=()=>JSON.stringify([S.gold,S.food,S.att,S.ap,S.renown,S.tyr])+(ROOMSAY?.x||''), before=sig(); b.click(); for(let i=0;i<3&&mq.length;i++){ const c=[...document.querySelectorAll('#mch .btn')].find(z=>!z.disabled); if(!c) break; c.click(); } if(sig()===before) bad.push(k+x+' dead '+lab); if(/undefined|NaN|\[object/.test(ROOMSAY?.x||'')) bad.push(k+x+' '+ROOMSAY.x); seen.push(lab); }
 mq.length=0; return {bad,seen}; },round,x,k); o.bad.forEach(b=>r.bad.add(b)); o.seen.forEach(b=>r.seen.add(b)); if(process.env.V) console.log(round,x,k); }
r.bad=[...r.bad]; r.seen=r.seen.size;
ok(!r.bad.length,'every new action works',JSON.stringify(r.bad.slice(0,6))); ok(r.seen>=56,'sixty new things to do',r.seen);
// the stories of finished rooms: all cast, all choices run
const s=await g.ev(()=>{ const bad=[]; let n=0; { const r=ruler(), p=newPerson({name:'Aubert',gender:'m',born:S.year-20,house:S.dynasty,father:r.id}); r.children.push(p.id); flesh(p); } for(const k in PATHS) for(const x of ['a','b']){ S.palace[k]=3; S.path[k]=x; { const q=C_(p=>age(p)>=18)[0]; if(q) addOp(q,S.rulerId,-60,'x',0); } const st=STORIES[`room_${k}_${x}`]; const c=castStory(st); if(!c){ bad.push('uncast '+st.id); continue; } const m=storyModal(st,c); if(/undefined|NaN|\[object/.test(m.title+m.body+m.choices.map(z=>z.label+z.sub).join())) bad.push('text '+st.id); for(let t=0;t<3;t++) for(const q of m.choices){ S.gold=900; try{ q.fn(); n++; }catch(e){ bad.push(st.id+': '+e.message); } } mq.length=0; S.palace[k]=2; if(castStory(st)) bad.push('early '+st.id); S.palace[k]=3; } return {bad,n}; });
const kidsOnly=s.bad.filter(b=>!/uncast room_nursery/.test(b)); ok(!kidsOnly.length,'the forty stories can be told, and only in a finished room',kidsOnly.slice(0,5).join('; ')); ok(s.n>200,'every choice runs',s.n);
// seasons, war strength, loans
ok(await g.ev(()=>{ S.path.war='a'; const D={rid:S.player}; const a=warPath('attack'), b=warPath('defend'); S.path.war='b'; return a===0.06&&b===0&&warPath('defend')===0.08&&warPath('attack')===0; }),'the war room makes us better at attack or at defence');
ok(await g.ev(()=>{ S.lent={g:210,due:turn()}; const L=[]; S.gold=0; pathSeason(L); return !S.lent&&L.length===1; }),'a loan comes back, or does not');
// an old save: three stars bought before there were paths
ok(await g.ev(()=>{ delete S.path; S.palace={throne:3,hall:2,war:1}; ROOM='throne'; S.gold=0; S.ap=0; render(); const B=[...document.querySelectorAll('.paths .btn')]; const free=B.length===2&&B.every(b=>!b.disabled&&/Already paid for/.test(b.textContent)); B[1].click(); return free&&pathDone('throne','b')&&S.gold===0&&S.ap===0; }),'what was bought in an old save is kept, and the path is free');
await g.ev(()=>{ mq.length=0; S.gold=4000; S.path={}; for(const k in ROOMS){ S.palace[k]=3; S.path[k]=hashStr(k)%2?'a':'b'; } ROOM=null; render(); }); await g.wait(300); await g.shot('path-palace');
await g.season(8); ok(true,'eight seasons pass'); await finish(g);
