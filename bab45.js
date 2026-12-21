// Bab 4 (Model Bisnis) dan Bab 5 (Lapak Pertama).
import * as THREE from './three/three.module.js';
import * as R from './rules.js';
import * as C from './content.js';
import * as K from './content45.js';
import { makePerson, makeMarker } from './actors.js';
import { makeSign } from './world.js';

export function installBab45(api) {
  const { S, say, choose, slider, toast, showModal, sfx, scene, player } = api;
  let dul = null, mySign = null;
  const compPoints = K.PASAR_SPOTS.map(([x, z], i) => {
    const m = makeMarker();
    m.position.set(x, 3.2, z - 1.8);
    scene.add(m);
    m.set(null);
    return { x, z, index: i, marker: m };
  });
  const stallPoint = { x: K.MY_STALL.front[0], z: K.MY_STALL.front[1] + 0.6 };
  const stallMarker = makeMarker();
  stallMarker.position.set(K.MY_STALL.x, 3.6, K.MY_STALL.z);
  scene.add(stallMarker);
  stallMarker.set(null);

  const fmt = R.rupiah;
  const E = () => R.econ(S);

  // ---------- pemulihan dunia ----------
  function setupWorld() {
    if (S.chapter >= 4 && !dul) {
      dul = api.spawn(K.PAK_DUL, 'dul');
    }
    if (S.chapter >= 5 && !mySign) {
      mySign = makeSign(E().stallName, { w: 2.8, h: 0.5, bg: '#b0413e', fg: '#fff3c4' });
      mySign.position.set(K.MY_STALL.x, 2.95, K.MY_STALL.z + 1.2);
      scene.add(mySign);
    }
  }

  // ---------- Bab 3 → 4 ----------
  async function startBab4() {
    S.chapter = 4;
    setupWorld();
    api.save();
    api.updateHud();
    await api.banner(4);
  }

  // ---------- Bab 4 ----------
  async function talkComp(p) {
    const e = E();
    const c = e.components[p.index];
    if (S.b4.comps[p.index]) { await say(c.seller, `${c.label}: ${fmt(c.cost)} untuk satu ${e.unit}. Sudah kau catat, kan?`); return; }
    await say(c.seller, `Mau tanya harga ${c.label.toLowerCase()}? Kalau dihitung per ${e.unit}, kira-kira ${fmt(c.cost)}.`);
    const i = await choose('you', '(Apa yang kau lakukan?)', ['Catat harganya dan tanya apakah stabil sepanjang tahun.', 'Tawar keras. Setiap rupiah yang dihemat jadi laba.']);
    if (i === 0) {
      await say(c.seller, 'Biasanya stabil. Naik sedikit kalau musim hujan. Langganan di sini, nanti saya kasih harga baik.');
      R.applyEffects(S, { kepercayaan: 1 });
    } else {
      await say(c.seller, 'Turun lagi? Itu sudah harga tipis, Nak. Saya juga harus makan. Harganya tetap itu.');
      await say('narrator', 'Penjualnya melayanimu, tapi tidak lagi menawarkan harga langganan.');
      R.addInsight(S, 'Pemasok adalah mitra, bukan lawan tawar-menawar.');
    }
    S.b4.comps[p.index] = true;
    sfx.fact();
    toast(`🧾 ${c.label}: ${fmt(c.cost)} per ${e.unit}`, 'good');
  }

  function hppTable() {
    const e = E();
    const rows = [...e.components, e.extra].map((c) => `<li>${c.label}<span style="float:right">${fmt(c.cost)}</span></li>`).join('');
    return `<ul>${rows}<li style="background:#ffe08a22"><b>HPP per ${e.unit}</b><b style="float:right">${fmt(R.hpp(S))}</b></li></ul>${e.perOrder > 1 ? `<p class="note" style="margin-top:8px">Satu pesanan pelanggan biasanya ${e.perOrder} ${e.unit}.</p>` : ''}`;
  }

  async function pricing() {
    const e = E();
    const EQUIP = {
      es: ['Satu hal dulu. Freezer peti yang baru itu empat sampai lima juta. Modalmu tidak sampai ke situ, dan memang tidak perlu. Pak Rahman dari depot air menyewakan freezer peti, lengkap dengan servisnya.', '🧊 Sewa freezer peti'],
      laundry: ['Satu hal dulu. Mesin cuci dua tabung dan setrika uap itu jutaan rupiah. Modalmu tidak sampai ke situ, dan memang tidak perlu. Ada pemilik laundry kiloan di kota yang menyewakan mesin dan setrikanya per bulan, servis ditanggung pemilik.', '🧺 Sewa mesin cuci dan setrika'],
      katering: ['Satu hal dulu. Kompor dua tungku, panci besar, dan tempat masak yang layak itu mahal kalau dibeli. Dapur kecil di belakang lapak Bu Nur disewakan per bulan, alatnya sudah ada.', '🍳 Sewa dapur kecil'],
    }[S.topic];
    await say(api.omyos, EQUIP[0]);
    await say('narrator', `Alat tidak dibeli, tapi disewa. Biaya sewa menjadi biaya tetapmu: ${fmt(e.fixedMonthly)} per bulan (${e.fixedLabel}).`);
    toast(`${EQUIP[1]}: ${fmt(e.fixedMonthly)} per bulan`, 'good');
    R.addInsight(S, 'Dengan modal kecil, sewa alat dulu sebelum membeli. Beli kalau usahanya sudah terbukti.');
    await say(api.omyos, 'Coba kita hitung HPP: semua biaya untuk menghasilkan satu ' + e.unit + '.');
    await showModal(`<h3>Harga Pokok Produksi</h3>${hppTable()}<p class="note" style="margin-top:10px">Ditambah biaya tetap ${fmt(e.fixedMonthly)} per bulan (${e.fixedLabel}). Biaya tetap keluar walaupun tidak ada yang beli.</p>`, 'Lanjut');
    await say(api.omyos, `Dari risetmu, orang biasa membayar ${fmt(e.wtp[0])} sampai ${fmt(e.wtp[1])} per ${e.unit}. Mau jual berapa?`);
    const step = e.unit === 'kg' ? 250 : 500;
    const hppNow = R.hpp(S);
    const snap = (v) => Math.round(v / step) * step;
    for (;;) {
      const price = await slider('you', `(Tentukan harga jual per ${e.unit}. HPP-mu ${fmt(hppNow)}.)`, {
        min: snap(hppNow * 0.5), max: snap(e.wtp[1] * 2), step, value: snap(hppNow),
        format: (v) => `${fmt(v)} per ${e.unit}`,
        info: (v) => {
          const u = v - hppNow;
          const cls = u < 0 ? 'neg' : 'pos';
          const sign = u < 0 ? '−' : '';
          return `Untung per ${e.unit}: <b class="${cls}">${sign}${fmt(Math.abs(u))}</b>`
            + (e.perOrder > 1 ? `<br>Per pesanan (${e.perOrder} ${e.unit}): <b class="${cls}">${sign}${fmt(Math.abs(u * e.perOrder))}</b>` : '');
        },
        okLabel: 'Pakai harga ini',
      });
      const v = R.priceVerdict(S, price);
      if (v === 'rugi') {
        sfx.bad();
        await say(api.omyos, 'Itu di bawah HPP, Nak. Setiap yang terjual malah menggerus uangmu. Makin laku, makin cepat habis modal.');
        const k = await choose('you', '(Bagaimana?)', ['Tetap pakai harga ini.', 'Hitung ulang.']);
        if (k === 1) continue;
        R.addInsight(S, 'Harga di bawah HPP berarti makin laku makin rugi.', 'bad');
      }
      S.price = price;
      if (v === 'murah') await say(api.omyos, 'Murah bisa menarik pembeli, tapi untungmu tipis. Hati-hati terjebak perang harga.');
      if (v === 'pas') await say(api.omyos, 'Masuk akal. Sesuai dengan yang sudah orang bayar, dan ada untungnya.');
      if (v === 'mahal') {
        await say(api.omyos, 'Datamu bilang orang biasa bayar di bawah itu. Harga setinggi ini butuh alasan yang sangat kuat. Kau akan lihat sendiri di lapak nanti.');
      }
      break;
    }
    const b = R.bep(S);
    const perUnit = S.price - R.hpp(S);
    const unitLine = e.perOrder > 1
      ? `Harga ${fmt(S.price)} dikurangi HPP ${fmt(R.hpp(S))}, untungmu ${fmt(perUnit)} per ${e.unit}. Satu pesanan biasanya ${e.perOrder} ${e.unit}, jadi untung ${fmt(b.margin)} per pesanan. `
      : `Harga ${fmt(S.price)} dikurangi HPP ${fmt(R.hpp(S))}, untungmu ${fmt(perUnit)} per ${e.unit}. `;
    await say(api.omyos, `${unitLine}Biaya tetapmu ${fmt(e.fixedMonthly)} sebulan, jadi kau perlu ${b.perMonth} pesanan sebulan, kira-kira ${b.perDay} sehari, baru balik modal.`);
    await say('narrator', 'Itu namanya titik impas (BEP). Di bawah angka itu kau rugi, di atasnya baru untung.');
    R.addInsight(S, 'Hitung HPP dan titik impas (BEP) sebelum menentukan harga.');
    S.b4.priced = true;
    api.save();
  }

  async function canvas() {
    const T = K.CANVAS[S.topic];
    await say(api.basri, 'Oh, mau pakai papan rancangan di balai? Silakan. Saya mau lihat juga.');
    await say('narrator', 'Susun rancangan usahamu dalam lima kotak. Pilih isi yang paling didukung hasil risetmu.');
    let score = 0;
    const picked = {};
    for (const key of Object.keys(T)) {
      const opts = R.shuffle(T[key].map((t, i) => ({ t, ok: i === 0 })));
      const i = await choose('📋 Papan Rancangan', `${K.CANVAS_TITLES[key]}: ${K.CANVAS_LABELS[key]}`, opts.map((o) => o.t));
      picked[key] = opts[i];
      if (opts[i].ok) { score++; sfx.fact(); } else sfx.opinion();
    }
    S.canvasScore = score;
    S.b4.canvas = true;
    const boxes = Object.keys(T).map((k) => `<div style="text-align:left"><b style="font-size:13px">${K.CANVAS_TITLES[k]} ${picked[k].ok ? '✔' : '✖'}</b>${picked[k].t}</div>`).join('');
    await showModal(`<h3>Rancangan Usaha · ${C.TOPICS[S.topic].title}</h3><div class="grid">${boxes}</div><p class="note" style="margin-top:10px">${score}/5 kotak sesuai dengan data riset.${score < 5 ? ' Kotak bertanda ✖ masih berupa tebakan atau terlalu umum.' : ''}</p>`, 'Lanjut');
    if (score >= 4) await say(api.basri, 'Jelas sekali. Saya bisa bayangkan siapa yang akan beli. Nanti saya bantu umumkan di grup RT.');
    else await say(api.basri, 'Hmm, beberapa kotak terdengar masuk akal, tapi saya tidak lihat itu di catatan risetmu. Kalau tidak ada datanya, itu masih tebakan, Nak.');
    R.addInsight(S, 'Rancangan usaha yang baik spesifik: pelanggan tertentu, masalah tertentu, alasan berbeda yang jelas.');
    R.applyEffects(S, { kepercayaan: score - 2 });
    api.save();
  }

  async function legal(viaDul) {
    if (viaDul) {
      await say(dul, 'Urus izin usaha? Formulirnya banyak, salah satu huruf saja ditolak, ulang dari awal. Saya yang urus punya Haji Darwis dan toko bangunan itu. Rp 500 ribu, terima beres, kau fokus siapkan lapak.');
      const i = await choose('you', '(Bagaimana?)', [{ label: 'Bayar. Waktuku lebih berguna untuk menyiapkan lapak (Rp 500.000).', disabled: S.kas < 500000 }, 'Coba urus sendiri dulu.']);
      if (i === 0) {
        R.applyEffects(S, { kas: -500000 });
        S.flags.calo = true;
        S.b4.legal = true;
        sfx.bad();
        await say(dul, 'Beres! Tiga hari lagi saya kirim.');
        await say('narrator', 'Belakangan kau tahu: NIB bisa diurus sendiri lewat OSS secara gratis, sekitar satu jam di HP.');
        R.addInsight(S, 'NIB lewat OSS itu gratis. Cek dulu ke sumber resmi sebelum membayar jasa.', 'bad');
        api.save();
      }
      return;
    }
    await say(api.rahma, 'Mau urus izin usaha? Bagus. Untuk usaha mikro, cukup NIB lewat OSS. Gratis, bisa dari HP, kira-kira satu jam.');
    if (S.topic === 'katering') await say(api.rahma, 'Karena kau jual makanan, nanti urus juga izin PIRT di dinas kesehatan dan sertifikasi halal. Ada jalur gratis untuk usaha mikro.');
    const i = await choose('you', '(Bagaimana?)', ['Urus sekarang, dibantu Bu Rahma.', 'Nanti saja, setelah lapaknya terbukti jalan.']);
    if (i === 1) {
      await say(api.rahma, 'Boleh, tapi tanpa NIB kau susah buka rekening usaha atau ikut pameran UMKM. Sebaiknya sekarang saja.');
      return;
    }
    R.applyEffects(S, { energi: -5, integritas: 3 });
    sfx.card();
    await say(api.rahma, 'Nah, sudah terbit. Ini NIB-mu. Simpan baik-baik.');
    toast('📄 NIB terbit (gratis)', 'good');
    R.addInsight(S, 'Usaha yang rapi secara hukum lebih mudah dipercaya dan berkembang.');
    S.b4.legal = true;
    api.save();
  }

  async function finishBab4() {
    await say(api.omyos, 'Harga sudah dihitung, rancangan sudah jelas, izin sudah beres. Satu hal lagi: uang usahamu mau disimpan di mana?');
    const i = await choose('you', '(Pilih)', ['Buka rekening baru khusus usaha (setoran awal dan admin Rp 50.000).', 'Pakai rekening pribadi saja. Toh semuanya saya sendiri yang pegang.']);
    if (i === 0) {
      await say(api.omyos, 'Kalau uangnya terpisah, nanti kau bisa lihat dengan jelas usahamu untung atau tidak.');
      R.applyEffects(S, { integritas: 3, kas: -50000 });
    } else {
      S.flags.campur = true;
      await say(api.omyos, 'Itu pilihanmu. Banyak pedagang di pasar ini juga begitu.');
    }
    R.addInsight(S, 'Pisahkan uang usaha dari uang pribadi.');
    S.b4.rekening = true;
    if (S.topic === 'laundry') await say(api.omyos, 'Lapak nomor empat di pasar sedang kosong. Pakai jadi posmu: tempat menimbang, mencatat, dan menyimpan cucian. Pelangganmu tidak perlu datang; kau yang menjemput ke rumah mereka. Kita uji coba tiga hari.');
    else if (S.topic === 'katering') await say(api.omyos, 'Lapak nomor empat di pasar sedang kosong. Pakai jadi posmu untuk mengemas. Dari situ kau antar makan siang ke kantor-kantor. Kita uji coba tiga hari.');
    else await say(api.omyos, 'Lapak nomor empat di pasar sedang kosong, dan ada colokan listrik untuk freezer. Pakai jadi posmu. Dari situ kau antar es ke nelayan sebelum mereka berangkat. Kita uji coba tiga hari.');
    S.chapter = 5;
    setupWorld();
    api.save();
    api.updateHud();
    await api.banner(5);
  }

  // ---------- Bab 5: lapak ----------
  let svc = null;  // keadaan hari berjalan
  const customers = [];

  async function openDay() {
    const e = E();
    const b5 = S.b5;
    if (b5.day > 3) { await say('narrator', 'Masa uji coba tiga hari sudah selesai. Temui Om Yoh.'); return; }
    if (S.energi < 15) { await say('narrator', 'Kau terlalu lelah untuk buka lapak. Pulang dan istirahat dulu.'); return; }
    await say('narrator', `Hari ${b5.day} dari 3. Pagi-pagi, sebelum lapak buka.`);
    if (b5.day === 1 && S.preorders) await say('narrator', `${S.preorders} orang sudah bayar DP pre-order. ${route() ? 'Mereka menunggu dilayani hari ini.' : 'Mereka akan datang hari ini.'}`);
    if (!b5.moods) {
      b5.moods = ['ramai', 'sepi', 'normal'].sort(() => Math.random() - 0.5);
      b5.incidentDay = 1 + Math.floor(Math.random() * 3);
    }
    {
      const real = b5.moods[b5.day - 1];
      const keys = ['ramai', 'normal', 'sepi'];
      const shown = Math.random() < 0.7 ? real : keys.filter((k) => k !== real)[Math.floor(Math.random() * 2)];
      await say('narrator', K.MOOD_TEXT[S.topic][shown].hint);
    }
    const mutuKeys = ['hemat', 'standar', 'premium'];
    const oneOrder = (k) => R.unitCost(S, k) * e.perOrder;
    if (e.perishable && S.kas < oneOrder('hemat')) {
      await say('narrator', 'Kasmu tidak cukup untuk membeli bahan satu pesanan pun. Mama menyelipkan uang ke tanganmu: "Untuk bahan. Jangan bilang siapa-siapa."');
      R.applyEffects(S, { kas: 100000 });
      toast('💵 Mama menambah Rp 100.000', 'good');
      R.addInsight(S, 'Modal yang terlalu tipis membuat satu hari sepi saja bisa menghentikan usaha. Sisihkan cadangan.', 'bad');
    }
    const m = await choose('you', '(Mutu bahan hari ini?)', mutuKeys.map((k) => ({
      label: `${K.MUTU[k].label} · ${fmt(R.unitCost(S, k))} per ${e.unit}`,
      disabled: e.perishable && k !== 'hemat' && oneOrder(k) > S.kas,
    })));
    const mutu = mutuKeys[m];
    const uc = R.unitCost(S, mutu);
    const maxUnits = e.perishable ? Math.min(30 * e.perOrder, Math.floor(S.kas / uc / e.perOrder) * e.perOrder) : 30 * e.perOrder;
    const stock = await slider('you', e.perishable ? (S.topic === 'es' ? '(Berapa balok yang dibekukan untuk hari ini? Sisa yang tidak laku akan mencair.)' : '(Berapa yang dimasak hari ini? Sisa yang tidak laku akan basi.)') : '(Berapa kg kapasitas yang kau siapkan hari ini?)', {
      min: 0, max: maxUnits, step: e.perOrder, value: Math.round(maxUnits / 4 / e.perOrder) * e.perOrder,
      format: (n) => `${n} ${e.unit} · ${Math.floor(n / e.perOrder)} pesanan`,
      info: (n) => {
        const cost = e.perishable ? n * uc : 0;
        const best = n * R.effectivePrice(S);
        return e.perishable
          ? `Modal bahan: <b>${fmt(cost)}</b> · Kas sisa: <b>${fmt(S.kas - cost)}</b><br>Kalau semuanya terjual: <b>${fmt(best)}</b>. Yang tidak terjual rugi di bahan.`
          : `Bahan dibayar sesuai yang dicuci. Kalau semua terisi: <b>${fmt(best)}</b>.`;
      },
      okLabel: 'Mulai hari ini',
    });
    const stockCost = R.morningCost(S, stock, mutu);
    R.applyEffects(S, { kas: -stockCost, energi: R.pinjolActive(S) ? -20 : -15 });
    if (!b5.moods) {
      const order = ['ramai', 'sepi', 'normal'].sort(() => Math.random() - 0.5);
      b5.moods = order;
      b5.incidentDay = 1 + Math.floor(Math.random() * 3);
    }
    const mood = b5.moods[b5.day - 1];
    const n = Math.max(2, Math.round(R.demand(S, b5.day) * K.MOODS[mood].mult));
    svc = {
      day: b5.day, mutu, stock, left: stock, customers: n, spawned: 0, sold: 0, served: 0, angry: 0, habis: 0, satSum: 0,
      preorderLeft: b5.day === 1 ? S.preorders : 0, preorderServed: 0, t: 0, nextSpawn: 1.2, prep: 0, duration: 55, route: route(), mood, incident: b5.incidentDay === b5.day ? K.INCIDENT[S.topic].cost : 0,
    };
    if (svc.route) {
      svc.duration = 50;
      await say('narrator', K.ROUTE[S.topic].open);
      toast(`🛵 ${K.ROUTE[S.topic].verb}: dekati pelanggan bertanda ?, tekan A`, 'good');
    } else {
      api.lockService(true);
      toast('🔔 Lapak buka! Tekan A saat pembeli di depan meja.', 'good');
    }
  }

  const route = () => !!K.ROUTE[S.topic];
  function spawnCustomer() {
    let [sx, sz] = K.SPAWNS[Math.floor(Math.random() * K.SPAWNS.length)];
    let door = -1;
    if (svc.route) {
      const used = new Set(customers.filter((c) => c.state === 'wait').map((c) => c.door));
      const free = K.DOORS.map((_, i) => i).filter((i) => !used.has(i));
      door = free[Math.floor(Math.random() * free.length)] ?? 0;
      [sx, sz] = K.DOORS[door];
    }
    const look = K.CUSTOMER_LOOKS[Math.floor(Math.random() * K.CUSTOMER_LOOKS.length)];
    const person = makePerson(look);
    person.root.position.set(sx, 0, sz);
    const marker = makeMarker();
    marker.position.set(0, 2.45, 0);
    marker.set(null);
    person.root.add(marker);
    scene.add(person.root);
    const pre = svc.preorderLeft > 0;
    if (pre) svc.preorderLeft--;
    const c = { person, marker, x: sx, z: sz, home: [sx, sz], state: 'walk', patience: svc.route ? 22 + Math.random() * 8 : 12 + Math.random() * 6, waited: 0, pre, slot: -1, done: 0, door };
    if (svc.route) { c.home = [sx, sz - 1.4]; marker.set('?', '#1fb5a8'); }
    customers.push(c);
  }

  function serve() {
    if (!svc || svc.prep > 0) return;
    let front;
    if (svc.route) {
      front = customers.filter((c) => c.state === 'wait' && Math.hypot(c.x - player.x, c.z - player.z) < 2.6)
        .sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z))[0];
      if (!front) { sfx.blip(); toast('Dekati pelanggan yang menunggu (bertanda ?)', ''); return; }
    } else front = customers.find((c) => c.state === 'queue' && c.slot === 0 && c.arrived);
    if (!front) { sfx.blip(); return; }
    const e = E();
    if (svc.left < e.perOrder) {
      front.state = 'leave';
      front.marker.set('!', '#e0604a');
      svc.habis++;
      sfx.bad();
      toast(svc.route ? { laundry: 'Kapasitas penuh! Pelanggan kecewa', katering: 'Kotak makan habis! Pelanggan kecewa', es: 'Es habis! Nelayan berangkat dengan kecewa' }[S.topic] : 'Habis! Pembeli pulang kecewa', 'bad');
      return;
    }
    svc.prep = svc.route ? 0.45 : 0.9;
    svc.prepTotal = svc.prep;
    svc.prepFor = front;
    sfx.select();
  }

  function finishPrep() {
    const c = svc.prepFor;
    svc.prepFor = null;
    if (!c || (c.state !== 'queue' && c.state !== 'wait')) return;
    const e = E();
    svc.left -= e.perOrder;
    svc.sold++;
    svc.served++;
    if (c.pre) svc.preorderServed++;
    let sat = K.MUTU[svc.mutu].sat;
    if (S.b5.improvements.includes('riset')) sat += 0.06;
    if (c.waited > c.patience * 0.6) sat -= 0.12;
    if (R.priceVerdict(S, R.effectivePrice(S)) === 'mahal') sat -= 0.08;
    sat = Math.max(0, Math.min(1, sat));
    svc.satSum += sat;
    c.state = 'leave';
    c.marker.set(sat >= 0.78 ? '♥' : sat >= 0.6 ? '…' : '✖', sat >= 0.78 ? '#2fbf7a' : sat >= 0.6 ? '#8a96a8' : '#e0604a');
    sfx.card();
  }

  function moveTo(c, tx, tz, dt, speed = 3.2) {
    const dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz);
    if (d < 0.05) return true;
    const step = Math.min(d, speed * dt);
    c.x += (dx / d) * step; c.z += (dz / d) * step;
    c.person.root.rotation.y = Math.atan2(dx, dz);
    return false;
  }

  let orderSeq = 0;
  function update(dt, t) {
    stallMarker.set(S.chapter === 5 && !svc && S.b5.day <= 3 ? '★' : null, '#f39a2e');
    stallMarker.position.y = 3.6 + Math.sin(t * 3) * 0.08;
    for (const p of compPoints) {
      p.marker.set(S.chapter === 4 && !S.b4.comps[p.index] ? 'Rp' : null, '#f39a2e');
      p.marker.position.y = 3.2 + Math.sin(t * 3 + p.x) * 0.08;
    }
    for (let i = customers.length - 1; i >= 0; i--) {
      const c = customers[i];
      if (c.state === 'leave') {
        c.done += dt;
        const arrived = moveTo(c, c.home[0], c.home[1], dt, 3.6);
        c.person.animate(dt, !arrived, t);
        c.person.root.position.set(c.x, 0, c.z);
        if (arrived || c.done > 9) { scene.remove(c.person.root); customers.splice(i, 1); }
      }
    }
    if (!svc) return;
    svc.t += dt;
    // muncul pembeli
    svc.nextSpawn -= dt;
    if (svc.spawned < svc.customers && svc.nextSpawn <= 0) {
      spawnCustomer();
      const c = customers[customers.length - 1];
      c.order = orderSeq++;
      c.state = svc.route ? 'wait' : 'queue';
      svc.spawned++;
      const remaining = svc.customers - svc.spawned;
      const timeLeft = Math.max(4, svc.duration - svc.t);
      svc.nextSpawn = remaining ? (timeLeft / remaining) * (0.6 + Math.random() * 0.8) : 99;
      if (svc.preorderLeft > 0) svc.nextSpawn = Math.min(svc.nextSpawn, 2.6);
    }
    // pelanggan menunggu di depan rumah/kantor (mode rute)
    for (const c of customers.filter((x) => x.state === 'wait')) {
      c.person.animate(dt, false, t);
      c.person.root.position.set(c.x, 0, c.z);
      c.person.root.rotation.y = Math.atan2(player.x - c.x, player.z - c.z);
      c.waited += dt;
      const left = 1 - c.waited / c.patience;
      if (svc.prepFor !== c) c.marker.set(left > 0.25 ? '?' : '!', left > 0.5 ? '#1fb5a8' : left > 0.25 ? '#f39a2e' : '#e0604a');
      if (c.waited > c.patience && svc.prepFor !== c) {
        c.state = 'leave';
        c.marker.set('✖', '#e0604a');
        svc.angry++;
        sfx.bad();
        toast({ laundry: 'Pelanggan bosan menunggu dan membawa cuciannya ke tempat lain', katering: 'Jam istirahat habis, pelanggan sudah beli makan di luar', es: 'Nelayan sudah berangkat melaut tanpa es' }[S.topic], 'bad');
      }
    }
    // antrean
    const q = customers.filter((c) => c.state === 'queue').sort((a, b) => a.order - b.order);
    q.forEach((c, idx) => {
      c.slot = idx;
      const [tx, tz] = K.QUEUE[Math.min(idx, K.QUEUE.length - 1)];
      const at = moveTo(c, tx, tz, dt);
      c.person.animate(dt, !at, t);
      c.person.root.position.set(c.x, 0, c.z);
      if (at) { c.person.root.rotation.y = Math.PI; }
      if (idx === 0 && at) c.arrived = true;
      if (Math.hypot(c.x - tx, c.z - tz) < 2.5) {
        c.waited += dt;
        const left = 1 - c.waited / c.patience;
        if (svc.prepFor !== c) c.marker.set(left > 0.5 ? '?' : left > 0.25 ? '?' : '!', left > 0.5 ? '#1fb5a8' : left > 0.25 ? '#f39a2e' : '#e0604a');
        if (c.waited > c.patience && svc.prepFor !== c) {
          c.state = 'leave';
          c.marker.set('✖', '#e0604a');
          svc.angry++;
          sfx.bad();
          toast('Pembeli pergi karena menunggu terlalu lama', 'bad');
        }
      }
    });
    if (svc.prep > 0) {
      svc.prep -= dt;
      const pct = Math.round((1 - Math.max(0, svc.prep) / (svc.prepTotal || 0.9)) * 10);
      api.setPrompt((svc.route ? K.ROUTE[S.topic].prep : 'Menyiapkan') + ' ' + '█'.repeat(pct) + '░'.repeat(10 - pct));
      if (svc.prep <= 0) { finishPrep(); api.setPrompt(null); }
    }
    if (svc.route && svc.left < E().perOrder && svc.prep <= 0) {
      for (const c of customers) if (c.state === 'wait') { c.state = 'leave'; c.marker.set('!', '#e0604a'); svc.habis++; }
      svc.habis += svc.customers - svc.spawned;
      svc.spawned = svc.customers;
      toast('Persediaan hari ini habis. Kau kembali ke pos.', '');
    }
    const busyQueue = customers.some((c) => c.state === 'queue' || c.state === 'wait');
    if (svc.spawned >= svc.customers && !busyQueue && svc.prep <= 0) endDay();
    else if (svc.t > svc.duration + 30) {
      for (const c of customers) if (c.state === 'queue' || c.state === 'wait') { c.state = 'leave'; svc.angry++; }
      endDay();
    }
  }

  function serviceText() {
    if (!svc) return null;
    const e = E();
    if (svc.route) {
      const w = customers.filter((c) => c.state === 'wait').length;
      return `Hari ${svc.day} · sisa ${svc.left} ${e.unit} · ${K.ROUTE[S.topic].done} ${svc.sold} · menunggu ${w}`;
    }
    const q = customers.filter((c) => c.state === 'queue').length;
    return `Hari ${svc.day} · sisa ${svc.left} ${e.unit} · terlayani ${svc.sold} · antre ${q}`;
  }

  function feedbackLines(rec) {
    const e = E();
    const lines = [];
    if (rec.mutu === 'hemat') lines.push('"Rasanya biasa saja. Untuk harga segitu, saya harap lebih."');
    if (rec.mutu === 'premium') lines.push('"Bagus sekali kualitasnya! Semoga harganya tidak naik."');
    if (rec.habis && S.topic === 'es') lines.push('"Saya datang, esnya sudah habis. Terpaksa beli di agen lagi."');
    else if (rec.habis) lines.push(S.topic === 'laundry' ? '"Katanya sudah penuh hari ini. Besok siapkan kapasitas lebih, ya."' : S.topic === 'katering' ? '"Kok kotak saya tidak ada? Katanya sudah habis."' : `"Saya datang, eh sudah habis. Besok siapkan lebih banyak, ya."`);
    if (rec.angry && S.topic === 'es') lines.push('"Saya tunggu sampai terang, akhirnya berangkat tanpa es. Ikan saya lembek lagi."');
    else if (rec.angry) lines.push(S.topic === 'laundry' ? '"Saya tunggu di depan rumah, tapi tidak dijemput-jemput."' : S.topic === 'katering' ? '"Makan siangnya datang waktu jam istirahat sudah lewat."' : '"Antrenya lama. Saya tidak sempat menunggu."');
    if (R.priceVerdict(S, R.effectivePrice(S)) === 'mahal') lines.push('"Agak mahal untuk saya. Di tempat lain lebih murah."');
    if (rec.waste) lines.push(`(Catatan: ${rec.waste} ${e.unit} tidak laku dan terbuang.)`);
    if (!S.b5.improvements.includes('riset')) lines.push(`"${e.wish}"`);
    if (lines.length < 2) lines.push('"Pelayanannya ramah. Saya akan cerita ke tetangga."');
    return lines;
  }

  function endDay() {
    const d = svc;
    svc = null;
    api.lockService(false);
    api.setPrompt(null);
    const rec = R.closeDay(S, d);
    api.run(() => evening(rec));
  }

  async function evening(rec) {
    const e = E();
    const lines = feedbackLines(rec);
    await showModal(`
      <h3>Laporan Hari ${rec.day}</h3>
      <div class="grid">
        <div><b>${rec.customers}</b>Pembeli datang</div><div><b>${rec.sold}</b>Terlayani</div>
        <div><b>${rec.angry}</b>Pergi karena menunggu</div><div><b>${rec.habis}</b>Kehabisan</div>
      </div>
      <p class="note" style="margin-top:8px"><b>Pasar hari ini: ${K.MOODS[rec.mood].label}.</b> ${K.MOOD_TEXT[S.topic][rec.mood].why}</p>
      <h3>Uang</h3>
      <ul>
        <li>Penjualan${rec.day === 1 && S.preorders ? ' (dikurangi DP yang sudah diterima)' : ''}<span style="float:right">${fmt(rec.revenue)}</span></li>
        <li>Bahan (${K.MUTU[rec.mutu].label.toLowerCase()})<span style="float:right">− ${fmt(rec.variable)}</span></li>
        <li>Biaya tetap harian<span style="float:right">− ${fmt(rec.fixed)}</span></li>
        ${rec.incident ? `<li>Kejadian tak terduga: ${K.INCIDENT[S.topic].text}<span style="float:right">− ${fmt(rec.incident)}</span></li>` : ''}
        <li style="background:${rec.laba >= 0 ? '#6ee08a22' : '#f07a6222'}"><b>${rec.laba >= 0 ? 'Untung' : 'Rugi'} hari ini</b><b style="float:right">${fmt(Math.abs(rec.laba))}</b></li>
      </ul>
      <h3>Kata pembeli</h3><ul>${lines.map((l) => `<li>${l}</li>`).join('')}</ul>`, 'Lanjut');
    if (rec.day < 3) {
      await say(api.omyos, 'Uangnya cukup untuk satu perubahan saja besok. Kau yang putuskan.');
      const opts = [
        { key: 'riset', label: e.improve, disabled: S.b5.improvements.includes('riset') },
        { key: 'decor', label: route() ? 'Seragam, stiker motor, dan brosur (Rp 300.000)' : 'Spanduk besar dan dekorasi lapak (Rp 300.000)', disabled: S.b5.decor || S.kas < 300000 },
        { key: 'diskon', label: 'Turunkan harga 20% supaya lebih ramai', disabled: S.b5.diskon },
        { key: 'none', label: 'Tidak usah diubah. Pertahankan.' },
      ];
      const i = await choose('you', '(Perbaikan untuk besok)', opts);
      const k = opts[i].key;
      if (k === 'riset') {
        S.b5.improvements.push('riset');
        await say(api.omyos, 'Tepat. Itu persis keluhan yang kau dengar waktu riset. Pembeli akan merasa didengar.');
        R.addInsight(S, 'Perbaiki produk berdasarkan masukan pembeli, satu langkah setiap kali.');
      } else if (k === 'decor') {
        S.b5.decor = true;
        R.applyEffects(S, { kas: -300000 });
        await say(api.omyos, 'Tampilanmu jadi rapi. Kita lihat apakah itu yang pembeli cari.');
      } else if (k === 'diskon') {
        S.b5.diskon = true;
        await say(api.omyos, 'Lebih ramai mungkin, tapi untung per pesanan turun. Hati-hati: harga murah susah dinaikkan lagi.');
      } else {
        await say(api.omyos, 'Konsisten itu baik. Tapi jangan sampai kau tuli terhadap pembeli.');
      }
    }
    S.b5.day++;
    api.save();
    if (S.b5.day > 3) await finishBab5();
  }

  async function finishBab5() {
    const h = S.b5.history;
    const rows = h.map((r) => `<li>Hari ${r.day}: ${r.sold}/${r.customers} terlayani · ${r.laba >= 0 ? 'untung' : 'rugi'} ${fmt(Math.abs(r.laba))}</li>`).join('');
    await showModal(`<h3>Tiga Hari Uji Coba</h3><ul>${rows}</ul><p class="note" style="margin-top:10px">Total ${S.b5.totalLaba >= 0 ? 'untung' : 'rugi'}: <b>${fmt(Math.abs(S.b5.totalLaba))}</b></p>`, 'Lanjut');
    await say(api.omyos, S.b5.totalLaba >= 0
      ? 'Tiga hari, dan kau sudah untung. Kecil, tapi nyata. Dan yang lebih penting: kau tahu apa yang harus diperbaiki.'
      : 'Rugi sedikit di uji coba itu biasa. Yang penting kau tahu kenapa, dan murah belajarnya.');
    await say(api.omyos, 'Itu namanya produk awal: jual versi sederhana, dengar pembeli, perbaiki. Jangan tunggu sempurna baru mulai.');
    await say(api.omyos, 'Dulu pendeta kami sering bilang: semua yang kita pegang, kecil atau besar, itu titipan. Tuhan tidak sedang mengintip apakah kita layak dapat yang lebih besar. Dia sudah lebih dulu setia kepada kita.');
    await say(api.omyos, 'Jadi kita merawat yang kecil bukan supaya naik kelas, tapi karena yang kecil ini pun pemberian-Nya. Saya baru mengerti artinya setelah tua.');
    await say(api.omyos, 'Lapak kecil ini titipan, Nak. Rawat pembelimu baik-baik, walaupun mereka cuma beli satu.');
    R.addInsight(S, 'Mulai dari produk awal yang sederhana, lalu perbaiki dari masukan pembeli.');
    await say(api.omyos, 'Satu hal lagi. Pembeli datang karena mendengar dari orang lain. Sekarang saatnya kau belajar bercerita tentang usahamu.');
    S.chapter = 6;
    api.save();
    api.updateHud();
    await api.banner(6);
  }

  // ---------- integrasi ----------
  function talkOverride(n) {
    if (S.chapter === 4) {
      if (n.kind === 'omyos') {
        if (!Object.keys(S.b4.comps).length || Object.keys(S.b4.comps).length < 4) return async () => say(api.omyos, `Cek dulu harga bahan di empat lapak pasar (${Object.keys(S.b4.comps).length}/4). Yang bertanda Rp.`);
        if (!S.b4.priced) return pricing;
        if (!S.b4.canvas) return async () => say(api.omyos, 'Sekarang susun rancanganmu di Balai Warga. Pak RT Basri ada di sana.');
        if (!S.b4.legal) return async () => say(api.omyos, 'Urus izin usahamu dulu di kantor kelurahan. Bu Rahma bisa bantu.');
        return finishBab4;
      }
      if (n.def.id === 'basri' && S.b4.priced && !S.b4.canvas) return canvas;
      if (n.def.id === 'rahma' && S.b4.canvas && !S.b4.legal) return () => legal(false);
      if (n.kind === 'dul') return S.b4.legal ? async () => say(dul, S.flags.calo ? 'Izinmu aman, Nak. Ada lagi yang mau diurus?' : 'Wah, sudah urus sendiri? Rajin juga.') : () => legal(true);
    }
    if (S.chapter === 5 && n.kind === 'omyos') {
      return async () => say(api.omyos, `Hari ${Math.min(3, S.b5.day)} dari 3. Buka lapakmu di pasar, yang bertanda bintang.`);
    }
    if (n.kind === 'dul') return async () => say(dul, 'Butuh izin cepat? Hubungi saya.');
    return null;
  }

  function interactables() {
    const list = [];
    if (S.chapter === 4) compPoints.forEach((p) => list.push({ x: p.x, z: p.z, label: `🛒 ${E().components[p.index].seller}`, fn: () => talkComp(p) }));
    if (S.chapter === 5 && !svc && S.b5.day <= 3) list.push({ x: stallPoint.x, z: stallPoint.z, range: 3.6, label: route() ? `🛵 Mulai ${K.ROUTE[S.topic].verb.toLowerCase()} (Hari ${S.b5.day})` : `🏪 Buka lapak (Hari ${S.b5.day})`, fn: openDay });
    return list;
  }

  function objective() {
    if (S.chapter === 4) {
      const n = Object.keys(S.b4.comps).length;
      if (n < 4) return { text: `Cek harga bahan di pasar (bertanda Rp) · ${n}/4`, target: compPoints.filter((p) => !S.b4.comps[p.index]).sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z))[0] };
      if (!S.b4.priced) return { text: 'Hitung HPP dan harga jual bersama Om Yoh', target: api.omyos };
      if (!S.b4.canvas) return { text: 'Susun rancangan usaha di Balai Warga (Pak RT Basri)', target: api.basri };
      if (!S.b4.legal) return { text: 'Urus izin usaha di Kantor Kelurahan (Bu Rahma)', target: api.rahma };
      return { text: 'Lapor ke Om Yoh', target: api.omyos };
    }
    if (S.chapter === 5) {
      if (svc) {
        if (!svc.route) return { text: serviceText(), target: null };
        const w = customers.filter((c) => c.state === 'wait').sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z));
        return { text: serviceText(), target: w[0] || null };
      }
      return { text: `${route() ? 'Mulai hari dari posmu di pasar' : 'Buka lapakmu di pasar'} · Hari ${Math.min(3, S.b5.day)}/3`, target: stallPoint };
    }
    return null;
  }

  function markerFor(n) {
    if (S.chapter === 4) {
      const c = Object.keys(S.b4.comps).length;
      if (n.kind === 'omyos' && ((c >= 4 && !S.b4.priced) || (S.b4.legal && !S.b4.rekening))) return ['★', '#f39a2e'];
      if (n.def.id === 'basri' && S.b4.priced && !S.b4.canvas) return ['★', '#f39a2e'];
      if (n.def.id === 'rahma' && S.b4.canvas && !S.b4.legal) return ['★', '#f39a2e'];
      if (n.kind === 'dul' && !S.b4.legal && S.b4.canvas) return ['$', '#e0604a'];
      return n.kind === 'problem' || n.kind === 'omyos' ? [null] : undefined;
    }
    if (S.chapter === 5 && (n.kind === 'problem' || n.kind === 'omyos' || n.kind === 'dul')) return [null];
    return undefined;
  }

  return {
    setupWorld, startBab4, talkOverride, interactables, objective, markerFor, update,
    serving: () => !!svc, serve,
  };
}
