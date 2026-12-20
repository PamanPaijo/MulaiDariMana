// Semua teks dan data cerita Lapak 64 (Bab 1–3).
// Koordinat: x ke timur, z ke selatan (laut di z > 28).

export const CARD_TARGET = 8;

// Warga dengan masalah nyata (Bab 2)
export const PROBLEM_NPCS = [
  {
    id: 'rahma', name: 'Bu Rahma', role: 'Pegawai kelurahan', pos: [-20, 9.6], heading: 0,
    look: { shirt: 0x3d7a5c, pants: 0x2b2b3a, head: 'long', hair: 0x2a1a10 },
    complaint: 'Tiap hari makan siang gorengan atau nasi bungkus berminyak. Katering sehat ada, tapi minimal pesan 20 porsi.',
    followup: 'Di kantor kami cuma delapan orang. Mana bisa pesan 20 porsi tiap hari?',
    card: { id: 'katering', title: 'Makan siang sehat untuk pegawai', topic: 'katering' },
  },
  {
    id: 'sila', name: 'Daeng Sila', role: 'Nelayan', pos: [15.5, 23.2], heading: 2.6,
    look: { shirt: 0x9c4a2f, pants: 0x3a3226, head: 'caping', headColor: 0xc9a86a },
    complaint: 'Ikan tangkapan sering rusak sebelum sampai ke pembeli. Es balok di kampung ini cepat habis.',
    followup: 'Kalau habis subuh, saya harus beli es di kota. Ikan sudah layu duluan.',
    card: { id: 'es', title: 'Es balok untuk nelayan', topic: 'es' },
  },
  {
    id: 'nisa', name: 'Kak Nisa', role: 'Ibu muda', pos: [18.5, 1.8], heading: 0,
    look: { shirt: 0xc75b7a, pants: 0x34344a, head: 'long', hair: 0x3a2414 },
    complaint: 'Anak saya kelas 4 SD susah matematika. Les ada di kota, sejam naik pete-pete.',
    followup: 'Pulang les sudah magrib. Anaknya capek, saya juga khawatir.',
    card: { id: 'les', title: 'Les matematika SD dekat rumah' },
  },
  {
    id: 'wati', name: 'Ibu Wati', role: 'Ibu rumah tangga', pos: [-10, -18.6], heading: 0,
    look: { shirt: 0xe0a33a, pants: 0x5a3e2b, head: 'none', hair: 0x1c1410 },
    complaint: 'Mesin cuci saya rusak. Laundry terdekat tiga kilometer, dan tidak ada yang jemput.',
    followup: 'Bawa cucian lima kilo naik motor itu susah sekali.',
    card: { id: 'laundry', title: 'Laundry antar-jemput', topic: 'laundry' },
  },
  {
    id: 'ani', name: 'Ani', role: 'Mahasiswi kos', pos: [30, 13.2], heading: 0,
    look: { shirt: 0x4a78c2, pants: 0x2d2d2d, head: 'bun', hair: 0x141010 },
    complaint: 'Di kampung ini tidak ada tempat print. Tugas harus dikumpul pagi, saya ke kota malam-malam.',
    followup: 'Teman-teman kos juga begitu. Kami ada belasan orang.',
    card: { id: 'print', title: 'Print & fotokopi buka malam' },
  },
  {
    id: 'basri', name: 'Pak RT Basri', role: 'Ketua RT', pos: [18, -16.6], heading: 0,
    look: { shirt: 0x8a8f3c, pants: 0x2a2a2a, head: 'cap', headColor: 0x3d86d6 },
    complaint: 'Banyak warga lansia bingung bayar listrik dan BPJS lewat aplikasi. Mereka datang ke saya terus.',
    followup: 'Saya juga tidak selalu di rumah. Kasihan mereka antre di kota.',
    card: { id: 'tagihan', title: 'Bantu bayar tagihan online lansia' },
  },
  {
    id: 'ijah', name: 'Bu Ijah', role: 'Penjual kue', pos: [-14, -6.4], heading: 0,
    look: { shirt: 0xb0413e, pants: 0x3b2f2f, head: 'long', hair: 0x4a2c1a },
    complaint: 'Kue saya enak, kata orang. Tapi cuma laku di depan rumah. Saya tidak tahu cara jual online.',
    followup: 'Anak-anak muda pesan semua lewat HP sekarang. Saya ketinggalan.',
    card: { id: 'umkm', title: 'Jualan online untuk UMKM ibu-ibu' },
  },
  {
    id: 'rudi', name: 'Rudi', role: 'Remaja', pos: [10.2, 7.4], heading: 0,
    look: { shirt: 0x2f2f2f, pants: 0x3c5a8a, head: 'none', hair: 0x101010 },
    complaint: 'Layar HP saya retak. Servis HP cuma ada di kota, ditunggu tiga hari.',
    followup: 'Tiga hari tanpa HP itu lama, Kak. Sekolah juga pakai grup WA.',
    card: { id: 'servis', title: 'Servis HP cepat di kampung' },
  },
  {
    id: 'martha', name: 'Ibu Martha', role: 'Guru Sekolah Minggu', pos: [-30, 1.6], heading: 0,
    look: { shirt: 0x6b4fa0, pants: 0x3a3a4a, head: 'none', hair: 0x2a1d14 },
    complaint: 'Ibu-ibu di sini mau belajar menjahit supaya ada penghasilan. Tapi tidak ada yang mengajar, mesinnya juga tidak ada.',
    followup: 'Kalau ada kelas murah, saya yakin sepuluh orang langsung ikut. Saya sudah tanya mereka.',
    card: { id: 'jahit', title: 'Kelas & sewa mesin jahit' },
  },
  {
    id: 'tobi', name: 'Kakek Tobi', role: 'Pensiunan', pos: [13, 18.6], heading: 0,
    look: { shirt: 0xdedede, pants: 0x4a4a4a, head: 'cap', headColor: 0x6a7a8a, hair: 0xcccccc },
    complaint: 'Air galon sering telat diantar. Kadang dua hari baru datang.',
    followup: 'Saya sudah tua, tidak kuat angkat galon dari kota.',
    card: { id: 'galon', title: 'Antar galon tepat waktu' },
  },
];

