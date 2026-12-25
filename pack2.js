"use strict";

/*
 DOMINIA PACK APPROFONDI 2/5 — 2026-12-25, demande de Samuel.
 ENTREPRISES 11-18, 20 + ÉCONOMIE 43-50 + TRÉSOR NATIONAL.
 11 employés (carrières, ambitions, démissions, grèves) ·
 12 chaînes de production (étapes, pannes, maintenance) ·
 13 avis clients détaillés et rappels qualité ·
 14 magasins par quartiers (loyers, clientèles) ·
 15 fusions et rachats (Samuel et concurrents autonomes) ·
 16 image de marque et scandales · 17 fournisseurs qui
 négocient, font faillite, lâchent · 18 brevets et licences
 payées par les concurrents · 20 directeurs humains/IA qui
 décident, Samuel valide au centre de notifications (pack 1).
 43 banques privées, prêts, faillites, paniques · 44 traders
 IA sur la bourse · 45 commerce international, douanes,
 embargo, routes maritimes · 46 monnaie qui s'apprécie ou
 s'effondre selon la gestion · 47 salaires selon la rareté
 des compétences · 48 crises par endettement · 49 économie
 informelle · 50 fonds souverain + trésor national (réserves,
 recettes et dépenses publiques visibles).
 Tout vit chaque jour via le Moteur du Monde (techSimulateDay),
 rien n'est écrit d'avance : noms, avis, scandales, offres et
 décisions sont générés selon le contexte (produits, quartiers,
 concurrents, marque, dettes, marchés) sans doublons (registre
 « seen »). Les systèmes interagissent : grève -> production ->
 avis -> marque ; fournisseur en faillite -> pénurie -> rappel ;
 panique bancaire -> crise -> monnaie -> trésor. Décisions
 journalisées au centre (pack1), validation par actions rapides.
 Propositions (cibles de rachat, emplacements, fournisseurs,
 directeurs, prêts, routes) stables 10 jours. Assistants guidés
 une étape à la fois. État additif g.pack2, migration douce,
 noms préfixés « p2 » / « P2 », extensions protégées try/catch.
*/

const P2_OFFER_CYCLE_DAYS = 10;
const P2_SKILLS = {
 vente:      { icon: "🛍️", label: "Vente et relation client", base: 520 },
 production: { icon: "🏭", label: "Production", base: 480 },
 logistique: { icon: "🚚", label: "Logistique", base: 560 },
 qualite:    { icon: "🔎", label: "Contrôle qualité", base: 620 },
 marketing:  { icon: "📣", label: "Marketing", base: 700 },
 finance:    { icon: "🧮", label: "Finance et comptabilité", base: 820 },
 tech:       { icon: "💻", label: "Technologie et données", base: 980 },
 direction:  { icon: "🧭", label: "Direction et stratégie", base: 1400 }
};
const P2_ROLES = ["ouvrier", "technicien", "vendeur", "chef d'équipe",
 "responsable", "cadre", "directeur adjoint"];
const P2_AMBITIONS = ["devenir chef d'équipe", "ouvrir sa propre boutique",
 "devenir cadre", "travailler à l'étranger", "fonder son entreprise",
 "devenir expert reconnu", "diriger un magasin", "gagner assez pour sa famille",
 "devenir directeur", "se spécialiser et former les autres"];
const P2_QUARTIER_BASE = [
 ["Bè", 0.75, 0.9, "familles et commerçants du marché"],
 ["Tokoin", 1.05, 1.0, "fonctionnaires et étudiants"],
 ["Adidogomé", 0.8, 0.95, "familles nombreuses, prix sensibles"],
 ["Agoè", 0.9, 1.1, "jeunes actifs en pleine croissance"],
 ["Hédzranawoé", 0.7, 0.85, "artisans et petits commerces"],
 ["Nyékonakpoè", 1.5, 0.8, "clientèle aisée et expatriés"],
 ["Amoutivé", 1.0, 1.05, "commerçants et voyageurs"],
 ["Kodjoviakopé", 1.2, 0.9, "hôtels, bureaux et touristes"],
 ["Aflao", 0.85, 1.0, "frontaliers et transporteurs"],
 ["Baguida", 0.65, 0.75, "pêcheurs et familles du littoral"]
];
const P2_CHAIN_STEPS = ["Approvisionnement", "Fabrication",
 "Contrôle qualité", "Emballage", "Distribution"];
const P2_FIRST = ["Kossi", "Ama", "Yao", "Akou", "Komlan", "Esi",
 "Mensah", "Afi", "Koffi", "Adjoua", "Sena", "Mawuli", "Akossiwa",
 "Tété", "Abla", "Koku", "Dede", "Fofo", "Selom", "Eyram", "Kafui",
 "Nana", "Abalo", "Tchassama", "Padam", "Siméon", "Ruth", "Grâce",
 "Espoir", "Bénédicte", "Aristide", "Florence", "Dieudonné", "Patience"];
const P2_LAST = ["Agbo", "Mensah", "Kpodar", "Agbeko", "Tete", "Amouzou",
 "Dossou", "Houngbo", "Adekambi", "Soglo", "Kouadio", "Traoré", "Diallo",
 "Ndiaye", "Osei", "Boateng", "Adeyemi", "Okafor", "Mbeki", "Nkurunziza",
 "Hounkpati", "Gbaguidi", "Azanledji", "Kponton", "Lawson", "Wilson",
 "Bruce", "Olympio", "Sylvanus", "Kérékou", "Agbodjan", "Tossou"];
const P2_COMP_A = ["Kora", "Sika", "Lagune", "Baobab", "Sahel", "Éclat",
 "Aube", "Zénith", "Teranga", "Akwaaba", "Fierté", "Horizon", "Atlas",
 "Savane", "Océan", "Soleil", "Kpalimé", "Mono", "Volta", "Niger"];
const P2_COMP_B = ["Industries", "Commerce", "Distribution", "Group",
 "Holdings", "Services", "Logistique", "Produits", "Marchés",
 "Investissements", "Technologies", "Aliments", "Textiles", "Énergie"];
const P2_BANK_A = ["Banque", "Crédit", "Finance", "Caisse"];
const P2_BANK_B = ["de la Lagune", "du Sahel", "Populaire", "des Marchands",
 "Atlantique", "du Mono", "des Entrepreneurs", "du Golfe", "de l'Aube",
 "des Quartiers", "du Commerce", "Souveraine"];

let p2Wizard = null;
let p2OpenFolds = Object.create(null);
let p2CssDone = false;
let p2LastPage = null;
let p2Ensuring = false;

/* ---------- Utilitaires ---------- */

function p2Day() { return (g && g.day) || ((g.week - 1) * 7 + 1); }
function p2Num(n, fallback) {
 return Number.isFinite(n) ? n : (fallback || 0);
}
function p2Pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function p2Chance(p) { return Math.random() < p; }
function p2Between(min, max) { return min + Math.random() * (max - min); }
function p2Hash(text) {
 let h = 2166136261;
 const s = String(text);
 for (let i = 0; i < s.length; i++) {
  h ^= s.charCodeAt(i);
  h = Math.imul(h, 16777619);
 }
 return (h >>> 0).toString(36);
}
function p2Offline() { return !!globalThis.__dominiaOffline; }
function p2Rivals() {
 return (g.world && Array.isArray(g.world.rivals))
  ? g.world.rivals.filter(r => !r.bankrupt) : [];
}
function p2Spend(amount) {
 amount = Math.round(p2Num(amount));
 if (amount <= 0) return true;
 if (g.cash < amount) return false;
 g.cash -= amount;
 return true;
}

/* Journalisation au centre de notifications (pack 1) + journal
   du jeu, sans double entrée (p1Notify dédoublonne le même jour). */
function p2Notify(domain, text, opts) {
 opts = opts || {};
 try {
  if (typeof p1Notify === "function") p1Notify(domain, text, opts);
 } catch (e) { /* jamais bloquer le jeu */ }
 try { log(text); } catch (e) { /* idem */ }
}
function p2PendingKind(kind, ref) {
 if (!g.pack1 || !Array.isArray(g.pack1.notifs)) return false;
 return g.pack1.notifs.some(n => n.action &&
  n.action.status === "pending" && n.action.kind === kind &&
  String((n.action.payload || {}).ref || "") === String(ref || ""));
}
/* Décision à valider par Samuel au centre. Pendant l'absence,
   aucune nouvelle décision non urgente ne s'empile. */
function p2Propose(domain, text, kind, label, payload, opts) {
 opts = opts || {};
 if (p2PendingKind(kind, payload && payload.ref)) return null;
 if (p2Offline() && !opts.urgent) return null;
 p2Notify(domain, text, Object.assign({}, opts, {
  action: { kind, label, payload: payload || {} } }));
 return true;
}

/* ---------- Génération sans doublons ---------- */

function p2RegisterSeen(sig) {
 const P = p2Ensure();
 if (!P.seen.includes(sig)) P.seen.push(sig);
 if (P.seen.length > 900) P.seen = P.seen.slice(-900);
}
function p2Unique(make, kind) {
 const P = p2Ensure();
 for (let i = 0; i < 50; i++) {
  const value = make();
  const sig = p2Hash(kind + "|" + String(value).toLowerCase());
  if (!P.seen.includes(sig)) { p2RegisterSeen(sig); return value; }
 }
 const value = make() + " " + random(100, 999);
 p2RegisterSeen(p2Hash(kind + "|" + value.toLowerCase()));
 return value;
}
function p2PersonName() {
 return p2Unique(() => p2Pick(P2_FIRST) + " " + p2Pick(P2_LAST),
  "personne");
}
function p2CompanyName() {
 return p2Unique(() => p2Pick(P2_COMP_A) + " " + p2Pick(P2_COMP_B) +
  (p2Chance(0.35) ? " " + random(2, 99) : ""), "entreprise");
}
function p2BankName() {
 return p2Unique(() => p2Pick(P2_BANK_A) + " " + p2Pick(P2_BANK_B) +
  (p2Chance(0.3) ? " " + random(2, 99) : ""), "banque");
}

/* ---------- État ---------- */

function p2FreshQuartiers() {
 return P2_QUARTIER_BASE.map(([name, rent, foot, clientele]) => ({
  name, clientele,
  rent: Math.round(45000 * rent * p2Between(0.85, 1.2)),
  footfall: Math.round(55 * foot * p2Between(0.85, 1.2)),
  income: Math.round(clamp(50 * rent * p2Between(0.85, 1.15), 15, 95)),
  rivalShops: random(0, 3)
 }));
}
function p2FreshSkills() {
 const skills = {};
 for (const k of Object.keys(P2_SKILLS)) {
  skills[k] = { scarcity: Math.round(p2Between(0.75, 1.55) * 100) / 100,
   demand: random(35, 75), supply: random(35, 75) };
 }
 return skills;
}
function p2Fresh() {
 return {
  v: 1, startedDay: 0, seen: [],
  employees: [], nextEmpId: 1, wageFactor: 1,
  strike: { active: false, days: 0, demand: "", sinceDay: 0 },
  skills: p2FreshSkills(),
  chains: {}, autoMaintenance: true,
  reviews: [], nextReviewId: 1,
  rating: { avg: 0, count: 0 }, recalls: [],
  quartiers: p2FreshQuartiers(),
  shops: [], nextShopId: 1,
  subsidiaries: [], nextSubId: 1,
  brand: { value: 35, awareness: 18, trust: 50, scandals: [],
   nextScandalId: 1 },
  suppliers: [], nextSupplierId: 1,
  patents2: [], nextPatentId: 1, licences: [],
  directors: [], nextDirectorId: 1,
  banks: [], nextBankId: 1, loans: [], nextLoanId: 1,
  traders: [], nextTraderId: 1,
  routes: [], nextRouteId: 1, embargoes: [], customsRate: 12,
  trade: { exports: 0, imports: 0, balance: 0, lastExports: 0,
   lastImports: 0 },
  currency: { code: "FCFA", name: "Franc CFA (pays hôte)", rate: 1,
   confidence: 62, history: [1], interventions: 0 },
  crisis: { level: 12, phase: "calme", householdDebt: 38,
   corpDebt: 34, defaults: 0, sinceDay: 0 },
  informal: { vendors: 420, taxis: 180, workshops: 140,
   formalized: 0, lastIncome: 0, support: 50 },
  treasury: { reserves: 0, revenue: {}, expense: {},
   lastRevenue: 0, lastExpense: 0, history: [], debt: 0 },
  fund: { capital: 0, investments: [], returns: 0, lastReturn: 0 },
  offers: { cycleStart: 0, items: [] },
  stats: { hires: 0, resignations: 0, promotions: 0, strikes: 0,
   breakdowns: 0, maintenances: 0, reviews: 0, recalls: 0,
   shopsOpened: 0, acquisitions: 0, rivalAcquisitions: 0,
   scandals: 0, supplierBankruptcies: 0, patentsFiled: 0,
   licenceIncome: 0, directorDecisions: 0, bankFailures: 0,
   panics: 0, traderTrades: 0, routesOpened: 0, embargoes: 0,
   crises: 0, formalized: 0, fundReturns: 0 }
 };
}

function p2Ensure() {
 if (!g) return null;
 /* Garde anti-récursion : la création du monde (banques,
    fournisseurs, traders) rappelle p2Ensure via les noms uniques. */
 if (p2Ensuring && g.pack2) return g.pack2;
 if (!g.pack2 || typeof g.pack2 !== "object" ||
     Array.isArray(g.pack2)) {
  g.pack2 = p2Fresh();
 }
 const P = g.pack2;
 const fresh = p2Fresh();
 for (const k of Object.keys(fresh)) {
  if (P[k] === undefined) P[k] = fresh[k];
 }
 for (const k of ["seen", "employees", "reviews", "recalls",
      "quartiers", "shops", "subsidiaries", "suppliers",
      "patents2", "licences", "directors", "banks", "loans",
      "traders", "routes", "embargoes"]) {
  if (!Array.isArray(P[k])) P[k] = [];
 }
 for (const k of ["strike", "skills", "chains", "rating", "brand",
      "trade", "currency", "crisis", "informal", "treasury",
      "fund", "offers", "stats"]) {
  if (!P[k] || typeof P[k] !== "object" || Array.isArray(P[k])) {
   P[k] = fresh[k];
  }
 }
 for (const k of Object.keys(fresh.stats)) {
  if (!Number.isFinite(P.stats[k])) P.stats[k] = 0;
 }
 for (const k of ["nextEmpId", "nextReviewId", "nextShopId",
      "nextSubId", "nextSupplierId", "nextPatentId",
      "nextDirectorId", "nextBankId", "nextLoanId", "nextTraderId",
      "nextRouteId"]) {
  if (!Number.isFinite(P[k]) || P[k] < 1) P[k] = 1;
 }
 if (!Number.isFinite(P.wageFactor)) P.wageFactor = 1;
 P.wageFactor = clamp(P.wageFactor, 0.7, 1.8);
 if (!Number.isFinite(P.customsRate)) P.customsRate = 12;
 P.customsRate = clamp(P.customsRate, 0, 60);
 if (!Array.isArray(P.brand.scandals)) P.brand.scandals = [];
 if (!Array.isArray(P.currency.history)) P.currency.history = [1];
 if (!Number.isFinite(P.currency.rate) || P.currency.rate <= 0) {
  P.currency.rate = 1;
 }
 if (!Array.isArray(P.treasury.history)) P.treasury.history = [];
 if (!P.treasury.revenue || typeof P.treasury.revenue !== "object") {
  P.treasury.revenue = {};
 }
 if (!P.treasury.expense || typeof P.treasury.expense !== "object") {
  P.treasury.expense = {};
 }
 if (!Array.isArray(P.fund.investments)) P.fund.investments = [];
 if (!Array.isArray(P.offers.items)) P.offers.items = [];
 if (!P.quartiers.length) P.quartiers = p2FreshQuartiers();
 for (const k of Object.keys(P2_SKILLS)) {
  if (!P.skills[k] || typeof P.skills[k] !== "object") {
   P.skills[k] = fresh.skills[k];
  }
  if (!Number.isFinite(P.skills[k].scarcity)) P.skills[k].scarcity = 1;
 }
 if (!P.startedDay) P.startedDay = p2Day();
 p2Ensuring = true;
 try { p2SeedWorld(P); } finally { p2Ensuring = false; }
 return P;
}

/* Le monde existe dès le premier jour (banques, fournisseurs,
   traders, informel) mais Samuel part à zéro : aucun magasin,
   aucune filiale, aucun prêt, aucun directeur offert. */
function p2SeedWorld(P) {
 if (!P.banks.length) {
  for (let i = 0; i < 5; i++) P.banks.push(p2MakeBank());
 }
 if (!P.suppliers.length) {
  for (const sector of Object.keys(sectors)) {
   P.suppliers.push(p2MakeSupplier(sector));
   if (p2Chance(0.6)) P.suppliers.push(p2MakeSupplier(sector));
  }
 }
 if (!P.traders.length) {
  for (let i = 0; i < 8; i++) P.traders.push(p2MakeTrader());
 }
 if (!P.treasury.reserves && !P.treasury.history.length) {
  P.treasury.reserves = Math.round(p2Between(18000000, 42000000));
  P.fund.capital = Math.round(P.treasury.reserves *
   p2Between(0.15, 0.3));
 }
}

/* ---------- Fabriques génératives ---------- */

function p2MakeBank() {
 const P = g.pack2;
 return { id: P.nextBankId++, name: p2BankName(),
  health: random(48, 88), deposits: Math.round(p2Between(2e7, 2.4e8)),
  loansOut: Math.round(p2Between(1.5e7, 1.8e8)),
  rate: Math.round(p2Between(7, 16) * 10) / 10,
  trust: random(45, 85), samuelDeposit: 0, failed: false,
  panic: 0, foundedDay: p2Day() };
}
function p2MakeSupplier(sector) {
 const P = g.pack2;
 return { id: P.nextSupplierId++, name: p2CompanyName(),
  sector, priceFactor: Math.round(p2Between(0.82, 1.22) * 100) / 100,
  reliability: random(45, 95), relationship: random(40, 70),
  health: random(45, 92), active: true, bankrupt: false,
  contractUntil: 0, lastDeliveryDay: 0, deliveries: 0, misses: 0 };
}
function p2MakeTrader() {
 const P = g.pack2;
 const styles = ["prudent", "agressif", "suiveur de tendance",
  "contrariant", "spéculateur éclair", "fonds de pension patient",
  "chasseur de dividendes", "parieur sur les rumeurs"];
 return { id: P.nextTraderId++, name: p2PersonName(),
  fund: p2Unique(() => p2Pick(P2_COMP_A) + " Capital" +
   (p2Chance(0.4) ? " " + random(2, 99) : ""), "fonds"),
  style: p2Pick(styles), skill: random(30, 92),
  capital: Math.round(p2Between(400000, 9000000)),
  profit: 0, trades: 0, wins: 0, risk: random(20, 95),
  lastTrade: "", ruined: false };
}
function p2MakeEmployee(skillKey) {
 const P = p2Ensure();
 const skill = skillKey && P2_SKILLS[skillKey] ? skillKey
  : p2Pick(Object.keys(P2_SKILLS));
 const level = random(0, 3);
 return { id: P.nextEmpId++, name: p2PersonName(), skill,
  role: P2_ROLES[Math.min(level + random(0, 1), P2_ROLES.length - 1)],
  level, ambition: p2Pick(P2_AMBITIONS),
  morale: random(45, 82), loyalty: random(35, 85),
  performance: random(35, 90), tenure: 0,
  salary: p2SalaryFor(skill, level), status: "actif",
  hiredDay: p2Day(), lastEvent: "" };
}
/* 47. Salaire selon la rareté de la compétence. */
function p2SalaryFor(skill, level) {
 const P = p2Ensure();
 const base = (P2_SKILLS[skill] || P2_SKILLS.production).base;
 const scarcity = P.skills[skill] ? P.skills[skill].scarcity : 1;
 return Math.round(base * scarcity * (1 + level * 0.45) *
  P.wageFactor);
}
function p2SyncEmployees() {
 const P = p2Ensure();
 const target = Math.min(60, Math.max(0, Math.round(p2Num(g.workers))));
 let active = P.employees.filter(e => e.status === "actif");
 while (active.length < target) {
  const emp = p2MakeEmployee();
  P.employees.push(emp);
  active.push(emp);
 }
 if (active.length > target) {
  /* Les départs déjà comptés dans g.workers sortent du registre. */
  let excess = active.length - target;
  for (const emp of [...active].sort((a, b) => a.loyalty - b.loyalty)) {
   if (!excess) break;
   emp.status = "parti";
   excess--;
  }
 }
 P.employees = P.employees.filter(e => e.status === "actif" ||
  p2Day() - (e.leftDay || 0) < 30).slice(-90);
 return P.employees.filter(e => e.status === "actif");
}

/* ---------- Propositions stables 10 jours ---------- */

