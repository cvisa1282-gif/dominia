"use strict";

/*
 DOMINIA PACK APPROFONDI 4/5 — 2026-12-25, demande de Samuel.
 POLITIQUE 51,52,56,57,59,60 + DÉFENSE 61-66,68,69,70.
 51 partis qui naissent, campagnes, débats télévisés ·
 52 parlement qui vote ou bloque les lois ·
 56 justice indépendante qui peut juger les entreprises de
 Samuel · 57 services secrets, espionnage et contre-espionnage,
 avec des IA de sécurité (pack 1) que Samuel peut développer
 pour ça · 59 sommets internationaux, négociation en direct ·
 60 coups d'État possibles si mauvaise gouvernance.
 61 armée détaillée (soldats, moral, entraînement, équipement) ·
 62 industrie d'armement, ventes aux pays alliés ·
 63 cyberattaques contre les infrastructures et ripostes ·
 64 défense antiaérienne et bouclier antimissile ·
 65 forces spéciales, missions secrètes ·
 66 mercenaires et sociétés militaires privées ·
 68 réfugiés de guerre qui arrivent dans la ville ·
 69 reconstruction après guerre, dette, réparations ·
 70 course aux armements avec les rivaux.
 Tout vit chaque jour via le Moteur du Monde (techSimulateDay),
 rien n'est écrit d'avance : partis, programmes, débats, lois,
 procès, opérations, sommets, attaques et contrats sont générés
 selon le contexte (quartiers, presse, buzz, tensions, alliances,
 IA de sécurité, trésor, conflits) sans doublons (registre
 « seen »). Les systèmes interagissent : mauvaise gouvernance ->
 partis d'opposition -> parlement hostile -> risque de coup
 d'État ; tensions -> course aux armements -> cyberattaques,
 alertes aériennes, réfugiés, reconstruction et dette ; IA de
 sécurité -> contre-espionnage et défense cyber ; ventes d'armes
 -> trésor, mais presse et justice surveillent ; sommets ->
 accords qui font baisser tensions et course aux armements.
 Ton responsable : la guerre n'est jamais un objectif ni une
 gloire, seulement un coût humain et économique à éviter, et
 la reconstruction des familles passe avant tout.
 Décisions journalisées au centre (pack 1) via l'IA secrétaire
 (stabilisation) : le mineur part en résumé, seules les vraies
 décisions remontent, en petit nombre. Propositions (soutien de
 parti, contrats d'armement alliés, sociétés militaires privées,
 partenaires de reconstruction) stables 10 jours. Assistants
 guidés une étape à la fois. Affichage contextuel : 2 écrans
 (Politique et institutions dans Ville, Défense et sécurité
 dans Monde) + cartes repliées là où chaque système sert.
 Verrous discrets : commander l'armée, la défense aérienne, les
 forces spéciales et signer au nom du pays demandent la nation
 fondée ; le reste vit dès le premier jour dans le pays hôte.
 État additif g.pack4, migration douce, noms préfixés
 « p4 » / « P4 », extensions protégées try/catch.
*/

const P4_OFFER_CYCLE_DAYS = 10;
const P4_FIRST = ["Kossi", "Ama", "Yao", "Akou", "Komlan", "Esi",
 "Mensah", "Afi", "Koffi", "Adjoua", "Sena", "Mawuli", "Akossiwa",
 "Tété", "Abla", "Koku", "Dede", "Fofo", "Selom", "Eyram", "Kafui",
 "Nana", "Abalo", "Tchassama", "Padam", "Siméon", "Ruth", "Grâce",
 "Espoir", "Bénédicte", "Aristide", "Florence", "Dieudonné",
 "Patience", "Sika", "Gisèle", "Adjo", "Élise", "Rodrigue",
 "Chantal", "Fabrice", "Larissa", "Ornella", "Prisca", "Jules",
 "Modeste", "Clarisse", "Honoré", "Victoire", "Séraphin"];
const P4_LAST = ["Agbo", "Mensah", "Kpodar", "Agbeko", "Tete",
 "Amouzou", "Dossou", "Houngbo", "Adekambi", "Soglo", "Kouadio",
 "Traoré", "Diallo", "Ndiaye", "Osei", "Boateng", "Adeyemi",
 "Okafor", "Mbeki", "Hounkpati", "Gbaguidi", "Azanledji",
 "Kponton", "Lawson", "Wilson", "Bruce", "Olympio", "Agbodjan",
 "Tossou", "Ahouandjinou", "Boukari", "Adjovi", "Kponou",
 "Degboe", "Sossou", "Tchalla", "Kodjo", "Afi", "Elikem"];
const P4_PARTY_A = ["Union", "Rassemblement", "Alliance", "Front",
 "Mouvement", "Parti", "Convention", "Ligue", "Coalition", "Voix"];
const P4_PARTY_B = ["du Peuple", "des Quartiers", "pour l'Avenir",
 "Citoyenne", "des Bâtisseurs", "du Golfe", "pour la Justice",
 "des Travailleurs", "de la Lagune", "pour le Progrès",
 "des Familles", "du Renouveau", "pour la Paix", "des Jeunes"];
const P4_IDEOLOGIES = ["libéral", "social-démocrate", "conservateur",
 "écologiste", "souverainiste", "centriste", "populiste",
 "développementaliste"];
const P4_PROGRAMS = ["emplois pour les jeunes des quartiers",
 "baisser le coût de la vie", "écoles et hôpitaux d'abord",
 "routes et eau potable partout", "soutien aux pêcheurs et agriculteurs",
 "transparence des marchés publics", "sécurité dans les quartiers",
 "aide aux petites entreprises", "énergie solaire pour tous",
 "logements abordables près des marchés"];
const P4_DEBATE_THEMES = ["le coût de la vie dans les quartiers",
 "les emplois des jeunes", "la sécurité et les gangs",
 "les hôpitaux et les files d'attente", "la pêche et les récoltes",
 "les impôts des entreprises", "la défense du pays",
 "l'accueil des réfugiés", "la transparence de l'État",
 "les prix des marchés"];
const P4_BILL_TOPICS = [
 ["budget des hôpitaux", "sante"], ["aide aux pêcheurs", "peche"],
 ["éclairage des quartiers", "securite"],
 ["taxe sur les grandes entreprises", "fiscalite"],
 ["protection des forêts", "environnement"],
 ["budget de la défense", "defense"],
 ["indépendance des juges", "justice"],
 ["exportations d'armement encadrées", "defense"],
 ["accueil et intégration des réfugiés", "refugies"],
 ["cybersécurité des infrastructures", "cyber"],
 ["sociétés militaires privées encadrées", "defense"],
 ["reconstruction des zones touchées", "reconstruction"],
 ["soutien aux marchés de rue", "economie"],
 ["formation des soldats et des policiers", "defense"]];
const P4_CASE_KINDS = ["pollution d'une usine", "salaires impayés",
 "publicité trompeuse", "concurrence déloyale",
 "déchets mal gérés", "produit défectueux", "impôts contestés",
 "conditions de travail", "marché public contesté",
 "vente d'équipement sensible"];
const P4_SUMMIT_TOPICS = ["paix et sécurité régionale",
 "commerce et douanes", "pêche et frontières maritimes",
 "cybersécurité commune", "accueil des réfugiés",
 "limitation des armements", "énergie et interconnexions",
 "santé publique régionale"];
const P4_ARMS_KINDS = ["véhicules de patrouille", "drones de surveillance",
 "équipements de protection", "radars côtiers",
 "matériel de déminage", "bateaux de patrouille",
 "systèmes de communication", "engins du génie"];
const P4_CYBER_TARGETS = ["la banque et les paiements",
 "le réseau électrique", "les hôpitaux", "les usines",
 "le port et les douanes", "les télécommunications",
 "la distribution d'eau"];
const P4_SMP_A = ["Sahel", "Lagune", "Bouclier", "Sentinelle",
 "Atlas", "Baobab", "Équateur", "Vigie"];
const P4_SMP_B = ["Sécurité", "Protection", "Gardiennage",
 "Services", "Défense Conseil", "Surveillance"];
const P4_BRANCHES = [
 ["terre", "Forces terrestres", 0.52],
 ["air", "Armée de l'air", 0.14],
 ["mer", "Marine et garde-côtes", 0.12],
 ["gendarmerie", "Gendarmerie", 0.22]];
const P4_SPECIAL_MISSIONS = ["libérer des otages",
 "reconnaissance discrète d'une zone frontalière",
 "protéger un convoi humanitaire",
 "appuyer la police contre un gang armé",
 "sécuriser un sommet international",
 "évacuer des ressortissants en danger"];
const P4_RECON_KINDS = ["reconstruire les logements des familles",
 "rouvrir l'hôpital et les dispensaires",
 "réparer les routes et les ponts", "rétablir l'eau et l'électricité",
 "reconstruire les écoles", "déminer et sécuriser les champs",
 "relancer le marché et les petits commerces"];
const P4_RACE_PROGRAMS = ["drones militaires", "missiles défensifs",
 "cyberarmement", "radars longue portée", "navires de patrouille",
 "véhicules blindés", "satellites de surveillance"];

let p4Wizard = null;
let p4OpenFolds = Object.create(null);
let p4CssDone = false;
let p4Ensuring = false;
let p4LastProposalDay = -99;

/* ---------- Utilitaires ---------- */

function p4Day() { return (g && g.day) || ((g.week - 1) * 7 + 1); }
function p4Num(n, fallback) {
 return Number.isFinite(n) ? n : (fallback || 0);
}
function p4Pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function p4Chance(p) { return Math.random() < p; }
function p4Between(min, max) { return min + Math.random() * (max - min); }
function p4Hash(text) {
 let h = 2166136261;
 const s = String(text);
 for (let i = 0; i < s.length; i++) {
  h ^= s.charCodeAt(i);
  h = Math.imul(h, 16777619);
 }
 return (h >>> 0).toString(36);
}
function p4Offline() { return !!globalThis.__dominiaOffline; }
function p4NationFounded() { return !!(g && g.nation && g.nation.founded); }
function p4NationName() {
 return p4NationFounded() ? (g.nation.name || "ta nation")
  : "le pays hôte";
}
function p4President() { return !!(g && g.nation && g.nation.president); }
function p4Spend(amount) {
 amount = Math.round(p4Num(amount));
 if (amount <= 0) return true;
 if (g.cash < amount) return false;
 g.cash -= amount;
 return true;
}
/* Dépenses d'État : caisse de la nation d'abord, puis trésorerie
   de Samuel (même règle que la défense existante). */
function p4PayState(amount) {
 amount = Math.round(p4Num(amount));
 if (amount <= 0) return true;
 if (p4NationFounded() && g.nation.cash >= amount) {
  g.nation.cash -= amount;
  return true;
 }
 if (g.cash >= amount) { g.cash -= amount; return true; }
 return false;
}
function p4Lock(text) { return `<p class="muted">🔒 ${text}</p>`; }
function p4Countries() {
 if (!g.world || !Array.isArray(g.world.markets)) return [];
 return g.world.markets.filter(m => m.code !== "TG").map(m => {
  const d = (g.life && g.life.diplomacy &&
   g.life.diplomacy[m.code]) || null;
  return { code: m.code,
   name: (typeof countryName === "function")
    ? countryName(m.code) : m.code,
   relation: d ? p4Num(d.relation) : 0,
   alliance: !!(d && d.alliance), trade: !!(d && d.trade),
   stability: p4Num(m.stability, 60) };
 });
}
function p4Allies() {
 const P = g.puissance;
 const codes = (P && P.defense && Array.isArray(P.defense.alliances))
  ? P.defense.alliances : [];
 return p4Countries().filter(c => c.alliance ||
  codes.includes(c.code) || c.relation >= 45);
}
function p4TensionMax() {
 const P = g.puissance;
 if (!P || !P.defense) return 0;
 if (P.defense.conflict) return 100;
 return (P.defense.tensions || []).reduce((m, t) =>
  Math.max(m, p4Num(t.level)), 0);
}
function p4Conflict() {
 const P = g.puissance;
 return (P && P.defense && P.defense.conflict) || null;
}
/* IA de sécurité du pack 1 : le lien demandé par Samuel pour
   les services secrets (57) et la défense cyber (63). */
function p4SecurityAIs() {
 if (!g.pack1 || !Array.isArray(g.pack1.agents)) return [];
 return g.pack1.agents.filter(a => a.type === "securite" &&
  !a.paused);
}
function p4SecurityAIPower() {
 return p4SecurityAIs().reduce((s, a) =>
  s + p4Num(a.quality, 40) * (0.6 + p4Num(a.level, 1) * 0.15), 0);
}
function p4QuartierMood() {
 if (!g.pack3 || !Array.isArray(g.pack3.quartiers) ||
     !g.pack3.quartiers.length) return 58;
 return g.pack3.quartiers.reduce((s, q) => s + p4Num(q.mood, 58), 0) /
  g.pack3.quartiers.length;
}
function p4PressPressure() {
 return (g.pack3 && g.pack3.press)
  ? p4Num(g.pack3.press.pressure, 20) : 20;
}

/* Journalisation au centre (pack 1) via l'IA secrétaire : le
   mineur part en résumé, l'important et les décisions remontent.
   Le journal du jeu est alimenté directement (sans repasser par
   log()) pour ne jamais créer de double entrée. */
function p4Notify(domain, text, opts) {
 opts = opts || {};
 try {
  if (typeof p1Notify === "function") p1Notify(domain, text, opts);
 } catch (e) { /* jamais bloquer le jeu */ }
 try {
  if (g && Array.isArray(g.news)) {
   g.news.unshift({ week: g.week, text: String(text).slice(0, 600) });
   g.news = g.news.slice(0, 100);
  }
 } catch (e) { /* idem */ }
}
function p4PendingKind(kind, ref) {
 if (!g.pack1 || !Array.isArray(g.pack1.notifs)) return false;
 return g.pack1.notifs.some(n => n.action &&
  n.action.status === "pending" && n.action.kind === kind &&
  String((n.action.payload || {}).ref || "") === String(ref || ""));
}
function p4PendingCount() {
 if (!g.pack1 || !Array.isArray(g.pack1.notifs)) return 0;
 return g.pack1.notifs.filter(n => n.action &&
  n.action.status === "pending" &&
  String(n.action.kind || "").startsWith("p4-")).length;
}
/* Décision à valider par Samuel au centre. Anti-flood : au plus
   2 décisions pack 4 en attente, espacées, et rien de non urgent
   pendant l'absence. */
function p4Propose(domain, text, kind, label, payload, opts) {
 opts = opts || {};
 if (p4PendingKind(kind, payload && payload.ref)) return null;
 if (p4Offline() && !opts.urgent) return null;
 if (!opts.urgent) {
  if (p4PendingCount() >= 2) return null;
  if (p4Day() - p4LastProposalDay < 2) return null;
 }
 p4LastProposalDay = p4Day();
 p4Notify(domain, text, Object.assign({}, opts, {
  action: { kind, label, payload: payload || {} } }));
 return true;
}

/* ---------- Génération sans doublons ---------- */

function p4RegisterSeen(sig) {
 const P = p4Ensure();
 if (!P.seen.includes(sig)) P.seen.push(sig);
 if (P.seen.length > 4000) P.seen = P.seen.slice(-4000);
}
function p4Unique(make, kind) {
 const P = p4Ensure();
 for (let i = 0; i < 50; i++) {
  const value = make();
  const sig = p4Hash(kind + "|" + String(value).toLowerCase());
  if (!P.seen.includes(sig)) { p4RegisterSeen(sig); return value; }
 }
 const value = make() + " " + random(100, 999);
 p4RegisterSeen(p4Hash(kind + "|" + value.toLowerCase()));
 return value;
}
function p4PersonName() {
 return p4Unique(() => p4Pick(P4_FIRST) + " " + p4Pick(P4_LAST),
  "personne4");
}

/* ---------- État ---------- */

function p4Fresh() {
 return {
  v: 1, startedDay: 0, seen: [],
  parties: [], nextPartyId: 1,
  election: { nextDay: 0, campaign: null, history: [],
   debates: [], nextDebateId: 1 },
  parliament: { seats: 81, trust: 52, session: "ordinaire",
   bills: [], nextBillId: 1, laws: [], blocked: 0, passed: 0 },
  justice: { independence: 58, backlog: 34, judges: [],
   cases: [], nextCaseId: 1, verdicts: 0 },
  intel: { level: 34, budget: 40, agents: 120, counter: 38,
   secrecy: 70, ops: [], nextOpId: 1, aiFocus: "",
   aiAgentId: 0, foiled: 0, leaks: 0 },
  summits: { nextDay: 0, current: null, history: [],
   agreements: [], nextSummitId: 1 },
  stability: { coupRisk: 8, grievances: 24, attempts: 0,
   juntaUntil: 0, lastCoupDay: 0, reforms: 0 },
  army: { branches: [], morale: 56, training: 44, logistics: 48,
   veterans: 0, wounded: 0, familiesSupported: 0,
   recruitment: 40, lastCost: 0 },
  arms: { factories: [], nextFactoryId: 1, stock: 0,
   contracts: [], nextContractId: 1, exports: 0,
   exportRevenue: 0, scrutiny: 20 },
  cyber: { defense: 36, resilience: 42, attacks: [],
   nextAttackId: 1, repelled: 0, breached: 0, lastTarget: "" },
  airdef: { aa: 22, shield: 8, radars: 30, interceptors: 12,
   alerts: 0, intercepted: 0, lastAlertDay: 0 },
  special: { units: [], nextUnitId: 1, missions: [],
   nextMissionId: 1, done: 0, exposed: 0 },
  smp: { companies: [], nextCompanyId: 1, contracts: [],
   nextContractId: 1, incidents: 0 },
  refugees: { camps: [], nextCampId: 1, present: 0, arrived: 0,
   integrated: 0, returned: 0, aid: 42, integration: 38,
   lastArrivals: 0 },
  reconstruction: { damage: 0, projects: [], nextProjectId: 1,
   debt: 0, reparationsOwed: 0, reparationsDue: 0, fund: 0,
   rebuilt: 0 },
  race: { index: 30, programs: [], nextProgramId: 1,
   capUntil: 0, alerts: 0 },
  offers: { cycleStart: 0, items: [] },
  stats: { partiesBorn: 0, partiesDied: 0, campaigns: 0,
   debates: 0, elections: 0, billsPassed: 0, billsBlocked: 0,
   casesOpened: 0, casesWon: 0, casesLost: 0, fines: 0,
   opsRun: 0, opsFoiled: 0, summits: 0, agreements: 0,
   coupAttempts: 0, coups: 0, recruits: 0, armsSold: 0,
   cyberAttacks: 0, cyberRepelled: 0, airAlerts: 0,
   intercepted: 0, specialMissions: 0, smpContracts: 0,
   refugeesArrived: 0, refugeesIntegrated: 0,
   projectsDone: 0, debtPaid: 0, raceAlerts: 0 }
 };
}

function p4Ensure() {
 if (!g) return null;
 if (p4Ensuring && g.pack4) return g.pack4;
 if (!g.pack4 || typeof g.pack4 !== "object" ||
     Array.isArray(g.pack4)) {
  g.pack4 = p4Fresh();
 }
 const P = g.pack4;
 const fresh = p4Fresh();
 for (const k of Object.keys(fresh)) {
  if (P[k] === undefined) P[k] = fresh[k];
 }
 if (!Array.isArray(P.seen)) P.seen = [];
 if (!Array.isArray(P.parties)) P.parties = [];
 for (const k of ["election", "parliament", "justice", "intel",
      "summits", "stability", "army", "arms", "cyber", "airdef",
      "special", "smp", "refugees", "reconstruction", "race",
      "offers", "stats"]) {
  if (!P[k] || typeof P[k] !== "object" || Array.isArray(P[k])) {
   P[k] = fresh[k];
  }
  for (const sub of Object.keys(fresh[k])) {
   if (P[k][sub] === undefined) P[k][sub] = fresh[k][sub];
  }
 }
 for (const [obj, key] of [[P.election, "history"],
      [P.election, "debates"], [P.parliament, "bills"],
      [P.parliament, "laws"], [P.justice, "judges"],
      [P.justice, "cases"], [P.intel, "ops"],
      [P.summits, "history"], [P.summits, "agreements"],
      [P.army, "branches"], [P.arms, "factories"],
      [P.arms, "contracts"], [P.cyber, "attacks"],
      [P.special, "units"], [P.special, "missions"],
      [P.smp, "companies"], [P.smp, "contracts"],
      [P.refugees, "camps"], [P.reconstruction, "projects"],
      [P.race, "programs"], [P.offers, "items"]]) {
  if (!Array.isArray(obj[key])) obj[key] = [];
 }
 for (const k of Object.keys(fresh.stats)) {
  if (!Number.isFinite(P.stats[k])) P.stats[k] = 0;
 }
 for (const k of ["nextPartyId"]) {
  if (!Number.isFinite(P[k]) || P[k] < 1) P[k] = 1;
 }
 if (!P.startedDay) P.startedDay = p4Day();
 if (!P.election.nextDay) {
  P.election.nextDay = p4Day() + random(120, 220);
 }
 if (!P.summits.nextDay) {
  P.summits.nextDay = p4Day() + random(25, 60);
 }
 p4Ensuring = true;
 try { p4SeedWorld(P); } finally { p4Ensuring = false; }
 return P;
}

/* Le monde vit dès le premier jour (partis du pays hôte,
   parlement, juges, services secrets, armée hôte, sociétés
   militaires privées, camp de réfugiés voisin) mais Samuel part
   à zéro : aucun parti à lui, aucune usine d'armement, aucun
   contrat, aucune IA d'espionnage dédiée. */
function p4SeedWorld(P) {
 if (!P.parties.length) {
  for (let i = 0; i < 5; i++) P.parties.push(p4MakeParty());
  p4NormalizeParties();
  p4AssignSeats();
 }
 if (!P.justice.judges.length) {
  for (let i = 0; i < 5; i++) {
   P.justice.judges.push({ name: p4PersonName(),
    court: p4Pick(["Cour suprême", "Tribunal de commerce",
     "Cour d'appel", "Tribunal administratif"]),
    integrity: random(45, 92), experience: random(6, 34) });
  }
 }
 if (!P.army.branches.length) {
  const personnel = (g.world && g.world.defense)
   ? Math.max(600, p4Num(g.world.defense.personnel, 1200)) : 1200;
  for (const [id, name, share] of P4_BRANCHES) {
   P.army.branches.push({ id, name,
    personnel: Math.round(personnel * share),
    morale: random(48, 70), training: random(35, 62),
    equipment: random(30, 58), commander: p4PersonName() });
  }
 }
 if (!P.smp.companies.length) {
  for (let i = 0; i < 4; i++) P.smp.companies.push(p4MakeSmp());
 }
 if (!P.arms.factories.length) {
  P.arms.factories.push(p4MakeArmsFactory("concurrent"));
 }
 if (!P.refugees.camps.length) {
  P.refugees.camps.push(p4MakeCamp());
  P.refugees.present = P.refugees.camps[0].people;
 }
 if (!P.special.units.length) {
  P.special.units.push({ id: P.special.nextUnitId++,
   name: "Unité " + p4Pick(["Lagune", "Baobab", "Sentinelle",
    "Éclair"]), members: random(24, 60),
   skill: random(55, 82), secrecy: random(60, 90),
   commander: p4PersonName(), busyUntil: 0 });
 }
}

