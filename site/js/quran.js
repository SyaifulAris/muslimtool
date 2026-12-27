import { $, $$, esc, icon, store, sheet, toast, kongsi, fail } from './util.js';

let AR, MS, SU;
const JUZ = [[1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41], [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56], [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]];
export const QARI = { Alafasy_128kbps: 'Mishary Alafasy', Husary_128kbps: 'Mahmoud al-Husary', Abdul_Basit_Murattal_64kbps: 'Abdul Basit (murattal)', Minshawy_Murattal_128kbps: 'Muhammad al-Minshawi', 'Abdurrahmaan_As-Sudais_192kbps': 'Abdurrahman as-Sudais' };
const arab = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
const mark = (n) => `<span class="mark">\u06DD${arab(n)}</span>`;

export async function muat() {
  if (!SU) [AR, MS, SU] = await Promise.all(['ar', 'ms', 'surah'].map(async (f) => { const r = await fetch(`data/quran/${f}.json`); if (!r.ok) throw new Error(f); return r.json(); }));
}
/* Teks Tanzil meletakkan basmalah pada ayat pertama; paparkannya sebagai pembuka surah */
const teks = (s, a) => { const t = AR[s - 1][a - 1]; return a === 1 && s !== 1 && s !== 9 ? t.split(' ').slice(4).join(' ') : t; };
const juz = (s, a) => { let j = 1; JUZ.forEach(([x, y], i) => { if (s > x || (s === x && a >= y)) j = i + 1; }); return j; };
const penanda = () => store.get('penanda', []);

const rosak = (root) => { root.innerHTML = `<div class="wrap"><h1>Al-Quran belum dimuat turun</h1><p style="margin:12px 0">Sambung ke internet sekali untuk memuat turun teks. Selepas itu ia boleh dibaca tanpa internet.</p><button class="btn">Cuba lagi</button></div>`; $('button', root).onclick = () => location.reload(); };

export async function senarai(root) {
  root.innerHTML = '<div class="wrap"><h1>Al-Quran</h1><p class="mut">Memuatkan…</p></div>';
  try { await muat(); } catch { rosak(root); return; }
  if (!root.isConnected || !/^#quran\/?$/.test(location.hash)) return;
  const last = store.get('baca'), tab = store.get('qtab', 'surah');
  root.innerHTML = `<div class="wrap"><div class="head"><h1>Al-Quran</h1><a class="icon-btn" href="#lagi/pdf" aria-label="Mushaf PDF">${icon('file')}</a></div>
  <input class="inp" type="search" id="qq" aria-label="Cari dalam al-Quran" placeholder="Cari surah, maksud atau ayat (2:255)" autocomplete="off">
  <div id="qc">${last ? `<a class="row" href="#quran/${last[0]}/${last[1]}" style="margin-top:8px">${icon('book')}<span class="g"><b>Sambung bacaan</b><small>${esc(SU[last[0] - 1][0])}, ayat ${last[1]}</small></span>${icon('right')}</a>` : ''}
  <div class="seg" style="margin:14px 0 6px">${[['surah', 'Surah'], ['juz', 'Juzuk'], ['tanda', 'Penanda']].map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')}</div><div id="ql"></div></div>
  <div id="qr"></div>
  <p class="mut sm gap">Teks: Tanzil (Uthmani). Terjemahan: Abdullah Muhammad Basmeih, QuranEnc.com v1.0.0.</p></div>`;
  const list = (k) => {
    $$('[data-t]', root).forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === k)); store.set('qtab', k);
    const L = $('#ql', root);
    if (k === 'surah') L.innerHTML = SU.map((s, i) => baris(i)).join('');
    if (k === 'juz') L.innerHTML = JUZ.map(([s, a], i) => `<a class="sura" href="#quran/${s}/${a}"><i>${i + 1}</i><span class="g"><b>Juzuk ${i + 1}</b><small>${esc(SU[s - 1][0])}, ayat ${a}</small></span></a>`).join('');
    if (k === 'tanda') { const P = penanda(); L.innerHTML = P.length ? P.map(([s, a]) => `<a class="sura" href="#quran/${s}/${a}"><span class="g"><b>${esc(SU[s - 1][0])} ${s}:${a}</b><small>${esc(MS[s - 1][a - 1].slice(0, 90))}…</small></span></a>`).join('') : '<p class="mut" style="padding:20px 0">Belum ada penanda. Tekan ikon penanda pada mana-mana ayat untuk menyimpannya di sini.</p>'; }
  };
  list(tab); $$('[data-t]', root).forEach((b) => { b.onclick = () => list(b.dataset.t); });
  let tm; $('#qq', root).oninput = (e) => { clearTimeout(tm); tm = setTimeout(() => { const v = e.target.value.trim(); $('#qc', root).hidden = v.length > 1; $('#qr', root).innerHTML = v.length > 1 ? cari(v) : ''; }, 220); };
}
const baris = (i) => { const s = SU[i]; return `<a class="sura" href="#quran/${i + 1}"><i>${i + 1}</i><span class="g"><b>${esc(s[0])}</b><small>${esc(s[2])}, ${AR[i].length} ayat</small></span><span class="ar" lang="ar">${s[1]}</span></a>`; };

