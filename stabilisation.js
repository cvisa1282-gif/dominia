"use strict";

/*
 DOMINIA STABILISATION — 2026-12-25, retours urgents de Samuel
 sur le Pack 1 en ligne, corrigés dans la livraison Pack 2 :
 « badge 99+ partout, non lues qui grimpent chaque seconde,
 notifications en flood, argent qui saute, page qui clignote à
 chaque seconde, options trop saturées, je ne veux pas que le
 jeu rame ou se plante. Il doit y avoir une IA qui gère le
 centre sans moi. »

 CAUSE DU FLOOD : le centre (pack1) transformait CHAQUE ligne du
 journal central log() en notification non lue. Tous les systèmes
 (ville, économie, société, puissance, IA, entreprises…) écrivent
 dans ce journal chaque jour de jeu, et 1 jour = 1 seconde réelle :
 des dizaines de micro-événements par minute, badge 99+ permanent.

 CORRECTIONS, sans rien supprimer :
 1. IA SECRÉTAIRE DU CENTRE : elle intercepte tout ce qui arrive
    au centre, trie par importance, regroupe les micro-événements
    par domaine et par jour dans un résumé clair (quotidien +
    hebdomadaire), prend seule les décisions mineures selon des
    règles réglables par Samuel (mode, seuil en argent,
    autorisations par domaine — assistant guidé une étape à la
    fois), et ne remonte que les vraies urgences et les décisions
    importantes, en petit nombre. Badge réaliste : seules les
    urgences non lues et les décisions attendues comptent.
    Journal de ses décisions, consultable et annulable
    (remboursement) quand c'est possible. L'ancien stock de
    notifications non lues est nettoyé et résumé à la première
    ouverture, sans perdre urgences ni décisions en attente.
 2. ANTI-FLOOD : quelques notifications utiles par jour de jeu ;
    le reste vit dans le résumé de la secrétaire. Tous les
    systèmes (pack 2 compris) passent par elle.
 3. STABILITÉ DE L'ARGENT : registre quotidien de trésorerie —
    chaque variation importante a sa cause lisible (événements du
    jour regroupés) dans le résumé du centre.
 4. ZÉRO CLIGNOTEMENT : rendu différentiel. Le nouvel écran est
    construit puis fusionné dans l'ancien DOM, nœud par nœud, de
    façon synchrone (aucune peinture intermédiaire) : les nœuds
    inchangés gardent leur identité — pas de flash, scroll et
    cartes ouvertes préservés, canvas/images non rechargés, taps
    pendant les ticks fiables à la racine. Compteur de jours et
    chiffres toujours à jour.
 5. RÉORGANISATION sans suppression : essentiel d'abord (2 blocs
    visibles par écran), tout le détail en cartes repliées
    fermées, centre géré par la secrétaire comme porte d'entrée
    des décisions. Aucune action retirée (prouvé par audit).
 6. PERFORMANCE : plafonds sur résumés/journal/registre, chaque
    système protégé try/catch, une erreur ne plante ni le jeu ni
    la sauvegarde.
 État additif dans g.pack2.secretary. Noms préfixés « stab ».
*/

let stabWizard = null;
let stabCssDone = false;
let stabSeenToday = new Set();
let stabSeenDay = 0;
let stabLastCash = null;
let stabEscalatedDay = 0;
let stabEscalatedToday = 0;
let stabRenderStats = { reused: 0, replaced: 0, textUpdates: 0,
 renders: 0, lastMs: 0 };

const STAB_NEVER_AUTO = ["p2-bank-panic", "p2-crisis", "p2-currency",
 "p2-sell-sub", "debat", "crise"];
const STAB_IMPORTANT_RE = /🚨|⚠️|crise|faillite|grève|panique|scandale|embargo|effondr|attaque|guerre|incendie|épidémie|révolte|coup d'état|black-out|pénurie|saisie|rappel qualité|démissionne de la direction/i;
const STAB_DOMAIN_LABELS = {
 ia: "🤖 Mes IA", gouvernement: "🏛️ Gouvernement",
 entreprise: "🏢 Entreprises", ville: "🏙️ Ville",
 monde: "🌍 Monde", espace: "🚀 Espace",
 missions: "🎯 Missions", vie: "👤 Ma vie"
};

function stabDay() { return (g && g.day) || 1; }
function stabNum(n, fb) { return Number.isFinite(n) ? n : (fb || 0); }