/* ---------- Fabriques génératives ---------- */

function p4MakeParty() {
 const P = g.pack4;
 const name = p4Unique(() => p4Pick(P4_PARTY_A) + " " +
  p4Pick(P4_PARTY_B), "parti");
 return { id: P.nextPartyId++, name,
  leader: p4PersonName(), ideology: p4Pick(P4_IDEOLOGIES),
  program: p4Pick(P4_PROGRAMS),
  popularity: Math.round(p4Between(6, 34)),
  members: Math.round(p4Between(4000, 180000)),
  funds: Math.round(p4Between(200000, 6000000)),
  seats: 0, foundedDay: p4Day() - random(200, 4000),
  scandal: 0, supportedBySamuel: 0, active: true };
}
function p4NormalizeParties() {
 const P = g.pack4;
 const actives = P.parties.filter(p => p.active);
 const total = actives.reduce((s, p) => s + Math.max(1, p.popularity), 0);
 for (const p of actives) {
  p.popularity = Math.round(
   Math.max(1, p.popularity) / total * 1000) / 10;
 }
}
function p4AssignSeats() {
 const P = g.pack4;
 const seats = P.parliament.seats;
 let assigned = 0;
 const actives = P.parties.filter(p => p.active)
  .sort((a, b) => b.popularity - a.popularity);
 for (const p of actives) {
  p.seats = Math.floor(p.popularity / 100 * seats);
  assigned += p.seats;
 }
 let i = 0;
 while (assigned < seats && actives.length) {
  actives[i % actives.length].seats++;
  assigned++; i++;
 }
}
function p4MakeSmp() {
 const P = g.pack4;
 const name = p4Unique(() => p4Pick(P4_SMP_A) + " " +
  p4Pick(P4_SMP_B), "smp");
 return { id: P.smp.nextCompanyId++, name,
  guards: random(80, 900), reputation: random(35, 88),
  price: Math.round(p4Between(180000, 900000)),
  discipline: random(35, 90), incidents: 0,
  director: p4PersonName() };
}
function p4MakeArmsFactory(owner) {
 const P = g.pack4;
 const name = p4Unique(() => p4Pick(["Ateliers", "Industries",
  "Manufacture", "Forges"]) + " " + p4Pick(["du Golfe",
  "de la Lagune", "du Sahel", "des Collines", "du Littoral"]) +
  " " + p4Pick(["Défense", "Équipements", "Systèmes"]), "armement");
 const rivals = (g.world && Array.isArray(g.world.rivals))
  ? g.world.rivals.filter(r => !r.bankrupt) : [];
 return { id: P.arms.nextFactoryId++, name,
  kind: p4Pick(P4_ARMS_KINDS), owner: owner || "concurrent",
  rivalName: owner === "concurrent" && rivals.length
   ? p4Pick(rivals).name : "",
  capacity: random(6, 40), quality: random(40, 85),
  workers: random(60, 420), stock: random(0, 60),
  lastIncome: 0, totalIncome: 0 };
}
function p4MakeCamp() {
 const P = g.pack4;
 const quartiers = (g.pack3 && Array.isArray(g.pack3.quartiers))
  ? g.pack3.quartiers : [];
 const name = p4Unique(() => "Camp d'accueil " + p4Pick(
  ["de la Lagune", "des Manguiers", "du Littoral",
   "des Familles", "de l'Espoir"]), "camp");
 return { id: P.refugees.nextCampId++, name,
  quartier: quartiers.length ? p4Pick(quartiers).name : "Baguida",
  people: random(300, 2400), capacity: random(1500, 5000),
  conditions: random(35, 70), aid: random(30, 65),
  manager: p4PersonName() };
}

/* ---------- Propositions stables 10 jours ---------- */

function p4GenOffers() {
 const P = p4Ensure();
 const items = [];
 for (const party of [...P.parties.filter(p => p.active)]
      .sort(() => Math.random() - 0.5).slice(0, 3)) {
  items.push({ id: "parti-" + party.id, kind: "parti",
   partyId: party.id, name: party.name, leader: party.leader,
   popularity: party.popularity, program: party.program,
   cost: Math.round(p4Between(250000, 1200000)), used: false });
 }
 for (const ally of p4Allies().slice(0, 3)) {
  items.push({ id: "armes-" + ally.code, kind: "armes",
   code: ally.code, name: ally.name, relation: ally.relation,
   equipment: p4Pick(P4_ARMS_KINDS),
   units: random(4, 30),
   price: Math.round(p4Between(400000, 3200000)), used: false });
 }
 if (!items.some(o => o.kind === "armes")) {
  const c = p4Pick(p4Countries().length ? p4Countries()
   : [{ code: "GH", name: "un pays voisin", relation: 20 }]);
  items.push({ id: "armes-" + c.code, kind: "armes", code: c.code,
   name: c.name, relation: c.relation,
   equipment: p4Pick(P4_ARMS_KINDS), units: random(4, 20),
   price: Math.round(p4Between(400000, 2000000)), used: false });
 }
 for (const co of [...P.smp.companies]
      .sort(() => Math.random() - 0.5).slice(0, 3)) {
  items.push({ id: "smp-" + co.id, kind: "smp", companyId: co.id,
   name: co.name, guards: co.guards, reputation: co.reputation,
   discipline: co.discipline, price: co.price, days: 90,
   used: false });
 }
 for (let i = 0; i < 2; i++) {
  items.push({ id: "recon-" + i, kind: "reconstruction",
   project: p4Pick(P4_RECON_KINDS),
   partner: p4Unique(() => p4Pick(["Fondation", "ONG",
    "Coopérative", "Agence"]) + " " + p4Pick(["Lagune",
    "Solidarité", "Avenir", "Familles", "Espoir"]), "partenaire"),
   cost: Math.round(p4Between(500000, 2400000)),
   share: random(30, 60), used: false });
 }
 P.offers = { cycleStart: p4Day(), items };
 return P.offers;
}
function p4Offers() {
 const P = p4Ensure();
 if (!P.offers.items.length ||
     p4Day() - P.offers.cycleStart >= P4_OFFER_CYCLE_DAYS) {
  /* Une proposition en cours de sélection ne disparaît jamais
     sous les doigts de Samuel. */
  if (p4Wizard && P.offers.items.length) return P.offers;
  return p4GenOffers();
 }
 return P.offers;
}
function p4OfferById(id) {
 return p4Offers().items.find(o => o.id === id) || null;
}
function p4OffersLeftText() {
 const left = P4_OFFER_CYCLE_DAYS -
  (p4Day() - p4Offers().cycleStart);
 return "propositions stables encore " + Math.max(0, left) +
  " jour(s)";
}

/* ---------- 51. Partis, campagnes, débats télévisés ---------- */

function p4GovernanceScore() {
 /* Qualité de gouvernance perçue : popularité, quartiers,
    presse, stabilité, services. Sert aux partis (51), au
    parlement (52) et au risque de coup d'État (60). */
 const popularity = p4NationFounded()
  ? p4Num(g.nation.popularity, 55) : 55;
 const happiness = p4Num(g.happiness, 70);
 const press = 100 - p4PressPressure();
 const mood = p4QuartierMood();
 const refugees = g.pack4 ? clamp(100 -
  g.pack4.refugees.present / 90, 25, 100) : 80;
 return clamp(popularity * 0.34 + mood * 0.24 + happiness * 0.16 +
  press * 0.14 + refugees * 0.12);
}
function p4DailyParties() {
 const P = p4Ensure();
 const governance = p4GovernanceScore();
 const buzz = (g.pack3 && g.pack3.social)
  ? p4Num(g.pack3.social.buzz, 20) : 20;
 /* Naissance d'un parti : quand le mécontentement ou un sujet
    nouveau (réfugiés, cyber, prix) crée un espace politique. */
 if (P.parties.filter(p => p.active).length < 9 &&
     p4Chance(governance < 45 ? 0.012 : 0.004)) {
  const party = p4MakeParty();
  party.foundedDay = p4Day();
  party.popularity = Math.round(p4Between(2, 8) * 10) / 10;
  if (P.refugees.present > 3000) {
   party.program = "accueil et intégration des réfugiés";
  } else if (P.cyber.breached > P.cyber.repelled) {
   party.program = "protéger le pays des cyberattaques";
  }
  P.parties.push(party);
  P.stats.partiesBorn++;
  p4NormalizeParties(); p4AssignSeats();
  p4Notify("gouvernement", "🗳️ Un nouveau parti naît : « " +
   party.name + " » (" + party.ideology + "), mené par " +
   party.leader + ". Programme : " + party.program +
   ". Les quartiers en parlent déjà.", { page: "politique" });
 }
 for (const party of P.parties.filter(p => p.active)) {
  const isGov = party.popularity >= 28;
  let drift = p4Between(-0.22, 0.22) +
   (party.supportedBySamuel > p4Day() ? 0.06 : 0) -
   party.scandal * 0.004;
  if (isGov) drift += (governance - 55) * 0.004;
  else drift += (52 - governance) * 0.0035;
  if (party.program.includes("réfugiés") &&
      P.refugees.present > 2500) drift += 0.05;
  if (party.program.includes("sécurité") &&
      p4TensionMax() > 55) drift += 0.05;
  party.popularity = clamp(party.popularity + drift, 0.5, 72);
  party.members = Math.max(300, Math.round(party.members *
   (1 + drift * 0.002 + p4Between(-0.001, 0.001))));
  party.funds = Math.max(0, party.funds +
   Math.round(party.members * p4Between(0.5, 2.2)) -
   random(4000, 30000));
  party.scandal = clamp(party.scandal - 0.6);
  /* Scandale : financement douteux, propos qui dérapent. */
  if (p4Chance(0.004 + p4PressPressure() * 0.00004)) {
   party.scandal = clamp(party.scandal + random(18, 45));
   party.popularity = clamp(party.popularity -
    p4Between(0.8, 2.6), 0.5, 72);
   p4Notify("gouvernement", "📰 Scandale au parti « " +
    party.name + " » : les journaux enquêtent sur ses finances. " +
    party.leader + " dément, les sondages baissent.",
    { page: "politique" });
   if (g.pack3) {
    g.pack3.press.pressure = clamp(g.pack3.press.pressure + 2);
   }
  }
  /* Disparition : plus de membres, plus d'argent, plus d'idées. */
  if (party.popularity < 1.4 && party.funds < 60000 &&
      P.parties.filter(p => p.active).length > 3 &&
      p4Chance(0.03)) {
   party.active = false;
   party.seats = 0;
   P.stats.partiesDied++;
   p4Notify("gouvernement", "🗳️ Le parti « " + party.name +
    " » se dissout faute de membres et de moyens. Ses derniers " +
    "militants rejoignent d'autres formations.",
    { page: "politique" });
  }
 }
 p4NormalizeParties();
 /* Campagne électorale : 45 jours avant le scrutin. */
 const E = P.election;
 if (!E.campaign && p4Day() >= E.nextDay - 45) {
  E.campaign = { startedDay: p4Day(), endsDay: E.nextDay,
   theme: p4Pick(P4_DEBATE_THEMES), rallies: 0 };
  P.stats.campaigns++;
  p4Notify("gouvernement", "🗳️ Campagne électorale ouverte à " +
   p4NationName() + " : vote dans " +
   Math.max(0, E.nextDay - p4Day()) + " jour(s), thème dominant : " +
   E.campaign.theme + ". Meetings dans les quartiers, affiches, " +
   "débats télévisés à venir.", { page: "politique" });
 }
 if (E.campaign) {
  E.campaign.rallies += random(0, 3);
  const leader = [...P.parties.filter(p => p.active)]
   .sort((a, b) => b.popularity - a.popularity)[0];
  if (leader && p4Chance(0.05)) {
   leader.popularity = clamp(leader.popularity +
    p4Between(-0.6, 1.1), 0.5, 72);
   p4NormalizeParties();
   p4Notify("gouvernement", "📣 Meeting de « " + leader.name +
    " » : " + leader.leader + " promet « " + leader.program +
    " » devant une foule de " +
    random(800, 24000).toLocaleString("fr-FR") + " personnes. " +
    "Sondage du jour : " + leader.popularity.toFixed(1) + " %.",
    { page: "politique" });
  }
  /* Débat télévisé : les deux favoris face à face, en direct. */
  if (p4Chance(0.07)) p4RunDebate();
  if (p4Day() >= E.campaign.endsDay) p4RunElection();
 }
}
function p4RunDebate() {
 const P = p4Ensure();
 const [a, b] = [...P.parties.filter(p => p.active)]
  .sort((x, y) => y.popularity - x.popularity);
 if (!a || !b) return null;
 const theme = p4Pick(P4_DEBATE_THEMES);
 const scoreA = a.popularity + p4Between(-9, 9) +
  (a.supportedBySamuel > p4Day() ? 3 : 0) - a.scandal * 0.08;
 const scoreB = b.popularity + p4Between(-9, 9) -
  b.scandal * 0.08;
 const winner = scoreA >= scoreB ? a : b;
 const loser = winner === a ? b : a;
 const swing = Math.round(p4Between(0.4, 1.8) * 10) / 10;
 winner.popularity = clamp(winner.popularity + swing, 0.5, 72);
 loser.popularity = clamp(loser.popularity - swing * 0.7, 0.5, 72);
 p4NormalizeParties();
 const debate = { id: P.election.nextDebateId++, day: p4Day(),
  theme, a: a.name, b: b.name, winner: winner.name,
  viewers: Math.round(p4Between(180000, 2400000)) };
 P.election.debates.unshift(debate);
 P.election.debates = P.election.debates.slice(0, 20);
 P.stats.debates++;
 if (g.pack3 && g.pack3.social) {
  g.pack3.social.buzz = clamp(g.pack3.social.buzz + 4);
 }
 p4Notify("gouvernement", "📺 Débat télévisé sur " + theme + " : " +
  a.leader + " (« " + a.name + " ») face à " + b.leader +
  " (« " + b.name + " »). " +
  debate.viewers.toLocaleString("fr-FR") +
  " téléspectateurs, avantage à « " + winner.name + " » (+" +
  swing + " point). Les réseaux sociaux commentent en direct.",
  { page: "politique" });
 return debate;
}
function p4RunElection() {
 const P = p4Ensure();
 const E = P.election;
 const winner = [...P.parties.filter(p => p.active)]
  .sort((a, b) => b.popularity + p4Between(-3, 3) -
   (a.popularity + p4Between(-3, 3)))[0];
 p4AssignSeats();
 E.history.unshift({ day: p4Day(),
  winner: winner ? winner.name : "—",
  leader: winner ? winner.leader : "—",
  turnout: Math.round(p4Between(38, 78)) });
 E.history = E.history.slice(0, 12);
 E.campaign = null;
 E.nextDay = p4Day() + random(300, 520);
 P.stats.elections++;
 P.parliament.trust = clamp(P.parliament.trust +
  p4Between(2, 9));
 P.stability.grievances = clamp(P.stability.grievances - 8);
 if (p4NationFounded() && winner) {
  /* Samuel président seulement si son camp l'emporte largement
     et qu'il gouverne déjà ; sinon le vainqueur gouverne. */
  const samuelParty = P.parties.find(p =>
   p.supportedBySamuel > p4Day());
  if (p4President() && winner.popularity < 30 &&
      governanceWeak()) {
   g.nation.president = false;
   p4Notify("gouvernement", "🗳️ Élection à " + g.nation.name +
    " : « " + winner.name + " » l'emporte, " + winner.leader +
    " devient président. Tu passes dans l'opposition : tes " +
    "entreprises continuent, le pouvoir change de mains.",
    { page: "politique", urgent: true });
  } else if (!p4President() && samuelParty &&
      samuelParty.id === winner.id) {
   g.nation.president = true;
   g.nation.popularity = clamp(g.nation.popularity + 6);
   p4Notify("gouvernement", "🗳️ Élection à " + g.nation.name +
    " : le parti que tu soutiens, « " + winner.name +
    " », l'emporte. Tu deviens président : à toi de gouverner " +
    "sans décevoir les quartiers.",
    { page: "politique", urgent: true });
  } else {
   p4Notify("gouvernement", "🗳️ Résultats des élections à " +
    p4NationName() + " : « " + winner.name + " » en tête (" +
    winner.popularity.toFixed(1) + " %, " + winner.seats +
    " sièges), participation " + E.history[0].turnout +
    " %. Le nouveau parlement se réunit cette semaine.",
    { page: "politique" });
  }
 } else if (winner) {
  p4Notify("gouvernement", "🗳️ Résultats des élections du pays " +
   "hôte : « " + winner.name + " » en tête (" +
   winner.popularity.toFixed(1) + " %, " + winner.seats +
   " sièges), participation " + E.history[0].turnout +
   " %. Tes entreprises devront composer avec ce gouvernement.",
   { page: "politique" });
 }
}
function governanceWeak() { return p4GovernanceScore() < 42; }

/* ---------- 52. Parlement qui vote ou bloque les lois ---------- */

function p4MakeBill(topic, domain, sponsor) {
 const P = p4Ensure();
 return { id: P.parliament.nextBillId++,
  title: "Loi sur " + topic, topic, domain,
  sponsor: sponsor || p4Pick(P.parties.filter(p => p.active))
   .name,
  support: Math.round(p4Between(28, 74)),
  stage: "commission", daysLeft: random(4, 14),
  cost: Math.round(p4Between(300000, 4000000)),
  samuelStance: 0 };
}
function p4DailyParliament() {
 const P = p4Ensure();
 const parl = P.parliament;
 parl.trust = clamp(parl.trust +
  (p4GovernanceScore() - 55) * 0.01 + p4Between(-0.4, 0.4));
 /* Un député dépose un texte : sujet tiré du contexte réel. */
 if (parl.bills.filter(b => b.stage !== "votée" &&
     b.stage !== "bloquée").length < 4 && p4Chance(0.09)) {
  let topic = p4Pick(P4_BILL_TOPICS);
  if (P.refugees.present > 3000) {
   topic = ["accueil et intégration des réfugiés", "refugies"];
  } else if (p4TensionMax() > 60) {
   topic = ["budget de la défense", "defense"];
  } else if (P.cyber.breached > 2 && p4Chance(0.5)) {
   topic = ["cybersécurité des infrastructures", "cyber"];
  } else if (P.reconstruction.damage > 25) {
   topic = ["reconstruction des zones touchées", "reconstruction"];
  }
  const bill = p4MakeBill(topic[0], topic[1]);
  parl.bills.unshift(bill);
  p4Notify("gouvernement", "🏛️ Nouveau texte au parlement : « " +
   bill.title + " », déposé par « " + bill.sponsor +
   " ». Soutien estimé : " + bill.support +
   " %. Vote dans ~" + bill.daysLeft + " jour(s).",
   { page: "politique" });
  /* Si le texte touche directement Samuel, décision au centre. */
  if (["fiscalite", "defense", "cyber"].includes(bill.domain) &&
      (g.products.length > 0 || P.arms.factories.some(f =>
       f.owner === "samuel"))) {
   const cost = Math.round(p4Between(150000, 700000));
   p4Propose("gouvernement", "🏛️ Le parlement débat de « " +
    bill.title + " » (soutien " + bill.support +
    " %). Ton entreprise est concernée. Financer une campagne " +
    "d'information auprès des députés pour " + money(cost) +
    " afin d'orienter le texte ?",
    "p4-loi", "Peser sur le vote", { ref: "loi-" + bill.id,
     billId: bill.id, cost }, { page: "politique" });
  }
 }
 for (const bill of [...parl.bills]) {
  if (bill.stage === "votée" || bill.stage === "bloquée") continue;
  bill.daysLeft--;
  const sponsorParty = P.parties.find(p => p.name === bill.sponsor);
  bill.support = clamp(bill.support + p4Between(-2.4, 2.4) +
   (sponsorParty ? (sponsorParty.popularity - 20) * 0.02 : 0) +
   bill.samuelStance * 0.35, 2, 97);
  if (bill.stage === "commission" && bill.daysLeft <= 3) {
   bill.stage = "débat";
   p4Notify("gouvernement", "🏛️ Débat en séance : « " +
    bill.title + " ». Les députés s'affrontent, soutien à " +
    Math.round(bill.support) + " %.", { page: "politique" });
  }
  if (bill.daysLeft <= 0) p4VoteBill(bill);
 }
 parl.bills = parl.bills.slice(0, 24);
}
function p4VoteBill(bill) {
 const P = p4Ensure();
 const parl = P.parliament;
 const passed = bill.support + p4Between(-6, 6) >= 50;
 if (!passed) {
  bill.stage = "bloquée";
  parl.blocked++; P.stats.billsBlocked++;
  parl.trust = clamp(parl.trust - 1.5);
  p4Notify("gouvernement", "🏛️ Le parlement BLOQUE « " +
   bill.title + " » (" + Math.round(bill.support) +
   " % de soutien seulement). « " + bill.sponsor +
   " » dénonce un blocage, le gouvernement cherche un compromis.",
   { page: "politique" });
  return false;
 }
 bill.stage = "votée";
 parl.passed++; P.stats.billsPassed++;
 parl.laws.unshift({ title: bill.title, domain: bill.domain,
  day: p4Day(), cost: bill.cost });
 parl.laws = parl.laws.slice(0, 30);
 /* Effets réels selon le domaine, jamais décoratifs. */
 let effect = "";
 if (bill.domain === "defense") {
  P.army.training = clamp(P.army.training + 4);
  P.airdef.aa = clamp(P.airdef.aa + 3);
  effect = " entraînement et défense antiaérienne renforcés.";
 } else if (bill.domain === "justice") {
  P.justice.independence = clamp(P.justice.independence + 6);
  effect = " les juges gagnent en indépendance.";
 } else if (bill.domain === "cyber") {
  P.cyber.defense = clamp(P.cyber.defense + 6);
  effect = " les infrastructures sont mieux protégées.";
 } else if (bill.domain === "refugies") {
  P.refugees.aid = clamp(P.refugees.aid + 8);
  P.refugees.integration = clamp(P.refugees.integration + 5);
  effect = " l'aide et l'intégration des réfugiés progressent.";
 } else if (bill.domain === "reconstruction") {
  P.reconstruction.fund += Math.round(bill.cost * 0.6);
  effect = " un fonds de reconstruction est doté de " +
   money(bill.cost * 0.6) + ".";
 } else if (bill.domain === "fiscalite") {
  if (p4NationFounded()) g.nation.tax = clamp(g.nation.tax + 1, 4, 40);
  effect = " la fiscalité des grandes entreprises augmente.";
 } else if (bill.domain === "sante" && g.pack3) {
  g.pack3.healthSys.vaccination =
   clamp(g.pack3.healthSys.vaccination + 4);
  effect = " les hôpitaux reçoivent des moyens.";
 } else if (bill.domain === "peche" && g.pack3) {
  g.pack3.fishery.quota = clamp(g.pack3.fishery.quota - 6, 25, 160);
  effect = " les quotas de pêche baissent pour protéger le stock.";
 } else if (bill.domain === "environnement" && g.pack3) {
  g.pack3.forest.cover = clamp(g.pack3.forest.cover + 0.8, 4, 92);
  effect = " les forêts sont mieux protégées.";
 }
 if (p4NationFounded() && g.nation.cash >= bill.cost * 0.3) {
  g.nation.cash -= Math.round(bill.cost * 0.3);
 }
 p4Notify("gouvernement", "🏛️ Loi votée : « " + bill.title +
  " » (" + Math.round(bill.support) + " %)." + effect +
  " Application dès cette semaine.", { page: "politique" });
 return true;
}

