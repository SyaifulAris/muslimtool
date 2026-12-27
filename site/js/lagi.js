import { $, $$, esc, icon, store, toast, tarikh, hijriTeks, isoAdd, isoDiff, isoDow, BULAN, pad, simpanFail } from './util.js';
import * as W from './waktu.js';
import { jadual, tetapanNotif, pilihLokasi, eksportKalendar } from './solat.js';
import { kredit } from './muka.js';
import { pdf, QARI } from './quran.js';

const kepala = (t, b = '#lagi') => `<div class="head"><a class="icon-btn" href="${b}" aria-label="Kembali">${icon('left')}</a><h1>${t}</h1></div>`;
const iOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const dipasang = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone || !!window.MTNative;

export function menu(root) {
  const r = (h, i, t, s) => `<a class="row" href="#lagi/${h}">${icon(i)}<span class="g"><b>${t}</b><small>${s}</small></span>${icon('right')}</a>`;
  root.innerHTML = `<div class="wrap"><div class="head"><h1>Lagi</h1></div>
  ${r('kalendar', 'cal', 'Kalendar Hijrah', 'Tarikh penting dan hari puasa sunat')}${r('jadual', 'table', 'Jadual sebulan', 'Semua waktu solat dalam satu jadual')}${r('rekod', 'list', 'Rekod solat', 'Tandakan solat harian dan kira qada')}${r('zakat', 'coins', 'Kalkulator zakat', 'Simpanan, emas dan pendapatan')}${r('pdf', 'file', 'Mushaf PDF', 'Baca mushaf daripada fail anda sendiri')}
  <div class="gap">${dipasang() ? '' : r('pasang', 'phone', 'Pasang aplikasi', 'iPhone, Android dan Windows')}${r('tetapan', 'gear', 'Tetapan', 'Lokasi, peringatan, paparan dan sandaran')}${r('tentang', 'info', 'Tentang', 'Sumber data dan privasi')}</div></div>`;
}

