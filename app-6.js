"use strict";
/* ---------- Protocols, today's doses, calendar, site rotation, progress stats ---------- */
const PD=864e5, DOW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const protos=()=>S.protocols||(S.protocols=[]);
const skips=()=>S.skips||(S.skips={});
const parseKey=k=>{ const [y,m,d]=k.split("-").map(Number); return new Date(y,m-1,d); };
const dayTs=(k,t)=>{ const d=parseKey(k), [h,m]=t.split(":").map(Number); return new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,m).getTime(); };
{ const st=document.createElement("style"); st.textContent=`.calg{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:8px}.calh{text-align:center;font-size:11px;color:var(--muted);font-weight:600}
.cal{background:var(--field);border:1px solid transparent;border-radius:10px;padding:5px 0;min-height:54px;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;font-size:13px;font-weight:600}
.cal.sel{border-color:var(--accent)}.cal.td{background:var(--chip)}.cal.e{background:none;border:0;cursor:default}.cdot{width:7px;height:7px;border-radius:50%;display:inline-block}.mk{font-size:10px;line-height:1;min-height:10px}
.lg{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-top:10px}.lg span{display:inline-flex;align-items:center;gap:5px}`; document.head.appendChild(st); }
const CG={g:"#34d399",a:"#fbbf24",r:"#f87171",b:"#60a5fa",s:"#94a3b8"};

/* titration: the dose that applies at a given time */
function protoDose(p,ts){
  const t=p.tit; if(!t||!t.on||!(t.target>0)||!(t.step>0)||!(t.weeks>0)) return p.mg;
  const n=Math.max(0,Math.floor((ts-p.start)/(7*PD)/t.weeks)), dir=t.target>=p.mg?1:-1, v=p.mg+dir*t.step*n;
  return dir>0?Math.min(t.target,v):Math.max(t.target,v);
}
function occursOn(p,k){
  const d=parseKey(k), st=new Date(p.start); st.setHours(0,0,0,0); if(d<st) return false;
  if(p.freq==="daily") return true;
  if(p.freq==="dows") return (p.dows||[]).includes(d.getDay());
  if(p.freq==="every") return Math.round((d-st)/PD)%Math.max(1,p.n||1)===0;
  return false;
}
function occurrences(k){
  const out=[], now=Date.now(), tk=dateKey(now);
  protos().forEach(p=>{ if(p.active===false||!occursOn(p,k)) return;
    (p.times||["08:00"]).forEach(t=>{
      const ts=dayTs(k,t), slot=k+" "+t, shot=S.shots.find(s=>s.pid===p.id&&s.slot===slot), sk=skips()[p.id+"|"+slot];
      const st=shot?"done":sk?"skip":k<tk?"missed":k>tk?"up":ts<=now?"due":"up";
      out.push({p,t,ts,slot,st,dose:protoDose(p,ts),shot}); }); });
  return out.sort((a,b)=>a.ts-b.ts);
}
const schedText=p=>(p.freq==="daily"?"Daily":p.freq==="dows"?(p.dows||[]).map(i=>DOW[i]).join(", "):`Every ${p.n} day${p.n===1?"":"s"}`)+" · "+(p.times||[]).join(", ");
function titText(p){
  const t=p.tit; if(!t||!t.on) return "";
  const n=Math.max(0,Math.floor((Date.now()-p.start)/(7*PD)/t.weeks)), cur=protoDose(p,Date.now());
  const atT=Math.abs(cur-t.target)<1e-9, next=p.start+(n+1)*t.weeks*7*PD;
  return `Titrating ${fmtAmt(p.mg)} → ${fmtAmt(t.target)} (${fmtAmt(t.step)} every ${t.weeks} wk). ${atT?"At target dose.":"Next step "+fmtDate(next)+" ("+Math.max(0,Math.ceil((next-Date.now())/PD))+" days)."}`;
}

/* ----- injection site rotation ----- */
function siteUse(){ const m={}; SITES.filter(s=>s!=="Other").forEach(s=>m[s]=0); S.shots.forEach(s=>{ if(s.site&&s.site in m&&s.ts>m[s.site]) m[s.site]=s.ts; }); return m; }
function nextSite(){ const m=siteUse(); return Object.keys(m).sort((a,b)=>m[a]-m[b])[0]; }
function siteCard(){
  const m=siteUse(), sug=nextSite(), now=Date.now();
  return `<section class="card"><h2>Injection site rotation</h2>
    <div class="readout">Suggested next site: <b>${esc(sug)}</b></div>
    <div class="list">${Object.keys(m).sort((a,b)=>m[a]-m[b]).map(s=>`<div class="item"><span>${s===sug?"→ ":""}${esc(s)}</span><span class="muted small">${m[s]?Math.floor((now-m[s])/PD)+" days ago":"never used"}</span></div>`).join("")}</div></section>`;
}

