// Pembuat bentuk: blok bersudut miring (chamfer), atap sirap, gumpalan faset.
// Semua bentuk digabung menjadi SATU geometri berwarna per-vertex, jadi detail tinggi
// tidak menambah jumlah draw call. Bayangan atas-bawah dipanggang ke warna vertex.
import * as THREE from './three/three.module.js';

const _c = new THREE.Color();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3(1, 1, 1);
const _p = new THREE.Vector3();
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _n = new THREE.Vector3();

export class Mesher {
  constructor() { this.pos = []; this.col = []; this.tris = 0; this.base = new THREE.Matrix4(); }

  // satu segitiga, dengan transformasi matriks, warna dan bayangan
  _tri(m, p0, p1, p2, color, ao = 1) {
    _a.copy(p0).applyMatrix4(m); _b.copy(p1).applyMatrix4(m);
    const c = _p.copy(p2).applyMatrix4(m);
    const e1 = _n.copy(_b).sub(_a);
    const e2 = new THREE.Vector3().copy(c).sub(_a);
    const nrm = e1.cross(e2).normalize();
    // bayangan panggang: atas terang, bawah gelap, sisi sedang
    const ny = nrm.y;
    const k = (ny >= 0 ? 0.9 + 0.17 * ny : 0.9 + 0.3 * ny) * ao;
    _c.set(color);
    const r = Math.min(1, _c.r * k), g = Math.min(1, _c.g * k), b = Math.min(1, _c.b * k);
    this.pos.push(_a.x, _a.y, _a.z, _b.x, _b.y, _b.z, c.x, c.y, c.z);
    this.col.push(r, g, b, r, g, b, r, g, b);
    this.tris++;
  }

  // wajah (3 atau 4 titik) dengan arah keluar dari pusat bentuk
  _face(m, pts, color, ao, center) {
    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length - center.x;
    const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length - center.y;
    const cz = pts.reduce((s, p) => s + p.z, 0) / pts.length - center.z;
    const e1 = new THREE.Vector3().subVectors(pts[1], pts[0]);
    const e2 = new THREE.Vector3().subVectors(pts[2], pts[0]);
    const nn = e1.cross(e2);
    const flip = nn.x * cx + nn.y * cy + nn.z * cz < 0;
    const o = flip ? pts.slice().reverse() : pts;
    this._tri(m, o[0], o[1], o[2], color, ao);
    if (o.length === 4) this._tri(m, o[0], o[2], o[3], color, ao);
  }

  _matrix(x, y, z, o) {
    _e.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ');
    _q.setFromEuler(_e);
    _p.set(x, y, z);
    return this.base.clone().multiply(_m.clone().compose(_p, _q, _s));
  }

  // kelompokkan bentuk dalam sistem koordinat yang digeser/diputar
  with(x, y, z, o, fn) {
    const prev = this.base;
    this.base = this._matrix(x, y, z, o);
    fn(this);
    this.base = prev;
    return this;
  }

