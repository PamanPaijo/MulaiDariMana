// Data Bab 4 (Model Bisnis) dan Bab 5 (Lapak Pertama).
// Titik lapak pasar: x = -6, -2, 2, 6 pada z = 2.5. Lapak pemain (Bab 5) = x 6.

export const PASAR_SPOTS = [[-6, 4.3], [-2, 4.3], [2, 4.3], [6, 4.3]];
export const MY_STALL = { x: 6, z: 2.5, front: [6, 4.45], behind: [6, 1.15] };
export const QUEUE = [[6, 4.5], [6, 5.7], [6, 6.9], [6, 8.1], [6.9, 9.2], [5.1, 9.2]];
// Titik depan rumah/kantor pelanggan untuk usaha antar-jemput (laundry) dan antar (katering).
export const DOORS = [[-20, 7.8], [25.5, 1.4], [-25, 10.8], [-13, 10.2], [30.5, -3.8], [18.5, 3.6], [-10, -16.8], [18, -14.8], [-14, -4.6], [-30, 3.4], [13, 16.8], [25.5, 11.8], [-32, 9.4], [1.5, 9.8]];
export const ROUTE = {
  laundry: { verb: 'Jemput', done: 'dijemput', who: 'rumah pelanggan', prep: 'Menimbang', open: 'Hari ini kau berkeliling menjemput cucian. Pelanggan menunggu di depan rumahnya (bertanda ?). Dekati, lalu tekan A.' },
  es: { verb: 'Antar', done: 'diantar', who: 'nelayan', prep: 'Menurunkan', open: 'Es balok sudah dimuat di gerobak motor. Nelayan menunggu di depan rumah sebelum berangkat melaut (bertanda ?). Dekati, lalu tekan A sebelum mereka berangkat.' },
  katering: { verb: 'Antar', done: 'diantar', who: 'kantor pelanggan', prep: 'Menyerahkan', open: 'Kotak makan siang sudah siap di motor. Pelanggan menunggu di kantornya (bertanda ?). Dekati, lalu tekan A sebelum jam istirahat habis.' },
};
// Suasana pasar harian di Bab 5. Petunjuk pagi tidak selalu benar.
export const MOODS = {
  ramai: { mult: 1.6, label: 'Ramai' },
  normal: { mult: 1, label: 'Biasa' },
  sepi: { mult: 0.45, label: 'Sepi' },
};
export const MOOD_TEXT = {
  katering: {
    ramai: { hint: 'Kabarnya ada rapat besar di kantor kelurahan hari ini.', why: 'Ada rapat besar dan banyak tamu dari kecamatan. Semua kantor memesan lebih.' },
    normal: { hint: 'Pagi biasa. Tidak ada kabar apa-apa.', why: 'Hari biasa. Pesanan datang seperti yang kau duga.' },
    sepi: { hint: 'Ada upacara peringatan di kecamatan pagi ini.', why: 'Sebagian besar pegawai ikut upacara di kecamatan, dan makan siang sudah disediakan di sana.' },
  },
  es: {
    ramai: { hint: 'Kata orang di dermaga, ikan sedang musim. Perahu pulang penuh.', why: 'Musim ikan. Semua nelayan butuh es lebih banyak dari biasanya.' },
    normal: { hint: 'Pagi biasa. Tidak ada kabar apa-apa.', why: 'Hari biasa. Pesanan datang seperti yang kau duga.' },
    sepi: { hint: 'Angin barat bertiup kencang sejak semalam.', why: 'Ombak besar. Sebagian besar nelayan tidak melaut hari ini, dan es yang tidak terjual mencair.' },
  },
  laundry: {
    ramai: { hint: 'Matahari terik setelah tiga hari mendung.', why: 'Setelah tiga hari mendung, semua orang ingin cuciannya cepat selesai.' },
    normal: { hint: 'Pagi biasa. Tidak ada kabar apa-apa.', why: 'Hari biasa. Pesanan datang seperti yang kau duga.' },
    sepi: { hint: 'Langit mendung gelap sejak subuh.', why: 'Hujan deras dari siang. Orang menunda mencuci sampai cuaca membaik.' },
  },
};
export const INCIDENT = {
  katering: { text: 'Tabung gas habis di tengah masak, dan ban motor bocor waktu mengantar.', cost: 140000 },
  es: { text: 'Listrik padam empat jam semalam. Sebagian es mencair, dan kau terpaksa membeli dari agen untuk menutup pesanan.', cost: 160000 },
  laundry: { text: 'Pompa mesin cuci rusak. Servis darurat, dan dua pelanggan harus menunggu sehari lagi.', cost: 220000 },
};
export const SPAWNS = [[-14, 11.5], [14, 11.5], [0, 15], [20, 6], [-18, 6], [10, 13], [-6, 13]];