function p2GenOffers() {
 const P = p2Ensure();
 const items = [];
 const rivals = p2Rivals();
 for (let i = 0; i < 4; i++) {
  const rival = rivals.length && i < 2 ? rivals[i % rivals.length] : null;
  const name = rival ? rival.name : p2CompanyName();
  const sector = p2Pick(Object.keys(sectors));
  const value = rival
   ? Math.round(Math.max(300000, p2Num(rival.cash) * p2Between(0.7, 1.3) +
     p2Num(rival.marketShare) * 120000))
   : Math.round(p2Between(250000, 6500000));
  items.push({ id: "cible-" + p2Hash(name + p2Day() + i), kind: "cible",
   name, sector, value, rival: rival ? rival.name : "",
   staff: rival ? Math.round(p2Num(rival.staff, 5)) : random(2, 45),
   share: rival ? Math.round(p2Num(rival.marketShare) * 10) / 10
    : Math.round(p2Between(0.5, 7) * 10) / 10,
   health: random(30, 90), used: false });
 }
 for (const q of P.quartiers.slice(0, 6)) {
  items.push({ id: "magasin-" + p2Hash(q.name + p2Day()),
   kind: "magasin", quartier: q.name, rent: q.rent,
   footfall: q.footfall, clientele: q.clientele,
   setup: Math.round(q.rent * p2Between(2.5, 5)), used: false });
 }
 for (let i = 0; i < 4; i++) {
  const human = p2Chance(0.55);
  items.push({ id: "directeur-" + p2Hash(p2Day() + "-" + i + "-" +
    Math.random()), kind: "directeur", human,
   name: human ? p2PersonName()
    : p2Unique(() => p2Pick(["Capitaine", "Régisseur", "Pilote",
      "Intendant", "Gérant"]) + " " + p2Pick(["Alpha", "Prime",
      "Sage", "Vif", "du Sahel", "Digital", "Royal"]), "ia-directeur"),
   skill: random(38, 94), salary: Math.round(p2Between(1800, 9000)),
   style: p2Pick(["prudent", "audacieux", "méthodique", "commercial",
    "obsédé par la qualité", "chasseur de coûts"]), used: false });
 }
 for (const bank of P.banks.filter(b => !b.failed).slice(0, 4)) {
  items.push({ id: "pret-" + bank.id + "-" + p2Day(), kind: "pret",
   bankId: bank.id, bankName: bank.name,
   amount: Math.round(p2Between(200000, 4000000) *
    (0.5 + bank.health / 100)),
   rate: bank.rate, months: p2Pick([6, 12, 18, 24]), used: false });
 }
 const markets = (g.world && Array.isArray(g.world.markets))
  ? g.world.markets : [];
 const open = markets.filter(m => m.open && m.code !== "TG");
 const closed = markets.filter(m => !m.open);
 for (let i = 0; i < 4 && markets.length; i++) {
  const m = (open.length && i < 3) ? p2Pick(open) : p2Pick(closed.length ? closed : markets);
  if (!m) continue;
  const mode = p2Pick(["maritime", "maritime", "routier", "aérien"]);
  items.push({ id: "route-" + m.code + "-" + p2Day() + "-" + i,
   kind: "route", code: m.code,
   country: typeof countryName === "function" ? countryName(m.code) : m.code,
   mode, open: !!m.open,
   setup: Math.round(p2Between(120000, 900000) *
    (mode === "aérien" ? 1.8 : mode === "maritime" ? 1.2 : 0.8)),
   demand: Math.round(p2Num(m.demand, 80)), used: false });
 }
 for (const s of P.suppliers.filter(s => s.active && !s.bankrupt)
      .slice(0, 4)) {
  items.push({ id: "fourn-" + s.id + "-" + p2Day(), kind: "fournisseur",
   supplierId: s.id, name: s.name, sector: s.sector,
   priceFactor: s.priceFactor, reliability: s.reliability, used: false });
 }
 P.offers = { cycleStart: p2Day(), items };
 return P.offers;
}
function p2Offers() {
 const P = p2Ensure();
 const expired = !P.offers.items.length ||
  p2Day() - P.offers.cycleStart >= P2_OFFER_CYCLE_DAYS;
 /* Jamais de renouvellement sous les doigts : assistant ouvert =
    propositions gelées jusqu'à sa fermeture. */
 if (expired && !p2Wizard) p2GenOffers();
 return P.offers;
}
function p2OfferById(id) {
 return p2Offers().items.find(o => o.id === id) || null;
}
function p2OffersLeftText() {
 const left = P2_OFFER_CYCLE_DAYS -
  (p2Day() - p2Offers().cycleStart);
 return left > 1 ? "🕙 Propositions stables encore " + left + " jours."
  : left === 1 ? "🕙 Propositions stables encore 1 jour."
  : "🕙 Renouvellement des propositions imminent.";
}

/* ---------- 11. Employés + 47. Salaires et rareté ---------- */

function p2AvgMorale() {
 const active = p2SyncEmployees();
 if (!active.length) return 60;
 return active.reduce((s, e) => s + e.morale, 0) / active.length;
}
function p2DailySkills() {
 const P = p2Ensure();
 for (const [k, s] of Object.entries(P.skills)) {
  const hired = P.employees.filter(e => e.skill === k &&
   e.status === "actif").length;
  const rivalPull = p2Rivals().length * 0.6;
  s.demand = clamp(s.demand + p2Between(-2.5, 2.5) +
   (g.market - 1) * 3 + rivalPull * 0.1);
  s.supply = clamp(s.supply + p2Between(-2, 2.4) - hired * 0.15);
  const target = clamp(0.65 + (s.demand - s.supply) / 55, 0.6, 2.1);
  s.scarcity = Math.round(clamp(
   s.scarcity + (target - s.scarcity) * 0.08 +
   p2Between(-0.015, 0.015), 0.6, 2.2) * 100) / 100;
 }
}
function p2DailyEmployees() {
 const P = p2Ensure();
 p2DailySkills();
 const active = p2SyncEmployees();
 /* Surcoût / économie de la politique salariale (le salaire de
    base hebdomadaire reste celui du jeu). */
 if (g.workers > 0 && P.wageFactor !== 1) {
  g.cash -= Math.round(g.workers * 12000 * (P.wageFactor - 1) / 7);
 }
 const brandTrust = P.brand.trust;
 for (const emp of [...active]) {
  emp.tenure++;
  emp.salary = p2SalaryFor(emp.skill, emp.level);
  const marketWage = emp.salary / Math.max(0.7, P.wageFactor);
  const fair = P.wageFactor >= 1 ? 0.25 : -0.7;
  emp.morale = clamp(emp.morale + fair +
   (brandTrust - 50) * 0.01 + p2Between(-1.6, 1.6) -
   (P.strike.active ? 0.4 : 0));
  emp.loyalty = clamp(emp.loyalty + (emp.morale - 50) * 0.02 +
   p2Between(-0.8, 0.8));
  emp.performance = clamp(emp.performance +
   (emp.morale - 55) * 0.015 + p2Between(-1.4, 1.6));
  /* Carrière : promotion quand performance et ancienneté suivent. */
  if (emp.performance > 72 && emp.tenure > 25 &&
      emp.level < P2_ROLES.length - 1 && p2Chance(0.02)) {
   emp.level++;
   emp.role = P2_ROLES[emp.level];
   emp.morale = clamp(emp.morale + 10);
   emp.lastEvent = "Promu " + emp.role + " (jour " + p2Day() + ")";
   P.stats.promotions++;
   p2Notify("entreprise", "🎉 " + emp.name + " (" +
    P2_SKILLS[emp.skill].label + ") est promu " + emp.role +
    " chez " + g.company + ". Son ambition — " + emp.ambition +
    " — avance.", { page: "entreprises" });
   continue;
  }
  /* Démission : moral bas, ambition bloquée, ou débauchage. */
  const poach = p2Rivals().length && emp.performance > 75 &&
   emp.loyalty < 45 && p2Chance(0.004);
  if ((emp.morale < 28 && p2Chance(0.05)) ||
      (emp.loyalty < 18 && p2Chance(0.03)) || poach) {
   emp.status = "parti";
   emp.leftDay = p2Day();
   g.workers = Math.max(0, Math.round(p2Num(g.workers)) - 1);
   P.stats.resignations++;
   const rival = poach ? p2Pick(p2Rivals()) : null;
   emp.lastEvent = rival ? "Débauché par " + rival.name : "Démission";
   if (rival) rival.staff = Math.round(p2Num(rival.staff)) + 1;
   p2Notify("entreprise", "👋 " + emp.name + " (" + emp.role +
    ", " + P2_SKILLS[emp.skill].label + ") quitte " + g.company +
    (rival ? " : débauché par " + rival.name +
      " qui lui offre de quoi " + emp.ambition + "."
     : " : moral à " + Math.round(emp.morale) +
      "/100, il part " + emp.ambition + "."),
    { page: "entreprises" });
  }
 }
 /* Grève collective. */
 const morale = p2AvgMorale();
 if (!P.strike.active && active.length >= 4 && morale < 36 &&
     p2Chance(0.10)) {
  P.strike = { active: true, days: 0, sinceDay: p2Day(),
   demand: p2Pick(["une augmentation de salaire",
    "de meilleures conditions de travail",
    "la fin des heures supplémentaires non payées",
    "des primes de performance", "plus de sécurité au travail"]) };
  P.stats.strikes++;
  const cost = Math.round(active.length * 9000 * P.wageFactor);
  p2Propose("entreprise", "✊ GRÈVE chez " + g.company + " : " +
   active.length + " employés demandent " + P.strike.demand +
   " (moral moyen " + Math.round(morale) + "/100). Production et" +
   " magasins tournent au ralenti. Approuve pour régler (" +
   money(cost) + " de primes + salaires revalorisés), refuse pour tenir tête.",
   "p2-strike", "Régler la grève (" + money(cost) + ")",
   { ref: "greve", cost }, { urgent: true, page: "entreprises" });
 } else if (P.strike.active) {
  P.strike.days++;
  g.reputation = clamp(g.reputation - 0.25);
  P.brand.trust = clamp(P.brand.trust - 0.3);
  if (P.strike.days > 12 && p2Chance(0.2)) {
   P.strike.active = false;
   p2Notify("entreprise", "✊ La grève chez " + g.company +
    " s'essouffle après " + P.strike.days +
    " jours, sans accord. Le moral reste fragile.",
    { page: "entreprises" });
  }
 }
}
function p2StrikeFactor() {
 return p2Ensure().strike.active ? 0.45 : 1;
}
function p2BonusEmployees() {
 const active = p2SyncEmployees();
 if (!active.length) return notify("Aucun employé pour l'instant.", true);
 const cost = active.length * 6000;
 if (!p2Spend(cost)) return notify("Il faut " + money(cost) + ".", true);
 for (const e of active) {
  e.morale = clamp(e.morale + 12);
  e.loyalty = clamp(e.loyalty + 6);
 }
 p2Notify("entreprise", "🎁 Prime collective de " + money(cost) +
  " versée à " + active.length + " employés de " + g.company +
  " : moral en hausse.", { page: "entreprises" });
 save(); render();
 notify("Prime versée, moral en hausse.");
}
function p2TrainEmployees() {
 const active = p2SyncEmployees();
 if (!active.length) return notify("Aucun employé pour l'instant.", true);
 const cost = active.length * 4500;
 if (!p2Spend(cost)) return notify("Il faut " + money(cost) + ".", true);
 for (const e of active) {
  e.performance = clamp(e.performance + random(3, 9));
  e.morale = clamp(e.morale + 4);
  if (e.performance > 80 && e.level < P2_ROLES.length - 1 &&
      p2Chance(0.25)) {
   e.level++;
   e.role = P2_ROLES[e.level];
   p2Ensure().stats.promotions++;
  }
 }
 p2Notify("entreprise", "🎓 Formation générale chez " + g.company +
  " (" + money(cost) + ") : compétences et carrières progressent.",
  { page: "entreprises" });
 save(); render();
 notify("Formation terminée.");
}
function p2Wage(dir) {
 const P = p2Ensure();
 P.wageFactor = clamp(Math.round((P.wageFactor + dir * 0.1) * 100) / 100,
  0.7, 1.8);
 const active = p2SyncEmployees();
 for (const e of active) {
  e.morale = clamp(e.morale + dir * 7);
  e.salary = p2SalaryFor(e.skill, e.level);
 }
 p2Notify("entreprise", "💼 Politique salariale de " + g.company +
  " : salaires à " + Math.round(P.wageFactor * 100) +
  " % du marché (selon la rareté des compétences). Moral " +
  (dir > 0 ? "en hausse" : "en baisse") + ".",
  { page: "entreprises" });
 save(); render();
}

/* ---------- 17. Fournisseurs (avant les chaînes) ---------- */

function p2SupplierFor(sector) {
 const P = p2Ensure();
 return P.suppliers.filter(s => s.sector === sector && s.active &&
  !s.bankrupt).sort((a, b) =>
   (a.priceFactor - b.priceFactor) +
   (b.reliability - a.reliability) / 200)[0] || null;
}
function p2DailySuppliers() {
 const P = p2Ensure();
 for (const s of [...P.suppliers]) {
  if (s.bankrupt) continue;
  s.health = clamp(s.health + p2Between(-1.8, 1.7) +
   (g.market - 1) * 1.2 - (P.crisis.level > 55 ? 1.2 : 0));
  s.relationship = clamp(s.relationship + p2Between(-0.7, 0.7));
  if (p2Chance(0.012)) {
   const old = s.priceFactor;
   s.priceFactor = Math.round(clamp(s.priceFactor +
    p2Between(-0.09, 0.11), 0.65, 1.6) * 100) / 100;
   if (Math.abs(s.priceFactor - old) > 0.04 && s.active) {
    p2Notify("entreprise", "🚚 " + s.name + " (" +
     sectors[s.sector].name + ") " +
     (s.priceFactor > old ? "augmente" : "baisse") +
     " ses prix : facteur " + s.priceFactor.toFixed(2) +
     ". Négocie ou change de fournisseur dans Entreprises.",
     { page: "entreprises" });
   }
  }
  /* Il lâche Samuel : relation trop basse ou impayés supposés. */
  if (s.active && s.relationship < 22 && p2Chance(0.05)) {
   s.active = false;
   p2Notify("entreprise", "🚚 " + s.name + " lâche " + g.company +
    " : relation dégradée (" + Math.round(s.relationship) +
    "/100). Tes chaînes " + sectors[s.sector].name +
    " doivent trouver un remplaçant.", { page: "entreprises" });
   continue;
  }
  /* Faillite du fournisseur. */
  if (s.health < 14 && p2Chance(0.08)) {
   s.bankrupt = true;
   s.active = false;
   P.stats.supplierBankruptcies++;
   const replacement = p2MakeSupplier(s.sector);
   P.suppliers.push(replacement);
   p2Notify("entreprise", "💥 Faillite de " + s.name +
    ", fournisseur " + sectors[s.sector].name + " de " + g.company +
    ". Pénurie possible ; " + replacement.name +
    " peut prendre le relais (facteur " +
    replacement.priceFactor.toFixed(2) + ").",
    { urgent: true, page: "entreprises" });
  }
 }
 P.suppliers = P.suppliers.filter(s => !s.bankrupt ||
  p2Day() - (s.bankruptDay || p2Day()) < 60).slice(-40);
}
function p2NegotiateSupplier(id) {
 const P = p2Ensure();
 const s = P.suppliers.find(x => x.id === id);
 if (!s || s.bankrupt) return;
 const skill = P.directors.length
  ? Math.max(...P.directors.map(d => d.skill)) / 100 : 0.45;
 const roll = Math.random() + skill * 0.35 +
  s.relationship / 250;
 if (roll > 0.85) {
  s.priceFactor = Math.round(clamp(s.priceFactor *
   p2Between(0.9, 0.97), 0.65, 1.6) * 100) / 100;
  s.relationship = clamp(s.relationship + 8);
  s.contractUntil = p2Day() + 90;
  p2Notify("entreprise", "🤝 Négociation réussie avec " + s.name +
   " : prix facteur " + s.priceFactor.toFixed(2) +
   ", contrat de 90 jours signé.", { page: "entreprises" });
  notify("Accord signé avec " + s.name + ".");
 } else if (roll > 0.5) {
  s.relationship = clamp(s.relationship + 3);
  notify(s.name + " écoute, mais ne baisse pas ses prix aujourd'hui.");
 } else {
  s.relationship = clamp(s.relationship - 7);
  s.priceFactor = Math.round(clamp(s.priceFactor * 1.03,
   0.65, 1.6) * 100) / 100;
  p2Notify("entreprise", "🤝 Négociation ratée avec " + s.name +
   " : il durcit ses prix (facteur " + s.priceFactor.toFixed(2) +
   ") et la relation se dégrade.", { page: "entreprises" });
  notify("Négociation ratée avec " + s.name + ".", true);
 }
 save(); render();
}
function p2ActivateSupplier(id) {
 const s = p2Ensure().suppliers.find(x => x.id === id);
 if (!s || s.bankrupt) return;
 s.active = true;
 s.relationship = clamp(s.relationship + 10);
 p2Notify("entreprise", "🚚 " + s.name + " devient fournisseur actif" +
  " de " + g.company + " (" + sectors[s.sector].name +
  ", facteur " + s.priceFactor.toFixed(2) + ", fiabilité " +
  s.reliability + "/100).", { page: "entreprises" });
 save(); render();
}

/* ---------- 12. Chaînes de production ---------- */

function p2ChainFor(product) {
 const P = p2Ensure();
 const key = String(product.id);
 if (!P.chains[key] || typeof P.chains[key] !== "object") {
  P.chains[key] = {
   productId: product.id, materials: random(20, 120),
   steps: P2_CHAIN_STEPS.map(name => ({
    name, condition: random(62, 94), capacity: random(30, 110),
    broken: false, brokenDays: 0 })),
   efficiency: 80, lastOutput: 0, defects: 0
  };
 }
 const chain = P.chains[key];
 if (!Array.isArray(chain.steps) || chain.steps.length !== 5) {
  chain.steps = P2_CHAIN_STEPS.map(name => ({
   name, condition: 80, capacity: 60, broken: false, brokenDays: 0 }));
 }
 if (!Number.isFinite(chain.materials)) chain.materials = 50;
 return chain;
}
function p2ChainEfficiency(chain) {
 const avg = chain.steps.reduce((s, st) =>
  s + (st.broken ? 8 : st.condition), 0) / chain.steps.length;
 const bottleneck = Math.min(...chain.steps.map(st =>
  st.broken ? 0.15 : st.capacity / 110));
 return clamp(avg * (0.55 + bottleneck * 0.55), 3, 100);
}
function p2MaintainChain(productId) {
 const product = (g.products || []).find(p => p.id === productId);
 if (!product) return;
 const chain = p2ChainFor(product);
 const cost = Math.round(9000 + (100 - p2ChainEfficiency(chain)) * 450);
 if (!p2Spend(cost)) return notify("Il faut " + money(cost) + ".", true);
 for (const st of chain.steps) {
  st.condition = clamp(st.condition + random(18, 38));
  st.broken = false;
  st.brokenDays = 0;
 }
 p2Ensure().stats.maintenances++;
 p2Notify("entreprise", "🔧 Maintenance complète de la chaîne « " +
  product.name + " » (" + money(cost) + ") : pannes réparées," +
  " machines révisées, efficacité " +
  Math.round(p2ChainEfficiency(chain)) + "/100.",
  { page: "entreprises" });
 save(); render();
 notify("Chaîne « " + product.name + " » révisée.");
}
function p2ToggleAutoMaintenance() {
 const P = p2Ensure();
 P.autoMaintenance = !P.autoMaintenance;
 notify("Maintenance automatique " +
  (P.autoMaintenance ? "activée" : "désactivée") + ".");
 save(); render();
}
function p2DailyChains() {
 const P = p2Ensure();
 for (const product of g.products || []) {
  const chain = p2ChainFor(product);
  const supplier = p2SupplierFor(product.sector);
  /* Approvisionnement : le fournisseur livre (ou pas). */
  if (supplier && chain.materials < 160) {
   const reliable = p2Chance(supplier.reliability / 100);
   if (reliable) {
    const qty = random(25, 80);
    const cost = Math.round(qty * product.cost * 0.35 *
     supplier.priceFactor);
    if (g.cash >= cost) {
     g.cash -= cost;
     chain.materials += qty;
     supplier.deliveries++;
     supplier.lastDeliveryDay = p2Day();
     supplier.relationship = clamp(supplier.relationship + 0.4);
    }
   } else {
    supplier.misses++;
    supplier.relationship = clamp(supplier.relationship - 1.5);
    if (chain.materials < 25 && p2Chance(0.3)) {
     p2Notify("entreprise", "📦 Livraison manquée de " + supplier.name +
      " : la chaîne « " + product.name +
      " » risque la pénurie de matières.", { page: "entreprises" });
    }
   }
  }
  /* Usure, pannes, maintenance automatique. */
  for (const st of chain.steps) {
   st.condition = clamp(st.condition - p2Between(0.15, 0.9) -
    (g.workers > 12 ? 0.25 : 0));
   if (!st.broken && st.condition < 38 && p2Chance(0.05)) {
    st.broken = true;
    st.brokenDays = 0;
    P.stats.breakdowns++;
    p2Notify("entreprise", "🏭 Panne à l'étape « " + st.name +
     " » de la chaîne « " + product.name + " » (état " +
     Math.round(st.condition) + "/100) : production ralentie," +
     " maintenance conseillée.", { urgent: true, page: "entreprises" });
   }
   if (st.broken) st.brokenDays++;
  }
  const eff = p2ChainEfficiency(chain);
  chain.efficiency = Math.round(eff);
  if (P.autoMaintenance && eff < 48 && g.cash > 60000 &&
      p2Chance(0.5)) {
   const cost = Math.round(7000 + (100 - eff) * 380);
   if (p2Spend(cost)) {
    for (const st of chain.steps) {
     st.condition = clamp(st.condition + random(14, 30));
     if (st.condition > 45) st.broken = false;
    }
    P.stats.maintenances++;
    p2Notify("entreprise", "🔧 Maintenance automatique de la chaîne « " +
     product.name + " » (" + money(cost) + ") avant la casse totale.",
     { page: "entreprises" });
   }
  }
  /* Production quotidienne réelle : matières + trésorerie -> stock.
     Bornée, jamais gratuite, freinée par grève et pannes. */
  chain.lastOutput = 0;
  if (product.auto && chain.materials > 0 && g.cash > 0) {
   const staffFactor = 0.35 + Math.min(1.4, g.workers * 0.07);
   const wanted = Math.round(sectors[product.sector].demand *
    (eff / 100) * staffFactor * p2StrikeFactor() *
    p2Between(0.5, 1.05) / 3);
   const affordable = Math.floor(Math.max(0, g.cash * 0.06) /
    Math.max(1, product.cost));
   const qty = Math.max(0, Math.min(wanted, chain.materials,
    affordable, 5000 - product.stock));
   if (qty > 0) {
    g.cash -= qty * product.cost;
    product.stock += qty;
    chain.materials -= qty;
    chain.lastOutput = qty;
   }
  }
  /* Défauts selon qualité et état du contrôle qualité. */
  const qc = chain.steps[2];
  chain.defects = Math.round(clamp((100 - product.quality) * 0.35 +
   (qc.broken ? 22 : (100 - qc.condition) * 0.22), 0, 60));
 }
}