function stabFresh() {
 return {
  cleaned: false,
  rules: { mode: "equilibre", threshold: 150000,
   autoDomains: { ia: true, gouvernement: false, entreprise: true,
    ville: true, monde: false, espace: false, missions: true,
    vie: true } },
  digest: [], journal: [], summaries: [], ledger: [],
  nextJournalId: 1, lastSummaryDay: 0, lastWeeklyDay: 0,
  stats: { filtered: 0, grouped: 0, autoDecided: 0,
   escalated: 0, cleanedBacklog: 0 }
 };
}
function stabEnsure() {
 if (!g) return null;
 const P = (typeof p2Ensure === "function") ? p2Ensure() : null;
 if (!P) return null;
 if (!P.secretary || typeof P.secretary !== "object" ||
     Array.isArray(P.secretary)) {
  P.secretary = stabFresh();
 }
 const S = P.secretary;
 const fresh = stabFresh();
 for (const k of Object.keys(fresh)) {
  if (S[k] === undefined) S[k] = fresh[k];
 }
 for (const k of ["digest", "journal", "summaries", "ledger"]) {
  if (!Array.isArray(S[k])) S[k] = [];
 }
 if (!S.rules || typeof S.rules !== "object") S.rules = fresh.rules;
 if (!S.rules.autoDomains || typeof S.rules.autoDomains !== "object") {
  S.rules.autoDomains = fresh.rules.autoDomains;
 }
 if (!Number.isFinite(S.rules.threshold)) S.rules.threshold = 150000;
 if (!S.stats || typeof S.stats !== "object") S.stats = fresh.stats;
 for (const k of Object.keys(fresh.stats)) {
  if (!Number.isFinite(S.stats[k])) S.stats[k] = 0;
 }
 if (!S.cleaned) stabCleanBacklog(S);
 return S;
}

/* Nettoyage unique de l'ancien flood : les micro-notifications
   non lues sont regroupées et marquées lues ; urgences et
   décisions en attente sont intégralement préservées. */
function stabCleanBacklog(S) {
 S.cleaned = true;
 if (!g.pack1 || !Array.isArray(g.pack1.notifs)) return;
 let cleaned = 0;
 for (const n of g.pack1.notifs) {
  const pending = n.action && n.action.status === "pending";
  if (!n.read && !n.urgent && !pending) {
   n.read = true;
   cleaned++;
   stabDigestAdd(S, n.domain, n.text, n.day);
  }
 }
 S.stats.cleanedBacklog = cleaned;
 S.stats.filtered += cleaned;
}

function stabParseMoney(text) {
 const m = String(text).replace(/[\u202f\u00a0]/g, " ")
  .match(/([0-9][0-9 ]{2,})\s*F\b/);
 if (!m) return 0;
 const n = Number(m[1].replace(/ /g, ""));
 return Number.isFinite(n) ? n : 0;
}
function stabDigestAdd(S, domain, text, day) {
 const d = day || stabDay();
 let bucket = S.digest.find(b => b.day === d && b.domain === domain);
 if (!bucket) {
  bucket = { day: d, domain, count: 0, examples: [], money: 0 };
  S.digest.unshift(bucket);
 }
 bucket.count++;
 bucket.money += stabParseMoney(text);
 const short = String(text).slice(0, 160);
 if (bucket.examples.length < 3 &&
     !bucket.examples.includes(short)) {
  bucket.examples.push(short);
 }
 S.digest = S.digest.slice(0, 80);
 S.stats.grouped++;
}
function stabImportance(domain, text, opts) {
 const S = stabEnsure();
 const cost = opts && opts.action && opts.action.payload
  ? Math.abs(stabNum(opts.action.payload.cost)) : 0;
 const money = Math.max(cost, stabParseMoney(text));
 if (opts && opts.urgent) return "urgent";
 if (STAB_IMPORTANT_RE.test(String(text))) return "important";
 if (money >= Math.max(500000, S.rules.threshold * 3)) {
  return "important";
 }
 if (opts && opts.action) return "decision";
 return "mineur";
}
function stabCanAuto(domain, action) {
 const S = stabEnsure();
 if (!action || STAB_NEVER_AUTO.includes(action.kind)) return false;
 if (!S.rules.autoDomains[domain]) return false;
 const cost = Math.abs(stabNum(
  action.payload && action.payload.cost));
 if (S.rules.mode === "prudent") return cost <= 50000;
 if (S.rules.mode === "autonome") {
  return cost <= Math.max(S.rules.threshold, 500000);
 }
 return cost <= S.rules.threshold;
}

/* ---------- Interception du centre : la secrétaire trie ---------- */

const stabPrevNotify = (typeof p1Notify === "function") ? p1Notify : null;
const stabPrevUnread = (typeof p1Unread === "function") ? p1Unread : null;

