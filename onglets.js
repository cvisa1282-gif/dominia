"use strict";

/*
 DOMINIA ONGLETS — Correctif du 2026-12-25, bug rapporté par Samuel
 avec vidéo : « même quand je sélectionne une option, ça ne
 fonctionne pas » dans la rangée Produits / Finances / Économie /
 Empire Tech.

 Cause exacte, reproduite hors ligne :
  1. Le jeu se re-rend chaque seconde (1 jour = 1 seconde) en
     reconstruisant tout le DOM. Si le tick tombe entre le toucher
     (pointerdown) et le relâchement (pointerup), le bouton touché
     est détruit : le navigateur émet alors le « click » sur
     l'ancêtre commun, pas sur le bouton, et l'onclick ne part
     jamais. Le tap est avalé.
  2. La rangée d'onglets avait scroll-behavior:smooth : à chaque
     tick, la restauration de sa position relançait une animation
     de défilement depuis la gauche. La rangée sautait/revenait
     sous le doigt, ce qui faisait aussi rater les taps.

 Correction :
  - Sauvetage du tap : si le bouton touché a été remplacé par un
    tick avant le relâchement, le tap est rejoué sur le bouton
    équivalent du nouvel écran (même action, même libellé), à
    condition que ce soit un vrai tap (peu de mouvement, bref) —
    un balayage pour faire défiler ne déclenche rien.
  - Défilement de la rangée instantané, position mémorisée et
    restaurée sans animation ; onglet actif amené en vue
    uniquement au changement d'écran ou de catégorie.
  - Zones tactiles de la rangée portées à 44 px minimum.

 Ajout de Samuel, même livraison : les propositions de créations
 générées (produits, IA, projets) se renouvelaient chaque jour,
 donc chaque seconde. Elles restent maintenant stables 10 jours,
 puis se renouvellent, avec un compte à rebours discret. Une
 proposition en cours de sélection ne disparaît jamais sous ses
 doigts : le renouvellement attend la fin du toucher et la
 fermeture de l'assistant guidé.
 Noms globaux préfixés « ong » / « ONG ».
*/

const ONG_TAP_MAX_MOVE = 14;      /* px : au-delà, c'est un balayage */
const ONG_TAP_MAX_MS = 700;       /* au-delà, c'est un appui long */
const ONG_IDEAS_CYCLE_DAYS = 10;  /* propositions stables 10 jours */

let ongCssDone = false;
let ongTap = null;
let ongSuppressCode = null;
let ongSuppressUntil = 0;
let ongLastPage = null;
let ongLastCategory = null;
let ongLastTapUpAt = 0;

function ongInjectCss() {
 if (ongCssDone) return;
 ongCssDone = true;
 const style = document.createElement("style");
 style.id = "ongCss";
 style.textContent = `
  /* La rangée ne doit jamais glisser toute seule à chaque tick. */
  .ui-tray,.pop-hud{scroll-behavior:auto!important}
  .ui-tray button{min-height:44px;padding:9px 14px}
  .ui-cats button{min-height:48px}
  .ui-tray{touch-action:pan-x pan-y;overscroll-behavior-x:contain}
  @media(prefers-reduced-motion:reduce){
   .ui-tray,.pop-hud{scroll-behavior:auto!important}}
 `;
 document.head.appendChild(style);
}

/* ---------- 1. Sauvetage du tap avalé par un tick ---------- */

function ongActionable(el) {
 if (!el || typeof el.closest !== "function") return null;
 const btn = el.closest("button[onclick],summary[onclick]");
 if (!btn || btn.disabled) return null;
 return btn;
}

function ongContainerOf(btn) {
 if (btn.closest(".ui-tray")) return ".ui-tray";
 if (btn.closest(".ui-cats")) return ".ui-cats";
 if (btn.closest(".rea-wiz-choices")) return ".rea-wiz-choices";
 if (btn.closest("aside nav")) return "aside nav";
 return null;
}

function ongNormalizeLabel(text) {
 /* Les chiffres des libellés changent à chaque tick, ex.
    « Toutes les valeurs cotées (20) » ou un montant. */
 return String(text || "")
  .replace(/[0-9][0-9\s.,]*/g, " ")
  .replace(/\s+/g, " ")
  .trim()
  .toLowerCase();
}