/* ---------- 16. Image de marque et scandales ---------- */

function p2DailyBrand() {
 const P = p2Ensure();
 const B = P.brand;
 const marketingPush = Math.log1p(Math.max(0, p2Num(g.marketing)) /
  20000) * 0.35;
 B.awareness = clamp(B.awareness + marketingPush - 0.12 +
  (P.shops.length * 0.03) + p2Between(-0.3, 0.3));
 const ratingPull = P.rating.count
  ? (P.rating.avg - 3.4) * 0.35 : 0;
 B.trust = clamp(B.trust + ratingPull +
  (g.reputation - 50) * 0.008 + p2Between(-0.35, 0.35));
 B.value = clamp(B.value + (B.awareness - 40) * 0.012 +
  (B.trust - 50) * 0.02 + p2Between(-0.4, 0.4));
 /* La marque nourrit doucement la réputation du jeu. */
 g.reputation = clamp(g.reputation + (B.value - 45) * 0.004);
 /* Scandale contextuel : produit défectueux, employé, fournisseur. */
 if (p2Chance(0.006 + (B.awareness > 65 ? 0.004 : 0)) &&
     (g.products || []).length) {
  p2TriggerScandal();
 }
 for (const sc of B.scandals) {
  if (!sc.resolved && p2Day() - sc.day > 10) {
   sc.resolved = true;
   sc.resolution = "oublié par le public, au prix de la confiance";
   B.trust = clamp(B.trust - 3);
  }
 }
 B.scandals = B.scandals.slice(-20);
}
function p2TriggerScandal() {
 const P = p2Ensure();
 const product = (g.products || []).length
  ? p2Pick(g.products) : null;
 const emp = P.employees.filter(e => e.status === "actif");
 const kinds = [
  () => "une vidéo virale montre un défaut gênant de « " +
   (product ? product.name : g.company) + " »",
  () => "un ancien employé accuse " + g.company +
   " de promesses non tenues",
  () => "la presse questionne l'origine des matières de « " +
   (product ? product.name : g.company) + " »",
  () => "un client influent dénonce un service après-vente fantôme chez " +
   g.company,
  () => "une rumeur de copie d'un concurrent colle à " + g.company
 ];
 const text = p2Unique(() => p2Pick(kinds)() + " (" +
  p2Pick(["à Lomé", "sur les réseaux", "au marché", "à la radio",
   "dans un quartier de " + g.city.name]) + ")", "scandale");
 const sc = { id: P.brand.nextScandalId++, day: p2Day(), text,
  severity: random(25, 85), resolved: false, resolution: "" };
 P.brand.scandals.unshift(sc);
 P.stats.scandals++;
 P.brand.trust = clamp(P.brand.trust - sc.severity * 0.12);
 P.brand.value = clamp(P.brand.value - sc.severity * 0.09);
 g.reputation = clamp(g.reputation - sc.severity * 0.06);
 const cost = Math.round(30000 + sc.severity * 1600);
 p2Propose("entreprise", "🗞️ SCANDALE : " + text + " (gravité " +
  sc.severity + "/100). Marque et confiance entamées. Approuve des" +
  " excuses publiques + geste commercial (" + money(cost) +
  "), refuse pour nier et laisser passer.",
  "p2-scandal", "Excuses + geste (" + money(cost) + ")",
  { ref: "scandale-" + sc.id, scandalId: sc.id, cost },
  { urgent: sc.severity > 60, page: "entreprises" });
 return sc;
}
function p2BrandCampaign() {
 const cost = 80000;
 if (!p2Spend(cost)) return notify("Il faut " + money(cost) + ".", true);
 const P = p2Ensure();
 const gain = p2Between(4, 11) * (0.6 + P.brand.trust / 100);
 P.brand.awareness = clamp(P.brand.awareness + gain);
 P.brand.value = clamp(P.brand.value + gain * 0.5);
 g.marketing = p2Num(g.marketing) + 30000;
 p2Notify("entreprise", "📣 Campagne de marque de " + g.company +
  " (" + money(cost) + ") : notoriété +" + gain.toFixed(1) +
  ", image renforcée dans les quartiers.", { page: "entreprises" });
 save(); render();
 notify("Campagne lancée.");
}

/* ---------- 13. Avis clients et rappels qualité ---------- */

function p2ReviewText(product, stars) {
 const P = p2Ensure();
 const q = p2Pick(P.quartiers).name;
 const good = ["Qualité au rendez-vous, je recommande à tout " + q + ".",
  "Service rapide, produit fidèle à la promesse.",
  "Enfin une marque locale qui tient parole.",
  "Acheté pour la famille, tout le monde est content.",
  "Le vendeur du quartier m'a bien conseillé, produit impeccable."];
 const mid = ["Correct, sans plus. Le prix reste un peu élevé.",
  "Ça fait le travail, mais l'emballage laisse à désirer.",
  "Bien, sauf l'attente en magasin à " + q + ".",
  "Qualité moyenne, service poli."];
 const bad = ["Déçu : défaut dès la première utilisation.",
  "On m'avait promis mieux. Je retourne chez le concurrent.",
  "Service après-vente injoignable, produit fragile.",
  "Prix élevé pour cette qualité, je ne recommande pas."];
 const pool = stars >= 4 ? good : stars === 3 ? mid : bad;
 return p2Unique(() => p2Pick(pool) + " — à propos de « " +
  product.name + " »", "avis");
}
function p2DailyReviews() {
 const P = p2Ensure();
 const soldProducts = (g.products || []).filter(p => p.sold > 0 ||
  p.stock > 0);
 if (!soldProducts.length) return;
 const count = p2Chance(0.75) ? random(1, 3) : 0;
 for (let i = 0; i < count; i++) {
  const product = p2Pick(soldProducts);
  const chain = p2ChainFor(product);
  const score = clamp(product.quality / 22 +
   (P.brand.trust - 50) / 28 - chain.defects / 16 +
   p2Between(-1.3, 1.3), 1, 5);
  const stars = Math.max(1, Math.min(5, Math.round(score)));
  const review = { id: P.nextReviewId++, day: p2Day(),
   author: p2PersonName(), product: product.name,
   productId: product.id, stars,
   text: p2ReviewText(product, stars),
   quartier: p2Pick(P.quartiers).name };
  P.reviews.unshift(review);
  P.stats.reviews++;
  P.rating.avg = Math.round(((P.rating.avg * P.rating.count + stars) /
   (P.rating.count + 1)) * 100) / 100;
  P.rating.count++;
  if (stars === 1 && p2Chance(0.35)) {
   p2Notify("entreprise", "⭐ Avis 1/5 de " + review.author + " (" +
    review.quartier + ") : « " + review.text + " »",
    { page: "entreprises" });
  }
 }
 P.reviews = P.reviews.slice(0, 60);
 /* Rappel qualité si les défauts explosent. */
 for (const product of g.products || []) {
  const chain = p2ChainFor(product);
  if (chain.defects > 34 && product.sold > 20 &&
      !P.recalls.some(r => r.productId === product.id &&
       p2Day() - r.day < 45) && p2Chance(0.25)) {
   const cost = Math.round(40000 + product.sold * product.cost * 0.25);
   p2Propose("entreprise", "⚠️ RAPPEL QUALITÉ envisagé pour « " +
    product.name + " » : taux de défauts estimé " + chain.defects +
    " %. Approuve le rappel (" + money(cost) +
    ", confiance préservée), refuse et risque un scandale plus gros.",
    "p2-recall", "Rappeler « " + product.name + " » (" + money(cost) + ")",
    { ref: "rappel-" + product.id, productId: product.id, cost },
    { urgent: true, page: "entreprises" });
  }
 }
}
function p2RecallProduct(productId, paidCost) {
 const P = p2Ensure();
 const product = (g.products || []).find(p => p.id === productId);
 if (!product) return "Produit introuvable.";
 const cost = Math.round(p2Num(paidCost,
  40000 + product.sold * product.cost * 0.25));
 if (!p2Spend(cost)) return "Trésorerie insuffisante (" +
  money(cost) + " nécessaires).";
 const chain = p2ChainFor(product);
 chain.defects = Math.max(4, Math.round(chain.defects * 0.3));
 product.quality = clamp(product.quality + 6, 10, 100);
 product.stock = Math.max(0, Math.round(product.stock * 0.7));
 P.recalls.unshift({ productId, day: p2Day(), cost });
 P.stats.recalls++;
 P.brand.trust = clamp(P.brand.trust + 5);
 g.reputation = clamp(g.reputation + 2);
 p2Notify("entreprise", "↩️ Rappel qualité de « " + product.name +
  " » effectué (" + money(cost) + ") : clients remboursés ou" +
  " échangés, confiance de la marque renforcée.",
  { page: "entreprises" });
 return "Rappel effectué pour « " + product.name + " ».";
}

/* ---------- 14. Magasins par quartiers ---------- */

function p2DailyShops() {
 const P = p2Ensure();
 for (const shop of [...P.shops]) {
  const q = P.quartiers.find(x => x.name === shop.quartier) ||
   P.quartiers[0];
  const catalogue = (g.products || []).length;
  const clienteleFit = shop.positioning === "premium"
   ? q.income / 60 : shop.positioning === "populaire"
    ? (115 - q.income) / 60 : 1;
  const brandPull = 0.55 + P.brand.awareness / 90 +
   P.rating.avg / 9;
  const informalCompetition = 1 - Math.min(0.3,
   P.informal.vendors / 6000);
  const gross = Math.round(q.footfall * shop.size * 95 *
   clienteleFit * brandPull * informalCompetition *
   (catalogue ? 0.7 + Math.min(0.8, catalogue * 0.16) : 0.25) *
   p2StrikeFactor() * (g.market || 1) * p2Between(0.65, 1.3));
  const rent = Math.round(shop.rent / 7);
  const staffCost = Math.round(shop.size * 2600);
  const profit = gross - rent - staffCost;
  shop.lastRevenue = gross;
  shop.lastProfit = profit;
  shop.totalProfit += profit;
  shop.customers = Math.round(q.footfall * shop.size *
   p2Between(0.5, 1.2));
  g.cash += profit;
  if (profit < -25000 && p2Chance(0.08)) {
   p2Notify("entreprise", "🏪 Le magasin de " + shop.quartier +
    " perd " + money(-profit) + " aujourd'hui (loyer " +
    money(shop.rent) + "/semaine, clientèle : " + q.clientele +
    "). Repositionne-le ou ferme-le.", { page: "entreprises" });
  }
 }
}
function p2CloseShop(id) {
 const P = p2Ensure();
 const shop = P.shops.find(s => s.id === id);
 if (!shop) return;
 if (!confirm("Fermer le magasin de " + shop.quartier + " ?")) return;
 P.shops = P.shops.filter(s => s.id !== id);
 p2Notify("entreprise", "🏪 Magasin de " + shop.quartier +
  " fermé. Bilan cumulé : " + money(shop.totalProfit) + ".",
  { page: "entreprises" });
 save(); render();
}
function p2UpgradeShop(id) {
 const P = p2Ensure();
 const shop = P.shops.find(s => s.id === id);
 if (!shop || shop.size >= 4) return;
 const cost = Math.round(shop.rent * 2.2);
 if (!p2Spend(cost)) return notify("Il faut " + money(cost) + ".", true);
 shop.size++;
 shop.rent = Math.round(shop.rent * 1.35);
 p2Notify("entreprise", "🏪 Magasin de " + shop.quartier +
  " agrandi (taille " + shop.size + ", " + money(cost) +
  ") : plus de place, loyer revu à " + money(shop.rent) + "/semaine.",
  { page: "entreprises" });
 save(); render();
}

/* ---------- 15. Fusions et rachats ---------- */

function p2Acquire(offer, premiumPct) {
 const P = p2Ensure();
 const price = Math.round(offer.value * (1 + premiumPct / 100));
 if (!p2Spend(price)) {
  return { ok: false, text: "Trésorerie insuffisante (" +
   money(price) + " nécessaires)." };
 }
 const sub = { id: P.nextSubId++, name: offer.name,
  sector: offer.sector, staff: offer.staff, share: offer.share,
  health: offer.health, price, day: p2Day(),
  lastProfit: 0, totalProfit: 0, fromRival: offer.rival || "" };
 P.subsidiaries.push(sub);
 g.workers = Math.round(p2Num(g.workers)) + Math.min(30, offer.staff);
 g.competition = clamp(p2Num(g.competition, 1) - 0.04, 0.6, 2);
 P.brand.awareness = clamp(P.brand.awareness + 3);
 P.stats.acquisitions++;
 if (offer.rival) {
  const rival = (g.world.rivals || []).find(r => r.name === offer.rival);
  if (rival) {
   rival.cash = Math.max(0, p2Num(rival.cash) - price * 0.4);
   rival.marketShare = Math.max(0.5, p2Num(rival.marketShare) - offer.share);
   rival.staff = Math.max(1, Math.round(p2Num(rival.staff)) - offer.staff);
  }
 }
 offer.used = true;
 p2Notify("entreprise", "🤝 RACHAT : " + g.company + " acquiert " +
  offer.name + " (" + sectors[offer.sector].name + ") pour " +
  money(price) + " (prime " + premiumPct + " %). " + offer.staff +
  " employés rejoignent le groupe, part de marché +" + offer.share +
  " %.", { page: "entreprises" });
 return { ok: true, text: offer.name + " rejoint ton groupe pour " +
  money(price) + "." };
}
function p2SellSubsidiary(id) {
 const P = p2Ensure();
 const sub = P.subsidiaries.find(s => s.id === id);
 if (!sub) return;
 const price = Math.round(sub.price * (0.55 + sub.health / 90) *
  p2Between(0.85, 1.2));
 if (!confirm("Vendre " + sub.name + " pour environ " +
     money(price) + " ?")) return;
 P.subsidiaries = P.subsidiaries.filter(s => s.id !== id);
 g.cash += price;
 g.workers = Math.max(0, Math.round(p2Num(g.workers)) -
  Math.min(30, sub.staff));
 p2Notify("entreprise", "💼 " + g.company + " cède " + sub.name +
  " pour " + money(price) + " (bilan de la filiale : " +
  money(sub.totalProfit) + ").", { page: "entreprises" });
 save(); render();
}
function p2DailySubsidiaries() {
 const P = p2Ensure();
 for (const sub of P.subsidiaries) {
  sub.health = clamp(sub.health + p2Between(-1.4, 1.5) +
   (P.directors.length ? 0.25 : 0) - (P.strike.active ? 0.8 : 0));
  const profit = Math.round((sub.share * 2600 + sub.staff * 320) *
   (sub.health / 60) * (g.market || 1) * p2Between(0.4, 1.5) -
   sub.staff * 420);
  sub.lastProfit = profit;
  sub.totalProfit += profit;
  g.cash += profit;
 }
 /* Concurrents autonomes : ils fusionnent et rachètent aussi. */
 const rivals = p2Rivals();
 if (rivals.length >= 2 && p2Chance(0.008)) {
  const buyer = p2Pick(rivals);
  const targetName = p2CompanyName();
  const price = Math.round(p2Between(300000, 5000000));
  if (p2Num(buyer.cash) > price) {
   buyer.cash -= price;
   buyer.marketShare = Math.round((p2Num(buyer.marketShare) +
    p2Between(0.5, 3)) * 10) / 10;
   buyer.staff = Math.round(p2Num(buyer.staff)) + random(3, 25);
   P.stats.rivalAcquisitions++;
   g.competition = clamp(p2Num(g.competition, 1) + 0.02, 0.6, 2);
   p2Notify("entreprise", "⚔️ " + buyer.name + " rachète " +
    targetName + " pour " + money(price) +
    " : le concurrent grossit, la pression monte sur " + g.company +
    ".", { page: "rivals" });
  }
 }
 if (rivals.length >= 2 && p2Chance(0.004)) {
  const [a, b] = [p2Pick(rivals), p2Pick(rivals)];
  if (a !== b) {
   a.cash = p2Num(a.cash) + p2Num(b.cash) * 0.5;
   a.marketShare = Math.round((p2Num(a.marketShare) +
    p2Num(b.marketShare) * 0.6) * 10) / 10;
   b.cash = Math.max(80000, p2Num(b.cash) * 0.35);
   b.marketShare = Math.max(0.5, p2Num(b.marketShare) * 0.4);
   P.stats.rivalAcquisitions++;
   p2Notify("entreprise", "⚔️ Fusion chez les concurrents : " + a.name +
    " absorbe l'essentiel de " + b.name + ". Un géant naît face à " +
    g.company + ".", { page: "rivals" });
  }
 }
 /* Offre hostile / amicale sur une filiale de Samuel. */
 if (P.subsidiaries.length && rivals.length && p2Chance(0.006)) {
  const sub = p2Pick(P.subsidiaries);
  const buyer = p2Pick(rivals);
  const price = Math.round(sub.price * p2Between(1.05, 1.6));
  p2Propose("entreprise", "💼 " + buyer.name + " propose " +
   money(price) + " pour racheter ta filiale " + sub.name +
   " (achetée " + money(sub.price) + "). Approuve la vente, refuse" +
   " pour la garder.", "p2-sell-sub",
   "Vendre " + sub.name + " (" + money(price) + ")",
   { ref: "vente-" + sub.id, subId: sub.id, price },
   { page: "entreprises" });
 }
}

/* ---------- 18. Brevets et licences ---------- */

