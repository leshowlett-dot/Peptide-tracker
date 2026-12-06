"use strict";
/* ---------- Tabs at the top + side-effect suggestions, free-text detection and highlighting ---------- */
{ const st=document.createElement("style"); st.textContent=`
.nav{top:0;bottom:auto;border-top:0;border-bottom:1px solid var(--card-line);padding:calc(6px + env(safe-area-inset-top)) 8px 6px;box-shadow:0 8px 24px rgba(0,0,0,.15)}
.nav div{max-width:640px;overflow-x:auto;gap:6px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.nav div::-webkit-scrollbar{display:none}
.nav button{flex:0 0 auto;flex-direction:row;gap:7px;padding:9px 14px;font-size:14px;white-space:nowrap}
.nav button .ic{font-size:17px}
#app{padding-top:calc(78px + env(safe-area-inset-top));padding-bottom:40px}
.toast{bottom:30px}
mark.sx{background:rgba(251,191,36,.28);color:inherit;border-radius:4px;padding:0 3px}
mark.sxr{background:rgba(248,113,113,.3);color:inherit;border-radius:4px;padding:0 3px;font-weight:700}`; document.head.appendChild(st); }
const _render8=render;
render=function(){ _render8(); const on=document.querySelector("#nav .on"); if(on&&on.scrollIntoView) on.scrollIntoView({inline:"center",block:"nearest"}); highlightNotes(); };

/* ----- symptom tags (tick boxes) ----- */
["Vomiting","Bloating","Water retention","Tingling hands","Increased hunger","Drowsiness","Flushing","Insomnia","Heart racing","Blurred vision","Abdominal pain","Muscle loss"]
  .forEach(s=>{ if(!SYMPTOMS.includes(s)) SYMPTOMS.push(s); });
const GROUP_SYMS={"GLP-1 type compounds":["Nausea","Vomiting","Constipation","Diarrhoea","Reflux","Low appetite","Fatigue","Injection-site reaction"],
  "Growth hormone secretagogues":["Bloating","Water retention","Tingling hands","Increased hunger","Drowsiness"],
  "BPC-157 / TB-500":["Nausea","Injection-site reaction"],"NAD+":["Flushing","Insomnia","Headache","Nausea"],"Melanotan / PT-141":["Nausea","Flushing","Heart racing"]};
function myCompoundIds(){
  const ids=new Set([S.settings.drug]); S.stack.forEach(s=>ids.add(s.drug)); (S.protocols||[]).forEach(p=>{ if(p.active!==false) ids.add(p.drug); });
  S.shots.filter(s=>s.ts>=Date.now()-45*864e5).forEach(s=>ids.add(s.drug)); return [...ids].filter(Boolean);
}
function suggestedSyms(){
  const out=new Set();
  myCompoundIds().forEach(id=>{ const d=drugById(id); const parts=d.comps?d.comps.map(c=>drugById(c[0])):[d]; [d,...parts].forEach(x=>{ const g=sideFor(x); if(g) (GROUP_SYMS[g.title]||[]).forEach(s=>out.add(s)); }); });
  if(!out.size) ["Nausea","Constipation","Low appetite"].forEach(s=>out.add(s));
  ["Fatigue","Headache","Dizziness","Good energy"].forEach(s=>out.add(s));
  return SYMPTOMS.filter(s=>out.has(s));
}
function symBlock(){
  const sug=suggestedSyms(), rest=SYMPTOMS.filter(s=>!sug.includes(s));
  const tag=s=>`<label><input class="tg" type="checkbox" name="sym" value="${esc(s)}"><span class="tag">${esc(s)}</span></label>`;
  return `<label class="f">Symptoms · suggested for your compounds</label><div class="tags">${sug.map(tag).join("")}</div>
    <details style="margin-top:8px"><summary class="small muted" style="cursor:pointer">More symptoms</summary><div class="tags" style="margin-top:8px">${rest.map(tag).join("")}</div></details>`;
}

