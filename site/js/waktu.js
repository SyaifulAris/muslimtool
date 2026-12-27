import { store, pad, isoDiff, isoAdd } from './util.js';
import { titik, terdekat, jarak } from './towns.js';
import { Coordinates, CalculationMethod, PrayerTimes, Madhab, HighLatitudeRule } from '../vendor/solat-lib.js';

export const NAMA = { imsak: 'Imsak', subuh: 'Subuh', syuruk: 'Syuruk', dhuha: 'Dhuha', zohor: 'Zohor', asar: 'Asar', maghrib: 'Maghrib', isyak: 'Isyak' };
export const URUTAN = Object.keys(NAMA);
export const FARDU = ['subuh', 'zohor', 'asar', 'maghrib', 'isyak'];
export const KAEDAH = { MuslimWorldLeague: 'Muslim World League', Singapore: 'Asia Tenggara (MUIS, Kemenag, Brunei)', UmmAlQura: 'Umm al-Qura, Makkah', Egyptian: 'Mesir', Karachi: 'Karachi', Dubai: 'Dubai', Kuwait: 'Kuwait', Qatar: 'Qatar', Turkey: 'Diyanet, Turki', Tehran: 'Tehran', NorthAmerica: 'ISNA, Amerika Utara', MoonsightingCommittee: 'Moonsighting Committee' };
const IKUT_NEGARA = { SG: 'Singapore', ID: 'Singapore', BN: 'Singapore', MY: 'Singapore', TH: 'Singapore', PH: 'Singapore', SA: 'UmmAlQura', YE: 'UmmAlQura', EG: 'Egyptian', SD: 'Egyptian', LY: 'Egyptian', PK: 'Karachi', IN: 'Karachi', BD: 'Karachi', AF: 'Karachi', LK: 'Karachi', AE: 'Dubai', OM: 'Dubai', KW: 'Kuwait', QA: 'Qatar', TR: 'Turkey', IR: 'Tehran', US: 'NorthAmerica', CA: 'NorthAmerica', GB: 'MoonsightingCommittee', IE: 'MoonsightingCommittee' };
const HANAFI = new Set(['PK', 'IN', 'BD', 'AF', 'TR']);

export let zones = [];
export const zonInfo = (c) => { const z = zones.find((x) => x[0] === c); return z && { kod: z[0], negeri: z[1], daerah: z[2] }; };

export const lokasi = () => store.get('lokasi', { mod: 'zon', zon: 'WLY01', nama: 'Kuala Lumpur', lalai: true });
export const setLokasi = (l) => store.set('lokasi', l);
export function koordinat(l = lokasi()) {
  if (l.lat != null) return { lat: l.lat, lon: l.lon };
  const t = titik(l.zon); return { lat: t.lat, lon: t.lon };
}
export const zonMasa = (l = lokasi()) => (l.mod === 'zon' ? 'Asia/Kuala_Lumpur' : l.tz || Intl.DateTimeFormat().resolvedOptions().timeZone);

