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

const minit = (s) => +s.slice(0, 2) * 60 + +s.slice(3, 5);
async function jakim(zone, a, b) {
  const r = await fetch(`https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat&period=duration&zone=${zone}`, { method: 'POST', body: new URLSearchParams({ datestart: a, dateend: b }), signal: AbortSignal.timeout(15000) });
  return ((await r.json()).prayerTime || []).map((x) => [x.hijri, ...K.map((k) => minit(x[k]))]);
}
// Sandaran: api.waktusolat.app menerbitkan semula data JAKIM, sebulan setiap permintaan
async function sandaran(zone, a, b) {
  const out = [];
  for (let [y, m] = a.split('-').map(Number); `${y}-${String(m).padStart(2, '0')}` <= b.slice(0, 7); m === 12 ? (y++, m = 1) : m++) {
    const r = await fetch(`https://api.waktusolat.app/v2/solat/${zone}?year=${y}&month=${m}`, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(`sandaran ${r.status}`);
    for (const p of (await r.json()).prayers) out.push([p.hijri, ...K.map((k) => { const d = new Date((p[k] + 28800) * 1000); return d.getUTCHours() * 60 + d.getUTCMinutes(); })]);
  }
  return out;
}
let jakimOk = !process.argv.includes('--semak');
if (jakimOk) { try { jakimOk = (await jakim('WLY01', '2026-12-01', '2026-12-02')).length === 2; } catch { jakimOk = false; } console.log(jakimOk ? 'Sumber: JAKIM e-Solat' : 'JAKIM tidak dapat dicapai dari sini; guna api.waktusolat.app'); }
const ambil = (...x) => (jakimOk ? jakim(...x) : sandaran(...x));

const y = new Date().getUTCFullYear(), dari = `${y - 1}-12-01`;
let gagal = 0;
async function proses(zone) {
  const f = new URL(`solat/${zone}.json`, DIR), old = JSON.parse(await readFile(f, 'utf8'));
  let from = old.from, days = old.days;
  if (!process.argv.includes('--semak')) {
    try {
      const ini = await ambil(zone, dari, `${y}-12-31`), perlu = Math.round((Date.parse(`${y}-12-31`) - Date.parse(dari)) / 864e5) + 1;
      if (ini.length !== perlu) throw new Error(`${ini.length}/${perlu} hari`);
      let depan = [];
      try { depan = await ambil(zone, `${y + 1}-01-01`, `${y + 1}-12-31`); } catch { /* belum diterbitkan */ }
      if (depan.length < 365) depan = [];
      if (!depan.length && add(old.from, old.days.length - 1) >= `${y + 1}-12-31`) return; // jangan buang data lebih baharu
      from = dari; days = [...ini, ...depan];
    } catch (e) { gagal++; console.log(`${zone}: dikekalkan (${e.message})`); }
  }
  await writeFile(f, JSON.stringify({ zone, from, days: semak(zone, from, days) }));
}
const giliran = [...zones];
await Promise.all(Array.from({ length: 5 }, async () => { while (giliran.length) await proses(giliran.shift()); }));
console.log(`Selesai. ${zones.length - gagal}/${zones.length} zon dikemas kini.`);
