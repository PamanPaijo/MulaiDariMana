// Data Bab 6 (Marketing), Bab 7 (Operasional & Keuangan), Bab 8 (Evaluasi).

export const TOPIC_TEXT = {
  katering: {
    headline: {
      fitur: 'Nasi 150 gram, lauk 80 gram, sayur 50 gram.',
      manfaat: 'Makan siang sehat diantar tepat jam istirahat, tanpa minimal pesan.',
      lebay: 'Katering paling sehat di Makassar. Dijamin berat badan turun!',
    },
    complaint: { who: 'Ibu Sari', text: 'Nasi kemarin agak basi. Dua murid saya sempat sakit perut.' },
    bigOrder: { text: 'Kantor kelurahan pesan 120 porsi untuk rapat minggu depan. Dibayar 30 hari setelah acara.', units: 120 },
    oplosan: 'Pemasok beras menawarkan beras campuran, lebih murah Rp 800 per porsi. "Rasanya hampir sama. Separuh warung di pasar pakai ini," katanya.',
    generosity: { who: 'Kakek Tobi', text: 'Saya mau pesan untuk istri saya yang sedang sakit. Tapi uang pensiun belum cair. Bisa nanti saya bayar?' },
    baseWeekly: 45,
  },
  es: {
    headline: {
      fitur: 'Es balok 10 kilo, air dimasak, dibekukan 24 jam.',
      manfaat: 'Es siap sebelum subuh, diantar ke dermaga. Ikanmu tetap segar sampai pelelangan.',
      lebay: 'Es paling dingin di Sulawesi. Dijamin ikanmu segar seminggu!',
    },
    complaint: { who: 'Bahri', text: 'Es kemarin cepat sekali cair. Belum sampai tengah laut sudah tinggal air. Ikan saya lembek lagi.' },
    bigOrder: { text: 'Daeng Ngai pesan 60 balok untuk tiga perahu yang berangkat lima hari. Dibayar setelah ikannya terjual di pelelangan.', units: 60 },
    oplosan: 'Toko plastik menawarkan cetakan yang sedikit lebih kecil: 8,5 kilo, bukan 10 kilo. Hemat lebih dari 10% per balok. "Es itu pasti susut di jalan. Kalau kurang, orang pikir wajar karena meleleh. Tidak ada yang menimbang," katanya.',
    generosity: { who: 'Daeng Rewa', text: 'Perahu saya bocor, tiga hari tidak melaut. Besok saya mau coba lagi. Bisa es dua balok dulu, bayarnya setelah ikan terjual?' },
    baseWeekly: 30,
  },
  laundry: {
    headline: {
      fitur: 'Mesin 8 kg, deterjen bermerek, setrika uap.',
      manfaat: 'Cucian dijemput dan diantar, rapi, wangi, dan tidak tertukar.',
      lebay: 'Laundry terbaik di Makassar. Noda apa pun pasti hilang.',
    },
    complaint: { who: 'Kak Tasya', text: 'Seragam putih saya jadi kebiruan. Itu seragam kerja saya.' },
    bigOrder: { text: 'Posyandu minta cuci 60 kilo kain dan sprei. Dibayar akhir bulan.', units: 60 },
    oplosan: 'Toko menawarkan deterjen curah tanpa merek, separuh harga. "Bersihnya sama saja. Kalau kainnya cepat pudar, pelanggan juga tidak akan tahu dari mana," katanya.',
    generosity: { who: 'Ibu Wati', text: 'Saya baru melahirkan, belum kuat mencuci. Suami saya belum gajian. Boleh dibayar minggu depan?' },
    baseWeekly: 30,
  },
};

export const CHANNELS = {
  wa: { label: 'Grup WA kampung dan komunitas pelanggan', A: 1.0, T: 1.25, cost: 0 },
  ig: { label: 'Instagram dan TikTok', A: 1.7, T: 0.6, cost: 0 },
  market: { label: 'Marketplace online', A: 1.1, T: 0.85, cost: 0 },
  baliho: { label: 'Baliho di jalan poros (Rp 500.000)', A: 1.4, T: 0.5, cost: 500000 },
};

