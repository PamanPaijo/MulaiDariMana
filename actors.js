// Karakter kotak-kotak ala 64-bit dan penanda di atas kepala.
import * as THREE from './three/three.module.js';
import { retro } from './world.js';
import { Mesher } from './builder.js';

const box = new THREE.BoxGeometry(1, 1, 1);
const ball = new THREE.IcosahedronGeometry(1, 0);
const cone = new THREE.ConeGeometry(1, 1, 8);

function seeded(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const shade = (hex, k) => { const c = new THREE.Color(hex).multiplyScalar(k); return c.getHex(); };
const matV = retro(0xffffff, { vc: true });
const geoCache = new Map();

// Rakit geometri satu karakter (digabung per bagian tubuh, jadi hanya 6 draw call).
function buildParts(look) {
  const skin = look.skin ?? 0xe6a96f;
  const shirt = look.shirt ?? 0x3f7fbf;
  const pants = look.pants ?? 0x2e2f3a;
  const hair = look.hair ?? 0x3b2314;
  const hw = look.head === 'player' ? 'none' : (look.head || 'none');
  const seed = ((shirt * 7 + hair * 3) >>> 0) % 997;
  const rr = seeded(seed);
  const sleeve = look.jacket ?? shirt;
  const dark = 0x2a1a12;
  const skinD = shade(skin, 0.9);

  // ---------- badan ----------
  const B = new Mesher();
  B.box(0, 0.84, 0, 0.64, 0.58, 0.42, shirt, { bevel: 0.06 });
  B.box(0, 0.58, 0, 0.66, 0.07, 0.44, shade(shirt, 0.8), { bevel: 0.02 });       // kelim
  B.box(0, 1.2, 0.02, 0.22, 0.16, 0.22, skinD, { bevel: 0.02 });                 // leher
  for (const s of [-1, 1]) B.box(s * 0.1, 1.12, 0.19, 0.15, 0.08, 0.06, shade(shirt, 1.12), { rz: s * 0.4, bevel: 0.015 }); // kerah
  if (!look.jacket && !look.apron) {
    B.box(-0.15, 0.97, 0.215, 0.15, 0.15, 0.025, shade(shirt, 0.88), { bevel: 0.01 }); // saku dada
    for (let i = 0; i < 3; i++) B.box(0.02, 0.74 + i * 0.12, 0.215, 0.035, 0.035, 0.02, shade(shirt, 1.25));
  }
  B.box(0, 0.62, 0, 0.66, 0.07, 0.44, 0x4a301b, { bevel: 0.015 });               // sabuk
  B.box(0, 0.62, 0.225, 0.1, 0.07, 0.02, 0xd9b04a);
  if (look.jacket) {
    for (const s of [-1, 1]) {
      B.box(s * 0.215, 0.86, 0.01, 0.215, 0.58, 0.45, look.jacket, { bevel: 0.05 });
      B.box(s * 0.12, 1.06, 0.235, 0.1, 0.26, 0.03, shade(look.jacket, 1.15), { rz: s * 0.28, bevel: 0.01 }); // kerah jaket
      B.box(s * 0.215, 0.6, 0.01, 0.22, 0.06, 0.46, shade(look.jacket, 0.78), { bevel: 0.02 });
      B.box(s * 0.28, 0.74, 0.235, 0.1, 0.12, 0.025, shade(look.jacket, 0.85), { bevel: 0.01 }); // saku jaket
    }
    B.box(0, 0.86, -0.19, 0.66, 0.6, 0.08, look.jacket, { bevel: 0.04 });
  }
  if (look.apron) {
    B.box(0, 0.82, 0.215, 0.44, 0.5, 0.045, look.apron, { bevel: 0.02 });
    B.box(0, 0.66, 0.245, 0.28, 0.14, 0.03, shade(look.apron, 0.8), { bevel: 0.01 });
    for (const s of [-1, 1]) B.box(s * 0.17, 1.04, 0.215, 0.075, 0.22, 0.045, look.apron);
  }
  if (look.accent) { B.box(0, 0.95, 0.225, 0.09, 0.34, 0.02, look.accent, { bevel: 0.01 }); B.box(0, 1.1, 0.23, 0.14, 0.07, 0.025, look.accent); }
  if (look.bag) {
    B.box(0.02, 0.88, 0.235, 0.065, 0.84, 0.03, look.bag, { rz: -0.62 });
    B.box(-0.34, 0.58, 0.12, 0.32, 0.28, 0.17, look.bag, { bevel: 0.04 });
    B.box(-0.34, 0.69, 0.12, 0.34, 0.1, 0.19, shade(look.bag, 0.82), { bevel: 0.02 });
    B.box(-0.34, 0.64, 0.225, 0.06, 0.06, 0.02, 0xd9b04a);
  }
  if (look.backpack) {
    const bp = look.backpack, bpD = shade(bp, 0.78);
    B.box(0, 0.9, -0.34, 0.54, 0.64, 0.3, bp, { bevel: 0.06 });
    B.box(0, 1.14, -0.36, 0.56, 0.2, 0.32, bpD, { bevel: 0.05 });
    for (const s of [-1, 1]) {
      B.box(s * 0.12, 1.04, -0.52, 0.07, 0.14, 0.03, 0xd9b04a);
      B.box(s * 0.31, 0.78, -0.34, 0.09, 0.32, 0.22, bpD, { bevel: 0.03 });
      B.box(s * 0.2, 1.0, 0.222, 0.08, 0.46, 0.04, 0x6f4a24);                    // tali depan
      B.box(s * 0.32, 0.88, 0.04, 0.05, 0.1, 0.4, 0x6f4a24);                     // tali samping
    }
    if (look.scrolls) for (let i = 0; i < 3; i++) {
      B.cyl(-0.1 + i * 0.1, 1.46 + (i === 1 ? 0.05 : 0), -0.36, 0.055, 0.055, 0.42, i === 1 ? 0xf6ecd2 : 0xe9dfc2, { seg: 7, rx: 0.1 * (i - 1) });
      B.cyl(-0.1 + i * 0.1, 1.4, -0.36, 0.06, 0.06, 0.05, 0xd94a3a, { seg: 7 });
    }
  }
  if (look.prop === 'crate') {
    B.with(0, 0.8, 0.5, {}, (m) => {
      m.box(0, 0, 0, 0.6, 0.32, 0.42, 0xc98a4c, { bevel: 0.03 });
      for (const y of [-0.08, 0.08]) m.box(0, y, 0.215, 0.62, 0.05, 0.02, 0x8e5a33);
      for (const sx of [-1, 1]) m.box(sx * 0.29, 0, 0.215, 0.05, 0.34, 0.02, 0x8e5a33);
      for (let i = 0; i < 7; i++) m.blob(-0.2 + (i % 4) * 0.135, 0.2 + (i > 3 ? 0.06 : 0), -0.08 + Math.floor(i / 4) * 0.17, 0.085, 0.075, 0.085, [0xe5483a, 0xd93a2e, 0xf0604a], { seed: i + 3, jitter: 0.12 });
      m.box(0.1, 0.27, 0.0, 0.06, 0.03, 0.06, 0x4aa83a);
    });
  }
  if (look.prop === 'tablet') {
    B.with(0.3, 0.98, 0.43, { ry: -0.35, rz: 0.18, rx: 0.1 }, (m) => {
      m.box(0, 0, 0, 0.38, 0.48, 0.05, 0x23262e, { bevel: 0.02 });
      m.box(0, 0, 0.03, 0.3, 0.38, 0.012, 0x9ec5ee);
      m.box(0, 0.1, 0.04, 0.22, 0.05, 0.01, 0xffffff); m.box(-0.05, 0.0, 0.04, 0.12, 0.05, 0.01, 0xe8a92a); m.box(0, -0.1, 0.04, 0.2, 0.04, 0.01, 0xffffff);
    });
  }

  // ---------- kepala ----------
  const H = new Mesher();
  const HW = 0.74, HH = 0.66, HD = 0.64, top = HH / 2;
  H.box(0, 0, 0, HW, HH, HD, skin, { bevel: 0.08 });
  for (const s of [-1, 1]) {
    H.box(s * (HW / 2 + 0.01), -0.02, 0, 0.07, 0.17, 0.12, skin, { bevel: 0.02 });
    H.box(s * (HW / 2 + 0.03), -0.02, 0, 0.03, 0.09, 0.06, skinD);
  }
  H.box(0, -0.04, HD / 2 + 0.03, 0.09, 0.1, 0.07, skinD, { bevel: 0.02 });              // hidung
  const stern = look.mood === 'stern';
  const browC = look.beard ? shade(look.beard, 0.85) : shade(hair, 0.9);
  for (const s of [-1, 1]) {
    H.box(s * 0.17, 0.04, HD / 2 + 0.012, 0.1, 0.16, 0.03, dark, { bevel: 0.015 });
    H.box(s * 0.17 + 0.025, 0.085, HD / 2 + 0.03, 0.04, 0.045, 0.012, 0xffffff);
    H.box(s * 0.17 - 0.02, -0.01, HD / 2 + 0.03, 0.025, 0.025, 0.012, 0xffffff);
    H.box(s * 0.275, -0.11, HD / 2 + 0.008, 0.11, 0.065, 0.02, 0xf09a86);                   // pipi merona
    H.box(s * 0.17, stern ? 0.17 : 0.19, HD / 2 + 0.014, 0.16, 0.045, 0.03, browC, { rz: stern ? s * -0.35 : s * 0.05, bevel: 0.01 });
  }
  if (stern) H.box(0, -0.18, HD / 2 + 0.012, 0.16, 0.03, 0.03, dark);
  else if (!look.beard) {
    H.box(0, -0.17, HD / 2 + 0.012, 0.12, 0.035, 0.03, dark);
    for (const s of [-1, 1]) H.box(s * 0.085, -0.145, HD / 2 + 0.012, 0.04, 0.04, 0.03, dark);
    H.box(0, -0.2, HD / 2 + 0.01, 0.06, 0.02, 0.02, 0xe07a6a);
  }
  if (look.beard) {
    const bd = look.beard;
    H.box(0, -0.2, HD / 2 + 0.02, 0.62, 0.26, 0.1, bd, { bevel: 0.04 });
    H.box(0, -0.36, HD / 2 - 0.02, 0.42, 0.14, 0.12, shade(bd, 0.94), { bevel: 0.04 });
    H.box(0, -0.1, HD / 2 + 0.05, 0.32, 0.06, 0.07, shade(bd, 1.05), { bevel: 0.02 });
    for (const s of [-1, 1]) H.box(s * 0.33, -0.12, 0.06, 0.08, 0.32, 0.5, bd, { bevel: 0.03 });
    H.box(0, -0.2, HD / 2 + 0.075, 0.1, 0.03, 0.03, dark);
  }
  if (look.glasses) {
    const gl = 0x1b1b1f, z = HD / 2 + 0.035;
    for (const s of [-1, 1]) {
      const x = s * 0.17;
      H.box(x, 0.13, z, 0.27, 0.04, 0.03, gl); H.box(x, -0.06, z, 0.27, 0.04, 0.03, gl);
      H.box(x - 0.125, 0.035, z, 0.04, 0.2, 0.03, gl); H.box(x + 0.125, 0.035, z, 0.04, 0.2, 0.03, gl);
      H.box(s * (HW / 2 + 0.005), 0.06, 0.12, 0.03, 0.04, 0.5, gl);
    }
    H.box(0, 0.06, z, 0.08, 0.04, 0.03, gl);
  }
  const lump = (x, y, z, w, h, d, k = 1, o = {}) => H.box(x, y, z, w, h, d, k === 1 ? hair : shade(hair, k), { bevel: Math.min(0.06, w * 0.25, h * 0.4), ...o });
  if (hw === 'caping') {
    const c = look.headColor ?? 0xd9b36a;
    H.box(0, top - 0.01, 0, 1.12, 0.06, 1.08, c, { bevel: 0.025 });
    H.box(0, top - 0.04, 0, 1.08, 0.03, 1.04, shade(c, 0.78));
    H.box(0, top + 0.13, 0, 0.8, 0.3, 0.76, c, { bevel: 0.09 });
    H.box(0, top + 0.06, 0, 0.83, 0.075, 0.79, 0x8a5a2e, { bevel: 0.02 });
    for (let i = 0; i < 4; i++) H.box(-0.27 + i * 0.18, top + 0.2, 0.385, 0.08, 0.18, 0.01, shade(c, 0.88));
    lump(0, 0.02, -HD / 2 + 0.02, HW + 0.04, 0.6, 0.14, 1);
    for (const s of [-1, 1]) lump(s * (HW / 2 + 0.02), 0.08, 0.0, 0.06, 0.3, 0.4);
  } else if (hw === 'cap') {
    const c = look.headColor ?? 0x3d86d6;
    H.box(0, top + 0.06, 0, HW + 0.07, 0.3, HD + 0.07, c, { bevel: 0.09 });
    H.box(0, top + 0.06, 0.0, 0.025, 0.31, HD + 0.075, shade(c, 0.78));
    H.box(0, top + 0.22, 0, 0.09, 0.05, 0.09, shade(c, 0.9), { bevel: 0.02 });
    H.box(0, top - 0.07, 0, HW + 0.09, 0.05, HD + 0.09, shade(c, 0.85), { bevel: 0.015 });
    H.box(0, top - 0.08, HD / 2 + 0.2, HW + 0.02, 0.055, 0.4, look.visor ?? c, { bevel: 0.025, rx: 0.12 });
    lump(0, 0.0, -HD / 2, HW + 0.05, 0.62, 0.14);
    for (const s of [-1, 1]) lump(s * (HW / 2 + 0.02), 0.05, 0.0, 0.06, 0.34, 0.4);
  } else {
    lump(0, top + 0.08, -0.02, HW + 0.1, 0.22, HD + 0.1);
    for (let i = 0; i < 7; i++) {
      const w = 0.22 + rr() * 0.2;
      lump((rr() - 0.5) * HW * 0.95, top + 0.2 + rr() * 0.1, (rr() - 0.55) * HD * 0.8, w, 0.16 + rr() * 0.1, w * (0.8 + rr() * 0.4), 0.9 + rr() * 0.25, { ry: rr() * 0.6 });
    }
    lump(-0.18 + rr() * 0.3, top - 0.02, HD / 2 + 0.03, 0.3 + rr() * 0.2, 0.15, 0.07, 1.05);
    lump(0.2 - rr() * 0.3, top - 0.07, HD / 2 + 0.03, 0.22, 0.12, 0.07, 0.95);
    lump(-0.3, top - 0.12, HD / 2 + 0.03, 0.12, 0.1, 0.07, 1);
    for (const s of [-1, 1]) lump(s * (HW / 2 + 0.04), 0.12, -0.04, 0.08, 0.38, 0.52, 0.95);
    lump(0, 0.04, -HD / 2 - 0.03, HW + 0.1, 0.6, 0.16);
    if (hw === 'long') {
      lump(0, -0.34, -HD / 2 - 0.05, HW + 0.14, 0.95, 0.18, 0.97);
      for (const s of [-1, 1]) { lump(s * (HW / 2 + 0.06), -0.2, -0.04, 0.12, 0.85, 0.5, 0.93); lump(s * (HW / 2 + 0.07), -0.62, 0.0, 0.1, 0.2, 0.2, 1.05); }
      lump(0, top - 0.01, HD / 2 + 0.035, HW + 0.05, 0.11, 0.06);
    }
    if (hw === 'bun') {
      lump(0, top + 0.32, -HD / 2 + 0.06, 0.32, 0.28, 0.32, 1.05, { bevel: 0.1 });
      H.box(0, top + 0.17, -HD / 2 + 0.06, 0.34, 0.05, 0.34, 0xe0604a, { bevel: 0.01 });
      lump(0, top - 0.01, HD / 2 + 0.035, HW + 0.05, 0.11, 0.06);
    }
  }

  // ---------- lengan ----------
  const A = new Mesher();
  A.box(0, -0.17, 0, 0.24, 0.38, 0.27, sleeve, { bevel: 0.05 });
  A.box(0, -0.33, 0, 0.26, 0.07, 0.29, look.jacket ? shade(shirt, 1.0) : shade(sleeve, 0.82), { bevel: 0.015 });
  A.box(0, -0.47, 0, 0.2, 0.22, 0.21, skin, { bevel: 0.04 });
  A.box(0.0, -0.44, 0.12, 0.07, 0.11, 0.06, shade(skin, 1.04), { bevel: 0.015 });
  for (let i = 0; i < 3; i++) A.box(-0.05 + i * 0.05, -0.56, 0.0, 0.035, 0.05, 0.18, skinD);

  // ---------- kaki ----------
  const L = new Mesher();
  L.box(0, -0.2, 0, 0.26, 0.48, 0.29, pants, { bevel: 0.05 });
  L.box(0.12, -0.2, 0.0, 0.02, 0.44, 0.27, shade(pants, 0.78));
  L.box(0, -0.43, 0, 0.28, 0.05, 0.31, shade(pants, 0.82), { bevel: 0.015 });
  const shoe = look.shoes ?? 0xf3f0ea;
  L.box(0, -0.5, 0.06, 0.29, 0.16, 0.42, shoe, { bevel: 0.055 });
  L.box(0, -0.5, 0.25, 0.27, 0.12, 0.1, shade(shoe, 0.9), { bevel: 0.04 });
  L.box(0, -0.58, 0.06, 0.31, 0.05, 0.44, shade(shoe, 0.7), { bevel: 0.015 });
  for (let i = 0; i < 3; i++) L.box(0, -0.425, 0.0 + i * 0.075, 0.15, 0.025, 0.04, 0xe6e2d8);

  return { B: B.geometry(), H: H.geometry(), A: A.geometry(), L: L.geometry(), tris: B.tris + H.tris + A.tris + L.tris, hasFixed: !!(look.pose || look.prop) };
}

export function makePerson(look = {}) {
  const key = JSON.stringify(look);
  let P = geoCache.get(key);
  if (!P) { P = buildParts(look); geoCache.set(key, P); }
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const mk = (g) => { const m = new THREE.Mesh(g, matV); m.castShadow = true; return m; };
  body.add(mk(P.B));
  const head = new THREE.Group();
  head.position.set(0, 1.58, 0);
  body.add(head);
  head.add(mk(P.H));
  const legs = [], arms = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.16, 0.6, 0);
    body.add(leg);
    leg.add(mk(P.L));
    legs.push(leg);
    const arm = new THREE.Group();
    arm.position.set(s * 0.45, 1.08, 0);
    body.add(arm);
    arm.add(mk(P.A));
    arms.push(arm);
  }
  let fixedPose = false;
  if (look.pose === 'cross') {
    fixedPose = true;
    for (const [i, s] of [[0, -1], [1, 1]]) {
      arms[i].rotation.order = 'ZXY';
      arms[i].rotation.set(-1.25, 0, -s * 1.0);
      arms[i].position.set(s * 0.36, 1.02, 0.12);
    }
  }
  if (look.prop === 'crate') { fixedPose = true; for (const a of arms) a.rotation.x = -1.2; }
  if (look.prop === 'tablet') arms[1].rotation.x = -1.1;

  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 12),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.05;
  root.add(shadow);

  let phase = Math.random() * 6;
  const armsFree = !fixedPose;
  function animate(dt, moving, t) {
    phase += dt * (moving ? 11 : 0);
    const sw = moving ? Math.sin(phase) : 0;
    legs[0].rotation.x = sw * 0.6; legs[1].rotation.x = -sw * 0.6;
    if (armsFree) { arms[0].rotation.x = -sw * 0.5; arms[1].rotation.x = sw * 0.5; }
    body.position.y = moving ? Math.abs(Math.sin(phase)) * 0.06 : Math.sin(t * 2 + phase) * 0.012;
  }
  function wave(on) {
    arms[1].rotation.z = on ? 2.4 : 0;
  }
  return { root, animate, wave, head };
}

const markerTex = new Map();
function markerTexture(symbol, color) {
  const key = symbol + color;
  if (markerTex.has(key)) return markerTex.get(key);
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.scale(2, 2, 1);
  g.fillStyle = 'rgba(0,0,0,0.18)';
  g.beginPath(); g.arc(16, 17.5, 14.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(16, 16, 14.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = color;
  g.beginPath(); g.arc(16, 16, 11.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff';
  g.font = `700 ${symbol.length > 1 ? 13 : 18}px Fredoka, "Trebuchet MS", sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(symbol, 16, 17);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 2;
  markerTex.set(key, t);
  return t;
}

export function makeMarker() {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: markerTexture('!', '#f39a2e'), depthTest: false, fog: false, toneMapped: false }));
  sprite.scale.set(0.75, 0.75, 1);
  sprite.renderOrder = 10;
  sprite.set = (symbol, color) => {
    if (!symbol) { sprite.visible = false; return; }
    sprite.visible = true;
    sprite.material.map = markerTexture(symbol, color);
  };
  return sprite;
}