/* ---------- 56. Justice indépendante ---------- */

function p4DailyJustice() {
 const P = p4Ensure();
 const J = P.justice;
 J.independence = clamp(J.independence +
  p4Between(-0.25, 0.3) +
  (P.parliament.trust - 52) * 0.004 -
  (P.stability.juntaUntil > p4Day() ? 0.5 : 0));
 J.backlog = Math.max(0, Math.round(J.backlog +
  p4Between(-1.5, 2) - J.independence * 0.012));
 /* Ouverture d'un dossier contre les entreprises de Samuel :
    seulement s'il a une activité réelle et un motif plausible. */
 const active = g.products.length > 0 ||
  g.city.lots.includes("factory") ||
  P.arms.factories.some(f => f.owner === "samuel") ||
  (g.pack3 && g.pack3.markets.some(m => m.owner === "samuel"));
 const openCases = J.cases.filter(c => c.status === "en cours");
 if (active && openCases.length < 2 &&
     p4Chance(0.006 + p4PressPressure() * 0.00012 +
      P.arms.scrutiny * 0.00005)) {
  const kind = P.arms.factories.some(f => f.owner === "samuel") &&
   p4Chance(0.35) ? "vente d'équipement sensible"
   : p4Pick(P4_CASE_KINDS);
  const judge = p4Pick(J.judges);
  const courtCase = { id: J.nextCaseId++, kind,
   judge: judge.name, court: judge.court,
   openedDay: p4Day(), progress: 0,
   evidence: Math.round(p4Between(25, 78)),
   claim: Math.round(p4Between(400000, 5000000)),
   status: "en cours", settled: false };
  J.cases.unshift(courtCase);
  P.stats.casesOpened++;
  p4Notify("gouvernement", "⚖️ La justice ouvre un dossier " +
   "contre " + g.company + " : " + kind + ". Juge " + judge.name +
   " (" + judge.court + "), demande de " +
   money(courtCase.claim) + ". Indépendance de la justice : " +
   Math.round(J.independence) + "/100, personne n'est au-dessus " +
   "des lois.", { page: "politique" });
  const settle = Math.round(courtCase.claim * 0.55);
  p4Propose("gouvernement", "⚖️ Dossier « " + kind + " » : " +
   "régler à l'amiable pour " + money(settle) +
   " (sans aveu, dossier clos) ou laisser le procès suivre son " +
   "cours, avec le risque d'une condamnation plus lourde ?",
   "p4-justice", "Régler à l'amiable",
   { ref: "justice-" + courtCase.id, caseId: courtCase.id,
    cost: settle }, { page: "politique" });
 }
 /* Procès des concurrents et de la vie publique, en autonomie. */
 if (p4Chance(0.02)) {
  const rivals = (g.world && Array.isArray(g.world.rivals))
   ? g.world.rivals.filter(r => !r.bankrupt) : [];
  const who = rivals.length ? p4Pick(rivals).name
   : "un ancien ministre";
  p4Notify("gouvernement", "⚖️ " + p4Pick(J.judges).court +
   " : " + who + " est jugé pour " + p4Pick(P4_CASE_KINDS) +
   ". Les journaux suivent chaque audience.",
   { page: "politique" });
 }
 for (const c of [...J.cases]) {
  if (c.status !== "en cours") continue;
  c.progress = clamp(c.progress +
   p4Between(1.5, 5) * (0.6 + J.independence / 120));
  if (c.progress >= 100) p4Verdict(c);
 }
 J.cases = J.cases.slice(0, 20);
}
function p4Verdict(c) {
 const P = p4Ensure();
 const J = P.justice;
 /* Verdict selon les preuves et l'indépendance : un juge
    indépendant ne se laisse ni acheter ni intimider. */
 const guiltyP = clamp(c.evidence / 130 +
  (J.independence - 55) * 0.001, 0.08, 0.9);
 J.verdicts++;
 if (p4Chance(guiltyP)) {
  c.status = "condamné";
  const fine = Math.round(c.claim * p4Between(0.7, 1.4));
  g.cash -= fine;
  P.stats.casesLost++; P.stats.fines += fine;
  g.reputation = clamp(g.reputation - p4Between(2, 5));
  if (g.pack2) {
   g.pack2.brand.trust = clamp(g.pack2.brand.trust - 3);
  }
  p4Notify("gouvernement", "⚖️ Verdict : " + g.company +
   " est condamnée pour " + c.kind + " à " + money(fine) +
   " d'amende et de réparations. Le juge " + c.judge +
   " rappelle que la loi s'applique à tous, même aux plus " +
   "puissants.", { page: "politique" });
 } else {
  c.status = "relaxé";
  P.stats.casesWon++;
  g.reputation = clamp(g.reputation + 1.5);
  p4Notify("gouvernement", "⚖️ Verdict : " + g.company +
   " est relaxée dans le dossier « " + c.kind +
   " », preuves insuffisantes. Le juge " + c.judge +
   " a tranché en toute indépendance.", { page: "politique" });
 }
 return c.status;
}

/* ---------- 57. Services secrets + IA de sécurité ---------- */

function p4IntelPower() {
 const P = p4Ensure();
 return clamp(P.intel.level * 0.55 + P.intel.counter * 0.3 +
  p4SecurityAIPower() * 0.22 + P.intel.agents / 22, 0, 160);
}
function p4DailyIntel() {
 const P = p4Ensure();
 const I = P.intel;
 const aiPower = p4SecurityAIPower();
 /* Les IA de sécurité de Samuel renforcent vraiment le service :
    contre-espionnage, détection, défense cyber. */
 I.counter = clamp(I.counter + (aiPower > 0 ? 0.12 : -0.03) +
  p4Between(-0.3, 0.3));
 I.level = clamp(I.level + (I.budget - 40) * 0.002 +
  p4Between(-0.25, 0.35));
 I.secrecy = clamp(I.secrecy + p4Between(-0.4, 0.4));
 /* Espionnage adverse contre Samuel et le pays. */
 const threat = 0.008 + p4TensionMax() * 0.00016 +
  (g.products.length > 2 ? 0.004 : 0);
 if (p4Chance(threat)) {
  const origin = p4Countries().length && p4Chance(0.6)
   ? p4Pick(p4Countries()).name : "un concurrent";
  const defense = p4IntelPower() + p4Between(-18, 18);
  if (defense > 52) {
   I.foiled++; P.stats.opsFoiled++;
   const ai = p4SecurityAIs()[0];
   p4Notify("gouvernement", "🕵️ Tentative d'espionnage de " +
    origin + " déjouée en silence" +
    (ai ? " grâce à ton IA de sécurité " + ai.name : "") +
    ". Les documents visés sont en sécurité, personne n'en " +
    "saura rien.", { page: "defense" });
  } else {
   I.leaks++;
   const loss = Math.round(p4Between(60000, 420000));
   g.cash -= loss;
   p4Notify("gouvernement", "🕵️ Fuite d'informations : " +
    origin + " a copié des documents sensibles de " +
    g.company + ", coût estimé " + money(loss) +
    ". Développe une IA de sécurité (écran Défense) pour " +
    "renforcer le contre-espionnage.", { page: "defense" });
  }
 }
 /* Opérations en cours : renseignement, protection, vérification.
    Jamais d'opération violente glorifiée : on observe, on
    protège, on prévient. */
 for (const op of [...I.ops]) {
  if (op.status !== "en cours") continue;
  op.progress = clamp(op.progress + p4Between(4, 13) *
   (0.7 + p4IntelPower() / 140));
  if (op.progress >= 100) {
   op.status = "terminée";
   P.stats.opsRun++;
   const success = p4Chance(clamp(0.42 + p4IntelPower() / 220 -
    op.risk / 260, 0.15, 0.92));
   if (success) {
    if (op.kind === "renseignement" && g.puissance &&
        g.puissance.defense.tensions.length) {
     const t = g.puissance.defense.tensions[0];
     t.level = clamp(t.level - 9);
    }
    if (op.kind === "protection") {
     I.counter = clamp(I.counter + 5);
    }
    if (op.kind === "vérification") {
     P.stability.grievances = clamp(P.stability.grievances - 4);
     P.stability.coupRisk = clamp(P.stability.coupRisk - 3);
    }
    p4Notify("gouvernement", "🕵️ Opération « " + op.name +
     " » (" + op.kind + ") réussie en toute discrétion" +
     (op.aiName ? ", pilotée par ton IA " + op.aiName : "") +
     ". Rapport classé au centre.", { page: "defense" });
   } else {
    I.secrecy = clamp(I.secrecy - 8);
    if (g.pack3) {
     g.pack3.press.pressure = clamp(g.pack3.press.pressure + 5);
    }
    p4Notify("gouvernement", "🕵️ L'opération « " + op.name +
     " » a été repérée : les journaux posent des questions, " +
     "le service resserre ses protocoles.",
     { page: "defense" });
   }
  }
 }
 I.ops = I.ops.slice(0, 16);
 /* Proposition d'opération quand le contexte l'exige. */
 if (p4NationFounded() && p4TensionMax() > 55 &&
     !I.ops.some(o => o.status === "en cours") && p4Chance(0.05)) {
  const cost = Math.round(p4Between(300000, 1100000));
  p4Propose("gouvernement", "🕵️ Tension à " +
   Math.round(p4TensionMax()) + "/100 : tes services secrets " +
   "proposent une opération de renseignement discrète pour " +
   money(cost) + (p4SecurityAIs().length
    ? ", pilotée par ton IA de sécurité " +
      p4SecurityAIs()[0].name : "") +
   ". Autoriser ?",
   "p4-espionnage", "Autoriser l'opération",
   { ref: "op-" + p4Day(), cost, kind: "renseignement" },
   { page: "defense" });
 }
}
function p4LaunchOp(kind, cost) {
 const P = p4Ensure();
 const ai = p4SecurityAIs()[0];
 const op = { id: P.intel.nextOpId++,
  name: p4Unique(() => p4Pick(["Lagune", "Baobab", "Silence",
   "Veille", "Horizon", "Sentinelle"]) + " " +
   random(2, 99), "operation"),
  kind: kind || "renseignement", progress: 0,
  risk: Math.round(p4Between(20, 70)), cost: cost || 0,
  aiName: ai ? ai.name : "", status: "en cours",
  startedDay: p4Day() };
 P.intel.ops.unshift(op);
 return op;
}

/* ---------- 59. Sommets internationaux, négociation directe ---------- */

function p4DailySummits() {
 const P = p4Ensure();
 const S = P.summits;
 if (!S.current && p4Day() >= S.nextDay) {
  const countries = p4Countries();
  const guests = [...countries].sort(() => Math.random() - 0.5)
   .slice(0, Math.min(5, countries.length));
  let topic = p4Pick(P4_SUMMIT_TOPICS);
  if (p4TensionMax() > 55) topic = "paix et sécurité régionale";
  else if (P.refugees.present > 3500) {
   topic = "accueil des réfugiés";
  } else if (P.race.index > 62) {
   topic = "limitation des armements";
  }
  S.current = { id: S.nextSummitId++, topic,
   guests: guests.map(c => ({ code: c.code, name: c.name,
     relation: Math.round(c.relation),
     stance: p4Pick(["ouvert", "prudent", "exigeant",
      "favorable", "méfiant"]) })),
   startedDay: p4Day(), daysLeft: random(3, 6),
   progress: Math.round(p4Between(15, 45)),
   host: p4NationFounded() && p4Chance(0.5)
    ? g.nation.name : (guests[0] ? guests[0].name : "la région") };
  P.stats.summits++;
  p4Notify("gouvernement", "🌍 Sommet international sur " +
   topic + " à " + S.current.host + " : " +
   S.current.guests.map(x => x.name).join(", ") +
   " sont à la table. Négociation en direct pendant " +
   S.current.daysLeft + " jour(s)" +
   (p4NationFounded() ? ", tu y représentes " + g.nation.name
    : ", le pays hôte y défend ses intérêts") + ".",
   { page: "defense" });
  if (p4NationFounded()) {
   const cost = Math.round(p4Between(250000, 900000));
   p4Propose("gouvernement", "🌍 Sommet sur " + topic +
    " : proposer un accord ambitieux (concessions de " +
    money(cost) + ") pour faire baisser les tensions et ouvrir " +
    "des marchés, ou rester prudent ?",
    "p4-sommet", "Proposer l'accord ambitieux",
    { ref: "sommet-" + S.current.id, summitId: S.current.id,
     cost }, { page: "defense" });
  }
 }
 if (S.current) {
  const summit = S.current;
  summit.daysLeft--;
  const openness = summit.guests.reduce((s, x) =>
   s + (x.stance === "favorable" ? 14 : x.stance === "ouvert" ? 9
    : x.stance === "prudent" ? 3 : x.stance === "exigeant" ? -2
    : -7) + x.relation * 0.06, 0) / Math.max(1, summit.guests.length);
  summit.progress = clamp(summit.progress +
   p4Between(-4, 7) + openness * 0.35);
  for (const guest of summit.guests) {
   if (p4Chance(0.18)) {
    guest.stance = p4Pick(["ouvert", "prudent", "exigeant",
     "favorable", "méfiant"]);
   }
  }
  if (summit.daysLeft <= 0) p4CloseSummit();
 }
}
function p4CloseSummit() {
 const P = p4Ensure();
 const S = P.summits;
 const summit = S.current;
 if (!summit) return null;
 S.current = null;
 S.nextDay = p4Day() + random(45, 110);
 const success = summit.progress >= 52;
 const record = { id: summit.id, topic: summit.topic,
  day: p4Day(), success, progress: Math.round(summit.progress) };
 S.history.unshift(record);
 S.history = S.history.slice(0, 16);
 if (!success) {
  p4Notify("gouvernement", "🌍 Sommet sur " + summit.topic +
   " : pas d'accord cette fois, les délégations repartent avec " +
   "un calendrier de nouvelles discussions. La diplomatie est " +
   "un travail de patience.", { page: "defense" });
  return record;
 }
 P.stats.agreements++;
 const agreement = { topic: summit.topic, day: p4Day(),
  partners: summit.guests.map(x => x.name) };
 S.agreements.unshift(agreement);
 S.agreements = S.agreements.slice(0, 20);
 /* Effets réels selon le thème négocié. */
 let effect = "";
 if (summit.topic.includes("paix") && g.puissance) {
  for (const t of g.puissance.defense.tensions) {
   t.level = clamp(t.level - 16);
  }
  effect = " les tensions régionales baissent nettement.";
 } else if (summit.topic.includes("armements")) {
  P.race.capUntil = p4Day() + 180;
  P.race.index = clamp(P.race.index - 10);
  effect = " la course aux armements est plafonnée 6 mois.";
 } else if (summit.topic.includes("réfugiés")) {
  P.refugees.aid = clamp(P.refugees.aid + 10);
  P.reconstruction.fund += 800000;
  effect = " l'aide aux réfugiés est financée par les partenaires.";
 } else if (summit.topic.includes("cyber")) {
  P.cyber.defense = clamp(P.cyber.defense + 7);
  effect = " la défense cyber commune se renforce.";
 } else if (summit.topic.includes("commerce")) {
  for (const guest of summit.guests) {
   const m = (typeof getMarket === "function")
    ? getMarket(guest.code) : null;
   if (m) m.demand = clamp(m.demand + 6, 35, 200);
  }
  effect = " les marchés partenaires s'ouvrent davantage.";
 } else if (summit.topic.includes("pêche") && g.pack3) {
  g.pack3.fishery.stock = clamp(g.pack3.fishery.stock + 4, 0, 100);
  effect = " les zones de pêche communes sont protégées.";
 }
 for (const guest of summit.guests) {
  if (typeof lifeDiplo === "function") {
   const d = lifeDiplo(guest.code);
   d.relation = clamp(d.relation + 6, -100, 100);
  }
 }
 if (p4NationFounded()) {
  g.nation.popularity = clamp(g.nation.popularity + 1.5);
 }
 g.reputation = clamp(g.reputation + 1.5);
 p4Notify("gouvernement", "🌍 Accord signé au sommet sur " +
  summit.topic + " avec " + agreement.partners.join(", ") +
  " :" + effect + " Les diplomates ont évité bien des crises.",
  { page: "defense" });
 return record;
}

/* ---------- 60. Coups d'État si mauvaise gouvernance ---------- */

function p4DailyStability() {
 const P = p4Ensure();
 const S = P.stability;
 const governance = p4GovernanceScore();
 /* Griefs : mauvaise gouvernance, prix, réfugiés mal accueillis,
    parlement bloqué, presse en colère. */
 const grievanceTarget = clamp((58 - governance) * 1.5 +
  Math.max(0, P.refugees.present - 3000) / 220 +
  P.parliament.blocked * 0.4 + p4PressPressure() * 0.18 +
  (p4Conflict() ? 14 : 0), 0, 100);
 S.grievances = clamp(S.grievances +
  (grievanceTarget - S.grievances) * 0.03 + p4Between(-0.5, 0.5));
 /* Risque : griefs + armée mécontente + services secrets faibles
    - institutions solides (justice, parlement, IA de sécurité). */
 const riskTarget = clamp(S.grievances * 0.62 +
  Math.max(0, 52 - P.army.morale) * 0.45 +
  Math.max(0, 48 - P.parliament.trust) * 0.3 -
  P.justice.independence * 0.14 - p4IntelPower() * 0.12 -
  (S.juntaUntil > p4Day() ? 18 : 0), 0, 100);
 S.coupRisk = clamp(S.coupRisk +
  (riskTarget - S.coupRisk) * 0.045 + p4Between(-0.4, 0.4));
 if (S.coupRisk > 52 && p4Chance(0.06)) {
  p4Notify("gouvernement", "⚠️ Rumeurs de complot à " +
   p4NationName() + " : griefs à " + Math.round(S.grievances) +
   "/100, risque de coup d'État estimé à " +
   Math.round(S.coupRisk) + "/100. Réformes, dialogue et " +
   "institutions solides sont le meilleur rempart.",
   { page: "politique", urgent: S.coupRisk > 68 });
  if (p4NationFounded()) {
   const cost = Math.round(p4Between(600000, 2200000));
   p4Propose("gouvernement", "⚠️ Le risque de coup d'État " +
    "monte (" + Math.round(S.coupRisk) + "/100). Lancer des " +
    "réformes urgentes et un dialogue national pour " +
    money(cost) + " afin de faire retomber les griefs ?",
    "p4-reformes", "Lancer les réformes",
    { ref: "reformes-" + p4Day(), cost },
    { page: "politique", urgent: S.coupRisk > 68 });
  }
 }
 /* Tentative : seulement si le risque est durablement très haut.
    Conséquences graves mais jamais la fin de la partie. */
 if (S.coupRisk > 74 &&
     (S.lastCoupDay === 0 || p4Day() - S.lastCoupDay > 240) &&
     p4Chance(0.012)) {
  S.lastCoupDay = p4Day();
  S.attempts++; P.stats.coupAttempts++;
  const foiled = p4Chance(clamp(0.3 + p4IntelPower() / 180 +
   P.justice.independence / 260, 0.2, 0.9));
  if (foiled) {
   S.coupRisk = clamp(S.coupRisk - 26);
   S.grievances = clamp(S.grievances - 8);
   const ai = p4SecurityAIs()[0];
   p4Notify("gouvernement", "🛡️ Tentative de coup d'État " +
    "déjouée à " + p4NationName() + " : les services secrets" +
    (ai ? " et ton IA de sécurité " + ai.name : "") +
    " avaient repéré le complot, les institutions ont tenu. " +
    "Les putschistes présumés seront jugés publiquement.",
    { page: "politique", urgent: true });
   return;
  }
  P.stats.coups++;
  S.juntaUntil = p4Day() + random(60, 160);
  S.coupRisk = clamp(S.coupRisk - 34);
  S.grievances = clamp(S.grievances + 12);
  P.justice.independence = clamp(P.justice.independence - 14);
  P.parliament.trust = clamp(P.parliament.trust - 18);
  P.reconstruction.damage = clamp(P.reconstruction.damage + 12);
  g.happiness = clamp(g.happiness - 7);
  g.reputation = clamp(g.reputation - 4);
  const wasPresident = p4President();
  if (p4NationFounded() && wasPresident) {
   g.nation.president = false;
  }
  if (g.pack2 && g.pack2.treasury) {
   g.pack2.treasury.reserves = Math.round(
    g.pack2.treasury.reserves * 0.92);
  }
  for (const c of p4Countries()) {
   if (typeof lifeDiplo === "function") {
    const d = lifeDiplo(c.code);
    d.relation = clamp(d.relation - 9, -100, 100);
   }
  }
  p4Notify("gouvernement", "🚨 COUP D'ÉTAT à " + p4NationName() +
   " : des militaires prennent le pouvoir, le parlement est " +
   "suspendu, les partenaires étrangers condamnent et gèlent " +
   "une partie de l'aide. " + (wasPresident
    ? "Tu perds la présidence, tes entreprises continuent sous " +
      "surveillance. " : "") +
   "Les familles vivent dans l'incertitude : seule une " +
   "transition démocratique rapide peut ramener la confiance.",
   { page: "politique", urgent: true });
  /* Transition : élection anticipée programmée. */
  P.election.nextDay = Math.min(P.election.nextDay,
   S.juntaUntil + random(20, 60));
 }
 if (S.juntaUntil && S.juntaUntil <= p4Day()) {
  S.juntaUntil = 0;
  P.parliament.trust = clamp(P.parliament.trust + 8);
  p4Notify("gouvernement", "🕊️ Transition démocratique à " +
   p4NationName() + " : la junte rend le pouvoir, des élections " +
   "sont annoncées. Le pays respire, la reconstruction de la " +
   "confiance commence.", { page: "politique" });
 }
}

/* ---------- 61. Armée détaillée ---------- */