if (stabPrevNotify) {
 p1Notify = function (domain, text, opts) {
  opts = opts || {};
  if (!g) return stabPrevNotify(domain, text, opts);
  let S = null;
  try { S = stabEnsure(); } catch (e) { /* repli ci-dessous */ }
  if (!S) return stabPrevNotify(domain, text, opts);
  /* Anti-doublon strict le même jour (log + notification directe). */
  const day = stabDay();
  if (stabSeenDay !== day) {
   stabSeenDay = day;
   stabSeenToday = new Set();
  }
  const key = domain + "|" + String(text).slice(0, 300);
  if (stabSeenToday.has(key) && !opts.action) {
   stabDigestAdd(S, domain, text, day);
   return null;
  }
  stabSeenToday.add(key);
  if (stabSeenToday.size > 600) {
   stabSeenToday = new Set([...stabSeenToday].slice(-300));
  }
  const level = stabImportance(domain, text, opts);
  /* Décision mineure autorisée : la secrétaire tranche seule,
     journalise, et Samuel n'est pas dérangé. */
  if (opts.action && level !== "urgent" && level !== "important" &&
      stabCanAuto(domain, opts.action)) {
   const notif = stabPrevNotify(domain, text, opts);
   let result = "Décision prise par la secrétaire.";
   try {
    if (String(opts.action.kind).startsWith("p2-") &&
        typeof p2ExecuteAction === "function") {
     result = p2ExecuteAction(opts.action, true);
    } else if (typeof p1ExecuteAction === "function") {
     result = p1ExecuteAction(opts.action, true);
    }
   } catch (e) { result = "Échec, remonté à Samuel."; }
   const failed = /insuffisante|Échec/.test(result);
   if (notif && !failed) {
    notif.read = true;
    if (notif.action) {
     notif.action.status = "done";
     notif.action.bySecretary = true;
    }
   }
   S.journal.unshift({
    id: S.nextJournalId++, day, domain,
    label: opts.action.label || String(text).slice(0, 120),
    result, cost: Math.abs(stabNum(
     opts.action.payload && opts.action.payload.cost)),
    kind: opts.action.kind, undone: false, failed });
   S.journal = S.journal.slice(0, 100);
   S.stats.autoDecided++;
   if (failed) S.stats.escalated++;
   return notif;
  }
  /* Urgences, décisions importantes, décisions à valider :
     elles remontent à Samuel, en petit nombre. */
  if (level === "urgent" || level === "important" || opts.action) {
   /* Plafond quotidien de remontées sans décision : au-delà de
      3 par jour, même les « importants » sont regroupés dans le
      résumé. Les décisions à valider et les vraies catastrophes
      (panique, faillite, grève, embargo) passent toujours. */
   if (stabEscalatedDay !== day) {
    stabEscalatedDay = day;
    stabEscalatedToday = 0;
   }
   const catastrophe = /panique|faillite|grève|embargo|effondrement|coup d'état/i
    .test(String(text));
   if (!opts.action && !catastrophe && stabEscalatedToday >= 3) {
    S.stats.filtered++;
    stabDigestAdd(S, domain, text, day);
    return null;
   }
   stabEscalatedToday++;
   S.stats.escalated++;
   return stabPrevNotify(domain, text, opts);
  }
  /* Micro-événement : résumé seulement, aucun badge, aucun flood. */
  S.stats.filtered++;
  stabDigestAdd(S, domain, text, day);
  return null;
 };
}

/* Badge réaliste : urgences non lues + décisions attendues. */
if (stabPrevUnread) {
 p1Unread = function () {
  if (!g || !g.pack1 || !Array.isArray(g.pack1.notifs)) return 0;
  return g.pack1.notifs.filter(n =>
   (n.urgent && !n.read) ||
   (n.action && n.action.status === "pending")).length;
 };
 window.p1Unread = p1Unread;
}
/* Centre plus lisible : 12 entrées à la fois, pas 30. */
try { if (typeof p1ShowCount !== "undefined") p1ShowCount = 12; }
catch (e) { /* idem */ }

/* ---------- Résumés + registre d'argent ---------- */

function stabSummaryText(S, fromDay, toDay) {
 const buckets = S.digest.filter(b =>
  b.day >= fromDay && b.day <= toDay);
 const total = buckets.reduce((s, b) => s + b.count, 0);
 const byDomain = {};
 for (const b of buckets) {
  byDomain[b.domain] = (byDomain[b.domain] || 0) + b.count;
 }
 const parts = Object.entries(byDomain)
  .sort((a, b) => b[1] - a[1])
  .map(([d, n]) => (STAB_DOMAIN_LABELS[d] || d) + " : " + n);
 const auto = S.journal.filter(j =>
  j.day >= fromDay && j.day <= toDay && !j.failed).length;
 const ledger = S.ledger.filter(l =>
  l.day >= fromDay && l.day <= toDay);
 const cashDelta = ledger.reduce((s, l) => s + l.delta, 0);
 const pending = (g.pack1 && Array.isArray(g.pack1.notifs))
  ? g.pack1.notifs.filter(n => n.action &&
     n.action.status === "pending").length : 0;
 return { total, parts, auto, cashDelta, pending,
  examples: buckets.flatMap(b => b.examples).slice(0, 5) };
}

/* Plafond DUR de décisions en attente (12 h 39) : Samuel ne doit
   jamais voir 30 décisions. Au-delà de 8, la secrétaire tranche
   les mineures auto-autorisées et fait expirer les plus anciennes
   restantes, avec journal et résumé. Les 8 plus récentes/importantes
   restent pour Samuel. */
