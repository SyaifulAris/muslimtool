import { $, $$, esc, icon, store, sheet, toast, kongsi } from './util.js';
import * as W from './waktu.js';
let D;
const FRASA = [['Subḥānallāh', 'سُبْحَانَ اللَّهِ', 33], ['Al-ḥamdu lillāh', 'الْحَمْدُ لِلَّهِ', 33], ['Allāhu akbar', 'اللَّهُ أَكْبَرُ', 33], ['Lā ilāha illallāh', 'لَا إِلَٰهَ إِلَّا اللَّهُ', 100], ['Astaghfirullāh', 'أَسْتَغْفِرُ اللَّهَ', 100], ['Subḥānallāhi wa biḥamdih', 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', 100]];
const TAB = { kaunter: 'Tasbih', solat: 'Selepas solat', pagi: 'Pagi', petang: 'Petang', doa: 'Doa' };
const DALIL = { quran: 'Al-Quran', sahih: 'Hadis sahih', hasan: 'Hadis hasan', dhaif: 'Hadis dhaif', ulama: 'Susunan ulama' };

export async function render(root, tab) {
  tab = TAB[tab] ? tab : 'kaunter';
  const seg = `<div class="wrap"><div class="head"><h1>Zikir dan doa</h1></div><div class="seg">${Object.entries(TAB).map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')}</div><div id="zk"></div></div>`;
  root.innerHTML = seg; $$('[data-t]', root).forEach((b) => { b.onclick = () => { location.hash = `#zikir/${b.dataset.t}`; }; });
  $('[aria-pressed=true]', root).scrollIntoView({ block: 'nearest', inline: 'center' });
  const el = $('#zk', root);
  if (tab === 'kaunter') { kaunter(el); return; }
  try { D ??= await (await fetch('data/zikir.json')).json(); } catch { el.innerHTML = '<p style="padding:24px 0">Sambung ke internet sekali untuk memuat turun zikir dan doa.</p>'; return; }
  if (!el.isConnected) return;
  const K = { solat: ['Selepas solat'], pagi: ['Zikir pagi', 'Istighfar', 'Selawat'], petang: ['Zikir petang', 'Istighfar', 'Selawat'] }[tab];
  if (K) { senarai(el, D.filter((x) => K.includes(x.k))); return; }
  const tak = ['Selepas solat', 'Zikir pagi', 'Zikir petang', 'Tasbih', 'Tahmid', 'Takbir', 'Tahlil', 'Istighfar', 'Selawat'], seen = new Set();
  const L = D.filter((x) => !tak.includes(x.k) && !seen.has(x.ar) && seen.add(x.ar)), kat = [...new Set(L.map((x) => x.k))];
  el.innerHTML = `<input class="inp" type="search" id="dq" aria-label="Cari doa" placeholder="Cari doa, contohnya makan atau musafir" style="margin:14px 0 4px"><div id="dl"></div>`;
  const lukis = (q = '') => { const f = q.toLowerCase(); const m = f ? L.filter((x) => `${x.t} ${x.ms} ${x.k}`.toLowerCase().includes(f)) : null; const dl = $('#dl', el);
    if (m) { senarai(dl, m); return; }
    dl.innerHTML = kat.map((k) => `<button class="row" data-k="${esc(k)}"><span class="g"><b>${esc(k.replace(/^Doa ([a-z])/, (_, c) => c.toUpperCase()))}</b><small>${L.filter((x) => x.k === k).length} doa</small></span>${icon('right')}</button>`).join('');
    $$('[data-k]', dl).forEach((b) => { b.onclick = () => { senarai(dl, L.filter((x) => x.k === b.dataset.k), b.dataset.k, () => lukis()); scrollTo(0, 0); }; });
  };
  $('#dq', el).oninput = (e) => lukis(e.target.value.trim()); lukis();
}

function senarai(el, L, tajuk, balik) {
  el.innerHTML = `${tajuk ? `<button class="row" data-balik>${icon('left')}<span class="g"><b>${esc(tajuk)}</b></span></button>` : ''}${L.map((x, i) => { const n = +(x.b?.match(/^(\d+) kali/)?.[1] || 0); return `<article class="doa"><h2>${esc(x.t)}</h2><p class="ar" lang="ar">${esc(x.ar).replace(/\n/g, '<br>')}</p>${x.r ? `<p class="rumi">${esc(x.r)}</p>` : ''}<p>${esc(x.ms)}</p><p class="src">${x.b ? `<b>${esc(x.b)}.</b> ` : ''}${x.st ? `${DALIL[x.st]}. ` : ''}${esc(x.s)}${x.n ? `<br>${esc(x.n)}` : ''}</p><div class="cnt">${n > 1 ? `<button class="btn alt num" data-c="${n}" data-v="0">0 / ${n}</button>` : ''}<button class="icon-btn" data-s="${i}" aria-label="Kongsi ${esc(x.t)}" style="margin-left:-10px">${icon('share')}</button></div></article>`; }).join('') || '<p class="mut" style="padding:20px 0">Tiada padanan. Cuba perkataan lain.</p>'}
  <p class="mut sm" style="margin-top:18px">Transliterasi dan terjemahan hadis masih menunggu semakan ustaz.</p>`;
  $('[data-balik]', el)?.addEventListener('click', balik);
  $$('[data-c]', el).forEach((b) => { b.onclick = () => { const n = +b.dataset.c; let v = +b.dataset.v + 1; if (v > n) v = 0; b.dataset.v = v; b.textContent = v === n ? `Selesai ${n} kali` : `${v} / ${n}`; navigator.vibrate?.(v === n ? [40, 60, 40] : 12); }; });
  $$('[data-s]', el).forEach((b) => { b.onclick = () => { const x = L[b.dataset.s]; kongsi(`${x.t}\n\n${x.ar}\n\n${x.ms}\n\n${x.s}`); }; });
}

function kaunter(el) {
  const h = W.kini().iso; let s = store.get('tasbih', { i: 0, n: 0, sas: 33 });
  const T = store.get('tasbihHari', {}); let hari = T.d === h ? T.n : 0;
  const f = FRASA[s.i] || FRASA[0];
  el.innerHTML = `<button class="row" data-f style="margin-top:10px"><span class="g"><b>${f[0]}</b><small>Tekan untuk tukar zikir</small></span><span class="ar" lang="ar" style="font-size:1.5rem;line-height:1.7">${f[1]}</span></button>
  <button class="tap" style="--p:0" aria-label="Kira zikir"><b></b><span class="mut"></span></button>
  <div style="display:flex;justify-content:center;gap:10px"><button class="btn alt" data-r>${icon('reset')}Mula semula</button><button class="btn alt num" data-g>Sasaran ${s.sas || 'tiada'}</button></div>
  <p class="mut" style="text-align:center;margin-top:18px">Hari ini: <b class="num" id="th"></b> zikir</p>`;
  const tap = $('.tap', el), kemas = () => { $('b', tap).textContent = s.n; const p = s.sas; $('span', tap).textContent = p ? `daripada ${p}` : 'tanpa sasaran'; tap.style.setProperty('--p', p ? Math.min(1, s.n / p) : 0); $('#th', el).textContent = hari; store.set('tasbih', s); store.set('tasbihHari', { d: h, n: hari }); };
  tap.onclick = () => { if (s.sas && s.n >= s.sas) s.n = 0; s.n++; hari++; navigator.vibrate?.(s.n === s.sas ? [60, 80, 60] : 14); kemas();
    if (s.sas && s.n === s.sas) { if (s.i < 2 && s.sas === 33) { toast(`${f[0]} selesai. Seterusnya ${FRASA[s.i + 1][0]}.`); setTimeout(() => { if (!tap.isConnected) return; store.set('tasbih', { i: s.i + 1, n: 0, sas: 33 }); kaunter(el); }, 700); } else toast('Sasaran selesai'); } };
  $('[data-r]', el).onclick = () => { s.n = 0; kemas(); };
  $('[data-g]', el).onclick = () => { const o = [33, 100, 1000, 0]; s.sas = o[(o.indexOf(s.sas) + 1) % 4]; s.n = 0; $('[data-g]', el).textContent = `Sasaran ${s.sas || 'tiada'}`; kemas(); };
  $('[data-f]', el).onclick = () => sheet('Pilih zikir', FRASA.map((x, i) => `<button class="row" data-i="${i}"><span class="g"><b>${x[0]}</b><small>${x[2]} kali</small></span><span class="ar" lang="ar" style="font-size:1.375rem;line-height:1.7">${x[1]}</span></button>`).join(''), (d) => { $$('[data-i]', d).forEach((b) => { b.onclick = () => { store.set('tasbih', { i: +b.dataset.i, n: 0, sas: FRASA[b.dataset.i][2] }); d.close(); kaunter(el); }; }); });
  kemas();
}
