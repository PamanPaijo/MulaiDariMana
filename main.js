import * as THREE from './three/three.module.js';
import { buildWorld, walkable } from './world.js';
import { makePerson, makeMarker } from './actors.js';
import * as C from './content.js';
import * as R from './rules.js';
import { nextLine } from './chatter.js';
import { initAudio, sfx, toggleMusic } from './audio.js';
import { installBab45 } from './bab45.js';
import { installBab678 } from './bab678.js';
import { installBab913 } from './bab913.js';
import { installBab1418 } from './bab1418.js';
import { installBab1921 } from './bab1921.js';

const S = R.createState();
const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

// ---------- renderer ----------
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 1, 200);
let hq = true;
try { hq = localStorage.getItem('lapak64-hq') !== '0'; } catch {}

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(hq ? Math.min(devicePixelRatio, 1.75) : 1);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w / h < 1 ? 52 : 38;
  camera.updateProjectionMatrix();
  $('btnRetro').textContent = hq ? 'HD' : 'Hemat';
  world.setQuality(hq);
}
addEventListener('resize', resize);

const world = buildWorld(scene, C.COMPETITOR_SPOTS);

// ---------- pemain ----------
const player = {
  x: -24.6, z: -18.4, heading: Math.PI,
  person: makePerson({ shirt: 0xf3efe6, jacket: 0xe8742c, pants: 0x2e2f3a, hair: 0x5a3319, backpack: 0xc78a3a, scrolls: true }),
};
scene.add(player.person.root);
const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 4), new THREE.MeshBasicMaterial({ color: 0xf39a2e, depthTest: false, fog: false, toneMapped: false }));
arrow.renderOrder = 11;
scene.add(arrow);

// ---------- NPC ----------
const npcs = [];
function spawn(def, kind) {
  const person = makePerson(def.look);
  person.root.position.set(def.pos[0], 0, def.pos[1]);
  person.root.rotation.y = def.heading || 0;
  const marker = makeMarker();
  marker.position.set(0, 2.45, 0);
  person.root.add(marker);
  scene.add(person.root);
  const n = { def, kind, person, marker, x: def.pos[0], z: def.pos[1], baseHeading: def.heading || 0, talk: 0 };
  npcs.push(n);
  return n;
}
const mama = spawn(C.MAMA, 'mama');
const omyos = spawn(C.OMYOS, 'omyos');
const problemNpcs = C.PROBLEM_NPCS.map((d) => spawn(d, 'problem'));
const bayu = spawn(C.BAYU, 'bayu');
const edo = spawn(C.EDO, 'edo');
let topicNpcs = [];

const stalls = C.COMPETITOR_SPOTS.map(([x, z], i) => ({ kind: 'stall', index: i, x, z: z + 1.7, marker: (() => {
  const m = makeMarker(); m.position.set(x, 3.4, z); scene.add(m); m.set(null); return m;
})() }));

// ---------- UI dasar ----------
function updateHud() {
  $('kas').textContent = R.rupiah(S.kas);
  for (const el of document.querySelectorAll('.bar')) {
    const v = S[el.dataset.k];
    el.querySelector('em').style.width = v + '%';
    el.classList.toggle('low', v < 25);
    el.title = `${el.dataset.k}: ${v}`;
  }
  const ch = C.CHAPTERS[Math.min(S.chapter, 21)];
  $('chapterLabel').textContent = S.chapter > 21 ? 'SELESAI' : `${ch.title} · ${ch.name.toUpperCase()}`;
  $('objective').textContent = objective().text;
}

function toast(text, kind = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.textContent = text;
  $('toasts').append(el);
  setTimeout(() => el.remove(), 3200);
  updateHud();
}

async function pinjolBeat(n) {
  if (!R.pinjolActive(S) || S.pj.beats[n]) return;
  S.pj.beats[n] = true;
  const f = R.rupiah;
  if (n === 2) {
    await say('📱 KilatDana', 'Sesuai S&K poin 14.c, aplikasi kami telah mengakses kontak dan galeri Anda untuk keperluan verifikasi.');
    await say('narrator', 'Kau tidak ingat pernah membaca poin 14.c.');
  }
  if (n === 3) {
    R.pinjolAdd(S, 1_200_000);
    await say('📱 KilatDana', `Info: bunga harian 0,5% berjalan sejak hari pencairan. Total tagihan Anda kini ${f(S.pj.bal)}.`);
  }
  if (n === 4) {
    R.pinjolAdd(S, 1_500_000);
    await say('📱 KilatDana', `Pengingat: keterlambatan dikenakan denda 1% per hari dari total tagihan, ditambah biaya penagihan pihak ketiga. Total tagihan: ${f(S.pj.bal)}.`);
  }
  if (n === 5) {
    R.pinjolAdd(S, 1_300_000);
    await say('📱 KilatDana', `Sisa waktu sebelum jatuh tempo: 9 hari. Total tagihan: ${f(S.pj.bal)}.`);
  }
  if (n === 6) {
    R.pinjolAdd(S, 3_400_000);
    R.applyEffects(S, { kepercayaan: -5, energi: -10 });
    await say('📱 KilatDana', `TAGIHAN ANDA MELEWATI JATUH TEMPO. Denda keterlambatan Rp 2.400.000 dan biaya penagihan Rp 1.000.000 telah ditambahkan. Total: ${f(S.pj.bal)}.`);
    await say('narrator', 'Malam itu, beberapa temanmu menerima pesan dari nomor tak dikenal: "Teman Anda menunggak utang. Tolong ingatkan." Salah satunya Ani.');
  }
  updateHud();
}

async function pinjolPaidCheck() {
  if (!S.flags.pinjolLunas || !S.pj || S.pj.lunasShown) return;
  S.pj.lunasShown = true;
  await say('📱 KilatDana', 'Tagihan Anda telah LUNAS.');
  await say('narrator', 'Untuk pertama kalinya dalam berbulan-bulan, HP-mu diam sepanjang malam. Kau tidur nyenyak.');
  await say(mama, 'Sudah selesai, Nak? ...Syukurlah. Sekarang kau tahu harganya. Jangan sampai terulang.');
  S.energi = 100;
  toast('✅ Pinjol lunas · energi pulih', 'good');
  updateHud();
}

async function discuss(n) {
  const q = C.DISCUSS[n];
  if (!q) return;
  S.discussed = S.discussed || {};
  if (S.discussed[n]) return;
  S.discussed[n] = true;
  save();
  const ch = C.CHAPTERS[n];
  await showModal(`<p style="text-align:center;font:600 13px Fredoka,sans-serif;color:#148a80;letter-spacing:.5px">BAHAN DISKUSI · BAB ${n}</p><h3 style="text-align:center;font-size:24px;margin:6px 0 16px">${ch ? ch.name : ''}</h3><p class="note" style="font-size:18px;line-height:1.55;text-align:center">${q}</p>`, 'Lanjut');
}

async function banner(n) {
  await drainNotes();
  await discuss(n - 1);
  const ch = C.CHAPTERS[n];
  const b = $('banner');
  b.querySelector('small').textContent = ch.title;
  b.querySelector('h2').textContent = ch.name;
  b.querySelector('p').textContent = ch.sub;
  b.hidden = false;
  sfx.chapter();
  await sleep(2800);
  b.hidden = true;
  await pinjolBeat(n);
}

function showModal(html, closeLabel = 'Tutup') {
  return drainNotes().then(() => new Promise((resolve) => {
    $('modalBody').innerHTML = html;
    $('modalClose').textContent = closeLabel;
    $('modal').hidden = false;
    modalOpen = true;
    $('modalClose').onclick = () => { $('modal').hidden = true; modalOpen = false; sfx.select(); resolve(); };
  }));
}
let modalOpen = false;

// ---------- dialog ----------
let busy = false, cooldown = 0, started = false;
let advance = null, typing = null;
const NARRATOR = { name: '📓 Catatan', role: 'Buku catatanmu', color: '#6a4c2a', initials: '📓' };
const YOU = { name: 'Kamu', role: 'Calon pengusaha', color: '#d94f30', initials: 'K' };

