// Percakapan warga di luar alur utama: berubah per musim dan mengikuti cara pemain bermain.
// Setiap warga punya daftar kalimat per tahap; kalimat diputar bergiliran supaya tidak berulang.
import { ECON } from './content45.js';

const STAFF = { arman: 'Arman', ros: 'Bu Ros', rendi: 'Rendi' };
const THING = { katering: 'katering', es: 'es balok', laundry: 'laundry' };

export function stageOf(S) {
  const ch = S.chapter;
  if (ch <= 2) return 'awal';
  if (ch <= 5) return 'rintis';
  if (ch <= 8) return 'jalan';
  if (ch <= 13) return 'tumbuh';
  if (ch <= 18) return 'wariskan';
  if (ch <= 21) return 'nama';
  return 'akhir';
}

function ctx(S) {
  const s2 = S.s2 || {}, s3 = S.s3 || {}, s4 = S.s4 || {};
  const e = S.topic ? ECON[S.topic] : null;
  const mahal = e && S.price > e.wtp[1];
  const murah = e && S.price && S.price < e.wtp[0];
  return {
    S, s2, s3, s4, st: stageOf(S),
    thing: THING[S.topic] || 'usahamu',
    mine: (topic) => S.topic === topic,
    heard: (id) => S.cards.some((c) => c.id === id),
    staff: STAFF[s2.staff] || null,
    staff2: STAFF[s2.staff2] || null,
    fired: STAFF[s2.firedId] || null,
    sunday: S.b7 && S.b7.rest === '6',
    sold: !!s2.sold,
    stopped: !!S.stopped,
    trust: S.kepercayaan, integ: S.integritas,
    mahal, murah,
    pinjol: !!S.flags.pinjol && !S.flags.pinjolLunas,
  };
}

// Kalimat yang palsu (false/undefined) disaring keluar.
const pick = (...a) => a.filter(Boolean);

