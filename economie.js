"use strict";

/*
 DOMINIA PACK B — ÉCONOMIE (2026-12-25, demande de Samuel)
 Extension chargée après missions.js, avant bootWorld().
  3. BOURSE TEMPS RÉEL : actions de l'entreprise de Samuel
     (introduction en bourse après ses premiers revenus), des
     concurrents et d'entreprises générées ; cours quotidiens
     vivants (tendance, volatilité, événements, lois, médias,
     banque centrale), achat/vente, dividendes mensuels,
     krachs et euphories génératifs, patrimoine, concurrents
     qui investissent et rachètent, journal de la bourse.
  4. BANQUE CENTRALE ET MONNAIE : la banque centrale du pays
     hôte influence taux, crédit, épargne et inflation dès le
     début ; après la fondation de la nation, Samuel crée sa
     propre monnaie par assistant guidé (nom, symbole,
     politique, taux), gouverne ou laisse le gouverneur décider.
 12. ÉNERGIE : solaire, éolien, barrage, nucléaire et sources
     générées, construction guidée une étape à la fois,
     production/consommation quotidiennes, météo et saisons
     simples, prix de l'électricité variable, pannes si
     négligence, coûts pour IA/usines/ville, concurrents
     énergéticiens, lois environnementales appliquées.
 11. TRANSPORTS : bus dès le début, train, métro, port et
     aéroport débloqués avec la population ; lignes générées
     selon la ville, fréquentation autonome, revenus/coûts,
     attractivité/commerce/tourisme, incidents génératifs,
     concurrents transporteurs.
 Équilibre « nouvelle partie à zéro » : premiers achats en
 bourse dès quelques milliers de francs, premier bus et
 premier petit parc solaire abordables avec le capital de
 départ, déblocages progressifs et contextuels ensuite.
 État sauvegardé dans g.eco ; anciennes parties migrées en
 douceur (absent = créé). Aucune option supprimée.
 Noms globaux préfixés « eco » / « ECO ».
*/

const ECO_VERSION = 1;
const ECO_MAX_STOCKS = 40;
const ECO_MAX_PLANTS = 48;
const ECO_MAX_LINES = 48;
const ECO_IPO_REVENUE = 50000;
const ECO_CURRENCY_COST = 1500000;

let ecoCssDone = false;
let ecoLastPage = null;
let ecoWizardEnergyOffers = [];
let ecoWizardTransportOffers = {};
let ecoEnsuring = false;
let ecoTradeQty = 10;