function p2SyncPatents() {
 const P = p2Ensure();
 const fromPack1 = (g.pack1 && Array.isArray(g.pack1.patents))
  ? g.pack1.patents : [];
 for (const p of fromPack1) {
  if (!P.patents2.some(x => x.name === p.name)) {
   P.patents2.push({ id: P.nextPatentId++, name: p.name,
    field: p.field || "innovation", day: p.day || p2Day(),
    value: random(35, 90), earned: p2Num(p.earned),
    licences: 0, expiresDay: p2Day() + 720, fromAi: true });
  }
 }
 return P.patents2;
}
function p2FilePatent(field, budget) {
 const P = p2Ensure();
 if (!p2Spend(budget)) {
  return { ok: false, text: "Trésorerie insuffisante (" +
   money(budget) + " nécessaires)." };
 }
 const name = p2Unique(() => p2Pick(["Procédé", "Système",
  "Dispositif", "Méthode", "Module"]) + " " +
  p2Pick(["autonome", "modulaire", "à bas coût", "intelligent",
   "solaire", "hybride", "compact", "adaptatif"]) + " pour " +
  field + " n°" + random(100, 999), "brevet");
 const patent = { id: P.nextPatentId++, name, field, day: p2Day(),
  value: Math.round(clamp(30 + budget / 6000 + random(-10, 20), 15, 97)),
  earned: 0, licences: 0, expiresDay: p2Day() + 720, fromAi: false };
 P.patents2.unshift(patent);
 P.stats.patentsFiled++;
 p2Notify("entreprise", "🔬 Brevet déposé par " + g.company + " : « " +
  name + " » (" + field + ", valeur " + patent.value +
  "/100). Les concurrents pourront payer des licences.",
  { page: "entreprises" });
 return { ok: true, text: "Brevet « " + name + " » déposé." };
}
function p2DailyPatents() {
 const P = p2Ensure();
 const patents = p2SyncPatents();
 const rivals = p2Rivals();
 for (const lic of [...P.licences]) {
  if (p2Day() > lic.untilDay) {
   P.licences = P.licences.filter(l => l !== lic);
   p2Notify("entreprise", "🔬 Licence expirée : " + lic.rival +
    " ne paie plus pour « " + lic.patentName + " ».",
    { page: "entreprises" });
   continue;
  }
  const royalty = Math.round(lic.daily * p2Between(0.8, 1.25));
  g.cash += royalty;
  lic.earned += royalty;
  P.stats.licenceIncome += royalty;
  const patent = patents.find(p => p.id === lic.patentId);
  if (patent) patent.earned += royalty;
  const rival = rivals.find(r => r.name === lic.rival);
  if (rival) rival.cash = Math.max(0, p2Num(rival.cash) - royalty);
 }
 /* Un concurrent demande une licence. */
 if (patents.length && rivals.length && p2Chance(0.03)) {
  const patent = p2Pick(patents.filter(p => p2Day() < p.expiresDay));
  const rival = p2Pick(rivals);
  if (patent && !P.licences.some(l => l.patentId === patent.id &&
      l.rival === rival.name)) {
   const daily = Math.round(400 + patent.value * random(18, 55));
   p2Propose("entreprise", "🔬 " + rival.name + " veut une licence" +
    " sur ton brevet « " + patent.name + " » : environ " +
    money(daily) + "/jour de redevances pendant 180 jours." +
    " Approuve pour encaisser, refuse pour garder l'exclusivité.",
    "p2-licence", "Licencier à " + rival.name + " (" + money(daily) + "/j)",
    { ref: "licence-" + patent.id + "-" + rival.name,
     patentId: patent.id, rival: rival.name, daily },
    { page: "entreprises" });
  }
 }
 /* Contrefaçon présumée. */
 if (patents.length && rivals.length && p2Chance(0.006)) {
  const patent = p2Pick(patents);
  const rival = p2Pick(rivals);
  const cost = Math.round(50000 + patent.value * 900);
  p2Propose("entreprise", "⚖️ " + rival.name +
   " semble copier ton brevet « " + patent.name +
   " ». Approuve une action en justice (" + money(cost) +
   ", issue incertaine), refuse et laisse faire.",
   "p2-infringement", "Poursuivre " + rival.name + " (" + money(cost) + ")",
   { ref: "contrefacon-" + patent.id, patentId: patent.id,
    rival: rival.name, cost }, { page: "entreprises" });
 }
}

/* ---------- 20. Directeurs humains / IA ---------- */

function p2HireDirector(offer, mandate) {
 const P = p2Ensure();
 const director = { id: P.nextDirectorId++, name: offer.name,
  human: offer.human, skill: offer.skill, salary: offer.salary,
  style: offer.style, mandate, morale: random(55, 85),
  decisions: 0, successes: 0, failures: 0, hiredDay: p2Day(),
  lastDecision: "" };
 P.directors.push(director);
 offer.used = true;
 p2Notify("entreprise", "🧭 " + director.name + " (" +
  (director.human ? "directeur humain" : "directeur IA") + ", style " +
  director.style + ", compétence " + director.skill +
  "/100) prend la direction de " + g.company + " avec le mandat « " +
  mandate + " ». Ses décisions arriveront au centre.",
  { page: "entreprises" });
 return director;
}
function p2FireDirector(id) {
 const P = p2Ensure();
 const d = P.directors.find(x => x.id === id);
 if (!d) return;
 if (!confirm("Renvoyer " + d.name + " ?")) return;
 P.directors = P.directors.filter(x => x.id !== id);
 p2Notify("entreprise", "🧭 " + d.name + " quitte la direction de " +
  g.company + " après " + d.decisions + " décision(s).",
  { page: "entreprises" });
 save(); render();
}
function p2DirectorMandate(id) {
 const d = p2Ensure().directors.find(x => x.id === id);
 if (!d) return;
 const order = ["demande", "autonome", "rapport"];
 d.mandate = order[(order.indexOf(d.mandate) + 1) % order.length];
 notify(d.name + " : mandat « " + d.mandate + " ».");
 save(); render();
}
function p2DirectorOptions(director) {
 const P = p2Ensure();
 const options = [];
 const broken = (g.products || []).filter(p =>
  p2ChainEfficiency(p2ChainFor(p)) < 55);
 if (broken.length) options.push({
  label: "Maintenance urgente de la chaîne « " + broken[0].name + " »",
  why: "son efficacité est tombée à " +
   Math.round(p2ChainEfficiency(p2ChainFor(broken[0]))) + "/100",
  effect: { maintenance: broken[0].id } });
 if (p2AvgMorale() < 48 && g.workers >= 3) options.push({
  label: "Prime de moral pour les équipes",
  why: "le moral moyen est à " + Math.round(p2AvgMorale()) + "/100",
  effect: { bonus: true } });
 if (g.cash > 700000 && p2Num(g.marketing) < 60000) options.push({
  label: "Campagne commerciale de " + money(60000),
  why: "la trésorerie dort pendant que les concurrents avancent",
  effect: { marketing: 60000 } });
 if ((g.products || []).length && P.brand.trust > 58) options.push({
  label: "Augmenter les prix de 5 %",
  why: "la confiance de la marque (" + Math.round(P.brand.trust) +
   "/100) le permet",
  effect: { priceFactor: 1.05 } });
 if ((g.products || []).length && g.cash < 250000) options.push({
  label: "Baisser les prix de 6 % pour relancer les ventes",
  why: "la trésorerie est basse (" + money(g.cash) + ")",
  effect: { priceFactor: 0.94 } });
 const badSupplier = P.suppliers.find(s => s.active && !s.bankrupt &&
  s.priceFactor > 1.12);
 if (badSupplier) options.push({
  label: "Renégocier avec " + badSupplier.name,
  why: "ses prix (facteur " + badSupplier.priceFactor.toFixed(2) +
   ") étranglent les marges",
  effect: { negotiate: badSupplier.id } });
 if (P.brand.awareness < 35 && g.cash > 300000) options.push({
  label: "Campagne d'image de marque",
  why: "la notoriété n'est qu'à " + Math.round(P.brand.awareness) + "/100",
  effect: { brand: true } });
 if (!options.length) options.push({
  label: "Consolider : qualité et service client",
  why: "aucun signal fort, on renforce la base",
  effect: { reputation: 2 } });
 return options;
}
function p2ApplyDirectorEffect(effect) {
 const P = p2Ensure();
 const e = effect || {};
 if (e.maintenance) { p2MaintainChainSilent(e.maintenance); return "maintenance faite"; }
 if (e.bonus) {
  const cost = Math.max(1, Math.round(p2Num(g.workers))) * 5000;
  if (!p2Spend(cost)) return "trésorerie insuffisante";
  for (const emp of p2SyncEmployees()) emp.morale = clamp(emp.morale + 10);
  return "prime de " + money(cost) + " versée";
 }
 if (e.marketing) {
  if (!p2Spend(e.marketing)) return "trésorerie insuffisante";
  g.marketing = p2Num(g.marketing) + e.marketing;
  return "publicité lancée";
 }
 if (e.priceFactor) {
  for (const p of g.products || []) {
   p.price = Math.max(1, Math.round(p.price * e.priceFactor));
  }
  return "prix ajustés";
 }
 if (e.negotiate) {
  const s = P.suppliers.find(x => x.id === e.negotiate);
  if (s) {
   s.priceFactor = Math.round(clamp(s.priceFactor * 0.96,
    0.65, 1.6) * 100) / 100;
   s.relationship = clamp(s.relationship + 4);
  }
  return "fournisseur renégocié";
 }
 if (e.brand) {
  if (!p2Spend(80000)) return "trésorerie insuffisante";
  P.brand.awareness = clamp(P.brand.awareness + 7);
  P.brand.value = clamp(P.brand.value + 3);
  return "campagne de marque lancée";
 }
 if (e.reputation) {
  g.reputation = clamp(g.reputation + e.reputation);
  P.brand.trust = clamp(P.brand.trust + 2);
  return "qualité renforcée";
 }
 return "décision appliquée";
}
function p2MaintainChainSilent(productId) {
 const product = (g.products || []).find(p => p.id === productId);
 if (!product) return;
 const chain = p2ChainFor(product);
 const cost = Math.round(9000 +
  (100 - p2ChainEfficiency(chain)) * 450);
 if (!p2Spend(cost)) return;
 for (const st of chain.steps) {
  st.condition = clamp(st.condition + random(18, 38));
  st.broken = false;
 }
 p2Ensure().stats.maintenances++;
}
function p2DailyDirectors() {
 const P = p2Ensure();
 for (const d of [...P.directors]) {
  g.cash -= d.salary;
  d.morale = clamp(d.morale + p2Between(-1.5, 1.5) +
   (g.lastProfit > 0 ? 0.4 : -0.2));
  if (!p2Chance(0.30 + d.skill / 220)) continue;
  const option = p2Pick(p2DirectorOptions(d));
  d.decisions++;
  P.stats.directorDecisions++;
  d.lastDecision = option.label;
  const head = "🧭 " + d.name + " (" +
   (d.human ? "directeur" : "directeur IA") + ", " + d.style +
   ") décide : " + option.label + ", parce que " + option.why + ".";
  if (d.mandate === "autonome") {
   const result = p2ApplyDirectorEffect(option.effect);
   const ok = !/insuffisante/.test(result);
   if (ok) d.successes++; else d.failures++;
   p2Notify("entreprise", head + " Mandat autonome : appliqué (" +
    result + ").", { page: "entreprises" });
  } else if (d.mandate === "demande") {
   const sent = p2Propose("entreprise", head +
    " Il attend ta validation au centre.", "p2-director",
    option.label, { ref: "directeur-" + d.id + "-" + p2Day(),
     directorId: d.id, effect: option.effect },
    { page: "centre" });
   if (!sent && !p2Offline()) {
    p2Notify("entreprise", head, { page: "entreprises" });
   }
  } else {
   p2Notify("entreprise", head +
    " (Mandat rapport seulement : rien n'est appliqué.)",
    { page: "entreprises" });
  }
  /* Un directeur humain peut démissionner, une IA peut être
     débauchée par un concurrent. */
  if (d.morale < 25 && p2Chance(0.03)) {
   P.directors = P.directors.filter(x => x.id !== d.id);
   p2Notify("entreprise", "🧭 " + d.name + " démissionne de la" +
    " direction de " + g.company + " : moral au plus bas.",
    { page: "entreprises" });
  }
 }
 /* Directeurs des concurrents : leurs décisions font bouger
    leurs entreprises sans Samuel. */
 const rivals = p2Rivals();
 if (rivals.length && p2Chance(0.35)) {
  const rival = p2Pick(rivals);
  const move = p2Pick(["lance une campagne agressive",
   "réorganise ses usines", "casse ses prix",
   "recrute une équipe commerciale", "investit dans la qualité",
   "ouvre un nouveau magasin"]);
  const gain = Math.round(p2Between(-60000, 160000));
  rival.cash = Math.max(0, p2Num(rival.cash) + gain);
  rival.marketShare = Math.round(clamp(p2Num(rival.marketShare) +
   gain / 400000, 0.5, 45) * 10) / 10;
  if (p2Chance(0.4)) {
   p2Notify("entreprise", "⚔️ Le directeur de " + rival.name + " " +
    move + " : " + (gain >= 0 ? "gain estimé " + money(gain)
     : "perte estimée " + money(-gain)) + " pour le concurrent.",
    { page: "rivals" });
  }
 }
}

/* ---------- 43. Banques privées, prêts, paniques ---------- */

function p2DailyBanks() {
 const P = p2Ensure();
 for (const bank of [...P.banks]) {
  if (bank.failed) continue;
  bank.health = clamp(bank.health + p2Between(-1.7, 1.6) +
   (g.market - 1) * 1.4 - (P.crisis.level > 55 ? 1.6 : 0) -
   bank.panic * 0.05);
  bank.trust = clamp(bank.trust + (bank.health - 55) * 0.02 +
   p2Between(-0.8, 0.8) - bank.panic * 0.06);
  bank.deposits = Math.max(0, Math.round(bank.deposits *
   (1 + p2Between(-0.004, 0.005) - bank.panic * 0.0012)));
  bank.loansOut = Math.max(0, Math.round(bank.loansOut *
   (1 + p2Between(-0.003, 0.004))));
  if (bank.samuelDeposit > 0) {
   const interest = Math.round(bank.samuelDeposit *
    (bank.rate * 0.45) / 36500);
   bank.samuelDeposit += interest;
  }
  /* Panique bancaire : rumeur, files d'attente, retraits. */
  if (!bank.panic && bank.health < 42 && p2Chance(0.03)) {
   bank.panic = random(35, 80);
   P.stats.panics++;
   const mine = bank.samuelDeposit > 0
    ? " Tu y as " + money(bank.samuelDeposit) + " de dépôts !" : "";
   p2Propose("entreprise", "🏦 PANIQUE BANCAIRE à " + bank.name +
    " : files d'attente, retraits massifs, santé " +
    Math.round(bank.health) + "/100." + mine +
    " Approuve un retrait d'urgence de tes dépôts, refuse pour" +
    " garder confiance (intérêts, mais risque de faillite).",
    "p2-bank-panic", "Retirer mes dépôts de " + bank.name,
    { ref: "panique-" + bank.id, bankId: bank.id },
    { urgent: true, page: "tresor" });
  }
  if (bank.panic > 0) {
   bank.panic = Math.max(0, bank.panic - random(2, 9));
   bank.deposits = Math.round(bank.deposits * 0.97);
   if (bank.panic === 0) {
    p2Notify("entreprise", "🏦 La panique retombe à " + bank.name +
     " : les files d'attente disparaissent, la confiance revient" +
     " lentement.", { page: "tresor" });
   }
  }
  /* Faillite bancaire. */
  if (bank.health < 12 && p2Chance(0.10)) {
   bank.failed = true;
   P.stats.bankFailures++;
   P.crisis.level = clamp(P.crisis.level + 14);
   let lossText = "";
   if (bank.samuelDeposit > 0) {
    const guaranteed = Math.round(Math.min(bank.samuelDeposit, 500000));
    const lost = bank.samuelDeposit - guaranteed;
    g.cash += guaranteed;
    lossText = " Tes dépôts : " + money(guaranteed) +
     " garantis récupérés, " + money(lost) + " perdus.";
    bank.samuelDeposit = 0;
   }
   p2Notify("entreprise", "💥 FAILLITE de " + bank.name +
    " : épargnants et entreprises touchés, le gouvernement" +
    " promet une enquête." + lossText,
    { urgent: true, page: "tresor" });
   const replacement = p2MakeBank();
   P.banks.push(replacement);
   p2Notify("entreprise", "🏦 " + replacement.name +
    " ouvre ses guichets et reprend une partie des clients de " +
    bank.name + ".", { page: "tresor" });
  }
 }
 P.banks = P.banks.filter(b => !b.failed).slice(-8);
 /* Prêts de Samuel : intérêts et remboursements quotidiens. */
 for (const loan of [...P.loans]) {
  const daily = Math.round(loan.remaining * loan.rate / 36500) +
   Math.round(loan.principal / Math.max(30, loan.months * 30));
  const pay = Math.min(loan.remaining + Math.round(
   loan.remaining * loan.rate / 36500), daily);
  if (g.cash >= pay) {
   g.cash -= pay;
   loan.remaining = Math.max(0, loan.remaining -
    (pay - Math.round(loan.remaining * loan.rate / 36500)));
   loan.missed = 0;
  } else {
   loan.missed++;
   loan.remaining = Math.round(loan.remaining * 1.004);
   if (loan.missed === 7) {
    p2Notify("entreprise", "🏦 " + loan.bankName +
     " s'inquiète : 7 jours de remboursements manqués sur ton prêt" +
     " (reste " + money(loan.remaining) + ").",
     { urgent: true, page: "tresor" });
   }
   if (loan.missed > 30 && p2Chance(0.1)) {
    const seizure = Math.min(Math.max(0, g.cash),
     Math.round(loan.remaining * 0.2));
    g.cash -= seizure;
    loan.remaining -= seizure;
    g.reputation = clamp(g.reputation - 4);
    p2Notify("entreprise", "🏦 Saisie partielle par " + loan.bankName +
     " : " + money(seizure) + " prélevés pour impayés répétés.",
     { urgent: true, page: "tresor" });
   }
  }
  if (loan.remaining <= 0) {
   P.loans = P.loans.filter(l => l !== loan);
   p2Notify("entreprise", "🏦 Prêt soldé auprès de " + loan.bankName +
    " : dette effacée, confiance bancaire renforcée.",
    { page: "tresor" });
  }
 }
}
function p2BankMove(id, dir) {
 const bank = p2Ensure().banks.find(b => b.id === id);
 if (!bank || bank.failed) return;
 if (dir > 0) {
  const amount = Math.round(Math.max(0, g.cash) * 0.1);
  if (amount < 10000) return notify("Trésorerie trop basse pour déposer.", true);
  g.cash -= amount;
  bank.samuelDeposit += amount;
  bank.deposits += amount;
  notify(money(amount) + " déposés à " + bank.name + ".");
 } else {
  const amount = bank.samuelDeposit;
  if (!amount) return notify("Aucun dépôt dans cette banque.", true);
  const panicFee = bank.panic > 0 ? Math.round(amount * 0.04) : 0;
  g.cash += amount - panicFee;
  bank.samuelDeposit = 0;
  bank.deposits = Math.max(0, bank.deposits - amount);
  notify(money(amount - panicFee) + " retirés de " + bank.name +
   (panicFee ? " (frais de panique " + money(panicFee) + ")" : "") + ".");
 }
 save(); render();
}
function p2RepayLoan(id) {
 const P = p2Ensure();
 const loan = P.loans.find(l => l.id === id);
 if (!loan) return;
 const amount = Math.min(loan.remaining, Math.max(0, g.cash));
 if (amount < 1000) return notify("Trésorerie trop basse.", true);
 g.cash -= amount;
 loan.remaining -= amount;
 if (loan.remaining <= 0) {
  P.loans = P.loans.filter(l => l !== loan);
  p2Notify("entreprise", "🏦 Prêt auprès de " + loan.bankName +
   " remboursé par anticipation.", { page: "tresor" });
 } else {
  notify(money(amount) + " remboursés, reste " +
   money(loan.remaining) + ".");
 }
 save(); render();
}

/* ---------- 44. Traders IA ---------- */

function p2DailyTraders() {
 const P = p2Ensure();
 const stocks = (g.eco && Array.isArray(g.eco.stocks))
  ? g.eco.stocks.filter(s => !s.delisted) : [];
 for (const trader of P.traders) {
  if (trader.ruined) {
   if (p2Chance(0.01)) {
    trader.ruined = false;
    trader.capital = Math.round(p2Between(200000, 900000));
    p2Notify("entreprise", "📈 " + trader.name + " (" + trader.fund +
     ") revient en bourse après sa ruine, avec un petit capital.",
     { page: "economie" });
   }
   continue;
  }
  if (!stocks.length || !p2Chance(0.55)) continue;
  const stock = p2Pick(stocks);
  const momentum = p2Num(stock.momentum);
  let direction;
  if (trader.style === "contrariant") direction = momentum > 0 ? -1 : 1;
  else if (trader.style === "suiveur de tendance") {
   direction = momentum >= 0 ? 1 : -1;
  } else direction = p2Chance(0.5 + (trader.skill - 50) / 220) ? 1 : -1;
  const stake = Math.round(trader.capital *
   (0.04 + trader.risk / 500) * p2Between(0.5, 1.4));
  const marketMove = direction * clamp(stake / 9000000, 0.0004, 0.012);
  stock.price = Math.max(1, Math.round(stock.price *
   (1 + marketMove + p2Between(-0.004, 0.004)) * 100) / 100);
  stock.momentum = clamp(momentum + marketMove * 22, -1, 1);
  const result = Math.round(stake *
   (p2Between(-0.09, 0.09) + (trader.skill - 50) / 900 +
    direction * momentum * 0.03));
  trader.capital = Math.max(0, trader.capital + result);
  trader.profit += result;
  trader.trades++;
  P.stats.traderTrades++;
  if (result > 0) trader.wins++;
  trader.lastTrade = (direction > 0 ? "Achat" : "Vente") + " " +
   (stock.ticker || stock.name) + " : " +
   (result >= 0 ? "+" : "") + money(result);
  if (trader.capital < 30000) {
   trader.ruined = true;
   p2Notify("entreprise", "📉 " + trader.name + " (" + trader.fund +
    ", " + trader.style + ") est ruiné par ses spéculations sur " +
    stock.name + ". La bourse ne pardonne pas.",
    { page: "economie" });
  } else if (Math.abs(result) > 260000 && p2Chance(0.5)) {
   p2Notify("entreprise", "📈 " + trader.name + " (" + trader.fund +
    ") " + (result > 0 ? "gagne" : "perd") + " " +
    money(Math.abs(result)) + " en spéculant sur " + stock.name +
    " (" + trader.style + ").", { page: "economie" });
  }
 }
}

/* ---------- 45. Commerce international ---------- */

