"use strict";

/*
 DOMINIA INTERFACE — Correctif du 2026-12-25
 À la demande de Samuel, après sa capture d'écran :
  1. En-tête réduit à une bannière fine (deux lignes maximum),
     argent abrégé avec montant exact accessible.
  2. Navigation principale déplacée EN HAUT, juste sous la
     bannière : le badge « Powered by Netlify » en bas à droite
     ne cache plus aucune option. Espace de sécurité en bas.
  3. Interface encore modernisée, contenu d'abord.
 Aucune option supprimée : les 22 pages restent accessibles.
 Noms globaux préfixés « ui » / « UI ».
*/

let uiCssDone = false;
const uiPrevPopInjectCss = popInjectCss;

function uiMoneyCompact(n){
 const sign=n<0?"−":"";
 const a=Math.abs(n);
 const fmt=(v,suffix)=>sign+
  v.toLocaleString("fr-FR",{maximumFractionDigits:2})+" "+suffix;
 if(a>=1e9)return fmt(a/1e9,"Md F");
 if(a>=1e6)return fmt(a/1e6,"M F");
 if(a>=1e4)return fmt(a/1e3,"k F");
 return money(n);
}

function uiInjectCss(){
 uiPrevPopInjectCss();
 if(uiCssDone)return;
 uiCssDone=true;
 const style=document.createElement("style");
 style.id="uiInterfaceCss";
 style.textContent=`
 :root{--ui-banner-h:78px;--ui-nav-h:88px}
 body{background:
  radial-gradient(900px 480px at 85% -10%,#17365e55,transparent 60%),
  radial-gradient(700px 420px at -10% 0,#0f3d3a44,transparent 55%),
  var(--bg)}
 .ui-sr-only{position:absolute;width:1px;height:1px;overflow:hidden;
  clip:rect(0 0 0 0);white-space:nowrap}
 /* Ancienne navigation du bas : supprimée de l'écran. */
 .pop-bottombar,.pop-tray{display:none!important}
 /* ----- Bannière fine ----- */
 header.ui-banner{
  position:sticky;top:0;z-index:40;height:var(--ui-banner-h);
  max-height:var(--ui-banner-h);overflow:hidden;
  display:grid;align-items:center;column-gap:10px;row-gap:3px;
  grid-template-columns:minmax(104px,1.15fr) minmax(88px,1fr) auto;
  grid-template-rows:42px 26px;
  padding:5px 12px 6px;
  background:linear-gradient(180deg,#0e1c33f5,#0a1526f2);
  border-bottom:1px solid #2b4666;
  box-shadow:0 8px 24px #0005;backdrop-filter:blur(12px)}
 header.ui-banner>div{min-width:0;line-height:1.15}
 header.ui-banner small{display:block;font-size:10.5px;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 header.ui-banner strong{display:block;font-size:16px;line-height:1.15;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 header.ui-banner .ui-date strong{font-size:13.5px;color:var(--text)}
 header.ui-banner .ui-save{color:#7fe8c8;font-size:10px}
 header.ui-banner .ui-speed{display:flex;gap:5px;flex-wrap:nowrap}
 header.ui-banner .ui-speed button{
  width:44px;min-width:44px;height:44px;min-height:44px;padding:0;
  border-radius:12px;font-size:15px;background:#16263f;color:var(--text);
  border:1px solid var(--line)}
 header.ui-banner .ui-speed button.ui-active{
  background:linear-gradient(180deg,#3ce8b4,#1fb98c);color:#06231b;
  border-color:#57f0c2}
 header.ui-banner .pop-hud{
  grid-column:1/-1;display:flex;gap:6px;flex-wrap:nowrap;
  overflow-x:auto;overflow-y:hidden;scrollbar-width:none;
  align-items:center;padding:0;width:auto}
 header.ui-banner .pop-hud::-webkit-scrollbar{display:none}
 header.ui-banner .pop-pill{flex:0 0 auto;padding:3px 9px;
  font-size:11px;line-height:18px;background:#13233c;
  border:1px solid #29435f;color:#d8e7fa}
 header.ui-banner .pop-pill.ui-demand{
  background:#3a2a16;border-color:#8a6425;color:#ffd98a}
 header.ui-banner .ui-plus-day{
  flex:0 0 auto;min-height:26px;height:26px;padding:0 10px;
  border-radius:999px;font-size:11px}
 /* ----- Navigation principale EN HAUT ----- */
 .ui-topnav{display:none}
 @media(max-width:800px){
  aside{display:none!important}
  .layout{display:block}
  .ui-topnav{
   display:block;position:sticky;top:var(--ui-banner-h);z-index:39;
   background:#0a1526f4;border-bottom:1px solid #223a58;
   box-shadow:0 10px 22px #0004;backdrop-filter:blur(12px);
   padding:5px 8px 6px}
  .ui-cats{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
  .ui-cats button{
   min-height:44px;padding:4px 2px;border-radius:12px;position:relative;
   background:transparent;color:var(--muted);border:1px solid transparent;
   display:flex;flex-direction:column;align-items:center;justify-content:center;
   gap:0;font-size:10.5px;line-height:1.1}
  .ui-cats button .ui-ico{font-size:17px;line-height:1.15}
  .ui-cats button.active{
   background:linear-gradient(180deg,#17463f,#12332f);color:var(--green);
   border-color:#2b6b5c}
  .ui-badge{position:absolute;top:2px;right:calc(50% - 19px);
   background:var(--red);color:#fff;border-radius:999px;font-size:10px;
   min-width:17px;height:17px;line-height:17px;padding:0 4px;font-weight:900}
  .ui-tray{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;
   padding:6px 1px 1px;-webkit-overflow-scrolling:touch}
  .ui-tray::-webkit-scrollbar{display:none}
  .ui-tray button{flex:0 0 auto;min-height:38px;padding:7px 12px;
   border-radius:999px;background:#14243e;color:var(--text);
   border:1px solid #2a4262;font-size:12.5px;white-space:nowrap}
  .ui-tray button.active{
   background:linear-gradient(180deg,#3ce8b4,#1fb98c);color:#06231b;
   border-color:#57f0c2}
  /* Contenu d'abord + place libre pour le filigrane Netlify. */
  .content{padding:12px 12px calc(118px + env(safe-area-inset-bottom))}
  .ui-bottom-safe{height:calc(92px + env(safe-area-inset-bottom))}
  h1{font-size:24px;line-height:1.15}
  h2{font-size:19px}
  .hero{padding:16px;border-radius:18px}
  .card{padding:14px;border-radius:16px}
  .grid{gap:10px;margin:12px 0}
  .notice{padding:12px;margin:10px 0}
  button{border-radius:12px}
 }
 @media(min-width:801px){
  .content{padding-bottom:96px}
  .ui-bottom-safe{height:72px}
 }
 /* Notifications en haut : jamais sous le filigrane. */
 .toast{top:calc(var(--ui-banner-h) + var(--ui-nav-h) + 10px);
  bottom:auto;right:12px;left:auto;max-width:min(92vw,420px);
  padding:12px 15px;border-radius:14px}
 @media(prefers-reduced-motion:reduce){
  *{transition:none!important;animation:none!important}
 }
 `;
 document.head.appendChild(style);
}