const LINES = {
  rahma(c) {
    const { st, s2, s3, s4 } = c;
    if (st === 'rintis') return pick(
      c.mine('katering') && 'Kapan mulai antar, Nak? Kantor kami sudah tanya terus. Delapan orang, ingat ya.',
      c.mine('katering') && c.mahal && 'Saya dengar harganya lumayan. Kami pegawai kelurahan, Nak, gajinya tidak seberapa.',
      !c.mine('katering') && 'Jadi kau pilih usaha lain? Tidak apa-apa. Makan siang kami tetap gorengan, hehe.',
      S_calo(c) && 'Kau sudah urus NIB? Jangan lewat calo, ya. Di kelurahan saya lihat sendiri berapa orang tertipu.',
      'Kalau butuh surat keterangan usaha, mampir saja ke kelurahan. Jangan malu bertanya.',
    );
    if (st === 'jalan') return pick(
      c.mine('katering') && c.trust >= 60 && 'Menu bergilirnya enak. Pak Lurah sampai tanya siapa yang masak.',
      c.mine('katering') && c.trust < 55 && 'Kemarin kotaknya telat setengah jam. Kami makan jam satu, Nak. Perut tidak bisa menunggu.',
      !c.mine('katering') && `Usaha ${c.thing} milikmu jalan? Saya lihat kau lewat pagi-pagi terus.`,
      'Jaga kesehatan. Saya sering lihat anak muda semangat sebulan, lalu sakit dua minggu.',
    );
    if (st === 'tumbuh') return pick(
      c.staff && `${c.staff} sopan sekali kalau mengantar. Kau pintar pilih orang.`,
      s2.solo && 'Masih sendirian? Saya kagum, tapi matamu kelihatan capek.',
      s2.markup && 'Nak, saya kerja di kantor pemerintah. Soal nota yang digelembungkan itu, cepat atau lambat selalu ketahuan.',
      s2.branch && 'Cabang di kampung sebelah ramai? Adik saya tinggal di sana, katanya rapi.',
      'Pajak UMKM jangan lupa dilapor, ya. Yang setengah persen itu. Lebih murah daripada dendanya.',
    );
    if (st === 'wariskan') return pick(
      s3.help === 'penuh' && 'Waktu banjir, kau yang pertama datang ke posko. Nama itu dicatat di kelurahan, walau tidak ada piagamnya.',
      s3.price === 'naik' && 'Waktu banjir harga dinaikkan, ya? Saya mengerti bahan susah. Tapi orang ingat siapa yang naik duluan.',
      s3.warung === 'jual' && 'Warung Om Yoh jadi dijual? Sayang. Tempat itu seperti ruang tamu kampung.',
      'Om Yoh makin jarang kelihatan. Sering-sering ditengok, Nak.',
    );
    if (st === 'nama') return pick(
      s4.award === 'beli' && 'Saya lihat spanduk penghargaanmu. Selamat. ...Saya cuma heran, kok yang menang yang itu-itu saja tiap tahun.',
      s4.stage === 'poles' && 'Angka di acara itu besar sekali. Kantor kami saja tidak sampai segitu, Nak.',
      s4.yohGone && 'Om Yoh orang baik. Di kelurahan, arsip izin usaha pertamanya masih ada. Ditulis tangan.',
      'Kau sudah jadi orang yang ditanya anak-anak muda. Hati-hati, itu beban yang manis.',
    );
    if (st === 'akhir') return pick(
      c.sold && 'Lapak itu sekarang punya Pak Gunawan, ya. Makanannya biasa saja. Dulu ada yang tanya kabar kami tiap antar.',
      c.stopped && 'Kau berhenti di tengah jalan? Tidak semua yang berhenti itu kalah, Nak.',
      'Kantor kami kadang masih menyebut namamu waktu jam makan siang.',
    );
    return [];
  },

  sila(c) {
    const { st, s2, s3, s4 } = c;
    if (st === 'rintis') return pick(
      c.mine('es') && 'Es balok sebelum subuh, betul ya? Saya pegang janjimu. Nelayan itu tidak bisa menunggu matahari.',
      c.mine('es') && c.murah && 'Murah sekali harganya. Saya senang, tapi kau sendiri dapat apa?',
      !c.mine('es') && 'Kau tidak jadi jual es? Ya sudah. Saya beli di kota lagi, ikannya layu lagi.',
      'Laut lagi tenang minggu ini. Doakan tangkapan bagus.',
    );
    if (st === 'jalan') return pick(
      c.mine('es') && c.trust >= 60 && 'Tiga minggu ini ikan saya sampai ke pasar masih segar. Pembeli tanya, "Daeng pakai es apa?"',
      c.mine('es') && c.trust < 55 && 'Kemarin esnya sudah setengah cair waktu sampai di perahu. Saya tidak marah. Tapi jangan terulang.',
      c.mine('es') && c.sunday && 'Hari Minggu kau tutup, ya. Awalnya saya kesal. Sekarang saya ikut libur juga. Ternyata laut masih ada hari Senin.',
      'Musim angin barat sebentar lagi. Perahu kecil banyak yang tidak berani turun.',
    );
    if (st === 'tumbuh') return pick(
      c.mine('es') && c.staff && `${c.staff} sudah hafal perahu saya. Dia taruh es sebelum saya datang.`,
      c.mine('es') && s2.storm === 'banting' && 'Harga esmu turun waktu usaha kota itu datang. Saya senang, tapi tolong jangan sampai kau yang tenggelam.',
      c.mine('es') && s2.storm === 'relasi' && 'Kau datang ke rumah saya waktu usaha kota itu buka. Tidak ada yang pernah datang begitu. Saya tetap pakai esmu.',
      !c.mine('es') && 'Usaha es dari kota itu murah, tapi esnya cepat cair. Murah sekali di depan, mahal di belakang.',
      'Anak saya mau berhenti sekolah, mau ikut melaut. Saya bilang jangan.',
    );
    if (st === 'wariskan') return pick(
      s3.help === 'penuh' && 'Waktu banjir, kau bagi es supaya ikan sumbangan tidak busuk. Nelayan di sini cerita itu di dermaga sampai sekarang.',
      s3.help === 'tolak' && 'Waktu banjir, banyak lapak tutup. Termasuk punyamu. Ya, semua orang punya urusannya.',
      s2.surplus === 'beasiswa' && 'Anak saya dapat beasiswa itu. Dia sekarang SMK. Saya tidak tahu harus bilang apa.',
      'Perahu saya sudah tua. Seperti saya.',
    );
    if (st === 'nama') return pick(
      s4.money === 'bersama' && 'Freezer bersama di koperasi itu... ikan kami sekarang bisa ditahan sampai harga bagus. Terima kasih tidak cukup, tapi itu yang saya punya.',
      s4.yohGone && 'Om Yoh dulu yang kasih saya utang es waktu perahu saya rusak. Tidak pernah ditagih.',
      'Orang dari kota datang foto-foto lapakmu. Kau sekarang terkenal, ya? Esnya tetap sama, kan?',
    );
    if (st === 'akhir') return pick(
      c.sold && 'Es di lapak itu sekarang datang jam enam. Kami sudah di laut jam lima.',
      'Laut tetap laut. Tapi kampung ini berubah sedikit, dan sebagian karena kau.',
    );
    return [];
  },

  wati(c) {
    const { st, s2, s3, s4 } = c;
    if (st === 'rintis') return pick(
      c.mine('laundry') && 'Jadi kau yang buka laundry antar-jemput? Puji Tuhan. Punggung saya sudah tidak kuat bawa cucian.',
      c.mine('laundry') && 'Tolong baju sekolah anak saya dipisah, ya. Kemarin di tempat lain luntur semua.',
      !c.mine('laundry') && 'Mesin cuci saya masih rusak. Kalau kau berubah pikiran, saya pelanggan pertama.',
      'Anak-anak ribut terus di rumah. Kalau kau dengar teriakan, itu dari rumah saya.',
    );
    if (st === 'jalan') return pick(
      c.mine('laundry') && c.trust >= 60 && 'Label namanya rapi sekali. Satu kaus kaki pun tidak tertukar. Tetangga sebelah mau ikut langganan.',
      c.mine('laundry') && c.trust < 55 && 'Kemeja suami saya kemarin ada noda yang tidak hilang. Saya cuma bilang, ya.',
      c.mine('laundry') && c.mahal && 'Harganya lebih mahal dari di kota. Tapi dijemput. Ya sudah, saya hitung bensin saya sendiri.',
      'Musim hujan, jemuran tidak kering-kering. Pantas laundry ramai.',
      'Anak saya yang kecil tanya, "Kakak itu jualan apa?" Saya bilang, jualan capek. Hehe.',
    );
    if (st === 'tumbuh') return pick(
      c.mine('laundry') && c.staff && `${c.staff} lipat bajunya seperti di toko. Saya sampai sayang memakainya.`,
      c.fired && `Saya dengar ${c.fired} tidak kerja denganmu lagi. Di kampung kecil, kabar begitu cepat menyebar, Nak.`,
      s2.list && 'Pak Udin cerita pelanggannya pindah semua ke tempatmu. Dia tidak bilang marah. Tapi matanya bilang.',
      'Suami saya sekarang kerja di proyek jalan. Pulang malam terus.',
      'Harga beras naik lagi. Semua orang menghitung ulang belanjanya bulan ini.',
    );
    if (st === 'wariskan') return pick(
      s3.udin === 'mitra' && 'Pak Udin sekarang kerja bareng kau? Saya lihat dia senyum lagi di pasar. Sudah lama tidak.',
      s3.udin === 'murah' && 'Saya dengar lapak Pak Udin dibeli murah sekali. Dia butuh uang, ya. Semua orang tahu.',
      s3.app === 'penuh' && 'Sekarang pesan lewat aplikasi? Saya tidak bisa pakai, Nak. Masih boleh WA langsung, kan?',
      'Rumah saya kena air waktu banjir. Kasur saja yang terselamatkan.',
    );
    if (st === 'nama') return pick(
      s4.money === 'bersama' && c.mine('laundry') && 'Mesin cuci bersama di Balai Warga itu... ibu-ibu sekarang punya tempat ngobrol sambil menunggu cucian.',
      s4.rian === 'akui' && 'Saya dengar kau minta maaf terbuka soal anak muda yang ikut-ikut usahamu itu. Jarang orang sukses mau begitu.',
      'Kau sekarang sering di koran kampung, ya. Saya simpan potongannya.',
      'Kau tetap sapa saya seperti dulu. Saya kira orang yang sudah terkenal lupa jalan ke gang ini.',
    );
    if (st === 'akhir') return pick(
      'Anak saya yang dulu teriak-teriak itu sekarang mau buka usaha juga. Saya suruh dia tanya kau dulu.',
    );
    return [];
  },

  nisa(c) {
    const { st, s2, s3, s4 } = c;
    if (st === 'rintis') return pick(
      c.heard('les') && 'Kau masih ingat cerita saya soal les? Belum ada yang buka. Tapi terima kasih sudah dengar.',
      !c.heard('les') && 'Kau sering lewat sini, tapi belum pernah mampir. Sibuk, ya?',
      `Jadi ${c.thing}, ya? Bagus. Kampung ini butuh orang yang mau mulai.`,
    );
    if (st === 'jalan') return pick(
      'Anak saya mau ikut kau jualan katanya. Biar belajar hitung kembalian.',
      c.pinjol && 'Nak, saya lihat orang tagih-tagih lewat telepon. Kalau butuh teman cerita, rumah saya di sini.',
      'Saya lihat kau capek sekali. Makan dulu, ya. Saya masak lebih tadi.',
    );
    if (st === 'tumbuh') return pick(
      s2.newJob && 'Ada orang kampung yang sekarang kerja di tempatmu? Itu kabar paling bagus bulan ini.',
      'Anak saya nilai matematikanya naik. Saya akhirnya ajar sendiri tiap malam, pakai uang belanja kalian sebagai soal. Hehe.',
      'Usaha besar dari kota itu kasih diskon terus. Saya ikut beli, maaf ya. Uang belanja tipis.',
    );
    if (st === 'wariskan') return pick(
      s3.help && s3.help !== 'tolak' && 'Waktu banjir, anak saya lihat kau angkut barang ke posko. Dia bilang mau seperti kau.',
      'Anak saya sudah SMP sekarang. Waktu cepat sekali.',
    );
    if (st === 'nama') return pick(
      s4.yohGone && 'Saya lihat kau di pemakaman Om Yoh. Kau diam lama sekali.',
      s4.stage === 'jujur' && 'Di acara itu kau bilang usahamu pernah hampir tutup. Anak saya tanya, "Kok Kakak itu tidak malu?"',
      'Kau tidak lupa jalan pulang, kan? Saya senang kau masih lewat sini.',
    );
    if (st === 'akhir') return pick('Kalau anak saya buka usaha nanti, boleh saya suruh dia magang di tempatmu?');
    return [];
  },

  ani(c) {
    const { st, s2, s3, s4 } = c;
    if (st === 'rintis') return pick(
      'Kak, tugas kuliah saya tentang UMKM. Boleh wawancara Kakak nanti? Hehe.',
      'Anak kos sini banyak yang belum sarapan sebelum kuliah, Kak. Siapa tahu jadi ide berikutnya.',
      c.heard('print') && 'Tempat print masih belum ada. Tapi Kakak satu-satunya yang tanya waktu itu.',
      c.mine('katering') && 'Anak kos boleh langganan katering juga, Kak? Murah sedikit, kami mahasiswa.',
    );
    if (st === 'jalan') return pick(
      'Saya buat makalah tentang usaha Kakak. Dosen saya tanya kenapa angkanya jujur sekali. Saya bilang memang begitu orangnya.',
      S_testi(c) && 'Kak, testimoni di brosur itu... teman kos saya bilang dia tidak pernah beli. Saya cuma kasih tahu.',
      'Kak, anak kos sini kadang tidak makan dua kali sehari. Kalau ada sisa jualan, kami mau beli murah.',
    );
    if (st === 'tumbuh') return pick(
      c.staff && `${c.staff} kerja di tempat Kakak, ya? Kelihatan senang.`,
      s2.wage === 'layak' && 'Saya dengar Kakak gaji karyawan di atas kesepakatan. Di tempat magang saya, malah kami yang bayar.',
      'Saya lulus semester ini, Kak. Mau cari kerja dulu atau buka usaha, ya?',
    );
    if (st === 'wariskan') return pick(
      'Saya sudah kerja di kota, Kak. Pulang kampung tiap Sabtu. Kampung ini rasanya kecil sekarang, tapi hangat.',
      s3.app && `Kak, ${s3.app === 'penuh' ? 'usaha Kakak sekarang di aplikasi juga' : 'aplikasi itu'}... hati-hati komisinya, ya. Teman saya di sana tahu hitungannya.`,
    );
    if (st === 'nama') return pick(
      s4.stage === 'poles' && 'Kak, angka di panggung itu... Kakak sendiri yang bilang, jangan percaya angka tanpa bukti. Saya cuma ingatkan.',
      s4.stage === 'jujur' && 'Video Kakak di acara itu saya bagikan ke grup kantor. Banyak yang bilang baru kali ini dengar pengusaha mengaku pernah salah.',
      'Kak, kalau suatu hari saya buka usaha, Kakak mau jadi mentor saya?',
    );
    if (st === 'akhir') return pick('Saya simpan makalah tentang usaha Kakak. Nilainya A. Tapi bukan itu yang paling saya ingat.');
    return [];
  },

  basri(c) {
    const { st, s2, s3, s4 } = c;
    if (st === 'rintis') return pick(
      'Grup WA RT sudah saya kabari soal usahamu. Ingat: warga sini cepat percaya, tapi juga cepat kecewa.',
      S_calo(c) && 'Kau bayar Pak Dul untuk urus izin? Haduh, Nak. Itu gratis. Lain kali tanya saya dulu.',
    );
    if (st === 'jalan') return pick(
      c.trust >= 60 && 'Di rapat RT kemarin, namamu disebut dua kali. Dua-duanya bagus.',
      c.trust < 55 && 'Ada warga yang mengeluh di grup. Saya tahan dulu. Tapi kau perbaiki, ya.',
      c.sunday && 'Kau tutup hari Minggu? Bagus. Lapak di kampung ini jarang yang berani.',
      'Iuran kebersihan bulan ini jangan lupa, ya. Usaha juga warga.',
    );
    if (st === 'tumbuh') return pick(
      s2.newJob && 'Terima kasih sudah ambil orang dari kampung sendiri. Pengangguran di RT ini berkurang satu. Saya catat itu.',
      c.fired && `${c.fired} datang ke rumah saya minta surat pengantar kerja. Saya kasih. Tidak usah dibahas.`,
      s2.markup && 'Nak, ada kabar soal nota kantor yang dinaikkan. Saya tidak tanya. Tapi saya kenal kau dari kecil.',
      'Usaha dari kota itu tidak ikut kerja bakti. Kau ikut. Warga lihat itu.',
    );
    if (st === 'wariskan') return pick(
      s3.help === 'penuh' && 'Waktu air naik, kau datang tanpa dipanggil dua kali. RT ini berutang padamu.',
      s3.help === 'tolak' && 'Saya mengerti kau tidak bisa bantu posko. Tapi lain kali, datang saja walau sebentar. Muka itu penting.',
      s3.warungJob && 'Warung Om Yoh tetap buka, dan ada orang kampung yang digaji di sana. Itu bagus untuk kita semua.',
      'Saya mau pensiun dari RT. Capek. Mau gantikan?',
    );
    if (st === 'nama') return pick(
      s4.money === 'bersama' && 'Alat bersama yang kau belikan itu sekarang dicatat jadi aset RT. Saya buat papan namanya, tapi kau tidak mau namamu ditulis. Ya sudah.',
      s4.award === 'beli' && 'Penghargaan itu... ada yang bilang bisa dibeli. Saya tidak percaya. Kau tidak begitu, kan?',
      'Anak muda di grup RT sekarang semua mau jadi pengusaha. Gara-gara kau.',
    );
    if (st === 'akhir') return pick('Kampung ini lebih rapi daripada waktu kau mulai. Saya tidak bilang itu semua karena kau. Tapi sebagian.');
    return [];
  },

  ijah(c) {
    const { st, s2, s3, s4 } = c;
    if (st === 'rintis') return pick(
      c.heard('umkm') && 'Kau masih ingat kue saya? Saya mulai foto-foto pakai HP anak saya. Masih jelek, hehe.',
      `Lapak ${c.thing} milikmu dekat dengan saya. Kita tetangga jualan sekarang.`,
      'Kalau butuh kotak kue untuk kemasan, saya tahu tempat yang murah. Tanya saja.',
      S_sindir(c) && 'Saya dengar kau bilang-bilang ke pembeli soal lapak lain. Hati-hati, Nak. Pasar ini kecil.',
    );
    if (st === 'jalan') return pick(
      c.trust >= 60 && 'Pembelimu mampir ke saya juga. Ramai satu, ramai semua.',
      c.murah && 'Harga jualmu murah sekali. Saya ikut-ikutan turunkan, eh, malah rugi. Hati-hati perang harga, Nak.',
      'Kue sisa kemarin saya bawakan. Jangan bilang tidak suka.',
    );
    if (st === 'tumbuh') return pick(
      s2.branch && 'Cabang, Nak? Saya satu lapak saja sudah pusing. Kau hebat. Tapi istirahat juga.',
      s2.storm === 'banting' && 'Kau banting harga waktu usaha kota itu datang. Saya tidak bisa ikut. Kue saya tidak laku seminggu.',
      'Pesanan kue saya sekarang lewat WA. Ada yang mengajari. Anak muda.',
    );
    if (st === 'wariskan') return pick(
      s3.udin === 'tolak' && 'Pak Udin sudah tutup. Lapak sebelahnya kosong. Pasar terasa sepi di bagian itu.',
      s3.udin === 'adil' && 'Kau beli lapak Pak Udin dengan harga pantas. Dia cerita ke semua orang. Matanya basah waktu cerita.',
      'Lutut saya makin sakit. Mungkin tahun depan saya berhenti jualan.',
      'Usaha besar dari kota itu ada yang mau beli resep kue saya. Saya bilang tidak dijual. Hehe.',
    );
    if (st === 'nama') return pick(
      'Cucu saya yang sekarang pegang kue. Fotonya bagus-bagus, pesanannya sampai kota.',
      s4.yohGone && 'Om Yoh dulu pembeli kue saya yang pertama. Tiap pagi dua potong. Saya masih sisihkan dua potong. Kebiasaan.',
    );
    if (st === 'akhir') return pick('Kue saya masih ada, walau yang buat sekarang cucu. Kau mampir, ya.');
    return [];
  },

  rudi(c) {
    const { st, s2, s3, s4 } = c;
    if (st === 'rintis') return pick(
      'Kak, butuh orang posting di Instagram? Saya bisa edit video. Murah, hehe.',
      'HP saya sudah baikan. Servis di kota juga, tiga hari. Kak tidak buka servis HP saja?',
    );
    if (st === 'jalan') return pick(
      'Kak, video lapak Kakak saya upload. Yang lihat 300. Itu banyak untuk kampung ini!',
      c.pinjol && 'Kak, aplikasi pinjaman itu yang suka kirim pesan ke kontak, kan? Teman saya kena. Ibunya ditelepon terus.',
      'Kak, kalau besar nanti saya boleh kerja sama Kakak?',
    );
    if (st === 'tumbuh') return pick(
      c.staff && `${c.staff.startsWith('Bu') ? c.staff : 'Kak ' + c.staff} keren. Saya mau seperti dia, punya gaji sendiri.`,
      s2.solo && 'Kak, masih kerja sendiri? Saya bisa bantu hari Sabtu, gratis juga tidak apa-apa. ...Ya, dikasih sedikit juga boleh.',
      'Saya sudah kelas tiga, Kak. Mau lanjut kuliah atau kerja, belum tahu.',
    );
    if (st === 'wariskan') return pick(
      s3.app && 'Kak, aplikasi pesan antar itu ada fitur yang tidak Kakak pakai. Mau saya ajarkan?',
      'Saya diterima kerja di toko HP di kota, Kak. Gajinya kecil, tapi saya belajar.',
    );
    if (st === 'nama') return pick(
      s4.stage === 'poles' && 'Kak, video Kakak di panggung itu ramai. Tapi ada yang komentar soal angkanya. Saya hapus komentarnya. ...Salah, ya?',
      s4.bayuOpen && 'Bang Bayu sekarang lebih sering di kampung. Katanya dia belajar dari Kakak soal menutup yang tidak jalan.',
      'Kak, saya buka servis HP kecil-kecilan di rumah. Kakak dulu yang bilang, mulai dari masalah orang.',
      'Kak, followers Kakak naik terus. Tapi Kakak tetap balas pesan orang kampung. Itu yang saya tiru.',
    );
    if (st === 'akhir') return pick('Kak, servis HP saya sudah punya dua pelanggan tetap. Kecil, tapi punya sendiri.');
    return [];
  },

  martha(c) {
    const { st, s2, s3, s4 } = c;
    if (st === 'rintis') return pick(
      'Saya doakan usahamu. Bukan supaya cepat besar, tapi supaya kau tetap jadi orang yang sama sesudahnya.',
      'Kalau ragu, ingat: kau tidak sedang membuktikan diri kepada siapa pun. Kau sedang belajar melayani.',
      c.heard('jahit') && 'Ibu-ibu masih menunggu kelas jahit. Mungkin bukan kau yang buka. Tapi kau sudah mendengar, itu permulaan.',
    );
    if (st === 'jalan') return pick(
      c.sunday && 'Kau tutup hari Minggu. Anak-anak sekolah Minggu tanya, "Kakak yang jualan itu ke gereja juga?" Saya bilang, tanya sendiri.',
      !c.sunday && 'Hari Minggu kau tetap buka, ya. Saya tidak menghakimi, Nak. Saya cuma ingat, istirahat itu juga pemberian, bukan hanya aturan.',
      c.integ < 50 && 'Kau kelihatan berat akhir-akhir ini. Tidak usah cerita. Tapi kalau mau, pintu saya terbuka.',
      'Anak-anak sekolah Minggu sedang belajar soal talenta. Mereka tanya, apa jualan itu termasuk. Saya bilang termasuk, kalau dikerjakan dengan jujur.',
    );
    if (st === 'tumbuh') return pick(
      c.fired && `${c.fired} datang ke gereja hari Minggu. Dia duduk di belakang. Kalau kau datang, duduklah di dekatnya.`,
      s2.wage === 'layak' && 'Saya dengar kau menggaji orang dengan layak. Di kitab Yakobus, upah yang ditahan itu berteriak. Upah yang adil juga bersuara, hanya pelan.',
      s2.markup && 'Nak, saya tidak tahu urusan nota itu. Tapi saya tahu, tidak ada keuntungan yang sepadan dengan hati yang harus bersembunyi.',
      'Kelas jahit akhirnya mulai. Mesinnya pinjaman. Kecil-kecil, tapi jalan.',
    );
    if (st === 'wariskan') return pick(
      s3.help === 'penuh' && 'Waktu banjir, kau datang. Saya lihat tanganmu kotor lumpur. Itu khotbah yang lebih baik dari banyak khotbah saya.',
      s3.warung === 'serahkan' && 'Warung Om Yoh kau serahkan untuk dijalankan orang lain. Menyerahkan itu lebih sulit daripada memegang.',
      'Om Yoh sering duduk di bangku belakang gereja sekarang. Dia bilang, "Saya sedang belajar duduk diam."',
    );
    if (st === 'nama') return pick(
      s4.yohGone && 'Om Yoh pergi dengan tenang. Dia tidak membawa apa-apa, dan kelihatannya dia tidak merasa kehilangan apa-apa.',
      s4.award === 'beli' && 'Piagam di lapakmu itu bagus. Tapi Nak, kau tidak perlu membeli apa yang sudah diberikan dengan cuma-cuma: nilaimu di hadapan Tuhan.',
      s4.award === 'mundur' && 'Saya dengar kau mundur dari penghargaan itu. Tidak ada yang tahu. Tapi Bapa yang melihat yang tersembunyi tahu.',
      'Anak-anak sekolah Minggu masih ingat kau. Kau jadi contoh di cerita mereka, tanpa nama.',
    );
    if (st === 'akhir') return pick('Yang kau kerjakan dengan setia, besar atau kecil, tidak sia-sia di dalam Tuhan, Nak. Jalanlah terus.');
    return [];
  },

  tobi(c) {
    const { st, s2, s3, s4 } = c;
    if (st === 'rintis') return pick(
      'Dulu waktu muda saya juga buka toko. Tutup dua tahun kemudian. Tapi saya tidak menyesal mencoba.',
      c.heard('galon') && 'Galon masih telat, Nak. Tapi saya senang ada yang mau dengar orang tua cerita.',
      S_modal(c) === 'pinjol' && 'Kau pinjam uang di HP? Nak... utang yang bunganya tidak tidur itu lebih kejam dari rentenir zaman saya.',
      S_modal(c) === 'mama' && 'Uang Mamamu, ya? Kembalikan, Nak. Saya dulu pinjam dari ibu saya, tidak pernah lunas. Sampai sekarang saya menyesal.',
    );
    if (st === 'jalan') return pick(
      c.trust >= 60 && 'Kau ingat nama pembelimu. Itu ilmu yang tidak diajarkan sekolah.',
      'Kalau rugi, jangan cepat menyerah. Kalau untung, jangan cepat beli motor. Hehe.',
      S_utangMama(c) && 'Sudah kembalikan uang Mamamu? Jangan ditunda. Utang ke keluarga itu yang paling sering membuat rumah dingin.',
    );
    if (st === 'tumbuh') return pick(
      s2.newJob && 'Kau sudah menggaji orang. Zaman saya, orang yang menggaji orang lain dipanggil "Bos". Jangan sampai kau suka dipanggil begitu.',
      s2.sold === false && s2.branch === 'dimas' && 'Kerja sama dengan uang orang lain itu seperti naik perahu orang. Kau ikut aturannya.',
      'Lutut saya sudah tidak bisa ke pasar. Kau masih mau antar galon, Nak? Hehe. Bercanda.',
    );
    if (st === 'wariskan') return pick(
      s3.warung === 'jaga' && 'Kau jaga sendiri warung Om Yoh dan usahamu? Anak muda. Saya dulu juga begitu, lalu badan yang menagih.',
      'Om Yoh dan saya satu angkatan. Dia lebih dulu berhenti kerja. Saya lebih dulu berhenti jalan. Hehe.',
      'Kalau sudah punya sesuatu untuk diwariskan, Nak, pikirkan juga siapa yang akan menerimanya.',
    );
    if (st === 'nama') return pick(
      s4.yohGone && 'Sahabat saya sudah pulang lebih dulu. Saya tidak sedih untuk dia. Saya sedih untuk bangku kosong di warungnya.',
      'Di umur saya, orang tidak tanya lagi omzetmu berapa. Mereka tanya, siapa yang menemanimu.',
    );
    if (st === 'akhir') return pick('Kau sudah melewati lebih banyak musim dari toko saya dulu. Itu sudah cukup membuat orang tua ini bangga.');
    return [];
  },
};

