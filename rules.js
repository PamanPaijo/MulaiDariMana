// Aturan permainan murni: tanpa DOM dan tanpa three.js, supaya bisa diuji di Node.
import { CARD_TARGET, TOPICS } from './content.js';
import { ECON, MUTU } from './content45.js';

export function createState() {
  return {
    chapter: 1,
    kas: 0,
    kepercayaan: 50,
    integritas: 50,
    energi: 100,
    utang: 0,
    utangMama: 0,     // pinjaman keluarga: tanpa bunga, tetap harus dikembalikan
    flags: {},
    cards: [],        // kartu masalah sah
    fakeCards: [],    // "ide" tanpa masalah
    facts: [],        // { topic, who, text }
    opinions: [],     // { topic, who, text }
    insights: [],
    topic: null,
    interviewed: {},  // id -> true
    surveyed: {},     // index pesaing -> Set jenis fakta
    preorders: 0,
    b4: { comps: {}, priced: false, canvas: false, legal: false, rekening: false },
    price: 0,
    canvasScore: 0,
    b5: { day: 1, history: [], improvements: [], decor: false, diskon: false, totalLaba: 0 },
    b6: { week: 1, headline: null, channel: null, weeks: [], newCust: 0, cost: 0, goodCS: false },
    b7: { week: 1, rest: null, weeks: [], sop: false, oplosan: false, salary: null, bookScore: 0, pending: 0 },
    b8: { evaluated: false, decision: null, ending: null },
    pj: { bal: 0, beats: {}, lapor: false, lunasShown: false },
    s2: { started: false, ph: '', cap0: 0, u0: 0, c0: 0, met: {}, staff: null, everStaff: false, wage: null, bpjs: false, tim: 60, list: false, idea: false, lenient: false, sundayOff: null, branch: null, branchSince: 0, manager: null, deep: null, kurLeft: 0, dimasCheap: false, dimasOut: false, storm: null, contract: false, markup: false, kickTotal: 0, audit: null, npwp: null, sold: false, surplus: null, month: 0, history: [], ending: null },
  };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function applyEffects(s, eff = {}) {
  if (eff.kas) s.kas = Math.max(0, s.kas + eff.kas);
  if (eff.utang) s.utang += eff.utang;
  for (const k of ['kepercayaan', 'integritas', 'energi']) {
    if (eff[k]) s[k] = clamp(s[k] + eff[k], 0, 100);
  }
  return s;
}

export function addCard(s, card) {
  if (s.cards.some((c) => c.id === card.id)) return false;
  s.cards.push(card);
  return true;
}

// Setiap pelajaran baru diberitahukan ke layar (kertas catatan), lalu disimpan ke buku.
let insightListener = null;
export function onInsight(fn) { insightListener = fn; }
export function addInsight(s, text, tone) {
  if (s.insights.includes(text)) return false;
  s.insights.push(text);
  if (!s.insightTone) s.insightTone = {};
  if (tone) s.insightTone[text] = tone;
  if (insightListener) insightListener(text, tone);
  return true;
}

export const cardsDone = (s) => s.cards.length >= CARD_TARGET;

export function topicChoices(s) {
  return Object.keys(TOPICS).filter((t) => s.cards.some((c) => c.topic === t));
}

export function recordAnswer(s, who, good, text) {
  (good ? s.facts : s.opinions).push({ topic: s.topic, who, text });
}

export function interviewCost(s) {
  return pinjolActive(s) ? 14 : 8;
}

export function researchProgress(s) {
  const topic = TOPICS[s.topic];
  if (!topic) return { interviews: 0, competitors: 0, done: false };
  const interviews = topic.people.filter((p) => s.interviewed[p.id]).length;
  const competitors = topic.competitors.filter((_, i) => (s.surveyed[i] || []).length > 0).length;
  return { interviews, competitors, done: interviews >= 3 && competitors >= 2 };
}

export function factCount(s) {
  return s.facts.filter((f) => f.topic === s.topic).length;
}
export function opinionCount(s) {
  return s.opinions.filter((f) => f.topic === s.topic).length;
}

// Nilai riset: maksimum 6 fakta wawancara + 4 fakta pesaing = 10
export function grade(s) {
  const f = factCount(s);
  if (f >= 8) return 'A';
  if (f >= 5) return 'B';
  return 'C';
}

export function preorderResult(s, mode) {
  const base = { A: 9, B: 5, C: 2 }[grade(s)];
  if (mode === 'palsu') {
    s.preorders = base + 3;
    s.flags.testimoniPalsu = true;
    applyEffects(s, { integritas: -25, kas: s.preorders * 10000 });
  } else if (mode === 'jujur') {
    s.preorders = base;
    applyEffects(s, { integritas: 5, kepercayaan: base, kas: s.preorders * 10000 });
  } else {
    s.preorders = 0;
  }
  return s.preorders;
}

export function rupiah(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function shuffle(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Bab 4–5: ekonomi ----------
export function econ(s) { return ECON[s.topic]; }

export function hpp(s) {
  const e = econ(s);
  return e.components.reduce((a, c) => a + c.cost, 0) + e.extra.cost;
}

export function priceVerdict(s, price) {
  const e = econ(s), h = hpp(s);
  if (price < h) return 'rugi';
  if (price < e.wtp[0]) return 'murah';
  if (price <= e.wtp[1]) return 'pas';
  return 'mahal';
}

// Kurva permintaan mulus terhadap harga: makin murah makin ramai, makin mahal makin sepi.
export function priceFactor(s, price) {
  const [lo, hi] = econ(s).wtp;
  if (price < lo) return 1 + 0.25 * Math.min(1, (lo - price) / (0.4 * lo));
  if (price <= hi) return 1;
  return Math.max(0.1, 1 - 0.5 * (price - hi) / (0.25 * hi));
}

export function bep(s) {
  const e = econ(s);
  const margin = (s.price - hpp(s)) * e.perOrder;
  if (margin <= 0) return { margin, perMonth: Infinity, perDay: Infinity };
  const perMonth = Math.ceil(e.fixedMonthly / margin);
  return { margin, perMonth, perDay: Math.ceil(perMonth / 26) };
}

export function effectivePrice(s) {
  return Math.round(s.price * (s.b5.diskon ? 0.8 : 1));
}

export function demand(s, day) {
  const e = econ(s);
  let n = e.baseDemand[grade(s)];
  n *= priceFactor(s, effectivePrice(s));
  n *= 0.7 + s.kepercayaan / 165;
  n *= 0.85 + 0.05 * s.canvasScore;
  if (s.b5.improvements.includes('riset')) n *= 1.2;
  if (s.b5.decor) n *= 1.05;
  if (s.b5.diskon) n *= 1.15;
  const prev = s.b5.history[s.b5.history.length - 1];
  if (prev) n *= 1 + Math.max(-0.2, Math.min(0.25, (prev.sat - 0.72) * 1.2));
  n = Math.round(n);
  if (day === 1) n += s.preorders;
  return Math.max(3, Math.min(30, n));
}

export function unitCost(s, mutu) {
  return Math.round(hpp(s) * MUTU[mutu].mult);
}

export function fixedDaily(s) {
  return Math.round(econ(s).fixedMonthly / 26);
}

// biaya bahan yang dibayar pagi hari (barang mudah basi) atau malam hari (sesuai yang terjual)
export function morningCost(s, stockUnits, mutu) {
  return econ(s).perishable ? stockUnits * unitCost(s, mutu) : 0;
}

export function closeDay(s, d) {
  const e = econ(s);
  const price = effectivePrice(s);
  // Les di Bab 5 dibayar per pertemuan (satu dari delapan pertemuan sebulan), bukan biaya bulanan penuh.
  const sf = 1;
  const revenue = Math.round(d.sold * price * e.perOrder * sf) - d.preorderServed * Math.round(10000 * sf);
  const variable = Math.round(e.perishable ? d.stock * unitCost(s, d.mutu) : d.sold * e.perOrder * unitCost(s, d.mutu) * sf);
  const fixed = fixedDaily(s);
  const incident = d.incident || 0;
  const laba = revenue - variable - fixed - incident;
  const sat = d.served ? d.satSum / d.served : 0.5;
  const kep = Math.round((sat - 0.72) * 25) - d.angry - Math.min(3, d.habis);
  applyEffects(s, { kas: revenue - (e.perishable ? 0 : variable) - fixed - incident, kepercayaan: kep });
  const rec = { incident, mood: d.mood, day: d.day, customers: d.customers, sold: d.sold, angry: d.angry, habis: d.habis, waste: e.perishable ? Math.max(0, d.stock - d.sold * e.perOrder) : 0, revenue, variable, fixed, laba, sat, mutu: d.mutu, stock: d.stock };
  s.b5.history.push(rec);
  s.b5.totalLaba += laba;
  return rec;
}

// ---------- Pinjol ----------
export function pinjolActive(s) {
  return !!(s.flags.pinjol && s.pj && s.pj.bal > 0);
}
export function pinjolAdd(s, amt) {
  if (!pinjolActive(s)) return 0;
  amt = Math.round(amt);
  s.pj.bal += amt;
  s.utang += amt;
  return amt;
}
export function pinjolPay(s, amt) {
  if (!pinjolActive(s)) return 0;
  const pay = Math.max(0, Math.min(Math.round(amt), s.pj.bal, s.kas));
  s.pj.bal -= pay;
  s.utang = Math.max(0, s.utang - pay);
  s.kas -= pay;
  s.pj.paid = (s.pj.paid || 0) + pay;
  if (s.pj.bal <= 0) { s.pj.bal = 0; s.flags.pinjolLunas = true; }
  return pay;
}
