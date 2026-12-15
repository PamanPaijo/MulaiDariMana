// Data Musim Kedua: Bab 9 (Karyawan Pertama) sampai Bab 13 (Untuk Siapa?).

// Kata kerja tempat kerja per topik, supaya dialog terasa sesuai usaha yang dipilih.
export const WORK = {
  katering: { place: 'dapur', task: 'memasak', thing: 'porsi', idea: 'Kalau sayur dan bumbu disiapkan malam sebelumnya, pagi kita bisa masak lebih banyak.', ideaRisk: 'Sebagian pelanggan mungkin merasa sayurnya kurang segar.' },
  es: { place: 'pabrik es', task: 'membuat es', thing: 'pesanan', idea: 'Kalau es dibungkus karung goni dan serbuk kayu sebelum diantar, esnya tahan lebih lama di perahu, dan nelayan mau membayar sedikit lebih.', ideaRisk: 'Butuh modal untuk karung dan serbuk kayu, dan seminggu pertama pasti agak repot.' },
  laundry: { place: 'tempat cuci', task: 'mencuci', thing: 'pesanan', idea: 'Kalau tiap pelanggan punya rak bernomor, kita tidak perlu menyortir ulang setiap pagi.', ideaRisk: 'Butuh beli rak, dan seminggu pertama pasti agak kacau.' },
};

export const CANDIDATES = {
  arman: {
    id: 'arman', name: 'Arman', role: 'Sepupumu', pos: [12.0, 3.0], heading: -0.3,
    look: { shirt: 0x4a78c2, pants: 0x2d2d2d, head: 'cap', headColor: 0xd85a3a },
    skill: 0.55, part: false, ask: 2_000_000,
    lines: [
      'Kak! Tante sudah cerita ke Mama Kakak, ya? Hehe. Iya, saya mau kerja.',
      'Dulu saya kerja di bengkel dua bulan, terus berhenti. Bosnya galak, Kak. Tapi sama Kakak pasti beda, kan?',
      'Saya memang belum pernah {task}. Tapi saya cepat belajar. Sungguh.',
    ],
    note: 'Sepupu. Belum berpengalaman, pernah berhenti kerja setelah dua bulan. Keluarganya sangat berharap.',
  },
  ros: {
    id: 'ros', name: 'Bu Ros', role: 'Tetangga, ibu dua anak', pos: [14.4, 4.8], heading: -0.4,
    look: { shirt: 0x8a5fb0, pants: 0x3a3a4a, head: 'bun', hair: 0x2a1a10 },
    skill: 0.9, part: true, ask: 1_600_000,
    lines: [
      'Selamat siang. Saya dengar kau cari orang.',
      'Suami saya meninggal tahun lalu. Anak saya dua, masih SD. Saya cuma bisa kerja jam tujuh sampai jam satu siang, karena jam satu saya jemput mereka.',
      'Dulu saya lama bekerja di {place} orang. Saya tahu kerjanya. Saya cuma minta kesempatan.',
    ],
    note: 'Berpengalaman dan teliti. Hanya bisa setengah hari. Sangat membutuhkan pekerjaan ini.',
  },
  rendi: {
    id: 'rendi', name: 'Rendi', role: 'Mantan pegawai pesaing', pos: [16.6, 7.0], heading: -0.6,
    look: { shirt: 0x2f2f2f, pants: 0x1f1f2a, head: 'none', hair: 0x101010 },
    skill: 1.0, part: false, ask: 3_000_000,
    lines: [
      'Tiga tahun saya kerja di lapak sebelah. Gaji tidak pernah naik, jadi saya keluar.',
      'Saya tahu semua pemasok murah mereka, dan saya pegang nomor pelanggan langganan mereka di HP. Kalau saya masuk, mereka bisa ikut.',
      'Saya minta Rp 3 juta. Tapi saya kerja dua kali lebih cepat dari orang baru. Kau bisa tanya siapa saja.',
    ],
    note: 'Paling cakap dan cepat. Minta gaji tinggi. Menawarkan membawa daftar pelanggan dari tempat lamanya.',
  },
};

export const NPC2 = {
  dimas: { id: 'dimas', name: 'Dimas', role: 'Teman SMA, pengusaha', pos: [9.8, -6.2], heading: -0.4, look: { shirt: 0xf1eee6, jacket: 0x4b7fc4, pants: 0x34344a, head: 'none', hair: 0x141010, glasses: true } },
  yoga: { id: 'yoga', name: 'Yoga', role: 'Keponakan Dimas', pos: [0, 0], look: { shirt: 0x9c4a2f, pants: 0x2a2a2a, head: 'none', hair: 0x1c1410 } },
  haris: { id: 'haris', name: 'Pak Haris', role: 'Bendahara kantor kelurahan', pos: [-17.6, 9.2], heading: 0.3, look: { shirt: 0xc9b98a, pants: 0x3a3226, head: 'none', hair: 0x1a1a1a } },
  gunawan: { id: 'gunawan', name: 'Pak Gunawan', role: 'Pengusaha dari kota', pos: [3.2, 12.8], heading: 0, look: { shirt: 0xf1eee6, jacket: 0x1f2f4f, pants: 0x1f1f2a, head: 'none', hair: 0x8a8a8a, accent: 0xe8c547, glasses: true, prop: 'tablet' } },
};

