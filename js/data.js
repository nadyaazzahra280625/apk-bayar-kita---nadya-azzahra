/**
 * data.js — Data Simulasi Client-Side BayarKita
 * Berisi seluruh data dummy (tagihan rutin, biaya kuliah/SPP, kode tagihan,
 * provider & paket pulsa/data, daftar bank VA, lokasi teller, promo, dan FAQ).
 * Tidak ada koneksi backend atau transaksi uang sungguhan.
 */

'use strict';

/** Data dummy tagihan rutin masyarakat berdasarkan kategori */
const BILLS = {
  pln: {
    '123456789012': {
      name: 'Budi Santoso',
      addr: 'Jl. Melati No. 12, Jakarta Selatan · 1300 VA',
      period: 'Desember 2026',
      pokok: 245000,
      denda: 0,
      due: '2026-12-25'
    },
    '123456789013': {
      name: 'Siti Rahmawati',
      addr: 'Jl. Kenanga No. 5, Bandung · 2200 VA',
      period: 'November 2026',
      pokok: 512300,
      denda: 15000,
      due: '2026-12-10'
    },
    '123456789014': {
      name: 'Agus Wijaya',
      addr: 'Perum Griya Asri Blok B7, Bekasi · 900 VA',
      period: 'Desember 2026',
      pokok: 178500,
      denda: 0,
      due: '2026-12-24'
    },
    '123456789015': {
      name: 'Dewi Lestari',
      addr: 'Jl. Anggrek No. 21, Depok · 3500 VA',
      period: 'November 2026',
      pokok: 890000,
      denda: 25000,
      due: '2026-12-05'
    },
    '123456789016': {
      name: 'Rudi Hartono',
      addr: 'Jl. Pahlawan No. 3, Surabaya · 1300 VA',
      period: 'Desember 2026',
      pokok: 330750,
      denda: 0,
      due: '2026-12-28'
    }
  },
  pdam: {
    '1000200301': {
      name: 'Ani Marlina',
      addr: 'Jl. Cempaka No. 8, Tangerang (22 m³)',
      period: 'Desember 2026',
      pokok: 87500,
      denda: 0,
      due: '2026-12-20'
    },
    '1000200302': {
      name: 'Hendra Gunawan',
      addr: 'Jl. Mawar No. 14, Bogor (35 m³)',
      period: 'November 2026',
      pokok: 143200,
      denda: 10000,
      due: '2026-12-10'
    },
    '1000200303': {
      name: 'Lina Kusuma',
      addr: 'Jl. Flamboyan No. 2, Bandung (16 m³)',
      period: 'Desember 2026',
      pokok: 64000,
      denda: 0,
      due: '2026-12-28'
    }
  },
  internet: {
    '2000300401': {
      name: 'Fajar Nugroho',
      addr: 'FiberHome 50 Mbps · Jakarta Selatan',
      period: 'Desember 2026',
      pokok: 375000,
      denda: 0,
      due: '2026-12-27'
    },
    '2000300402': {
      name: 'Maya Putri',
      addr: 'BizNet 100 Mbps · Yogyakarta',
      period: 'Desember 2026',
      pokok: 495000,
      denda: 0,
      due: '2026-12-22'
    },
    '2000300403': {
      name: 'Doni Prasetyo',
      addr: 'MyNet 30 Mbps · Semarang',
      period: 'November 2026',
      pokok: 299000,
      denda: 15000,
      due: '2026-12-09'
    }
  },
  seminar: {
    'SEM2026A1': {
      name: 'Seminar Nasional Teknologi AI',
      addr: 'Auditorium Utama Kampus · 10 Jan 2027',
      period: 'Tiket Reguler (1 Peserta)',
      pokok: 150000,
      denda: 0,
      due: '2027-01-05'
    },
    'SEM2026B2': {
      name: 'Workshop Frontend & UI/UX Modern',
      addr: 'Lab Komputer Terpadu 3 · 17 Jan 2027',
      period: 'Tiket Peserta + Sertifikat',
      pokok: 200000,
      denda: 0,
      due: '2027-01-12'
    },
    'SEM2026C3': {
      name: 'Webinar Karier Digital Indonesia',
      addr: 'Zoom Meeting Live · 24 Jan 2027',
      period: 'Tiket Umum',
      pokok: 50000,
      denda: 0,
      due: '2027-01-20'
    }
  }
};

