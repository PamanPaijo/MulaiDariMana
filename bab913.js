// Musim Kedua: Bab 9 (Karyawan Pertama), Bab 10 (Memimpin), Bab 11 (Cabang atau Mendalam),
// Bab 12 (Badai), Bab 13 (Untuk Siapa?) dan ending musim kedua.
import * as R from './rules.js';
import * as K from './content45.js';
import * as Z from './content913.js';
import { makeMarker } from './actors.js';

const WAGE = { layak: 3_200_000, sepakat: 2_000_000 };
const PRIVE = 2_500_000;
const BPJS_RATE = 0.047;
const KUR = { amount: 25_000_000, total: 28_000_000, monthly: Math.round(28_000_000 / 24) };
const SETUP = 15_000_000;
const YOGA_WAGE = 2_200_000;
const MISSING_AMT = 400_000;

export function installBab913(api) {
  const { S, say, choose, toast, showModal, sfx, scene } = api;
  const fmt = R.rupiah;
  const E = () => R.econ(S);
  const W = () => Z.WORK[S.topic];
  const s2 = () => S.s2;
  const yoh = () => api.omyos;
  const fill = (t) => t.replace(/\{(\w+)\}/g, (_, k) => W()[k] || '');
  const stallPoint = { x: K.MY_STALL.front[0], z: K.MY_STALL.front[1] + 0.6 };
  const stallMarker = makeMarker();
  stallMarker.position.set(K.MY_STALL.x, 3.6, K.MY_STALL.z);
  stallMarker.set(null);
  scene.add(stallMarker);

  const hooks = { pre: [], post: [], why: () => null, energy: () => 0 };
  const cand = {};
  for (const k of Object.keys(Z.CANDIDATES)) cand[k] = api.spawn(Z.CANDIDATES[k], 's2');
  const npc = {};
  for (const k of ['dimas', 'haris', 'gunawan']) npc[k] = api.spawn(Z.NPC2[k], 's2');
  const all = [...Object.values(cand), ...Object.values(npc)];
  const staffNpc = () => (s2().staff ? cand[s2().staff] : null);
  const staffName = () => (s2().staff ? Z.CANDIDATES[s2().staff].name : '');
  const staffAtMain = () => s2().staff && s2().manager !== 'staff';
  const staff2Name2 = (id) => Z.CANDIDATES[id].name;
  const staff2Name = () => (s2().staff2 ? Z.CANDIDATES[s2().staff2].name : '');
  const staff2Main = () => !!s2().staff2 && s2().manager !== 'new';
  const mainCrew = () => !!staffAtMain() || staff2Main();

  function placeStaff() {
    const n = staffNpc();
    if (!n) return;
    n.x = 8.4; n.z = 1.5;
    n.person.root.position.set(n.x, 0, n.z);
    n.person.root.rotation.y = -0.6;
  }

  function placeStaff2() {
    const t = s2();
    if (!t.staff2) return;
    const n = cand[t.staff2];
    n.x = 9.9; n.z = 2.1;
    n.person.root.position.set(n.x, 0, n.z);
    n.person.root.rotation.y = -0.6;
  }

  // ================= EKONOMI BULANAN =================
  function setupEcon() {
    const e = E();
    const u0 = S.price * e.perOrder;
    const c0 = R.unitCost(S, 'standar') * e.perOrder;
    const m0 = Math.max(u0 - c0, u0 * 0.15);
    s2().u0 = u0;
    s2().c0 = c0;
    s2().cap0 = Math.max(8, Math.round(4_500_000 / m0));
  }

  function staffCap(id, where) {
    const c = Z.CANDIDATES[id];
    const skill = Math.min(1, c.skill + (id === 'arman' ? s2().armanGrow || 0 : 0));
    let cap = s2().cap0 * 0.85 * skill * (c.part ? 0.55 : 1) * (0.8 + s2().tim / 250);
    if (where === 'main' && s2().idea) cap *= 1.08;
    return cap;
  }

  function wageOf(id) {
    if (!id) return 0;
    const full = WAGE[s2().wage] || WAGE.sepakat;
    return Z.CANDIDATES[id].part ? Math.round(full / 2) : full;
  }

  function computeMonth(month) {
    const t = s2();
    const e = E();
    const trustF = 0.75 + S.kepercayaan / 200;
    const storm = month >= 4 && month <= 5;
    let bahan = month >= 6 ? 1.1 : month >= 4 ? 1.15 : 1;
    // Setelah badai, harga jual ikut disesuaikan dengan kenaikan bahan.
    let priceMult = month >= 6 ? 1.1 : 1;
    let demand = t.cap0 * 1.5 * trustF * (1 + 0.06 * (month - 1));
    if (!t.swing) t.swing = [1, 0.72 + Math.random() * 0.13, 1.08 + Math.random() * 0.14, 1, 0.85 + Math.random() * 0.25];
    if (t.swing.length < 10) t.swing.push(1.1 + Math.random() * 0.1, 1, 0.75 + Math.random() * 0.15, 1.05 + Math.random() * 0.15, 0.85 + Math.random() * 0.2);
    const swing = t.swing[month - 1] ?? 1;
    demand *= swing;
    if (t.list) demand *= 1.12;
    if (t.deep === 'kualitas') { priceMult *= 1.1; demand *= 0.95; }
    if (t.deep === 'langganan') demand *= 1.1;
    if (storm) {
      const base = month === 4 ? 0.65 : 0.8;
      if (t.storm === 'relasi') demand *= base + 0.17;
      else if (t.storm === 'banting') { demand *= base + 0.3; priceMult *= 0.75; }
      else demand *= base;
    }
    if (t.sundayOff === 'tutup') demand *= 0.93;
    let cap = t.cap0 * (S.energi < 30 ? 0.8 : 1) * (t.manager === 'self' && t.branch ? 0.6 : 1);
    if (staffAtMain()) cap += staffCap(t.staff, 'main');
    if (staff2Main()) cap += staffCap(t.staff2, 'main');
    const ctx = { month, demand, cap, priceMult, bahan, trustF };
    for (const h of hooks.pre) h(ctx);
    ({ demand, cap, priceMult, bahan } = ctx);
    const u = t.u0 * priceMult;
    const c = t.c0 * bahan;
    const sold = Math.round(Math.min(demand, cap));
    const lost = Math.max(0, Math.round(demand - cap));

    const lines = [];
    const revenue = Math.round(sold * u);
    const variable = Math.round(sold * c);
    const fixed = e.fixedMonthly * 2;
    lines.push([`${sold} ${W().thing} terjual`, revenue], ['Bahan', -variable], [`Biaya tetap (${e.fixedLabel})`, -fixed]);
    let total = revenue - variable - fixed;
    if (staffAtMain()) {
      const w = wageOf(t.staff);
      lines.push([`Gaji ${staffName()}`, -w]);
      total -= w;
      if (t.bpjs) { const b = Math.round(w * BPJS_RATE); lines.push(['BPJS karyawan', -b]); total -= b; }
    }
    if (staff2Main()) {
      const w2 = wageOf(t.staff2);
      lines.push([`Gaji ${staff2Name()} (karyawan baru)`, -w2]);
      total -= w2;
      if (t.bpjs) { const b2 = Math.round(w2 * BPJS_RATE); lines.push(['BPJS karyawan baru', -b2]); total -= b2; }
    }
    if (t.contract && storm) {
      const units = Math.round(t.cap0 * 0.35);
      const inv = Math.round(units * u * 1.2);
      const kick = Math.round(units * u * 0.2);
      lines.push([`Kontrak ${Z.HARIS[S.topic].who} (sesuai nota)`, inv], ['Bahan kontrak', -Math.round(units * c)], ['Selisih nota untuk Pak Haris', -kick]);
      total += inv - Math.round(units * c) - kick;
      t.kickTotal = (t.kickTotal || 0) + kick;
    }

    let branchLaba = 0;
    if (t.branch && month > t.branchSince) {
      const first = month === t.branchSince + 1;
      const age = month - t.branchSince - 1;
      // Setiap outlet punya naik-turunnya sendiri: pasar bersama, tapi lokasi dan kebiasaan pembelinya berbeda.
      if (!t.bswing) t.bswing = [1, 0.62 + Math.random() * 0.3, 0.95 + Math.random() * 0.35, 0.8 + Math.random() * 0.3, 0.8 + Math.random() * 0.4];
      const bsw = t.bswing[month - 1] ?? 1;
      const bDemand = t.cap0 * 0.9 * trustF * (first ? 0.5 : 1 + 0.15 * age) * (storm ? 0.75 : 1) * swing * bsw;
      const bCap = t.manager === 'staff' ? staffCap(t.staff, 'branch') : t.manager === 'new' ? staffCap(t.staff2, 'branch') : t.manager === 'yoga' ? t.cap0 * 0.8 : t.cap0 * 0.6;
      const bSold = Math.round(Math.min(bDemand, bCap));
      const bRev = Math.round(bSold * u);
      const bVar = Math.round(bSold * c * (t.dimasCheap ? 0.85 : 1));
      const bFixed = 1_000_000;
      let bWage = t.manager === 'yoga' ? YOGA_WAGE : t.manager === 'staff' ? wageOf(t.staff) : t.manager === 'new' ? wageOf(t.staff2) : 0;
      if (t.bpjs && (t.manager === 'staff' || t.manager === 'new')) bWage += Math.round(bWage * BPJS_RATE);
      branchLaba = bRev - bVar - bFixed - bWage;
      lines.push([`Cabang: ${bSold} ${W().thing} terjual`, bRev], ['Cabang: bahan', -bVar], ['Cabang: sewa dan listrik', -bFixed]);
      if (bWage) lines.push([`Cabang: gaji ${t.manager === 'yoga' ? 'Yoga' : t.manager === 'new' ? staff2Name() : staffName()}`, -bWage]);
      if (t.branch === 'dimas') {
        const share = Math.round(branchLaba / 2);
        lines.push([share >= 0 ? 'Bagian laba cabang untuk Dimas (50%)' : 'Kerugian cabang ditanggung Dimas (50%)', -share]);
        branchLaba -= share;
      }
      total += branchLaba;
      lines.push([bsw >= 1.12 ? 'Catatan: cabang bulan ini lebih ramai dari rencana' : bsw <= 0.85 ? 'Catatan: cabang bulan ini lebih sepi dari lapak utama' : 'Catatan: cabang bulan ini sejalan dengan lapak utama', 0]);
    }
    if (t.kurLeft > 0) {
      const pay = Math.min(KUR.monthly, t.kurLeft);
      lines.push(['Cicilan KUR', -pay]);
      total -= pay;
      t.kurLeft -= pay;
      S.utang = Math.max(0, S.utang - pay);
    }
    {
      const pc = { month, sold, u, c, revenue, lines, total };
      for (const h of hooks.post) h(pc);
      total = pc.total;
    }
    const prive = t.storm === 'potong' && storm ? 1_000_000 : PRIVE;
    lines.push(['Gaji untukmu sendiri', -prive]);
    total -= prive;
    if (t.returnMissing) { lines.push([`${staffName()} mengembalikan uang`, MISSING_AMT]); total += MISSING_AMT; t.returnMissing = false; }
    if (t.missingLoss) { lines.push(['Uang yang hilang dari laci', -MISSING_AMT]); total -= MISSING_AMT; t.missingLoss = false; }
    return { swing, month, demand: Math.round(demand), sold, lost, revenue, lines, total, branchLaba, cap: Math.round(cap) };
  }

  function monthHtml(r) {
    const why = hooks.why(r.month) || (r.month === 4 ? 'Usaha besar dari kota buka di jalan poros, dan harga bahan naik.'
      : null) || (r.swing <= 0.88
      ? 'Musim hujan panjang. Banyak warga menahan belanja, dan pesanan turun tanpa sebab yang bisa kau kendalikan.'
      : r.swing >= 1.08 ? 'Ada proyek perbaikan jalan dan banyak pekerja dari luar kampung. Pesanan melonjak.'
      : 'Bulan yang cukup biasa.');
    return `<h3>Tutup Buku · Bulan ${r.month}</h3>
      <p class="note"><b>Pasar bulan ini.</b> ${why}</p>
      <div class="grid">
        <div><b>${r.demand}</b>Pesanan masuk</div><div><b>${r.sold}</b>Terlayani</div>
        <div><b>${r.lost}</b>Terpaksa ditolak</div><div><b>${S.s2.staff ? S.s2.tim : '—'}</b>Semangat tim</div>
      </div>
      <ul style="margin-top:10px">${r.lines.map(([l, v]) => v === 0 ? `<li style="font-style:italic;opacity:.8">${l}</li>` : `<li>${l}<span style="float:right">${v >= 0 ? '+ ' : '− '}${fmt(Math.abs(v))}</span></li>`).join('')}
        <li style="background:${r.total >= 0 ? '#2fbf7a22' : '#e0604a22'}"><b>${r.total >= 0 ? 'Sisa' : 'Kurang'} bulan ini</b><b style="float:right">${fmt(Math.abs(r.total))}</b></li>
      </ul>
      ${r.pjAdd ? `<p class="note" style="margin-top:8px;background:#e0604a18">Bunga dan denda KilatDana bulan ini: <b>${fmt(r.pjAdd)}</b>. Tagihan sekarang: <b>${fmt(S.pj.bal)}</b>.</p>` : ''}
      <p class="note" style="margin-top:10px">Kas sekarang: <b>${fmt(S.kas)}</b>${S.utang ? ` · Utang: <b>${fmt(S.utang)}</b>` : ''}</p>`;
  }

  async function closeMonth(next) {
    const t = s2();
    const month = t.month + 1;
    const r = computeMonth(month);
    t.month = month;
    t.history.push({ month, demand: r.demand, sold: r.sold, lost: r.lost, revenue: r.revenue, total: r.total, branch: r.branchLaba });
    let en = -8;
    if (!mainCrew()) en -= 12;
    if (t.manager === 'self' && t.branch) en -= 10;
    if (S.b7.rest === '7') en -= 6;
    if (t.contract && month >= 4) en -= 8;
    if (R.pinjolActive(S) && !S.pj.lapor) {
      const add = R.pinjolAdd(S, S.pj.bal * 0.05 + 300_000);
      r.pjAdd = add;
      en -= 6;
    }
    let shortfall = 0;
    if (S.kas + r.total < 0) shortfall = -(S.kas + r.total);
    en += hooks.energy(month);
    R.applyEffects(S, { kas: r.total, energi: en });
    if (shortfall) R.applyEffects(S, { utang: shortfall });
    const otherDebt = S.utang - (t.kurLeft || 0);
    let repaid = 0;
    if (!shortfall && otherDebt > 0 && S.kas > 1_000_000) {
      let budget = Math.round((S.kas - 1_000_000) * 0.5);
      if (R.pinjolActive(S)) { const p = R.pinjolPay(S, budget); repaid += p; budget -= p; }
      const rest = Math.min(budget, Math.max(0, S.utang - (t.kurLeft || 0) - (S.pj && S.pj.bal ? S.pj.bal : 0)));
      if (rest > 0) { R.applyEffects(S, { kas: -rest, utang: -rest }); repaid += rest; }
    }
    if (r.lost > t.cap0 * 0.3 && !t.selfLimit) R.applyEffects(S, { kepercayaan: -3 });
    if (t.staff === 'arman' && t.tim >= 55) t.armanGrow = (t.armanGrow || 0) + 0.07;
    if (t.dimasCheap && month >= 4) R.applyEffects(S, { kepercayaan: -3 });
    await showModal(monthHtml(r), 'Lanjut');
    if (r.pjAdd) await say('📱 KilatDana', `Bunga dan denda bulan ini ${fmt(r.pjAdd)} telah ditambahkan.`);
    if (repaid) await say('narrator', `Dari sisa kas, kau mencicil utang lama sebesar ${fmt(repaid)}.${R.pinjolActive(S) ? ` Sisa tagihan KilatDana: ${fmt(S.pj.bal)}.` : ''}`);
    await api.pinjolPaidCheck();
    if (shortfall) await say('narrator', `Kas tidak cukup. Kekurangan ${fmt(shortfall)} kau tutup dengan berutang ke pemasok.`);
    if (r.lost > t.cap0 * 0.3 && !t.selfLimit) await say('narrator', `${r.lost} pesanan terpaksa kau tolak bulan ini. Beberapa dari mereka mulai mencoba tempat lain.`);
    if (t.staff === 'arman' && t.armanGrow && month >= 2) await say('narrator', 'Arman makin cekatan. Hari ini dia menyelesaikan pekerjaannya tanpa kau ingatkan.');
    api.save();
    api.updateHud();
    await next();
  }

  async function nextChapter(n) {
    S.chapter = n;
    s2().ph = '';
    api.save();
    api.updateHud();
    await api.banner(n);
  }

  // ================= BAB 9 · KARYAWAN PERTAMA =================
  async function intro9() {
    const t = s2();
    if (S.b8.decision === 'berhenti') {
      await say(yoh(), 'Enam bulan lalu kau bilang berhenti. Tapi pelanggan lamamu tidak berhenti bertanya ke saya.');
      await say(yoh(), 'Pak RT menawarkan lapak itu lagi, dan kau menerimanya. Sekarang pesanannya malah lebih banyak dari dulu.');
    } else {
      await say('narrator', 'Enam bulan berlalu. Lapakmu sekarang punya pelanggan tetap, dan namamu mulai dikenal di kampung.');
    }
    setupEcon();
    // Tabungan enam bulan mengikuti kinerja nyata Bab 7, bukan hadiah tetap.
    const wk = S.b7.weeks || [];
    const avgWeek = wk.length ? wk.reduce((a, w) => a + w.laba, 0) / wk.length : 0;
    const saving = Math.max(0, Math.min(6_000_000, Math.round((avgWeek * 24 * 0.5) / 100_000) * 100_000));
    if (saving > 0) {
      R.applyEffects(S, { kas: saving });
      toast(`💰 Tabungan enam bulan: + ${fmt(saving)}`, 'good');
    } else {
      await say('narrator', 'Selama enam bulan itu, usahamu hanya cukup untuk bertahan. Tidak ada yang bisa ditabung.');
    }
    if (S.b8.decision === 'ubah') await say('narrator', 'Perubahan arah yang kau putuskan enam bulan lalu mulai terasa: pesanan lebih stabil, walau tidak melonjak.');
    if (R.pinjolActive(S)) {
      R.pinjolAdd(S, S.pj.bal * 0.6);
      const paid = R.pinjolPay(S, Math.min(S.kas, 6_000_000));
      await say('narrator', `Selama enam bulan kau mencicil ${fmt(paid)}. Tapi bunga dan denda berjalan lebih cepat dari cicilanmu. Tagihan KilatDana kini ${fmt(S.pj.bal)}.`);
      await say('narrator', 'Tiap pagi ada pesan penagihan. Kadang lewat tengah malam. Kau mulai takut melihat layar HP.');
      await say(yoh(), 'Nak, saya minta tolong anak saya mengecek aplikasimu itu di daftar OJK. Tidak terdaftar.');
      await say(yoh(), 'Pinjaman resmi tidak boleh menarik total bunga dan denda lebih dari pokoknya, dan tidak boleh menyebar data kontakmu ke orang lain. Yang ini melanggar keduanya.');
      const j = await choose('you', '(Bagaimana?)', [
        'Laporkan ke OJK di 157, lalu tawarkan melunasi uang yang benar-benar saya terima.',
        'Terus bayar saja. Saya tidak mau ribut, dan memang saya yang meminjam.',
      ]);
      if (j === 0) {
        S.pj.lapor = true;
        const target = Math.max(0, 17_200_000 - (S.pj.paid || 0));
        const cut = S.pj.bal - target;
        S.pj.bal = target;
        S.utang = Math.max(0, S.utang - cut);
        R.applyEffects(S, { energi: -15, kepercayaan: -4 });
        await say('narrator', 'Sebulan penuh nomormu diteror dari puluhan nomor berbeda. Beberapa tetangga ikut menerima pesan. Lalu, pelan-pelan, teror itu berhenti.');
        await say('narrator', target > 0 ? `Sisa yang kau cicil sekarang ${fmt(target)}: uang yang dulu benar-benar masuk ke rekeningmu. Tanpa bunga lagi.` : 'Ternyata cicilanmu selama ini sudah melebihi uang yang dulu masuk ke rekeningmu.');
        if (target === 0) { S.flags.pinjolLunas = true; await api.pinjolPaidCheck(); }
      } else {
        await say(yoh(), 'Itu niat yang baik, Nak. Tapi hati-hati: niat baik tidak menghentikan bunga yang tidak adil.');
      }
    } else if (S.utang > 0) {
      const pay = Math.min(S.utang, 6_000_000);
      S.utang -= pay;
      await say('narrator', `Selama enam bulan itu kau juga mencicil utang sebesar ${fmt(pay)}.${S.utang ? ` Sisanya ${fmt(S.utang)}.` : ' Sekarang lunas.'}`);
    }
    S.energi = 45;
    await say(yoh(), `Bulan lalu kau menolak sekitar ${Math.round(t.cap0 * 0.6)} ${W().thing}. Dan kata Mamamu, kau tidur cuma empat jam semalam.`);
    await say(yoh(), 'Kau perlu orang, Nak. Tapi coba lihat dari sisi yang lain.');
    await say(yoh(), 'Selama ini usahamu menghidupi satu rumah, rumahmu. Kalau kau merekrut, dia bisa menghidupi satu rumah lagi.');
    await say(yoh(), 'Dulu warung ini pernah menggaji tiga orang. Dua di antaranya sekarang punya warung sendiri. Itu yang paling saya banggakan, lebih dari omzet mana pun.');
    await say(yoh(), 'Tiga orang sudah tanya ke saya soal kerja di tempatmu. Di kampung ini, lowongan itu jarang sekali. Temui mereka, dengar ceritanya.');
    await say(yoh(), 'Saya tidak akan memilihkan. Yang menggaji mereka kau, bukan saya.');
    t.started = true;
    t.ph = 'interview';
    api.save();
    api.updateHud();
  }

  async function talkCandidate(id) {
    const t = s2();
    const c = Z.CANDIDATES[id];
    for (const l of c.lines) await say(cand[id], fill(l));
    if (!t.met[id]) {
      t.met[id] = true;
      toast(`📝 Catatan: ${c.name}`, '');
      R.addInsight(S, `${c.name}: ${c.note}`);
    }
    if (Object.keys(t.met).length >= 3 && t.ph === 'interview') {
      t.ph = 'decide';
      await say('narrator', 'Kau sudah mendengar ketiganya. Putuskan di lapakmu.');
    }
    api.save();
  }

  async function decide9() {
    const t = s2();
    const ids = ['arman', 'ros', 'rendi'];
    await showModal(`<h3>Tiga calon</h3><ul>${ids.map((k) => `<li><b>${Z.CANDIDATES[k].name}</b> · ${Z.CANDIDATES[k].note}</li>`).join('')}</ul>
      <p class="note" style="margin-top:8px">Bulan lalu, setelah semua biaya dan gaji untukmu sendiri, usahamu menyisakan sekitar ${fmt(Math.round(t.cap0 * (t.u0 - t.c0) - E().fixedMonthly * 2 - PRIVE))} sebulan.</p>`, 'Lanjut');
    const i = await choose('you', '(Siapa yang kau rekrut?)', [
      ...ids.map((k) => Z.CANDIDATES[k].name),
      'Belum merekrut siapa pun. Saya kerjakan sendiri dulu.',
    ]);
    if (i === 3) {
      t.staff = null;
      await say(yoh(), 'Itu juga pilihan. Tapi badanmu yang akan membayar selisihnya.');
      await say('narrator', 'Minggu berikutnya, kau melihat Bu Ros antre di depan pabrik kerupuk di ujung jalan. Arman nongkrong di pos ronda. Rendi kembali menawarkan diri dari lapak ke lapak.');
    } else {
      const id = ids[i];
      await hireFlow(id);
      if (id === 'rendi') {
        const l = await choose(cand.rendi, 'Daftar pelanggan lama saya bagaimana? Tinggal saya kirim pesan ke mereka.', [
          'Silakan kirim. Mereka bebas memilih mau beli di mana.',
          'Jangan. Kita mulai dari pelanggan kita sendiri.',
        ]);
        t.list = l === 0;
        t.listUsed = t.list;
        if (t.list) R.applyEffects(S, { integritas: -8 });
        else { R.applyEffects(S, { integritas: 3 }); t.tim -= 3; await say(cand.rendi, 'Terserah. Tapi itu uang yang kau tinggalkan di meja.'); }
      }
      await say(cand[id], id === 'ros' ? 'Terima kasih. Saya tidak akan mengecewakanmu.' : id === 'arman' ? 'Siap, Kak! Besok saya datang pagi-pagi.' : 'Oke. Besok saya mulai.');
      await say('narrator', {
        ros: 'Malamnya Bu Ros menulis tanggal gajian di kalender dapur dan melingkarinya dua kali. Sejak suaminya meninggal, baru kali ini ada penghasilan tetap di rumah itu.',
        arman: 'Malamnya tantemu mengirim pesan ke Mama: "Arman sudah menyetel alarm jam lima. Sendiri. Tanpa disuruh."',
        rendi: 'Sebelum pulang, Rendi bilang dia sedang menabung untuk menikah. Kau baru sadar: gaji yang kau tulis tadi adalah rencana hidup orang lain.',
      }[id]);
      R.addInsight(S, 'Membuka satu lowongan berarti membuka satu meja makan lagi. Usaha yang tumbuh dipanggil menghidupi lebih dari pemiliknya.', 'good');
      placeStaff();
    }
    if (t.staff !== 'arman') {
      await say(api.mama, 'Nak, tantemu menelepon Mama tadi malam. Dia menangis. Katanya Arman sudah berharap sekali.');
      await say(api.mama, 'Mama tidak menyalahkanmu. Mama cuma mau kau tahu.');
      R.applyEffects(S, { energi: -5 });
    } else {
      await say(api.mama, 'Tantemu senang sekali. Mama juga. Tapi ingat, keluarga itu justru yang paling sulit ditegur.');
    }
    R.addInsight(S, 'Merekrut adalah keputusan tentang manusia, bukan hanya tentang kapasitas.');
    t.ph = 'close';
    api.save();
    api.updateHud();
  }

  async function hireFlow(id) {
    const t = s2();
    t.staff = id;
    t.everStaff = true;
    t.armanGrow = 0;
    const c = Z.CANDIDATES[id];
    const part = c.part;
    const hi = part ? WAGE.layak / 2 : WAGE.layak;
    const lo = part ? WAGE.sepakat / 2 : WAGE.sepakat;
    if (id === 'ros') await say(cand.ros, 'Kontrakan saya saja Rp 700 ribu sebulan. Tapi berapa pun yang kau sanggup, saya terima.');
    if (id === 'rendi') await say(cand.rendi, 'Saya minta Rp 3 juta. Di bawah itu, terus terang, saya masih cari tempat lain.');
    if (id === 'arman') await say(cand.arman, 'Terserah Kakak saja. Yang penting saya kerja.');
    const w = await choose('you', `(Gaji ${c.name}${part ? ', setengah hari' : ''})`, [
      `${fmt(hi)} sebulan.`,
      `${fmt(lo)} sebulan. Untuk usaha mikro, upah boleh ditetapkan lewat kesepakatan.`,
    ]);
    t.wage = w === 0 ? 'layak' : 'sepakat';
    t.tim = 60 + (w === 0 ? 15 : id === 'ros' ? -5 : -12);
    const b = await choose('you', '(BPJS Kesehatan dan Ketenagakerjaan)', [
      `Daftarkan sekarang (sekitar ${fmt(Math.round(wageOf(id) * BPJS_RATE))} sebulan).`,
      'Nanti saja, kalau usahanya sudah lebih stabil.',
    ]);
    t.bpjs = b === 0;
    if (t.bpjs) t.tim += 8;
  }

  // Dipanggil setiap kali karyawan berhenti atau diberhentikan.
  function markGone(id) {
    const t = s2();
    t.gone = [...(t.gone || []), id];
    if (id === 'rendi') t.list = false;
    if (t.staff === id) t.staff = null;
  }

  async function afterLoss(now = true) {
    const t = s2();
    const pool = ['arman', 'ros'].filter((k) => !(t.gone || []).includes(k));
    const opts = [];
    if (now) for (const k of pool) opts.push({ k, label: `Rekrut ${Z.CANDIDATES[k].name} sebagai pengganti.` });
    else opts.push({ k: 'later', label: 'Cari karyawan lagi kalau keadaan sudah membaik.' });
    opts.push({ k: 'solo', label: 'Tidak pakai karyawan lagi. Saya jalankan sendiri seterusnya.' });
    const i = await choose('you', '(Sekarang bagaimana?)', opts.map((o) => o.label));
    const k = opts[i].k;
    if (k === 'solo') {
      t.solo = true;
      t.selfLimit = true;
      t.rehireLater = false;
      await say(yoh(), 'Baik. Usaha satu orang itu ringan biayanya, tapi berat di badan. Kau harus pandai menolak pesanan.');
    } else if (k === 'later') {
      t.rehireLater = true;
    } else {
      await say(cand[k], k === 'ros' ? 'Kau masih mau menerima saya? Terima kasih.' : 'Serius, Kak? Saya siap!');
      await hireFlow(k);
      placeStaff();
    }
  }

  // ================= BAB 10 · MEMIMPIN =================
  async function event10() {
    const t = s2();
    const id = t.staff;
    if (!id) {
      await say('narrator', 'Pagi ini kau pingsan di depan lapak. Om Yoh yang mengantarmu pulang.');
      await say(yoh(), 'Ini bukan soal kuat atau lemah, Nak. Satu orang memang tidak bisa mengerjakan semuanya.');
      const i = await choose(yoh(), 'Bu Ros masih mencari kerja. Rendi sudah diterima di tempat lain.', [
        'Rekrut Bu Ros sekarang.',
        'Tidak pakai karyawan. Saya jalankan sendiri seterusnya, dan kurangi pesanan yang saya terima.',
      ]);
      if (i === 0) {
        await say(cand.ros, 'Terima kasih. Saya mulai besok.');
        await hireFlow('ros');
        placeStaff();
      } else {
        t.solo = true;
        t.selfLimit = true;
        R.applyEffects(S, { kepercayaan: -4 });
        await say(yoh(), 'Itu juga cara. Usaha kecil yang dijaga baik-baik bukan usaha yang gagal.');
      }
      t.ph = 'close';
      api.save();
      return;
    }
    const n = cand[id];
    await say('narrator', `Waktu menghitung laci, kas kurang ${fmt(MISSING_AMT)}. Hanya kau dan ${staffName()} yang pegang kunci.`);
    await say('narrator', `Kau bertanya. ${staffName()} diam lama, lalu mengaku.`);
    await say(n, Z.MISSING[id]);
    const i = await choose('you', '(Apa yang kau lakukan?)', [
      'Berhentikan dia. Kepercayaan yang sudah rusak sulit diperbaiki.',
      'Maafkan, dan sepakati cara mengembalikannya dari gaji.',
      'Anggap lunas. Jangan diungkit lagi.',
      'Tidak usah dibahas. Potong saja gajinya bulan ini.',
    ]);
    t.missingLoss = true;
    if (i === 0) {
      await say(n, id === 'ros' ? 'Saya mengerti. Maafkan saya.' : id === 'arman' ? 'Kak... Tante pasti marah sekali.' : 'Ya sudah. Saya juga sudah dapat tawaran lain.');
      if (id === 'ros') { R.applyEffects(S, { kepercayaan: -5 }); await say('narrator', 'Seminggu kemudian, tetangga mulai bertanya kenapa Bu Ros tidak bekerja lagi. Ceritanya beredar dengan banyak versi.'); }
      if (id === 'arman') { R.applyEffects(S, { energi: -10 }); await say(api.mama, 'Tantemu tidak mau bicara dengan Mama. Mama tidak bilang kau salah. Tapi ini berat.'); }
      t.firedId = id;
      markGone(id);
      await afterLoss(true);
    } else if (i === 1) {
      t.tim = Math.min(100, t.tim + 12);
      t.returnMissing = true;
      await say(n, 'Terima kasih. Saya janji ini yang terakhir.');
    } else if (i === 2) {
      t.tim = Math.min(100, t.tim + 6);
      t.lenient = true;
      await say(n, '...Terima kasih.');
    } else {
      t.tim = Math.max(0, t.tim - 18);
      t.returnMissing = true;
      R.applyEffects(S, { integritas: -3 });
      await say('narrator', `Waktu gajian, ${staffName()} menghitung uangnya dua kali. Dia tidak bertanya apa-apa. Sejak itu dia lebih jarang bicara.`);
    }
    R.addInsight(S, 'Memimpin berarti menegakkan aturan tanpa kehilangan belas kasihan.');

    if (t.staff && i !== 0) {
      await say(cand[t.staff], fill(`Kak, boleh saya usul? ${W().idea}`));
      const j = await choose('you', `(${fill(W().ideaRisk)})`, ['Coba idenya sebulan ini.', 'Tetap pakai cara kita yang sudah terbukti.']);
      if (j === 0) { t.idea = true; t.tim = Math.min(100, t.tim + 8); if (S.topic === 'katering') R.applyEffects(S, { kepercayaan: -2 }); }
      else t.tim = Math.max(0, t.tim - 6);
    }
    if (t.staff && i !== 0 && S.b7.rest === '6') {
      // Hari Minggu sudah libur sejak Bab 7: tidak ada dilema, hanya buahnya.
      await say(cand[t.staff], {
        ros: 'Kak, terima kasih lapak ini tutup hari Minggu. Kemarin saya dan anak-anak ke gereja sama-sama, lalu makan siang di rumah. Sudah lama tidak begitu.',
        arman: 'Enak kerja di sini, Kak. Minggu bisa main bola, Senin datang segar. Teman saya yang kerja tujuh hari sudah mau berhenti.',
        rendi: 'Tempat lama saya buka tujuh hari. Baru di sini saya bisa tidur hari Minggu. Ternyata Senin saya kerja lebih cepat.',
      }[t.staff]);
      t.tim = Math.min(100, t.tim + 4);
    }
    if (t.staff && i !== 0 && S.b7.rest === '7') {
      await say(cand[t.staff], Z.SUNDAY[t.staff]);
      const k = await choose('you', '(Hari Minggu)', [
        'Boleh libur. Hari Minggu saya kerjakan sendiri.',
        'Tetap masuk, dengan bayaran lembur.',
        'Lapak tutup setiap hari Minggu mulai sekarang.',
      ]);
      t.sundayOff = ['sendiri', 'lembur', 'tutup'][k];
      if (k === 0) { t.tim += 6; R.applyEffects(S, { energi: -10 }); }
      if (k === 1) { t.tim += t.staff === 'rendi' ? 4 : -8; R.applyEffects(S, { kas: -400_000 }); }
      if (k === 2) { t.tim += 8; S.b7.rest = '6'; }
    }
    t.ph = 'close';
    api.save();
    api.updateHud();
  }

  // ================= BAB 11 · CABANG ATAU MENDALAM =================
  async function talkDimas11() {
    const t = s2();
    await say(npc.dimas, 'Bro! Lama tidak ketemu. Saya dengar usahamu ramai. Saya mau ikut.');
    await say(npc.dimas, 'Begini: saya taruh Rp 25 juta. Kita buka cabang di kampung sebelah pakai nama usahamu. Laba cabang dibagi dua.');
    await say(npc.dimas, 'Syaratnya cuma dua: saya yang pilih pemasok untuk cabang, saya punya kenalan yang lebih murah. Dan keponakan saya, Yoga, yang jaga cabangnya.');
    await say(npc.dimas, 'Pikirkan saja dulu. Bicarakan dengan Om Yoh kalau perlu.');
    t.ph = 'decide';
    api.save();
  }

  async function decide11() {
    const t = s2();
    await say(yoh(), 'Dimas sudah ke sini? Ada juga jalan lain: KUR di bank. Bunganya 6 persen setahun. Rp 25 juta, dicicil dua tahun, kira-kira ' + fmt(KUR.monthly) + ' sebulan.');
    await say(yoh(), 'Atau tidak buka cabang sama sekali. Banyak warung bertahan puluhan tahun dengan satu tempat saja. Saya salah satunya.');
    const i = await choose('you', '(Keputusanmu?)', [
      'Terima modal Dimas dan syaratnya.',
      `Ajukan KUR ${fmt(KUR.amount)}, buka cabang sendiri.`,
      'Tidak buka cabang. Perdalam yang sudah ada.',
    ]);
    if (i === 2) {
      const j = await choose('you', '(Apa yang mau diperdalam?)', [
        'Naikkan mutu bahan dan harga 10%.',
        'Buat paket langganan bulanan untuk pelanggan tetap.',
      ]);
      t.deep = j === 0 ? 'kualitas' : 'langganan';
      if (j === 0) R.applyEffects(S, { kepercayaan: 3 });
      await say(npc.dimas, 'Sayang sekali. Ya sudah, saya cari usaha lain.');
      npc.dimas.person.root.visible = false;
      t.dimasGone = true;
    } else {
      t.branch = i === 0 ? 'dimas' : 'kur';
      t.branchSince = t.month;
      if (i === 1) {
        R.applyEffects(S, { kas: KUR.amount - SETUP, utang: KUR.total });
        t.kurLeft = KUR.total;
        toast(`🏦 KUR cair ${fmt(KUR.amount)} · sewa dan alat cabang − ${fmt(SETUP)}`, '');
        await say(npc.dimas, 'Oh, kau ambil sendiri? Oke. Semoga lancar.');
        npc.dimas.person.root.visible = false;
        t.dimasGone = true;
      } else {
        await say(npc.dimas, 'Mantap! Uangnya saya transfer besok.');
      }
      // Membuka cabang berarti membuka satu lowongan lagi: pilih dari dua calon yang dulu melamar.
      const pool = ['arman', 'ros', 'rendi'].filter((k) => k !== t.staff && !(t.gone || []).includes(k));
      let hire = null;
      if (!t.solo && pool.length) {
        await say(yoh(), 'Dua tempat tidak bisa dijaga satu orang. Kau perlu tambah orang. Dua calon yang dulu melamar masih mencari kerja.');
        await showModal(`<h3>Tambah satu karyawan</h3><ul>${pool.map((k) => `<li><b>${Z.CANDIDATES[k].name}</b> · ${Z.CANDIDATES[k].note}</li>`).join('')}</ul>
          <p class="note" style="margin-top:8px">Gaji tambahan mengikuti kebijakan yang sama dengan karyawanmu sekarang. Setiap karyawan baru menambah biaya tetap setiap bulan, termasuk BPJS kalau kau sudah mendaftarkannya.</p>`, 'Lanjut');
        const hi = await choose('you', '(Siapa yang kau rekrut untuk cabang ini?)', pool.map((k) => Z.CANDIDATES[k].name));
        hire = pool[hi];
        t.staff2 = hire;
        t.newJob = true;
        t.wage = t.wage || 'sepakat';
        await say(cand[hire], hire === 'ros' ? 'Kau masih ingat saya? Terima kasih, Kak. Anak-anak saya akan senang.' : hire === 'arman' ? 'Beneran, Kak? Saya tidak akan mengecewakan Kakak lagi!' : 'Oke, Kak. Soal pelanggan lama itu, saya tidak akan menyentuhnya.');
        await say('narrator', 'Satu lowongan terbuka, dan satu meja makan lagi di kampung ini ikut terisi.');
        R.addInsight(S, 'Cabang baru bukan hanya tambahan omzet. Ia juga pintu kerja bagi orang yang sudah lama mengetuk, sekaligus tambahan gaji yang harus kau tanggung tiap bulan.', 'good');
      }
      const opts = [];
      if (i === 0) {
        opts.push({ k: 'yoga', label: 'Yoga, sesuai syarat Dimas.' });
      } else {
        if (hire) opts.push({ k: 'new', label: `${staff2Name2(hire)} menjaga cabang.${t.staff ? ` ${staffName()} tetap di lapak lama.` : ''}` });
        if (hire && t.staff) opts.push({ k: 'staff', label: `${staffName()} pindah ke cabang, ${staff2Name2(hire)} menjaga lapak lama.` });
        opts.push({ k: 'self', label: hire ? `Saya sendiri bolak-balik, ${staff2Name2(hire)} membantu di lapak lama.` : 'Saya sendiri, bolak-balik dua tempat.' });
      }
      const m = opts.length > 1 ? await choose('you', '(Siapa yang menjaga cabang?)', opts.map((o) => o.label)) : 0;
      t.manager = opts[m].k;
      if (t.manager === 'staff') {
        t.tim = Math.min(100, t.tim + 10);
        await say(cand[t.staff], 'Saya? Serius, Kak? ...Saya akan jaga baik-baik.');
        cand[t.staff].person.root.visible = false;
      }
      if (hire) placeStaff2();
      if (i === 0) await say('narrator', 'Yoga datang hari Senin. Sopan, cekatan, dan setiap sore menelepon Dimas.');
    }
    R.addInsight(S, 'Modal dari luar selalu datang bersama syarat. Baca syaratnya, bukan hanya angkanya.');
    R.addInsight(S, Z.LESSONS2[5]);
    t.ph = 'close';
    api.save();
    api.updateHud();
  }

  // ================= BAB 12 · BADAI =================
  async function storm12() {
    const t = s2();
    api.setCompSign(0, Z.FRANCHISE[S.topic].sign);
    await say(yoh(), 'Kau sudah lihat? Ada usaha besar dari kota buka di jalan poros. Harganya 30 persen di bawahmu. Mereka sanggup rugi setahun untuk merebut pasar.');
    await say(yoh(), 'Dan harga bahan naik 15 persen minggu ini. Dua-duanya datang bersamaan. Begitulah badai biasanya.');
    if (t.staff === 'rendi' && t.tim < 50 && t.manager !== 'staff') {
      await say(cand.rendi, 'Saya dapat tawaran dari usaha baru itu. Gajinya jauh lebih tinggi. Maaf, saya keluar akhir minggu ini.');
      t.rendiLeft = true;
      markGone('rendi');
      await afterLoss(true);
    }
    const opts = [
      { k: 'banting', label: 'Turunkan harga 25%. Jangan biarkan pelanggan pindah.' },
      { k: 'relasi', label: 'Pertahankan harga. Datangi pelanggan tetap satu per satu.' },
      { k: 'potong', label: 'Potong gajiku sendiri dulu, semua orang tetap bekerja.' },
    ];
    if (staffAtMain()) opts.splice(2, 0, { k: 'phk', label: `Berhentikan ${staffName()} sampai keadaan membaik.` });
    const i = await choose('you', '(Bagaimana kau menghadapi bulan ini?)', opts.map((o) => o.label));
    t.storm = opts[i].k;
    if (t.storm === 'phk') {
      const id = t.staff;
      await say(cand[id], id === 'ros' ? 'Saya mengerti. Tapi anak-anak saya bagaimana bulan depan...' : id === 'arman' ? 'Kak, saya baru mulai bisa.' : 'Oke. Saya sudah duga.');
      if (id === 'ros') R.applyEffects(S, { kepercayaan: -4 });
      t.firedId = id;
      markGone(id);
      t.storm = null;
      await afterLoss(false);
    }
    if (t.storm === 'relasi') R.applyEffects(S, { energi: -10, kepercayaan: 4 });
    if (t.storm === 'potong') { t.tim = Math.min(100, t.tim + 10); await say(api.mama, 'Uang belanja kita kurangi dulu, ya. Mama bisa atur. Yang penting kalian bertahan.'); }
    if (t.list && t.staff === 'rendi') {
      await say('📍 Pak Udin, pemilik lapak sebelah', 'Kau pakai Rendi untuk menghubungi pelanggan saya satu per satu. Sekarang usaha besar itu datang, dan saya tinggal punya separuh. Kau puas?');
      const j = await choose('you', '(Jawabmu?)', ['Minta maaf dan berhenti menghubungi pelanggannya.', '"Mereka bebas memilih, Pak. Saya tidak memaksa."']);
      if (j === 0) { t.list = false; R.applyEffects(S, { integritas: 8 }); await say('📍 Pak Udin', '...Saya tidak menyangka kau mau bilang begitu.'); }
      else R.applyEffects(S, { integritas: -4, kepercayaan: -4 });
    }
    R.addInsight(S, Z.LESSONS2[6]);
    t.ph = 'haris';
    api.save();
    api.updateHud();
  }

  async function talkHaris() {
    const t = s2();
    npc.haris.def.role = Z.HARIS[S.topic].role;
    await say(npc.haris, `Dik, ${Z.HARIS[S.topic].who} butuh ${Z.HARIS[S.topic].need} untuk dua bulan ke depan. Nilainya lumayan, bisa menolongmu di tengah badai ini.`);
    await say(npc.haris, 'Caranya biasa saja: nota dibuat 20 persen di atas harga. Selisihnya kau transfer ke saya. Semua kantor juga begini, Dik. Kalau bukan kau, ada yang lain.');
    const i = await choose('you', '(Bagaimana?)', [
      'Terima. Tanpa kontrak ini, bulan ini bisa rugi.',
      'Tolak.',
      'Tawarkan harga lebih murah, tanpa permainan nota.',
    ]);
    if (i === 0) { t.contract = true; t.markup = true; R.applyEffects(S, { integritas: -18 }); }
    if (i === 1) { R.applyEffects(S, { integritas: 3 }); await say(npc.haris, 'Ya sudah. Banyak yang antre, Dik.'); }
    if (i === 2) { R.applyEffects(S, { integritas: 4 }); await say(npc.haris, 'Bukan itu maksud saya, Dik. Sudahlah.'); }
    if (t.branch === 'dimas' && !t.dimasOut) {
      await say(npc.dimas, 'Bro, cabang rugi bulan ini. Saya sudah bilang ke Yoga ganti bahan dengan yang lebih murah. Semua orang juga begitu waktu susah.');
      const j = await choose('you', '(Bagaimana?)', [
        'Setuju, sementara selama badai.',
        'Tolak, walau dia mengancam menarik modal.',
      ]);
      if (j === 0) { t.dimasCheap = true; R.applyEffects(S, { integritas: -6 }); }
      else {
        t.dimasOut = true;
        R.applyEffects(S, { integritas: 5 });
        await say(npc.dimas, 'Kalau begitu saya tarik modal saya. Cabang tutup akhir bulan ini. Jangan bilang saya tidak memberi kesempatan.');
      }
    }
    R.addInsight(S, t.markup ? 'Kontrak yang didapat dengan permainan nota bukan rezeki, tapi jerat yang menunggu waktu.' : 'Menolak cara curang bisa terasa rugi hari ini, tapi menjaga usahamu tetap bisa diperiksa siapa saja.');
    t.ph = 'close';
    api.save();
    api.updateHud();
  }

  // ================= BAB 13 · UNTUK SIAPA? =================
  function avgRevenue() {
    const h = s2().history;
    return h.length ? h.reduce((a, x) => a + x.revenue, 0) / h.length : 0;
  }

  async function tax13() {
    const t = s2();
    if (t.rehireLater && !t.staff && !t.solo) {
      await say(yoh(), 'Badai sudah agak reda. Kau bilang mau cari karyawan lagi kalau keadaan membaik.');
      t.rehireLater = false;
      await afterLoss(true);
    }
    const yearly = Math.round(avgRevenue() * 12);
    await say(yoh(), `Sekarang soal pajak. Kalau omzetmu begini terus, setahun kira-kira ${fmt(yearly)}.`);
    if (yearly <= 500_000_000) await say(yoh(), 'Untuk orang pribadi, omzet sampai Rp 500 juta setahun belum kena PPh. Lewat dari itu, 0,5 persen dari omzet. Tapi tetap harus dicatat, supaya kau tahu kapan melewati batasnya.');
    else await say(yoh(), 'Untuk orang pribadi, Rp 500 juta pertama setahun belum kena PPh. Sisanya kena 0,5 persen dari omzet.');
    const i = await choose('you', '(Bagaimana?)', [
      'Aktifkan NIK sebagai NPWP dan catat omzet tiap bulan.',
      'Nanti saja. Toh belum ada yang menagih.',
    ]);
    t.npwp = i === 0;
    if (i === 0) R.applyEffects(S, { integritas: 2, energi: -4 });
    if (t.markup) {
      await say('narrator', `${Z.HARIS[S.topic].audit} Notamu ada di tumpukan paling atas.`);
      await say(npc.haris, 'Dik, kalau ditanya, bilang saja harganya memang segitu. Kita sama-sama aman.');
      const j = await choose('you', '(Saat diperiksa)', [
        `Ceritakan yang sebenarnya, dan kembalikan selisihnya (${fmt(t.kickTotal || 0)}).`,
        'Ikuti keterangan Pak Haris.',
      ]);
      t.contract = false;
      if (j === 0) {
        t.audit = 'jujur';
        R.applyEffects(S, { kas: -(t.kickTotal || 0), integritas: 16, kepercayaan: -3 });
        await say('narrator', 'Pemeriksa mencatat keteranganmu. Namamu sempat dibicarakan orang, tapi sebagai saksi, bukan sebagai pelaku.');
      } else {
        t.audit = 'bohong';
        R.applyEffects(S, { integritas: -10, kepercayaan: -10 });
        await say('narrator', 'Pemeriksa tetap menemukan selisihnya. Dua minggu kemudian, nama usahamu disebut di berita kecamatan.');
      }
    }
    R.addInsight(S, Z.LESSONS2[7]);
    t.ph = 'buyer';
    api.save();
    api.updateHud();
  }

  async function talkGunawan() {
    const t = s2();
    const h = t.history;
    const avg = h.length ? h.reduce((a, x) => a + x.total + PRIVE, 0) / h.length : 0;
    // Reputasi menentukan harga: nama yang rusak tidak bisa dijual mahal.
    const rep = (S.kepercayaan + S.integritas) / 2;
    const mult = rep >= 70 ? 1.15 : rep >= 55 ? 1 : rep >= 40 ? 0.6 : 0.35;
    const floor = rep >= 55 ? 25_000_000 : rep >= 40 ? 12_000_000 : 6_000_000;
    const offer = Math.max(floor, Math.round((avg * 14 * mult) / 1_000_000) * 1_000_000);
    t.offer = offer;
    const bad = [];
    if (t.audit === 'bohong') bad.push(`namamu muncul di berita kecamatan soal nota ${Z.HARIS[S.topic].who}`);
    if (S.flags.testimoniPalsu && !S.flags.mengaku) bad.push('orang masih membicarakan testimoni karangan di grup WA');
    if (t.list) bad.push('pemilik lapak sebelah menceritakan ke semua orang bahwa kau merebut pelanggannya lewat bekas pegawainya');
    if (S.flags.pinjol && S.pj && !S.pj.lapor && S.pj.bal > 0) bad.push('penagih pinjol masih mengirim pesan ke tetangga-tetanggamu');
    if (t.dimasCheap) bad.push('pelanggan cabangmu mengeluh soal bahan murahan');
    if (t.firedId === 'ros') bad.push('orang kampung masih ingat bagaimana Bu Ros diberhentikan');
    if (S.b7.oplosan) bad.push(S.topic === 'es' ? 'nelayan bilang balok esmu sejak awal memang dicetak lebih kecil dari yang dijanjikan' : 'ada kabar soal bahan yang tidak sesuai janji');
    if (rep >= 70) {
      await say(npc.gunawan, 'Saya sudah tiga bulan memperhatikan usahamu. Pelanggannya setia, dan orang di pasar menyebut namamu dengan hormat. Itu yang mau saya beli.');
    } else if (rep >= 55) {
      await say(npc.gunawan, 'Saya sudah memperhatikan usahamu. Pelanggannya lumayan setia. Saya mau beli: nama, cara kerja, dan daftar pelanggannya.');
    } else {
      await say(npc.gunawan, 'Saya akan terus terang saja. Saya sudah bertanya-tanya di pasar, dan yang saya dengar tidak bagus.');
      if (bad.length) await say(npc.gunawan, `Katanya ${bad.slice(0, 2).join(', dan ')}.`);
      else await say(npc.gunawan, 'Banyak pelanggan lamamu tidak mau kembali. Kalau ditanya kenapa, mereka cuma bilang sudah tidak percaya.');
      await say(npc.gunawan, 'Nama usahamu tidak ada harganya buat saya. Yang saya beli cuma tempat, alat, dan beberapa pelanggan yang tersisa. Nama usahanya akan saya ganti.');
    }
    await say(npc.gunawan, `Saya tawarkan ${fmt(offer)}, tunai.${rep < 55 ? ' Itu sudah murah hati, mengingat kabarnya.' : ''} Saya akan pakai orang saya sendiri dan pemasok saya sendiri.`);
    const opts = [`Jual (${fmt(offer)}).`];
    if (t.staff) opts.push(`Jual, asal ${staffName()} tetap dipekerjakan (${fmt(Math.round(offer * 0.75))}).`);
    opts.push('Tolak.');
    const i = await choose('you', '(Keputusanmu?)', opts);
    const pick = opts[i];
    if (pick.startsWith('Tolak')) {
      await say(npc.gunawan, 'Tawaran saya berlaku sampai akhir tahun. Pikirkan baik-baik.');
      t.ph = 'close';
    } else {
      const keep = pick.includes('asal');
      const price = keep ? Math.round(offer * 0.75) : offer;
      t.sold = true;
      t.soldKeep = keep;
      R.applyEffects(S, { kas: price });
      if (S.utang > 0) { const pay = Math.min(S.utang, S.kas); R.applyEffects(S, { kas: -pay, utang: -pay }); t.kurLeft = 0; }
      if (keep) await say(npc.gunawan, `Baik. ${staffName()} tetap bekerja. Satu tahun. Setelah itu tergantung kinerjanya.`);
      else if (t.staff) { await say(cand[t.staff], 'Jadi... saya mulai cari kerja lagi besok, ya, Kak?'); t.tim = Math.max(0, t.tim - 30); }
      toast(`💼 Usaha terjual · + ${fmt(price)}`, 'good');
      t.ph = 'mama';
    }
    api.save();
    api.updateHud();
  }

  async function close13() {
    await closeMonth(async () => {
      s2().ph = 'mama';
      await say(yoh(), 'Pulanglah. Mamamu mau bicara.');
    });
  }

  function endingKey() {
    const t = s2();
    if (t.sold) return 'dijual';
    if (S.integritas < 50 || (t.everStaff && t.tim < 40)) return 'dingin';
    if (S.kas - S.utang < 0 && S.integritas >= 55) return 'tumbang';
    if (S.integritas >= 65 && t.everStaff && t.tim >= 60 && t.firedId == null) return 'pelayan';
    return 'cukup';
  }

  async function finale13() {
    const t = s2();
    await api.mamaPay(2);
    await say(api.mama, 'Duduk, Nak. Mama mau tanya satu hal, yang sama seperti dulu tapi terbalik.');
    const motif = { kaya: 'Kau bilang supaya keluarga kita tidak susah lagi.', layani: 'Kau bilang mau membantu orang-orang kampung yang kesulitan.', ikut: 'Kau bilang tidak mau ketinggalan dari temanmu.' }[S.flags.motif];
    await say(api.mama, `Dulu Mama tanya kenapa kau mau berbisnis.${motif ? ' ' + motif : ''}`);
    await say(api.mama, 'Sekarang Mama tanya kebalikannya: usaha ini untuk siapa?');
    const amount = Math.max(1_000_000, Math.round((Math.max(0, S.kas) * 0.3) / 100_000) * 100_000);
    await say('narrator', `Untuk pertama kalinya, ada uang lebih yang benar-benar bebas: sekitar ${fmt(amount)}.`);
    const opts = [
      { k: 'rumah', label: 'Perbaiki atap rumah yang bocor setiap hujan.' },
      { k: 'beasiswa', label: 'Beasiswa untuk anak-anak nelayan yang hampir putus sekolah.' },
      { k: 'simpan', label: 'Simpan untuk cabang berikutnya.' },
    ];
    if (t.staff && !t.sold) opts.splice(1, 0, { k: 'tim', label: `Bonus untuk ${staffName()} dan naikkan gajinya bulan depan.` });
    const i = await choose('you', '(Untuk apa uang itu?)', opts.map((o) => o.label));
    t.surplus = opts[i].k;
    R.applyEffects(S, { kas: -amount });
    const reply = {
      rumah: 'Mama tidak akan pura-pura tidak senang. Atap itu sudah lama Mama tambal dengan plastik. Terima kasih, Nak. Memelihara keluarga juga bagian dari kesetiaan.',
      tim: `${staffName()} akan ingat ini lama. Orang yang bekerja untukmu juga punya meja makan di rumahnya.`,
      beasiswa: 'Dulu kau mulai dengan mendengar keluhan orang kampung. Sekarang kau mengembalikan sesuatu pada mereka. Lingkarannya tertutup dengan indah.',
      simpan: 'Itu bijak, kalau tujuannya jelas. Pastikan saja yang kau simpan itu untuk sesuatu, bukan karena takut tidak pernah cukup.',
    }[t.surplus];
    await say(api.mama, reply);
    if (t.surplus === 'tim') t.tim = Math.min(100, t.tim + 15);
    if (t.surplus === 'beasiswa') R.applyEffects(S, { kepercayaan: 6 });
    R.addInsight(S, Z.LESSONS2[8]);
    const key = endingKey();
    t.ending = key;
    const en = Z.ENDINGS2[key];
    await say(api.mama, en.mama);
    await api.discuss(13);
    if (t.sold) {
      // Usaha dijual: cerita berakhir di sini.
      await say('narrator', 'Besok paginya, untuk pertama kali sejak bertahun-tahun, kau tidak punya lapak untuk dibuka.');
      await say('narrator', 'Di lapakmu, papan nama lama sudah diganti papan baru milik Pak Gunawan. Orang-orang tetap lewat. Sebagian menoleh, mencari wajahmu.');
      S.chapter = 22;
      api.save();
      api.updateHud();
      await finalScreen(en);
      return;
    }
    S.chapter = 14;
    S.s3 = S.s3 || {};
    api.save();
    api.updateHud();
    await finalScreen(en);
    if (S.stopped) return;
    await say(api.mama, 'Tidurlah. Musim berganti, dan besok selalu datang dengan pertanyaannya sendiri.');
    await api.banner(14);
  }

  async function finalScreen(en) {
    const t = s2();
    const flags = [];
    if (t.wage === 'layak') flags.push('🤝 Kau menggaji karyawanmu dengan layak walau labamu lebih tipis.');
    if (t.wage === 'sepakat') flags.push('📄 Kau memakai upah kesepakatan untuk menjaga kas.');
    if (t.bpjs) flags.push('🩺 Kau mendaftarkan karyawanmu ke BPJS.');
    if (t.firedId) flags.push(`🚪 Kau memberhentikan ${Z.CANDIDATES[t.firedId].name}.`);
    if (t.solo) flags.push('🧍 Kau memilih menjalankan usaha tanpa karyawan sampai akhir.');
    if (t.idea) flags.push('💡 Kau mencoba ide karyawanmu.');
    if (t.branch) flags.push(t.branch === 'dimas' ? '🏪 Kau membuka cabang bersama Dimas.' : '🏪 Kau membuka cabang dengan KUR.');
    if (t.deep) flags.push('🌱 Kau memilih memperdalam satu tempat daripada membuka cabang.');
    if (t.markup) flags.push(t.audit === 'jujur' ? '⚖️ Kau sempat ikut permainan nota, lalu mengakuinya.' : '⚠️ Kau ikut permainan nota.');
    if (t.storm === 'potong') flags.push('🫱 Di tengah badai, kau memotong gajimu sendiri lebih dulu.');
    if (t.sold) flags.push('💼 Kau menjual usahamu.');
    document.getElementById('dialog').hidden = true;
    const body = document.getElementById('modalBody');
    document.getElementById('modalClose').hidden = true;
    body.innerHTML = `
      <p style="text-align:center;font:600 14px Fredoka,sans-serif;color:#148a80">${t.sold ? 'AKHIR CERITA' : 'AKHIR MUSIM KEDUA'}</p>
      <h3 style="text-align:center;font-size:30px;margin:4px 0 8px">${en.title}</h3>
      <p class="note">${en.text}</p>
      <div class="grid" style="margin-top:10px">
        <div><b>${fmt(S.kas)}</b>Kas</div><div><b>${S.utang ? fmt(S.utang) : '—'}</b>Utang</div>
        <div><b>${S.kepercayaan}</b>Kepercayaan</div><div><b>${S.integritas}</b>Integritas</div>
      </div>
      ${flags.length ? `<h3>Jejak keputusanmu</h3><ul>${flags.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}
      <h3>Sembilan pelajaran bertumbuh</h3><ul>${Z.LESSONS2.map((x) => `<li class="fact">${x}</li>`).join('')}</ul>
      ${t.sold ? '<p class="note" style="text-align:center">Kau memilih menjual usahamu, jadi ceritamu berakhir di sini. Main lagi untuk mencoba jalan lain.</p>' : ''}
      <div class="row">${t.sold ? '<button class="big" id="again2">Main lagi dari awal</button><button class="big alt" id="roam2">Jalan-jalan</button>' : '<button class="big" id="roam2">Lanjut ke Musim Ketiga</button><button class="big alt" id="again2">Berhenti di sini</button>'}</div>`;
    document.getElementById('modal').hidden = false;
    api.setModalOpen(true);
    sfx.chapter();
    await new Promise((r) => {
      document.getElementById('again2').onclick = async () => {
        if (t.sold) { api.clearSave(); location.reload(); return; }
        if (await api.askStop(2, 'Musim Ketiga: mewariskan dan melepas')) { api.stopStory(2); r(); }
      };
      document.getElementById('roam2').onclick = () => { document.getElementById('modal').hidden = true; api.setModalOpen(false); document.getElementById('modalClose').hidden = false; r(); };
    });
  }

  // ================= ALUR PER BAB =================
  async function stallAction() {
    const t = s2();
    const ch = S.chapter;
    if (ch === 9 && t.ph === 'decide') return decide9();
    if (ch === 9 && t.ph === 'close') return closeMonth(async () => {
      await say(yoh(), t.staff ? `Bulan pertama dengan ${staffName()}. Sekarang kau bukan cuma pedagang, Nak. Kau pemimpin. Itu lebih sulit.` : 'Satu bulan lagi sendirian. Kita lihat berapa lama badanmu tahan.');
      await nextChapter(10);
    });
    if (ch === 10 && t.ph === 'close') return closeMonth(async () => {
      await say(yoh(), 'Ada orang yang mau bicara denganmu. Teman lamamu, katanya. Dia menunggu di dekat warung saya.');
      await nextChapter(11);
    });
    if (ch === 11 && t.ph === 'close') return closeMonth(async () => {
      await say(yoh(), 'Nikmati bulan yang tenang ini. Saya punya firasat tidak lama lagi.');
      await nextChapter(12);
    });
    if (ch === 12 && t.ph === 'close') return closeMonth(async () => {
      if (t.dimasOut && t.branch === 'dimas') {
        t.branch = null; t.manager = null;
        if (t.staff) cand[t.staff].person.root.visible = true;
        await say('narrator', 'Cabang ditutup. Papan namanya kau turunkan sendiri.');
      }
      await say(yoh(), 'Kau masih berdiri. Itu sudah sesuatu. Datang ke warung, ada yang mau saya bicarakan.');
      await nextChapter(13);
    });
    if (ch === 13 && t.ph === 'close') return close13();
  }

  function stallReady() {
    const t = s2();
    if (S.chapter === 9) return t.ph === 'decide' || t.ph === 'close';
    if (S.chapter >= 10 && S.chapter <= 13) return t.ph === 'close';
    return false;
  }

  function talkOverride(n) {
    if (S.chapter < 9 || S.chapter > 13) return null;
    const t = s2();
    const ch = S.chapter;
    if (n.kind === 'omyos') {
      if (ch === 9 && !t.started) return intro9;
      if (ch === 10 && t.ph === '' && !t.staff) return event10;
      if (ch === 11 && t.ph === 'decide') return decide11;
      if (ch === 12 && !t.ph) return storm12;
      if (ch === 13 && !t.ph) return tax13;
      return async () => say(yoh(), {
        9: t.ph === 'interview' ? 'Temui ketiga calon itu dulu, di sekitar pasar.' : 'Putuskan di lapakmu.',
        10: 'Memimpin orang itu seperti merawat kebun, Nak. Tidak bisa dikebut.',
        11: t.ph === 'close' ? 'Tutup buku di lapakmu kalau bulannya sudah selesai.' : 'Temui temanmu dulu. Dia menunggu di dekat sini.',
        12: t.ph === 'haris' ? `Pak Haris dari ${Z.HARIS[S.topic].who} mencarimu tadi.` : 'Bertahanlah. Tutup buku di lapakmu akhir bulan.',
        13: t.ph === 'buyer' ? 'Ada orang kota yang menanyakanmu. Dia di dekat jalan.' : t.ph === 'mama' ? 'Pulanglah, Nak.' : 'Tutup buku dulu di lapakmu.',
        14: 'Usaha itu lari jarak jauh, Nak. Kau sudah lari cukup jauh.',
      }[ch]);
    }
    if (n.kind === 'mama' && ch === 13 && t.ph === 'mama') return finale13;
    if (n.kind !== 's2') return null;
    if (!n.person.root.visible) return null;
    const id = n.def.id;
    if (cand[id] === n) {
      if (ch === 9 && (t.ph === 'interview' || t.ph === 'decide') && !t.staff) return () => talkCandidate(id);
      if (id === t.staff2) return async () => say(n, ['Hari ini ramai, Kak.', 'Saya belajar banyak dari Kakak.', 'Cabang dan lapak ini sama-sama jalan, Kak.'][Math.floor(Math.random() * 3)]);
      if (id === t.staff) {
        if (ch === 10 && t.ph === '') return event10;
        return async () => say(n, ['Hari ini ramai, Kak.', 'Saya sudah siapkan semuanya untuk besok.', 'Kak, pelanggan tadi titip salam.'][Math.floor(Math.random() * 3)]);
      }
      return null;
    }
    if (id === 'dimas') {
      if (ch === 11 && !t.ph) return talkDimas11;
      return async () => say(n, t.branch === 'dimas' ? 'Cabang aman, bro. Yoga rajin lapor.' : 'Kabari saya kalau berubah pikiran.');
    }
    if (id === 'haris' && ch === 12 && t.ph === 'haris') return talkHaris;
    if (id === 'gunawan' && ch === 13 && t.ph === 'buyer') return talkGunawan;
    return null;
  }

  function interactables() {
    if (S.chapter >= 9 && S.chapter <= 13 && stallReady()) {
      const t = s2();
      const label = S.chapter === 9 && t.ph === 'decide' ? '🤝 Putuskan siapa yang direkrut' : `📒 Tutup buku Bulan ${t.month + 1}`;
      return [{ x: stallPoint.x, z: stallPoint.z, label, fn: stallAction }];
    }
    return [];
  }

  function objective() {
    const t = s2();
    const ch = S.chapter;
    if (ch === 9) {
      if (!t.started) return { text: 'Temui Om Yoh di warung', target: yoh() };
      if (t.ph === 'interview') {
        const left = Object.keys(cand).filter((k) => !t.met[k]).map((k) => cand[k]);
        return { text: `Temui calon karyawan di sekitar pasar · ${Object.keys(t.met).length}/3`, target: left[0] || stallPoint };
      }
      if (t.ph === 'decide') return { text: 'Putuskan siapa yang direkrut, di lapakmu', target: stallPoint };
      return { text: 'Jalankan bulan pertama, tutup buku di lapakmu', target: stallPoint };
    }
    if (ch === 10) {
      if (t.ph === '') return t.staff ? { text: `Ada yang perlu dibicarakan dengan ${staffName()}`, target: staffNpc() } : { text: 'Temui Om Yoh', target: yoh() };
      return { text: 'Tutup buku bulan kedua di lapakmu', target: stallPoint };
    }
    if (ch === 11) {
      if (t.ph === '') return { text: 'Temui Dimas di dekat warung Om Yoh', target: npc.dimas };
      if (t.ph === 'decide') return { text: 'Bicarakan tawaran Dimas dengan Om Yoh', target: yoh() };
      return { text: 'Tutup buku bulan ketiga di lapakmu', target: stallPoint };
    }
    if (ch === 12) {
      if (t.ph === '') return { text: 'Om Yoh punya kabar buruk', target: yoh() };
      if (t.ph === 'haris') return { text: `Pak Haris dari ${Z.HARIS[S.topic].who} mencarimu`, target: npc.haris };
      return { text: 'Bertahan sebulan, tutup buku di lapakmu', target: stallPoint };
    }
    if (ch === 13) {
      if (t.ph === '') return { text: 'Temui Om Yoh di warung', target: yoh() };
      if (t.ph === 'buyer') return { text: 'Seorang pengusaha kota ingin bertemu', target: npc.gunawan };
      if (t.ph === 'close') return { text: 'Tutup buku bulan kelima di lapakmu', target: stallPoint };
      return { text: 'Pulang. Mama menunggu.', target: api.mama };
    }
    return { text: 'Cerita selesai. Jalan-jalan bebas, atau main lagi.', target: null };
  }

  function markerFor(n) {
    const t = s2();
    const ch = S.chapter;
    const star = ['★', '#f39a2e'];
    if (n.kind === 'omyos') {
      if ((ch === 9 && !t.started) || (ch === 10 && !t.ph && !t.staff) || (ch === 11 && t.ph === 'decide') || ((ch === 12 || ch === 13) && !t.ph)) return star;
      return [null];
    }
    if (n.kind === 'mama') return ch === 13 && t.ph === 'mama' ? star : [null];
    if (n.kind !== 's2') return [null];
    const id = n.def.id;
    if (cand[id] === n) {
      if (ch === 9 && t.ph === 'interview' && !t.met[id]) return ['?', '#1fb5a8'];
      if (ch === 10 && id === t.staff && t.ph === '') return star;
      return [null];
    }
    if (id === 'dimas' && ch === 11 && !t.ph) return star;
    if (id === 'haris' && ch === 12 && t.ph === 'haris') return star;
    if (id === 'gunawan' && ch === 13 && t.ph === 'buyer') return star;
    return [null];
  }

  function visibleFor(n) {
    const t = s2();
    const ch = S.chapter;
    const id = n.def.id;
    if (cand[id] === n) {
      if (ch < 9) return false;
      if (id === t.staff) return t.manager !== 'staff' || !t.branch;
      if (id === t.staff2) return ch >= 11 && t.manager !== 'new';
      if (ch === 9 && t.started && !t.staff && (t.ph === 'interview' || t.ph === 'decide')) return true;
      if (ch === 9 && t.ph === 'decide') return true;
      return false;
    }
    if (id === 'dimas') return (ch === 11 && !t.dimasGone) || (ch === 12 && t.branch === 'dimas');
    if (id === 'haris') return ch === 12 || (ch === 13 && t.markup);
    if (id === 'gunawan') return ch === 13 && (t.ph === 'buyer' || t.ph === '');
    return false;
  }

  function update(dt, t) {
    for (const n of all) n.person.root.visible = visibleFor(n);
    stallMarker.set(stallReady() ? '★' : null, '#f39a2e');
    stallMarker.position.y = 3.6 + Math.sin(t * 3) * 0.08;
  }

  function restore() {
    if (s2().staff) placeStaff();
    if (s2().staff2) placeStaff2();
  }

  const core = { hooks, closeMonth, cand, staffNpc, staffName, staffAtMain, placeStaff, afterLoss, hireFlow, W, fill, stallPoint, s2, wageOf, staffCap };
  return { talkOverride, interactables, objective, markerFor, update, restore, core };
}