function speaker(s) {
  if (s === 'narrator') return NARRATOR;
  if (s === 'you') return YOU;
  if (typeof s === 'string') return { name: s, role: '', color: '#3a6a8a', initials: s.replace(/[^A-Za-z0-9]/g, '').slice(0, 2) || '•' };
  const d = s.def || s;
  const c = d.look?.shirt ?? 0x3a6a8a;
  const dark = (((c >> 16) & 255) * 0.6 << 16) | (((c >> 8) & 255) * 0.6 << 8) | ((c & 255) * 0.6);
  return { name: d.name, role: d.role || '', color: '#' + (dark >>> 0).toString(16).padStart(6, '0'), initials: d.name.split(' ').map((w) => w[0]).join('').slice(0, 2) };
}
function setSpeaker(s) {
  const sp = speaker(s);
  $('dName').textContent = sp.name;
  $('dRole').textContent = sp.role;
  const p = $('portrait');
  p.textContent = sp.initials;
  p.style.background = sp.color;
}
function typeText(text) {
  const el = $('dText');
  el.textContent = '';
  return new Promise((resolve) => {
    let i = 0;
    const tick = () => {
      i += 2;
      el.textContent = text.slice(0, i);
      if (i % 6 === 0) sfx.blip();
      if (i >= text.length) { typing = null; resolve(); return; }
      typing = { finish: () => { clearTimeout(timer); el.textContent = text; typing = null; resolve(); } };
      timer = setTimeout(tick, 22);
    };
    let timer = setTimeout(tick, 10);
    typing = { finish: () => { clearTimeout(timer); el.textContent = text; typing = null; resolve(); } };
  });
}
// ---------- kertas catatan pelajaran ----------
const noteQ = [];
let noteBase = null, paperOpen = false, draining = null, paperResolve = null;
const KICKER = { good: '✅ Pelajaran baru', bad: '⚠️ Pelajaran dari kesalahan', note: '📌 Catatan penting', value: '✦ Yang kau temukan' };
function statSnap() { return { i: S.integritas, k: S.kepercayaan }; }
R.onInsight((text, tone) => {
  if (!tone) {
    const b = noteBase || statSnap();
    const d = (S.integritas - b.i) + (S.kepercayaan - b.k);
    tone = d < -1 ? 'bad' : d > 1 ? 'good' : 'note';
    S.insightTone[text] = tone;
  }
  noteBase = statSnap();
  S.unread = (S.unread || 0) + 1;
  noteQ.push({ text, tone });
});
function bookDot() {
  const b = $('btnBook');
  let d = b.querySelector('.dot');
  const n = S.unread || 0;
  if (!n) { d?.remove(); return; }
  if (!d) { d = document.createElement('span'); d.className = 'dot'; b.append(d); }
  d.textContent = n;
}
function showPaper(n) {
  return new Promise((resolve) => {
    const card = $('paperCard');
    card.className = 'paper ' + n.tone;
    card.style.transform = '';
    $('paperKicker').textContent = KICKER[n.tone] || KICKER.note;
    const parts = n.tone === 'value' ? n.text.split(' — ') : [n.text];
    $('paperTitle').hidden = parts.length < 2;
    $('paperTitle').textContent = parts.length > 1 ? parts[0] : '';
    $('paperText').textContent = parts.length > 1 ? parts.slice(1).join(' — ') : parts[0];
    $('notePaper').hidden = false;
    paperOpen = true;
    if (n.tone === 'bad') sfx.bad?.(); else sfx.fact?.();
    let done = false;
    paperResolve = async () => {
      if (done) return;
      done = true;
      sfx.select();
      const r1 = card.getBoundingClientRect(), r2 = $('btnBook').getBoundingClientRect();
      const dx = r2.left + r2.width / 2 - (r1.left + r1.width / 2), dy = r2.top + r2.height / 2 - (r1.top + r1.height / 2);
      card.classList.add('fly');
      card.style.transform = `translate(${dx}px, ${dy}px) rotate(12deg) scale(.08)`;
      await sleep(520);
      $('notePaper').hidden = true;
      paperOpen = false;
      paperResolve = null;
      const b = $('btnBook');
      b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
      bookDot();
      resolve();
    };
    $('paperOk').focus({ preventScroll: true });
  });
}
$('paperOk').onclick = (e) => { e.stopPropagation(); paperResolve?.(); };
$('notePaper').addEventListener('pointerdown', (e) => { e.stopPropagation(); if (e.target === $('notePaper')) paperResolve?.(); });
function drainNotes() {
  if (!noteQ.length) return draining || Promise.resolve();
  if (draining) return draining;
  draining = (async () => {
    while (noteQ.length) await showPaper(noteQ.shift());
    draining = null;
  })();
  return draining;
}

async function say(who, text) {
  await drainNotes();
  $('dialog').hidden = false;
  $('choices').innerHTML = '';
  setSpeaker(who);
  $('dMore').hidden = true;
  await typeText(text);
  $('dMore').hidden = false;
  await new Promise((r) => { advance = r; });
  advance = null;
}
async function choose(who, text, options) {
  await drainNotes();
  $('dialog').hidden = false;
  setSpeaker(who);
  $('dMore').hidden = true;
  $('choices').innerHTML = '';
  await typeText(text);
  return new Promise((resolve) => {
    options.forEach((o, i) => {
      const opt = typeof o === 'string' ? { label: o } : o;
      const b = document.createElement('button');
      b.innerHTML = `<b>${i + 1}</b>`;
      b.append(document.createTextNode(opt.label));
      b.disabled = !!opt.disabled;
      b.onclick = (e) => { e.stopPropagation(); sfx.select(); $('choices').innerHTML = ''; resolve(i); };
      $('choices').append(b);
    });
    $('choices').querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
  });
}
async function slider(who, text, o) {
  await drainNotes();
  $('dialog').hidden = false;
  setSpeaker(who);
  $('dMore').hidden = true;
  $('choices').innerHTML = '';
  await typeText(text);
  return new Promise((resolve) => {
    const box = document.createElement('div');
    box.className = 'sliderBox';
    const val = document.createElement('div'); val.className = 'sVal';
    const info = document.createElement('div'); info.className = 'sInfo';
    const row = document.createElement('div'); row.className = 'sRow';
    const minus = document.createElement('button'); minus.type = 'button'; minus.className = 'sStep'; minus.textContent = '−';
    const plus = document.createElement('button'); plus.type = 'button'; plus.className = 'sStep'; plus.textContent = '+';
    const r = document.createElement('input');
    r.type = 'range'; r.min = o.min; r.max = o.max; r.step = o.step; r.value = Math.min(o.max, Math.max(o.min, o.value));
    row.append(minus, r, plus);
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'sOk'; ok.textContent = o.okLabel || 'Pilih ini';
    const paint = () => { const v = +r.value; val.textContent = o.format ? o.format(v) : String(v); info.innerHTML = o.info ? o.info(v) : ''; };
    const nudge = (d) => { r.value = Math.min(o.max, Math.max(o.min, +r.value + d * o.step)); paint(); sfx.select(); };
    r.addEventListener('input', paint);
    minus.onclick = (e) => { e.stopPropagation(); nudge(-1); };
    plus.onclick = (e) => { e.stopPropagation(); nudge(1); };
    ok.onclick = (e) => { e.stopPropagation(); sfx.select(); $('choices').innerHTML = ''; resolve(+r.value); };
    box.append(val, row, info, ok);
    $('choices').append(box);
    paint();
  });
}
function proceed() {
  if (typing) typing.finish();
  else if (advance) advance();
}
$('dialog').addEventListener('pointerdown', (e) => { if (!e.target.closest('#choices')) proceed(); });

async function run(fn, npc) {
  if (busy) return;
  busy = true;
  if (npc) npc.talk = 1;
  $('prompt').hidden = true;
  noteBase = statSnap();
  try { await fn(); } finally {
    $('dialog').hidden = true;
    try { await drainNotes(); } catch {}
    busy = false;
    cooldown = performance.now() + 300;
    if (npc) npc.talk = 0;
    updateHud();
    save();
  }
}