  // blok bersudut miring; sx,sy,sz = ukuran penuh; o.bevel = lebar sudut miring
  box(x, y, z, sx, sy, sz, color, o = {}) {
    const m = this._matrix(x, y, z, o);
    const X = sx / 2, Y = sy / 2, Z = sz / 2;
    const b = Math.min(o.bevel ?? 0, X * 0.9, Y * 0.9, Z * 0.9);
    const ao = o.ao ?? 1;
    const V = (a, b2, c) => new THREE.Vector3(a, b2, c);
    const ctr = V(0, 0, 0);
    const colTop = o.top ?? color;
    const pick = (nx, ny) => (ny > 0.5 ? colTop : color);
    if (b <= 0.0001) {
      const F = [
        [V(X, -Y, -Z), V(X, -Y, Z), V(X, Y, Z), V(X, Y, -Z), 1, 0],
        [V(-X, -Y, -Z), V(-X, -Y, Z), V(-X, Y, Z), V(-X, Y, -Z), -1, 0],
        [V(-X, Y, -Z), V(X, Y, -Z), V(X, Y, Z), V(-X, Y, Z), 0, 1],
        [V(-X, -Y, -Z), V(X, -Y, -Z), V(X, -Y, Z), V(-X, -Y, Z), 0, -1],
        [V(-X, -Y, Z), V(X, -Y, Z), V(X, Y, Z), V(-X, Y, Z), 0, 0],
        [V(-X, -Y, -Z), V(X, -Y, -Z), V(X, Y, -Z), V(-X, Y, -Z), 0, 0],
      ];
      for (const f of F) this._face(m, [f[0], f[1], f[2], f[3]], pick(f[4], f[5]), ao, ctr);
      return this;
    }
    const ix = X - b, iy = Y - b, iz = Z - b;
    const S = [-1, 1];
    // 6 muka utama
    for (const s of S) {
      this._face(m, [V(s * X, -iy, -iz), V(s * X, -iy, iz), V(s * X, iy, iz), V(s * X, iy, -iz)], color, ao, ctr);
      this._face(m, [V(-ix, s * Y, -iz), V(ix, s * Y, -iz), V(ix, s * Y, iz), V(-ix, s * Y, iz)], s > 0 ? colTop : color, ao, ctr);
      this._face(m, [V(-ix, -iy, s * Z), V(ix, -iy, s * Z), V(ix, iy, s * Z), V(-ix, iy, s * Z)], color, ao, ctr);
    }
    // 12 sudut miring
    for (const sa of S) for (const sb of S) {
      this._face(m, [V(sa * X, sb * iy, -iz), V(sa * X, sb * iy, iz), V(sa * ix, sb * Y, iz), V(sa * ix, sb * Y, -iz)], sb > 0 ? colTop : color, ao, ctr); // sepanjang z
      this._face(m, [V(sa * X, -iy, sb * iz), V(sa * X, iy, sb * iz), V(sa * ix, iy, sb * Z), V(sa * ix, -iy, sb * Z)], color, ao, ctr); // sepanjang y
      this._face(m, [V(-ix, sa * Y, sb * iz), V(ix, sa * Y, sb * iz), V(ix, sa * iy, sb * Z), V(-ix, sa * iy, sb * Z)], sa > 0 ? colTop : color, ao, ctr); // sepanjang x
    }
    // 8 pojok
    for (const sx2 of S) for (const sy2 of S) for (const sz2 of S) {
      this._face(m, [V(sx2 * X, sy2 * iy, sz2 * iz), V(sx2 * ix, sy2 * Y, sz2 * iz), V(sx2 * ix, sy2 * iy, sz2 * Z)], sy2 > 0 ? colTop : color, ao, ctr);
    }
    return this;
  }