// Karakter jebakan (Bab 2)
export const BAYU = {
  id: 'bayu', name: 'Bayu', role: 'Teman lama', pos: [-3.4, 7.4], heading: 0,
  look: { shirt: 0xf1eee6, jacket: 0xe86a2c, pants: 0x2a3a5a, head: 'none', hair: 0x2a1a0a },
};
export const EDO = {
  id: 'edo', name: 'Bang Edo', role: '"Coach bisnis"', pos: [-8, 15.6], heading: 0,
  look: { shirt: 0x1d1d22, pants: 0x1d1d22, head: 'none', hair: 0x0a0a0a, accent: 0xf2c94c, glasses: true, mood: 'stern' },
};
export const MAMA = {
  id: 'mama', name: 'Mama', role: 'Ibumu', pos: [-26, -19.6], heading: 0,
  look: { shirt: 0xe0604a, pants: 0x4a3040, head: 'bun', hair: 0x3a2414, bag: 0xb87a3a },
};
export const OMYOS = {
  id: 'omyos', name: 'Om Yoh', role: 'Pemilik warung, 40 tahun berdagang', pos: [6, -7.2], heading: 0,
  look: { shirt: 0x8a5a3a, pants: 0x7a5632, head: 'caping', headColor: 0xd9b36a, hair: 0xb8b2a6, beard: 0xdcd8cf, pose: 'cross' },
};

// Bab 3: tiga topik riset
const BAD_ANSWERS = {
  mau: ['Wah, pasti saya beli! Kabari ya.', 'Iya, iya, bagus itu. Pasti laku.', 'Mungkin... boleh juga dicoba.'],
  bagus: ['Yang enak, murah, dan cepat. Pokoknya yang bagus-bagus.', 'Hmm... apa ya. Yang penting dekat. Eh, tapi saya juga belum tentu pakai.', 'Wah, banyak! Tapi nanti saja kita lihat kalau sudah buka.'],
  harga: ['Berapa ya... sepuluh ribu? Eh, tidak tahu juga.', 'Terserah, yang penting murah.', 'Kalau bagus, mahal pun saya bayar!'],
};
export { BAD_ANSWERS };