function p4ArmyPersonnel() {
 return p4Ensure().army.branches.reduce((s, b) =>
  s + p4Num(b.personnel), 0);
}
function p4ArmyPower() {
 const P = p4Ensure();
 const personnel = p4ArmyPersonnel();
 const equip = P.army.branches.length
  ? P.army.branches.reduce((s, b) => s + p4Num(b.equipment), 0) /
    P.army.branches.length : 40;
 return Math.round(clamp(personnel / 130 + equip * 0.42 +
  P.army.training * 0.34 + P.army.morale * 0.22 +
  P.army.logistics * 0.18 + P.airdef.aa * 0.16 +
  P.airdef.shield * 0.2, 0, 180));
}
function p4DailyArmy() {
 const P = p4Ensure();
 const A = P.army;
 const founded = p4NationFounded();
 /* Synchronisation avec l'armée existante (puissance.js) :
    effectifs, préparation, équipement et moral se répondent. */
 if (g.world && g.world.defense) {
  const target = Math.max(0, p4Num(g.world.defense.personnel));
  const current = p4ArmyPersonnel();
  if (target > 0 && current > 0 &&
      Math.abs(target - current) / current > 0.08) {
   for (const b of A.branches) {
    b.personnel = Math.max(0, Math.round(
     b.personnel * target / current));
   }
  }
  g.world.defense.personnel = p4ArmyPersonnel();
  g.world.defense.readiness = clamp(
   A.training * 0.45 + A.morale * 0.25 + A.logistics * 0.3);
 }
 if (g.puissance && g.puissance.defense) {
  const equip = A.branches.length
   ? A.branches.reduce((s, b) => s + p4Num(b.equipment), 0) /
     A.branches.length : 40;
  g.puissance.defense.equipment = clamp(
   (g.puissance.defense.equipment + equip) / 2);
  g.puissance.defense.morale = clamp(
   (g.puissance.defense.morale + A.morale) / 2);
 }
 const budgetLevel = (g.puissance && g.puissance.defense)
  ? p4Num(g.puissance.defense.budgetLevel, 1) : 1;
 const conflict = p4Conflict();
 for (const b of A.branches) {
  /* Recrutement volontaire, départs, retraite des vétérans. */
  const joins = Math.round(b.personnel *
   p4Between(0.0004, 0.0016) * (0.6 + A.recruitment / 90));
  const leaves = Math.round(b.personnel *
   p4Between(0.0003, 0.0012) *
   (conflict ? 1.7 : 1) * (A.morale < 42 ? 1.5 : 1));
  b.personnel = Math.max(40, b.personnel + joins - leaves);
  A.veterans += Math.max(0, Math.round(leaves * 0.4));
  P.stats.recruits += joins;
  b.morale = clamp(b.morale + (budgetLevel - 1) * 0.06 +
   (conflict ? -0.22 : 0.03) + p4Between(-0.35, 0.35));
  b.training = clamp(b.training + (budgetLevel >= 2 ? 0.09 : 0.02) +
   p4Between(-0.2, 0.28) - (conflict ? 0.05 : 0));
  b.equipment = clamp(b.equipment - 0.03 +
   (P.arms.stock > 20 ? 0.05 : 0) + p4Between(-0.15, 0.2));
 }
 A.morale = clamp(A.branches.reduce((s, b) => s + b.morale, 0) /
  Math.max(1, A.branches.length));
 A.training = clamp(A.branches.reduce((s, b) => s + b.training, 0) /
  Math.max(1, A.branches.length));
 A.logistics = clamp(A.logistics + p4Between(-0.4, 0.45) +
  (budgetLevel - 1) * 0.05 - (conflict ? 0.18 : 0));
 A.recruitment = clamp(A.recruitment +
  (p4QuartierMood() - 55) * 0.01 + p4Between(-0.5, 0.5));
 /* Coût quotidien : soldes, nourriture, entretien. Payé par la
    nation si elle existe, sinon par le pays hôte (autonome). */
 const personnel = p4ArmyPersonnel();
 A.lastCost = Math.round(personnel * 62 *
  [0.6, 1, 1.55, 2.3][budgetLevel] + A.logistics * 900);
 if (founded && personnel > 0) {
  if (g.nation.cash >= A.lastCost) g.nation.cash -= A.lastCost;
  else if (p4President()) g.cash -= Math.round(A.lastCost * 0.4);
 }
 /* Conflit : blessés et familles à soutenir, jamais de gloire. */
 if (conflict) {
  const hurt = random(0, 6);
  A.wounded += hurt;
  if (hurt > 0 && p4Chance(0.1)) {
   const cost = Math.round(p4Between(200000, 800000));
   p4Propose("gouvernement", "🏥 " + hurt + " soldat(s) " +
    "blessé(s) cette semaine dans le conflit avec " +
    conflict.name + ". Financer les soins et le soutien à " +
    "leurs familles pour " + money(cost) + " ?",
    "p4-familles", "Soutenir les familles",
    { ref: "familles-" + p4Day(), cost, hurt },
    { page: "defense" });
  }
 }
 if (A.morale < 34 && p4Chance(0.05)) {
  p4Notify("gouvernement", "🎖️ Moral des troupes bas (" +
   Math.round(A.morale) + "/100) : soldes en retard, familles " +
   "inquiètes, démissions en hausse. Un soldat mal soutenu " +
   "protège mal son pays.", { page: "defense" });
 }
}

/* ---------- 62. Industrie d'armement, ventes aux alliés ---------- */

function p4DailyArms() {
 const P = p4Ensure();
 const A = P.arms;
 A.scrutiny = clamp(A.scrutiny + p4Between(-0.5, 0.5) +
  p4PressPressure() * 0.004);
 let produced = 0;
 for (const f of A.factories) {
  const out = Math.round(f.capacity * p4Between(0.5, 1.05) *
   (0.6 + f.quality / 140));
  f.stock += out;
  produced += out;
  f.lastIncome = 0;
  f.quality = clamp(f.quality + p4Between(-0.25, 0.35) +
   (f.owner === "samuel" ? 0.04 : 0));
 }
 A.stock = A.factories.reduce((s, f) => s + f.stock, 0);
 /* Les alliés commandent : ventes encadrées, jamais aux pays
    en tension grave sans décision explicite de Samuel. */
 const allies = p4Allies();
 if (allies.length && A.stock > 12 && p4Chance(0.1)) {
  const ally = p4Pick(allies);
  const factory = [...A.factories].sort((a, b) =>
   b.stock - a.stock)[0];
  const units = Math.min(factory.stock, random(3, 18));
  if (units > 0) {
   const price = Math.round(units * p4Between(90000, 260000) *
    (0.7 + factory.quality / 120));
   factory.stock -= units;
   A.stock -= units;
   A.exports += units; P.stats.armsSold += units;
   A.exportRevenue += price;
   factory.lastIncome = price;
   factory.totalIncome += price;
   if (factory.owner === "samuel") {
    g.cash += Math.round(price * 0.72);
   }
   if (g.pack2 && g.pack2.treasury) {
    g.pack2.treasury.reserves += Math.round(price * 0.08);
   }
   if (typeof lifeDiplo === "function") {
    const d = lifeDiplo(ally.code);
    d.relation = clamp(d.relation + 2, -100, 100);
   }
   p4Notify("entreprise", "🏭 Vente d'équipement défensif à " +
    "l'allié " + ally.name + " : " + units + " × " +
    factory.kind + " pour " + money(price) +
    (factory.owner === "samuel"
     ? ", ta part : " + money(price * 0.72) : "") +
    ". Contrat public, usage défensif contrôlé.",
    { page: "defense" });
  }
 }
 /* Demande sensible : un pays en tension veut acheter. Décision
    au centre, avec le risque presse et justice en face. */
 if (A.factories.some(f => f.owner === "samuel") &&
     p4TensionMax() > 58 && A.stock > 15 && p4Chance(0.04)) {
  const price = Math.round(p4Between(1500000, 5200000));
  p4Propose("entreprise", "🏭 Un pays en tension grave propose " +
   money(price) + " pour ton équipement. L'argent est réel, " +
   "mais la presse et la justice surveillent (scrutin " +
   Math.round(A.scrutiny) + "/100) et des civils pourraient en " +
   "souffrir. Accepter cette vente sensible ?",
   "p4-vente-sensible", "Accepter la vente sensible",
   { ref: "vente-" + p4Day(), cost: 0, price },
   { page: "defense" });
 }
 /* Équipement pour ta propre armée : le stock entretient les
    branches, la logistique respire. */
 if (A.stock > 30 && p4NationFounded()) {
  const used = Math.min(8, Math.floor(A.stock / 6));
  const factory = [...A.factories].sort((a, b) =>
   b.stock - a.stock)[0];
  if (factory && used > 0) {
   factory.stock -= used;
   A.stock -= used;
   for (const b of P.army.branches) {
    b.equipment = clamp(b.equipment + 0.4);
   }
   P.army.logistics = clamp(P.army.logistics + 0.5);
  }
 }
 if (produced > 0 && p4Chance(0.015)) {
  p4Notify("entreprise", "🏭 Industrie de défense : " +
   produced + " équipements produits cette semaine, " +
   A.factories.reduce((s, f) => s + f.workers, 0) +
   " emplois d'usine, stock de " + A.stock +
   " unités. Les ventes aux alliés sont publiques et encadrées.",
   { page: "defense" });
 }
}

/* ---------- 63. Cyberattaques et ripostes ---------- */

function p4CyberPower() {
 const P = p4Ensure();
 return clamp(P.cyber.defense * 0.62 + P.cyber.resilience * 0.28 +
  p4SecurityAIPower() * 0.3 + P.intel.counter * 0.16, 0, 170);
}
function p4DailyCyber() {
 const P = p4Ensure();
 const C = P.cyber;
 const aiPower = p4SecurityAIPower();
 C.defense = clamp(C.defense + (aiPower > 0 ? 0.1 : -0.02) +
  p4Between(-0.3, 0.35));
 C.resilience = clamp(C.resilience + p4Between(-0.3, 0.4));
 const attackP = 0.012 + p4TensionMax() * 0.00022 +
  P.race.index * 0.00008 + (p4Conflict() ? 0.02 : 0);
 if (p4Chance(attackP)) {
  const target = p4Pick(P4_CYBER_TARGETS);
  const origin = p4Countries().length && p4Chance(0.65)
   ? p4Pick(p4Countries()) : null;
  const strength = Math.round(p4Between(28, 96) +
   p4TensionMax() * 0.18);
  const attack = { id: C.nextAttackId++, target,
   origin: origin ? origin.name : "un groupe criminel",
   code: origin ? origin.code : "", strength,
   day: p4Day(), repelled: false, damage: 0 };
  C.attacks.unshift(attack);
  C.attacks = C.attacks.slice(0, 20);
  C.lastTarget = target;
  P.stats.cyberAttacks++;
  const defense = p4CyberPower() + p4Between(-16, 16);
  if (defense >= strength) {
   attack.repelled = true;
   C.repelled++; P.stats.cyberRepelled++;
   const ai = p4SecurityAIs()[0];
   p4Notify("gouvernement", "💻 Cyberattaque contre " + target +
    " repoussée" + (ai ? " par ton IA de sécurité " + ai.name
     : " par les équipes de défense") + " (force " + strength +
    "). Origine probable : " + attack.origin +
    ". Aucun service interrompu.", { page: "defense" });
  } else {
   C.breached++;
   const damage = Math.round(p4Between(180000, 1600000) *
    (strength / 70));
   attack.damage = damage;
   g.cash -= Math.round(damage * 0.45);
   if (p4NationFounded()) {
    g.nation.cash -= Math.round(damage * 0.3);
   }
   /* Effets concrets sur l'infrastructure touchée. */
   if (target.includes("hôpitaux") && g.pack3) {
    for (const h of g.pack3.hospitals) h.queue += random(8, 30);
   }
   if (target.includes("banque") && g.pack2 &&
       g.pack2.treasury) {
    g.pack2.treasury.reserves = Math.max(0,
     g.pack2.treasury.reserves - Math.round(damage * 0.2));
   }
   if (target.includes("usines") && g.pack2 && g.pack2.chains) {
    for (const chain of Object.values(g.pack2.chains)) {
     chain.materials = Math.max(0,
      p4Num(chain.materials) - random(2, 9));
    }
   }
   if (target.includes("électrique") ||
       target.includes("eau")) {
    for (const q of (g.pack3 ? g.pack3.quartiers : [])) {
     q.services = clamp(q.services - 2.5);
     q.mood = clamp(q.mood - 1.5);
    }
   }
   C.resilience = clamp(C.resilience - 3);
   p4Notify("gouvernement", "💻 CYBERATTAQUE réussie contre " +
    target + " (origine probable : " + attack.origin +
    ") : services perturbés, dégâts estimés à " + money(damage) +
    ". Les équipes réparent, les habitants s'impatientent.",
    { page: "defense", urgent: true });
   if (p4NationFounded() && origin) {
    const cost = Math.round(p4Between(350000, 1200000));
    p4Propose("gouvernement", "💻 Riposte cyber proportionnée " +
     "contre les serveurs d'attaque de " + origin.name +
     " pour " + money(cost) + " ? Elle peut dissuader, mais " +
     "aussi escalader la tension. Tes IA de sécurité " +
     (p4SecurityAIs().length ? "sont prêtes" : "sont absentes : " +
      "risque plus élevé") + ".",
     "p4-riposte", "Autoriser la riposte",
     { ref: "riposte-" + attack.id, attackId: attack.id,
      code: origin.code, cost },
     { page: "defense", urgent: true });
   }
  }
 }
}

/* ---------- 64. Défense antiaérienne, bouclier antimissile ---------- */

function p4DailyAirDef() {
 const P = p4Ensure();
 const D = P.airdef;
 D.radars = clamp(D.radars + p4Between(-0.3, 0.4) +
  (p4SecurityAIPower() > 0 ? 0.05 : 0));
 D.aa = clamp(D.aa + p4Between(-0.2, 0.3));
 D.shield = clamp(D.shield + p4Between(-0.12, 0.2));
 if (D.interceptors < 40 && p4NationFounded() &&
     p4Chance(0.05)) {
  D.interceptors += random(1, 4);
 }
 /* Alerte aérienne : seulement en tension grave ou conflit.
    Ton responsable : on protège les civils, on ne célèbre rien. */
 const danger = p4Conflict() ? 0.05
  : p4TensionMax() > 72 ? 0.016 : 0;
 if (danger && p4Chance(danger)) {
  D.alerts++; P.stats.airAlerts++;
  D.lastAlertDay = p4Day();
  const shieldPower = D.aa * 0.55 + D.shield * 0.7 +
   D.radars * 0.35 + Math.min(24, D.interceptors * 1.2) +
   p4Between(-14, 14);
  const threat = p4Between(38, 105);
  if (shieldPower >= threat && D.interceptors > 0) {
   D.interceptors--;
   D.intercepted++; P.stats.intercepted++;
   p4Notify("gouvernement", "🛡️ Alerte aérienne : un engin " +
    "hostile a été intercepté loin des zones habitées grâce " +
    "aux radars et au bouclier antimissile. Aucune victime, " +
    "les familles sont soulagées. Intercepteurs restants : " +
    D.interceptors + ".", { page: "defense" });
  } else {
   const damage = Math.round(p4Between(600000, 3800000));
   P.reconstruction.damage = clamp(
    P.reconstruction.damage + p4Between(4, 11));
   P.reconstruction.debt += Math.round(damage * 0.5);
   g.happiness = clamp(g.happiness - 3.5);
   if (g.pack3) {
    const q = p4Pick(g.pack3.quartiers);
    q.mood = clamp(q.mood - 7);
    q.services = clamp(q.services - 6);
    q.security = clamp(q.security - 5);
   }
   const fled = random(40, 420);
   P.refugees.present += fled;
   P.refugees.arrived += fled;
   P.stats.refugeesArrived += fled;
   p4Notify("gouvernement", "🚨 Frappe aérienne sur une zone " +
    "périphérique : dégâts estimés à " + money(damage) + ", " +
    fled + " habitants ont fui leur quartier. Les secours et " +
    "les hôpitaux sont mobilisés, la reconstruction coûtera " +
    "cher. Renforcer la défense antiaérienne devient urgent.",
    { page: "defense", urgent: true });
  }
 }
}

/* ---------- 65. Forces spéciales, missions secrètes ---------- */

function p4DailySpecial() {
 const P = p4Ensure();
 const S = P.special;
 for (const unit of S.units) {
  unit.skill = clamp(unit.skill + p4Between(-0.2, 0.35));
  unit.secrecy = clamp(unit.secrecy + p4Between(-0.3, 0.3));
 }
 for (const mission of [...S.missions]) {
  if (mission.status !== "en cours") continue;
  mission.progress = clamp(mission.progress +
   p4Between(5, 16) * (0.7 + mission.skill / 130));
  if (mission.progress >= 100) {
   mission.status = "terminée";
   S.done++; P.stats.specialMissions++;
   const unit = S.units.find(u => u.id === mission.unitId);
   if (unit) unit.busyUntil = 0;
   const success = p4Chance(clamp(0.45 + mission.skill / 240 +
    p4IntelPower() / 320 - mission.risk / 300, 0.18, 0.94));
   if (success) {
    if (mission.kind.includes("otages") ||
        mission.kind.includes("évacuer")) {
     g.reputation = clamp(g.reputation + 2.5);
     g.happiness = clamp(g.happiness + 1.5);
    }
    if (mission.kind.includes("gang") && g.pack3) {
     const gang = g.pack3.gangs.find(x => x.active);
     if (gang) gang.strength = clamp(gang.strength - 12);
    }
    if (mission.kind.includes("convoi")) {
     P.refugees.aid = clamp(P.refugees.aid + 5);
    }
    p4Notify("gouvernement", "🎖️ Mission spéciale réussie : " +
     mission.kind + ". Les personnes concernées sont en " +
     "sécurité, l'unité rentre sans bruit. Aucun détail ne " +
     "sera publié.", { page: "defense" });
   } else {
    S.exposed++;
    if (g.pack3) {
     g.pack3.press.pressure = clamp(g.pack3.press.pressure + 6);
    }
    g.reputation = clamp(g.reputation - 2);
    p4Notify("gouvernement", "🎖️ Mission spéciale compromise : " +
     mission.kind + " a échoué et la presse l'a appris. " +
     "L'unité est rapatriée, une enquête interne est ouverte. " +
     "La prudence doit primer sur l'audace.",
     { page: "defense" });
   }
  }
 }
 S.missions = S.missions.slice(0, 16);
 /* Proposition de mission quand le contexte l'appelle. */
 const free = S.units.find(u => !u.busyUntil ||
  u.busyUntil <= p4Day());
 if (p4NationFounded() && free &&
     !S.missions.some(m => m.status === "en cours") &&
     (p4TensionMax() > 62 || P.refugees.present > 4000 ||
      (g.pack3 && g.pack3.gangs.some(x => x.active &&
       x.strength > 72))) && p4Chance(0.04)) {
  const kind = P.refugees.present > 4000
   ? "protéger un convoi humanitaire"
   : g.pack3 && g.pack3.gangs.some(x => x.active &&
     x.strength > 72)
   ? "appuyer la police contre un gang armé"
   : p4Pick(P4_SPECIAL_MISSIONS);
  const cost = Math.round(p4Between(400000, 1400000));
  p4Propose("gouvernement", "🎖️ Tes forces spéciales (" +
   free.name + ", niveau " + Math.round(free.skill) +
   "/100) proposent une mission secrète : " + kind + ", pour " +
   money(cost) + ". Objectif : protéger des vies, pas faire " +
   "la guerre. Autoriser ?",
   "p4-speciale", "Autoriser la mission",
   { ref: "speciale-" + p4Day(), unitId: free.id, kind, cost },
   { page: "defense" });
 }
}
function p4LaunchSpecial(unitId, kind, cost) {
 const P = p4Ensure();
 const unit = P.special.units.find(u => u.id === unitId) ||
  P.special.units[0];
 if (!unit) return null;
 unit.busyUntil = p4Day() + 21;
 const mission = { id: P.special.nextMissionId++,
  unitId: unit.id, unitName: unit.name,
  kind: kind || p4Pick(P4_SPECIAL_MISSIONS),
  skill: unit.skill, risk: Math.round(p4Between(25, 75)),
  progress: 0, cost: cost || 0, status: "en cours",
  startedDay: p4Day() };
 P.special.missions.unshift(mission);
 return mission;
}

/* ---------- 66. Mercenaires et sociétés militaires privées ---------- */

function p4DailySmp() {
 const P = p4Ensure();
 for (const co of P.smp.companies) {
  co.reputation = clamp(co.reputation + p4Between(-0.5, 0.5));
  co.discipline = clamp(co.discipline + p4Between(-0.4, 0.4));
  co.guards = Math.max(30, Math.round(co.guards *
   (1 + p4Between(-0.004, 0.006))));
  co.price = Math.max(60000, Math.round(co.price *
   (1 + p4Between(-0.01, 0.012) +
    (p4TensionMax() > 60 ? 0.008 : 0))));
 }
 /* Nouvelle société : le marché de la sécurité privée grandit
    avec les tensions et les gangs. */
 if (P.smp.companies.length < 8 && p4Chance(0.004)) {
  const co = p4MakeSmp();
  P.smp.companies.push(co);
  p4Notify("entreprise", "🛡️ Nouvelle société militaire privée : " +
   co.name + " (" + co.guards + " gardes, réputation " +
   Math.round(co.reputation) + "/100). Le parlement veut " +
   "encadrer ce secteur sensible.", { page: "defense" });
 }
 for (const contract of [...P.smp.contracts]) {
  if (contract.status !== "actif") continue;
  const co = P.smp.companies.find(c => c.id === contract.companyId);
  if (p4Day() >= contract.untilDay) {
   contract.status = "terminé";
   p4Notify("entreprise", "🛡️ Contrat terminé avec " +
    contract.companyName + " (" + contract.mission +
    ") : les gardes se retirent, le site repasse sous " +
    "surveillance ordinaire.", { page: "defense" });
   continue;
  }
  /* Effet protecteur réel : moins de vols, quartiers plus sûrs. */
  if (g.pack3 && contract.mission.includes("quartier")) {
   const q = g.pack3.quartiers.find(x =>
    x.name === contract.quartier);
   if (q) q.security = clamp(q.security + 0.06);
  }
  /* Incident : société peu disciplinée = risque pour Samuel. */
  const incidentP = co
   ? clamp((72 - co.discipline) * 0.00045, 0.001, 0.03) : 0.01;
  if (p4Chance(incidentP)) {
   P.smp.incidents++;
   if (co) { co.incidents++; co.reputation = clamp(co.reputation - 7); }
   g.reputation = clamp(g.reputation - 2);
   if (g.pack3) {
    g.pack3.press.pressure = clamp(g.pack3.press.pressure + 5);
   }
   const cost = Math.round(p4Between(250000, 900000));
   p4Notify("entreprise", "⚠️ Incident impliquant " +
    contract.companyName + " (" + contract.mission +
    ") : un garde a outrepassé ses ordres, les journaux " +
    "enquêtent. Ta réputation en prend un coup.",
    { page: "defense" });
   p4Propose("entreprise", "⚠️ Après l'incident de " +
    contract.companyName + ", indemniser les victimes et " +
    "rompre le contrat pour " + money(cost) +
    ", ou laisser la justice suivre son cours ?",
    "p4-smp-incident", "Indemniser et rompre",
    { ref: "smp-incident-" + contract.id,
     contractId: contract.id, cost }, { page: "defense" });
  }
 }
 P.smp.contracts = P.smp.contracts.slice(0, 16);
}