// Bayu dan Edo: teman dan "guru bisnis" yang ikut berubah.
const FRIENDS = {
  bayu(c) {
    const { st, s2 } = c;
    if (st === 'rintis') return pick(
      S_flag(c, 'bayu') && 'Bro, saya akhirnya buka kopi susu juga. Modal dari bapak. Doakan, ya!',
      'Kau riset-riset terus, bro. Saya langsung buka saja. Kita lihat siapa duluan.',
    );
    if (st === 'jalan') return pick(
      'Kopi saya ramai minggu pertama. Minggu ini... ya, lumayan. Mungkin karena hujan.',
      c.trust >= 60 && 'Pelangganmu setia sekali, bro. Rahasianya apa? Jangan pelit.',
    );
    if (st === 'tumbuh') return pick(
      'Outlet kedua saya buka bulan depan. Pakai pinjaman lagi, tapi bunganya kecil kok. Katanya.',
      s2.branch && 'Kau buka cabang juga? Nah, begitu! Kita besar bareng, bro.',
      s2.solo && 'Masih sendirian? Bro, kau kerja seperti orang yang tidak percaya siapa-siapa.',
    );
    if (st === 'wariskan') return pick(
      'Bro, outlet saya empat sekarang. Tidur saya tiga jam. Tapi Instagram saya ramai!',
      'Bapak saya tanya kapan saya pulang makan malam. Saya bilang nanti kalau sudah sukses.',
    );
    if (st === 'nama' || st === 'akhir') return pick(
      s2.sold && 'Kau jual usahamu, bro? ...Kadang saya iri. Kau bisa berhenti. Saya tidak tahu caranya.',
      'Bro, kita sudah lama ya. Dulu kita cuma dua anak kampung yang mau usaha.',
    );
    return [];
  },
  edo(c) {
    const { st, s2 } = c;
    if (st === 'rintis') return pick(
      S_flag(c, 'seminar') && 'Bagaimana materi kelas kemarin? Paket lanjutan masih ada, diskon untuk alumni.',
      !S_flag(c, 'seminar') && 'Kelas "Cuan 30 Hari" angkatan baru sudah penuh. Kau rugi besar, bro.',
    );
    if (st === 'jalan') return pick(
      'Saya lihat lapakmu. Masih kecil, ya. Murid saya sudah ada yang omzet 50 juta. ...Katanya.',
      'Kau masih hitung manual di buku? Zaman sekarang, bro. Beli template saya, cuma 300 ribu.',
    );
    if (st === 'tumbuh') return pick(
      s2.markup && 'Saya dengar kau dapat kontrak kantor. Itu baru main besar, bro. Jangan banyak tanya.',
      'Saya buka kelas baru: "Rekrut Tim Tanpa Drama". Kau bisa jadi pembicara tamu, gratis. Eh, kau yang bayar tiket, ya.',
    );
    if (st === 'wariskan') return pick(
      'Bro, saya mau buat acara besar tahun depan. Panggung, lampu, penghargaan. Kau harus ikut.',
      'Usahamu tahan banting juga, ya. Saya pikir kau tutup tahun pertama.',
    );
    if (st === 'nama' || st === 'akhir') return pick(
      s2.sold && 'Usaha dijual? Bisa jadi bahan kelas saya: "Exit Strategy untuk Pemula". Boleh pakai ceritamu, bro?',
      'Kelas saya sepi sekarang, bro. Orang lebih percaya yang jualannya kelihatan, bukan yang pamer mutasinya.',
    );
    return [];
  },
};

