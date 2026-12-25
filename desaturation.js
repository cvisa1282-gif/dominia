"use strict";

/*
 DOMINIA DÉSATURATION — 2026-12-25, demande de Samuel :
 « je ne veux pas qu'une interface soit beaucoup saturée...
   il faut réorganiser tout ça, tout le jeu »
 Principe, sur les 22 écrans : l'essentiel d'abord, le détail
 à la demande. Aucune option supprimée : tout reste accessible
 en une touche, mais rien ne s'empile à l'écran.
  1. Assistants guidés : strictement une étape à la fois
     (déjà le cas dans realisme.js, vérifié par les tests) ;
     les anciens formulaires longs sont repliés derrière un
     accès discret fermé par défaut.
  2. Blocs secondaires repliés (cartes repliables fermées).
  3. Listes et grilles longues : « Voir plus » à la demande.
 L'état ouvert/fermé survit aux ticks quotidiens : le temps
 qui avance ne referme jamais ce que Samuel a ouvert.
 Noms globaux préfixés « desat » / « DESAT ».
*/

const DESAT_KEEP_VISIBLE = { home: 4, settings: 2 };
const DESAT_DEFAULT_KEEP = 3;
const DESAT_GRID_LIMIT = 4;
const DESAT_ITEM_LIMIT = 5;
const DESAT_FORM_PAGES = new Set(["products", "ai", "nation"]);

const desatOpenFolds = Object.create(null);
const desatExpanded = Object.create(null);
let desatCssDone = false;

function desatInjectCss() {
 if (desatCssDone) return;
 desatCssDone = true;
 const style = document.createElement("style");
 style.id = "desatCss";
 style.textContent = `
  .desat-fold{margin:0 0 12px;border:1px solid var(--line);
   border-radius:16px;background:linear-gradient(170deg,#101f36,#0c1729);
   overflow:hidden}
  .desat-fold>summary{list-style:none;cursor:pointer;
   min-height:52px;display:flex;align-items:center;gap:10px;
   padding:12px 15px;font-weight:700;font-size:15px;color:var(--text)}
  .desat-fold>summary::-webkit-details-marker{display:none}
  .desat-fold>summary::after{content:"▾";margin-left:auto;
   color:var(--muted);font-size:17px;transition:transform .25s ease}
  .desat-fold[open]>summary::after{transform:rotate(180deg)}
  .desat-fold>summary:focus-visible{outline:2px solid var(--green);
   outline-offset:-2px}
  .desat-fold-body{padding:0 12px 12px}
  .desat-fold-body>.card,.desat-fold-body>.grid{margin-bottom:0}
  .desat-hidden{display:none!important}
  .desat-more{width:100%;min-height:48px;margin:4px 0 12px;
   border-radius:14px;background:#14243e;color:var(--text);
   border:1px dashed #35507a;font-size:14px;font-weight:700}
  @media(prefers-reduced-motion:reduce){
   .desat-fold>summary::after{transition:none}}
 `;
 document.head.appendChild(style);
}

function desatBlockTitle(block) {
 const h = block.querySelector("h2,h3");
 const title = h ? h.textContent.trim().replace(/\s+/g, " ") : "";
 return title ? title.slice(0, 60) : "Voir plus de détails";
}

/* Clé d'état stable (audit 2026-12-25) : les chiffres et
   parenthèses des titres changent à chaque tick, et les index
   de blocs glissent quand un bloc conditionnel apparaît. La clé
   ne garde que le titre normalisé et son rang parmi les titres
   identiques de l'écran. */
function desatStableKey(kind, title, seen) {
 const norm = String(title || "")
  .replace(/\([^)]*\)/g, " ")
  .replace(/[0-9][0-9\s.,]*/g, " ")
  .replace(/\s+/g, " ")
  .trim()
  .toLowerCase()
  .slice(0, 80);
 const id = kind + "|" + norm;
 const occurrence = seen[id] || 0;
 seen[id] = occurrence + 1;
 return page + "|" + id + "|" + occurrence;
}