function p2DailyTrade() {
 const P = p2Ensure();
 /* Embargoes autonomes des gouvernements étrangers. */
 P.embargoes = P.embargoes.filter(e => p2Day() < e.untilDay);
 const markets = (g.world && Array.isArray(g.world.markets))
  ? g.world.markets : [];
 if (markets.length && p2Chance(0.006)) {
  const m = p2Pick(markets.filter(x => x.code !== "TG"));
  if (m && !P.embargoes.some(e => e.code === m.code)) {
   const days = random(20, 90);
   P.embargoes.push({ code: m.code,
    country: typeof countryName === "function"
     ? countryName(m.code) : m.code,
    untilDay: p2Day() + days,
    reason: p2Pick(["tensions diplomatiques", "sanctions économiques",
     "crise sanitaire", "protection de ses producteurs locaux",
     "conflit douanier"]) });
   P.stats.embargoes++;
   p2Notify("monde", "🚫 EMBARGO : " +
    (typeof countryName === "function" ? countryName(m.code) : m.code) +
    " ferme ses frontières commerciales pour " + days + " jours (" +
    P.embargoes[P.embargoes.length - 1].reason +
    "). Routes concernées bloquées.", { urgent: true, page: "tresor" });
  }
 }
 let exports = 0, imports = 0;
 for (const route of P.routes) {
  const blocked = P.embargoes.some(e => e.code === route.code);
  route.blocked = blocked;
  if (blocked) { route.lastProfit = 0; continue; }
  const market = markets.find(m => m.code === route.code);
  const demand = market ? p2Num(market.demand, 80) : 80;
  const delay = p2Chance(route.mode === "maritime" ? 0.16 : 0.07);
  const currencyBoost = clamp(1 / Math.max(0.25, P.currency.rate),
   0.6, 1.9);
  const gross = Math.round(demand * route.size * 210 *
   currencyBoost * (0.6 + P.brand.awareness / 110) *
   ((g.products || []).length ? 1 : 0.3) * p2Between(0.55, 1.35) *
   (delay ? 0.35 : 1));
  const importCost = Math.round(gross * p2Between(0.42, 0.68));
  const customs = Math.round(gross * P.customsRate / 100);
  const transport = Math.round(route.size *
   (route.mode === "aérien" ? 26000
    : route.mode === "maritime" ? 13000 : 8000) / 7);
  const profit = gross - importCost - customs - transport;
  route.lastProfit = profit;
  route.totalProfit += profit;
  route.delayed = delay;
  g.cash += profit;
  exports += gross;
  imports += importCost;
  p2TreasuryAdd("revenue", "Douanes et commerce", customs);
  if (delay && p2Chance(0.25)) {
   p2Notify("monde", "🚢 Route " + route.mode + " vers " +
    route.country + " retardée (" +
    p2Pick(["tempête en mer", "congestion au port",
     "contrôles douaniers renforcés", "grève des dockers"]) +
    ") : livraisons au ralenti.", { page: "tresor" });
  }
 }
 /* Commerce des concurrents et du pays, même sans Samuel. */
 const countryExports = Math.round(p2Between(900000, 2600000) *
  (g.market || 1));
 const countryImports = Math.round(p2Between(800000, 2400000));
 P.trade.lastExports = exports + countryExports;
 P.trade.lastImports = imports + countryImports;
 P.trade.exports += P.trade.lastExports;
 P.trade.imports += P.trade.lastImports;
 P.trade.balance = P.trade.exports - P.trade.imports;
 p2TreasuryAdd("revenue", "Douanes et commerce",
  Math.round((countryExports + countryImports) * P.customsRate / 2200));
}
function p2CloseRoute(id) {
 const P = p2Ensure();
 const route = P.routes.find(r => r.id === id);
 if (!route) return;
 if (!confirm("Fermer la route vers " + route.country + " ?")) return;
 P.routes = P.routes.filter(r => r.id !== id);
 p2Notify("monde", "🚢 Route " + route.mode + " vers " +
  route.country + " fermée (bilan " + money(route.totalProfit) + ").",
  { page: "tresor" });
 save(); render();
}
function p2Customs(dir) {
 const P = p2Ensure();
 if (!g.nation || !g.nation.founded) {
  return notify("🔒 Les douanes se règlent après la fondation de ta nation.", true);
 }
 P.customsRate = clamp(P.customsRate + dir * 2, 0, 60);
 p2Notify("gouvernement", "🛃 Droits de douane fixés à " +
  P.customsRate + " % par " + g.nation.name +
  " : recettes publiques et commerce en seront affectés.",
  { page: "tresor" });
 save(); render();
}

/* ---------- 46. Monnaie ---------- */

function p2DailyCurrency() {
 const P = p2Ensure();
 const C = P.currency;
 const founded = !!(g.nation && g.nation.founded);
 if (founded && C.code === "FCFA") {
  C.code = (g.nation.name || "DOM").slice(0, 3).toUpperCase();
  C.name = "Monnaie de " + g.nation.name;
  p2Notify("gouvernement", "💱 " + g.nation.name +
   " bat sa propre monnaie (" + C.code +
   ") : sa valeur dépendra de ta gestion — commerce, réserves," +
   " dettes et confiance.", { page: "tresor" });
 }
 const tradePull = clamp((P.trade.lastExports -
  P.trade.lastImports) / 9000000, -0.012, 0.012);
 const inflation = (g.eco && g.eco.bank)
  ? p2Num(g.eco.bank.inflation, 3) : 3;
 const reservesPull = clamp((P.treasury.reserves - 20000000) /
  4000000000, -0.006, 0.006);
 const crisisPull = P.crisis.level > 60 ? -0.014
  : P.crisis.level > 42 ? -0.005 : 0.001;
 const confidencePull = (C.confidence - 55) * 0.00008;
 const change = tradePull + reservesPull + crisisPull +
  confidencePull - Math.max(0, inflation - 4) * 0.0012 +
  p2Between(-0.004, 0.004);
 const old = C.rate;
 C.rate = Math.round(clamp(C.rate * (1 + change), 0.08, 3.2) * 10000) / 10000;
 C.confidence = clamp(C.confidence + change * 900 +
  p2Between(-1.2, 1.2) - (P.crisis.level > 60 ? 1.5 : 0));
 C.history.push(C.rate);
 if (C.history.length > 90) C.history.shift();
 if (Math.abs(C.rate - old) / Math.max(0.01, old) > 0.035) {
  p2Notify("gouvernement", "💱 La monnaie (" + C.code + ") " +
   (C.rate > old ? "s'apprécie" : "chute") + " à " +
   C.rate.toFixed(3) + " (confiance " + Math.round(C.confidence) +
   "/100) selon le commerce, les réserves et la gestion publique.",
   { urgent: C.rate < old, page: "tresor" });
 }
 if (C.rate < 0.35 && founded && p2Chance(0.05)) {
  const cost = Math.round(Math.min(P.treasury.reserves * 0.15, 4000000));
  p2Propose("gouvernement", "💱 EFFONDREMENT monétaire : le " + C.code +
   " vaut " + C.rate.toFixed(3) + ", les prix importés explosent." +
   " Approuve une intervention de la banque centrale (" +
   money(cost) + " de réserves), refuse et laisse le marché décider.",
   "p2-currency", "Intervenir (" + money(cost) + " de réserves)",
   { ref: "monnaie", cost }, { urgent: true, page: "tresor" });
 }
}
function p2InterveneCurrency() {
 const P = p2Ensure();
 if (!g.nation || !g.nation.founded) {
  return notify("🔒 Intervention possible après la fondation de ta nation.", true);
 }
 const cost = Math.round(Math.min(P.treasury.reserves * 0.1, 3000000));
 if (cost < 50000) return notify("Réserves du trésor trop basses.", true);
 P.treasury.reserves -= cost;
 p2TreasuryAdd("expense", "Interventions monétaires", cost);
 P.currency.rate = Math.round(clamp(P.currency.rate *
  p2Between(1.04, 1.13), 0.08, 3.2) * 10000) / 10000;
 P.currency.confidence = clamp(P.currency.confidence + 8);
 P.currency.interventions++;
 p2Notify("gouvernement", "💱 Intervention monétaire de " +
  g.nation.name + " (" + money(cost) + " de réserves) : le " +
  P.currency.code + " remonte à " + P.currency.rate.toFixed(3) + ".",
  { page: "tresor" });
 save(); render();
}

/* ---------- 48. Crises par endettement ---------- */

function p2DailyCrisis() {
 const P = p2Ensure();
 const C = P.crisis;
 const bankStress = P.banks.length
  ? 100 - P.banks.reduce((s, b) => s + b.health, 0) / P.banks.length
  : 40;
 C.householdDebt = clamp(C.householdDebt +
  p2Between(-0.7, 0.9) + (g.market < 0.9 ? 0.7 : -0.15));
 C.corpDebt = clamp(C.corpDebt + p2Between(-0.7, 0.9) +
  (P.loans.length * 0.12) + (g.cash < 0 ? 0.8 : -0.1));
 const target = clamp((C.householdDebt + C.corpDebt) / 2 * 0.72 +
  bankStress * 0.38 + (P.currency.rate < 0.5 ? 12 : 0) - 8, 0, 100);
 C.level = Math.round(clamp(C.level + (target - C.level) * 0.06 +
  p2Between(-1.2, 1.2), 0, 100));
 const phase = C.level > 72 ? "crise financière"
  : C.level > 55 ? "tensions fortes"
  : C.level > 38 ? "fragilité" : "calme";
 if (phase !== C.phase) {
  const worse = C.level > 55;
  C.phase = phase;
  C.sinceDay = p2Day();
  if (worse) P.stats.crises++;
  p2Notify("gouvernement", (worse ? "🚨" : "🌤️") +
   " Économie en phase « " + phase + " » (risque " + C.level +
   "/100) : dettes des ménages " + Math.round(C.householdDebt) +
   ", dettes des entreprises " + Math.round(C.corpDebt) +
   ", banques sous tension " + Math.round(bankStress) + "/100.",
   { urgent: worse, page: "tresor" });
  if (worse) {
   g.market = clamp(p2Num(g.market, 1) - 0.05, 0.5, 1.8);
   g.happiness = clamp(g.happiness - 2);
   const cost = Math.round(Math.min(P.treasury.reserves * 0.12,
    3500000));
   p2Propose("gouvernement", "🚨 Crise par endettement : ménages" +
    " et entreprises ne remboursent plus, les banques vacillent." +
    " Approuve un plan de soutien public (" + money(cost) +
    " du trésor), refuse l'austérité et laisse les faillites purger.",
    "p2-crisis", "Plan de soutien (" + money(cost) + ")",
    { ref: "crise", cost }, { urgent: true, page: "tresor" });
  }
 }
 if (C.level > 55 && p2Chance(0.12)) {
  C.defaults += random(5, 60);
  const bank = P.banks.length ? p2Pick(P.banks) : null;
  if (bank) bank.health = clamp(bank.health - random(2, 7));
  p2Notify("gouvernement", "🚨 Vague de défauts de paiement : " +
   C.defaults + " dossiers en souffrance cumulés" +
   (bank ? ", " + bank.name + " encaisse le choc" : "") + ".",
   { page: "tresor" });
 }
}

/* ---------- 49. Économie informelle ---------- */

function p2DailyInformal() {
 const P = p2Ensure();
 const I = P.informal;
 const popPull = clamp(p2Num(g.workers) / 400, 0, 0.25);
 I.vendors = Math.max(40, Math.round(I.vendors *
  (1 + p2Between(-0.004, 0.007) + popPull * 0.002 -
   (P.shops.length * 0.0006))));
 I.taxis = Math.max(25, Math.round(I.taxis *
  (1 + p2Between(-0.004, 0.006))));
 I.workshops = Math.max(20, Math.round(I.workshops *
  (1 + p2Between(-0.003, 0.006))));
 I.support = clamp(I.support + p2Between(-0.8, 0.8) +
  (g.happiness - 55) * 0.01);
 I.lastIncome = Math.round((I.vendors * 4200 + I.taxis * 6800 +
  I.workshops * 9100) * (g.market || 1) * p2Between(0.8, 1.2));
 const tax = Math.round(I.lastIncome * 0.012 *
  (0.5 + I.formalized / Math.max(1, I.vendors + I.taxis + I.workshops)));
 p2TreasuryAdd("revenue", "Économie informelle formalisée", tax);
 if (p2Chance(0.01)) {
  p2Notify("ville", "🛵 Économie informelle : " + I.vendors +
   " petits vendeurs, " + I.taxis + " taxis, " + I.workshops +
   " ateliers font vivre les quartiers (revenu estimé " +
   money(I.lastIncome) + "/jour, soutien populaire " +
   Math.round(I.support) + "/100).", { page: "tresor" });
 }
}
function p2FormalizeInformal() {
 const P = p2Ensure();
 const cost = 250000;
 if (!p2Spend(cost)) return notify("Il faut " + money(cost) + ".", true);
 const n = random(25, 80);
 P.informal.formalized += n;
 P.stats.formalized += n;
 P.informal.support = clamp(P.informal.support + 6);
 g.reputation = clamp(g.reputation + 2);
 p2Notify("ville", "🧾 Programme de formalisation (" + money(cost) +
  ") : " + n + " vendeurs, taxis et ateliers rejoignent l'économie" +
  " officielle avec micro-crédits et emplacements légaux.",
  { page: "tresor" });
 save(); render();
 notify(n + " activités formalisées.");
}
function p2SupportInformal() {
 const P = p2Ensure();
 const cost = 150000;
 if (!p2Spend(cost)) return notify("Il faut " + money(cost) + ".", true);
 P.informal.support = clamp(P.informal.support + 10);
 P.informal.vendors = Math.round(P.informal.vendors * 1.03);
 g.happiness = clamp(g.happiness + 2);
 g.reputation = clamp(g.reputation + 3);
 p2Notify("ville", "🛵 " + g.company + " soutient les petits" +
  " vendeurs et taxis (" + money(cost) +
  ") : marchés de quartier réaménagés, popularité en hausse.",
  { page: "tresor" });
 save(); render();
}

/* ---------- 50. Trésor national + fonds souverain ---------- */

function p2TreasuryAdd(kind, label, amount) {
 const P = p2Ensure();
 amount = Math.round(p2Num(amount));
 if (!amount) return;
 const book = kind === "revenue" ? P.treasury.revenue
  : P.treasury.expense;
 book[label] = Math.round(p2Num(book[label])) + amount;
 if (kind === "revenue") {
  P.treasury.reserves += amount;
  P.treasury.lastRevenue += amount;
 } else {
  P.treasury.reserves -= amount;
  P.treasury.lastExpense += amount;
 }
}
function p2DailyTreasury() {
 const P = p2Ensure();
 const founded = !!(g.nation && g.nation.founded);
 const pop = (() => {
  try { return Math.max(200, p2Num(cityStats().pop, 1000)); }
  catch (e) { return 1000; }
 })();
 const taxRate = founded ? p2Num(g.nation.tax, 12) : 14;
 const incomeTax = Math.round(pop * taxRate * p2Between(0.75, 1.2));
 const companyTax = Math.round(Math.max(0, p2Num(g.lastProfit)) *
  taxRate / 900);
 const licenceTax = Math.round(P.stats.licenceIncome * 0.0004);
 p2TreasuryAdd("revenue", "Impôts des citoyens", incomeTax);
 p2TreasuryAdd("revenue", "Impôts des entreprises", companyTax);
 if (licenceTax) p2TreasuryAdd("revenue", "Taxes sur licences", licenceTax);
 const services = Math.round(pop * p2Between(7, 12) *
  (founded ? 1 + (p2Num(g.nation.education) +
   p2Num(g.nation.health)) / 9000 : 1));
 const wages = Math.round(pop * p2Between(2.5, 4.5));
 p2TreasuryAdd("expense", "Services publics (écoles, santé)", services);
 p2TreasuryAdd("expense", "Salaires des fonctionnaires", wages);
 if (P.crisis.level > 60) {
  p2TreasuryAdd("expense", "Soutiens de crise",
   Math.round(pop * p2Between(1, 3)));
 }
 /* Dette publique si les réserves plongent. */
 if (P.treasury.reserves < 0) {
  const borrow = Math.round(-P.treasury.reserves * 0.6 + 500000);
  P.treasury.reserves += borrow;
  P.treasury.debt += borrow;
  P.currency.confidence = clamp(P.currency.confidence - 4);
  p2Notify("gouvernement", "🏛️ Le trésor emprunte " + money(borrow) +
   " sur les marchés pour payer les services publics (dette totale " +
   money(P.treasury.debt) + "). Confiance monétaire entamée.",
   { urgent: true, page: "tresor" });
 }
 const interest = Math.round(P.treasury.debt * 0.00012);
 if (interest) p2TreasuryAdd("expense", "Intérêts de la dette", interest);
 P.treasury.history.push({ day: p2Day(),
  reserves: Math.round(P.treasury.reserves),
  revenue: P.treasury.lastRevenue, expense: P.treasury.lastExpense });
 if (P.treasury.history.length > 60) P.treasury.history.shift();
 P.treasury.lastRevenue = 0;
 P.treasury.lastExpense = 0;
 if (founded && g.nation) {
  /* Le trésor et la caisse de la nation racontent la même histoire. */
  g.nation.cash = Math.round(P.treasury.reserves * 0.35);
 }
}
function p2DailyFund() {
 const P = p2Ensure();
 const F = P.fund;
 if (!F.investments.length && F.capital > 0) {
  const places = ["ports étrangers", "mines partenaires",
   "immobilier de capitales voisines", "fonds technologiques",
   "terres agricoles régionales", "obligations de pays stables"];
  for (let i = 0; i < 4; i++) {
   F.investments.push({ name: p2Unique(() => p2Pick(places) +
    " — " + p2Pick(P2_COMP_A), "fonds-souverain"),
    amount: Math.round(F.capital / 4), profit: 0 });
  }
 }
 let total = 0;
 for (const inv of F.investments) {
  const result = Math.round(inv.amount *
   p2Between(-0.004, 0.006) * (g.market || 1));
  inv.amount = Math.max(0, inv.amount + result);
  inv.profit += result;
  total += result;
 }
 F.capital = F.investments.reduce((s, i) => s + i.amount, 0);
 F.lastReturn = total;
 F.returns += total;
 P.stats.fundReturns += total;
 if (total > 0) {
  p2TreasuryAdd("revenue", "Fonds souverain (étranger)",
   Math.round(total * 0.5));
 }
 if (Math.abs(total) > 180000 && p2Chance(0.4)) {
  p2Notify("gouvernement", "🌍 Fonds souverain : investissements à" +
   " l'étranger " + (total >= 0 ? "rapportent" : "perdent") + " " +
   money(Math.abs(total)) + " aujourd'hui (capital " +
   money(F.capital) + ").", { page: "tresor" });
 }
}
function p2FundMove(dir) {
 const P = p2Ensure();
 if (!g.nation || !g.nation.founded) {
  return notify("🔒 Le fonds souverain se pilote après la fondation de ta nation.", true);
 }
 if (dir > 0) {
  const amount = Math.round(Math.max(0, P.treasury.reserves) * 0.08);
  if (amount < 50000) return notify("Réserves trop basses.", true);
  P.treasury.reserves -= amount;
  p2TreasuryAdd("expense", "Dotation du fonds souverain", amount);
  P.fund.capital += amount;
  if (P.fund.investments.length) {
   P.fund.investments[0].amount += amount;
  }
  p2Notify("gouvernement", "🌍 " + money(amount) +
   " du trésor versés au fonds souverain pour investir à l'étranger.",
   { page: "tresor" });
 } else {
  const amount = Math.round(P.fund.capital * 0.15);
  if (amount < 50000) return notify("Fonds trop petit.", true);
  P.fund.capital -= amount;
  for (const inv of P.fund.investments) {
   inv.amount = Math.max(0, inv.amount -
    Math.round(amount / Math.max(1, P.fund.investments.length)));
  }
  p2TreasuryAdd("revenue", "Retrait du fonds souverain", amount);
  p2Notify("gouvernement", "🌍 " + money(amount) +
   " rapatriés du fonds souverain vers le trésor national.",
   { page: "tresor" });
 }
 save(); render();
}

/* ---------- Validation au centre (pack 1) ---------- */

