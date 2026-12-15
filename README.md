# Mulai dari Mana? — Belajar Merintis Usaha

Game diorama 3D low-poly berbahasa Indonesia tentang merintis usaha di kampung pesisir Makassar. Empat musim, 21 bab: dari mendengar masalah warga, riset pasar, harga dan HPP, menjalankan lapak, merekrut karyawan, membuka cabang, mewariskan, sampai pertanyaan tentang nama, kesuksesan, dan hidup yang menjadi persembahan.

Dibangun dengan three.js (sudah disertakan di folder `three/`), tanpa build tool. Berjalan di peramban, dioptimalkan untuk tablet. Bisa dipasang sebagai aplikasi (PWA) dan dimainkan tanpa internet setelah dibuka sekali.

## Menjalankan di komputer

Modul JavaScript butuh server lokal (tidak bisa dibuka langsung dengan dobel-klik `index.html`):

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Menerbitkan dengan GitHub Pages

1. Buat repositori baru di GitHub, lalu unggah seluruh isi folder ini (bukan folder induknya) ke cabang `main`.
2. Buka **Settings → Pages**, pilih **Deploy from a branch**, cabang `main`, folder `/ (root)`, lalu **Save**.
3. Setelah satu-dua menit game tersedia di `https://<username>.github.io/<nama-repo>/`.

## Memasang sebagai aplikasi

Buka alamat GitHub Pages di Chrome Android, lalu pilih menu **⋮ → Instal aplikasi** (atau **Tambahkan ke layar utama**). Game terbuka layar penuh dan tetap bisa dimainkan tanpa internet.

## Memperbarui

Setiap kali ada berkas yang diubah, naikkan nomor versi di baris pertama `sw.js` (`mulai-dari-mana-v1` → `v2`, dan seterusnya). Tanpa itu, perangkat yang sudah memasang game akan terus memakai versi lama dari cache.

## Struktur

| Berkas | Isi |
|---|---|
| `index.html`, `style.css` | Layar utama, HUD, dialog |
| `main.js` | Alur utama, dialog, simpan otomatis, Bab 1–3 |
| `rules.js` | Ekonomi dan aturan permainan |
| `bab45.js` … `bab1921.js` | Bab 4–21 |
| `content*.js`, `chatter.js` | Naskah, data usaha, percakapan warga |
| `world.js`, `actors.js`, `builder.js` | Dunia dan karakter 3D |
| `sw.js`, `manifest.webmanifest`, `icons/` | PWA |

Progres tersimpan di `localStorage` peramban masing-masing perangkat.

## Lisensi pihak ketiga

- three.js — MIT License
- Fredoka (font) — SIL Open Font License, lihat `fonts/OFL-fredoka.txt`
