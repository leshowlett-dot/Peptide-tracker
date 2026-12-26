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
const LESSONS=[
 ["Research basics",[["0","Peptides 101: what are peptides?","What a peptide is, what approval means, and how to ask better questions."],["1","How to check a peptide claim","Telling a scientific finding apart from an exciting claim."],["2","How to read a human study","What a trial tells you: comparison groups, results, side effects and uncertainty."],["3","Oral versus injectable: exposure is not efficacy","Bioavailability and formulation, and why drug in the blood is not the same as a clinical outcome."]]],
 ["Testing and quality",[["4","Understanding certificates of analysis","Identity, assay, purity and sterility each answer a different question."],["5","Endotoxins: beyond EU per vial","What the measurement indicates, why route matters, and why there is no universal passing number."],["6","When testing goes wrong","Why two labs can disagree, and how to investigate without cherry-picking."]]],
 ["How the body works",[["7","Weight loss versus fat loss","What the scale, DXA scans and clinical outcomes actually measure."],["8","GLP-1, GIP, glucagon and amylin","Four signalling pathways behind modern obesity drugs."],["9","HGH versus growth hormone secretagogues","One hormonal axis, different ways of influencing it."],["10","The NAD+ ecosystem","NAD+, NMN, NR and NNMT inhibition are connected but not interchangeable."],["11","The mitochondrial toolbox","MOTS-c, elamipretide, AICAR, ATX-304 and SLU-PP-332 act on very different systems."]]],
 ["Reading combination studies",[["12","How combination studies test synergy","Additivity, interactions, and the evidence needed to judge a combination."]]]];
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
   <div class="subh">Learning path: 13 lessons</div>
   <div class="small muted" style="margin-bottom:6px">Topic guide from the library. Read in order, or jump to testing, body systems or pharmacology. Full lessons are on the library site linked below.</div>
   ${LESSONS.map(([g,ls])=>`<div class="small" style="margin:8px 0 4px;color:var(--accent);font-weight:700">${esc(g)}</div>`+ls.map(([n,t,d])=>`<div class="small" style="margin-bottom:6px"><b>${n} · ${esc(t)}</b><br><span class="muted">${esc(d)}</span></div>`).join("")).join("")}
   <div class="subh">Official references</div>
   ${LINKS.map(([t,u])=>`<div class="small" style="margin-bottom:5px"><a href="${u}" target="_blank" rel="noopener noreferrer" style="color:var(--accent)">${esc(t)}</a></div>`).join("")}
  </details>`;
};
footerHtml=function(){ return `<footer>v1.10.5 · Released 26 Dec 2026 · Personal tracking · Medication amounts are estimates, not blood measurements or dosing advice.</footer>`; };
render();
