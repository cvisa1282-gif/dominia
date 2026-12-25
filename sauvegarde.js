"use strict";

/*
 DOMINIA SAUVEGARDE — Correctif du 2026-12-25, bug rapporté par
 Samuel avec vidéo : bandeau rouge permanent « Impossible de
 sauvegarder localement. Exporte ta partie. » sous les sous-onglets.

 Causes possibles réunies, toutes traitées à la racine :
  1. La sauvegarde écrivait DEUX copies complètes (principale +
     secours) plus d'anciennes clés : sur le téléphone, le quota
     localStorage (quelques Mo, texte en UTF-16) finit dépassé
     quand la partie grossit (journaux, registres « seen » des
     packs, notifications, historiques). Échec à chaque tick =
     bandeau permanent.
  2. Un état momentanément invalide (nombre non fini, tableau
     au-delà des limites de validation, référence circulaire)
     faisait échouer la validation avant écriture : plus rien
     n'était sauvegardé, bandeau permanent, partie en danger.

 Correction :
  - Assainissement avant sauvegarde : nombres non finis réparés,
    décimales arrondies, cycles cassés, journaux/registres/
    notifications plafonnés (les décisions en attente sont
    toujours conservées).
  - Si la partie est grosse, l'ancienne copie de secours et les
    clés héritées sont libérées AVANT l'écriture pour laisser la
    place à la sauvegarde principale.
  - En cas d'échec : élagage plus fort, libération des copies,
    nouvel essai, puis écriture directe vérifiée. Le bandeau ne
    s'affiche que si tout a échoué, avec la cause, et jamais en
    boucle de notifications.
  - La partie de Samuel n'est jamais perdue en silence :
    saveWarning ne redevient faux qu'après une écriture relue.
 Noms globaux préfixés « sauv » / « SAUV ».
*/

const SAUV_BIG_CHARS = 900000;   /* au-delà : libérer les copies */
const SAUV_TRIM = {
 seen: 600, notifs: 150, news: 80, worldnews: 80,
 journal: 150, log: 150, history: 150, chronicle: 150,
 events: 200, offers: 100, contracts: 600, construction: 100,
 rivals: 100, signatures: 600
};
const SAUV_TRIM_HARD = {
 seen: 200, notifs: 60, news: 40, worldnews: 40,
 journal: 50, log: 50, history: 50, chronicle: 50,
 events: 80, offers: 60, contracts: 300, construction: 60,
 rivals: 100, signatures: 200
};

let sauvLastError = null;
let sauvLastSize = 0;
let sauvLastNotifyAt = 0;
let sauvCleanedLegacy = false;

function sauvTrimArray(key, arr, caps) {
 const cap = caps[key];
 if (cap === undefined) {
  return arr.length > 1500 ? arr.slice(-1500) : arr;
 }
 if (arr.length <= cap) return arr;
 if (key === "notifs") {
  /* Jamais perdre une décision en attente ou une urgence. */
  const keep = arr.filter(n => n &&
   (n.pending || (n.urgent && !n.read)));
  const rest = arr.filter(n => !keep.includes(n));
  return keep.concat(rest.slice(0, Math.max(0, cap - keep.length)))
   .sort((a, b) => (b.id || 0) - (a.id || 0));
 }
 if (key === "news" || key === "worldnews") return arr.slice(0, cap);
 return arr.slice(-cap);
}

function sauvSanitize(value, caps, ancestors) {
 if (typeof value === "number") {
  if (!Number.isFinite(value)) return 0;
  if (!Number.isInteger(value) && Math.abs(value) < 1e9) {
   return Math.round(value * 10000) / 10000;
  }
  return value;
 }
 if (typeof value === "string") {
  return value.length > 1200 ? value.slice(0, 1200) : value;
 }
 if (!value || typeof value !== "object") return value;
 if (ancestors.has(value)) return null; /* cycle : cassé proprement */
 ancestors.add(value);
 if (Array.isArray(value)) {
  for (let i = 0; i < value.length; i++) {
   value[i] = sauvSanitize(value[i], caps, ancestors);
  }
 } else {
  for (const key of Object.keys(value)) {
   let v = value[key];
   if (Array.isArray(v)) {
    v = sauvTrimArray(key.toLowerCase(), v, caps);
    value[key] = v;
   }
   value[key] = sauvSanitize(v, caps, ancestors);
  }
 }
 ancestors.delete(value);
 return value;
}