const STAB_PENDING_MAX = 8;
function stabCapPending(S, day) {
 if (!g.pack1 || !Array.isArray(g.pack1.notifs)) return 0;
 let pendings = g.pack1.notifs.filter(n => n.action &&
  n.action.status === "pending");
 let handled = 0;
 /* Plus anciennes d'abord (notifs stockées récentes en tête). */
 for (const n of [...pendings].reverse()) {
  if (pendings.length <= STAB_PENDING_MAX) break;
  let result = null, expired = false;
  if (stabCanAuto(n.domain, n.action)) {
   try {
    result = String(n.action.kind).startsWith("p2-")
     ? p2ExecuteAction(n.action, true)
     : p1ExecuteAction(n.action, true);
    if (/insuffisante|Échec/.test(result)) result = null;
   } catch (e) { result = null; }
  }
  if (!result) {
   expired = true;
   result = "Décision périmée regroupée par la secrétaire " +
    "(trop de décisions en attente) : sans effet, " +
    "Samuel n'a rien perdu.";
  }
  n.action.status = expired ? "expired" : "done";
  n.action.bySecretary = true;
  n.read = true;
  S.journal.unshift({ id: S.nextJournalId++, day,
   domain: n.domain, label: n.action.label || String(n.text).slice(0, 120),
   result, cost: expired ? 0 : Math.abs(stabNum(
    n.action.payload && n.action.payload.cost)),
   kind: n.action.kind, undone: false, failed: false, expired });
  stabDigestAdd(S, n.domain,
   (expired ? "Décision périmée regroupée : " :
    "Décision tranchée par la secrétaire : ") + n.text, day);
  S.stats.autoDecided++;
  pendings = pendings.filter(x => x !== n);
  handled++;
 }
 S.journal = S.journal.slice(0, 100);
 /* Urgences non lues : même plafond, regroupées au-delà de 8. */
 const urgents = g.pack1.notifs.filter(n =>
  n.urgent && !n.read && !(n.action && n.action.status === "pending"));
 for (const n of [...urgents].reverse()) {
  if (g.pack1.notifs.filter(x => x.urgent && !x.read &&
      !(x.action && x.action.status === "pending")).length <= 8) break;
  n.read = true;
  stabDigestAdd(S, n.domain, "Urgence regroupée : " + n.text, day);
  handled++;
 }
 return handled;
}

function stabDaily() {
 if (!g) return;
 const S = stabEnsure();
 const day = stabDay();
 /* Registre de trésorerie : la variation du jour et ses causes
    lisibles (événements regroupés + décisions). */
 if (stabLastCash !== null && Number.isFinite(g.cash)) {
  const delta = Math.round(g.cash - stabLastCash);
  const buckets = S.digest.filter(b => b.day === day - 1 ||
   b.day === day);
  const causes = buckets.flatMap(b => b.examples).slice(0, 3);
  /* Correctif urgent « chiffres qui sautent » : une grosse
     variation a toujours une cause lisible dans le registre,
     même quand elle vient du bilan hebdomadaire (ventes,
     salaires, charges) plutôt que d'un événement. */
  if (Math.abs(delta) >= 50000 && !causes.length) {
   causes.push((day - 1) % 7 === 0
    ? "Bilan hebdomadaire : ventes, salaires et charges de " +
      "tes entreprises (détail dans Finances et Économie)."
    : "Revenus et charges du jour de tes entreprises et " +
      "systèmes (détail dans Finances et Économie).");
  }
  S.ledger.unshift({ day, delta, cash: Math.round(g.cash),
   causes });
  S.ledger = S.ledger.slice(0, 45);
 }
 stabLastCash = g.cash;
 /* Résumé hebdomadaire : UNE notification par semaine, pas de
    badge (non urgente), le détail reste dans la carte secrétaire. */
 if (day - S.lastWeeklyDay >= 7 && day > 7) {
  S.lastWeeklyDay = day;
  const sum = stabSummaryText(S, day - 7, day);
  const text = "🗂️ Résumé de ta secrétaire (7 jours) : " + sum.total +
   " micro-événement(s) regroupés (" + sum.parts.join(" · ") +
   "), " + sum.auto + " décision(s) mineure(s) prise(s) sans toi, " +
   "trésorerie " + (sum.cashDelta >= 0 ? "+" : "") +
   money(sum.cashDelta) + " sur la semaine, " + sum.pending +
   " décision(s) importante(s) t'attendent au centre.";
  S.summaries.unshift({ day, text });
  S.summaries = S.summaries.slice(0, 30);
  if (stabPrevNotify) {
   const n = stabPrevNotify("vie", text, { page: "centre" });
   if (n) n.read = false;
  }
 }
 S.lastSummaryDay = day;
 /* Hygiène du badge : les urgences non lues de plus de 10 jours
    sont regroupées dans le résumé et marquées lues ; les
    décisions en attente trop nombreuses sont tranchées par la
    secrétaire quand elles sont mineures. Le badge reste petit. */
 try {
  if (g.pack1 && Array.isArray(g.pack1.notifs)) {
   for (const n of g.pack1.notifs) {
    const pending = n.action && n.action.status === "pending";
    if (n.urgent && !n.read && !pending && day - n.day > 10) {
     n.read = true;
     stabDigestAdd(S, n.domain,
      "Urgence ancienne regroupée : " + n.text, day);
    }
   }
   stabCapPending(S, day);
  }
 } catch (e) { /* jamais bloquer le jeu */ }
}
function stabUndoJournal(id) {
 const S = stabEnsure();
 const entry = S.journal.find(j => j.id === id);
 if (!entry || entry.undone || entry.failed) return;
 entry.undone = true;
 if (entry.cost > 0) {
  g.cash += entry.cost;
  notify("Décision annulée : " + money(entry.cost) + " remboursés.");
 } else {
  notify("Décision marquée annulée (aucun coût à rembourser).");
 }
 save(); render();
}

