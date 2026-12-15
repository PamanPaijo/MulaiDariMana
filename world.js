// Dunia kampung pesisir bergaya diorama low-poly: pulau mengapung di air jernih,
// tebing batu, warna datar cerah, bayangan lembut, pohon bermahkota faset.
import * as THREE from './three/three.module.js';
import { Mesher } from './builder.js';

// ---------- bentuk pulau ----------
const ISLAND = { cx: 0, cz: -4, rx: 45, rz: 32 };
function islandR(theta) {
  // radius elips dengan sedikit gelombang supaya garis pantai tidak terlalu rapi
  const w = 1 + 0.035 * Math.sin(theta * 5 + 1) + 0.025 * Math.sin(theta * 9 + 2);
  return w;
}
export function onIsland(x, z, margin = 0) {
  const dx = (x - ISLAND.cx) / (ISLAND.rx - margin), dz = (z - ISLAND.cz) / (ISLAND.rz - margin);
  const th = Math.atan2(dz, dx);
  return dx * dx + dz * dz <= islandR(th) ** 2 * 0.97;
}
export function walkable(x, z) {
  if (z > 26.8 && x > 8.9 && x < 11.1 && z < 39.5) return true; // dermaga
  return onIsland(x, z, 1.6);
}

// ---------- material ----------
const matCache = new Map();
export function retro(color, { map = null, basic = false, side = THREE.FrontSide, transparent = false, opacity = 1, vc = false, emissive = 0 } = {}) {
  const key = [color, map?.uuid, basic, side, transparent, opacity, vc, emissive].join('|');
  if (matCache.has(key)) return matCache.get(key);
  const M = basic ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial;
  const m = new M({ color, map, side, transparent, opacity, vertexColors: vc });
  if (!basic) { m.flatShading = true; if (emissive) m.emissive = new THREE.Color(emissive); }
  matCache.set(key, m);
  return m;
}

function seeded(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function stripes(a, b, n = 16) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d');
  for (let x = 0; x < n; x++) { g.fillStyle = Math.floor(x / (n / 4)) % 2 ? a : b; g.fillRect(x, 0, 1, n); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 1);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  t.userData.cols = [new THREE.Color(a).getHex(), new THREE.Color(b).getHex()];
  return t;
}
export const T = {};

// ---------- geometri dasar ----------
const G = {};
function makeGeoms() {
  G.box = new THREE.BoxGeometry(1, 1, 1);
  G.cyl = new THREE.CylinderGeometry(1, 1, 1, 7);
  G.cone = new THREE.ConeGeometry(1, 1, 7);
  G.ico = new THREE.IcosahedronGeometry(1, 0);
  G.rock = new THREE.DodecahedronGeometry(1, 0);
  G.sphere = new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  const v = [
    -0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 1, 0, -0.5, 0, 0.5, 0.5, 1, 0, -0.5, 1, 0,
    0.5, 0, -0.5, -0.5, 0, -0.5, -0.5, 1, 0, 0.5, 0, -0.5, -0.5, 1, 0, 0.5, 1, 0,
    -0.5, 0, -0.5, -0.5, 0, 0.5, -0.5, 1, 0,
    0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 1, 0,
  ];
  G.gable = new THREE.BufferGeometry();
  G.gable.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  G.gable.computeVertexNormals();
}

