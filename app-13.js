"use strict";
/* ---------- Half-life edits apply immediately and every estimate recalculates ---------- */
let hlTimer=null;
const hlLabel=d=>d>=1?fmtNum(d,3)+" days":fmtNum(d*24,2)+" hours";
function hlCommit(el){
  const id=el.dataset.hl, v=parseFloat(el.value), had=S.settings.halfLives[id];
  if(v>0) S.settings.halfLives[id]=v; else delete S.settings.halfLives[id];
  if(S.settings.halfLives[id]===had) return false;
  save(); return true;
}
document.addEventListener("input",e=>{
  const el=e.target; if(!(el&&el.dataset&&el.dataset.hl)) return;
  clearTimeout(hlTimer);
  hlTimer=setTimeout(()=>{ if(hlCommit(el)){ const v=S.settings.halfLives[el.dataset.hl]; toast(v?"Half-life "+hlLabel(v)+". Estimates updated":"Half-life reset to default"); } },600);
});
// The old handler redrew the page the moment the box lost focus, which swallowed the tap on a tab so the new half-life never reached Today. Commit quietly instead.
document.addEventListener("change",e=>{
  const el=e.target; if(!(el&&el.dataset&&el.dataset.hl)) return;
  e.stopImmediatePropagation(); clearTimeout(hlTimer);
  if(hlCommit(el)){ const v=S.settings.halfLives[el.dataset.hl]; toast(v?"Half-life "+hlLabel(v)+". Estimates updated":"Half-life reset to default"); }
  setTimeout(()=>{ if(tab==="settings"&&!document.getElementById("modal")&&!(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) render(); },500);
},true);
// tapping a tab while a half-life box is still being edited: save it first so the new tab shows the new numbers
document.addEventListener("pointerdown",e=>{
  const a=document.activeElement; if(a&&a.dataset&&a.dataset.hl&&e.target.closest&&e.target.closest("[data-tab]")){ clearTimeout(hlTimer); hlCommit(a); }
},true);
// coming back to the app: redraw the Today tab so levels are current
const refreshToday=()=>{ if(tab==="today"&&!document.getElementById("modal")&&!(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) render(); };
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) refreshToday(); });
window.addEventListener("pageshow",refreshToday);
window.addEventListener("focus",refreshToday);
footerHtml=function(){ return `<footer>v1.10.3 · Released 23 Dec 2026 · Personal tracking · Medication amounts are estimates, not blood measurements or dosing advice.</footer>`; };
render();