/* ---------- Règles de la secrétaire (assistant guidé) ---------- */

function stabWizardStart() {
 stabWizard = { step: 0, data: {} };
 render();
}
function stabWizardCancel() { stabWizard = null; render(); }
function stabWizardBack() {
 if (stabWizard && stabWizard.step > 0) stabWizard.step--;
 render();
}
function stabWizardChoose(field, value) {
 if (!stabWizard) return;
 stabWizard.data[field] = value;
 stabWizard.step++;
 render();
}
function stabWizardToggleDomain(domain) {
 const S = stabEnsure();
 S.rules.autoDomains[domain] = !S.rules.autoDomains[domain];
 save(); render();
}
function stabWizardFinish() {
 if (!stabWizard) return;
 const S = stabEnsure();
 if (stabWizard.data.mode) S.rules.mode = stabWizard.data.mode;
 if (stabWizard.data.threshold) {
  S.rules.threshold = Number(stabWizard.data.threshold);
 }
 stabWizard = null;
 if (stabPrevNotify) {
  const n = stabPrevNotify("vie",
   "🗂️ Règles de ta secrétaire mises à jour : mode " + S.rules.mode +
   ", elle décide seule jusqu'à " + money(S.rules.threshold) +
   " dans les domaines autorisés, et ne te remonte que les" +
   " urgences et les grosses décisions.", { page: "centre" });
  if (n) n.read = true;
 }
 save(); render();
 notify("Règles de la secrétaire enregistrées.");
}
function stabWizardHtml() {
 if (!stabWizard) return "";
 const S = stabEnsure();
 const step = stabWizard.step;
 const head = `<div class="p2-wiz"><div class="p2-step">Assistant guidé — ` +
  `règles de la secrétaire · étape ${step + 1} sur 4 (une question à la fois)</div>`;
 const foot = `<div class="row" style="margin-top:10px">
  ${step > 0 ? `<button class="secondary" onclick="stabWizardBack()">← Retour</button>` : ""}
  <button class="secondary" onclick="stabWizardCancel()">Annuler</button></div></div>`;
 if (step === 0) {
  return head + `<h3>Quel niveau d'autonomie pour ta secrétaire ?</h3>
   <div class="p2-choices">
   <button onclick="stabWizardChoose('mode','prudent')">🛡️ Prudent<small>Elle ne décide seule que les toutes petites choses (≤ ${money(50000)}), le reste te remonte.</small></button>
   <button onclick="stabWizardChoose('mode','equilibre')">⚖️ Équilibré<small>Décisions mineures seule, grosses décisions et urgences pour toi. Recommandé.</small></button>
   <button onclick="stabWizardChoose('mode','autonome')">🚀 Autonome<small>Elle gère presque tout, tu ne vois que les urgences et les très grosses décisions.</small></button>
   </div>` + foot;
 }
 if (step === 1) {
  return head + `<h3>Jusqu'à quel montant peut-elle décider seule ?</h3>
   <div class="p2-choices">
   ${[50000, 150000, 400000, 1000000].map(v =>
    `<button onclick="stabWizardChoose('threshold',${v})">${money(v)}<small>Au-delà, la décision te remonte au centre.</small></button>`).join("")}
   </div>` + foot;
 }
 if (step === 2) {
  return head + `<h3>Dans quels domaines peut-elle décider seule ?</h3>
   <p class="muted">Touche pour autoriser ou interdire, puis continue.</p>
   <div class="p2-choices">
   ${Object.entries(STAB_DOMAIN_LABELS).map(([id, label]) =>
    `<button onclick="stabWizardToggleDomain('${id}')">${S.rules.autoDomains[id] ? "✅" : "🚫"} ${label}<small>${S.rules.autoDomains[id] ? "Elle décide seule les mineures" : "Tout te remonte"}</small></button>`).join("")}
   </div>
   <div class="row"><button onclick="stabWizardChoose('domains','ok')">Continuer →</button></div>` + foot;
 }
 return head + `<h3>Résumé des règles</h3>
  <p>Mode : <b>${esc(stabWizard.data.mode || S.rules.mode)}</b> ·
  seuil : <b>${money(stabWizard.data.threshold || S.rules.threshold)}</b><br>
  Domaines autorisés : <b>${Object.entries(S.rules.autoDomains)
   .filter(([, v]) => v).map(([k]) => STAB_DOMAIN_LABELS[k]).join(", ") || "aucun"}</b><br>
  <small class="muted">Les urgences, paniques bancaires, crises et
  très grosses décisions te remontent toujours, quel que soit le mode.</small></p>
  <div class="row"><button onclick="stabWizardFinish()">✅ Enregistrer</button></div>` + foot;
}