// Mahkota pohon faset dengan warna per-segitiga (hijau, toska, sedikit kuning)
function crownGeometry(seed, palette) {
  const g = new THREE.IcosahedronGeometry(1, 0);
  const r = seeded(seed);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const k = 1 + (r() - 0.5) * 0.34;
    pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k, pos.getZ(i) * k);
  }
  const colors = [];
  const col = new THREE.Color();
  for (let f = 0; f < pos.count / 3; f++) {
    col.set(palette[Math.floor(r() * palette.length)]);
    for (let j = 0; j < 3; j++) colors.push(col.r, col.g, col.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

function put(parent, geom, mat, x, y, z, sx, sy, sz, ry = 0, shadow = true) {
  const m = new THREE.Mesh(geom, mat);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.rotation.y = ry;
  m.castShadow = shadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// ---------- papan nama ----------
export function makeSign(text, { w = 3, h = 0.7, bg = '#e8743b', fg = '#ffffff', px = 256 } = {}) {
  const c = document.createElement('canvas');
  c.width = px; c.height = Math.round(px * h / w);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  mesh.setText = (str) => {
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    const rad = c.height * 0.3;
    g.fillStyle = bg;
    g.beginPath(); g.roundRect(0, 0, c.width, c.height, rad); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.beginPath(); g.roundRect(4, 4, c.width - 8, c.height * 0.42, rad * 0.8); g.fill();
    g.fillStyle = fg;
    let size = Math.floor(c.height * 0.56);
    const font = (s) => `700 ${s}px Fredoka, "Trebuchet MS", system-ui, sans-serif`;
    g.font = font(size);
    while (g.measureText(str).width > c.width - 24 && size > 8) { size--; g.font = font(size); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(str, c.width / 2, c.height / 2 + 2);
    t.needsUpdate = true;
  };
  mesh.material.transparent = true;
  mesh.setText(text);
  if (document.fonts) document.fonts.ready.then(() => mesh.setText(text)).catch(() => {});
  return mesh;
}


// ---------- pembantu Mesher ----------
const shade = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
function emit(parent, M, glass = false) {
  const m = new THREE.Mesh(M.geometry(), glass ? retro(0xffffff, { vc: true, emissive: 0x2a5a6a }) : retro(0xffffff, { vc: true }));
  m.castShadow = !glass; m.receiveShadow = true;
  parent.add(m);
  return m;
}
function rnd32(seed) { let s = (seed * 2654435761) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function bushAt(M, x, y, z, s, seed = 1) {
  const r = rnd32(seed + 7);
  const pal = [0x8cc63a, 0x74b83a, 0xa6d63a, 0x62ad38];
  for (let i = 0; i < 4; i++) {
    const a = r() * 6.28, d = i === 0 ? 0 : 0.28 * s;
    const sz = (0.5 - i * 0.05) * s;
    M.box(x + Math.cos(a) * d, y + sz * 0.45 + i * 0.03 * s, z + Math.sin(a) * d, sz, sz * 0.85, sz, pal[(seed + i) % 4], { bevel: sz * 0.22, ry: r() * 1.2, rx: (r() - 0.5) * 0.4, top: 0xc4e24a });
  }
}
function flowerAt(M, x, y, z, c) {
  M.box(x, y, z, 0.07, 0.07, 0.07, c, { bevel: 0.015 });
}
function window3d(M, GL, x, y, z, o = {}) {
  const frame = o.frame ?? P.frame, shut = o.shutter ?? 0x3a80d9, wood = P.woodDark;
  M.box(x, y, z, 0.98, 0.98, 0.1, frame, { bevel: 0.025 });
  GL.box(x, y, z + 0.04, 0.76, 0.76, 0.05, 0x9ee3f5, {});
  M.box(x, y, z + 0.075, 0.05, 0.78, 0.03, frame);
  M.box(x, y, z + 0.075, 0.78, 0.05, 0.03, frame);
  M.box(x, y - 0.52, z + 0.1, 1.14, 0.08, 0.22, wood, { bevel: 0.02 });
  if (o.shutters !== false) for (const s of [-1, 1]) {
    M.box(x + s * 0.64, y, z + 0.04, 0.27, 0.95, 0.06, shut, { bevel: 0.02 });
    for (let k = -1; k <= 1; k++) M.box(x + s * 0.64, y + k * 0.28, z + 0.08, 0.2, 0.035, 0.02, shade(shut, 0.78));
  }
  if (o.flowers) {
    M.box(x, y - 0.66, z + 0.22, 1.0, 0.18, 0.24, wood, { bevel: 0.03 });
    const r = rnd32(Math.floor(x * 7 + z));
    for (let i = 0; i < 4; i++) bushAt(M, x - 0.36 + i * 0.24, y - 0.58, z + 0.22, 0.34, i + Math.floor(x));
    for (let i = 0; i < 5; i++) flowerAt(M, x - 0.4 + r() * 0.8, y - 0.43 + r() * 0.05, z + 0.28, [0xf5c518, 0xffffff, 0xf08ab0][i % 3]);
  }
}
function crateStack(M, x, z, n = 3, ry = 0) {
  const C = 0xc98a4c, D = 0x8e5a33;
  const pos = [[0, 0, 0], [0.56, 0, 0.06], [0.2, 0.46, 0.02], [-0.5, 0, 0.1]].slice(0, n);
  for (const [dx, dy, dz] of pos) {
    const cx = x + dx, cy = 0.23 + dy, cz = z + dz;
    M.box(cx, cy, cz, 0.52, 0.46, 0.52, C, { bevel: 0.03, ry: ry + dx * 0.2 });
    for (const yy of [-0.13, 0.13]) M.box(cx, cy + yy, cz, 0.55, 0.06, 0.55, D, { ry: ry + dx * 0.2 });
  }
}
function barrelAt(M, x, z) {
  M.cyl(x, 0.35, z, 0.27, 0.27, 0.7, 0xa86a3a, { seg: 9 });
  for (const yy of [0.15, 0.55]) M.cyl(x, yy, z, 0.285, 0.285, 0.06, 0x4a3a2c, { seg: 9 });
}
function sackAt(M, x, z, c = 0xe8d9b0) {
  M.blob(x, 0.25, z, 0.3, 0.26, 0.26, [c, shade(c, 0.92)], { seed: Math.floor(x * 5), jitter: 0.12, ao: 1 });
  M.box(x, 0.5, z, 0.22, 0.06, 0.18, shade(c, 0.8), { bevel: 0.02 });
}

// ---------- palet ----------
const P = {
  grass: 0x78c43d, grass2: 0x69b836, grass3: 0x8ed24a, path: 0xedc78a, plaza: 0xf3d9a4, sand: 0xf6e2a6,
  cliff: 0xa3a0b2, cliffDark: 0x8b8899, rock: 0xaaa6ba, rockDark: 0x8f8ba0,
  water: 0x2fb6ee, shallow: 0x6fd8f4, wood: 0xb87a40, woodDark: 0x7a4a24, trunk: 0x8a5a33,
  roofOrange: 0xf5a12c, roofTeal: 0x6e5a48, roofRed: 0xd0662e, roofBlue: 0x3f86d6, cream: 0xf3dcae,
  frame: 0x3a80d9, door: 0x6a3f24, white: 0xf7f5ef, plank: 0xc58b52,
};
const CROWN = [
  [0xa6d63a, 0x8cc63a, 0x74b83a, 0xc4e24a, 0x5aa536],
  [0x9ad23e, 0x7cc13a, 0xb7dd48, 0x62ad38, 0xd2e857],
  [0x88c63a, 0xaedc44, 0x6fb23a, 0xd0e857, 0x4f9d33],
];
const crowns = [];

// ---------- bangunan ----------
function house(root, colliders, x, z, w, d, opt = {}) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  root.add(g);
  const M = new Mesher(), GL = new Mesher();
  const panggung = opt.panggung;
  const style = opt.style || 'toko';
  const base = panggung ? 1.3 : 0.3;
  const wallH = opt.wallH || 2.5;
  const wall = opt.wall ?? (panggung ? P.wood : style === 'gudang' ? 0xb9b3a4 : style === 'workshop' ? 0x8a5a33 : P.plank);
  const wood = P.woodDark;
  const roofCol = opt.roof ?? P.roofOrange;
  const roofH = opt.roofH || 1.5;
  const stoneWall = style === 'gudang' || (opt.wall && !panggung && style !== 'workshop');
  const R = rnd32(Math.floor(x * 13 + z * 7));

  // fondasi / panggung
  if (panggung) {
    for (const px of [-w / 2 + 0.3, 0, w / 2 - 0.3]) for (const pz of [-d / 2 + 0.3, d / 2 - 0.3]) M.cyl(px, base / 2, pz, 0.14, 0.16, base, wood, { seg: 7 });
    M.box(0, base - 0.02, 0, w + 0.7, 0.2, d + 0.7, P.wood, { bevel: 0.04 });
    for (let i = 0; i < 4; i++) M.box(0, base - 0.28 - i * 0.28, d / 2 + 0.55 + i * 0.3, 1.2, 0.12, 0.36, P.wood, { bevel: 0.02 });
    for (const s of [-1, 1]) M.box(s * (w / 2 - 0.1), base + 0.5, d / 2 + 0.3, 0.1, 1.0, 0.1, wood, { bevel: 0.02 });
    M.box(0, base + 0.95, d / 2 + 0.32, w - 0.2, 0.08, 0.08, wood, { bevel: 0.02 });
  } else {
    M.box(0, 0.15, 0, w + 0.34, 0.3, d + 0.34, 0xb7b2a6, { bevel: 0.05 });
    for (let i = 0; i < Math.floor(w / 0.8); i++) M.box(-w / 2 + 0.4 + i * 0.8, 0.15, d / 2 + 0.175, 0.03, 0.26, 0.02, 0x8f8a7e);
    M.box(0, 0.08, d / 2 + 0.6, 1.7, 0.16, 0.55, 0xc4beb0, { bevel: 0.04 });
  }
  // dinding
  M.box(0, base + wallH / 2, 0, w, wallH, d, wall, { bevel: 0.035 });
  const lineC = shade(wall, 0.8);
  if (stoneWall) {
    const rows = Math.floor(wallH / 0.5);
    for (let r = 0; r < rows; r++) {
      const y = base + 0.25 + r * 0.5;
      M.box(0, y + 0.25, d / 2 + 0.01, w - 0.1, 0.03, 0.02, lineC);
      for (let c = 0; c < Math.floor(w / 0.9); c++) M.box(-w / 2 + 0.45 + c * 0.9 + (r % 2) * 0.45, y, d / 2 + 0.01, 0.03, 0.48, 0.02, lineC);
    }
  } else {
    for (let i = 0; i < Math.floor(w / 0.5); i++) M.box(-w / 2 + 0.3 + i * 0.5, base + wallH / 2, d / 2 + 0.012, 0.035, wallH - 0.2, 0.02, lineC);
    for (const sx of [-1, 1]) for (let i = 0; i < Math.floor(d / 0.5); i++) M.box(sx * (w / 2 + 0.012), base + wallH / 2, -d / 2 + 0.3 + i * 0.5, 0.02, wallH - 0.2, 0.035, lineC);
  }
  M.box(0, base + wallH - 0.08, 0, w + 0.14, 0.16, d + 0.14, wood, { bevel: 0.03 });
  M.box(0, base + 0.09, 0, w + 0.1, 0.18, d + 0.1, shade(wood, 1.15), { bevel: 0.03 });
  if (wallH > 3.5) M.box(0, base + wallH / 2, 0, w + 0.08, 0.14, d + 0.08, wood, { bevel: 0.03 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) M.box(sx * w / 2, base + wallH / 2, sz * d / 2, 0.2, wallH, 0.2, wood, { bevel: 0.04 });

  // pintu
  const doorW = style === 'gudang' ? 1.7 : 0.98;
  M.box(0, base + 0.98, d / 2 + 0.01, doorW + 0.3, 1.96, 0.1, shade(wood, 1.2), { bevel: 0.03 });
  M.box(0, base + 0.88, d / 2 + 0.06, doorW, 1.76, 0.08, P.door, { bevel: 0.03 });
  for (const sx of (style === 'gudang' ? [-1, 1] : [0])) {
    const cx = style === 'gudang' ? sx * doorW / 4 : 0, pw = style === 'gudang' ? 0.6 : 0.36;
    M.box(cx, base + 1.2, d / 2 + 0.105, pw, 0.55, 0.02, shade(P.door, 0.8));
    M.box(cx, base + 0.55, d / 2 + 0.105, pw, 0.55, 0.02, shade(P.door, 0.8));
  }
  M.box(doorW / 2 - 0.15, base + 0.9, d / 2 + 0.12, 0.08, 0.08, 0.05, 0xd9b04a);
  if (style === 'gudang') M.box(0, base + 0.88, d / 2 + 0.12, 0.04, 1.7, 0.03, shade(P.door, 0.7));

  // jendela
  const wxs = style === 'gudang' ? [] : [-w / 2 + 0.95, w / 2 - 0.95].filter((v) => Math.abs(v) > 0.9);
  for (const wx of wxs) window3d(M, GL, wx, base + 1.5, d / 2 + 0.01, { shutter: style === 'workshop' ? 0x6a3f24 : 0x3a80d9, flowers: !panggung && !opt.noFlowers });
  if (wallH > 3.5) for (const wx of [-w / 2 + 1.1, 0, w / 2 - 1.1]) window3d(M, GL, wx, base + wallH - 1.0, d / 2 + 0.01, { shutter: 0x3a80d9 });
  if (style === 'gudang') for (const wx of [-w / 2 + 0.7, w / 2 - 0.7]) { M.box(wx, base + 1.9, d / 2 + 0.02, 0.6, 0.45, 0.08, wood, { bevel: 0.02 }); GL.box(wx, base + 1.9, d / 2 + 0.06, 0.45, 0.3, 0.03, 0x9ee3f5); }

  // atap, bubungan memanjang ke arah x (bidang miring menghadap depan)
  if (opt.gableFront) M.with(0, base + wallH, 0, {}, (m) => m.roof(0, 0, 0, w, d, roofH, roofCol, { gable: shade(wall, 0.95), overhang: 0.4 }));
  else M.with(0, base + wallH, 0, { ry: Math.PI / 2 }, (m) => m.roof(0, 0, 0, d, w, roofH, roofCol, { gable: shade(wall, 0.95), overhang: 0.4 }));
  // cerobong
  if (!panggung && style !== 'gudang' && w >= 4.5) {
    M.box(w / 4, base + wallH + roofH * 0.75, -d / 5, 0.55, 1.2, 0.55, 0x9a5a3a, { bevel: 0.04 });
    M.box(w / 4, base + wallH + roofH * 0.75 + 0.65, -d / 5, 0.7, 0.14, 0.7, 0x7a4a2e, { bevel: 0.03 });
  }
  // lentera di samping pintu
  M.box(doorW / 2 + 0.55, base + 1.9, d / 2 + 0.12, 0.05, 0.05, 0.2, wood);
  GL.box(doorW / 2 + 0.55, base + 1.75, d / 2 + 0.2, 0.16, 0.22, 0.16, 0xffd27a, { bevel: 0.02 });
  M.box(doorW / 2 + 0.55, base + 1.9, d / 2 + 0.2, 0.2, 0.05, 0.2, wood, { bevel: 0.01 });
  // markisa belang
  if (opt.awning) {
    const cols = opt.awning === 0x2fbf7a ? [0xfff4dc, 0x78c43d] : [0xfff4dc, 0xf5963a];
    const n = 8, aw = 2.6;
    for (let i = 0; i < n; i++) {
      const ax = -aw / 2 + (i + 0.5) * (aw / n);
      M.box(ax, base + 2.12, d / 2 + 0.52, aw / n, 0.07, 1.1, cols[i % 2], { rx: 0.3, bevel: 0.015 });
      M.box(ax, base + 1.78, d / 2 + 1.0, aw / n, 0.22, 0.05, cols[(i + 1) % 2], { bevel: 0.015 });
    }
    for (const s of [-1, 1]) M.box(s * aw / 2, base + 1.95, d / 2 + 0.55, 0.05, 0.05, 1.0, wood, { rx: 0.3 });
  }
  // papan nama kayu
  if (opt.sign) {
    const sw = Math.min(w - 0.5, 4.6);
    M.box(0, base + wallH - 0.34, d / 2 + 0.08, sw + 0.2, 0.74, 0.07, wood, { bevel: 0.03 });
    for (const s of [-1, 1]) M.box(s * (sw / 2 - 0.2), base + wallH + 0.02, d / 2 + 0.07, 0.04, 0.25, 0.04, 0x3a2a1c);
  }
  // properti: peti, tong, karung, semak
  const props = opt.crates ?? ((style === 'toko' && opt.sign) || style === 'gudang' || style === 'workshop' ? 3 : 0);
  if (props && !panggung) {
    const px = w / 2 + 0.55;
    crateStack(M, px - 0.3, d / 2 + 0.55, Math.min(4, props + (style === 'gudang' ? 1 : 0)), 0.15);
    if (style === 'gudang') { barrelAt(M, -w / 2 - 0.1, d / 2 + 0.5); sackAt(M, -w / 2 + 0.55, d / 2 + 0.55); sackAt(M, -w / 2 + 1.05, d / 2 + 0.6, 0xd9c79a); }
    else barrelAt(M, -w / 2 - 0.1, d / 2 + 0.5);
  }
  if (!panggung) { bushAt(M, -w / 2 - 0.35, 0, d / 2 + 0.1, 0.9, Math.floor(R() * 20)); bushAt(M, w / 2 + 0.2, 0, -d / 4, 0.8, Math.floor(R() * 20) + 3); }
  if (style === 'workshop') {
    // lambang roda gigi di atas pintu
    M.with(0, base + wallH + 0.55, d / 2 + 0.05, { rx: Math.PI / 2 }, (m) => {
      m.cyl(0, 0, 0, 0.42, 0.42, 0.1, 0xd9a02a, { seg: 12 });
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; m.box(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5, 0.2, 0.1, 0.2, 0xd9a02a, { ry: -a, bevel: 0.02 }); }
      m.cyl(0, 0.03, 0, 0.16, 0.16, 0.1, 0x4a3a2c, { seg: 10 });
    });
  }
  if (style === 'kantor') {
    // serambi bertiang dengan atap segitiga di depan
    for (const cx of [-w / 2 + 0.7, -w / 6, w / 6, w / 2 - 0.7]) M.cyl(cx, base + wallH / 2, d / 2 + 0.9, 0.16, 0.16, wallH, 0xf3ecdd, { seg: 10 });
    M.box(0, base + wallH + 0.05, d / 2 + 0.9, w - 0.1, 0.22, 1.2, 0xe5dcc8, { bevel: 0.04 });
    M.with(0, base + wallH + 0.16, d / 2 + 0.9, {}, (m) => m.roof(0, 0, 0, w - 0.1, 1.3, 1.1, roofCol, { overhang: 0.15, gable: 0xf3ecdd }));
    for (let i = 0; i < 3; i++) M.box(0, 0.08 + i * 0.1, d / 2 + 1.7 + i * 0.28 - 0.3, w - 0.6, 0.12, 0.45, 0xcfc8b8, { bevel: 0.02 });
  }
  emit(g, M);
  emit(g, GL, true);
  if (opt.sign) {
    const s = makeSign(opt.sign, { w: Math.min(w - 0.5, 4.6), h: 0.6, bg: opt.signBg || '#e8743b' });
    s.position.set(0, base + wallH - 0.34, d / 2 + 0.125);
    g.add(s);
  }
  occluders.push({ obj: g, x, z, r: Math.max(w, d) / 2 + 0.2 });
  colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  return g;
}

const occluders = [];
function stall(root, colliders, x, z, stripe, goods = [0xf0643a, 0xf2c14e, 0x5fd16a]) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  root.add(g);
  occluders.push({ obj: g, x, z, r: 1.6 });
  const M = new Mesher();
  const cols = stripe?.userData?.cols ?? [0xfff4dc, 0xf5963a];
  const wood = P.woodDark;
  for (const px of [-1.35, 1.35]) for (const pz of [-0.85, 0.85]) M.box(px, 1.15, pz, 0.14, 2.3, 0.14, wood, { bevel: 0.03 });
  M.box(0, 0.9, 0, 2.8, 0.14, 1.5, P.wood, { bevel: 0.04 });
  M.box(0, 0.44, 0.7, 2.7, 0.86, 0.1, P.wood, { bevel: 0.03 });
  for (let i = 0; i < 6; i++) M.box(-1.15 + i * 0.46, 0.44, 0.76, 0.03, 0.8, 0.02, shade(P.wood, 0.78));
  M.box(0, 0.12, 0.7, 2.74, 0.12, 0.12, wood, { bevel: 0.02 });
  // kanopi belang
  const n = 10, cw = 3.1;
  for (let i = 0; i < n; i++) {
    const cx = -cw / 2 + (i + 0.5) * (cw / n);
    M.box(cx, 2.3, 0.05, cw / n, 0.09, 2.3, cols[i % 2], { rx: -0.16, bevel: 0.02 });
    M.box(cx, 2.02, 1.2, cw / n, 0.24, 0.06, cols[(i + 1) % 2], { bevel: 0.02 });
  }
  // wadah dagangan
  for (let i = 0; i < 4; i++) {
    const bx = -0.98 + i * 0.66;
    M.box(bx, 1.05, 0.0, 0.54, 0.2, 0.5, 0xc98a4c, { bevel: 0.03 });
    const c = goods[i % goods.length];
    for (let k = 0; k < 4; k++) M.blob(bx - 0.14 + (k % 2) * 0.28, 1.22 + (k > 1 ? 0.05 : 0), (k % 2 ? 0.1 : -0.12) + (k > 1 ? 0.1 : 0), 0.11, 0.1, 0.11, [c, shade(c, 1.1)], { seed: i * 4 + k, jitter: 0.15 });
  }
  M.box(1.25, 0.25, -0.2, 0.55, 0.5, 0.5, 0xc98a4c, { bevel: 0.03 });
  barrelAt(M, -1.55, 0.2);
  emit(g, M);
  colliders.push({ minX: x - 1.5, maxX: x + 1.5, minZ: z - 0.95, maxZ: z + 0.95 });
  return g;
}

function palm(root, x, z, h = 4.5, lean = 0.3, rot = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rot;
  root.add(g);
  occluders.push({ obj: g, x, z, r: 1.6 });
  const M = new Mesher();
  const segs = 7;
  let px = 0, py = 0;
  for (let i = 0; i < segs; i++) {
    const sh = h / segs;
    const rb = 0.2 - i * 0.012, rt = 0.2 - (i + 1) * 0.012;
    M.cyl(px, py + sh / 2, 0, rt, rb, sh * 1.02, i % 2 ? P.trunk : 0x9a6a3e, { seg: 7 });
    px += lean * sh * (i / segs);
    py += sh;
  }
  const leafCols = [0x78c43d, 0x9bd94f, 0x5aa536];
  for (let i = 0; i < 8; i++) {
    M.with(px, py, 0, { ry: (i / 8) * Math.PI * 2 }, (m) => {
      m.box(0, 0.15, 0.75, 0.6, 0.07, 1.6, leafCols[i % 3], { rx: -0.25, bevel: 0.025 });
      m.box(0, -0.28, 1.85, 0.42, 0.07, 1.1, leafCols[(i + 1) % 3], { rx: 0.55, bevel: 0.025 });
    });
  }
  for (let i = 0; i < 3; i++) M.blob(px + (i - 1) * 0.18, py - 0.2, (i % 2) * 0.16 - 0.08, 0.16, 0.16, 0.16, [0x6b4423, 0x7a5030], { seed: i, jitter: 0.1 });
  emit(g, M);
}

function tree(parentRoot, colliders, x, z, s = 1, seed = 1) {
  const root = new THREE.Group();
  parentRoot.add(root);
  occluders.push({ obj: root, x, z, r: 1.6 * s });
  const r = seeded(seed);
  const M = new Mesher();
  const pal = CROWN[seed % CROWN.length];
  M.cyl(x, 1.3 * s, z, 0.17 * s, 0.28 * s, 2.6 * s, P.trunk, { seg: 7 });
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + r(); M.box(x + Math.cos(a) * 0.26 * s, 0.1 * s, z + Math.sin(a) * 0.26 * s, 0.22 * s, 0.22 * s, 0.22 * s, P.trunk, { bevel: 0.03, ry: a }); }
  M.box(x + 0.3 * s, 2.45 * s, z, 0.13 * s, 1.0 * s, 0.13 * s, P.trunk, { rz: -0.7, bevel: 0.02 });
  M.box(x - 0.25 * s, 2.6 * s, z + 0.1 * s, 0.11 * s, 0.8 * s, 0.11 * s, P.trunk, { rz: 0.7, bevel: 0.02 });
  const chunk = (dx, dy, dz, sz, sy = 0.86) => {
    const col = pal[Math.floor(r() * pal.length)];
    M.box(x + dx * s, dy * s, z + dz * s, sz * s, sz * sy * s, sz * s, col, { bevel: 0.2 * s, rx: (r() - 0.5) * 0.7, ry: r() * 1.6, rz: (r() - 0.5) * 0.7, top: shade(col, 1.25) });
  };
  chunk(0, 3.5, 0, 2.2);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28 + r(); chunk(Math.cos(a) * 1.05, 3.0 + r() * 0.8, Math.sin(a) * 1.0, 1.3 + r() * 0.4); }
  chunk(0.15, 4.5, 0.05, 1.4); chunk(-0.5, 4.2, 0.4, 1.0); chunk(0.55, 4.1, -0.4, 1.0);
  chunk(-1.2, 2.55, 0.2, 0.9); chunk(1.15, 2.6, -0.2, 0.9);
  emit(root, M);
  colliders.push({ minX: x - 0.3, maxX: x + 0.3, minZ: z - 0.3, maxZ: z + 0.3 });
}

function pine(parentRoot, colliders, x, z, s = 1) {
  const root = new THREE.Group();
  parentRoot.add(root);
  occluders.push({ obj: root, x, z, r: 1.3 * s });
  const M = new Mesher();
  M.cyl(x, 0.6 * s, z, 0.12 * s, 0.17 * s, 1.2 * s, P.woodDark, { seg: 7 });
  const cols = [0x4c9a3a, 0x62b043, 0x7cc454, 0x8ed24a];
  for (let i = 0; i < 4; i++) {
    const sz = (2.0 - i * 0.42) * s;
    M.cyl(x, (1.35 + i * 0.85) * s, z, sz * 0.12, sz * 0.58, 1.15 * s, cols[i], { seg: 6, ry: i * 0.5, top: shade(cols[i], 1.2) });
    M.cyl(x, (1.0 + i * 0.85) * s, z, sz * 0.55, sz * 0.6, 0.12 * s, shade(cols[i], 0.7), { seg: 6, ry: i * 0.5 });
  }
  emit(root, M);
  colliders.push({ minX: x - 0.3, maxX: x + 0.3, minZ: z - 0.3, maxZ: z + 0.3 });
}

function boat(root, x, z, ry, color) {
  const g = new THREE.Group();
  g.position.set(x, -0.45, z);
  g.rotation.y = ry;
  root.add(g);
  put(g, G.box, retro(color), 0, 0.3, 0, 0.9, 0.5, 3.6);
  put(g, G.cone, retro(color), 0, 0.3, 2.1, 0.45, 0.8, 0.45).rotation.x = Math.PI / 2;
  put(g, G.box, retro(P.white), 0, 0.56, 0, 0.92, 0.06, 3.62);
  put(g, G.cyl, retro(P.woodDark), 0, 1.6, 0.2, 0.05, 2.2, 0.05);
  put(g, G.box, retro(P.wood), 0, 0.15, 0, 3.2, 0.06, 0.08);
  return g;
}

function petepete(root, colliders, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  root.add(g);
  put(g, G.box, retro(0x2f86e0), 0, 1.05, 0, 1.7, 1.4, 3.8);
  put(g, G.box, retro(0xbdf0ff, { emissive: 0x1d4a5a }), 0, 1.4, 1.91, 1.5, 0.55, 0.04);
  put(g, G.box, retro(0xbdf0ff, { emissive: 0x1d4a5a }), 0.86, 1.4, 0, 0.04, 0.5, 2.8);
  put(g, G.box, retro(0xbdf0ff, { emissive: 0x1d4a5a }), -0.86, 1.4, 0, 0.04, 0.5, 2.8);
  put(g, G.box, retro(P.white), 0, 1.78, 0, 1.72, 0.06, 3.82);
  for (const wx of [-0.86, 0.86]) for (const wz of [-1.2, 1.2]) {
    const w = put(g, G.cyl, retro(0x2a2a2a), wx, 0.35, wz, 0.35, 0.2, 0.35);
    w.rotation.z = Math.PI / 2;
  }
  const s = makeSign('MAKASSAR – PESISIR', { w: 1.6, h: 0.26, bg: '#f2c14e', fg: '#3a2a10' });
  s.position.set(0, 1.92, 1.93);
  g.add(s);
  colliders.push({ minX: x - 0.95, maxX: x + 0.95, minZ: z - 2, maxZ: z + 2 });
}

function fence(root, x1, z1, x2, z2) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const ry = Math.atan2(x2 - x1, z2 - z1);
  const g = new THREE.Group();
  g.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
  g.rotation.y = ry;
  root.add(g);
  const M = new Mesher();
  const n = Math.max(2, Math.round(len / 1.2));
  for (let i = 0; i <= n; i++) {
    const pz = -len / 2 + (len * i) / n;
    M.box(0, 0.5, pz, 0.15, 1, 0.15, 0xe9dfc6, { bevel: 0.03 });
    M.box(0, 1.06, pz, 0.2, 0.1, 0.2, 0xc98a4c, { bevel: 0.025 });
  }
  M.box(0, 0.78, 0, 0.08, 0.11, len, 0xf1e8d2, { bevel: 0.02 });
  M.box(0, 0.36, 0, 0.08, 0.11, len, 0xf1e8d2, { bevel: 0.02 });
  emit(g, M);
}

