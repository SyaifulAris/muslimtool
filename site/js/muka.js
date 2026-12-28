/* Bahagian muka depan: jam sebenar, gambar mengikut waktu, pintasan, ayat dan hadis pilihan */
import { $, $$, esc, icon, store, sheet, toast, kongsi, salin, jam, pad, isoDiff } from './util.js';
import * as W from './waktu.js';

const CW = 'https://commons.wikimedia.org/wiki/File:';
/* [tempat, kedudukan fokus, jurugambar, lesen, halaman asal] */
export const GAMBAR = {
  subuh: ['Masjid Bandaraya Kota Kinabalu', '66%', 'CEphoto, Uwe Aranas', 'CC BY-SA 4.0', 'KotaKinabalu_Sabah_CityMosque-00.jpg'],
  syuruk: ['Masjid Putra, Putrajaya', '58%', 'Azuladnan', 'CC BY-SA 4.0', 'Putra_Mosque_being_reflected_in_the_lake.jpg'],
  zohor: ['Masjid Bandaraya Kota Kinabalu', '30%', 'CEphoto, Uwe Aranas', 'CC BY-SA 3.0', 'KotaKinabalu_Sabah_CityMosque-08.jpg'],
  asar: ['Masjid Sultan Salahuddin Abdul Aziz Shah, Shah Alam', '66%', 'Algazel', 'CC BY-SA 3.0', 'SA-masjid-sultan-salahuddin-tasik-2.jpg'],
  maghrib: ['Masjid Selat Melaka', '56%', 'Azri Suratmin', 'CC BY-SA 4.0', 'Malacca_Straits_Mosque_during_sunset.jpg'],
  isyak: ['Masjid Sultan Salahuddin Abdul Aziz Shah, Shah Alam', '50%', 'Ezry Abdul Rahman', 'CC BY 2.0', 'Shah_Alam_Blue_mosque_at_night.jpg'],
  quran: ['Mushaf zaman Mamluk, sekitar 1380', '50%', 'Mustafa-trit20', 'CC BY-SA 4.0', 'Mamluk_era_Quran,_circa_1380,_open_to_sura_16.jpg'],
  hadis: ['Kubah Hijau, Masjid Nabawi', '50%', 'TheHadiRahim', 'CC0', "Medium_shot_of_the_Green_Dome_at_The_Prophet's_Mosque_(Al_Masjid-e-Nabawi).jpg"],
};
export const kredit = () => `<ul style="padding-left:20px">${Object.entries(GAMBAR).map(([, g]) => `<li style="margin:6px 0"><a href="${CW}${encodeURIComponent(g[4])}" target="_blank" rel="noopener">${esc(g[0])}</a>, oleh ${esc(g[2])} (${g[3]})</li>`).join('')}</ul><p class="mut sm">Gambar dipotong dan dikecilkan. Gambar berlesen CC BY-SA kekal di bawah lesen yang sama.</p>`;

const LANGIT = {'subuh': '#6d93c0', 'syuruk': '#86a0c8', 'zohor': '#4f79aa', 'asar': '#6789af', 'maghrib': '#8c7e9d', 'isyak': '#363d81'};
const bahagianHari = (s) => (s.sec / 60 < (s.hari.waktu.subuh ?? 0) ? 'isyak' : s.sekarang);
const duo = (n, c = '') => `<svg class="duo ${c}" aria-hidden="true"><use href="icons/sprite.svg#d-${n}"/></svg>`;
export { duo };

/* ---------- Jam ---------- */
const jamTeks = (sec) => { const h = Math.floor(sec / 3600), m = pad(Math.floor(sec / 60) % 60); return store.get('jam24', false) ? [`${pad(h)}:${m}`, ''] : [`${h % 12 || 12}:${m}`, jam(sec / 60 | 0).split(' ')[1]]; };
function jamAnalog() {
  const t = Array.from({ length: 12 }, (_, i) => `<line x1="100" x2="100" y1="10" y2="${i % 3 ? 17 : 24}" transform="rotate(${i * 30} 100 100)" stroke="#fff" stroke-width="${i % 3 ? 2 : 4}" stroke-linecap="round"/>`).join('');
  return `<svg class="analog" viewBox="0 0 200 200"><circle cx="100" cy="100" r="97" fill="#04142a" fill-opacity=".42" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>${t}<g stroke="#fff" stroke-linecap="round"><line data-j x1="100" y1="108" x2="100" y2="54" stroke-width="7"/><line data-m x1="100" y1="110" x2="100" y2="30" stroke-width="4.5"/></g><line data-s x1="100" y1="118" x2="100" y2="24" stroke="#ffd36b" stroke-width="2" stroke-linecap="round"/><circle cx="100" cy="100" r="5" fill="#ffd36b"/></svg>`;
}
export function detik(root, sec) {
  const a = $('.analog', root);
  if (a) { const r = (s, d) => $(s, a).setAttribute('transform', `rotate(${d} 100 100)`); r('[data-j]', sec / 120); r('[data-m]', (sec % 3600) / 10); r('[data-s]', (sec % 60) * 6); return; }
  const [t, w] = jamTeks(sec), j = $('#jam', root); if (!j) return;
  if (j.firstChild.textContent !== t) j.firstChild.textContent = t;
  $('#saat', root).textContent = pad(sec % 60); $('#wkt', root).textContent = w;
}

