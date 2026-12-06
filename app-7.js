"use strict";
/* ---------- Compound directory + handling guide (info paraphrased from ntnperformance.com guide; general information, not medical advice) ---------- */
[["noopept","Noopept","Cognitive"],["follistatin344","Follistatin-344","Growth hormone"],["hghfrag176191","HGH Frag 176-191","Metabolic & weight"]]
  .forEach(([id,name,group])=>{ if(!BUILTIN.some(d=>d.id===id)) BUILTIN.push({id,name,group,hl:null}); });

const SIDE_GROUPS=[
  {re:/semaglutide|tirzepatide|retatrutide|cagrilintide|cagrisema|liraglutide|survodutide|mazdutide/i,title:"GLP-1 type compounds",items:[
    "Nausea or vomiting, mostly during ramp-up and dose increases. Slower titration, dosing at night and avoiding high-fat meals on injection day are commonly suggested.",
    "Constipation or diarrhoea: more fibre and water, and not rushing dose increases.",
    "Muscle loss with fast fat loss: resistance training and a daily protein target.",
    "Injection-site redness or lumps: rotate sites and let the solution reach room temperature."]},
  {re:/cjc|ipamorelin|sermorelin|ghrp|tesamorelin|hexarelin|mk-?677/i,title:"Growth hormone secretagogues",items:[
    "Water retention and bloating early on (often settles in a few weeks). Reducing sodium and lowering the dose are the usual suggestions.",
    "Hand tingling from fluid retention: lower the dose or pause.",
    "Increased hunger (especially GHRP-6) and drowsiness with bedtime dosing."]},
  {re:/bpc|tb-?500/i,title:"BPC-157 / TB-500",items:[
    "Generally described as well tolerated. Occasional nausea (mainly oral forms) and injection-site irritation.",
    "A theoretical concern about promoting growth of existing tumours is raised, so it is not recommended with a cancer history."]},
  {re:/nad/i,title:"NAD+",items:[
    "Flushing, chest tightness and nausea if an IV runs too fast. Insomnia if taken late in the day. Headache, often from dehydration."]},
  {re:/melanotan|mt-?[12]\b|pt-?141|bremelanotide/i,title:"Melanotan / PT-141",items:[
    "Nausea and facial flushing, especially early on. Mole darkening with melanotans (have moles checked). A temporary blood-pressure rise, so be cautious with cardiovascular issues."]}
];
const sideFor=d=>SIDE_GROUPS.find(g=>g.re.test(d.name)||g.re.test(d.id));
const fmtHL=v=>v==null?"Not set":v<1?fmtNum(v*24,1)+" hours":fmtNum(v,2)+" days";
let libQ="";

