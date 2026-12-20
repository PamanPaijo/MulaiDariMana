// Musim Keempat: "Untuk Siapa Semua Ini". Rangkaian penutup.
// Bab 19 (Panggung)          : bekerja tanpa harus membuktikan diri.
// Bab 20 (Halaman Terakhir)  : kesuksesan yang tidak bisa dibeli.
// Bab 21 (Hari Biasa)        : hidup yang menjadi persembahan.
// Semua benihnya sudah ditanam sejak Bab 1: motif Mama, kisah timbangan Om Yoh,
// Bayu yang mengejar viral, Edo yang menjual mimpi, calo, pinjol, dan pertanyaan "untuk siapa?".
import * as R from './rules.js';
import { WORK } from './content913.js';

const NPC4 = {
  siska: { id: 'siska', name: 'Bu Siska', role: 'Panitia Anugerah UMKM Inspiratif', pos: [2.6, 1.6], heading: 0.3, look: { shirt: 0xf1eee6, jacket: 0xc23b5a, pants: 0x2e2f3a, head: 'bun', hair: 0x2a1a10, prop: 'tablet' } },
  rian: { id: 'rian', name: 'Rian', role: 'Peserta seminar Bang Edo', pos: [1.6, 8.6], heading: 0.5, look: { shirt: 0x5a7fa8, pants: 0x2e2f3a, head: 'none', hair: 0x1e1610, backpack: 0x4a5a6a } },
};

const ENDINGS4 = {
  persembahan: {
    title: 'Tenang di Tangan-Nya',
    text: 'Usahamu tidak menjadi berita. Tapi hari-harimu, uangmu, dan orang-orang di sekitarmu tidak lagi kau pakai untuk membuktikan sesuatu. Semuanya kau kembalikan, sedikit demi sedikit, kepada Dia yang lebih dulu memberi.',
    mama: 'Mama tidak tahu berapa omzetmu tahun ini, Nak. Tapi Mama tahu kau pulang dengan muka tenang. Itu yang Mama doakan sejak kau keluar pagar dulu.',
  },
  tenang: {
    title: 'Cukup, dan Tenang',
    text: 'Masih ada hari ketika kau ingin terlihat lebih hebat, dan hari ketika uang terasa seperti jalan pintas. Tapi lebih sering, kau bekerja dengan tenang dan memberi dengan tangan terbuka.',
    mama: 'Belum sempurna, Nak. Mama juga belum. Tapi arahnya benar, dan itu yang penting.',
  },
  panggung: {
    title: 'Masih Mencari Tepuk Tangan',
    text: 'Angka-angkamu bagus di layar. Tapi setiap pencapaian langsung terasa kurang, dan kau mulai lelah menjadi orang yang ada di videomu sendiri.',
    mama: 'Nak, Mama sudah bangga padamu waktu kau belum punya apa-apa. Kau tidak perlu naik panggung untuk Mama.',
  },
  etalase: {
    title: 'Etalase yang Penuh',
    text: 'Dindingmu penuh plakat dan fotomu ada di mana-mana. Tapi beberapa nama yang dulu menitipkan percaya padamu sudah tidak lagi datang, dan tidak ada yang bisa kau bayar untuk mengembalikan mereka.',
    mama: 'Plakat itu bagus, Nak. Tapi Mama lebih senang kalau Daeng-daeng nelayan itu mampir lagi ke rumah.',
  },
  lelah: {
    title: 'Tidak Pernah Libur',
    text: 'Usahamu jalan, bahkan cukup besar. Tapi tidak ada satu hari pun yang bukan milik usahamu, dan tubuhmu mulai menagih.',
    mama: 'Nak, Tuhan yang tidak pernah lelah pun berhenti di hari ketujuh, supaya kita belajar berhenti dan percaya. Kau bukan mesin.',
  },
};

