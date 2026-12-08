# Mushaf Kata — Al-Qur’an Digital dengan Analisis Tata Bahasa

**Mushaf Kata** adalah aplikasi web interaktif untuk membaca Al-Qur’an kata demi kata (*word-by-word*), dilengkapi dengan fitur analisis morfologi dan tata bahasa Arab (I'rab) secara mendetail.

## Fitur Utama

- **Tampilan Kata demi Kata (*Word-by-Word*):** Menampilkan teks Arab berharakat lengkap, transliterasi Latin, dan terjemahan per kata dalam bahasa Indonesia.
- **Analisis Tata Bahasa & Morfologi:** Ketuk kata mana saja untuk melihat informasi rinci mengenai:
  - Transliterasi & Arti
  - Kelas Kata (*Part of Speech* / POS) dengan kode warna
  - Akar Kata (*Root*) tiga/empat huruf
  - Bentuk Dasar (*Lemma*)
  - Penjelasan Tata Bahasa (*I'rab* / posisi sintaksis dan morfologi)
- **Indeks Kemunculan Akar Kata:** Menampilkan daftar seluruh kata dalam korpus yang memiliki akar kata atau bentuk dasar yang sama, lengkap dengan navigasi langsung ke ayat terkait.
- **Pencarian Cerdas:** Mendukung pencarian berdasarkan akar kata Arab (dengan atau tanpa harakat/spasi), kata Arab, transliterasi Latin, maupun arti bahasa Indonesia.
- **Opsi Tampilan Fleksibel:** Pengguna dapat menyalakan atau mematikan tampilan transliterasi, arti per kata, dan penanda warna kelas kata sesuai kebutuhan belajar.
- **Dukungan Tema Terang & Gelap:** Otomatis menyesuaikan dengan preferensi tema sistem perangkat (*Light/Dark Mode*).

## Struktur Proyek

```text
mushaf-kata/
├── index.html   # Struktur utama antarmuka aplikasi web
├── style.css    # Pengaturan tata letak, tipografi Arab, dan tema warna
├── data.js      # Kamus kelas kata (POS) dan korpus data surah/ayat
├── app.js       # Logika interaktif, pencarian, pengindeksan, dan rendering UI
└── README.md    # Dokumentasi proyek
```

*(Catatan: Jika Anda menyimpan berkas gaya dan data dengan nama `style.cs` atau `data.cs`, pastikan referensi `<link>` dan `<script>` di `index.html` disesuaikan dengan nama berkas tersebut.)*

## Cara Menjalankan

1. Pastikan seluruh berkas (`index.html`, `style.css`, `data.js`, `app.js`) berada dalam satu direktori yang sama.
2. Buka berkas `index.html` secara langsung menggunakan peramban web modern (Chrome, Firefox, Safari, atau Edge), atau jalankan melalui server lokal seperti **Live Server** di VS Code.
3. Tidak memerlukan proses *build* atau dependensi eksternal selain Google Fonts (`Amiri Quran` dan `Instrument Sans`).