// Narasumber riset: pelanggan yang ikut menua bersama usahamu.
function topicLines(c, name) {
  const { st, s2, s3 } = c;
  if (st === 'rintis') return pick('Semoga usahamu jalan, ya. Kabari kalau sudah buka.', `Saya tunggu ${c.thing}-mu. Jangan janji-janji saja.`);
  if (st === 'jalan') return pick(
    c.trust >= 60 && 'Kau ingat apa yang saya keluhkan waktu itu. Dan kau perbaiki. Itu yang membuat saya kembali.',
    c.trust < 55 && 'Jujur saja, minggu lalu saya kecewa. Tapi saya beri kesempatan lagi.',
    c.mahal && 'Harganya di atas yang biasa saya bayar. Kalau mutunya terus begini, saya masih mau.',
    'Saya cerita ke saudara saya soal usahamu.',
  );
  if (st === 'tumbuh') return pick(
    c.staff && `Sekarang yang melayani saya ${c.staff}. Ramah. Tapi saya rindu kau juga sesekali.`,
    s2.storm === 'relasi' && 'Kau datang ke rumah saya waktu usaha kota itu buka. Saya tidak pindah. Itu alasannya.',
    'Saya lihat lapakmu makin ramai. Jangan lupa pelanggan lama, ya.',
  );
  if (st === 'wariskan') return pick(
    s3.price === 'naik' && 'Waktu banjir, harga naik. Saya bayar, karena tidak ada pilihan. Tapi saya ingat.',
    s3.price === 'tetap' && 'Waktu banjir, harga tetap. Saya tahu itu tidak mudah. Terima kasih.',
    'Sudah berapa tahun saya langganan, ya? Lupa. Pokoknya lama.',
  );
  if (st === 'nama' || st === 'akhir') return pick(
    c.sold && 'Pemilik baru lapak itu tidak kenal saya. Dulu kau tahu pesanan saya tanpa saya bilang.',
    'Kau masih ingat saya? Saya salah satu yang kau wawancarai dulu, waktu belum ada apa-apa.',
  );
  return [];
}

// helper kecil untuk flag Bab 1–8
function S_calo(c) { return !!c.S.flags.calo; }
function S_testi(c) { return !!c.S.flags.testimoniPalsu; }
function S_sindir(c) { return !!c.S.flags.sindir; }
function S_modal(c) { return c.S.flags.modal; }
function S_utangMama(c) { return (c.S.utangMama || 0) > 0; }
function S_flag(c, k) { return !!c.S.flags[k]; }

// Kembalikan satu kalimat untuk warga ini, bergilir per tahap. null bila tidak ada.
export function nextLine(S, kind, id, name) {
  const c = ctx(S);
  let list = [];
  if (kind === 'problem' && LINES[id]) list = LINES[id](c);
  else if (kind === 'bayu' || kind === 'edo') list = FRIENDS[kind](c);
  else if (kind === 'topic') list = topicLines(c, name);
  if (!list.length) return null;
  S.chat = S.chat || {};
  const key = `${id}:${c.st}`;
  const i = S.chat[key] || 0;
  S.chat[key] = i + 1;
  return list[i % list.length];
}
