/**
 * app.js — Logika Utama, State Management, Router SPA & Render View BayarKita
 * Menggunakan Vanilla JavaScript (ES6+) dan localStorage sebagai penyimpanan persisten.
 */

'use strict';

/* ==========================================================================
   1. State Management (localStorage)
   ========================================================================== */

const STORAGE_KEY = 'bayarkita_state_v2';

const DEFAULT_STATE = {
  history: [],
  paid: {},
  balance: 10000000,
  theme: 'light',
  user: { ...DEFAULT_USER }
};

let state = loadState();

/** Muat state dari localStorage (dengan migrasi aman jika ada versi lama) */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('bayarkita');
    if (!raw) return structuredCloneSafe(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      paid: { ...(parsed.paid || {}) },
      history: Array.isArray(parsed.history) ? parsed.history : [],
      user: { ...DEFAULT_USER, ...(parsed.user || {}) },
      balance: typeof parsed.balance === 'number' ? parsed.balance : DEFAULT_STATE.balance
    };
  } catch {
    return structuredCloneSafe(DEFAULT_STATE);
  }
}

function structuredCloneSafe(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/** Simpan state saat ini ke localStorage */
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    toast('Penyimpanan browser penuh, gagal menyimpan state', 'error');
  }
}

/** Terapkan tema terang/gelap ke dokumen dan perbarui tombol tema sidebar & mobile */
function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  const isDark = state.theme === 'dark';

  const sidebarBtn = $('#themeBtn');
  if (sidebarBtn) {
    sidebarBtn.innerHTML = `
      <span class="theme-switch-left">
        ${isDark ? ICONS.moon : ICONS.sun}
        <span>${isDark ? 'Mode Gelap' : 'Mode Terang'}</span>
      </span>
      <span class="switch-track" aria-hidden="true"><span class="switch-thumb"></span></span>
    `;
    sidebarBtn.setAttribute('aria-pressed', String(isDark));
    sidebarBtn.setAttribute('aria-label', isDark ? 'Beralih ke mode terang' : 'Beralih ke mode gelap');
  }

  const mobileBtn = $('#mobileThemeBtn');
  if (mobileBtn) {
    mobileBtn.innerHTML = isDark ? ICONS.sun : ICONS.moon;
    mobileBtn.setAttribute('aria-label', isDark ? 'Beralih ke mode terang' : 'Beralih ke mode gelap');
    mobileBtn.title = isDark ? 'Mode Terang' : 'Mode Gelap';
  }
}

/** Perbarui kartu profil di footer sidebar & tombol profil mobile */
function updateHeaderProfile() {
  const sidebarProf = $('#sidebarProfile');
  const mobileProf = $('#mobileProfileBtn');
  const avatarInner = state.user.loggedIn ? esc(getInitials(state.user.name)) : ICONS.user;

  if (sidebarProf) {
    sidebarProf.innerHTML = `
      <span class="avatar-dot" aria-hidden="true">${avatarInner}</span>
      <span class="sidebar-profile-meta">
        <span class="sidebar-profile-name">${state.user.loggedIn ? esc(state.user.name) : 'Masuk Akun'}</span>
        <span class="sidebar-profile-sub tnum">${state.user.loggedIn ? `NIM ${esc(state.user.nim)}` : 'Simulasi Login'}</span>
      </span>
      <span class="muted" aria-hidden="true">${ICONS.chevronRight}</span>
    `;
  }

  if (mobileProf) {
    mobileProf.innerHTML = avatarInner;
  }
}

/* ==========================================================================
   2. Router SPA & Navigasi Sidebar
   ========================================================================== */

const MAIN_NAV = [
  { id: 'home', label: 'Beranda', shortLabel: 'Beranda', icon: ICONS.home },
  { id: 'bills', label: 'Bayar Tagihan', shortLabel: 'Tagihan', icon: ICONS.bill },
  { id: 'spp', label: 'Biaya Kuliah', shortLabel: 'Kuliah', icon: ICONS.grad },
  { id: 'topup', label: 'Pulsa & Data', shortLabel: 'Pulsa', icon: ICONS.phone },
  { id: 'history', label: 'Riwayat Transaksi', shortLabel: 'Riwayat', icon: ICONS.history }
];

const UTIL_NAV = [
  { id: 'profile', label: 'Profil & Akun', icon: ICONS.user },
  { id: 'help', label: 'Bantuan & Data Uji', icon: ICONS.help }
];

const ALL_VIEWS = ['home', 'bills', 'spp', 'topup', 'history', 'profile', 'help'];

let activeBillCat = 'pln';
let activeSppTab = 'nim';
let activeCharts = [];
let isProcessingPayment = false;

function openSidebar() {
  const sidebar = $('#sidebar');
  const backdrop = $('#sidebarBackdrop');
  const openBtn = $('#openSidebarBtn');
  if (!sidebar) return;
  sidebar.classList.add('open');
  if (backdrop) backdrop.hidden = false;
  if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
  $('#closeSidebarBtn')?.focus();
}

