// Musim Ketiga: "Mewariskan". Bab 14 (Pesaing yang Tumbang), Bab 15 (Banjir Rob),
// Bab 16 (Aplikasi dan Komisi), Bab 17 (Om Yoh Pamit), Bab 18 (Murid Pertama) dan ending musim ketiga.
import * as R from './rules.js';
import { FRANCHISE } from './content913.js';

const NPC3 = {
  udin: { id: 'udin', name: 'Pak Udin', role: 'Pemilik lapak sebelah', pos: [24.2, 16.0], heading: 0.4, look: { shirt: 0x2f332c, pants: 0x2e2f3a, head: 'cap', headColor: 0x2e3340, visor: 0xe8a92a, hair: 0x1e1a16, mood: 'stern', pose: 'cross' } },
  laras: { id: 'laras', name: 'Laras', role: 'Perwakilan aplikasi AntarIn', pos: [-3.4, 1.0], heading: 0.2, look: { shirt: 0xf1eee6, jacket: 0x19a463, pants: 0x1f1f2a, head: 'bun', hair: 0x2a1a10, prop: 'tablet' } },
  dina: { id: 'dina', name: 'Dina', role: 'Adik Ani, baru lulus kuliah', pos: [-5.2, 3.8], heading: 0.6, look: { shirt: 0xf2a541, pants: 0x34344a, head: 'long', hair: 0x1a1210 } },
};

const FLOOD = {
  katering: { help: 'dapur umum di Balai Warga, tiga hari', thing: 'nasi bungkus' },
  es: { help: 'mengantar es ke posko, untuk menyimpan bantuan makanan dan obat-obatan, karena listrik di sana padam', thing: 'balok' },
  laundry: { help: 'mencuci pakaian dan selimut para pengungsi', thing: 'karung cucian' },
};

// Aplikasi pesan-antar di Bab 16.
const APPS = {
  antar: {
    name: 'AntarIn', role: 'Perwakilan aplikasi pesan-antar AntarIn',
    pitch: 'Halo! Saya Laras dari AntarIn. Kami lihat usahamu punya ulasan bagus. Mau gabung? Pesanan bisa naik dua kali lipat.',
    terms: 'Komisinya 20% per pesanan. Ada biaya promosi wajib 5%. Satu lagi: harga di aplikasi harus sama dengan harga di lapak.',
    data: 'Data pelanggan yang pesan lewat aplikasi tercatat di sistem kami, ya. Itu standar.',
    opts: ['Gabung penuh. Semua pesanan lewat aplikasi.', 'Gabung, tapi harga di aplikasi saya naikkan 25% untuk menutup komisi.', 'Tidak gabung. Tetap dengan pelanggan kampung.'],
    partialNote: 'Laras tersenyum. Dia tidak menyebut lagi soal harga yang harus sama.',
    partialLine: 'Selisih harga di aplikasi (+25%)',
    rival: 'Sayang sekali. Lapak sebelah sudah gabung, lho.',
    why8: 'Pesanan dari aplikasi mengalir deras. Tapi setiap pesanan dipotong komisi.',
    frozen: 'Akun AntarIn-mu dibekukan sebulan karena harga di aplikasi tidak sama dengan harga di lapak. Itu ada di poin 7.2 syarat kemitraan.',
    flagPartial: '📱 Kau bergabung dengan aplikasi dan menaikkan harga di sana.',
    objective: 'Seseorang dari aplikasi pesan-antar mencarimu di plaza',
  },

};

const ENDINGS3 = {
  warisan: {
    title: 'Warisan yang Hidup',
    text: 'Yang kau wariskan bukan lapak atau uang, tapi cara berpikir. Dina akan jatuh dan bangun sendiri, dan dia tahu harus mulai dari mana.',
    yoh: 'Dulu saya kira yang saya tinggalkan cuma warung tua. Ternyata yang saya tinggalkan itu kau.',
  },
  setia: {
    title: 'Setia dalam Hal Kecil',
    text: 'Usahamu tidak menjadi legenda. Tapi setiap bulan pembukuannya jujur, pelanggannya dilayani, dan orang-orang di sekitarmu tidak dikorbankan.',
    yoh: 'Hal kecil yang dijaga baik-baik itu yang membuat orang percaya pada hal besar.',
  },
  murid: {
    title: 'Masih Belajar Mengajar',
    text: 'Kau ingin menolong Dina, tapi kau lebih sering memberi jawaban daripada bertanya. Dia berjalan dengan kakimu, bukan kakinya sendiri.',
    yoh: 'Mengajar itu lebih sulit daripada berdagang, Nak. Saya juga butuh empat puluh tahun.',
  },
  menara: {
    title: 'Menara yang Sepi',
    text: 'Usahamu berdiri tinggi. Tapi orang-orang kampung tidak lagi datang untuk bercerita, hanya untuk membeli, dan sebagian sudah berhenti membeli.',
    yoh: 'Saya tidak bisa menyerahkan timbangan ini dengan tenang. Tapi saya tetap akan menyerahkannya. Mungkin suatu hari kau mengerti kenapa.',
  },
  terhimpit: {
    title: 'Terhimpit, Tapi Belum Selesai',
    text: 'Utang masih lebih besar dari kas. Musim ini berat. Tapi kau masih membuka lapak setiap pagi, dan itu bukan hal kecil.',
    yoh: 'Orang yang jatuh tidak selalu kalah, Nak. Yang kalah itu yang berhenti jujur.',
  },
};

