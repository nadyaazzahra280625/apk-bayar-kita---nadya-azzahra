# BayarKita — Simulasi Pembayaran Tagihan, SPP & Pulsa

![HTML5](https://img.shields.io/badge/HTML5-Semantic%20%26%20ARIA-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Sidebar%20Shell%20%26%20Grid-DB2777?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla%20ES6%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Storage](https://img.shields.io/badge/Persistence-localStorage-BE185D?style=flat-square)

**BayarKita** adalah aplikasi web frontend (*client-side Single Page Application*) yang mensimulasikan proses pembayaran berbagai tagihan rutin masyarakat Indonesia, cicilan biaya kuliah (SPP), serta pengisian pulsa dan paket data. Aplikasi berjalan sepenuhnya di browser tanpa backend server dan menyimpan seluruh transaksi serta status pembayaran di `localStorage`.

| Informasi Proyek | Detail |
| :--- | :--- |
| **Nama Aplikasi** | BayarKita |
| **Pengembang** | Nadya Azzahra |
| **NIM** | `231011401115` *(NIM Ganjil — Fokus penyempurnaan tampilan Desktop dengan responsivitas penuh di Tablet & Mobile)* |
| **Tema Antarmuka** | Bright Pretty Pink (`#db2777` / `#ec4899`), *Sidebar App Shell*, *Light & Dark Mode*, tipografi `Plus Jakarta Sans`, ikon vektor SVG duotone |
| **Sifat Aplikasi** | Simulasi Frontend 100% Client-Side (tanpa database, tanpa server, dan tanpa transaksi uang sungguhan) |

---

## Daftar Isi

1. [Alur Pengguna (User Journey)](#alur-pengguna-user-journey)
2. [Fitur Utama & Nilai Tambah](#fitur-utama--nilai-tambah)
3. [Teknologi & Library yang Digunakan](#teknologi--library-yang-digunakan)
4. [Cara Menjalankan](#cara-menjalankan)
5. [Data Uji Coba (Dummy Test Cases)](#data-uji-coba-dummy-test-cases)
6. [Struktur Direktori Proyek](#struktur-direktori-proyek)
7. [Lampiran Tugas & Demo](#lampiran-tugas--demo)

---

## Alur Pengguna (User Journey)

```mermaid
flowchart LR
  A["Input Nomor / NIM / HP"] --> B["Validasi Real-time & Submit"]
  B --> C["Simulasi Loading & Cek Data"]
  C --> D["Preview Rincian & Total"]
  D --> E{"Pilih Metode Bayar"}
  E --> F["Virtual Account"]
  E --> G["QRIS + Timer 5 Menit"]
  E --> H["Teller / Kasir"]
  F & G & H --> I["Proses Pembayaran"]
  I --> J["Simpan localStorage & Struk PDF / Print"]
```

---

## Fitur Utama & Nilai Tambah

### 1. Halaman & Modul Utama (SPA)

| View | Hash Route | Deskripsi Fitur |
| :--- | :--- | :--- |
| **Beranda** | `#home` | Kartu saldo dompet simulasi (disertai modal **Isi Saldo**), ringkasan jumlah transaksi, total pengeluaran, jumlah tagihan lunas, akses cepat 6 layanan, promo interaktif, dan transaksi terakhir. |
| **Bayar Tagihan** | `#bills` | Pembayaran **Listrik PLN**, **PDAM**, **Internet**, dan **Seminar / Event**. Validasi 8–12 digit angka (alfanumerik khusus Seminar), loading spinner + skeleton, tampilan denda & jatuh tempo, serta proteksi tagihan lunas. |
| **Biaya Kuliah / SPP** | `#spp` | **Cek per NIM (12 digit)**: daftar 8 komponen/cicilan satu semester dengan *checkbox* multi-pilih, tombol *Pilih Semua*, status `Lunas` / `Belum Lunas`, dan total otomatis.<br>**Cek Kode Tagihan (15 digit)**: menampilkan detail tagihan spesifik (contoh `986248962486438`). |
| **Isi Pulsa & Paket** | `#topup` | Validasi nomor HP (`08...`, 10–13 digit), deteksi otomatis 6 operator (**Telkomsel**, **XL Axiata**, **Indosat Ooredoo**, **Tri (3)**, **Smartfren**, **Axis**), nominal pulsa preset/custom, paket data populer, dan kartu **Preview Sebelum Bayar** real-time. |
| **Riwayat Transaksi** | `#history` | Tabel histori tersimpan di `localStorage`, pencarian kata kunci, filter kategori & metode bayar, KPI statistik, grafik **Chart.js** (per kategori & per metode), buka ulang struk, serta konfirmasi hapus riwayat / reset demo. |

### 2. Fitur Tambahan & Pengalaman Pengguna (UX)
- **Navigasi Sidebar Responsif**: *Persistent sidebar* (`272px`) pada layar desktop (`>=1024px`), *slide-over drawer* pada tablet/mobile, dan *bottom navigation bar* pada layar ponsel (`<768px`).
- **3 Metode Pembayaran Wajib**:
  - **Virtual Account**: pilihan bank **BCA**, **BNI**, **Mandiri**, dan **BRI** lengkap dengan generator nomor VA unik, tombol salin, dan panduan transfer.
  - **QRIS**: kode QR dinamis (`qrcode.js` dengan fallback SVG offline) dan *countdown timer* 5 menit.
  - **Teller / Kasir**: generator kode bayar (`BK-XXXXXXXX`), tombol salin, dan daftar lokasi gerai/mitra kasir.
- **Bukti Pembayaran / Struk**: Modal konfirmasi sukses, cetak struk (`window.print()` dengan `@media print`), serta unduh struk PDF terformat via **jsPDF**.
- **Profil & Simulasi Login (`#profile`)**: *Fake login/logout*, pengeditan nama/email/NIM tersimpan di `localStorage`, pengisian saldo simulasi, dan reset demo.
- **Bantuan & Data Uji (`#help`)**: *Accordion FAQ* interaktif dan daftar lengkap nomor uji coba siap pakai.
- **Aksesibilitas & Edge Cases**: *Skip link*, semantik HTML5, atribut ARIA, navigasi keyboard (`Escape` menutup modal/drawer), serta penanganan NIM tidak terdaftar, tagihan lunas, input tidak valid, dan pembayaran tanpa memilih metode.

---

## Teknologi & Library yang Digunakan

- **HTML5 & CSS3**: Semantic landmarks, CSS Custom Properties (Light & Dark mode), CSS Grid & Flexbox.
- **Vanilla JavaScript (ES6+)**: Modularisasi tanpa framework, DOM manipulation, event handling, dan persistensi `localStorage` (`bayarkita_state_v2`).
- **Google Fonts**: `Plus Jakarta Sans` (400, 500, 600, 700, 800) dengan `tabular-nums`.
- **CDN Libraries**:
  - [`qrcode.js`](https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js) — QR code QRIS dinamis *(dilengkapi fallback SVG offline)*.
  - [`jsPDF`](https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js) — Ekspor bukti pembayaran menjadi berkas PDF.
  - [`Chart.js`](https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js) — Visualisasi statistik pengeluaran *(dilengkapi fallback progress bar CSS offline)*.

---

## Cara Menjalankan

### Opsi 1 — Langsung di Browser (Tanpa Server)
1. Unduh atau *clone* repositori ini:
   ```bash
   git clone https://github.com/nadyaazzahra280625/apk-bayar-kita---nadya-azzahra.git
   ```
2. Buka berkas `index.html` langsung menggunakan Google Chrome, Microsoft Edge, atau Mozilla Firefox.
   *(Aplikasi menggunakan `<script>` klasik sehingga berjalan normal melalui protokol `file://` maupun `http://`.)*

### Opsi 2 — Menggunakan Server Lokal (XAMPP / Live Server)
1. Letakkan folder proyek di direktori server lokal (mis. `C:\xampp\htdocs\bayarkita`).
2. Akses melalui browser di `http://localhost/bayarkita/`.

### Opsi 3 — Deploy Online via GitHub Pages
1. Buka tab **Settings → Pages** pada repositori ini di GitHub.
2. Pada **Build and deployment**, pilih **Source: Deploy from a branch**, lalu pilih branch **`main`** dan folder **`/ (root)`**.
3. Klik **Save**; tautan demo live akan aktif otomatis di `https://nadyaazzahra280625.github.io/apk-bayar-kita---nadya-azzahra/`.

> **Tip:** Pastikan perangkat terhubung ke internet agar Google Fonts (`Plus Jakarta Sans`) serta CDN `qrcode.js`, `jsPDF`, dan `Chart.js` dapat dimuat secara penuh.

---

## Data Uji Coba (Dummy Test Cases)

Di dalam aplikasi juga tersedia chip **Data Uji Coba** yang dapat diklik langsung di bawah tiap kolom input.

| Kategori | Nomor / Kode Uji | Keterangan Skenario |
| :--- | :--- | :--- |
| **Listrik PLN** | `123456789012`, `123456789014`, `123456789016` | Tagihan PLN normal (tanpa denda) |
| **Listrik PLN** | `123456789013`, `123456789015` | Tagihan PLN dengan denda keterlambatan |
| **PDAM** | `1000200301`, `1000200303` | Tagihan air normal |
| **PDAM** | `1000200302` | Tagihan air dengan denda |
| **Internet** | `2000300401`, `2000300402` | Tagihan internet normal |
| **Internet** | `2000300403` | Tagihan internet dengan denda |
| **Seminar / Event** | `SEM2026A1`, `SEM2026B2`, `SEM2026C3` | Kode referensi event (alfanumerik) |
| **NIM Kuliah** | `231011401115` *(Nadya)*, `202310000001` *(Rizky)* | Sebagian cicilan sudah lunas, sisanya belum lunas |
| **NIM Kuliah** | `202310000002` *(Nadia)* | Seluruh 8 item cicilan belum lunas |
| **NIM Kuliah** | `202310000003` *(Fikri)* | Edge case: seluruh 8 item sudah lunas |
| **Kode Tagihan** | `986248962486438`, `986248962486439`, `986248962486441` | Tagihan UTS / UAS berstatus `Belum Lunas` |
| **Kode Tagihan** | `986248962486440` | Edge case: tagihan berstatus `Lunas` |
| **Pulsa & Paket** | `0812...` (Telkomsel), `0817...` (XL), `0857...` (Indosat Ooredoo), `0896...` (Tri), `0881...` (Smartfren), `0838...` (Axis) | Deteksi otomatis operator dari 4 digit prefix |

---

## Struktur Direktori Proyek

```text
bayarkita/
├── index.html        # Struktur semantik HTML5, Sidebar App Shell & referensi CDN
├── css/
│   └── style.css     # Design system bright pink, sidebar, grid responsif & print styles
├── js/
│   ├── data.js       # Data simulasi tagihan, SPP, kode tagihan, provider, VA, promo, FAQ
│   ├── utils.js      # Utilitas format, validasi, ikon SVG duotone, toast, modal & QR fallback
│   └── app.js        # State management localStorage, router SPA & logika tiap view
├── .gitignore        # Pengecualian file sistem & editor
└── README.md         # Dokumentasi proyek
```

---

## Lampiran Tugas & Demo

- **Screenshot Tampilan Desktop & Mobile**: *(Lampirkan tangkapan layar aplikasi pada folder/tautan dokumentasi)*
- **Link Demo Live (GitHub Pages / Netlify)**: *(Tambahkan URL demo setelah mengaktifkan GitHub Pages pada Settings > Pages)*
- **Video Tutorial Penggunaan (Maks. 5 Menit)**: *(Tambahkan tautan YouTube setelah proses unggah selesai)*

---

**BayarKita** &copy; 2026 &mdash; Dikembangkan oleh **Nadya Azzahra** (`231011401115`) sebagai tugas perancangan antarmuka web frontend & interaksi client-side.
