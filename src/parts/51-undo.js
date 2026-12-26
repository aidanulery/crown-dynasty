/* Undo the last season: the realm as it stood the moment "End Season" was pressed, deeds already spent and all. One step only.
   The copy is kept beside the autosave, so it survives closing the game; S.uid ties it to the reign it came from. */
const UNDO_KEY = "crown-dynasty-undo"; let UNDO = null;   // {uid, t, s}
function keepUndo(){ S.uid ||= Date.now().toString(36)+Math.random().toString(36).slice(2,8); UNDO={uid:S.uid, t:turn(), s:JSON.stringify(S)}; try{ localStorage.setItem(UNDO_KEY, JSON.stringify(UNDO)); }catch(e){ dropUndo(true); } }
function dropUndo(stored){ if(!stored) UNDO=null; try{ localStorage.removeItem(UNDO_KEY); }catch(e){} }
let UNDO_READ = false;
function undoable(){ if(!S) return null; if(!UNDO&&!UNDO_READ){ UNDO_READ=true; try{ UNDO=JSON.parse(localStorage.getItem(UNDO_KEY)); }catch(e){ UNDO=null; } } if(!UNDO||!UNDO.uid||UNDO.uid!==S.uid) return null; const n=turn()-UNDO.t; return n===1||(S.over&&n===0) ? UNDO : null; }
function actUndo(){ const u=undoable(); if(!u) return; const o=JSON.parse(u.s); dropUndo(); DEATH_EVT=null; INV_NEW=null; ABROAD.length=0; enter(o); save(); render(); toast(`The clock turns back to ${when()}. No one else remembers.`); }
function undoModal(){ const u=undoable(); if(!u) return; modal({title:"Undo the Last Season?", body:`<p>We go back to <b>${when(u.t)}</b>, just before the season was ended.</p><p class="note">Everything since then is undone: what the world did, and anything you have done this season. Chance is not bound to repeat itself, so events may turn out differently. Only one season can be undone at a time.</p>`, choices:[{label:`Go back to ${when(u.t)}`, fn:actUndo},{label:"Stay here"}]}); }
function undoButton(){ const b=$("undo"), u=undoable(); if(!b) return; b.disabled=!u; b.title=u?`Undo the last season: go back to ${when(u.t)}`:"Nothing to undo: only the last season can be undone, once"; }
