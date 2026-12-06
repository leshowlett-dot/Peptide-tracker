"use strict";
/* ---------- Injection sites: choose which to use, add your own ---------- */
const SITES_ALL=SITES.filter(s=>s!=="Other");
function applySites(){
  const s=S.settings, off=new Set(s.sitesOff||[]), custom=(s.customSites||[]);
  SITES.length=0; SITES_ALL.filter(x=>!off.has(x)).forEach(x=>SITES.push(x)); custom.forEach(x=>SITES.push(x)); SITES.push("Other");
}
function sitesCard(){
  const s=S.settings, off=new Set(s.sitesOff||[]), custom=s.customSites||[];
  return `<section class="card"><h2>Injection sites</h2>
    <p class="muted small">Tap to turn sites on or off. Only the ones that are on appear when you log a shot and in the rotation suggestions.</p>
    <div class="chips">${SITES_ALL.map(x=>`<button class="chip ${off.has(x)?"":"on"}" data-action="siteToggle" data-s="${esc(x)}">${off.has(x)?"":"✓ "}${esc(x)}</button>`).join("")}</div>
    <div class="subh">Your own sites</div>
    ${custom.length?`<div class="chips">${custom.map((x,i)=>`<span class="chip on" style="display:inline-flex;gap:8px;align-items:center">${esc(x)} <button type="button" class="btn sm danger" style="padding:2px 8px" data-action="siteDel" data-i="${i}" aria-label="Remove ${esc(x)}">✕</button></span>`).join("")}</div>`:`<div class="muted small">None yet.</div>`}
    <div class="row" style="margin-top:8px"><input type="text" id="siteNew" placeholder="e.g. Love handle – left" maxlength="40" autocomplete="off"><button type="button" class="btn primary" style="flex:0 0 auto" data-action="siteAdd">Add site</button></div>
    <div class="small" id="siteMsg" role="status" style="margin-top:6px;color:var(--muted)"></div></section>`;
}
const _vSet12=viewSettings;
viewSettings=function(){ return _vSet12().replace('<section class="card"><h2>Personal goals</h2>',m=>sitesCard()+m); };
Object.assign(actions,{
  siteToggle:el=>{
    const s=S.settings, off=new Set(s.sitesOff||[]), x=el.dataset.s;
    if(off.has(x)) off.delete(x); else { if(SITES_ALL.filter(y=>!off.has(y)).length+(s.customSites||[]).length<=1){ toast("Keep at least one site on"); return; } off.add(x); }
    s.sitesOff=[...off]; applySites(); save(); render();
  },
  siteAdd:()=>{
    const i=document.getElementById("siteNew"), msg=document.getElementById("siteMsg"), v=(i&&i.value||"").replace(/\s+/g," ").trim();
    const say=t=>{ if(msg) msg.textContent=t; };
    if(!v) return say("Type a site name first.");
    const all=[...SITES_ALL,...(S.settings.customSites||[]),"Other"];
    if(all.some(x=>x.toLowerCase()===v.toLowerCase())) return say("That site is already in the list.");
    (S.settings.customSites||(S.settings.customSites=[])).push(v); applySites(); save(); render(); toast("Site added");
  },
  siteDel:el=>{
    const a=S.settings.customSites||[], i=Number(el.dataset.i); if(!(i>=0&&i<a.length)) return;
    a.splice(i,1); applySites(); save(); render(); toast("Site removed");
  }
});
const _render12=render;
render=function(){ applySites(); _render12(); };
footerHtml=function(){ return `<footer>v1.10.2 · Released 6 Dec 2026 · Personal tracking · Medication amounts are estimates, not blood measurements or dosing advice.</footer>`; };
render();