/* ---------- Aléatoire ensemencé + signatures anti-doublon ---------- */
function ecoRng(seed) {
 let a = seed >>> 0;
 return function () {
  a |= 0; a = (a + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
 };
}
function ecoPick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
function ecoBetween(rng, min, max) { return min + rng() * (max - min); }
function ecoInt(rng, min, max) {
 return Math.floor(ecoBetween(rng, min, max + 1));
}
function ecoHash(text) {
 let h = 2166136261;
 for (let i = 0; i < text.length; i++) {
  h ^= text.charCodeAt(i);
  h = Math.imul(h, 16777619);
 }
 return (h >>> 0).toString(36);
}
function ecoRoundNice(n) {
 if (typeof packaRoundNice === "function") return packaRoundNice(n);
 if (n >= 1000000) return Math.round(n / 50000) * 50000;
 if (n >= 100000) return Math.round(n / 5000) * 5000;
 if (n >= 10000) return Math.round(n / 500) * 500;
 if (n >= 1000) return Math.round(n / 50) * 50;
 return Math.max(1, Math.round(n));
}
function ecoFmtPrice(n) {
 return Number(n || 0).toLocaleString("fr-FR", {
  minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " F";
}
function ecoPct(n, digits) {
 const v = Number(n || 0);
 return (v >= 0 ? "+" : "−") +
  Math.abs(v).toFixed(digits === undefined ? 1 : digits)
   .replace(".", ",") + " %";
}
function ecoNum(n) {
 return Math.round(Number(n || 0)).toLocaleString("fr-FR");
}

/* ---------- État ---------- */
function ecoFresh() {
 return {
  v: ECO_VERSION,
  seed: Math.floor(Math.random() * 2000000000) + 1,
  counter: 0,
  seen: [],
  journal: [],
  stocks: [],
  ipoDone: false,
  index: { value: 1000, prev: 1000, history: [1000] },
  regime: { kind: "calme", until: 0, power: 0 },
  lastRegimeDay: 0,
  rivalStakes: {},
  tradeStats: { trades: 0, realized: 0, dividends: 0, fees: 0 },
  savings: 0,
  bank: {
   hostRate: 6.5, inflation: 3.2, priceIndex: 1, wageIndex: 1,
   lastDecisionDay: 0, decisions: [], pending: null,
   own: null, lobbyUntil: 0
  },
  energy: {
   plants: [], price: 95, production: 0, consumption: 0,
   balance: 0, outages: 0, lastOutageDay: 0,
   weather: { season: "Saison sèche", sun: 0.8, wind: 0.4,
    rain: 0.1, temp: 31, label: "Ciel dégagé" },
   lastRevenue: 0, lastCost: 0
  },
  transport: {
   lines: [], riders: 0, lastRevenue: 0, lastCost: 0,
   incidents: 0
  },
  stats: { krachs: 0, euphories: 0, takeovers: 0, ipos: 0,
   plantsBuilt: 0, linesOpened: 0, bankDecisions: 0,
   rivalInvestments: 0 }
 };
}

const ECO_GEN_SECTORS = [
 ["tech", "💻", "Technologie"], ["food", "🍔", "Alimentation"],
 ["mode", "👕", "Mode"], ["farm", "🌱", "Agriculture"],
 ["energie", "⚡", "Énergie"], ["transport", "🚌", "Transports"],
 ["beauty", "🧴", "Cosmétique"], ["game", "🎮", "Jeux vidéo"],
 ["sante", "🏥", "Santé"], ["finance", "🏦", "Finance"]
];
const ECO_NAME_A = ["Kora", "Sika", "Vela", "Ondo", "Mira", "Kavi",
 "Sole", "Nia", "Dolo", "Eben", "Faro", "Gama", "Hilo", "Ivo",
 "Jara", "Lumo", "Astra", "Zena", "Togo", "Nova", "Yara", "Beni",
 "Cossi", "Dada", "Esso", "Fafa", "Gado", "Houn", "Ina", "Joli"];
const ECO_NAME_B = ["Plus", "Go", "Max", "Lite", "Pro", "One", "Air",
 "Flow", "Hub", "Lab", "Wave", "Star", "Prime", "Link", "Pay",
 "Food", "Solar", "Move", "Care", "Net"];

function ecoNextRng() {
 const E = ecoEnsure();
 E.counter++;
 return ecoRng(E.seed + E.counter * 2246822519);
}
function ecoRegisterSeen(sig) {
 const E = ecoEnsure();
 if (!E.seen.includes(sig)) E.seen.push(sig);
 if (E.seen.length > 600) E.seen = E.seen.slice(-600);
 if (typeof packaRegisterSeen === "function") {
  try { packaRegisterSeen("eco:" + sig); } catch (e) {}
 }
}
function ecoJournal(text) {
 const E = ecoEnsure();
 E.journal.unshift({ day: g.day || 1,
  text: String(text).slice(0, 420) });
 E.journal = E.journal.slice(0, 90);
}
function ecoHeadline(text, tone) {
 ecoJournal(text);
 if (typeof packaHeadline === "function") {
  try { packaHeadline(text, tone || "neutre"); return; } catch (e) {}
 }
 log(text);
}
function ecoGenName(rng, taken) {
 for (let i = 0; i < 40; i++) {
  const name = ecoPick(rng, ECO_NAME_A) +
   (rng() < 0.75 ? ecoPick(rng, ECO_NAME_B) : "") +
   (rng() < 0.3 ? " " + ecoInt(rng, 2, 99) : "");
  if (!taken.includes(name)) return name;
 }
 return ecoPick(rng, ECO_NAME_A) + " " + ecoInt(rng, 100, 999);
}
function ecoTicker(name, taken) {
 const letters = String(name).toUpperCase()
  .replace(/[^A-Z]/g, "");
 let base = (letters.slice(0, 4) || "ECO").padEnd(3, "X");
 let ticker = base, n = 2;
 while (taken.includes(ticker)) ticker = base + (n++);
 return ticker;
}

/* Une action cotée : cours vivant, jamais figé. */
function ecoMakeStock(rng, kind, name, sector, ref, basePrice) {
 const E = ecoEnsure();
 const price = Math.round(basePrice *
  ecoBetween(rng, 0.8, 1.25) * 100) / 100;
 return {
  id: "s" + E.counter + "-" + ecoHash(name + kind + ref),
  ticker: ecoTicker(name, E.stocks.map(s => s.ticker)),
  name, kind, sector, ref: String(ref || ""),
  price, prev: price, open: price,
  trend: ecoBetween(rng, -0.0012, 0.0016),
  vol: ecoBetween(rng, 0.008, 0.035),
  momentum: 0, health: ecoInt(rng, 42, 82),
  sharesOut: ecoInt(rng, 6000, 40000),
  held: 0, avgCost: 0,
  divYield: Math.round(ecoBetween(rng, 1.5, 7) * 10) / 10,
  history: [price], listedDay: g.day || 1, delisted: false
 };
}
function ecoGenerateCompany(rng) {
 const E = ecoEnsure();
 for (let attempt = 0; attempt < 40; attempt++) {
  const r = rng || ecoNextRng();
  const [sector, icon, sectorName] = ecoPick(r, ECO_GEN_SECTORS);
  const taken = E.stocks.map(s => s.name);
  const name = ecoGenName(r, taken);
  const sig = ecoHash(["company", name, sector].join("|"));
  if (E.seen.includes(sig)) continue;
  ecoRegisterSeen(sig);
  const base = ecoBetween(r, 350, 6500) *
   (sector === "energie" || sector === "transport" ? 1.4 : 1);
  const stock = ecoMakeStock(r, "gen", name, sector, sig, base);
  stock.icon = icon;
  stock.sectorName = sectorName;
  return stock;
 }
 return null;
}
function ecoSyncStocks() {
 const E = ecoEnsure();
 /* Concurrents cotés : un titre par rival vivant. */
 const rivals = (g.world && Array.isArray(g.world.rivals)) ?
  g.world.rivals : [];
 for (const rival of rivals) {
  if (rival.bankrupt) continue;
  if (E.stocks.some(s => s.kind === "rival" &&
      s.ref === rival.name && !s.delisted)) continue;
  if (E.stocks.filter(s => !s.delisted).length >= ECO_MAX_STOCKS) break;
  const rng = ecoRng(E.seed + ecoHash(rival.name).length * 7919 +
   rival.name.length * 131);
  const base = 600 + Math.max(0, rival.cash) / 900 +
   rival.reputation * 22;
  const stock = ecoMakeStock(rng, "rival", rival.name,
   "business", rival.name, Math.min(9000, base));
  stock.icon = "⚔️";
  stock.sectorName = "Concurrent";
  E.stocks.push(stock);
 }
 /* Entreprises générées : un marché vivant dès le premier jour,
    avec des cours abordables pour une partie qui commence. */
 let gen = E.stocks.filter(s => s.kind === "gen" && !s.delisted);
 let guard = 0;
 while (gen.length < 8 && guard++ < 12) {
  const stock = ecoGenerateCompany();
  if (!stock) break;
  E.stocks.push(stock);
  gen = E.stocks.filter(s => s.kind === "gen" && !s.delisted);
 }
 E.stocks = E.stocks.filter(s => !s.delisted || s.held > 0)
  .slice(0, ECO_MAX_STOCKS + 10);
}
function ecoEnsure() {
 if (!g) return null;
 /* Garde anti-récursion : la création des actions rappelle
    ecoEnsure, qui ne doit pas relancer la synchronisation. */
 if (ecoEnsuring && g.eco) return g.eco;
 if (!g.eco || typeof g.eco !== "object" || Array.isArray(g.eco)) {
  g.eco = ecoFresh();
 }
 const E = g.eco;
 const fresh = ecoFresh();
 for (const k of Object.keys(fresh)) {
  if (E[k] === undefined) E[k] = fresh[k];
 }
 if (!Array.isArray(E.seen)) E.seen = [];
 if (!Array.isArray(E.journal)) E.journal = [];
 if (!Array.isArray(E.stocks)) E.stocks = [];
 if (!E.index || typeof E.index !== "object") E.index = fresh.index;
 if (!Array.isArray(E.index.history)) E.index.history = [1000];
 if (!E.regime || typeof E.regime !== "object") E.regime = fresh.regime;
 if (!E.rivalStakes || typeof E.rivalStakes !== "object" ||
     Array.isArray(E.rivalStakes)) E.rivalStakes = {};
 if (!E.tradeStats || typeof E.tradeStats !== "object") {
  E.tradeStats = fresh.tradeStats;
 }
 for (const k of Object.keys(fresh.tradeStats)) {
  if (!Number.isFinite(E.tradeStats[k])) E.tradeStats[k] = 0;
 }
 if (!Number.isFinite(E.savings) || E.savings < 0) E.savings = 0;
 if (!E.bank || typeof E.bank !== "object") E.bank = fresh.bank;
 for (const k of ["hostRate", "inflation", "priceIndex", "wageIndex"]) {
  if (!Number.isFinite(E.bank[k])) E.bank[k] = fresh.bank[k];
 }
 if (!Array.isArray(E.bank.decisions)) E.bank.decisions = [];
 if (!E.energy || typeof E.energy !== "object") E.energy = fresh.energy;
 if (!Array.isArray(E.energy.plants)) E.energy.plants = [];
 if (!E.energy.weather || typeof E.energy.weather !== "object") {
  E.energy.weather = fresh.energy.weather;
 }
 if (!E.transport || typeof E.transport !== "object") {
  E.transport = fresh.transport;
 }
 if (!Array.isArray(E.transport.lines)) E.transport.lines = [];
 if (!E.stats || typeof E.stats !== "object") E.stats = fresh.stats;
 for (const k of Object.keys(fresh.stats)) {
  if (!Number.isFinite(E.stats[k])) E.stats[k] = 0;
 }
 if (!Number.isFinite(E.seed)) E.seed = fresh.seed;
 if (!Number.isFinite(E.counter)) E.counter = 0;
 ecoEnsuring = true;
 try { ecoSyncStocks(); } finally { ecoEnsuring = false; }
 return E;
}

/* ---------- Lecture du contexte (événements, lois, médias) ---------- */
function ecoActiveEvents() {
 return (g.packa && Array.isArray(g.packa.events)) ?
  g.packa.events : [];
}
function ecoEventFx() {
 let market = 0, energy = 0, transport = 0, finance = 0;
 for (const ev of ecoActiveEvents()) {
  const k = (ev.magnitude || 1) * (ev.dampen || 1);
  if (ev.fx && Number.isFinite(ev.fx.market)) {
   market += ev.fx.market * k;
  }
  if (ev.typeId === "penurie-energie") energy += 0.012 * k;
  if (ev.typeId === "secheresse") energy += 0.007 * k;
  if (ev.typeId === "crise" || ev.typeId === "cyberattaque") {
   finance -= 0.01 * k;
  }
  if (ev.typeId === "boom" || ev.typeId === "accord") {
   finance += 0.008 * k;
  }
  if (ev.typeId === "greve") transport -= 0.05 * k;
  if (ev.typeId === "festival") transport += 0.06 * k;
  if (ev.typeId === "pandemie") transport -= 0.07 * k;
  if (ev.typeId === "catastrophe") {
   transport -= 0.04 * k; energy += 0.006 * k;
  }
 }
 return { market, energy, transport, finance };
}
function ecoActiveLaws(domainId) {
 const laws = (g.packa && g.packa.ext &&
  Array.isArray(g.packa.ext.laws)) ? g.packa.ext.laws : [];
 return laws.filter(l => l.status === "active" &&
  (!domainId || l.domainId === domainId));
}
function ecoLawPressure(domainIds) {
 let total = 0;
 for (const law of ecoActiveLaws()) {
  if (!domainIds.includes(law.domainId)) continue;
  const k = (1 - (law.weakened || 0)) *
   (law.compliance ? 0.3 : 1);
  total += (law.magnitude || 1) * k;
 }
 return total;
}
function ecoBuzz() {
 return (g.packa && g.packa.media &&
  Number.isFinite(g.packa.media.buzz)) ? g.packa.media.buzz : 0;
}
function ecoPop() {
 return g.population && Number.isFinite(g.population.count) ?
  g.population.count : 45;
}
function ecoRate() {
 const E = ecoEnsure();
 return E.bank.own ? E.bank.own.rate : E.bank.hostRate;
}
function ecoPortfolioValue() {
 const E = ecoEnsure();
 return Math.round(E.stocks.reduce(
  (s, x) => s + x.held * x.price, 0));
}
function ecoPatrimoine() {
 const E = ecoEnsure();
 const plants = E.energy.plants
  .filter(p => p.owner === "samuel")
  .reduce((s, p) => s + p.cost * p.condition / 100, 0);
 const lines = E.transport.lines
  .filter(l => l.owner === "samuel")
  .reduce((s, l) => s + l.cost * l.condition / 100, 0);
 return Math.round(g.cash + g.personal + E.savings +
  ecoPortfolioValue() + plants + lines);
}

/* ============================================================
   3. BOURSE TEMPS RÉEL
   ============================================================ */
function ecoStockById(id) {
 return ecoEnsure().stocks.find(s => s.id === id) || null;
}
function ecoSamuelStock() {
 return ecoEnsure().stocks.find(
  s => s.kind === "samuel" && !s.delisted) || null;
}
function ecoIpoEligible() {
 return !ecoEnsure().ipoDone &&
  (g.totalRevenue >= ECO_IPO_REVENUE || g.cash >= 2000000);
}
function ecoIpo() {
 const E = ecoEnsure();
 if (E.ipoDone) return notify("Ton entreprise est déjà cotée.", true);
 if (!ecoIpoEligible()) {
  return notify("🔒 Introduction en bourse : atteins " +
   money(ECO_IPO_REVENUE) + " de chiffre d'affaires cumulé " +
   "(actuellement " + money(g.totalRevenue) + ").", true);
 }
 const rng = ecoNextRng();
 const valuation = Math.max(400000, Math.abs(g.cash) +
  g.totalRevenue * 0.8 + g.reputation * 9000 +
  g.products.length * 60000);
 const sharesOut = ecoInt(rng, 8000, 20000);
 const price = Math.max(250, Math.round(
  valuation / sharesOut * ecoBetween(rng, 0.85, 1.2)));
 const stock = ecoMakeStock(rng, "samuel", g.company,
  g.sector || "business", "samuel", price);
 stock.icon = "🏢";
 stock.sectorName = "Ton entreprise";
 stock.sharesOut = sharesOut;
 stock.health = Math.round(clamp(35 + g.reputation * 0.6));
 E.stocks.unshift(stock);
 E.ipoDone = true;
 E.stats.ipos++;
 const raised = ecoRoundNice(valuation * ecoBetween(rng, 0.06, 0.14));
 g.cash += raised;
 g.reputation = clamp(g.reputation + 3);
 ecoHeadline("🔔 INTRODUCTION EN BOURSE : " + g.company +
  " entre en bourse à " + ecoFmtPrice(stock.price) +
  " l'action (" + stock.ticker + ") et lève " + money(raised) +
  " auprès des investisseurs !", "positif");
 save(); render();
 notify("🔔 " + g.company + " est cotée : +" + money(raised) + " levés !");
}
function ecoTrade(id, dir, qty) {
 const E = ecoEnsure();
 const stock = ecoStockById(id);
 if (!stock || stock.delisted) {
  return notify("Ce titre n'est plus coté.", true);
 }
 qty = Math.max(1, Math.floor(Number(qty) || 0));
 const lawTax = ecoLawPressure(["bourse", "taxes"]) * 0.001;
 if (dir > 0) {
  const gross = stock.price * qty;
  const fee = Math.round(gross * (0.005 + lawTax));
  const total = Math.round(gross) + fee;
  if (g.cash < total) {
   return notify("Trésorerie insuffisante : " + money(total) +
    " nécessaires pour " + qty + " action(s) " + stock.ticker + ".",
    true);
  }
  g.cash -= total;
  const heldBefore = stock.held;
  stock.held += qty;
  stock.avgCost = heldBefore > 0 ?
   (stock.avgCost * heldBefore + stock.price * qty) / stock.held :
   stock.price;
  /* Ton ordre fait bouger le cours, comme en vrai. */
  stock.price = Math.round(stock.price *
   (1 + Math.min(0.03, qty / stock.sharesOut * 2)) * 100) / 100;
  E.tradeStats.trades++;
  E.tradeStats.fees += fee;
  ecoJournal("📈 Achat : " + qty + " action(s) " + stock.name +
   " (" + stock.ticker + ") à " + ecoFmtPrice(stock.price) +
   " — total " + money(total) + " frais compris. Tu détiens " +
   stock.held + " titre(s), soit " +
   (stock.held / stock.sharesOut * 100).toFixed(1) +
   " % du capital.");
  const stake = stock.held / stock.sharesOut;
  if (stake >= 0.25 && stock.kind !== "samuel") {
   ecoJournal("🪑 Participation de contrôle : avec " +
    Math.round(stake * 100) + " % de " + stock.name +
    ", tu sièges au conseil d'administration : dividendes " +
    "majorés de 50 %.");
  }
  save(); render();
  notify("📈 " + qty + " × " + stock.ticker + " achetées.");
 } else {
  if (stock.held < qty) {
   return notify("Tu ne détiens que " + stock.held +
    " action(s) " + stock.ticker + ".", true);
  }
  const gross = stock.price * qty;
  const fee = Math.round(gross * (0.005 + lawTax));
  const net = Math.round(gross) - fee;
  const realized = Math.round(
   (stock.price - stock.avgCost) * qty) - fee;
  g.cash += net;
  stock.held -= qty;
  if (!stock.held) stock.avgCost = 0;
  stock.price = Math.round(stock.price *
   (1 - Math.min(0.03, qty / stock.sharesOut * 2)) * 100) / 100;
  E.tradeStats.trades++;
  E.tradeStats.fees += fee;
  E.tradeStats.realized += realized;
  ecoJournal("📉 Vente : " + qty + " action(s) " + stock.name +
   " (" + stock.ticker + ") à " + ecoFmtPrice(stock.price) +
   " — " + money(net) + " encaissés, plus/moins-value " +
   money(realized) + ".");
  save(); render();
  notify("📉 " + qty + " × " + stock.ticker + " vendues : +" +
   money(net));
 }
}
/* Fondamentaux : ce que vaut vraiment chaque entreprise. */
function ecoStockFundamental(stock) {
 if (stock.kind === "samuel") {
  const ais = (g.tech && g.tech.ais) || [];
  const subs = ais.reduce((s, a) => s + (a.subscribers || 0), 0);
  return clamp(30 + g.reputation * 0.45 +
   Math.min(18, Math.max(0, g.lastProfit) / 60000) +
   Math.min(12, subs / 900) + g.products.length * 1.6 +
   (g.cash < 0 ? -22 : Math.min(10, g.cash / 900000)), 2, 100);
 }
 if (stock.kind === "rival") {
  const rival = (g.world && g.world.rivals || [])
   .find(r => r.name === stock.ref);
  if (!rival || rival.bankrupt) return 2;
  const R = g.packa && g.packa.ext && g.packa.ext.rivals ?
   g.packa.ext.rivals[rival.name] : null;
  const creations = R ? R.ais.length + R.products.length : 0;
  return clamp(22 + rival.reputation * 0.5 +
   Math.min(16, Math.max(0, rival.cash) / 450000) +
   Math.min(12, rival.marketShare) + creations * 1.8, 2, 100);
 }
 return stock.health;
}
function ecoRegimeDaily(rng) {
 const E = ecoEnsure();
 const today = g.day || 1;
 if (E.regime.kind !== "calme" && today >= E.regime.until) {
  const was = E.regime.kind;
  E.regime = { kind: was === "krach" ? "reprise" : "calme",
   until: today + ecoInt(rng, 6, 16),
   power: was === "krach" ? ecoBetween(rng, 0.4, 0.9) : 0 };
  ecoHeadline(was === "krach" ?
   "🌤️ Après le krach, la bourse respire : les acheteurs " +
   "reviennent prudemment, les cours se redressent." :
   "➖ L'euphorie boursière retombe : le marché redevient " +
   "plus raisonnable.", was === "krach" ? "positif" : "neutre");
  return;
 }
 if (E.regime.kind !== "calme" ||
     today - E.lastRegimeDay < 25) return;
 const fx = ecoEventFx();
 const heat = (g.market - 1) * 2 + E.index.value / 1000 - 1 +
  (E.bank.inflation - 4) * 0.06;
 let pKrach = 0.002 + Math.max(0, heat) * 0.012 +
  Math.max(0, -fx.finance) * 0.5 +
  (E.bank.inflation > 7 ? 0.008 : 0);
 let pEuphorie = 0.0025 + Math.max(0, g.market - 1.05) * 0.05 +
  Math.max(0, fx.finance) * 0.5 +
  (ecoBuzz() > 35 ? 0.005 : 0);
 const roll = rng();
 if (roll < pKrach) {
  E.regime = { kind: "krach",
   until: today + ecoInt(rng, 5, 12),
   power: ecoBetween(rng, 0.5, 1.2) };
  E.lastRegimeDay = today;
  E.stats.krachs++;
  g.market = clamp(g.market - 0.09, 0.5, 1.8);
  g.happiness = clamp(g.happiness - 2);
  const causes = ["une panique partie d'une rumeur bancaire",
   "des résultats d'entreprises très décevants",
   "une hausse surprise des taux qui effraie les investisseurs",
   "l'éclatement d'une bulle sur les valeurs à la mode",
   "une crise venue de l'étranger qui contamine la place"];
  ecoHeadline("📉 KRACH BOURSIER : " + ecoPick(rng, causes) +
   ". Les cours dévissent, les épargnants paniquent, " +
   "la banque centrale observe.", "negatif");
 } else if (roll < pKrach + pEuphorie) {
  E.regime = { kind: "euphorie",
   until: today + ecoInt(rng, 8, 22),
   power: ecoBetween(rng, 0.6, 1.4) };
  E.lastRegimeDay = today;
  E.stats.euphories++;
  g.market = clamp(g.market + 0.06, 0.5, 1.8);
  const causes = ["une vague d'optimisme des investisseurs",
   "des résultats records dans plusieurs secteurs",
   "l'arrivée massive d'épargne populaire en bourse",
   "un accord commercial qui dope toutes les valeurs"];
  ecoHeadline("🚀 EUPHORIE BOURSIÈRE : " + ecoPick(rng, causes) +
   ". Tout monte, tout le monde veut acheter — " +
   "attention à la redescente.", "positif");
 }
}
function ecoBourseDaily(rng) {
 const E = ecoEnsure();
 ecoRegimeDaily(rng);
 const fx = ecoEventFx();
 const rate = ecoRate();
 const regimeDrift = E.regime.kind === "krach" ?
  -0.019 * E.regime.power :
  E.regime.kind === "euphorie" ? 0.012 * E.regime.power :
  E.regime.kind === "reprise" ? 0.008 * E.regime.power : 0;
 const lawBourse = ecoLawPressure(["bourse", "commerce", "taxes"]);
 let weightedChange = 0, weightTotal = 0;

 for (const stock of [...E.stocks]) {
  if (stock.delisted) continue;
  stock.prev = stock.price;
  /* Santé des entreprises générées : elle vit toute seule. */
  if (stock.kind === "gen") {
   stock.health = clamp(stock.health +
    ecoBetween(rng, -1.6, 1.9) +
    (g.market - 1) * 1.4 - lawBourse * 0.05, 1, 100);
  }
  const fundamental = ecoStockFundamental(stock);
  const sectorFx =
   stock.sector === "energie" ? fx.energy * 0.1 +
    (E.energy.price - 95) / 95 * 0.0005 :
   stock.sector === "transport" ? fx.transport * 0.04 :
   stock.sector === "tech" || stock.sector === "game" ?
    ecoBuzz() * 0.00002 : 0;
  const buzzFx = stock.kind === "samuel" ?
   ecoBuzz() * 0.00006 : 0;
  const meanReversion = (fundamental - 55) * 0.00007;
  const noise = (rng() + rng() + rng() - 1.5) / 1.5 * stock.vol;
  const indexAnchor = clamp((1000 - E.index.value) / 1000,
   -1, 1) * 0.0006;
  let change = stock.trend + noise + regimeDrift +
   (g.market - 1) * 0.004 + fx.market * 0.04 + fx.finance * 0.05 +
   sectorFx + buzzFx + meanReversion + indexAnchor +
   stock.momentum * 0.18 - Math.max(0, rate - 7) * 0.0006 -
   lawBourse * 0.00008;
  /* Un cours ne reste jamais figé, même les jours calmes. */
  if (Math.abs(change) < 0.0012) {
   change = (rng() < 0.5 ? -1 : 1) *
    ecoBetween(rng, 0.0012, 0.0035);
  }
  change = clamp(change, -0.28, 0.28);
  stock.momentum = clamp(stock.momentum * 0.55 + change * 0.45,
   -0.05, 0.05);
  stock.trend = clamp(stock.trend + ecoBetween(rng, -0.0006, 0.0006) +
   (fundamental - 55) * 0.0000015, -0.0018, 0.0018);
  stock.price = Math.max(12, Math.round(
   stock.price * (1 + change) * 100) / 100);
  if (stock.price === stock.prev) {
   stock.price = Math.max(12, Math.round(
    (stock.price + (change >= 0 ? 0.37 : -0.29)) * 100) / 100);
  }
  stock.history.push(stock.price);
  if (stock.history.length > 30) stock.history.shift();
  const w = stock.sharesOut * stock.price;
  weightedChange += change * w;
  weightTotal += w;

  /* Faillite / radiation : le risque est réel. */
  const bankruptRival = stock.kind === "rival" &&
   (g.world && g.world.rivals || [])
    .some(r => r.name === stock.ref && r.bankrupt);
  if (bankruptRival || (stock.kind === "gen" &&
      stock.health < 6 && rng() < 0.25)) {
   stock.delisted = true;
   const loss = Math.round(stock.held * stock.price);
   ecoHeadline("💀 " + stock.name + " (" + stock.ticker +
    ") est radiée de la bourse après sa faillite." +
    (stock.held ? " Tes " + stock.held + " action(s) valaient " +
     money(loss) + " : perte sèche, comme en vrai." : ""),
    "negatif");
   stock.held = 0;
   stock.avgCost = 0;
  }
 }
 /* Indice général de la place. */
 const indexChange = weightTotal ?
  weightedChange / weightTotal : 0;
 E.index.prev = E.index.value;
 E.index.value = Math.max(120, Math.round(
  E.index.value * (1 + indexChange) * 10) / 10);
 E.index.history.push(E.index.value);
 if (E.index.history.length > 40) E.index.history.shift();
 if (Math.abs(indexChange) > 0.035) {
  ecoJournal((indexChange > 0 ? "📈" : "📉") +
   " Séance " + (indexChange > 0 ? "euphorique" : "noire") +
   " à la bourse : indice " + ecoPct(indexChange * 100) +
   " à " + ecoNum(E.index.value) + " points.");
 }
 /* Nouvelles introductions générées, de temps en temps. */
 const genCount = E.stocks.filter(
  s => s.kind === "gen" && !s.delisted).length;
 if (genCount < 12 && rng() < 0.02) {
  const stock = ecoGenerateCompany(rng);
  if (stock) {
   E.stocks.push(stock);
   E.stats.ipos++;
   ecoJournal("🔔 Nouvelle cotation : " + stock.name + " (" +
    stock.ticker + ", " + (stock.sectorName || stock.sector) +
    ") entre en bourse à " + ecoFmtPrice(stock.price) + ".");
  }
 }
 /* Dividendes mensuels (tous les 30 jours). */
 if ((g.day || 1) % 30 === 0) ecoPayDividends(rng);
}
function ecoPayDividends(rng) {
 const E = ecoEnsure();
 let total = 0;
 const details = [];
 for (const stock of E.stocks) {
  if (stock.delisted || !stock.held) continue;
  const fundamental = ecoStockFundamental(stock);
  if (fundamental < 32) continue;
  if (stock.kind === "samuel" && g.lastProfit <= 0) continue;
  const stake = stock.held / stock.sharesOut;
  const controlBonus = stake >= 0.25 &&
   stock.kind !== "samuel" ? 1.5 : 1;
  const perShare = stock.price * stock.divYield / 100 / 12 *
   ecoBetween(rng, 0.7, 1.3) * controlBonus;
  const amount = Math.round(perShare * stock.held);
  if (amount <= 0) continue;
  total += amount;
  details.push(stock.ticker + " +" + money(amount));
 }
 if (total > 0) {
  g.cash += total;
  E.tradeStats.dividends += total;
  ecoJournal("💸 Dividendes du mois versés : +" + money(total) +
   " (" + details.join(" · ") + "). L'argent qui travaille " +
   "pendant que tu dors.");
 }
}
/* Concurrents investisseurs : ils achètent, vendent, rachètent. */
function ecoRivalInvestorsDaily(rng) {
 const E = ecoEnsure();
 const rivals = (g.world && Array.isArray(g.world.rivals)) ?
  g.world.rivals.filter(r => !r.bankrupt) : [];
 if (!rivals.length) return;
 const actions = rng() < 0.5 ? 2 : 1;
 for (let i = 0; i < actions; i++) {
  if (rng() > 0.62) continue;
  const rival = ecoPick(rng, rivals);
  const targets = E.stocks.filter(s => !s.delisted &&
   !(s.kind === "rival" && s.ref === rival.name));
  if (!targets.length) continue;
  const stock = ecoPick(rng, targets);
  const roll = rng();
  E.stats.rivalInvestments++;
  if (roll < 0.52) {
   /* Achat : le cours réagit. */
   const qty = ecoInt(rng, 40, 900);
   const cost = Math.round(stock.price * qty);
   rival.cash -= Math.min(cost, Math.max(0, rival.cash) * 0.2);
   const impact = Math.min(0.05, qty / stock.sharesOut * 1.6);
   stock.price = Math.round(stock.price * (1 + impact) * 100) / 100;
   stock.momentum = clamp(stock.momentum + impact * 0.4,
    -0.05, 0.05);
   if (stock.kind === "samuel") {
    E.rivalStakes[rival.name] =
     (E.rivalStakes[rival.name] || 0) + qty;
    const stakePct = E.rivalStakes[rival.name] /
     stock.sharesOut * 100;
    ecoJournal("⚔️ " + rival.name + " achète " + qty +
     " actions de TON entreprise " + g.company + " (détient " +
     stakePct.toFixed(1) + " % du capital). Ils veulent une " +
     "part de ton empire…");
    if (stakePct > 12 && rng() < 0.5) {
     ecoHeadline("⚔️ " + rival.name + " monte au capital de " +
      g.company + " : " + stakePct.toFixed(1) +
      " % des actions. Rachat hostile en préparation ?",
      "negatif");
    }
   } else if (rng() < 0.55) {
    ecoJournal("💼 " + rival.name + " investit " + money(cost) +
     " dans " + stock.name + " (" + stock.ticker +
     ") : le cours bondit de " + ecoPct(impact * 100) + ".");
   }
  } else if (roll < 0.78) {
   const impact = ecoBetween(rng, 0.008, 0.04);
   stock.price = Math.max(12, Math.round(
    stock.price * (1 - impact) * 100) / 100);
   stock.momentum = clamp(stock.momentum - impact * 0.4,
    -0.05, 0.05);
   if (rng() < 0.5) {
    ecoJournal("💼 " + rival.name + " vend ses actions " +
     stock.name + " (" + stock.ticker + ") : le cours recule de " +
     ecoPct(-impact * 100) + ".");
   }
  } else if (stock.kind === "gen" && rival.cash > 2500000 &&
             rng() < 0.4) {
   /* Rachat d'une entreprise générée : prime pour les porteurs. */
   const premium = ecoBetween(rng, 1.18, 1.45);
   const payout = Math.round(stock.held * stock.price * premium);
   rival.cash -= Math.round(stock.price * stock.sharesOut * 0.35);
   stock.delisted = true;
   E.stats.takeovers++;
   if (payout > 0) {
    g.cash += payout;
    E.tradeStats.realized += payout -
     Math.round(stock.held * stock.avgCost);
   }
   ecoHeadline("🤝 RACHAT : " + rival.name + " absorbe " +
    stock.name + " (" + stock.ticker + ") avec une prime de " +
    Math.round((premium - 1) * 100) + " %." +
    (payout > 0 ? " Tes actions te rapportent " + money(payout) +
     " en espèces." : " Tu n'en détenais pas."), "neutre");
   stock.held = 0;
   stock.avgCost = 0;
  } else {
   ecoJournal("🕵️ " + rival.name + " étudie le marché boursier " +
    "et prépare son prochain investissement en silence.");
  }
 }
}

/* ============================================================
   4. BANQUE CENTRALE ET MONNAIE
   ============================================================ */
function ecoBankName() {
 const E = ecoEnsure();
 if (E.bank.own) {
  return "Banque centrale de " +
   (g.nation && g.nation.name ? g.nation.name : "ta nation");
 }
 return "Banque centrale du pays hôte";
}
function ecoInflationTarget() {
 const E = ecoEnsure();
 if (!E.bank.own) return 3;
 return E.bank.own.policy === "prudente" ? 2 :
  E.bank.own.policy === "expansionniste" ? 5 : 3;
}
function ecoSavingsRate() {
 return Math.max(0.2, ecoRate() - 2.2);
}
function ecoCreditRate() {
 return ecoRate() + 4.5 + ecoLawPressure(["banque"]) * 0.15;
}
function ecoBankDecisionReason(newRate, oldRate) {
 const E = ecoEnsure();
 if (newRate > oldRate) {
  return E.bank.inflation > ecoInflationTarget() + 1 ?
   "l'inflation (" + E.bank.inflation.toFixed(1) +
   " %) dépasse la cible, il faut refroidir l'économie" :
   "la surchauffe guette : crédit trop facile, prix qui " +
   "s'envolent";
 }
 if (newRate < oldRate) {
  return E.regime.kind === "krach" ?
   "le krach boursier exige de soutenir l'économie" :
   g.market < 0.9 ?
   "la demande est faible, il faut relancer le crédit" :
   "l'inflation est maîtrisée, on peut desserrer la vis";
 }
 return "la situation est équilibrée, aucun changement nécessaire";
}
function ecoApplyRate(newRate, who) {
 const E = ecoEnsure();
 const own = !!E.bank.own;
 const oldRate = ecoRate();
 newRate = clamp(Math.round(newRate * 4) / 4, 0.5, 18);
 if (own) E.bank.own.rate = newRate;
 else E.bank.hostRate = newRate;
 E.bank.lastDecisionDay = g.day || 1;
 E.stats.bankDecisions++;
 const reason = ecoBankDecisionReason(newRate, oldRate);
 const text = "🏦 " + ecoBankName() + " (" + who + ") : taux " +
  "directeur " + (newRate === oldRate ? "maintenu à " :
   (newRate > oldRate ? "relevé à " : "abaissé à ")) +
  newRate.toFixed(2).replace(".", ",") + " % — " + reason +
  ". Crédit à " + ecoCreditRate().toFixed(1).replace(".", ",") +
  " %, épargne rémunérée à " +
  ecoSavingsRate().toFixed(1).replace(".", ",") + " %.";
 E.bank.decisions.unshift({ day: g.day || 1, text });
 E.bank.decisions = E.bank.decisions.slice(0, 30);
 if (newRate !== oldRate) ecoHeadline(text,
  newRate > oldRate ? "negatif" : "positif");
 else ecoJournal(text);
 /* Les marchés réagissent immédiatement. */
 g.market = clamp(g.market + (oldRate - newRate) * 0.012, 0.5, 1.8);
}
function ecoBankDaily(rng) {
 const E = ecoEnsure();
 const B = E.bank;
 const today = g.day || 1;
 /* Inflation vivante : demande, énergie, transports, régime,
    et le taux directeur qui freine ou relâche. */
 const fx = ecoEventFx();
 const energyPush = (E.energy.price - 95) / 95 * 0.006;
 const transportPush = E.transport.lines.length ?
  (E.transport.lines.reduce((s, l) => s + l.fare / l.baseFare, 0) /
   E.transport.lines.length - 1) * 0.004 : 0;
 const drift = (g.market - 1) * 0.02 + energyPush + transportPush +
  fx.market * 0.1 +
  (E.regime.kind === "euphorie" ? 0.012 :
   E.regime.kind === "krach" ? -0.014 : 0) -
  Math.max(0, ecoRate() - 8) * 0.0016 +
  ecoLawPressure(["banque", "taxes"]) * 0.0008 +
  ecoBetween(rng, -0.012, 0.012);
 B.inflation = clamp(B.inflation + drift +
  (ecoInflationTarget() - B.inflation) * 0.01, -1.5, 22);
 B.priceIndex = Math.max(0.6,
  B.priceIndex * (1 + B.inflation / 100 / 365));
 B.wageIndex = Math.max(0.8, B.wageIndex *
  (1 + Math.max(0, B.inflation - 1) / 100 / 365 * 0.72));

 /* Effets réels quotidiens : dette, épargne, salaires, prix. */
 if (g.debt > 0) {
  const interest = Math.round(g.debt *
   Math.max(0, ecoCreditRate() - 9) / 100 / 365);
  if (interest > 0) g.cash -= interest;
 }
 if (E.savings > 0) {
  E.savings += Math.round(E.savings *
   ecoSavingsRate() / 100 / 365);
 }
 if (g.workers > 0 && B.wageIndex > 1) {
  const supplement = Math.round(g.workers * 12000 / 7 *
   Math.min(0.6, B.wageIndex - 1));
  if (supplement > 0) g.cash -= supplement;
 }
 if (B.inflation > 8) {
  g.happiness = clamp(g.happiness - 0.03);
  if (g.nation && g.nation.founded) {
   g.nation.popularity = clamp(g.nation.popularity - 0.03);
  }
  if (g.cash > 0) {
   g.cash -= Math.round(g.cash * B.inflation / 100 / 365 * 0.25);
  }
 }
 if (B.own) {
  /* Crédibilité et taux de change de ta monnaie. */
  const target = ecoInflationTarget();
  B.own.credibility = clamp(B.own.credibility +
   (Math.abs(B.inflation - target) < 1.2 ? 0.05 : -0.09) +
   ecoBetween(rng, -0.05, 0.05), 5, 100);
  B.own.exchange = Math.max(0.05, B.own.exchange *
   (1 + (B.own.credibility - 55) * 0.00004 -
    (B.inflation - 3) * 0.00012 + ecoBetween(rng, -0.0015, 0.0015)));
 }
 /* Décision autonome toutes les deux semaines environ. */
 if (B.pending && today > B.pending.expiresDay) {
  const pending = B.pending;
  B.pending = null;
  ecoJournal("⌛ Tu n'as pas tranché : le gouverneur applique " +
   "sa décision de taux sans toi.");
  ecoApplyRate(pending.newRate, "gouverneur, faute de réponse");
 }
 if (today - B.lastDecisionDay >= 30 && !B.pending &&
     rng() < 0.35) {
  const target = ecoInflationTarget();
  let delta = 0;
  if (B.inflation > target + 2.2) delta = 0.5;
  else if (B.inflation > target + 1) delta = 0.25;
  else if (B.inflation < target - 1.4) {
   delta = ecoRate() <= 2 ? 0 : -0.25;
  } else if (ecoRate() < 2 && B.inflation > 1.2) delta = 0.25;
  else if (E.regime.kind === "krach") delta = -0.75;
  else if (g.market < 0.86) delta = -0.25;
  else if (g.market > 1.3) delta = 0.25;
  if (B.own && B.own.policy === "expansionniste") delta -= 0.0;
  if (B.own && B.own.policy === "prudente" && delta < 0) {
   delta = Math.max(delta, -0.25);
  }
  const proposed = clamp(ecoRate() + delta, 0.5, 18);
  if (B.own && g.nation && g.nation.president &&
      proposed !== ecoRate()) {
   /* Choix de Samuel : approuver, refuser ou ajuster. */
   B.pending = { newRate: proposed,
    oldRate: ecoRate(), expiresDay: today + 5,
    reason: ecoBankDecisionReason(proposed, ecoRate()) };
   ecoJournal("🏦 Le gouverneur de ta banque centrale propose " +
    "un taux à " + proposed.toFixed(2).replace(".", ",") +
    " % (" + B.pending.reason + "). À toi de trancher dans " +
    "l'onglet Nation ou Économie, sous 5 jours.");
   ecoHeadline("🏦 Décision de taux en attente : le gouverneur " +
    "propose " + proposed.toFixed(2).replace(".", ",") +
    " %, " + g.player + " doit trancher.", "neutre");
  } else {
   ecoApplyRate(proposed,
    B.own ? "gouverneur autonome" : "décision autonome");
  }
 }
}
function ecoBankDecisionAction(action) {
 const E = ecoEnsure();
 const B = E.bank;
 if (!B.pending) return notify("Aucune décision en attente.", true);
 const pending = B.pending;
 B.pending = null;
 if (action === "approve") {
  ecoApplyRate(pending.newRate, "approuvé par " + g.player);
  notify("🏦 Taux approuvé.");
 } else if (action === "refuse") {
  B.lastDecisionDay = g.day || 1;
  ecoJournal("🏦 Tu refuses la proposition du gouverneur (" +
   pending.newRate.toFixed(2).replace(".", ",") +
   " %) : le taux reste à " +
   ecoRate().toFixed(2).replace(".", ",") +
   " %. Les marchés s'interrogent sur ton indépendance…");
  if (B.own) B.own.credibility = clamp(B.own.credibility - 3);
  g.reputation = clamp(g.reputation - 0.5);
  notify("🏦 Proposition refusée, taux inchangé.");
 } else if (action === "up" || action === "down") {
  const adjusted = clamp(pending.newRate +
   (action === "up" ? 0.25 : -0.25), 0.5, 18);
  ecoApplyRate(adjusted, "ajusté par " + g.player);
  notify("🏦 Taux ajusté par tes soins.");
 }
 save(); render();
}
function ecoRateNudge(delta) {
 const E = ecoEnsure();
 if (!E.bank.own) {
  return notify("🔒 Sans nation et sans monnaie propre, c'est " +
   "la banque centrale hôte qui décide des taux.", true);
 }
 if (!g.nation.president) {
  return notify("Tu n'es pas président : le gouverneur décide " +
   "seul. Regagne les élections pour reprendre la main.", true);
 }
 E.bank.pending = null;
 ecoApplyRate(ecoRate() + delta, "décision de " + g.player);
 if (E.bank.own) {
  E.bank.own.credibility = clamp(E.bank.own.credibility - 1);
 }
 save(); render();
}
function ecoLobbyBank() {
 const E = ecoEnsure();
 const today = g.day || 1;
 if (E.bank.lobbyUntil > today) {
  return notify("Tu as déjà plaidé récemment auprès de la " +
   "banque centrale.", true);
 }
 const cost = ecoRoundNice(Math.max(20000,
  (typeof packaWealthUnit === "function" ?
   packaWealthUnit() : 50000) * 0.5));
 if (g.cash < cost) {
  return notify("Plaider coûte " + money(cost) +
   " (dossiers, experts, déplacements).", true);
 }
 g.cash -= cost;
 E.bank.lobbyUntil = today + 21;
 const rng = ecoNextRng();
 const p = 0.3 + g.reputation / 300;
 if (rng() < p) {
  ecoJournal("🤝 Ton plaidoyer convainc " + ecoBankName() +
   " : le prochain mouvement de taux te sera plus favorable.");
  E.bank.lastDecisionDay = Math.max(0,
   E.bank.lastDecisionDay - 7);
  if (ecoRate() > 2) ecoApplyRate(ecoRate() - 0.25,
   "après plaidoyer des entreprises");
  notify("🤝 La banque centrale t'a écouté !");
 } else {
  g.reputation = clamp(g.reputation - 1);
  ecoJournal("🤝 Plaidoyer rejeté par " + ecoBankName() +
   " : « l'indépendance monétaire n'est pas négociable ». " +
   money(cost) + " dépensés pour rien.");
  notify("🤝 Plaidoyer rejeté.", true);
 }
 save(); render();
}
function ecoSavingsMove(dir) {
 const E = ecoEnsure();
 const amount = dir > 0 ?
  Math.min(Math.max(0, g.cash),
   ecoRoundNice(Math.max(10000, Math.abs(g.cash) * 0.1))) :
  Math.min(E.savings,
   ecoRoundNice(Math.max(10000, E.savings * 0.25)));
 if (amount <= 0) {
  return notify(dir > 0 ? "Trésorerie insuffisante pour épargner." :
   "Aucune épargne à retirer.", true);
 }
 if (dir > 0) { g.cash -= amount; E.savings += amount; }
 else { E.savings -= amount; g.cash += amount; }
 ecoJournal(dir > 0 ?
  "🐖 Épargne : " + money(amount) + " placés à " +
   ecoSavingsRate().toFixed(1).replace(".", ",") +
   " % par an (solde épargne : " + money(E.savings) + ")." :
  "🐖 Retrait d'épargne : " + money(amount) +
   " récupérés (reste : " + money(E.savings) + ").");
 save(); render();
 notify(dir > 0 ? "🐖 " + money(amount) + " épargnés." :
  "🐖 " + money(amount) + " retirés.");
}

/* ============================================================
   12. ÉNERGIE
   ============================================================ */
const ECO_ENERGY_KINDS = {
 solaire: { icon: "☀️", name: "Parc solaire", costPerUnit: 9500,
  base: 0.22, sun: 0.85, wind: 0, rain: -0.12, pollution: 0,
  staffPerUnit: 0.12,
  unlock: () => true, lockText: "" },
 eolien: { icon: "🌬️", name: "Éoliennes", costPerUnit: 12500,
  base: 0.3, sun: 0, wind: 0.75, rain: 0.05, pollution: 0,
  staffPerUnit: 0.1,
  unlock: () => true, lockText: "" },
 biomasse: { icon: "🌿", name: "Centrale biomasse",
  costPerUnit: 15000, base: 0.72, sun: 0, wind: 0, rain: 0.04,
  pollution: 1, staffPerUnit: 0.35,
  unlock: () => true, lockText: "" },
 barrage: { icon: "🌊", name: "Barrage hydroélectrique",
  costPerUnit: 21000, base: 0.5, sun: -0.05, wind: 0, rain: 0.55,
  pollution: 0, staffPerUnit: 0.22,
  unlock: () => ecoPop() >= 250 || g.city.lots.length >= 4,
  lockText: "250 habitants ou 4 bâtiments dans ta ville" },
 nucleaire: { icon: "⚛️", name: "Centrale nucléaire civile",
  costPerUnit: 34000, base: 0.92, sun: 0, wind: 0, rain: 0,
  pollution: 1, staffPerUnit: 0.5,
  unlock: () => g.city.lots.includes("university") &&
   ecoPop() >= 1000,
  lockText: "une université et 1 000 habitants" }
};
const ECO_GEN_SOURCES = [
 ["☀️", "Solaire flottant", "sur le plan d'eau", 0.25, 0.8, 0, -0.05, 0],
 ["🌬️", "Éolien offshore", "au large de la côte", 0.38, 0, 0.8, 0.02, 0],
 ["🌋", "Géothermie", "sur une source chaude", 0.85, 0, 0, 0, 0],
 ["🌊", "Marémotrice", "dans l'estuaire", 0.62, 0, 0.08, 0.1, 0],
 ["♻️", "Biogaz de déchets", "près de la décharge", 0.7, 0, 0, 0.03, 1],
 ["🔋", "Hydrogène vert", "couplé au solaire", 0.55, 0.3, 0.1, 0, 0],
 ["🏭", "Chaleur récupérée", "des usines voisines", 0.66, 0, 0, 0, 1],
 ["🌱", "Agro-solaire", "au-dessus des cultures", 0.24, 0.78, 0, 0.02, 0]
];
const ECO_SITES = ["la plaine de Baguida", "les collines d'Adétikopé",
 "le bord du lac Togo", "la zone franche", "les savanes du nord",
 "le quartier du Port", "la vallée du Mono", "les plateaux de Kpalimé",
 "la côte d'Aného", "les terres de Tsévié"];
function ecoEnergyOffers() {
 const E = ecoEnsure();
 const rng = ecoNextRng();
 const offers = [];
 const districts = (g.population && g.population.districts) ?
  g.population.districts.map(d => d.name) : [];
 for (const [kind, def] of Object.entries(ECO_ENERGY_KINDS)) {
  if (!def.unlock()) continue;
  const site = ecoPick(rng, ECO_SITES.concat(districts));
  offers.push({
   id: "e" + ecoHash(kind + site + E.counter),
   kind, icon: def.icon,
   name: def.name + " de " + site.replace(/^les |^le |^la /, ""),
   source: def.name, site,
   costPerUnit: Math.round(def.costPerUnit *
    ecoBetween(rng, 0.85, 1.2)),
   base: def.base, sun: def.sun, wind: def.wind, rain: def.rain,
   pollution: def.pollution, staffPerUnit: def.staffPerUnit,
   quality: ecoInt(rng, 55, 96)
  });
 }
 /* Sources générées : combinaisons nouvelles à chaque ouverture,
    signatures anti-doublon partagées avec les missions. */
 for (let i = 0; i < 2; i++) {
  for (let attempt = 0; attempt < 25; attempt++) {
   const [icon, label, where, base, sun, wind, rain, pollution] =
    ecoPick(rng, ECO_GEN_SOURCES);
   const site = ecoPick(rng, ECO_SITES.concat(districts));
   const name = label + " « " + ecoGenName(rng, []) + " »";
   const sig = ecoHash(["energy", name, site].join("|"));
   const nameSig = ecoHash(["energy-name", name].join("|"));
   if (E.seen.includes(sig) || E.seen.includes(nameSig)) continue;
   ecoRegisterSeen(sig);
   ecoRegisterSeen(nameSig);
   offers.push({
    id: "e" + sig, kind: "gen", icon, name,
    source: label + " " + where, site,
    costPerUnit: Math.round(ecoBetween(rng, 10500, 24000)),
    base, sun, wind, rain, pollution,
    staffPerUnit: ecoBetween(rng, 0.1, 0.45),
    quality: ecoInt(rng, 50, 97)
   });
   break;
  }
 }
 return offers;
}
function ecoEnergyLockedText() {
 const locks = [];
 for (const def of Object.values(ECO_ENERGY_KINDS)) {
  if (!def.unlock()) {
   locks.push(def.icon + " " + def.name + " : " + def.lockText);
  }
 }
 return locks;
}
function ecoBuildPlant(offer, sizeKey) {
 const E = ecoEnsure();
 const sizes = { petit: 14, moyen: 45, grand: 130 };
 const capacity = sizes[sizeKey] || 14;
 const cost = ecoRoundNice(offer.costPerUnit * capacity *
  (sizeKey === "grand" ? 0.92 : sizeKey === "moyen" ? 0.97 : 1));
 if (g.cash < cost) {
  return { error: "Trésorerie insuffisante : " + money(cost) +
   " nécessaires pour " + offer.name + "." };
 }
 if (E.energy.plants.filter(p => p.owner === "samuel").length >= 24) {
  return { error: "Ton parc énergétique est déjà immense " +
   "(24 installations). Entretiens-le d'abord !" };
 }
 g.cash -= cost;
 const plant = {
  id: "p" + (g.day || 1) + "-" + ecoHash(offer.name + E.counter),
  name: offer.name, icon: offer.icon, kind: offer.kind,
  source: offer.source, site: offer.site,
  capacity, cost, condition: offer.quality || 85,
  owner: "samuel", rival: "", builtDay: g.day || 1,
  base: offer.base, sun: offer.sun, wind: offer.wind,
  rain: offer.rain, pollution: offer.pollution,
  staff: Math.max(1, Math.round(capacity * offer.staffPerUnit)),
  production: 0
 };
 E.energy.plants.push(plant);
 E.stats.plantsBuilt++;
 ecoHeadline(offer.icon + " NOUVELLE CENTRALE : " + offer.name +
  " (" + offer.source + ", " + offer.site + ") entre en service : " +
  capacity + " unités de puissance pour " + money(cost) + ".",
  "positif");
 if (offer.pollution && ecoLawPressure(
     ["environnement", "energie"]) > 0) {
  ecoJournal("🌿 Attention : une loi environnementale est en " +
   "vigueur, cette installation polluante coûtera plus cher " +
   "chaque jour.");
 }
 return { plant, cost };
}
function ecoMaintainPlant(id) {
 const E = ecoEnsure();
 const plant = E.energy.plants.find(p => p.id === id);
 if (!plant || plant.owner !== "samuel") return;
 const cost = ecoRoundNice(plant.cost *
  (0.04 + (100 - plant.condition) / 100 * 0.12));
 if (g.cash < cost) {
  return notify("Maintenance : " + money(cost) + " nécessaires.",
   true);
 }
 g.cash -= cost;
 plant.condition = Math.min(100, plant.condition + 45);
 ecoJournal("🔧 Maintenance de " + plant.name + " : état " +
  Math.round(plant.condition) + " % pour " + money(cost) +
  ". Les pannes s'éloignent.");
 save(); render();
 notify("🔧 " + plant.name + " entretenue.");
}
function ecoWeatherDaily(rng) {
 const E = ecoEnsure();
 const dayOfYear = ((g.day || 1) - 1) % 365;
 const month = Math.floor(dayOfYear / 30.4);
 const seasons = [
  ["Saison sèche (harmattan)", 0.82, 0.5, 0.05, 30],
  ["Saison sèche (harmattan)", 0.85, 0.48, 0.05, 31],
  ["Grande chaleur", 0.92, 0.35, 0.12, 34],
  ["Grande chaleur", 0.9, 0.36, 0.18, 33],
  ["Début des pluies", 0.68, 0.45, 0.45, 30],
  ["Saison des pluies", 0.5, 0.55, 0.75, 28],
  ["Saison des pluies", 0.46, 0.58, 0.82, 27],
  ["Saison des pluies", 0.48, 0.55, 0.78, 27],
  ["Fin des pluies", 0.62, 0.48, 0.5, 29],
  ["Petite saison sèche", 0.8, 0.42, 0.18, 31],
  ["Petite saison sèche", 0.84, 0.44, 0.1, 31],
  ["Saison sèche (harmattan)", 0.82, 0.5, 0.06, 30]
 ];
 const [season, sun, wind, rain, temp] =
  seasons[Math.min(11, month)];
 const w = {
  season,
  sun: clamp(sun + ecoBetween(rng, -0.16, 0.16), 0.08, 1),
  wind: clamp(wind + ecoBetween(rng, -0.2, 0.2), 0.05, 1),
  rain: clamp(rain + ecoBetween(rng, -0.18, 0.18), 0, 1),
  temp: Math.round(temp + ecoBetween(rng, -2.5, 2.5)),
  label: ""
 };
 w.label = w.rain > 0.65 ? "Pluies battantes" :
  w.rain > 0.4 ? "Averses fréquentes" :
  w.sun > 0.85 ? "Soleil éclatant" :
  w.wind > 0.65 ? "Vent soutenu" :
  w.temp >= 34 ? "Chaleur accablante" : "Temps variable";
 E.energy.weather = w;
 return w;
}
function ecoPlantProduction(plant, weather) {
 const factor = clamp(plant.base + plant.sun * weather.sun +
  plant.wind * weather.wind + plant.rain * weather.rain,
  0.04, 1.2);
 return plant.capacity * factor * plant.condition / 100;
}
function ecoEnergyDaily(rng) {
 const E = ecoEnsure();
 const EN = E.energy;
 const weather = ecoWeatherDaily(rng);
 const today = g.day || 1;

 /* Production : tes centrales + bâtiments énergétiques existants. */
 let ownProduction = 0;
 for (const plant of EN.plants) {
  plant.production = Math.round(
   ecoPlantProduction(plant, weather) * 10) / 10;
  if (plant.owner === "samuel") ownProduction += plant.production;
  /* Usure quotidienne : la négligence prépare les pannes. */
  plant.condition = clamp(plant.condition -
   ecoBetween(rng, 0.04, 0.16) -
   (plant.kind === "nucleaire" ? 0.03 : 0), 5, 100);
 }
 let lotProduction = 0;
 for (const id of g.city.lots) {
  if (id === "solar") lotProduction += 70 * (0.3 + weather.sun * 0.8);
  if (id === "nuclear") lotProduction += 600 * 0.92;
 }
 const rivalProduction = EN.plants
  .filter(p => p.owner === "rival")
  .reduce((s, p) => s + p.production, 0);
 EN.production = Math.round((ownProduction + lotProduction) * 10) / 10;

 /* Consommation : ville, habitants, IA, usines, transports. */
 let lotConsumption = 0;
 for (const id of g.city.lots) {
  const b = buildings[id];
  if (b && b.power < 0) lotConsumption += -b.power;
 }
 const ais = (g.tech && g.tech.ais) || [];
 const transportUse = E.transport.lines
  .filter(l => l.owner === "samuel")
  .reduce((s, l) => s + l.capacity / 900, 0);
 EN.consumption = Math.round((lotConsumption + ecoPop() / 60 +
  ais.length * 2.5 + transportUse) * 10) / 10;
 EN.balance = Math.round(
  (EN.production - EN.consumption) * 10) / 10;

 /* Prix variable : rareté, météo, inflation, lois, événements. */
 const fx = ecoEventFx();
 const gridSupply = EN.production + rivalProduction * 0.6 + 12;
 const scarcity = (EN.consumption + 12) / gridSupply;
 const lawEnergy = ecoLawPressure(["energie", "environnement"]);
 EN.price = Math.round(clamp(95 * Math.pow(scarcity, 0.55) *
  (1 + (E.bank.inflation - 3) * 0.012 + fx.energy * 2.2 +
   lawEnergy * 0.012) * ecoBetween(rng, 0.97, 1.03),
  32, 280));

 /* Argent : surplus vendu, déficit acheté, facture IA/usines. */
 let revenue = 0, cost = 0;
 if (EN.balance > 0) {
  revenue = Math.round(Math.min(EN.balance, 220) *
   EN.price * 0.55);
  g.cash += revenue;
 } else if (EN.balance < 0) {
  cost = Math.round(-EN.balance * EN.price * 0.75);
  g.cash -= cost;
 }
 const factories = g.city.lots.filter(id => id === "factory").length;
 const bill = Math.round((ais.length * 2.5 + factories * 16 +
  g.city.lots.length * 0.8) * EN.price * 0.16 *
  (EN.balance < 0 ? 1.3 : 0.6));
 if (bill > 0) { g.cash -= bill; cost += bill; }
 /* Entretien et taxes environnementales des centrales. */
 for (const plant of EN.plants.filter(p => p.owner === "samuel")) {
  const upkeep = Math.round(plant.cost * 0.00035 +
   plant.staff * 260 + (plant.pollution ?
    lawEnergy * plant.capacity * 14 : 0));
  g.cash -= upkeep;
  cost += upkeep;
 }
 EN.lastRevenue = revenue;
 EN.lastCost = cost;

 /* Pannes : déficit grave ou centrale négligée. */
 const worst = EN.plants.filter(p => p.owner === "samuel")
  .sort((a, b) => a.condition - b.condition)[0];
 const deficit = Math.max(0, -EN.balance);
 const deficitRatio = EN.consumption > 0 ?
  deficit / EN.consumption : 0;
 let outageP = 0;
 /* Un petit déficit de quelques unités ne met pas une ville
    dans le noir : la panne exige un vrai déséquilibre. */
 if (deficit > 40 && deficitRatio > 0.35) outageP += 0.14;
 else if (deficit > 15 && deficitRatio > 0.2) outageP += 0.06;
 else if (deficit > 6 && deficitRatio > 0.35) outageP += 0.02;
 if (worst && worst.condition < 35) {
  outageP += worst.capacity >= 30 ? 0.08 : 0.03;
 }
 if (weather.rain > 0.8 && deficit > 10) outageP += 0.02;
 if (outageP > 0 && rng() < outageP &&
     today - EN.lastOutageDay >= 3) {
  EN.outages++;
  EN.lastOutageDay = today;
  const repair = Math.min(250000, ecoRoundNice(
   6000 + ecoPop() * 18 + deficit * 250 +
   (worst ? worst.cost * 0.02 : 0)));
  g.cash -= repair;
  g.happiness = clamp(g.happiness - 2.5);
  g.reputation = clamp(g.reputation - 1.2);
  g.market = clamp(g.market - 0.02, 0.5, 1.8);
  const cause = worst && worst.condition < 35 ?
   "la centrale " + worst.name + " (état " +
   Math.round(worst.condition) + " %) lâche faute d'entretien" :
   "la demande dépasse largement la production";
  ecoHeadline("⚡ PANNE D'ÉLECTRICITÉ à " + g.city.name + " : " +
   cause + ". Réparations d'urgence : " + money(repair) +
   ", habitants furieux.", "negatif");
  if (worst) worst.condition = clamp(worst.condition - 8, 5, 100);
 } else if (EN.balance > 25 && rng() < 0.02) {
  ecoJournal("⚡ Excédent d'électricité vendu au réseau : +" +
   money(revenue) + " aujourd'hui (prix " + EN.price +
   " F/unité, " + weather.label.toLowerCase() + ").");
 }
 /* Concurrents énergéticiens : ils construisent et cassent
    les prix, comme partout. */
 ecoRivalEnergyDaily(rng);
}
function ecoRivalEnergyDaily(rng) {
 const E = ecoEnsure();
 const rivals = (g.world && Array.isArray(g.world.rivals)) ?
  g.world.rivals.filter(r => !r.bankrupt) : [];
 if (!rivals.length || rng() > 0.09) return;
 const rival = ecoPick(rng, rivals);
 const roll = rng();
 if (roll < 0.45 &&
     E.energy.plants.filter(p => p.owner === "rival").length < 14 &&
     E.energy.plants.length < ECO_MAX_PLANTS) {
  const offers = ecoEnergyOffers();
  const offer = ecoPick(rng, offers);
  const capacity = ecoInt(rng, 12, 70);
  const plant = {
   id: "rp" + (g.day || 1) + "-" + ecoHash(rival.name + E.counter),
   name: offer.name, icon: offer.icon, kind: offer.kind,
   source: offer.source, site: offer.site, capacity,
   cost: Math.round(offer.costPerUnit * capacity),
   condition: ecoInt(rng, 65, 95), owner: "rival",
   rival: rival.name, builtDay: g.day || 1,
   base: offer.base, sun: offer.sun, wind: offer.wind,
   rain: offer.rain, pollution: offer.pollution,
   staff: Math.max(1, Math.round(capacity * offer.staffPerUnit)),
   production: 0
  };
  E.energy.plants.push(plant);
  rival.cash -= Math.min(plant.cost * 0.4,
   Math.max(0, rival.cash) * 0.15);
  ecoJournal("⚡ " + rival.name + " inaugure " + offer.name +
   " (" + capacity + " unités) : la concurrence électrique " +
   "s'intensifie, les prix du réseau baissent.");
  const stock = E.stocks.find(s => s.kind === "rival" &&
   s.ref === rival.name && !s.delisted);
  if (stock) stock.momentum = clamp(stock.momentum + 0.008,
   -0.05, 0.05);
 } else if (roll < 0.75) {
  E.energy.price = Math.max(32, Math.round(E.energy.price * 0.94));
  ecoJournal("💸 " + rival.name + " casse ses tarifs " +
   "d'électricité pour te prendre des clients : prix du " +
   "réseau à " + E.energy.price + " F/unité.");
  g.competition = clamp(g.competition + 0.015, 0.6, 2);
 } else {
  const rivalPlants = E.energy.plants
   .filter(p => p.owner === "rival" && p.rival === rival.name);
  if (rivalPlants.length) {
   const plant = ecoPick(rng, rivalPlants);
   plant.condition = clamp(plant.condition - ecoInt(rng, 6, 18),
    5, 100);
   ecoJournal("⚡ Incident chez " + rival.name + " : " +
    plant.name + " tourne au ralenti. Tes centrales en " +
    "profitent, le prix du réseau remonte.");
  }
 }
 /* Plafond mémoire : on retire les plus vieilles centrales
    rivales, jamais les tiennes. */
 while (E.energy.plants.length > ECO_MAX_PLANTS) {
  const idx = E.energy.plants.findIndex(p => p.owner === "rival");
  if (idx < 0) break;
  E.energy.plants.splice(idx, 1);
 }
}

/* ============================================================
   11. TRANSPORTS
   ============================================================ */
const ECO_TRANSPORT_MODES = {
 bus: { icon: "🚌", name: "Bus", baseCost: 190000, capacity: 420,
  baseFare: 200, share: 0.16, staff: 6,
  unlock: () => true, lockText: "" },
 train: { icon: "🚆", name: "Train", baseCost: 2600000,
  capacity: 6500, baseFare: 900, share: 0.1, staff: 42,
  unlock: () => ecoPop() >= 300,
  lockText: "300 habitants dans ta ville" },
 metro: { icon: "🚇", name: "Métro", baseCost: 8500000,
  capacity: 16000, baseFare: 500, share: 0.2, staff: 90,
  unlock: () => ecoPop() >= 1000,
  lockText: "1 000 habitants dans ta ville" },
 port: { icon: "🚢", name: "Port (fret et passagers)",
  baseCost: 5200000, capacity: 4500, baseFare: 6000, share: 0.03,
  staff: 120,
  unlock: () => ecoPop() >= 500,
  lockText: "500 habitants dans ta ville" },
 aeroport: { icon: "✈️", name: "Ligne aérienne",
  baseCost: 12000000, capacity: 7000, baseFare: 42000,
  share: 0.015, staff: 160,
  unlock: () => ecoPop() >= 800 ||
   (g.world && g.world.airport && g.world.airport.level > 0),
  lockText: "800 habitants ou un aéroport déjà construit" }
};
function ecoTransportPlaces() {
 const places = [g.city.name, "Lomé"];
 if (g.population && Array.isArray(g.population.districts)) {
  for (const d of g.population.districts) places.push(d.name);
 }
 if (g.world && Array.isArray(g.world.markets)) {
  for (const m of g.world.markets.filter(x => x.open).slice(0, 6)) {
   places.push(countryName(m.code));
  }
 }
 places.push("le marché central", "la gare routière",
  "l'université", "le port", "la zone franche", "l'aéroport");
 return [...new Set(places)];
}
function ecoTransportOffers(mode) {
 const E = ecoEnsure();
 const def = ECO_TRANSPORT_MODES[mode];
 if (!def) return [];
 const rng = ecoNextRng();
 const places = ecoTransportPlaces();
 const offers = [];
 for (let i = 0; i < 3; i++) {
  for (let attempt = 0; attempt < 30; attempt++) {
   const from = ecoPick(rng, places);
   let to = ecoPick(rng, places);
   if (to === from) continue;
   const distance = mode === "aeroport" ? ecoInt(rng, 400, 4200) :
    mode === "port" ? ecoInt(rng, 120, 1800) :
    mode === "train" ? ecoInt(rng, 25, 420) :
    ecoInt(rng, 3, ecoPop() < 200 ? 12 : 38);
   const name = def.icon + " Ligne " + from + " → " + to;
   const sig = ecoHash(["transport", mode, from, to,
    distance].join("|"));
   if (E.seen.includes(sig)) continue;
   ecoRegisterSeen(sig);
   const distanceFactor = mode === "bus" || mode === "metro" ?
    0.8 + distance / 45 : 0.85 + Math.log10(distance) / 3;
   offers.push({
    id: "t" + sig, mode, icon: def.icon, name, from, to, distance,
    cost: Math.min(mode === "bus" && ecoPop() < 200 ? 235000 :
     Infinity, ecoRoundNice(def.baseCost * distanceFactor *
     ecoBetween(rng, 0.82, 1.3))),
    capacity: Math.round(def.capacity * ecoBetween(rng, 0.8, 1.35)),
    baseFare: Math.round(def.baseFare * ecoBetween(rng, 0.85, 1.2)),
    quality: ecoInt(rng, 58, 95),
    pitch: from + " → " + to + " · " + distance + " km · " +
     "fréquentation attendue selon la population (" +
     ecoNum(ecoPop()) + " habitants) et l'attractivité de " +
     g.city.name + "."
   });
   break;
  }
 }
 return offers;
}
function ecoTransportLockedText() {
 const locks = [];
 for (const def of Object.values(ECO_TRANSPORT_MODES)) {
  if (!def.unlock()) {
   locks.push(def.icon + " " + def.name + " : " + def.lockText);
  }
 }
 return locks;
}
function ecoOpenLine(offer, farePolicy) {
 const E = ecoEnsure();
 const def = ECO_TRANSPORT_MODES[offer.mode];
 const fareFactor = farePolicy === "populaire" ? 0.7 :
  farePolicy === "premium" ? 1.55 : 1;
 if (g.cash < offer.cost) {
  return { error: "Trésorerie insuffisante : " +
   money(offer.cost) + " nécessaires pour " + offer.name + "." };
 }
 if (E.transport.lines.filter(l => l.owner === "samuel").length >= 24) {
  return { error: "Ton réseau compte déjà 24 lignes. " +
   "Entretiens-le d'abord !" };
 }
 g.cash -= offer.cost;
 const line = {
  id: "l" + (g.day || 1) + "-" + ecoHash(offer.name + E.counter),
  mode: offer.mode, icon: offer.icon, name: offer.name,
  from: offer.from, to: offer.to, distance: offer.distance,
  cost: offer.cost, capacity: offer.capacity,
  baseFare: offer.baseFare,
  fare: Math.max(50, Math.round(offer.baseFare * fareFactor)),
  farePolicy: farePolicy || "equilibre",
  condition: offer.quality || 82,
  owner: "samuel", rival: "", builtDay: g.day || 1,
  staff: def.staff, riders: 0, revenue: 0, costs: 0
 };
 E.transport.lines.push(line);
 E.stats.linesOpened++;
 ecoHeadline(offer.icon + " NOUVELLE LIGNE : " + offer.name +
  " ouvre au public (tarif " + money(line.fare) + ", " +
  money(offer.cost) + " investis). Les habitants vont " +
  "l'adopter… ou pas, selon le prix et la ponctualité.",
  "positif");
 return { line, cost: offer.cost };
}
function ecoMaintainLine(id) {
 const E = ecoEnsure();
 const line = E.transport.lines.find(l => l.id === id);
 if (!line || line.owner !== "samuel") return;
 const cost = ecoRoundNice(line.cost *
  (0.035 + (100 - line.condition) / 100 * 0.1));
 if (g.cash < cost) {
  return notify("Entretien : " + money(cost) + " nécessaires.", true);
 }
 g.cash -= cost;
 line.condition = Math.min(100, line.condition + 45);
 ecoJournal("🔧 Entretien de " + line.name + " : état " +
  Math.round(line.condition) + " % pour " + money(cost) +
  ". Ponctualité retrouvée.");
 save(); render();
 notify("🔧 " + line.name + " entretenue.");
}
function ecoFareNudge(id, dir) {
 const E = ecoEnsure();
 const line = E.transport.lines.find(l => l.id === id);
 if (!line || line.owner !== "samuel") return;
 const old = line.fare;
 line.fare = clamp(Math.round(line.fare *
  (dir > 0 ? 1.12 : 0.9)), 50, line.baseFare * 4);
 ecoJournal(line.icon + " Tarif " + line.name + " : " +
  money(old) + " → " + money(line.fare) + ". " +
  (dir > 0 ? "Les voyageurs grognent, les recettes " +
   "par passager montent." :
   "Tarif plus doux : la fréquentation devrait suivre."));
 save(); render();
 notify(line.icon + " Nouveau tarif : " + money(line.fare));
}
function ecoTransportDaily(rng) {
 const E = ecoEnsure();
 const T = E.transport;
 const fx = ecoEventFx();
 const weather = E.energy.weather;
 const pop = ecoPop();
 const attract = g.population ?
  g.population.attractiveness || 40 : 40;
 const visitors = g.world && Number.isFinite(g.world.visitorCount) ?
  g.world.visitorCount : 0;
 const lawTransport = ecoLawPressure(
  ["transports", "environnement", "energie"]);
 let totalRiders = 0, totalRevenue = 0, totalCost = 0;

 for (const line of T.lines) {
  const def = ECO_TRANSPORT_MODES[line.mode];
  if (!def) continue;
  /* Fréquentation autonome : population, attractivité, tarif,
     météo, événements, concurrence, état du matériel. */
  const fareElasticity = Math.pow(line.baseFare / line.fare, 0.85);
  const tourism = (line.mode === "aeroport" || line.mode === "port") ?
   visitors * 0.012 + pop * 0.004 : visitors * 0.0015;
  const rivalShare = T.lines.filter(
   l => l.owner === "rival" && l.mode === line.mode).length;
  const competitionFactor = line.owner === "samuel" ?
   1 / (1 + rivalShare * 0.16) : 1;
  const weatherFactor = weather.rain > 0.7 ?
   (line.mode === "bus" ? 0.82 : 0.92) :
   weather.temp >= 34 ? 1.06 : 1;
  const demand = (pop * def.share + tourism) *
   (0.55 + attract / 110) * fareElasticity * weatherFactor *
   competitionFactor * (line.condition / 100) *
   (1 + fx.transport) * ecoBetween(rng, 0.82, 1.22);
  line.riders = Math.max(0, Math.min(line.capacity,
   Math.round(demand)));
  line.revenue = Math.round(line.riders * line.fare *
   (line.mode === "port" ? 0.35 : 1));
  line.costs = Math.round(line.cost * 0.00055 +
   line.staff * 320 + line.capacity / 900 * E.energy.price * 0.5 +
   lawTransport * line.capacity * 1.6);
  line.condition = clamp(line.condition -
   ecoBetween(rng, 0.05, 0.18), 5, 100);
  if (line.owner === "samuel") {
   totalRiders += line.riders;
   totalRevenue += line.revenue;
   totalCost += line.costs;
   g.cash += line.revenue - line.costs;
  } else {
   const rival = (g.world && g.world.rivals || [])
    .find(r => r.name === line.rival);
   if (rival && !rival.bankrupt) {
    rival.cash += Math.round((line.revenue - line.costs) * 0.6);
   }
  }
 }
 T.riders = totalRiders;
 T.lastRevenue = totalRevenue;
 T.lastCost = totalCost;

 /* Effets ville : attractivité (via le bonus), commerce,
    tourisme, bonheur des usagers. */
 const myLines = T.lines.filter(l => l.owner === "samuel");
 if (myLines.length) {
  g.market = clamp(g.market +
   Math.min(0.004, totalRiders / Math.max(1, pop) * 0.01),
   0.5, 1.8);
  if (g.world && Number.isFinite(g.world.visitorCount)) {
   g.world.visitorCount = Math.max(0, Math.round(
    g.world.visitorCount + totalRiders * 0.02 +
    myLines.filter(l => l.mode === "aeroport" ||
     l.mode === "port").length * 6));
  }
  const avgCondition = myLines.reduce(
   (s, l) => s + l.condition, 0) / myLines.length;
  g.happiness = clamp(g.happiness +
   (avgCondition > 70 ? 0.02 : avgCondition < 40 ? -0.05 : 0));
 }
 /* Incidents génératifs. */
 if (myLines.length && rng() < 0.07) {
  const line = ecoPick(rng, myLines);
  const incidents = [
   ["retard", "⏰ Retards en chaîne sur " + line.name +
    " : les voyageurs arrivent en retard au travail, " +
    "les réseaux sociaux s'enflamment.", 0.4, -0.8],
   ["panne", "🔧 Panne de matériel sur " + line.name +
    " : service interrompu une partie de la journée, " +
    "réparations d'urgence.", 1, -1.2],
   ["greve", "✊ Mouvement social sur " + line.name +
    " : le personnel réclame de meilleures conditions, " +
    "trafic très perturbé.", 0.8, -1],
   ["affluence", "🎉 Affluence record sur " + line.name +
    " : un événement en ville remplit les rames, " +
    "recettes exceptionnelles.", -1.4, 1],
   ["controle", "🎫 Contrôle surprise sur " + line.name +
    " : des fraudeurs verbalisés, les usagers honnêtes " +
    "applaudissent.", -0.3, 0.5]
  ];
  const [kind, text, costFactor, repDelta] =
   ecoPick(rng, incidents);
  const amount = ecoRoundNice(Math.max(8000,
   line.cost * 0.004 * Math.abs(costFactor)));
  if (costFactor > 0) g.cash -= amount;
  else g.cash += amount;
  g.reputation = clamp(g.reputation + repDelta);
  line.condition = clamp(line.condition -
   (kind === "panne" ? 7 : 2), 5, 100);
  T.incidents++;
  ecoJournal(text + " (" +
   (costFactor > 0 ? "−" : "+") + money(amount) +
   ", réputation " + (repDelta >= 0 ? "+" : "") + repDelta + ")");
  if (kind === "panne" || kind === "greve") {
   ecoHeadline(text, "negatif");
  }
 }
 ecoRivalTransportDaily(rng);
}
function ecoRivalTransportDaily(rng) {
 const E = ecoEnsure();
 const rivals = (g.world && Array.isArray(g.world.rivals)) ?
  g.world.rivals.filter(r => !r.bankrupt) : [];
 if (!rivals.length || rng() > 0.09) return;
 const rival = ecoPick(rng, rivals);
 const roll = rng();
 if (roll < 0.45 &&
     E.transport.lines.filter(l => l.owner === "rival").length < 14 &&
     E.transport.lines.length < ECO_MAX_LINES) {
  const modes = Object.keys(ECO_TRANSPORT_MODES)
   .filter(m => ECO_TRANSPORT_MODES[m].unlock());
  const mode = ecoPick(rng, modes.length ? modes : ["bus"]);
  const offers = ecoTransportOffers(mode);
  if (!offers.length) return;
  const offer = ecoPick(rng, offers);
  const def = ECO_TRANSPORT_MODES[mode];
  E.transport.lines.push({
   id: "rl" + (g.day || 1) + "-" + ecoHash(rival.name + E.counter),
   mode, icon: offer.icon, name: offer.name,
   from: offer.from, to: offer.to, distance: offer.distance,
   cost: offer.cost, capacity: offer.capacity,
   baseFare: offer.baseFare,
   fare: Math.round(offer.baseFare * ecoBetween(rng, 0.8, 1.1)),
   farePolicy: "equilibre", condition: ecoInt(rng, 60, 92),
   owner: "rival", rival: rival.name, builtDay: g.day || 1,
   staff: def.staff, riders: 0, revenue: 0, costs: 0
  });
  rival.cash -= Math.min(offer.cost * 0.35,
   Math.max(0, rival.cash) * 0.15);
  ecoJournal(def.icon + " " + rival.name + " ouvre sa ligne " +
   offer.from + " → " + offer.to +
   " : tes voyageurs ont désormais le choix, et le concurrent " +
   "le sait.");
  g.competition = clamp(g.competition + 0.015, 0.6, 2);
 } else if (roll < 0.78) {
  const rivalLines = E.transport.lines
   .filter(l => l.owner === "rival" && l.rival === rival.name);
  if (rivalLines.length) {
   const line = ecoPick(rng, rivalLines);
   line.fare = Math.max(50, Math.round(line.fare * 0.9));
   ecoJournal("💸 Guerre des tarifs : " + rival.name +
    " baisse son ticket " + line.from + " → " + line.to +
    " à " + money(line.fare) + " pour te voler des voyageurs.");
  } else {
   ecoJournal("🚌 " + rival.name + " étudie les flux de " +
    "voyageurs de " + g.city.name +
    " et prépare son entrée sur les transports.");
  }
 } else {
  const rivalLines = E.transport.lines
   .filter(l => l.owner === "rival" && l.rival === rival.name);
  if (rivalLines.length) {
   const line = ecoPick(rng, rivalLines);
   line.condition = clamp(line.condition - ecoInt(rng, 5, 15),
    5, 100);
   ecoJournal("⏰ Retards chez " + rival.name + " sur " +
    line.from + " → " + line.to +
    " : tes lignes récupèrent des voyageurs mécontents.");
  }
 }
 while (E.transport.lines.length > ECO_MAX_LINES) {
  const idx = E.transport.lines.findIndex(l => l.owner === "rival");
  if (idx < 0) break;
  E.transport.lines.splice(idx, 1);
 }
}
/* Bonus d'attractivité lu par le moteur population. */
function ecoAttractBonus() {
 if (!g || !g.eco) return 0;
 const E = g.eco;
 let bonus = 0;
 const myLines = E.transport.lines.filter(l => l.owner === "samuel");
 if (myLines.length) {
  bonus += Math.min(11, myLines.length * 1.6 +
   E.transport.riders / Math.max(1, ecoPop()) * 14);
 }
 if (E.energy.balance > 10) bonus += 4;
 else if (E.energy.balance < -Math.max(15,
   E.energy.consumption * 0.4)) bonus -= 9;
 else if (E.energy.balance < -Math.max(6,
   E.energy.consumption * 0.25)) bonus -= 4;
 if ((g.day || 1) - E.energy.lastOutageDay <= 4 &&
     E.energy.outages > 0) bonus -= 6;
 return bonus;
}

/* ---------- Vie quotidienne (Moteur du Monde) ---------- */
function ecoDaily() {
 if (!g) return;
 ecoEnsure();
 const rng = ecoNextRng();
 /* Ordre pensé : la banque cadre, l'énergie et les transports
    vivent, la bourse réagit à tout le reste. */
 ecoBankDaily(rng);
 ecoEnergyDaily(rng);
 ecoTransportDaily(rng);
 ecoBourseDaily(rng);
 ecoRivalInvestorsDaily(rng);
 /* Le régime boursier et l'inflation nourrissent le monde. */
 const E = ecoEnsure();
 if (E.regime.kind === "krach") {
  g.happiness = clamp(g.happiness - 0.04);
 } else if (E.regime.kind === "euphorie") {
  g.happiness = clamp(g.happiness + 0.03);
 }
}

/* ---------- Lois du gouvernement appliquées à ces domaines ----
   On ajoute nos domaines au générateur de lois existant :
   mêmes délais, lobbying, conformité et contestation. */
(function ecoRegisterLawDomains() {
 if (typeof PACKA_LAW_DOMAINS === "undefined") return;
 const add = (domain) => {
  if (!PACKA_LAW_DOMAINS.some(d => d.id === domain.id)) {
   PACKA_LAW_DOMAINS.push(domain);
  }
 };
 add({ id: "bourse", icon: "📈", name: "Marchés financiers",
  when: () => !!(g.eco && g.eco.stocks &&
   g.eco.stocks.some(s => s.held > 0)),
  clauses: ["taxe sur les transactions boursières",
   "transparence des participations importantes",
   "encadrement de la spéculation à court terme"],
  fx: m => ({ cashRate: 0.00006 * m }) });
 add({ id: "banque", icon: "🏦", name: "Banque et monnaie",
  when: () => !!(g.debt > 0 || (g.eco && g.eco.savings > 0) ||
   (g.nation && g.nation.founded)),
  clauses: ["plafonnement des taux de crédit",
   "réserves obligatoires des banques",
   "protection de l'épargne populaire"],
  fx: m => ({ cashRate: 0.00004 * m }) });
 add({ id: "transports", icon: "🚌", name: "Transports publics",
  when: () => !!(g.eco && g.eco.transport &&
   g.eco.transport.lines.length > 0),
  clauses: ["tarif social obligatoire",
   "normes de sécurité des voyageurs",
   "desserte des quartiers périphériques"],
  fx: m => ({ perBuilding: 0.003 * m }) });
})();

/* ---------- Missions et défis liés (moteur existant) ---------- */
const ecoPrevPackaMetricDefs =
 typeof packaMetricDefs === "function" ? packaMetricDefs : null;
if (ecoPrevPackaMetricDefs) {
 packaMetricDefs = function () {
  const defs = ecoPrevPackaMetricDefs();
  const num = n => Math.round(n).toLocaleString("fr-FR");
  defs.ecoPortfolio = {
   domain: "finance", page: "economie",
   label: "Valeur de ton portefeuille boursier",
   get: () => ecoPortfolioValue(), fmt: money,
   inc: (d, rng) => Math.max(20000,
    ecoPortfolioValue() * 0.35 + 30000) *
    packaBetween(rng, 0.8, 1.8) * Math.sqrt(d) };
  defs.ecoSavings = {
   domain: "finance", page: "economie",
   label: "Ton épargne rémunérée",
   get: () => ecoEnsure().savings, fmt: money,
   inc: (d, rng) => packaWealthUnit() *
    packaBetween(rng, 0.7, 2) * d };
  defs.ecoEnergy = {
   domain: "ville", page: "economie",
   label: "Production électrique quotidienne (unités)",
   get: () => Math.round(ecoEnsure().energy.production),
   fmt: n => num(n) + " unités",
   inc: (d, rng) => packaInt(rng, 8, 30) * d };
  defs.ecoRiders = {
   domain: "ville", page: "economie",
   label: "Voyageurs quotidiens de tes lignes",
   get: () => ecoEnsure().transport.riders,
   fmt: n => num(n) + " voyageurs/jour",
   inc: (d, rng) => Math.max(12,
    ecoEnsure().transport.riders * 0.3) *
    packaBetween(rng, 0.8, 1.8) * Math.sqrt(d),
   ok: () => ecoEnsure().transport.lines
    .some(l => l.owner === "samuel") };
  return defs;
 };
}
const ecoPrevPackaCauses =
 typeof packaCauses === "function" ? packaCauses : null;
if (ecoPrevPackaCauses) {
 packaCauses = function () {
  const causes = ecoPrevPackaCauses();
  const E = ecoEnsure();
  if (E.regime.kind === "krach") {
   causes.push({ id: "krach-bourse",
    text: "le krach boursier secoue toutes les fortunes",
    weight: 3, domains: ["finance", "business"] });
  }
  if (E.regime.kind === "euphorie") {
   causes.push({ id: "euphorie-bourse",
    text: "l'euphorie boursière rend tout le monde optimiste",
    weight: 2, domains: ["finance", "business"] });
  }
  if (E.energy.balance < 0) {
   causes.push({ id: "deficit-energie",
    text: "ta production électrique ne couvre pas la " +
     "consommation de " + g.city.name,
    weight: 3, domains: ["ville", "finance"] });
  }
  if (E.bank.inflation > 6) {
   causes.push({ id: "inflation-forte",
    text: "l'inflation à " + E.bank.inflation.toFixed(1) +
     " % grignote le pouvoir d'achat",
    weight: 3, domains: ["finance", "ville"] });
  }
  if (E.transport.riders > 60) {
   causes.push({ id: "transports-pleins",
    text: "tes lignes de transport transportent déjà " +
     ecoNum(E.transport.riders) + " voyageurs par jour",
    weight: 2, domains: ["ville"] });
  }
  return causes;
 };
}
const ecoPrevPackaLockedDomains =
 typeof packaLockedDomains === "function" ?
  packaLockedDomains : null;
if (ecoPrevPackaLockedDomains) {
 packaLockedDomains = function () {
  const locks = ecoPrevPackaLockedDomains();
  if (!ecoEnsure().bank.own) {
   locks.push("🏦 Missions monnaie : fonde ta nation puis crée " +
    "ta monnaie");
  }
  if (!ecoEnsure().ipoDone) {
   locks.push("🔔 Missions cotation : introduis ton entreprise " +
    "en bourse après tes premiers revenus");
  }
  return locks;
 };
}

/* ---------- Interface contextuelle et désaturée ---------- */
function ecoInjectCss() {
 if (ecoCssDone) return;
 ecoCssDone = true;
 const style = document.createElement("style");
 style.id = "ecoCss";
 style.textContent = `
  .eco-card{border-color:#2b6b5c!important;
   background:linear-gradient(160deg,#10263d,#0d1d30)}
  .eco-meta{display:flex;gap:6px;flex-wrap:wrap;margin:7px 0}
  .eco-pill{padding:3px 9px;border-radius:999px;font-size:11px;
   background:#13233c;border:1px solid #29435f;color:#d8e7fa}
  .eco-pill.hot{background:#3a2a16;border-color:#8a6425;color:#ffd98a}
  .eco-pill.bad{background:#3a1a22;border-color:#7a3444;color:#ffb3bc}
  .eco-pill.good{background:#12332b;border-color:#2b6b5c;color:#9ff0d4}
  .eco-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:9px}
  .eco-actions button{min-height:44px}
  .eco-stock{display:flex;justify-content:space-between;gap:10px;
   align-items:center;padding:11px 0;border-bottom:1px solid var(--line)}
  .eco-stock:last-child{border-bottom:none}
  .eco-stock-main{min-width:0;flex:1}
  .eco-stock-btns{display:flex;gap:6px;flex:0 0 auto}
  .eco-stock-btns button{min-height:44px;padding:8px 11px}
  .eco-spark{display:block;margin-top:4px}
 `;
 document.head.appendChild(style);
}
function ecoSpark(history, up) {
 if (!history || history.length < 2) return "";
 const min = Math.min(...history), max = Math.max(...history);
 const span = Math.max(0.01, max - min);
 const points = history.map((v, i) =>
  (i / (history.length - 1) * 110).toFixed(1) + "," +
  (26 - (v - min) / span * 22).toFixed(1)).join(" ");
 return `<svg class="eco-spark" width="112" height="28"
  viewBox="0 0 112 28" aria-hidden="true"><polyline
  points="${points}" fill="none" stroke="${up ? "#34deb0" : "#ff7c8b"}"
  stroke-width="2" stroke-linejoin="round"/></svg>`;
}
function ecoStockRow(stock) {
 const change = stock.prev ?
  (stock.price - stock.prev) / stock.prev * 100 : 0;
 const stake = stock.held / stock.sharesOut * 100;
 const gain = stock.held ?
  Math.round((stock.price - stock.avgCost) * stock.held) : 0;
 return `<div class="eco-stock">
  <div class="eco-stock-main">
   <b>${esc(stock.icon || "📈")} ${esc(stock.name)}</b>
   <span class="tag">${esc(stock.ticker)}</span>
   <small class="muted"> ${esc(stock.sectorName || stock.sector)}</small>
   <br><b>${ecoFmtPrice(stock.price)}</b>
   <span class="${change >= 0 ? "green" : "red"}">
    ${change >= 0 ? "▲" : "▼"} ${ecoPct(change, 2)}</span>
   <small class="muted"> · dividende ~${String(stock.divYield)
    .replace(".", ",")} %/an</small>
   ${stock.held ? `<br><small>Tu détiens <b>${stock.held}</b>
    action(s) (${stake.toFixed(1)} % du capital) · valeur
    ${money(stock.held * stock.price)} · plus/moins-value
    <b class="${gain >= 0 ? "green" : "red"}">${money(gain)}</b>
    </small>` : ""}
   ${ecoSpark(stock.history, change >= 0)}
  </div>
  <div class="eco-stock-btns">
   <button onclick="ecoTrade('${stock.id}',1,ecoTradeQty)"
    title="Acheter ${ecoTradeQty} actions">+${ecoTradeQty}</button>
   <button class="secondary"
    onclick="ecoTrade('${stock.id}',-1,ecoTradeQty)"
    ${stock.held >= ecoTradeQty ? "" : "disabled"}
    title="Vendre ${ecoTradeQty} actions">−${ecoTradeQty}</button>
  </div>
 </div>`;
}
function ecoBourseCard() {
 const E = ecoEnsure();
 ecoInjectCss();
 const listed = E.stocks.filter(s => !s.delisted);
 const held = listed.filter(s => s.held > 0);
 const movers = [...listed].sort((a, b) =>
  Math.abs((b.price - b.prev) / b.prev) -
  Math.abs((a.price - a.prev) / a.prev));
 const shown = [];
 for (const s of held.concat(movers)) {
  if (!shown.includes(s) && shown.length < 7) shown.push(s);
 }
 const rest = listed.filter(s => !shown.includes(s));
 const indexChange = E.index.prev ?
  (E.index.value - E.index.prev) / E.index.prev * 100 : 0;
 const regimeLabel = { calme: "➖ Marché calme",
  krach: "📉 KRACH en cours", euphorie: "🚀 Euphorie",
  reprise: "🌤️ Reprise après krach" }[E.regime.kind];
 return `<div class="card eco-card" style="margin-top:15px">
  <h3>📈 Bourse — cours en direct</h3>
  <p class="muted">Les cours vivent chaque jour : résultats des
  entreprises, événements mondiaux, lois, médias et taux de la
  banque centrale les font bouger. Jamais figés, jamais les mêmes.
  Premiers achats dès quelques milliers de francs (+10 actions).</p>
  <div class="grid">
   ${block("Indice de la place", ecoNum(E.index.value) + " pts",
     ecoPct(indexChange, 2) + " aujourd'hui",
     indexChange >= 0 ? "green" : "red")}
   ${block("Ambiance", regimeLabel,
     E.regime.kind === "calme" ? "Ni panique, ni folie" :
      "Jusqu'au jour " + E.regime.until, "gold")}
   ${block("Ton portefeuille", money(ecoPortfolioValue()),
     held.length + " ligne(s) détenue(s)", "blue")}
   ${block("Patrimoine total", money(ecoPatrimoine()),
     "Trésorerie + personnel + épargne + actions + actifs",
     "green")}
  </div>
  ${ecoSpark(E.index.history, indexChange >= 0)}
  ${E.ipoDone ? `<p>🏢 <b>${esc(g.company)}</b> est cotée :
   tes concurrents peuvent acheter tes actions, et toi les leurs.</p>` :
   ecoIpoEligible() ? `<div class="notice">🔔 Ton entreprise peut
    entrer en bourse dès maintenant : levée de fonds immédiate,
    puis ton cours vivra au rythme de tes résultats.
    <div class="eco-actions">
     <button onclick="ecoIpo()">🔔 Introduire ${esc(g.company)}
      en bourse</button></div></div>` :
   `<p class="muted">🔒 Cotation de ${esc(g.company)} : atteins
    ${money(ECO_IPO_REVENUE)} de chiffre d'affaires cumulé
    (actuellement ${money(g.totalRevenue)}) pour entrer en bourse.
    En attendant, investis dans les concurrents et les
    entreprises du marché.</p>`}
  <div class="eco-actions" role="group"
   aria-label="Quantité par ordre">
   <small class="muted" style="align-self:center">
    Quantité par ordre :</small>
   ${[10, 100, 1000].map(q => `<button
     class="${q === ecoTradeQty ? "" : "secondary"}"
     onclick="ecoSetTradeQty(${q})">${q}</button>`).join("")}
  </div>
  <h3 style="margin-top:12px">Tes positions et plus fortes variations</h3>
  ${shown.map(ecoStockRow).join("")}
  ${rest.length ? `<details class="desat-fold" style="margin-top:10px">
   <summary>📋 Toutes les valeurs cotées (${listed.length})</summary>
   <div class="desat-fold-body">${rest.map(ecoStockRow).join("")}
   </div></details>` : ""}
  <p class="muted" style="margin-top:10px">Dividendes versés tous
  les 30 jours selon la santé de chaque entreprise · frais de
  transaction 0,5 %${ecoLawPressure(["bourse"]) > 0 ?
   " + taxe boursière en vigueur" : ""} · plus/moins-values
  réalisées : ${money(E.tradeStats.realized)} · dividendes reçus :
  ${money(E.tradeStats.dividends)}.</p>
 </div>`;
}
function ecoBankCard() {
 const E = ecoEnsure();
 ecoInjectCss();
 const B = E.bank;
 const nationFounded = !!(g.nation && g.nation.founded);
 const pending = B.pending;
 return `<div class="card eco-card" style="margin-top:15px">
  <h3>🏦 ${esc(ecoBankName())}${B.own ?
   " · monnaie : <b>" + esc(B.own.name) + "</b> (" +
   esc(B.own.symbol) + ")" : ""}</h3>
  <p class="muted">${B.own ?
   "Ta monnaie vit : crédibilité, taux de change, inflation et " +
   "décisions du gouverneur — que tu peux approuver, refuser " +
   "ou ajuster quand tu es président." :
   nationFounded ?
   "Ta nation existe : crée ta propre monnaie par l'assistant " +
   "guidé, une question à la fois. En attendant, la banque " +
   "centrale hôte fixe les taux qui influencent ton crédit " +
   "et ton épargne." :
   "Sans nation, c'est la banque centrale du pays hôte qui " +
   "décide des taux — et ses décisions influencent déjà ton " +
   "crédit, ton épargne, les prix et les salaires. Fonde ta " +
   "nation pour créer ta propre monnaie."}</p>
  <div class="grid">
   ${block("Taux directeur",
     ecoRate().toFixed(2).replace(".", ",") + " %",
     B.own ? "Politique " + B.own.policy :
      "Décidé par la banque hôte", "gold")}
   ${block("Inflation",
     B.inflation.toFixed(1).replace(".", ",") + " %",
     "Cible " + ecoInflationTarget() + " % · prix ×" +
     B.priceIndex.toFixed(2).replace(".", ","),
     B.inflation > 6 ? "red" : "green")}
   ${block("Crédit", ecoCreditRate().toFixed(1)
     .replace(".", ",") + " %",
     "Plafond actuel : " + money(creditLimit()), "blue")}
   ${block("Épargne", money(E.savings),
     "Rémunérée à " + ecoSavingsRate().toFixed(1)
      .replace(".", ",") + " %/an", "green")}
   ${B.own ? block("Change",
     "1 " + esc(B.own.symbol) + " = " +
     B.own.exchange.toFixed(2).replace(".", ",") + " F",
     "Crédibilité " + Math.round(B.own.credibility) + "/100",
     "gold") : ""}
   ${block("Salaires", "×" + B.wageIndex.toFixed(2)
     .replace(".", ","),
     "Indexation partielle sur l'inflation", "blue")}
  </div>
  ${pending ? `<div class="notice">🏦 <b>Décision en attente :</b>
   le gouverneur propose un taux à
   ${pending.newRate.toFixed(2).replace(".", ",")} %
   (actuellement ${pending.oldRate.toFixed(2).replace(".", ",")} %)
   parce que ${esc(pending.reason)}. Réponds avant le jour
   ${pending.expiresDay}, sinon il appliquera seul.
   <div class="eco-actions">
    <button onclick="ecoBankDecisionAction('approve')">
     ✅ Approuver</button>
    <button class="secondary"
     onclick="ecoBankDecisionAction('down')">−0,25 pt</button>
    <button class="secondary"
     onclick="ecoBankDecisionAction('up')">+0,25 pt</button>
    <button class="danger"
     onclick="ecoBankDecisionAction('refuse')">🚫 Refuser</button>
   </div></div>` : ""}
  <div class="eco-actions">
   ${nationFounded && !B.own ? `<button
     onclick="ecoWizard('ecoCurrency')">
     🪙 Créer ma monnaie — assistant guidé</button>` : ""}
   ${!nationFounded ? `<button class="secondary" disabled>
     🔒 Créer ma monnaie : fonde d'abord ta nation</button>` : ""}
   ${B.own && g.nation.president ? `
    <button class="secondary" onclick="ecoRateNudge(-0.25)">
     📉 Baisser le taux de 0,25 pt</button>
    <button class="secondary" onclick="ecoRateNudge(0.25)">
     📈 Relever le taux de 0,25 pt</button>` : ""}
   <button class="secondary" onclick="ecoLobbyBank()">
    🤝 Plaider pour des taux plus doux</button>
   <button class="secondary" onclick="ecoSavingsMove(1)">
    🐖 Épargner 10 % de la trésorerie</button>
   <button class="secondary" onclick="ecoSavingsMove(-1)"
    ${E.savings > 0 ? "" : "disabled"}>
    🐖 Retirer 25 % de l'épargne</button>
  </div>
  ${B.decisions.length ? `<details class="desat-fold"
   style="margin-top:12px">
   <summary>📜 Décisions de la banque centrale
    (${B.decisions.length})</summary>
   <div class="desat-fold-body">
   ${B.decisions.slice(0, 8).map(d => `<div class="item">
    <small class="blue">JOUR ${d.day}</small>
    <div>${esc(d.text)}</div></div>`).join("")}
   </div></details>` : ""}
 </div>`;
}
function ecoEnergyCard() {
 const E = ecoEnsure();
 ecoInjectCss();
 const EN = E.energy;
 const mine = EN.plants.filter(p => p.owner === "samuel");
 const rivals = EN.plants.filter(p => p.owner === "rival");
 const locks = ecoEnergyLockedText();
 const w = EN.weather;
 return `<div class="card eco-card" style="margin-top:15px">
  <h3>⚡ Énergie de ${esc(g.city.name)}</h3>
  <p class="muted">Production et consommation vivent chaque jour
  avec la météo et les saisons. Surplus vendu au réseau, déficit
  acheté au prix fort, pannes si tu négliges l'entretien.
  Premier petit parc solaire abordable dès le début.</p>
  <div class="eco-meta">
   <span class="eco-pill">🌤️ ${esc(w.season)} · ${esc(w.label)} ·
    ${w.temp} °C</span>
   <span class="eco-pill">☀️ Soleil ${Math.round(w.sun * 100)} %</span>
   <span class="eco-pill">🌬️ Vent ${Math.round(w.wind * 100)} %</span>
   <span class="eco-pill">🌧️ Pluie ${Math.round(w.rain * 100)} %</span>
  </div>
  <div class="grid">
   ${block("Production", ecoNum(EN.production) + " unités",
     mine.length + " centrale(s) à toi", "green")}
   ${block("Consommation", ecoNum(EN.consumption) + " unités",
     "Ville, habitants, IA, usines, transports", "blue")}
   ${block("Solde", (EN.balance >= 0 ? "+" : "−") +
     ecoNum(Math.abs(EN.balance)) + " unités",
     EN.balance >= 0 ? "Surplus vendu au réseau" :
      "Déficit acheté au réseau",
     EN.balance >= 0 ? "green" : "red")}
   ${block("Prix de l'électricité", EN.price + " F/unité",
     "Hier : +" + money(EN.lastRevenue) + " vendu · −" +
     money(EN.lastCost) + " de coûts", "gold")}
  </div>
  ${EN.balance < 0 ? `<div class="notice">⚡ Déficit électrique :
   tu achètes ${ecoNum(-EN.balance)} unités par jour au réseau.
   Construis une centrale ou réduis la consommation, sinon les
   pannes menacent.</div>` : ""}
  <div class="eco-actions">
   <button onclick="ecoWizard('ecoEnergy')">
    ⚡ Construire une centrale — assistant guidé</button>
  </div>
  ${locks.length ? `<p class="muted" style="margin-top:10px">
   🔒 À débloquer :<br>${locks.map(esc).join("<br>")}</p>` : ""}
  ${mine.length ? `<h3 style="margin-top:12px">Tes centrales</h3>` +
   mine.slice(0, 8).map(p => `<div class="item">
    <b>${esc(p.icon)} ${esc(p.name)}</b>
    <small class="muted">· ${esc(p.source)} · ${p.capacity}
     unités · produit ${ecoNum(p.production)}/jour · état
     ${Math.round(p.condition)} %</small>
    ${bar("État de la centrale", p.condition)}
    <div class="eco-actions">
     <button class="secondary" onclick="ecoMaintainPlant('${p.id}')"
      ${p.condition >= 92 ? "disabled" : ""}>
      🔧 Entretenir</button>
    </div></div>`).join("") +
   (mine.length > 8 ? `<p class="muted">… et ${mine.length - 8}
    autre(s) centrale(s).</p>` : "") :
   `<p class="muted" style="margin-top:10px">Aucune centrale à toi
    pour l'instant : le réseau du pays hôte alimente ta ville,
    au prix du marché.</p>`}
  ${rivals.length ? `<details class="desat-fold"
   style="margin-top:12px">
   <summary>⚔️ Centrales des concurrents (${rivals.length})</summary>
   <div class="desat-fold-body">
   ${rivals.slice(0, 8).map(p => `<div class="item">
    <b>${esc(p.icon)} ${esc(p.name)}</b>
    <small class="muted">· à ${esc(p.rival)} · ${p.capacity}
     unités · produit ${ecoNum(p.production)}/jour</small>
    </div>`).join("")}
   <p class="muted">Leurs centrales font baisser le prix du
   réseau… et te prennent des clients.</p>
   </div></details>` : ""}
 </div>`;
}
function ecoTransportCard() {
 const E = ecoEnsure();
 ecoInjectCss();
 const T = E.transport;
 const mine = T.lines.filter(l => l.owner === "samuel");
 const rivals = T.lines.filter(l => l.owner === "rival");
 const locks = ecoTransportLockedText();
 return `<div class="card eco-card" style="margin-top:15px">
  <h3>🚌 Transports de ${esc(g.city.name)}</h3>
  <p class="muted">Des lignes générées selon ta ville et sa
  population. La fréquentation vit toute seule : tarif, météo,
  attractivité, incidents et concurrents la font bouger.
  Première ligne de bus abordable dès le début.</p>
  <div class="grid">
   ${block("Voyageurs", ecoNum(T.riders) + "/jour",
     mine.length + " ligne(s) à toi", "green")}
   ${block("Recettes", money(T.lastRevenue),
     "Hier, toutes tes lignes", "blue")}
   ${block("Coûts", money(T.lastCost),
     "Personnel, énergie, entretien, lois", "gold")}
   ${block("Résultat", money(T.lastRevenue - T.lastCost),
     T.incidents + " incident(s) vécu(s)",
     T.lastRevenue - T.lastCost >= 0 ? "green" : "red")}
  </div>
  <div class="eco-actions">
   <button onclick="ecoWizard('ecoTransport')">
    🚌 Ouvrir une ligne — assistant guidé</button>
  </div>
  ${locks.length ? `<p class="muted" style="margin-top:10px">
   🔒 À débloquer :<br>${locks.map(esc).join("<br>")}</p>` : ""}
  ${mine.length ? `<h3 style="margin-top:12px">Tes lignes</h3>` +
   mine.slice(0, 8).map(l => `<div class="item">
    <b>${esc(l.name)}</b>
    <small class="muted">· ${l.distance} km · tarif
     ${money(l.fare)} · ${ecoNum(l.riders)} voyageurs/jour ·
     recettes ${money(l.revenue)} · coûts ${money(l.costs)} ·
     état ${Math.round(l.condition)} %</small>
    ${bar("État du matériel", l.condition)}
    <div class="eco-actions">
     <button class="secondary" onclick="ecoFareNudge('${l.id}',-1)">
      🎫 Tarif −10 %</button>
     <button class="secondary" onclick="ecoFareNudge('${l.id}',1)">
      🎫 Tarif +12 %</button>
     <button class="secondary" onclick="ecoMaintainLine('${l.id}')"
      ${l.condition >= 92 ? "disabled" : ""}>
      🔧 Entretenir</button>
    </div></div>`).join("") +
   (mine.length > 8 ? `<p class="muted">… et ${mine.length - 8}
    autre(s) ligne(s).</p>` : "") :
   `<p class="muted" style="margin-top:10px">Aucune ligne à toi
    pour l'instant : les habitants se débrouillent, et les
    concurrents transporteurs rôdent.</p>`}
  ${rivals.length ? `<details class="desat-fold"
   style="margin-top:12px">
   <summary>⚔️ Lignes des concurrents (${rivals.length})</summary>
   <div class="desat-fold-body">
   ${rivals.slice(0, 8).map(l => `<div class="item">
    <b>${esc(l.name)}</b>
    <small class="muted">· à ${esc(l.rival)} · tarif
     ${money(l.fare)} · ${ecoNum(l.riders)} voyageurs/jour</small>
    </div>`).join("")}
   <p class="muted">Guerre des tarifs et nouvelles lignes :
   ils ne te laisseront pas le monopole.</p>
   </div></details>` : ""}
 </div>`;
}
function ecoJournalCard() {
 const E = ecoEnsure();
 return `<div class="card eco-card" style="margin-top:15px">
  <h3>📖 Journal de l'économie</h3>
  ${E.journal.slice(0, 14).map(x => `<div class="item">
   <small class="blue">JOUR ${x.day}</small>
   <div>${esc(x.text)}</div></div>`).join("") ||
   "<p class='muted'>L'économie commence à vivre…</p>"}
 </div>`;
}
function ecoView() {
 const E = ecoEnsure();
 ecoInjectCss();
 const indexChange = E.index.prev ?
  (E.index.value - E.index.prev) / E.index.prev * 100 : 0;
 return `
 <div class="hero">
  <span class="tag">📈 ÉCONOMIE VIVANTE · BOURSE · BANQUE ·
   ÉNERGIE · TRANSPORTS</span>
  <h1 style="margin-top:10px">Ton économie respire toute seule</h1>
  <p>Chaque jour, les cours bougent, la banque centrale décide,
  les centrales produisent selon la météo et les voyageurs
  remplissent tes lignes. Tes décisions orientent le système,
  mais il vit sans attendre tes clics.</p>
  <div class="eco-meta">
   <span class="eco-pill">📈 Indice ${ecoNum(E.index.value)}
    (${ecoPct(indexChange, 2)})</span>
   <span class="eco-pill">🏦 Taux ${ecoRate().toFixed(2)
    .replace(".", ",")} % · inflation
    ${E.bank.inflation.toFixed(1).replace(".", ",")} %</span>
   <span class="eco-pill">⚡ ${E.energy.price} F/unité ·
    solde ${E.energy.balance >= 0 ? "+" : "−"}${ecoNum(
    Math.abs(E.energy.balance))}</span>
   <span class="eco-pill">🚌 ${ecoNum(E.transport.riders)}
    voyageurs/jour</span>
   <span class="eco-pill good">💰 Patrimoine
    ${money(ecoPatrimoine())}</span>
  </div>
 </div>
 <details class="desat-fold" style="margin-top:15px" open>
  <summary>📈 Bourse en direct</summary>
  <div class="desat-fold-body">${ecoBourseCard()}</div>
 </details>
 <details class="desat-fold">
  <summary>🏦 Banque centrale et monnaie</summary>
  <div class="desat-fold-body">${ecoBankCard()}</div>
 </details>
 <details class="desat-fold">
  <summary>⚡ Énergie</summary>
  <div class="desat-fold-body">${ecoEnergyCard()}</div>
 </details>
 <details class="desat-fold">
  <summary>🚌 Transports</summary>
  <div class="desat-fold-body">${ecoTransportCard()}</div>
 </details>
 <details class="desat-fold">
  <summary>📖 Journal de l'économie</summary>
  <div class="desat-fold-body">${ecoJournalCard()}</div>
 </details>`;
}

/* ---------- Assistants guidés, une étape à la fois ---------- */
function ecoWizard(kind) {
 if (!g) return;
 ecoEnsure();
 if (kind === "ecoCurrency") {
  if (!g.nation.founded) {
   return notify("🔒 Crée d'abord ta nation : la monnaie " +
    "vient après, comme dans la vraie vie.", true);
  }
  if (ecoEnsure().bank.own) {
   return notify("Ta monnaie existe déjà : " +
    ecoEnsure().bank.own.name + ".", true);
  }
 }
 reaWizardStart(kind);
}
const ecoPrevWizardStart = reaWizardStart;
const ecoPrevWizardSteps = reaWizardSteps;
const ecoPrevWizardFinish = reaWizardFinish;
const ecoPrevWizardRender = reaWizardRender;

reaWizardStart = function (kind) {
 if (kind === "ecoEnergy") {
  ecoWizardEnergyOffers = ecoEnergyOffers();
 }
 if (kind === "ecoTransport") {
  ecoWizardTransportOffers = {};
 }
 ecoPrevWizardStart(kind);
};
reaWizardSteps = function (kind) {
 if (kind === "ecoCurrency") {
  return [
   { key: "name", title: "Comment s'appelle ta monnaie ?",
    type: "text", placeholder: "Ex : le Novar, le Sika d'or…",
    validate: v => v.trim().length >= 2 ? null :
     "Donne un nom d'au moins 2 lettres." },
   { key: "symbol", title: "Quel symbole pour ta monnaie ?",
    type: "text", placeholder: "Ex : Nv, §, ¤… (4 caractères max)",
    validate: v => {
     const s = v.trim();
     return s.length >= 1 && s.length <= 4 &&
      !/[<>&"']/.test(s) ? null :
      "Symbole de 1 à 4 caractères, sans caractères spéciaux.";
    } },
   { key: "policy",
    title: "Quelle politique pour ta banque centrale ?",
    type: "choice", choices: [
     ["prudente", "🛡️ Prudente : inflation cible 2 %, monnaie " +
      "solide, crédit plus cher mais stable"],
     ["equilibree", "⚖️ Équilibrée : inflation cible 3 %, " +
      "le juste milieu croissance / stabilité"],
     ["expansionniste", "🚀 Expansionniste : inflation cible " +
      "5 %, crédit facile et croissance, monnaie plus fragile"]] },
   { key: "rate", title: "Taux directeur de départ ?",
    type: "choice", choices: [
     ["3", "📉 3 % : crédit bon marché, économie stimulée"],
     ["5", "⚖️ 5 % : neutre, proche de la banque hôte"],
     ["7", "📈 7 % : monnaie défendue, épargne récompensée"],
     ["9", "🛡️ 9 % : très prudent, inflation écrasée"]] },
   { key: "recap", title: "Récapitulatif", type: "recap",
    recap: d => "🪙 <b>" + esc(d.name) + "</b> (" + esc(d.symbol) +
     ")<br>🏦 Banque centrale de " + esc(g.nation.name) +
     "<br>Politique : <b>" + esc(d.policy) + "</b> · taux de " +
     "départ : <b>" + esc(d.rate) + " %</b><br>" +
     "💰 Coût de création (billets, réserves, système) : <b>" +
     money(ECO_CURRENCY_COST) + "</b>, prélevé sur le Trésor " +
     "public (" + money(g.nation.cash) + ") puis ta trésorerie " +
     "si besoin.<br>Ensuite, le gouverneur proposera les " +
     "décisions de taux : à toi d'approuver, refuser ou ajuster." }
  ];
 }
 if (kind === "ecoEnergy") {
  const offers = ecoWizardEnergyOffers.length ?
   ecoWizardEnergyOffers : ecoEnergyOffers();
  ecoWizardEnergyOffers = offers;
  const selected = () => offers.find(
   o => o.id === (reaWizard && reaWizard.data.offerId));
  const sizeLabel = (size, units) => {
   const offer = selected();
   return offer ? money(ecoRoundNice(offer.costPerUnit * units)) :
    "selon la source choisie";
  };
  return [
   { key: "offerId",
    title: "Quelle source d'énergie veux-tu construire ? " +
     "(options générées pour ta ville du moment)",
    type: "choice",
    choices: offers.map(o => [o.id,
     o.icon + " " + o.name + " — " + o.source + ", " + o.site +
     " · petit modèle dès " +
     money(ecoRoundNice(o.costPerUnit * 14))]) },
   { key: "size", title: "Quelle taille pour cette centrale ?",
    type: "choice", choices: [
     ["petit", "🌱 Petit : 14 unités de puissance — " +
      sizeLabel("petit", 14) + " (idéal pour commencer)"],
     ["moyen", "🏭 Moyen : 45 unités — " + sizeLabel("moyen", 45)],
     ["grand", "⚡ Grand : 130 unités — " + sizeLabel("grand", 130) +
      " (économies d'échelle)"]] },
   { key: "recap", title: "Récapitulatif", type: "recap",
    recap: d => {
     const offer = offers.find(o => o.id === d.offerId);
     if (!offer) return "Choisis d'abord une source.";
     const units = { petit: 14, moyen: 45, grand: 130 }[d.size];
     const cost = ecoRoundNice(offer.costPerUnit * units *
      (d.size === "grand" ? 0.92 : d.size === "moyen" ? 0.97 : 1));
     return offer.icon + " <b>" + esc(offer.name) + "</b><br>" +
      esc(offer.source) + " · " + esc(offer.site) + "<br>" +
      "Puissance : <b>" + units + " unités</b> · production " +
      "selon la météo et les saisons<br>💰 Coût total : <b>" +
      money(cost) + "</b><br>Trésorerie après : " +
      money(g.cash - cost) + "<br>Surplus vendu au réseau, " +
      "entretien à prévoir pour éviter les pannes.";
    } }
  ];
 }
 if (kind === "ecoTransport") {
  const modes = Object.entries(ECO_TRANSPORT_MODES)
   .filter(([, def]) => def.unlock());
  const selectedMode = reaWizard && reaWizard.data.mode;
  let offers = [];
  if (selectedMode) {
   if (!ecoWizardTransportOffers[selectedMode]) {
    ecoWizardTransportOffers[selectedMode] =
     ecoTransportOffers(selectedMode);
   }
   offers = ecoWizardTransportOffers[selectedMode];
  }
  return [
   { key: "mode", title: "Quel moyen de transport ? " +
     "(les autres se débloquent avec ta population)",
    type: "choice",
    choices: modes.map(([key, def]) => [key,
     def.icon + " " + def.name + " — investissement dès " +
     money(ecoRoundNice(def.baseCost * 0.82)) +
     ", tarif de base " + money(def.baseFare)]) },
   { key: "offerId",
    title: "Quelle ligne veux-tu ouvrir ? " +
     "(générées selon ta ville du moment)",
    type: "choice",
    choices: offers.map(o => [o.id,
     o.icon + " " + o.from + " → " + o.to + " · " + o.distance +
     " km · " + money(o.cost) + " · capacité " +
     ecoNum(o.capacity) + " voyageurs/jour"]) },
   { key: "farePolicy", title: "Quelle politique tarifaire ?",
    type: "choice", choices: [
     ["populaire", "🎫 Populaire : tarif −30 %, foule de " +
      "voyageurs, marges fines, habitants contents"],
     ["equilibre", "⚖️ Équilibrée : tarif de base, le juste milieu"],
     ["premium", "💎 Premium : tarif +55 %, moins de monde, " +
      "plus de recettes par voyageur"]] },
   { key: "recap", title: "Récapitulatif", type: "recap",
    recap: d => {
     const list = ecoWizardTransportOffers[d.mode] || [];
     const offer = list.find(o => o.id === d.offerId);
     if (!offer) return "Choisis d'abord une ligne.";
     const factor = d.farePolicy === "populaire" ? 0.7 :
      d.farePolicy === "premium" ? 1.55 : 1;
     return offer.icon + " <b>" + esc(offer.name) + "</b><br>" +
      esc(offer.pitch) + "<br>Tarif : <b>" +
      money(Math.round(offer.baseFare * factor)) +
      "</b> · capacité " + ecoNum(offer.capacity) +
      " voyageurs/jour<br>💰 Investissement : <b>" +
      money(offer.cost) + "</b><br>Trésorerie après : " +
      money(g.cash - offer.cost) + "<br>La fréquentation " +
      "vivra toute seule : population, météo, incidents, " +
      "concurrence.";
    } }
  ];
 }
 return ecoPrevWizardSteps(kind);
};
reaWizardFinish = function () {
 if (!reaWizard) return;
 const kind = reaWizard.kind;
 const d = reaWizard.data;
 if (kind === "ecoCurrency") {
  const E = ecoEnsure();
  if (!g.nation.founded) {
   return reaWizardError("Fonde d'abord ta nation.");
  }
  if (E.bank.own) return reaWizardError("Ta monnaie existe déjà.");
  if (g.nation.cash + g.cash < ECO_CURRENCY_COST) {
   return reaWizardError("Il faut " + money(ECO_CURRENCY_COST) +
    " entre le Trésor public et ta trésorerie.");
  }
  const fromNation = Math.min(g.nation.cash, ECO_CURRENCY_COST);
  g.nation.cash -= fromNation;
  g.cash -= ECO_CURRENCY_COST - fromNation;
  E.bank.own = {
   name: String(d.name).trim().slice(0, 40),
   symbol: String(d.symbol).trim().slice(0, 4),
   policy: d.policy,
   rate: clamp(Number(d.rate) || 5, 0.5, 18),
   credibility: 55, exchange: 1,
   createdDay: g.day || 1
  };
  E.bank.lastDecisionDay = g.day || 1;
  g.reputation = clamp(g.reputation + 4);
  if (g.nation.president) {
   g.nation.popularity = clamp(g.nation.popularity + 3);
  }
  ecoHeadline("🪙 NAISSANCE D'UNE MONNAIE : " + g.nation.name +
   " lance le « " + E.bank.own.name + " » (" + E.bank.own.symbol +
   "), politique " + E.bank.own.policy + ", taux directeur " +
   E.bank.own.rate + " %. La banque centrale de " +
   g.nation.name + " ouvre ses portes !", "positif");
  reaWizardClose();
  save(); render();
  notify("🪙 Ta monnaie est née : " + E.bank.own.name + " (" +
   E.bank.own.symbol + ") !");
  return;
 }
 if (kind === "ecoEnergy") {
  const offer = ecoWizardEnergyOffers.find(o => o.id === d.offerId);
  if (!offer) return reaWizardError("Choisis une source d'énergie.");
  const result = ecoBuildPlant(offer, d.size);
  if (result.error) return reaWizardError(result.error);
  reaWizardClose();
  save(); render();
  notify(offer.icon + " " + offer.name + " entre en service !");
  return;
 }
 if (kind === "ecoTransport") {
  const offers = ecoWizardTransportOffers[d.mode] || [];
  const offer = offers.find(o => o.id === d.offerId);
  if (!offer) return reaWizardError("Choisis une ligne.");
  const result = ecoOpenLine(offer, d.farePolicy);
  if (result.error) return reaWizardError(result.error);
  reaWizardClose();
  save(); render();
  notify(offer.icon + " Ligne ouverte : " + offer.from +
   " → " + offer.to + " !");
  return;
 }
 ecoPrevWizardFinish();
};
reaWizardRender = function () {
 ecoPrevWizardRender();
 if (!reaWizard) return;
 const labels = { ecoCurrency: "🪙 Créer ma monnaie",
  ecoEnergy: "⚡ Construire la centrale",
  ecoTransport: "🚌 Ouvrir la ligne" };
 if (!labels[reaWizard.kind]) return;
 const steps = reaWizardVisibleSteps();
 if (reaWizard.step < steps.length - 1) return;
 const btns = document.querySelectorAll(".rea-wiz-nav button");
 const last = btns[btns.length - 1];
 if (last) last.textContent = labels[reaWizard.kind];
};

/* ---------- Validation sauvegarde (attaques rejetées) ---------- */
function ecoHasDangerousKey(obj, depth) {
 if (!obj || typeof obj !== "object" || depth > 8) return false;
 for (const k of Object.keys(obj)) {
  if (k === "__proto__" || k === "constructor" ||
      k === "prototype") return true;
  if (ecoHasDangerousKey(obj[k], depth + 1)) return true;
 }
 return false;
}
function ecoValid(E) {
 if (E === undefined || E === null) return true;
 const num = x => typeof x === "number" && Number.isFinite(x) &&
  Math.abs(x) < 1e15;
 const str = x => typeof x === "string" && x.length <= 500;
 if (!E || typeof E !== "object" || Array.isArray(E)) return false;
 if (ecoHasDangerousKey(E, 0)) return false;
 if (!num(E.seed) || !num(E.counter)) return false;
 if (typeof E.ipoDone !== "boolean") return false;
 if (!Array.isArray(E.seen) || E.seen.length > 2000 ||
     !E.seen.every(x => typeof x === "string" && x.length <= 120)) {
  return false;
 }
 if (!Array.isArray(E.journal) || E.journal.length > 300 ||
     !E.journal.every(x => x && num(x.day) && str(x.text))) {
  return false;
 }
 if (!Array.isArray(E.stocks) || E.stocks.length > 80 ||
     !E.stocks.every(s => s && str(s.id) && str(s.ticker) &&
      str(s.name) && str(s.kind) && str(s.sector) &&
      ["samuel", "rival", "gen"].includes(s.kind) &&
      num(s.price) && s.price > 0 && s.price < 1e9 &&
      num(s.prev) && num(s.held) && s.held >= 0 &&
      s.held <= 1e7 && num(s.avgCost) && s.avgCost >= 0 &&
      num(s.sharesOut) && s.sharesOut > 0 &&
      num(s.health) && num(s.divYield) &&
      typeof s.delisted === "boolean" &&
      Array.isArray(s.history) && s.history.length <= 60 &&
      s.history.every(num))) return false;
 if (!E.index || !num(E.index.value) || E.index.value <= 0 ||
     !Array.isArray(E.index.history) ||
     E.index.history.length > 80 ||
     !E.index.history.every(num)) return false;
 if (!E.regime ||
     !["calme", "krach", "euphorie", "reprise"]
      .includes(E.regime.kind) ||
     !num(E.regime.until) || !num(E.regime.power)) return false;
 if (!E.rivalStakes || typeof E.rivalStakes !== "object" ||
     Array.isArray(E.rivalStakes) ||
     Object.keys(E.rivalStakes).length > 60 ||
     !Object.values(E.rivalStakes).every(
      v => num(v) && v >= 0)) return false;
 if (!num(E.savings) || E.savings < 0 || E.savings > 1e13) {
  return false;
 }
 const B = E.bank;
 if (!B || typeof B !== "object" || Array.isArray(B)) return false;
 if (![B.hostRate, B.inflation, B.priceIndex, B.wageIndex]
     .every(num)) return false;
 if (B.hostRate < 0 || B.hostRate > 40 ||
     B.inflation < -10 || B.inflation > 60) return false;
 if (!Array.isArray(B.decisions) || B.decisions.length > 80 ||
     !B.decisions.every(d => d && num(d.day) && str(d.text))) {
  return false;
 }
 if (B.pending !== null && B.pending !== undefined) {
  if (!B.pending || !num(B.pending.newRate) ||
      B.pending.newRate < 0 || B.pending.newRate > 40 ||
      !num(B.pending.expiresDay) || !str(B.pending.reason)) {
   return false;
  }
 }
 if (B.own !== null && B.own !== undefined) {
  const own = B.own;
  if (!own || !str(own.name) || !own.name ||
      !str(own.symbol) || !own.symbol || own.symbol.length > 8 ||
      !["prudente", "equilibree", "expansionniste"]
       .includes(own.policy) ||
      !num(own.rate) || own.rate < 0 || own.rate > 40 ||
      !num(own.credibility) || !num(own.exchange) ||
      own.exchange <= 0) return false;
 }
 const EN = E.energy;
 if (!EN || typeof EN !== "object" || Array.isArray(EN)) return false;
 if (![EN.price, EN.production, EN.consumption, EN.balance]
     .every(num)) return false;
 if (!Array.isArray(EN.plants) || EN.plants.length > 120 ||
     !EN.plants.every(p => p && str(p.id) && str(p.name) &&
      str(p.kind) && num(p.capacity) && p.capacity > 0 &&
      p.capacity <= 10000 && num(p.cost) && p.cost >= 0 &&
      num(p.condition) && p.condition >= 0 &&
      p.condition <= 100 &&
      ["samuel", "rival"].includes(p.owner))) return false;
 if (!EN.weather || typeof EN.weather !== "object" ||
     ![EN.weather.sun, EN.weather.wind, EN.weather.rain]
      .every(num)) return false;
 const T = E.transport;
 if (!T || typeof T !== "object" || Array.isArray(T)) return false;
 if (!Array.isArray(T.lines) || T.lines.length > 120 ||
     !T.lines.every(l => l && str(l.id) && str(l.name) &&
      Object.prototype.hasOwnProperty.call(
       ECO_TRANSPORT_MODES, l.mode) &&
      num(l.cost) && l.cost >= 0 && num(l.fare) && l.fare > 0 &&
      num(l.baseFare) && l.baseFare > 0 &&
      num(l.capacity) && l.capacity > 0 &&
      num(l.condition) && l.condition >= 0 &&
      l.condition <= 100 &&
      ["samuel", "rival"].includes(l.owner))) return false;
 if (!E.stats || typeof E.stats !== "object" ||
     !Object.values(E.stats).every(num)) return false;
 if (!E.tradeStats || typeof E.tradeStats !== "object" ||
     !Object.values(E.tradeStats).every(num)) return false;
 return true;
}

/* ---------- Intégration au moteur ---------- */
const ecoPrevRender = render;
const ecoPrevSave = save;
const ecoPrevValidSave = validSave;
const ecoPrevNewGame = newGame;
const ecoPrevSettings = settingsView;
const ecoPrevTechSimulateDay = techSimulateDay;
const ecoPrevPopRefresh = popRefreshIndicators;
const ecoPrevCreditLimit = creditLimit;
const ecoPrevCalculateDemand = calculateDemand;
const ecoPrevCityStats = cityStats;

techSimulateDay = function () {
 ecoPrevTechSimulateDay();
 try { ecoDaily(); } catch (e) { /* jamais bloquer le jeu */ }
};
/* Attractivité : transports et énergie comptent vraiment. */
popRefreshIndicators = function () {
 const P = ecoPrevPopRefresh();
 try {
  if (P && g && g.eco) {
   P.attractiveness = Math.round(clamp(
    P.attractiveness + ecoAttractBonus()));
  }
 } catch (e) {}
 return P;
};
/* Crédit : le taux directeur ouvre ou ferme le robinet. */
creditLimit = function () {
 const base = ecoPrevCreditLimit();
 if (!g || !g.eco) return base;
 const factor = clamp(1.28 - ecoRate() * 0.032, 0.55, 1.22) *
  (ecoEnsure().regime.kind === "krach" ? 0.8 : 1);
 return Math.round(base * factor);
};
/* Prix et demande : l'inflation se voit dans les ventes. */
calculateDemand = function (p) {
 const base = ecoPrevCalculateDemand(p);
 if (!g || !g.eco) return base;
 const factor = clamp(1 + (ecoEnsure().bank.inflation - 3) * 0.011,
  0.88, 1.14);
 return base * factor;
};
/* Énergie des centrales et emplois transports dans la ville :
   la fondation de la nation et l'affichage en tiennent compte. */
cityStats = function () {
 const s = ecoPrevCityStats();
 try {
  if (g && g.eco) {
   const plantPower = g.eco.energy.plants
    .filter(p => p.owner === "samuel")
    .reduce((sum, p) => sum + p.capacity * p.condition / 100, 0);
   const lineJobs = g.eco.transport.lines
    .filter(l => l.owner === "samuel")
    .reduce((sum, l) => sum + (l.staff || 0), 0);
   s.power = Math.round((s.power + plantPower) * 10) / 10;
   s.jobs += lineJobs;
  }
 } catch (e) {}
 return s;
};
settingsView = function () {
 const E = ecoEnsure();
 return ecoPrevSettings() + `
 <div class="card eco-card" style="margin-top:15px">
  <h3>📈 Économie vivante (Pack B)</h3>
  <p>Bourse en direct, banque centrale et monnaie, énergie et
  transports vivent chaque jour avec le Moteur du Monde.
  Indice boursier : ${ecoNum(E.index.value)} pts · taux
  directeur : ${ecoRate().toFixed(2).replace(".", ",")} % ·
  patrimoine : ${money(ecoPatrimoine())}.</p>
  <button onclick="go('economie')">Ouvrir l'économie</button>
 </div>`;
};
save = function () {
 if (g) ecoEnsure();
 return ecoPrevSave();
};
validSave = function (data) {
 try {
  if (!ecoPrevValidSave(data)) return false;
  return ecoValid(data ? data.eco : undefined);
 } catch (e) {
  return false;
 }
};
newGame = function () {
 ecoPrevNewGame();
 if (g) {
  ecoEnsure();
  ecoJournal("📈 La bourse ouvre ses portes : des actions de " +
   "concurrents et d'entreprises du marché t'attendent dès " +
   "quelques milliers de francs, dans Finances ou Économie.");
  ecoJournal("🏦 La banque centrale du pays hôte fixe son taux " +
   "à " + ecoRate().toFixed(2).replace(".", ",") +
   " % : ton crédit et ton épargne en dépendent déjà.");
  ecoJournal("⚡🚌 Premier petit parc solaire et première ligne " +
   "de bus abordables dans l'onglet Ville, quand tu seras prêt.");
  save();
  render();
 }
};

(function ecoInsertPage() {
 const idx = pages.findIndex(p => p[0] === "finance");
 const at = idx >= 0 ? idx + 1 : pages.length;
 if (!pages.some(p => p[0] === "economie")) {
  pages.splice(at, 0, ["economie", "📈 Économie"]);
 }
 if (typeof POP_CATEGORIES !== "undefined") {
  const empire = POP_CATEGORIES.find(c => c[0] === "empire");
  if (empire && !empire[3].includes("economie")) {
   const fIdx = empire[3].indexOf("finance");
   empire[3].splice(fIdx >= 0 ? fIdx + 1 : empire[3].length,
    0, "economie");
  }
 }
})();

function ecoContextualHtml() {
 if (page === "finance") {
  return `<details class="desat-fold" style="margin-top:15px">
   <summary>📈 Bourse en direct et portefeuille</summary>
   <div class="desat-fold-body">${ecoBourseCard()}</div></details>
   <details class="desat-fold">
   <summary>🏦 Banque centrale, taux, crédit et épargne</summary>
   <div class="desat-fold-body">${ecoBankCard()}</div></details>`;
 }
 if (page === "city") {
  return `<details class="desat-fold" style="margin-top:15px">
   <summary>⚡ Énergie : centrales, météo, prix de
    l'électricité</summary>
   <div class="desat-fold-body">${ecoEnergyCard()}</div></details>
   <details class="desat-fold">
   <summary>🚌 Transports : lignes, voyageurs, tarifs</summary>
   <div class="desat-fold-body">${ecoTransportCard()}</div></details>`;
 }
 if (page === "nation") {
  const founded = !!(g.nation && g.nation.founded);
  return `<details class="desat-fold" style="margin-top:15px"
   ${ecoEnsure().bank.pending ? "open" : ""}>
   <summary>🏦 Banque centrale et monnaie${founded ? "" :
    " (🔒 monnaie après la fondation)"}</summary>
   <div class="desat-fold-body">${ecoBankCard()}</div></details>`;
 }
 if (page === "rivals") {
  const E = ecoEnsure();
  const rivalStocks = E.stocks.filter(
   s => s.kind === "rival" && !s.delisted);
  return `<details class="desat-fold" style="margin-top:15px">
   <summary>📈 Leurs actions et investissements</summary>
   <div class="desat-fold-body"><div class="card eco-card"
    style="margin-top:15px">
   <h3>📈 Tes concurrents en bourse</h3>
   <p class="muted">Achète leurs actions, touche leurs
   dividendes, et surveille leurs investissements : ils achètent
   aussi les tiennes quand tu es coté, et rachètent des
   entreprises entières.</p>
   ${rivalStocks.slice(0, 8).map(ecoStockRow).join("")}
   <div class="eco-actions">
    <button class="secondary" onclick="go('economie')">
     📈 Toute la bourse</button></div>
   </div></div></details>`;
 }
 if (page === "aviation") {
  return `<details class="desat-fold" style="margin-top:15px">
   <summary>🚌 Tous tes transports (bus, train, métro, port,
    lignes aériennes)</summary>
   <div class="desat-fold-body">${ecoTransportCard()}</div></details>`;
 }
 return "";
}
render = function () {
 if (!g) { ecoPrevRender(); ecoLastPage = page; return; }
 ecoEnsure();
 const samePage = ecoLastPage === page;
 let scrollY = 0, trayLeft = null;
 try { scrollY = window.scrollY || 0; } catch (e) {}
 try {
  const tray = document.querySelector(".ui-tray");
  if (tray) trayLeft = tray.scrollLeft;
 } catch (e) {}
 if (page === "economie") {
  page = "home";
  try { ecoPrevRender(); } finally { page = "economie"; }
  const content = document.querySelector(".content");
  if (content) {
   content.innerHTML =
    (saveWarning ?
     `<div class="notice">Sauvegarde locale indisponible.</div>` :
     "") + ecoView();
   const safe = document.createElement("div");
   safe.className = "ui-bottom-safe";
   safe.setAttribute("aria-hidden", "true");
   content.appendChild(safe);
  }
  const buttons = document.querySelectorAll("nav button");
  buttons.forEach((button, i) => {
   button.classList.toggle("active",
    pages[i] && pages[i][0] === "economie");
  });
  if (typeof popSelectCategory === "function") {
   try { popSelectCategory("empire"); } catch (e) {}
  }
 } else {
  ecoPrevRender();
  try {
   const content = document.querySelector(".content");
   if (content && !content.querySelector(".eco-wrap")) {
    const html = ecoContextualHtml();
    if (html) {
     const wrap = document.createElement("div");
     wrap.className = "eco-wrap";
     wrap.innerHTML = html;
     const safe = content.querySelector(".ui-bottom-safe");
     if (safe) content.insertBefore(wrap, safe);
     else content.appendChild(wrap);
    }
   }
  } catch (e) { /* jamais bloquer le jeu */ }
 }
 /* Pastille discrète dans la bannière : indice boursier. */
 try {
  const hud = document.querySelector("header .pop-hud");
  if (hud && !hud.querySelector(".eco-pill-hud")) {
   const E = ecoEnsure();
   const change = E.index.prev ?
    (E.index.value - E.index.prev) / E.index.prev * 100 : 0;
   const pill = document.createElement("span");
   pill.className = "pop-pill eco-pill-hud";
   pill.title = "Indice boursier du jour";
   pill.textContent = "📈 " + ecoNum(E.index.value) + " (" +
    ecoPct(change, 1) + ")";
   hud.appendChild(pill);
  }
 } catch (e) {}
 /* Défilement préservé : le tick quotidien n'arrache rien. */
 if (samePage) {
  try {
   if (scrollY) window.scrollTo(0, scrollY);
   const tray = document.querySelector(".ui-tray");
   if (tray && trayLeft !== null) tray.scrollLeft = trayLeft;
  } catch (e) {}
 }
 ecoLastPage = page;
};

function ecoSetTradeQty(q) {
 ecoTradeQty = [10, 100, 1000].includes(q) ? q : 10;
 render();
}
/* Gestionnaires appelés depuis le HTML. */
window.ecoTrade = ecoTrade;
window.ecoSetTradeQty = ecoSetTradeQty;
window.ecoIpo = ecoIpo;
window.ecoWizard = ecoWizard;
window.ecoBankDecisionAction = ecoBankDecisionAction;
window.ecoRateNudge = ecoRateNudge;
window.ecoLobbyBank = ecoLobbyBank;
window.ecoSavingsMove = ecoSavingsMove;
window.ecoMaintainPlant = ecoMaintainPlant;
window.ecoMaintainLine = ecoMaintainLine;
window.ecoFareNudge = ecoFareNudge;