const bersih = (t) => t.replace(/[\u0610-\u061a\u064b-\u065f\u06d6-\u06ed\u0640]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
let IX;
export function cari(v) {
  const m = v.match(/^(\d{1,3})\s*[:/ ]\s*(\d{1,3})$/);
  if (m && AR[m[1] - 1]?.[m[2] - 1]) return hasil([[+m[1], +m[2]]], '');
  const isAr = /[\u0600-\u06ff]/.test(v), out = [];
  if (isAr) {
    IX ??= AR.map((s, i) => s.map((_, j) => { const t = bersih(teks(i + 1, j + 1)); return [t.replace(/\u0670/g, ''), t.replace(/\u0670/g, 'ا')]; }));
    const q = bersih(v).replace(/\u0670/g, ''); IX.forEach((s, i) => s.forEach((t, j) => { if (t[0].includes(q) || t[1].includes(q)) out.push([i + 1, j + 1]); }));
    return hasil(out, '');
  }
  const norm = (x) => x.toLowerCase().replace(/[’'‘`-]/g, ''), q = norm(v);
  const su = SU.map((s, i) => i).filter((i) => norm(SU[i][0]).includes(q) || norm(SU[i][2]).includes(q) || String(i + 1) === q);
  const k = v.toLowerCase(); if (k.length > 2) MS.forEach((s, i) => s.forEach((t, j) => { if (t.toLowerCase().includes(k)) out.push([i + 1, j + 1]); }));
  return su.map(baris).join('') + hasil(out, k, su.length);
}
function hasil(L, k, ada) {
  if (!L.length) return ada ? '' : '<p class="mut" style="padding:20px 0">Tiada padanan. Cuba perkataan lain.</p>';
  const hl = (t) => { if (!k) return esc(t); const i = t.toLowerCase().indexOf(k); return `${esc(t.slice(0, i))}<mark>${esc(t.slice(i, i + k.length))}</mark>${esc(t.slice(i + k.length))}`; };
  return `<p class="mut" style="padding:14px 0 4px">${L.length} ayat ditemui${L.length > 80 ? ', 80 yang pertama dipaparkan' : ''}</p>` + L.slice(0, 80).map(([s, a]) => `<a class="sura" style="display:block;padding:12px 0" href="#quran/${s}/${a}"><b>${esc(SU[s - 1][0])} ${s}:${a}</b><div class="ar" lang="ar">${teks(s, a)}</div><div>${hl(MS[s - 1][a - 1])}</div></a>`).join('');
}

let io;
export async function surah(root, s, a) {
  if (!SU) root.innerHTML = '<div class="wrap"><h1>Al-Quran</h1><p class="mut">Memuatkan surah…</p></div>';
  try { await muat(); } catch { rosak(root); return; }
  s = Math.min(114, Math.max(1, s || 1)); const S = SU[s - 1], n = AR[s - 1].length, mod = store.get('qmod', 'terjemah'), P = new Set(penanda().map(String));
  root.style.setProperty('--qz', store.get('qsaiz', 1));
  const bism = s !== 1 && s !== 9 ? `<p class="ar bism" lang="ar">${AR[0][0]}</p>` : '';
  const isi = mod === 'mushaf' ? `<p class="ar flow" lang="ar">${AR[s - 1].map((_, i) => `<span data-a="${i + 1}" id="a${i + 1}">${teks(s, i + 1)} ${mark(i + 1)} </span>`).join('')}</p>`
    : AR[s - 1].map((_, i) => { const k = i + 1, on = P.has(`${s},${k}`); return `<article class="ayah" data-a="${k}" id="a${k}"><p class="ar" lang="ar">${teks(s, k)} ${mark(k)}</p><p class="tr">${esc(MS[s - 1][i])}</p><div class="act"><span>${s}:${k}</span><button class="icon-btn" data-x="play" aria-label="Mainkan ayat ${k}">${icon('play')}</button><button class="icon-btn ${on ? 'on' : ''}" data-x="mark" aria-pressed="${on}" aria-label="Tanda ayat ${k}">${icon(on ? 'mark-on' : 'mark')}</button><button class="icon-btn" data-x="share" aria-label="Kongsi ayat ${k}">${icon('share')}</button></div></article>`; }).join('');
  root.innerHTML = `<div class="wrap"><div class="head"><a class="icon-btn" href="#quran" aria-label="Senarai surah">${icon('left')}</a><h1>${esc(S[0])}</h1><button class="icon-btn" data-main aria-label="Mainkan surah">${icon('play')}</button><button class="icon-btn" data-set aria-label="Paparan bacaan">${icon('text')}</button></div>
  <p class="mut">Surah ${s}, ${esc(S[2])}. ${n} ayat, ${S[3] === 'M' ? 'Makkiyyah' : 'Madaniyyah'}, juzuk ${juz(s, 1)}${juz(s, n) !== juz(s, 1) ? `–${juz(s, n)}` : ''}.</p>${bism}${isi}
  <div style="display:flex;gap:10px;margin-top:24px">${s > 1 ? `<a class="btn alt" style="flex:1" href="#quran/${s - 1}">${esc(SU[s - 2][0])}</a>` : ''}${s < 114 ? `<a class="btn alt" style="flex:1" href="#quran/${s + 1}">${esc(SU[s][0])}</a>` : ''}</div></div>`;
  const pergi = (k, b = 'start') => $(`#a${k}`, root)?.scrollIntoView({ block: b });
  if (a > 1) { pergi(a); requestAnimationFrame(() => pergi(a)); } else scrollTo(0, 0);
  if (kini?.[0] === s) tanda();
  root.onclick = (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return; const k = +el.dataset.a, x = e.target.closest('[data-x]')?.dataset.x;
    if (mod === 'mushaf') { menuAyat(s, k); return; }
    if (x === 'play') main(s, k);
    if (x === 'mark') { const on = togol(s, k), b = e.target.closest('[data-x]'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.innerHTML = icon(on ? 'mark-on' : 'mark'); }
    if (x === 'share') kongsiAyat(s, k);
  };
  $('[data-main]', root).onclick = () => main(s, a || 1);
  $('[data-set]', root).onclick = () => paparan(() => { const k = store.get('baca'); surah(root, s, k?.[0] === s ? k[1] : 1); });
  io?.disconnect(); let t; const seen = new Set();
  io = new IntersectionObserver((E) => { E.forEach((x) => { const k = +x.target.dataset.a; if (x.isIntersecting) seen.add(k); else seen.delete(k); }); clearTimeout(t); t = setTimeout(() => { if (seen.size && location.hash.startsWith(`#quran/${s}`)) store.set('baca', [s, Math.min(...seen)]); }, 500); }, { rootMargin: '-15% 0px -45% 0px' });
  $$('[data-a]', root).forEach((x) => io.observe(x));
}
const togol = (s, k) => { let P = penanda(); const ada = P.some((x) => x[0] === s && x[1] === k); P = ada ? P.filter((x) => !(x[0] === s && x[1] === k)) : [[s, k], ...P]; store.set('penanda', P); toast(ada ? 'Penanda dibuang' : 'Ayat ditanda'); return !ada; };
const kongsiAyat = (s, k) => kongsi(`${teks(s, k)}\n\n${MS[s - 1][k - 1]}\n\n(${SU[s - 1][0]} ${s}:${k}, terjemahan Basmeih, QuranEnc.com)`);
function menuAyat(s, k) {
  sheet(`${SU[s - 1][0]} ${s}:${k}`, `<p class="ar" lang="ar">${teks(s, k)}</p><p style="margin:10px 0 14px">${esc(MS[s - 1][k - 1])}</p><button class="row" data-x="p">${icon('play')}<span class="g">Mainkan dari ayat ini</span></button><button class="row" data-x="m">${icon('mark')}<span class="g">Tanda atau buang tanda</span></button><button class="row" data-x="s">${icon('share')}<span class="g">Kongsi</span></button>`, (d) => {
    $$('[data-x]', d).forEach((b) => { b.onclick = () => { d.close(); ({ p: () => main(s, k), m: () => togol(s, k), s: () => kongsiAyat(s, k) })[b.dataset.x](); }; });
  });
}
function paparan(done) {
  sheet('Paparan bacaan', `<div class="stack"><div class="seg">${[['terjemah', 'Dengan terjemahan'], ['mushaf', 'Arab sahaja']].map(([k, t]) => `<button data-m="${k}" aria-pressed="${store.get('qmod', 'terjemah') === k}">${t}</button>`).join('')}</div>
  <label class="fld"><span>Saiz tulisan Arab</span><input type="range" id="qz" min="0.8" max="1.9" step="0.1" value="${store.get('qsaiz', 1)}" style="width:100%;accent-color:var(--ac);height:36px"></label>
  <label class="fld"><span>Qari</span><select class="inp" id="qa">${Object.entries(QARI).map(([k, n]) => `<option value="${k}" ${store.get('qari', 'Alafasy_128kbps') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>`, (d) => {
    $$('[data-m]', d).forEach((b) => { b.onclick = () => { store.set('qmod', b.dataset.m); $$('[data-m]', d).forEach((x) => x.setAttribute('aria-pressed', x === b)); done(); }; });
    $('#qz', d).oninput = (e) => { store.set('qsaiz', +e.target.value); $('#main').style.setProperty('--qz', e.target.value); };
    $('#qa', d).onchange = (e) => { store.set('qari', e.target.value); if (kini) main(...kini); };
  });
}

/* ---------- Pemain ---------- */
const au = new Audio(); au.preload = 'auto';
const pra = new Audio(); pra.preload = 'auto';
let kini = null, ulang = '';
const url = (s, a) => `https://everyayah.com/data/${store.get('qari', 'Alafasy_128kbps')}/${String(s).padStart(3, '0')}${String(a).padStart(3, '0')}.mp3`;
function tanda() {
  $$('.play[data-a]').forEach((x) => x.classList.remove('play'));
  if (!kini || !new RegExp(`^#quran/${kini[0]}(/|$)`).test(location.hash)) return;
  const el = $(`#a${kini[1]}`); if (!el) return; el.classList.add('play');
  const r = el.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 150) el.scrollIntoView({ block: r.height > innerHeight * 0.6 ? 'start' : 'center', behavior: 'smooth' });
}
export async function main(s, a) {
  await muat(); kini = [s, a]; au.src = url(s, a); au.play().catch((e) => { if (e.name === 'NotAllowedError') lukis(); else if (e.name !== 'AbortError') { toast('Audio memerlukan internet'); lukis(); } });
  if (a < AR[s - 1].length) pra.src = url(s, a + 1);
  lukis(); tanda();
  if ('mediaSession' in navigator && window.MediaMetadata) { navigator.mediaSession.metadata = new MediaMetadata({ title: `${SU[s - 1][0]} ${s}:${a}`, artist: QARI[store.get('qari', 'Alafasy_128kbps')], album: 'Al-Quran' }); navigator.mediaSession.setActionHandler('nexttrack', () => langkah(1)); navigator.mediaSession.setActionHandler('previoustrack', () => langkah(-1)); }
}
function langkah(n, auto) {
  if (!kini) return; let [s, a] = kini;
  if (auto && ulang === 'ayat') { main(s, a); return; }
  a += n;
  if (a < 1) { if (s === 1) return; s--; a = AR[s - 1].length; }
  if (a > AR[s - 1].length) { if (auto && ulang === 'surah') a = 1; else if (s === 114) { henti(); return; } else { s++; a = 1; if (auto && location.hash.startsWith(`#quran/${s - 1}`)) location.hash = `#quran/${s}`; } }
  main(s, a);
}
const henti = () => { au.pause(); kini = null; $('#player').hidden = true; $$('.play[data-a]').forEach((x) => x.classList.remove('play')); };
au.onended = () => langkah(1, true); au.onplay = au.onpause = () => { if (kini) lukis(); };
function lukis() {
  const p = $('#player'); p.hidden = false; const [s, a] = kini;
  p.innerHTML = `<a class="g" style="color:inherit;text-decoration:none" href="#quran/${s}/${a}">${esc(SU[s - 1][0])} ${s}:${a}<small>${QARI[store.get('qari', 'Alafasy_128kbps')]}</small></a>
  <button class="icon-btn ${ulang ? 'on' : ''}" data-p="u" aria-label="Ulang: ${ulang || 'tiada'}">${icon('repeat')}</button><button class="icon-btn" data-p="b" aria-label="Ayat sebelumnya">${icon('prev')}</button><button class="icon-btn" data-p="t" aria-label="${au.paused ? 'Main' : 'Jeda'}">${icon(au.paused ? 'play' : 'pause')}</button><button class="icon-btn" data-p="n" aria-label="Ayat berikutnya">${icon('next')}</button><button class="icon-btn" data-p="x" aria-label="Tutup pemain">${icon('x')}</button>`;
  $$('[data-p]', p).forEach((b) => { b.onclick = () => ({ u: () => { ulang = { '': 'ayat', ayat: 'surah', surah: '' }[ulang]; toast(ulang ? `Ulang ${ulang}` : 'Ulangan dimatikan'); lukis(); }, b: () => langkah(-1), n: () => langkah(1), t: () => (au.paused ? au.play() : au.pause()), x: henti })[b.dataset.p](); });
}

/* ---------- Mushaf PDF pengguna ---------- */
export async function pdf(root) {
  const f = await fail.get('pdf').catch(() => null), meta = store.get('pdf', {});
  const pilih = `<label class="btn">${icon('file')}Pilih fail PDF<input type="file" accept="application/pdf,.pdf" hidden></label>`;
  const pasang = () => { $('input[type=file]', root).onchange = async (e) => { const x = e.target.files[0]; if (!x) return; try { await fail.set('pdf', await x.arrayBuffer()); store.set('pdf', { nama: x.name, hal: 1 }); pdf(root); } catch { toast('Fail tidak dapat disimpan. Ruang storan mungkin penuh.'); } }; };
  if (!f) { root.innerHTML = `<div class="wrap"><div class="head"><a class="icon-btn" href="#lagi" aria-label="Kembali">${icon('left')}</a><h1>Mushaf PDF</h1></div><p style="margin-bottom:16px">Buka mushaf PDF anda sendiri. Fail disimpan pada peranti ini sahaja, dan aplikasi mengingati muka surat terakhir.</p>${pilih}</div>`; pasang(); return; }
  root.innerHTML = `<div class="pdfbar"><a class="icon-btn" href="#lagi" aria-label="Kembali">${icon('left')}</a><span class="g">${esc(meta.nama || 'Mushaf')}</span><button class="btn alt num" data-j style="min-height:40px;padding:6px 12px">…</button><button class="icon-btn" data-z="-1" aria-label="Kecilkan">${icon('minus')}</button><button class="icon-btn" data-z="1" aria-label="Besarkan">${icon('plus')}</button><button class="icon-btn" data-m aria-label="Urus fail">${icon('gear')}</button></div><div class="pages"><p style="padding:24px;text-align:center" class="mut">Membuka PDF…</p></div>`;
  const P = $('.pages', root), J = $('[data-j]', root);
  $('[data-m]', root).onclick = () => sheet('Fail mushaf', `<p style="margin-bottom:14px">${esc(meta.nama)}</p><button class="row" data-t>${icon('file')}<span class="g">Tukar fail</span></button><button class="row" data-h>${icon('trash')}<span class="g">Buang fail daripada peranti</span></button>`, (d) => { const buang = async () => { d.close(); await fail.del('pdf'); store.del('pdf'); pdf(root); }; $('[data-t]', d).onclick = buang; $('[data-h]', d).onclick = buang; });
  let doc;
  try { const L = await import('../vendor/pdf.min.js'); L.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdf.worker.min.js', import.meta.url).href; doc = await L.getDocument({ data: new Uint8Array(f.slice(0)) }).promise; } catch { P.innerHTML = '<p style="padding:24px;text-align:center">PDF ini tidak dapat dibuka. Fail mungkin rosak atau dilindungi kata laluan. Tekan ikon tetapan untuk memilih fail lain.</p>'; return; }
  const v = (await doc.getPage(1)).getViewport({ scale: 1 }), N = doc.numPages; let zoom = meta.zoom || 1, hal = Math.min(meta.hal || 1, N);
  P.innerHTML = Array.from({ length: N }, (_, i) => `<div data-h="${i + 1}" style="aspect-ratio:${v.width}/${v.height}"></div>`).join('');
  const saiz = () => { const w = Math.min(P.clientWidth, 900) * zoom; $$('[data-h]', P).forEach((x) => { x.style.width = `${w}px`; }); }; saiz();
  const lompat = (h) => $(`[data-h="${h}"]`, P)?.scrollIntoView({ block: 'start' });
  const lukisHal = async (el) => { if (el.dataset.ok === String(zoom)) return; el.dataset.ok = zoom; const pg = await doc.getPage(+el.dataset.h), b = pg.getViewport({ scale: 1 }), sc = (el.clientWidth * Math.min(devicePixelRatio || 1, 2)) / b.width, vp = pg.getViewport({ scale: sc }); el.style.aspectRatio = `${b.width}/${b.height}`; const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; await pg.render({ canvasContext: c.getContext('2d'), canvas: c, viewport: vp }).promise; el.replaceChildren(c); };
  const o = new IntersectionObserver((E) => E.forEach((x) => { if (x.isIntersecting) lukisHal(x.target).catch(() => {}); else if (x.target.firstChild) { x.target.replaceChildren(); delete x.target.dataset.ok; } }), { rootMargin: '1200px' });
  $$('[data-h]', P).forEach((x) => o.observe(x));
  const sc = () => { if (!P.isConnected) { removeEventListener('scroll', sc); o.disconnect(); doc.destroy?.(); return; } const y = 130; const c = $$('[data-h]', P).find((x) => x.getBoundingClientRect().bottom > y); if (c) { hal = +c.dataset.h; J.textContent = `${hal} / ${N}`; store.set('pdf', { ...store.get('pdf', {}), hal }); } };
  lompat(hal); setTimeout(() => { lompat(hal); addEventListener('scroll', sc, { passive: true }); sc(); }, 60);
  $$('[data-z]', root).forEach((b) => { b.onclick = () => { zoom = Math.min(3, Math.max(0.6, zoom + b.dataset.z * 0.25)); const h = hal; store.set('pdf', { ...store.get('pdf', {}), zoom }); saiz(); lompat(h); $$('[data-h]', P).forEach((x) => { const r = x.getBoundingClientRect(); if (r.bottom > -1200 && r.top < innerHeight + 1200) lukisHal(x); }); }; });
  J.onclick = () => sheet('Pergi ke muka surat', `<form class="stack"><input class="inp" type="number" min="1" max="${N}" value="${hal}" aria-label="Nombor muka surat"><button class="btn wide">Pergi</button></form>`, (d) => { $('form', d).onsubmit = (e) => { e.preventDefault(); const h = +$('input', d).value; d.close(); if (h >= 1 && h <= N) lompat(h); }; });
}