/* ---------- Kalendar Hijrah ---------- */
const HARI_PENTING = { '01-01': 'Awal Muharram', '01-09': 'Tasua (puasa sunat)', '01-10': 'Asyura (puasa sunat)', '03-12': 'Maulidur Rasul', '07-27': 'Israk dan Mikraj', '08-15': 'Nisfu Syaaban', '09-01': 'Awal Ramadan', '09-17': 'Nuzul al-Quran', '10-01': 'Aidilfitri', '12-09': 'Hari Arafah (puasa sunat)', '12-10': 'Aidiladha' };
const peristiwa = (h) => HARI_PENTING[h.slice(5)];
function puasa(h, dow) {
  const [, m, d] = h.split('-').map(Number);
  if (m === 9) return 'Ramadan'; if ((m === 10 && d === 1) || (m === 12 && d >= 10 && d <= 13)) return '';
  if ((m === 1 && (d === 9 || d === 10)) || (m === 12 && d === 9)) return 'sunat';
  if (d >= 13 && d <= 15) return 'putih'; if (dow === 1 || dow === 4) return 'sunat'; return '';
}
let bl, pilihan;
export async function kalendar(root) {
  root.innerHTML = `<div class="wrap">${kepala('Kalendar Hijrah')}</div>`;
  const J = await W.takwim(); if (!root.isConnected || location.hash !== '#lagi/kalendar') return;
  const now = W.kini().iso; bl ??= now.slice(0, 7); pilihan ??= now;
  const hij = (iso) => J.days[isoDiff(J.from, iso)]?.[0] || '';
  const [y, m] = bl.split('-').map(Number), n = new Date(y, m, 0).getDate(), off = isoDow(`${bl}-01`);
  const sel = Array.from({ length: n }, (_, i) => { const iso = `${bl}-${pad(i + 1)}`, h = hij(iso), ps = h && puasa(h, isoDow(iso)), ev = h && peristiwa(h); return `<button class="c ${iso === now ? 'now' : ''} ${ev ? 'ev' : ''} ${ps ? 'ps' : ''}" data-i="${iso}" aria-label="${tarikh(iso)}, ${hijriTeks(h)}${ev ? ', ' + ev : ''}">${i + 1}<small>${h ? +h.slice(-2) : ''}</small></button>`; }).join('');
  const akan = []; for (let i = isoDiff(J.from, now); i < J.days.length && akan.length < 9; i++) if (i >= 0 && peristiwa(J.days[i][0])) akan.push([isoAdd(J.from, i), J.days[i][0]]);
  const h1 = hij(`${bl}-01`), h2 = hij(`${bl}-${n}`), nm = (h) => hijriTeks(h).replace(/^\d+ /, '');
  const hp = hij(pilihan), pp = hp && puasa(hp, isoDow(pilihan));
  root.innerHTML = `<div class="wrap">${kepala('Kalendar Hijrah')}
  <div class="datebar"><button class="icon-btn" data-b="-1" aria-label="Bulan sebelumnya">${icon('left')}</button><span class="g">${BULAN[m - 1]} ${y}<small>${h1 ? nm(h1) + (h2.slice(0, 7) !== h1.slice(0, 7) ? ' hingga ' + nm(h2) : '') : 'Takwim belum tersedia'}</small></span><button class="icon-btn" data-b="1" aria-label="Bulan berikutnya">${icon('right')}</button></div>
  <div class="cal">${['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'].map((d) => `<span class="d">${d}</span>`).join('')}${'<span></span>'.repeat(off)}${sel}</div>
  <p class="note" style="margin-top:14px"><b>${tarikh(pilihan)}</b><br>${hp ? hijriTeks(hp) : 'Tarikh hijrah belum tersedia'}${hp && peristiwa(hp) ? `. ${peristiwa(hp)}` : ''}${pp === 'putih' ? '. Hari putih, disunatkan puasa' : pp === 'sunat' && !peristiwa(hp) ? '. Puasa sunat Isnin dan Khamis' : ''}</p>
  <p class="mut sm" style="margin-top:8px">Latar kelabu: hari puasa. Garis bawah: tarikh penting.</p>
  <section><h2>Akan datang</h2>${akan.map(([iso, h]) => { const d = isoDiff(now, iso); return `<div class="row"><span class="g"><b>${peristiwa(h)}</b><small>${tarikh(iso)}, ${hijriTeks(h)}</small></span><span class="num">${d ? `${d} hari` : 'Hari ini'}</span></div>`; }).join('')}</section>
  <p class="mut sm gap">Berdasarkan takwim JAKIM. Tarikh Ramadan, Syawal dan Zulhijjah tertakluk kepada pengumuman Penyimpan Mohor Besar Raja-Raja.</p></div>`;
  $$('[data-b]', root).forEach((b) => { b.onclick = () => { bl = new Date(Date.UTC(y, m - 1 + +b.dataset.b, 1)).toISOString().slice(0, 7); kalendar(root); }; });
  $$('[data-i]', root).forEach((b) => { b.onclick = () => { pilihan = b.dataset.i; const s = scrollY; kalendar(root).then(() => scrollTo(0, s)); }; });
}