function ongFindEquivalent(tap) {
 const scopes = [];
 if (tap.container) {
  const c = document.querySelector(tap.container);
  if (c) scopes.push(c);
 }
 scopes.push(document);
 for (const scope of scopes) {
  const candidates = scope.querySelectorAll(
   tap.tag + "[onclick]");
  for (const el of candidates) {
   if (el.getAttribute("onclick") === tap.code &&
       (el.textContent || "").trim() === tap.label &&
       !el.disabled) return el;
  }
  /* Repli : même action, libellé identique aux chiffres près. */
  for (const el of candidates) {
   if (el.getAttribute("onclick") === tap.code &&
       ongNormalizeLabel(el.textContent) ===
        ongNormalizeLabel(tap.label) &&
       !el.disabled) return el;
  }
  /* Dernier repli (correctif urgent : TOUS les boutons doivent
     fonctionner pendant les ticks) : même code d'action = même
     action, même si le libellé a changé entre le toucher et le
     relâchement (montant, badge, compte à rebours). */
  for (const el of candidates) {
   if (el.getAttribute("onclick") === tap.code &&
       !el.disabled) return el;
  }
 }
 return null;
}

document.addEventListener("pointerdown", (e) => {
 if (e.isPrimary === false) return;
 if (typeof e.button === "number" && e.button > 0) return;
 const btn = ongActionable(e.target);
 if (!btn) { ongTap = null; return; }
 ongTap = {
  el: btn,
  tag: btn.tagName.toLowerCase(),
  code: btn.getAttribute("onclick"),
  label: (btn.textContent || "").trim(),
  container: ongContainerOf(btn),
  x: e.clientX || 0,
  y: e.clientY || 0,
  t: Date.now(),
  moved: false
 };
}, true);

document.addEventListener("pointermove", (e) => {
 if (!ongTap) return;
 const dx = (e.clientX || 0) - ongTap.x;
 const dy = (e.clientY || 0) - ongTap.y;
 if (dx * dx + dy * dy > ONG_TAP_MAX_MOVE * ONG_TAP_MAX_MOVE) {
  ongTap.moved = true;
 }
}, true);

document.addEventListener("pointercancel", () => { ongTap = null; }, true);

document.addEventListener("pointerup", (e) => {
 const tap = ongTap;
 ongTap = null;
 if (tap) ongLastTapUpAt = Date.now();
 if (!tap || tap.moved) return;
 if (Date.now() - tap.t > ONG_TAP_MAX_MS) return;
 const dx = (e.clientX || 0) - tap.x;
 const dy = (e.clientY || 0) - tap.y;
 if (dx * dx + dy * dy > ONG_TAP_MAX_MOVE * ONG_TAP_MAX_MOVE) return;
 /* Bouton toujours là : le click naturel va partir, ne rien faire. */
 if (tap.el.isConnected) return;
 /* Bouton détruit par un tick : rejouer le tap sur son équivalent. */
 const equivalent = ongFindEquivalent(tap);
 if (!equivalent) return;
 equivalent.click();
 /* Éviter un éventuel double click du navigateur ensuite. */
 ongSuppressCode = tap.code;
 ongSuppressUntil = Date.now() + 700;
}, true);

document.addEventListener("click", (e) => {
 if (!ongSuppressCode || Date.now() > ongSuppressUntil) return;
 const btn = ongActionable(e.target);
 if (btn && btn.getAttribute("onclick") === ongSuppressCode) {
  e.preventDefault();
  e.stopPropagation();
  ongSuppressCode = null;
 }
}, true);

/* ---------- 2. Rangée d'onglets : position stable, sans saut ---------- */

function ongCenterActiveTab(tray) {
 const active = tray.querySelector("button.active");
 if (!active) return;
 const target = active.offsetLeft -
  Math.max(0, (tray.clientWidth - active.offsetWidth) / 2);
 tray.scrollLeft = Math.max(0, target);
}