/* ---------- Carte secrétaire (porte d'entrée du centre) ---------- */

function stabInjectCss() {
 if (stabCssDone) return;
 stabCssDone = true;
 const style = document.createElement("style");
 style.id = "stabCss";
 style.textContent = `
  .stab-card{border:1px solid #2b6b5c}
  .content>.card,.content>.grid,.content>.hero{margin-bottom:12px}
  .content h1{margin:2px 0 6px}
 `;
 document.head.appendChild(style);
}
function stabSecretaryHtml() {
 const S = stabEnsure();
 const day = stabDay();
 const today = stabSummaryText(S, day, day);
 const week = stabSummaryText(S, Math.max(1, day - 6), day);
 const lastLedger = S.ledger[0];
 return `<div class="card stab-card">
  <h2>🗂️ Ta secrétaire gère le centre sans toi</h2>
  <p class="muted">Elle trie, regroupe et résume tout. Tu ne vois que
  les urgences et les décisions importantes. Mode
  <b>${esc(S.rules.mode)}</b> · décide seule jusqu'à
  <b>${money(S.rules.threshold)}</b> dans les domaines autorisés.</p>
  <div class="grid">
   ${block("Décisions pour toi", week.pending, "Importantes seulement", week.pending ? "gold" : "green")}
   ${block("Regroupés pour toi", S.stats.grouped, "Micro-événements résumés au total, compteur stable", "blue")}
   ${block("Décidées sans toi (7 j)", week.auto, "Journal ci-dessous", "green")}
   ${block("Trésorerie (7 j)", (week.cashDelta >= 0 ? "+" : "") + money(week.cashDelta), "Causes dans le résumé", week.cashDelta >= 0 ? "green" : "red")}
  </div>
  <p><b>Résumé des 7 derniers jours :</b> ${week.total} micro-événement(s)
  regroupés${week.parts.length ? " (" + week.parts.join(" · ") + ")" : ""}.
  ${lastLedger ? "Trésorerie : " + (lastLedger.delta >= 0 ? "+" : "") +
   money(lastLedger.delta) + " sur le dernier jour" +
   (lastLedger.causes.length ? ", causes journalisées : " +
    lastLedger.causes.map(c => "« " + esc(c.slice(0, 90)) + " »").join(" ; ") : "") + "." : ""}</p>
  ${week.examples.length ? `<p class="muted">Exemples regroupés cette semaine :<br>
   ${week.examples.map(e => "· " + esc(e)).join("<br>")}</p>` : ""}
  ${stabWizard ? stabWizardHtml()
   : `<div class="row"><button onclick="stabWizardStart()">⚙️ Régler ma secrétaire — assistant guidé</button></div>`}
  ${S.journal.length ? `<details class="desat-fold" data-p2-key="stab-journal">
   <summary onclick="p2ToggleFold(this)">📒 Journal de la secrétaire (${S.journal.length} décisions, annulables)</summary>
   <div class="desat-fold-body">
   ${S.journal.slice(0, 15).map(j => `<div class="item">
    <b>Jour ${j.day}</b> · ${esc(j.label)}
    <div><small>${esc(j.result)}${j.cost ? " · coût " + money(j.cost) : ""}${j.undone ? " · ↩️ annulée" : ""}</small></div>
    ${!j.undone && !j.failed ? `<div class="row"><button class="secondary" onclick="stabUndoJournal(${j.id})">↩️ Annuler${j.cost ? " (rembourser " + money(j.cost) + ")" : ""}</button></div>` : ""}
   </div>`).join("")}
   </div></details>` : ""}
  ${S.ledger.length ? `<details class="desat-fold" data-p2-key="stab-ledger">
   <summary onclick="p2ToggleFold(this)">💰 Registre de trésorerie (causes des variations)</summary>
   <div class="desat-fold-body">
   ${S.ledger.slice(0, 10).map(l => `<div class="item"><b>Jour ${l.day}</b> :
    ${l.delta >= 0 ? "+" : ""}${money(l.delta)} → ${money(l.cash)}
    ${l.causes.length ? `<div><small class="muted">${l.causes.map(c => esc(c.slice(0, 110))).join("<br>")}</small></div>` : ""}
   </div>`).join("")}
   </div></details>` : ""}
  <p class="muted">Depuis l'installation : ${S.stats.filtered}
  micro-notifications regroupées au lieu de te noyer,
  ${S.stats.autoDecided} décisions mineures prises sans toi,
  ${S.stats.escalated} remontées importantes.</p>
 </div>`;
}