/* ----- today's doses ----- */
const ST={done:["✓ Taken","var(--accent)"],skip:["Skipped","var(--muted)"],missed:["Missed","var(--danger)"],due:["Due","#fbbf24"],up:["Upcoming","var(--muted)"]};
function doseRow(o,withDate){
  const d=drugById(o.p.drug), c=ST[o.st];
  return `<div class="item" style="padding:10px 0;border-top:1px solid var(--card-line)"><div style="flex:1;border-left:4px solid ${d.color};padding-left:10px">
    <div class="t" style="font-size:16px">${esc(o.p.name)}</div>
    <div class="muted small">${withDate?fmtDate(o.ts)+" · ":""}${o.t} · ${fmtAmt(o.dose)} · ${esc(d.name)}</div>
    <div class="small" style="color:${c[1]};font-weight:600">${c[0]}${o.shot&&o.shot.site?" · "+esc(o.shot.site):""}</div></div>
    <div class="row" style="flex:0 0 auto;flex-wrap:nowrap">${o.st==="done"?"":o.st==="skip"?`<button class="btn sm" data-action="doseUnskip" data-pid="${o.p.id}" data-slot="${o.slot}">Undo</button>`
      :`<button class="btn sm primary" data-action="doseTake" data-pid="${o.p.id}" data-slot="${o.slot}">Take</button><button class="btn sm" data-action="doseSkip" data-pid="${o.p.id}" data-slot="${o.slot}">Skip</button>`}</div></div>`;
}
function dosesCard(){
  if(!protos().length) return "";
  const k=dateKey(Date.now()), occ=occurrences(k), done=occ.filter(o=>o.st==="done").length;
  return `<section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Today's doses</h2><span class="muted small" style="flex:0 0 auto">${occ.length?done+" of "+occ.length+" taken":""}</span></div>
    ${occ.length?occ.map(o=>doseRow(o)).join(""):`<p class="muted small">No doses scheduled today.</p>`}</section>`;
}

/* ----- calendar ----- */
let calOff=0, calSel=null;
function dayInfo(k){
  const a=parseKey(k).getTime(), b=a+PD*1.1, inD=t=>dateKey(t)===k;
  return {occ:occurrences(k),shots:S.shots.filter(s=>inD(s.ts)),weights:S.weights.filter(w=>inD(w.ts)),journal:S.journal.filter(j=>inD(j.ts))};
}
function dayStatus(i){
  const o=i.occ; if(!o.length) return i.shots.length?"g":null;
  const done=o.filter(x=>x.st==="done").length, miss=o.filter(x=>x.st==="missed").length;
  if(done===o.length) return "g"; if(done&&miss) return "a"; if(miss) return "r"; if(done) return "a";
  return o.every(x=>x.st==="skip")?"s":"b";
}
function calendarCard(){
  const base=new Date(); base.setDate(1); base.setMonth(base.getMonth()+calOff);
  const y=base.getFullYear(), m=base.getMonth(), lead=(new Date(y,m,1).getDay()+6)%7, n=new Date(y,m+1,0).getDate(), tk=dateKey(Date.now());
  calSel=calSel||tk;
  let cells=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=>`<div class="calh">${d}</div>`).join("")+Array(lead).fill('<div class="cal e"></div>').join("");
  for(let d=1;d<=n;d++){
    const k=dateKey(new Date(y,m,d).getTime()), i=dayInfo(k), s=dayStatus(i);
    const mk=(i.weights.length?"⚖":"")+(i.journal.length?"📝":"")+(i.journal.some(j=>(j.sym||[]).length)?"✱":"");
    cells+=`<button type="button" class="cal ${k===calSel?"sel":""} ${k===tk?"td":""}" data-action="calDay" data-k="${k}"><span>${d}</span><span>${s?`<i class="cdot" style="background:${CG[s]}"></i>`:""}</span><span class="mk">${mk}</span></button>`;
  }
  const i=dayInfo(calSel), shotsExtra=i.shots.filter(s=>!s.pid);
  return `<section class="card"><div class="row" style="justify-content:space-between"><button class="btn sm" data-action="calNav" data-d="-1" aria-label="Previous month">‹</button><h2 style="margin:0;flex:1;text-align:center">${MONTHS[m]} ${y}</h2><button class="btn sm" data-action="calNav" data-d="1" aria-label="Next month">›</button></div>
    <div class="calg">${cells}</div>
    <div class="lg"><span><i class="cdot" style="background:${CG.g}"></i>Taken</span><span><i class="cdot" style="background:${CG.a}"></i>Partial</span><span><i class="cdot" style="background:${CG.r}"></i>Missed</span><span><i class="cdot" style="background:${CG.b}"></i>Upcoming</span><span>⚖ Weight</span><span>📝 Note</span><span>✱ Symptoms</span></div>
    <h3>${fmtDate(parseKey(calSel).getTime())}</h3>
    ${i.occ.map(o=>doseRow(o)).join("")}
    ${shotsExtra.map(s=>`<div class="small" style="padding:6px 0">💉 ${esc(drugById(s.drug).name)} ${fmtAmt(s.mg)} · ${fmtTime(s.ts)}${s.site?" · "+esc(s.site):""}</div>`).join("")}
    ${i.weights.map(w=>`<div class="small" style="padding:6px 0">⚖ ${fmtNum(w.kg,1)} kg · ${fmtTime(w.ts)}</div>`).join("")}
    ${i.journal.map(j=>`<div class="small" style="padding:6px 0">📝 ${MOODS[(j.mood||3)-1]}${(j.sym||[]).length?" · "+j.sym.map(esc).join(", "):""}${j.note?" · "+esc(j.note):""}</div>`).join("")}
    ${!i.occ.length&&!shotsExtra.length&&!i.weights.length&&!i.journal.length?`<p class="muted small">Nothing logged or scheduled.</p>`:""}</section>`;
}

