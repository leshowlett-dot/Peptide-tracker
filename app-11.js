"use strict";
/* ---------- Half-life cheat sheet: values, notes, topical testosterone gel ---------- */
if(!BUILTIN.some(d=>d.id==="testosteronegel")) BUILTIN.push({id:"testosteronegel",name:"Testosterone gel (topical)",group:"Hormones",hl:null});
const HL_SET={sermorelin:[0.014,"10 to 30 min"],cjc1295nodac:[0.03,"30 to 60 min"],ipamorelin:[0.083,"about 2 h"],pt141:[0.1,"2 to 3 h"],
  igf1lr3:[1.04,"20 to 30 h"],cjc1295dac:[7,"5.8 to 8.1 days"],semax:[0.13,"practical 3 to 4 h (intranasal)"],selank:[0.1,"practical 2 to 4 h"]};
Object.entries(HL_SET).forEach(([id,[hl]])=>{ const d=BUILTIN.find(x=>x.id===id); if(d){ d.hl=hl; d.approx=true; } });
const HL_NOTES={
 sermorelin:"Short pulse then it clears. Dosed nightly.",cjc1295nodac:"Usually paired with Ipamorelin because both are short acting.",
 cjc1295dac:"Long enough to dose 1 to 2 times a week instead of daily.",ipamorelin:"This is why it is dosed 1 to 2 times daily.",
 ghrp2:"Short acting, dosed 1 to 3 times daily because it clears fast. No exact half-life set.",ghrp6:"Short acting, frequent dosing needed. No exact half-life set.",
 hexarelin:"Short acting secretagogue, dosing pattern similar to GHRP-2. No exact half-life set.",pt141:"Functional effects can last longer than the elimination half-life.",
 igf1lr3:"Much longer than standard IGF-1, which is why it is dosed once daily.",semax:"Often split into 1 to 2 doses per day.",selank:"Can be dosed multiple times daily.",
 dsip:"Short acting. Dosed before bed for sleep support.",kpv:"Limited PK data. Dosed daily for consistency.",bpc157:"Exact human half-life not well established, so some people split doses AM and PM.",
 ghkcu:"Exact human half-life data is limited. Dosing patterns suggest moderate duration.",motsc:"Commonly dosed weekly. That is a protocol choice, not a confirmed half-life.",
 tb500:"Exact human half-life data is limited. Commonly dosed 1 to 2 times per week.",
 nad:"No well-established human plasma half-life for injected NAD+, so none is set. In one small 6 hour IV infusion study, plasma NAD+ did not rise until after about 2 hours, and effects depend on how it is given (slow IV drip versus injection). Dosing schedules are practical, not half-life based.",
 testosteronegel:"A gel has no useful elimination half-life as used. It forms a depot in the skin and blood levels rise slowly through the day, peaking roughly 16 to 22 hours after application in one trial, with steady state reached about 48 to 72 hours after starting. That is why it is applied once daily. Follow your prescriber's directions."};
const _libInfo11=libInfoHtml;
libInfoHtml=function(id){
  const h=_libInfo11(id), n=HL_NOTES[id], r=HL_SET[id];
  let o=r?h.replace(/Half-life: [^<]*<\/div>/,"Half-life: "+esc(r[1])+" (approximate)</div>"):h;
  return n?o.replace(/(Half-life:[^<]*<\/div>)/,'$1<div class="small" style="margin-top:6px">'+esc(n)+"</div>"):o;
};
const HL_GROUPS=[
 ["Very short (minutes)",[["Sermorelin","about 10 to 30 min. Short pulse then it clears. Dosed nightly."],["CJC-1295 no DAC (Mod GRF 1-29)","about 30 to 60 min. Usually paired with Ipamorelin."],["GHRP-2","short acting. 1 to 3 times daily."],["GHRP-6","short acting. Frequent dosing needed."],["Hexarelin","short acting. Similar pattern to GHRP-2."],["PT-141","about 2 to 3 h, though effects can last longer."],["IGF-1 DES","very short. Used near training or the target area."]]],
 ["Short (roughly 2 to 6 hours)",[["Ipamorelin","about 2 h. Dosed 1 to 2 times daily."],["BPC-157","exact human half-life not established. Some split AM and PM."],["Semax","practical 3 to 4 h intranasally."],["Selank","practical 2 to 4 h."],["DSIP","short acting. Before bed for sleep."],["KPV","limited PK data. Daily for consistency."]]],
 ["Moderate (limited human data)",[["IGF-1 LR3","about 20 to 30 h. Once daily."],["GHK-Cu","limited data. Moderate duration."],["Melanotan II","effects persist beyond one dose. Loading then maintenance."],["MOTS-c","commonly weekly. A protocol choice."],["TB-500","limited data. 1 to 2 times per week."]]],
 ["Long (days)",[["CJC-1295 with DAC","about 5.8 to 8.1 days. 1 to 2 times per week."],["Semaglutide","about 7 days. Weekly."],["Tirzepatide","about 5 days. Weekly."],["Retatrutide","about 6 days. Weekly."],["Cagrilintide","about 7 days. Weekly."]]],
 ["Not half-life based",[["NAD+","no established human half-life. Depends on route and drip speed."],["Testosterone gel (topical)","skin depot, peak about 16 to 22 h, steady state about 48 to 72 h. Applied daily."]]]];
const _guide11=guideHtml;
guideHtml=function(){
  const body=HL_GROUPS.map(([t,rows])=>`<div class="subh">${esc(t)}</div>`+rows.map(([n,x])=>`<div class="small" style="margin-bottom:5px"><b>${esc(n)}</b> · <span class="muted">${esc(x)}</span></div>`).join("")).join("");
  return _guide11()+`<details class="card"><summary style="cursor:pointer;font-weight:700;font-size:18px">Half-life cheat sheet</summary>
    <div class="small muted" style="margin-top:8px">How long a compound stays active matters for dosing frequency and timing. Estimates are approximate and often based on limited human data, preclinical data or practical dosing patterns. Functional duration and plasma half-life are not always the same, so some compounds can feel active longer than their elimination half-life suggests.</div>${body}
    <div class="subh">Why this matters</div><ul class="small" style="margin:4px 0 0 18px;padding:0;line-height:1.6"><li>Short half-life compounds need more frequent dosing, and a missed dose matters more.</li><li>Long half-life compounds are more forgiving. Missing one day will not ruin a protocol.</li><li>Two short-acting GH secretagogues together create a combined pulse that clears quickly.</li><li>Weekly GLP-1s work because the compound is still active between doses.</li><li>Splitting BPC-157 AM and PM is because one dose may not cover 24 hours.</li></ul>
    <div class="small muted" style="margin-top:8px">Educational information only, not medical advice.</div></details>`;
};
footerHtml=function(){ return `<footer>v1.10.1 · Released 6 Dec 2026 · Personal tracking · Medication amounts are estimates, not blood measurements or dosing advice.</footer>`; };
render();