popInjectCss=function(){
 uiInjectCss();
};

function uiTrayHtml(catId){
 const cat=POP_CATEGORIES.find(c=>c[0]===catId)||POP_CATEGORIES[0];
 return cat[3].map(id=>`
  <button class="${page===id?"active":""}" onclick="go('${id}')">
   ${esc(popPageTitle(id))}
   ${!g.ui.seen[id]&&["city","citizens","about"].includes(id)?
    '<span class="pop-new"> NOUVEAU</span>':""}
  </button>`).join("");
}

popSelectCategory=function(catId){
 popUiCategory=catId;
 document.querySelectorAll(".ui-cats button").forEach(b=>{
  b.classList.toggle("active",b.dataset.cat===catId);
 });
 const tray=document.getElementById("uiTray");
 if(tray){
  tray.innerHTML=uiTrayHtml(catId);
  const active=tray.querySelector("button.active");
  if(active)active.scrollIntoView({block:"nearest",inline:"center"});
 }
};

function uiEnhanceHeader(header){
 const blocks=[...header.children].filter(el=>el.tagName==="DIV");
 if(blocks.length<3)return;
 header.classList.add("ui-banner");
 const [moneyBlock,dateBlock,speedBlock]=blocks;
 dateBlock.classList.add("ui-date");

 const moneyEl=moneyBlock.querySelector("strong");
 if(moneyEl){
  const exact=money(g.cash);
  moneyEl.title="Trésorerie exacte : "+exact;
  moneyEl.setAttribute("aria-label","Trésorerie exacte : "+exact);
  moneyEl.innerHTML=esc(uiMoneyCompact(g.cash))+
   `<span class="ui-sr-only"> (${esc(exact)})</span>`;
 }

 const smalls=dateBlock.querySelectorAll("small");
 if(smalls[0]){
  smalls[0].textContent="Jour "+(g.day||((g.week-1)*7+1))+
   " · Sem. "+g.week+" · "+(speed?"▶":"⏸");
 }
 const indicator=document.getElementById("saveIndicator");
 if(indicator){
  indicator.classList.add("ui-save");
  if(techSaveIndicatorText)indicator.textContent=techSaveIndicatorText;
 }

 speedBlock.classList.add("ui-speed");
 const labels=[
  ["⏸","Pause",speed===0],
  ["▶","Vitesse normale : 1 jour par seconde",speed===1],
  ["⏩","Vitesse ×3 : 3 jours par seconde",speed===3]
 ];
 const buttons=[...speedBlock.querySelectorAll("button")];
 let plusDay=null;
 buttons.forEach((button,i)=>{
  if(i<3){
   button.textContent=labels[i][0];
   button.title=labels[i][1];
   button.setAttribute("aria-label",labels[i][1]);
   button.classList.toggle("ui-active",labels[i][2]);
  }else{
   plusDay=button;
  }
 });

 let hud=header.querySelector(".pop-hud");
 if(!hud){
  const P=g.population;
  hud=document.createElement("div");
  hud.className="pop-hud";
  hud.innerHTML=
   `<span class="pop-pill" title="Habitants autonomes">🏘️ ${P.count.toLocaleString("fr-FR")}</span>`+
   `<span class="pop-pill" title="Bonheur">😊 ${Math.round(g.happiness)} %</span>`+
   `<span class="pop-pill" title="Réputation">⭐ ${Math.round(g.reputation)}</span>`+
   (P.demands.length?
    `<span class="pop-pill ui-demand" title="Demandes des habitants">📣 ${P.demands.length}</span>`:"");
  header.appendChild(hud);
 }
 if(plusDay&&plusDay.parentElement!==hud){
  plusDay.textContent="+ 1 jour";
  plusDay.className="ui-plus-day";
  plusDay.title="Avancer d'un jour tout de suite";
  hud.appendChild(plusDay);
 }
}

