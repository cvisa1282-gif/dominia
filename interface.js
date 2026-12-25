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
/* Correctif urgent navigation (11 h 17/11 h 21) : la catégorie
   choisie par Samuel en haut est COLLANT entre les ticks. Avant,
   popUiEnhance réinitialisait la catégorie à chaque rendu (chaque
   seconde) sur celle de l'écran courant : taper « Ville » depuis
   l'Accueil revenait à Accueil au tick suivant, et toutes les
   options du haut semblaient cassées. Maintenant : la catégorie
   ne se resynchronise qu'au changement d'écran, et un choix
   manuel n'est jamais écrasé par un rendu de tick. */
let uiLastPage = null;
let uiManualCategory = null;
let uiManualCategoryPage = null;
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
 :root{--ui-banner-h:58px;--ui-nav-h:158px}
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
  grid-template-columns:minmax(96px,1fr) auto auto auto;
  grid-template-rows:46px;
  padding:5px 12px 6px;
  background:linear-gradient(180deg,#0e1c33f5,#0a1526f2);
  border-bottom:1px solid #2b4666;
  box-shadow:0 8px 24px #0005;backdrop-filter:blur(12px)}
 header.ui-banner>div{min-width:0;line-height:1.15}
 header.ui-banner small{display:block;font-size:10.5px;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 header.ui-banner strong{display:block;font-size:15px;line-height:1.15;
  white-space:nowrap;overflow:visible;text-overflow:clip;
  font-variant-numeric:tabular-nums}
 header.ui-banner .ui-date strong{font-size:13.5px;color:var(--text)}
 header.ui-banner .ui-save{color:#7fe8c8;font-size:10px}
 header.ui-banner .ui-speed{display:flex;gap:4px;flex-wrap:nowrap;align-items:center}
 header.ui-banner .p1-bell{position:relative;flex:0 0 auto;width:42px;
  min-width:42px;height:42px;min-height:42px;padding:0;border-radius:12px;
  font-size:17px;background:#16263f;color:var(--text);
  border:1px solid var(--line)}
 header.ui-banner .p1-bell .p1-count{position:absolute;top:-6px;right:-6px;
  background:var(--red);color:#fff;border-radius:999px;font-size:10px;
  min-width:18px;height:18px;line-height:18px;padding:0 4px;font-weight:900}
 header.ui-banner .ui-speed button{
  width:38px;min-width:38px;height:42px;min-height:42px;padding:0;
  border-radius:12px;font-size:15px;background:#16263f;color:var(--text);
  border:1px solid var(--line)}
 header.ui-banner .ui-speed button.ui-active{
  background:linear-gradient(180deg,#3ce8b4,#1fb98c);color:#06231b;
  border-color:#57f0c2}
 header.ui-banner .pop-hud{display:none!important}
 header.ui-banner .pop-hud::-webkit-scrollbar{display:none}
 header.ui-banner .pop-pill{flex:0 0 auto;padding:3px 9px;
  font-size:11px;line-height:18px;background:#13233c;
  border:1px solid #29435f;color:#d8e7fa}
 header.ui-banner .pop-pill.ui-demand{
  background:#3a2a16;border-color:#8a6425;color:#ffd98a}
 header.ui-banner .ui-plus-day{
  flex:0 0 auto;width:42px;min-width:42px;min-height:42px;height:42px;
  padding:0;border-radius:12px;font-size:12px;font-weight:800}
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
  .ui-badge{display:none!important}
  .ui-tray{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));
   gap:6px;padding:6px 0 1px;overflow:visible}
  .ui-tray button{min-width:0;height:44px;min-height:44px;padding:4px 3px;
   border-radius:12px;background:#14243e;color:var(--text);
   border:1px solid #2a4262;font-size:11.5px;line-height:1.15;
   white-space:normal;overflow-wrap:break-word}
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


 /* Correctif urgent mise en page qui bouge + chiffres qui
    sautent : hauteurs réservées, chiffres tabulaires (même
    largeur), rien n'apparaît en poussant le reste. */
 html{scrollbar-gutter:stable}
 header.ui-banner,.ui-topnav,.ui-tray,.ui-cats,.pop-hud,
 .content .big,.content button{font-variant-numeric:tabular-nums}
 .ui-topnav{min-height:158px}
 .ui-cats button{height:48px}
 .ui-tray{min-height:94px;align-content:start}
 .ui-tray[data-count="1"],.ui-tray[data-count="2"],
 .ui-tray[data-count="3"],.ui-tray[data-count="4"]{min-height:44px}
 .content h1{min-height:1.15em}
 .content .big{min-height:1.2em}
 .content .notice{min-height:52px}
 .content summary{min-height:44px;display:flex;align-items:center}

 .ui-home-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));
  gap:8px;margin:12px 0}
 .ui-home-stats .card{padding:10px 6px;text-align:center;min-width:0}
 .ui-home-stats .big{font-size:17px}
 @media(max-width:420px){.ui-home-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
 /* Choix Samuel n°2 : actualités/messages dans leur propre
    cadre à hauteur fixe, défilement interne, ne poussent plus
    jamais le reste de l'écran. */
 .ui-news-fixed{height:300px;max-height:300px;overflow-y:auto;
  overscroll-behavior:contain;scrollbar-gutter:stable}
 .ui-news-fixed-page{height:min(62vh,560px);
  max-height:min(62vh,560px)}
 /* Choix Samuel n°8 : confirmation visuelle immédiate du tap. */
 button,summary{transition:filter .12s ease,transform .12s ease,
  outline-color .12s ease}
 button:active,summary:active{filter:brightness(1.3);
  transform:scale(.98)}
 .ui-tapped{outline:3px solid var(--green)!important;
  outline-offset:1px;filter:brightness(1.35)!important;
  transform:scale(.98)}
 @media(prefers-reduced-motion:reduce){
  button:active,summary:active,.ui-tapped{transform:none}
 }
 /* Correctif urgent 11 h 17 : aucun chevauchement, aucun texte
    écrasé sur téléphone. Tout peut rétrécir, rien ne déborde
    sur le voisin ; les rangées défilent horizontalement. */
 header.ui-banner>*{min-width:0;overflow:hidden}
 header.ui-banner .p1-bell{overflow:visible;white-space:nowrap}
 .ui-cats button{min-width:0;overflow:hidden}
 .ui-cats button .ui-ico{flex:0 0 auto}
 .content h1,.content h2,.content h3{overflow-wrap:break-word}
 .content .card,.content .hero,.content .notice{min-width:0;
  overflow-wrap:break-word}
 .content summary{overflow-wrap:break-word;line-height:1.35}
 .content button{max-width:100%;overflow-wrap:break-word}
 .content .big{overflow-wrap:break-word}
 @media(max-width:420px){
  header.ui-banner{column-gap:6px;padding:5px 8px 6px}
  header.ui-banner strong{font-size:14px}
  header.ui-banner .ui-date strong{font-size:12px}
  header.ui-banner .ui-speed button{width:31px;min-width:31px}
  header.ui-banner .ui-plus-day{width:36px;min-width:36px;font-size:11px}
  header.ui-banner .p1-bell{width:36px;min-width:36px}
  .ui-tray button{font-size:10.5px}
  .ui-cats button{font-size:10px}
 }
 /* En-tête propre définitif (12 h 39) : argent + date courte +
    pause/lecture + cloche, RIEN d'autre. Aucun nom d'entreprise,
    aucun indicateur, aucun bouton long dans l'en-tête. */
 header.ui-banner .ui-company,header.ui-banner .ui-save,
 header.ui-banner .ui-plus-day{display:none!important}
 header.ui-banner .ui-money{min-width:96px}
 header.ui-banner .ui-date{text-align:center}
 header.ui-banner .ui-date strong{font-size:12.5px}
 header.ui-banner .ui-date small{font-size:10px;color:var(--muted)}
 header.ui-banner .ui-speed button{width:36px;min-width:36px}
 /* Options fixes quelle que soit la taille des messages :
    hauteurs réservées pour tout contenu variable qui précède
    des boutons ; le texte défile dans son cadre, les options
    ne bougent pas. */
 .content .notice{height:64px;max-height:64px;overflow-y:auto;
  overscroll-behavior:contain}
 .content .hero{min-height:176px}
 .content .grid .card{min-height:112px}
 .content .card p{min-height:1.4em}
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

function uiChooseCategory(catId){
 /* Choix manuel de Samuel : il tient jusqu'à la prochaine
    navigation vers un autre écran, ticks ou pas. */
 uiManualCategory=catId;
 uiManualCategoryPage=page;
 popSelectCategory(catId);
}
window.uiChooseCategory=uiChooseCategory;

popSelectCategory=function(catId){
 /* Catégorie inconnue (ancien code) : retomber sur celle de
    l'écran courant, jamais sur un onglet fantôme. */
 if(!POP_CATEGORIES.some(c=>c[0]===catId))catId=popCategoryOf(page);
 /* Appels programmatiques des rendus de packs à chaque tick :
    ils ne doivent jamais écraser le choix manuel de Samuel
    tant qu'il est sur le même écran. */
 if(uiManualCategory&&page===uiManualCategoryPage&&
    catId!==uiManualCategory){
  catId=uiManualCategory;
 }
 popUiCategory=catId;
 document.querySelectorAll(".ui-cats button").forEach(b=>{
  b.classList.toggle("active",b.dataset.cat===catId);
 });
 const tray=document.getElementById("uiTray");
 if(tray){
  /* Correctif urgent : même catégorie = rangée inchangée.
     Reconstruire les boutons à chaque tick faisait scintiller
     les libellés et avalait les taps. On ne touche qu'à
     l'onglet actif, et on ne défile que sur vrai changement. */
  const cat=POP_CATEGORIES.find(c=>c[0]===catId)||POP_CATEGORIES[0];
  const current=[...tray.querySelectorAll("button")].map(b=>
   (b.getAttribute("onclick")||"").match(/go\('([^']+)'\)/)?.[1]);
  const sameTray=current.length===cat[3].length&&
   current.every((id,i)=>id===cat[3][i]);
  tray.dataset.count=String(cat[3].length);
  if(sameTray){
   tray.querySelectorAll("button").forEach(b=>{
    b.classList.toggle("active",
     b.getAttribute("onclick")==="go('"+page+"')");
   });
  }else{
   tray.innerHTML=uiTrayHtml(catId);
   tray.dataset.count=String(cat[3].length);
  }
 }
};


/* ---------- Compteur doux : les chiffres défilent ---------- */
const uiCounters = new Map();
function uiReducedMotion(){
 try{
  return window.matchMedia &&
   window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 }catch(e){ return false; }
}
function uiAnimateNumber(key, elOrResolver, target, format){
 /* Le rendu différentiel réutilise les anciens nœuds : on
    résout l'élément vivant à chaque image, jamais un nœud
    détaché. */
 const resolve=()=>typeof elOrResolver==="function"?
  elOrResolver():elOrResolver;
 const el=resolve();
 if(!el||!Number.isFinite(target))return;
 let state=uiCounters.get(key);
 if(!state){
  state={displayed:target,target:target,raf:0};
  uiCounters.set(key,state);
  el.textContent=format(target);
  return;
 }
 state.target=target;
 if(uiReducedMotion()||typeof requestAnimationFrame!=="function"){
  state.displayed=target;
  el.textContent=format(target);
  return;
 }
 if(state.raf)cancelAnimationFrame(state.raf);
 const from=state.displayed;
 const start=performance.now();
 const duration=700;
 const step=(now)=>{
  const t=Math.min(1,(now-start)/duration);
  const eased=1-Math.pow(1-t,3);
  state.displayed=from+(state.target-from)*eased;
  const live=resolve();
  if(live&&live.isConnected)live.textContent=format(state.displayed);
  if(t<1){state.raf=requestAnimationFrame(step);}
  else{state.displayed=state.target;state.raf=0;
   const end=resolve();
   if(end&&end.isConnected)end.textContent=format(state.target);}
 };
 /* Valeur intermédiaire immédiate : jamais de saut brutal. */
 el.textContent=format(from);
 state.raf=requestAnimationFrame(step);
}
function uiAnimateBigNumbers(content){
 if(!content)return;
 content.querySelectorAll(".big").forEach((el,i)=>{
  const raw=(el.textContent||"").trim();
  const m=raw.replace(/[\u202f\u00a0]/g," ")
   .match(/^(-?[0-9][0-9 ]*(?:,[0-9]+)?)(.*)$/);
  if(!m)return;
  const target=Number(m[1].replace(/ /g,"").replace(",","."));
  if(!Number.isFinite(target))return;
  const suffix=m[2]||"";
  const label=el.parentElement?
   (el.parentElement.querySelector("small")||{}).textContent||"":"";
  const index=i;
  uiAnimateNumber("big|"+page+"|"+i+"|"+label,
   ()=>document.querySelectorAll(".content .big")[index],
   target,v=>Math.round(v).toLocaleString("fr-FR")+suffix);
 });
}
window.uiAnimateNumber=uiAnimateNumber;

function uiEnhanceHeader(header){
 const blocks=[...header.children].filter(el=>el.tagName==="DIV");
 if(blocks.length<3)return;
 header.classList.add("ui-banner");
 const [moneyBlock,dateBlock,speedBlock]=blocks;
 moneyBlock.classList.add("ui-money");
 dateBlock.classList.add("ui-date");
 const companyEl=moneyBlock.querySelector("small");
 if(companyEl)companyEl.classList.add("ui-company");

 const moneyEl=moneyBlock.querySelector("strong");
 if(moneyEl){
  const exact=money(g.cash);
  moneyEl.title="Trésorerie exacte : "+exact;
  moneyEl.setAttribute("aria-label","Trésorerie exacte : "+exact);
  moneyEl.innerHTML=`<span class="ui-cash-count">${esc(uiMoneyCompact(g.cash))}</span>`+
   `<span class="ui-sr-only"> (${esc(exact)})</span>`;
  uiAnimateNumber("cash",
   ()=>document.querySelector(".ui-cash-count"),
   g.cash,v=>uiMoneyCompact(v));
 }

 const dateStrong=dateBlock.querySelector("strong");
 if(dateStrong){
  const d=new Date(Date.UTC(2026,11,24));
  d.setUTCDate(d.getUTCDate()+(g.week-1)*7);
  dateStrong.textContent=d.toLocaleDateString("fr-FR",
   {day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
 }
 const smalls=dateBlock.querySelectorAll("small");
 if(smalls[0]){
  smalls[0].textContent="Jour "+(g.day||((g.week-1)*7+1));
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
  if(i===2){button.style.display="none";button.classList.add("ui-speed-x3");}
  else if(i<3){
   button.textContent=labels[i][0];
   button.title=labels[i][1];
   button.setAttribute("aria-label",labels[i][1]);
   button.classList.toggle("ui-active",labels[i][2]);
  }else{
   plusDay=button;
  }
 });

 /* Coquille définitive : aucune pastille dans l'en-tête.
    Habitants, bonheur, réputation et demandes vivent dans
    une carte de l'écran Accueil (voir popUiEnhance). */
 const hud=header.querySelector(".pop-hud");
 if(hud)hud.remove();
 if(plusDay){
  plusDay.textContent="+1 j";
  plusDay.className="ui-plus-day";
  plusDay.title="Avancer d'un jour tout de suite";
  plusDay.setAttribute("aria-label","Avancer d'un jour tout de suite");
  if(plusDay.parentElement!==speedBlock)speedBlock.appendChild(plusDay);
 }
}

function uiEnhanceTopNav(header){
 const main=header.parentElement;
 if(!main||document.getElementById("uiTopNav"))return;
 const nav=document.createElement("div");
 nav.id="uiTopNav";
 nav.className="ui-topnav";
 nav.setAttribute("aria-label","Navigation principale");
 nav.innerHTML=
  `<div class="ui-cats">`+
  POP_CATEGORIES.map(([id,icon,label])=>`
   <button data-cat="${id}" class="${popUiCategory===id?"active":""}"
    onclick="uiChooseCategory('${id}')" aria-label="Catégorie ${label}">
    <span class="ui-ico">${icon}</span>${label}
   </button>`).join("")+
  `</div><div class="ui-tray" id="uiTray" data-count="${(POP_CATEGORIES.find(c=>c[0]===popUiCategory)||POP_CATEGORIES[0])[3].length}">${uiTrayHtml(popUiCategory)}</div>`;
 header.insertAdjacentElement("afterend",nav);
}

popUiEnhance=function(){
 if(!g)return;
 uiInjectCss();
 popEnsure();
 if(page!==uiLastPage){
  /* Vraie navigation : la catégorie suit l'écran, une fois. */
  uiLastPage=page;
  uiManualCategory=null;
  uiManualCategoryPage=null;
  popUiCategory=popCategoryOf(page);
 }else if(uiManualCategory){
  popUiCategory=uiManualCategory;
 }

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

 /* Zone de messages à hauteur fixe (choix n°2). */
 if(content){
  content.querySelectorAll(".card").forEach(card=>{
   const h=card.querySelector("h3");
   if(h&&/Actualités récentes/.test(h.textContent)){
    card.classList.add("ui-news-fixed");
   }
  });
  if(page==="news"){
   const card=content.querySelector(".card");
   if(card)card.classList.add("ui-news-fixed","ui-news-fixed-page");
  }
  if(page==="centre"){
   const list=content.querySelector(".p1-notif");
   if(list&&list.parentElement){
    list.parentElement.classList.add("ui-news-fixed",
     "ui-news-fixed-page");
   }
  }
 }
 /* Pastilles secondaires : carte Accueil, plus jamais l'en-tête. */
 if(page==="home"&&content&&!document.getElementById("uiHomeStats")){
  const P=g.population;
  const stats=document.createElement("div");
  stats.id="uiHomeStats";
  stats.className="ui-home-stats";
  stats.innerHTML=
   `<div class="card"><small>🏘️ Habitants</small><div class="big">${P.count.toLocaleString("fr-FR")}</div></div>`+
   `<div class="card"><small>😊 Bonheur</small><div class="big">${Math.round(g.happiness)} %</div></div>`+
   `<div class="card"><small>⭐ Réputation</small><div class="big">${Math.round(g.reputation)}</div></div>`+
   `<div class="card"><small>📣 Demandes</small><div class="big">${P.demands.length||0}</div></div>`;
  const tempo=document.createElement("div");
  tempo.className="row";
  tempo.style.margin="0 0 12px";
  tempo.innerHTML=
   `<button class="secondary" onclick="setSpeed(3)">⏩ Vitesse ×3</button>`+
   `<button class="secondary" onclick="advanceDay()">+ 1 jour</button>`;
  content.appendChild(stats);
  content.appendChild(tempo);
 }
 uiAnimateBigNumbers(content);
 /* Panneau autonomie aussi dans l'onglet Citoyens. */
 if(page==="citizens"&&content&&!content.querySelector(".pop-panel")){
  const div=document.createElement("div");
  div.innerHTML=popPanel();
  content.prepend(div.firstElementChild);
 }
};

/* Confirmation visuelle du tap (choix n°8) : réaction immédiate
   dès le toucher, avant même le relâchement et le tick suivant. */
if(!window.__uiTapFeedback){
 window.__uiTapFeedback=true;
 document.addEventListener("pointerdown",e=>{
  const el=e.target&&e.target.closest?
   e.target.closest("button,summary"):null;
  if(!el||el.disabled)return;
  el.classList.add("ui-tapped");
  setTimeout(()=>{try{el.classList.remove("ui-tapped");}catch(err){}},380);
 },true);
}