/* ---------- Rendu différentiel : zéro clignotement ----------
   Le nouvel écran est construit par la chaîne de rendu existante,
   puis fusionné dans l'ancien DOM nœud par nœud, dans la même
   tâche synchrone : le navigateur ne peint jamais l'état
   intermédiaire. Les nœuds inchangés gardent leur identité. */

function stabMorphAttrs(oldEl, newEl) {
 const oldAttrs = oldEl.attributes;
 const newAttrs = newEl.attributes;
 for (let i = oldAttrs.length - 1; i >= 0; i--) {
  const name = oldAttrs[i].name;
  if (name === "open" && oldEl.tagName === "DETAILS") continue;
  if (!newEl.hasAttribute(name)) oldEl.removeAttribute(name);
 }
 for (let i = 0; i < newAttrs.length; i++) {
  const { name, value } = newAttrs[i];
  if (name === "open" && oldEl.tagName === "DETAILS") continue;
  if (oldEl.getAttribute(name) !== value) {
   oldEl.setAttribute(name, value);
  }
 }
}
function stabMorph(oldNode, newNode, stats) {
 if (oldNode.nodeType !== newNode.nodeType ||
     oldNode.nodeName !== newNode.nodeName) {
  stats.replaced++;
  return newNode;
 }
 if (oldNode.nodeType === 3) {
  if (oldNode.nodeValue !== newNode.nodeValue) {
   oldNode.nodeValue = newNode.nodeValue;
   stats.textUpdates++;
  }
  stats.reused++;
  return oldNode;
 }
 if (oldNode.nodeType !== 1) { stats.reused++; return oldNode; }
 const tag = oldNode.tagName;
 /* Sécurité tactile : un bouton dont l'ACTION change entre deux
    rendus est remplacé, jamais muté sous le doigt de Samuel
    (sinon le tap exécuterait la nouvelle action). Le sauvetage
    de tap d'onglets.js rejoue alors le bon bouton. */
 if ((tag === "BUTTON" || tag === "SUMMARY" || tag === "A") &&
     oldNode.getAttribute("onclick") !==
      newNode.getAttribute("onclick")) {
  stats.replaced++;
  return newNode;
 }
 /* Canvas, images, vidéos : jamais rechargés ni réinitialisés. */
 if (tag === "CANVAS" || tag === "IMG" || tag === "VIDEO") {
  stabMorphAttrs(oldNode, newNode);
  stats.reused++;
  return oldNode;
 }
 stabMorphAttrs(oldNode, newNode);
 /* Champ en cours de saisie : valeur et curseur préservés. */
 const isField = tag === "INPUT" || tag === "TEXTAREA" ||
  tag === "SELECT";
 if (isField && document.activeElement === oldNode) {
  stats.reused++;
  return oldNode;
 }
 if (isField && oldNode.value !== newNode.value &&
     document.activeElement !== oldNode) {
  try { oldNode.value = newNode.value; } catch (e) { /* idem */ }
 }
 const oldChildren = [...oldNode.childNodes];
 const newChildren = [...newNode.childNodes];
 const max = Math.max(oldChildren.length, newChildren.length);
 for (let i = 0; i < max; i++) {
  const oldChild = oldChildren[i];
  const newChild = newChildren[i];
  if (!oldChild && newChild) {
   oldNode.appendChild(newChild);
   stats.replaced++;
  } else if (oldChild && !newChild) {
   oldNode.removeChild(oldChild);
   stats.replaced++;
  } else if (oldChild && newChild) {
   const morphed = stabMorph(oldChild, newChild, stats);
   if (morphed !== oldChild) {
    oldNode.replaceChild(morphed, oldChild);
   }
  }
 }
 stats.reused++;
 return oldNode;
}

/* ---------- Réorganisation : essentiel d'abord ----------
   Après désaturation (3 blocs visibles), on ne garde que 2 blocs
   visibles par écran ; le reste passe en cartes repliées fermées
   avec titre clair. Rien n'est supprimé : chaque action reste
   accessible en une touche, état ouvert préservé (etat.js). */
function stabReorganize() {
 const content = document.querySelector(".content");
 if (!content) return;
 const keep = page === "home" ? 3 : 2;
 const blocks = [...content.querySelectorAll(
  ":scope > .card, :scope > .grid, :scope > .hero")];
 let visible = 0;
 for (const block of blocks) {
  if (block.classList.contains("rea-wizard-entry") ||
      block.classList.contains("stab-card") ||
      block.querySelector(".p2-wiz, .p1-wiz, canvas")) {
   visible++;
   continue;
  }
  visible++;
  if (visible <= keep) continue;
  const h = block.querySelector("h2,h3");
  const title = h ? h.textContent.trim().replace(/\s+/g, " ")
   .slice(0, 70) : "Voir plus de détails";
  const details = document.createElement("details");
  details.className = "desat-fold";
  const summary = document.createElement("summary");
  summary.textContent = title;
  summary.setAttribute("onclick", "etatFoldToggle(this)");
  const body = document.createElement("div");
  body.className = "desat-fold-body";
  block.parentNode.insertBefore(details, block);
  body.appendChild(block);
  details.appendChild(summary);
  details.appendChild(body);
 }
 if (typeof etatRestore === "function") {
  try { etatRestore(); } catch (e) { /* idem */ }
 }
}

