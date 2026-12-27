// Kemas kini jadual waktu solat JAKIM bagi semua zon ke site/data/solat.
// node tools/update-solat.mjs          muat turun dan semak
// node tools/update-solat.mjs --semak  semak dan betulkan fail sedia ada sahaja
import { readFile, writeFile } from 'node:fs/promises';
const DIR = new URL('../site/data/', import.meta.url);
const K = ['imsak', 'fajr', 'syuruk', 'dhuha', 'dhuhr', 'asr', 'maghrib', 'isha'];
const zones = JSON.parse(await readFile(new URL('zones.json', DIR), 'utf8')).map((z) => z[0]);
const add = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
const hm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

// Ralat sumber yang pernah dijumpai: waktu petang tanpa +12 jam, dan satu hari tersasar sejam.
function semak(zone, from, days) {
  days.forEach((d, i) => {
    for (let k = 1; k <= 8; k++) {
      const a = days[i - 1]?.[k], b = days[i + 1]?.[k];
      let v = d[k];
      if (k >= 5 && v < d[k - 1] && v + 720 > d[k - 1]) v += 720;
      if (a != null && b != null && Math.abs(a - b) <= 4 && Math.abs(v - (a + b) / 2) > 20) v = Math.round((a + b) / 2);
      if (v !== d[k]) { console.log(`${zone} ${add(from, i)} ${K[k - 1]}: ${hm(d[k])} dibetulkan kepada ${hm(v)}`); d[k] = v; }
    }
  });
  return days;
}

async function ambil(zone, a, b) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(`https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat&period=duration&zone=${zone}`, { method: 'POST', body: new URLSearchParams({ datestart: a, dateend: b }), signal: AbortSignal.timeout(30000) });
      const p = (await r.json()).prayerTime || [];
      const m = (s) => +s.slice(0, 2) * 60 + +s.slice(3, 5);
      return p.map((x) => [x.hijri, ...K.map((k) => m(x[k]))]);
    } catch (e) { if (i === 2) throw e; await new Promise((s) => setTimeout(s, 3000)); }
  }
}

const y = new Date().getUTCFullYear(), dari = `${y - 1}-12-01`;
let gagal = 0;
for (const zone of zones) {
  const f = new URL(`solat/${zone}.json`, DIR), old = JSON.parse(await readFile(f, 'utf8'));
  let from = old.from, days = old.days;
  if (!process.argv.includes('--semak')) {
    try {
      const ini = await ambil(zone, dari, `${y}-12-31`), perlu = Math.round((Date.parse(`${y}-12-31`) - Date.parse(dari)) / 864e5) + 1;
      if (ini.length !== perlu) throw new Error(`${ini.length}/${perlu} hari`);
      let depan = [];
      try { depan = await ambil(zone, `${y + 1}-01-01`, `${y + 1}-12-31`); } catch { /* belum diterbitkan */ }
      if (depan.length < 365) depan = [];
      if (!depan.length && add(old.from, old.days.length - 1) >= `${y + 1}-12-31`) continue; // jangan buang data lebih baharu
      from = dari; days = [...ini, ...depan];
    } catch (e) { gagal++; console.log(`${zone}: dikekalkan (${e.message})`); }
  }
  await writeFile(f, JSON.stringify({ zone, from, days: semak(zone, from, days) }));
}
console.log(`Selesai. ${zones.length - gagal}/${zones.length} zon dikemas kini.`);