/** Label dan metadata tiap kategori tagihan */
const BILL_CATEGORIES = {
  pln: {
    label: 'Listrik PLN',
    inputLabel: 'Nomor Pelanggan / IDPEL PLN',
    placeholder: 'Contoh: 123456789012',
    hint: 'Masukkan 8–12 digit angka nomor meter atau IDPEL PLN.',
    samples: [
      { code: '123456789012', note: 'Budi (Normal)' },
      { code: '123456789013', note: 'Siti (+Denda)' },
      { code: '123456789014', note: 'Agus' },
      { code: '123456789015', note: 'Dewi (+Denda)' },
      { code: '123456789016', note: 'Rudi' }
    ]
  },
  pdam: {
    label: 'PDAM',
    inputLabel: 'Nomor Pelanggan PDAM',
    placeholder: 'Contoh: 1000200301',
    hint: 'Masukkan 8–12 digit angka ID pelanggan PDAM.',
    samples: [
      { code: '1000200301', note: 'Ani (Normal)' },
      { code: '1000200302', note: 'Hendra (+Denda)' },
      { code: '1000200303', note: 'Lina' }
    ]
  },
  internet: {
    label: 'Internet',
    inputLabel: 'Nomor Pelanggan Internet',
    placeholder: 'Contoh: 2000300401',
    hint: 'Masukkan 8–12 digit angka ID pelanggan layanan internet.',
    samples: [
      { code: '2000300401', note: 'Fajar (50 Mbps)' },
      { code: '2000300402', note: 'Maya (100 Mbps)' },
      { code: '2000300403', note: 'Doni (+Denda)' }
    ]
  },
  seminar: {
    label: 'Seminar / Event',
    inputLabel: 'Kode Referensi / Tiket Event',
    placeholder: 'Contoh: SEM2026A1',
    hint: 'Masukkan 8–12 karakter huruf/angka kode pendaftaran event.',
    samples: [
      { code: 'SEM2026A1', note: 'Seminar AI' },
      { code: 'SEM2026B2', note: 'Workshop UI/UX' },
      { code: 'SEM2026C3', note: 'Webinar Karier' }
    ]
  }
};

/** Helper pembentuk 8 item cicilan SPP per semester */
function createSppSchedule(paidCount) {
  const labels = [
    'SPP Semester Ganjil 2026/2027 - Cicilan ke-1',
    'SPP Semester Ganjil 2026/2027 - Cicilan ke-2',
    'SPP Semester Ganjil 2026/2027 - Cicilan ke-3',
    'SPP Semester Ganjil 2026/2027 - Cicilan ke-4',
    'SPP Semester Ganjil 2026/2027 - Cicilan ke-5',
    'SPP Semester Ganjil 2026/2027 - Cicilan ke-6',
    'Biaya Praktikum Laboratorium Terpadu',
    'Biaya Ujian Tengah & Akhir Semester (UTS/UAS)'
  ];

  return labels.map((desc, idx) => ({
    id: idx + 1,
    desc,
    amount: idx < 6 ? 2500000 : idx === 6 ? 350000 : 400000,
    status: idx < paidCount ? 'paid' : 'unpaid'
  }));
}

/** Data dummy mahasiswa & daftar cicilan SPP berdasarkan NIM (12 digit) */
const SPP_STUDENTS = {
  '231011401115': {
    name: 'Nadya Azzahra',
    prodi: 'Teknik Informatika',
    semester: 'Ganjil 2026/2027',
    items: createSppSchedule(2)
  },
  '202310000001': {
    name: 'Rizky Pratama',
    prodi: 'Teknik Informatika',
    semester: 'Ganjil 2026/2027',
    items: createSppSchedule(3)
  },
  '202310000002': {
    name: 'Nadia Safitri',
    prodi: 'Sistem Informasi',
    semester: 'Ganjil 2026/2027',
    items: createSppSchedule(0)
  },
  '202310000003': {
    name: 'Fikri Ramadhan',
    prodi: 'Teknik Informatika',
    semester: 'Ganjil 2026/2027',
    items: createSppSchedule(8)
  }
};