function p2ExecuteAction(action, approved) {
 const P = p2Ensure();
 const p = action.payload || {};
 switch (action.kind) {
  case "p2-strike": {
   if (!approved) {
    for (const e of p2SyncEmployees()) {
     e.morale = clamp(e.morale - 6);
    }
    return "Tu tiens tête : la grève continue, moral en baisse.";
   }
   if (!p2Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   P.strike.active = false;
   P.wageFactor = clamp(P.wageFactor + 0.08, 0.7, 1.8);
   for (const e of p2SyncEmployees()) {
    e.morale = clamp(e.morale + 16);
    e.loyalty = clamp(e.loyalty + 8);
   }
   p2Notify("entreprise", "✊ Accord de fin de grève chez " +
    g.company + " (" + money(p.cost) +
    ") : primes versées, salaires revalorisés, travail repris.",
    { page: "entreprises" });
   return "Grève réglée, travail repris.";
  }
  case "p2-recall": {
   if (!approved) {
    P.brand.trust = clamp(P.brand.trust - 6);
    if (p2Chance(0.55)) p2TriggerScandal();
    return "Pas de rappel : tu assumes le risque de scandale.";
   }
   return p2RecallProduct(p.productId, p.cost);
  }
  case "p2-scandal": {
   const sc = P.brand.scandals.find(s => s.id === p.scandalId);
   if (!approved) {
    if (sc) { sc.resolved = true; sc.resolution = "démenti officiel"; }
    const backfire = p2Chance(0.45);
    P.brand.trust = clamp(P.brand.trust - (backfire ? 9 : 2));
    g.reputation = clamp(g.reputation - (backfire ? 5 : 1));
    return backfire
     ? "Le démenti se retourne contre toi : confiance entamée."
     : "Démenti accepté, l'affaire retombe doucement.";
   }
   if (!p2Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (sc) { sc.resolved = true; sc.resolution = "excuses + geste commercial"; }
   P.brand.trust = clamp(P.brand.trust + 7);
   P.brand.value = clamp(P.brand.value + 3);
   g.reputation = clamp(g.reputation + 3);
   p2Notify("entreprise", "🗞️ " + g.company +
    " présente ses excuses publiques et offre un geste commercial (" +
    money(p.cost) + ") : le scandale retombe, la confiance remonte.",
    { page: "entreprises" });
   return "Excuses publiques acceptées.";
  }
  case "p2-sell-sub": {
   const sub = P.subsidiaries.find(s => s.id === p.subId);
   if (!approved || !sub) return "Filiale conservée.";
   P.subsidiaries = P.subsidiaries.filter(s => s.id !== sub.id);
   g.cash += Math.round(p.price);
   g.workers = Math.max(0, Math.round(p2Num(g.workers)) -
    Math.min(30, sub.staff));
   p2Notify("entreprise", "💼 " + sub.name + " vendue pour " +
    money(p.price) + " à un concurrent.", { page: "entreprises" });
   return sub.name + " vendue pour " + money(p.price) + ".";
  }
  case "p2-licence": {
   if (!approved) return "Exclusivité du brevet conservée.";
   const patent = P.patents2.find(x => x.id === p.patentId);
   P.licences.push({ patentId: p.patentId,
    patentName: patent ? patent.name : "brevet",
    rival: p.rival, daily: p.daily, earned: 0,
    untilDay: p2Day() + 180 });
   if (patent) patent.licences++;
   p2Notify("entreprise", "🔬 Licence signée : " + p.rival +
    " paiera environ " + money(p.daily) + "/jour pour « " +
    (patent ? patent.name : "ton brevet") + " » pendant 180 jours.",
    { page: "entreprises" });
   return "Licence signée avec " + p.rival + ".";
  }
  case "p2-infringement": {
   if (!approved) {
    P.brand.value = clamp(P.brand.value - 2);
    return "Tu laisses faire : le concurrent copie en paix.";
   }
   if (!p2Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   const win = p2Chance(0.58);
   if (win) {
    const damages = Math.round(p.cost * p2Between(1.6, 3.2));
    g.cash += damages;
    g.reputation = clamp(g.reputation + 3);
    p2Notify("entreprise", "⚖️ Victoire en justice contre " + p.rival +
     " : " + money(damages) + " de dommages et intérêts pour" +
     " contrefaçon de brevet.", { page: "entreprises" });
    return "Procès gagné : +" + money(damages) + ".";
   }
   g.reputation = clamp(g.reputation - 2);
   return "Procès perdu : frais engagés, brevet fragilisé.";
  }
  case "p2-director": {
   const d = P.directors.find(x => x.id === p.directorId);
   if (!approved) {
    if (d) d.morale = clamp(d.morale - 5);
    return "Décision du directeur refusée.";
   }
   const result = p2ApplyDirectorEffect(p.effect);
   if (d) {
    if (/insuffisante/.test(result)) d.failures++;
    else d.successes++;
   }
   return "Décision validée : " + result + ".";
  }
  case "p2-bank-panic": {
   const bank = P.banks.find(b => b.id === p.bankId);
   if (!bank) return "Banque introuvable.";
   if (!approved) {
    bank.trust = clamp(bank.trust + 3);
    return "Tu gardes confiance en " + bank.name + ".";
   }
   const amount = bank.samuelDeposit;
   const fee = Math.round(amount * 0.04);
   g.cash += amount - fee;
   bank.samuelDeposit = 0;
   bank.deposits = Math.max(0, bank.deposits - amount);
   bank.panic = clamp(bank.panic + 8, 0, 100);
   return amount
    ? money(amount - fee) + " retirés en urgence de " + bank.name + "."
    : "Aucun dépôt à retirer de " + bank.name + ".";
  }
  case "p2-currency": {
   if (!approved) {
    P.currency.confidence = clamp(P.currency.confidence - 5);
    return "Le marché décidera du sort de la monnaie.";
   }
   const cost = Math.min(Math.round(p.cost),
    Math.max(0, Math.round(P.treasury.reserves)));
   P.treasury.reserves -= cost;
   p2TreasuryAdd("expense", "Interventions monétaires", cost);
   P.currency.rate = Math.round(clamp(P.currency.rate *
    p2Between(1.08, 1.2), 0.08, 3.2) * 10000) / 10000;
   P.currency.confidence = clamp(P.currency.confidence + 12);
   P.currency.interventions++;
   return "Intervention réussie : monnaie à " +
    P.currency.rate.toFixed(3) + ".";
  }
  case "p2-crisis": {
   if (!approved) {
    P.crisis.level = clamp(P.crisis.level + 6);
    g.happiness = clamp(g.happiness - 3);
    return "Austérité : la crise purge, la population souffre.";
   }
   const cost = Math.min(Math.round(p.cost),
    Math.max(0, Math.round(P.treasury.reserves)));
   P.treasury.reserves -= cost;
   p2TreasuryAdd("expense", "Plan de soutien de crise", cost);
   P.crisis.level = clamp(P.crisis.level - 22);
   P.crisis.householdDebt = clamp(P.crisis.householdDebt - 8);
   P.crisis.corpDebt = clamp(P.crisis.corpDebt - 8);
   for (const bank of P.banks) bank.health = clamp(bank.health + 7);
   g.happiness = clamp(g.happiness + 3);
   p2Notify("gouvernement", "🏛️ Plan de soutien public (" +
    money(cost) + ") : dettes allégées, banques stabilisées," +
    " crise contenue.", { page: "tresor" });
   return "Plan de soutien appliqué, crise contenue.";
  }
  default:
   return "Décision appliquée : " + action.label;
 }
}

/* ---------- Assistants guidés : une étape à la fois ---------- */

function p2WizardStart(kind) {
 p2Offers(); /* fige les propositions du cycle */
 p2Wizard = { kind, step: 0, data: {} };
 render();
}
function p2WizardCancel() { p2Wizard = null; render(); }
function p2WizardBack() {
 if (p2Wizard && p2Wizard.step > 0) p2Wizard.step--;
 render();
}
function p2WizardChoose(field, value) {
 if (!p2Wizard) return;
 p2Wizard.data[field] = value;
 p2Wizard.step++;
 render();
}
function p2WizardFinish() {
 if (!p2Wizard) return;
 const P = p2Ensure();
 const d = p2Wizard.data;
 const kind = p2Wizard.kind;
 let result = null;
 if (kind === "magasin") {
  const offer = p2OfferById(d.offerId);
  if (!offer || offer.used) result = "Emplacement déjà pris.";
  else if (!p2Spend(offer.setup)) {
   result = "Il faut " + money(offer.setup) + " pour ouvrir.";
  } else {
   const shop = { id: P.nextShopId++, quartier: offer.quartier,
    rent: offer.rent, size: Number(d.size) || 1,
    positioning: d.positioning || "equilibre",
    day: p2Day(), lastRevenue: 0, lastProfit: 0, totalProfit: 0,
    customers: 0 };
   if (shop.size > 1) shop.rent = Math.round(shop.rent *
    (1 + (shop.size - 1) * 0.35));
   P.shops.push(shop);
   offer.used = true;
   P.stats.shopsOpened++;
   p2Notify("entreprise", "🏪 Nouveau magasin " + g.company + " à " +
    shop.quartier + " (clientèle : " + offer.clientele +
    ", loyer " + money(shop.rent) + "/semaine, positionnement " +
    shop.positioning + ").", { page: "entreprises" });
   result = "Magasin ouvert à " + shop.quartier + ".";
  }
 } else if (kind === "rachat") {
  const offer = p2OfferById(d.offerId);
  if (!offer || offer.used) result = "Cible déjà rachetée.";
  else {
   const premium = Number(d.premium) || 15;
   /* Négociation : une prime trop faible peut être refusée. */
   const acceptChance = 0.35 + premium / 90 +
    (offer.health < 45 ? 0.25 : 0);
   if (!p2Chance(acceptChance)) {
    result = offer.name + " refuse ton offre (prime " + premium +
     " %) : vise plus haut ou attends le prochain cycle.";
    p2Notify("entreprise", "🤝 " + offer.name + " refuse l'offre de" +
     " rachat de " + g.company + " (prime " + premium + " %).",
     { page: "entreprises" });
   } else {
    const done = p2Acquire(offer, premium);
    result = done.text;
   }
  }
 } else if (kind === "directeur") {
  const offer = p2OfferById(d.offerId);
  if (!offer || offer.used) result = "Candidat déjà recruté.";
  else {
   const director = p2HireDirector(offer, d.mandate || "demande");
   result = director.name + " prend la direction.";
  }
 } else if (kind === "brevet") {
  const done = p2FilePatent(d.field || "innovation",
   Number(d.budget) || 120000);
  result = done.text;
 } else if (kind === "pret") {
  const offer = p2OfferById(d.offerId);
  const bank = offer ? P.banks.find(b => b.id === offer.bankId) : null;
  if (!offer || offer.used || !bank || bank.failed) {
   result = "Offre de prêt expirée.";
  } else {
   const amount = Math.round(offer.amount *
    (Number(d.share) || 1));
   P.loans.push({ id: P.nextLoanId++, bankId: bank.id,
    bankName: bank.name, principal: amount, remaining: amount,
    rate: offer.rate, months: offer.months, missed: 0,
    day: p2Day() });
   g.cash += amount;
   g.debt = p2Num(g.debt) + amount;
   bank.loansOut += amount;
   offer.used = true;
   p2Notify("entreprise", "🏦 Prêt de " + money(amount) + " accordé" +
    " par " + bank.name + " à " + g.company + " (" + offer.rate +
    " % sur " + offer.months + " mois, remboursements quotidiens).",
    { page: "tresor" });
   result = "Prêt de " + money(amount) + " reçu.";
  }
 } else if (kind === "route") {
  const offer = p2OfferById(d.offerId);
  if (!offer || offer.used) result = "Route déjà ouverte.";
  else if (!offer.open) {
   result = "🔒 Ouvre d'abord le marché " + offer.country +
    " dans Monde → Pays.";
  } else if (!p2Spend(offer.setup)) {
   result = "Il faut " + money(offer.setup) + " pour ouvrir la route.";
  } else {
   const route = { id: P.nextRouteId++, code: offer.code,
    country: offer.country, mode: offer.mode,
    size: Number(d.size) || 1, day: p2Day(), lastProfit: 0,
    totalProfit: 0, blocked: false, delayed: false };
   P.routes.push(route);
   offer.used = true;
   P.stats.routesOpened++;
   p2Notify("monde", "🚢 Nouvelle route " + route.mode + " entre " +
    g.city.name + " et " + route.country +
    " : exports, imports et douanes commencent.",
    { page: "tresor" });
   result = "Route vers " + route.country + " ouverte.";
  }
 }
 p2Wizard = null;
 save(); render();
 if (result) notify(result, /Il faut|refuse|expirée|déjà|🔒/.test(result));
}

/* ---------- Vues ---------- */

function p2InjectCss() {
 if (p2CssDone) return;
 p2CssDone = true;
 const style = document.createElement("style");
 style.id = "p2Css";
 style.textContent = `
  .p2-wiz{border:1px solid #2b6b5c;border-radius:16px;padding:16px;
   margin:12px 0;background:linear-gradient(170deg,#12283a,#0c1729)}
  .p2-wiz .p2-step{color:var(--green);font-weight:800;font-size:12px}
  .p2-choices{display:grid;gap:8px;margin:12px 0}
  .p2-choices button{text-align:left;min-height:52px;padding:10px 14px;
   border-radius:14px;background:#14243e;color:var(--text);
   border:1px solid #2a4262;font-size:14px}
  .p2-choices button small{display:block;color:var(--muted);
   font-size:12px;margin-top:2px}
  .p2-stars{color:#ffd166;letter-spacing:2px}
 `;
 document.head.appendChild(style);
}
function p2ToggleFold(summary) {
 const details = summary.parentNode;
 const key = details.dataset.p2Key;
 if (key) p2OpenFolds[key] = !details.open;
}
function p2Fold(key, title, body, openByDefault) {
 const open = Object.prototype.hasOwnProperty.call(p2OpenFolds, key)
  ? p2OpenFolds[key] : !!openByDefault;
 return `<details class="desat-fold" data-p2-key="${key}" ${open ? "open" : ""}>
  <summary onclick="p2ToggleFold(this)">${title}</summary>
  <div class="desat-fold-body">${body}</div></details>`;
}
function p2Stars(n) {
 return `<span class="p2-stars">${"★".repeat(n)}${"☆".repeat(5 - n)}</span>`;
}

function p2WizardHtml() {
 if (!p2Wizard) return "";
 p2InjectCss();
 const P = p2Ensure();
 const offers = p2Offers().items;
 const d = p2Wizard.data;
 const kind = p2Wizard.kind;
 const step = p2Wizard.step;
 const titles = { magasin: "Ouvrir un magasin", rachat: "Racheter une entreprise",
  directeur: "Recruter un directeur", brevet: "Déposer un brevet",
  pret: "Demander un prêt bancaire", route: "Ouvrir une route commerciale" };
 const total = { magasin: 4, rachat: 3, directeur: 3, brevet: 3,
  pret: 3, route: 3 }[kind] || 3;
 const head = `<div class="p2-wiz"><div class="p2-step">Assistant guidé — ` +
  `${titles[kind]} · étape ${step + 1} sur ${total} (une question à la fois)</div>`;
 const foot = `<div class="row" style="margin-top:10px">
  ${step > 0 ? `<button class="secondary" onclick="p2WizardBack()">← Retour</button>` : ""}
  <button class="secondary" onclick="p2WizardCancel()">Annuler</button></div></div>`;
 const choices = list => `<div class="p2-choices">${list}</div>`;
 if (kind === "magasin" && step === 0) {
  const list = offers.filter(o => o.kind === "magasin" && !o.used);
  return head + `<h3>Dans quel quartier ?</h3>
   <p class="muted">${p2OffersLeftText()} Loyers et clientèles diffèrent.</p>` +
   choices(list.map(o => `<button onclick="p2WizardChoose('offerId','${o.id}')">
    🏪 ${esc(o.quartier)}<small>Clientèle : ${esc(o.clientele)} · loyer
    ${money(o.rent)}/semaine · passage ${o.footfall} · ouverture ${money(o.setup)}</small></button>`).join("") ||
    `<p class="muted">Aucun emplacement ce cycle.</p>`) + foot;
 }
 if (kind === "magasin" && step === 1) {
  return head + `<h3>Quelle taille ?</h3>` + choices([1, 2, 3].map(s =>
   `<button onclick="p2WizardChoose('size',${s})">${"🏪".repeat(s)} Taille ${s}
    <small>${s === 1 ? "Petite boutique, loyer de base" : s === 2 ? "Magasin moyen, loyer +35 %" : "Grand magasin, loyer +70 %"}</small></button>`).join("")) + foot;
 }
 if (kind === "magasin" && step === 2) {
  return head + `<h3>Quel positionnement ?</h3>` + choices([
   ["populaire", "💸 Populaire", "Prix bas, volumes, quartiers modestes"],
   ["equilibre", "⚖️ Équilibré", "Le juste milieu partout"],
   ["premium", "👑 Premium", "Prix hauts, quartiers aisés"]]
   .map(([id, label, desc]) =>
    `<button onclick="p2WizardChoose('positioning','${id}')">${label}<small>${desc}</small></button>`).join("")) + foot;
 }
 if (kind === "rachat" && step === 0) {
  const list = offers.filter(o => o.kind === "cible" && !o.used);
  return head + `<h3>Quelle entreprise racheter ?</h3>
   <p class="muted">${p2OffersLeftText()}</p>` + choices(list.map(o =>
   `<button onclick="p2WizardChoose('offerId','${o.id}')">🏢 ${esc(o.name)}
    <small>${sectors[o.sector].icon} ${sectors[o.sector].name} · valeur ${money(o.value)} ·
    ${o.staff} employés · part ${o.share} % · santé ${o.health}/100${o.rival ? " · filiale d'un concurrent" : ""}</small></button>`).join("")) + foot;
 }
 if (kind === "rachat" && step === 1) {
  return head + `<h3>Quelle prime offrir ?</h3>
   <p class="muted">Une prime faible peut être refusée.</p>` +
   choices([0, 15, 35, 60].map(p =>
    `<button onclick="p2WizardChoose('premium',${p})">Prime de ${p} %
     <small>${p === 0 ? "Risqué : refus probable" : p === 15 ? "Offre honnête" : p === 35 ? "Offre convaincante" : "Impossible à refuser, mais cher"}</small></button>`).join("")) + foot;
 }
 if (kind === "directeur" && step === 0) {
  const list = offers.filter(o => o.kind === "directeur" && !o.used);
  return head + `<h3>Quel directeur recruter ?</h3>
   <p class="muted">${p2OffersLeftText()} Humains et IA décident chaque jour.</p>` +
   choices(list.map(o =>
    `<button onclick="p2WizardChoose('offerId','${o.id}')">${o.human ? "🧑" : "🤖"} ${esc(o.name)}
     <small>${o.human ? "Humain" : "IA"} · style ${esc(o.style)} · compétence ${o.skill}/100 · salaire ${money(o.salary)}/jour</small></button>`).join("")) + foot;
 }
 if (kind === "directeur" && step === 1) {
  return head + `<h3>Quel mandat lui donnes-tu ?</h3>` + choices([
   ["autonome", "🟢 Agit seul", "Il applique ses décisions et rend compte au centre"],
   ["demande", "🟡 Demande d'abord", "Chaque décision attend ta validation au centre"],
   ["rapport", "🔵 Rapport seulement", "Il propose, rien n'est appliqué"]]
   .map(([id, label, desc]) =>
    `<button onclick="p2WizardChoose('mandate','${id}')">${label}<small>${desc}</small></button>`).join("")) + foot;
 }
 if (kind === "brevet" && step === 0) {
  const fields = ["énergie solaire", "eau potable", "agriculture",
   "santé", "transport", "intelligence artificielle", "matériaux",
   "télécommunications", "recyclage", "éducation"];
  return head + `<h3>Dans quel domaine innover ?</h3>` + choices(
   fields.map(f => `<button onclick="p2WizardChoose('field','${f}')">🔬 ${f}</button>`).join("")) + foot;
 }
 if (kind === "brevet" && step === 1) {
  return head + `<h3>Quel budget de recherche ?</h3>
   <p class="muted">Plus le budget est grand, plus le brevet vaut cher en licences.</p>` +
   choices([60000, 150000, 400000].map(b =>
    `<button onclick="p2WizardChoose('budget',${b})">${money(b)}
     <small>${b === 60000 ? "Brevet modeste" : b === 150000 ? "Brevet solide" : "Brevet majeur, licences lucratives"}</small></button>`).join("")) + foot;
 }
 if (kind === "pret" && step === 0) {
  const list = offers.filter(o => o.kind === "pret" && !o.used);
  return head + `<h3>Quelle banque ?</h3>
   <p class="muted">${p2OffersLeftText()} Remboursements quotidiens automatiques.</p>` +
   choices(list.map(o =>
    `<button onclick="p2WizardChoose('offerId','${o.id}')">🏦 ${esc(o.bankName)}
     <small>Jusqu'à ${money(o.amount)} · ${o.rate} % · ${o.months} mois</small></button>`).join("") ||
    `<p class="muted">Aucune banque ne prête ce cycle.</p>`) + foot;
 }
 if (kind === "pret" && step === 1) {
  return head + `<h3>Combien emprunter ?</h3>` + choices([
   [0.4, "40 % du maximum", "Prudent, remboursements légers"],
   [0.7, "70 % du maximum", "Équilibré"],
   [1, "Le maximum", "Ambition ou urgence, dette lourde"]]
   .map(([share, label, desc]) =>
    `<button onclick="p2WizardChoose('share',${share})">${label}<small>${desc}</small></button>`).join("")) + foot;
 }
 if (kind === "route" && step === 0) {
  const list = offers.filter(o => o.kind === "route" && !o.used);
  return head + `<h3>Vers quel pays ?</h3>
   <p class="muted">${p2OffersLeftText()} 🔒 = marché à ouvrir d'abord dans Monde → Pays.</p>` +
   choices(list.map(o =>
    `<button onclick="p2WizardChoose('offerId','${o.id}')">${o.open ? "🚢" : "🔒"} ${esc(o.country)}
     <small>Route ${o.mode} · demande ${o.demand} · ouverture ${money(o.setup)} · douanes ${P.customsRate} %</small></button>`).join("")) + foot;
 }
 if (kind === "route" && step === 1) {
  return head + `<h3>Quelle taille de route ?</h3>` + choices([1, 2, 3].map(s =>
   `<button onclick="p2WizardChoose('size',${s})">${"🚢".repeat(s)} Taille ${s}
    <small>${s === 1 ? "Petits volumes, petits risques" : s === 2 ? "Volumes moyens" : "Gros volumes, embargo = gros choc"}</small></button>`).join("")) + foot;
 }
 /* Étape finale : résumé + confirmation pour tous les assistants. */
 const summaries = {
  magasin: () => { const o = p2OfferById(d.offerId);
   return o ? `Magasin à <b>${esc(o.quartier)}</b>, taille ${d.size},
    positionnement ${d.positioning}.<br>Ouverture : <b>${money(o.setup)}</b>,
    puis loyer chaque semaine.` : "Emplacement expiré."; },
  rachat: () => { const o = p2OfferById(d.offerId);
   return o ? `Racheter <b>${esc(o.name)}</b> avec une prime de ${d.premium} % :
    environ <b>${money(o.value * (1 + d.premium / 100))}</b>.
    Le vendeur peut encore refuser.` : "Cible expirée."; },
  directeur: () => { const o = p2OfferById(d.offerId);
   return o ? `<b>${esc(o.name)}</b> (${o.human ? "humain" : "IA"}) dirigera
    ${esc(g.company)} avec le mandat « ${d.mandate} », salaire
    ${money(o.salary)}/jour. Ses décisions arriveront au centre.` : "Candidat expiré."; },
  brevet: () => `Brevet en <b>${esc(d.field)}</b>, budget
    <b>${money(d.budget)}</b>. Les concurrents paieront des licences.`,
  pret: () => { const o = p2OfferById(d.offerId);
   return o ? `Emprunter <b>${money(o.amount * d.share)}</b> à
    ${esc(o.bankName)} (${o.rate} %, ${o.months} mois).
    Remboursements quotidiens automatiques.` : "Offre expirée."; },
  route: () => { const o = p2OfferById(d.offerId);
   return o ? `Route ${o.mode} vers <b>${esc(o.country)}</b>, taille
    ${d.size}. Ouverture : <b>${money(o.setup)}</b>, douanes
    ${P.customsRate} %, risque d'embargo.` : "Route expirée."; }
 };
 return head + `<h3>Résumé</h3><p>${summaries[kind] ? summaries[kind]() : ""}</p>
  <div class="row"><button onclick="p2WizardFinish()">✅ Confirmer</button></div>` + foot;
}

function p2EmployeesHtml() {
 const P = p2Ensure();
 const active = p2SyncEmployees();
 const skills = Object.entries(P2_SKILLS).map(([k, s]) => {
  const market = P.skills[k];
  return `<div class="item">${s.icon} <b>${s.label}</b>
   <small class="muted">· rareté ×${market.scarcity.toFixed(2)} ·
   demande ${Math.round(market.demand)} / offre ${Math.round(market.supply)} ·
   salaire de base ${money(p2SalaryFor(k, 0))}/jour</small></div>`;
 }).join("");
 return `<div class="card">
  <h3>👥 Employés, carrières et salaires</h3>
  <p class="muted">${active.length} employé(s) détaillé(s) sur
  ${Math.round(p2Num(g.workers))} au total · moral moyen
  ${Math.round(p2AvgMorale())}/100 · salaires à
  ${Math.round(P.wageFactor * 100)} % du marché
  ${P.strike.active ? " · <b>✊ GRÈVE depuis " + P.strike.days +
   " jour(s) : " + esc(P.strike.demand) + "</b>" : ""}</p>
  ${bar("Moral moyen", p2AvgMorale())}
  <div class="row">
   <button class="secondary" onclick="p2BonusEmployees()">🎁 Prime collective</button>
   <button class="secondary" onclick="p2TrainEmployees()">🎓 Formation générale</button>
   <button class="secondary" onclick="p2Wage(1)">💼 Salaires +10 %</button>
   <button class="secondary" onclick="p2Wage(-1)">💼 Salaires −10 %</button>
  </div>
  ${active.slice(0, 14).map(e => `<div class="item">
   <b>${esc(e.name)}</b> <small class="muted">· ${esc(e.role)} ·
   ${P2_SKILLS[e.skill].icon} ${P2_SKILLS[e.skill].label}</small>
   <div><small>Ambition : ${esc(e.ambition)} · moral ${Math.round(e.morale)}/100 ·
   loyauté ${Math.round(e.loyalty)}/100 · performance ${Math.round(e.performance)}/100 ·
   salaire ${money(e.salary)}/jour · ancienneté ${e.tenure} j</small></div>
   ${e.lastEvent ? `<small class="muted">${esc(e.lastEvent)}</small>` : ""}
  </div>`).join("") ||
  `<p class="muted">Aucun employé : recrute dans Équipe, ils auront
   noms, ambitions, carrières… et parfois des revendications.</p>`}
  <h4>📊 Marché des compétences (rareté = salaires)</h4>${skills}
  <p class="muted">Promotions ${P.stats.promotions} · démissions
  ${P.stats.resignations} · grèves ${P.stats.strikes}. Les compétences
  rares coûtent cher et se font débaucher.</p></div>`;
}
function p2ChainsHtml() {
 const P = p2Ensure();
 const products = g.products || [];
 return `<div class="card">
  <h3>🏭 Chaînes de production</h3>
  <p class="muted">Maintenance automatique :
  <b>${P.autoMaintenance ? "activée" : "désactivée"}</b> ·
  pannes cumulées ${P.stats.breakdowns} · maintenances
  ${P.stats.maintenances}</p>
  <div class="row"><button class="secondary"
   onclick="p2ToggleAutoMaintenance()">${P.autoMaintenance ? "⏸ Désactiver" : "▶ Activer"} la maintenance automatique</button></div>
  ${products.map(p => {
   const chain = p2ChainFor(p);
   const supplier = p2SupplierFor(p.sector);
   return `<div class="item"><b>${sectors[p.sector].icon} ${esc(p.name)}</b>
    <small class="muted">· efficacité ${chain.efficiency}/100 ·
    matières ${chain.materials} · production hier ${chain.lastOutput} ·
    défauts ${chain.defects} % · fournisseur ${supplier ? esc(supplier.name) : "aucun !"}</small>
    ${chain.steps.map(st => `<div><small>${st.broken ? "🚨" : "·"}
     ${st.name} : état ${Math.round(st.condition)}/100, capacité
     ${st.capacity}${st.broken ? " — EN PANNE depuis " + st.brokenDays + " j" : ""}</small></div>`).join("")}
    <div class="row"><button class="secondary"
     onclick="p2MaintainChain(${p.id})">🔧 Maintenance complète</button></div>
   </div>`;
  }).join("") ||
  `<p class="muted">Crée un produit : sa chaîne complète (approvisionnement,
   fabrication, contrôle qualité, emballage, distribution) vivra ici.</p>`}
 </div>`;
}
function p2ReviewsBrandHtml() {
 const P = p2Ensure();
 const B = P.brand;
 return `<div class="card">
  <h3>⭐ Avis clients et image de marque</h3>
  <p>Note moyenne : <b>${P.rating.count ? P.rating.avg.toFixed(2) + "/5" : "—"}</b>
  (${P.rating.count} avis) · rappels qualité ${P.stats.recalls} ·
  scandales ${P.stats.scandals}</p>
  ${bar("Valeur de la marque", B.value)}
  ${bar("Notoriété", B.awareness)}
  ${bar("Confiance", B.trust)}
  <div class="row"><button class="secondary"
   onclick="p2BrandCampaign()">📣 Campagne de marque (${money(80000)})</button></div>
  ${B.scandals.filter(s => !s.resolved).map(s =>
   `<div class="item">🗞️ <b>Scandale en cours</b> (gravité ${s.severity}/100) :
    ${esc(s.text)}<div><small>Réponds au centre de notifications 🔔.</small></div></div>`).join("")}
  ${P.reviews.slice(0, 10).map(r => `<div class="item">
   ${p2Stars(r.stars)} <b>${esc(r.author)}</b>
   <small class="muted">· ${esc(r.quartier)} · jour ${r.day}</small>
   <div>${esc(r.text)}</div></div>`).join("") ||
  `<p class="muted">Les premiers avis arriveront avec tes premières ventes.</p>`}
 </div>`;
}
function p2ShopsHtml() {
 const P = p2Ensure();
 return `<div class="card">
  <h3>🏪 Magasins par quartiers</h3>
  <p class="muted">${P.shops.length} magasin(s) · ${p2OffersLeftText()}</p>
  <div class="row"><button onclick="p2WizardStart('magasin')">🏪 Ouvrir un magasin — assistant guidé</button></div>
  ${P.shops.map(s => {
   const q = P.quartiers.find(x => x.name === s.quartier);
   return `<div class="item"><b>🏪 ${esc(s.quartier)}</b>
    <small class="muted">· taille ${s.size} · ${esc(s.positioning)} ·
    clientèle ${q ? esc(q.clientele) : ""}</small>
    <div><small>Loyer ${money(s.rent)}/semaine · hier : recettes
    ${money(s.lastRevenue)}, profit ${money(s.lastProfit)},
    ${s.customers} clients · cumul ${money(s.totalProfit)}</small></div>
    <div class="row">
     ${s.size < 4 ? `<button class="secondary" onclick="p2UpgradeShop(${s.id})">⬆ Agrandir</button>` : ""}
     <button class="secondary" onclick="p2CloseShop(${s.id})">Fermer</button>
    </div></div>`;
  }).join("") ||
  `<p class="muted">Aucun magasin : chaque quartier a son loyer et sa
   clientèle, du marché de Bè aux rues aisées de Nyékonakpoè.</p>`}
  <h4>Quartiers</h4>
  ${P.quartiers.map(q => `<div class="item"><b>${esc(q.name)}</b>
   <small class="muted">· ${esc(q.clientele)} · loyer ${money(q.rent)}/sem ·
   passage ${q.footfall} · pouvoir d'achat ${q.income}/100 ·
   ${q.rivalShops} magasin(s) concurrent(s)</small></div>`).join("")}
 </div>`;
}
function p2MnaHtml() {
 const P = p2Ensure();
 return `<div class="card">
  <h3>🤝 Fusions, rachats et filiales</h3>
  <p class="muted">${P.subsidiaries.length} filiale(s) · rachats par toi
  ${P.stats.acquisitions} · rachats entre concurrents
  ${P.stats.rivalAcquisitions} · ${p2OffersLeftText()}</p>
  <div class="row"><button onclick="p2WizardStart('rachat')">🏢 Racheter une entreprise — assistant guidé</button></div>
  ${P.subsidiaries.map(s => `<div class="item"><b>${esc(s.name)}</b>
   <small class="muted">· ${sectors[s.sector].name} · ${s.staff} employés ·
   part ${s.share} % · santé ${Math.round(s.health)}/100</small>
   <div><small>Achetée ${money(s.price)} · profit hier ${money(s.lastProfit)} ·
   cumul ${money(s.totalProfit)}</small></div>
   <div class="row"><button class="secondary"
    onclick="p2SellSubsidiary(${s.id})">💼 Vendre cette filiale</button></div>
  </div>`).join("") ||
  `<p class="muted">Aucune filiale. Les concurrents, eux, fusionnent et
   rachètent sans t'attendre.</p>`}
 </div>`;
}
function p2SuppliersHtml() {
 const P = p2Ensure();
 return `<div class="card">
  <h3>🚚 Fournisseurs</h3>
  <p class="muted">Ils négocient, augmentent leurs prix, font faillite
  et peuvent te lâcher. Faillites cumulées :
  ${P.stats.supplierBankruptcies}.</p>
  ${P.suppliers.filter(s => !s.bankrupt).slice(0, 16).map(s =>
   `<div class="item"><b>${esc(s.name)}</b>
    <small class="muted">· ${sectors[s.sector].icon} ${sectors[s.sector].name} ·
    ${s.active ? "actif" : "inactif"}</small>
    <div><small>Prix ×${s.priceFactor.toFixed(2)} · fiabilité
    ${s.reliability}/100 · relation ${Math.round(s.relationship)}/100 ·
    santé ${Math.round(s.health)}/100 · livraisons ${s.deliveries},
    ratées ${s.misses}${s.contractUntil > p2Day() ? " · contrat jusqu'au jour " + s.contractUntil : ""}</small></div>
    <div class="row">
     <button class="secondary" onclick="p2NegotiateSupplier(${s.id})">🤝 Négocier</button>
     ${!s.active ? `<button class="secondary" onclick="p2ActivateSupplier(${s.id})">Activer</button>` : ""}
    </div></div>`).join("")}
 </div>`;
}
function p2PatentsHtml() {
 const P = p2Ensure();
 const patents = p2SyncPatents();
 return `<div class="card">
  <h3>🔬 Brevets et licences</h3>
  <p class="muted">${patents.length} brevet(s) · ${P.licences.length}
  licence(s) active(s) · redevances cumulées ${money(P.stats.licenceIncome)}</p>
  <div class="row"><button onclick="p2WizardStart('brevet')">🔬 Déposer un brevet — assistant guidé</button></div>
  ${P.licences.map(l => `<div class="item">💰 <b>${esc(l.rival)}</b>
   paie ~${money(l.daily)}/jour pour « ${esc(l.patentName)} »
   <small class="muted">· cumul ${money(l.earned)} · jusqu'au jour ${l.untilDay}</small></div>`).join("")}
  ${patents.slice(0, 12).map(p => `<div class="item"><b>${esc(p.name)}</b>
   <small class="muted">· ${esc(p.field)} · valeur ${p.value}/100 ·
   ${p.licences} licence(s) · gains ${money(p.earned)} ·
   expire jour ${p.expiresDay}${p.fromAi ? " · déposé par tes IA" : ""}</small></div>`).join("") ||
  `<p class="muted">Aucun brevet : dépose-en un, les concurrents paieront
   pour l'utiliser.</p>`}
 </div>`;
}
function p2DirectorsHtml() {
 const P = p2Ensure();
 return `<div class="card">
  <h3>🧭 Directeurs (humains et IA)</h3>
  <p class="muted">Ils décident chaque jour ; selon leur mandat, tu
  valides au centre 🔔. Décisions cumulées :
  ${P.stats.directorDecisions}.</p>
  <div class="row"><button onclick="p2WizardStart('directeur')">🧭 Recruter un directeur — assistant guidé</button></div>
  ${P.directors.map(d => `<div class="item">
   <b>${d.human ? "🧑" : "🤖"} ${esc(d.name)}</b>
   <small class="muted">· ${d.human ? "humain" : "IA"} · style ${esc(d.style)} ·
   compétence ${d.skill}/100 · mandat « ${d.mandate} »</small>
   <div><small>Salaire ${money(d.salary)}/jour · moral ${Math.round(d.morale)}/100 ·
   décisions ${d.decisions} (${d.successes} réussies, ${d.failures} échecs)</small></div>
   ${d.lastDecision ? `<small class="muted">Dernière décision : ${esc(d.lastDecision)}</small>` : ""}
   <div class="row">
    <button class="secondary" onclick="p2DirectorMandate(${d.id})">⚙️ Changer le mandat</button>
    <button class="secondary" onclick="p2FireDirector(${d.id})">Renvoyer</button>
   </div></div>`).join("") ||
  `<p class="muted">Aucun directeur : recrute un humain ou une IA pour
   diriger à ta place, sous ton contrôle.</p>`}
 </div>`;
}
function p2EntreprisesView() {
 const P = p2Ensure();
 p2InjectCss();
 return `
 <h1>🏢 Entreprises approfondies</h1>
 <p class="muted">Employés avec carrières et ambitions, chaînes de
 production qui tombent en panne, avis clients, magasins par
 quartiers, rachats, marque et scandales, fournisseurs, brevets et
 directeurs : tout vit chaque jour, tout se journalise au
 <b>centre de notifications</b> 🔔.</p>
 ${p2Wizard && ["magasin", "rachat", "directeur", "brevet"].includes(p2Wizard.kind)
   ? p2WizardHtml() : ""}
 <div class="grid">
  ${block("Employés", Math.round(p2Num(g.workers)), "Moral " + Math.round(p2AvgMorale()) + "/100", P.strike.active ? "red" : "green")}
  ${block("Note clients", P.rating.count ? P.rating.avg.toFixed(2) + "/5" : "—", P.rating.count + " avis", "gold")}
  ${block("Marque", Math.round(P.brand.value) + "/100", "Confiance " + Math.round(P.brand.trust) + "/100", "blue")}
  ${block("Magasins + filiales", P.shops.length + P.subsidiaries.length, P.shops.length + " magasin(s), " + P.subsidiaries.length + " filiale(s)", "green")}
 </div>
 ${p2Fold("p2-emp", "👥 Employés, carrières, grèves et salaires par rareté", p2EmployeesHtml())}
 ${p2Fold("p2-chains", "🏭 Chaînes de production, pannes et maintenance", p2ChainsHtml())}
 ${p2Fold("p2-reviews", "⭐ Avis clients, rappels qualité, marque et scandales", p2ReviewsBrandHtml())}
 ${p2Fold("p2-shops", "🏪 Magasins par quartiers", p2ShopsHtml())}
 ${p2Fold("p2-mna", "🤝 Fusions et rachats", p2MnaHtml())}
 ${p2Fold("p2-suppliers", "🚚 Fournisseurs", p2SuppliersHtml())}
 ${p2Fold("p2-patents", "🔬 Brevets et licences", p2PatentsHtml())}
 ${p2Fold("p2-directors", "🧭 Directeurs humains et IA", p2DirectorsHtml())}`;
}

function p2BanksHtml() {
 const P = p2Ensure();
 return `<div class="card">
  <h3>🏦 Banques privées et prêts</h3>
  <p class="muted">Faillites ${P.stats.bankFailures} · paniques
  ${P.stats.panics} · tes prêts en cours ${P.loans.length}
  (${money(P.loans.reduce((s, l) => s + l.remaining, 0))} restants)</p>
  <div class="row"><button onclick="p2WizardStart('pret')">🏦 Demander un prêt — assistant guidé</button></div>
  ${P.loans.map(l => `<div class="item">💳 Prêt <b>${esc(l.bankName)}</b>
   <small class="muted">· reste ${money(l.remaining)} sur ${money(l.principal)} ·
   ${l.rate} % · ${l.months} mois${l.missed ? " · ⚠️ " + l.missed + " jour(s) d'impayés" : ""}</small>
   <div class="row"><button class="secondary" onclick="p2RepayLoan(${l.id})">Rembourser au maximum</button></div></div>`).join("")}
  ${P.banks.map(b => `<div class="item"><b>${esc(b.name)}</b>
   <small class="muted">· santé ${Math.round(b.health)}/100 · confiance
   ${Math.round(b.trust)}/100 · taux ${b.rate} %</small>
   <div><small>Dépôts du public ${money(b.deposits)} · crédits
   ${money(b.loansOut)} · tes dépôts <b>${money(b.samuelDeposit)}</b>
   ${b.panic > 0 ? " · 🚨 PANIQUE " + Math.round(b.panic) + "/100" : ""}</small></div>
   ${bar("Santé de la banque", b.health)}
   <div class="row">
    <button class="secondary" onclick="p2BankMove(${b.id},1)">Déposer 10 % de ma trésorerie</button>
    ${b.samuelDeposit ? `<button class="secondary" onclick="p2BankMove(${b.id},-1)">Tout retirer</button>` : ""}
   </div></div>`).join("")}
  <p class="muted">Dépôts garantis jusqu'à ${money(500000)} par banque
  en cas de faillite. Au-delà, tu peux perdre.</p></div>`;
}
function p2TradersHtml() {
 const P = p2Ensure();
 const sorted = [...P.traders].sort((a, b) => b.profit - a.profit);
 return `<div class="card">
  <h3>📈 Traders IA</h3>
  <p class="muted">Ils spéculent chaque jour sur la bourse et font
  bouger les cours. Transactions cumulées : ${P.stats.traderTrades}.</p>
  ${sorted.map(t => `<div class="item"><b>${esc(t.name)}</b>
   <small class="muted">· ${esc(t.fund)} · ${esc(t.style)} ·
   compétence ${t.skill}/100${t.ruined ? " · 💥 RUINÉ" : ""}</small>
   <div><small>Capital ${money(t.capital)} · profit cumulé
   ${money(t.profit)} · ${t.trades} transactions (${t.wins} gagnantes)</small></div>
   ${t.lastTrade ? `<small class="muted">Dernier coup : ${esc(t.lastTrade)}</small>` : ""}
  </div>`).join("")}
 </div>`;
}
function p2TradeHtml() {
 const P = p2Ensure();
 return `<div class="card">
  <h3>🚢 Commerce international</h3>
  <p class="muted">Exports hier ${money(P.trade.lastExports)} · imports
  ${money(P.trade.lastImports)} · balance cumulée ${money(P.trade.balance)} ·
  douanes <b>${P.customsRate} %</b>${g.nation && g.nation.founded ? "" :
   " (🔒 réglables après la fondation de ta nation)"}</p>
  <div class="row">
   <button onclick="p2WizardStart('route')">🚢 Ouvrir une route — assistant guidé</button>
   <button class="secondary" onclick="p2Customs(1)">🛃 Douanes +2 %</button>
   <button class="secondary" onclick="p2Customs(-1)">🛃 Douanes −2 %</button>
  </div>
  ${P.embargoes.map(e => `<div class="item">🚫 <b>Embargo ${esc(e.country)}</b>
   <small class="muted">· ${esc(e.reason)} · jusqu'au jour ${e.untilDay}</small></div>`).join("")}
  ${P.routes.map(r => `<div class="item"><b>${r.mode === "maritime" ? "🚢" : r.mode === "aérien" ? "✈️" : "🚚"}
   ${esc(r.country)}</b> <small class="muted">· route ${r.mode}, taille ${r.size}
   ${r.blocked ? "· 🚫 BLOQUÉE par embargo" : r.delayed ? "· ⏳ retardée" : ""}</small>
   <div><small>Profit hier ${money(r.lastProfit)} · cumul ${money(r.totalProfit)}</small></div>
   <div class="row"><button class="secondary" onclick="p2CloseRoute(${r.id})">Fermer la route</button></div></div>`).join("") ||
  `<p class="muted">Aucune route : ouvre des marchés dans Monde → Pays,
   puis relie-les par mer, route ou air. Attention aux embargoes.</p>`}
 </div>`;
}
function p2CurrencyCrisisHtml() {
 const P = p2Ensure();
 const C = P.currency;
 const founded = !!(g.nation && g.nation.founded);
 return `<div class="card">
  <h3>💱 Monnaie et crises financières</h3>
  <p><b>${esc(C.name)} (${esc(C.code)})</b> : valeur
  <b>${C.rate.toFixed(3)}</b> · confiance ${Math.round(C.confidence)}/100 ·
  interventions ${C.interventions}${founded ? "" :
   "<br><small class=\"muted\">🔒 Ta propre monnaie naîtra avec ta nation ; en attendant, le FCFA du pays hôte vit selon son économie.</small>"}</p>
  ${bar("Confiance monétaire", C.confidence)}
  <div class="row"><button class="secondary"
   onclick="p2InterveneCurrency()">💱 Intervenir avec les réserves</button></div>
  <h4>🚨 Endettement et crise</h4>
  <p>Phase : <b>${esc(P.crisis.phase)}</b> · risque ${P.crisis.level}/100 ·
  défauts cumulés ${P.crisis.defaults} · crises traversées ${P.stats.crises}</p>
  ${bar("Risque de crise", P.crisis.level)}
  ${bar("Dettes des ménages", P.crisis.householdDebt)}
  ${bar("Dettes des entreprises", P.crisis.corpDebt)}
  <p class="muted">Quand ménages et entreprises s'endettent trop, les
  défauts contaminent les banques, la monnaie et le trésor. Les plans
  de soutien se valident au centre 🔔.</p></div>`;
}
function p2InformalHtml() {
 const P = p2Ensure();
 const I = P.informal;
 return `<div class="card">
  <h3>🛵 Économie informelle</h3>
  <p>${I.vendors} petits vendeurs · ${I.taxis} taxis · ${I.workshops}
  ateliers · ${I.formalized} formalisés · revenu estimé
  ${money(I.lastIncome)}/jour</p>
  ${bar("Soutien populaire", I.support)}
  <div class="row">
   <button class="secondary" onclick="p2FormalizeInformal()">🧾 Formaliser (${money(250000)})</button>
   <button class="secondary" onclick="p2SupportInformal()">🛵 Soutenir les quartiers (${money(150000)})</button>
  </div>
  <p class="muted">L'informel fait vivre les quartiers, concurrence tes
  magasins sur les prix, et paie un peu d'impôts quand on le formalise.</p></div>`;
}
function p2TreasuryHtml() {
 const P = p2Ensure();
 const T = P.treasury;
 const founded = !!(g.nation && g.nation.founded);
 const lines = (book, sign) => Object.entries(book)
  .sort((a, b) => b[1] - a[1])
  .map(([label, amount]) => `<div class="item">${sign} ${esc(label)}
   <b style="float:right">${money(amount)}</b></div>`).join("") ||
   `<p class="muted">Rien pour l'instant.</p>`;
 const last = T.history[T.history.length - 1];
 return `<div class="card">
  <h3>🏛️ Trésor national</h3>
  <p class="muted">${founded
   ? "Les finances publiques de " + esc(g.nation.name) + ", en toute transparence."
   : "Finances publiques du pays hôte, visibles dès maintenant. 🔒 Tu les piloteras après la fondation de ta nation."}</p>
  <div class="grid">
   ${block("Réserves", money(T.reserves), "Caisse de l'État", T.reserves >= 0 ? "green" : "red")}
   ${block("Dette publique", money(T.debt), "Emprunts sur les marchés", T.debt ? "gold" : "green")}
   ${block("Recettes (dernier jour)", last ? money(last.revenue) : "—", "Impôts, douanes, fonds", "blue")}
   ${block("Dépenses (dernier jour)", last ? money(last.expense) : "—", "Services, salaires, crises", "gold")}
  </div>
  <h4>💰 Recettes publiques cumulées</h4>${lines(T.revenue, "➕")}
  <h4>🧾 Dépenses publiques cumulées</h4>${lines(T.expense, "➖")}
  <h4>🌍 Fonds souverain</h4>
  <p>Capital investi à l'étranger : <b>${money(P.fund.capital)}</b> ·
  rendement hier ${money(P.fund.lastReturn)} · cumul
  ${money(P.fund.returns)}${founded ? "" :
   "<br><small class=\"muted\">🔒 Dotations et retraits après la fondation de ta nation.</small>"}</p>
  ${P.fund.investments.map(i => `<div class="item">🌍 ${esc(i.name)}
   <small class="muted">· ${money(i.amount)} · profit cumulé ${money(i.profit)}</small></div>`).join("")}
  <div class="row">
   <button class="secondary" onclick="p2FundMove(1)">🌍 Doter le fonds (8 % des réserves)</button>
   <button class="secondary" onclick="p2FundMove(-1)">🏛️ Rapatrier 15 % au trésor</button>
  </div></div>`;
}
function p2TresorView() {
 const P = p2Ensure();
 p2InjectCss();
 return `
 <h1>🏛️ Trésor et économie approfondie</h1>
 <p class="muted">Banques privées qui prêtent, vacillent et font
 faillite ; traders IA ; commerce international et embargoes ;
 monnaie vivante ; crises d'endettement ; économie informelle ;
 fonds souverain et trésor national transparent. Décisions au
 <b>centre</b> 🔔.</p>
 ${p2Wizard && ["pret", "route"].includes(p2Wizard.kind)
   ? p2WizardHtml() : ""}
 <div class="grid">
  ${block("Réserves du trésor", money(P.treasury.reserves), "Dette " + money(P.treasury.debt), "green")}
  ${block("Monnaie " + P.currency.code, P.currency.rate.toFixed(3), "Confiance " + Math.round(P.currency.confidence) + "/100", P.currency.rate < 0.5 ? "red" : "blue")}
  ${block("Risque de crise", P.crisis.level + "/100", P.crisis.phase, P.crisis.level > 55 ? "red" : "gold")}
  ${block("Fonds souverain", money(P.fund.capital), "Investi à l'étranger", "blue")}
 </div>
 ${p2Fold("p2-treasury", "🏛️ Trésor national et fonds souverain", p2TreasuryHtml())}
 ${p2Fold("p2-banks", "🏦 Banques privées, prêts, faillites et paniques", p2BanksHtml())}
 ${p2Fold("p2-traders", "📈 Traders IA", p2TradersHtml())}
 ${p2Fold("p2-trade", "🚢 Commerce international, douanes et embargoes", p2TradeHtml())}
 ${p2Fold("p2-currency", "💱 Monnaie et crises par endettement", p2CurrencyCrisisHtml())}
 ${p2Fold("p2-informal", "🛵 Économie informelle", p2InformalHtml())}`;
}

/* Affichage contextuel : chaque système là où il sert, replié. */
function p2ContextualHtml() {
 const P = p2Ensure();
 if (page === "team") {
  return p2Fold("p2-ctx-emp",
   "👥 Employés, carrières, grèves et salaires par rareté",
   p2EmployeesHtml());
 }
 if (page === "products") {
  return p2Fold("p2-ctx-chains",
    "🏭 Chaînes de production, pannes et maintenance", p2ChainsHtml()) +
   p2Fold("p2-ctx-reviews",
    "⭐ Avis clients, rappels, marque et scandales",
    p2ReviewsBrandHtml()) +
   p2Fold("p2-ctx-suppliers", "🚚 Fournisseurs", p2SuppliersHtml()) +
   p2Fold("p2-ctx-patents", "🔬 Brevets et licences", p2PatentsHtml());
 }
 if (page === "finance") {
  return p2Fold("p2-ctx-banks",
    "🏦 Banques privées, prêts et paniques", p2BanksHtml()) +
   p2Fold("p2-ctx-traders", "📈 Traders IA", p2TradersHtml());
 }
 if (page === "economie") {
  return p2Fold("p2-ctx-eco-banks",
    "🏦 Banques privées et traders IA",
    p2BanksHtml() + p2TradersHtml()) +
   p2Fold("p2-ctx-eco-currency",
    "💱 Monnaie, crises, informel et trésor",
    p2CurrencyCrisisHtml() + p2InformalHtml() + p2TreasuryHtml());
 }
 if (page === "nation") {
  return p2Fold("p2-ctx-treasury",
    "🏛️ Trésor national, fonds souverain et monnaie",
    p2TreasuryHtml() + p2CurrencyCrisisHtml(),
    !!(g.nation && g.nation.founded));
 }
 if (page === "markets") {
  return p2Fold("p2-ctx-trade",
    "🚢 Routes commerciales, douanes et embargoes", p2TradeHtml());
 }
 if (page === "rivals") {
  return p2Fold("p2-ctx-mna",
    "🤝 Rachats, filiales et licences des concurrents",
    p2MnaHtml() + p2PatentsHtml());
 }
 if (page === "city") {
  return p2Fold("p2-ctx-city",
    "🏪 Magasins par quartiers et économie informelle",
    p2ShopsHtml() + p2InformalHtml());
 }
 if (page === "home") {
  const alerts = [];
  if (P.strike.active) alerts.push("✊ Grève en cours chez " +
   esc(g.company) + " (" + P.strike.days + " j).");
  const panic = P.banks.find(b => b.panic > 0);
  if (panic) alerts.push("🏦 Panique bancaire à " + esc(panic.name) + ".");
  if (P.crisis.level > 60) alerts.push("🚨 Crise financière : risque " +
   P.crisis.level + "/100.");
  if (P.embargoes.length) alerts.push("🚫 Embargo : " +
   P.embargoes.map(e => esc(e.country)).join(", ") + ".");
  if (!alerts.length) return "";
  return `<div class="card" style="margin-top:15px">
   <h3>⚠️ À surveiller</h3>
   ${alerts.map(a => `<div class="item">${a}</div>`).join("")}
   <div class="row"><button onclick="go('centre')">🔔 Voir au centre</button></div></div>`;
 }
 return "";
}

/* ---------- Moteur quotidien ---------- */

function p2Daily() {
 if (!g) return;
 const P = p2Ensure();
 p2Offers();
 const systems = [
  p2DailyEmployees, p2DailySuppliers, p2DailyChains,
  p2DailyBrand, p2DailyReviews, p2DailyShops,
  p2DailySubsidiaries, p2DailyPatents, p2DailyDirectors,
  p2DailyBanks, p2DailyTraders, p2DailyTrade,
  p2DailyInformal, p2DailyCrisis, p2DailyCurrency,
  p2DailyFund, p2DailyTreasury
 ];
 for (const system of systems) {
  try { system(); } catch (e) { /* un système ne bloque jamais les autres */ }
 }
 /* Hygiène numérique : aucun NaN ne survit à la journée. */
 if (!Number.isFinite(g.cash)) g.cash = 0;
 if (!Number.isFinite(g.debt)) g.debt = 0;
 g.reputation = clamp(p2Num(g.reputation, 35));
 g.happiness = clamp(p2Num(g.happiness, 75));
 g.stress = clamp(p2Num(g.stress, 12));
 g.market = clamp(p2Num(g.market, 1), 0.5, 1.8);
 g.competition = clamp(p2Num(g.competition, 1), 0.6, 2);
 P.brand.value = clamp(p2Num(P.brand.value, 35));
 P.brand.awareness = clamp(p2Num(P.brand.awareness, 18));
 P.brand.trust = clamp(p2Num(P.brand.trust, 50));
 if (!Number.isFinite(P.treasury.reserves)) P.treasury.reserves = 0;
 if (!Number.isFinite(P.fund.capital) || P.fund.capital < 0) {
  P.fund.capital = 0;
 }
}

/* ---------- Navigation : 2 écrans, aucune option supprimée ---------- */

(function p2InsertPages() {
 const insertAfter = (id, entry) => {
  if (pages.some(p => p[0] === entry[0])) return;
  const at = pages.findIndex(p => p[0] === id);
  pages.splice(at >= 0 ? at + 1 : pages.length, 0, entry);
 };
 insertAfter("team", ["entreprises", "🏢 Entreprises approfondies"]);
 insertAfter("nation", ["tresor", "🏛️ Trésor et économie"]);
 if (typeof POP_CATEGORIES !== "undefined") {
  const addTo = (catId, afterId, pageId) => {
   const cat = POP_CATEGORIES.find(c => c[0] === catId);
   if (!cat || cat[3].includes(pageId)) return;
   const at = cat[3].indexOf(afterId);
   cat[3].splice(at >= 0 ? at + 1 : cat[3].length, 0, pageId);
  };
  addTo("empire", "team", "entreprises");
  addTo("ville", "nation", "tresor");
 }
})();

/* ---------- Intégration au moteur ---------- */

const p2PrevRender = render;
const p2PrevTechSimulateDay = techSimulateDay;
const p2PrevValidSave = validSave;
const p2PrevNewGame = newGame;
const p2PrevSave = save;
const p2PrevCalculateDemand = calculateDemand;
const p2PrevActOnNotif = (typeof p1ActOnNotif === "function")
 ? p1ActOnNotif : null;

techSimulateDay = function () {
 p2PrevTechSimulateDay();
 try { p2Daily(); } catch (e) { /* jamais bloquer le jeu */ }
};

/* Marque, avis et magasins pèsent vraiment sur la demande. */
calculateDemand = function (p) {
 const base = p2PrevCalculateDemand(p);
 if (!g || !g.pack2) return base;
 const P = g.pack2;
 const factor = clamp(0.86 + P.brand.value / 320 +
  (P.rating.count ? (P.rating.avg - 3.4) * 0.045 : 0) +
  Math.min(0.12, P.shops.length * 0.025) -
  (P.strike.active ? 0.16 : 0), 0.62, 1.42);
 return base * factor;
};

/* Les décisions pack 2 se valident au centre du pack 1. */
if (p2PrevActOnNotif) {
 p1ActOnNotif = function (id, approved) {
  try {
   const P1 = (typeof p1Ensure === "function") ? p1Ensure() : null;
   const notif = P1 ? P1.notifs.find(n => n.id === id) : null;
   if (notif && notif.action && notif.action.status === "pending" &&
       String(notif.action.kind || "").startsWith("p2-")) {
    const result = p2ExecuteAction(notif.action, approved);
    const failed = /insuffisante/.test(result);
    if (!failed) {
     notif.action.status = approved ? "done" : "refused";
     notif.read = true;
    }
    save(); render(); notify(result, failed);
    return;
   }
  } catch (e) { /* repli sur le centre pack 1 */ }
  return p2PrevActOnNotif(id, approved);
 };
 window.p1ActOnNotif = p1ActOnNotif;
}

save = function () {
 if (g) { try { p2Ensure(); } catch (e) { /* idem */ } }
 return p2PrevSave();
};

validSave = function (data) {
 try {
  if (!p2PrevValidSave(data)) return false;
  if (data.pack2 !== undefined && data.pack2 !== null) {
   const P = data.pack2;
   if (typeof P !== "object" || Array.isArray(P)) return false;
   for (const k of ["employees", "reviews", "shops",
        "subsidiaries", "suppliers", "patents2", "licences",
        "directors", "banks", "loans", "traders", "routes",
        "embargoes", "quartiers", "seen"]) {
    if (P[k] !== undefined && !Array.isArray(P[k])) return false;
    if (Array.isArray(P[k]) && P[k].length > 2000) return false;
   }
  }
  return true;
 } catch (e) {
  return false;
 }
};

newGame = function () {
 p2PrevNewGame();
 if (g) {
  /* Équilibre nouvelle partie à zéro : le monde existe (banques,
     fournisseurs, traders, trésor du pays hôte) mais Samuel n'a
     ni magasin, ni filiale, ni prêt, ni directeur, ni dépôt. */
  g.pack2 = p2Fresh();
  g.pack2.startedDay = p2Day();
  p2Wizard = null;
  p2OpenFolds = Object.create(null);
  p2Ensure();
  p2Offers();
  p2Notify("entreprise", "🏢 Entreprises approfondies ouvertes :" +
   " employés avec carrières, chaînes de production, avis clients," +
   " magasins par quartiers, rachats, marque, fournisseurs," +
   " brevets et directeurs t'attendent dans Empire → Entreprises" +
   " approfondies. Banques, traders, commerce, monnaie, crises," +
   " informel, fonds souverain et trésor national vivent dans" +
   " Ville → Trésor et économie.", { page: "entreprises" });
  save();
  render();
 }
};

render = function () {
 if (!g) { p2PrevRender(); p2LastPage = page; return; }
 p2Ensure();
 p2InjectCss();
 if (page === "entreprises" || page === "tresor") {
  const target = page;
  page = "home";
  try { p2PrevRender(); } finally { page = target; }
  const content = document.querySelector(".content");
  if (content) {
   content.innerHTML =
    (saveWarning
     ? `<div class="notice">Sauvegarde locale indisponible.</div>` : "") +
    (target === "entreprises" ? p2EntreprisesView() : p2TresorView()) +
    `<div class="ui-bottom-safe" aria-hidden="true"></div>`;
  }
  document.querySelectorAll("nav button").forEach((button, i) => {
   button.classList.toggle("active",
    pages[i] && pages[i][0] === target);
  });
  if (typeof popSelectCategory === "function") {
   try {
    popSelectCategory(target === "entreprises" ? "empire" : "ville");
   } catch (e) { /* idem */ }
  }
 } else {
  p2PrevRender();
  try {
   const content = document.querySelector(".content");
   if (content && !content.querySelector(".p2-wrap")) {
    let html = "";
    if (p2Wizard && ((page === "finance" && p2Wizard.kind === "pret") ||
        (page === "markets" && p2Wizard.kind === "route") ||
        (page === "products" && p2Wizard.kind === "brevet"))) {
     html += p2WizardHtml();
    }
    html += p2ContextualHtml();
    if (html) {
     const wrap = document.createElement("div");
     wrap.className = "p2-wrap";
     wrap.style.marginTop = "15px";
     wrap.innerHTML = html;
     const safe = content.querySelector(".ui-bottom-safe");
     if (safe) content.insertBefore(wrap, safe);
     else content.appendChild(wrap);
    }
   }
  } catch (e) { /* jamais bloquer le jeu */ }
 }
 /* Cartes pack 2 enregistrées aussi dans le registre global
    d'état (etat.js) : ouvertes, elles le restent pendant les ticks. */
 try {
  if (typeof etatRestore === "function") etatRestore();
 } catch (e) { /* idem */ }
 p2LastPage = page;
};

/* Gestionnaires appelés depuis le HTML : exposition explicite. */
window.p2ToggleFold = p2ToggleFold;
window.p2WizardStart = p2WizardStart;
window.p2WizardCancel = p2WizardCancel;
window.p2WizardBack = p2WizardBack;
window.p2WizardChoose = p2WizardChoose;
window.p2WizardFinish = p2WizardFinish;
window.p2BonusEmployees = p2BonusEmployees;
window.p2TrainEmployees = p2TrainEmployees;
window.p2Wage = p2Wage;
window.p2MaintainChain = p2MaintainChain;
window.p2ToggleAutoMaintenance = p2ToggleAutoMaintenance;
window.p2BrandCampaign = p2BrandCampaign;
window.p2CloseShop = p2CloseShop;
window.p2UpgradeShop = p2UpgradeShop;
window.p2SellSubsidiary = p2SellSubsidiary;
window.p2NegotiateSupplier = p2NegotiateSupplier;
window.p2ActivateSupplier = p2ActivateSupplier;
window.p2FireDirector = p2FireDirector;
window.p2DirectorMandate = p2DirectorMandate;
window.p2BankMove = p2BankMove;
window.p2RepayLoan = p2RepayLoan;
window.p2CloseRoute = p2CloseRoute;
window.p2Customs = p2Customs;
window.p2InterveneCurrency = p2InterveneCurrency;
window.p2FormalizeInformal = p2FormalizeInformal;
window.p2SupportInformal = p2SupportInformal;
window.p2FundMove = p2FundMove;