/* ----- protocols (Stack tab) ----- */
function protocolsCard(){
  const L=protos();
  return `<section class="card"><h2>Protocols</h2><p class="muted small">Schedules with reminders-style checklists, multiple times a day and optional dose titration. Active protocols appear under Today's doses and in the calendar.</p>
  ${L.length?`<div class="list">${L.map(p=>{ const d=drugById(p.drug), on=p.active!==false;
    return `<div><div class="item" style="border-left:5px solid ${d.color};padding-left:12px"><div style="flex:1"><div class="t">${esc(p.name)} <span class="small" style="color:${on?"var(--accent)":"var(--muted)"}">${on?"Active":"Paused"}</span></div>
      <div class="muted">${esc(d.name)} · ${fmtAmt(protoDose(p,Date.now()))} · ${esc(schedText(p))}</div>${titText(p)?`<div class="small muted">${esc(titText(p))}</div>`:""}${p.note?`<div class="small">${esc(p.note)}</div>`:""}</div></div>
      <div class="row" style="margin-top:8px;justify-content:flex-start"><button class="btn sm" data-action="protoEdit" data-id="${p.id}">Edit</button><button class="btn sm" data-action="protoToggle" data-id="${p.id}">${on?"Pause":"Resume"}</button><button class="btn sm danger" data-action="protoDel" data-id="${p.id}">Delete</button></div></div>`; }).join("")}</div>`
   :`<div class="empty">No protocols yet.</div>`}
  <div class="row" style="margin-top:14px"><button class="btn primary" data-action="protoAdd">New protocol</button></div></section>`;
}
function syncProto(){ const s=document.querySelector("#modal select[name=pfreq]"); if(!s) return; const a=document.getElementById("pDows"), b=document.getElementById("pEvery"); if(a) a.style.display=s.value==="dows"?"block":"none"; if(b) b.style.display=s.value==="every"?"block":"none"; }
function protoModal(id){
  const ex=id?protos().find(p=>p.id===id):null, dsel=ex?.drug||S.settings.drug, mc=ex&&ex.mg<0.1, t=ex?.tit||{}, fv=v=>v>0?esc(fmtNum(mc?v*1000:v,4)):"";
  const times=ex?.times||["08:00"], sd=ex?dateKey(ex.start):dateKey(Date.now()), fq=ex?.freq||"daily";
  showModal(ex?"Edit protocol":"New protocol",`
    <label class="f">Name</label><input name="name" type="text" maxlength="60" value="${esc(ex?.name||"")}" placeholder="e.g. Weekly GLP-1">
    <label class="f">Compound</label>${drugCombo(dsel)}
    <label class="f">Dose</label><div class="row"><input name="dose" type="number" step="any" min="0" inputmode="decimal" value="${fv(ex?.mg)}" placeholder="e.g. 2.5" style="flex:2"><select name="unit" style="flex:1"><option value="mg" ${mc?"":"selected"}>mg</option><option value="mcg" ${mc?"selected":""}>mcg</option></select></div>
    <label class="f">Schedule</label><select name="pfreq"><option value="daily" ${fq==="daily"?"selected":""}>Daily</option><option value="dows" ${fq==="dows"?"selected":""}>Specific days of the week</option><option value="every" ${fq==="every"?"selected":""}>Every N days</option></select>
    <div id="pDows" style="display:none"><div class="tags" style="margin-top:8px">${DOW.map((n,i)=>`<label><input class="tg" type="checkbox" name="dow" value="${i}" ${(ex?.dows||[]).includes(i)?"checked":""}><span class="tag">${n}</span></label>`).join("")}</div></div>
    <div id="pEvery" style="display:none"><label class="f">Every how many days?</label><input name="n" type="number" min="1" max="60" inputmode="numeric" value="${ex?.n||2}"></div>
    <div class="grid2"><div><label class="f">Time</label><input name="t1" type="time" value="${times[0]}"></div><div><label class="f">Second time (optional)</label><input name="t2" type="time" value="${times[1]||""}"></div></div>
    <label class="f">Start date</label><input name="start" type="date" value="${sd}">
    <h3>Titration (optional)</h3><p class="muted small">The dose steps toward the target automatically. Leave all three blank for a fixed dose.</p>
    <div class="grid2"><div><label class="f">Target dose</label><input name="tgt" type="number" step="any" min="0" inputmode="decimal" value="${fv(t.target)}"></div><div><label class="f">Step</label><input name="step" type="number" step="any" min="0" inputmode="decimal" value="${fv(t.step)}"></div></div>
    <label class="f">Every how many weeks?</label><input name="tw" type="number" min="1" max="52" inputmode="numeric" value="${t.weeks||""}">
    <label class="f">Notes</label><input name="note" type="text" maxlength="120" value="${esc(ex?.note||"")}" placeholder="Optional">`,
  fd=>{
    const u=fd.get("unit")==="mcg"?0.001:1, dose=parseFloat(fd.get("dose"))*u; if(!(dose>0)) return "Enter a dose greater than 0.";
    const freq=fd.get("pfreq"), dows=fd.getAll("dow").map(Number), n=parseInt(fd.get("n"),10)||1;
    if(freq==="dows"&&!dows.length) return "Pick at least one day.";
    const t1=fd.get("t1"), t2=fd.get("t2"); if(!t1) return "Choose a time.";
    const tm=[t1]; if(t2&&t2!==t1) tm.push(t2); tm.sort();
    const sdv=fd.get("start"); if(!sdv) return "Choose a start date.";
    const tgt=parseFloat(fd.get("tgt"))*u, step=parseFloat(fd.get("step"))*u, tw=parseInt(fd.get("tw"),10);
    let tit=null; if(tgt>0||step>0||tw>0){ if(!(tgt>0&&step>0&&tw>0)) return "For titration fill target, step and weeks, or clear all three."; if(Math.abs(tgt-dose)<1e-9) return "The target must differ from the starting dose."; tit={on:true,target:tgt,step,weeks:tw}; }
    const d=drugById(fd.get("drug")), rec={id:ex?.id||uid(),name:fd.get("name").trim()||d.name,drug:d.id,mg:dose,freq,dows:freq==="dows"?dows:[],n:freq==="every"?Math.max(1,n):1,times:tm,start:parseKey(sdv).getTime(),tit,note:fd.get("note").trim(),active:ex?ex.active!==false:true};
    if(ex) Object.assign(ex,rec); else protos().push(rec);
    save(); toast("Protocol saved");
  });
  syncProto();
}