/* ---------- Rekod solat ---------- */
let rh;
export function rekod(root) {
  const now = W.kini().iso; rh ??= now; if (rh > now) rh = now;
  const R = store.get('rekod', {}), Q = store.get('qada', {}), v = R[rh] || [];
  let siri = 0; for (let d = (R[now] || []).length === 5 ? now : isoAdd(now, -1); (R[d] || []).length === 5; d = isoAdd(d, -1)) siri++;
  const heat = Array.from({ length: 30 }, (_, i) => { const d = isoAdd(now, i - 29), n = (R[d] || []).length; return `<span style="--v:${n}" title="${tarikh(d, false)}: ${n}/5"></span>`; }).join('');
  const jum = Array.from({ length: 30 }, (_, i) => (R[isoAdd(now, -i)] || []).length).reduce((a, b) => a + b, 0);
  root.innerHTML = `<div class="wrap">${kepala('Rekod solat')}
  <div class="datebar"><button class="icon-btn" data-d="-1" aria-label="Hari sebelumnya">${icon('left')}</button><span class="g">${rh === now ? 'Hari ini' : tarikh(rh)}</span><button class="icon-btn" data-d="1" aria-label="Hari berikutnya" ${rh === now ? 'disabled style="opacity:.3"' : ''}>${icon('right')}</button></div>
  <div class="five">${W.FARDU.map((k) => `<button data-k="${k}" aria-pressed="${v.includes(k)}">${icon('check')}${W.NAMA[k]}</button>`).join('')}</div>
  <section><h2>30 hari terakhir</h2><div class="heat" role="img" aria-label="${jum} daripada 150 solat ditandakan dalam 30 hari">${heat}</div><p style="margin-top:12px">${jum} daripada 150 solat ditandakan. ${siri ? `Lengkap ${siri} hari berturut-turut.` : ''}</p></section>
  <section><h2>Solat qada</h2><p class="mut sm">Catat baki solat yang perlu diganti.</p>${W.FARDU.map((k) => `<div class="row"><span class="g">${W.NAMA[k]}</span><span class="step"><button class="icon-btn" data-q="${k}" data-n="-1" aria-label="Kurangkan qada ${W.NAMA[k]}">${icon('minus')}</button><b>${Q[k] || 0}</b><button class="icon-btn" data-q="${k}" data-n="1" aria-label="Tambah qada ${W.NAMA[k]}">${icon('plus')}</button></span></div>`).join('')}</section>
  <p class="mut sm gap">Rekod disimpan pada peranti ini sahaja.</p></div>`;
  const lagi = () => { const s = scrollY; rekod(root); scrollTo(0, s); };
  $$('[data-d]', root).forEach((b) => { b.onclick = () => { rh = isoAdd(rh, +b.dataset.d); lagi(); }; });
  $$('[data-k]', root).forEach((b) => { b.onclick = () => { const k = b.dataset.k; R[rh] = v.includes(k) ? v.filter((x) => x !== k) : [...v, k]; if (!R[rh].length) delete R[rh]; store.set('rekod', R); navigator.vibrate?.(12); lagi(); }; });
  $$('[data-q]', root).forEach((b) => { b.onclick = () => { Q[b.dataset.q] = Math.max(0, (Q[b.dataset.q] || 0) + +b.dataset.n); store.set('qada', Q); lagi(); }; });
}

