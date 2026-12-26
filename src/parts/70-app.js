/* Installing the game as an app. Only the website can be installed: the copy inside Claude and the file sent to testers cannot,
   and there the button never shows. The head of the page (game.src.html) adds the manifest; sw.js keeps a copy for playing offline. */
let INSTALL = null;
const asApp = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone===true;
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints>1);
function appButton(){ const b=$("tapp"); if(b) b.hidden = !window.CD_SITE || asApp() || !(INSTALL||isApple()); }
window.addEventListener("beforeinstallprompt", e=>{ e.preventDefault(); INSTALL=e; appButton(); });
window.addEventListener("appinstalled", ()=>{ INSTALL=null; appButton(); });
async function installApp(){ if(INSTALL){ const e=INSTALL; INSTALL=null; e.prompt(); await e.userChoice; appButton(); return; }
 modal({title:"Keep It on Your Home Screen", body:`<p>On an iPhone or iPad the last step is yours:</p><p><b>1.</b> Tap <b>Share</b>, the square with an arrow pointing up.<br><b>2.</b> Choose <b>Add to Home Screen</b>.<br><b>3.</b> Tap <b>Add</b>.</p><p class="note">The app keeps its own saved reigns. To bring one along, write it to a file from the Chronicle page first, then load that file under Saved Reigns in the app.</p>`, choices:[{label:"Understood"}]}); showModal(); }