/* ----- progress stats ----- */
function progStats(){
  const W=S.weights; if(!W.length) return "";
  const r=S.settings.wRange||"all", cut=r==="all"?0:Date.now()-Number(r)*PD, pts=W.filter(w=>w.ts>=cut), cur=W[W.length-1];
  const h=Number(S.settings.calHeight), bmi=h>0?cur.kg/Math.pow(h/100,2):null;
  const cat=b=>b<18.5?"Below healthy range":b<25?"Healthy range":b<30?"Above healthy range":"Well above healthy range";
  let chg="–", pct="–";
  const base=[...W].reverse().find(w=>w.ts<cut)||pts[0];
  if(base&&base!==cur){ const a=base, d=cur.kg-a.kg; chg=(d>0?"+":"")+fmtNum(d,1)+" kg"; pct=(d>0?"+":"")+fmtNum(d/a.kg*100,1)+"%"; }
  const days=Math.max(1,Math.round((Date.now()-W[0].ts)/PD)), ns=S.shots.filter(s=>s.ts>=cut).length;
  return `<section class="card"><h2>Stats</h2>
    <div class="grid2"><div class="stat"><div class="l">Change</div><div class="v">${chg}</div></div><div class="stat"><div class="l">Change %</div><div class="v">${pct}</div></div>
    <div class="stat"><div class="l">BMI</div><div class="v">${bmi?fmtNum(bmi,1):"–"}</div>${bmi?`<div class="muted small">${cat(bmi)}</div>`:`<div class="muted small">Add height in Settings</div>`}</div>
    <div class="stat"><div class="l">Days tracked</div><div class="v">${days}</div></div>
    <div class="stat"><div class="l">Shots in range</div><div class="v">${ns}</div></div><div class="stat"><div class="l">Current</div><div class="v">${fmtNum(cur.kg,1)} kg</div></div></div>
    <p class="muted small">BMI is a rough guide only. Range follows the chips on the weight trend below.</p></section>`;
}
const RANGES=[["7","7D"],["30","30D"],["90","90D"],["180","6M"],["365","1Y"],["730","2Y"],["all","All"]];

