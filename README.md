# SILASUM — Sistem Laporan Harian Isi Hunian

Aplikasi web responsif untuk pencatatan dan pelaporan harian data isi hunian Warga Binaan Pemasyarakatan (WBP) di **Lapas Kelas IIB Sumedang**[cite: 1, 2, 3, 7]. Dirancang dengan pendekatan *mobile-first* agar nyaman digunakan di ponsel petugas maupun desktop, dilengkapi penyimpanan lokal otomatis, validasi ringkas, ekspor gambar **JPG** (`3800×2500`) dengan latar belakang *template* gedung, serta opsi pengiriman data ke Google Spreadsheet via Google Apps Script[cite: 1, 2, 3, 7].

## Fitur Utama

* **Wizard Multi-Langkah (5 Tahap):** Info umum (tanggal, kapasitas, di luar Lapas), Register A (Tahanan), Register B (Narapidana), Tindak Pidana, dan Data Lainnya.
* **Ringkasan Real-Time & Status Hunian:** Menghitung otomatis kapasitas, total penghuni, persentase hunian, serta penanda status `Normal` / `Over`.
* **Responsif & Adaptif:** Tata letak *grid* fleksibel, navigasi *tab* yang dapat digeser di layar kecil, *progress bar*, dan dukungan *dark mode* otomatis mengikuti preferensi sistem[cite: 3, 7].
* **Penyimpanan Lokal & Konfirmasi Reset:** Data tersimpan di `localStorage` agar tidak hilang saat *refresh*, dengan konfirmasi sebelum mengosongkan angka.
* **Ekspor Gambar JPG (`bg.jpg`):** Merender laporan ke `<canvas>` resolusi tinggi di atas latar belakang `bg.jpg` dengan panel semi-transparan agar tetap terbaca[cite: 1, 2, 7].
* **Integrasi Spreadsheet (Opsional):** Mengirim *payload* JSON ke endpoint Google Apps Script Web App (`/exec`)[cite: 2].

## Struktur Proyek

```text
.
├── index.html      # Kerangka antarmuka, statistik, wizard, dan canvas tersembunyi
├── style.css       # Gaya responsif, tema gelap/terang, dan indikator status
├── app.js          # Logika form, validasi, render canvas JPG, dan POST ke Apps Script
└── bg.jpg          # Gambar latar belakang template laporan (letakkan sejajar dengan index.html)
