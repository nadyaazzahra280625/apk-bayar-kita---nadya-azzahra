/**
 * utils.js — Utilitas Umum, Komponen UI & Set Ikon Duotone Premium BayarKita
 * Seluruh ikon menggunakan SVG vektor duotone konsisten (tanpa emotikon/emoji).
 */

'use strict';

/** Selector ringkas untuk satu elemen */
const $ = (selector, root = document) => root.querySelector(selector);

/** Selector ringkas untuk banyak elemen */
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/** Format angka ke format Rupiah Indonesia */
function formatRupiah(amount) {
  return 'Rp' + Number(amount || 0).toLocaleString('id-ID');
}

/** Format tanggal ke format Indonesia yang mudah dibaca */
function formatDateID(isoString, withTime = false) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('id-ID', withTime
    ? { dateStyle: 'medium', timeStyle: 'short' }
    : { dateStyle: 'long' }
  );
}

/** Escape karakter HTML untuk mencegah XSS saat merender string dinamis */
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

/** Generator deret digit acak dengan panjang tertentu */
function randomDigits(length) {
  return Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
}

/** Simulasi penundaan respons jaringan (async/await) */
function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** Ambil inisial maksimal 2 huruf dari nama pengguna */
function getInitials(name) {
  const parts = String(name || 'BK').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/** Salin teks ke clipboard dengan fallback jika browser membatasi navigator.clipboard */
async function copyText(text, successMsg = 'Disalin ke clipboard') {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    toast(successMsg, 'success');
  } catch {
    toast('Gagal menyalin teks secara otomatis', 'error');
  }
}

/* ==========================================================================
   Set Ikon Vektor Duotone Premium (24x24 grid, stroke 1.85px, zero emoji)
   ========================================================================== */

const ICONS = {
  home: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2" stroke="currentColor" stroke-width="1.85"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2" stroke="currentColor" stroke-width="1.85"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85"/></svg>',
  bill: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 3.5a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 19 3.5v17.2a.8.8 0 0 1-1.26.65L15 19.5l-3 1.9-3-1.9-2.74 1.85A.8.8 0 0 1 5 20.7V3.5z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/></svg>',
  grad: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4L2.5 9 12 14l9.5-5L12 4z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M6.5 11.4v4.8c0 1.7 2.46 3.1 5.5 3.1s5.5-1.4 5.5-3.1v-4.8" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><path d="M21 9.5v5.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/></svg>',
  phone: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.75" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85"/><path d="M10 5.5h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="18" r="1" fill="currentColor"/></svg>',
  history: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.75" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85"/><path d="M12 7.5V12l3.2 2" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  user: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85"/><path d="M4.5 19.5c0-3.3 3.36-5.5 7.5-5.5s7.5 2.2 7.5 5.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/></svg>',
  help: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85"/><path d="M9.5 9.4a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.2-2.5 3.7" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1" fill="currentColor"/></svg>',
  menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h12M4 17h16" stroke="currentColor" stroke-width="1.95" stroke-linecap="round"/></svg>',
  bolt: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M13.2 2.5L4.5 13.5h6.8l-1.1 8 9.3-11.2h-6.8l.5-7.8z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/></svg>',
  water: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.8s6.2 6.8 6.2 11.1a6.2 6.2 0 1 1-12.4 0C5.8 9.6 12 2.8 12 2.8z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M9.3 14.4a2.7 2.7 0 0 0 2.7 2.7" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
  wifi: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 9.5a13 13 0 0 1 17 0" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><path d="M6.8 13.2a8.2 8.2 0 0 1 10.4 0" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><path d="M10.2 16.8a3.4 3.4 0 0 1 3.6 0" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><circle cx="12" cy="19.5" r="1.4" fill="currentColor"/></svg>',
  ticket: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 8.5V6.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v2a2.2 2.2 0 0 0 0 4.4v2.6a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-2.6a2.2 2.2 0 0 0 0-4.4z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M10 8.5v7" stroke="currentColor" stroke-width="1.7" stroke-dasharray="2 2" stroke-linecap="round"/></svg>',
  sun: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.85"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/></svg>',
  moon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.4 14.3A8.5 8.5 0 0 1 9.7 3.6a8.5 8.5 0 1 0 10.7 10.7z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/></svg>',
  bank: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.2L3 7.8h18L12 3.2z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M5.5 10.5v7M10 10.5v7M14 10.5v7M18.5 10.5v7M3 20.5h18" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/></svg>',
  qris: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.4" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.4" stroke="currentColor" stroke-width="1.85"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.4" stroke="currentColor" stroke-width="1.85"/><rect x="14" y="14" width="3" height="3" rx="0.6" fill="currentColor"/><path d="M19.5 14v3.5M14 20h3.5M20 20h.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/></svg>',
  store: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 9.2L5 4h14l1.5 5.2a2.1 2.1 0 0 1-4.1.6 2.1 2.1 0 0 1-4.4 0 2.1 2.1 0 0 1-4.4 0 2.1 2.1 0 0 1-4.1-.6z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M5 11.5V20h14v-8.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.5 20v-4.8h5V20" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/></svg>',
  check: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="currentColor" fill-opacity="0.16"/><polyline points="17 8.5 10.2 15.5 7 12.3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  checkSm: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8"/><polyline points="16 9.5 10.5 15 8 12.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  alertSm: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8"/><path d="M12 8v4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16" r="1" fill="currentColor"/></svg>',
  infoSm: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8"/><path d="M12 11.2v4.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="8.2" r="1" fill="currentColor"/></svg>',
  copy: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85"/><path d="M5.5 15H4.8A1.8 1.8 0 0 1 3 13.2V4.8A1.8 1.8 0 0 1 4.8 3h8.4A1.8 1.8 0 0 1 15 4.8v.7" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/></svg>',
  printer: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 8.5V4h11v4.5" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><rect x="3" y="8.5" width="18" height="8.5" rx="2" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85"/><rect x="6.5" y="14" width="11" height="6" rx="1" fill="var(--bg-elevated, #fff)" stroke="currentColor" stroke-width="1.85"/></svg>',
  download: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5v11.2m0 0l-4.2-4.2m4.2 4.2l4.2-4.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 16.5v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/></svg>',
  plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.18"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M17.5 6.5L6.5 17.5M6.5 6.5l11 11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  chevron: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><polyline points="6 9 12 15 18 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chevronRight: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><polyline points="9 6 15 12 9 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  eye: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M1.8 12S5.4 5.5 12 5.5 22.2 12 22.2 12 18.6 18.5 12 18.5 1.8 12 1.8 12z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.8" stroke="currentColor" stroke-width="1.85"/></svg>',
  wallet: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85"/><path d="M16 12h5.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><circle cx="16.5" cy="12" r="1.2" fill="currentColor"/></svg>'
};