export const MISSING = {
  arman: 'Cicilan motor saya sudah tiga bulan menunggak, Kak. Kemarin orang dealer datang mau tarik motornya. Saya pikir bisa saya ganti minggu depan sebelum Kakak sadar.',
  ros: 'Anak saya yang kecil demam tinggi malam itu. Klinik minta bayar di muka. Saya mau bilang, tapi malu. Saya pikir saya ganti diam-diam waktu gajian.',
  rendi: 'Saya pinjam. Di tempat lama juga biasa begitu, nanti tinggal potong gaji. Ibu saya harus kontrol ke rumah sakit, dan antre BPJS-nya lama.',
};

export const SUNDAY = {
  arman: 'Kak, hari Minggu saya libur, ya? Teman-teman ajak main bola, dan pacar saya sudah protes.',
  ros: 'Hari Minggu itu satu-satunya hari saya bisa bersama anak-anak, ke gereja dan makan bersama. Bisa saya libur hari Minggu?',
  rendi: 'Hari Minggu saya mau libur. Kalau harus masuk, saya minta dibayar dua kali lipat.',
};

// Usaha besar dari kota yang datang di Bab 12, berbeda per jenis usaha.
export const FRANCHISE = {
  katering: { name: 'Dapur Kilat', sign: 'DAPUR KILAT · CABANG BARU', sign2: 'DAPUR KILAT · PASAR' },
  laundry: { name: 'Cuci Kilat', sign: 'CUCI KILAT · CABANG BARU', sign2: 'CUCI KILAT · PASAR' },
  es: { name: 'Es Kilat', sign: 'ES KILAT · PABRIK BARU', sign2: 'ES KILAT · AGEN PASAR' },
};
// Kontrak bermasalah di Bab 12, disesuaikan dengan siapa yang masuk akal membeli dalam jumlah besar.
export const HARIS = {
  katering: { role: 'Bendahara kantor kelurahan', who: 'kantor kelurahan', need: 'langganan makan siang untuk rapat-rapat', audit: 'Inspektorat memeriksa keuangan kantor kelurahan.' },
  laundry: { role: 'Bendahara kantor kelurahan', who: 'kantor kelurahan', need: 'langganan cuci seragam, taplak, dan gorden', audit: 'Inspektorat memeriksa keuangan kantor kelurahan.' },
  es: { role: 'Bendahara koperasi nelayan', who: 'koperasi nelayan', need: 'es untuk anggota koperasi, dibayar dari dana bantuan pemerintah', audit: 'Dinas Koperasi memeriksa penggunaan dana bantuan koperasi nelayan.' },
};

export const ENDINGS2 = {
  pelayan: {
    title: 'Pemimpin yang Melayani',
    text: 'Usahamu tumbuh, tapi yang lebih kau jaga adalah orang-orang di dalamnya. Karyawanmu bertahan bukan karena terpaksa, dan pelangganmu kembali bukan karena murah.',
    mama: 'Dulu kau bertanya modalnya dari mana. Sekarang Mama lihat modalmu yang paling besar: orang-orang yang percaya padamu.',
  },
  cukup: {
    title: 'Cukup',
    text: 'Usahamu tidak menjadi besar, dan memang kau tidak memaksanya. Kau tahu kapan berhenti menambah, dan kau masih punya waktu untuk hal-hal yang tidak bisa dibeli.',
    mama: 'Orang sering lupa bahwa "cukup" itu juga berkat, Nak. Mama senang kau tidak lupa.',
  },
  tumbang: {
    title: 'Jatuh, Tapi Tidak Hancur',
    text: 'Badai itu terlalu besar, dan angkamu belum pulih. Tapi kau tidak menipu siapa pun untuk menyelamatkan diri. Orang-orang tahu kau jatuh dengan tangan bersih.',
    mama: 'Usaha bisa jatuh. Tapi kau tidak dibuang, Nak. Kita mulai lagi dari meja makan ini.',
  },
  dingin: {
    title: 'Besar, Tapi Dingin',
    text: 'Angkamu naik. Tapi di belakangmu ada orang-orang yang tidak lagi menatap matamu, dan keputusan-keputusan yang kau harap tidak pernah dibicarakan.',
    mama: 'Mama tidak tahu harus bangga atau sedih. Kau berhasil, Nak. Tapi kau jadi sulit dikenali.',
  },
  dijual: {
    title: 'Diserahkan',
    text: 'Kau menjual usaha yang kau bangun dari nol. Uangnya nyata. Pertanyaan tentang apa yang terjadi pada orang-orang di dalamnya akan ikut kau bawa.',
    mama: 'Apa pun yang kau putuskan, ingat: tanganmu terbuka waktu menerima, biarlah terbuka juga waktu memberi.',
  },
};

export const LESSONS2 = [
  'Merekrut adalah keputusan tentang manusia, bukan hanya tentang kapasitas.',
  'Upah bukan sekadar biaya; itu hidup sebuah keluarga.',
  'Memimpin berarti menegakkan aturan tanpa kehilangan belas kasihan.',
  'Mendengar ide karyawan bisa lebih berharga daripada mempertahankan cara lama.',
  'Modal dari luar selalu datang bersama syarat. Baca syaratnya, bukan hanya angkanya.',
  'Cabang membutuhkan orang yang bisa dipercaya, bukan hanya uang.',
  'Saat badai datang, yang diuji bukan hanya kas, tapi juga kejujuran.',
  'Omzet sampai Rp 500 juta setahun bagi orang pribadi belum kena PPh, tapi tetap dicatat dan dilaporkan.',
  'Usaha yang sehat tahu untuk siapa ia ada.',
];