/* ---------- Muka depan atas ---------- */
export function atas(s, l, z, tarikhTeks, hijri, notifOn) {
  const g = bahagianHari(s), [tempat, fokus] = GAMBAR[g], w = s.hari.waktu, analog = store.get('jamAnalog', false), now = s.sec / 60;
  return `<div class="hero" style="--l:${LANGIT[g]}"><img src="img/${g}.webp" alt="${esc(tempat)}" style="object-position:${fokus} 50%" fetchpriority="high"><div class="hero-in">
  <div class="sky-top"><button class="sky-loc" data-loc>${icon(l.auto ? 'gps' : 'pin')}<span>${esc(l.nama || z?.daerah)}<small class="sm">${z ? `${z.kod}, ${esc(z.negeri)}` : esc(s.hari.sumber)}</small></span></button>
  <button class="icon-btn" data-notif aria-label="Peringatan waktu solat">${icon(notifOn ? 'bell' : 'bell-off')}</button></div>
  <button class="jam" data-jam aria-label="Tukar jam digital atau analog">${analog ? jamAnalog() : `<span id="jam"><span></span></span><span class="jam-k"><span id="saat"></span><span id="wkt"></span></span>`}</button>
  <p class="hero-tr"><b>${tarikhTeks}</b><br>${hijri}</p>
  <div class="hero-bwh"><div class="nx">${duo(s.next)}<div class="g"><p><span class="sky-next">${W.NAMA[s.next]}</span>${s.nextIso !== s.iso ? ' esok' : ''} <b>${jam(s.nextMin)}</b></p><p class="sm"><span id="baki"></span> lagi</p></div></div>
  <div class="lima">${W.FARDU.map((k) => `<div class="${k === s.next ? 'nxt' : w[k] <= now ? 'lalu' : ''}">${duo(k)}<span>${W.NAMA[k]}</span><b>${jam(w[k]).split(' ')[0]}</b></div>`).join('')}</div></div>
</div></div>`;
}

const PINTASAN = [['kiblat', 'kiblat', 'Kiblat', '#0b6e79'], ['quran', 'quran', 'Al-Quran', '#1f7a4d'], ['zikir/kaunter', 'tasbih', 'Tasbih', '#6b4bb0'], ['zikir/doa', 'doa', 'Doa', '#b23a62'], ['lagi/kalendar', 'kalendar', 'Kalendar', '#2b62b5'], ['lagi/rekod', 'rekod', 'Rekod', '#b4551a'], ['lagi/zakat', 'zakat', 'Zakat', '#8a6a10'], ['lagi/pdf', 'mushaf', 'Mushaf', '#3d5561']];
export const pintasan = () => `<nav class="pintas" aria-label="Pintasan">${PINTASAN.map(([h, i, t, c]) => `<a href="#${h}"><i style="background:${c}">${duo(i)}</i>${t}</a>`).join('')}</nav>`;