/* Correctif du 2026-12-25 (vidéo de Samuel, écran Ville) : quand
   il faisait défiler la rangée de sous-onglets vers la gauche,
   elle revenait sur l'onglet sélectionné en moins d'une seconde.
   Cause : les packs rappellent popSelectCategory à chaque tick
   (chaque seconde) et le wrapper ci-dessous recentrait l'onglet
   actif à CHAQUE appel. Le geste manuel était annulé par le tick.
   Correction : recentrage uniquement sur vrai changement de
   catégorie, jamais pendant ni juste après un défilement manuel ;
   la rangée reste où Samuel l'a laissée jusqu'à son prochain choix. */
let ongTrayManualUntil = 0;
let ongTrayTouching = false;

document.addEventListener("pointerdown", (e) => {
 if (e.target && e.target.closest &&
     e.target.closest(".ui-tray")) {
  ongTrayTouching = true;
  ongTrayManualUntil = Date.now() + 4000;
 }
}, true);
document.addEventListener("pointerup", () => {
 if (ongTrayTouching) {
  ongTrayTouching = false;
  /* Laisser le temps de choisir après le geste, inertie incluse. */
  ongTrayManualUntil = Date.now() + 4000;
 }
}, true);
document.addEventListener("pointercancel", () => {
 ongTrayTouching = false;
 ongTrayManualUntil = Date.now() + 4000;
}, true);
document.addEventListener("scroll", (e) => {
 if (e.target && e.target.classList &&
     e.target.classList.contains("ui-tray") && ongTrayTouching) {
  ongTrayManualUntil = Date.now() + 4000;
 }
}, true);

function ongTrayManual() {
 return ongTrayTouching || Date.now() < ongTrayManualUntil;
}

const ongPrevRender = render;
render = function () {
 ongInjectCss();
 const trayBefore = document.querySelector(".ui-tray");
 const savedScroll = trayBefore ? trayBefore.scrollLeft : null;
 ongPrevRender();
 try {
  const tray = document.querySelector(".ui-tray");
  if (!tray) return;
  const category = (typeof popUiCategory !== "undefined")
   ? popUiCategory : null;
  if ((page !== ongLastPage || category !== ongLastCategory) &&
      !ongTrayManual()) {
   /* Changement d'écran/catégorie : onglet actif visible, net.
      Sauf si Samuel vient de faire défiler la rangée lui-même :
      sa position gagne toujours. */
   ongCenterActiveTab(tray);
  } else if (savedScroll !== null && !ongTrayTouching &&
             tray !== trayBefore) {
   /* Rangée reconstruite par le tick : restaurer la position
      exacte, sans jamais écraser un geste en cours. */
   tray.scrollLeft = savedScroll;
  }
  ongLastPage = page;
  ongLastCategory = category;
 } catch (e) { /* jamais bloquer le jeu */ }
};

if (typeof popSelectCategory === "function") {
 const ongPrevSelectCategory = popSelectCategory;
 popSelectCategory = function (catId) {
  const changed = catId !== ongLastCategory;
  ongPrevSelectCategory(catId);
  try {
   /* Les packs rappellent cette fonction à chaque tick avec la
      même catégorie : ne recentrer que sur vrai changement, et
      jamais pendant/après un défilement manuel de Samuel. */
   if (changed && !ongTrayManual()) {
    const tray = document.getElementById("uiTray");
    if (tray) ongCenterActiveTab(tray);
   }
   ongLastCategory = catId;
  } catch (e) { /* jamais bloquer le jeu */ }
 };
}

/* ---------- 3. Propositions de créations stables 10 jours ---------- */

function ongIdeasBusy() {
 /* Toucher en cours ou assistant ouvert : ne rien renouveler. */
 if (ongTap) return true;
 /* Grâce après le relâchement : le clic de création qui suit
    doit porter sur la proposition que Samuel a touchée. */
 if (Date.now() - ongLastTapUpAt < 1500) return true;
 if (typeof reaWizard !== "undefined" && reaWizard) return true;
 return false;
}

