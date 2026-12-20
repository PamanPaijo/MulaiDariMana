// Bab 6 (Marketing), Bab 7 (Operasional & Keuangan), Bab 8 (Evaluasi) dan ending.
import * as R from './rules.js';
import * as K from './content45.js';
import * as X from './content678.js';
import { makeMarker } from './actors.js';

export function installBab678(api) {
  const { S, say, choose, toast, showModal, sfx, scene, player } = api;
  const fmt = R.rupiah;
  const E = () => R.econ(S);
  const TT = () => X.TOPIC_TEXT[S.topic];
  const wf = () => 1;
  const stallPoint = { x: K.MY_STALL.front[0], z: K.MY_STALL.front[1] + 0.6 };
  const stallMarker = makeMarker();
  stallMarker.position.set(K.MY_STALL.x, 3.6, K.MY_STALL.z);
  stallMarker.set(null);
  scene.add(stallMarker);

  const ani = () => api.ani;
  const yoh = () => api.omyos;
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  // ================= BAB 6 · MARKETING =================
  function funnel(posts) {
    const ch = X.CHANNELS[S.b6.channel];
    let A = 0, I = 0, D = 0, T = 0;
    for (const k of posts) { const p = X.POSTS[k]; A += p.A; I += p.I; D += p.D; T += p.T; }
    if (S.b6.headline === 'manfaat') { I += 1; D += 1; }
    if (S.b6.headline === 'lebay') A += 1;
    if (S.b6.goodCS && S.b6.week === 3) D += 1;
    const trustF = 0.6 + S.kepercayaan / 125;
    const reach = Math.round(120 * (1 + A * 0.6) * ch.A);
    const interest = Math.round(reach * Math.min(0.6, 0.12 + 0.08 * I));
    const desire = Math.round(interest * Math.min(0.75, 0.2 + 0.12 * D));
    const action = Math.max(0, Math.round(desire * Math.min(0.85, 0.12 + 0.15 * T) * ch.T * trustF));
    const r = [
      { k: 'reach', v: reach / 300, tip: 'Terlalu sedikit yang melihat. Konten yang menarik perhatian atau saluran yang lebih ramai bisa membantu.' },
      { k: 'i', v: interest / Math.max(1, reach) / 0.6, tip: 'Banyak yang melihat, tapi sedikit yang tertarik. Konten yang berguna (tips) atau cerita proses kerja membantu orang berhenti dan membaca.' },
      { k: 'd', v: desire / Math.max(1, interest) / 0.75, tip: 'Mereka tertarik, tapi belum ingin. Bukti nyata, seperti cerita pelanggan sungguhan, membuat orang yakin.' },
      { k: 't', v: action / Math.max(1, desire) / 0.85, tip: 'Mereka ingin, tapi tidak tahu harus berbuat apa. Butuh ajakan yang jelas: harga, cara pesan, jam layanan.' },
    ];
    const weakest = r.slice().sort((a, b) => a.v - b.v)[0];
    return { reach, interest, desire, action, weakest };
  }

  function funnelHtml(f, week) {
    const rows = [['Melihat (perhatian)', f.reach], ['Tertarik', f.interest], ['Ingin', f.desire], ['Memesan', f.action]];
    const max = Math.max(1, f.reach);
    return `<h3>Hasil Minggu ${week}</h3>
      <div style="display:grid;gap:8px">${rows.map(([l, v], i) => `
        <div style="display:grid;grid-template-columns:130px 1fr 54px;gap:8px;align-items:center;font-size:14px">
          <span>${l}</span>
          <i style="display:block;height:22px;border-radius:8px;background:#e3edf3;overflow:hidden"><em style="display:block;height:100%;width:${Math.max(3, (v / max) * 100)}%;background:${['#3d86d6', '#1fb5a8', '#2fbf7a', '#f39a2e'][i]};border-radius:8px"></em></i>
          <b style="text-align:right">${v}</b>
        </div>`).join('')}</div>
      <p class="note" style="margin-top:12px">💡 ${f.weakest.tip}</p>`;
  }

  async function aniWeek() {
    const b6 = S.b6;
    const tt = TT();
    if (b6.week === 1) {
      await say(ani(), 'Kak! Om Yoh bilang Kakak mau belajar promosi. Saya bantu, ya. Anggap saja balas budi, sekarang kos kami sudah ada tempat print.');
      await say(ani(), 'Pertama, kalimat utama. Ini yang dibaca orang dalam dua detik. Mana yang paling bikin orang berhenti?');
      const keys = R.shuffle(['fitur', 'manfaat', 'lebay']);
      const i = await choose('you', '(Pilih kalimat utama)', keys.map((k) => tt.headline[k]));
      b6.headline = keys[i];
      if (b6.headline === 'manfaat') {
        sfx.fact();
        await say(ani(), 'Nah! Orang tidak beli spesifikasi, Kak. Mereka beli masalahnya selesai.');
      } else if (b6.headline === 'fitur') {
        await say(ani(), 'Ini benar, tapi datar. Orang perlu tahu apa untungnya buat mereka, bukan cuma ukurannya.');
      } else {
        R.applyEffects(S, { kepercayaan: -2 });
        await say(ani(), 'Ini memang bikin orang berhenti, Kak. Tapi kalau ada satu saja yang bilang "kok tidak terbukti", kalimat ini jadi bumerang. Kakak bisa buktikan?');
      }
      R.addInsight(S, 'Kalimat promosi yang baik bicara tentang manfaat bagi pembeli, bukan sekadar fitur.');
      await say(ani(), 'Kedua, pilih satu saluran utama dulu. Jangan semua, nanti capek dan tidak ada yang jalan.');
      const chs = Object.keys(X.CHANNELS);
      const c = await choose('you', '(Saluran utama)', chs.map((k) => ({ label: X.CHANNELS[k].label, disabled: S.kas < X.CHANNELS[k].cost })));
      b6.channel = chs[c];
      if (X.CHANNELS[b6.channel].cost) { R.applyEffects(S, { kas: -X.CHANNELS[b6.channel].cost }); b6.cost += X.CHANNELS[b6.channel].cost; }
      await say(ani(), {
        wa: 'Cocok. Pembelimu ada di kampung ini, dan grup WA itu tempat mereka setiap hari.',
        ig: 'Bisa, tapi banyak yang lihat itu dari kota. Mereka suka, tapi tidak bisa pesan. Kita lihat hasilnya.',
        market: 'Boleh. Ingat potongan biayanya, dan pembeli di sana suka membandingkan harga.',
        baliho: 'Wah, mahal, Kak. Dan baliho tidak bisa dibalas. Kita lihat saja hasilnya.',
      }[b6.channel]);
    }
    if (b6.week === 2) await complaint();
    if (b6.week === 3 && b6.goodCS) await say(ani(), `Kak, ${tt.complaint.who} posting cerita di grup: katanya Kakak minta maaf dan langsung perbaiki. Banyak yang suka!`);
    await say(ani(), `Minggu ${b6.week}: pilih tiga postingan untuk minggu ini.`);
    const posts = [];
    let pool = Object.keys(X.POSTS);
    for (let n = 0; n < 3; n++) {
      const i = await choose('📱 Rencana Posting', `Postingan ${n + 1} dari 3`, pool.map((k) => X.POSTS[k].label));
      const k = pool[i];
      pool = pool.filter((x) => x !== k);
      posts.push(k);
      const p = X.POSTS[k];
      if (k === 'palsu') {
        await say(ani(), 'Kak... ini karangan, kan? Saya tidak mau ikut posting yang ini. Kalau Kakak tetap mau, Kakak posting sendiri.');
      }
      if (k === 'klaim') await say(ani(), 'Hati-hati, Kak. Kalau tidak bisa dibuktikan, itu bohong yang dibungkus promosi.');
      R.applyEffects(S, { kepercayaan: p.kep || 0, integritas: p.integ || 0 });
    }
    const f = funnel(posts);
    b6.weeks.push({ posts, ...f, weakest: f.weakest.k });
    b6.newCust += f.action;
    sfx.card();
    await showModal(funnelHtml(f, b6.week) + `<p class="note" style="margin-top:8px">Pelanggan baru minggu ini: <b>${f.action}</b> · total ${b6.newCust}</p>`, 'Lanjut');
    if (posts.includes('meme')) await say(ani(), 'Memenya ramai, Kak. Tapi orang cuma ketawa lalu lewat. Perhatian saja tidak cukup.');
    R.addInsight(S, 'Pembeli melewati tahap: melihat, tertarik, ingin, lalu memesan. Cari tahap yang paling bocor.');
    b6.week++;
    if (b6.week > 3) await finishBab6();
    api.save();
  }

  async function complaint() {
    const tt = TT();
    await say('📱 Pesan masuk', `${tt.complaint.who}: "${tt.complaint.text}"`);
    await say('narrator', 'Kau ingat hari itu semuanya dikerjakan seperti biasa. Tapi kau juga tidak bisa memastikan seratus persen. Pesan ini dikirim di grup, dan sudah dibaca 34 orang.');
    const i = await choose('you', '(Bagaimana kau membalas?)', [
      'Jelaskan baik-baik di grup: hari itu semua dikerjakan seperti biasa, mungkin ada penyebab lain.',
      'Balas lewat pesan pribadi saja, supaya tidak makin ramai di grup.',
      `Minta maaf di grup dan ganti kerugiannya, walau belum tentu salahmu.`,
    ]);
    if (i === 0) {
      sfx.bad();
      R.applyEffects(S, { kepercayaan: -8 });
      await say('📱 Grup WA', `${tt.complaint.who}: "Jadi maksudnya saya yang salah?" Beberapa orang ikut berkomentar.`);
    } else if (i === 1) {
      R.applyEffects(S, { kepercayaan: -5 });
      await say('narrator', `${tt.complaint.who} membalas pesan pribadimu singkat: "Iya." Di grup, pertanyaannya tetap menggantung tanpa jawaban, dan orang mengisi sendiri ceritanya.`);
    } else {
      const cost = Math.round(R.effectivePrice(S) * E().perOrder * wf() * 2);
      R.applyEffects(S, { kepercayaan: 6, kas: -cost, integritas: 3 });
      S.b6.goodCS = true;
      sfx.fact();
      await say('narrator', `Kau minta maaf dan mengganti kerugiannya (${fmt(cost)}). Belakangan kau menemukan penyebabnya dan mengubah cara kerjamu.`);
      await say('📱 Pesan masuk', `${tt.complaint.who}: "Terima kasih, Nak. Jarang ada yang mau tanggung jawab seperti ini."`);
    }
    R.addInsight(S, 'Keluhan yang ditangani dengan rendah hati adalah promosi terbaik.');
  }

  async function finishBab6() {
    const b6 = S.b6;
    await say(ani(), `Tiga minggu, ${b6.newCust} pelanggan baru. ${b6.newCust >= 25 ? 'Keren, Kak!' : 'Lumayan untuk mulai.'}`);
    await say(ani(), 'Promosi itu sebenarnya cuma bercerita dengan jujur tentang hal baik yang memang Kakak kerjakan. Kalau kerjanya baik, ceritanya gampang.');
    await say(yoh(), 'Ani sudah ajar kau promosi. Sekarang bagian yang tidak kelihatan di Instagram: mengurus uang, tenaga, dan godaan. Datang ke lapakmu tiap akhir minggu, kita tutup buku.');
    S.chapter = 7;
    api.save();
    api.updateHud();
    await api.banner(7);
  }

  // ================= BAB 7 · OPERASIONAL & KEUANGAN =================
  function baseN() {
    const g = { A: 1.15, B: 1, C: 0.8 }[R.grade(S)];
    return Math.round(TT().baseWeekly * g);
  }
  function unitCostNow() {
    return Math.round(R.unitCost(S, 'standar') * (S.b7.oplosan ? 0.88 : 1));
  }

  const SWING_WHY = {
    katering: { tinggi: 'Ada proyek pembangunan di kampung; para tukang ikut pesan makan siang.', rendah: 'Banyak kantor libur bersama. Pesanan anjlok.' },
    es: { tinggi: 'Musim ikan. Perahu pulang penuh setiap hari, dan es habis sebelum subuh.', rendah: 'Angin barat. Ombak tinggi, dan nelayan hampir seminggu tidak melaut.' },
    laundry: { tinggi: 'Musim pernikahan. Banyak keluarga mencuci kain dan seragam acara.', rendah: 'Hujan hampir setiap hari. Warga menunda mencuci.' },
  };
  function swingFor(week) {
    if (!S.b7.swing) S.b7.swing = [1.3, 1.0, 0.72, Math.random() < 0.55 ? 0.5 : 1.2];
    const m = S.b7.swing[week - 1] ?? 1;
    const why = week === 1 ? 'Awal bulan. Orang baru gajian dan belanja lebih leluasa.'
      : week === 3 ? 'Tanggal tua. Orang menahan belanja sampai gajian berikutnya.'
      : week === 4 ? SWING_WHY[S.topic][m < 1 ? 'rendah' : 'tinggi'] : 'Minggu biasa.';
    return { m, why };
  }

  function computeWeek(week, opts = {}) {
    const e = E();
    const trustF = 0.6 + S.kepercayaan / 125;
    const restMult = S.b7.rest === '7' ? 1.12 : 1;
    let n = (baseN() + S.b6.newCust * 0.7) * trustF * restMult * (S.b7.sop ? 1.05 : 1);
    if (S.b7.oplosan && week >= 3) n *= 0.9;
    if (opts.closed) n *= 0.7;
    // Kau menyiapkan bahan/kapasitas berdasarkan minggu biasa; pasar yang naik-turun menentukan sisanya.
    const planned = Math.max(1, Math.round(n));
    const sw = swingFor(week);
    const actual = Math.max(1, Math.round(n * sw.m));
    const cap = e.perishable ? planned : Math.round(planned * 1.2);
    n = Math.min(actual, cap);
    const lost = Math.max(0, actual - cap);
    const wasted = e.perishable ? Math.max(0, planned - n) : 0;
    const price = R.effectivePrice(S);
    const revenue = Math.round(n * price * e.perOrder * wf());
    const variable = Math.round((n + wasted) * e.perOrder * unitCostNow() * wf());
    const fixed = Math.round(e.fixedMonthly / 4);
    const fee = S.b6.channel === 'market' ? Math.round(revenue * 0.08) : 0;
    const laba = revenue - variable - fixed - fee;
    return { week, n, revenue, variable, fixed, fee, laba, lost, wasted, swing: sw.m, why: sw.why };
  }

  function weekHtml(w) {
    return `<h3>Tutup Buku · Minggu ${w.week}</h3>
      ${w.why ? `<p class="note"><b>Pasar minggu ini: ${w.swing >= 1.15 ? 'ramai' : w.swing <= 0.75 ? 'sepi' : 'biasa'}.</b> ${w.why}</p>` : ''}
      <ul>
        <li>${w.n} pesanan<span style="float:right">${fmt(w.revenue)}</span></li>
        ${w.lost ? `<li>${w.lost} pesanan terpaksa ditolak karena kapasitas penuh<span style="float:right">—</span></li>` : ''}
        <li>Bahan${w.wasted ? ` (termasuk ${w.wasted} ${E().unit} terbuang karena tidak laku)` : ''}<span style="float:right">− ${fmt(w.variable)}</span></li>
        <li>Biaya tetap<span style="float:right">− ${fmt(w.fixed)}</span></li>
        ${w.fee ? `<li>Potongan marketplace<span style="float:right">− ${fmt(w.fee)}</span></li>` : ''}
        <li style="background:${w.laba >= 0 ? '#2fbf7a22' : '#e0604a22'}"><b>${w.laba >= 0 ? 'Laba' : 'Rugi'} minggu ini</b><b style="float:right">${fmt(Math.abs(w.laba))}</b></li>
      </ul>
      ${w.extra && w.extra.length ? `<h3>Arus kas di luar laba</h3><ul>${w.extra.map(([l, v]) => `<li>${l}<span style="float:right">${v >= 0 ? '+ ' : '− '}${fmt(Math.abs(v))}</span></li>`).join('')}</ul>` : ''}
      <p class="note" style="margin-top:10px">Kas sekarang: <b>${fmt(S.kas)}</b>${S.utang ? ` · Utang: <b>${fmt(S.utang)}</b>` : ''}</p>`;
  }

  async function closeWeek(w) {
    if (R.pinjolActive(S)) {
      const add = R.pinjolAdd(S, S.pj.bal * 0.04 + 250_000);
      (w.extra = w.extra || []).push([`Bunga dan denda pinjol (menambah utang, sisa ${fmt(S.pj.bal)})`, -add]);
      R.applyEffects(S, { energi: -6 });
    }
    R.applyEffects(S, { kas: w.laba, energi: S.b7.rest === '7' ? -22 : -8 });
    S.b7.weeks.push(w);
    await showModal(weekHtml(w), 'Lanjut');
  }

  async function stallWeek() {
    const b7 = S.b7;
    const tt = TT();
    if (S.energi < 12) { await say('narrator', 'Badanmu tidak kuat lagi. Pulang dan istirahat dulu.'); return; }
    const extra = [];
    let closed = false;

    if (b7.week === 1) {
      await say('narrator', 'Bulan pertama usahamu yang sesungguhnya dimulai. Pelanggan sudah ada. Sekarang soal ritme.');
      await say('narrator', { katering: 'Beberapa keluarga mulai minta dikirimi makan siang hari Minggu juga. Katering di kota sebelah melayani tujuh hari.', es: 'Nelayan juga melaut hari Minggu. Agen es dari kota datang setiap hari.', laundry: 'Hari Minggu justru hari orang paling banyak mencuci. Laundry di kota buka setiap hari.' }[S.topic]);
      const i = await choose('you', '(Berapa hari lapak buka?)', ['Buka tujuh hari. Bulan ini masih awal; pelanggan perlu tahu saya selalu ada.', 'Buka enam hari. Hari Minggu lapak tutup.']);
      b7.rest = i === 0 ? '7' : '6';
      if (i === 0) await say('📱 Mama', 'Mama tidak larang. Tapi badanmu bukan mesin, Nak. Adikmu juga tanya terus kapan kau sempat main dengannya.');
      else await say('📱 Mama', 'Bagus. Istirahat itu juga tanda percaya, Nak. Usaha ini tidak bergantung seluruhnya padamu.');
      R.addInsight(S, 'Ritme kerja yang sehat menyisakan ruang untuk istirahat dan keluarga.');

      await say(yoh(), 'Sekarang buku kas. Saya sebut transaksinya, kau catat masuk ke mana.');
      let score = 0;
      for (const t of R.shuffle(X.BOOK)) {
        const a = await choose('📒 Buku Kas', t.text, X.BOOK_CATS);
        if (a === t.ans) { score++; sfx.fact(); } else sfx.opinion();
      }
      b7.bookScore = score;
      await say(yoh(), score >= 4 ? `${score} dari 5 benar. Rapi.` : `${score} dari 5. Uang sekolah adik dan pulsa main gim itu uang pribadi, bukan biaya usaha. Kalau dicampur, laporanmu bohong pada dirimu sendiri.`);
      if (S.flags.campur) {
        sfx.bad();
        R.applyEffects(S, { kas: -350000 });
        extra.push(['Uang yang tidak jelas ke mana', -350000]);
        await say('narrator', 'Karena uang usaha dan pribadi campur di dompet, kau baru sadar ada Rp 350.000 yang tidak bisa dijelaskan.');
        const j = await choose('you', '(Sekarang bagaimana?)', ['Pisahkan uang usaha mulai minggu ini.', 'Telusuri dulu ke mana uangnya, nanti baru diputuskan.']);
        if (j === 0) { S.flags.campur = false; S.flags.pisahTelat = true; await say(yoh(), 'Terlambat sedikit, tapi lebih baik daripada tidak pernah.'); }
      }
      R.addInsight(S, 'Pisahkan uang usaha dan pribadi supaya kau tahu usahamu sungguh untung atau tidak.');
    }

    if (b7.week === 2) {
      const e = E();
      const mult = 1;
      const units = tt.bigOrder.units;
      const bigRev = Math.round(units * R.effectivePrice(S) * mult);
      const bigCost = Math.round(units * unitCostNow() * mult);
      await say('📱 Pesan masuk', tt.bigOrder.text);
      await say('narrator', `Nilainya ${fmt(bigRev)}. Tapi bahannya harus dibeli sekarang: ${fmt(bigCost)}. Kasmu ${fmt(S.kas)}.`);
      const i = await choose('you', '(Keputusanmu?)', [
        { label: 'Terima. Beli bahan sekarang, dibayar bulan depan.', disabled: S.kas < bigCost },
        { label: 'Terima dengan syarat uang muka 50%.', disabled: S.kas + bigRev * 0.5 < bigCost },
        'Tolak. Saya belum yakin sanggup.',
      ]);
      if (i === 0) {
        R.applyEffects(S, { kas: -bigCost });
        b7.pending = bigRev;
        extra.push(['Bahan pesanan besar', -bigCost]);
        await say(yoh(), 'Laku belum tentu ada uang, Nak. Pesananmu besar, tapi kasmu sekarang tipis. Banyak usaha tutup bukan karena tidak laku, tapi karena kehabisan kas.');
      } else if (i === 1) {
        R.applyEffects(S, { kas: -bigCost + Math.round(bigRev * 0.5) });
        b7.pending = Math.round(bigRev * 0.5);
        extra.push(['Bahan pesanan besar', -bigCost], ['Uang muka 50%', Math.round(bigRev * 0.5)]);
        await say(yoh(), 'Pintar. Uang muka itu bukan tanda tidak percaya. Itu cara menjaga usaha kecil tetap bernapas.');
      } else {
        await say(yoh(), 'Menolak juga keputusan bisnis. Lebih baik menolak daripada menerima lalu gagal mengantar.');
      }
      R.addInsight(S, 'Jaga arus kas: minta uang muka untuk pesanan besar yang dibayar belakangan.');
      if (e) {
        await say('📱 Pesan masuk', tt.oplosan);
        await say('narrator', `Kasmu sekarang ${fmt(S.kas)}. Kalau diambil, laba bulan ini naik cukup terasa.`);
        const j = await choose('you', '(Bagaimana?)', ['Ambil, sementara saja sampai kas aman.', 'Tolak, walau laba bulan ini lebih tipis.']);
        if (j === 0) {
          b7.oplosan = true;
          R.applyEffects(S, { integritas: -12 });
          sfx.bad();
        } else {
          R.applyEffects(S, { integritas: 4 });
          if (S.topic === 'es') await say(yoh(), 'Dulu saya juga berpikir begitu soal timbangan saya. "Tidak ada yang menimbang." Tidak ada yang tahu, kecuali kau sendiri. Dan itu sudah cukup alasan.');
          else await say(yoh(), 'Tidak ada yang tahu, kecuali kau sendiri. Dan itu sudah cukup alasan.');
        }
      }
    }

    if (b7.week === 3) {
      await say('narrator', 'Kau demam dua hari. Adikmu menggantikan, tapi hasil kerjanya beda-beda.');
      const i = await choose('you', '(Apa yang kau lakukan?)', [
        'Malam ini tulis langkah kerja lengkap untuk adik, walau badan masih demam.',
        'Ajari adik lewat telepon sambil istirahat.',
        'Tutup lapak dua hari dan istirahat total.',
      ]);
      if (i === 0) { b7.sop = true; R.applyEffects(S, { energi: -10 }); sfx.fact(); await say(yoh(), 'Itu dia. Usaha yang sehat tidak bergantung pada ingatan satu orang.'); R.addInsight(S, 'Tulis SOP supaya kualitas tetap sama walau bukan kau yang mengerjakan.'); }
      if (i === 1) { R.applyEffects(S, { kepercayaan: -5, energi: 5 }); await say('narrator', 'Adikmu berusaha keras. Tapi beberapa pelanggan bilang hasilnya tidak seperti biasa.'); }
      if (i === 2) { closed = true; R.applyEffects(S, { energi: 15 }); await say('narrator', 'Dua hari lapak tutup. Badanmu pulih, tapi beberapa pelanggan sempat bertanya ke lapak sebelah.'); }
      if (b7.oplosan) {
        R.applyEffects(S, { kepercayaan: S.topic === 'es' ? -10 : -6 });
        await say('📱 Pesan masuk', S.topic === 'es'
          ? 'Bahri: "Kak, kemarin es saya ditimbang di pelelangan sebelum dipecah. Dua balok cuma 17 kilo. Esnya belum cair, masih keras. Daeng Ngai bilang punya dia juga begitu. Jadi sejak awal ukurannya memang kurang?"'
          : 'Seorang pelanggan: "Kok sekarang kualitasnya beda, ya? Tidak seperti dulu."');
      }

      if (S.flags.calo) {
        await say('narrator', 'Petugas kelurahan datang: NIB yang diurus Pak Dul ternyata tidak terdaftar. Uangmu Rp 500.000 hilang. Kau mengurus ulang lewat OSS, gratis, satu jam.');
        R.applyEffects(S, { energi: -5 });
        S.flags.calo = false;
        S.flags.caloKetahuan = true;
      }
      if (S.flags.testimoniPalsu) {
        await say('📱 Grup WA Warga Pesisir', 'Seorang warga bertanya: "Bu Rina yang di testimoni itu siapa, ya? Di kampung kita tidak ada Bu Rina."');
        const j = await choose('you', '(Bagaimana kau menjawab?)', ['Mengaku di grup bahwa testimoni itu karangan.', 'Jawab: "Itu pembeli dari kampung sebelah."']);
        if (j === 0) {
          S.flags.testimoniPalsu = false; S.flags.mengakuTelat = true;
          R.applyEffects(S, { kepercayaan: -4, integritas: 12 });
          await say('📱 Grup WA Warga Pesisir', 'Beberapa orang kecewa. Tapi Pak RT membalas: "Terima kasih sudah jujur. Itu lebih penting."');
        } else {
          R.applyEffects(S, { kepercayaan: -12, integritas: -8 });
          sfx.bad();
          await say('narrator', 'Tidak ada yang membalas. Tapi pesanan minggu ini terasa lebih sepi.');
        }
      }
      if (R.pinjolActive(S)) {
        await say('📱 KilatDana', `Penagih lapangan kami akan mengunjungi alamat Anda. Total tagihan: ${fmt(S.pj.bal)}.`);
        await say('narrator', `Kasmu ${fmt(S.kas)}. Tagihannya ${fmt(S.pj.bal)}. Setiap minggu angkanya bertambah.`);
        const pay = Math.min(S.pj.bal, Math.round(S.kas * 0.8));
        const j = await choose('you', '(Apa yang kau lakukan?)', [
          `Bayar ${fmt(pay)} sekarang dan minta keringanan untuk sisanya.`,
          'Ambil pinjaman baru untuk menutup yang lama, supaya penagih berhenti menelepon.',
          'Jangan angkat telepon dulu sampai uangnya cukup.',
        ]);
        if (j === 0) {
          R.pinjolPay(S, pay);
          R.applyEffects(S, { energi: -8, integritas: 5 });
          extra.push(['Cicilan pinjol', -pay]);
          if (R.pinjolActive(S)) {
            await say('📱 KilatDana', `Pembayaran diterima. Permohonan keringanan DITOLAK. Sisa tagihan ${fmt(S.pj.bal)} tetap dikenakan bunga dan denda.`);
            await say(api.mama, 'Mama dengar soal tagihan itu. Kau tidak lari, Nak. Itu yang penting. Kita hadapi sama-sama.');
          } else await api.pinjolPaidCheck();
        } else if (j === 1) {
          R.pinjolAdd(S, 6_000_000);
          R.applyEffects(S, { energi: -25, integritas: -5 });
          S.flags.galiLubang = true;
          await say('📱 CepatCair', `Selamat! Pinjaman Anda disetujui. Dana dikirim langsung ke KilatDana. Tagihan baru: ${fmt(S.pj.bal)}, tenor 30 hari.`);
          await say('narrator', 'Penagih yang lama berhenti menelepon. Penagih yang baru mulai besok pagi. Bunganya lebih tinggi.');
        } else {
          R.applyEffects(S, { kepercayaan: -10, energi: -20, integritas: -10 });
          await say('narrator', 'Penagih menghubungi teman-teman di kontak HP-mu. Kabarnya menyebar di kampung.');
        }
        R.addInsight(S, 'Hadapi utang dengan jujur; jangan gali lubang tutup lubang.');
      }
    }

    if (b7.week === 4) {
      const g = tt.generosity;
      await say(g.who, g.text);
      const i = await choose('you', '(Bagaimana?)', ['Berikan kali ini, tidak usah dibayar', 'Silakan ambil dulu, bayar kalau sudah ada', 'Tolak dengan sopan']);
      const val = Math.round(R.effectivePrice(S) * E().perOrder * wf());
      if (i === 0) { R.applyEffects(S, { kas: -val, kepercayaan: 4, integritas: 2 }); extra.push(['Diberikan cuma-cuma', -val]); }
      if (i === 1) R.applyEffects(S, { kepercayaan: 3 });
      await say(yoh(), i === 2
        ? 'Itu hakmu. Usaha bukan lembaga amal. Tapi ingat wajah orang-orang ini; kampung kecil saling mengingat.'
        : 'Memberi itu bukan kewajiban dagang. Tapi saya belajar, tangan yang terbuka jarang benar-benar kekurangan.');
      if (b7.pending) {
        R.applyEffects(S, { kas: b7.pending });
        extra.push(['Pelunasan pesanan besar', b7.pending]);
        b7.pending = 0;
      }
    }

    const w = computeWeek(b7.week, { closed });
    w.extra = extra;
    await closeWeek(w);

    if (b7.week === 4) {
      const month = S.b7.weeks.reduce((a, x) => a + x.laba, 0);
      await say(yoh(), `Satu bulan selesai. Laba operasionalmu ${fmt(month)}. Sekarang, berapa yang kau ambil untuk dirimu sendiri?`);
      const i = await choose('you', '(Gaji untuk diri sendiri)', [
        'Ambil seluruh laba bulan ini. Keluarga sudah lama menunggu.',
        'Ambil sepertiga, sisanya disimpan untuk usaha.',
        'Tidak ambil apa-apa dulu. Usaha ini masih muda.',
      ]);
      b7.salary = ['semua', 'tetap', 'nol'][i];
      if (i === 0) {
        R.applyEffects(S, { kas: -Math.max(0, month) });
        await say(yoh(), 'Usahamu sekarang tidak punya cadangan. Satu minggu sepi, kau sudah kesulitan.');
      } else if (i === 1) {
        R.applyEffects(S, { kas: -Math.max(0, Math.round(month / 3)), energi: 10 });
        await say(yoh(), 'Itu sehat. Kau dihargai, usahamu juga punya napas.');
      } else {
        R.applyEffects(S, { energi: -10 });
        await say(api.mama, 'Nak, uang belanja rumah minggu ini kurang. Mama tidak mengeluh, cuma mau kau tahu.');
      }
      R.addInsight(S, 'Gaji dirimu dengan wajar; usaha dan keluarga sama-sama perlu dijaga.');
      S.chapter = 8;
      api.save();
      api.updateHud();
      await api.banner(8);
      return;
    }
    b7.week++;
    api.save();
  }

  // ================= BAB 8 · EVALUASI =================
  function kpi() {
    const w = S.b7.weeks;
    const omzet = w.reduce((a, x) => a + x.revenue, 0);
    const laba = w.reduce((a, x) => a + x.laba, 0);
    const margin = omzet ? Math.round((laba / omzet) * 100) : 0;
    const repeat = Math.max(10, Math.min(95, 40 + (S.kepercayaan - 50)));
    const cac = S.b6.newCust ? Math.round(S.b6.cost / S.b6.newCust) : 0;
    return { omzet, laba, margin, repeat, cac, newCust: S.b6.newCust };
  }

  function dashHtml(k) {
    const w = S.b7.weeks;
    const max = Math.max(...w.map((x) => x.revenue), 1);
    const bars = w.map((x) => `
      <div style="display:grid;grid-template-columns:72px 1fr 100px;gap:8px;align-items:center;font-size:13px">
        <span>Minggu ${x.week}</span>
        <i style="display:block;height:20px;border-radius:7px;background:#e3edf3;overflow:hidden;position:relative">
          <em style="position:absolute;inset:0 auto 0 0;width:${(x.revenue / max) * 100}%;background:#9fd8f0"></em>
          <em style="position:absolute;inset:0 auto 0 0;width:${(Math.max(0, x.laba) / max) * 100}%;background:#2fbf7a"></em>
        </i>
        <b style="text-align:right">${fmt(x.laba)}</b>
      </div>`).join('');
    return `<h3>Dasbor Bulan Pertama</h3>
      <div class="grid">
        <div><b>${fmt(k.omzet)}</b>Omzet</div><div><b>${fmt(k.laba)}</b>Laba</div>
        <div><b>${k.margin}%</b>Margin</div><div><b>${k.repeat}%</b>Pembeli kembali</div>
        <div><b>${k.newCust}</b>Pelanggan baru</div><div><b>${k.cac ? fmt(k.cac) : 'Rp 0'}</b>Biaya promosi per pelanggan</div>
        <div><b>${fmt(S.kas)}</b>Kas</div><div><b>${S.energi}</b>Energi</div>
      </div>
      <h3>Omzet (biru) dan laba (hijau) per minggu</h3><div style="display:grid;gap:7px">${bars}</div>
      ${S.utang ? `<p class="note" style="margin-top:10px">Sisa utang: <b>${fmt(S.utang)}</b></p>` : ''}`;
  }

  async function evaluation() {
    const k = kpi();
    await say(yoh(), 'Duduk. Kita lihat angkanya bersama. Angka itu tidak menghakimi, Nak. Dia cuma jujur.');
    await showModal(dashHtml(k), 'Lanjut');
    const issues = [
      { key: 'margin', label: `Margin ${k.margin}%: untung per pesanan tipis`, bad: k.margin < 15 ? 3 - k.margin / 10 : 0 },
      { key: 'repeat', label: `Hanya ${k.repeat}% pembeli kembali`, bad: k.repeat < 60 ? (60 - k.repeat) / 10 : 0 },
      { key: 'energi', label: `Energimu tinggal ${S.energi}`, bad: S.energi < 40 ? (40 - S.energi) / 10 : 0 },
      { key: 'utang', label: `Masih ada utang ${fmt(S.utang)}`, bad: S.utang > 0 ? 3 : 0 },
      { key: 'tumbuh', label: 'Semua cukup sehat; tinggal tumbuh pelan-pelan', bad: 0.5 },
    ];
    const worst = issues.slice().sort((a, b) => b.bad - a.bad)[0];
    const shown = R.shuffle(issues.filter((x) => x.bad > 0 || x.key === 'tumbuh').slice(0, 4));
    if (!shown.includes(worst)) shown[0] = worst;
    const i = await choose(yoh(), 'Menurutmu, apa yang paling perlu diperhatikan bulan depan?', shown.map((x) => x.label));
    if (shown[i] === worst) {
      sfx.fact();
      await say(yoh(), 'Tepat. Kau membaca angkamu sendiri dengan jujur. Banyak orang menghindari bagian ini.');
    } else {
      await say(yoh(), `Itu juga penting. Tapi kalau saya lihat, yang paling mendesak: ${worst.label.toLowerCase()}.`);
    }
    R.addInsight(S, 'Evaluasi dengan angka: omzet, laba, margin, pembeli kembali, biaya promosi.');
    const d = await choose(yoh(), 'Sekarang keputusanmu untuk bulan depan.', [
      'Lanjut, dan tambah kapasitas pelan-pelan',
      'Ubah arah: fokus pada pelanggan dan produk yang paling menguntungkan',
      'Berhenti dengan sehat: lunasi kewajiban, simpan pelajarannya',
    ]);
    S.b8.decision = ['lanjut', 'ubah', 'berhenti'][d];
    const healthy = k.laba > 0 && S.integritas >= 50;
    if (d === 0) await say(yoh(), healthy ? 'Masuk akal. Tumbuh pelan itu bukan lambat; itu supaya akarnya kuat.' : 'Boleh, tapi perbaiki dulu yang bocor. Kalau tidak, makin besar makin bocor.');
    if (d === 1) await say(yoh(), 'Mengubah arah bukan tanda gagal. Itu tanda kau mendengar data dan pembeli.');
    if (d === 2) await say(yoh(), 'Berhenti dengan sehat itu butuh keberanian. Usahanya selesai, tapi dirimu tidak. Pelajarannya ikut kau bawa.');
    await say(yoh(), 'Pulanglah. Mama pasti mau dengar ceritamu.');
    S.b8.evaluated = true;
    api.save();
  }

  function endingKey() {
    const startNet = S.flags.modal === 'tabungan' ? 3_000_000 : (S.flags.modal === 'kecil' || S.flags.modal === 'mama') ? 500_000 : -4_000_000;
    const net = S.kas - S.utang - (S.utangMama || 0);
    if (S.integritas < 45) return 'kosong';
    if (S.b7.rest === '7' && S.energi < 50) return 'lelah';
    if (S.integritas >= 65 && S.kepercayaan >= 60 && net >= startNet) return 'setia';
    if (S.integritas >= 60 && net < startNet) return 'utuh';
    return 'belajar';
  }

  async function finale() {
    const key = endingKey();
    const en = X.ENDINGS[key];
    S.b8.ending = key;
    await say(api.mama, 'Duduk sini. Ceritakan semuanya dari awal.');
    await say('narrator', 'Kau bercerita: tentang keluhan warga, wawancara, harga yang hampir salah, lapak pertama, pelanggan yang marah dan yang berterima kasih.');
    await say(api.mama, en.mama);
    if (S.b8.decision === 'berhenti') await say(api.mama, 'Dan kalau usaha ini berhenti, itu bukan akhir. Tuhan sanggup memakai semua yang kau alami, termasuk kegagalan, untuk membentukmu.');
    else await say(api.mama, 'Besok kerja lagi. Tapi malam ini, kita makan dulu.');
    await api.mamaPay(1);
    S.chapter = 9;
    api.save();
    api.updateHud();
    await api.discuss(8);
    await finalScreen(en);
    if (S.stopped) return;
    await say(api.mama, 'Istirahatlah. Besok hari baru.');
    await api.banner(9);
  }

  async function finalScreen(en) {
    const flags = [];
    if (S.flags.mengaku || S.flags.mengakuTelat) flags.push('🤝 Kau mengakui kesalahan dan memperbaikinya.');
    if (S.b6.goodCS) flags.push('💬 Kau menangani keluhan dengan rendah hati.');
    if (S.b7.sop) flags.push('📋 Kau menulis SOP sehingga usaha tidak bergantung padamu saja.');
    if (S.b7.rest === '6') flags.push('🌿 Kau menyisakan satu hari untuk ibadah, istirahat dan keluarga.');
    if (S.b7.oplosan) flags.push(S.topic === 'es' ? '⚠️ Kau sempat memakai cetakan yang lebih kecil dari yang dijanjikan.' : '⚠️ Kau sempat memakai bahan murah yang tidak sesuai janji.');
    if (S.flags.galiLubang) flags.push('💳 Kau menutup utang dengan utang baru.');
    document.getElementById('dialog').hidden = true;
    const body = document.getElementById('modalBody');
    document.getElementById('modalClose').hidden = true;
    body.innerHTML = `
      <p style="text-align:center;font:600 14px Fredoka,sans-serif;color:#148a80">AKHIR MUSIM PERTAMA</p>
      <h3 style="text-align:center;font-size:30px;margin:4px 0 8px">${en.title}</h3>
      <p class="note">${en.text}</p>
      <div class="grid" style="margin-top:10px">
        <div><b>${fmt(S.kas)}</b>Kas</div><div><b>${S.utang ? fmt(S.utang) : '—'}</b>Utang</div>
        <div><b>${S.kepercayaan}</b>Kepercayaan</div><div><b>${S.integritas}</b>Integritas</div>
      </div>
      ${flags.length ? `<h3>Jejak keputusanmu</h3><ul>${flags.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}
      <h3>Sembilan pelajaran merintis usaha</h3><ul>${X.ALL_LESSONS.map((t) => `<li class="fact">${t}</li>`).join('')}</ul>
      <div class="row"><button class="big" id="roam">Lanjut ke Musim Kedua</button><button class="big alt" id="again">Berhenti di sini</button></div>`;
    document.getElementById('modal').hidden = false;
    api.setModalOpen(true);
    sfx.chapter();
    await new Promise((r) => {
      document.getElementById('again').onclick = async () => { if (await api.askStop(1, 'Musim Kedua: tumbuh, karyawan, dan pilihan besar')) { api.stopStory(1); r(); } };
      document.getElementById('roam').onclick = () => { document.getElementById('modal').hidden = true; api.setModalOpen(false); document.getElementById('modalClose').hidden = false; r(); };
    });
  }

  // ================= INTEGRASI =================
  function talkOverride(n) {
    if (S.chapter === 6) {
      if (n.def.id === 'ani') return aniWeek;
      if (n.kind === 'omyos') return async () => say(yoh(), 'Saya tidak paham Instagram, Nak. Tanya Ani di kos putri. Anak itu pintar sekali soal HP.');
    }
    if (S.chapter === 7 && n.kind === 'omyos') return async () => say(yoh(), `Tutup buku di lapakmu tiap akhir minggu. Sekarang minggu ${S.b7.week}.`);
    if (S.chapter === 8) {
      if (n.kind === 'omyos') return S.b8.evaluated ? async () => say(yoh(), 'Pulanglah dulu. Mama menunggu.') : evaluation;
      if (n.kind === 'mama' && S.b8.evaluated) return finale;
    }
    if (S.chapter >= 6 && n.def.id === 'ani' && S.chapter > 6) return async () => say(ani(), 'Promosinya jalan terus, Kak. Jangan lupa balas pesan pelanggan, ya!');
    return null;
  }

  function interactables() {
    if (S.chapter === 7) return [{ x: stallPoint.x, z: stallPoint.z, label: `📒 Tutup buku Minggu ${S.b7.week}`, fn: stallWeek }];
    return [];
  }

  function objective() {
    if (S.chapter === 6) return { text: `Belajar promosi dengan Ani di Kos Putri · Minggu ${Math.min(3, S.b6.week)}/3`, target: ani() };
    if (S.chapter === 7) return { text: `Jalankan lapak, tutup buku di lapakmu · Minggu ${S.b7.week}/4`, target: stallPoint };
    if (S.chapter === 8) return S.b8.evaluated ? { text: 'Pulang dan ceritakan semuanya kepada Mama', target: api.mama } : { text: 'Evaluasi bulan pertama bersama Om Yoh', target: yoh() };
    return { text: 'Cerita selesai. Jalan-jalan bebas, atau main lagi.', target: null };
  }

  function markerFor(n) {
    if (S.chapter === 6) return n.def.id === 'ani' ? ['★', '#f39a2e'] : [null];
    if (S.chapter === 7) return [null];
    if (S.chapter === 8) {
      if (n.kind === 'omyos' && !S.b8.evaluated) return ['★', '#f39a2e'];
      if (n.kind === 'mama' && S.b8.evaluated) return ['★', '#f39a2e'];
      return [null];
    }
    return [null];
  }

  function update(dt, t) {
    stallMarker.set(S.chapter === 7 ? '★' : null, '#f39a2e');
    stallMarker.position.y = 3.6 + Math.sin(t * 3) * 0.08;
  }

  return { talkOverride, interactables, objective, markerFor, update };
}