function closeSidebar() {
  const sidebar = $('#sidebar');
  const backdrop = $('#sidebarBackdrop');
  const openBtn = $('#openSidebarBtn');
  if (!sidebar || !sidebar.classList.contains('open')) return;
  sidebar.classList.remove('open');
  if (backdrop) backdrop.hidden = true;
  if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

function initNavigation() {
  const snavMain = $('#snavMain');
  const snavUtil = $('#snavUtil');
  const bnav = $('#bnav');

  const renderSidebarItems = items => items.map(item => `
    <a class="snav-link" href="#${item.id}" data-v="${item.id}">
      <span class="snav-ico" aria-hidden="true">${item.icon}</span>
      <span>${item.label}</span>
    </a>
  `).join('');

  if (snavMain) snavMain.innerHTML = renderSidebarItems(MAIN_NAV);
  if (snavUtil) snavUtil.innerHTML = renderSidebarItems(UTIL_NAV);

  if (bnav) {
    bnav.innerHTML = MAIN_NAV.map(item => `
      <a href="#${item.id}" data-v="${item.id}">
        ${item.icon}<span>${item.shortLabel}</span>
      </a>
    `).join('');
  }
}

/** Navigasi terprogram ke view tertentu */
function navigateTo(viewId, subParam) {
  if (viewId === 'bills' && subParam && BILL_CATEGORIES[subParam]) {
    activeBillCat = subParam;
  }
  const targetHash = subParam ? `#${viewId}/${subParam}` : `#${viewId}`;
  if (location.hash === targetHash) {
    route();
  } else {
    location.hash = targetHash;
  }
}

/** Router utama berbasis hash URL */
function route() {
  closeSidebar();
  const rawHash = location.hash.slice(1);
  const [rawView, subParam] = rawHash.split('/');
  const viewId = ALL_VIEWS.includes(rawView) ? rawView : 'home';

  if (viewId === 'bills' && subParam && BILL_CATEGORIES[subParam]) {
    activeBillCat = subParam;
  }

  $$('.view').forEach(section => {
    section.hidden = section.id !== viewId;
  });

  $$('[data-v]').forEach(link => {
    const isActive = link.dataset.v === viewId;
    link.classList.toggle('on', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  const renderers = {
    home: renderHome,
    bills: renderBills,
    spp: renderSpp,
    topup: renderTopup,
    history: renderHistory,
    profile: renderProfile,
    help: renderHelp
  };

  renderers[viewId]();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

/* ==========================================================================
   3. Checkout Modal (3 Metode Pembayaran Wajib) & Struk Digital
   ========================================================================== */

function openCheckoutModal(order) {
  let selectedMethod = null;
  let selectedBank = 'BCA';
  let qrisRemaining = 300;
  const vaNumbers = {};
  Object.keys(VA_BANKS).forEach(bank => {
    vaNumbers[bank] = VA_BANKS[bank].prefix + randomDigits(10);
  });
  const tellerCode = 'BK-' + randomDigits(8);
  const qrSeed = `BAYARKITA|${order.total}|${randomDigits(8)}`;

  const summaryHtml = renderSummaryRows([
    ...order.rows,
    ['Total Pembayaran', formatRupiah(order.total), true]
  ]);

  openModal(`
    <div class="modal-head">
      <h3 id="modalTitle">Konfirmasi Pembayaran</h3>
      <button type="button" class="icon-btn" id="closeModalBtn" aria-label="Tutup modal">${ICONS.close}</button>
    </div>

    ${summaryHtml}

    <div class="field" style="margin-top: 16px;">
      <span class="field-label">Pilih Metode Pembayaran</span>
      <div class="method-list" role="radiogroup" aria-label="Metode Pembayaran" id="methodGroup">
        <label class="method-card">
          <input type="radio" name="payMethod" value="va">
          <span class="service-icon" style="width:36px;height:36px;border-radius:10px;">${ICONS.bank}</span>
          <span class="method-info">
            <strong>Virtual Account</strong>
            <span>Transfer otomatis BCA, BNI, Mandiri, atau BRI</span>
          </span>
        </label>

        <label class="method-card">
          <input type="radio" name="payMethod" value="qris">
          <span class="service-icon" style="width:36px;height:36px;border-radius:10px;">${ICONS.qris}</span>
          <span class="method-info">
            <strong>QRIS</strong>
            <span>Scan kode QR dari semua dompet digital &amp; m-Banking</span>
          </span>
        </label>

        <label class="method-card">
          <input type="radio" name="payMethod" value="teller">
          <span class="service-icon" style="width:36px;height:36px;border-radius:10px;">${ICONS.store}</span>
          <span class="method-info">
            <strong>Bayar di Teller / Kasir</strong>
            <span>Bayar tunai di gerai BayarKita atau minimarket mitra</span>
          </span>
        </label>
      </div>
    </div>

    <div id="methodDetail"></div>
    <p class="err" id="methodErr" role="alert"></p>

    <div class="btn-stack">
      <button type="button" class="btn btn-block" id="payNowBtn">Bayar Sekarang</button>
      <button type="button" class="btn btn-ghost btn-block" id="cancelPayBtn">Batal</button>
    </div>
  `);

  $('#closeModalBtn').onclick = closeModal;
  $('#cancelPayBtn').onclick = closeModal;

  function renderMethodDetail() {
    clearQrTimer();
    const box = $('#methodDetail');
    if (!selectedMethod) {
      box.innerHTML = '';
      return;
    }

    if (selectedMethod === 'va') {
      const bankData = VA_BANKS[selectedBank];
      const vaCode = vaNumbers[selectedBank];
      box.innerHTML = `
        <div class="detail-box">
          <div class="bank-tabs" role="tablist" aria-label="Pilih Bank Virtual Account">
            ${Object.keys(VA_BANKS).map(bank => `
              <button type="button" class="bank-pill ${bank === selectedBank ? 'on' : ''}" data-bank="${bank}">${bank}</button>
            `).join('')}
          </div>
          <span class="muted" style="font-size:0.8rem;">Nomor Virtual Account ${selectedBank}</span>
          <div class="code-box">
            <span class="va-code tnum">${vaCode}</span>
            <button type="button" class="btn btn-soft btn-sm" id="copyCodeBtn">${ICONS.copy} Salin</button>
          </div>
          <strong>Cara Pembayaran:</strong>
          <ol class="detail-list">
            ${bankData.steps.map(step => `<li>${esc(step)}</li>`).join('')}
          </ol>
        </div>
      `;

      $$('.bank-pill', box).forEach(btn => {
        btn.onclick = () => {
          selectedBank = btn.dataset.bank;
          renderMethodDetail();
        };
      });
      $('#copyCodeBtn', box).onclick = () => copyText(vaCode, `Nomor VA ${selectedBank} disalin`);
    }

    if (selectedMethod === 'qris') {
      qrisRemaining = 300;
      box.innerHTML = `
        <div class="detail-box qris-wrap">
          <div style="font-weight:800;font-size:0.9rem;">QRIS · BayarKita Digital</div>
          <div class="muted" style="font-size:0.78rem;">NMID: ID1026000012345</div>
          <div class="qr-frame" id="qrContainer"></div>
          <div>
            <span class="countdown-pill tnum" id="qrCountdown">Berlaku 05:00</span>
          </div>
          <p class="muted" style="font-size:0.8rem;margin-top:8px;">
            Scan kode QR di atas, lalu tekan <strong>Bayar Sekarang</strong> untuk menyelesaikan simulasi.
          </p>
        </div>
      `;

      const qrContainer = $('#qrContainer', box);
      if (window.QRCode) {
        new window.QRCode(qrContainer, {
          text: qrSeed,
          width: 160,
          height: 160,
          colorDark: '#24101b',
          colorLight: '#ffffff'
        });
      } else {
        qrContainer.innerHTML = renderFallbackQrSvg(qrSeed);
      }

      activeQrTimer = setInterval(() => {
        qrisRemaining -= 1;
        const cd = $('#qrCountdown');
        if (cd) {
          const min = String(Math.floor(qrisRemaining / 60)).padStart(2, '0');
          const sec = String(qrisRemaining % 60).padStart(2, '0');
          cd.textContent = `Berlaku ${min}:${sec}`;
        }
        if (qrisRemaining <= 0) {
          clearQrTimer();
          closeModal();
          toast('Waktu QRIS habis. Silakan ulangi pembayaran.', 'error');
        }
      }, 1000);
    }

    if (selectedMethod === 'teller') {
      box.innerHTML = `
        <div class="detail-box">
          <span class="muted" style="font-size:0.8rem;">Kode Pembayaran Kasir</span>
          <div class="code-box">
            <span class="va-code tnum">${tellerCode}</span>
            <button type="button" class="btn btn-soft btn-sm" id="copyTellerBtn">${ICONS.copy} Salin</button>
          </div>
          <strong>Lokasi Pembayaran Tersedia:</strong>
          <ul class="detail-list">
            ${TELLER_LOCATIONS.map(loc => `<li><strong>${esc(loc.name)}</strong><br>${esc(loc.addr)}</li>`).join('')}
          </ul>
        </div>
      `;
      $('#copyTellerBtn', box).onclick = () => copyText(tellerCode, 'Kode pembayaran kasir disalin');
    }
  }

  $('#methodGroup').addEventListener('change', e => {
    selectedMethod = e.target.value;
    $('#methodErr').textContent = '';
    renderMethodDetail();
  });

  $('#payNowBtn').onclick = async () => {
    if (!selectedMethod) {
      $('#methodErr').textContent = 'Pilih salah satu metode pembayaran terlebih dahulu.';
      const group = $('#methodGroup');
      group.classList.add('shake');
      setTimeout(() => group.classList.remove('shake'), 350);
      toast('Metode pembayaran belum dipilih', 'error');
      return;
    }

    clearQrTimer();
    isProcessingPayment = true;
    const payBtn = $('#payNowBtn');
    const cancelBtn = $('#cancelPayBtn');
    const closeBtn = $('#closeModalBtn');
    payBtn.disabled = true;
    cancelBtn.disabled = true;
    closeBtn.disabled = true;
    $$('input[name="payMethod"]').forEach(r => { r.disabled = true; });
    payBtn.innerHTML = '<span class="spin" aria-hidden="true"></span> Memproses pembayaran...';

    await wait(1250);
    isProcessingPayment = false;

    const methodLabels = {
      va: `Virtual Account (${selectedBank})`,
      qris: 'QRIS',
      teller: 'Teller / Kasir'
    };

    const transaction = {
      id: 'TRX' + Date.now().toString().slice(-9),
      date: new Date().toISOString(),
      cat: order.cat,
      title: order.title,
      ref: order.ref,
      total: order.total,
      method: methodLabels[selectedMethod]
    };

    state.history.unshift(transaction);
    if (typeof order.onPaid === 'function') {
      order.onPaid();
    }
    saveState();

    showReceiptModal(transaction);
    toast('Pembayaran berhasil diproses!', 'success');
    route();
  };
}

/** Modal Bukti Pembayaran / Struk dengan fitur Cetak & Unduh PDF */
function showReceiptModal(tx) {
  const receiptRows = [
    ['No. Transaksi', `<span class="tnum">${esc(tx.id)}</span>`],
    ['Waktu', esc(formatDateID(tx.date, true))],
    ['Layanan', esc(tx.title)],
    ['No. Referensi', `<span class="tnum">${esc(tx.ref)}</span>`],
    ['Metode Bayar', esc(tx.method)],
    ['Status', renderStatusBadge(true)],
    ['Total Dibayar', formatRupiah(tx.total), true]
  ];

  openModal(`
    <div class="receipt">
      <div class="receipt-head">
        <div class="ok-ico" aria-hidden="true">${ICONS.check}</div>
        <h3 id="modalTitle">Pembayaran Berhasil</h3>
        <p class="muted" style="font-size:0.84rem;">Bukti transaksi resmi simulasi BayarKita</p>
      </div>

      ${renderSummaryRows(receiptRows)}

      <div class="sim-watermark">
        Dokumen ini merupakan bukti simulasi transaksi client-side (tanpa uang sungguhan).
      </div>

      <div class="receipt-actions no-print">
        <button type="button" class="btn" id="printReceiptBtn">${ICONS.printer} Cetak Struk</button>
        <button type="button" class="btn btn-soft" id="pdfReceiptBtn">${ICONS.download} Unduh PDF</button>
        <button type="button" class="btn btn-ghost btn-close-full" id="closeReceiptBtn">Tutup</button>
      </div>
    </div>
  `);

  $('#printReceiptBtn').onclick = () => window.print();
  $('#closeReceiptBtn').onclick = closeModal;
  $('#pdfReceiptBtn').onclick = () => generateReceiptPdf(tx);
}

/** Buat dan unduh PDF struk transaksi menggunakan jsPDF */
function generateReceiptPdf(tx) {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    toast('Library jsPDF tidak tersedia (periksa koneksi internet)', 'error');
    return;
  }

  const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a5' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header strip pink
  doc.setFillColor(219, 39, 119);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('BayarKita', 14, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Bukti Pembayaran Simulasi · LUNAS', 14, 20);

  // Detail transaksi
  doc.setTextColor(36, 16, 27);
  let y = 38;
  const rows = [
    ['No. Transaksi', tx.id],
    ['Tanggal & Waktu', formatDateID(tx.date, true)],
    ['Layanan', tx.title],
    ['Nomor Referensi', tx.ref],
    ['Metode Pembayaran', tx.method],
    ['Status', 'LUNAS (Simulasi)']
  ];

  rows.forEach(([label, val]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(120, 90, 105);
    doc.text(label, 14, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(36, 16, 27);
    const wrapped = doc.splitTextToSize(String(val), pageWidth - 68);
    doc.text(wrapped, 58, y);
    y += Math.max(8, wrapped.length * 5.5);
  });

  // Garis pemisah & kotak total
  doc.setDrawColor(233, 183, 208);
  doc.line(14, y + 2, pageWidth - 14, y + 2);

  doc.setFillColor(252, 231, 243);
  doc.roundedRect(14, y + 7, pageWidth - 28, 16, 3, 3, 'F');
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(36, 16, 27);
  doc.text('Total Pembayaran', 19, y + 17);
  doc.setTextColor(190, 24, 93);
  doc.text(formatRupiah(tx.total), pageWidth - 19, y + 17, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(138, 102, 121);
  doc.text('Simpan struk ini sebagai bukti pembayaran simulasi client-side.', 14, y + 34);

  doc.save(`Struk-${tx.id}.pdf`);
  toast('Struk PDF berhasil diunduh', 'success');
}

/* ==========================================================================
   4. View 1: Dashboard / Beranda
   ========================================================================== */

function renderHome() {
  const totalSpend = state.history.reduce((sum, tx) => sum + tx.total, 0);
  const paidCount = Object.keys(state.paid).length;
  const greetingName = state.user.loggedIn ? state.user.name : 'Tamu Simulasi';

  const quickServices = [
    { label: 'Listrik PLN', icon: ICONS.bolt, action: () => navigateTo('bills', 'pln') },
    { label: 'Air PDAM', icon: ICONS.water, action: () => navigateTo('bills', 'pdam') },
    { label: 'Internet', icon: ICONS.wifi, action: () => navigateTo('bills', 'internet') },
    { label: 'Seminar', icon: ICONS.ticket, action: () => navigateTo('bills', 'seminar') },
    { label: 'Biaya Kuliah', icon: ICONS.grad, action: () => navigateTo('spp') },
    { label: 'Pulsa & Data', icon: ICONS.phone, action: () => navigateTo('topup') }
  ];

  const recent = state.history.slice(0, 4);

  $('#home').innerHTML = `
    <div class="cols">
      <div>
        <div class="hero">
          <div class="hero-top">
            <span class="hero-greeting">Halo, ${esc(greetingName)}</span>
            <span class="hero-badge">${ICONS.wallet} Dompet Simulasi</span>
          </div>
          <div class="hero-balance-row">
            <div>
              <div class="hero-label">Saldo Simulasi Tersedia</div>
              <div class="hero-big tnum">${formatRupiah(state.balance)}</div>
            </div>
            <button type="button" class="hero-btn" id="openWalletTopupBtn">${ICONS.plus} Isi Saldo</button>
          </div>
          <div class="hero-stats">
            <div class="stat-box">
              <span>Transaksi</span>
              <strong class="tnum">${state.history.length}</strong>
            </div>
            <div class="stat-box">
              <span>Total Dibayar</span>
              <strong class="tnum">${formatRupiah(totalSpend)}</strong>
            </div>
            <div class="stat-box">
              <span>Tagihan Lunas</span>
              <strong class="tnum">${paidCount}</strong>
            </div>
          </div>
        </div>

        <div class="section-head">
          <h2>Layanan Pembayaran</h2>
          <a class="text-link" href="#help">Lihat Data Uji</a>
        </div>
        <div class="service-grid" id="quickServices">
          ${quickServices.map((item, idx) => `
            <button type="button" class="service-tile" data-qidx="${idx}">
              <span class="service-icon" aria-hidden="true">${item.icon}</span>
              <span>${item.label}</span>
            </button>
          `).join('')}
        </div>

        <div class="section-head">
          <h3>Transaksi Terakhir</h3>
          <a class="text-link" href="#history">Lihat Semua</a>
        </div>
        <div class="card">
          ${recent.length ? renderSummaryRows(recent.map(tx => [
            `${tx.title} · ${tx.method}`,
            `<button type="button" class="chip-btn tnum" data-receipt-id="${esc(tx.id)}">${formatRupiah(tx.total)}</button>`
          ])) : `
            <div class="empty-state" style="padding: 18px 8px;">
              <div class="empty-ico" aria-hidden="true">${ICONS.bill}</div>
              <strong>Belum ada transaksi</strong>
              <p>Mulai simulasi pembayaran tagihan listrik, biaya kuliah, atau isi pulsa dari layanan di atas.</p>
            </div>
          `}
        </div>
      </div>

      <div class="sticky-panel">
        <div class="section-head" style="margin-top:0;">
          <h3>Promo &amp; Info Spesial</h3>
        </div>
        <div class="promo-grid" id="promoList">
          ${PROMOS.map((promo, idx) => `
            <a href="#${promo.target}${promo.cat ? '/' + promo.cat : ''}" class="promo-card" data-pidx="${idx}">
              <span class="promo-tag">${esc(promo.tag)}</span>
              <div>
                <h4>${esc(promo.title)}</h4>
                <p>${esc(promo.desc)}</p>
              </div>
              <span class="promo-cta">${esc(promo.cta)} ${ICONS.chevronRight}</span>
            </a>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  $$('#quickServices .service-tile').forEach(btn => {
    btn.onclick = () => quickServices[Number(btn.dataset.qidx)].action();
  });

  $$('[data-receipt-id]').forEach(btn => {
    btn.onclick = () => {
      const tx = state.history.find(item => item.id === btn.dataset.receiptId);
      if (tx) showReceiptModal(tx);
    };
  });

  $('#openWalletTopupBtn').onclick = openWalletTopupModal;
}

/** Modal simulasi pengisian saldo dompet */
function openWalletTopupModal() {
  openModal(`
    <div class="modal-head">
      <h3 id="modalTitle">Isi Saldo Simulasi</h3>
      <button type="button" class="icon-btn" id="closeTopupWalletBtn" aria-label="Tutup">${ICONS.close}</button>
    </div>
    <p class="secondary" style="font-size:0.88rem;">Pilih nominal penambahan saldo simulasi untuk pengujian transaksi pada perangkat ini.</p>
    <div class="nominal-grid" style="margin-top:14px;">
      ${[500000, 1000000, 2500000, 5000000, 10000000].map(val => `
        <button type="button" class="ntile" data-add-bal="${val}">
          <strong class="tnum">+ ${formatRupiah(val)}</strong>
          <span>Tambah instan</span>
        </button>
      `).join('')}
    </div>
    <div class="btn-stack">
      <button type="button" class="btn btn-ghost btn-block" id="cancelWalletBtn">Batal</button>
    </div>
  `);

  $('#closeTopupWalletBtn').onclick = closeModal;
  $('#cancelWalletBtn').onclick = closeModal;
  $$('[data-add-bal]').forEach(btn => {
    btn.onclick = () => {
      const add = Number(btn.dataset.addBal);
      state.balance += add;
      saveState();
      closeModal();
      toast(`Saldo simulasi bertambah ${formatRupiah(add)}`, 'success');
      renderHome();
    };
  });
}

/* ==========================================================================
   5. View 2: Bayar Tagihan Umum (PLN, PDAM, Internet, Seminar)
   ========================================================================== */

function renderBills() {
  const cfg = BILL_CATEGORIES[activeBillCat];
  const isSeminar = activeBillCat === 'seminar';

  $('#bills').innerHTML = `
    <div class="page-head">
      <h1>Bayar Tagihan Rutin</h1>
      <p class="page-sub">Periksa tagihan pokok, denda keterlambatan, dan jatuh tempo sebelum membayar.</p>
    </div>

    <div class="tabs" role="tablist" aria-label="Kategori Tagihan">
      ${Object.entries(BILL_CATEGORIES).map(([key, item]) => `
        <button type="button" role="tab" aria-selected="${key === activeBillCat}" class="tab-btn ${key === activeBillCat ? 'on' : ''}" data-cat="${key}">
          ${esc(item.label)}
        </button>
      `).join('')}
    </div>

    <div class="cols">
      <div class="card">
        <div class="field">
          <label for="billInput">${esc(cfg.inputLabel)}</label>
          <input
            id="billInput"
            class="input tnum"
            type="text"
            inputmode="${isSeminar ? 'text' : 'numeric'}"
            maxlength="12"
            placeholder="${esc(cfg.placeholder)}"
            aria-describedby="billHint billErr"
            autocomplete="off"
          >
          <div class="hint" id="billHint">${esc(cfg.hint)}</div>
          <div class="err" id="billErr" role="alert"></div>
        </div>

        <button type="button" class="btn btn-block" id="checkBillBtn">Cek Tagihan</button>

        <div class="sample-box">
          <span class="sample-label">Data Uji Coba (klik untuk mengisi otomatis):</span>
          <div class="sample-chips">
            ${cfg.samples.map(s => `
              <button type="button" class="chip-btn tnum" data-sample="${esc(s.code)}">
                ${esc(s.code)} &middot; ${esc(s.note)}
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <div id="billResult" class="sticky-panel">
        <div class="card">
          <div class="card-head">
            <h3 class="card-title">Alur Pembayaran Tagihan</h3>
            <span class="badge b-pink">${esc(cfg.label)}</span>
          </div>
          <div class="steps-guide">
            <div class="step-item">
              <span class="step-num">1</span>
              <div><strong>Masukkan Nomor Pelanggan</strong><span>Minimal 8–12 karakter (${isSeminar ? 'huruf atau angka' : 'hanya angka'}).</span></div>
            </div>
            <div class="step-item">
              <span class="step-num">2</span>
              <div><strong>Periksa Rincian Tagihan</strong><span>Nama pelanggan, periode, tagihan pokok, denda, dan jatuh tempo akan tampil di sini.</span></div>
            </div>
            <div class="step-item">
              <span class="step-num">3</span>
              <div><strong>Pilih Metode &amp; Cetak Struk</strong><span>Bayar lewat Virtual Account, QRIS, atau Teller/Kasir lalu unduh bukti PDF.</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  $$('#bills .tab-btn').forEach(btn => {
    btn.onclick = () => {
      activeBillCat = btn.dataset.cat;
      renderBills();
    };
  });

  const input = $('#billInput');
  const checkBtn = $('#checkBillBtn');
  const pattern = isSeminar ? /^[A-Za-z0-9]{8,12}$/ : /^\d{8,12}$/;

  function validateBillInput(showEmptyError = false) {
    const raw = input.value.trim();
    if (!isSeminar) {
      input.value = raw.replace(/\D/g, '');
    }
    const clean = input.value.trim();
    if (!clean) {
      setInputError(input, showEmptyError ? 'Nomor pelanggan wajib diisi.' : '');
      return false;
    }
    const valid = pattern.test(clean);
    setInputError(input, valid ? '' : (isSeminar ? 'Harus 8–12 karakter huruf/angka.' : 'Harus 8–12 digit angka.'));
    return valid;
  }

  input.addEventListener('input', () => validateBillInput(false));
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') checkBtn.click();
  });

  $$('#bills [data-sample]').forEach(chip => {
    chip.onclick = () => {
      input.value = chip.dataset.sample;
      validateBillInput(false);
      checkBtn.click();
    };
  });

  checkBtn.onclick = async () => {
    if (!validateBillInput(true)) {
      input.focus();
      return;
    }

    const code = input.value.trim().toUpperCase();
    checkBtn.disabled = true;
    checkBtn.innerHTML = '<span class="spin" aria-hidden="true"></span> Memeriksa tagihan...';
    $('#billResult').innerHTML = renderSkeletonCard();

    await wait(900);

    checkBtn.disabled = false;
    checkBtn.textContent = 'Cek Tagihan';

    const bill = BILLS[activeBillCat][code];
    if (!bill) {
      $('#billResult').innerHTML = `
        <div class="card empty-state">
          <div class="empty-ico" aria-hidden="true">${ICONS.bill}</div>
          <h3>Nomor Tidak Ditemukan</h3>
          <p>Nomor <strong>${esc(code)}</strong> tidak terdaftar pada layanan ${esc(cfg.label)}. Gunakan tombol Data Uji Coba di sebelah kiri.</p>
        </div>
      `;
      toast('Nomor pelanggan tidak ditemukan', 'error');
      return;
    }

    const paidKey = `bill_${activeBillCat}_${code}`;
    const isPaid = Boolean(state.paid[paidKey]);
    const total = bill.pokok + bill.denda;

    $('#billResult').innerHTML = `
      <div class="card">
        <div class="card-head">
          <h3 class="card-title">Detail Tagihan ${esc(cfg.label)}</h3>
          ${renderStatusBadge(isPaid)}
        </div>
        ${renderSummaryRows([
          ['No. Pelanggan', `<span class="tnum">${esc(code)}</span>`],
          ['Nama Pelanggan', esc(bill.name)],
          ['Alamat / Layanan', esc(bill.addr)],
          ['Periode Tagihan', esc(bill.period)],
          ['Tagihan Pokok', formatRupiah(bill.pokok)],
          ['Denda', bill.denda > 0 ? `<span style="color:var(--warn)">${formatRupiah(bill.denda)}</span>` : formatRupiah(0)],
          ['Tanggal Jatuh Tempo', formatDateID(bill.due, false)],
          ['Total yang Harus Dibayar', formatRupiah(total), true]
        ])}
        ${isPaid ? `
          <div class="notice-box notice-ok">
            Tagihan untuk nomor ini sudah berstatus Lunas dan tercatat pada riwayat transaksi Anda.
          </div>
        ` : `
          <button type="button" class="btn btn-block" id="proceedBillPayBtn" style="margin-top:16px;">
            Pilih Metode Pembayaran
          </button>
        `}
      </div>
    `;

    if (isPaid) {
      toast('Tagihan ini sudah berstatus Lunas', 'info');
      return;
    }

    $('#proceedBillPayBtn').onclick = () => {
      openCheckoutModal({
        cat: activeBillCat,
        title: `${cfg.label} - ${bill.name}`,
        ref: code,
        total,
        rows: [
          ['Kategori', cfg.label],
          ['Nama Pelanggan', bill.name],
          ['No. Pelanggan', code],
          ['Periode', bill.period],
          ['Tagihan Pokok', formatRupiah(bill.pokok)],
          ['Denda', formatRupiah(bill.denda)]
        ],
        onPaid: () => {
          state.paid[paidKey] = true;
        }
      });
    };
  };
}

/* ==========================================================================
   6. View 3: Biaya Kuliah / SPP (Fitur Unggulan: NIM & Kode Tagihan)
   ========================================================================== */

function renderSpp() {
  const isNimTab = activeSppTab === 'nim';

  $('#spp').innerHTML = `
    <div class="page-head">
      <h1>Biaya Kuliah &amp; Cicilan SPP</h1>
      <p class="page-sub">Cek tagihan semester berdasarkan NIM mahasiswa atau masukkan langsung Kode Tagihan.</p>
    </div>

    <div class="tabs" role="tablist" aria-label="Mode Cek Tagihan Kuliah">
      <button type="button" role="tab" aria-selected="${isNimTab}" class="tab-btn ${isNimTab ? 'on' : ''}" data-spp-tab="nim">
        Cek per NIM
      </button>
      <button type="button" role="tab" aria-selected="${!isNimTab}" class="tab-btn ${!isNimTab ? 'on' : ''}" data-spp-tab="kode">
        Cek Kode Tagihan
      </button>
    </div>

    <div class="cols">
      <div class="card">
        <div class="field">
          <label for="sppInput">${isNimTab ? 'NIM Mahasiswa (12 Digit Angka)' : 'Nomor / Kode Tagihan (15 Digit Angka)'}</label>
          <input
            id="sppInput"
            class="input tnum"
            type="text"
            inputmode="numeric"
            maxlength="${isNimTab ? 12 : 15}"
            placeholder="${isNimTab ? 'Contoh: 231011401115' : 'Contoh: 986248962486438'}"
            aria-describedby="sppHint sppErr"
            autocomplete="off"
          >
          <div class="hint" id="sppHint">${isNimTab
            ? 'Masukkan tepat 12 digit angka NIM untuk melihat seluruh cicilan satu semester.'
            : 'Masukkan 15 digit Kode Tagihan (misal tagihan UTS, UAS, atau Praktikum).'}</div>
          <div class="err" id="sppErr" role="alert"></div>
        </div>

        <button type="button" class="btn btn-block" id="checkSppBtn">
          ${isNimTab ? 'Lihat Tagihan Semester' : 'Cek Kode Tagihan'}
        </button>

        <div class="sample-box">
          <span class="sample-label">Data Uji Coba:</span>
          <div class="sample-chips">
            ${isNimTab ? `
              <button type="button" class="chip-btn tnum" data-spp-sample="231011401115">231011401115 &middot; Nadya</button>
              <button type="button" class="chip-btn tnum" data-spp-sample="202310000001">202310000001 &middot; Rizky</button>
              <button type="button" class="chip-btn tnum" data-spp-sample="202310000002">202310000002 &middot; Nadia (0 Lunas)</button>
              <button type="button" class="chip-btn tnum" data-spp-sample="202310000003">202310000003 &middot; Fikri (Semua Lunas)</button>
            ` : `
              <button type="button" class="chip-btn tnum" data-spp-sample="986248962486438">986248962486438 &middot; UTS</button>
              <button type="button" class="chip-btn tnum" data-spp-sample="986248962486439">986248962486439 &middot; UAS</button>
              <button type="button" class="chip-btn tnum" data-spp-sample="986248962486440">986248962486440 &middot; Lunas</button>
              <button type="button" class="chip-btn tnum" data-spp-sample="986248962486441">986248962486441 &middot; Nadya</button>
            `}
          </div>
        </div>
      </div>

      <div id="sppResult" class="sticky-panel">
        <div class="card">
          <div class="card-head">
            <h3 class="card-title">Panduan Pembayaran Kuliah</h3>
            <span class="badge b-pink">${isNimTab ? 'Multi-Cicilan' : 'Kode Tagihan'}</span>
          </div>
          <div class="steps-guide">
            <div class="step-item">
              <span class="step-num">1</span>
              <div><strong>${isNimTab ? 'Masukkan NIM 12 Digit' : 'Masukkan Kode Tagihan 15 Digit'}</strong><span>Sistem memvalidasi format angka sebelum menampilkan rincian tagihan akademik.</span></div>
            </div>
            <div class="step-item">
              <span class="step-num">2</span>
              <div><strong>${isNimTab ? 'Pilih Beberapa Cicilan Sekaligus' : 'Verifikasi Detail Tagihan'}</strong><span>${isNimTab ? 'Centang satu atau banyak cicilan yang belum lunas, total biaya terhitung otomatis.' : 'Menampilkan kode, jenis tagihan, semester, serta status Lunas/Belum Lunas.'}</span></div>
            </div>
            <div class="step-item">
              <span class="step-num">3</span>
              <div><strong>Bayar &amp; Simpan Bukti</strong><span>Status cicilan otomatis berubah menjadi Lunas setelah pembayaran berhasil.</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  $$('[data-spp-tab]').forEach(btn => {
    btn.onclick = () => {
      activeSppTab = btn.dataset.sppTab;
      renderSpp();
    };
  });

  const input = $('#sppInput');
  const checkBtn = $('#checkSppBtn');
  const requiredLen = isNimTab ? 12 : 15;

  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '');
    if (input.value.length === 0 || input.value.length === requiredLen) {
      setInputError(input, '');
    } else {
      setInputError(input, `Harus tepat ${requiredLen} digit angka (${input.value.length}/${requiredLen}).`);
    }
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') checkBtn.click();
  });

  $$('[data-spp-sample]').forEach(chip => {
    chip.onclick = () => {
      input.value = chip.dataset.sppSample;
      setInputError(input, '');
      checkBtn.click();
    };
  });

  checkBtn.onclick = async () => {
    const val = input.value.trim();
    if (!new RegExp(`^\\d{${requiredLen}}$`).test(val)) {
      setInputError(input, `${isNimTab ? 'NIM' : 'Kode tagihan'} harus tepat ${requiredLen} digit angka.`);
      input.focus();
      return;
    }

    checkBtn.disabled = true;
    checkBtn.innerHTML = '<span class="spin" aria-hidden="true"></span> Memeriksa data akademik...';
    $('#sppResult').innerHTML = renderSkeletonCard();

    await wait(900);

    checkBtn.disabled = false;
    checkBtn.textContent = isNimTab ? 'Lihat Tagihan Semester' : 'Cek Kode Tagihan';

    if (isNimTab) {
      renderSppStudentSchedule(val);
    } else {
      renderSppKodeResult(val);
    }
  };
}

/** Render daftar 8 cicilan semester mahasiswa & hitung total pilihan secara dinamis */
function renderSppStudentSchedule(nim) {
  const student = SPP_STUDENTS[nim];
  if (!student) {
    $('#sppResult').innerHTML = `
      <div class="card empty-state">
        <div class="empty-ico" aria-hidden="true">${ICONS.grad}</div>
        <h3>NIM Tidak Terdaftar</h3>
        <p>NIM <strong>${esc(nim)}</strong> belum terdaftar pada data mahasiswa simulasi.</p>
      </div>
    `;
    toast('NIM tidak terdaftar', 'error');
    return;
  }

  const isItemPaid = item => item.status === 'paid' || Boolean(state.paid[`spp_${nim}_${item.id}`]);
  const unpaidItems = student.items.filter(item => !isItemPaid(item));
  const paidCount = student.items.length - unpaidItems.length;
  const allPaid = unpaidItems.length === 0;

  $('#sppResult').innerHTML = `
    <div class="card">
      <div class="card-head">
        <div>
          <h3 class="card-title">${esc(student.name)}</h3>
          <p class="secondary" style="font-size:0.84rem;margin:2px 0 0;">
            ${esc(student.prodi)} &middot; NIM <span class="tnum">${esc(nim)}</span> &middot; ${esc(student.semester)}
          </p>
        </div>
        <span class="badge ${allPaid ? 'b-ok' : 'b-pink'} tnum">${paidCount}/${student.items.length} Lunas</span>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:42px;">
                <input type="checkbox" class="chk" id="selectAllSpp" ${allPaid ? 'disabled' : ''} aria-label="Pilih semua cicilan belum lunas">
              </th>
              <th style="width:44px;">No</th>
              <th>Deskripsi Tagihan</th>
              <th>Jumlah</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${student.items.map(item => {
              const paid = isItemPaid(item);
              return `
                <tr class="${paid ? 'row-disabled' : ''}" data-spp-row="${item.id}">
                  <td>
                    <input type="checkbox" class="chk spp-chk" data-id="${item.id}" ${paid ? 'disabled' : ''} aria-label="Pilih ${esc(item.desc)}">
                  </td>
                  <td class="tnum">${item.id}</td>
                  <td>${esc(item.desc)}</td>
                  <td class="tnum" style="font-weight:700;">${formatRupiah(item.amount)}</td>
                  <td>${renderStatusBadge(paid)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>

      ${allPaid ? `
        <div class="notice-box notice-ok">
          Seluruh tagihan semester untuk NIM ini telah lunas. Tidak ada cicilan tersisa.
        </div>
      ` : `
        <div class="spp-summary-bar">
          <div>
            <div class="spp-total-label" id="sppSelectedCount">0 cicilan dipilih</div>
            <div class="spp-total-val tnum" id="sppSelectedTotal">${formatRupiah(0)}</div>
          </div>
          <button type="button" class="btn" id="paySppSelectedBtn" disabled>Bayar yang Dipilih</button>
        </div>
      `}
    </div>
  `;

  if (allPaid) {
    toast('Semua cicilan semester mahasiswa ini sudah lunas', 'info');
    return;
  }

  const selectAllBox = $('#selectAllSpp');
  const checkboxes = $$('.spp-chk');
  const payBtn = $('#paySppSelectedBtn');

  function syncSelection() {
    const selected = checkboxes
      .filter(cb => cb.checked)
      .map(cb => student.items.find(item => item.id === Number(cb.dataset.id)));

    const total = selected.reduce((sum, item) => sum + item.amount, 0);

    checkboxes.forEach(cb => {
      cb.closest('tr').classList.toggle('row-selected', cb.checked);
    });

    selectAllBox.checked = checkboxes.length > 0 && selected.length === checkboxes.length;
    $('#sppSelectedCount').textContent = `${selected.length} cicilan dipilih`;
    $('#sppSelectedTotal').textContent = formatRupiah(total);
    payBtn.disabled = selected.length === 0;

    return { selected, total };
  }

  selectAllBox.addEventListener('change', () => {
    checkboxes.forEach(cb => { cb.checked = selectAllBox.checked; });
    syncSelection();
  });

  checkboxes.forEach(cb => {
    cb.addEventListener('change', syncSelection);
  });

  // Memudahkan klik langsung di baris tabel (kecuali yang sudah lunas / klik langsung input)
  $$('[data-spp-row]').forEach(row => {
    row.addEventListener('click', e => {
      if (e.target.matches('input')) return;
      const cb = $('.spp-chk', row);
      if (cb && !cb.disabled) {
        cb.checked = !cb.checked;
        syncSelection();
      }
    });
  });

  payBtn.onclick = () => {
    const { selected, total } = syncSelection();
    if (!selected.length) return;

    openCheckoutModal({
      cat: 'spp',
      title: `SPP - ${student.name} (${selected.length} item)`,
      ref: nim,
      total,
      rows: [
        ['Mahasiswa', student.name],
        ['NIM', nim],
        ...selected.map(item => [item.desc, formatRupiah(item.amount)])
      ],
      onPaid: () => {
        selected.forEach(item => {
          state.paid[`spp_${nim}_${item.id}`] = true;
        });
      }
    });
  };
}

/** Render hasil cek Kode Tagihan tunggal (contoh: 986248962486438 | Tagihan UTS | Semester 20252) */
function renderSppKodeResult(kode) {
  const data = KODE_TAGIHAN[kode];
  if (!data) {
    $('#sppResult').innerHTML = `
      <div class="card empty-state">
        <div class="empty-ico" aria-hidden="true">${ICONS.ticket}</div>
        <h3>Kode Tagihan Tidak Ditemukan</h3>
        <p>Kode tagihan <strong>${esc(kode)}</strong> tidak ditemukan pada sistem simulasi.</p>
      </div>
    `;
    toast('Kode tagihan tidak ditemukan', 'error');
    return;
  }

  const paid = data.status === 'paid' || Boolean(state.paid[`kode_${kode}`]);

  $('#sppResult').innerHTML = `
    <div class="card">
      <div class="card-head">
        <h3 class="card-title">Detail Kode Tagihan</h3>
        ${renderStatusBadge(paid)}
      </div>

      <div class="table-wrap" style="margin-bottom:14px;">
        <table class="data-table">
          <thead>
            <tr>
              <th>No. Tagihan</th>
              <th>Keterangan</th>
              <th>Semester</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="tnum" style="font-weight:700;">${esc(kode)}</td>
              <td>${esc(data.desc)}</td>
              <td class="tnum">${esc(data.semester)}</td>
              <td>${renderStatusBadge(paid)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      ${renderSummaryRows([
        ['Mahasiswa', esc(data.name)],
        ['NIM', `<span class="tnum">${esc(data.nim)}</span>`],
        ['Nominal Tagihan', formatRupiah(data.amount), true]
      ])}

      ${paid ? `
        <div class="notice-box notice-ok">Tagihan ini sudah berstatus Lunas.</div>
      ` : `
        <button type="button" class="btn btn-block" id="payKodeBtn" style="margin-top:16px;">Bayar Tagihan</button>
      `}
    </div>
  `;

  if (paid) {
    toast('Tagihan ini sudah lunas', 'info');
    return;
  }

  $('#payKodeBtn').onclick = () => {
    openCheckoutModal({
      cat: 'spp',
      title: `${data.desc} - Semester ${data.semester}`,
      ref: kode,
      total: data.amount,
      rows: [
        ['Kode Tagihan', kode],
        ['Deskripsi', data.desc],
        ['Semester', data.semester],
        ['Mahasiswa', `${data.name} (${data.nim})`]
      ],
      onPaid: () => {
        state.paid[`kode_${kode}`] = true;
      }
    });
  };
}

/* ==========================================================================
   7. View 4: Isi Pulsa & Paket Data (dengan Live Preview Card)
   ========================================================================== */

const topupState = {
  phone: '',
  provider: null,
  mode: 'pulsa',
  nominal: 0,
  customNominal: '',
  paketId: null
};

/** Deteksi otomatis operator seluler dari 4 digit prefix nomor HP */
function detectProviderByPhone(phone) {
  if (phone.length < 4) return null;
  const prefix = phone.slice(0, 4);
  return Object.keys(PROVIDERS).find(key => PROVIDERS[key].prefix.includes(prefix)) || null;
}

function renderTopup() {
  $('#topup').innerHTML = `
    <div class="page-head">
      <h1>Isi Pulsa &amp; Paket Data</h1>
      <p class="page-sub">Deteksi operator otomatis dari nomor HP dan periksa preview pembelian sebelum membayar.</p>
    </div>

    <div class="cols">
      <div class="card">
        <div class="field">
          <label for="hpInput">Nomor Handphone Tujuan</label>
          <input
            id="hpInput"
            class="input tnum"
            type="tel"
            inputmode="numeric"
            maxlength="13"
            value="${esc(topupState.phone)}"
            placeholder="08xxxxxxxxxx (10–13 digit)"
            aria-describedby="hpHint hpErr"
            autocomplete="off"
          >
          <div class="hint" id="hpHint">Masukkan nomor HP Indonesia (diawali 08, panjang 10–13 digit).</div>
          <div class="err" id="hpErr" role="alert"></div>
        </div>

        <div class="sample-box" style="margin-top:0;margin-bottom:16px;padding-top:8px;border-top:0;">
          <span class="sample-label">Contoh Nomor Operator:</span>
          <div class="sample-chips">
            ${Object.entries(PROVIDERS).map(([, p]) => `
              <button type="button" class="chip-btn tnum" data-hp-sample="${p.sample}">
                ${p.short} &middot; ${p.sample.slice(0, 4)}...
              </button>
            `).join('')}
          </div>
        </div>

        <div class="field">
          <span class="field-label">Pilih Provider Seluler</span>
          <div class="provider-grid" id="providerGrid">
            ${Object.entries(PROVIDERS).map(([key, p]) => `
              <button type="button" class="pcard ${topupState.provider === key ? 'on' : ''}" data-provider="${key}">
                <span class="provider-logo" style="background:${p.color};" aria-hidden="true">${esc(p.short)}</span>
                <span>${esc(p.name)}</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="card sticky-panel">
        <div class="tabs" role="tablist" aria-label="Jenis Produk Seluler" style="margin-bottom:14px;">
          <button type="button" role="tab" aria-selected="${topupState.mode === 'pulsa'}" class="tab-btn ${topupState.mode === 'pulsa' ? 'on' : ''}" data-topup-mode="pulsa">Pulsa Reguler</button>
          <button type="button" role="tab" aria-selected="${topupState.mode === 'paket'}" class="tab-btn ${topupState.mode === 'paket' ? 'on' : ''}" data-topup-mode="paket">Paket Data</button>
        </div>

        <div id="topupOptions"></div>
        <div id="topupPreview"></div>
      </div>
    </div>
  `;

  const hpInput = $('#hpInput');

  function handlePhoneChange(showIncompleteErr = false) {
    hpInput.value = hpInput.value.replace(/\D/g, '');
    const val = hpInput.value;
    topupState.phone = val;

    let errMsg = '';
    if (val && !val.startsWith('08')) {
      errMsg = 'Nomor HP wajib diawali dengan 08.';
    } else if (val && val.length < 10 && (showIncompleteErr || val.length >= 4)) {
      errMsg = `Nomor HP harus 10–13 digit (${val.length} digit).`;
    }
    setInputError(hpInput, errMsg);

    const detected = detectProviderByPhone(val);
    if (detected) {
      topupState.provider = detected;
      $('#hpHint').textContent = `Operator terdeteksi otomatis: ${PROVIDERS[detected].name}`;
    } else if (val.length >= 4) {
      $('#hpHint').textContent = 'Prefix belum dikenal otomatis — silakan pilih kartu provider secara manual.';
    } else {
      $('#hpHint').textContent = 'Masukkan nomor HP Indonesia (diawali 08, panjang 10–13 digit).';
    }

    syncProviderUi();
    renderTopupPreview();
  }

  hpInput.addEventListener('input', () => handlePhoneChange(false));

  $$('[data-hp-sample]').forEach(chip => {
    chip.onclick = () => {
      hpInput.value = chip.dataset.hpSample;
      handlePhoneChange(false);
    };
  });

  $$('#providerGrid .pcard').forEach(card => {
    card.onclick = () => {
      topupState.provider = card.dataset.provider;
      syncProviderUi();
      renderTopupPreview();
    };
  });

  $$('[data-topup-mode]').forEach(tab => {
    tab.onclick = () => {
      topupState.mode = tab.dataset.topupMode;
      $$('[data-topup-mode]').forEach(t => {
        const active = t.dataset.topupMode === topupState.mode;
        t.classList.toggle('on', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderTopupOptions();
      renderTopupPreview();
    };
  });

  syncProviderUi();
  renderTopupOptions();
  renderTopupPreview();
}

function syncProviderUi() {
  $$('#providerGrid .pcard').forEach(card => {
    card.classList.toggle('on', card.dataset.provider === topupState.provider);
  });
}

function renderTopupOptions() {
  const container = $('#topupOptions');

  if (topupState.mode === 'pulsa') {
    container.innerHTML = `
      <div class="nominal-grid">
        ${PULSA_NOMINALS.map(nom => `
          <button type="button" class="ntile ${topupState.nominal === nom && !topupState.customNominal ? 'on' : ''}" data-nom="${nom}">
            <strong class="tnum">${formatRupiah(nom)}</strong>
            <span>Harga ${formatRupiah(nom)}</span>
          </button>
        `).join('')}
      </div>

      <div class="field" style="margin-top:14px;">
        <label for="customNominalInput">Atau Nominal Custom (Min. Rp5.000 – Maks. Rp1.000.000)</label>
        <input
          id="customNominalInput"
          class="input tnum"
          type="text"
          inputmode="numeric"
          maxlength="7"
          value="${esc(topupState.customNominal)}"
          placeholder="Contoh: 15000 atau 75000"
        >
        <div class="err" role="alert"></div>
      </div>
    `;

    const customInput = $('#customNominalInput', container);

    $$('.ntile', container).forEach(tile => {
      tile.onclick = () => {
        topupState.nominal = Number(tile.dataset.nom);
        topupState.customNominal = '';
        customInput.value = '';
        setInputError(customInput, '');
        $$('.ntile', container).forEach(x => x.classList.toggle('on', x === tile));
        renderTopupPreview();
      };
    });

    customInput.addEventListener('input', () => {
      customInput.value = customInput.value.replace(/\D/g, '');
      topupState.customNominal = customInput.value;
      topupState.nominal = Number(customInput.value || 0);
      $$('.ntile', container).forEach(x => x.classList.remove('on'));

      if (topupState.nominal && topupState.nominal < 5000) {
        setInputError(customInput, 'Nominal pulsa minimal Rp5.000.');
      } else if (topupState.nominal > 1000000) {
        setInputError(customInput, 'Nominal pulsa maksimal Rp1.000.000.');
      } else {
        setInputError(customInput, '');
      }
      renderTopupPreview();
    });
  } else {
    container.innerHTML = `
      <div class="paket-list">
        ${DATA_PACKAGES.map(pkg => `
          <button type="button" class="paket-item ${topupState.paketId === pkg.id ? 'on' : ''}" data-pkg="${pkg.id}">
            <span class="paket-meta">
              <strong>${esc(pkg.name)}</strong>
              <span>${esc(pkg.meta)}</span>
            </span>
            <span class="paket-price tnum">${formatRupiah(pkg.price)}</span>
          </button>
        `).join('')}
      </div>
    `;

    $$('.paket-item', container).forEach(btn => {
      btn.onclick = () => {
        topupState.paketId = btn.dataset.pkg;
        $$('.paket-item', container).forEach(x => x.classList.toggle('on', x === btn));
        renderTopupPreview();
      };
    });
  }
}

/** Render preview pembelian secara real-time sebelum proses bayar */
function renderTopupPreview() {
  const pkg = DATA_PACKAGES.find(p => p.id === topupState.paketId);
  const productPrice = topupState.mode === 'pulsa' ? topupState.nominal : (pkg ? pkg.price : 0);
  const isValidPrice = topupState.mode === 'pulsa'
    ? productPrice >= 5000 && productPrice <= 1000000
    : Boolean(pkg);

  const providerName = topupState.provider ? PROVIDERS[topupState.provider].name : 'Belum dipilih';
  const productLabel = topupState.mode === 'pulsa'
    ? (productPrice > 0 ? `Pulsa ${formatRupiah(productPrice)}` : 'Belum dipilih')
    : (pkg ? pkg.name : 'Belum dipilih');

  const total = isValidPrice ? productPrice + TOPUP_ADMIN_FEE : 0;

  $('#topupPreview').innerHTML = `
    <div class="preview-box">
      <div class="preview-title">Preview Sebelum Bayar</div>
      ${renderSummaryRows([
        ['Nomor Tujuan', topupState.phone ? `<span class="tnum">${esc(topupState.phone)}</span>` : '<span class="muted">Belum diisi</span>'],
        ['Provider', esc(providerName)],
        ['Nominal / Produk', esc(productLabel)],
        ['Harga', productPrice > 0 ? formatRupiah(productPrice) : '-'],
        ['Biaya Admin', isValidPrice ? formatRupiah(TOPUP_ADMIN_FEE) : '-'],
        ['Total Pembayaran', total > 0 ? formatRupiah(total) : '-', true]
      ])}
    </div>
    <button type="button" class="btn btn-block" id="buyTopupBtn" style="margin-top:14px;">
      Lanjut ke Pembayaran
    </button>
  `;

  $('#buyTopupBtn').onclick = () => {
    const phone = topupState.phone.trim();
    const hpInput = $('#hpInput');

    if (!/^08\d{8,11}$/.test(phone)) {
      setInputError(hpInput, 'Nomor HP tidak valid (harus 10–13 digit dan diawali 08).');
      hpInput.focus();
      toast('Nomor HP tidak valid', 'error');
      return;
    }
    if (!topupState.provider) {
      toast('Silakan pilih provider seluler terlebih dahulu', 'error');
      return;
    }
    if (!isValidPrice) {
      toast(topupState.mode === 'pulsa'
        ? 'Pilih atau masukkan nominal pulsa (Rp5.000–Rp1.000.000)'
        : 'Pilih salah satu paket data terlebih dahulu', 'error');
      return;
    }

    const provName = PROVIDERS[topupState.provider].name;
    const itemName = topupState.mode === 'pulsa' ? `Pulsa ${formatRupiah(productPrice)}` : pkg.name;

    openCheckoutModal({
      cat: 'topup',
      title: `${provName} - ${itemName}`,
      ref: phone,
      total: productPrice + TOPUP_ADMIN_FEE,
      rows: [
        ['Nomor Tujuan', phone],
        ['Provider', provName],
        ['Produk', itemName],
        ['Harga Produk', formatRupiah(productPrice)],
        ['Biaya Admin', formatRupiah(TOPUP_ADMIN_FEE)]
      ]
    });
  };
}

/* ==========================================================================
   8. View 5: Riwayat Transaksi, Filter & Grafik Chart.js
   ========================================================================== */

const historyFilter = {
  search: '',
  cat: 'all',
  method: 'all'
};

const CATEGORY_LABELS = {
  pln: 'Listrik PLN',
  pdam: 'PDAM',
  internet: 'Internet',
  seminar: 'Seminar / Event',
  spp: 'Biaya Kuliah / SPP',
  topup: 'Pulsa & Paket Data'
};

function renderHistory() {
  $('#history').innerHTML = `
    <div class="page-head">
      <h1>Riwayat Transaksi</h1>
      <p class="page-sub">Seluruh transaksi tersimpan otomatis di localStorage perangkat ini.</p>
    </div>

    <div class="card">
      <div class="filter-bar">
        <div class="field" style="margin:0;">
          <label for="histSearch">Cari Transaksi</label>
          <input id="histSearch" class="input" type="search" value="${esc(historyFilter.search)}" placeholder="Cari ID, layanan, atau nomor referensi...">
        </div>
        <div class="field" style="margin:0;">
          <label for="histCat">Filter Kategori</label>
          <select id="histCat" class="select">
            <option value="all">Semua Kategori</option>
            ${Object.entries(CATEGORY_LABELS).map(([k, v]) => `
              <option value="${k}" ${historyFilter.cat === k ? 'selected' : ''}>${esc(v)}</option>
            `).join('')}
          </select>
        </div>
        <div class="field" style="margin:0;">
          <label for="histMet">Filter Metode Bayar</label>
          <select id="histMet" class="select">
            <option value="all">Semua Metode</option>
            <option value="Virtual Account" ${historyFilter.method === 'Virtual Account' ? 'selected' : ''}>Virtual Account</option>
            <option value="QRIS" ${historyFilter.method === 'QRIS' ? 'selected' : ''}>QRIS</option>
            <option value="Teller" ${historyFilter.method === 'Teller' ? 'selected' : ''}>Teller / Kasir</option>
          </select>
        </div>
      </div>
    </div>

    <div id="historyDynamic" style="margin-top:16px;"></div>
  `;

  $('#histSearch').addEventListener('input', e => {
    historyFilter.search = e.target.value;
    renderHistoryDynamic(false);
  });

  $('#histCat').addEventListener('change', e => {
    historyFilter.cat = e.target.value;
    renderHistoryDynamic(true);
  });

  $('#histMet').addEventListener('change', e => {
    historyFilter.method = e.target.value;
    renderHistoryDynamic(true);
  });

  renderHistoryDynamic(true);
}

/** Render bagian KPI, grafik, dan tabel riwayat tanpa mengganggu fokus input filter */
function renderHistoryDynamic(animateCharts = true) {
  const filtered = state.history.filter(tx => {
    const matchCat = historyFilter.cat === 'all' || tx.cat === historyFilter.cat;
    const matchMet = historyFilter.method === 'all' || tx.method.includes(historyFilter.method);
    const q = historyFilter.search.trim().toLowerCase();
    const matchQuery = !q ||
      tx.id.toLowerCase().includes(q) ||
      tx.title.toLowerCase().includes(q) ||
      tx.ref.toLowerCase().includes(q);
    return matchCat && matchMet && matchQuery;
  });

  const totalAmount = filtered.reduce((sum, tx) => sum + tx.total, 0);
  const avgAmount = filtered.length ? Math.round(totalAmount / filtered.length) : 0;

  $('#historyDynamic').innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <span>Jumlah Transaksi</span>
        <strong class="tnum">${filtered.length}</strong>
      </div>
      <div class="kpi-card">
        <span>Total Pengeluaran</span>
        <strong class="tnum">${formatRupiah(totalAmount)}</strong>
      </div>
      <div class="kpi-card">
        <span>Rata-rata per Transaksi</span>
        <strong class="tnum">${formatRupiah(avgAmount)}</strong>
      </div>
    </div>

    ${filtered.length ? `
      <div class="charts-grid">
        <div class="card">
          <h3 class="card-title">Pengeluaran per Kategori</h3>
          <div class="chart-box" id="catChartWrap"><canvas id="catChart" aria-label="Grafik pengeluaran per kategori" role="img"></canvas></div>
        </div>
        <div class="card">
          <h3 class="card-title">Pengeluaran per Metode Bayar</h3>
          <div class="chart-box" id="metChartWrap"><canvas id="metChart" aria-label="Grafik pengeluaran per metode" role="img"></canvas></div>
        </div>
      </div>
    ` : ''}

    <div class="card">
      <div class="card-head">
        <h3 class="card-title">Daftar Transaksi</h3>
        ${state.history.length ? `<button type="button" class="btn btn-danger btn-sm" id="clearHistoryBtn">Hapus Riwayat</button>` : ''}
      </div>

      ${filtered.length ? `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID Transaksi</th>
                <th>Waktu</th>
                <th>Layanan &amp; Referensi</th>
                <th>Metode</th>
                <th>Total</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(tx => `
                <tr>
                  <td class="tnum" style="font-weight:700;">${esc(tx.id)}</td>
                  <td class="tnum">${esc(formatDateID(tx.date, true))}</td>
                  <td>
                    <div style="font-weight:700;">${esc(tx.title)}</div>
                    <div class="muted tnum" style="font-size:0.78rem;">Ref: ${esc(tx.ref)}</div>
                  </td>
                  <td><span class="badge b-pink">${esc(tx.method)}</span></td>
                  <td class="tnum" style="font-weight:800;">${formatRupiah(tx.total)}</td>
                  <td>
                    <button type="button" class="btn btn-soft btn-sm" data-open-receipt="${esc(tx.id)}">Struk</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : `
        <div class="empty-state">
          <div class="empty-ico" aria-hidden="true">${ICONS.history}</div>
          <h3>${state.history.length ? 'Tidak Ada Hasil yang Cocok' : 'Belum Ada Riwayat Transaksi'}</h3>
          <p>${state.history.length ? 'Coba ubah kata kunci pencarian atau filter kategori di atas.' : 'Transaksi yang telah diselesaikan akan tercatat lengkap di sini.'}</p>
        </div>
      `}
    </div>
  `;

  drawHistoryCharts(filtered, animateCharts);

  $$('[data-open-receipt]').forEach(btn => {
    btn.onclick = () => {
      const tx = state.history.find(item => item.id === btn.dataset.openReceipt);
      if (tx) showReceiptModal(tx);
    };
  });

  $('#clearHistoryBtn')?.addEventListener('click', openClearHistoryModal);
}

/** Render grafik Chart.js (atau fallback bar CSS jika CDN Chart.js tidak tersedia) */
function drawHistoryCharts(list, animateCharts = true) {
  activeCharts.forEach(chart => chart.destroy());
  activeCharts = [];
  if (!list.length) return;

  const groupSum = key => list.reduce((acc, tx) => {
    acc[tx[key]] = (acc[tx[key]] || 0) + tx.total;
    return acc;
  }, {});

  const byCat = groupSum('cat');
  const byMethod = groupSum('method');

  if (!window.Chart) {
    renderFallbackBars('#catChartWrap', byCat, key => CATEGORY_LABELS[key] || key);
    renderFallbackBars('#metChartWrap', byMethod, key => key);
    return;
  }

  const styles = getComputedStyle(document.documentElement);
  const mutedColor = styles.getPropertyValue('--ink-secondary').trim();
  const gridColor = styles.getPropertyValue('--border').trim();

  window.Chart.defaults.color = mutedColor;
  window.Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";

  const pinkPalette = ['#db2777', '#f43f8e', '#a855f7', '#fb7185', '#f59e0b', '#0ea5e9'];
  const tooltipConfig = {
    callbacks: {
      label: ctx => ` ${formatRupiah(ctx.parsed.y ?? ctx.parsed)}`
    }
  };

  activeCharts.push(new window.Chart($('#catChart'), {
    type: 'doughnut',
    data: {
      labels: Object.keys(byCat).map(k => CATEGORY_LABELS[k] || k),
      datasets: [{
        data: Object.values(byCat),
        backgroundColor: pinkPalette,
        borderWidth: 0
      }]
    },
    options: {
      animation: animateCharts ? undefined : false,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: {
        legend: { position: 'bottom' },
        tooltip: tooltipConfig
      }
    }
  }));

  activeCharts.push(new window.Chart($('#metChart'), {
    type: 'bar',
    data: {
      labels: Object.keys(byMethod),
      datasets: [{
        data: Object.values(byMethod),
        backgroundColor: '#ec4899',
        borderRadius: 8
      }]
    },
    options: {
      animation: animateCharts ? undefined : false,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: tooltipConfig
      },
      scales: {
        y: {
          ticks: { callback: v => formatRupiah(v) },
          grid: { color: gridColor }
        },
        x: { grid: { display: false } }
      }
    }
  }));
}

function renderFallbackBars(containerSel, grouped, labelFn) {
  const wrap = $(containerSel);
  if (!wrap) return;
  const max = Math.max(...Object.values(grouped), 1);
  wrap.style.height = 'auto';
  wrap.innerHTML = `<div class="fallback-bars">${Object.entries(grouped).map(([k, val]) => `
    <div>
      <div class="fb-row-top">
        <span>${esc(labelFn(k))}</span>
        <span class="tnum">${formatRupiah(val)}</span>
      </div>
      <div class="fb-track">
        <div class="fb-fill" style="width:${Math.round((val / max) * 100)}%;"></div>
      </div>
    </div>
  `).join('')}</div>`;
}

function openClearHistoryModal() {
  openModal(`
    <div class="modal-head">
      <h3 id="modalTitle">Hapus Riwayat Transaksi</h3>
      <button type="button" class="icon-btn" id="closeClrBtn" aria-label="Tutup">${ICONS.close}</button>
    </div>
    <p class="secondary" style="font-size:0.9rem;">
      Pilih tindakan penghapusan data simulasi di perangkat ini. Tindakan tidak dapat dibatalkan.
    </p>
    <div class="btn-stack">
      <button type="button" class="btn btn-danger btn-block" id="clrHistoryOnly">Hapus Riwayat Transaksi Saja</button>
      <button type="button" class="btn btn-soft btn-block" id="clrResetAll">Reset Semua Simulasi (Riwayat + Status Tagihan Lunas)</button>
      <button type="button" class="btn btn-ghost btn-block" id="cancelClrBtn">Batal</button>
    </div>
  `);

  $('#closeClrBtn').onclick = closeModal;
  $('#cancelClrBtn').onclick = closeModal;

  $('#clrHistoryOnly').onclick = () => {
    state.history = [];
    saveState();
    closeModal();
    toast('Seluruh riwayat transaksi berhasil dihapus', 'info');
    renderHistory();
  };

  $('#clrResetAll').onclick = () => {
    state.history = [];
    state.paid = {};
    state.balance = DEFAULT_STATE.balance;
    saveState();
    closeModal();
    toast('Semua data simulasi dikembalikan ke kondisi awal', 'info');
    renderHistory();
  };
}

/* ==========================================================================
   9. View 6: Profil Pengguna (Fake Login & Pengaturan Simulasi)
   ========================================================================== */

function renderProfile() {
  if (!state.user.loggedIn) {
    $('#profile').innerHTML = `
      <div class="page-head">
        <h1>Masuk ke BayarKita</h1>
        <p class="page-sub">Simulasi autentikasi akun pengguna client-side (tanpa server).</p>
      </div>

      <div class="cols">
        <div class="card">
          <div class="field">
            <label for="loginEmail">Email / Username</label>
            <input id="loginEmail" class="input" type="email" placeholder="nama@bayarkita.id" autocomplete="email">
            <div class="err" role="alert"></div>
          </div>

          <div class="field">
            <label for="loginPass">Kata Sandi</label>
            <div class="input-action-wrap">
              <input id="loginPass" class="input" type="password" placeholder="Minimal 6 karakter" autocomplete="current-password">
              <button type="button" class="input-eye" id="togglePassBtn" aria-label="Tampilkan kata sandi">${ICONS.eye}</button>
            </div>
            <div class="err" role="alert"></div>
          </div>

          <div class="btn-stack">
            <button type="button" class="btn btn-block" id="loginSubmitBtn">Masuk Sekarang</button>
            <button type="button" class="btn btn-soft btn-block" id="demoLoginBtn">Masuk Cepat dengan Akun Demo</button>
          </div>
        </div>

        <div class="card sticky-panel">
          <h3 class="card-title">Catatan Simulasi Login</h3>
          <p class="secondary" style="font-size:0.88rem;">
            Halaman ini adalah simulasi login (fake login) yang menyimpan sesi akun Anda di <code>localStorage</code>.
            Anda dapat masuk memakai email apa saja (format email valid &amp; sandi min. 6 karakter) atau memakai tombol <strong>Akun Demo</strong>.
          </p>
        </div>
      </div>
    `;

    const emailInput = $('#loginEmail');
    const passInput = $('#loginPass');

    $('#togglePassBtn').onclick = () => {
      passInput.type = passInput.type === 'password' ? 'text' : 'password';
    };

    $('#loginSubmitBtn').onclick = () => {
      const email = emailInput.value.trim();
      const pass = passInput.value;
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      const passValid = pass.length >= 6;

      setInputError(emailInput, emailValid ? '' : 'Masukkan alamat email yang valid.');
      setInputError(passInput, passValid ? '' : 'Kata sandi minimal 6 karakter.');
      if (!emailValid || !passValid) return;

      const derivedName = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      state.user = {
        ...state.user,
        loggedIn: true,
        email,
        name: derivedName || DEFAULT_USER.name
      };
      saveState();
      updateHeaderProfile();
      toast(`Selamat datang, ${state.user.name}`, 'success');
      renderProfile();
    };

    $('#demoLoginBtn').onclick = () => {
      state.user = { ...DEFAULT_USER, loggedIn: true };
      saveState();
      updateHeaderProfile();
      toast(`Masuk sebagai ${state.user.name}`, 'success');
      renderProfile();
    };
    return;
  }

  $('#profile').innerHTML = `
    <div class="page-head">
      <h1>Profil &amp; Pengaturan Simulasi</h1>
      <p class="page-sub">Kelola identitas akun simulasi, saldo dompet, dan reset data demo.</p>
    </div>

    <div class="cols">
      <div class="card">
        <div class="profile-header">
          <div class="avatar-lg" aria-hidden="true">${esc(getInitials(state.user.name))}</div>
          <div>
            <h2 style="margin:0;">${esc(state.user.name)}</h2>
            <p class="muted" style="margin:2px 0 0;font-size:0.86rem;">${esc(state.user.email)}</p>
            <span class="badge b-pink tnum" style="margin-top:6px;">NIM ${esc(state.user.nim)}</span>
          </div>
        </div>

        <div class="field">
          <label for="profName">Nama Lengkap</label>
          <input id="profName" class="input" type="text" value="${esc(state.user.name)}">
          <div class="err" role="alert"></div>
        </div>

        <div class="field">
          <label for="profEmail">Email</label>
          <input id="profEmail" class="input" type="email" value="${esc(state.user.email)}">
          <div class="err" role="alert"></div>
        </div>

        <div class="field">
          <label for="profNim">NIM Terhubung (12 Digit)</label>
          <input id="profNim" class="input tnum" type="text" inputmode="numeric" maxlength="12" value="${esc(state.user.nim)}">
          <div class="err" role="alert"></div>
        </div>

        <div class="btn-stack">
          <button type="button" class="btn btn-block" id="saveProfBtn">Simpan Perubahan Profil</button>
          <button type="button" class="btn btn-ghost btn-block" id="logoutBtn">Keluar (Simulasi Logout)</button>
        </div>
      </div>

      <div class="sticky-panel">
        <div class="card">
          <h3 class="card-title">Saldo &amp; Kontrol Data Simulasi</h3>
          ${renderSummaryRows([
            ['Saldo Simulasi Saat Ini', formatRupiah(state.balance), true],
            ['Transaksi Tersimpan', `<span class="tnum">${state.history.length} item</span>`],
            ['Tagihan Ditandai Lunas', `<span class="tnum">${Object.keys(state.paid).length} item</span>`]
          ])}
          <div class="topup-wallet-row">
            <button type="button" class="btn btn-soft btn-sm" id="add1mBtn">+ Rp1.000.000</button>
            <button type="button" class="btn btn-soft btn-sm" id="add5mBtn">+ Rp5.000.000</button>
            <button type="button" class="btn btn-danger btn-sm" id="resetDemoBtn">Reset Semua Demo</button>
          </div>
        </div>
      </div>
    </div>
  `;

  $('#saveProfBtn').onclick = () => {
    const nameEl = $('#profName');
    const emailEl = $('#profEmail');
    const nimEl = $('#profNim');
    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const nim = nimEl.value.replace(/\D/g, '');
    nimEl.value = nim;

    const okName = name.length >= 2;
    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const okNim = /^\d{12}$/.test(nim);

    setInputError(nameEl, okName ? '' : 'Nama minimal 2 karakter.');
    setInputError(emailEl, okEmail ? '' : 'Format email tidak valid.');
    setInputError(nimEl, okNim ? '' : 'NIM harus 12 digit angka.');
    if (!okName || !okEmail || !okNim) return;

    state.user = { ...state.user, name, email, nim };
    saveState();
    updateHeaderProfile();
    toast('Profil berhasil diperbarui', 'success');
    renderProfile();
  };

  $('#logoutBtn').onclick = () => {
    state.user.loggedIn = false;
    saveState();
    updateHeaderProfile();
    toast('Anda keluar dari sesi simulasi', 'info');
    renderProfile();
  };

  $('#add1mBtn').onclick = () => {
    state.balance += 1000000;
    saveState();
    toast('Saldo simulasi +Rp1.000.000', 'success');
    renderProfile();
  };

  $('#add5mBtn').onclick = () => {
    state.balance += 5000000;
    saveState();
    toast('Saldo simulasi +Rp5.000.000', 'success');
    renderProfile();
  };

  $('#resetDemoBtn').onclick = openClearHistoryModal;
}

/* ==========================================================================
   10. View 7: Bantuan, FAQ & Daftar Lengkap Data Uji
   ========================================================================== */

function renderHelp() {
  $('#help').innerHTML = `
    <div class="page-head">
      <h1>Bantuan &amp; Data Uji Simulasi</h1>
      <p class="page-sub">Pertanyaan umum seputar penggunaan aplikasi serta daftar nomor uji untuk demo.</p>
    </div>

    <div class="cols">
      <div>
        <div class="section-head" style="margin-top:0;">
          <h2>Pertanyaan Umum (FAQ)</h2>
        </div>
        <div class="faq-list" id="faqList">
          ${FAQ_ITEMS.map((item, idx) => `
            <div class="faq-item">
              <button type="button" class="faq-q" aria-expanded="${idx === 0}" aria-controls="faq-a-${idx}">
                <span>${esc(item.q)}</span>
                ${ICONS.chevron}
              </button>
              <div class="faq-a" id="faq-a-${idx}" ${idx === 0 ? '' : 'hidden'}>
                ${esc(item.a)}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div>
        <div class="section-head" style="margin-top:0;">
          <h2>Daftar Nomor Uji Demo</h2>
        </div>
        <div class="demo-grid">
          <div class="card">
            <h3 class="card-title">Tagihan Rutin</h3>
            ${renderSummaryRows([
              ['PLN (5 akun)', '<span class="tnum">123456789012 – 123456789016</span>'],
              ['PDAM (3 akun)', '<span class="tnum">1000200301 – 1000200303</span>'],
              ['Internet (3 akun)', '<span class="tnum">2000300401 – 2000300403</span>'],
              ['Seminar (3 kode)', '<span class="tnum">SEM2026A1, SEM2026B2, SEM2026C3</span>']
            ])}
            <a href="#bills/pln" class="btn btn-soft btn-sm" style="margin-top:12px;">Buka Menu Tagihan</a>
          </div>

          <div class="card">
            <h3 class="card-title">Biaya Kuliah &amp; Kode Tagihan</h3>
            ${renderSummaryRows([
              ['NIM Nadya', '<span class="tnum">231011401115</span>'],
              ['NIM Rizky', '<span class="tnum">202310000001</span>'],
              ['NIM Nadia (0 Lunas)', '<span class="tnum">202310000002</span>'],
              ['NIM Fikri (Semua Lunas)', '<span class="tnum">202310000003</span>'],
              ['Kode Tagihan UTS', '<span class="tnum">986248962486438</span>'],
              ['Kode Tagihan Lunas', '<span class="tnum">986248962486440</span>']
            ])}
            <a href="#spp" class="btn btn-soft btn-sm" style="margin-top:12px;">Buka Menu Kuliah</a>
          </div>
        </div>
      </div>
    </div>
  `;

  $$('#faqList .faq-q').forEach(btn => {
    btn.onclick = () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      const answer = $(`#${btn.getAttribute('aria-controls')}`);
      if (answer) answer.hidden = expanded;
    };
  });
}

/* ==========================================================================
   11. Inisialisasi Aplikasi & Event Global
   ========================================================================== */

function toggleThemeMode() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  saveState();
  if (location.hash.startsWith('#history')) {
    renderHistory();
  }
}

function initApp() {
  initNavigation();
  applyTheme();
  updateHeaderProfile();

  const openBtn = $('#openSidebarBtn');
  const closeBtn = $('#closeSidebarBtn');
  const backdrop = $('#sidebarBackdrop');

  if (openBtn) {
    openBtn.innerHTML = ICONS.menu;
    openBtn.onclick = openSidebar;
  }
  if (closeBtn) {
    closeBtn.innerHTML = ICONS.close;
    closeBtn.onclick = closeSidebar;
  }
  if (backdrop) {
    backdrop.onclick = closeSidebar;
  }

  $('#themeBtn').onclick = toggleThemeMode;
  if ($('#mobileThemeBtn')) $('#mobileThemeBtn').onclick = toggleThemeMode;

  $('#modal').addEventListener('click', e => {
    if (e.target.id === 'modal' && !isProcessingPayment) {
      closeModal();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!$('#modal').hidden && !isProcessingPayment) {
        closeModal();
      } else {
        closeSidebar();
      }
    }
  });

  window.addEventListener('hashchange', route);
  route();
}

initApp();