export function installBab1921(api, core) {
  const { S, say, choose, toast, sfx } = api;
  const fmt = R.rupiah;
  const s2 = core.s2;
  const s4 = () => {
    if (!S.s4 || S.s4.ph === undefined) S.s4 = { ph: '', started: false, stage: null, bayu: null, bayuOpen: false, award: null, rian: null, sunday: null, money: null, people: null, line: null, yohGone: false, ending: null };
    return S.s4;
  };
  const yoh = () => api.omyos;
  const W = () => WORK[S.topic] || WORK.katering;
  const require_name = (id) => ({ arman: 'Arman', ros: 'Bu Ros', rendi: 'Rendi' })[id];
  const staff = () => (core.staffNpc() ? core.staffName() : null);
  const npc = {};
  for (const k of Object.keys(NPC4)) npc[k] = api.spawn(NPC4[k], 's4');

  // ---------- kait ke perhitungan bulanan ----------
  core.hooks.pre.push((x) => {
    if (S.chapter < 19) return;
    const t = s4();
    if (S.chapter === 19 && t.bayu === 'kerja') x.demand *= 1.15;
    if ((S.chapter === 19 || S.chapter === 20) && t.stage === 'poles') x.demand *= 1.12;
    if (S.chapter === 20 && t.award === 'beli') x.demand *= 1.05;
  });
  const prevEnergy = core.hooks.energy;
  core.hooks.energy = (m) => {
    let e = prevEnergy ? prevEnergy(m) : 0;
    if (S.chapter < 19) return e;
    const t = s4();
    if (S.chapter === 19 && t.bayu === 'kerja') e -= 15;
    if (t.stage === 'poles') e -= 6;
    return e;
  };
  const prevWhy = core.hooks.why;
  core.hooks.why = (m) => {
    if (S.chapter >= 19) {
      const t = s4();
      if (S.chapter === 19 && t.bayu === 'kerja') return 'Kau buka setiap hari sampai malam. Pesanan naik, jam tidur turun.';
      if (S.chapter === 19 && t.stage === 'poles') return 'Videomu di panggung membawa pembeli baru yang penasaran. Sebagian kecewa karena lapaknya tidak sebesar di video.';
      if (S.chapter === 20 && t.award === 'beli') return 'Plakat penghargaan dan liputan TV membawa sedikit pembeli dari luar kampung.';
    }
    return prevWhy ? prevWhy(m) : null;
  };

  async function nextChapter(n) {
    S.chapter = n;
    s4().ph = '';
    api.save();
    api.updateHud();
    await api.banner(n);
  }

  // ================= BAB 19 · PANGGUNG =================
  async function intro19() {
    const t = s4();
    await say('narrator', 'Setahun lagi berlalu. Om Yoh tidak lagi menimbang beras. Setiap sore dia duduk di bangku warung, menyapa siapa saja yang lewat.');
    if ((S.s3 || {}).warungJob) await say('narrator', 'Di balik meja warung, Kak Mira menimbang beras dengan timbangan yang sama. Anaknya sekarang bisa ikut darmawisata sekolah.');
    await say(yoh(), 'Tadi ada orang mencarimu. Kemejanya mengilap, bawa kamera. Katanya mau mengajakmu naik panggung.');
    if (S.flags.seminar) await say(yoh(), 'Namanya Edo. Bukannya itu yang dulu menjual kelas Rp 1,5 juta padamu?');
    else await say(yoh(), 'Namanya Edo. Dia menunggumu di dekat jalan ke dermaga.');
    await say(yoh(), 'Saya tidak bilang jangan. Saya cuma mau tanya, nanti kau naik panggung itu untuk siapa?');
    t.started = true;
    t.ph = 'edo';
    api.save();
    api.updateHud();
  }

  async function talkEdo19() {
    const t = s4();
    const edo = api.edo;
    await say(edo, S.flags.seminar ? 'Bro! Alumni kelas saya! Lihat dirimu sekarang.' : 'Bro! Dulu kau menolak kelas saya, sekarang kau yang jadi cerita sukses. Lucu, ya.');
    await say(edo, 'Saya bikin acara besar: "Dari Nol Jadi Juragan". Lima ratus peserta, disiarkan langsung. Saya mau kau jadi pembicara utama.');
    await say(edo, 'Satu syarat kecil. Di panggung, bilang omzetmu Rp 100 juta sebulan. Orang datang untuk mimpi, bukan untuk angka kecil. Honormu Rp 5 juta.');
    const i = await choose('you', '(Bagaimana?)', [
      'Oke. Semua pembicara juga membulatkan angka. Yang penting peserta semangat.',
      'Saya datang, tapi saya cerita angka yang sebenarnya, termasuk bulan-bulan waktu saya rugi.',
      'Tidak usah. Sabtu itu lapak ramai, dan saya tidak perlu panggung.',
    ]);
    if (i === 0) {
      t.stage = 'poles';
      R.applyEffects(S, { kas: 5_000_000, kepercayaan: 3, integritas: -12 });
      await say('narrator', 'Lampu panggung terang sekali. Waktu kau menyebut "seratus juta", lima ratus orang bertepuk tangan. Rasanya enak.');
      await say('narrator', 'Malamnya videomu ditonton empat puluh ribu kali. Kau tidak bisa tidur. Besok kau harus terlihat sesukses video itu.');
    } else if (i === 1) {
      t.stage = 'jujur';
      R.applyEffects(S, { kas: 2_500_000, integritas: 6 });
      await say(edo, 'Cerita rugi tidak menjual tiket, bro. Honornya separuh.');
      await say(edo, '...Kau pikir omzet 40 juta saya dulu itu betulan? Ah, sudahlah. Datang saja.');
      await say('narrator', 'Di panggung kau menunjukkan buku catatanmu yang kusut. Tepuk tangannya tidak meriah. Tapi sesudah acara, belasan orang mengantre untuk bertanya hal-hal kecil: cara menghitung HPP, cara mendengar pembeli.');
    } else {
      t.stage = 'tolak';
      await say(edo, 'Rugi kau. Panggung itu modal, bro. Orang tidak beli dari yang tidak mereka kenal.');
      await say('narrator', 'Hari Sabtu itu kau melayani pembeli seperti biasa. Tidak ada yang tahu kau menolak panggung. Anehnya, kau juga tidak merasa perlu bercerita.');
    }
    t.ph = 'bayu';
    api.save();
    api.updateHud();
  }

  async function talkBayu19() {
    const t = s4();
    const bayu = api.bayu;
    await say(bayu, 'Bro! Lama tidak ketemu. Lihat ini.');
    await say('narrator', 'Bayu menunjukkan HP-nya. Outlet keempat, di mal baru. Foto tim berseragam, pita merah, papan bunga dari bank.');
    await say(bayu, t.stage === 'poles' ? 'Videomu juga lewat di beranda saya. Seratus juta, ya? Mantap. Kita sama-sama juragan sekarang.' : 'Kau masih di lapak yang sama, ya? Santai sekali hidupmu.');
    const i = await choose('you', '(Kau menjawab...)', [
      'Bulan ini saya juga buka tiap hari sampai malam. Kita lihat tahun depan siapa yang lebih besar.',
      'Selamat. (Malamnya kau mengunggah foto omzet terbaikmu, dengan sudut yang paling bagus.)',
      'Selamat, Bay. Tapi kau kelihatan capek. Kau baik-baik saja?',
    ]);
    if (i === 0) {
      t.bayu = 'kerja';
      S.b7.rest = '7';
      R.applyEffects(S, { energi: -12 });
      await say(bayu, 'Nah, itu baru semangat! Hidup ini lomba, bro.');
      await say('narrator', 'Hari Minggu berikutnya kau buka lapak. Adikmu mengirim pesan: "Kak, jadi ke pantai?" Kau membalas nanti.');
      R.addInsight(S, 'Kerja yang didorong oleh rasa kalah tidak pernah selesai, karena selalu ada yang lebih besar.', 'bad');
    } else if (i === 1) {
      t.bayu = 'pamer';
      R.applyEffects(S, { integritas: -3, kepercayaan: 1 });
      await say('narrator', 'Unggahanmu dapat banyak tanda suka. Kau memeriksanya setiap sepuluh menit sampai jam satu malam.');
      R.addInsight(S, 'Membandingkan diri di media sosial berarti mengukur hidupmu dengan potongan terbaik hidup orang lain.', 'bad');
    } else {
      t.bayu = 'tanya';
      t.bayuOpen = true;
      await say(bayu, '...Capek? Hah. Kelihatan, ya?');
      await say(bayu, 'Empat outlet itu tiga di antaranya pakai pinjaman. Dua rugi. Tapi saya tidak bisa tutup. Bapak saya baru sekali bilang "lumayan juga kau", waktu outlet kedua buka.');
      await say(bayu, 'Saya pikir kalau buka satu lagi, dia akan bilang lebih. Kau sendiri, kenapa bisa tenang begitu?');
      const opts = [
        'Karena saya lebih hati-hati soal uang. Tidak buka cabang kalau belum ada kasnya.',
        S.flags.testimoniPalsu || S.flags.mengaku ? 'Saya juga tidak selalu tenang. Dulu saya pernah memalsukan testimoni supaya kelihatan laku.' : 'Saya juga tidak selalu tenang. Ada masa saya sangat ingin kelihatan berhasil.',
        'Om Yoh pernah cerita: dia berhenti curang waktu sadar dia sudah diterima lebih dulu, bukan karena dagangannya.',
      ];
      const j = await choose('you', '(Jawabmu?)', opts);
      t.bayuAns = j;
      if (j === 0) await say(bayu, 'Hati-hati soal uang... ya. Saya tahu. Tahu itu gampang.');
      if (j === 1) { R.applyEffects(S, { integritas: 3 }); await say(bayu, 'Kau? Serius? Saya kira cuma saya yang begitu.'); }
      if (j === 2) {
        await say(bayu, 'Diterima lebih dulu... Saya tidak tahu rasanya.');
        await say(bayu, 'Saya belum tentu percaya itu. Tapi kedengarannya enak juga, hidup tanpa harus menang terus.');
      }
      await say(bayu, 'Minggu depan saya mau duduk dengan akuntan. Mungkin dua outlet harus ditutup. Temani saya ke bapak saya, ya? Kalau kau sempat.');
      R.applyEffects(S, { kepercayaan: 3 });
      R.addInsight(S, 'Orang yang terlihat paling berhasil kadang sedang paling keras membuktikan diri.', 'good');
    }
    const proving = t.stage === 'poles' || t.bayu !== 'tanya';
    R.addInsight(S, `Bekerja Tanpa Harus Membuktikan Diri — ${proving
      ? 'Panggung dan angka yang dipoles tidak pernah membuat cukup. Om Yoh bekerja tenang karena dia sudah diterima lebih dulu, bukan supaya diterima.'
      : 'Kau tidak perlu panggung untuk tahu siapa dirimu. Kerja yang lahir dari rasa diterima bisa jujur waktu kecil dan tenang waktu besar.'}`, 'value');
    t.ph = 'close';
    api.save();
    api.updateHud();
  }

  // ================= BAB 20 · HALAMAN TERAKHIR =================
  async function talkSiska() {
    const t = s4();
    await say(npc.siska, 'Selamat! Usahamu masuk sepuluh besar Anugerah UMKM Inspiratif tingkat provinsi.');
    if (t.stage === 'poles') await say(npc.siska, 'Juri suka sekali videomu di panggung itu. Seratus juta sebulan dari lapak kampung, luar biasa.');
    await say(npc.siska, 'Untuk naik ke tiga besar dan dapat liputan TV, ada kontribusi sponsor Rp 7,5 juta. Semua finalis juga begitu, kok. Ini bukan suap, ini biaya acara.');
    if (S.flags.calo) await say('narrator', 'Nadanya mengingatkanmu pada Pak Dul, yang dulu menawarkan mengurus izin yang sebenarnya gratis.');
    const i = await choose('you', '(Bagaimana?)', [
      { label: 'Bayar. Nama besar membuka pintu, dan pintu itu nanti membayar kembali (Rp 7.500.000).', disabled: S.kas < 7_500_000 },
      'Saya tetap ikut, tapi tanpa kontribusi. Kalau hanya sepuluh besar, tidak apa-apa.',
      'Kalau peringkatnya bisa dibayar, saya mundur saja.',
    ]);
    if (i === 0) {
      t.award = 'beli';
      R.applyEffects(S, { kas: -7_500_000, kepercayaan: 2, integritas: -6 });
      await say(npc.siska, 'Selamat, Juara Dua! Plakatnya dikirim minggu depan.');
      toast('🏆 Plakat Juara Dua', '');
      R.addInsight(S, 'Penghargaan yang dibeli hanya membuktikan bahwa kau punya uang untuk membelinya.');
    } else if (i === 1) {
      t.award = 'ikut';
      await say(npc.siska, 'Oh... baik. Nanti namamu tetap dibacakan, di urutan sepuluh.');
      R.addInsight(S, 'Ikut serta tanpa membeli peringkat menjaga namamu tetap jujur, walau tidak paling bersinar.', 'good');
    } else {
      t.award = 'mundur';
      R.applyEffects(S, { integritas: 4 });
      await say(npc.siska, 'Mundur? Belum pernah ada yang mundur, Dik.');
      R.addInsight(S, 'Menolak penghargaan yang dijual itu sepi, tapi tidak ada yang bisa menagihnya darimu nanti.', 'good');
    }
    t.ph = t.stage === 'poles' ? 'rian' : 'close';
    if (t.stage === 'jujur') {
      await say('narrator', 'Sorenya ada pesan dari nomor tak dikenal: "Kak, saya Wulan, peserta acara Bang Edo. Saya batal pinjam modal Rp 30 juta setelah dengar cerita rugi Kakak. Saya mulai kecil dulu, jualan dari rumah. Terima kasih sudah jujur."');
      R.applyEffects(S, { kepercayaan: 3 });
    }
    api.save();
    api.updateHud();
  }

  async function talkRian() {
    const t = s4();
    await say(npc.rian, 'Kak... Kakak ingat saya? Saya duduk di barisan depan waktu Kakak bilang seratus juta sebulan.');
    await say(npc.rian, 'Saya pinjam Rp 30 juta, buka usaha yang mirip punya Kakak. Tiga bulan. Sekarang sepi, cicilannya jalan terus. Istri saya belum tahu sebesar apa utangnya.');
    await say(npc.rian, 'Saya cuma mau tanya... waktu Kakak mulai, berapa lama sampai seratus juta?');
    const i = await choose('you', '(Jawabmu?)', [
      'Maaf, Rian. Angka itu tidak benar. Saya akan bilang yang sebenarnya, di depanmu dan di depan semua yang menonton video itu.',
      'Usaha memang naik turun, Rian. Yang penting jangan menyerah.',
      'Ini Rp 3 juta. Pakai untuk cicilan bulan ini. (Kau tidak menyinggung angka itu.)',
    ]);
    if (i === 0) {
      t.rian = 'akui';
      R.applyEffects(S, { integritas: 12, kepercayaan: -4 });
      await say('narrator', 'Malam itu kau mengunggah koreksi. Angka sebenarnya, dan bulan-bulan rugimu. Sebagian orang mencibir. Edo memblokir nomormu.');
      await say(npc.rian, '...Terima kasih, Kak. Rasanya aneh, tapi saya justru lega. Berarti bukan saya saja yang bodoh.');
      await say('you', 'Bawa buku catatanmu besok. Kita lihat angkanya sama-sama, mulai dari pembelimu yang sebenarnya.');
      R.addInsight(S, 'Mengakui kebohongan di depan umum mahal sekali hari ini, tapi itu satu-satunya cara membayarnya.', 'good');
    } else if (i === 1) {
      t.rian = 'abai';
      R.applyEffects(S, { integritas: -6 });
      await say(npc.rian, 'Iya, Kak... Saya coba.');
      await say('narrator', 'Dia pergi dengan langkah lambat. Video seratus juta itu masih ada di beranda, ditonton orang-orang yang belum pinjam uang.');
      R.addInsight(S, 'Kata-kata di panggung punya akibat bagi orang yang mempercayainya, walau kita sudah lupa mengucapkannya.', 'bad');
    } else {
      t.rian = 'uang';
      R.applyEffects(S, { kas: -3_000_000, integritas: -2 });
      await say(npc.rian, 'Kak... saya tidak minta uang. Tapi terima kasih.');
      await say('narrator', 'Rasa bersalahmu turun sedikit. Angka di video itu tetap di sana.');
      R.addInsight(S, 'Rasa bersalah tidak bisa dilunasi dengan uang. Yang dibutuhkan orang yang kita rugikan adalah kebenaran.', 'bad');
    }
    t.ph = 'close';
    api.save();
    api.updateHud();
  }

  async function yohLast() {
    const t = s4();
    await say('narrator', 'Om Yoh terbaring di kamar belakang warung. Jendelanya dibuka supaya dia bisa mendengar pasar.');
    if (t.award === 'beli') await say(yoh(), 'Saya dengar kau juara dua. Plakatnya bagus? ...Saya cuma mau tahu satu hal. Kalau besok lapakmu tutup, siapa yang akan mencarimu?');
    else if (t.award === 'mundur') await say(yoh(), 'Saya dengar kau mundur dari lomba itu. Hah. Dulu saya juga pernah ditawari plakat. Saya bilang taruh saja di warung sebelah.');
    else await say(yoh(), 'Saya dengar namamu dibacakan di urutan sepuluh. Itu urutan yang bagus. Tidak ada yang iri pada urutan sepuluh.');
    await say(yoh(), 'Timbangan itu masih jujur?');
    const i = await choose('you', '(Jawabmu?)', [
      S.integritas >= 60 ? 'Masih, Om.' : 'Tidak selalu, Om. Tapi saya masih belajar.',
      'Om istirahat saja dulu. Nanti kita bicara lagi.',
    ]);
    if (i === 0) await say(yoh(), S.integritas >= 60 ? 'Bagus. Itu cukup.' : 'Jawaban jujur. Itu juga cukup, untuk hari ini.');
    else await say(yoh(), 'Nanti... ya. Orang muda selalu punya nanti.');
    await say(yoh(), 'Buku kas tua itu. Halaman terakhir. Bacalah setelah saya pergi.');
    await say('narrator', 'Om Yoh meninggal tiga hari kemudian, pagi-pagi sekali, sebelum lapak-lapak dibuka.');
    t.yohGone = true;
    api.omyos.person.root.visible = false;
    await funeral();
  }

  async function funeral() {
    const t = s4();
    const s3 = S.s3 || {};
    await say('narrator', 'Halaman warung penuh sampai ke jalan. Kursi plastik dipinjam dari tiga rumah.');
    const who = ['Ibu-ibu pasar yang dulu berutang beras dan tidak pernah ditagih.', 'Cucu-cucu Daeng Tompo, yang datang dari Gowa.'];
    if (S.topic === 'es') who.push('Daeng Rewa dan nelayan-nelayan lain, dengan perahu ditambatkan seadanya.');
    if (s3.udin === 'mitra' || s3.udin === 'adil') who.push('Pak Udin, berdiri di belakangmu sambil memegang payung.');
    if (s3.free || s3.help) who.push('Keluarga-keluarga yang dulu mengungsi saat banjir rob.');
    if (staff()) who.push(`${staff()}, yang menutup lapak hari itu tanpa kau minta.`);
    if (s3.warungJob) who.push('Kak Mira, yang masih memakai celemek warung.');
    if (s2().newJob) { const n2 = s2().staff2 ? require_name(s2().staff2) : null; who.push(n2 ? `${n2} dan keluarganya, yang dulu kau beri satu lowongan.` : 'Orang-orang yang dulu kau beri lowongan.'); }
    who.push('Dina, dengan buku catatannya.');
    if (t.bayuOpen) who.push('Bayu, kali ini tanpa kamera.');
    if (t.rian === 'akui') who.push('Rian, yang tidak kenal Om Yoh, tapi datang karenamu.');
    for (const w of who) await say('narrator', w);
    if (t.award === 'beli') await say('narrator', 'Plakat penghargaanmu tiba kemarin. Tidak satu pun orang di sini menanyakannya.');
    await say('narrator', 'Kau melihat sekeliling dan bertanya dalam hati: kalau suatu hari ini lapakmu, siapa yang akan datang?');
    await say('narrator', S.kepercayaan >= 60 && S.integritas >= 55
      ? 'Beberapa wajah di sini mengangguk padamu. Kau tahu nama mereka, dan mereka tahu namamu.'
      : 'Beberapa orang di sini membuang muka saat melihatmu. Kau tahu kenapa.');
    await readLedger();
  }

  async function readLedger() {
    await say('narrator', 'Malamnya kau membuka buku kas tua itu. Angka-angka sejak 1981, tulisan rapi yang makin lama makin miring.');
    await say('narrator', 'Halaman terakhir tidak berisi angka.');
    await say('📔 Om Yoh', '"1986. Daeng Tompo — lunas. Tidak pernah ditagih."');
    await say('narrator', 'Hanya satu baris itu. Tidak ada penjelasan lagi di halaman itu.');
    await say('narrator', 'Di bawahnya ada puluhan nama. Bukan pelanggan terbesar. Nama orang-orang yang pernah dia tolong, dan orang-orang yang pernah menolongnya.');
    await say('narrator', 'Di sudut bawah, ada kertas terlipat yang diselipkan. Di luarnya tertulis: "Untuk dibaca paling akhir."');
    S.flags.lipatan = true;
    R.addInsight(S, 'Kesuksesan yang Tidak Bisa Dibeli — Plakat dan liputan bisa dibayar. Tapi tidak ada yang bisa membeli orang-orang yang datang saat kau tidak punya apa-apa lagi untuk diberikan.', 'value');
    await nextChapter(21);
  }

  // ================= BAB 21 · HARI BIASA =================
  async function mama21() {
    const t = s4();
    await say(api.mama, 'Duduk, Nak. Mama lihat kau di pemakaman. Kau lama sekali menatap orang-orang itu.');
    await say(api.mama, 'Waktu Mama muda, Mama kira persembahan itu amplop hari Minggu. Ternyata Tuhan yang sudah memberi segalanya menginginkan yang lebih kecil dan lebih besar sekaligus: hari-harimu, sebagai jawaban atas kasih-Nya.');
    await say(api.mama, 'Tahun baru sebentar lagi. Mama mau tanya tiga hal saja. Jawab pelan-pelan.');
    // waktu
    const sOpts = [
      { k: 'buka', label: 'Hari Minggu tetap buka. Pelanggan juga butuh saya hari Minggu.' },
      { k: 'tutup', label: 'Hari Minggu tutup. Pagi ke gereja, siang untuk Mama dan adik, sore istirahat.' },
    ];
    if (staff()) sOpts.push({ k: 'gilir', label: `Tetap buka, tapi saya dan ${staff()} bergantian libur, dan yang masuk hari Minggu dibayar lebih.` });
    else sOpts.push({ k: 'gilir', label: 'Buka setengah hari, lalu tutup.' });
    if (S.b7.rest === '6') {
      t.sunday = 'tutup';
      t.sundayKept = true;
      await say(api.mama, 'Pertama, soal hari Minggu. Mama tidak perlu tanya. Sejak lapak pertamamu, kau sudah menjaganya, waktu ramai maupun waktu sepi.');
      await say(api.mama, 'Mama dulu takut kau rugi karena itu. Ternyata yang kau dapat lebih banyak: badan yang sehat, dan adikmu yang masih kenal kakaknya.');
    } else {
      const a = await choose(api.mama, 'Pertama: hari Minggumu, untuk siapa?', sOpts.map((o) => o.label));
      t.sunday = sOpts[a].k;
      S.b7.rest = t.sunday === 'buka' ? '7' : '6';
    }
    if (t.sunday === 'buka') await say(api.mama, 'Mama tidak larang. Mama cuma takut kau lupa bahwa dunia tetap berputar waktu kau tidur.');
    if (t.sunday === 'tutup' && !t.sundayKept) { R.applyEffects(S, { energi: 20 }); await say(api.mama, 'Istirahat itu juga tanda percaya, Nak. Kau pernah dengar itu dari Mama, kan?'); }
    if (t.sunday === 'gilir') { R.applyEffects(S, { energi: 10 }); if (staff()) s2().tim = Math.min(100, s2().tim + 8); await say(api.mama, 'Adil untukmu, adil untuk orang yang bekerja denganmu. Bagus.'); }
    // uang
    const mOpts = [
      { k: 'cabang', label: 'Buka cabang di pasar sebelah. Selagi nama sedang naik.' },
      { k: 'sepersepuluh', label: 'Sisihkan sepersepuluh setiap bulan untuk gereja dan tetangga yang susah. Sisanya cadangan.' },
      { k: 'bersama', label: { es: 'Belikan freezer bersama untuk koperasi nelayan, supaya ikan mereka tidak busuk sebelum dijual.', laundry: 'Belikan mesin cuci bersama untuk ibu-ibu pengungsi rob yang mau mulai menerima cucian sendiri.', katering: 'Belikan peralatan dapur bersama untuk ibu-ibu yang mau mulai menerima pesanan sendiri.' }[S.topic] || 'Belikan alat bersama untuk tetangga yang mau mulai usaha.' },
      { k: 'simpan', label: 'Simpan semua. Tahun-tahun lalu terlalu banyak kejutan.' },
    ];
    const b = await choose(api.mama, 'Kedua: uang lebihmu tahun depan, untuk siapa?', mOpts.map((o) => o.label));
    t.money = mOpts[b].k;
    const mReply = {
      cabang: 'Kalau itu untuk melayani lebih banyak orang, bagus. Kalau untuk menyusul Bayu, Mama harap kau tahu bedanya.',
      sepersepuluh: 'Sepersepuluh itu kecil kalau dihitung, Nak. Tapi dia mengingatkanmu setiap bulan bahwa semua ini titipan, bukan milikmu sendiri.',
      bersama: 'Usahamu dulu lahir dari mendengar keluhan orang kampung. Sekarang kau memberi mereka alat untuk berdiri sendiri. Itu lebih dari sumbangan.',
      simpan: 'Simpan itu bijak, kalau untuk sesuatu. Mama cuma takut kau menyimpan karena merasa tidak akan pernah cukup.',
    }[t.money];
    await say(api.mama, mReply);
    if (t.money === 'bersama') R.applyEffects(S, { kas: -Math.min(S.kas, 4_000_000), kepercayaan: 6 });
    if (t.money === 'sepersepuluh') R.applyEffects(S, { kepercayaan: 3 });
    // orang
    const pOpts = [
      { k: 'fokus', label: 'Tahun depan saya fokus ke usaha saya sendiri dulu. Belum waktunya mengurus orang lain.' },
      { k: 'kelas', label: 'Buka kelas sore tiap Kamis untuk anak muda kampung. Pakai buku catatan saya, dari halaman pertama.' },
    ];
    if (staff()) pOpts.push({ k: 'mitra', label: `Jadikan ${staff()} mitra. Bagi hasil, bukan cuma gaji.` });
    else if (t.rian === 'akui') pOpts.push({ k: 'mitra', label: 'Dampingi Rian sampai usahanya berdiri, seminggu sekali.' });
    else pOpts.push({ k: 'mitra', label: 'Dampingi Dina sampai usahanya berdiri, seminggu sekali.' });
    const c = await choose(api.mama, 'Ketiga: orang-orang di sekitarmu. Siapa yang kau ajak tumbuh?', pOpts.map((o) => o.label));
    t.people = pOpts[c].k;
    if (t.people === 'fokus') await say(api.mama, 'Boleh. Asal "dulu" itu tidak menjadi selamanya.');
    if (t.people === 'kelas') { R.applyEffects(S, { kepercayaan: 5, energi: -5 }); await say(api.mama, 'Dulu Om Yoh duduk denganmu tanpa dibayar. Sekarang giliranmu duduk dengan orang lain.'); }
    if (t.people === 'mitra') { R.applyEffects(S, { kepercayaan: 4 }); if (staff()) s2().tim = Math.min(100, s2().tim + 15); await say(api.mama, 'Memberi orang bagian dari hasil itu memberi mereka bagian dari masa depan.'); }
    await say(api.mama, 'Besok hari pertama tahun baru. Buka lapakmu seperti biasa. Hari biasa juga bisa menjadi persembahan.');
    t.ph = 'day';
    api.save();
    api.updateHud();
  }

  function endingKey() {
    const t = s4();
    const s3 = S.s3 || {};
    let proof = 0, buy = 0, offer = 0;
    if (t.stage === 'jujur' || t.stage === 'tolak') proof++;
    if (t.stage === 'poles') proof--;
    if (t.bayu === 'tanya') proof++; else proof--;
    if (t.award === 'beli') buy--; else buy++;
    if (t.rian === 'akui') buy++;
    if (t.rian === 'abai' || t.rian === 'uang') buy--;
    if (t.sunday !== 'buka') offer++;
    if (t.money === 'sepersepuluh' || t.money === 'bersama') offer++;
    if (t.people !== 'fokus') offer++;
    if (s3.free || s3.help) offer++;
    t.score = { proof, buy, offer };
    if (proof >= 1 && buy >= 1 && offer >= 3 && S.integritas >= 60) return 'persembahan';
    if (t.sunday === 'buka' && S.energi < 40) return 'lelah';
    if (proof < 0 && t.stage === 'poles') return 'panggung';
    if (buy < 0) return 'etalase';
    if (proof < 0) return 'panggung';
    return 'tenang';
  }

  async function lastDay() {
    const t = s4();
    await say('narrator', 'Hari pertama tahun baru. Kau membuka lapak sebelum matahari naik, seperti seribu hari sebelumnya.');
    const moments = [];
    moments.push(S.topic === 'es' ? 'Daeng Rewa menunggu baloknya di dermaga dan menimbangnya sendiri. Pas.' : S.topic === 'laundry' ? 'Bu Ina mengambil cuciannya, dilipat rapi seperti biasa.' : 'Bu Ani mengambil nasi kotak untuk pengajian ibu-ibu.');
    if (t.people === 'kelas') moments.push('Sore nanti ada lima anak muda yang akan datang ke kelas pertamamu. Kau sudah menyiapkan pertanyaan, bukan jawaban.');
    if (t.people === 'mitra' && staff()) moments.push(`${staff()} datang lebih pagi darimu. Sekarang ini juga lapaknya.`);
    if (t.people === 'mitra' && !staff()) moments.push(t.rian === 'akui' ? 'Rian mengirim foto buku catatannya. Ada tiga nama pembeli tetap di halaman pertama.' : 'Dina mengirim foto buku catatannya. Ada tiga nama pembeli tetap di halaman pertama.');
    if (t.money === 'bersama') moments.push({ es: 'Di dermaga, freezer bersama koperasi nelayan berdengung pelan.', laundry: 'Di Balai Warga, mesin cuci bersama sudah berputar sejak subuh.', katering: 'Di Balai Warga, kompor-kompor bersama sudah menyala sejak subuh.' }[S.topic] || 'Alat bersama di Balai Warga sudah dipakai sejak subuh.');
    if (t.bayuOpen) moments.push('Bayu mengirim pesan: "Dua outlet sudah saya tutup. Bapak saya diam saja. Tapi saya tidur nyenyak semalam."');
    if (t.sunday === 'buka') moments.push('Adikmu bertanya lagi kapan kalian ke pantai. Kau bilang nanti.');
    else moments.push('Lusa hari Minggu. Adikmu sudah menyiapkan layang-layang.');
    for (const m of moments) await say('narrator', m);
    await say('narrator', 'Siang hari, saat lapak sepi, kau membuka kertas terlipat dari buku kas Om Yoh.');
    await say('narrator', 'Ini rupanya penjelasan dari baris singkat yang kemarin kau baca di halaman terakhir.');
    await say('📔 Om Yoh', '"Untuk anak yang dulu bertanya, mulai dari mana."');
    await say('📔 Om Yoh', '"Mulailah dari tahu bahwa kau diterima. Bukan karena lapakmu, bukan karena angkamu."');
    await say('📔 Om Yoh', '"Dulu saya mengakali timbangan, dan ketahuan. Yang menagih saya bukan polisi, tapi Daeng Tompo sendiri, orang yang paling saya rugikan. Dia datang, bukan untuk menagih, tapi untuk bilang dia sudah mengampuni saya — dan tetap belanja di sini sampai dia meninggal."');
    await say('📔 Om Yoh', '"Lama saya pikir itu kebaikan hatinya saja. Belakangan baru saya sadar, dia sendiri hanya meneruskan apa yang lebih dulu dia terima: Kristus sudah membayar lunas utang kita yang tidak pernah bisa kita bayar."');
    await say('📔 Om Yoh', '"Dari situ kau bisa bekerja tanpa harus membuktikan diri, berhasil tanpa membeli nama, dan memberi tanpa menghitung. Sisanya hanya pekerjaan. Kerjakan dengan jujur."');
    const i = await choose('you', '(Kau membuka buku catatan baru. Kalimat pertama yang kau tulis...)', [
      'Hari ini saya tidak perlu menang.',
      'Hari ini, untuk siapa?',
      'Timbangan harus jujur. Termasuk yang ada di dalam hati.',
    ]);
    t.line = ['Hari ini saya tidak perlu menang.', 'Hari ini, untuk siapa?', 'Timbangan harus jujur. Termasuk yang ada di dalam hati.'][i];
    R.addInsight(S, 'Hidup yang Menjadi Persembahan — Bukan satu sumbangan besar, tapi hari-hari biasa: waktu, uang, dan orang-orang yang setiap hari kau serahkan kembali kepada Dia yang lebih dulu memberi.', 'value');
    const key = endingKey();
    t.ending = key;
    const en = ENDINGS4[key];
    await say(api.mama, en.mama);
    S.chapter = 22;
    t.ph = 'end';
    api.save();
    api.updateHud();
    await api.discuss(21);
    await finalScreen(en);
  }

  async function finalScreen(en) {
    const t = s4();
    const sc = t.score || { proof: 0, buy: 0, offer: 0 };
    const v1 = sc.proof > 0 ? 'Kau berhenti mengukur diri dengan panggung dan unggahan orang lain.' : 'Kau masih sering merasa harus membuktikan sesuatu. Itu bisa berubah besok pagi.';
    const v2 = sc.buy > 0 ? 'Kau tidak membeli nama. Yang kau punya, orang-orang yang percaya, tidak dijual di mana pun.' : 'Kau sempat mencoba membeli yang tidak bisa dibeli. Nama-nama di buku Om Yoh menunjukkan jalan lain.';
    const v3 = sc.offer >= 3 ? 'Waktu, uang, dan orang-orang di sekitarmu kau kembalikan, sedikit demi sedikit, setiap hari.' : 'Persembahanmu masih kecil. Tapi hari biasa berikutnya selalu datang, dan bisa dimulai dari sana.';
    const flags = [];
    flags.push({ poles: '🎤 Kau naik panggung dan memoles angka.', jujur: '🎤 Kau naik panggung dan bercerita angka yang sebenarnya.', tolak: '🎤 Kau menolak panggung.' }[t.stage]);
    flags.push({ kerja: '🏃 Kau membalas unggahan Bayu dengan bekerja tanpa libur.', pamer: '📸 Kau membalas unggahan Bayu dengan unggahanmu sendiri.', tanya: '🤝 Kau bertanya apakah Bayu baik-baik saja.' }[t.bayu]);
    flags.push({ beli: '🏆 Kau membayar untuk naik peringkat penghargaan.', ikut: '🏅 Kau ikut penghargaan tanpa membayar.', mundur: '🚪 Kau mundur dari penghargaan yang bisa dibayar.' }[t.award]);
    if (t.rian) flags.push({ akui: '🙇 Kau mengakui angka palsumu di depan umum dan mendampingi Rian.', abai: '🤐 Kau membiarkan Rian pergi dengan angka palsumu.', uang: '💸 Kau memberi Rian uang, tanpa memberinya kebenaran.' }[t.rian]);
    const jobs = (s2().everStaff ? 1 : 0) + (s2().newJob ? 1 : 0) + ((S.s3 || {}).warungJob ? 1 : 0) + (t.people === 'mitra' && staff() ? 0 : 0);
    flags.push(jobs ? `👥 Selain keluargamu, usahamu pernah menghidupi ${jobs} keluarga lain lewat pekerjaan.` : '🧍 Usahamu menghidupi keluargamu sendiri, tanpa membuka lowongan.');
    flags.push({ buka: '📅 Hari Minggu tetap buka.', tutup: t.sundayKept ? '📅 Sejak lapak pertama, hari Minggu tetap untuk ibadah, keluarga, dan istirahat.' : '📅 Hari Minggu untuk ibadah, keluarga, dan istirahat.', gilir: '📅 Hari Minggu bergiliran, adil untuk semua.' }[t.sunday]);
    flags.push({ cabang: '🏪 Uang lebih untuk cabang baru.', sepersepuluh: '🙏 Sepersepuluh setiap bulan untuk gereja dan tetangga.', bersama: '🔧 Uang lebih untuk alat bersama di kampung.', simpan: '🏦 Uang lebih disimpan semua.' }[t.money]);
    flags.push({ fokus: '🧍 Fokus ke usaha sendiri dulu.', kelas: '📚 Kelas sore untuk anak muda kampung.', mitra: '🤝 Mengajak orang lain tumbuh bersamamu.' }[t.people]);
    document.getElementById('dialog').hidden = true;
    const body = document.getElementById('modalBody');
    document.getElementById('modalClose').hidden = true;
    body.innerHTML = `
      <p style="text-align:center;font:600 14px Fredoka,sans-serif;color:#a0702a">AKHIR CERITA · MUSIM KEEMPAT</p>
      <h3 style="text-align:center;font-size:30px;margin:4px 0 8px">${en.title}</h3>
      <p class="note">${en.text}</p>
      <p class="note" style="font-style:italic">Kalimat pertama di buku barumu: "${t.line}"</p>
      <div class="grid" style="margin-top:10px">
        <div><b>${fmt(S.kas)}</b>Kas</div><div><b>${S.utang ? fmt(S.utang) : '—'}</b>Utang</div>
        <div><b>${S.kepercayaan}</b>Kepercayaan</div><div><b>${S.integritas}</b>Integritas</div>
      </div>
      <h3>Tiga hal yang kau temukan</h3>
      <ul>
        <li class="fact tone-value"><b>Bekerja tanpa harus membuktikan diri.</b> ${v1}</li>
        <li class="fact tone-value"><b>Kesuksesan yang tidak bisa dibeli.</b> ${v2}</li>
        <li class="fact tone-value"><b>Hidup yang menjadi persembahan.</b> ${v3}</li>
      </ul>
      <h3>Jejak keputusanmu</h3><ul>${flags.filter(Boolean).map((x) => `<li>${x}</li>`).join('')}</ul>
      <p class="note" style="text-align:center">Halaman berikutnya masih kosong.</p>
      <div class="row"><button class="big" id="again4">Main lagi dari awal</button><button class="big alt" id="roam4">Jalan-jalan</button></div>`;
    document.getElementById('modal').hidden = false;
    api.setModalOpen(true);
    sfx.chapter();
    await new Promise((r) => {
      document.getElementById('again4').onclick = () => { api.clearSave(); location.reload(); };
      document.getElementById('roam4').onclick = () => { document.getElementById('modal').hidden = true; api.setModalOpen(false); document.getElementById('modalClose').hidden = false; r(); };
    });
  }

  // ================= ALUR =================
  async function stallAction() {
    const t = s4();
    if (S.chapter === 21 && t.ph === 'day') { await lastDay(); return; }
    const next = {
      19: async () => {
        if (t.bayu === 'kerja') await say('narrator', 'Bulan ini omzetmu naik. Kau memeriksanya tiga kali, lalu langsung memikirkan bulan depan.');
        if (t.stage === 'poles') await say('narrator', 'Seseorang menulis di kolom komentar videomu: "Kak, saya baru pinjam modal setelah nonton ini. Doakan ya!"');
        await nextChapter(20);
      },
      20: async () => {
        await say('narrator', 'Anak Om Yoh menelepon dari Jakarta. Ayahnya menanyakanmu sejak semalam.');
        t.ph = 'yoh';
        api.save();
        api.updateHud();
      },
    }[S.chapter];
    if (next) await core.closeMonth(next);
  }

  function talkOverride(n) {
    if (S.chapter < 19) return null;
    if (S.chapter >= 22 && !(S.s4 && S.s4.started)) return null;
    const t = s4();
    const ch = S.chapter;
    if (n.kind === 'omyos') {
      if (ch === 19 && !t.started) return intro19;
      if (ch === 20 && t.ph === 'yoh') return yohLast;
      if (t.yohGone) return null;
      return async () => say(yoh(), {
        19: t.ph === 'edo' ? 'Edo menunggumu di dekat jalan ke dermaga.' : t.ph === 'bayu' ? 'Temanmu Bayu tadi lewat. Mukanya capek, walau senyum terus.' : 'Tutup buku di lapakmu. Saya duduk-duduk saja di sini.',
        20: 'Ada panitia lomba mencarimu di plaza. Hati-hati dengan lomba yang ada harganya.',
      }[ch] || 'Hati-hati, Nak.');
    }
    if (n.kind === 'mama' && ch === 21 && !t.ph) return mama21;
    if (n.kind === 'mama' && ch === 21 && t.ph === 'day') return async () => say(api.mama, 'Bukalah lapakmu, Nak. Hari biasa juga bisa menjadi persembahan.');
    if (n.kind === 'edo' && ch === 19 && t.ph === 'edo') return talkEdo19;
    if (n.kind === 'edo') return async () => say(n, t.rian === 'akui' ? '(Bang Edo pura-pura tidak melihatmu.)' : 'Acara berikutnya lebih besar, bro. Kabari kalau mau naik lagi.');
    if (n.kind === 'bayu' && ch === 19 && t.ph === 'bayu') return talkBayu19;
    if (n.kind === 'bayu') return async () => say(n, t.bayuOpen ? 'Kemarin saya duduk dengan akuntan. Sakit, tapi lega. Makasih, bro.' : 'Outlet kelima, bro. Doakan!');
    if (n.kind !== 's4' || !n.person.root.visible) return null;
    if (n.def.id === 'siska' && ch === 20 && !t.ph) return talkSiska;
    if (n.def.id === 'rian' && ch === 20 && t.ph === 'rian') return talkRian;
    if (n.def.id === 'rian') return async () => say(n, t.rian === 'akui' ? 'Kak, pembeli tetap saya sudah lima orang!' : 'Saya masih mencoba, Kak.');
    return null;
  }

  function interactables() {
    if (S.chapter < 19 || S.chapter > 21) return [];
    const t = s4();
    const list = [];
    const sp = core.stallPoint;
    if (t.ph === 'close' && (S.chapter === 19 || S.chapter === 20)) list.push({ x: sp.x, z: sp.z, label: `📒 Tutup buku Bulan ${s2().month + 1}`, fn: stallAction });
    if (S.chapter === 21 && t.ph === 'day') list.push({ x: sp.x, z: sp.z, label: '🌅 Buka lapak, hari pertama tahun baru', fn: stallAction });
    if (t.yohGone) list.push({ x: yoh().x, z: yoh().z, label: '🪑 Bangku Om Yoh', fn: async () => say('narrator', ['Bangku itu kosong. Seseorang meletakkan segelas teh di atasnya, masih hangat.', 'Kau duduk sebentar. Dari sini pasar terdengar persis seperti yang Om Yoh dengar setiap sore.', 'Timbangan tua itu sekarang ada di lapakmu. Bangku ini tetap di sini.'][Math.floor(Math.random() * 3)]) });
    return list;
  }

  function objective() {
    const t = s4();
    const ch = S.chapter;
    const close = { text: `Tutup buku bulan ${s2().month + 1} di lapakmu`, target: core.stallPoint };
    if (ch === 19) {
      if (!t.started) return { text: 'Temui Om Yoh di bangku warungnya', target: yoh() };
      if (t.ph === 'edo') return { text: 'Bang Edo menunggumu dekat jalan ke dermaga', target: api.edo };
      if (t.ph === 'bayu') return { text: 'Bayu mencarimu', target: api.bayu };
      return close;
    }
    if (ch === 20) {
      if (!t.ph) return { text: 'Panitia penghargaan mencarimu di plaza', target: npc.siska };
      if (t.ph === 'rian') return { text: 'Seorang pemuda menunggumu di dekat lapak', target: npc.rian };
      if (t.ph === 'yoh') return { text: 'Om Yoh menanyakanmu. Datangi warungnya', target: yoh() };
      return close;
    }
    if (ch === 21) {
      if (!t.ph) return { text: 'Pulang. Mama menunggumu', target: api.mama };
      if (t.ph === 'day') return { text: 'Buka lapakmu, hari pertama tahun baru', target: core.stallPoint };
    }
    if (S.stopped) return { text: `Kau berhenti di akhir Musim ${S.stopped}. Jalan-jalan bebas, atau main dari awal lewat layar utama.`, target: null };
    if (S.s2 && S.s2.sold && !(S.s4 && S.s4.started)) return { text: 'Usahamu sudah dijual. Cerita selesai. Jalan-jalan bebas, atau main lagi dari awal.', target: null };
    return { text: 'Cerita selesai. Jalan-jalan bebas, atau main lagi dari awal.', target: null };
  }

  function markerFor(n) {
    if (S.chapter >= 22 && !(S.s4 && S.s4.started)) return [null];
    const t = s4();
    const ch = S.chapter;
    const star = ['★', '#f39a2e'];
    if (n.kind === 'omyos') return !t.yohGone && ((ch === 19 && !t.started) || (ch === 20 && t.ph === 'yoh')) ? star : [null];
    if (n.kind === 'mama') return ch === 21 && !t.ph ? star : [null];
    if (n.kind === 'edo') return ch === 19 && t.ph === 'edo' ? star : [null];
    if (n.kind === 'bayu') return ch === 19 && t.ph === 'bayu' ? star : [null];
    if (n.kind !== 's4') return [null];
    if (n.def.id === 'siska' && ch === 20 && !t.ph) return star;
    if (n.def.id === 'rian' && ch === 20 && t.ph === 'rian') return star;
    return [null];
  }

  function update() {
    const t = S.s4 ? s4() : null;
    const ch = S.chapter;
    npc.siska.person.root.visible = ch === 20 && !!t && !t.ph;
    npc.rian.person.root.visible = !!t && ch >= 20 && (t.ph === 'rian' || t.rian === 'akui');
    if (t && t.yohGone) yoh().person.root.visible = false;
  }

  return { talkOverride, interactables, objective, markerFor, update };
}