/* ----- wiring ----- */
const _vToday6=viewToday, _vShots6=viewShots, _vStack6=viewStack, _vProg6=viewProgress, _shotModal6=shotModal, _save6=save, _close6=closeModal;
viewToday=function(){ return _vToday6().replace(/<section class="card">\s*<h2>Medication estimate<\/h2>/,m=>dosesCard()+m); };
viewShots=function(){ return _vShots6().replace('<section class="card"><h2>History</h2>',m=>calendarCard()+siteCard()+m); };
viewStack=function(){ return header("My Stack")+protocolsCard()+stackHtml()+footerHtml(); };
viewProgress=function(){
  const chips=`<div class="chips">${RANGES.map(([v,l])=>`<button class="chip ${(S.settings.wRange||"all")===v?"on":""}" data-action="wrange" data-v="${v}">${l}</button>`).join("")}</div>`;
  return _vProg6().replace(/<div class="chips">(?:(?!<\/div>)[\s\S])*data-action="wrange"[\s\S]*?<\/div>/,chips).replace('<section class="card"><h2>Weigh-ins</h2>',m=>progStats()+m);
};
let pend=null;
shotModal=function(id,pre){
  _shotModal6(id,pre);
  if(!id){
    const sel=document.querySelector("#modal select[name=site]");
    if(sel&&!sel.value){ const s=nextSite(); if(s){ sel.value=s; sel.insertAdjacentHTML("afterend",`<div class="muted small">Suggested: least recently used site</div>`); } }
    pend=pre&&pre.pid?{pid:pre.pid,slot:pre.slot,ids:new Set(S.shots.map(x=>x.id))}:null;
  }
};
closeModal=function(){ pend=null; _close6(); };
save=function(){ if(pend){ const n=S.shots.find(x=>!pend.ids.has(x.id)); if(n){ n.pid=pend.pid; n.slot=pend.slot; pend=null; } } _save6(); };

Object.assign(actions,{
  protoAdd:()=>protoModal(), protoEdit:el=>protoModal(el.dataset.id),
  protoToggle:el=>{ const p=protos().find(x=>x.id===el.dataset.id); if(p){ p.active=p.active===false; save(); render(); } },
  protoDel:el=>{ const p=protos().find(x=>x.id===el.dataset.id); if(p&&confirm(`Delete protocol "${p.name}"? Logged shots are kept.`)){ S.protocols=protos().filter(x=>x!==p); save(); render(); } },
  doseTake:el=>{ const p=protos().find(x=>x.id===el.dataset.pid); if(!p) return; const slot=el.dataset.slot; shotModal(null,{drug:p.drug,mg:protoDose(p,dayTs(slot.slice(0,10),slot.slice(11))),pid:p.id,slot}); },
  doseSkip:el=>{ skips()[el.dataset.pid+"|"+el.dataset.slot]=Date.now(); save(); render(); },
  doseUnskip:el=>{ delete skips()[el.dataset.pid+"|"+el.dataset.slot]; save(); render(); },
  calNav:el=>{ const d=Number(el.dataset.d); calOff+=d; calSel=null; render(); },
  calDay:el=>{ calSel=el.dataset.k; render(); }
});
document.addEventListener("change",e=>{ if(e.target&&e.target.name==="pfreq") syncProto(); });

const APP_VERSION6="1.7.0", APP_DATE6="6 Dec 2026";
footerHtml=function(){ return `<footer>v${APP_VERSION6} · Released ${APP_DATE6} · Personal tracking · Medication amounts are estimates, not blood measurements or dosing advice.</footer>`; };
render();