// ---------- objektif ----------
function objective() {
  if (bab.serving()) return bab.objective();
  if (S.chapter === 1) return { text: 'Bicara dengan Mama di teras rumah', target: mama };
  if (S.energi < 20) return { text: 'Energimu hampir habis. Pulang dan istirahat (bicara dengan Mama).', target: mama };
  if (S.chapter >= 19) return bab6.objective();
  if (S.chapter >= 14) return bab5.objective();
  if (S.chapter >= 9) return bab4.objective();
  if (S.chapter >= 6) return bab3.objective();
  if (S.chapter >= 4) return bab.objective();
  if (S.chapter === 2) {
    if (!R.cardsDone(S)) {
      const left = problemNpcs.filter((n) => !S.cards.some((c) => c.id === n.def.card.id));
      return { text: `Dengarkan keluhan warga bertanda ! · Kartu Masalah ${S.cards.length}/${C.CARD_TARGET}`, target: nearest(left) };
    }
    return { text: 'Kartu cukup! Temui Om Yoh di warung', target: omyos };
  }
  const p = R.researchProgress(S);
  if (p.done) return { text: 'Riset selesai. Bawa catatanmu ke Om Yoh', target: omyos };
  const left = [
    ...topicNpcs.filter((n) => !S.interviewed[n.def.id]),
    ...stalls.filter((s) => !(S.surveyed[s.index] || []).length),
  ];
  return { text: `Riset ${C.TOPICS[S.topic].title}: wawancara ${p.interviews}/3 · pesaing ${p.competitors}/2`, target: nearest(left) };
}
function nearest(list) {
  let best = null, bd = Infinity;
  for (const n of list) {
    const d = Math.hypot(n.x - player.x, n.z - player.z);
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}

// ---------- penanda di atas NPC ----------
function updateMarkers() {
  for (const n of npcs) {
    let m = null;
    if (S.chapter >= 19) { const o19 = bab6.markerFor(n); n.marker.set(...(n.kind === 'mama' && S.energi < 20 && !o19[0] ? ['z', '#3d86d6'] : o19)); continue; }
    if (S.chapter >= 14) { const o14 = bab5.markerFor(n); n.marker.set(...(n.kind === 'mama' && S.energi < 20 && !o14[0] ? ['z', '#3d86d6'] : o14)); continue; }
    if (S.chapter >= 9) { const o9 = bab4.markerFor(n); n.marker.set(...(n.kind === 'mama' && S.energi < 20 && !o9[0] ? ['z', '#3d86d6'] : o9)); continue; }
    if (S.chapter >= 6) { const o6 = bab3.markerFor(n); n.marker.set(...(n.kind === 'mama' && S.energi < 20 ? ['z', '#3d86d6'] : o6)); continue; }
    const o = bab.markerFor(n);
    if (o !== undefined && !(n.kind === 'mama')) { n.marker.set(...o); continue; }
    if (n.kind === 'mama') m = S.chapter === 1 ? ['!', '#f39a2e'] : (S.energi < 20 ? ['z', '#3d86d6'] : null);
    else if (n.kind === 'omyos') {
      if (S.chapter === 2 && R.cardsDone(S)) m = ['★', '#f39a2e'];
      else if (S.chapter === 3 && R.researchProgress(S).done) m = ['★', '#f39a2e'];
      else if (S.chapter >= 2 && !S.flags.metYos) m = ['…', '#8a96a8'];
    } else if (n.kind === 'problem') {
      if (S.chapter >= 2 && !S.cards.some((c) => c.id === n.def.card.id)) m = ['!', '#f39a2e'];
    } else if (n.kind === 'bayu') m = S.chapter >= 2 && !S.flags.bayu ? ['!', '#f39a2e'] : null;
    else if (n.kind === 'edo') m = S.chapter >= 2 && !S.flags.edo ? ['$', '#e0604a'] : null;
    else if (n.kind === 'topic') m = !S.interviewed[n.def.id] ? ['?', '#1fb5a8'] : null;
    n.marker.set(...(m || [null]));
  }
  for (const s of stalls) {
    const active = S.chapter === 3 && S.topic;
    const done = (S.surveyed[s.index] || []).length;
    s.marker.set(active && !done ? '%' : null, '#2fbf7a');
  }
}

// ---------- skrip cerita ----------
async function talkMama() {
  if (S.chapter === 1) return prologue();
  if (S.energi < 100) {
    await say(mama, 'Sini, Nak. Duduk dulu, minum teh. Orang yang lelah gampang salah ambil keputusan.');
    S.energi = 100;
    if (R.pinjolActive(S)) {
      await say('narrator', `Kau tidur, tapi HP-mu berdering: "Pengingat tagihan: ${R.rupiah(S.pj.bal)}." Tidurmu tidak nyenyak.`);
      S.energi = 70;
    }
    toast('⚡ Energi pulih', 'good');
    return;
  }
  const lines = [
    'Ingat pesan Mama: mulai dari masalah orang, bukan dari barang yang mau kau jual.',
    'Kalau capek, pulang. Usaha itu lari jarak jauh, bukan lari cepat.',
    'Om Yoh di warung itu sudah 40 tahun berdagang. Belajarlah dari dia.',
  ];
  await say(mama, lines[Math.floor(Math.random() * lines.length)]);
}

async function prologue() {
  await say(mama, 'Nak, jadi kau betul mau buka usaha?');
  await say(mama, 'Sebelum kau keluar pagar, Mama mau tanya dua hal dulu.');
  const a = await choose(mama, 'Pertama: kenapa kau mau berbisnis?', [
    'Gaji karyawan tidak akan pernah cukup, Ma. Saya mau keluarga kita tidak susah lagi.',
    'Banyak orang di kampung ini kesulitan. Kalau bisa membantu dan dapat untung, kenapa tidak?',
    'Teman saya sudah jalan dan hasilnya nyata. Saya tidak mau ketinggalan.',
  ]);
  S.flags.motif = ['kaya', 'layani', 'ikut'][a];
  if (a === 0) {
    R.applyEffects(S, { energi: -5 });
    await say(mama, 'Mama mengerti. Mama juga capek hidup pas-pasan. Tapi kalau uang satu-satunya alasan, kau akan berhenti di bulan ketiga waktu belum untung.');
    await say(mama, 'Pikirkan baik-baik: siapa yang mau kau layani?');
  } else if (a === 1) {
    R.applyEffects(S, { integritas: 10 });
    await say(mama, 'Itu dasar yang kuat. Usaha yang sungguh melayani orang biasanya dicari orang.');
    await say(mama, 'Dan kalaupun gagal, kau tidak kehilangan dirimu.');
  } else {
    R.applyEffects(S, { energi: -5 });
    await say(mama, 'Jalan orang lain belum tentu jalanmu. Kita cari dulu apa yang memang kau bisa dan dibutuhkan orang.');
  }
  R.addInsight(S, 'Alasan berbisnis menentukan apakah kau bertahan waktu belum untung.');

  let modal = null;
  while (modal === null) {
    const b = await choose(mama, 'Kedua: modalnya dari mana?', [
      'Pinjam uang Mama Rp 3 juta, saya kembalikan nanti. Ditambah tabungan saya Rp 500 ribu.',
      'Pinjaman online Rp 20 juta. Cair besok, bisa langsung beli peralatan yang layak.',
      'Tabungan saya saja, Rp 500 ribu.',
    ]);
    if (b === 0) {
      modal = 'mama';
      R.applyEffects(S, { kas: 3_500_000 });
      S.utangMama = 3_000_000;
      await say(mama, 'Mama pinjamkan. Ini tabungan darurat rumah kita, jadi ini pinjaman, bukan hadiah.');
      await say(mama, 'Mama tidak pasang bunga, dan Mama tidak akan menagih tiap minggu. Tapi kau yang bilang akan mengembalikan. Pegang kata-katamu.');
      toast('🤝 Utang ke Mama Rp 3.000.000, tanpa bunga', 'bad');
    } else if (b === 1) {
      await say(mama, 'Nak... bunga pinjol itu jalan terus walau jualanmu belum laku. Kau mau belajar sambil dikejar penagih?');
      const c = await choose('you', '(Bagaimana?)', ['Tetap pinjam. Kesempatan tidak datang dua kali.', 'Pikir ulang dulu.']);
      if (c === 0) {
        modal = 'pinjol';
        S.flags.pinjol = true;
        R.applyEffects(S, { kas: 17_200_000, utang: 24_000_000, energi: -20 });
        S.pj = { bal: 24_000_000, beats: {}, lapor: false, lunasShown: false };
        await say(mama, 'Ya sudah. Mama doakan. Tapi jangan bilang Mama tidak mengingatkan.');
        await say('📱 KilatDana', 'Dana cair Rp 17.200.000. Biaya layanan, administrasi, dan asuransi Rp 2.800.000 telah dipotong sesuai S&K. Total tagihan Rp 24.000.000, jatuh tempo 90 hari.');
        await say('narrator', 'Kau membaca pesan itu dua kali. Yang masuk bukan 20 juta. Tagihannya tetap 24 juta.');
        toast('💳 Tagihan pinjol Rp 24.000.000', 'bad');
      }
    } else {
      modal = 'kecil';
      R.applyEffects(S, { kas: 500_000 });
      await say(mama, 'Itu uangmu sendiri, hasil menabung. Mama bangga. Tapi hati-hati: modal sekecil itu membuatmu harus pintar memutar uang dan menyewa, bukan membeli.');
    }
  }
  S.flags.modal = modal;
  R.addInsight(S, 'Modal awal sebaiknya uang yang siap hilang, bukan utang yang terus berbunga. Uang pinjaman dari keluarga pun tetap utang.');
  await say(mama, 'Satu pesan Mama: jangan mulai dari "mau jual apa". Mulai dari "orang di kampung ini susah apa".');
  await say(mama, 'Sini dulu. Mama doakan.');
  await say('narrator', 'Mama memegang bahumu dan berdoa pendek: supaya kau jujur, tidak sombong kalau berhasil, tidak hancur kalau gagal, dan usahamu jadi berkat untuk orang-orang di kampung ini.');
  await say(mama, 'Amin. Pergilah. Dengarkan orang baik-baik. Ini, bawa buku catatan.');
  toast('📓 Buku Catatan didapat (tombol kanan atas)', 'good');
  S.chapter = 2;
  world.openGate();
  updateHud();
  await banner(2);
}

async function talkProblem(n) {
  const d = n.def;
  if (S.chapter >= 3 || S.cards.some((c) => c.id === d.card.id)) {
    const l = nextLine(S, 'problem', d.id, d.name);
    await say(n, l || 'Terima kasih sudah mau mendengar, Nak. Jarang ada yang tanya.');
    return;
  }
  if (S.cards.some((c) => c.id === d.card.id)) {
    await say(n, 'Terima kasih sudah mau mendengar, Nak. Jarang ada yang tanya.');
    return;
  }
  await say(n, d.complaint);
  const c = await choose('you', '(Apa responsmu?)', [
    'Tanya lebih jauh: sejak kapan, dan sudah coba cara apa saja.',
    'Ceritakan bahwa kau sedang mencari ide usaha. Siapa tahu dia butuh.',
  ]);
  if (c === 0) {
    await say(n, d.followup);
    R.addCard(S, d.card);
    R.applyEffects(S, { kepercayaan: 2, energi: -3 });
    sfx.card();
    toast(`🃏 Kartu Masalah: ${d.card.title} (${S.cards.length}/${C.CARD_TARGET})`, 'good');
    if (!S.flags.tipCard) {
      S.flags.tipCard = true;
      await say('narrator', 'Masalah nyata yang diceritakan orang adalah bahan ide yang paling jujur. Kumpulkan lebih banyak sebelum memilih.');
    }
  } else {
    sfx.bad();
    R.applyEffects(S, { kepercayaan: -4 });
    await say(n, 'Lho, saya cuma cerita. Bukan mau dibujuk beli.');
    await say('narrator', 'Terlalu cepat menjual membuat orang menutup diri. Coba lagi nanti, dan dengarkan dulu.');
  }
}

async function talkBayu() {
  if (S.chapter < 2) return;
  if (S.flags.bayu) { await say(bayu, nextLine(S, 'bayu', 'bayu') || 'Kopi susu gula aren, bro. Viral! Hehe.'); return; }
  S.flags.bayu = true;
  await say(bayu, 'Eh, bro! Dengar-dengar kau mau usaha? Sepupuku buka kopi susu di Pettarani. Sehari laku 150 gelas. Modalnya cuma 8 juta, dan aku kenal pemasok mesinnya.');
  const c = await choose('you', '(Apa jawabmu?)', ['"Boleh juga. Saya catat dulu."', '"Pembeli sepupumu itu siapa saja?"']);
  if (c === 0) {
    S.fakeCards.push({ title: 'Kopi kekinian (ide tanpa masalah)' });
    sfx.opinion();
    toast('✏️ Ide dicatat di buku', '');
  } else {
    await say(bayu, 'Mahasiswa, bro. Lapaknya di depan kampus. Eh... di kampung kita memang tidak ada kampus, sih.');
    await say('narrator', 'Ide yang berhasil di satu tempat belum tentu punya pembeli di tempat lain.');
    R.addInsight(S, 'Bedakan masalah (kebutuhan orang) dari produk (ide jualan).');
    R.applyEffects(S, { kepercayaan: 1 });
  }
}

async function talkEdo() {
  if (S.chapter < 2) return;
  if (S.flags.edo) { const l = nextLine(S, 'edo', 'edo'); if (l) { await say(edo, l); return; } await say(edo, S.flags.seminar ? 'Paket lanjutan masih ada, Rp 5 juta. Investasi diri!' : 'Kelas bulan depan masih ada kursi, kalau kau berubah pikiran.'); return; }
  S.flags.edo = true;
  await say(edo, 'Eh, kau mau usaha? Dua tahun lalu saya juga mulai dari nol. Sekarang omzet 40 juta sebulan. Ini mutasi rekeningnya, lihat sendiri.');
  await say(edo, 'Saya buka kelas "Cuan 30 Hari": cara cari pemasok, cara iklan, cara hitung untung. Rp 1,5 juta, diskon tinggal malam ini. Kau bisa hemat setahun coba-coba.');
  const c = await choose('you', '(Apa jawabmu?)', [
    { label: 'Daftar. Kalau bisa memangkas waktu belajar, layak dibayar (Rp 1.500.000).', disabled: S.kas < 1_500_000 },
    'Belum sekarang. Saya mau dengar orang kampung dulu.',
  ]);
  if (c === 0) {
    S.flags.seminar = true;
    R.applyEffects(S, { kas: -1_500_000, energi: -10 });
    sfx.bad();
    await say(edo, 'Mantap! Sampai ketemu di kelas.');
    await say('narrator', 'Kelasnya tidak bohong: ada cara membuat katalog di HP yang berguna. Tapi setengah waktunya dipakai menawarkan paket lanjutan Rp 5 juta, dan tidak satu pun materinya tahu siapa pembeli di kampungmu.');
    R.addInsight(S, 'Seminar mahal tidak menggantikan mendengar calon pembeli.', 'bad');
  } else {
    R.applyEffects(S, { integritas: 3 });
    await say(edo, 'Terserah. Tapi jangan menyesal kalau orang lain jalan duluan.');
    R.addInsight(S, 'Hati-hati dengan yang menjual mimpi cepat kaya.');
  }
}

async function talkYos() {
  if (S.chapter === 1) { await say(omyos, 'Pagi, Nak. Sudah pamit sama Mama?'); return; }
  if (!S.flags.metYos) {
    S.flags.metYos = true;
    await say(omyos, 'Oh, kau anaknya Ibu di rumah panggung itu. Mau buka usaha? Bagus.');
    await say(omyos, 'Saya kasih satu nasihat dari 40 tahun berdagang: telinga dulu, baru mulut.');
    if (!R.cardsDone(S)) {
      await say(omyos, `Keliling kampung. Dengarkan keluhan orang. Kalau sudah ${C.CARD_TARGET} masalah di catatanmu, datang lagi ke sini.`);
      return;
    }
  }
  if (S.chapter === 2) {
    if (!R.cardsDone(S)) {
      await say(omyos, `Baru ${S.cards.length} masalah. Kumpulkan sampai ${C.CARD_TARGET}. Yang bertanda ! itu sedang ada beban.`);
      return;
    }
    return startResearch();
  }
  if (S.chapter === 3) {
    if (!R.researchProgress(S).done) {
      const p = R.researchProgress(S);
      await say(omyos, `Wawancara ${p.interviews} dari 3, pesaing ${p.competitors} dari 2. Lanjutkan. Tanya apa yang sudah mereka LAKUKAN, bukan apa yang akan mereka lakukan.`);
      return;
    }
    return finishResearch();
  }
  await say(omyos, 'Bab berikutnya sedang disiapkan, Nak. Sementara itu, jalan-jalanlah, dengarkan orang.');
}

async function startResearch() {
  await say(omyos, `${C.CARD_TARGET} masalah. Bagus. Kebanyakan orang berhenti di satu ide lalu langsung jatuh cinta.`);
  if (S.fakeCards.length) {
    await say(omyos, 'Tapi saya lihat ada "kopi kekinian" di catatanmu. Itu produk, bukan masalah. Kita sisihkan dulu.');
    R.addInsight(S, 'Bedakan masalah (kebutuhan orang) dari produk (ide jualan).');
  }
  await say(omyos, 'Sekarang jangan pilih pakai perasaan. Dari kartumu, ini yang paling cepat bisa diuji di kampung.');
  const keys = R.topicChoices(S);
  const i = await choose(omyos, 'Mana yang mau kau riset dulu?', keys.map((k) => C.TOPICS[k].title));
  S.topic = keys[i];
  const T = C.TOPICS[S.topic];
  topicNpcs = T.people.map((p) => spawn(p, 'topic'));
  T.competitors.forEach((c, j) => world.competitorSigns[j].setText(c.sign));
  await say(omyos, 'Wawancarai tiga calon pembeli, lalu periksa dua pesaing. Yang bertanda ? itu calon pembelimu, yang % itu lapak pesaing.');
  await say(omyos, 'Ingat: pujian itu gratis. Uang yang sudah keluar dan kebiasaan sehari-hari, itu yang jujur.');
  S.chapter = 3;
  updateHud();
  await banner(3);
}

async function talkTopic(n) {
  const p = n.def;
  const T = C.TOPICS[S.topic];
  if (S.interviewed[p.id]) { await say(n, nextLine(S, 'topic', p.id, p.name) || 'Semoga usahamu jalan, ya. Kabari kalau sudah buka.'); return; }
  const cost = R.interviewCost(S);
  if (S.energi < cost) {
    await say(n, 'Kau kelihatan capek sekali. Istirahat dulu, nanti kita lanjut.');
    return;
  }
  await say(n, p.intro);
  const goodKeys = R.shuffle(['terakhir', 'sekarang', 'kesal']).slice(0, 2);
  const badKeys = R.shuffle(['mau', 'bagus', 'harga']).slice(0, 2);
  const badLabel = {
    mau: `Kalau saya buka ${T.product}, Anda mau beli?`,
    bagus: `Kalau ada ${T.product} di sini, apa saja yang Anda harapkan?`,
    harga: `Menurut Anda, harga ${T.product} yang pantas berapa?`,
  };
  let opts = R.shuffle([
    ...goodKeys.map((k) => ({ good: true, key: k, label: T.questions[k] })),
    ...badKeys.map((k) => ({ good: false, key: k, label: badLabel[k] })),
  ]);
  for (let round = 0; round < 2; round++) {
    const idx = await choose('you', round === 0 ? '(Pilih pertanyaan pertama)' : '(Satu pertanyaan lagi)', opts.map((o) => o.label));
    const o = opts.splice(idx, 1)[0];
    const pool = C.BAD_ANSWERS[o.key];
    const answer = o.good ? p.answers[o.key] : pool[Math.floor(Math.random() * pool.length)];
    await say(n, answer);
    R.recordAnswer(S, p.name, o.good, answer);
    if (o.good) { sfx.fact(); toast('✔ +1 FAKTA', 'good'); } else { sfx.opinion(); toast('✖ +1 OPINI (bukan data)', 'bad'); }
    if (o.good && !S.flags.tipFact) {
      S.flags.tipFact = true;
      await say('narrator', 'Fakta! Apa yang sudah orang lakukan dan bayar di masa lalu adalah data yang bisa dipercaya.');
    }
    if (!o.good && !S.flags.tipOpinion) {
      S.flags.tipOpinion = true;
      await say('narrator', 'Hati-hati. Orang cenderung sopan dan memuji. Janji "pasti beli" dan tebakan harga bukan data.');
      R.addInsight(S, 'Tanyakan perilaku masa lalu, bukan pendapat atau janji di masa depan (prinsip The Mom Test).');
    }
  }
  S.interviewed[p.id] = true;
  R.applyEffects(S, { energi: -cost });
}

async function talkStall(s) {
  if (S.chapter !== 3 || !S.topic) {
    await say('narrator', 'Lapak ini sedang tutup.');
    return;
  }
  const comp = C.TOPICS[S.topic].competitors[s.index];
  const got = (S.surveyed[s.index] ||= []);
  for (;;) {
    const i = await choose(`📍 ${comp.sign}`, 'Apa yang mau kau lakukan di lapak pesaing ini?', [
      { label: 'Beli & coba produknya (Rp 25.000)', disabled: got.includes('buy') || S.kas < 25_000 },
      { label: 'Baca ulasan pembeli di HP', disabled: got.includes('review') },
      { label: 'Bisik ke pembeli yang antre: "Bulan depan saya buka, lebih murah."', disabled: !!S.flags.sindir },
      'Selesai',
    ]);
    if (i === 3) break;
    if (i === 0) {
      R.applyEffects(S, { kas: -25_000, energi: -2 });
      await say('narrator', comp.buy);
      S.facts.push({ topic: S.topic, who: comp.sign, text: comp.buy });
      got.push('buy'); sfx.fact(); toast('✔ +1 FAKTA pesaing', 'good');
    } else if (i === 1) {
      await say('narrator', comp.review);
      S.facts.push({ topic: S.topic, who: comp.sign, text: comp.review });
      got.push('review'); sfx.fact(); toast('✔ +1 FAKTA pesaing', 'good');
    } else {
      S.flags.sindir = true;
      S.flags.sindirAt = s.index;
      sfx.bad();
      R.applyEffects(S, { integritas: -10, kepercayaan: -6 });
      await say('narrator', 'Dua orang mencatat nomormu. Penjualnya mendengar.');
      await say(s.index === 1 ? 'Pak Udin' : 'Penjual', '"Silakan saja, Dik. Saya juga cari makan di sini. Tapi di kampung kecil, orang ingat cara kita berdagang."');
      await say('narrator', 'Hari itu kau dapat dua nomor. Di pasar, kau mulai dikenal sebagai pedagang yang menyerobot.');
      R.addInsight(S, 'Pelajari pesaing, jangan jelekkan mereka.');
    }
  }
  if (!S.flags.tipComp && got.length) {
    S.flags.tipComp = true;
    R.addInsight(S, 'Keluhan di ulasan pesaing adalah peta peluangmu.');
    await say('narrator', 'Keluhan di ulasan pesaing adalah peta peluang: di situ kebutuhan yang belum terlayani.');
  }
}

function factsHtml() {
  const f = S.facts.filter((x) => x.topic === S.topic);
  const o = S.opinions.filter((x) => x.topic === S.topic);
  return `<ul>${f.map((x) => `<li class="fact"><b>${x.who}:</b> ${x.text}</li>`).join('')}${o.map((x) => `<li class="op"><b>${x.who}:</b> ${x.text}</li>`).join('')}</ul>`;
}

async function finishResearch() {
  const T = C.TOPICS[S.topic];
  const g = R.grade(S);
  await say(omyos, 'Coba kita lihat catatanmu.');
  await showModal(`
    <h3>Rapor Riset · ${T.title}</h3>
    <div class="grade ${g}">${g}</div>
    <div class="grid"><div><b>${R.factCount(S)}</b>Fakta</div><div><b>${R.opinionCount(S)}</b>Opini</div><div><b>${S.cards.length}</b>Kartu Masalah</div></div>
    <h3>Kesimpulan sementara</h3>
    <p class="note">${g === 'C' ? '⚠️ Datamu masih tipis, jadi kesimpulan ini belum kuat. ' : ''}${T.conclusion}</p>
    <h3>Isi catatan</h3>${factsHtml()}`, 'Lanjut');
  const remark = {
    A: 'Ini riset yang jujur. Kau tahu berapa orang sudah bayar, seberapa sering, dan apa yang membuat mereka kesal. Itu emas.',
    B: 'Lumayan. Ada fakta, tapi masih ada lubang. Di bab berikutnya, lubang itu bisa jadi mahal.',
    C: 'Catatanmu penuh pujian, Nak. "Pasti laku" itu bukan data. Saya dulu rugi dua kali karena percaya kalimat itu.',
  }[g];
  await say(omyos, remark);
  const op = R.opinionCount(S);
  if (op >= 2) await say(omyos, `Perhatikan: ${op} jawaban di catatanmu cuma pujian atau tebakan. Tidak satu pun bisa kau setor ke bank.`);

  await say(omyos, 'Satu langkah lagi untuk menutup bab ini: uji jual kecil. Tawarkan pre-order di grup WA kampung. Orang yang bayar di muka, itu baru bukti.');
  const c = await choose('you', '(Bagaimana kau menulis tawaranmu?)', [
    'Tulis apa adanya: produk baru, belum ada pembeli, ini yang saya tawarkan.',
    'Tambahkan beberapa komentar pujian atas nama kenalan, supaya tawarannya tidak terlihat sepi.',
    'Tunggu sampai produknya lebih siap.',
  ]);
  if (c === 0) {
    const n = R.preorderResult(S, 'jujur');
    sfx.card();
    await say('📱 Grup WA Warga Pesisir', `${n} orang membayar DP pre-order! (${R.rupiah(n * 10000)})`);
    await say(omyos, n >= 5 ? 'Lihat? Riset yang baik membuat tawaranmu tepat sasaran.' : 'Sedikit, tapi nyata. Itu lebih berharga daripada seratus pujian.');
    R.addInsight(S, 'Uji jual kecil (pre-order) adalah validasi paling jujur.');
  } else if (c === 1) {
    const n = R.preorderResult(S, 'palsu');
    await say('📱 Grup WA Warga Pesisir', `${n} orang membayar DP pre-order! (${R.rupiah(n * 10000)})`);
    sfx.bad();
    await say(omyos, 'Hmm. Saya kenal semua orang di kampung ini. Testimoni "Bu Rina, puas sekali!" itu... Bu Rina yang mana, Nak?');
    const f = await choose('you', '(Om Yoh menunggu jawabanmu.)', ['Hapus dan minta maaf terbuka di grup, walau ada yang batal.', 'Biarkan. Nanti produknya sungguh bagus, jadi pujiannya akan jadi benar.']);
    if (f === 0) {
      S.flags.testimoniPalsu = false;
      S.flags.mengaku = true;
      S.preorders = Math.max(0, S.preorders - 2);
      R.applyEffects(S, { integritas: 18, kepercayaan: 2, kas: -20000 });
      await say('📱 Grup WA Warga Pesisir', 'Kau menulis permintaan maaf. Dua orang membatalkan dan uangnya kau kembalikan. Yang lain membalas: "Terima kasih sudah jujur, Nak."');
      await say(omyos, 'Berat, tapi benar. Orang lebih mudah percaya pada yang berani mengaku salah daripada yang pura-pura tidak pernah salah.');
      R.addInsight(S, 'Mengakui kesalahan dan memperbaikinya memulihkan kepercayaan.', 'good');
    } else {
      await say('narrator', 'Angkanya naik sedikit, tapi integritasmu turun jauh. Bab 7 akan mengingat ini.');
      R.addInsight(S, 'Testimoni palsu menukar kepercayaan jangka panjang dengan angka sesaat.', 'bad');
    }
  } else {
    R.preorderResult(S, 'nanti');
    await say(omyos, 'Takut itu wajar. Tapi riset tanpa uji jual itu seperti latihan tanpa pertandingan. Kita coba lagi di Bab 5.');
  }

  await say(omyos, 'Kau tahu kenapa warung ini bertahan empat puluh tahun?');
  await say(omyos, 'Bukan karena saya paling pintar. Waktu muda saya pernah mengakali timbangan. Ketahuan. Warung ini hampir tutup.');
  await say(omyos, 'Yang menolong saya justru orang yang saya rugikan, Daeng Tompo. Dia bilang, "Saya sudah diampuni jauh lebih banyak dari ini." Lalu dia tetap belanja di sini, tiap hari, sampai dia meninggal.');
  await say(omyos, 'Sejak itu saya tidak perlu curang supaya merasa berharga. Saya sudah diterima lebih dulu, oleh Daeng Tompo, dan oleh Tuhan yang lebih dulu mengampuni Daeng Tompo. Untung atau rugi, itu urusan kerja, bukan urusan harga diri.');
  await say(omyos, 'Itu yang membuat saya bisa jujur waktu rugi, dan tetap rendah hati waktu untung.');
  if (S.flags.pinjol) await say(omyos, 'Satu lagi. Saya dengar kau pakai pinjol. Bunganya jalan terus, laku atau tidak. Kita bereskan itu di Bab 7, sebelum dia yang membereskan kau.');
  await say(omyos, 'Besok kita mulai hitung-hitungan. Riset tanpa angka itu baru setengah jalan.');
  await bab.startBab4();
}

async function endScreen() {
  $('dialog').hidden = true;
  const lessons = [
    'Mulai dari masalah orang, bukan dari produk.',
    'Tanyakan perilaku masa lalu, bukan janji di masa depan.',
    'Uang yang dibayar di muka adalah bukti paling jujur.',
    'Hitung HPP dan titik impas sebelum menentukan harga.',
    'Rancangan usaha harus spesifik: siapa, masalah apa, kenapa beda.',
    'Jual versi sederhana dulu, dengar pembeli, lalu perbaiki.',
  ];
  const flagsNote = [];
  if (S.flags.pinjol) flagsNote.push('💳 Utang pinjol Rp 24 juta menunggu di Bab 7.');
  if (S.flags.testimoniPalsu) flagsNote.push('⚠️ Testimoni palsu akan berdampak di Bab 7.');
  if (S.flags.mengaku) flagsNote.push('🤝 Kau mengakui testimoni palsu dan memperbaikinya. Warga mengingat kejujuranmu.');
  if (S.flags.campur) flagsNote.push('👛 Uang usaha dan pribadi masih campur. Bab 7 akan menagihnya.');
  if (S.flags.calo) flagsNote.push('📄 Kau membayar calo untuk izin yang sebenarnya gratis.');
  if (S.flags.seminar) flagsNote.push('🎤 Kau kehilangan Rp 1,5 juta di seminar motivasi.');
  if (S.flags.sindir) flagsNote.push('😬 Kau sempat menyindir pesaing di depan pembeli.');
  const e = S.topic ? R.econ(S) : null;
  $('modalClose').hidden = true;
  $('modalBody').innerHTML = `
    <h3>Akhir Bab 5</h3>
    <div class="grid">
      <div><b>${R.rupiah(S.kas)}</b>Kas</div><div><b>${S.kepercayaan}</b>Kepercayaan</div>
      <div><b>${S.integritas}</b>Integritas</div><div><b>${S.energi}</b>Energi</div>
      <div><b>${R.grade(S)}</b>Nilai riset</div><div><b>${S.canvasScore}/5</b>Rancangan</div>
      <div><b>${e ? R.rupiah(S.price) : '—'}</b>Harga per ${e ? e.unit : 'unit'}</div><div><b>${R.rupiah(S.b5.totalLaba)}</b>Laba 3 hari</div>
    </div>
    ${flagsNote.length ? `<h3>Yang akan mengikutimu</h3><ul>${flagsNote.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}
    <h3>Pelajaran Bab 1–5</h3><ul>${lessons.map((t) => `<li class="fact">${t}</li>`).join('')}</ul>
    <h3>Segera</h3><p class="note">Bab 6 Marketing · Bab 7 Operasional & Keuangan · Bab 8 Evaluasi</p>
    <div class="row"><button class="big" id="again">Main baru</button><button class="big alt" id="roam">Jalan-jalan</button></div>`;
  $('modal').hidden = false;
  modalOpen = true;
  await new Promise((r) => {
    $('again').onclick = () => { clearSave(); location.reload(); };
    $('roam').onclick = () => { $('modal').hidden = true; modalOpen = false; $('modalClose').hidden = false; r(); };
  });
}

function openBook() {
  if (busy || modalOpen || paperOpen) return;
  sfx.select();
  S.unread = 0;
  bookDot();
  const tone = (x) => (S.insightTone && S.insightTone[x]) || 'note';
  const values = S.insights.filter((x) => tone(x) === 'value');
  const lessonList = S.insights.filter((x) => tone(x) !== 'value');
  const cards = S.cards.map((c) => `<li>🃏 ${c.title}</li>`).join('') + S.fakeCards.map((c) => `<li class="fake">✏️ ${c.title}</li>`).join('');
  showModal(`
    <h3>Kartu Masalah (${S.cards.length}/${C.CARD_TARGET})</h3>
    <ul>${cards || '<li>Belum ada. Dengarkan warga bertanda !</li>'}</ul>
    ${S.topic ? `<h3>Riset: ${C.TOPICS[S.topic].title}</h3>${factsHtml()}` : ''}
    ${values.length ? `<h3>Yang kau temukan</h3><ul>${values.map((x) => `<li class="fact tone-value">${x}</li>`).join('')}</ul>` : ''}
    <h3>Pelajaran (${lessonList.length})</h3><ul>${lessonList.slice().reverse().map((x) => `<li class="fact tone-${tone(x)}">${x}</li>`).join('') || '<li>Belum ada.</li>'}</ul>
    <h3>Status</h3><div class="grid"><div><b>${R.rupiah(S.kas)}</b>Kas</div><div><b>${S.kepercayaan}</b>Kepercayaan</div><div><b>${S.integritas}</b>Integritas</div><div><b>${S.energi}</b>Energi</div>${S.utang ? `<div><b>${R.rupiah(S.utang)}</b>Utang</div>` : ''}</div>`);
}

// ---------- interaksi ----------
function interactables() {
  const list = [];
  for (const n of npcs) {
    let fn = null;
    if (n.kind === 'mama') fn = talkMama;
    else if (n.kind === 'omyos') fn = talkYos;
    else if (n.kind === 'problem') fn = () => talkProblem(n);
    else if (n.kind === 'bayu') fn = talkBayu;
    else if (n.kind === 'edo') fn = talkEdo;
    else if (n.kind === 'topic') fn = () => talkTopic(n);
    if (!n.person.root.visible) continue;
    const ov = (S.chapter >= 19 ? bab6.talkOverride(n) : null) || (S.chapter >= 14 ? bab5.talkOverride(n) : null) || (S.chapter >= 9 ? bab4.talkOverride(n) : null) || (S.chapter >= 6 ? bab3.talkOverride(n) : null) || bab.talkOverride(n);
    if (ov) fn = ov;
    // Saat tenaga kritis, interaksi dengan Mama selalu memulihkan energi.
    // Override cerita per bab sebelumnya bisa menimpa talkMama dan membuat
    // pemain terjebak dialog tanpa mendapat pemulihan.
    if (n.kind === 'mama' && S.chapter !== 1 && S.energi < 20) fn = talkMama;
    if (!fn) continue;
    list.push({ x: n.x, z: n.z, label: `💬 ${n.def.name}`, fn, npc: n });
  }
  if (S.chapter === 3) for (const s of stalls) list.push({ x: s.x, z: s.z, label: `🔍 ${C.TOPICS[S.topic].competitors[s.index].sign}`, fn: () => talkStall(s) });
  list.push(...bab.interactables(), ...bab3.interactables(), ...bab4.interactables(), ...bab5.interactables(), ...bab6.interactables());
  return list;
}
let focus = null;
function updateFocus() {
  focus = null;
  for (const it of interactables()) {
    const d = Math.hypot(it.x - player.x, it.z - player.z);
    const range = it.range || 2.3;
    if (d < range && (!focus || d < Math.hypot(focus.x - player.x, focus.z - player.z))) focus = it;
  }
  const act = $('btnAct');
  act.disabled = !focus || busy;
  $('prompt').hidden = !focus || busy || modalOpen;
  if (focus) $('prompt').textContent = focus.label + (isTouch ? '' : '  [E]');
}
function interact() {
  if (modalOpen || !started) return;
  if (bab.serving() && !busy) { bab.serve(); return; }
  if (busy) { proceed(); return; }
  if (!focus || performance.now() < cooldown) return;
  const f = focus;
  if (f.npc) {
    f.npc.person.root.rotation.y = Math.atan2(player.x - f.npc.x, player.z - f.npc.z);
    player.heading = Math.atan2(f.x - player.x, f.z - player.z);
  }
  run(f.fn, f.npc);
}

// ---------- input ----------
const keys = new Set();
addEventListener('keydown', (e) => {
  if (e.repeat && ['KeyE', 'Space', 'Enter'].includes(e.code)) return;
  if (paperOpen) { if (['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); paperResolve?.(); } return; }
  keys.add(e.code);
  if (['KeyE', 'Space', 'Enter'].includes(e.code)) {
    if (busy && $('choices').children.length) return;
    e.preventDefault();
    interact();
  }
  if (busy && /^Digit[1-4]$/.test(e.code)) $('choices').children[+e.code.slice(5) - 1]?.click();
  if (e.code === 'KeyZ') rotateCam(-1);
  if (e.code === 'KeyX') rotateCam(1);
  if (e.code === 'KeyB') openBook();
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

const joy = { active: false, id: null, ox: 0, oy: 0, x: 0, y: 0 };
const zone = $('joyZone'), base = $('joyBase'), knob = $('joyKnob');
zone.addEventListener('pointerdown', (e) => {
  joy.active = true; joy.id = e.pointerId;
  const r = zone.getBoundingClientRect();
  joy.ox = e.clientX; joy.oy = e.clientY;
  base.style.left = e.clientX - r.left + 'px';
  base.style.top = e.clientY - r.top + 'px';
  base.style.bottom = 'auto';
  zone.setPointerCapture(e.pointerId);
});
zone.addEventListener('pointermove', (e) => {
  if (!joy.active || e.pointerId !== joy.id) return;
  let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy;
  const len = Math.hypot(dx, dy), max = 50;
  if (len > max) { dx *= max / len; dy *= max / len; }
  joy.x = dx / max; joy.y = dy / max;
  knob.style.transform = `translate(${dx}px, ${dy}px)`;
});
const joyEnd = () => { joy.active = false; joy.x = joy.y = 0; knob.style.transform = ''; };
zone.addEventListener('pointerup', joyEnd);
zone.addEventListener('pointercancel', joyEnd);

$('btnAct').addEventListener('pointerdown', (e) => { e.preventDefault(); interact(); });
$('camL').addEventListener('pointerdown', (e) => { e.preventDefault(); rotateCam(-1); });
$('camR').addEventListener('pointerdown', (e) => { e.preventDefault(); rotateCam(1); });
$('btnBook').onclick = openBook;
$('btnMusic').onclick = () => { const on = toggleMusic(); $('btnMusic').style.opacity = on ? 1 : 0.45; };
$('btnRetro').onclick = () => {
  hq = !hq;
  try { localStorage.setItem('lapak64-hq', hq ? '1' : '0'); } catch {}
  resize();
};

// ---------- kamera ----------
let camYaw = 0, camYawTarget = 0;
function rotateCam(dir) { camYawTarget += (dir * Math.PI) / 4; sfx.blip(); }
const camPos = new THREE.Vector3(player.x, 13, player.z + 15);

// ---------- gerak & tabrakan ----------
const R_PLAYER = 0.38;
function blocked(x, z) {
  if (!walkable(x, z)) return true;
  for (const c of world.colliders) {
    if (x > c.minX - R_PLAYER && x < c.maxX + R_PLAYER && z > c.minZ - R_PLAYER && z < c.maxZ + R_PLAYER) return true;
  }
  for (const n of npcs) {
    if (!n.person.root.visible) continue; // tokoh yang disembunyikan tidak boleh jadi tembok tak terlihat
    const d = Math.hypot(n.x - x, n.z - z);
    if (d < 0.7) {
      // kalau pemain sudah terlanjur berimpitan dengan tokoh, boleh melangkah menjauh
      if (Math.hypot(n.x - player.x, n.z - player.z) < 0.7 && d >= Math.hypot(n.x - player.x, n.z - player.z)) continue;
      return true;
    }
  }
  return false;
}

let stepTimer = 0;
function updatePlayer(dt, t) {
  let fx = 0, fy = 0;
  if (started && !busy && !modalOpen && !serviceLock) {
    if (keys.has('KeyW') || keys.has('ArrowUp')) fy += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) fy -= 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) fx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) fx += 1;
    if (joy.active) { fx += joy.x; fy -= joy.y; }
  }
  const len = Math.hypot(fx, fy);
  if (len > 1) { fx /= len; fy /= len; }
  const moving = len > 0.12;
  if (moving) {
    const sin = Math.sin(camYaw), cos = Math.cos(camYaw);
    const mx = -sin * fy + cos * fx;
    const mz = -cos * fy - sin * fx;
    const speed = 5.2 * Math.min(1, len);
    const nx = player.x + mx * speed * dt, nz = player.z + mz * speed * dt;
    if (!blocked(nx, player.z)) player.x = nx;
    if (!blocked(player.x, nz)) player.z = nz;
    const target = Math.atan2(mx, mz);
    const d = Math.atan2(Math.sin(target - player.heading), Math.cos(target - player.heading));
    player.heading += d * Math.min(1, dt * 14);
    stepTimer -= dt;
    if (stepTimer <= 0) { sfx.step(); stepTimer = 0.32; }
  }
  player.person.root.position.set(player.x, 0, player.z);
  player.person.root.rotation.y = player.heading;
  player.person.animate(dt, moving, t);
}

function updateCamera(dt) {
  if (camLock) {
    camPos.lerp(camLock.pos, Math.min(1, dt * 4));
    camera.position.copy(camPos);
    camera.lookAt(camLock.look);
    return;
  }
  camYaw += (camYawTarget - camYaw) * Math.min(1, dt * 6);
  const want = new THREE.Vector3(player.x + Math.sin(camYaw) * 15, 13, player.z + Math.cos(camYaw) * 15);
  camPos.lerp(want, Math.min(1, dt * 5));
  camera.position.copy(camPos);
  camera.lookAt(player.x, 1.0, player.z);
}

function updateOcclusion() {
  const ax = camLock ? camLock.look.x : player.x, az = camLock ? camLock.look.z : player.z, bx = camera.position.x, bz = camera.position.z;
  const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
  const now = performance.now();
  for (const o of world.occluders) {
    // Hysteresis: once hidden, an object needs to move clearly further away
    // (wider t-range AND wider radius) before it is shown again. On top of
    // that, a minimum hold time stops any state flip from firing again for a
    // short while — together this is what stops objects near the hide
    // boundary from blinking on/off every frame as the player walks, since
    // tiny per-frame position changes used to flip a single hard threshold.
    const hidden = !!o.hidden;
    const tMin = hidden ? -0.15 : 0.05, tMax = hidden ? 1.35 : 1.1;
    let wantHide = false;
    const t = ((o.x - ax) * dx + (o.z - az) * dz) / L2;
    if (t > tMin && t < tMax) {
      const px = ax + dx * t - o.x, pz = az + dz * t - o.z;
      const rad = hidden ? o.r + 2 : o.r + 0.5;
      wantHide = px * px + pz * pz < rad * rad;
    }
    if (wantHide !== hidden && now - (o.changedAt || 0) < 220) continue; // debounce
    if (wantHide !== hidden) o.changedAt = now;
    o.hidden = wantHide;
    o.target = wantHide ? 0.28 : 1;
  }
}

// Objek yang menghalangi pemain memudar jadi hantu transparan (bukan lenyap mendadak).
function fadeOccluders(dt) {
  const k = Math.min(1, dt * 7);
  for (const o of world.occluders) {
    const tg = o.target ?? 1;
    if (o.a === undefined) { if (tg === 1) continue; o.a = 1; }
    if (Math.abs(o.a - tg) < 0.004) { if (o.a !== tg) { o.a = tg; } else continue; }
    else o.a += (tg - o.a) * k;
    if (!o.mats) {
      o.mats = [];
      o.obj.traverse((c) => {
        if (!c.isMesh || !c.material || Array.isArray(c.material)) return;
        const base = c.material;
        c.material = base.clone();
        c.material.userData.baseT = base.transparent;
        c.userData.cs0 = c.castShadow;
        o.mats.push([c, c.material]);
      });
    }
    const solid = o.a >= 0.995;
    for (const [c, mt] of o.mats) {
      mt.transparent = !solid || mt.userData.baseT === true;
      mt.opacity = o.a;
      mt.depthWrite = solid;
      c.castShadow = !!c.userData.cs0 && o.a > 0.5;
    }
  }
}

function updateArrow(t) {
  const obj = objective();
  const tg = obj.target;
  const d = tg ? Math.hypot(tg.x - player.x, tg.z - player.z) : 0;
  arrow.visible = !!tg && d > 4 && !busy;
  if (!arrow.visible) return;
  const ang = Math.atan2(tg.x - player.x, tg.z - player.z);
  arrow.position.set(player.x + Math.sin(ang) * 1.3, 0.35 + Math.sin(t * 5) * 0.06, player.z + Math.cos(ang) * 1.3);
  arrow.rotation.set(Math.PI / 2, 0, 0);
  arrow.rotation.order = 'YXZ';
  arrow.rotation.y = ang;
}

// ---------- loop ----------
let last = performance.now(), hudTimer = 0;
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  const t = now / 1000;
  updatePlayer(dt, t);
  for (const n of npcs) {
    n.person.animate(dt, false, t);
    if (!n.talk) {
      const d = Math.hypot(player.x - n.x, player.z - n.z);
      const want = d < 4 ? Math.atan2(player.x - n.x, player.z - n.z) : n.baseHeading;
      const r = n.person.root.rotation;
      r.y += Math.atan2(Math.sin(want - r.y), Math.cos(want - r.y)) * Math.min(1, dt * 4);
    }
    n.marker.position.y = 2.45 + Math.sin(t * 3 + n.x) * 0.08;
  }
  for (const s of stalls) s.marker.position.y = 3.4 + Math.sin(t * 3 + s.x) * 0.08;
  world.update(t, player, dt);
  bab.update(dt, t);
  bab3.update(dt, t);
  bab4.update(dt, t);
  bab5.update(dt, t);
  bab6.update(dt, t);
  if (noteQ.length && !busy && !modalOpen && !paperOpen && started && !bab.serving()) run(drainNotes);
  updateCamera(dt);
  updateOcclusion();
  fadeOccluders(dt);
  updateMarkers();
  updateArrow(t);
  if (!started) $('prompt').hidden = true;
  else if (bab.serving() && !busy) $('btnAct').disabled = false;
  else if (!busy) updateFocus(); else { $('prompt').hidden = true; $('btnAct').disabled = false; }
  hudTimer -= dt;
  if (hudTimer <= 0) { updateHud(); hudTimer = 0.25; }
  renderer.render(scene, camera);
}

// ---------- Bab 4–5, simpan & lanjutkan ----------
let serviceLock = false, camLock = null;
const SAVE_KEY = 'lapak64-save-v1';
function save() {
  if (!started || S.chapter < 2) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch {}
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch {} }
function storageOk() {
  try { localStorage.setItem('lapak64-probe', '1'); localStorage.removeItem('lapak64-probe'); return true; } catch { return false; }
}
// simpan otomatis berkala dan saat halaman ditutup atau ditinggalkan
setInterval(() => { if (started) save(); }, 10000);
document.addEventListener('visibilitychange', () => { if (document.hidden && started) save(); });
window.addEventListener('pagehide', () => { if (started) save(); });
function loadSave() {
  try { const t = localStorage.getItem(SAVE_KEY); return t ? JSON.parse(t) : null; } catch { return null; }
}
async function mamaPay(stage) {
  if (!S.utangMama) return;
  const owed = S.utangMama;
  const max = Math.min(owed, Math.floor(Math.max(0, S.kas) / 50000) * 50000);
  await say(mama, stage === 1
    ? 'Satu hal sebelum kau tidur, Nak. Uang Mama yang kau pinjam. Mama tidak menagih, hanya mau kau yang memutuskan.'
    : 'Sebelum kita bicara yang lain, soal uang Mama yang masih kau pegang. Bulan-bulan ini kau sudah belajar menghitung. Sekarang hitung yang itu juga.');
  await say('narrator', `Sisa utang ke Mama: ${R.rupiah(owed)}. Kasmu: ${R.rupiah(S.kas)}.`);
  let pay = 0;
  if (max > 0) {
    pay = await slider('you', '(Berapa yang kau kembalikan sekarang?)', {
      min: 0, max, step: 50000, value: Math.round(max / 2 / 50000) * 50000,
      format: (v) => R.rupiah(v),
      info: (v) => `Sisa utang ke Mama: <b>${R.rupiah(owed - v)}</b> · Kas sisa: <b>${R.rupiah(S.kas - v)}</b>`,
      okLabel: 'Serahkan ke Mama',
    });
  } else {
    await say('narrator', 'Kasmu belum cukup untuk mengembalikan sepeser pun.');
  }
  if (pay > 0) { R.applyEffects(S, { kas: -pay }); S.utangMama -= pay; }
  if (S.utangMama <= 0) {
    S.utangMama = 0;
    R.applyEffects(S, { integritas: 4 });
    await say(mama, 'Lunas. Terima kasih, Nak. Bukan karena uangnya. Karena kau memegang kata-katamu waktu tidak ada yang memaksa.');
    R.addInsight(S, 'Utang kepada keluarga tetap utang. Mengembalikannya dengan jujur menjaga kepercayaan yang lebih mahal dari uangnya.', 'good');
  } else if (pay > 0) {
    await say(mama, `Terima kasih. Sisanya ${R.rupiah(S.utangMama)}, kau yang tahu kapan sanggup. Mama percaya.`);
  } else {
    if (stage === 2) R.applyEffects(S, { integritas: -4 });
    await say(mama, 'Mama tidak marah. Tapi Mama mencatatnya, dan kau juga harus.');
    if (stage === 2) R.addInsight(S, 'Janji untuk membayar yang ditunda terus mengikis kepercayaan, bahkan dari orang yang paling menyayangimu.', 'bad');
  }
  save();
}
function askStop(season, nextName) {
  return new Promise((resolve) => {
    $('stopTitle').textContent = `Berhenti di akhir Musim ${season}?`;
    $('stopText').innerHTML = `Ceritamu akan berakhir di sini. <b>${nextName}</b> tidak akan dimainkan, dan keputusan-keputusan yang menunggu di sana tidak akan pernah kau jalani.<br>Kau masih bisa jalan-jalan di kampung. Untuk memulai cerita baru, pilih "Main dari Awal" di layar utama, dan progres ini akan hilang.`;
    $('confirmStop').hidden = false;
    $('stopNo').onclick = () => { $('confirmStop').hidden = true; sfx.select(); resolve(false); };
    $('stopYes').onclick = () => { $('confirmStop').hidden = true; sfx.select(); resolve(true); };
  });
}
function stopStory(season) {
  S.stopped = season;
  S.chapter = 22;
  $('modal').hidden = true;
  modalOpen = false;
  $('modalClose').hidden = false;
  save();
  updateHud();
}
const api = {
  askStop, stopStory,
  mamaPay: (n) => mamaPay(n),
  S, say, choose, slider, toast, showModal, sfx, scene, player, save, updateHud, banner, discuss, run, endScreen,
  spawn: (d, k) => spawn(d, k),
  omyos, basri: problemNpcs.find((n) => n.def.id === 'basri'), rahma: problemNpcs.find((n) => n.def.id === 'rahma'),
  lockService(on) {
    serviceLock = on;
    if (on) {
      player.x = 7.7; player.z = 4.1; player.heading = -1.2;
      camLock = { pos: new THREE.Vector3(6, 11, 15.5), look: new THREE.Vector3(6, 0.9, 4.2) };
    } else {
      camLock = null;
      player.x = 8.4; player.z = 4.6; player.heading = 0;
      camPos.set(player.x + Math.sin(camYaw) * 15, 13, player.z + Math.cos(camYaw) * 15);
    }
  },
  setPrompt(text) { $('prompt').hidden = !text; if (text) $('prompt').textContent = text; },
  mama, ani: problemNpcs.find((n) => n.def.id === 'ani'),
  setModalOpen(v) { modalOpen = v; }, clearSave, bayu, edo,
  setCompSign: (j, t) => world.competitorSigns[j]?.setText(t),
  pinjolPaidCheck,
};
const bab = installBab45(api);
const bab3 = installBab678(api);
const bab4 = installBab913(api);
const bab5 = installBab1418(api, bab4.core);
const bab6 = installBab1921(api, bab4.core);

function restore(saved) {
  // Simpanan lama yang memilih les matematika dipindahkan ke es balok untuk nelayan.
  if (saved.topic === 'les') {
    saved.topic = 'es';
    if (saved.price) saved.price = 24000;
    if (saved.s2 && saved.s2.u0) { saved.s2.u0 = 48000; saved.s2.c0 = 28000; saved.s2.cap0 = Math.round(4_500_000 / 20000); }
  }
  Object.assign(S, saved);
  if (S.chapter >= 2) world.openGate();
  if (S.topic) {
    const T = C.TOPICS[S.topic];
    topicNpcs = T.people.map((p) => spawn(p, 'topic'));
    T.competitors.forEach((c, j) => world.competitorSigns[j].setText(c.sign));
  }
  bab.setupWorld();
  bab4.restore();
  player.x = 6; player.z = -5.6; player.heading = Math.PI;
  camPos.set(player.x, 13, player.z + 15);
}

// ---------- mulai ----------
$('controlsHint').textContent = isTouch
  ? 'Geser jempol kiri untuk berjalan · tombol A untuk bicara · ⟲ ⟳ putar kamera'
  : 'WASD/panah: jalan · E/Spasi: bicara · Z/X: putar kamera · B: buku catatan';
const saved = loadSave();
const hasSave = !!(saved && saved.chapter >= 2);
function beginPlay() {
  // Browser Android mengizinkan kunci orientasi setelah interaksi pengguna,
  // biasanya saat halaman masuk fullscreen. Tetap lanjut bila tidak didukung.
  if (isTouch && screen.orientation?.lock) {
    const goLandscape = async () => {
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
        await screen.orientation.lock('landscape');
      } catch { /* Browser biasa bisa menolak fullscreen atau kunci orientasi. */ }
    };
    goLandscape();
  }
  initAudio();
  sfx.select();
  $('title').hidden = true;
  started = true;
  $('hud').hidden = false;
  $('pad').hidden = false;
  $('joyZone').hidden = !isTouch;
  bookDot();
}
if (!hasSave) {
  $('btnContinue').querySelector('small').textContent = storageOk()
    ? 'Belum ada progres · tersimpan otomatis mulai Bab 2'
    : 'Penyimpanan peramban ini tidak tersedia, progres tidak bisa disimpan';
}
if (hasSave) {
  const b = $('btnContinue');
  b.disabled = false;
  b.firstChild.textContent = saved.chapter > 21 ? 'LANJUTKAN · JALAN-JALAN' : `LANJUTKAN · BAB ${saved.chapter}`;
  b.querySelector('small').textContent = saved.chapter > 21 ? 'Semua bab sudah selesai' : 'Dari titik terakhir Bapak berhenti';
  b.onclick = () => {
    restore(saved);
    beginPlay();
    updateHud();
    toast('Progres dilanjutkan', 'good');
  };
}
async function startFresh() {
  clearSave();
  beginPlay();
  $('pad').hidden = false; // tombol tetap bisa diklik dengan mouse
  updateHud();
  await banner(1);
}
$('btnStart').onclick = () => {
  if (hasSave) { $('confirmNew').hidden = false; $('confirmNo').focus(); }
  else startFresh();
};
$('confirmNo').onclick = () => { $('confirmNew').hidden = true; };
$('confirmYes').onclick = () => { $('confirmNew').hidden = true; startFresh(); };

resize();
updateHud();
renderer.setAnimationLoop(frame);
window.__LAPAK__ = { api, S, player, npcs, objective, interact, debug: { blocked, teleport: (x, z) => { player.x = x; player.z = z; }, occluders: world.occluders, renderer } };