/* ---------- 68. Réfugiés de guerre dans la ville ---------- */

function p4DailyRefugees() {
 const P = p4Ensure();
 const R = P.refugees;
 const conflict = p4Conflict();
 /* Arrivées : conflit de Samuel, guerre voisine autonome, ou
    catastrophe. Des familles fuient, jamais des chiffres. */
 let arrivals = 0;
 if (conflict) arrivals += random(15, 160);
 else if (p4Chance(0.02)) arrivals += random(30, 320);
 else if (p4Chance(0.08)) arrivals += random(0, 18);
 if (arrivals > 0) {
  R.present += arrivals;
  R.arrived += arrivals;
  R.lastArrivals = arrivals;
  P.stats.refugeesArrived += arrivals;
  /* Répartition dans les camps, nouveau camp si saturation. */
  let left = arrivals;
  for (const camp of R.camps) {
   const room = Math.max(0, camp.capacity - camp.people);
   const put = Math.min(room, left);
   camp.people += put;
   left -= put;
   if (!left) break;
  }
  if (left > 0 && R.camps.length < 8) {
   const camp = p4MakeCamp();
   camp.people = Math.min(camp.capacity, left);
   R.camps.push(camp);
   p4Notify("ville", "🏕️ Nouveau camp d'accueil ouvert : " +
    camp.name + " à " + camp.quartier + " pour les familles " +
    "qui fuient la guerre. Eau, nourriture et soins d'abord.",
    { page: "defense" });
  }
  if (arrivals >= 60) {
   p4Notify("ville", "🏕️ " + arrivals + " réfugiés de guerre " +
    "sont arrivés dans la ville" + (conflict
     ? " à cause du conflit avec " + conflict.name : "") +
    " : des familles avec enfants, épuisées. Total accueilli : " +
    R.present.toLocaleString("fr-FR") + " personnes.",
    { page: "defense" });
   const cost = Math.round(arrivals * p4Between(900, 2200));
   p4Propose("ville", "🏕️ " + arrivals + " nouveaux réfugiés : " +
    "financer nourriture, eau, abris et soins pour " +
    money(cost) + " ? L'aide humanitaire protège aussi la " +
    "paix des quartiers d'accueil.",
    "p4-refugies", "Financer l'aide d'urgence",
    { ref: "refugies-" + p4Day(), cost, arrivals },
    { page: "defense" });
  }
 } else {
  R.lastArrivals = 0;
 }
 /* Conditions des camps : aide, saturation, hôpitaux. */
 for (const camp of R.camps) {
  const saturation = camp.people / Math.max(1, camp.capacity);
  camp.conditions = clamp(camp.conditions +
   (R.aid - 45) * 0.02 - Math.max(0, saturation - 0.85) * 1.6 +
   p4Between(-0.5, 0.5));
  camp.aid = clamp(camp.aid + (R.aid - camp.aid) * 0.04);
  if (g.pack3 && camp.people > 800) {
   const hosp = g.pack3.hospitals.find(h =>
    h.quartier === camp.quartier);
   if (hosp && p4Chance(0.2)) hosp.queue += random(1, 6);
  }
 }
 R.aid = clamp(R.aid + p4Between(-0.4, 0.35));
 /* Intégration : travail, école, langue. Les réfugiés deviennent
    voisins, commerçants, soignants. */
 const integrating = Math.round(R.present *
  p4Between(0.001, 0.004) * (0.5 + R.integration / 80) *
  (0.6 + p4QuartierMood() / 110));
 if (integrating > 0) {
  R.present = Math.max(0, R.present - integrating);
  R.integrated += integrating;
  P.stats.refugeesIntegrated += integrating;
  let left = integrating;
  for (const camp of R.camps) {
   const take = Math.min(camp.people, left);
   camp.people -= take;
   left -= take;
   if (!left) break;
  }
  if (g.population && Number.isFinite(g.population.count)) {
   g.population.count += integrating;
  }
  if (integrating >= 25 && p4Chance(0.25)) {
   p4Notify("ville", "🌱 " + integrating + " réfugiés " +
    "s'intègrent durablement : emplois, école des enfants, " +
    "petits commerces dans les quartiers. L'accueil devient " +
    "une richesse.", { page: "defense" });
  }
 }
 /* Retours volontaires quand la paix revient. */
 if (!conflict && R.present > 0 && p4Chance(0.05)) {
  const back = Math.round(R.present * p4Between(0.005, 0.02));
  if (back > 0) {
   R.present -= back;
   R.returned += back;
   let left = back;
   for (const camp of R.camps) {
    const take = Math.min(camp.people, left);
    camp.people -= take;
    left -= take;
    if (!left) break;
   }
   p4Notify("ville", "🕊️ " + back + " réfugiés rentrent " +
    "volontairement chez eux, la paix tenant bon. Des adieux " +
    "émus dans les camps et les quartiers.", { page: "defense" });
  }
 }
 R.integration = clamp(R.integration + p4Between(-0.35, 0.45) +
  (R.aid - 45) * 0.008);
 /* Tension d'accueil si camps saturés et aide faible. */
 const saturation = R.camps.length
  ? R.camps.reduce((s, c) => s + c.people, 0) /
    Math.max(1, R.camps.reduce((s, c) => s + c.capacity, 0)) : 0;
 if (saturation > 0.92 && R.aid < 42 && p4Chance(0.06)) {
  P.stability.grievances = clamp(P.stability.grievances + 3);
  if (g.pack3) {
   for (const q of g.pack3.quartiers) {
    q.mood = clamp(q.mood - 0.8);
   }
  }
  p4Notify("ville", "🏕️ Camps de réfugiés saturés et aide " +
   "insuffisante : files pour l'eau, tensions avec les " +
   "quartiers voisins. Il faut des moyens, vite.",
   { page: "defense" });
 }
}

/* ---------- 69. Reconstruction, dette, réparations ---------- */

function p4DailyReconstruction() {
 const P = p4Ensure();
 const R = P.reconstruction;
 const conflict = p4Conflict();
 if (conflict) {
  R.damage = clamp(R.damage + p4Between(0.15, 0.55));
  R.debt += Math.round(p4Between(120000, 520000));
 }
 /* Réparations : l'agresseur paie quand un traité l'impose,
    ou Samuel paie si son pays est reconnu responsable. */
 if (R.reparationsDue > 0 && p4Chance(0.08)) {
  const paid = Math.min(R.reparationsDue,
   Math.round(R.reparationsDue * p4Between(0.04, 0.12)));
  R.reparationsDue -= paid;
  R.fund += paid;
  p4Notify("gouvernement", "🕊️ Réparations reçues : " +
   money(paid) + " versés au fonds de reconstruction. L'argent " +
   "ira aux logements et aux écoles des familles touchées.",
   { page: "defense" });
 }
 if (R.reparationsOwed > 0) {
  const due = Math.min(R.reparationsOwed,
   Math.round(R.reparationsOwed * 0.01) + 20000);
  if (p4PayState(due)) {
   R.reparationsOwed -= due;
  } else {
   R.debt += due;
  }
 }
 /* Service de la dette : intérêts quotidiens, remboursement
    quand la caisse le permet. */
 if (R.debt > 0) {
  R.debt = Math.round(R.debt * 1.0006);
  const repay = Math.min(R.debt, Math.round(R.debt * 0.004) +
   15000);
  if (p4NationFounded() && g.nation.cash > repay * 3) {
   g.nation.cash -= repay;
   R.debt -= repay;
   P.stats.debtPaid += repay;
  }
  if (R.debt > 60000000 && p4Chance(0.02)) {
   p4Notify("gouvernement", "💸 Dette de reconstruction " +
    "lourde : " + money(R.debt) + ". Chaque franc d'intérêts " +
    "est un franc en moins pour les écoles et les hôpitaux. " +
    "La guerre coûte longtemps après les armes.",
    { page: "defense" });
  }
 }
 /* Projets en cours : les familles voient les murs remonter. */
 for (const project of [...R.projects]) {
  if (project.status !== "en cours") continue;
  project.progress = clamp(project.progress +
   p4Between(0.8, 2.6) * (0.7 + R.fund / 8000000));
  if (project.progress >= 100) {
   project.status = "terminé";
   R.rebuilt++;
   P.stats.projectsDone++;
   R.damage = clamp(R.damage - p4Between(3, 8));
   g.happiness = clamp(g.happiness + 1.6);
   if (g.pack3) {
    for (const q of g.pack3.quartiers) {
     q.mood = clamp(q.mood + 0.7);
     q.services = clamp(q.services + 0.8);
    }
   }
   p4Notify("ville", "🏗️ Reconstruction terminée : " +
    project.kind + " (" + project.partner + "). Les familles " +
    "retrouvent un toit, une école, un marché. Dégâts restants " +
    "estimés : " + Math.round(R.damage) + "/100.",
    { page: "defense" });
  }
 }
 R.projects = R.projects.slice(0, 18);
 /* Lancement autonome par l'État et les partenaires quand les
    dégâts sont là ; Samuel peut cofinancer via les propositions. */
 if (R.damage > 14 &&
     R.projects.filter(p => p.status === "en cours").length < 3 &&
     p4Chance(0.07)) {
  const project = { id: R.nextProjectId++,
   kind: p4Pick(P4_RECON_KINDS),
   partner: p4Pick(["l'État", "une ONG partenaire",
    "la coopération régionale", "les communes"]),
   cost: Math.round(p4Between(700000, 3500000)),
   progress: 0, status: "en cours", samuelShare: 0,
   startedDay: p4Day() };
  R.projects.unshift(project);
  R.fund = Math.max(0, R.fund - Math.round(project.cost * 0.3));
  p4Notify("ville", "🏗️ Chantier de reconstruction lancé : " +
   project.kind + " avec " + project.partner + " (" +
   money(project.cost) + "). Emplois locaux, matériaux des " +
   "quartiers, priorité aux familles.", { page: "defense" });
  if (R.damage > 30) {
   const cost = Math.round(project.cost * 0.4);
   p4Propose("ville", "🏗️ Dégâts de guerre à " +
    Math.round(R.damage) + "/100, dette de " + money(R.debt) +
    ". Cofinancer « " + project.kind + " » pour " +
    money(cost) + " et accélérer le retour des familles ?",
    "p4-reconstruction", "Cofinancer la reconstruction",
    { ref: "recon-" + project.id, projectId: project.id, cost },
    { page: "defense" });
  }
 }
}

/* ---------- 70. Course aux armements avec les rivaux ---------- */

function p4DailyRace() {
 const P = p4Ensure();
 const race = P.race;
 const capped = race.capUntil > p4Day();
 const myPower = p4ArmyPower();
 const powers = (g.puissance && g.puissance.defense)
  ? g.puissance.defense.powers : {};
 const codes = Object.keys(powers);
 const rivalAvg = codes.length
  ? codes.reduce((s, c) => s + p4Num(powers[c]), 0) / codes.length
  : 40;
 /* Indice : écart de puissance, tensions, programmes rivaux. */
 const target = clamp(28 + Math.max(0, myPower - rivalAvg) * 0.35 +
  p4TensionMax() * 0.32 + race.programs.length * 4 -
  (capped ? 22 : 0), 0, 100);
 race.index = clamp(race.index +
  (target - race.index) * 0.03 + p4Between(-0.4, 0.4));
 /* Programmes rivaux autonomes : chaque pays réagit aux autres. */
 if (!capped && race.programs.length < 7 &&
     p4Chance(0.008 + race.index * 0.00012)) {
  const countries = p4Countries();
  if (countries.length) {
   const country = p4Pick(countries);
   const program = { id: race.nextProgramId++,
    country: country.name, code: country.code,
    kind: p4Pick(P4_RACE_PROGRAMS),
    progress: Math.round(p4Between(8, 30)),
    startedDay: p4Day() };
   race.programs.unshift(program);
   race.alerts++; P.stats.raceAlerts++;
   if (powers[country.code] !== undefined) {
    powers[country.code] = clamp(powers[country.code] + 3, 5, 140);
   }
   p4Notify("gouvernement", "🚀 Course aux armements : " +
    country.name + " lance un programme de " + program.kind +
    ". Les voisins surveillent, les budgets de défense " +
    "gonflent partout. Un accord de limitation vaudrait mieux " +
    "que cette spirale.", { page: "defense" });
  }
 }
 for (const program of [...race.programs]) {
  program.progress = clamp(program.progress +
   p4Between(0.2, 1.1) * (capped ? 0.25 : 1));
  if (program.progress >= 100) {
   race.programs = race.programs.filter(p => p !== program);
   if (powers[program.code] !== undefined) {
    powers[program.code] = clamp(powers[program.code] + 6, 5, 140);
   }
   p4Notify("gouvernement", "🚀 " + program.country +
    " a terminé son programme de " + program.kind +
    ". L'équilibre régional bouge, la diplomatie doit suivre " +
    "avant que les budgets ne s'emballent.",
    { page: "defense" });
  }
 }
 if (race.index > 72 && p4Chance(0.04)) {
  p4Notify("gouvernement", "🚀 Course aux armements " +
   "préoccupante (indice " + Math.round(race.index) +
   "/100) : chaque pays s'arme parce que l'autre s'arme. " +
   "Propose une limitation au prochain sommet international.",
   { page: "defense" });
 }
 if (capped && race.capUntil - p4Day() === 7) {
  p4Notify("gouvernement", "🕊️ L'accord de limitation des " +
   "armements expire dans 7 jours. Le renouveler au sommet " +
   "éviterait de relancer la spirale.", { page: "defense" });
 }
}

/* ---------- Moteur quotidien ---------- */

function p4Daily() {
 if (!g) return;
 const P = p4Ensure();
 p4Offers();
 const systems = [
  p4DailyParties, p4DailyParliament, p4DailyJustice,
  p4DailyIntel, p4DailySummits, p4DailyStability,
  p4DailyArmy, p4DailyArms, p4DailyCyber, p4DailyAirDef,
  p4DailySpecial, p4DailySmp, p4DailyRefugees,
  p4DailyReconstruction, p4DailyRace
 ];
 for (const system of systems) {
  try { system(); } catch (e) { /* un système ne bloque jamais les autres */ }
 }
 /* Hygiène numérique : aucun NaN ne survit à la journée. */
 if (!Number.isFinite(g.cash)) g.cash = 0;
 if (g.nation && !Number.isFinite(g.nation.cash)) {
  g.nation.cash = 0;
 }
 if (g.nation) {
  g.nation.popularity = clamp(p4Num(g.nation.popularity, 55));
 }
 g.reputation = clamp(p4Num(g.reputation, 35));
 g.happiness = clamp(p4Num(g.happiness, 70));
 for (const p of P.parties) {
  p.popularity = clamp(p4Num(p.popularity, 10), 0, 100);
  p.funds = Math.max(0, Math.round(p4Num(p.funds)));
  p.members = Math.max(0, Math.round(p4Num(p.members)));
 }
 P.parliament.trust = clamp(p4Num(P.parliament.trust, 52));
 P.justice.independence = clamp(p4Num(P.justice.independence, 58));
 P.intel.level = clamp(p4Num(P.intel.level, 34));
 P.intel.counter = clamp(p4Num(P.intel.counter, 38));
 P.stability.coupRisk = clamp(p4Num(P.stability.coupRisk, 8));
 P.stability.grievances = clamp(p4Num(P.stability.grievances, 24));
 P.army.morale = clamp(p4Num(P.army.morale, 56));
 P.army.training = clamp(p4Num(P.army.training, 44));
 P.cyber.defense = clamp(p4Num(P.cyber.defense, 36));
 P.airdef.aa = clamp(p4Num(P.airdef.aa, 22));
 P.airdef.shield = clamp(p4Num(P.airdef.shield, 8));
 P.airdef.interceptors = Math.max(0,
  Math.round(p4Num(P.airdef.interceptors)));
 P.refugees.present = Math.max(0,
  Math.round(p4Num(P.refugees.present)));
 P.reconstruction.damage = clamp(p4Num(P.reconstruction.damage));
 P.reconstruction.debt = Math.max(0,
  Math.round(p4Num(P.reconstruction.debt)));
 P.race.index = clamp(p4Num(P.race.index, 30));
 if (P.parties.length > 14) {
  P.parties = P.parties.filter(p => p.active).slice(0, 14);
 }
 if (P.smp.companies.length > 10) {
  P.smp.companies = P.smp.companies.slice(-10);
 }
 if (P.arms.factories.length > 10) {
  P.arms.factories = P.arms.factories.slice(-10);
 }
 if (P.refugees.camps.length > 10) {
  P.refugees.camps = P.refugees.camps.slice(-10);
 }
}

/* ---------- Décisions du centre : exécution ---------- */

