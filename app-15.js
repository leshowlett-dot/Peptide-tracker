"use strict";
/* ---------- Brand: logo at the top of every tab ---------- */
{ const st=document.createElement("style"); st.textContent=`
.brand{display:block;width:min(200px,52vw);height:auto;margin:0 0 14px;border-radius:12px;border:1px solid rgba(209,26,26,.55)}
#app{padding-top:calc(112px + env(safe-area-inset-top))}`; document.head.appendChild(st); }
const _render15=render;
render=function(){ _render15(); const a=document.getElementById("app"); if(a&&!a.querySelector(".brand")) a.insertAdjacentHTML("afterbegin",'<img class="brand" src="logo.svg?v=1106" alt="Peptide Tracker" width="200" height="87">'); };
footerHtml=function(){ return `<footer>v1.11.0 · Released 26 Dec 2026 · Personal tracking · Medication amounts are estimates, not blood measurements or dosing advice.</footer>`; };
render();