const fmts = {};
export function bahagian(date, tz) {
  const f = (fmts[tz] ??= new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  return { iso: `${p.year}-${p.month}-${p.day}`, sec: +p.hour * 3600 + +p.minute * 60 + +p.second };
}
export const kini = (l = lokasi()) => bahagian(new Date(), zonMasa(l));

/* Tukar "tarikh + minit tempatan" kepada masa sebenar (UTC), betul juga merentas waktu musim panas */
export function epoch(iso, min, tz) {
  const want = Date.parse(iso + 'T00:00:00Z') + min * 60000;
  let t = want;
  for (let i = 0; i < 2; i++) { const b = bahagian(new Date(t), tz); t += want - (Date.parse(b.iso + 'T00:00:00Z') + b.sec * 1000); }
  return t;
}

const jadual = {};
/* Sumber JAKIM pernah menerbitkan waktu petang tanpa +12 jam. Betulkan supaya turutan sentiasa menaik. */
const betul = (d) => { const r = [...d]; for (let i = 5; i < 9; i++) if (r[i] < r[i - 1] && r[i] + 720 > r[i - 1]) r[i] += 720; return r; };

async function muatZon(zon) {
  if (jadual[zon]) return jadual[zon];
  let d = null;
  try { const r = await fetch(`data/solat/${zon}.json`); if (r.ok) d = await r.json(); } catch { /* luar talian dan belum disimpan */ }
  d ??= store.get('zon.' + zon, null);
  jadual[zon] = d ? { from: d.from, days: d.days.map(betul) } : { from: '2000-01-01', days: [] };
  const hari = bahagian(new Date(), 'Asia/Kuala_Lumpur').iso;
  if (!baris(zon, hari)) await langsung(zon, hari);
  return jadual[zon];
}
const baris = (zon, iso) => { const j = jadual[zon]; return j?.days[isoDiff(j.from, iso)]; };

/* Jika jadual tersimpan sudah tamat, ambil terus daripada JAKIM */
async function langsung(zon, iso) {
  const y = iso.slice(0, 4), m = (s) => +s.slice(0, 2) * 60 + +s.slice(3, 5);
  try {
    const r = await fetch(`https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat&period=year&zone=${zon}`, { signal: AbortSignal.timeout?.(12000) });
    const p = (await r.json()).prayerTime;
    if (!p?.length || !p[0].date.endsWith(y)) return;
    jadual[zon] = { from: `${y}-01-01`, days: p.map((x) => betul([x.hijri, m(x.imsak), m(x.fajr), m(x.syuruk), m(x.dhuha), m(x.dhuhr), m(x.asr), m(x.maghrib), m(x.isha)])) };
    store.set('zon.' + zon, jadual[zon]);
  } catch { /* guna anggaran */ }
}

let hf;
function hijriKira(iso) {
  try {
    hf ??= new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
    const p = Object.fromEntries(hf.formatToParts(new Date(iso + 'T00:00:00Z')).map((x) => [x.type, x.value]));
    return `${parseInt(p.year, 10)}-${pad(p.month)}-${pad(p.day)}`;
  } catch { return ''; }
}

export const kaedahUntuk = (l) => l.kaedah || IKUT_NEGARA[l.cc] || 'MuslimWorldLeague';
export const hanafiUntuk = (l) => l.hanafi ?? HANAFI.has(l.cc);

export function kira(iso, lat, lon, tz, kaedah, hanafi) {
  const c = new Coordinates(lat, lon), p = CalculationMethod[kaedah]();
  if (kaedah === 'JAKIM' || (kaedah === 'Singapore' && tz === 'Asia/Kuala_Lumpur')) { p.fajrAngle = 18; p.ishaAngle = 18; }
  p.madhab = hanafi ? Madhab.Hanafi : Madhab.Shafi;
  p.highLatitudeRule = HighLatitudeRule.recommended(c);
  const [y, m, d] = iso.split('-').map(Number);
  const t = new PrayerTimes(c, new Date(y, m - 1, d), p);
  const f = (x) => { if (!x || Number.isNaN(+x)) return null; const b = bahagian(x, tz); return Math.round(b.sec / 60) + isoDiff(iso, b.iso) * 1440; };
  const subuh = f(t.fajr), syuruk = f(t.sunrise);
  return { imsak: subuh == null ? null : subuh - 10, subuh, syuruk, dhuha: syuruk == null ? null : syuruk + 28, zohor: f(t.dhuhr), asar: f(t.asr), maghrib: f(t.maghrib), isyak: f(t.isha) };
}

/* Waktu bagi satu tarikh: { waktu, hijri, sumber, rasmi } */
export function hari(iso, l = lokasi()) {
  if (l.mod === 'zon') {
    const r = baris(l.zon, iso);
    if (r) return { waktu: Object.fromEntries(URUTAN.map((k, i) => [k, r[i + 1]])), hijri: r[0], sumber: 'JAKIM e-Solat', rasmi: true };
    const c = titik(l.zon);
    return { waktu: kira(iso, c.lat, c.lon, 'Asia/Kuala_Lumpur', 'Singapore', false), hijri: hijriKira(iso), sumber: 'Anggaran kiraan, bukan jadual rasmi', rasmi: false };
  }
  const k = kaedahUntuk(l);
  return { waktu: kira(iso, l.lat, l.lon, zonMasa(l), k, hanafiUntuk(l)), hijri: hijriKira(iso), sumber: `Kaedah ${KAEDAH[k]}`, rasmi: false };
}
export const akhirJadual = (l = lokasi()) => { const j = jadual[l.zon]; return l.mod === 'zon' && j?.days.length ? isoAdd(j.from, j.days.length - 1) : null; };

/* Takwim hijrah sentiasa daripada JAKIM */
export async function takwim() { const l = lokasi(); const z = l.mod === 'zon' ? l.zon : 'WLY01'; return muatZon(z); }

export async function mula() {
  if (!zones.length) { try { zones = await (await fetch('data/zones.json')).json(); } catch { zones = []; } }
  const l = lokasi();
  if (l.mod === 'zon') await muatZon(l.zon);
}

/* Waktu sekarang dan waktu fardu berikutnya */
export function status(l = lokasi()) {
  const n = kini(l), h = hari(n.iso, l), m = n.sec / 60;
  const W = h.waktu, urut = ['subuh', 'syuruk', 'zohor', 'asar', 'maghrib', 'isyak'].filter((k) => W[k] != null);
  const sekarang = [...urut].reverse().find((k) => W[k] <= m) || 'isyak';
  let next = FARDU.find((k) => W[k] != null && W[k] > m), min, iso = n.iso;
  if (next) min = W[next]; else { iso = isoAdd(n.iso, 1); next = 'subuh'; min = (hari(iso, l).waktu.subuh ?? 0) + 1440; }
  return { ...n, hari: h, sekarang, next, nextMin: min, nextIso: iso, baki: min * 60 - n.sec };
}

/* Senarai waktu fardu akan datang, untuk penggera dan kalendar */
export function akanDatang(bilHari, l = lokasi(), pilih = FARDU) {
  const tz = zonMasa(l), n = kini(l), now = Date.now(), out = [];
  for (let i = 0; i < bilHari; i++) {
    const iso = isoAdd(n.iso, i), h = hari(iso, l);
    if (l.mod === 'zon' && !h.rasmi) break;
    for (const k of pilih) { const v = h.waktu[k]; if (v == null) continue; const t = epoch(iso, v, tz); if (t > now) out.push({ k, t, min: v, iso }); }
  }
  return out;
}

/* Padankan GPS kepada zon. Senarai bandar JAKIM diutamakan; peta daerah awam meletakkan beberapa daerah Perak dalam zon yang salah. */
const BETUL_DAERAH = { Kinta: 'PRK02', Kerian: 'PRK06', 'Hilir Perak': 'PRK05' };
export async function cariZon(lat, lon) {
  const dekat = terdekat(lat, lon);
  if (dekat.km <= 6) return { zon: dekat.zone, nama: dekat.name };
  try {
    const r = await fetch(`https://api.waktusolat.app/zones/${lat.toFixed(2)}/${lon.toFixed(2)}`, { signal: AbortSignal.timeout?.(6000) });
    if (r.ok) { const j = await r.json(); if (j.zone) return { zon: BETUL_DAERAH[j.district] || j.zone, nama: j.district }; }
    if (r.status === 404 && dekat.km > 60) return null;
  } catch { /* luar talian: guna bandar terdekat */ }
  return dekat.km <= 90 ? { zon: dekat.zone, nama: dekat.name } : null;
}
const NEGARA_TZ = { 'Asia/Singapore': 'SG', 'Asia/Jakarta': 'ID', 'Asia/Pontianak': 'ID', 'Asia/Makassar': 'ID', 'Asia/Jayapura': 'ID', 'Asia/Brunei': 'BN', 'Asia/Bangkok': 'TH', 'Asia/Riyadh': 'SA' };

export function gps() {
  return new Promise((ok, no) => {
    if (!navigator.geolocation) { no(new Error('Peranti ini tiada fungsi lokasi. Pilih zon secara manual.')); return; }
    navigator.geolocation.getCurrentPosition((p) => ok({ lat: p.coords.latitude, lon: p.coords.longitude }),
      (e) => no(new Error(e.code === 1 ? 'Kebenaran lokasi belum diberi. Benarkan lokasi dalam tetapan pelayar, atau pilih zon secara manual.' : 'Lokasi tidak dapat dikesan. Cuba di kawasan terbuka, atau pilih zon secara manual.')),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 6e5 });
  });
}
export async function kesanLokasi() {
  const { lat, lon } = await gps();
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const luarMY = tz && !['Asia/Kuala_Lumpur', 'Asia/Kuching'].includes(tz) && NEGARA_TZ[tz];
  const z = luarMY ? null : await cariZon(lat, lon);
  const l = z ? { mod: 'zon', zon: z.zon, nama: z.nama, lat, lon, auto: true }
    : { mod: 'dunia', nama: tz.split('/').pop().replace(/_/g, ' '), lat, lon, tz, cc: NEGARA_TZ[tz] || '', auto: true };
  setLokasi(l); await mula(); return l;
}
export async function cariBandar(q) {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=10&language=en&name=${encodeURIComponent(q)}`);
  return ((await r.json()).results || []).map((x) => ({ nama: x.name, kawasan: [x.admin1, x.country].filter(Boolean).join(', '), lat: x.latitude, lon: x.longitude, tz: x.timezone, cc: x.country_code }));
}

/* Kiblat */
const KAABAH = [21.422487, 39.826206], R = Math.PI / 180;
export function kiblat(lat, lon) {
  const a = lat * R, b = KAABAH[0] * R, d = (KAABAH[1] - lon) * R;
  return { arah: (Math.atan2(Math.sin(d) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(d)) / R + 360) % 360, km: jarak(lat, lon, ...KAABAH) };
}
/* Kedudukan matahari (NOAA) */
export function matahari(t, lat, lon) {
  const n = t / 864e5 + 2440587.5 - 2451545, g = (357.529 + 0.98560028 * n) * R, q = 280.459 + 0.98564736 * n;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R, e = (23.439 - 3.6e-7 * n) * R;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
  const H = ((280.46061837 + 360.98564736629 * n + lon) % 360) * R - ra, p = lat * R;
  const alt = Math.asin(Math.sin(p) * Math.sin(dec) + Math.cos(p) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(p) - Math.sin(p) * Math.cos(H));
  return { alt: alt / R, az: (az / R + 360) % 360 };
}
