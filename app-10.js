"use strict";
/* ---------- Two-row compact tabs + Analysis tab (AI looks at your logged data) ---------- */
{ const st=document.createElement("style"); st.textContent=`
.nav{padding:calc(5px + env(safe-area-inset-top)) 6px 5px}
.nav div{display:grid;grid-template-columns:repeat(5,1fr);gap:3px 4px;overflow:visible;max-width:640px}
.nav button{flex-direction:column;gap:1px;padding:5px 2px;font-size:11px;border-radius:10px;min-width:0}
.nav button .ic{font-size:15px}
#app{padding-top:calc(100px + env(safe-area-inset-top))}`; document.head.appendChild(st); }
if(!TABS.some(t=>t[0]==="analysis")) TABS.splice(TABS.findIndex(t=>t[0]==="progress")+1,0,["analysis","Analysis","🧠"]);

const ARANGES=[[7,"7 days"],[30,"30 days"],[90,"90 days"]];
let anDays=30, anBusy=false, anMsg="";
const anState=()=>S.analysis||(S.analysis={});
function anData(days){
  const end=dayEnd(keyOffset(0)), start=end-days*864e5, s=S.settings;
  const nm=id=>((typeof drugById==="function"&&drugById(id))||{}).name||id;
  const out=[];
  for(let i=days-1;i>=0;i--){
    const k=keyOffset(-i), a=dayStart(k), b=dayEnd(k), inD=t=>t>=a&&t<b;
    const w=S.weights.filter(x=>inD(x.ts)).map(x=>x.kg), ml=meals().filter(m=>inD(m.ts));
    const sym=[...new Set(S.journal.filter(x=>inD(x.ts)).flatMap(x=>x.sym||[]))];
    const moods=S.journal.filter(x=>inD(x.ts)).map(x=>x.mood).filter(Boolean);
    const row={d:fmtDate(a)};
    if(w.length) row.kg=Math.round(w.reduce((x,y)=>x+y,0)/w.length*10)/10;
    if(S.water[k]) row.water_ml=S.water[k]; if(S.protein[k]) row.protein_g=S.protein[k];
    if(ml.length) row.kcal=ml.reduce((x,m)=>x+(m.kcal||0),0);
    if(sym.length) row.symptoms=sym; if(moods.length) row.mood=Math.round(moods.reduce((x,y)=>x+y,0)/moods.length*10)/10;
    if(Object.keys(row).length>1) out.push(row);
  }
  const shots=S.shots.filter(x=>x.ts>=start-2*864e5&&x.ts<end).sort((a,b)=>a.ts-b.ts).map(x=>({drug:nm(x.drug),mg:x.mg,when:fmtDate(x.ts),site:x.site||undefined}));
  const notes=S.journal.filter(x=>x.ts>=start&&x.ts<end&&x.note).slice(-15).map(x=>({d:fmtDate(x.ts),note:String(x.note).slice(0,200)}));
  const protos=(S.protocols||[]).filter(p=>p.active!==false).map(p=>({drug:nm(p.drug)}));
  return {period_days:days,goals:{weight_kg:s.goalWeight||null,water_ml:s.waterGoal||null,protein_g:s.proteinGoal||null,kcal:s.calGoal||null},daily_logs:out,shots,active_protocols:protos,journal_notes:notes};
}
function anPrompt(data,q){
  return `You are analysing the personal tracking data of someone using GLP-1 / peptide compounds. Use ONLY the JSON below. Days with no entry for a field mean it was not logged, not zero. Do not diagnose, do not suggest changing doses, starting or stopping any medication or compound, and do not recommend extreme calorie cuts. If symptoms sound severe or persistent, advise contacting their prescriber.
${q?`The person asks: "${q}". Answer that first, using the data, then give a short overview.`:`Give an analysis with these titles, each on its own line ending with a colon, followed by 1-3 short sentences or a few short lines starting with a dash: Overview: / Weight trend: (rate per week, versus goal) / Food, protein and fluids: / Symptoms and shot timing: (any pattern in the days after shots) / Patterns worth noticing: / What to focus on next:`}
Plain text only, NO markdown symbols, under 300 words. Mention how much data there is if it is thin.
Data (kcal values are photo estimates):
${JSON.stringify(data)}`;
}
function viewAnalysis(){
  const a=anState(), rep=a[anDays];
  return `<div class="eyebrow">Analysis</div><h1>Your data, analysed</h1>
  <section class="card"><div class="chips">${ARANGES.map(([d,l])=>`<button class="chip ${anDays===d?"on":""}" data-action="anRange" data-d="${d}">${l}</button>`).join("")}</div>
    <p class="muted small">AI reads your weights, fluids, protein, meals, symptoms, mood and shots for this period and looks for patterns.</p>
    ${rep?`<div style="white-space:pre-wrap;line-height:1.5">${repHtml(rep.text)}</div><div class="muted small" style="margin-top:8px">${rep.q?"Question: "+esc(rep.q)+". ":""}Generated ${fmtDate(rep.ts)} ${fmtTime(rep.ts)}. AI summary of your own logs, not medical advice.</div>`:""}
    <div class="small" id="anMsg" role="status" style="margin-top:6px;color:var(--muted)">${esc(anMsg)}</div>
    <label class="f">Ask about your data (optional)</label>
    <input type="text" id="anQ" placeholder="e.g. Is my nausea linked to shot days?" maxlength="200">
    <div class="row" style="margin-top:10px"><button class="btn primary" data-action="anGo" ${anBusy?"disabled":""}>${rep?"Re-run":"Analyse"} ${anDays} days</button></div></section>`;
}
Object.assign(actions,{
  anRange:el=>{ anDays=Number(el.dataset.d)||30; anMsg=""; render(); },
  anGo:async()=>{
    if(anBusy) return;
    const q=(document.getElementById("anQ")||{value:""}).value.trim();
    const set=t=>{ anMsg=t; const e=document.getElementById("anMsg"); if(e) e.textContent=t; };
    if(!aiKey()){ set("Add your API key in Settings first."); return; }
    const data=anData(anDays); if(!data.daily_logs.length&&!data.shots.length){ set("Nothing logged in the last "+anDays+" days yet."); return; }
    anBusy=true; render(); let secs=0; set("Analysing… 0s"); const tick=setInterval(()=>{ secs++; if(anBusy) set("Analysing… "+secs+"s"); },1000);
    try{ const r=await aiText(anPrompt(data,q)); anState()[anDays]={ts:Date.now(),text:r.text,model:r.model,q}; save(); anMsg=""; }
    catch(e){ anMsg=e.message; }
    finally{ clearInterval(tick); anBusy=false; render(); }
  }
});
const _render10=render;
render=function(){
  if(tab!=="analysis") return _render10();
  tab="today"; try{ _render10(); } finally{ tab="analysis"; }
  document.getElementById("app").innerHTML=viewAnalysis();
  document.getElementById("nav").innerHTML=TABS.map(([id,l,ic])=>`<button data-tab="${id}" class="${id==="analysis"?"on":""}" ${id==="analysis"?'aria-current="page"':""}><span class="ic">${ic}</span>${l}</button>`).join("");
};
footerHtml=function(){ return `<footer>v1.10.0 · Released 6 Dec 2026 · Personal tracking · Medication amounts are estimates, not blood measurements or dosing advice.</footer>`; };
render();