/* ---------- Intégration ---------- */

const stabPrevRender = render;
const stabPrevTechSimulateDay = techSimulateDay;
const stabPrevNewGame = newGame;

techSimulateDay = function () {
 stabPrevTechSimulateDay();
 try { stabDaily(); } catch (e) { /* jamais bloquer le jeu */ }
};

newGame = function () {
 stabPrevNewGame();
 if (g) {
  try {
   const S = stabEnsure();
   S.cleaned = true;
   stabLastCash = g.cash;
   stabSeenToday = new Set();
   stabWizard = null;
  } catch (e) { /* idem */ }
 }
};

render = function () {
 const started = (typeof performance !== "undefined" &&
  performance.now) ? performance.now() : Date.now();
 const app = document.getElementById("app");
 const oldChildren = app ? [...app.childNodes] : null;
 const scrollY = window.scrollY || 0;
 const pageBefore = (typeof page !== "undefined") ? page : null;
 /* Plafond décisions AVANT le rendu : le badge cloche affiché
    reflète déjà le plafond, jamais un ancien 30 figé. */
 try {
  if (g) {
   const S1 = stabEnsure();
   if (g.pack1 && Array.isArray(g.pack1.notifs) &&
       g.pack1.notifs.filter(n => n.action &&
        n.action.status === "pending").length > STAB_PENDING_MAX) {
    stabCapPending(S1, stabDay());
   }
  }
 } catch (e) { /* jamais bloquer le jeu */ }
 stabPrevRender();
 try {
  if (g) {
   const S0 = stabEnsure();
   /* Flood existant (ex. 30 décisions) nettoyé dès l'affichage,
      pas seulement au prochain jour. */
   if (g.pack1 && Array.isArray(g.pack1.notifs) &&
       g.pack1.notifs.filter(n => n.action &&
        n.action.status === "pending").length > STAB_PENDING_MAX) {
    stabCapPending(S0, stabDay());
   }
   stabInjectCss();
   /* Secrétaire en porte d'entrée du centre, avant la liste. */
   if (page === "centre") {
    const content = document.querySelector(".content");
    if (content && !content.querySelector(".stab-card")) {
     const holder = document.createElement("div");
     holder.innerHTML = stabSecretaryHtml();
     const card = holder.firstElementChild;
     const h1 = content.querySelector("h1");
     if (h1 && h1.nextSibling) {
      content.insertBefore(card, h1.nextSibling);
     } else if (content.firstChild) {
      content.insertBefore(card, content.firstChild);
     } else {
      content.appendChild(card);
     }
    }
   }
   stabReorganize();
  }
 } catch (e) { /* jamais bloquer le jeu */ }
 /* Fusion différentielle synchrone : aucun flash peint. */
 try {
  if (app && oldChildren && oldChildren.length &&
      app.childNodes.length) {
   const stats = { reused: 0, replaced: 0, textUpdates: 0 };
   const newChildren = [...app.childNodes];
   const max = Math.max(oldChildren.length, newChildren.length);
   const finalChildren = [];
   for (let i = 0; i < max; i++) {
    if (oldChildren[i] && newChildren[i]) {
     finalChildren.push(
      stabMorph(oldChildren[i], newChildren[i], stats));
    } else if (newChildren[i]) {
     finalChildren.push(newChildren[i]);
     stats.replaced++;
    }
   }
   app.replaceChildren(...finalChildren);
   stabRenderStats = Object.assign(stats, {
    renders: stabRenderStats.renders + 1,
    lastMs: Math.round(((typeof performance !== "undefined" &&
     performance.now) ? performance.now() : Date.now()) - started) });
   /* Scroll vertical de Samuel : JAMAIS annulé par un tick.
      Si la fusion a fait retomber la page en haut (hauteur
      transitoire, contenu variable), on restaure sa position
      au pixel près — sauf vraie navigation (page changée,
      retour en haut voulu par go()). */
   const pageAfter = (typeof page !== "undefined") ? page : null;
   if (scrollY > 0 && pageAfter === pageBefore &&
       Math.abs((window.scrollY || 0) - scrollY) > 2) {
    try { window.scrollTo(0, scrollY); } catch (e) { /* idem */ }
   }
  }
 } catch (e) { /* le nouvel écran reste affiché, sans crash */ }
};

window.stabWizardStart = stabWizardStart;
window.stabWizardCancel = stabWizardCancel;
window.stabWizardBack = stabWizardBack;
window.stabWizardChoose = stabWizardChoose;
window.stabWizardToggleDomain = stabWizardToggleDomain;
window.stabWizardFinish = stabWizardFinish;
window.stabUndoJournal = stabUndoJournal;
