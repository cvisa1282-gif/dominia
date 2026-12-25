"use strict";

/*
 DOMINIA ÉTAT D'INTERFACE — Correctif du 2026-12-25, bug rapporté
 par Samuel avec vidéo, écran Finances : « j'ouvre l'onglet en bas
 et quand les jours défilent ça se ferme automatiquement, il faut
 corriger ça sur toute l'application complètement ».

 Cause exacte, reproduite hors ligne puis mesurée sur les 26 vues
 (audit complet) : les packs (missions, économie, société,
 puissance) émettent leurs cartes repliées en HTML brut
 <details class="desat-fold">, sans clé d'état ni gestionnaire.
 desaturation.js ne préservait que les cartes qu'il crée lui-même.
 Le jeu se re-rendant chaque seconde (1 jour = 1 seconde), chaque
 tick reconstruisait ces cartes fermées : 55 cartes concernées,
 toutes refermées au premier tick après ouverture.

 Correction, sur toute l'application :
  1. Registre global de l'état ouvert/fermé de TOUTES les cartes
     repliables, quelle que soit leur origine. Clé stable :
     écran + titre normalisé (chiffres et parenthèses variables
     retirés, ex. « Toutes les valeurs cotées (20) ») + rang parmi
     les titres identiques de l'écran. Une carte ouverte par
     Samuel reste ouverte tant qu'il ne la referme pas lui-même ;
     une carte jamais touchée suit son état par défaut du jeu
     (ex. ouverture automatique quand un événement attend).
  2. Chaque résumé de carte reçoit un gestionnaire s'il n'en a
     pas : le sauvetage de tap d'onglets.js couvre alors aussi
     ces cartes (tap pendant un tick).
  3. Listes déroulantes, cases et curseurs : le choix de Samuel
     est mémorisé et restauré après chaque tick (audit : 3 listes
     se réinitialisaient, car la préservation existante ne voyait
     pas les <select> non focalisés).
 Noms globaux préfixés « etat » / « ETAT ».
*/

const etatFoldState = Object.create(null);
const etatFieldState = Object.create(null);

/* Titre stable : les chiffres, montants et précisions entre
   parenthèses changent à chaque tick, pas l'identité de la carte. */
function etatNormalizeTitle(text) {
 return String(text || "")
  .replace(/\([^)]*\)/g, " ")
  .replace(/[0-9][0-9\s.,]*/g, " ")
  .replace(/\s+/g, " ")
  .trim()
  .toLowerCase()
  .slice(0, 80);
}

function etatFoldKey(details, occurrence) {
 const summary = details.querySelector("summary");
 const title = summary ? summary.textContent : "";
 return page + "|" + etatNormalizeTitle(title) + "|" + occurrence;
}

/* Capture du clic sur un résumé, avant la bascule native de
   <details> : on enregistre l'état qui va en résulter. Capture
   sur document : couvre toutes les cartes, présentes et futures,
   y compris le clic rejoué par le sauvetage de tap. */
document.addEventListener("click", (e) => {
 try {
  const summary = e.target && typeof e.target.closest === "function"
   ? e.target.closest("summary") : null;
  if (!summary) return;
  const details = summary.parentNode;
  if (!details || details.tagName !== "DETAILS") return;
  const key = details.dataset.etatKey;
  if (key) etatFoldState[key] = !details.open;
 } catch (err) { /* jamais bloquer le jeu */ }
}, true);

/* Choix dans les listes, cases et curseurs : mémorisés dès que
   Samuel les touche, restaurés après chaque re-rendu. */
function etatRememberField(el) {
 if (!el || !el.id) return;
 const type = (el.type || "").toLowerCase();
 if (el.tagName === "SELECT" || type === "checkbox" ||
     type === "radio" || type === "range") {
  etatFieldState[page + "|" + el.id] = {
   value: el.value, checked: !!el.checked
  };
 }
}
document.addEventListener("change", (e) => {
 try { etatRememberField(e.target); } catch (err) { /* idem */ }
}, true);
document.addEventListener("input", (e) => {
 try {
  const el = e.target;
  if (el && (el.type || "").toLowerCase() === "range") {
   etatRememberField(el);
  }
 } catch (err) { /* idem */ }
}, true);

/* Gestionnaire posé sur les résumés qui n'en ont pas : rend la
   carte éligible au sauvetage de tap (onglets.js). L'état est
   déjà enregistré par la capture ci-dessus. */
function etatFoldToggle() { /* état géré par le registre global */ }
window.etatFoldToggle = etatFoldToggle;

function etatRestore() {
 if (!g) return;
 /* 1. Cartes repliables, toutes origines confondues. */
 const seen = Object.create(null);
 document.querySelectorAll("details").forEach((details) => {
  const summary = details.querySelector("summary");
  if (!summary) return;
  const norm = etatNormalizeTitle(summary.textContent);
  const occurrence = seen[norm] || 0;
  seen[norm] = occurrence + 1;
  const key = etatFoldKey(details, occurrence);
  details.dataset.etatKey = key;
  if (!summary.getAttribute("onclick")) {
   summary.setAttribute("onclick", "etatFoldToggle(this)");
  }
  if (Object.prototype.hasOwnProperty.call(etatFoldState, key)) {
   const wanted = !!etatFoldState[key];
   if (details.open !== wanted) details.open = wanted;
  }
 });
 /* 2. Listes, cases, curseurs choisis par Samuel. */
 document.querySelectorAll("select,input").forEach((el) => {
  if (!el.id) return;
  const saved = etatFieldState[page + "|" + el.id];
  if (!saved) return;
  const type = (el.type || "").toLowerCase();
  if (type === "checkbox" || type === "radio") {
   if (el.checked !== saved.checked) el.checked = saved.checked;
  } else if (el.tagName === "SELECT" || type === "range") {
   const valueKnown = el.tagName !== "SELECT" ||
    [...el.options].some(o => String(o.value) === String(saved.value));
   if (String(el.value) !== String(saved.value) && valueKnown) {
    el.value = saved.value;
    /* L'aperçu produit dépend du secteur choisi. */
    if (el.id === "psector" &&
        typeof previewProduct === "function" &&
        document.getElementById("preview")) {
     try { previewProduct(); } catch (err) { /* idem */ }
    }
   }
  }
 });
}

const etatPrevRender = render;
render = function () {
 etatPrevRender();
 try { etatRestore(); } catch (e) { /* jamais bloquer le jeu */ }
};

/* Premier passage si le jeu est déjà à l'écran. */
try { etatRestore(); } catch (e) { /* idem */ }