  // prisma segi-n (silinder rendah poligon). rTop/rBot, tinggi h dari y-h/2..y+h/2
  cyl(x, y, z, rTop, rBot, h, color, o = {}) {
    const m = this._matrix(x, y, z, o);
    const n = o.seg ?? 8, ao = o.ao ?? 1;
    const ctr = new THREE.Vector3();
    const V = (a, b, c) => new THREE.Vector3(a, b, c);
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const b0 = V(c0 * rBot, -h / 2, s0 * rBot), b1 = V(c1 * rBot, -h / 2, s1 * rBot);
      const t0 = V(c0 * rTop, h / 2, s0 * rTop), t1 = V(c1 * rTop, h / 2, s1 * rTop);
      this._face(m, [b0, b1, t1, t0], color, ao, ctr);
      if (rTop > 0) this._face(m, [V(0, h / 2, 0), t0, t1], o.top ?? color, ao, ctr);
      if (rBot > 0) this._face(m, [V(0, -h / 2, 0), b0, b1], color, ao * 0.9, ctr);
    }
    return this;
  }

  // atap pelana dengan sirap. Bubungan sepanjang sumbu z. w = lebar (x), d = panjang (z), h = tinggi
  roof(x, y, z, w, d, h, color, o = {}) {
    const ov = o.overhang ?? 0.35, t = o.thick ?? 0.16;
    const hw = w / 2 + ov;
    const Ls = Math.hypot(hw, h);
    const th = Math.atan2(h, hw);
    const dark = _c.set(color).multiplyScalar(0.8).getHex();
    const light = _c.set(color).multiplyScalar(1.12).getHex();
    for (const s of [-1, 1]) {
      const cx = x + s * hw / 2, cy = y + h / 2;
      this.box(cx, cy, z, Ls, t, d + ov * 1.6, color, { rz: -s * th, bevel: 0.04, top: light });
      // baris sirap sepanjang lereng
      const rows = Math.max(3, Math.round(Ls / 0.42));
      const nxo = s * Math.sin(th) * (t / 2 + 0.01), nyo = Math.cos(th) * (t / 2 + 0.01);
      for (let r = 1; r < rows; r++) {
        const tt = r / rows;
        this.box(x + s * hw * (1 - tt) + nxo, y + h * tt + nyo, z, 0.07, 0.05, d + ov * 1.6 - 0.12, dark, { rz: -s * th });
      }
    }
    // bubungan
    this.box(x, y + h + 0.03, z, 0.34, 0.14, d + ov * 1.6 + 0.1, dark, { bevel: 0.04 });
    // segitiga gable depan dan belakang
    const gc = o.gable ?? 0xa9703a;
    for (const s of [-1, 1]) {
      const zz = z + s * (d / 2 + 0.02);
      const P = [new THREE.Vector3(x - w / 2, y, zz), new THREE.Vector3(x + w / 2, y, zz), new THREE.Vector3(x, y + h - 0.02, zz)];
      this._face(this.base, P, gc, 1, new THREE.Vector3(x, y, z));
    }
    return this;
  }

  // gumpalan faset (daun, batu, semak). warna: array, atas lebih terang
  blob(x, y, z, rx, ry, rz, colors, o = {}) {
    const m = this._matrix(x, y, z, o);
    const det = o.detail ?? 0;
    const g = new THREE.IcosahedronGeometry(1, det);
    const pos = g.attributes.position;
    let s = ((o.seed ?? 1) * 9301 + 49297) % 233280;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const jit = o.jitter ?? 0.22;
    const map = new Map();
    for (let i = 0; i < pos.count; i++) {
      const key = pos.getX(i).toFixed(3) + pos.getY(i).toFixed(3) + pos.getZ(i).toFixed(3);
      if (!map.has(key)) map.set(key, 1 + (rnd() - 0.5) * jit);
      const k = map.get(key);
      pos.setXYZ(i, pos.getX(i) * k * rx, pos.getY(i) * k * ry, pos.getZ(i) * k * rz);
    }
    const arr = Array.isArray(colors) ? colors : [colors];
    const ctr = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 3) {
      const p0 = new THREE.Vector3().fromBufferAttribute(pos, i);
      const p1 = new THREE.Vector3().fromBufferAttribute(pos, i + 1);
      const p2 = new THREE.Vector3().fromBufferAttribute(pos, i + 2);
      const yy = (p0.y + p1.y + p2.y) / 3 / ry;
      let col = arr[Math.floor(rnd() * arr.length)];
      if (o.shadeY !== false) {
        _c.set(col);
        const k = 0.82 + 0.3 * (yy * 0.5 + 0.5);
        _c.multiplyScalar(k);
        col = _c.getHex();
      }
      this._face(m, [p0, p1, p2], col, o.ao ?? 1, ctr);
    }
    g.dispose();
    return this;
  }

  // piramida empat sisi / kerucut rendah (pinus, atap kerucut)
  cone(x, y, z, r, h, color, o = {}) { return this.cyl(x, y, z, 0, r, h, color, { seg: o.seg ?? 7, ...o }); }

  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}
