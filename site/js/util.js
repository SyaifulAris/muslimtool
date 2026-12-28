export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pad = (n) => String(n).padStart(2, '0');
export const icon = (n, c = '') => `<svg class="ic ${c}" aria-hidden="true"><use href="icons/sprite.svg#${n}"/></svg>`;

const mem = {};
export const store = {
  get(k, d) { try { const v = localStorage.getItem('mt.' + k); return v == null ? (mem[k] ?? d) : JSON.parse(v); } catch { return mem[k] ?? d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem('mt.' + k, JSON.stringify(v)); } catch { /* storan penuh atau disekat */ } },
  del(k) { delete mem[k]; try { localStorage.removeItem('mt.' + k); } catch { /* abaikan */ } },
};

export const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
export const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
export const HIJRI = ['Muharram', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jamadilawal', 'Jamadilakhir', 'Rejab', 'Syaaban', 'Ramadan', 'Syawal', 'Zulkaedah', 'Zulhijjah'];

export const isoAdd = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const isoDiff = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
export const isoDow = (iso) => new Date(iso + 'T00:00:00Z').getUTCDay();
export const tarikh = (iso, hari = true) => { const [y, m, d] = iso.split('-').map(Number); return `${hari ? HARI[isoDow(iso)] + ', ' : ''}${d} ${BULAN[m - 1]} ${y}`; };
export const hijriTeks = (h) => { if (!h) return ''; const [y, m, d] = h.split('-').map(Number); return `${d} ${HIJRI[m - 1]} ${y}H`; };

export function jam(min) {
  if (min == null || Number.isNaN(min)) return '–';
  min = ((min % 1440) + 1440) % 1440;
  const h = Math.floor(min / 60), m = pad(min % 60);
  if (store.get('jam24', false)) return `${pad(h)}:${m}`;
  return `${h % 12 || 12}:${m} ${h < 12 ? 'pagi' : h < 19 ? 'petang' : 'malam'}`;
}
export function baki(sec) {
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  if (h) return m ? `${h} jam ${m} minit` : `${h} jam`;
  if (m >= 10) return `${m} minit`;
  return m ? `${m} minit ${s} saat` : `${s} saat`;
}

let tt;
export function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('on');
  clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 3200);
}

export function sheet(title, html, bind) {
  const d = $('#sheet');
  d.innerHTML = `<div class="sheet-head"><h2>${esc(title)}</h2><button class="icon-btn" data-close aria-label="Tutup">${icon('x')}</button></div><div class="sheet-body">${html}</div>`;
  $('[data-close]', d).onclick = () => d.close();
  d.onclick = (e) => { if (e.target === d) d.close(); };
  if (!d.open) d.showModal();
  bind?.(d);
  return d;
}

export async function kongsi(text, title = 'Muslim Tool') {
  if (window.MTNative?.kongsi) { window.MTNative.kongsi(text); return; }
  if (navigator.share) { try { await navigator.share({ title, text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  if (await salin(text)) toast('Teks disalin'); else toast('Peranti ini tidak membenarkan salinan');
}

/* Salin teks; cara lama digunakan jika pelayar menyekat papan klip moden */
export async function salin(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* cuba cara lama */ }
  const fokus = document.activeElement, t = document.createElement('textarea'); t.value = text; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px';
  document.body.append(t); t.select(); t.setSelectionRange(0, text.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* tidak disokong */ }
  t.remove(); fokus?.focus?.({ preventScroll: true }); return ok;
}

export async function simpanFail(name, type, data) {
  const blob = new Blob([data], { type });
  if (window.MTNative?.saveFile && typeof data === 'string') { window.MTNative.saveFile(name, type, data); return; }
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios && navigator.canShare) {
    const f = new File([blob], name, { type });
    if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}

/* Storan fail besar (PDF mushaf) */
const idb = () => new Promise((ok, no) => { const r = indexedDB.open('muslimtool', 1); r.onupgradeneeded = () => r.result.createObjectStore('fail'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (mode, fn) => { const db = await idb(); return new Promise((ok, no) => { const t = db.transaction('fail', mode); const q = fn(t.objectStore('fail')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); };
export const fail = { get: (k) => tx('readonly', (s) => s.get(k)), set: (k, v) => tx('readwrite', (s) => s.put(v, k)), del: (k) => tx('readwrite', (s) => s.delete(k)) };