function uiEnhanceTopNav(header){
 const main=header.parentElement;
 if(!main||document.getElementById("uiTopNav"))return;
 const demands=g.population.demands.length;
 const nav=document.createElement("div");
 nav.id="uiTopNav";
 nav.className="ui-topnav";
 nav.setAttribute("aria-label","Navigation principale");
 nav.innerHTML=
  `<div class="ui-cats">`+
  POP_CATEGORIES.map(([id,icon,label])=>`
   <button data-cat="${id}" class="${popUiCategory===id?"active":""}"
    onclick="popSelectCategory('${id}')" aria-label="Catégorie ${label}">
    <span class="ui-ico">${icon}</span>${label}
    ${id==="ville"&&demands?`<span class="ui-badge">${demands}</span>`:""}
   </button>`).join("")+
  `</div><div class="ui-tray" id="uiTray">${uiTrayHtml(popUiCategory)}</div>`;
 header.insertAdjacentElement("afterend",nav);
}

popUiEnhance=function(){
 if(!g)return;
 uiInjectCss();
 popEnsure();
 popUiCategory=popCategoryOf(page);

 /* Titres de catégories dans le menu latéral (ordinateur). */
 const nav=document.querySelector("aside nav");
 if(nav&&!nav.querySelector(".pop-cat-head")){
  const buttons=[...nav.querySelectorAll("button")];
  for(const [catId,icon,label,items] of POP_CATEGORIES){
   const first=buttons[pages.findIndex(p=>p[0]===items[0])];
   if(first){
    const head=document.createElement("div");
    head.className="pop-cat-head";
    head.textContent=(icon+" "+label).toUpperCase();
    nav.insertBefore(head,first);
   }
  }
 }

 const header=document.querySelector("header");
 if(header){
  uiEnhanceHeader(header);
  uiEnhanceTopNav(header);
 }

 /* Espace libre en bas : le filigrane Netlify ne recouvre rien. */
 const content=document.querySelector(".content");
 if(content&&!content.querySelector(".ui-bottom-safe")){
  const safe=document.createElement("div");
  safe.className="ui-bottom-safe";
  safe.setAttribute("aria-hidden","true");
  content.appendChild(safe);
 }

 /* Panneau autonomie aussi dans l'onglet Citoyens. */
 if(page==="citizens"&&content&&!content.querySelector(".pop-panel")){
  const div=document.createElement("div");
  div.innerHTML=popPanel();
  content.prepend(div.firstElementChild);
 }
};