function libListHtml(){
  const q=libQ.trim().toLowerCase(), all=allDrugs().filter(d=>!q||d.name.toLowerCase().includes(q)||d.group.toLowerCase().includes(q));
  const cats=[...CAT_ORDER,...new Set(all.map(d=>d.group).filter(g=>!CAT_ORDER.includes(g)))];
  const out=cats.map(c=>{ const ds=all.filter(d=>d.group===c).sort((a,b)=>a.name.localeCompare(b.name)); return ds.length?`<div class="subh">${esc(c)}</div>`+ds.map(d=>`<div class="item" data-action="libOpen" data-id="${esc(d.id)}" tabindex="0" role="button" style="cursor:pointer;padding:10px 0;border-top:1px solid var(--card-line)"><span><span class="dot" style="background:${d.color}"></span>${esc(d.name)}</span><span class="muted small">${esc(fmtHL(halfLife(d.id)))}</span></div>`).join(""):""; }).join("");
  return out||`<div class="empty">No matches.</div>`;
}
function libInfoHtml(id){
  const d=drugById(id), sg=sideFor(d), hl=halfLife(d.id);
  return `<div class="readout"><div class="t" style="font-size:18px"><span class="dot" style="background:${d.color}"></span>${esc(d.name)}</div>
    <div class="small">Category: ${esc(d.group)} · Half-life: ${esc(fmtHL(hl))}${d.approx?" (approximate)":""}</div>
    ${d.comps?`<div class="small">Blend of: ${d.comps.map(c=>esc(drugById(c[0]).name)).join(", ")}</div>`:""}
    ${sg?`<div class="small" style="margin-top:8px"><b>Commonly reported (${esc(sg.title)}):</b><ul style="margin:4px 0 0 18px;padding:0">${sg.items.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:`<div class="small" style="margin-top:8px">No specific side-effect notes for this compound. See the red flags below.</div>`}
    <div class="small muted" style="margin-top:8px">Many compounds here are research chemicals that are not approved for general human use. Information is general and not medical advice.</div></div>`;
}
function guideHtml(){
  return `<section class="card"><h2>Compound directory</h2>
    <input type="text" data-libq="1" placeholder="Search by name or category" value="${esc(libQ)}" autocomplete="off">
    <div id="libInfo" style="margin-top:10px"></div><div id="libList">${libListHtml()}</div></section>
  <details class="card"><summary style="cursor:pointer;font-weight:700;font-size:18px">Handling and storage basics</summary>
    <div class="small" style="margin-top:10px;line-height:1.6">
    <b>Reconstitution</b><ul style="margin:4px 0 10px 18px;padding:0"><li>Use bacteriostatic water, not sterile water or saline.</li><li>Run the water down the side of the vial. Don't spray the powder or shake. Swirl gently, or leave in the fridge 15 to 30 minutes.</li><li>Concentration = vial mg ÷ water mL (for example 10 mg in 2 mL = 5 mg/mL). The Reconstitution calculator above does the draw volume.</li></ul>
    <b>Storage</b><ul style="margin:4px 0 10px 18px;padding:0"><li>Reconstituted: fridge at 2 to 8°C, away from light, never frozen, and used within about 4 weeks (some compounds are shorter).</li><li>Dry powder: fridge short term, freezer long term.</li><li>Discard anything cloudy, discoloured or oddly smelling.</li></ul>
    <b>Injecting</b><ul style="margin:4px 0 0 18px;padding:0"><li>Most are given subcutaneously (lower abdomen, flanks, outer thigh). Rotate sites.</li><li>Swab, pinch the skin, inject slowly, and don't rub afterwards.</li><li>New needle every time, disposed of in a sharps container.</li></ul></div></details>
  <details class="card"><summary style="cursor:pointer;font-weight:700;font-size:18px">Red flags: stop and reassess</summary>
    <ul class="small" style="margin:10px 0 0 18px;padding:0;line-height:1.6"><li>Severe allergic reaction (rash, hives, trouble breathing): get emergency care.</li><li>Persistently raised resting heart rate, especially with retatrutide.</li><li>Pancreatitis symptoms such as severe upper abdominal pain (GLP-1s).</li><li>Vision changes such as blurring (noted with GLP-1s).</li><li>Blood-sugar crashes: dizziness, sweating, confusion (especially IGF-1 LR3).</li><li>Cloudy or discoloured solution: don't inject.</li></ul>
    <p class="muted small">Not exhaustive and not medical advice. Talk to a clinician, especially with cancer history, pancreatitis, diabetes, pregnancy or heart conditions.</p></details>`;
}

const _vCalc7=viewCalc;
viewCalc=function(){ return _vCalc7().replace("<footer>",m=>guideHtml()+m); };
Object.assign(actions,{ libOpen:el=>{ const b=document.getElementById("libInfo"); if(b){ b.innerHTML=libInfoHtml(el.dataset.id); b.scrollIntoView({block:"nearest"}); } } });
document.addEventListener("input",e=>{ const el=e.target; if(el&&el.dataset&&el.dataset.libq){ libQ=el.value; const l=document.getElementById("libList"); if(l) l.innerHTML=libListHtml(); } });

const APP_VERSION7="1.8.0", APP_DATE7="6 Dec 2026";
footerHtml=function(){ return `<footer>v${APP_VERSION7} · Released ${APP_DATE7} · Personal tracking · Medication amounts are estimates, not blood measurements or dosing advice.</footer>`; };
render();