/* ==========================================================================
   Helper Komponen UI (Toast, Modal, Validasi, Skeleton, Summary Rows)
   ========================================================================== */

let activeQrTimer = null;
let lastFocusedElement = null;

/** Hentikan timer hitung mundur QRIS jika sedang berjalan */
function clearQrTimer() {
  if (activeQrTimer) {
    clearInterval(activeQrTimer);
    activeQrTimer = null;
  }
}

/** Tampilkan notifikasi toast sementara lengkap dengan ikon status */
function toast(message, type = 'success') {
  const stack = $('#toasts');
  if (!stack) return;
  const icon = type === 'error' ? ICONS.alertSm : type === 'info' ? ICONS.infoSm : ICONS.checkSm;
  const item = document.createElement('div');
  item.className = `toast ${type}`;
  item.setAttribute('role', 'status');
  item.innerHTML = `<span class="toast-ico" aria-hidden="true">${icon}</span><span>${esc(message)}</span>`;
  stack.appendChild(item);

  setTimeout(() => {
    item.remove();
  }, 3400);
}

/** Buka modal dialog dengan manajemen fokus aksesibel */
function openModal(html) {
  lastFocusedElement = document.activeElement;
  const modalBody = $('#modalBody');
  const overlay = $('#modal');
  modalBody.innerHTML = html;
  overlay.hidden = false;
  document.body.style.overflow = 'hidden';

  const firstFocusable = modalBody.querySelector('button, input, select, [tabindex="0"]');
  if (firstFocusable) firstFocusable.focus();
}

/** Tutup modal dialog dan kembalikan fokus ke elemen sebelumnya */
function closeModal() {
  clearQrTimer();
  const overlay = $('#modal');
  overlay.hidden = true;
  $('#modalBody').innerHTML = '';
  document.body.style.overflow = '';
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

/** Set pesan error validasi pada input tertentu */
function setInputError(input, message) {
  input.classList.toggle('bad', Boolean(message));
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  const errEl = input.closest('.field')?.querySelector('.err');
  if (errEl) errEl.textContent = message || '';
}

/** Render daftar pasangan label-nilai untuk ringkasan transaksi / tagihan */
function renderSummaryRows(rows) {
  return `<div class="summary-list">${rows.map(([label, value, isTotal]) => `
    <div class="summary-row ${isTotal ? 'total' : ''}">
      <span>${esc(label)}</span>
      <span class="tnum">${value}</span>
    </div>
  `).join('')}</div>`;
}

/** Render badge status Lunas / Belum Lunas */
function renderStatusBadge(isPaid) {
  return `<span class="badge ${isPaid ? 'b-ok' : 'b-warn'}">${isPaid ? 'Lunas' : 'Belum Lunas'}</span>`;
}

/** Render kartu skeleton saat simulasi proses memuat data */
function renderSkeletonCard() {
  return `
    <div class="card" aria-busy="true" aria-label="Memuat data tagihan">
      <div class="skel" style="width: 45%; height: 18px;"></div>
      <div class="skel" style="width: 90%;"></div>
      <div class="skel" style="width: 75%;"></div>
      <div class="skel" style="width: 60%;"></div>
      <div class="skel" style="width: 100%; height: 42px; margin-top: 16px;"></div>
    </div>
  `;
}

/**
 * Fallback QR Code berbasis SVG deterministik apabila library CDN qrcode.js
 * gagal dimuat (misalnya ketika diuji tanpa koneksi internet).
 */
function renderFallbackQrSvg(seedText) {
  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rects = [];
  const isFinder = (r, c) =>
    (r < 7 && c < 7) ||
    (r < 7 && c >= size - 7) ||
    (r >= size - 7 && c < 7);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let dark = false;
      if (isFinder(r, c)) {
        const lr = r >= size - 7 ? r - (size - 7) : r;
        const lc = c >= size - 7 ? c - (size - 7) : c;
        dark = lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
      } else {
        hash = Math.imul(hash ^ (r * 31 + c), 16777619);
        dark = (hash & 1) === 1;
      }
      if (dark) {
        rects.push(`<rect x="${c}" y="${r}" width="1" height="1"/>`);
      }
    }
  }
  return `<svg width="160" height="160" viewBox="0 0 ${size} ${size}" fill="#1f1219" aria-label="QRIS Simulasi">${rects.join('')}</svg>`;
}