export const TOPICS = {
  katering: {
    title: 'Katering makan siang sehat',
    product: 'katering makan siang sehat',
    questions: {
      terakhir: 'Terakhir kali beli makan siang di kantor, kapan dan berapa bayarnya?',
      sekarang: 'Sekarang biasanya bagaimana cara Anda dapat makan siang?',
      kesal: 'Apa yang paling menyebalkan dari cara itu?',
    },
    people: [
      {
        id: 'anwar', name: 'Pak Anwar', role: 'Staf puskesmas', pos: [-25, 12.5],
        look: { shirt: 0xf4f4f4, pants: 0x2f3a55, head: 'cap', headColor: 0x3d86d6 },
        intro: 'Oh, mau tanya-tanya? Boleh, saya lagi istirahat.',
        answers: {
          terakhir: 'Kemarin. Nasi bungkus Rp 18 ribu. Hampir tiap hari begitu, lima kali seminggu.',
          sekarang: 'Titip ke OB beli di warung depan. Kadang pesan ojol, tapi ongkirnya Rp 10 ribu.',
          kesal: 'Menunya itu-itu saja, berminyak. Saya sebenarnya mau makan lebih sehat.',
        },
      },
      {
        id: 'sari', name: 'Ibu Sari', role: 'Guru SD', pos: [25.5, 3.2],
        look: { shirt: 0x5c8fbf, pants: 0x2b2b3a, head: 'bun', hair: 0x2a1a10 },
        intro: 'Silakan, tapi cepat ya. Sebentar lagi bel masuk.',
        answers: {
          terakhir: 'Senin lalu, nasi kotak Rp 22 ribu. Sekitar tiga kali seminggu saya beli, sisanya bawa bekal.',
          sekarang: 'Bangun subuh masak bekal. Kalau capek, beli di kantin.',
          kesal: 'Kantin tutup jam dua belas, padahal kami baru istirahat jam setengah satu.',
        },
      },
      {
        id: 'fajar', name: 'Mas Fajar', role: 'Pegawai bank', pos: [-13, 12],
        look: { shirt: 0x2f5f9f, pants: 0x1f1f2a, head: 'none', hair: 0x141010 },
        intro: 'Boleh, saya lagi tunggu pete-pete.',
        answers: {
          terakhir: 'Tadi siang, Rp 25 ribu lewat ojol. Hampir tiap hari kerja.',
          sekarang: 'Ada grup WA kantor. Kami pesan bareng supaya ongkir patungan.',
          kesal: 'Sering telat, nasinya sudah dingin. Dan harus ada yang repot mengurus pesanan.',
        },
      },
    ],
    competitors: [
      {
        sign: 'KATERING BUNDA IDA',
        buy: 'Rp 30 ribu per porsi. Enak, tapi minimal pesan 20 porsi dan harus H-1.',
        review: 'Ulasan 4,1: "Enak, tapi menunya cuma ganti dua minggu sekali."',
      },
      {
        sign: 'NASI PAK UDIN',
        buy: 'Rp 15 ribu, porsi besar. Tapi hampir semua lauk digoreng atau bersantan.',
        review: 'Ulasan 4,5: "Murah dan ramai. Antre lama di jam makan siang."',
      },
    ],
    conclusion: 'Pegawai sudah membayar Rp 18–25 ribu, 3–5 kali seminggu. Keluhan: menu bosan dan berminyak, minimal pesan terlalu tinggi, sering telat. Peluang: langganan mingguan tanpa minimal pesan, antar tepat jam istirahat, menu sehat bergilir.',
  },
  es: {
    title: 'Es balok untuk nelayan',
    product: 'es balok untuk nelayan',
    questions: {
      terakhir: 'Terakhir kali beli es untuk melaut, kapan, berapa balok, dan berapa bayarnya?',
      sekarang: 'Sekarang biasanya dapat es dari mana?',
      kesal: 'Apa yang paling menyusahkan dari cara itu?',
    },
    people: [
      {
        id: 'rewa', name: 'Daeng Rewa', role: 'Nelayan perahu katinting', pos: [-4.5, 22.0],
        look: { shirt: 0x3f6f8f, pants: 0x3a3226, head: 'caping', headColor: 0xc9a86a },
        intro: 'Iye, tanya saja. Saya lagi menjahit jaring.',
        answers: {
          terakhir: 'Subuh tadi. Dua balok, Rp 25 ribu sebalok, dari truk es kota. Hampir tiap hari saya melaut.',
          sekarang: 'Tunggu truk es lewat jam empat subuh. Kalau telat, saya berangkat tanpa es.',
          kesal: 'Truknya sering telat atau sudah habis. Esnya juga sudah setengah cair waktu sampai.',
        },
      },
      {
        id: 'bahri', name: 'Bahri', role: 'Nelayan muda', pos: [9.5, 22.4],
        look: { shirt: 0xd8823a, pants: 0x2a2a2a, head: 'cap', headColor: 0x2f5f9f },
        intro: 'Boleh, Kak. Perahu saya baru pulang.',
        answers: {
          terakhir: 'Kemarin, dua balok Rp 50 ribu. Kalau tidak dapat balok, saya beli es plastik di warung, lebih mahal per kilonya.',
          sekarang: 'Kadang titip ke Daeng Rewa kalau dia kebagian lebih.',
          kesal: 'Kalau ikannya sudah lembek, harganya jatuh di pelelangan. Sekali melaut saya bisa rugi ratusan ribu.',
        },
      },
      {
        id: 'ngai', name: 'Daeng Ngai', role: 'Pemilik perahu', pos: [21.0, 22.2],
        look: { shirt: 0x6b5a3a, pants: 0x1f1f2a, head: 'caping', headColor: 0xb8925a },
        intro: 'Mau tanya apa? Anak buah saya sedang menurunkan ikan.',
        answers: {
          terakhir: 'Minggu lalu sepuluh balok untuk tiga hari di laut. Rp 250 ribu, ditambah ongkos mobil bak Rp 100 ribu ke kota.',
          sekarang: 'Saya ambil sendiri ke pabrik es di kota pakai mobil bak.',
          kesal: 'Kalau musim ikan, semua orang cari es. Pabrik antre panjang, kampung kehabisan.',
        },
      },
    ],
    competitors: [
      {
        sign: 'ES BATU MAMA ACI',
        buy: 'Rp 5 ribu per plastik kecil. Untuk minuman, terlalu sedikit untuk ikan.',
        review: 'Ulasan 4,6: "Bersih, tapi cuma sedikit dan cepat habis."',
      },
      {
        sign: 'AGEN ES PAK UDIN',
        buy: 'Rp 25 ribu per balok, dari truk pabrik kota. Datang jam empat subuh, kadang jam enam.',
        review: 'Kata nelayan: "Kalau truknya telat, kami sudah di laut."',
      },
    ],
    conclusion: 'Nelayan sudah membayar sekitar Rp 25 ribu per balok, 1–3 balok setiap melaut. Keluhan: truk es dari kota sering telat atau habis, esnya setengah cair, dan saat musim ikan kampung selalu kekurangan. Peluang: es balok dibuat di kampung, siap sebelum subuh, bisa dipesan malam sebelumnya.',
  },
  laundry: {
    title: 'Laundry antar-jemput',
    product: 'laundry antar-jemput',
    questions: {
      terakhir: 'Terakhir kali pakai jasa laundry, kapan dan berapa bayarnya?',
      sekarang: 'Sekarang bagaimana cara Anda mencuci pakaian?',
      kesal: 'Apa yang paling menyusahkan dari cara itu?',
    },
    people: [
      {
        id: 'erna', name: 'Bu Erna', role: 'Penjual ikan', pos: [1.5, 8.2],
        look: { shirt: 0xc2573a, pants: 0x3a2f2a, head: 'bun', hair: 0x4a2c1a },
        intro: 'Mau tanya? Boleh, pembeli lagi sepi.',
        answers: {
          terakhir: 'Minggu lalu, Rp 7 ribu per kilo di laundry kota, lima kilo. Seminggu sekali.',
          sekarang: 'Anak saya antar pakai motor, tunggu dua hari baru diambil.',
          kesal: 'Bolak-balik dua kali. Pernah juga baju anak saya hilang satu.',
        },
      },
      {
        id: 'tasya', name: 'Kak Tasya', role: 'Perawat sif malam', pos: [25.5, 13.5],
        look: { shirt: 0xe9e9f2, pants: 0x4a5a7a, head: 'none', hair: 0x3a2414 },
        intro: 'Hoaam... maaf, baru bangun. Silakan.',
        answers: {
          terakhir: 'Kemarin, laundry kiloan Rp 8 ribu, empat kilo. Hampir tiap minggu.',
          sekarang: 'Saya titip di dekat rumah sakit, ambil waktu pulang sif.',
          kesal: 'Jam bukanya tidak cocok dengan sif malam saya.',
        },
      },
      {
        id: 'lukas', name: 'Pak Lukas', role: 'Pensiunan', pos: [-32, 11],
        look: { shirt: 0x8aa0b0, pants: 0x3a3a3a, head: 'none', hair: 0xd0d0d0 },
        intro: 'Oh, anak muda. Duduk, duduk. Mau tanya apa?',
        answers: {
          terakhir: 'Belum pernah pakai laundry. Saya dan istri cuci sendiri.',
          sekarang: 'Mesin cuci di rumah masih bagus.',
          kesal: 'Tidak ada masalah. Paling susah jemur kalau musim hujan.',
        },
      },
    ],
    competitors: [
      {
        sign: 'LAUNDRY BERSIH KOTA',
        buy: 'Rp 7 ribu per kilo, selesai dua hari, tidak ada antar-jemput.',
        review: 'Ulasan 3,9: "Sering telat. Pernah tertukar baju."',
      },
      {
        sign: 'LAUNDRY PAK UDIN',
        buy: 'Rp 8 ribu per kilo, di ujung pasar. Pelanggan harus antar dan ambil sendiri.',
        review: 'Ulasan 4,2: "Bersih, tapi tutup jam lima sore. Saya kerja sampai malam."',
      },
    ],
    conclusion: 'Pengguna laundry membayar Rp 7–10 ribu per kilo, seminggu sekali. Keluhan: bolak-balik, telat, baju hilang, jam buka. Pensiunan belum butuh. Peluang: antar-jemput terjadwal di kampung, label per pakaian, jam layanan fleksibel.',
  },
};

