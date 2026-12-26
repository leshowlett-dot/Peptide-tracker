"use strict";
/* ---------- Learn: how to judge evidence and product quality (from the Peptide Research Library) ---------- */
const EVID=[["E1","Strong human","Substantial controlled clinical evidence, often for an approved use. Approval does not cover every proposed use."],
 ["E2","Limited human","Early or exploratory clinical findings, small or older trials, surrogate outcomes, or one population or formulation only."],
 ["E3","Preclinical","Animal, cell or lab evidence. Benefit in people is unproven."],
 ["E4","Unestablished","Hypotheses, indirect evidence, or no studies of that specific compound."],
 ["E5","Anecdotal","Community reports. They can prompt research but cannot establish effect, dosing or safety."]];
const COA=[["What a COA is","A record of tests on one specific sample. It should name the exact lot, test date, issuing lab, results and methods. A generic or reused certificate says nothing about your batch."],
 ["Lab competence","Look for ISO/IEC 17025 accreditation for the tests in question. A logo alone proves nothing, and a real report can be checked with the lab itself."],
 ["Identity","Does the test confirm the claimed molecule? The name on a vial is not chemical confirmation."],
 ["Quantity (assay)","How much of the target is present. High purity does not tell you the total milligrams."],
 ["Purity","The percentage depends on the method, and some contaminants can go undetected."],
 ["Sterility and endotoxin","Separate quality checks. An ordinary purity result establishes neither."],
 ["Traceability","A COA covers only the tested sample, not every batch from that seller."],
 ["Source","Reviews, reputation and years in business are not quality evidence. For human treatment the library points to licensed clinicians and regulated pharmacies."]];
const LEARN=[["Research basics (lessons 0 to 3)","Evidence types, and how route and exposure change what a study means."],["Testing and quality (4 to 6)","Certificates of analysis, endotoxin, and differences between labs."],["How the body works (7 to 11)","Weight, hormones and cellular energy."],["Combination studies (12)","How researchers test interactions between compounds."]];
const LINKS=[["PubMed user guide","https://pubmed.ncbi.nlm.nih.gov/help/"],["How to read a ClinicalTrials.gov record","https://clinicaltrials.gov/study-basics/how-to-read-study-record"],["Drugs@FDA","https://www.fda.gov/drugs/drug-approvals-and-databases/about-drugsfda"],["FDA pyrogen and endotoxin testing Q&A","https://www.fda.gov/regulatory-information/search-fda-guidance-documents/pyrogen-and-endotoxins-testing-questions-and-answers"],["Peptide Research Library (full site)","https://peptide-research-library.flaredchaff256.chatgpt.site/academy.html?edition=32"]];
const _guide14=guideHtml;
guideHtml=function(){
  return _guide14()+`<details class="card"><summary style="cursor:pointer;font-weight:700;font-size:18px">Learn: evidence and quality</summary>
   <div class="small muted" style="margin-top:8px">Summarised from the Peptide Research Library (Dec 2026 edition). Educational only, not medical advice. Published study exposures are not dosing guidance.</div>
   <div class="subh">Evidence levels</div>
   <div class="small muted" style="margin-bottom:6px">A level applies to one studied outcome, population, formulation and route. It is not a safety rating, and a favourable lab result does not show benefit in people.</div>
   ${EVID.map(([c,t,d])=>`<div class="small" style="margin-bottom:6px"><b>${c} · ${esc(t)}</b><br><span class="muted">${esc(d)}</span></div>`).join("")}
   <div class="subh">Reading a certificate of analysis</div>
   ${COA.map(([t,d])=>`<div class="small" style="margin-bottom:6px"><b>${esc(t)}</b><br><span class="muted">${esc(d)}</span></div>`).join("")}
   <div class="small" style="margin-top:8px;color:var(--danger)">Regulator testing in Australia has found products with an ingredient missing, far below or far above the labelled amount, or a different substance entirely. Results apply to the samples tested, not every batch.</div>
   <div class="subh">Learning path</div>
   ${LEARN.map(([t,d])=>`<div class="small" style="margin-bottom:5px"><b>${esc(t)}</b> · <span class="muted">${esc(d)}</span></div>`).join("")}
   <div class="subh">Official references</div>
   ${LINKS.map(([t,u])=>`<div class="small" style="margin-bottom:5px"><a href="${u}" target="_blank" rel="noopener noreferrer" style="color:var(--accent)">${esc(t)}</a></div>`).join("")}
  </details>`;
};
footerHtml=function(){ return `<footer>v1.10.4 · Released 26 Dec 2026 · Personal tracking · Medication amounts are estimates, not blood measurements or dosing advice.</footer>`; };
render();
