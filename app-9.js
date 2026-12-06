"use strict";
/* ---------- Custom compound drop-down (the native datalist is unreliable on phones) ---------- */
{ const st=document.createElement("style"); st.textContent=`
.combo{position:relative}
.cmb-list{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:45;max-height:min(280px,42vh);overflow-y:auto;-webkit-overflow-scrolling:touch;background:var(--card);border:1px solid var(--accent);border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.4)}
.cmb-i{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 14px;cursor:pointer;border-top:1px solid var(--card-line);font-size:15px}
.cmb-i:first-child{border-top:0}.cmb-i small{color:var(--muted);font-size:11.5px;white-space:nowrap}
.cmb-i.act,.cmb-i:hover{background:var(--chip)}.cmb-i.sel{color:var(--accent);font-weight:700}
.cmb-n{padding:10px 14px;color:var(--muted);font-size:13px}`; document.head.appendChild(st); }
const _dc9=drugCombo;
drugCombo=function(sel,o){ return _dc9(sel,o).replace(' list="drugList"',''); };

let cmbAct=-1;
function cmbList(vis){ let l=vis.parentElement.querySelector(".cmb-list"); if(!l){ l=document.createElement("div"); l.className="cmb-list"; l.setAttribute("role","listbox"); l.addEventListener("pointerdown",e=>e.preventDefault()); vis.parentElement.appendChild(l); } return l; }
function cmbClose(vis){ const l=vis&&vis.parentElement&&vis.parentElement.querySelector(".cmb-list"); if(l) l.remove(); cmbAct=-1; }
function cmbItems(vis,showAll){
  const hid=vis.parentElement.querySelector("input[type=hidden]"), q=vis.value.trim().toLowerCase(), all=allDrugs();
  let out;
  if(showAll||!q){ const mc=MOST_COMMON.map(id=>all.find(d=>d.id===id)).filter(Boolean); out=[...mc,...all.filter(d=>!mc.includes(d)).sort((a,b)=>a.name.localeCompare(b.name))]; }
  else { const s=all.filter(d=>d.name.toLowerCase().startsWith(q)), c=all.filter(d=>!s.includes(d)&&(d.name.toLowerCase().includes(q)||d.group.toLowerCase().includes(q))); out=[...s,...c]; }
  return {out,hid};
}
function cmbOpen(vis,showAll){
  const {out,hid}=cmbItems(vis,showAll), l=cmbList(vis); cmbAct=-1;
  l.innerHTML=out.length?out.slice(0,80).map((d,i)=>`<div class="cmb-i ${hid&&hid.value===d.id?"sel":""}" role="option" data-id="${esc(d.id)}"><span><span class="dot" style="background:${d.color}"></span>${esc(d.name)}</span><small>${esc(d.group)}</small></div>`).join("")+(out.length>80?`<div class="cmb-n">Keep typing to narrow ${out.length} matches…</div>`:""):`<div class="cmb-n">No matches. Use “Add any compound” in Stack or Settings.</div>`;
  const sel=l.querySelector(".sel"); if(sel&&showAll) l.scrollTop=Math.max(0,sel.offsetTop-60);
}
function cmbChoose(vis,id){ const d=allDrugs().find(x=>x.id===id); if(!d) return; vis.value=d.name; cmbClose(vis); comboResolve(vis,false); vis.blur(); }
const isCmb=e=>e.target&&e.target.dataset&&e.target.dataset.combo;
document.addEventListener("focusin",e=>{ if(isCmb(e)) cmbOpen(e.target,true); });
document.addEventListener("click",e=>{
  const it=e.target.closest&&e.target.closest(".cmb-i"); if(it){ const vis=it.closest(".combo").querySelector("input[data-combo]"); cmbChoose(vis,it.dataset.id); return; }
  if(isCmb(e) && !e.target.parentElement.querySelector(".cmb-list")) cmbOpen(e.target,true);
});
document.addEventListener("input",e=>{ if(isCmb(e)) cmbOpen(e.target,false); });
document.addEventListener("focusout",e=>{ if(isCmb(e)){ const v=e.target; setTimeout(()=>{ if(document.activeElement!==v) cmbClose(v); },120); } });
document.addEventListener("keydown",e=>{
  if(!isCmb(e)) return; const vis=e.target, l=vis.parentElement.querySelector(".cmb-list"); if(!l) return;
  const items=[...l.querySelectorAll(".cmb-i")];
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); cmbAct=Math.max(0,Math.min(items.length-1,cmbAct+(e.key==="ArrowDown"?1:-1))); items.forEach((x,i)=>x.classList.toggle("act",i===cmbAct)); if(items[cmbAct]) items[cmbAct].scrollIntoView({block:"nearest"}); }
  else if(e.key==="Enter"){ const pick=items[cmbAct>=0?cmbAct:0]; if(pick){ e.preventDefault(); e.stopImmediatePropagation(); cmbChoose(vis,pick.dataset.id); } }
  else if(e.key==="Escape"){ cmbClose(vis); }
},true);
footerHtml=function(){ return `<footer>v1.9.1 · Released 6 Dec 2026 · Personal tracking · Medication amounts are estimates, not blood measurements or dosing advice.</footer>`; };
render();