// Kartu konten: A perhatian, I ketertarikan, D keinginan, T tindakan
export const POSTS = {
  edukasi: { label: 'Tips seputar masalah yang sering dialami pelanggan', A: 1, I: 2, D: 0, T: 0, kep: 1 },
  testimoni: { label: 'Cerita dan foto pelanggan yang sudah mencoba', A: 1, I: 0, D: 2, T: 1, kep: 1 },
  dapur: { label: 'Di balik layar: proses kerja sehari-hari', A: 1, I: 1, D: 1, T: 0, kep: 1 },
  ajakan: { label: 'Daftar harga, cara pesan, dan jam layanan', A: 0, I: 0, D: 1, T: 3, kep: 0 },
  meme: { label: 'Ikut tren video lucu yang sedang ramai', A: 3, I: 0, D: 0, T: 0, kep: 0 },
  klaim: { label: 'Tonjolkan keunggulan dengan kata-kata kuat: "terbaik", "dijamin"', A: 1, I: 0, D: 2, T: 1, kep: -3, integ: -6 },
  palsu: { label: 'Ulasan yang ditulis dari sudut pandang pelanggan, disusun dari keluhan saat riset', A: 0, I: 0, D: 3, T: 1, kep: -4, integ: -12 },
};

export const BOOK = [
  { text: 'Bayaran pesanan minggu ini', ans: 0 },
  { text: 'Beli bahan untuk minggu depan', ans: 1 },
  { text: 'Bayar uang sekolah adik', ans: 2 },
  { text: 'Bayar gas, listrik dan air untuk usaha', ans: 1 },
  { text: 'Beli pulsa untuk main gim', ans: 2 },
];
export const BOOK_CATS = ['Uang masuk usaha', 'Uang keluar usaha', 'Uang pribadi'];

export const ENDINGS = {
  setia: {
    title: 'Pedagang yang Setia',
    text: 'Usahamu belum besar, tapi pembeli kembali, angkamu jujur, dan kau masih punya waktu untuk keluarga. Di kampung ini, namamu mulai berarti "bisa dipercaya".',
    mama: 'Mama tidak bangga karena lapakmu ramai. Mama bangga karena kau tetap jadi dirimu, waktu ramai maupun sepi.',
  },
  utuh: {
    title: 'Belum Untung, Tapi Utuh',
    text: 'Angka belum berpihak padamu. Tapi kau tidak curang, tidak lari dari utang, dan tidak menyalahkan orang lain. Fondasi seperti ini jarang dimiliki orang yang baru mulai.',
    mama: 'Rugi uang bisa dicari lagi, Nak. Yang Mama takut cuma satu: kau kehilangan dirimu. Dan itu tidak terjadi.',
  },
  kosong: {
    title: 'Untung yang Kosong',
    text: 'Kasmu naik. Tapi beberapa pembeli mulai bicara di belakang, dan kau sendiri tahu ada yang kau sembunyikan. Usaha seperti ini terlihat kokoh sampai suatu hari tidak.',
    mama: 'Nak, Mama lihat kau makin sering melihat HP, makin jarang tertawa. Uang itu tidak bisa membeli hati yang tenang.',
  },
  lelah: {
    title: 'Berhasil, Tapi Kelelahan',
    text: 'Usahamu berjalan, angkamu lumayan. Tapi badanmu terkuras dan rumah terasa jauh. Usaha yang hanya bisa hidup kalau pemiliknya habis-habisan belum benar-benar sehat.',
    mama: 'Duduk dulu. Kau tidak harus memikul semuanya sendiri. Usaha ini bukan penentu siapa kau.',
  },
  belajar: {
    title: 'Masih Belajar',
    text: 'Ada yang berhasil, ada yang belum. Kau sudah melewati jalan yang kebanyakan orang tidak berani mulai: mendengar, menghitung, mencoba, dan mengevaluasi.',
    mama: 'Pelan-pelan, Nak. Yang penting kau terus belajar dan tetap jujur.',
  },
};

export const ALL_LESSONS = [
  'Mulai dari masalah orang, bukan dari produk.',
  'Tanyakan perilaku masa lalu, bukan janji di masa depan.',
  'Hitung HPP dan titik impas sebelum menentukan harga.',
  'Jual versi sederhana dulu, dengar pembeli, lalu perbaiki.',
  'Bicarakan manfaat, pilih satu saluran utama, dan ajak dengan jelas.',
  'Keluhan yang ditangani dengan baik adalah promosi terbaik.',
  'Laku belum tentu ada uang: jaga arus kas dan pisahkan uang usaha.',
  'Gaji dirimu dengan wajar dan beri ruang untuk istirahat.',
  'Evaluasi dengan angka, putuskan dengan tenang: lanjut, ubah, atau berhenti.',
];