function desatFoldBlock(block, summaryText, seen) {
 const key = desatStableKey("fold", summaryText, seen);
 const details = document.createElement("details");
 details.className = "desat-fold";
 details.dataset.desatKey = key;
 if (desatOpenFolds[key]) details.open = true;
 const summary = document.createElement("summary");
 summary.textContent = summaryText;
 summary.setAttribute("onclick", "desatToggleFold(this)");
 const body = document.createElement("div");
 body.className = "desat-fold-body";
 block.parentNode.insertBefore(details, block);
 body.appendChild(block);
 details.appendChild(summary);
 details.appendChild(body);
 return details;
}

function desatToggleFold(summary) {
 const details = summary.parentNode;
 const key = details.dataset.desatKey;
 /* Le clic bascule <details> après ce gestionnaire : on
    enregistre l'état qui va en résulter. */
 desatOpenFolds[key] = !details.open;
}

function desatLimitChildren(container, selector, limit, key, label) {
 const items = [...container.querySelectorAll(":scope > " + selector)];
 if (items.length <= limit) return;
 const expanded = !!desatExpanded[key];
 items.forEach((item, i) => {
  item.classList.toggle("desat-hidden", !expanded && i >= limit);
 });
 const btn = document.createElement("button");
 btn.className = "desat-more secondary";
 btn.type = "button";
 btn.textContent = expanded
  ? "▲ Voir moins"
  : "▼ " + label + " (" + (items.length - limit) + " de plus)";
 /* Échapper l'apostrophe : des titres comme « Journal de
    l'économie » cassaient le gestionnaire en ligne. */
 btn.setAttribute("onclick",
  "desatToggleMore('" + key.replace(/\\/g, "\\\\")
   .replace(/'/g, "\\'") + "')");
 container.appendChild(btn);
}

function desatToggleMore(key) {
 desatExpanded[key] = !desatExpanded[key];
 render();
}

function desatEnhance() {
 if (!g) return;
 desatInjectCss();
 const content = document.querySelector(".content");
 if (!content) return;

 const blocks = [...content.querySelectorAll(
  ":scope > .card, :scope > .grid, :scope > .hero")];
 const keep = DESAT_KEEP_VISIBLE[page] ?? DESAT_DEFAULT_KEEP;
 const seen = Object.create(null);
 let visible = 0;

 for (const block of blocks) {
  if (block.classList.contains("rea-wizard-entry")) continue;
  const hasForm = !!block.querySelector("input,select,textarea");
  const isClassicForm = DESAT_FORM_PAGES.has(page) && hasForm &&
   block.classList.contains("card");
  if (isClassicForm) {
   desatFoldBlock(block,
    "📋 Formulaire complet (optionnel) — l'assistant guidé " +
    "ci-dessus fait la même chose, une question à la fois", seen);
   continue;
  }
  if (block.querySelector("canvas")) { visible++; continue; }
  visible++;
  if (visible > keep) {
   desatFoldBlock(block, desatBlockTitle(block), seen);
  }
 }

 /* Grilles longues : 4 cartes visibles, le reste à la demande. */
 content.querySelectorAll(".grid").forEach((grid) => {
  const first = grid.querySelector(":scope > .card h3");
  const key = desatStableKey("grid",
   first ? first.textContent : "", seen);
  desatLimitChildren(grid, ".card", DESAT_GRID_LIMIT, key, "Voir plus");
 });

 /* Listes longues (journaux, actualités) : 5 lignes visibles. */
 content.querySelectorAll(".card").forEach((card) => {
  const key = desatStableKey("items", desatBlockTitle(card), seen);
  desatLimitChildren(card, ".item", DESAT_ITEM_LIMIT, key,
   "Voir plus d'événements");
 });
}

/* Gestionnaires appelés depuis le HTML : exposition explicite,
   robuste quel que soit le mode de chargement du script. */
window.desatToggleFold = desatToggleFold;
window.desatToggleMore = desatToggleMore;

const desatPrevRender = render;
render = function () {
 desatPrevRender();
 try { desatEnhance(); } catch (e) { /* jamais bloquer le jeu */ }
};