export const PAK_DUL = {
  id: 'dul', name: 'Pak Dul', role: '"Jasa urus izin cepat"', pos: [-15.6, 10.6], heading: 0,
  look: { shirt: 0x7a3d6a, pants: 0x222222, head: 'none', hair: 0x0e0e0e, accent: 0xe8c547 },
};

export const MUTU = {
  hemat: { label: 'Hemat', mult: 0.75, sat: 0.6 },
  standar: { label: 'Standar', mult: 1, sat: 0.8 },
  premium: { label: 'Premium', mult: 1.3, sat: 0.93 },
};

export const ECON = {
  katering: {
    unit: 'porsi', perOrder: 1, perishable: true, wtp: [18000, 25000],
    stallName: 'KATERING SEHAT',
    components: [
      { seller: 'Lapak Beras Bu Nur', label: 'Beras & bumbu', cost: 3000 },
      { seller: 'Lapak Ikan Daeng Rani', label: 'Lauk ikan/ayam', cost: 7000 },
      { seller: 'Lapak Sayur Mak Ita', label: 'Sayur & buah', cost: 2000 },
      { seller: 'Toko Plastik Koh Ahong', label: 'Kotak & sendok', cost: 1500 },
    ],
    extra: { label: 'Bensin antar', cost: 1500 },
    fixedMonthly: 600000, fixedLabel: 'gas, galon, sewa dapur kecil',
    prices: [14000, 20000, 23000, 32000],
    stock: [10, 16, 24],
    baseDemand: { A: 15, B: 12, C: 8 },
    order: ['Satu kotak, ya!', 'Saya pesan satu.', 'Makan siang hari ini apa?', 'Satu, bungkus.'],
    wish: 'Menunya bisa ganti tiap hari? Kalau ikan terus, kami bosan.',
    improve: 'Menu sehat bergilir lima hari (sesuai keluhan riset)',
  },
  es: {
    unit: 'balok', perOrder: 2, perishable: true, wtp: [20000, 28000],
    stallName: 'ES BALOK NELAYAN',
    components: [
      { seller: 'Depot Air Pak Rahman', label: 'Air bersih yang dimasak', cost: 3000 },
      { seller: 'Toko Plastik Koh Ahong', label: 'Plastik cetakan', cost: 1000 },
      { seller: 'Konter Token Kak Ical', label: 'Listrik freezer per balok', cost: 6000 },
      { seller: 'Toko Bangunan Om Jo', label: 'Karung & serbuk kayu', cost: 2000 },
    ],
    extra: { label: 'Bensin gerobak motor', cost: 2000 },
    fixedMonthly: 450000, fixedLabel: 'sewa freezer peti dari Pak Rahman',
    prices: [12000, 20000, 24000, 35000],
    stock: [12, 18, 28],
    baseDemand: { A: 10, B: 8, C: 6 },
    order: ['Dua balok, ya.', 'Masih ada es?', 'Saya ambil dua.', 'Besok subuh bisa siap?'],
    wish: 'Bisa pesan malam sebelumnya lewat WA? Supaya pasti kebagian.',
    improve: 'Terima pesanan malam sebelumnya lewat WA (sesuai keluhan nelayan)',
  },
  laundry: {
    unit: 'kg', perOrder: 4, perishable: false, wtp: [7000, 10000],
    stallName: 'LAUNDRY ANTAR-JEMPUT',
    components: [
      { seller: 'Toko Sabun Bu Endang', label: 'Deterjen', cost: 800 },
      { seller: 'Lapak Pak Iwan', label: 'Pewangi', cost: 400 },
      { seller: 'Toko Plastik Koh Ahong', label: 'Plastik & label', cost: 600 },
      { seller: 'Pengecer bensin Daeng Lau', label: 'Bensin antar-jemput', cost: 1000 },
    ],
    extra: { label: 'Listrik & air', cost: 1200 },
    fixedMonthly: 500000, fixedLabel: 'sewa mesin cuci dan setrika uap',
    prices: [3500, 8000, 9000, 15000],
    stock: [32, 48, 64],
    baseDemand: { A: 13, B: 10, C: 7 },
    order: ['Empat kilo, ya.', 'Bisa jemput besok?', 'Cucian seminggu ini.', 'Tolong yang wangi, ya.'],
    wish: 'Bisa kasih label nama di tiap baju? Saya takut tertukar.',
    improve: 'Label nama per pakaian (sesuai keluhan riset)',
  },
};