/* ---------- Zakat ---------- */
export function kiraZakat({ emasHarga, simpanan, emasGram, emasPakai, uruf, pendapatan, tolak }) {
  const nisab = 85 * emasHarga, z = { nisab };
  z.simpanan = nisab && simpanan >= nisab ? simpanan * 0.025 : 0;
  z.emas = emasGram >= 85 ? emasGram * emasHarga * 0.025 : 0;
  z.pakai = uruf && emasPakai > uruf ? (emasPakai - uruf) * emasHarga * 0.025 : 0;
  const bersih = Math.max(0, pendapatan * 12 - tolak); z.pendapatan = nisab && bersih >= nisab ? bersih * 0.025 : 0;
  z.jumlah = z.simpanan + z.emas + z.pakai + z.pendapatan; return z;
}
export function zakat(root) {
  const S = store.get('zakat', {}), F = [['emasHarga', 'Harga emas semasa (RM segram)', 'Lihat harga emas 999 terkini di laman pusat zakat negeri anda. Ia menentukan nisab.'], ['simpanan', 'Simpanan (RM)', 'Baki terendah dalam tempoh setahun hijrah'], ['emasGram', 'Emas yang disimpan (gram)', 'Tidak dipakai'], ['emasPakai', 'Emas yang dipakai (gram)', ''], ['uruf', 'Uruf emas negeri anda (gram)', 'Kadar ini berbeza mengikut negeri. Isi jika ada emas yang dipakai.'], ['pendapatan', 'Pendapatan kasar sebulan (RM)', ''], ['tolak', 'Tolakan setahun yang dibenarkan (RM)', 'Mengikut kaedah had kifayah negeri anda, atau biarkan kosong']];
  root.innerHTML = `<div class="wrap">${kepala('Kalkulator zakat')}<div class="stack">${F.map(([k, t, n]) => `<label class="fld"><span>${t}</span><input class="inp num" type="number" inputmode="decimal" min="0" step="any" data-k="${k}" value="${S[k] || ''}">${n ? `<small class="mut">${n}</small>` : ''}</label>`).join('')}</div>
  <section id="zr" aria-live="polite"></section><p class="mut sm gap">Kiraan 2.5% ini ialah panduan. Nisab, uruf dan had kifayah ditetapkan oleh pihak berkuasa agama negeri, jadi sahkan dengan pusat zakat negeri sebelum membayar.</p></div>`;
  const rm = (x) => `RM ${x.toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const kemas = () => {
    const v = Object.fromEntries(F.map(([k]) => [k, Math.max(0, +$(`[data-k=${k}]`, root).value || 0)])); store.set('zakat', v); const z = kiraZakat(v), R = $('#zr', root);
    if (!v.emasHarga) { R.innerHTML = '<p class="note">Isi harga emas segram untuk mengira nisab.</p>'; return; }
    const b = (t, x, n) => `<div class="row"><span class="g"><b>${t}</b>${n ? `<small>${n}</small>` : ''}</span><span class="num">${rm(x)}</span></div>`;
    R.innerHTML = `<h2>Jumlah zakat setahun</h2><p class="tot">${rm(z.jumlah)}</p>${z.pendapatan ? `<p class="mut">Zakat pendapatan bersamaan ${rm(z.pendapatan / 12)} sebulan</p>` : ''}${b('Nisab', z.nisab, '85 gram emas')}${b('Simpanan', z.simpanan, v.simpanan && !z.simpanan ? 'Belum cukup nisab' : '')}${b('Emas disimpan', z.emas, v.emasGram && !z.emas ? 'Belum cukup 85 gram' : '')}${b('Emas dipakai', z.pakai, v.emasPakai && !v.uruf ? 'Isi uruf negeri untuk mengira' : v.emasPakai && !z.pakai ? 'Tidak melebihi uruf' : '')}${b('Pendapatan', z.pendapatan, v.pendapatan && !z.pendapatan ? 'Belum cukup nisab' : '')}`;
  };
  $$('input', root).forEach((x) => { x.oninput = kemas; }); kemas();
}

/* ---------- Pasang, tetapan, tentang ---------- */
export function pasang(root) {
  const L = { ios: ['iPhone dan iPad', ['Buka halaman ini dalam <b>Safari</b>.', 'Tekan butang <b>Kongsi</b> (kotak dengan anak panah ke atas).', 'Pilih <b>Add to Home Screen</b>, kemudian <b>Add</b>.']], and: ['Android', ['Buka halaman ini dalam <b>Chrome</b>.', 'Tekan menu <b>⋮</b>, kemudian <b>Install app</b> atau <b>Add to Home screen</b>.']], win: ['Windows', ['Buka halaman ini dalam <b>Edge</b> atau <b>Chrome</b>.', 'Tekan ikon pasang di hujung kanan bar alamat, kemudian <b>Install</b>.', 'Aplikasi muncul dalam menu Start.']] };
  const urut = iOS() ? ['ios', 'and', 'win'] : /Android/.test(navigator.userAgent) ? ['and', 'ios', 'win'] : ['win', 'ios', 'and'];
  root.innerHTML = `<div class="wrap">${kepala('Pasang aplikasi')}${window.__pasang ? `<button class="btn wide" data-p>${icon('down')}Pasang sekarang</button>` : ''}
  ${urut.map((k) => `<section><h2>${L[k][0]}</h2><ol style="padding-left:22px">${L[k][1].map((x) => `<li style="margin:6px 0">${x}</li>`).join('')}</ol>${k === 'and' ? `<p class="note" style="margin-top:12px">Mahu peringatan solat yang berbunyi sendiri dan widget skrin utama? Pasang versi APK.<br><a class="btn" style="margin-top:12px" href="https://github.com/SyaifulAris/muslimtool/releases/latest/download/MuslimTool.apk">${icon('down')}Muat turun APK</a></p><p class="mut sm" style="margin-top:8px">Android akan meminta kebenaran memasang daripada pelayar. Ini biasa bagi aplikasi di luar Play Store.</p>` : ''}</section>`).join('')}</div>`;
  const b = $('[data-p]', root); if (b) b.onclick = async () => { window.__pasang.prompt(); const r = await window.__pasang.userChoice; if (r.outcome === 'accepted') { window.__pasang = null; toast('Aplikasi dipasang'); location.hash = '#solat'; } };
}
export function tetapan(root) {
  const l = W.lokasi(), z = l.mod === 'zon' && W.zonInfo(l.zon), tema = store.get('tema', 'auto');
  root.innerHTML = `<div class="wrap">${kepala('Tetapan')}
  <button class="row" data-lok>${icon('pin')}<span class="g"><b>Lokasi</b><small>${esc(l.nama)}${z ? `, ${z.kod}` : ''}</small></span>${icon('right')}</button>
  <button class="row" data-not>${icon('bell')}<span class="g"><b>Peringatan waktu solat</b><small>${store.get('notif', {}).on ? 'Hidup' : 'Mati'}</small></span>${icon('right')}</button>
  <button class="row" data-ics>${icon('cal')}<span class="g"><b>Masukkan ke kalendar telefon</b></span>${icon('right')}</button>
  ${l.mod === 'dunia' ? `<section><h2>Kaedah kiraan luar negara</h2><div class="stack"><select class="inp" id="t-k" aria-label="Kaedah kiraan">${Object.entries(W.KAEDAH).map(([k, t]) => `<option value="${k}" ${W.kaedahUntuk(l) === k ? 'selected' : ''}>${t}</option>`).join('')}</select><label class="row"><span class="g">Asar mazhab Hanafi</span><input class="sw" type="checkbox" role="switch" id="t-h" ${W.hanafiUntuk(l) ? 'checked' : ''}></label></div></section>` : ''}
  <section><h2>Paparan</h2><div class="seg">${[['auto', 'Ikut peranti'], ['cerah', 'Cerah'], ['gelap', 'Gelap']].map(([k, t]) => `<button data-t="${k}" aria-pressed="${tema === k}">${t}</button>`).join('')}</div>
  <label class="row"><span class="g">Format 24 jam</span><input class="sw" type="checkbox" role="switch" id="t-24" ${store.get('jam24', false) ? 'checked' : ''}></label>
  <label class="row"><span class="g">Qari</span><select class="inp" style="width:auto" id="t-q">${Object.entries(QARI).map(([k, n]) => `<option value="${k}" ${store.get('qari', 'Alafasy_128kbps') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></section>
  <section><h2>Sandaran</h2><p class="mut sm">Simpan penanda, rekod solat, qada dan tetapan ke dalam satu fail, atau pulihkan pada peranti lain. Fail PDF tidak disertakan.</p><div style="display:flex;gap:10px;margin-top:12px"><button class="btn alt" data-eks>Simpan sandaran</button><label class="btn alt">Pulihkan<input type="file" accept=".json,application/json" hidden id="t-im"></label></div></section></div>`;
  const semula = () => tetapan(root);
  $('[data-lok]', root).onclick = () => pilihLokasi(semula); $('[data-not]', root).onclick = () => tetapanNotif(semula); $('[data-ics]', root).onclick = eksportKalendar;
  $$('[data-t]', root).forEach((b) => { b.onclick = () => { store.set('tema', b.dataset.t); if (b.dataset.t === 'auto') delete document.documentElement.dataset.tema; else document.documentElement.dataset.tema = b.dataset.t; semula(); }; });
  $('#t-24', root).onchange = (e) => store.set('jam24', e.target.checked); $('#t-q', root).onchange = (e) => store.set('qari', e.target.value);
  const k = $('#t-k', root); if (k) { k.onchange = () => W.setLokasi({ ...W.lokasi(), kaedah: k.value }); $('#t-h', root).onchange = (e) => W.setLokasi({ ...W.lokasi(), hanafi: e.target.checked }); }
  const KUNCI = ['lokasi', 'notif', 'jam24', 'qari', 'qsaiz', 'qmod', 'penanda', 'baca', 'rekod', 'qada', 'tasbih', 'tasbihHari', 'zakat', 'tema', 'dalil', 'dalilPin', 'jamAnalog'];
  $('[data-eks]', root).onclick = () => simpanFail(`muslim-tool-${W.kini().iso}.json`, 'application/json', JSON.stringify({ app: 'muslimtool', v: 1, data: Object.fromEntries(KUNCI.map((x) => [x, store.get(x)]).filter((x) => x[1] != null)) }, null, 1));
  $('#t-im', root).onchange = async (e) => { try { const j = JSON.parse(await e.target.files[0].text()); if (j.app !== 'muslimtool') throw new Error(); KUNCI.forEach((x) => { if (j.data[x] != null) store.set(x, j.data[x]); }); toast('Sandaran dipulihkan'); setTimeout(() => location.reload(), 700); } catch { toast('Fail ini bukan sandaran Muslim Tool'); } };
}
export function tentang(root) {
  const a = W.akhirJadual();
  root.innerHTML = `<div class="wrap">${kepala('Tentang')}<div class="stack"><p>Muslim Tool ialah aplikasi percuma tanpa iklan dan tanpa akaun, dibina untuk Dr Mohd Syaiful Aris.</p>
  <section><h2>Waktu solat</h2><p>Jadual rasmi JAKIM e-Solat untuk 60 zon disimpan bersama aplikasi${a ? `, hingga ${tarikh(a, false)}` : ''}, dan dikemas kini setiap bulan. Luar Malaysia, waktu dikira pada peranti mengikut kaedah rantau dan boleh berbeza sedikit daripada jadual masjid tempatan.</p></section>
  <section><h2>Al-Quran</h2><p>Teks Uthmani daripada <a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil</a> (CC BY 3.0). Terjemahan Abdullah Muhammad Basmeih daripada <a href="https://quranenc.com/en/browse/malay_basumayyah" target="_blank" rel="noopener">QuranEnc.com</a>, versi 1.0.0. Audio daripada <a href="https://everyayah.com" target="_blank" rel="noopener">EveryAyah</a>. Tiada teks yang diubah.</p></section>
  <section><h2>Privasi</h2><p>Tetapan, penanda, rekod solat dan fail PDF kekal pada peranti anda. Apabila anda mengesan lokasi, koordinat dibundarkan (lebih kurang 1 km) dan dihantar ke api.waktusolat.app untuk mencari zon. Nama bandar luar negara yang dicari dihantar ke Open-Meteo.</p></section>
  <section><h2>Gambar</h2><p>Semua gambar daripada Wikimedia Commons.</p>${kredit()}</section>
  <section><h2>Kod sumber</h2><p><a href="https://github.com/SyaifulAris/muslimtool" target="_blank" rel="noopener">github.com/SyaifulAris/muslimtool</a>. Idea asal daripada <a href="https://github.com/ihsanmyhealth-art/muslimtool" target="_blank" rel="noopener">ihsanmyhealth-art/muslimtool</a>.</p></section></div></div>`;
}
export const HALAMAN = { kalendar, jadual, rekod, zakat, pdf, pasang, tetapan, tentang };