function ongIdeasDaysLeft() {
 try {
  const X = packaExtEnsure();
  const today = g.day || 1;
  if (!X.ideas.day) return ONG_IDEAS_CYCLE_DAYS;
  return Math.max(0, X.ideas.day + ONG_IDEAS_CYCLE_DAYS - today);
 } catch (e) {
  return ONG_IDEAS_CYCLE_DAYS;
 }
}

if (typeof packaIdeas === "function") {
 packaIdeas = function (kind) {
  const X = packaExtEnsure();
  const today = g.day || 1;
  const cycleStart = X.ideas.day || 0;
  const due = !cycleStart || today < cycleStart ||
   today >= cycleStart + ONG_IDEAS_CYCLE_DAYS;
  if (due && !ongIdeasBusy()) {
   X.ideas = { day: today, product: [], ai: [], project: [] };
  }
  if (!X.ideas.day) X.ideas.day = today;
  /* Remplir seulement les emplacements jamais remplis du cycle :
     une proposition choisie n'est pas remplacée avant le
     renouvellement, la liste reste stable sous les doigts. */
  if (!X.ideas[kind].length && !X.ideas[kind + "Seen"]) {
   while (X.ideas[kind].length < 3) {
    const c = packaGenerateCreation(kind);
    if (!c) break;
    X.ideas[kind].push(c);
   }
   if (X.ideas[kind].length) X.ideas[kind + "Seen"] = true;
  }
  return X.ideas[kind];
 };
}

if (typeof packaIdeasCard === "function") {
 const ongPrevIdeasCard = packaIdeasCard;
 packaIdeasCard = function (kind) {
  let html = ongPrevIdeasCard(kind);
  const left = ongIdeasDaysLeft();
  html = html
   .replace("générées aujourd'hui", "générées pour 10 jours")
   .replace("jamais les mêmes demain",
    "elles restent stables 10 jours pour te laisser choisir")
   .replace("Nouvelles idées demain.",
    "Nouvelles idées au prochain renouvellement.");
  const note = `<p class="muted" style="margin-top:10px">` +
   (left > 1
    ? `🕙 Ces propositions changent dans ${left} jours.`
    : left === 1
     ? "🕙 Ces propositions changent demain."
     : "🕙 Renouvellement des propositions imminent.") +
   `</p>`;
  const cut = html.lastIndexOf("</div>");
  if (cut > 0) html = html.slice(0, cut) + note + html.slice(cut);
  return html;
 };
}

/* Assistant guidé : mêmes propositions stables que la carte,
   jamais régénérées à chaque ouverture. Le bouton « D'autres
   idées » reste le choix explicite de Samuel. */
if (typeof reaWizardStart === "function") {
 const ongPrevWizardStart = reaWizardStart;
 reaWizardStart = function (kind) {
  ongPrevWizardStart(kind);
  try {
   if ((kind === "product" || kind === "ai") &&
       typeof packaIdeas === "function") {
    packaWizardIdeas = packaIdeas(kind).slice();
    reaWizardRender();
   }
  } catch (e) { /* jamais bloquer le jeu */ }
 };
}

/* Une idée créée via l'assistant sort des propositions du cycle,
   pour ne pas être proposée deux fois. */
if (typeof reaWizardFinish === "function") {
 const ongPrevWizardFinish = reaWizardFinish;
 reaWizardFinish = function () {
  let kind = null;
  let ideaName = null;
  try {
   if (reaWizard &&
       (reaWizard.kind === "product" || reaWizard.kind === "ai") &&
       typeof reaWizard.data.idea === "string" &&
       reaWizard.data.idea.startsWith("idea")) {
    kind = reaWizard.kind;
    const idea = packaWizardIdeas[
     Number(reaWizard.data.idea.slice(4))];
    if (idea) ideaName = idea.name;
   }
  } catch (e) { /* jamais bloquer le jeu */ }
  ongPrevWizardFinish();
  try {
   if (kind && ideaName && !reaWizard) {
    const X = packaExtEnsure();
    X.ideas[kind] = X.ideas[kind].filter(c => c.name !== ideaName);
   }
  } catch (e) { /* jamais bloquer le jeu */ }
 };
}

ongInjectCss();