// Rancangan usaha (Lean Canvas disederhanakan): indeks 0 selalu jawaban yang berdasar riset
export const CANVAS = {
  katering: {
    masalah: ['Pegawai kantor kecil sulit dapat makan siang sehat karena katering minta minimal 20 porsi', 'Ibu rumah tangga tidak sempat memasak untuk keluarga setiap hari', 'Anak kos sulit mendapat makanan rumahan yang murah'],
    pelanggan: ['Pegawai kelurahan, puskesmas, sekolah dan bank di kampung (kantor 5–15 orang)', 'Keluarga yang sering mengadakan syukuran dan arisan', 'Mahasiswa dan anak kos di sekitar kampung'],
    nilai: ['Langganan mingguan tanpa minimal pesan, diantar tepat jam istirahat, menu bergilir', 'Menu premium dengan bahan organik dan takaran ahli gizi', 'Porsi besar dengan harga paling murah di kampung'],
    saluran: ['Grup WA kantor dan brosur yang dititip di kantor-kantor', 'Akun Instagram dengan foto makanan yang menggugah selera', 'Spanduk di depan rumah dan cerita dari mulut ke mulut'],
    uang: ['Rp 20–23 ribu per porsi, dibayar mingguan di muka', 'Rp 15 ribu per porsi, dibayar saat makanan sampai', 'Rp 35 ribu per porsi untuk menu premium'],
  },
  es: {
    masalah: ['Nelayan kekurangan es sebelum melaut; truk es kota sering telat dan esnya setengah cair', 'Warung kesulitan mendapat es batu kecil untuk minuman dingin', 'Pedagang ikan di pasar butuh tempat pendingin yang bisa disewa'],
    pelanggan: ['Nelayan perahu kecil dan pemilik perahu di kampung yang melaut hampir setiap hari', 'Warung kopi dan penjual es teh di kampung', 'Pabrik pengolahan ikan di kota'],
    nilai: ['Es balok siap sebelum subuh, bisa dipesan malam sebelumnya, diantar ke dermaga', 'Es kristal higienis dalam kemasan bermerek', 'Harga paling murah di kampung, Rp 15 ribu per balok'],
    saluran: ['Grup WA nelayan dan papan pesanan di dermaga', 'Akun Instagram dengan video proses pembuatan es', 'Spanduk besar di jalan poros'],
    uang: ['Rp 20–24 ribu per balok, dibayar saat diantar, langganan dibayar mingguan', 'Rp 15 ribu per balok supaya semua nelayan beralih', 'Rp 35 ribu per balok untuk es premium'],
  },
  laundry: {
    masalah: ['Warga yang pakai laundry harus bolak-balik ke kota; sering telat dan baju hilang', 'Para lansia sudah tidak kuat mencuci sendiri', 'Banyak rumah di kampung belum punya mesin cuci'],
    pelanggan: ['Keluarga sibuk, pedagang dan perawat sif di kampung yang sudah biasa pakai laundry', 'Para pensiunan dan lansia di kampung', 'Penginapan dan homestay di sepanjang pesisir'],
    nilai: ['Jemput-antar terjadwal, label per pakaian, jam layanan fleksibel', 'Cuci kilat, tiga jam selesai', 'Harga paling murah di kampung, Rp 5 ribu per kilo'],
    saluran: ['Grup WA RT dan stiker nomor WA di warung-warung', 'Akun TikTok dengan video proses mencuci dan melipat', 'Papan nama besar di depan rumah'],
    uang: ['Rp 8–9 ribu per kilo, sudah termasuk jemput-antar', 'Rp 6 ribu per kilo, ongkos antar dihitung terpisah', 'Langganan Rp 150 ribu per bulan, cuci sepuasnya'],
  },
};
export const CANVAS_LABELS = {
  masalah: 'Masalah apa yang kau selesaikan?',
  pelanggan: 'Siapa pelanggan pertamamu?',
  nilai: 'Apa yang membuatmu berbeda?',
  saluran: 'Lewat mana mereka tahu dan memesan?',
  uang: 'Bagaimana kau dibayar?',
};
export const CANVAS_TITLES = { masalah: 'Masalah', pelanggan: 'Pelanggan', nilai: 'Nilai unik', saluran: 'Saluran', uang: 'Arus uang' };

export const CUSTOMER_LOOKS = [
  { shirt: 0xf1eee6, pants: 0x2b2b3a, head: 'long', hair: 0x9a4e24, bag: 0xb87a3a },
  { shirt: 0xc75b7a, pants: 0x34344a, head: 'long', hair: 0x2a1a10 },
  { shirt: 0x2f5f9f, pants: 0x1f1f2a, head: 'none', hair: 0x141010 },
  { shirt: 0xe0a33a, pants: 0x5a3e2b, head: 'none', hair: 0x1c1410 },
  { shirt: 0x8a8f3c, pants: 0x2a2a2a, head: 'cap', headColor: 0x3d86d6 },
  { shirt: 0xf0f0f0, pants: 0x3a4a6a, head: 'bun', hair: 0x3a2414, bag: 0xc78a3a },
  { shirt: 0x9c4a2f, pants: 0x3a3226, head: 'caping', headColor: 0xc9a86a },
  { shirt: 0x6b4fa0, pants: 0x3a3a4a, head: 'none', hair: 0x2a1d14 },
  { shirt: 0x4a78c2, pants: 0x2d2d2d, head: 'long', hair: 0x141010 },
  { shirt: 0xb0413e, pants: 0x3b2f2f, head: 'none', hair: 0x101010 },
];