/** Data dummy cek langsung via Nomor / Kode Tagihan Akademik */
const KODE_TAGIHAN = {
  '986248962486438': {
    desc: 'Tagihan UTS',
    semester: '20252',
    nim: '202310000001',
    name: 'Rizky Pratama',
    amount: 350000,
    status: 'unpaid'
  },
  '986248962486439': {
    desc: 'Tagihan UAS',
    semester: '20252',
    nim: '202310000002',
    name: 'Nadia Safitri',
    amount: 375000,
    status: 'unpaid'
  },
  '986248962486440': {
    desc: 'Tagihan Praktikum',
    semester: '20252',
    nim: '202310000003',
    name: 'Fikri Ramadhan',
    amount: 300000,
    status: 'paid'
  },
  '986248962486441': {
    desc: 'Tagihan UTS',
    semester: '20252',
    nim: '231011401115',
    name: 'Nadya Azzahra',
    amount: 350000,
    status: 'unpaid'
  }
};

/** Mapping prefix nomor HP Indonesia ke 6 operator seluler */
const PROVIDERS = {
  telkomsel: {
    name: 'Telkomsel',
    short: 'TSEL',
    color: '#E11D48',
    sample: '081234567890',
    prefix: ['0811', '0812', '0813', '0821', '0822', '0823', '0851', '0852', '0853']
  },
  xl: {
    name: 'XL Axiata',
    short: 'XL',
    color: '#0284C7',
    sample: '081712345678',
    prefix: ['0817', '0818', '0819', '0859', '0877', '0878']
  },
  indosat: {
    name: 'Indosat Ooredoo',
    short: 'IM3',
    color: '#D97706',
    sample: '085712345678',
    prefix: ['0814', '0815', '0816', '0855', '0856', '0857', '0858']
  },
  tri: {
    name: 'Tri (3)',
    short: '3',
    color: '#7C3AED',
    sample: '089612345678',
    prefix: ['0895', '0896', '0897', '0898', '0899']
  },
  smartfren: {
    name: 'Smartfren',
    short: 'SF',
    color: '#DB2777',
    sample: '088112345678',
    prefix: ['0881', '0882', '0883', '0884', '0885', '0886', '0887', '0888', '0889']
  },
  axis: {
    name: 'Axis',
    short: 'AXIS',
    color: '#6D28D9',
    sample: '083812345678',
    prefix: ['0831', '0832', '0833', '0838']
  }
};

/** Pilihan nominal pulsa standar + biaya admin simulasi */
const PULSA_NOMINALS = [10000, 25000, 50000, 100000, 200000];
const TOPUP_ADMIN_FEE = 1500;

/** Pilihan paket data populer */
const DATA_PACKAGES = [
  { id: 'p1', name: 'Freedom Harian 3GB', meta: 'Masa aktif 7 hari · Kuota utama 24 jam', price: 22000 },
  { id: 'p2', name: 'Internet Hemat 5GB', meta: 'Masa aktif 30 hari · Semua jaringan', price: 45000 },
  { id: 'p3', name: 'Combo Populer 12GB', meta: 'Masa aktif 30 hari · Bonus telepon 30 menit', price: 75000 },
  { id: 'p4', name: 'Super Kuota 30GB', meta: 'Masa aktif 30 hari · Tanpa pembagian jam', price: 120000 },
  { id: 'p5', name: 'Unlimited Malam', meta: 'Masa aktif 30 hari · 00.00–06.00 + 8GB utama', price: 95000 }
];

/** Konfigurasi bank untuk metode Virtual Account */
const VA_BANKS = {
  BCA: {
    prefix: '88080',
    steps: [
      'Buka aplikasi myBCA atau BCA mobile dan pilih menu m-Transfer.',
      'Pilih BCA Virtual Account lalu masukkan nomor VA di atas.',
      'Periksa rincian tagihan dan masukkan PIN untuk konfirmasi.'
    ]
  },
  BNI: {
    prefix: '82770',
    steps: [
      'Masuk ke aplikasi BNI Mobile Banking dan pilih menu Transfer.',
      'Pilih Virtual Account Billing lalu tempel nomor VA di atas.',
      'Verifikasi total tagihan dan selesaikan transaksi dengan MPIN.'
    ]
  },
  Mandiri: {
    prefix: '89022',
    steps: [
      'Buka aplikasi Livin by Mandiri lalu pilih menu Bayar / VA.',
      'Cari penyedia jasa BayarKita (89022) dan masukkan nomor VA.',
      'Konfirmasi nominal pembayaran dan masukkan PIN Livin.'
    ]
  },
  BRI: {
    prefix: '26215',
    steps: [
      'Login ke aplikasi BRImo dan pilih menu Pembayaran > BRIVA.',
      'Masukkan kode BRIVA yang tertera pada layar ini.',
      'Periksa detail transaksi lalu masukkan PIN BRImo Anda.'
    ]
  }
};