// ---------- seluruh dunia ----------
export function buildWorld(scene, COMP) {
  makeGeoms();
  T.stripe = stripes('#fff4dc', '#3a9be8');
  T.stripeRed = stripes('#fff4dc', '#f5963a');
  T.stripeGreen = stripes('#fff4dc', '#78c43d');
  T.stripeYellow = stripes('#fff4dc', '#f2b632');
  const root = new THREE.Group();
  scene.add(root);
  const colliders = [];
  const rnd = seeded(42);

  // cahaya
  scene.fog = new THREE.Fog(0x58c0f2, 55, 120);
  scene.add(new THREE.HemisphereLight(0xe2f4ff, 0x7aae44, 1.4));
  const sun = new THREE.DirectionalLight(0xfff0d6, 2.0);
  sun.position.set(-14, 26, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 80;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  // pulau: tutup rumput + tebing
  const pts = [];
  const N = 96;
  for (let i = 0; i < N; i++) {
    const th = (i / N) * Math.PI * 2;
    const r = islandR(th);
    pts.push(new THREE.Vector2(ISLAND.cx + Math.cos(th) * ISLAND.rx * r, -(ISLAND.cz + Math.sin(th) * ISLAND.rz * r)));
  }
  const shape = new THREE.Shape(pts);
  const depth = 1.6;
  const islandGeo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.7, bevelSegments: 1, curveSegments: 1 });
  islandGeo.rotateX(-Math.PI / 2);
  islandGeo.translate(0, -depth - 0.35 - 0.01, 0);
  const island = new THREE.Mesh(islandGeo, [retro(P.grass), retro(P.cliff)]);
  island.receiveShadow = true;
  root.add(island);
  // lapisan tebing kedua (lebih gelap, sedikit lebih lebar) di bawah air
  const skirtGeo = new THREE.ExtrudeGeometry(shape, { depth: 2.5, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 1.6, bevelSegments: 1, curveSegments: 1 });
  skirtGeo.rotateX(-Math.PI / 2);
  skirtGeo.translate(0, -4.4, 0);
  root.add(new THREE.Mesh(skirtGeo, [retro(P.cliffDark), retro(P.rockDark)]));

  // busa laut di tepi pulau
  const foamMats = [];
  for (const [k0, k1, op] of [[1.0, 1.04, 0.85], [1.04, 1.09, 0.4]]) {
    const fp = [], fi2 = [];
    const NF = 140;
    for (let i = 0; i <= NF; i++) {
      const th = (i / NF) * Math.PI * 2, r = islandR(th);
      const wob = 1 + Math.sin(th * 23) * 0.006;
      for (const k of [k0, k1 * wob]) fp.push(ISLAND.cx + Math.cos(th) * ISLAND.rx * r * k, -0.4, ISLAND.cz + Math.sin(th) * ISLAND.rz * r * k);
      if (i < NF) { const a = i * 2; fi2.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
    fg.setIndex(fi2);
    const fm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide });
    foamMats.push([fm, op]);
    const fmesh = new THREE.Mesh(fg, fm);
    fmesh.renderOrder = 1;
    root.add(fmesh);
  }

  // pasir pantai selatan: busur pulau di sebelah selatan garis z = 17.5
  const sandPts = [];
  for (let i = 0; i <= 120; i++) {
    const th = (i / 120) * Math.PI;
    const r = islandR(th) * 0.985;
    const x = ISLAND.cx + Math.cos(th) * ISLAND.rx * r, z = ISLAND.cz + Math.sin(th) * ISLAND.rz * r;
    if (z >= 17.5) sandPts.push(new THREE.Vector2(x, -z));
  }
  const sandGeo = new THREE.ShapeGeometry(new THREE.Shape(sandPts));
  sandGeo.rotateX(-Math.PI / 2);
  const sand = new THREE.Mesh(sandGeo, retro(P.sand));
  sand.position.y = 0.04;
  sand.receiveShadow = true;
  root.add(sand);
  // jalan tanah
  const flat = (geo, col, y, x, z) => { geo.rotateX(-Math.PI / 2); const m = new THREE.Mesh(geo, retro(col)); m.position.set(x, y, z); m.receiveShadow = true; root.add(m); return m; };
  // Beberapa jalan ini saling bertumpuk di persimpangan (mis. jalan vertikal
  // memotong dua jalan horizontal). Dulu semuanya di y=0.06 sehingga dua bidang
  // datar bertindih persis di ketinggian yang sama — itu menyebabkan "z-fighting":
  // GPU bingung bidang mana yang lebih dekat ke kamera, dan hasilnya berkedip
  // setiap kali sudut/jarak kamera berubah sedikit saat pemain berjalan. Fix:
  // beri tiap potongan jalan ketinggian sendiri (beda 0.004) supaya tidak ada
  // dua bidang yang benar-benar sebidang.
  const pathSegs = [[0, -15, 74, 3], [0, 11.5, 74, 3], [0, -2, 3, 44], [-26, -16, 2.2, 2.5]];
  pathSegs.forEach(([x, z, w, d], i) => flat(new THREE.PlaneGeometry(w, d), P.path, 0.06 + i * 0.004, x, z));
  flat(new THREE.CircleGeometry(9, 12), P.plaza, 0.082, 0, 4);
  // bercak rumput berbeda warna supaya tanah tidak polos — jarak antar-tinggi
  // diperlebar (dari 0.0003 jadi 0.0025 per bercak) untuk alasan yang sama.
  for (let i = 0; i < 26; i++) {
    const x = (rnd() - 0.5) * 80, z = -32 + rnd() * 48;
    if (!onIsland(x, z, 4) || z > 14 || Math.hypot(x, z - 4) < 14 || Math.abs(z + 15) < 6 || Math.abs(z - 11.5) < 6 || Math.abs(x) < 6) continue;
    flat(new THREE.CircleGeometry(2 + rnd() * 3.5, 7), rnd() > 0.5 ? P.grass2 : P.grass3, 0.012 + i * 0.0025, x, z).rotation.z = rnd() * 6;
  }

  // air: dangkal di dekat pulau, lebih dalam di luar
  const shallow = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.01, bevelEnabled: true, bevelThickness: 0, bevelSize: 5, bevelSegments: 1, curveSegments: 1 }), retro(P.shallow, { transparent: true, opacity: 0.75 }));
  shallow.geometry.rotateX(-Math.PI / 2);
  shallow.position.y = -0.5;
  root.add(shallow);
  const seaGeo = new THREE.PlaneGeometry(260, 260, 60, 60);
  seaGeo.rotateX(-Math.PI / 2);
  const sea = new THREE.Mesh(seaGeo, retro(P.water, { transparent: true, opacity: 0.9 }));
  sea.position.y = -0.55;
  sea.receiveShadow = true;
  root.add(sea);
  const seaBase = seaGeo.attributes.position.array.slice();

  // batu di pinggir pulau
  for (let i = 0; i < 46; i++) {
    const th = rnd() * Math.PI * 2;
    const r = islandR(th) * (1.02 + rnd() * 0.05);
    const x = ISLAND.cx + Math.cos(th) * ISLAND.rx * r, z = ISLAND.cz + Math.sin(th) * ISLAND.rz * r;
    if (z > 24 && x > 7 && x < 13) continue;
    const s = 0.5 + rnd() * 1.3;
    const m = put(root, G.rock, retro(rnd() > 0.5 ? P.rock : P.rockDark), x, -0.45 + s * 0.2, z, s * 1.2, s * 0.8, s);
    m.rotation.set(rnd(), rnd() * 6, rnd());
  }
  for (const [x, z, s] of [[-30, -12, 0.7], [24, -28, 0.9], [-36, 2, 0.8], [34, 4, 0.6], [-8, -30, 0.7], [16, 24, 0.5], [-16, 20, 0.6]]) {
    if (!onIsland(x, z)) continue;
    put(root, G.rock, retro(P.rock), x, s * 0.4, z, s * 1.3, s * 0.8, s).rotation.y = x;
  }

  // bukit bertingkat (dekorasi, tidak bisa dilewati)
  function terrace(cx, cz, rx, rz, h, seed) {
    const r = seeded(seed);
    const pts = [];
    for (let i = 0; i < 9; i++) {
      const th = (i / 9) * Math.PI * 2;
      const k = 0.8 + r() * 0.35;
      pts.push(new THREE.Vector2(cx + Math.cos(th) * rx * k, -(cz + Math.sin(th) * rz * k)));
    }
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: h, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.35, bevelSegments: 1 });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -0.3, 0);
    const m = new THREE.Mesh(geo, [retro(P.grass), retro(P.cliff)]);
    m.castShadow = true; m.receiveShadow = true;
    root.add(m);
    colliders.push({ minX: cx - rx * 1.05, maxX: cx + rx * 1.05, minZ: cz - rz * 1.05, maxZ: cz + rz * 1.05 });
    return h - 0.05;
  }
  const hills = [[-16, -30.5, 4.5, 2.6, 2.2], [13, -31, 5, 2.4, 1.6], [34, -22, 3.2, 3.4, 2.6], [-38, -8, 2.6, 4, 1.8], [38, 6, 2.4, 3.4, 1.4]];
  const hillTops = [];
  hills.forEach(([x, z, rx, rz, h], i) => { if (onIsland(x, z, 0)) hillTops.push([x, z, terrace(x, z, rx, rz, h, i + 11)]); });

  // dermaga
  for (let i = 0; i < 9; i++) {
    put(root, G.box, retro(P.wood), 10, 0.12, 27 + i * 1.5, 2.4, 0.16, 1.4);
    for (const px of [8.95, 11.05]) put(root, G.cyl, retro(P.woodDark), px, -0.4, 27 + i * 1.5, 0.1, 1.2, 0.1);
  }

  // rumah pemain (panggung) + pagar halaman
  house(root, colliders, -26, -23, 6, 5, { panggung: true, roof: P.roofOrange });
  fence(root, -31, -28, -31, -17);
  fence(root, -21, -28, -21, -17);
  fence(root, -31, -28, -21, -28);
  fence(root, -31, -17, -27.1, -17);
  fence(root, -24.9, -17, -21, -17);
  colliders.push({ minX: -31.2, maxX: -30.8, minZ: -28, maxZ: -17 });
  colliders.push({ minX: -21.2, maxX: -20.8, minZ: -28, maxZ: -17 });
  colliders.push({ minX: -31, maxX: -21, minZ: -28.2, maxZ: -27.8 });
  colliders.push({ minX: -31, maxX: -27.1, minZ: -17.2, maxZ: -16.8 });
  colliders.push({ minX: -24.9, maxX: -21, minZ: -17.2, maxZ: -16.8 });
  const gate = new THREE.Group();
  gate.position.set(-27.1, 0, -17);
  root.add(gate);
  for (let i = 0; i < 4; i++) put(gate, G.box, retro(P.roofTeal), 0.25 + i * 0.55, 0.55, 0, 0.1, 1.1, 0.1);
  put(gate, G.box, retro(0x6b4a2a), 1.1, 0.95, 0, 2.2, 0.1, 0.08);
  put(gate, G.box, retro(0x6b4a2a), 1.1, 0.25, 0, 2.2, 0.1, 0.08);
  const gateCollider = { minX: -27.1, maxX: -24.9, minZ: -17.2, maxZ: -16.8 };
  colliders.push(gateCollider);
  // kolam kecil & semak di halaman
  flat(new THREE.CircleGeometry(1.3, 9), 0x5fd0ee, 0.05, -29.2, -19.2);
  for (const [x, z] of [[-29.5, -26.5], [-22.5, -26.5], [-22.6, -18.4]]) put(root, crownGeometry(x * 3 | 0, CROWN[0]), retro(0xffffff, { vc: true }), x, 0.45, z, 0.75, 0.55, 0.75);

  // bangunan kampung
  house(root, colliders, 6, -10, 5, 4, { roof: P.roofRed, sign: 'WARUNG OM YOH', signBg: '#e0604a' });
  const awning = put(root, G.box, retro(0xffffff, { map: T.stripeRed }), 6, 2.55, -7.4, 5.4, 0.08, 1.4);
  awning.rotation.x = 0.2;
  for (const px of [3.6, 8.4]) put(root, G.box, retro(P.woodDark), px, 1.25, -6.8, 0.1, 2.5, 0.1);
  put(root, G.box, retro(P.wood), 4.4, 0.45, -6.2, 1.8, 0.12, 0.5);
  put(root, G.box, retro(P.wood), 7.8, 0.45, -6.2, 1.4, 0.12, 0.5);

  house(root, colliders, -20, 6, 8, 5, { wall: P.white, roof: P.roofBlue, sign: 'KANTOR KELURAHAN', signBg: '#2f6fd0', awning: P.roofBlue });
  house(root, colliders, 22, -2, 9, 5, { style: 'kantor', wall: 0xf1e4c4, roof: 0x3f6fb8, sign: 'SD INPRES PESISIR', signBg: '#e0604a' });
  for (const [fx, fz] of [[-15, 9.2], [27.5, 1.2]]) {
    put(root, G.cyl, retro(0xe8e8e8), fx, 2.5, fz, 0.05, 5, 0.05);
    put(root, G.box, retro(0xe63946, { emissive: 0x330000 }), fx + 0.55, 4.7, fz, 1, 0.3, 0.02);
    put(root, G.box, retro(0xffffff, { emissive: 0x222222 }), fx + 0.55, 4.4, fz, 1, 0.3, 0.02);
  }
  // gereja kecil
  house(root, colliders, -30, -4, 5, 7, { wall: P.white, roof: P.roofTeal, roofH: 2, gableFront: true, noFlowers: true });
  put(root, G.box, retro(P.white), -30, 4.4, -0.4, 1.2, 2, 1.2);
  put(root, G.cone, retro(P.roofTeal), -30, 5.9, -0.4, 0.95, 1.2, 0.95);
  put(root, G.box, retro(0xf2c94c, { emissive: 0x332200 }), -30, 6.9, -0.4, 0.1, 0.9, 0.1);
  put(root, G.box, retro(0xf2c94c, { emissive: 0x332200 }), -30, 7.05, -0.4, 0.5, 0.1, 0.1);
  // posyandu
  house(root, colliders, 28, -20, 5, 5, { wall: 0xffffff, roof: P.roofBlue, sign: 'POSYANDU', signBg: '#2fbf7a', awning: 0x2fbf7a });
  // balai warga terbuka
  for (const px of [14.5, 18, 21.5]) for (const pz of [-22, -18]) put(root, G.cyl, retro(P.woodDark), px, 1.3, pz, 0.15, 2.6, 0.15);
  put(root, G.gable, retro(P.roofOrange), 18, 2.6, -20, 8.4, 1.3, 5.4);
  put(root, G.box, retro(P.wood), 18, 0.2, -20, 7.6, 0.2, 4.6);
  const bs = makeSign('BALAI WARGA', { w: 3, h: 0.55, bg: '#1fb5a8' });
  bs.position.set(18, 2.45, -17.3);
  root.add(bs);
  colliders.push({ minX: 14.2, maxX: 21.8, minZ: -22.3, maxZ: -17.7 });
  // kos 2 lantai
  house(root, colliders, 30, 10, 6, 5, { wall: 0xf5d6e8, roof: P.roofTeal, wallH: 4.6, sign: 'KOS PUTRI', signBg: '#c0508a' });
  // rumah warga
  house(root, colliders, -10, -22, 5, 4, { panggung: true, roof: P.roofTeal });
  house(root, colliders, -14, -10, 5, 4, { wall: 0xfff0c8, roof: P.roofOrange, sign: 'KUE BU IJAH', signBg: '#e0604a', awning: P.roofTeal });
  house(root, colliders, 13, 16, 5, 3.5, { style: 'gudang', roof: 0x3f6fb8 });
  house(root, colliders, -33, 7, 4.5, 4, { panggung: true, roof: P.roofRed });
  house(root, colliders, 0, -25, 6, 4.5, { panggung: true, roof: P.roofOrange });
  house(root, colliders, 30, -8, 5, 4, { style: 'workshop', roof: 0x4a4e66 });
  house(root, colliders, -2, -11, 4.5, 3.5, { wall: 0xe4f5d0, roof: P.roofTeal });

  // pasar
  stall(root, colliders, -6, 2.5, T.stripe);
  stall(root, colliders, -2, 2.5, T.stripeRed, [0xf28c28, 0xf2d64a, 0xe05a47]);
  stall(root, colliders, 2, 2.5, T.stripeGreen, [0x4fa3d1, 0x3dc0e0, 0xe0e0e0]);
  stall(root, colliders, 6, 2.5, T.stripeYellow, [0x7cd05a, 0xf0643a, 0xa86a3f]);
  const pg = new THREE.Group();
  root.add(pg);
  occluders.push({ obj: pg, x: 0, z: 0.2, r: 2.2 });
  const ps = makeSign('PASAR PESISIR', { w: 4, h: 0.65, bg: '#e8892a' });
  ps.position.set(0, 3.6, 0.2);
  pg.add(ps);
  for (const px of [-2.2, 2.2]) put(pg, G.box, retro(P.woodDark), px, 1.8, 0.2, 0.12, 3.6, 0.12);

  // papan pengumuman kampung (fasilitas kota di moodboard)
  const nb = new THREE.Group();
  nb.position.set(11.8, 0, 8.6);
  nb.rotation.y = -0.5;
  root.add(nb);
  occluders.push({ obj: nb, x: 11.8, z: 8.6, r: 1.4 });
  for (const px of [-0.75, 0.75]) put(nb, G.box, retro(P.woodDark), px, 0.9, 0, 0.14, 1.8, 0.14);
  put(nb, G.box, retro(P.wood), 0, 1.45, 0.02, 1.9, 1.15, 0.1);
  put(nb, G.box, retro(P.woodDark), 0, 2.08, 0, 2.1, 0.12, 0.3);
  [[-0.5, 1.6, 0xfff4dc], [0.1, 1.5, 0xf7e7a8], [0.55, 1.65, 0xfff4dc], [-0.3, 1.2, 0xdcefff], [0.4, 1.2, 0xfff4dc]].forEach(([x, y, c], i) => put(nb, G.box, retro(c), x, y, 0.09, 0.4, 0.34, 0.02, (i - 2) * 0.06, false));
  colliders.push({ minX: 10.9, maxX: 12.7, minZ: 8.1, maxZ: 9.1 });

  // lapak pesaing (Bab 3)
  const competitorSigns = [];
  for (const [x, z] of COMP) {
    stall(root, colliders, x, z, T.stripeRed, [0xf2c14e, 0xeeeeee, 0xa86a3f]);
    const s = makeSign('TUTUP', { w: 2.8, h: 0.5, bg: '#7d8794' });
    occluders[occluders.length - 1].obj.add(s);
    s.position.set(0, 2.75, 1.15);
    competitorSigns.push(s);
  }

  petepete(root, colliders, -11, 16.5);

  // pohon, cemara, kelapa
  for (let i = 0; i < 18; i++) {
    const x = -38 + i * 4.5 + rnd() * 2;
    const z = 21.5 + rnd() * 4;
    if (x > 7 && x < 13) continue;
    if (!onIsland(x, z, 2)) continue;
    palm(root, x, z, 3.8 + rnd() * 1.8, 0.35, rnd() * 6);
  }
  const trees = [[-36, -14, 1.1], [-16, -29, 1], [10, -29, 1.2], [22, -28, 1.1], [36, -6, 1], [-36, -6, 1.1], [36, 2, 1.1],
    [-6, -18, 0.9], [12, -20, 1], [-24, -8, 0.9], [10, 4, 0.8], [-9, 4, 0.8], [36, 14, 1], [-36, 16, 1], [20, 9, 0.9], [-4, -29, 1], [33, -15, 0.9]];
  trees.forEach(([x, z, s], i) => { if (onIsland(x, z, 1.5)) (i % 3 === 2 ? pine : tree)(root, colliders, x, z, s, i + 3); });
  hillTops.forEach(([x, z, h], i) => {
    const g = new THREE.Group(); g.position.y = h; root.add(g);
    (i % 2 ? pine : tree)(g, [], x, z, 0.9, i + 20);
    if (i % 2 === 0) pine(g, [], x + 1.6, z + 0.6, 0.7);
  });
  for (const [x, z, s] of [[-34, -20, 1], [-36, -24, 0.9], [26, -26, 1], [38, -12, 1]]) {
    if (onIsland(x, z, 1.5)) pine(root, colliders, x, z, s);
  }

  // rumput & bunga (instanced, murah)
  const blocked = (x, z) => {
    if (Math.abs(z + 15) < 1.8 || Math.abs(z - 11.5) < 1.8 || (Math.abs(x) < 1.8 && z > -24 && z < 20)) return true;
    if (Math.hypot(x, z - 4) < 9.2) return true;
    if (z > 17) return true;
    return colliders.some((c) => x > c.minX - 0.3 && x < c.maxX + 0.3 && z > c.minZ - 0.3 && z < c.maxZ + 0.3);
  };
  const grassGeo = new THREE.ConeGeometry(0.07, 0.42, 3);
  grassGeo.translate(0, 0.21, 0);
  const grassMesh = new THREE.InstancedMesh(grassGeo, retro(0xffffff), 2200);
  const flowerMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, 0), retro(0xffffff, { emissive: 0x220022 }), 260);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc3 = new THREE.Vector3(), pv = new THREE.Vector3();
  const gCols = [0x78c43d, 0x62b035, 0x9bd94f, 0x55a02f, 0xb5e060].map((c) => new THREE.Color(c));
  const fCols = [0xf5c518, 0xffffff, 0xf5c518, 0xa98be8, 0xffffff].map((c) => new THREE.Color(c));
  let gi = 0, fi = 0, tries = 0;
  const flowerList = [];
  while ((gi < 2200 || fi < 260) && tries++ < 20000) {
    // rumpun: beberapa helai berdekatan
    const cx = (rnd() - 0.5) * 84, cz = -34 + rnd() * 52;
    if (!onIsland(cx, cz, 1.5) || blocked(cx, cz)) continue;
    const n = 4 + Math.floor(rnd() * 6);
    for (let k = 0; k < n && gi < 2200; k++) {
      pv.set(cx + (rnd() - 0.5) * 0.7, 0, cz + (rnd() - 0.5) * 0.7);
      e.set((rnd() - 0.5) * 0.5, rnd() * 6, (rnd() - 0.5) * 0.5);
      q.setFromEuler(e);
      const h = 0.6 + rnd() * 0.9;
      sc3.set(1, h, 1);
      mtx.compose(pv, q, sc3);
      grassMesh.setMatrixAt(gi, mtx);
      grassMesh.setColorAt(gi, gCols[Math.floor(rnd() * gCols.length)]);
      gi++;
    }
    if (fi < 260 && rnd() < 0.18) {
      flowerList.push([cx, cz, fCols[Math.floor(rnd() * fCols.length)].getHex()]);
      fi++;
    }
  }
  grassMesh.count = gi; flowerMesh.count = 0;
  grassMesh.receiveShadow = true;
  root.add(grassMesh);
  // bunga dan semak balok (digabung jadi satu mesh)
  {
    const D = new Mesher();
    for (const [fx, fz, fc] of flowerList) {
      const k = 1 + Math.floor(rnd() * 3);
      for (let j = 0; j < k; j++) {
        const ox = fx + (rnd() - 0.5) * 0.5, oz = fz + (rnd() - 0.5) * 0.5, hh = 0.22 + rnd() * 0.16;
        D.box(ox, hh / 2, oz, 0.03, hh, 0.03, 0x4aa83a);
        D.box(ox, hh + 0.04, oz, 0.11, 0.09, 0.11, fc, { bevel: 0.025, ry: rnd() * 3 });
        D.box(ox, hh + 0.09, oz, 0.04, 0.04, 0.04, fc === 0xffffff ? 0xf5c518 : 0xffe27a);
      }
    }
    let nb2 = 0, tb = 0;
    while (nb2 < 70 && tb++ < 4000) {
      const bx = (rnd() - 0.5) * 82, bz = -34 + rnd() * 54;
      if (!onIsland(bx, bz, 2) || blocked(bx, bz) || Math.hypot(bx, bz - 4) < 10) continue;
      bushAt(D, bx, 0, bz, 0.8 + rnd() * 0.8, nb2 + 11);
      nb2++;
    }
    const em = emit(root, D);
    em.castShadow = false;
  }
  // batu-batu kecil di tepi jalan
  {
    const D = new Mesher();
    const edges = [[0, -15, 74, 1.8], [0, 11.5, 74, 1.8]];
    for (const [ex, ez, len, off] of edges) for (let i = 0; i < 70; i++) {
      const sx = ex + (rnd() - 0.5) * len, side = rnd() > 0.5 ? 1 : -1;
      if (!onIsland(sx, ez, 3) || Math.abs(sx) < 3 || Math.hypot(sx, ez - 4) < 9.5) continue;
      const rs = 0.12 + rnd() * 0.14;
      D.box(sx, rs * 0.4, ez + side * (off + rnd() * 0.25), rs * 1.6, rs, rs * 1.3, rnd() > 0.5 ? 0xb9b2c2 : 0xa59fb0, { bevel: rs * 0.3, ry: rnd() * 3 });
    }
    emit(root, D).castShadow = false;
  }

  const boats = [boat(root, 17.5, 33, 0.3, 0xe0604a), boat(root, 4, 35, -0.2, 0x2f86e0), boat(root, 22, 31, 0.6, 0xf2c14e)];

  // awan low-poly dengan bagian bawah kekuningan
  const clouds = [];
  for (let i = 0; i < 10; i++) {
    const c = new THREE.Group();
    c.position.set(-80 + i * 17 + rnd() * 6, 16 + rnd() * 8, -60 + rnd() * 70);
    for (let j = 0; j < 4; j++) {
      const geo = new THREE.IcosahedronGeometry(1, 0);
      const pos = geo.attributes.position, cols = [];
      for (let k = 0; k < pos.count; k++) {
        const y = pos.getY(k);
        const col = new THREE.Color(y < -0.25 ? 0xcfe2f6 : 0xffffff);
        cols.push(col.r, col.g, col.b);
      }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, retro(0xffffff, { vc: true, emissive: 0x555555 }));
      m.position.set(j * 2 - 3, j % 2 ? 0.6 : 0, (rnd() - 0.5));
      m.scale.set(2.2 + rnd(), 1.5 + rnd() * 0.6, 1.8);
      c.add(m);
    }
    c.scale.setScalar(0.9 + rnd() * 0.8);
    scene.add(c);
    clouds.push(c);
  }

  // burung kecil berputar
  const birds = [];
  const birdCols = [0x1fb5a8, 0xf39a2e, 0x2f86e0, 0xe0604a];
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Group();
    put(b, G.box, retro(birdCols[i % 4]), 0, 0, 0, 0.18, 0.16, 0.42, 0, false);
    put(b, G.cone, retro(0xf2c94c), 0, 0, 0.27, 0.05, 0.14, 0.05, 0, false).rotation.x = Math.PI / 2;
    const wings = [];
    for (const s of [-1, 1]) {
      const w = new THREE.Group();
      w.position.set(s * 0.08, 0.04, 0);
      put(w, G.box, retro(birdCols[(i + 1) % 4]), s * 0.22, 0, 0, 0.42, 0.03, 0.22, 0, false);
      b.add(w);
      wings.push(w);
    }
    scene.add(b);
    birds.push({ b, wings, r: 10 + rnd() * 18, h: 5 + rnd() * 2.5, sp: 0.25 + rnd() * 0.25, ph: rnd() * 6, cx: (rnd() - 0.5) * 30, cz: -10 + (rnd() - 0.5) * 30 });
  }

  // serpihan daun berwarna yang melayang di sekitar pemain
  const confettiN = 110;
  const confetti = new THREE.InstancedMesh(new THREE.CircleGeometry(0.09, 3), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), confettiN);
  const conf = [];
  const cCols = [0xf2d64a, 0xb5e060, 0x8ed24a, 0xf7f0a0, 0xffffff].map((c) => new THREE.Color(c));
  for (let i = 0; i < confettiN; i++) {
    conf.push({ x: (rnd() - 0.5) * 30, y: rnd() * 5, z: (rnd() - 0.5) * 30, rx: rnd() * 6, ry: rnd() * 6, s: 0.6 + rnd() * 0.9, v: 0.25 + rnd() * 0.4 });
    confetti.setColorAt(i, cCols[i % cCols.length]);
  }
  scene.add(confetti);
  let effects = true;

  function update(t, focus, dt = 0.016) {
    const p = seaGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = seaBase[i * 3], z = seaBase[i * 3 + 2];
      p.array[i * 3 + 1] = Math.sin(x * 0.3 + t * 1.1) * 0.1 + Math.cos(z * 0.35 + t * 0.8) * 0.08;
    }
    p.needsUpdate = true;
    foamMats.forEach(([fm, op], i) => { fm.opacity = op * (0.8 + 0.2 * Math.sin(t * 1.4 + i * 1.7)); });
    for (const c of clouds) { c.position.x += 0.012; if (c.position.x > 90) c.position.x = -90; }
    boats.forEach((b, i) => { b.position.y = -0.45 + Math.sin(t * 1.3 + i) * 0.06; b.rotation.z = Math.sin(t * 1.1 + i) * 0.05; });
    for (const bd of birds) {
      const a = t * bd.sp + bd.ph;
      bd.b.position.set(bd.cx + Math.cos(a) * bd.r, bd.h + Math.sin(a * 2) * 0.6, bd.cz + Math.sin(a) * bd.r);
      bd.b.rotation.y = -a;
      const f = Math.sin(t * 14 + bd.ph) * 0.7;
      bd.wings[0].rotation.z = f; bd.wings[1].rotation.z = -f;
    }
    if (focus) {
      sun.position.set(focus.x - 14, 26, focus.z + 12);
      sun.target.position.set(focus.x, 0, focus.z);
      confetti.visible = effects;
      if (effects) {
        for (let i = 0; i < confettiN; i++) {
          const c = conf[i];
          c.y -= c.v * dt; c.x += Math.sin(t * 0.7 + i) * 0.004; c.rx += dt * 1.6; c.ry += dt * 1.1;
          if (c.y < 0.05) { c.y = 4 + rnd() * 1.5; c.x = (rnd() - 0.5) * 30; c.z = (rnd() - 0.5) * 30; }
          pv.set(focus.x + c.x, c.y, focus.z + c.z);
          e.set(c.rx, c.ry, 0);
          q.setFromEuler(e);
          sc3.setScalar(c.s);
          mtx.compose(pv, q, sc3);
          confetti.setMatrixAt(i, mtx);
        }
        confetti.instanceMatrix.needsUpdate = true;
      }
    }
  }

  function openGate() {
    gate.rotation.y = -1.6;
    const i = colliders.indexOf(gateCollider);
    if (i >= 0) colliders.splice(i, 1);
  }

  function setQuality(high) {
    sun.castShadow = high;
    effects = high;
    grassMesh.visible = true;
  }

  return { colliders, update, openGate, competitorSigns, sea, occluders, setQuality };
}