/* ----- free-text detection ----- */
const SYM_PATTERNS=[
 ["Nausea","nause\\w*|queas\\w*|feel(?:ing)? sick|felt sick"],["Vomiting","vomit\\w*|threw up|throw(?:ing)? up|puk\\w*"],
 ["Constipation","constipat\\w*"],["Diarrhoea","diarrh\\w*|loose stool\\w*"],["Bloating","bloat\\w*"],
 ["Water retention","water retention|retaining water|fluid retention|puffy|swollen (?:hands|feet|ankles)"],
 ["Tingling hands","tingl\\w*|pins and needles|carpal tunnel|numb\\w*"],["Increased hunger","hungry|hunger|ravenous|starving|cravings?"],
 ["Drowsiness","drows\\w*|sleepy"],["Fatigue","fatigue\\w*|exhaust\\w*|tired|wiped out|no energy|lethargic"],["Flushing","flush\\w*"],
 ["Insomnia","insomnia|not sleeping|awake all night|poor sleep|trouble sleeping"],["Headache","headache\\w*|migraine\\w*"],
 ["Dizziness","dizz\\w*|light-?headed\\w*"],["Reflux","acid reflux|reflux|heartburn"],
 ["Injection-site reaction","(?:injection )?site (?:is |was )?(?:red|sore|lumpy|swollen|itchy|painful)|lump\\w*|bruis\\w*|redness"],
 ["Heart racing","heart (?:racing|pounding|rate)|palpitat\\w*|racing heart|fast pulse"],["Blurred vision","blurr\\w*|vision"],
 ["Abdominal pain","(?:abdominal|stomach|belly|tummy) (?:pain|cramp\\w*)|stomach ache|cramp\\w*"],
 ["Low appetite","no appetite|low appetite|not hungry|lost my appetite|off my food"],["Muscle loss","muscle loss|losing muscle|weak muscles"]];
const RED_PATTERNS=[
 ["Possible allergic reaction","hives|rash|trouble breathing|difficulty breathing|shortness of breath|swollen (?:face|lips|tongue|throat)","Stop the compound and seek emergency care."],
 ["Severe abdominal pain","severe (?:abdominal|stomach|belly|tummy)? ?pain|pain (?:spreading|radiating) to (?:my )?back","Can be a pancreatitis warning sign with GLP-1s. Stop and get medical help urgently."],
 ["Vision changes","blurr\\w*|vision","Stop and see a doctor."],
 ["Ongoing vomiting or dehydration","vomit\\w* (?:all day|for days|constantly|repeatedly)|keep (?:anything|fluids|food) down","Contact your prescriber, especially if you can't keep fluids down."],
 ["Possible low blood sugar or fainting","confus\\w*|faint\\w*|passed out","Have fast carbs if sugar may be low, and seek care if it continues."],
 ["Chest symptoms","chest (?:pain|tightness)|tight chest","Seek urgent medical help."]];
const SYM_TIPS={"Nausea":"Smaller meals and avoiding high-fat food on injection day are commonly suggested. Slower titration is something to discuss with your prescriber.",
 "Vomiting":"Keep sipping fluids. If it persists or you can't keep fluids down, contact your prescriber.","Constipation":"More fibre and water, and magnesium citrate at night are commonly mentioned.",
 "Diarrhoea":"Keep fluids up. Dose increases that come too fast are a common trigger.","Bloating":"Cutting sodium helps; often settles within a few weeks.",
 "Water retention":"Reduce sodium. Often settles in 2 to 3 weeks. Discuss dose changes with your prescriber rather than changing alone.","Tingling hands":"Often linked to fluid retention. Mention it to your prescriber.",
 "Increased hunger":"Commonly reported with GHRP-6. Fasted dosing or a different secretagogue is what the guide suggests.","Drowsiness":"Common with bedtime dosing; avoid dosing right before training or driving.",
 "Fatigue":"Check protein, fluids and sleep. Low intake while losing weight can add to it.","Flushing":"Common early on. Slower IV drips matter for NAD+.","Insomnia":"If late-day dosing is the trigger (NAD+), earlier dosing is commonly suggested.",
 "Headache":"Hydrate and consider electrolytes. Dehydration is a frequent cause.","Dizziness":"Hydrate. With sweating or confusion treat as low blood sugar: fast carbs and seek care if it persists.",
 "Reflux":"Smaller meals and not lying down after eating can help.","Injection-site reaction":"Rotate sites, let the solution reach room temperature and inject slowly.",
 "Heart racing":"A persistently raised resting heart rate is listed as a reason to stop and reassess, especially with retatrutide.","Blurred vision":"Listed as a red flag with GLP-1s: stop and see a doctor.",
 "Abdominal pain":"Severe upper abdominal pain is a red flag with GLP-1s (pancreatitis). Get medical help.","Low appetite":"Prioritise protein and fluids; very low intake is worth raising with your prescriber.",
 "Muscle loss":"Resistance training and a daily protein target are the usual suggestions."};