/* ---------- Ayat dan hadis pilihan ---------- */
let D, geser = { ayat: 0, hadis: 0 };
export async function dalil(el, iso) {
  try { D ??= await (await fetch('data/pilihan.json')).json(); } catch { el.innerHTML = ''; return; }
  if (!el.isConnected) return;
  const j = store.get('dalil', 'ayat'), L = D.filter((x) => x.j === j), pin = store.get('dalilPin', {})[j], hari = isoDiff('2026-01-01', iso);
  const idx = pin != null && !geser[j] ? Math.max(0, L.findIndex((x) => x.t === pin)) : (((hari * 7 + geser[j]) % L.length) + L.length) % L.length;
  const x = L[idx], [tempat, fokus] = GAMBAR[j === 'ayat' ? 'quran' : 'hadis'], dipin = pin === x.t;
  const ar = j === 'ayat' ? x.ar.map(([t, n]) => `${t} <span class="mark">\u06DD${String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])}</span>`).join(' ') : esc(x.ar);
  el.innerHTML = `<div class="dl-img"><img src="img/${j === 'ayat' ? 'quran' : 'hadis'}.webp" alt="${esc(tempat)}" style="object-position:${fokus} 50%" loading="lazy"><h2>${esc(x.t)}</h2></div>
  <div class="dl-isi"><div class="seg">${[['ayat', 'Ayat al-Quran'], ['hadis', 'Hadis']].map(([k, t]) => `<button data-j="${k}" aria-pressed="${k === j}">${t}</button>`).join('')}</div>
  <p class="ar" lang="ar">${ar}</p><p class="dl-ms">${esc(x.ms)}</p><p class="mut sm">${j === 'ayat' ? `<a href="#quran/${x.r[0]}/${x.r[1]}">${esc(x.s)}</a>` : esc(x.s)}${x.p ? `, daripada ${esc(x.p)}` : '. Terjemahan Basmeih, QuranEnc.com'}</p>${j === 'hadis' ? '<p class="mut sm">Terjemahan hadis menunggu semakan ustaz.</p>' : ''}
  <div class="dl-act"><button class="btn alt" data-acak>Tukar</button><button class="btn alt" data-pilih>Pilih</button><span class="g"></span>${j === 'ayat' ? `<button class="icon-btn" data-main aria-label="Dengar ayat">${icon('play')}</button>` : ''}<button class="icon-btn" data-salin aria-label="Salin teks dan terjemahan">${icon('i-salin')}</button><button class="icon-btn ${dipin ? 'on' : ''}" data-pin aria-pressed="${dipin}" aria-label="Kekalkan di muka depan">${icon('i-pin')}</button><button class="icon-btn" data-kongsi aria-label="Kongsi">${icon('share')}</button></div></div>`;
  const semula = () => dalil(el, iso), setPin = (v) => { store.set('dalilPin', { ...store.get('dalilPin', {}), [j]: v }); geser[j] = v == null ? geser[j] : 0; };
  $$('[data-j]', el).forEach((b) => { b.onclick = () => { store.set('dalil', b.dataset.j); semula(); }; });
  $('[data-acak]', el).onclick = () => { geser[j] = idx - hari * 7 + 1 || 1; semula(); };
  $('[data-pin]', el).onclick = () => { if (dipin) { geser[j] = 0; setPin(null); toast('Kembali bertukar setiap hari'); } else { setPin(x.t); toast('Dikekalkan di muka depan'); } semula(); };
  const teks = `${j === 'ayat' ? x.ar.map((a) => a[0]).join(' ') : x.ar}\n\n${x.ms}\n\n${j === 'ayat' ? `(Surah ${x.s}, terjemahan Basmeih, QuranEnc.com)` : `(${x.s}. Terjemahan menunggu semakan ustaz)`}`;
  $('[data-kongsi]', el).onclick = () => kongsi(teks);
  $('[data-salin]', el).onclick = async (e) => {
    const c = e.currentTarget; if (!(await salin(teks))) { toast('Peranti ini tidak membenarkan salinan'); return; }
    toast(j === 'ayat' ? 'Ayat dan terjemahan disalin' : 'Hadis dan terjemahan disalin'); c.innerHTML = icon('check'); c.classList.add('on');
    setTimeout(() => { c.innerHTML = icon('i-salin'); c.classList.remove('on'); }, 1800);
  };
  $('[data-pilih]', el).onclick = () => sheet(j === 'ayat' ? 'Pilih ayat' : 'Pilih hadis', `<p class="mut" style="margin-bottom:8px">Pilihan anda kekal di muka depan sehingga ditukar.</p>${pin != null ? `<button class="row" data-auto>${icon('reset')}<span class="g"><b>Tukar setiap hari</b></span></button>` : ''}${L.map((y, i) => `<button class="row" data-i="${i}"><span class="g"><b>${esc(y.t)}</b><small>${esc(y.s)}</small></span>${y.t === pin ? icon('check') : ''}</button>`).join('')}`, (d) => {
    $$('[data-i]', d).forEach((b) => { b.onclick = () => { setPin(L[b.dataset.i].t); d.close(); semula(); }; });
    const a = $('[data-auto]', d); if (a) a.onclick = () => { geser[j] = 0; setPin(null); d.close(); semula(); };
  });
  const m = $('[data-main]', el); if (m) m.onclick = async () => (await import('./quran.js')).main(x.r[0], x.r[1]);
}