/** Lokasi simulasi pembayaran di Teller / Kasir */
const TELLER_LOCATIONS = [
  { name: 'Gerai Pusat BayarKita Jakarta', addr: 'Jl. Jend. Sudirman Kav. 52, Jakarta Selatan · 08.00–20.00 WIB' },
  { name: 'Kantor Cabang Bandung', addr: 'Jl. Asia Afrika No. 20, Bandung · 08.30–17.00 WIB' },
  { name: 'Mitra Kasir Ritel Nasional', addr: 'Seluruh gerai Indomaret, Alfamart & Pos Indonesia terdekat' }
];

/** Promo banner untuk halaman Beranda */
const PROMOS = [
  {
    tag: 'PROMO QRIS',
    title: 'Cashback 10% Bayar Listrik PLN',
    desc: 'Berlaku untuk pembayaran tagihan PLN minimal Rp100.000 menggunakan metode QRIS.',
    cta: 'Bayar Listrik Sekarang',
    target: 'bills',
    cat: 'pln'
  },
  {
    tag: 'MAHASISWA',
    title: 'Cicilan SPP Bebas Biaya Admin',
    desc: 'Lunasi beberapa cicilan kuliah sekaligus dalam satu transaksi tanpa biaya tambahan.',
    cta: 'Cek Tagihan SPP',
    target: 'spp'
  },
  {
    tag: 'PAKET DATA',
    title: 'Bonus Kuota hingga 2GB',
    desc: 'Dapatkan ekstra kuota setiap pengisian paket data minimal Rp75.000 semua operator.',
    cta: 'Isi Paket Data',
    target: 'topup'
  }
];

/** Pertanyaan Umum (FAQ) untuk halaman Bantuan */
const FAQ_ITEMS = [
  {
    q: 'Apakah transaksi di BayarKita menggunakan uang sungguhan?',
    a: 'Tidak. Seluruh aplikasi ini berjalan 100% secara client-side sebagai simulasi akademik. Saldo, nomor Virtual Account, QRIS, kode kasir, dan riwayat tersimpan di localStorage browser Anda.'
  },
  {
    q: 'Bagaimana cara menguji fitur tagihan Listrik, PDAM, Internet, atau Seminar?',
    a: 'Masuk ke menu Tagihan, pilih kategori yang diinginkan, lalu klik salah satu chip Data Uji Coba di bawah kolom input (atau ketik nomor secara manual) dan tekan Cek Tagihan.'
  },
  {
    q: 'Bagaimana cara membayar beberapa cicilan SPP kuliah sekaligus?',
    a: 'Buka menu Kuliah, pilih tab Cek per NIM, masukkan NIM 12 digit (contoh: 231011401115 atau 202310000002), lalu centang cicilan yang berstatus Belum Lunas. Total pembayaran akan terhitung otomatis.'
  },
  {
    q: 'Mengapa tombol bayar pada sebagian cicilan SPP tidak bisa dicentang?',
    a: 'Cicilan yang sudah berstatus Lunas dinonaktifkan secara otomatis untuk mencegah pembayaran ganda.'
  },
  {
    q: 'Bagaimana cara mencetak atau menyimpan bukti transaksi PDF?',
    a: 'Setelah pembayaran berhasil, modal struk akan muncul otomatis. Anda dapat menekan Cetak Struk (window.print) atau Unduh PDF (jsPDF). Struk transaksi lama juga bisa dibuka kembali dari menu Riwayat.'
  }
];

/** Akun demo default untuk simulasi profil & login */
const DEFAULT_USER = {
  loggedIn: true,
  name: 'Nadya Azzahra',
  email: 'nadya.azzahra@bayarkita.id',
  nim: '231011401115',
  prodi: 'Teknik Informatika'
};