const symRes=SYM_PATTERNS.map(([s,p])=>[s,new RegExp("(?:"+p+")","i")]), redRes=RED_PATTERNS.map(([l,p,m])=>[l,new RegExp("(?:"+p+")","i"),m]);
function detect(text){ const t=String(text||""); return {syms:symRes.filter(([,r])=>r.test(t)).map(x=>x[0]), red:redRes.filter(([,r])=>r.test(t)).map(x=>({label:x[0],msg:x[2]}))}; }
function hintHtml(text){
  const d=detect(text); if(!d.syms.length&&!d.red.length) return "";
  const on=new Set([...document.querySelectorAll("#jForm input[name=sym]:checked")].map(i=>i.value));
  return d.red.map(r=>`<div class="readout" style="background:rgba(248,113,113,.14);border:1px solid var(--danger)"><b>⚠ ${esc(r.label)}.</b> ${esc(r.msg)}</div>`).join("")
   +(d.syms.length?`<div class="small muted" style="margin:6px 0 4px">Spotted in your note. Tap to tick:</div><div class="chips">${d.syms.map(s=>`<button type="button" class="chip ${on.has(s)?"on":""}" data-action="symTick" data-s="${esc(s)}">${on.has(s)?"✓ ":"+ "}${esc(s)}</button>`).join("")}</div>
    ${d.syms.map(s=>SYM_TIPS[s]?`<div class="small" style="margin-bottom:4px"><b>${esc(s)}:</b> <span class="muted">${esc(SYM_TIPS[s])}</span></div>`:"").join("")}`:"")
   +`<div class="small muted" style="margin-top:6px">General information, not medical advice.</div>`;
}
const markRe=new RegExp([...redRes.map(x=>x[1].source),...symRes.map(x=>x[1].source)].map(s=>"(?:"+s+")").join("|"),"gi");
const redTest=new RegExp(redRes.map(x=>"(?:"+x[1].source+")").join("|"),"i");
function highlightNotes(){
  document.querySelectorAll('#app .list div[style*="white-space:pre-wrap"]').forEach(el=>{
    if(el.dataset.hl) return; const t=el.textContent; el.dataset.hl="1";
    el.innerHTML=esc(t).replace(markRe,m=>`<mark class="${redTest.test(m)?"sxr":"sx"}">${m}</mark>`);
  });
}

/* ----- wiring ----- */
const _vJ8=viewJournal;
viewJournal=function(){
  return _vJ8().replace(/<label class="f">Symptoms<\/label>\s*<div class="tags">[\s\S]*?<\/div>/,symBlock())
    .replace(/(<textarea name="note"[^>]*><\/textarea>)/,'$1<div id="symHint" style="margin-top:8px"></div>');
};
Object.assign(actions,{ symTick:el=>{ const cb=[...document.querySelectorAll("#jForm input[name=sym]")].find(i=>i.value===el.dataset.s); if(cb){ cb.checked=!cb.checked; const n=document.querySelector("#jForm [name=note]"), h=document.getElementById("symHint"); if(h&&n) h.innerHTML=hintHtml(n.value); } } });
const refreshHint=()=>{ const n=document.querySelector("#jForm [name=note]"), h=document.getElementById("symHint"); if(h&&n) h.innerHTML=hintHtml(n.value); };
document.addEventListener("input",e=>{ if(e.target&&e.target.name==="note"&&e.target.closest("#jForm")) refreshHint(); });
document.addEventListener("change",e=>{ if(e.target&&e.target.name==="sym") refreshHint(); });
document.addEventListener("submit",e=>{   // symptoms spotted in the note are ticked automatically on save
  if(!e.target||e.target.id!=="jForm") return; const n=e.target.elements.note; if(!n) return;
  detect(n.value).syms.forEach(s=>{ const cb=[...e.target.querySelectorAll("input[name=sym]")].find(i=>i.value===s); if(cb) cb.checked=true; });
},true);

const APP_VERSION8="1.9.0", APP_DATE8="6 Dec 2026";
footerHtml=function(){ return `<footer>v${APP_VERSION8} · Released ${APP_DATE8} · Personal tracking · Medication amounts are estimates, not blood measurements or dosing advice.</footer>`; };
render();
