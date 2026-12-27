import { $, icon, toast, store } from './util.js';
import * as W from './waktu.js';
import * as solat from './solat.js';
import * as kiblat from './kiblat.js';
import * as quran from './quran.js';
import * as zikir from './zikir.js';
import { GAMBAR } from './muka.js';
import * as lagi from './lagi.js';

const M = [['solat', 'clock', 'Solat'], ['kiblat', 'compass', 'Kiblat'], ['quran', 'book', 'Quran'], ['zikir', 'beads', 'Zikir'], ['lagi', 'grid', 'Lagi']];
const main = $('#main'), nav = $('#nav');
nav.innerHTML = `<div class="brand"><img src="icons/icon-192.png" alt="">Muslim Tool</div>${M.map(([h, i, t]) => `<a href="#${h}">${icon(i)}${t}</a>`).join('')}`;

let lama = '';
function laluan() {
  const [a, b, c] = location.hash.slice(1).split('/'), h = M.some((m) => m[0] === a) ? a : 'solat';
  kiblat.tutup(); main.onclick = null; if ($('#sheet').open) $('#sheet').close();
  nav.querySelectorAll('a').forEach((x) => { if (x.getAttribute('href') === `#${h}`) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  const root = document.createElement('div'); main.replaceChildren(root);
  if (h !== 'solat') $('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor;
  if (location.hash !== lama) scrollTo(0, 0); lama = location.hash;
  if (h === 'solat') solat.render(root);
  if (h === 'kiblat') kiblat.render(root);
  if (h === 'quran') { if (b) quran.surah(root, +b, +c); else quran.senarai(root); }
  if (h === 'zikir') zikir.render(root, b);
  if (h === 'lagi') (lagi.HALAMAN[b] || lagi.menu)(root);
}
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__pasang = e; });
addEventListener('hashchange', laluan);

(async () => {
  await W.mula(); laluan(); solat.jadualkan();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { solat.jadualkan(); if (/^#?(solat)?$/.test(location.hash)) { const r = main.firstChild; if (r) solat.render(r); } } });
  if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') {
    const ada = !!navigator.serviceWorker.controller;
    const r = await navigator.serviceWorker.register('sw.js').catch(() => null);
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (ada) toast('Versi baharu sedia. Buka semula aplikasi untuk menggunakannya.'); });
    r?.update?.().catch(() => {});
    navigator.serviceWorker.ready.then(() => setTimeout(() => { if (!store.get('simpanQuran')) quran.muat().then(() => fetch('data/zikir.json')).then(() => store.set('simpanQuran', 1)).catch(() => {});
      if (!store.get('simpanGambar')) Promise.all(Object.keys(GAMBAR).map((g) => fetch(`img/${g}.webp`))).then(() => store.set('simpanGambar', 1)).catch(() => {}); }, 4000));
  }
  navigator.storage?.persist?.().catch(() => {});
})();