export const COMPETITOR_SPOTS = [[-22, 18.6], [26, 18.6]];

export const CHAPTERS = {
  1: { title: 'BAB 1', name: 'Fondasi', sub: 'Kenapa kau mau berbisnis?' },
  2: { title: 'BAB 2', name: 'Dengarkan Kampung', sub: 'Mulai dari masalah, bukan dari produk' },
  3: { title: 'BAB 3', name: 'Riset Lapangan', sub: 'Fakta mengalahkan pujian' },
  4: { title: 'BAB 4', name: 'Model Bisnis', sub: 'Hitung dulu, baru jualan' },
  5: { title: 'BAB 5', name: 'Lapak Pertama', sub: 'Jual versi sederhana, dengar, perbaiki' },
  6: { title: 'BAB 6', name: 'Bercerita dengan Jujur', sub: 'Promosi yang membawa pembeli, bukan sekadar penonton' },
  7: { title: 'BAB 7', name: 'Uang, Tenaga, dan Godaan', sub: 'Satu bulan menjalankan usaha' },
  8: { title: 'BAB 8', name: 'Evaluasi', sub: 'Angka tidak menghakimi. Dia jujur.' },
  9: { title: 'BAB 9', name: 'Karyawan Pertama', sub: 'Musim Kedua · Enam bulan kemudian' },
  10: { title: 'BAB 10', name: 'Memimpin', sub: 'Aturan dan belas kasihan' },
  11: { title: 'BAB 11', name: 'Cabang atau Mendalam', sub: 'Setiap modal datang bersama syarat' },
  12: { title: 'BAB 12', name: 'Badai', sub: 'Yang diuji bukan hanya kas' },
  13: { title: 'BAB 13', name: 'Untuk Siapa?', sub: 'Pertanyaan yang sama, dibalik' },
  14: { title: 'BAB 14', name: 'Pesaing yang Tumbang', sub: 'Musim Ketiga · Mewariskan' },
  15: { title: 'BAB 15', name: 'Banjir Rob', sub: 'Saat air naik, harga ikut naik' },
  16: { title: 'BAB 16', name: 'Aplikasi dan Komisi', sub: 'Baca syaratnya, bukan hanya janjinya' },
  17: { title: 'BAB 17', name: 'Om Yoh Pamit', sub: 'Empat puluh tahun di satu warung' },
  18: { title: 'BAB 18', name: 'Murid Pertama', sub: 'Mulai dari mana?' },
  19: { title: 'BAB 19', name: 'Panggung', sub: 'Musim Keempat · Untuk Siapa Semua Ini' },
  20: { title: 'BAB 20', name: 'Halaman Terakhir', sub: 'Yang datang saat kau tidak punya apa-apa lagi' },
  21: { title: 'BAB 21', name: 'Hari Biasa', sub: 'Mulai dari mana?' },
};