function p4ExecuteAction(action, approved) {
 const P = p4Ensure();
 const p = action.payload || {};
 switch (action.kind) {
  case "p4-loi": {
   const bill = P.parliament.bills.find(b => b.id === p.billId);
   if (!approved) return "Tu laisses les députés décider seuls.";
   if (!p4Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (bill) {
    bill.samuelStance = 6;
    bill.support = clamp(bill.support + 7, 2, 97);
   }
   P.arms.scrutiny = clamp(P.arms.scrutiny + 2);
   p4Notify("gouvernement", "🏛️ Campagne d'information auprès " +
    "des députés (" + money(p.cost) + ") : ton point de vue " +
    "est entendu en commission, en toute transparence.",
    { page: "politique" });
   return "Campagne auprès des députés financée.";
  }
  case "p4-justice": {
   const c = P.justice.cases.find(x => x.id === p.caseId);
   if (!approved) {
    return "Pas d'accord amiable : le procès suit son cours, " +
     "la justice indépendante tranchera.";
   }
   if (!p4Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (c && c.status === "en cours") {
    c.status = "réglé à l'amiable";
    c.settled = true;
   }
   P.stats.fines += p.cost;
   p4Notify("gouvernement", "⚖️ Dossier « " +
    (c ? c.kind : "judiciaire") + " » réglé à l'amiable pour " +
    money(p.cost) + " : indemnisation des victimes, dossier " +
    "clos sans aveu.", { page: "politique" });
   return "Dossier réglé à l'amiable.";
  }
  case "p4-espionnage": {
   if (!approved) return "Opération refusée : prudence d'abord.";
   if (!p4PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   const op = p4LaunchOp(p.kind || "renseignement", p.cost);
   p4Notify("gouvernement", "🕵️ Opération « " + op.name +
    " » autorisée (" + money(p.cost) + ")" +
    (op.aiName ? ", pilotée par ton IA " + op.aiName : "") +
    ". Discrétion absolue.", { page: "defense" });
   return "Opération de renseignement lancée.";
  }
  case "p4-sommet": {
   const summit = P.summits.current;
   if (!approved) {
    return "Position prudente au sommet : pas de concession " +
     "pour l'instant.";
   }
   if (!p4PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (summit) {
    summit.progress = clamp(summit.progress + 26);
    for (const guest of summit.guests) {
     guest.stance = "favorable";
    }
   }
   p4Notify("gouvernement", "🌍 Proposition ambitieuse au " +
    "sommet (" + money(p.cost) + " de concessions) : les " +
    "délégations saluent le geste, l'accord se rapproche.",
    { page: "defense" });
   return "Accord ambitieux proposé au sommet.";
  }
  case "p4-reformes": {
   if (!approved) {
    P.stability.grievances = clamp(P.stability.grievances + 3);
    return "Pas de réformes : les griefs continuent de monter.";
   }
   if (!p4PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   P.stability.reforms++;
   P.stability.grievances = clamp(P.stability.grievances - 16);
   P.stability.coupRisk = clamp(P.stability.coupRisk - 14);
   P.parliament.trust = clamp(P.parliament.trust + 6);
   if (p4NationFounded()) {
    g.nation.popularity = clamp(g.nation.popularity + 4);
   }
   g.happiness = clamp(g.happiness + 2.5);
   p4Notify("gouvernement", "🕊️ Réformes urgentes et dialogue " +
    "national (" + money(p.cost) + ") : écoute des quartiers, " +
    "mesures sur les prix, transparence. Le risque de coup " +
    "d'État retombe, la confiance revient peu à peu.",
    { page: "politique" });
   return "Réformes lancées, risque en baisse.";
  }
  case "p4-riposte": {
   if (!approved) {
    return "Pas de riposte : réparation et défense renforcée " +
     "d'abord, pas d'escalade.";
   }
   if (!p4PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   const aiBoost = p4SecurityAIPower();
   const success = p4Chance(clamp(0.4 + aiBoost / 160, 0.3, 0.9));
   if (success) {
    P.cyber.defense = clamp(P.cyber.defense + 5);
    P.race.index = clamp(P.race.index - 3);
    p4Notify("gouvernement", "💻 Riposte cyber réussie : les " +
     "serveurs d'attaque sont neutralisés, sans toucher aux " +
     "infrastructures civiles. La dissuasion fonctionne.",
     { page: "defense" });
    return "Riposte réussie, attaquants neutralisés.";
   }
   if (g.puissance && p.code) {
    const t = g.puissance.defense.tensions.find(x =>
     x.code === p.code);
    if (t) t.level = clamp(t.level + 9);
    else if (typeof puisSpawnTension === "function" &&
        p4Chance(0.5)) {
     /* La tension naîtra par le moteur existant. */
    }
   }
   P.race.index = clamp(P.race.index + 5);
   p4Notify("gouvernement", "💻 Riposte repérée : la tension " +
    "monte d'un cran, les diplomates doivent recoller les " +
    "morceaux. L'escalade cyber est un risque réel.",
    { page: "defense" });
   return "Riposte repérée, tension en hausse.";
  }
  case "p4-speciale": {
   if (!approved) return "Mission refusée : prudence d'abord.";
   if (!p4PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   const mission = p4LaunchSpecial(p.unitId, p.kind, p.cost);
   p4Notify("gouvernement", "🎖️ Mission spéciale autorisée : " +
    p.kind + " (" + money(p.cost) + "). Objectif : protéger " +
    "des vies. Silence radio jusqu'au retour.",
    { page: "defense" });
   return mission ? "Forces spéciales en mission."
    : "Aucune unité disponible.";
  }
  case "p4-vente-sensible": {
   if (!approved) {
    g.reputation = clamp(g.reputation + 2);
    P.arms.scrutiny = clamp(P.arms.scrutiny - 6);
    p4Notify("entreprise", "🏭 Vente sensible refusée : tu " +
     "renonces à " + money(p.price) + " pour ne pas alimenter " +
     "un conflit. La presse salue la décision, les familles " +
     "des zones touchées aussi.", { page: "defense" });
    return "Vente sensible refusée, réputation renforcée.";
   }
   g.cash += Math.round(p.price * 0.72);
   P.arms.exports += 10; P.stats.armsSold += 10;
   P.arms.exportRevenue += p.price;
   P.arms.scrutiny = clamp(P.arms.scrutiny + 16);
   g.reputation = clamp(g.reputation - 4);
   if (g.pack3) {
    g.pack3.press.pressure = clamp(g.pack3.press.pressure + 9);
   }
   p4Notify("entreprise", "🏭 Vente sensible acceptée (" +
    money(p.price) + ") : l'argent rentre, mais les journaux " +
    "enquêtent et la justice peut s'en mêler. Chaque franc " +
    "aura un prix d'image.", { page: "defense" });
   return "Vente sensible acceptée, scrutin en hausse.";
  }
  case "p4-smp-incident": {
   const contract = P.smp.contracts.find(c =>
    c.id === p.contractId);
   if (!approved) {
    g.reputation = clamp(g.reputation - 1.5);
    return "Pas d'indemnisation : la justice et la presse " +
     "suivront l'affaire.";
   }
   if (!p4Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (contract) contract.status = "rompu";
   g.reputation = clamp(g.reputation + 1.5);
   p4Notify("entreprise", "🛡️ Victimes indemnisées (" +
    money(p.cost) + ") et contrat rompu avec " +
    (contract ? contract.companyName : "la société") +
    ". La sécurité privée doit rester irréprochable.",
    { page: "defense" });
   return "Victimes indemnisées, contrat rompu.";
  }
  case "p4-refugies": {
   if (!approved) {
    P.refugees.aid = clamp(P.refugees.aid - 4);
    if (g.pack3) {
     for (const q of g.pack3.quartiers) {
      q.mood = clamp(q.mood - 1);
     }
    }
    return "Pas d'aide d'urgence : les camps serrent la " +
     "ceinture, les quartiers s'inquiètent.";
   }
   if (!p4PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   P.refugees.aid = clamp(P.refugees.aid + 12);
   P.refugees.integration = clamp(P.refugees.integration + 4);
   for (const camp of P.refugees.camps) {
    camp.conditions = clamp(camp.conditions + 9);
   }
   g.reputation = clamp(g.reputation + 2.5);
   g.happiness = clamp(g.happiness + 1);
   p4Notify("ville", "🏕️ Aide d'urgence aux réfugiés (" +
    money(p.cost) + ") : nourriture, eau, abris, soins. Les " +
    "familles soufflent, les quartiers d'accueil aussi.",
    { page: "defense" });
   return "Aide aux réfugiés distribuée.";
  }
  case "p4-reconstruction": {
   const project = P.reconstruction.projects.find(x =>
    x.id === p.projectId);
   if (!approved) {
    return "Pas de cofinancement : la reconstruction avance " +
     "plus lentement.";
   }
   if (!p4PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (project) {
    project.samuelShare = (project.samuelShare || 0) + p.cost;
    project.progress = clamp(project.progress + 18);
   }
   P.reconstruction.fund += Math.round(p.cost * 0.4);
   g.reputation = clamp(g.reputation + 2);
   p4Notify("ville", "🏗️ Cofinancement de la reconstruction (" +
    money(p.cost) + ") : « " +
    (project ? project.kind : "chantier") +
    " » accélère, les familles rentreront plus tôt chez elles.",
    { page: "defense" });
   return "Reconstruction cofinancée.";
  }
  case "p4-familles": {
   if (!approved) {
    P.army.morale = clamp(P.army.morale - 3);
    return "Pas de soutien : le moral des troupes en prend " +
     "un coup.";
   }
   if (!p4PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   P.army.familiesSupported += p.hurt || 1;
   P.army.morale = clamp(P.army.morale + 4);
   g.reputation = clamp(g.reputation + 2);
   p4Notify("gouvernement", "🏥 Soins et soutien aux familles " +
    "des soldats blessés (" + money(p.cost) + ") : un pays qui " +
    "prend soin des siens tient bon dans l'épreuve.",
    { page: "defense" });
   return "Familles des blessés soutenues.";
  }
  default:
   return "Décision appliquée : " + action.label;
 }
}

/* ---------- Assistants guidés : une étape à la fois ---------- */

function p4WizardStart(kind) {
 p4Offers(); /* fige les propositions du cycle */
 p4Wizard = { kind, step: 0, data: {} };
 render();
}
function p4WizardCancel() { p4Wizard = null; render(); }
function p4WizardBack() {
 if (p4Wizard && p4Wizard.step > 0) p4Wizard.step--;
 render();
}
function p4WizardChoose(field, value) {
 if (!p4Wizard) return;
 p4Wizard.data[field] = value;
 p4Wizard.step++;
 render();
}
function p4WizardFinish() {
 if (!p4Wizard) return;
 const P = p4Ensure();
 const d = p4Wizard.data;
 const kind = p4Wizard.kind;
 let result = null;
 if (kind === "parti") {
  const offer = p4OfferById(d.offerId);
  const party = offer
   ? P.parties.find(p => p.id === offer.partyId) : null;
  if (!offer || offer.used || !party) {
   result = "Parti introuvable.";
  } else if (!p4Spend(offer.cost)) {
   result = "Il faut " + money(offer.cost) + " pour soutenir.";
  } else {
   party.supportedBySamuel = p4Day() + 180;
   party.funds += offer.cost;
   party.popularity = clamp(party.popularity +
    (d.style === "terrain" ? 1.6 : 0.9), 0.5, 72);
   p4NormalizeParties();
   offer.used = true;
   p4Notify("gouvernement", "🗳️ Tu soutiens publiquement « " +
    party.name + " » (" + money(offer.cost) + ", campagne " +
    (d.style || "équilibrée") + ") : programme « " +
    party.program + " ». Si ce parti gagne les élections de " +
    "ta nation, la présidence peut te revenir.",
    { page: "politique" });
   result = "Soutien à « " + party.name + " » annoncé.";
  }
 } else if (kind === "loi") {
  const [topic, domain] = (d.topic || "budget des hôpitaux|sante")
   .split("|");
  const cost = Math.round(p4Between(200000, 800000));
  if (!p4NationFounded()) {
   result = "🔒 Fonde d'abord ta nation pour déposer une loi.";
  } else if (!p4PayState(cost)) {
   result = "Il faut " + money(cost) + " pour préparer le texte.";
  } else {
   const bill = p4MakeBill(topic, domain,
    p4President() ? "le gouvernement" : "ton groupe");
   bill.support = clamp(bill.support +
    (d.style === "consensus" ? 12 : 2), 2, 97);
   bill.samuelStance = 8;
   P.parliament.bills.unshift(bill);
   p4Notify("gouvernement", "🏛️ Tu déposes « " + bill.title +
    " » au parlement (soutien estimé " + bill.support +
    " %). Les députés voteront dans ~" + bill.daysLeft +
    " jour(s) : ils peuvent aussi la bloquer.",
    { page: "politique" });
   result = "Loi déposée au parlement.";
  }
 } else if (kind === "ia-espionnage") {
  /* Précision de Samuel : une IA qu'il peut développer pour
     l'espionnage, liée aux IA de sécurité du pack 1. */
  const focus = d.focus || "contre-espionnage";
  const existing = p4SecurityAIs()[0];
  if (existing && d.mode === "renforcer") {
   const cost = Math.round(p4Between(500000, 1400000));
   if (!p4Spend(cost)) {
    result = "Il faut " + money(cost) + " pour la développer.";
   } else {
    existing.quality = clamp(existing.quality + 9, 12, 100);
    existing.level = p4Num(existing.level, 1) + 1;
    existing.domain = "securite";
    P.intel.aiFocus = focus;
    P.intel.aiAgentId = existing.id;
    P.intel.counter = clamp(P.intel.counter + 8);
    P.cyber.defense = clamp(P.cyber.defense + 6);
    p4Notify("gouvernement", "🤖🕵️ Ton IA de sécurité " +
     existing.name + " est développée pour le " + focus +
     " (" + money(cost) + ", qualité " + existing.quality +
     "/100) : elle pilote le contre-espionnage et la défense " +
     "cyber des services secrets.", { page: "defense" });
    result = existing.name + " développée pour le " + focus + ".";
   }
  } else if (typeof p1CreateAgent === "function") {
   const agent = p1CreateAgent({ type: "securite",
    domain: "securite", auth: d.auth || "demande", name: "" });
   if (!agent) {
    result = "Trésorerie insuffisante pour créer cette IA.";
   } else {
    P.intel.aiFocus = focus;
    P.intel.aiAgentId = agent.id;
    P.intel.counter = clamp(P.intel.counter + 6);
    P.cyber.defense = clamp(P.cyber.defense + 5);
    p4Notify("gouvernement", "🤖🕵️ Nouvelle IA d'espionnage : " +
     agent.name + ", spécialisée " + focus +
     ". Elle travaille avec tes services secrets, déjoue " +
     "l'espionnage adverse et protège les infrastructures.",
     { page: "defense" });
    result = agent.name + " rejoint les services secrets.";
   }
  } else {
   result = "IA de sécurité indisponible pour l'instant.";
  }
 } else if (kind === "armement") {
  const offer = p4OfferById(d.offerId);
  const setup = Math.round(p4Between(1800000, 4200000));
  if (!p4Spend(setup)) {
   result = "Il faut " + money(setup) + " pour ouvrir l'usine.";
  } else {
   const factory = p4MakeArmsFactory("samuel");
   factory.kind = d.equipment || factory.kind;
   factory.stock = 0;
   P.arms.factories.push(factory);
   if (offer && offer.kind === "armes") offer.used = true;
   p4Notify("entreprise", "🏭 Ton industrie de défense ouvre : " +
    factory.name + " (" + factory.kind + ", " + factory.workers +
    " emplois, " + money(setup) + "). Ventes aux pays alliés " +
    "uniquement, sous contrôle public : la presse et la " +
    "justice surveillent.", { page: "defense" });
   result = factory.name + " ouverte.";
  }
 } else if (kind === "defense-aerienne") {
  const program = d.program || "radars";
  const costs = { radars: 1600000, aa: 3400000,
   bouclier: 6800000 };
  const cost = costs[program] || 1600000;
  if (!p4NationFounded()) {
   result = "🔒 Fonde d'abord ta nation pour ce programme.";
  } else if (!p4PayState(cost)) {
   result = "Il faut " + money(cost) + " pour ce programme.";
  } else {
   if (program === "radars") {
    P.airdef.radars = clamp(P.airdef.radars + 16);
   } else if (program === "aa") {
    P.airdef.aa = clamp(P.airdef.aa + 15);
    P.airdef.interceptors += 10;
   } else {
    P.airdef.shield = clamp(P.airdef.shield + 14);
    P.airdef.interceptors += 16;
   }
   P.race.index = clamp(P.race.index + 3);
   p4Notify("gouvernement", "🛡️ Programme de défense " +
    "aérienne (" + program + ", " + money(cost) +
    ") : radars " + Math.round(P.airdef.radars) +
    "/100, antiaérien " + Math.round(P.airdef.aa) +
    "/100, bouclier antimissile " +
    Math.round(P.airdef.shield) + "/100. Protéger les civils, " +
    "dissuader sans menacer.", { page: "defense" });
   result = "Défense aérienne renforcée.";
  }
 } else if (kind === "smp") {
  const offer = p4OfferById(d.offerId);
  const company = offer
   ? P.smp.companies.find(c => c.id === offer.companyId) : null;
  if (!offer || offer.used || !company) {
   result = "Société introuvable.";
  } else if (!p4Spend(offer.price)) {
   result = "Il faut " + money(offer.price) + " pour le contrat.";
  } else {
   const quartiers = (g.pack3 && g.pack3.quartiers) || [];
   const contract = { id: P.smp.nextContractId++,
    companyId: company.id, companyName: company.name,
    mission: d.mission || "garder tes usines et entrepôts",
    quartier: quartiers.length ? p4Pick(quartiers).name : "",
    price: offer.price, untilDay: p4Day() + offer.days,
    status: "actif" };
   P.smp.contracts.unshift(contract);
   P.stats.smpContracts++;
   offer.used = true;
   p4Notify("entreprise", "🛡️ Contrat de sécurité privée avec " +
    company.name + " (" + money(offer.price) + ", " +
    offer.days + " jours) : " + contract.mission +
    ". Discipline " + Math.round(company.discipline) +
    "/100 : un incident ternirait ta réputation.",
    { page: "defense" });
   result = "Contrat signé avec " + company.name + ".";
  }
 } else if (kind === "reconstruction") {
  const offer = p4OfferById(d.offerId);
  if (!offer || offer.used) {
   result = "Partenaire introuvable.";
  } else if (!p4PayState(offer.cost)) {
   result = "Il faut " + money(offer.cost) + " pour ce projet.";
  } else {
   const project = { id: P.reconstruction.nextProjectId++,
    kind: offer.project, partner: offer.partner,
    cost: Math.round(offer.cost * 100 / Math.max(20, offer.share)),
    progress: 4, status: "en cours",
    samuelShare: offer.cost, startedDay: p4Day() };
   P.reconstruction.projects.unshift(project);
   offer.used = true;
   p4Notify("ville", "🏗️ Projet de reconstruction lancé avec " +
    offer.partner + " : " + offer.project + " (ta part " +
    money(offer.cost) + "). Les familles touchées par la " +
    "guerre sont la priorité.", { page: "defense" });
   result = "Reconstruction lancée avec " + offer.partner + ".";
  }
 }
 p4Wizard = null;
 save(); render();
 if (result) notify(result, /Il faut|🔒|introuvable/.test(result));
}

/* ---------- Actions directes ---------- */

function p4TrainArmy() {
 const P = p4Ensure();
 if (!p4NationFounded()) {
  return notify("🔒 Fonde d'abord ta nation pour commander " +
   "l'armée.", true);
 }
 const cost = 900000;
 if (!p4PayState(cost)) {
  return notify("Entraînement : " + money(cost) + " nécessaires.",
   true);
 }
 for (const b of P.army.branches) {
  b.training = clamp(b.training + 6);
  b.morale = clamp(b.morale + 2);
 }
 P.army.training = clamp(P.army.training + 6);
 P.army.morale = clamp(P.army.morale + 2);
 p4Notify("gouvernement", "🎖️ Grand entraînement des forces " +
  "(" + money(cost) + ") : manœuvres défensives, secours aux " +
  "civils, logistique. Niveau d'entraînement : " +
  Math.round(P.army.training) + "/100.", { page: "defense" });
 save(); render();
 notify("🎖️ Armée entraînée.");
}
function p4RecruitArmy() {
 const P = p4Ensure();
 if (!p4NationFounded()) {
  return notify("🔒 Fonde d'abord ta nation pour recruter.",
   true);
 }
 const count = 150;
 const cost = count * 3200;
 if (!p4PayState(cost)) {
  return notify("Recrutement : " + money(cost) + " nécessaires.",
   true);
 }
 const branch = [...P.army.branches].sort((a, b) =>
  a.personnel - b.personnel)[0];
 if (branch) branch.personnel += count;
 P.stats.recruits += count;
 P.army.morale = clamp(P.army.morale + 1.5);
 if (g.world && g.world.defense) {
  g.world.defense.personnel = p4ArmyPersonnel();
 }
 p4Notify("gouvernement", "🎖️ " + count + " volontaires " +
  "rejoignent " + (branch ? branch.name : "les forces") +
  " (total " + p4ArmyPersonnel().toLocaleString("fr-FR") +
  " soldats). Formation, soldes et familles à soutenir.",
  { page: "defense" });
 save(); render();
 notify("🎖️ +" + count + " soldats recrutés.");
}
function p4FundIntel() {
 const P = p4Ensure();
 const cost = 700000;
 if (!p4PayState(cost)) {
  return notify("Services secrets : " + money(cost) +
   " nécessaires.", true);
 }
 P.intel.budget = clamp(P.intel.budget + 8);
 P.intel.level = clamp(P.intel.level + 5);
 P.intel.counter = clamp(P.intel.counter + 4);
 P.intel.agents += random(8, 30);
 p4Notify("gouvernement", "🕵️ Budget des services secrets " +
  "renforcé (" + money(cost) + ") : analystes, traducteurs, " +
  "contre-espionnage" + (p4SecurityAIs().length
   ? ", en lien avec ton IA " + p4SecurityAIs()[0].name : "") +
  ". Niveau du service : " + Math.round(P.intel.level) + "/100.",
  { page: "defense" });
 save(); render();
 notify("🕵️ Services secrets renforcés.");
}
function p4FundCyber() {
 const P = p4Ensure();
 const cost = 800000;
 if (!p4PayState(cost)) {
  return notify("Défense cyber : " + money(cost) + " nécessaires.",
   true);
 }
 P.cyber.defense = clamp(P.cyber.defense + 7);
 P.cyber.resilience = clamp(P.cyber.resilience + 5);
 p4Notify("gouvernement", "💻 Défense cyber renforcée (" +
  money(cost) + ") : pare-feu, sauvegardes, équipes de nuit" +
  (p4SecurityAIs().length
   ? ", supervisées par ton IA " + p4SecurityAIs()[0].name : "") +
  ". Puissance cyber : " + Math.round(p4CyberPower()) + "/100.",
  { page: "defense" });
 save(); render();
 notify("💻 Défense cyber renforcée.");
}
function p4AidRefugees() {
 const P = p4Ensure();
 const cost = 600000;
 if (!p4PayState(cost)) {
  return notify("Aide aux réfugiés : " + money(cost) +
   " nécessaires.", true);
 }
 P.refugees.aid = clamp(P.refugees.aid + 10);
 P.refugees.integration = clamp(P.refugees.integration + 5);
 for (const camp of P.refugees.camps) {
  camp.conditions = clamp(camp.conditions + 8);
 }
 g.reputation = clamp(g.reputation + 2);
 p4Notify("ville", "🏕️ Aide renforcée aux réfugiés (" +
  money(cost) + ") : eau, nourriture, école des enfants, " +
  "cours de langue et aide à l'emploi. L'accueil digne " +
  "protège tout le monde.", { page: "defense" });
 save(); render();
 notify("🏕️ Aide aux réfugiés renforcée.");
}
function p4RepayDebt() {
 const P = p4Ensure();
 const amount = Math.min(P.reconstruction.debt, 2000000);
 if (amount <= 0) return notify("Aucune dette de reconstruction.");
 if (!p4PayState(amount)) {
  return notify("Remboursement : " + money(amount) +
   " nécessaires.", true);
 }
 P.reconstruction.debt -= amount;
 P.stats.debtPaid += amount;
 p4Notify("gouvernement", "💸 Remboursement anticipé de la " +
  "dette de reconstruction : " + money(amount) + ". Reste : " +
  money(P.reconstruction.debt) + ". Moins d'intérêts, plus " +
  "d'écoles demain.", { page: "defense" });
 save(); render();
 notify("💸 Dette réduite de " + money(amount) + ".");
}
function p4NegotiateSummit() {
 const P = p4Ensure();
 const summit = P.summits.current;
 if (!summit) return notify("Aucun sommet en cours.", true);
 if (!p4NationFounded()) {
  return notify("🔒 Fonde ta nation pour négocier en direct.",
   true);
 }
 const cost = 350000;
 if (!p4PayState(cost)) {
  return notify("Négociation : " + money(cost) + " nécessaires.",
   true);
 }
 summit.progress = clamp(summit.progress + p4Between(7, 15));
 const guest = p4Pick(summit.guests);
 if (guest) guest.stance = "favorable";
 p4Notify("gouvernement", "🌍 Négociation en direct au sommet " +
  "sur " + summit.topic + " (" + money(cost) + ") : " +
  (guest ? guest.name + " se rallie à ta proposition, " : "") +
  "avancement " + Math.round(summit.progress) + " %.",
  { page: "defense" });
 save(); render();
 notify("🌍 Négociation avancée : " +
  Math.round(summit.progress) + " %.");
}

/* ---------- Affichage ---------- */

function p4InjectCss() {
 if (p4CssDone) return;
 p4CssDone = true;
 const style = document.createElement("style");
 style.id = "p4Css";
 style.textContent = `
  .p4-wiz{border:1px solid #2b6b5c;border-radius:16px;padding:16px;
   margin:12px 0;background:linear-gradient(170deg,#12283a,#0c1729)}
  .p4-wiz .p4-step{color:var(--green);font-weight:800;font-size:12px}
  .p4-choices{display:grid;gap:8px;margin:12px 0}
  .p4-choices button{text-align:left;min-height:52px;padding:10px 14px;
   border-radius:14px;background:#14243e;color:var(--text);
   border:1px solid #2a4262;font-size:14px}
  .p4-choices button small{display:block;color:var(--muted);
   font-size:12px;margin-top:2px}
 `;
 document.head.appendChild(style);
}
function p4ToggleFold(summary) {
 const details = summary.parentNode;
 const key = details.dataset.p4Key;
 if (key) p4OpenFolds[key] = !details.open;
}
function p4Fold(key, title, body, openByDefault) {
 const open = Object.prototype.hasOwnProperty.call(p4OpenFolds, key)
  ? p4OpenFolds[key] : !!openByDefault;
 return `<details class="desat-fold" data-p4-key="${key}" ${open ? "open" : ""}>
  <summary onclick="p4ToggleFold(this)">${title}</summary>
  <div class="desat-fold-body">${body}</div></details>`;
}
function p4WizardHtml() {
 if (!p4Wizard) return "";
 const offers = p4Offers().items;
 const kind = p4Wizard.kind;
 const step = p4Wizard.step;
 const d = p4Wizard.data;
 const head = (title, stepLabel) => `<div class="p4-wiz">
  <div class="p4-step">${stepLabel}</div><h3>${title}</h3>`;
 const foot = `<div class="row">
  ${step > 0 ? `<button class="secondary" onclick="p4WizardBack()">← Retour</button>` : ""}
  <button class="secondary" onclick="p4WizardCancel()">Annuler</button>
 </div></div>`;
 const choice = (field, value, label, sub) =>
  `<button onclick="p4WizardChoose('${field}','${value}')">${label}` +
  (sub ? `<small>${sub}</small>` : "") + `</button>`;
 const finish = label => `<div class="p4-choices">
  <button onclick="p4WizardFinish()">${label}</button></div>`;

 if (kind === "parti") {
  if (step === 0) return head("🗳️ Soutenir un parti",
   "Étape 1 sur 3 · choisis le parti") +
   `<p class="muted">${p4OffersLeftText()}. Soutien public ` +
   `pendant 6 mois : si ce parti gagne les élections de ta ` +
   `nation, la présidence peut te revenir.</p>` +
   `<div class="p4-choices">` +
   offers.filter(o => o.kind === "parti" && !o.used)
    .map(o => choice("offerId", o.id,
     "🗳️ " + esc(o.name) + " — " + esc(o.leader),
     o.popularity.toFixed(1) + " % des voix · programme : " +
     esc(o.program) + " · soutien " + money(o.cost))).join("") +
   `</div>` + foot;
  if (step === 1) return head("🗳️ Style de campagne",
   "Étape 2 sur 3 · une seule décision") +
   `<div class="p4-choices">` +
   choice("style", "terrain", "🏘️ Terrain",
    "Meetings dans les quartiers, porte-à-porte, écoute.") +
   choice("style", "media", "📺 Médias",
    "Débats télévisés, réseaux sociaux, affiches partout.") +
   `</div>` + foot;
  const offer = p4OfferById(d.offerId);
  return head("🗳️ Confirmer le soutien",
   "Étape 3 sur 3 · vérifie avant de payer") +
   `<p>Soutien à <b>${offer ? esc(offer.name) : "?"}</b> pour ` +
   `<b>${offer ? money(offer.cost) : "?"}</b>, campagne ` +
   `<b>${esc(d.style || "terrain")}</b>. Le parti vivra sa vie : ` +
   `sondages, scandales, débats, élection.</p>` +
   finish("✅ Annoncer mon soutien") + foot;
 }
 if (kind === "loi") {
  if (step === 0) return head("🏛️ Déposer une loi",
   "Étape 1 sur 3 · choisis le sujet") +
   `<div class="p4-choices">` +
   P4_BILL_TOPICS.slice(0, 8).map(([topic, domain]) =>
    choice("topic", topic + "|" + domain, "🏛️ Loi sur " + topic,
     "Domaine : " + domain)).join("") +
   `</div>` + foot;
  if (step === 1) return head("🏛️ Stratégie parlementaire",
   "Étape 2 sur 3 · une seule décision") +
   `<div class="p4-choices">` +
   choice("style", "consensus", "🤝 Consensus",
    "Négocier avec tous les groupes : soutien renforcé.") +
   choice("style", "rapide", "⚡ Rapide",
    "Texte déposé vite, vote plus risqué.") +
   `</div>` + foot;
  return head("🏛️ Confirmer le dépôt",
   "Étape 3 sur 3 · vérifie avant de payer") +
   `<p>Loi sur <b>${esc((d.topic || "").split("|")[0])}</b>, ` +
   `stratégie <b>${esc(d.style || "consensus")}</b>. Le parlement ` +
   `peut la voter… ou la bloquer.</p>` +
   finish("✅ Déposer la loi") + foot;
 }
 if (kind === "ia-espionnage") {
  const existing = p4SecurityAIs()[0];
  if (step === 0) return head("🤖🕵️ IA pour les services secrets",
   "Étape 1 sur 3 · choisis la spécialité") +
   `<p class="muted">Une IA que tu développes pour ` +
   `l'espionnage et le contre-espionnage, liée à tes IA de ` +
   `sécurité : elle déjoue les fuites, pilote les opérations ` +
   `et défend les infrastructures contre les cyberattaques.</p>` +
   `<div class="p4-choices">` +
   choice("focus", "contre-espionnage", "🕵️ Contre-espionnage",
    "Repérer les espions et les fuites avant qu'elles coûtent.") +
   choice("focus", "renseignement", "🌍 Renseignement",
    "Comprendre les tensions et les intentions des rivaux.") +
   choice("focus", "cyberdéfense", "💻 Cyberdéfense",
    "Protéger banque, hôpitaux, électricité et usines.") +
   `</div>` + foot;
  if (step === 1) return head("🤖🕵️ Nouvelle IA ou développement",
   "Étape 2 sur 3 · une seule décision") +
   `<div class="p4-choices">` +
   (existing ? choice("mode", "renforcer",
     "⬆️ Développer " + esc(existing.name),
     "Ton IA de sécurité actuelle, qualité " +
     existing.quality + "/100 : elle monte en niveau.")
    : "") +
   choice("mode", "nouvelle", "✨ Créer une nouvelle IA",
    "Une IA de sécurité dédiée aux services secrets.") +
   `</div>` + foot;
  if (step === 2 && d.mode === "nouvelle") {
   return head("🤖🕵️ Autorisation de l'IA",
    "Étape 3 sur 3 · une seule décision") +
    `<div class="p4-choices">` +
    choice("auth", "demande", "🟡 Demande d'abord",
     "Elle propose au centre, rien sans ton approbation.") +
    choice("auth", "autonome", "🟢 Agit seule",
     "Elle prend les mesures et te rend compte au centre.") +
    choice("auth", "rapport", "🔵 Alerte seulement",
     "Elle observe et t'alerte, sans agir.") +
    `</div>` + foot;
  }
  return head("🤖🕵️ Confirmer",
   "Dernière étape · vérifie avant de payer") +
   `<p>Spécialité <b>${esc(d.focus || "contre-espionnage")}</b>, ` +
   (d.mode === "renforcer" && existing
    ? "développement de <b>" + esc(existing.name) + "</b>."
    : "nouvelle IA de sécurité.") +
   ` Elle vivra chaque jour avec tes services secrets.</p>` +
   finish("✅ Lancer le développement") + foot;
 }
 if (kind === "armement") {
  if (step === 0) return head("🏭 Industrie de défense",
   "Étape 1 sur 2 · choisis la production") +
   `<p class="muted">Ventes aux pays alliés uniquement, sous ` +
   `contrôle public. La presse et la justice surveillent : ` +
   `refuse les ventes sensibles au centre.</p>` +
   `<div class="p4-choices">` +
   P4_ARMS_KINDS.slice(0, 6).map(k =>
    choice("equipment", k, "🏭 " + k,
     "Production défensive, export alliés")).join("") +
   `</div>` + foot;
  return head("🏭 Confirmer l'ouverture",
   "Étape 2 sur 2 · vérifie avant de payer") +
   `<p>Usine de <b>${esc(d.equipment || "équipements")}</b> : ` +
   `emplois d'usine, stock, contrats alliés, scrutin public ` +
   `permanent.</p>` +
   finish("✅ Ouvrir l'usine de défense") + foot;
 }
 if (kind === "defense-aerienne") {
  if (step === 0) return head("🛡️ Défense aérienne",
   "Étape 1 sur 2 · choisis le programme") +
   `<div class="p4-choices">` +
   choice("program", "radars", "📡 Radars longue portée",
    money(1600000) + " · voir venir les menaces de loin.") +
   choice("program", "aa", "🛡️ Défense antiaérienne",
    money(3400000) + " · batteries et intercepteurs.") +
   choice("program", "bouclier", "☂️ Bouclier antimissile",
    money(6800000) + " · protection des villes et des civils.") +
   `</div>` + foot;
  return head("🛡️ Confirmer le programme",
   "Étape 2 sur 2 · vérifie avant de payer") +
   `<p>Programme <b>${esc(d.program || "radars")}</b> pour ` +
   `protéger les civils et dissuader sans menacer personne.</p>` +
   finish("✅ Lancer le programme") + foot;
 }
 if (kind === "smp") {
  if (step === 0) return head("🛡️ Société militaire privée",
   "Étape 1 sur 3 · choisis la société") +
   `<p class="muted">${p4OffersLeftText()}. Une société peu ` +
   `disciplinée peut provoquer un incident qui ternira ta ` +
   `réputation.</p><div class="p4-choices">` +
   offers.filter(o => o.kind === "smp" && !o.used)
    .map(o => choice("offerId", o.id,
     "🛡️ " + esc(o.name),
     o.guards + " gardes · réputation " +
     Math.round(o.reputation) + "/100 · discipline " +
     Math.round(o.discipline) + "/100 · " + money(o.price) +
     " / " + o.days + " jours")).join("") +
   `</div>` + foot;
  if (step === 1) return head("🛡️ Mission des gardes",
   "Étape 2 sur 3 · une seule décision") +
   `<div class="p4-choices">` +
   choice("mission", "garder tes usines et entrepôts",
    "🏭 Garder tes usines", "Moins de vols, production protégée.") +
   choice("mission", "sécuriser un quartier",
    "🏘️ Sécuriser un quartier", "Présence rassurante, sécurité en hausse.") +
   choice("mission", "protéger les convois humanitaires",
    "🏕️ Convois humanitaires", "L'aide aux réfugiés arrive à bon port.") +
   `</div>` + foot;
  const offer = p4OfferById(d.offerId);
  return head("🛡️ Confirmer le contrat",
   "Étape 3 sur 3 · vérifie avant de payer") +
   `<p><b>${offer ? esc(offer.name) : "?"}</b> pour ` +
   `<b>${offer ? money(offer.price) : "?"}</b> : ` +
   `${esc(d.mission || "garder tes usines")}.</p>` +
   finish("✅ Signer le contrat") + foot;
 }
 if (kind === "reconstruction") {
  if (step === 0) return head("🏗️ Reconstruction après guerre",
   "Étape 1 sur 2 · choisis le partenaire") +
   `<p class="muted">${p4OffersLeftText()}. Logements, écoles, ` +
   `hôpitaux : les familles d'abord.</p>` +
   `<div class="p4-choices">` +
   offers.filter(o => o.kind === "reconstruction" && !o.used)
    .map(o => choice("offerId", o.id,
     "🏗️ " + esc(o.partner),
     esc(o.project) + " · ta part " + money(o.cost) +
     " (" + o.share + " %)")).join("") +
   `</div>` + foot;
  const offer = p4OfferById(d.offerId);
  return head("🏗️ Confirmer le projet",
   "Étape 2 sur 2 · vérifie avant de payer") +
   `<p><b>${offer ? esc(offer.project) : "?"}</b> avec ` +
   `<b>${offer ? esc(offer.partner) : "?"}</b> pour ` +
   `<b>${offer ? money(offer.cost) : "?"}</b>.</p>` +
   finish("✅ Lancer la reconstruction") + foot;
 }
 return "";
}

function p4PartiesHtml() {
 const P = p4Ensure();
 const E = P.election;
 return `<div class="card">
  <h3>🗳️ Partis politiques, campagnes, débats télévisés</h3>
  <p class="muted">${E.campaign
   ? "Campagne en cours : vote dans " +
     Math.max(0, E.campaign.endsDay - p4Day()) +
     " jour(s), thème : " + esc(E.campaign.theme) + "."
   : "Prochaines élections dans " +
     Math.max(0, E.nextDay - p4Day()) + " jour(s)."}
  ${p4OffersLeftText()} pour soutenir un parti.
  Gouvernance perçue : ${Math.round(p4GovernanceScore())}/100.</p>
  <div class="row"><button onclick="p4WizardStart('parti')">🗳️ Soutenir un parti — assistant guidé</button></div>
  ${[...P.parties.filter(p => p.active)]
   .sort((a, b) => b.popularity - a.popularity).map(p =>
   `<div class="item"><b>${esc(p.name)}</b>
    <small class="muted">· ${esc(p.leader)} · ${esc(p.ideology)} ·
    ${p.seats} sièges${p.supportedBySamuel > p4Day()
     ? " · <b>soutenu par toi</b>" : ""}</small>
    <div><small>Programme : ${esc(p.program)} ·
    ${p.members.toLocaleString("fr-FR")} membres · fonds
    ${money(p.funds)}${p.scandal > 25
     ? " · ⚠️ scandale en cours" : ""}</small></div>
    ${bar("Sondages", p.popularity)}
   </div>`).join("")}
  ${E.debates.slice(0, 3).map(d =>
   `<div class="item">📺 <b>Débat télévisé</b>
    <small>sur ${esc(d.theme)} : ${esc(d.a)} face à ${esc(d.b)},
    avantage ${esc(d.winner)}, ${d.viewers.toLocaleString("fr-FR")}
    téléspectateurs (jour ${d.day}).</small></div>`).join("")}
  ${E.history.slice(0, 2).map(h =>
   `<div class="item">🗳️ <small>Élection jour ${h.day} :
   « ${esc(h.winner)} » (${esc(h.leader)}), participation
   ${h.turnout} %.</small></div>`).join("")}
 </div>`;
}
function p4ParliamentHtml() {
 const P = p4Ensure();
 const parl = P.parliament;
 return `<div class="card">
  <h3>🏛️ Parlement : il vote ou il bloque</h3>
  <p class="muted">${parl.seats} sièges · confiance
  ${Math.round(parl.trust)}/100 · ${parl.passed} loi(s) votée(s),
  ${parl.blocked} bloquée(s).</p>
  ${bar("Confiance dans le parlement", parl.trust)}
  ${p4NationFounded()
   ? `<div class="row"><button onclick="p4WizardStart('loi')">🏛️ Déposer une loi — assistant guidé</button></div>`
   : p4Lock("Déposer une loi demande ta nation fondée. En " +
     "attendant, le parlement du pays hôte vote sans toi.")}
  ${parl.bills.slice(0, 6).map(b =>
   `<div class="item"><b>${esc(b.title)}</b>
    <small class="muted">· déposé par ${esc(b.sponsor)} ·
    ${esc(b.stage)}${b.stage !== "votée" && b.stage !== "bloquée"
     ? " · vote dans ~" + Math.max(0, b.daysLeft) + " jour(s)"
     : ""}</small>
    ${bar("Soutien des députés", b.support)}
   </div>`).join("") || `<p class="muted">Aucun texte en cours.</p>`}
  ${parl.laws.slice(0, 4).map(l =>
   `<div class="item">📜 <small>${esc(l.title)} — votée jour
   ${l.day}.</small></div>`).join("")}
 </div>`;
}
function p4JusticeHtml() {
 const P = p4Ensure();
 const J = P.justice;
 return `<div class="card">
  <h3>⚖️ Justice indépendante</h3>
  <p class="muted">Elle peut juger tes entreprises comme les
  autres : ${P.stats.casesOpened} dossier(s) ouvert(s) contre
  ${esc(g.company)}, ${P.stats.casesWon} relaxe(s),
  ${P.stats.casesLost} condamnation(s), amendes cumulées
  ${money(P.stats.fines)}. Arriéré judiciaire : ${J.backlog}
  dossiers.</p>
  ${bar("Indépendance des juges", J.independence)}
  ${J.cases.slice(0, 5).map(c =>
   `<div class="item"><b>${esc(c.kind)}</b>
    <small class="muted">· juge ${esc(c.judge)} (${esc(c.court)})
    · ${esc(c.status)} · demande ${money(c.claim)}</small>
    ${c.status === "en cours"
     ? bar("Avancement du procès", c.progress) : ""}
   </div>`).join("") || `<p class="muted">Aucun dossier contre tes
   entreprises pour l'instant. Reste irréprochable.</p>`}
  <div><small class="muted">Magistrats : ${J.judges.map(j =>
   esc(j.name) + " (" + esc(j.court) + ", intégrité " +
   Math.round(j.integrity) + ")").join(" · ")}</small></div>
 </div>`;
}
function p4SummitsHtml() {
 const P = p4Ensure();
 const S = P.summits;
 return `<div class="card">
  <h3>🌍 Sommets internationaux, négociation en direct</h3>
  ${S.current ? `<p><b>Sommet en cours</b> sur
   ${esc(S.current.topic)} à ${esc(S.current.host)} :
   ${S.current.guests.map(x => esc(x.name) + " (" +
    esc(x.stance) + ")").join(", ")}. Encore
   ${Math.max(0, S.current.daysLeft)} jour(s) de négociation.</p>
   ${bar("Avancement vers l'accord", S.current.progress)}
   ${p4NationFounded()
    ? `<div class="row"><button onclick="p4NegotiateSummit()">🌍 Négocier en direct (${money(350000)})</button></div>`
    : p4Lock("Négocier en direct demande ta nation fondée.")}`
  : `<p class="muted">Prochain sommet dans
   ${Math.max(0, S.nextDay - p4Day())} jour(s). Paix, commerce,
   réfugiés, limitation des armements : tout se négocie.</p>`}
  ${S.agreements.slice(0, 4).map(a =>
   `<div class="item">🤝 <small>Accord sur ${esc(a.topic)}
   (jour ${a.day}) avec ${a.partners.map(esc).join(", ")}.
   </small></div>`).join("")}
 </div>`;
}
function p4StabilityHtml() {
 const P = p4Ensure();
 const S = P.stability;
 return `<div class="card">
  <h3>⚠️ Stabilité et risque de coup d'État</h3>
  <p class="muted">Mauvaise gouvernance, griefs des quartiers et
  armée mécontente font monter le risque. Institutions solides,
  justice indépendante, réformes et dialogue le font baisser.
  ${S.juntaUntil > p4Day()
   ? "<b>Junte au pouvoir jusqu'au jour " + S.juntaUntil +
     " : transition démocratique en préparation.</b>" : ""}
  Tentatives déjouées ou subies : ${S.attempts}.</p>
  ${bar("Griefs de la population", S.grievances)}
  ${bar("Risque de coup d'État", S.coupRisk)}
  ${bar("Gouvernance perçue", p4GovernanceScore())}
 </div>`;
}
function p4PolitiqueView() {
 const P = p4Ensure();
 p4InjectCss();
 const leader = [...P.parties.filter(p => p.active)]
  .sort((a, b) => b.popularity - a.popularity)[0];
 return `
 <h1>🏛️ Politique et institutions</h1>
 <p class="muted">Partis qui naissent, campagnes et débats
 télévisés ; parlement qui vote ou bloque les lois ; justice
 indépendante qui peut juger tes entreprises ; sommets
 internationaux négociés en direct ; coups d'État possibles si
 mauvaise gouvernance. Décisions au <b>centre</b> 🔔 via ta
 secrétaire.</p>
 ${p4Wizard && ["parti", "loi"].includes(p4Wizard.kind)
   ? p4WizardHtml() : ""}
 <div class="grid">
  ${block("Parti en tête", leader ? esc(leader.name) : "—",
    leader ? leader.popularity.toFixed(1) + " % · " +
     leader.seats + " sièges" : "", "blue")}
  ${block("Parlement", Math.round(P.parliament.trust) + "/100",
    P.parliament.passed + " lois votées · " +
    P.parliament.blocked + " bloquées", "gold")}
  ${block("Justice", Math.round(P.justice.independence) + "/100",
    "indépendance des juges",
    P.justice.independence > 55 ? "green" : "red")}
  ${block("Risque de coup d'État",
    Math.round(P.stability.coupRisk) + "/100",
    "griefs " + Math.round(P.stability.grievances) + "/100",
    P.stability.coupRisk > 52 ? "red" : "green")}
 </div>
 ${p4Fold("p4-partis", "🗳️ Partis, campagnes et débats télévisés", p4PartiesHtml(), true)}
 ${p4Fold("p4-parlement", "🏛️ Parlement qui vote ou bloque les lois", p4ParliamentHtml())}
 ${p4Fold("p4-justice", "⚖️ Justice indépendante", p4JusticeHtml())}
 ${p4Fold("p4-sommets", "🌍 Sommets internationaux et négociation", p4SummitsHtml())}
 ${p4Fold("p4-stabilite", "⚠️ Stabilité et coups d'État", p4StabilityHtml())}`;
}

function p4ArmyHtml() {
 const P = p4Ensure();
 const A = P.army;
 return `<div class="card">
  <h3>🎖️ Armée détaillée de ${esc(p4NationName())}</h3>
  <p class="muted">${p4ArmyPersonnel().toLocaleString("fr-FR")}
  soldats · puissance défensive ${p4ArmyPower()}/100 · coût
  ${money(A.lastCost)}/jour · ${A.veterans.toLocaleString("fr-FR")}
  vétérans · ${A.wounded} blessé(s) suivi(s),
  ${A.familiesSupported} famille(s) soutenue(s).</p>
  ${bar("Moral des troupes", A.morale)}
  ${bar("Entraînement", A.training)}
  ${bar("Logistique", A.logistics)}
  ${A.branches.map(b =>
   `<div class="item"><b>${esc(b.name)}</b>
    <small class="muted">· ${b.personnel.toLocaleString("fr-FR")}
    soldats · commandant ${esc(b.commander)}</small>
    <div><small>Moral ${Math.round(b.morale)}/100 ·
    entraînement ${Math.round(b.training)}/100 · équipement
    ${Math.round(b.equipment)}/100</small></div></div>`).join("")}
  ${p4NationFounded()
   ? `<div class="row">
      <button onclick="p4RecruitArmy()">🎖️ Recruter 150 volontaires (${money(480000)})</button>
      <button class="secondary" onclick="p4TrainArmy()">🎖️ Grand entraînement (${money(900000)})</button>
     </div>`
   : p4Lock("Commander, recruter et entraîner l'armée demande " +
     "ta nation fondée. L'armée du pays hôte vit sans toi.")}
 </div>`;
}
function p4ArmsHtml() {
 const P = p4Ensure();
 const A = P.arms;
 const mine = A.factories.filter(f => f.owner === "samuel");
 return `<div class="card">
  <h3>🏭 Industrie d'armement, ventes aux alliés</h3>
  <p class="muted">Stock ${A.stock} unités · exportations
  cumulées ${A.exports} unités (${money(A.exportRevenue)}) ·
  scrutin public ${Math.round(A.scrutiny)}/100. Ventes aux pays
  alliés uniquement, usage défensif contrôlé.
  ${p4OffersLeftText()}.</p>
  <div class="row"><button onclick="p4WizardStart('armement')">🏭 Ouvrir une usine de défense — assistant guidé</button></div>
  ${A.factories.map(f =>
   `<div class="item"><b>${esc(f.name)}</b>
    <small class="muted">· ${esc(f.kind)} ·
    ${f.owner === "samuel" ? "à toi" : "concurrent" +
     (f.rivalName ? " (" + esc(f.rivalName) + ")" : "")} ·
    ${f.workers} emplois</small>
    <div><small>Capacité ${f.capacity}/jour · qualité
    ${Math.round(f.quality)}/100 · stock ${f.stock} · recettes
    cumulées ${money(f.totalIncome)}</small></div></div>`).join("")}
  ${p4Offers().items.filter(o => o.kind === "armes" && !o.used)
   .map(o => `<div class="item">🤝 <small>Demande alliée :
    ${esc(o.name)} veut ${o.units} × ${esc(o.equipment)}
    (~${money(o.price)}).</small></div>`).join("")}
  ${mine.length ? "" : p4Lock("Ouvre ton usine pour vendre aux " +
    "alliés et équiper ton armée ; refuse les ventes sensibles " +
    "au centre pour protéger ta réputation.")}
 </div>`;
}
function p4IntelHtml() {
 const P = p4Ensure();
 const I = P.intel;
 const ais = p4SecurityAIs();
 return `<div class="card">
  <h3>🕵️ Services secrets, espionnage et contre-espionnage</h3>
  <p class="muted">${I.agents} agents et analystes · puissance du
  service ${Math.round(p4IntelPower())}/100 · tentatives
  déjouées ${I.foiled} · fuites subies ${I.leaks}.
  ${ais.length
   ? "IA de sécurité active(s) : " + ais.map(a =>
     esc(a.name) + " (qualité " + a.quality + ")").join(", ") +
     (I.aiFocus ? ", spécialité " + esc(I.aiFocus) : "") + "."
   : "Aucune IA de sécurité pour l'instant : développe-en une " +
     "pour l'espionnage, comme tu l'as demandé."}</p>
  ${bar("Niveau du service", I.level)}
  ${bar("Contre-espionnage", I.counter)}
  ${bar("Secret des opérations", I.secrecy)}
  <div class="row">
   <button onclick="p4WizardStart('ia-espionnage')">🤖🕵️ Développer une IA d'espionnage — assistant guidé</button>
   <button class="secondary" onclick="p4FundIntel()">🕵️ Renforcer le service (${money(700000)})</button>
  </div>
  ${I.ops.slice(0, 4).map(op =>
   `<div class="item">🕵️ <b>Opération ${esc(op.name)}</b>
    <small>· ${esc(op.kind)} · ${esc(op.status)}${op.aiName
     ? " · IA " + esc(op.aiName) : ""}</small>
    ${op.status === "en cours"
     ? bar("Avancement", op.progress) : ""}</div>`).join("")}
 </div>`;
}
function p4CyberHtml() {
 const P = p4Ensure();
 const C = P.cyber;
 return `<div class="card">
  <h3>💻 Cyberattaques et ripostes</h3>
  <p class="muted">Puissance cyber ${Math.round(p4CyberPower())}/100
  · attaques repoussées ${C.repelled} · brèches ${C.breached}.
  Banque, électricité, hôpitaux, usines : tout peut être visé,
  tes IA de sécurité veillent.</p>
  ${bar("Défense cyber", C.defense)}
  ${bar("Résilience des infrastructures", C.resilience)}
  <div class="row"><button class="secondary" onclick="p4FundCyber()">💻 Renforcer la défense cyber (${money(800000)})</button></div>
  ${C.attacks.slice(0, 4).map(a =>
   `<div class="item">${a.repelled ? "🛡️" : "🚨"}
    <small>Attaque contre ${esc(a.target)} (origine probable :
    ${esc(a.origin)}, jour ${a.day}) — ${a.repelled
     ? "repoussée, aucun service interrompu"
     : "brèche, dégâts " + money(a.damage)}.</small></div>`).join("")}
 </div>`;
}
function p4AirDefHtml() {
 const P = p4Ensure();
 const D = P.airdef;
 return `<div class="card">
  <h3>🛡️ Défense antiaérienne et bouclier antimissile</h3>
  <p class="muted">${D.interceptors} intercepteurs prêts ·
  alertes ${D.alerts} · interceptions réussies ${D.intercepted}.
  Protéger les civils et dissuader, jamais menacer.</p>
  ${bar("Radars", D.radars)}
  ${bar("Défense antiaérienne", D.aa)}
  ${bar("Bouclier antimissile", D.shield)}
  ${p4NationFounded()
   ? `<div class="row"><button onclick="p4WizardStart('defense-aerienne')">🛡️ Programme de défense aérienne — assistant guidé</button></div>`
   : p4Lock("Radars, antiaérien et bouclier antimissile " +
     "demandent ta nation fondée.")}
 </div>`;
}
function p4SpecialHtml() {
 const P = p4Ensure();
 const S = P.special;
 return `<div class="card">
  <h3>🎖️ Forces spéciales, missions secrètes</h3>
  <p class="muted">Libérer des otages, protéger des convois
  humanitaires, évacuer des ressortissants : protéger des vies,
  pas faire la guerre. Missions terminées ${S.done},
  compromises ${S.exposed}.</p>
  ${S.units.map(u =>
   `<div class="item"><b>${esc(u.name)}</b>
    <small class="muted">· ${u.members} membres · commandant
    ${esc(u.commander)}${u.busyUntil > p4Day()
     ? " · en mission" : " · disponible"}</small>
    <div><small>Niveau ${Math.round(u.skill)}/100 · discrétion
    ${Math.round(u.secrecy)}/100</small></div></div>`).join("")}
  ${S.missions.slice(0, 4).map(m =>
   `<div class="item">🎖️ <small>${esc(m.unitName)} :
   ${esc(m.kind)} — ${esc(m.status)}.</small>
   ${m.status === "en cours" ? bar("Avancement", m.progress)
     : ""}</div>`).join("")}
  ${p4NationFounded() ? "" : p4Lock("Autoriser des missions " +
    "secrètes demande ta nation fondée.")}
 </div>`;
}
function p4SmpHtml() {
 const P = p4Ensure();
 return `<div class="card">
  <h3>🛡️ Mercenaires et sociétés militaires privées</h3>
  <p class="muted">Gardes privés pour tes usines, tes quartiers
  ou les convois humanitaires. Discipline faible = incident et
  réputation ternie. ${p4OffersLeftText()}.</p>
  <div class="row"><button onclick="p4WizardStart('smp')">🛡️ Contracter une société — assistant guidé</button></div>
  ${P.smp.companies.map(co =>
   `<div class="item"><b>${esc(co.name)}</b>
    <small class="muted">· ${co.guards} gardes · directeur
    ${esc(co.director)}</small>
    <div><small>Réputation ${Math.round(co.reputation)}/100 ·
    discipline ${Math.round(co.discipline)}/100 · incidents
    ${co.incidents} · tarif ${money(co.price)} / 90 jours</small>
    </div></div>`).join("")}
  ${P.smp.contracts.filter(c => c.status === "actif").map(c =>
   `<div class="item">📜 <small>Contrat actif : ${esc(c.companyName)}
   — ${esc(c.mission)}, jusqu'au jour ${c.untilDay}.</small>
   </div>`).join("")}
 </div>`;
}
function p4RefugeesHtml() {
 const P = p4Ensure();
 const R = P.refugees;
 return `<div class="card">
  <h3>🏕️ Réfugiés de guerre dans la ville</h3>
  <p class="muted">${R.present.toLocaleString("fr-FR")} personnes
  accueillies · arrivées hier ${R.lastArrivals} · intégrées
  durablement ${R.integrated.toLocaleString("fr-FR")} · rentrées
  chez elles ${R.returned.toLocaleString("fr-FR")}. Des familles,
  pas des chiffres : eau, soins, école, travail.</p>
  ${bar("Aide humanitaire", R.aid)}
  ${bar("Intégration", R.integration)}
  <div class="row"><button onclick="p4AidRefugees()">🏕️ Renforcer l'aide aux réfugiés (${money(600000)})</button></div>
  ${R.camps.map(camp =>
   `<div class="item"><b>${esc(camp.name)}</b>
    <small class="muted">· ${esc(camp.quartier)} ·
    ${camp.people.toLocaleString("fr-FR")} / ${camp.capacity.toLocaleString("fr-FR")}
    personnes · responsable ${esc(camp.manager)}</small>
    ${bar("Conditions de vie", camp.conditions)}</div>`).join("")}
 </div>`;
}
function p4ReconstructionHtml() {
 const P = p4Ensure();
 const R = P.reconstruction;
 return `<div class="card">
  <h3>🏗️ Reconstruction après guerre, dette, réparations</h3>
  <p class="muted">Dégâts estimés ${Math.round(R.damage)}/100 ·
  dette ${money(R.debt)} · fonds ${money(R.fund)} ·
  réparations à recevoir ${money(R.reparationsDue)} ·
  réparations à payer ${money(R.reparationsOwed)} ·
  chantiers terminés ${R.rebuilt}. La guerre coûte longtemps
  après les armes.</p>
  ${bar("Dégâts restants", R.damage)}
  <div class="row">
   <button onclick="p4WizardStart('reconstruction')">🏗️ Lancer un projet — assistant guidé</button>
   ${R.debt > 0 ? `<button class="secondary" onclick="p4RepayDebt()">💸 Rembourser la dette (${money(Math.min(R.debt, 2000000))})</button>` : ""}
  </div>
  ${R.projects.slice(0, 6).map(p =>
   `<div class="item"><b>${esc(p.kind)}</b>
    <small class="muted">· ${esc(p.partner)} · ${money(p.cost)} ·
    ${esc(p.status)}</small>
    ${p.status === "en cours" ? bar("Avancement", p.progress)
     : ""}</div>`).join("") || `<p class="muted">Aucun chantier :
   espérons que ça dure.</p>`}
 </div>`;
}
function p4RaceHtml() {
 const P = p4Ensure();
 const race = P.race;
 return `<div class="card">
  <h3>🚀 Course aux armements avec les rivaux</h3>
  <p class="muted">Chaque pays s'arme parce que l'autre s'arme.
  ${race.capUntil > p4Day()
   ? "Accord de limitation en vigueur jusqu'au jour " +
     race.capUntil + " : la spirale est freinée."
   : "Aucun accord de limitation : propose-en un au prochain " +
     "sommet international."}</p>
  ${bar("Indice de course aux armements", race.index)}
  ${race.programs.map(p =>
   `<div class="item">🚀 <small>${esc(p.country)} : programme de
   ${esc(p.kind)}.</small>${bar("Avancement", p.progress)}
   </div>`).join("") || `<p class="muted">Aucun programme rival
   connu pour l'instant.</p>`}
 </div>`;
}
function p4DefenseView() {
 const P = p4Ensure();
 p4InjectCss();
 return `
 <h1>🛡️ Défense et sécurité</h1>
 <p class="muted">Armée détaillée, industrie d'armement vendue
 aux alliés, services secrets avec tes IA de sécurité,
 cyberattaques et ripostes, défense antiaérienne et bouclier
 antimissile, forces spéciales, sociétés militaires privées,
 réfugiés de guerre, reconstruction et course aux armements.
 Ton responsable : protéger des vies, éviter la guerre.
 Décisions au <b>centre</b> 🔔 via ta secrétaire.</p>
 ${p4Wizard && ["ia-espionnage", "armement", "defense-aerienne",
    "smp", "reconstruction"].includes(p4Wizard.kind)
   ? p4WizardHtml() : ""}
 <div class="grid">
  ${block("Soldats", p4ArmyPersonnel().toLocaleString("fr-FR"),
    "puissance défensive " + p4ArmyPower() + "/100", "blue")}
  ${block("Services secrets",
    Math.round(p4IntelPower()) + "/100",
    p4SecurityAIs().length + " IA de sécurité", "gold")}
  ${block("Cyberdéfense", Math.round(p4CyberPower()) + "/100",
    P.cyber.repelled + " attaques repoussées",
    P.cyber.breached > P.cyber.repelled ? "red" : "green")}
  ${block("Réfugiés accueillis",
    P.refugees.present.toLocaleString("fr-FR"),
    "dette de reconstruction " + money(P.reconstruction.debt),
    P.refugees.present > 4000 ? "red" : "green")}
 </div>
 ${p4Fold("p4-armee", "🎖️ Armée détaillée : soldats, moral, entraînement, équipement", p4ArmyHtml(), true)}
 ${p4Fold("p4-intel", "🕵️ Services secrets et IA d'espionnage", p4IntelHtml())}
 ${p4Fold("p4-armement", "🏭 Industrie d'armement, ventes aux alliés", p4ArmsHtml())}
 ${p4Fold("p4-cyber", "💻 Cyberattaques et ripostes", p4CyberHtml())}
 ${p4Fold("p4-airdef", "🛡️ Défense antiaérienne et bouclier antimissile", p4AirDefHtml())}
 ${p4Fold("p4-special", "🎖️ Forces spéciales, missions secrètes", p4SpecialHtml())}
 ${p4Fold("p4-smp", "🛡️ Mercenaires et sociétés militaires privées", p4SmpHtml())}
 ${p4Fold("p4-refugies", "🏕️ Réfugiés de guerre dans la ville", p4RefugeesHtml())}
 ${p4Fold("p4-reconstruction", "🏗️ Reconstruction, dette et réparations", p4ReconstructionHtml())}
 ${p4Fold("p4-course", "🚀 Course aux armements avec les rivaux", p4RaceHtml())}
 ${p4Fold("p4-sommets-def", "🌍 Sommets internationaux et négociation", p4SummitsHtml())}`;
}

/* Affichage contextuel : chaque système là où il sert, replié. */
function p4ContextualHtml() {
 const P = p4Ensure();
 if (page === "nation") {
  return p4Fold("p4-ctx-politique",
    "🏛️ Partis, parlement, justice et stabilité",
    p4PartiesHtml() + p4ParliamentHtml() + p4JusticeHtml() +
    p4StabilityHtml(), p4NationFounded()) +
   p4Fold("p4-ctx-defense-nation",
    "🛡️ Armée, défense aérienne et course aux armements",
    p4ArmyHtml() + p4AirDefHtml() + p4RaceHtml(),
    p4NationFounded());
 }
 if (page === "diplomacy") {
  return p4Fold("p4-ctx-diplomatie",
    "🌍 Sommets, services secrets et course aux armements",
    p4SummitsHtml() + p4IntelHtml() + p4RaceHtml(), true);
 }
 if (page === "puissance") {
  return p4Fold("p4-ctx-puissance",
    "🛡️ Armée détaillée, cyberdéfense et forces spéciales",
    p4ArmyHtml() + p4CyberHtml() + p4SpecialHtml()) +
   p4Fold("p4-ctx-armement",
    "🏭 Industrie d'armement et sociétés militaires privées",
    p4ArmsHtml() + p4SmpHtml());
 }
 if (page === "products" || page === "finance") {
  return p4Fold("p4-ctx-entreprise",
    "⚖️ Justice, cyberattaques et industrie de défense",
    p4JusticeHtml() + p4CyberHtml() + p4ArmsHtml());
 }
 if (page === "city" || page === "citizens") {
  return p4Fold("p4-ctx-ville",
    "🏕️ Réfugiés de guerre et reconstruction",
    p4RefugeesHtml() + p4ReconstructionHtml());
 }
 if (page === "home") {
  const alerts = [];
  if (P.stability.coupRisk > 52) {
   alerts.push("⚠️ Risque de coup d'État à " +
    Math.round(P.stability.coupRisk) + "/100 : réformes et " +
    "dialogue urgents.");
  }
  if (P.justice.cases.some(c => c.status === "en cours")) {
   alerts.push("⚖️ Procès en cours contre " + esc(g.company) +
    " : la justice indépendante suit son cours.");
  }
  if (P.summits.current) {
   alerts.push("🌍 Sommet international sur " +
    esc(P.summits.current.topic) + " : négociation en direct.");
  }
  if (P.election.campaign) {
   alerts.push("🗳️ Campagne électorale : vote dans " +
    Math.max(0, P.election.campaign.endsDay - p4Day()) +
    " jour(s), débats télévisés en cours.");
  }
  if (P.refugees.present > 3500) {
   alerts.push("🏕️ " +
    P.refugees.present.toLocaleString("fr-FR") +
    " réfugiés accueillis : aide et intégration à renforcer.");
  }
  if (P.race.index > 72) {
   alerts.push("🚀 Course aux armements à " +
    Math.round(P.race.index) + "/100 : propose une limitation " +
    "au prochain sommet.");
  }
  if (!alerts.length) return "";
  return `<div class="card" style="margin-top:15px">
   <h3>🏛️ Politique et défense</h3>
   ${alerts.map(a => `<div class="item">${a}</div>`).join("")}
   <div class="row"><button onclick="go('politique')">🏛️ Voir la politique</button>
   <button class="secondary" onclick="go('defense')">🛡️ Voir la défense</button></div></div>`;
 }
 return "";
}

/* ---------- Navigation : 2 écrans, aucune option supprimée ---------- */

(function p4InsertPages() {
 const insertAfter = (id, entry) => {
  if (pages.some(p => p[0] === entry[0])) return;
  const at = pages.findIndex(p => p[0] === id);
  pages.splice(at >= 0 ? at + 1 : pages.length, 0, entry);
 };
 insertAfter("nation", ["politique", "🏛️ Politique et institutions"]);
 insertAfter("diplomacy", ["defense", "🛡️ Défense et sécurité"]);
 if (typeof POP_CATEGORIES !== "undefined") {
  const addTo = (catId, afterId, pageId) => {
   const cat = POP_CATEGORIES.find(c => c[0] === catId);
   if (!cat || cat[3].includes(pageId)) return;
   const at = cat[3].indexOf(afterId);
   cat[3].splice(at >= 0 ? at + 1 : cat[3].length, 0, pageId);
  };
  addTo("ville", "nation", "politique");
  addTo("monde", "diplomacy", "defense");
 }
})();

/* ---------- Intégration au moteur ---------- */

const p4PrevRender = render;
const p4PrevTechSimulateDay = techSimulateDay;
const p4PrevValidSave = validSave;
const p4PrevNewGame = newGame;
const p4PrevSave = save;
const p4PrevCalculateDemand = calculateDemand;
const p4PrevActOnNotif = (typeof p1ActOnNotif === "function")
 ? p1ActOnNotif : null;
const p4PrevExecuteAction = (typeof p1ExecuteAction === "function")
 ? p1ExecuteAction : null;

techSimulateDay = function () {
 p4PrevTechSimulateDay();
 try { p4Daily(); } catch (e) { /* jamais bloquer le jeu */ }
};

/* Stabilité, réfugiés intégrés, cyberattaques et coups d'État
   pèsent vraiment sur la demande. */
calculateDemand = function (p) {
 const base = p4PrevCalculateDemand(p);
 if (!g || !g.pack4) return base;
 const P = g.pack4;
 let factor = 1;
 factor *= clamp(1.04 - P.stability.coupRisk / 900 -
  P.stability.grievances / 1400, 0.86, 1.06);
 factor *= clamp(1 + Math.min(0.05,
  P.refugees.integrated / 400000), 1, 1.05);
 if (P.stability.juntaUntil > p4Day()) factor *= 0.9;
 if (P.cyber.breached > P.cyber.repelled + 2) factor *= 0.96;
 if (P.reconstruction.damage > 35) factor *= 0.94;
 return base * clamp(factor, 0.62, 1.18);
};

/* Les décisions pack 4 se valident au centre du pack 1, et la
   secrétaire (stabilisation) les exécute via p1ExecuteAction
   quand elles sont mineures et autorisées. */
if (p4PrevExecuteAction) {
 p1ExecuteAction = function (action, approved) {
  if (action && String(action.kind || "").startsWith("p4-")) {
   return p4ExecuteAction(action, approved);
  }
  return p4PrevExecuteAction(action, approved);
 };
 window.p1ExecuteAction = p1ExecuteAction;
}
if (p4PrevActOnNotif) {
 p1ActOnNotif = function (id, approved) {
  try {
   const P1 = (typeof p1Ensure === "function") ? p1Ensure() : null;
   const notif = P1 ? P1.notifs.find(n => n.id === id) : null;
   if (notif && notif.action && notif.action.status === "pending" &&
       String(notif.action.kind || "").startsWith("p4-")) {
    const result = p4ExecuteAction(notif.action, approved);
    const failed = /insuffisante/.test(result);
    if (!failed) {
     notif.action.status = approved ? "done" : "refused";
     notif.read = true;
    }
    save(); render(); notify(result, failed);
    return;
   }
  } catch (e) { /* repli sur le centre pack 1 */ }
  return p4PrevActOnNotif(id, approved);
 };
 window.p1ActOnNotif = p1ActOnNotif;
}

save = function () {
 if (g) { try { p4Ensure(); } catch (e) { /* idem */ } }
 return p4PrevSave();
};

validSave = function (data) {
 try {
  if (!p4PrevValidSave(data)) return false;
  if (data.pack4 !== undefined && data.pack4 !== null) {
   const P = data.pack4;
   if (typeof P !== "object" || Array.isArray(P)) return false;
   if (P.parties !== undefined &&
       (!Array.isArray(P.parties) || P.parties.length > 2000)) {
    return false;
   }
   for (const k of ["election", "parliament", "justice", "intel",
        "summits", "stability", "army", "arms", "cyber",
        "airdef", "special", "smp", "refugees",
        "reconstruction", "race"]) {
    if (P[k] !== undefined &&
        (typeof P[k] !== "object" || Array.isArray(P[k]))) {
     return false;
    }
   }
  }
  return true;
 } catch (e) {
  return false;
 }
};

newGame = function () {
 p4PrevNewGame();
 if (g) {
  /* Équilibre nouvelle partie à zéro : le monde vit (partis du
     pays hôte, parlement, juges, services secrets, armée hôte,
     sociétés militaires privées, réfugiés voisins) mais Samuel
     n'a ni parti soutenu, ni usine d'armement, ni contrat, ni
     IA d'espionnage dédiée, et sa trésorerie est intacte. */
  g.pack4 = p4Fresh();
  g.pack4.startedDay = p4Day();
  p4Wizard = null;
  p4OpenFolds = Object.create(null);
  p4LastProposalDay = -99;
  p4Ensure();
  p4Offers();
  p4Notify("gouvernement", "🏛️ La politique et la défense " +
   "vivent déjà sans toi : partis et débats télévisés, " +
   "parlement qui vote ou bloque, justice indépendante, " +
   "services secrets, sommets internationaux, armée, " +
   "cyberdéfense, réfugiés et course aux armements " +
   "t'attendent dans Ville → Politique et institutions et " +
   "Monde → Défense et sécurité. Développe une IA de " +
   "sécurité pour l'espionnage quand tu seras prêt.",
   { page: "politique" });
  save();
  render();
 }
};

render = function () {
 if (!g) { p4PrevRender(); return; }
 p4Ensure();
 p4InjectCss();
 if (["politique", "defense"].includes(page)) {
  const target = page;
  page = "home";
  try { p4PrevRender(); } finally { page = target; }
  const content = document.querySelector(".content");
  if (content) {
   content.innerHTML =
    (saveWarning
     ? `<div class="notice">Sauvegarde locale indisponible.</div>` : "") +
    (target === "politique" ? p4PolitiqueView()
     : p4DefenseView()) +
    `<div class="ui-bottom-safe" aria-hidden="true"></div>`;
  }
  document.querySelectorAll("nav button").forEach((button, i) => {
   button.classList.toggle("active",
    pages[i] && pages[i][0] === target);
  });
  if (typeof popSelectCategory === "function") {
   try {
    popSelectCategory(target === "politique" ? "ville" : "monde");
   } catch (e) { /* idem */ }
  }
 } else {
  p4PrevRender();
  try {
   const content = document.querySelector(".content");
   if (content && !content.querySelector(".p4-wrap")) {
    let html = "";
    if (p4Wizard) html += p4WizardHtml();
    html += p4ContextualHtml();
    if (html) {
     const wrap = document.createElement("div");
     wrap.className = "p4-wrap";
     wrap.style.marginTop = "15px";
     wrap.innerHTML = html;
     const safe = content.querySelector(".ui-bottom-safe");
     if (safe) content.insertBefore(wrap, safe);
     else content.appendChild(wrap);
    }
   }
  } catch (e) { /* jamais bloquer le jeu */ }
 }
 /* Cartes pack 4 enregistrées aussi dans le registre global
    d'état (etat.js) : ouvertes, elles le restent pendant les ticks. */
 try {
  if (typeof etatRestore === "function") etatRestore();
 } catch (e) { /* idem */ }
};

/* Gestionnaires appelés depuis le HTML : exposition explicite. */
window.p4ToggleFold = p4ToggleFold;
window.p4WizardStart = p4WizardStart;
window.p4WizardCancel = p4WizardCancel;
window.p4WizardBack = p4WizardBack;
window.p4WizardChoose = p4WizardChoose;
window.p4WizardFinish = p4WizardFinish;
window.p4TrainArmy = p4TrainArmy;
window.p4RecruitArmy = p4RecruitArmy;
window.p4FundIntel = p4FundIntel;
window.p4FundCyber = p4FundCyber;
window.p4AidRefugees = p4AidRefugees;
window.p4RepayDebt = p4RepayDebt;
window.p4NegotiateSummit = p4NegotiateSummit;