function sauvFreeSpace() {
 /* Libérer les copies qui doublent le quota : secours et clés
    héritées. La sauvegarde principale, elle, n'est jamais
    supprimée avant une écriture réussie. */
 try { localStorage.removeItem(WORLD_BACKUP); } catch (e) {}
 try { localStorage.removeItem("dominia_before_import"); } catch (e) {}
 if (typeof KEY !== "undefined") {
  try { localStorage.removeItem(KEY); } catch (e) {}
 }
}

function sauvDirectWrite() {
 const current = JSON.stringify(g);
 sauvLastSize = current.length;
 localStorage.setItem(WORLD_SAVE, current);
 if (localStorage.getItem(WORLD_SAVE) !== current) {
  throw new Error("Écriture incomplète");
 }
 saveWarning = false;
 sauvLastError = null;
 return true;
}

const sauvPrevSave = save;
save = function () {
 if (!g) return false;
 try {
  sauvSanitize(g, SAUV_TRIM, new Set());
 } catch (e) { /* l'assainissement ne bloque jamais le jeu */ }
 try {
  sauvLastSize = JSON.stringify(g).length;
 } catch (e) {
  sauvLastSize = Infinity;
 }
 if (sauvLastSize > SAUV_BIG_CHARS) sauvFreeSpace();
 let ok = false;
 try { ok = sauvPrevSave() !== false && !saveWarning; }
 catch (e) { ok = false; sauvLastError = e; }
 if (ok) {
  sauvLastError = null;
  if (!sauvCleanedLegacy) {
   sauvCleanedLegacy = true;
   try { localStorage.removeItem("dominia_before_import"); }
   catch (e) {}
  }
  return true;
 }
 /* Échec : élagage fort, libération des copies, nouvel essai. */
 try {
  sauvSanitize(g, SAUV_TRIM_HARD, new Set());
  sauvFreeSpace();
  ok = sauvPrevSave() !== false && !saveWarning;
 } catch (e) { ok = false; sauvLastError = e; }
 if (ok) { sauvLastError = null; return true; }
 /* Dernier recours : écriture directe vérifiée, pour ne jamais
    perdre la partie à cause d'une validation trop stricte. */
 try {
  return sauvDirectWrite();
 } catch (e) {
  sauvLastError = e;
 }
 try {
  sauvSanitize(g, SAUV_TRIM_HARD, new Set());
  sauvFreeSpace();
  return sauvDirectWrite();
 } catch (e) {
  sauvLastError = e;
 }
 /* Tout a échoué : bandeau justifié, cause claire, pas de boucle. */
 saveWarning = true;
 const quota = sauvLastError &&
  /quota|exceeded|storage/i.test(
   String(sauvLastError.name || "") + " " +
   String(sauvLastError.message || ""));
 if (Date.now() - sauvLastNotifyAt > 60000) {
  sauvLastNotifyAt = Date.now();
  notify(quota
   ? "Stockage du navigateur plein : exporte ta partie " +
     "depuis les Paramètres, puis libère de l'espace."
   : "Impossible de sauvegarder localement. " +
     "Exporte ta partie depuis les Paramètres.", true);
 }
 return false;
};

window.sauvSaveSize = function () { return sauvLastSize; };
window.sauvLastSaveError = function () {
 return sauvLastError
  ? String(sauvLastError.name || "") + ": " +
    String(sauvLastError.message || sauvLastError)
  : null;
};