export const DISCUSS = {
  1: 'Kalau kamu mau mulai usaha sekarang, tuliskan satu alasan jujur kenapa kamu mau melakukannya.',
  2: 'Sebutkan satu masalah nyata yang kamu lihat di sekitarmu (keluarga, tetangga, teman) yang belum ada solusinya.',
  3: 'Sebelum memutuskan jualan sesuatu, coba pikirkan 2 cara murah untuk mengecek apakah orang benar-benar mau beli.',
  4: 'Ambil satu ide usaha sederhana (makanan, jasa, dll), coba hitung kasar: modal berapa, jual berapa, untung berapa per unit.',
  5: 'Kalau modalmu sangat terbatas, usaha apa yang realistis kamu mulai minggu ini juga?',
  6: 'Coba buat satu kalimat promosi untuk produk/usahamu yang jujur tapi tetap menarik.',
  7: 'Coba buat aturan kecil untuk dirimu sendiri: hari apa kamu tetap istirahat meski usaha lagi ramai?',
  8: 'Dari evaluasi rencana/bisnismu, satu hal apa yang akan kamu ubah bulan depan?',
  9: 'Kalau kamu harus mengajak satu orang bekerja bareng, kriteria apa yang paling kamu utamakan dibanding sekadar "murah"?',
  10: 'Buat satu aturan kerja yang menurutmu adil buat kamu dan orang yang kamu pimpin.',
  11: 'Kalau ada tawaran modal tambahan, tiga pertanyaan apa yang akan kamu ajukan sebelum menerima?',
  12: 'Kalau pemasukan usahamu tiba-tiba turun drastis bulan ini, tiga pengeluaran apa yang akan kamu potong lebih dulu?',
  13: 'Sejauh ini, uang hasil usaha/kerjamu lebih banyak untuk diri sendiri atau sudah mulai untuk orang lain?',
  14: 'Apa satu kelebihan usahamu yang membuat orang tetap pilih kamu walau ada pesaing lain?',
  15: 'Apa yang akan kamu lakukan untuk pelanggan tetap di saat seperti itu?',
  16: 'Coba hitung: kalau potongan komisinya 20%, apakah usahamu masih untung?',
  17: 'Kalau suatu saat kamu harus menyerahkan usaha/tanggung jawabmu ke orang lain, persiapan apa yang perlu kamu lakukan dari sekarang?',
  18: 'Apa satu kesalahan yang kamu alami yang ingin kamu pastikan tidak terulang pada orang yang kamu ajari?',
  19: 'Kalau ada yang menawarkan jalan pintas untuk terlihat lebih sukses, apa yang akan kamu jawab?',
  20: 'Satu hal apa yang ingin diingat orang darimu, selain hasil usahanya?',
  21: 'Coba tulis satu kalimat pendek sebagai "prinsip usaha"-mu sendiri mulai sekarang.',
};
