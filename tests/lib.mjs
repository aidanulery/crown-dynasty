// Shared helpers for the browser tests. Run everything with `node tests/run.mjs` after `node tools/build.mjs`.
import puppeteer from 'puppeteer-core';
import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SHOTS = path.join(ROOT,'tests','shots'); fs.mkdirSync(SHOTS,{recursive:true});
// the game's names live inside a block; the test copy adds a way in
const PAGE=path.join(SHOTS,'test-build.html'); const TMPB=PAGE+'.'+process.pid; fs.writeFileSync(TMPB, fs.readFileSync(path.join(ROOT,'index.html'),'utf8').replace('/*TESTHOOK*/','function cdState(s){ if(s) S=s; return S; } function cdEval(c){ return eval(c); }')); fs.renameSync(TMPB,PAGE);
export async function launch({w=1440,h=900}={}){
 const b = await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome', args:['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND'], protocolTimeout:600000});
 const p = await b.newPage(); await p.setViewport({width:w,height:h}); const errs=[];
 p.on('pageerror',e=>errs.push('pageerror: '+e.message+' '+((e.stack||'').split('\n')[1]||'').trim()));
 p.on('console',m=>{ if(['error','warn','warning'].includes(m.type()) && !/net::|Failed to load/.test(m.text())) errs.push('console: '+m.text()+' '+(m.args()[0]?.remoteObject?.()?.description||'').split('\n').slice(0,3).join(' ')); });
 await p.goto('file://'+PAGE); await p.waitForSelector('#tnew');
 const g = {b,p,errs,
  wait:ms=>new Promise(r=>setTimeout(r,ms)),
  // start a reign without the setup screen
  start:(realm='albion',name='Edmund',gender='m',opts={})=>p.evaluate((r,n,gn,o)=>{ document.getElementById('title').classList.add('hide'); newGame(r,n,gn,'Ashcombe',{noTutorial:true,...o}); },realm,name,gender,opts),
  S:f=>p.evaluate(`(${f})(cdState())`),
  ev:(f,...a)=>p.evaluate((src,a)=>cdEval('('+src+')')(...a), f.toString(), a),
  // close every open scroll, choosing the first enabled button (or the one matching `prefer`)
  close:(prefer='')=>p.evaluate(prefer=>{ const out=[]; for(let i=0;i<80&&document.getElementById('modalbg').style.display==='flex';i++){ out.push(document.getElementById('modal').innerText); const bs=[...document.querySelectorAll('#mch .btn:not([disabled])')]; const b=(prefer&&bs.find(x=>new RegExp(prefer).test(x.textContent)))||bs[Math.floor(Math.random()*bs.length)]; if(!b) break; b.click(); } return out; },prefer),
  season:async n=>{ let t=[]; for(let i=0;i<(n||1);i++){ await p.evaluate(()=>document.getElementById('endyear').click()); t.push(...await g.close()); } return t; },
  page:k=>p.evaluate(k=>{ const b=document.querySelector(`[data-p="${k}"]`); if(b && !b.classList.contains('on')) b.click(); },k),
  click:(re,sel='#panel')=>p.evaluate((re,sel)=>{ const b=[...document.querySelectorAll(sel+' .btn')].find(x=>!x.disabled&&new RegExp(re).test(x.textContent)); if(b) b.click(); return !!b; },re,sel),
  text:(sel='#panel')=>p.$eval(sel,e=>e.innerText),
  shot:async n=>{ const f=path.join(SHOTS,n+'.png'); await p.screenshot({path:f}); return f; },
  done:()=>b.close() };
 return g; }
let fails=0; export const ok=(c,m,x='')=>{ if(!c) fails++; console.log(`${c?'  ok  ':' FAIL '} ${m}${x!==''?'  · '+x:''}`); };
export const finish=async g=>{ ok(!g.errs.length,'no page errors',g.errs.slice(0,4).join(' | ')); await g.done(); process.exit(fails?1:0); };