const LESSONS3 = [
  'Cara kita memperlakukan pesaing yang jatuh menunjukkan siapa kita sebenarnya.',
  'Saat bencana, harga yang adil adalah bentuk kasih kepada sesama.',
  'Platform besar memberi jangkauan, tapi selalu meminta sesuatu sebagai gantinya. Baca syaratnya.',
  'Usaha yang sehat tidak bergantung pada satu orang, termasuk pemiliknya, dan menghidupi lebih dari pemiliknya.',
  'Tahu kapan cukup adalah kebebasan. Om Yoh berhenti bukan karena kalah, tapi karena tidak lagi perlu menumpuk.',
  'Mentor yang baik bertanya, bukan memberi jawaban.',
  'Menolong orang muda bukan berarti menanggung semua risikonya.',
  'Kejujuran yang diwariskan lebih berharga daripada aset yang diwariskan.',
];

export function installBab1418(api, core) {
  const { S, say, choose, toast, sfx } = api;
  const fmt = R.rupiah;
  const s2 = core.s2;
  const s3 = () => {
    if (!S.s3 || S.s3.ph === undefined) S.s3 = { started: false, ph: '', udin: null, price: null, free: false, help: null, staffFlood: null, app: null, frozen: false, warung: null, mentor: 0, answers: [], ending: null, loanBack: 0 };
    return S.s3;
  };
  const yoh = () => api.omyos;
  const FK = () => FRANCHISE[S.topic].name;
  const APP = () => APPS.antar;
  const npc = {};
  for (const k of Object.keys(NPC3)) npc[k] = api.spawn(NPC3[k], 's3');

  // ---------- kaitan ke perhitungan bulanan ----------
  core.hooks.pre.push((x) => {
    const t = s3();
    if (S.chapter < 14) return;
    const cap0 = s2().cap0;
    if (t.udin === 'murah' || t.udin === 'adil') { x.demand *= 1.15; x.cap += cap0 * 0.35; }
    if (t.udin === 'mitra') { x.demand *= 1.15; x.cap += cap0 * 0.6; }
    if (t.udin === 'tolak') x.demand *= 0.92;
    if (x.month === 7) {
      x.demand *= 1.3;
      x.bahan *= 1.4;
      if (t.price === 'naik') x.priceMult *= 1.3;
      if (t.help === 'penuh') x.demand *= 0.85;
      if (t.staffFlood === 'cuti' || t.staffFlood === 'pinjam') x.cap -= cap0 * 0.15;
    }
    if (x.month >= 8 && t.app) {
      if (t.app === 'penuh') x.demand *= 1.6;
      if (t.app === 'sebagian') x.demand *= x.month === 9 && t.frozen ? 1 : 1.35;
      if (t.app === 'tidak') x.demand *= 0.94;
    }
  });
  core.hooks.post.push((x) => {
    const t = s3();
    if (S.chapter < 14) return;
    const add = (label, v) => { x.lines.push([label, v]); x.total += v; };
    if (t.udin === 'mitra') add('Bagian Pak Udin sebagai mitra', -1_800_000);
    if (t.udin === 'murah' || t.udin === 'adil') add('Sewa tempat lapak kedua', -400_000);
    if (x.month === 7) {
      const units = Math.round(s2().cap0 * 0.12);
      if (t.free) add(`${units} ${core.W().thing} gratis untuk pengungsi`, -Math.round(units * x.c));
      if (t.help === 'penuh') add(`Bahan untuk ${FLOOD[S.topic].help.split(',')[0]}`, -Math.round(units * 1.5 * x.c));
      if (t.help === 'sebagian') add('Bahan untuk membantu posko', -Math.round(units * 0.7 * x.c));
      if (t.staffFlood === 'pinjam') add(`Pinjaman tanpa bunga untuk ${core.staffName() || 'karyawan'}`, -1_000_000);
    }
    if (x.month >= 8 && t.loanBack > 0) { const p = Math.min(250_000, t.loanBack); t.loanBack -= p; add('Cicilan pinjaman karyawan kembali', p); }
    if (x.month >= 8 && t.app === 'penuh') add(`Komisi dan biaya promosi ${APP().name} (25%)`, -Math.round(x.revenue * 0.8 * 0.25));
    if (x.month >= 8 && t.app === 'sebagian' && !(x.month === 9 && t.frozen)) {
      const share = x.revenue * 0.4;
      add(`Komisi ${APP().name} (25%)`, -Math.round(share * 0.25));
      add(APP().partialLine, Math.round(share * 0.25));
    }
    if (x.month >= 9 && t.warung === 'jaga') add('Laba warung Om Yoh', 1_500_000);
    if (x.month >= 9 && t.warung === 'serahkan') add('Laba warung Om Yoh (dijalankan orang lain)', 900_000);
  });
  core.hooks.energy = (month) => {
    const t = s3();
    let e = 0;
    if (month >= 9 && t.warung === 'jaga') e -= 10;
    if (month >= 8 && t.app === 'penuh') e -= 6;
    if (month === 7 && t.help === 'penuh') e -= 10;
    return e;
  };
  core.hooks.why = (month) => {
    const t = s3();
    if (month === 6) return t.udin === 'tolak' ? `Lapak Pak Udin dibeli ${FK()}. Sekarang mereka punya dua tempat di pasar.` : null;
    if (month === 7) return 'Banjir rob. Bahan langka dan mahal, tapi kebutuhan orang melonjak.';
    if (month === 8 && t.app === 'penuh') return APP().why8;
    if (month === 9 && t.frozen) return APP().frozen;
    return null;
  };

  async function nextChapter(n) {
    S.chapter = n;
    s3().ph = '';
    api.save();
    api.updateHud();
    await api.banner(n);
  }

  // ================= BAB 14 · PESAING YANG TUMBANG =================
  async function intro14() {
    const t = s3();
    const t2 = s2();
    if (t2.sold) {
      await say('narrator', 'Setahun berlalu. Pak Gunawan menutup usahanya di kampung; pelanggan lama tidak mau kembali kepada orang yang tidak mereka kenal.');
      await say('narrator', 'Kau membuka lagi dari kecil, di lapak yang sama.');
      Object.assign(t2, { sold: false, staff: null, branch: null, manager: null, kurLeft: 0, contract: false });
      if (S.kas < 2_000_000) {
        R.applyEffects(S, { kas: 2_000_000, utang: 2_000_000 });
        await say(api.mama, 'Ini tabungan Mama, Rp 2 juta. Kembalikan kalau sudah ada. Tanpa bunga.');
      }
    } else {
      await say('narrator', `Musim berganti. ${FK()} masih berdiri di jalan poros. Usahamu bertahan, walau tidak lagi semudah dulu.`);
    }
    await say('narrator', 'Di HP-mu, Bayu mengunggah foto outlet keduanya. Seratus dua puluh komentar. Kau menatapnya lebih lama dari yang kau mau.');
    await say(yoh(), 'Kau lihat lapak Pak Udin? Sudah tiga hari tidak buka. Dia duduk saja di depannya dari pagi.');
    await say(yoh(), 'Dulu dia pesaingmu. Sekarang dia orang yang sedang jatuh. Datangi dia.');
    t.started = true;
    t.ph = 'udin';
    api.save();
    api.updateHud();
  }

  async function talkUdin() {
    const t = s3();
    await say(npc.udin, 'Dua puluh dua tahun saya buka lapak ini. Usaha besar itu datang, dan dalam setahun saya habis.');
    if (S.flags.sindirAt === 1) await say(npc.udin, 'Kau juga yang dulu berbisik ke pembeli saya, waktu kau belum buka. Saya ingat suaramu.');
    if (s2().listUsed) await say(npc.udin, 'Kau ingat waktu bekas pegawai saya membawa pelanggan saya ke tempatmu? Saya tidak dendam. Tapi saya tidak lupa.');
    await say(npc.udin, 'Utang di bank harus lunas bulan ini, dan anak saya mau kuliah. Lapak dan semua alatnya saya jual Rp 15 juta. Harga aslinya lebih dari Rp 25 juta.');
    await say(npc.udin, `${FK()} juga sudah menawar. Tapi saya lebih suka kalau lapak ini jatuh ke orang kampung sendiri.`);
    const opts = [
      { k: 'murah', label: 'Tawar sampai Rp 8 juta. Dia tidak punya banyak pilihan.', disabled: S.kas < 8_000_000 },
      { k: 'adil', label: 'Beli dengan harga yang dia minta, Rp 15 juta.', disabled: S.kas < 15_000_000 },
      { k: 'mitra', label: 'Ajak dia bergabung: lapaknya jadi bagian usahamu, dia ikut bekerja dan berbagi laba.' },
      { k: 'tolak', label: 'Tidak usah. Itu bukan urusanku.' },
    ];
    const i = await choose('you', '(Bagaimana?)', opts.map((o) => ({ label: o.label, disabled: o.disabled })));
    t.udin = opts[i].k;
    if (t.udin === 'murah') {
      R.applyEffects(S, { kas: -8_000_000, integritas: -8 });
      await say(npc.udin, '...Ya sudah. Delapan juta. Saya tidak punya waktu untuk menunggu yang lain.');
      await say('narrator', 'Dia menyerahkan kunci tanpa melihat wajahmu. Seminggu kemudian, ceritanya sampai ke warung Om Yoh.');
    } else if (t.udin === 'adil') {
      R.applyEffects(S, { kas: -15_000_000, integritas: 4, kepercayaan: 3 });
      await say(npc.udin, 'Terima kasih. Kau tidak memanfaatkan saya waktu saya jatuh. Itu tidak akan saya lupa.');
    } else if (t.udin === 'mitra') {
      R.applyEffects(S, { integritas: 6, kepercayaan: 4 });
      await say(npc.udin, 'Bekerja dengan bekas pesaing? ...Umur saya sudah tidak muda untuk gengsi. Saya mau.');
      await say('narrator', 'Pak Udin akan menerima bagian tetap dari laba setiap bulan. Dia juga membawa pengalaman dua puluh dua tahun, dan kebiasaan-kebiasaan lamanya.');
    } else {
      await say(npc.udin, 'Saya mengerti. Usaha itu memang bukan lembaga sosial.');
      await say('narrator', `Seminggu kemudian, lapak Pak Udin dicat merah dan kuning. ${FK()} sekarang punya dua tempat di pasar.`);
      api.setCompSign(1, FRANCHISE[S.topic].sign2);
    }
    R.addInsight(S, LESSONS3[0]);
    t.ph = 'close';
    api.save();
    api.updateHud();
  }

  // ================= BAB 15 · BANJIR ROB =================
  async function flood15() {
    const t = s3();
    await say('narrator', 'Malam itu air laut naik lebih tinggi dari biasanya. Pagi harinya, separuh kampung terendam setinggi lutut.');
    await say(yoh(), 'Pemasok bilang harga bahan naik 40 persen. Jalan ke kota terputus dua hari. Orang butuh barangmu lebih dari biasanya.');
    await say(yoh(), 'Lapak sebelah sudah menaikkan harga. Kata mereka, bahan memang mahal. Dan itu tidak salah.');
    const i = await choose('you', '(Harga bulan ini?)', [
      'Naikkan 30%. Bahan memang mahal, dan semua orang juga naik.',
      'Harga tetap, walau untungnya tipis atau malah rugi.',
      'Harga tetap, dan sebagian disisihkan gratis untuk pengungsi.',
    ]);
    t.price = i === 0 ? 'naik' : 'tetap';
    t.free = i === 2;
    if (i === 0) R.applyEffects(S, { kepercayaan: -8, integritas: -5 });
    if (i === 2) R.applyEffects(S, { kepercayaan: 6, integritas: 3 });
    R.addInsight(S, LESSONS3[1]);
    t.ph = 'rt';
    api.save();
    api.updateHud();
  }

  async function talkBasri15() {
    const t = s3();
    const f = FLOOD[S.topic];
    await say(api.basri, `Nak, posko di Balai Warga kewalahan. Kami butuh orang untuk ${f.help}. Saya tahu usahamu juga sedang berat.`);
    const i = await choose('you', '(Bagaimana?)', [
      'Bantu penuh. Lapak tutup tiga hari.',
      'Bantu sebagian, setelah jam kerja.',
      'Maaf, Pak. Usaha saya juga sedang susah.',
    ]);
    t.help = ['penuh', 'sebagian', 'tolak'][i];
    if (i === 0) R.applyEffects(S, { kepercayaan: 8, integritas: 4 });
    if (i === 1) R.applyEffects(S, { kepercayaan: 4, energi: -8 });
    if (i === 2) { R.applyEffects(S, { kepercayaan: -4 }); await say(api.basri, 'Saya mengerti. Semua orang sedang susah.'); }
    if (i < 2) await say(api.basri, 'Terima kasih. Orang-orang ini tidak akan lupa siapa yang datang waktu air naik.');
    const sn = core.staffNpc();
    if (sn) {
      await say(sn, `Kak... rumah saya kebanjiran. Kasur dan lemari rusak. Saya mau minta izin beberapa hari.`);
      const j = await choose('you', '(Bagaimana?)', [
        'Cuti seminggu dengan gaji penuh, dan pinjaman tanpa bunga Rp 1 juta.',
        'Cuti seminggu, tapi tanpa gaji untuk hari itu.',
        'Maaf, justru sekarang sedang ramai. Usahakan tetap masuk.',
      ]);
      t.staffFlood = ['pinjam', 'cuti', 'masuk'][j];
      if (j === 0) { s2().tim = Math.min(100, s2().tim + 15); t.loanBack = 1_000_000; }
      if (j === 1) s2().tim = Math.max(0, s2().tim - 4);
      if (j === 2) { s2().tim = Math.max(0, s2().tim - 18); await say(sn, '...Baik, Kak.'); }
    }
    t.ph = 'close';
    api.save();
    api.updateHud();
  }

  // ================= BAB 16 · APLIKASI DAN KOMISI =================
  async function talkLaras() {
    const t = s3();
    const A = APP();
    npc.laras.def.role = A.role;
    await say(npc.laras, A.pitch);
    await say(npc.laras, A.terms);
    await say(npc.laras, A.data);
    if (s3().udin === 'mitra') await say(npc.udin, 'Hati-hati. Pelanggan kita itu orang, bukan angka di layar. Tapi terserah kau, ini usahamu.');
    const i = await choose('you', '(Bagaimana?)', A.opts);
    t.app = ['penuh', 'sebagian', 'tidak'][i];
    if (i === 0) { R.applyEffects(S, { kepercayaan: -3 }); await say(npc.laras, 'Mantap! Akunmu aktif besok pagi.'); }
    if (i === 1) { t.frozen = true; await say(npc.laras, 'Oke, akunmu aktif besok.'); await say('narrator', A.partialNote); }
    if (i === 2) await say(npc.laras, A.rival);
    R.addInsight(S, 'Platform besar memberi jangkauan, tapi selalu meminta sesuatu sebagai gantinya. Baca syaratnya.');
    t.ph = 'close';
    api.save();
    api.updateHud();
  }

  // ================= BAB 17 · OM YOH PAMIT =================
  async function pamit17() {
    const t = s3();
    await say('narrator', 'Sore itu Om Yoh menutup warung lebih awal. Dia tidak menghitung uang. Dia hanya duduk di bangku, memandangi pasar.');
    await say(yoh(), 'Nak, saya mau berhenti berdagang.');
    await say(yoh(), 'Bukan karena sakit. Badan saya masih kuat mengangkat karung, walau tidak secepat dulu.');
    await say(yoh(), 'Bulan lalu, waktu menutup buku kas, saya sadar sesuatu. Uang saya sudah cukup sampai saya mati. Anak saya di Jakarta sudah berdiri sendiri. Dan ada satu utang budi lama saya ke seseorang, dari sebelum warung ini seramai sekarang — sampai hari ini, dia tidak pernah menagihnya.');
    await say(yoh(), 'Saya merasa cukup, Nak. Bukan capek. Cukup. Sisa hari saya mau saya pakai duduk di bangku ini, menyapa orang, dan mendengarkan anak-anak muda yang bingung mulai dari mana.');
    const q = await choose('you', '(Kau bertanya...)', [
      '"Kenapa tidak menggaji orang saja, Om? Om tinggal terima setoran tiap bulan."',
      '"Om yakin? Warung ini hidup Om."',
    ]);
    if (q === 0) {
      await say(yoh(), 'Banyak yang menyarankan begitu. Saya sudah pikir lama.');
      await say(yoh(), 'Kalau saya menggaji orang supaya saya tetap untung, warung ini jadi alat saya menumpuk sesuatu yang sudah tidak saya perlukan. Orang itu bekerja keras, dan hasilnya mengendap di rekening orang tua yang sudah cukup.');
    } else {
      await say(yoh(), 'Dulu iya. Empat puluh tahun saya pikir saya yang menjaga warung ini. Ternyata warung ini yang mengajari saya kapan cukup.');
    }
    await say(yoh(), 'Saya mau warung ini jadi tangga. Tempat orang muda mulai, dan tempat orang kampung dapat pekerjaan. Bukan celengan saya.');
    await say(yoh(), 'Kau mau meneruskannya?');
    const opts = [{ k: 'jaga', label: 'Mau. Saya yang jaga sendiri, walau harus membagi waktu dua tempat.' }];
    if (core.staffNpc()) opts.push({ k: 'serahkan', label: `Mau. ${core.staffName()} yang menjalankan sehari-hari, dan saya buka satu lowongan lagi untuk orang kampung.` });
    else if (s3().udin === 'mitra') opts.push({ k: 'serahkan', label: 'Mau, tapi Pak Udin yang menjalankan sehari-hari. Dia butuh pegangan setelah lapaknya tutup.' });
    else if (!s2().solo) opts.push({ k: 'rekrut', label: 'Mau. Saya buka lowongan dan cari orang kampung yang butuh kerja untuk menjaganya.' });
    opts.push({ k: 'jual', label: 'Saya tidak sanggup, Om. Lebih baik dijual, uangnya untuk masa tua Om.' });
    const i = await choose('you', '(Jawabmu?)', opts.map((o) => o.label));
    const k = opts[i].k;
    t.warung = k === 'rekrut' ? 'serahkan' : k;
    if (k === 'rekrut' || (k === 'serahkan' && core.staffNpc())) t.warungJob = true;
    if (t.warung === 'jaga') { R.applyEffects(S, { kepercayaan: 6, energi: -10 }); await say(yoh(), 'Terima kasih, Nak. Tapi ingat, saya menyerahkan warung ini bukan supaya kau makin sibuk. Kalau suatu hari kau sanggup menggaji orang, gajilah.'); }
    if (t.warung === 'serahkan') {
      R.applyEffects(S, { kepercayaan: 5 });
      if (core.staffNpc()) s2().tim = Math.min(100, s2().tim + 10);
      if (k === 'rekrut') await say('narrator', 'Minggu itu juga, Kak Mira, janda nelayan dari ujung dermaga, mulai menjaga warung. Om Yoh duduk di bangku dan mengajarinya membaca timbangan.');
      else if (core.staffNpc()) await say('narrator', 'Yang mengisi lowongan baru itu Kak Mira, janda nelayan dari ujung dermaga. Om Yoh mengajarinya membaca timbangan.');
      await say(yoh(), 'Itu yang saya harap. Warung yang bertahan harus menghidupi lebih dari pemiliknya.');
    }
    if (t.warung === 'jual') { await say(yoh(), 'Masa tua saya sudah cukup, Nak. Tapi saya lebih suka jawaban jujur daripada janji yang tidak bisa ditepati. Saya akan cari anak muda lain yang mau.'); }
    R.addInsight(S, LESSONS3[4]);
    await say(yoh(), 'Satu lagi, Nak. Bulan depan, adiknya Ani mau datang menemuimu. Dia mau mulai usaha. Sekarang giliranmu.');
    if (t.warung === 'serahkan') R.addInsight(S, LESSONS3[3], 'good');
    t.ph = 'close';
    api.save();
    api.updateHud();
  }

  // ================= BAB 18 · MURID PERTAMA =================
  async function talkDina() {
    const t = s3();
    await say(npc.dina, 'Kak! Saya Dina, adiknya Ani. Saya baru lulus. Saya mau usaha seperti Kakak. Tapi... mulai dari mana?');
    await say('narrator', 'Kau teringat Om Yoh. Dia tidak pernah memilihkan apa pun untukmu.');
    const rounds = [
      {
        q: 'Saya mau jual skincare online. Lagi viral, teman-teman saya juga pada jualan.',
        o: ['"Bagus! Kau pasti bisa. Yang penting semangat."', '"Jangan. Lebih baik ikut jejak saya, buka usaha seperti punya saya."', '"Sebelum produknya, ceritakan dulu: masalah siapa yang mau kau selesaikan?"'],
        good: 2,
        r: ['Siap, Kak! Hehe.', 'Hmm... tapi itu usaha Kakak. Saya tidak terlalu paham bidang itu.', 'Masalah siapa, ya? Saya belum pernah memikirkan itu. Teman-teman saya sering bingung kulitnya cocok pakai apa...'],
      },
      {
        q: 'Modalnya saya mau pinjam di aplikasi. Cair sehari.',
        o: [S.flags.pinjol ? '"Duduk dulu. Saya mau cerita apa yang terjadi waktu saya pakai pinjol."' : '"Pernah baca syarat-syaratnya sampai habis? Mari kita baca sama-sama."', '"Pakai saja, asal kau disiplin bayar."', '"Itu urusanmu. Saya tidak mau ikut campur."'],
        good: 0,
        r: ['...Saya tidak tahu sampai separah itu.', 'Oke, Kak!', 'Oh... ya sudah.'],
      },
      {
        q: 'Semua teman saya bilang ide saya bagus, Kak. Berarti sudah pasti laku, kan?',
        o: ['"Kalau semua bilang bagus, pasti bagus."', '"Biar saya yang tanya-tanya ke mereka untukmu."', '"Pujian itu gratis. Tanya mereka: bulan lalu sudah keluar uang berapa untuk itu?"'],
        good: 2,
        r: ['Yes!', 'Wah, makasih Kak. Kakak saja yang tanya, ya.', 'Hmm... ternyata cuma dua orang yang benar-benar beli tiap bulan.'],
      },
      {
        q: 'Minggu pertama sepi sekali, Kak. Cuma laku tiga. Saya mau berhenti saja.',
        o: ['"Mungkin memang bukan bakatmu."', '"Pasar memang naik-turun. Coba lihat angkanya, jangan perasaannya. Siapa tiga orang yang beli itu?"', '"Sini, saya pinjami uang supaya kau bisa jalan terus."'],
        good: 1,
        r: ['...Mungkin, ya.', 'Ketiganya teman kuliah yang sering jerawatan... Oh. Mungkin itu pasar saya.', 'Serius, Kak? Makasih! Nanti saya ganti kalau sudah laku.'],
      },
    ];
    let score = 0;
    for (const rd of rounds) {
      await say(npc.dina, rd.q);
      const i = await choose('you', '(Jawabmu?)', rd.o);
      if (i === rd.good) score++;
      t.answers.push(i === rd.good);
      await say(npc.dina, rd.r[i]);
      if (rd === rounds[3] && i === 2) { R.applyEffects(S, { kas: -2_000_000 }); R.addInsight(S, LESSONS3[6], 'bad'); }
    }
    t.mentor = score;
    await say('narrator', score >= 3 ? 'Dina pulang dengan buku catatan penuh pertanyaan, bukan jawaban.' : score === 2 ? 'Dina pulang dengan beberapa pertanyaan, dan beberapa jawaban yang kau berikan untuknya.' : 'Dina pulang bersemangat, dengan jawaban-jawaban yang kau pilihkan untuknya.');
    R.addInsight(S, 'Mentor yang baik bertanya, bukan memberi jawaban.');
    t.ph = 'close';
    api.save();
    api.updateHud();
  }

  async function gift18() {
    const t = s3();
    await say(yoh(), 'Nak. Ini timbangan saya. Yang dulu saya ceritakan waktu kau baru mulai. Yang dulu saya curangi.');
    await say(yoh(), 'Sudah lama dia jujur. Saya mau dia dipegang orang yang juga jujur.');
    if (S.integritas < 50) await say(yoh(), 'Saya tidak buta, Nak. Saya tahu apa saja yang terjadi beberapa tahun ini. Tapi dulu orang juga memberi saya kesempatan.');
    toast('⚖️ Timbangan tua Om Yoh', 'good');
    await say(yoh(), 'Dan ini, buku kas pertama saya. Isinya angka-angka tua. Halaman terakhirnya jangan dibaca sekarang. Nanti kau tahu kapan.');
    S.flags.bukuYoh = true;
    toast('📔 Buku kas tua Om Yoh', 'good');
    R.addInsight(S, LESSONS3[7], 'good');
    t.ph = 'mama';
    api.save();
  }

  function endingKey() {
    const t = s3();
    if (S.integritas < 50 || S.kepercayaan < 40) return 'menara';
    if (S.kas - S.utang < 0) return 'terhimpit';
    if (S.integritas >= 65 && t.mentor >= 3) return 'warisan';
    if (t.mentor <= 1) return 'murid';
    return 'setia';
  }

  async function finale18() {
    const t = s3();
    await say(api.mama, 'Duduk, Nak. Tadi Dina datang ke sini, mencarimu. Dia bilang mau mulai usaha.');
    await say(api.mama, 'Mama ingat waktu kau duduk di kursi yang sama, bertanya modalnya dari mana. Sekarang orang yang bertanya padamu.');
    const key = endingKey();
    t.ending = key;
    const en = ENDINGS3[key];
    await say(yoh(), en.yoh);
    S.chapter = 19;
    api.save();
    api.updateHud();
    await api.discuss(18);
    await finalScreen(en);
  }

  async function finalScreen(en) {
    const t = s3();
    const flags = [];
    flags.push({ murah: '🏚️ Kau membeli lapak Pak Udin dengan harga serendah mungkin.', adil: '🤝 Kau membeli lapak Pak Udin dengan harga yang dia minta.', mitra: '🤝 Kau mengajak Pak Udin, bekas pesaingmu, menjadi mitra.', tolak: `🚪 Kau membiarkan lapak Pak Udin jatuh ke ${FK()}.` }[t.udin] || '');
    if (t.price === 'naik') flags.push('📈 Saat banjir, kau menaikkan harga 30%.');
    if (t.free) flags.push('🍚 Saat banjir, kau memberi sebagian gratis untuk pengungsi.');
    if (t.help === 'penuh') flags.push('🌊 Kau menutup lapak tiga hari untuk membantu posko.');
    if (t.app) flags.push({ penuh: '📱 Kau bergabung penuh dengan aplikasi.', sebagian: APP().flagPartial, tidak: '🏘️ Kau tidak bergabung dengan aplikasi.' }[t.app]);
    if (t.warung) flags.push({ jaga: '🏪 Kau menjaga warung Om Yoh sendiri.', serahkan: '🏪 Kau menyerahkan warung Om Yoh kepada orang yang kau percaya.', jual: '🏪 Warung Om Yoh dijual untuk pengobatannya.' }[t.warung]);
    flags.push(`🧭 Dina: ${t.mentor}/4 jawabanmu berupa pertanyaan yang menuntunnya berpikir sendiri.`);
    document.getElementById('dialog').hidden = true;
    const body = document.getElementById('modalBody');
    document.getElementById('modalClose').hidden = true;
    body.innerHTML = `
      <p style="text-align:center;font:600 14px Fredoka,sans-serif;color:#148a80">AKHIR MUSIM KETIGA</p>
      <h3 style="text-align:center;font-size:30px;margin:4px 0 8px">${en.title}</h3>
      <p class="note">${en.text}</p>
      <div class="grid" style="margin-top:10px">
        <div><b>${fmt(S.kas)}</b>Kas</div><div><b>${S.utang ? fmt(S.utang) : '—'}</b>Utang</div>
        <div><b>${S.kepercayaan}</b>Kepercayaan</div><div><b>${S.integritas}</b>Integritas</div>
      </div>
      <h3>Jejak keputusanmu</h3><ul>${flags.filter(Boolean).map((x) => `<li>${x}</li>`).join('')}</ul>
      <h3>Delapan pelajaran mewariskan</h3><ul>${LESSONS3.map((x) => `<li class="fact">${x}</li>`).join('')}</ul>
      <div class="row"><button class="big alt" id="again3">Berhenti di sini</button><button class="big" id="roam3">Lanjut ke Musim Keempat</button></div>`;
    document.getElementById('modal').hidden = false;
    api.setModalOpen(true);
    sfx.chapter();
    await new Promise((r) => {
      document.getElementById('again3').onclick = async () => { if (await api.askStop(3, 'Musim Keempat: nama, kesuksesan, dan persembahan')) { api.stopStory(3); r(); } };
      document.getElementById('roam3').onclick = () => { document.getElementById('modal').hidden = true; api.setModalOpen(false); document.getElementById('modalClose').hidden = false; r(); };
    });
    if (S.stopped) return;
    await api.banner(19);
  }

  // ================= ALUR =================
  async function stallAction() {
    const ch = S.chapter;
    const next = {
      14: async () => { await say(yoh(), 'Bulan ini tenang. Nikmati selagi bisa. Musim hujan sebentar lagi.'); await nextChapter(15); },
      15: async () => { await say(yoh(), 'Air sudah surut. Orang kampung akan lama mengingat bulan ini, dan mengingat siapa berbuat apa.'); await nextChapter(16); },
      16: async () => { await say('narrator', 'Om Yoh tidak datang ke lapakmu minggu ini. Warungnya tutup dua hari.'); await nextChapter(17); },
      17: async () => { await say(yoh(), 'Adiknya Ani menunggumu di dekat plaza.'); await nextChapter(18); },
      18: async () => { await gift18(); },
    }[ch];
    if (next) await core.closeMonth(next);
  }

  function talkOverride(n) {
    if (S.chapter < 14) return null;
    const t = s3();
    const ch = S.chapter;
    if (n.kind === 'omyos') {
      if (ch === 14 && !t.started) return intro14;
      if (ch === 15 && !t.ph) return flood15;
      if (ch === 17 && !t.ph) return pamit17;
      return async () => say(yoh(), {
        14: 'Pak Udin ada di depan lapaknya.',
        15: t.ph === 'rt' ? 'Pak RT mencarimu, di dekat Balai Warga.' : 'Tutup buku di lapakmu kalau bulannya sudah selesai.',
        16: 'Ada orang dari aplikasi yang mencarimu di plaza.',
        17: 'Tutup buku di lapakmu. Saya istirahat dulu.',
        18: t.ph === 'mama' ? 'Pulanglah. Mamamu menunggu.' : 'Adiknya Ani sedang menunggumu.',
        19: 'Timbangan itu sekarang milikmu. Jaga baik-baik.',
      }[ch] || 'Hati-hati, Nak.');
    }
    if (n.kind === 'mama' && ch === 18 && t.ph === 'mama') return finale18;
    if (n.def && n.def.id === 'basri' && ch === 15 && t.ph === 'rt') return talkBasri15;
    if (n.kind === 's2' && n.person.root.visible && core.cand[n.def.id] === n) {
      return async () => say(n, ['Hari ini lumayan, Kak.', 'Saya sudah siapkan untuk besok.', 'Kak, jaga kesehatan. Kerja terus nanti sakit.'][Math.floor(Math.random() * 3)]);
    }
    if (n.kind !== 's3' || !n.person.root.visible) return null;
    const id = n.def.id;
    if (id === 'udin') {
      if (ch === 14 && t.ph === 'udin') return talkUdin;
      return async () => say(n, t.udin === 'mitra' ? 'Hari ini saya pegang timbangan. Tenang saja, saya jujur.' : t.udin === 'adil' ? 'Lapak itu baik-baik di tanganmu, kan?' : 'Hm.');
    }
    if (id === 'laras' && ch === 16 && !t.ph) return talkLaras;
    if (id === 'dina') {
      if (ch === 18 && !t.ph) return talkDina;
      return async () => say(n, 'Saya sedang menyusun pertanyaan untuk calon pembeli, Kak!');
    }
    return null;
  }

  function stallReady() {
    return S.chapter >= 14 && S.chapter <= 18 && s3().ph === 'close';
  }

  function interactables() {
    if (!stallReady()) return [];
    return [{ x: core.stallPoint.x, z: core.stallPoint.z, label: `📒 Tutup buku Bulan ${s2().month + 1}`, fn: stallAction }];
  }

  function objective() {
    const t = s3();
    const ch = S.chapter;
    const close = { text: `Tutup buku bulan ${s2().month + 1} di lapakmu`, target: core.stallPoint };
    if (ch === 14) return !t.started ? { text: 'Temui Om Yoh di warung', target: yoh() } : t.ph === 'udin' ? { text: 'Temui Pak Udin di lapaknya', target: npc.udin } : close;
    if (ch === 15) return !t.ph ? { text: 'Air naik. Temui Om Yoh', target: yoh() } : t.ph === 'rt' ? { text: 'Pak RT Basri butuh bantuan', target: api.basri } : close;
    if (ch === 16) return !t.ph ? { text: APP().objective, target: npc.laras } : close;
    if (ch === 17) return !t.ph ? { text: 'Jenguk Om Yoh di warungnya', target: yoh() } : close;
    if (ch === 18) {
      if (!t.ph) return { text: 'Temui Dina, adik Ani, di dekat plaza', target: npc.dina };
      if (t.ph === 'close') return close;
      return { text: 'Pulang. Mama menunggu.', target: api.mama };
    }
    return { text: 'Cerita selesai. Jalan-jalan bebas, atau main lagi.', target: null };
  }

  function markerFor(n) {
    const t = s3();
    const ch = S.chapter;
    const star = ['★', '#f39a2e'];
    if (n.kind === 'omyos') return (ch === 14 && !t.started) || ((ch === 15 || ch === 17) && !t.ph) ? star : [null];
    if (n.kind === 'mama') return ch === 18 && t.ph === 'mama' ? star : [null];
    if (n.def && n.def.id === 'basri') return ch === 15 && t.ph === 'rt' ? star : [null];
    if (n.kind !== 's3') return [null];
    const id = n.def.id;
    if (id === 'udin' && ch === 14 && t.ph === 'udin') return star;
    if (id === 'laras' && ch === 16 && !t.ph) return star;
    if (id === 'dina' && ch === 18 && !t.ph) return star;
    return [null];
  }

  function visibleFor(n) {
    const t = s3();
    const ch = S.chapter;
    const id = n.def.id;
    if (ch < 14) return false;
    if (id === 'udin') return (ch === 14 && t.started) || (ch > 14 && t.udin && t.udin !== 'tolak');
    if (id === 'laras') return ch === 16 && !t.ph;
    if (id === 'dina') return ch >= 18;
    return false;
  }

  function update() {
    for (const n of Object.values(npc)) n.person.root.visible = visibleFor(n);
  }

  return { talkOverride, interactables, objective, markerFor, update };
}
