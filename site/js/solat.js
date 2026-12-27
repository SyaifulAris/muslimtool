import { $, $$, esc, icon, jam, baki, tarikh, hijriTeks, isoAdd, store, sheet, toast, BULAN, pad, simpanFail, isoDow, HARI } from './util.js';
import * as W from './waktu.js';
import { titik, TOWNS } from './towns.js';

const LANGIT = { malam: ['#0a1433', '#26346a'], subuh: ['#232a63', '#a4576f'], syuruk: ['#1b5c9c', '#4a90c2'], zohor: ['#0f569b', '#3583bf'], asar: ['#234f85', '#a8682b'], maghrib: ['#2f2461', '#b04a3c'], isyak: ['#0a1433', '#26346a'] };
let papar = null, timer;

export function warnaLangit(s) { const awal = s.sec / 60 < (s.hari.waktu.subuh ?? 0); return LANGIT[awal ? 'malam' : s.sekarang]; }

function lengkung(s, l) {
  const { lat, lon } = W.koordinat(l), tz = W.zonMasa(l), W0 = Math.max(300, Math.min(724, innerWidth - 36 - (innerWidth >= 960 ? 220 : 0))), H = 200, t0 = W.epoch(s.iso, 0, tz);
  const alt = (m) => W.matahari(t0 + m * 6e4, lat, lon).alt, X = (m) => (m / 1440) * W0;
  const pts = []; for (let m = 0; m <= 1440; m += 15) pts.push([m, alt(m)]);
  const max = Math.max(...pts.map((p) => p[1]), 20), min = Math.min(...pts.map((p) => p[1]), -20);
  const Y = (a) => (a >= 0 ? 128 - (a / max) * 98 : 128 + (a / min) * 52);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('');
  const w = s.hari.waktu, now = s.sec / 60, na = alt(now);
  const dots = W.FARDU.filter((k) => w[k] != null && w[k] < 1440 && w[k] >= 0).map((k) => {
    const x = X(w[k]), y = Y(alt(w[k])), lalu = w[k] <= now, up = k !== 'subuh' && k !== 'isyak', dx = k === 'maghrib' ? 14 : k === 'isyak' ? 6 : 0;
    return `<circle cx="${x}" cy="${y}" r="${k === s.next ? 6.5 : 4.5}" fill="${lalu ? '#fff' : 'transparent'}" stroke="#fff" stroke-width="2"/><text x="${x + dx}" y="${up ? y - 13 : y + 22}">${W.NAMA[k]}</text>`;
  }).join('');
  const siang = na > -0.8;
  return `<svg class="arc" viewBox="0 0 ${W0} ${H}" role="img" aria-label="Kedudukan matahari sekarang ${Math.round(Math.abs(na))} darjah ${siang ? 'di atas' : 'di bawah'} ufuk">
  <rect x="-900" y="128" width="2600" height="${H}" fill="#03101c" opacity=".22"/>
  <path d="${path}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/>
  <line x1="-900" x2="1700" y1="128" y2="128" stroke="#fff" stroke-opacity=".45"/>
  ${dots}<circle cx="${X(now)}" cy="${Y(na)}" r="20" fill="${siang ? '#ffd977' : '#fff'}" opacity=".25"/><circle cx="${X(now)}" cy="${Y(na)}" r="${siang ? 11 : 9}" fill="${siang ? '#ffd977' : '#dfe6ff'}"/></svg>`;
}

export function render(root) {
  const l = W.lokasi(), s = W.status(l), iso = papar || s.iso, h = W.hari(iso, l), z = l.mod === 'zon' ? W.zonInfo(l.zon) : null;
  const [a, b] = warnaLangit(s), t = jam(s.nextMin).split(' '), on = store.get('notif', {});
  const esok = W.hari(isoAdd(iso, 1), l).waktu.subuh, malam = h.waktu.maghrib != null && esok != null ? h.waktu.maghrib + ((esok + 1440 - h.waktu.maghrib) * 2) / 3 : null;
  $('meta[name=theme-color]').content = a;
  root.innerHTML = `
<div class="sky" style="--a:${a};--b:${b}"><div class="sky-in">
  <div class="sky-top"><button class="sky-loc" data-loc>${icon(l.auto ? 'gps' : 'pin')}<span>${esc(l.nama || z?.daerah)}<small class="sm">${z ? `${z.kod}, ${esc(z.negeri)}` : esc(s.hari.sumber)}</small></span></button>
  <button class="icon-btn" data-notif aria-label="Peringatan waktu solat">${icon(on.on ? 'bell' : 'bell-off')}</button></div>
  <p class="sky-next">${W.NAMA[s.next]}${s.nextIso !== s.iso ? ' esok' : ''}</p>
  <h1 class="sky-time">${t[0]}${t[1] ? `<small>${t[1]}</small>` : ''}</h1>
  <p class="sky-left"><span id="baki">${baki(s.baki)}</span> lagi</p>
  ${lengkung(s, l)}
</div></div>
<div class="wrap">
  ${l.lalai ? `<div class="note" style="margin-bottom:18px"><p>Waktu ini untuk Kuala Lumpur. Tetapkan lokasi anda dahulu.</p><p style="margin-top:10px"><button class="btn" data-gps>${icon('gps')}Kesan lokasi saya</button></p></div>` : ''}
  ${l.mod === 'zon' && !h.rasmi ? '<p class="note warn" style="margin-bottom:18px">Jadual rasmi JAKIM bagi tarikh ini belum tersedia. Waktu di bawah ialah anggaran dan boleh berbeza beberapa minit.</p>' : ''}
  <div class="datebar"><button class="icon-btn" data-d="-1" aria-label="Hari sebelumnya">${icon('left')}</button><button class="g" data-d="0">${tarikh(iso)}<small>${hijriTeks(h.hijri)}</small></button><button class="icon-btn" data-d="1" aria-label="Hari berikutnya">${icon('right')}</button></div>
  <div class="tlist">${W.URUTAN.map((k) => {
    const f = W.FARDU.includes(k), aktif = on.on && on[k] !== false;
    return `<div class="trow ${f ? '' : 'minor'} ${iso === s.nextIso && k === s.next ? 'next' : ''}"><span class="n">${W.NAMA[k]}</span><span class="t">${jam(h.waktu[k])}</span>${f ? `<button class="icon-btn ${aktif ? 'on' : ''}" data-n="${k}" aria-pressed="${!!aktif}" aria-label="Peringatan ${W.NAMA[k]}">${icon(aktif ? 'bell' : 'bell-off')}</button>` : ''}</div>`;
  }).join('')}
  ${malam != null ? `<div class="trow minor"><span class="n">Sepertiga malam terakhir</span><span class="t">${jam(Math.round(malam))}</span></div>` : ''}</div>
  <p class="mut sm" style="margin-top:14px">Sumber: ${esc(h.sumber)}.</p>
  <div class="gap"><a class="row" href="#lagi/jadual">${icon('table')}<span class="g"><b>Jadual sebulan</b></span>${icon('right')}</a>
  <a class="row" href="#lagi/kalendar">${icon('cal')}<span class="g"><b>Kalendar Hijrah</b></span>${icon('right')}</a>
  <button class="row" data-ics>${icon('down')}<span class="g"><b>Masukkan ke kalendar telefon</b><small>Penggera waktu solat walaupun aplikasi ditutup</small></span>${icon('right')}</button></div>
</div>`;
  $$('[data-d]', root).forEach((x) => { x.onclick = () => { const n = +x.dataset.d; papar = n ? isoAdd(iso, n) : null; if (papar === s.iso) papar = null; const y = scrollY; render(root); scrollTo(0, y); }; });
  $('[data-loc]', root).onclick = () => pilihLokasi(() => render(root));
  $('[data-notif]', root).onclick = () => tetapanNotif(() => render(root));
  $('[data-ics]', root).onclick = eksportKalendar;
  const g = $('[data-gps]', root); if (g) g.onclick = () => kesan(g, () => render(root));
  $$('[data-n]', root).forEach((x) => { x.onclick = async () => {
    const n = store.get('notif', {}), k = x.dataset.n;
    if (!n.on) { if (!(await izinNotif())) return; W.FARDU.forEach((f) => { n[f] = f === k; }); n.on = true; } else n[k] = n[k] === false;
    store.set('notif', n); jadualkan(); render(root); toast(n[k] !== false ? `Peringatan ${W.NAMA[k]} dihidupkan` : `Peringatan ${W.NAMA[k]} dimatikan`);
  }; });
  clearInterval(timer);
  timer = setInterval(() => {
    const el = $('#baki'); if (!el) { clearInterval(timer); return; }
    const n = W.status(l); if (n.next !== s.next || n.iso !== s.iso || Math.floor(n.sec / 300) !== Math.floor(s.sec / 300)) { const y = scrollY; render(root); scrollTo(0, y); } else el.textContent = baki(n.baki);
  }, 1000);
}

export async function kesan(btn, done) {
  const t = btn.innerHTML; btn.disabled = true; btn.textContent = 'Mengesan lokasi…';
  try { const l = await W.kesanLokasi(); papar = null; toast(`Lokasi: ${l.nama}${l.zon ? ` (${l.zon})` : ''}`); jadualkan(); done(); } catch (e) { btn.disabled = false; btn.innerHTML = t; toast(e.message); }
}

export function pilihLokasi(done) {
  const l = W.lokasi();
  sheet('Pilih lokasi', `<button class="btn wide" data-gps>${icon('gps')}Kesan lokasi saya</button>
  <div class="seg" style="margin:16px 0 12px"><button data-m="zon" aria-pressed="true">Malaysia</button><button data-m="dunia" aria-pressed="false">Luar negara</button></div>
  <input class="inp" type="search" id="lq" aria-label="Cari lokasi" placeholder="Cari bandar, daerah atau kod zon" autocomplete="off"><div id="lres" style="margin-top:6px"></div>`, (d) => {
    let mod = 'zon', tm; const q = $('#lq', d), res = $('#lres', d);
    const pilih = async (x) => { W.setLokasi(x); await W.mula(); papar = null; jadualkan(); d.close(); toast(`Lokasi: ${x.nama}`); done(); };
    const zon = () => {
      const k = q.value.trim().toLowerCase();
      const L = W.zones.filter((z) => !k || z.join(' ').toLowerCase().includes(k));
      const B = k.length > 1 ? TOWNS.filter((t) => t.name.toLowerCase().includes(k)).slice(0, 12) : [];
      res.innerHTML = (B.map((t, i) => `<button class="row" data-b="${i}"><span class="g"><b>${esc(t.name)}</b><small>Zon ${t.zone}</small></span></button>`).join('') + L.map((z) => `<button class="row" data-z="${z[0]}"><span class="g"><b>${z[0]}, ${esc(z[1])}</b><small>${esc(z[2])}</small></span>${l.zon === z[0] && l.mod === 'zon' ? icon('check') : ''}</button>`).join('')) || (B.length ? '' : '<p class="mut" style="padding:16px 0">Tiada padanan. Cuba nama daerah atau bandar berdekatan.</p>');
      $$('[data-b]', res).forEach((b) => { b.onclick = () => { const t = B[b.dataset.b]; pilih({ mod: 'zon', zon: t.zone, nama: t.name, lat: t.lat, lon: t.lon }); }; });
      $$('[data-z]', res).forEach((b) => { b.onclick = () => { const z = W.zonInfo(b.dataset.z), n = k && z.daerah.split(/[,&(]/).map((s) => s.trim()).find((s) => s.toLowerCase().includes(k)); pilih({ mod: 'zon', zon: z.kod, nama: n || titik(z.kod).name }); }; });
    };
    const dunia = async () => {
      const k = q.value.trim(); if (k.length < 2) { res.innerHTML = '<p class="mut" style="padding:16px 0">Taip nama bandar, contohnya Makkah atau London.</p>'; return; }
      try {
        const L = await W.cariBandar(k); if (q.value.trim() !== k) return;
        res.innerHTML = L.map((x, i) => `<button class="row" data-i="${i}"><span class="g"><b>${esc(x.nama)}</b><small>${esc(x.kawasan)}</small></span></button>`).join('') || '<p class="mut" style="padding:16px 0">Bandar tidak ditemui. Cuba ejaan Inggeris.</p>';
        $$('[data-i]', res).forEach((b) => { b.onclick = async () => { const x = L[b.dataset.i]; if (x.cc === 'MY') { const z = await W.cariZon(x.lat, x.lon); if (z) return pilih({ mod: 'zon', zon: z.zon, nama: x.nama, lat: x.lat, lon: x.lon }); } return pilih({ mod: 'dunia', ...x }); }; });
      } catch { res.innerHTML = '<p class="mut" style="padding:16px 0">Carian bandar memerlukan internet.</p>'; }
    };
    const go = () => { if (mod === 'zon') zon(); else { clearTimeout(tm); tm = setTimeout(dunia, 350); } };
    q.oninput = go; go();
    $$('[data-m]', d).forEach((b) => { b.onclick = () => { mod = b.dataset.m; $$('[data-m]', d).forEach((x) => x.setAttribute('aria-pressed', x === b)); q.value = ''; q.placeholder = mod === 'zon' ? 'Cari bandar, daerah atau kod zon' : 'Cari bandar'; go(); }; });
    $('[data-gps]', d).onclick = (e) => kesan(e.currentTarget, () => { d.close(); done(); });
  });
}

/* ---------- Peringatan ---------- */
const asli = () => !!window.MTNative?.jadual;
export async function izinNotif() {
  if (asli()) { window.MTNative.izin(); return true; }
  if (!('Notification' in window)) { sheet('Peringatan', '<p>Pelayar ini belum membenarkan notifikasi. Pada iPhone, pasang aplikasi ke Skrin Utama dahulu, kemudian buka semula dari ikonnya.</p><p style="margin-top:12px">Atau masukkan waktu solat ke kalendar telefon melalui butang “Masukkan ke kalendar telefon”.</p>'); return false; }
  const p = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
  if (p !== 'granted') { toast('Notifikasi disekat. Benarkan dalam tetapan pelayar.'); return false; }
  return true;
}
let tm, au;
export function bunyi(jenis) {
  if (jenis === 'senyap') return;
  if (jenis === 'azan') { au ??= new Audio(); au.src = 'https://cdn.aladhan.com/audio/adhans/a1.mp3'; au.play().catch(() => bunyi('nada')); return; }
  try {
    const c = new (window.AudioContext || window.webkitAudioContext)();
    [523.25, 659.25, 783.99].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * 0.55; o.frequency.value = f; o.connect(g).connect(c.destination); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.25, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + 1.6); o.start(t); o.stop(t + 1.7); });
  } catch { /* tiada audio */ }
}
export const hentiBunyi = () => au?.pause();

export function jadualkan() {
  clearTimeout(tm);
  const n = store.get('notif', {}), l = W.lokasi(), pilih = W.FARDU.filter((k) => n[k] !== false), awal = +n.awal || 0;
  if (asli()) {
    const semua = W.akanDatang(60, l), e = [];
    if (n.on) for (const x of semua.filter((y) => pilih.includes(y.k))) { if (awal && x.t - awal * 6e4 > Date.now()) e.push({ t: x.t - awal * 6e4, a: `${W.NAMA[x.k]} dalam ${awal} minit`, b: `Masuk waktu pada ${jam(x.min)}` }); e.push({ t: x.t, a: `Telah masuk waktu ${W.NAMA[x.k]}`, b: `${jam(x.min)}, ${l.nama}` }); }
    window.MTNative.jadual(JSON.stringify({ nama: l.nama, notif: e, waktu: semua.map((x) => ({ t: x.t, n: W.NAMA[x.k], j: jam(x.min) })) }));
    return;
  }
  if (!n.on || !pilih.length) return;
  const q = W.akanDatang(2, l, pilih).flatMap((x) => (awal ? [{ ...x, t: x.t - awal * 6e4, pra: true }, x] : [x])).filter((x) => x.t > Date.now()).sort((a, b) => a.t - b.t)[0];
  if (!q) return;
  tm = setTimeout(async () => {
    if (Date.now() < q.t - 1500) { jadualkan(); return; }
    if (Date.now() - q.t < 3e5) {
      const tajuk = q.pra ? `${W.NAMA[q.k]} dalam ${awal} minit` : `Telah masuk waktu ${W.NAMA[q.k]}`, o = { body: `${jam(q.min)}, ${l.nama}`, icon: 'icons/icon-192.png', tag: 'solat' };
      try { const r = await navigator.serviceWorker?.getRegistration(); if (r) await r.showNotification(tajuk, o); else new Notification(tajuk, o); } catch { /* disekat */ }
      if (!q.pra) bunyi(n.bunyi || 'azan'); toast(tajuk);
    }
    jadualkan();
  }, Math.min(q.t - Date.now(), 6e5));
}

export function tetapanNotif(done) {
  const n = store.get('notif', {}), app = asli();
  const sw = (id, on) => `<input class="sw" type="checkbox" role="switch" id="${id}" ${on ? 'checked' : ''}>`;
  const d = sheet('Peringatan waktu solat', `
  <label class="row"><span class="g"><b>Hidupkan peringatan</b></span>${sw('n-on', n.on)}</label>
  ${W.FARDU.map((k) => `<label class="row"><span class="g">${W.NAMA[k]}</span>${sw('n-' + k, n[k] !== false)}</label>`).join('')}
  <label class="row"><span class="g">Ingatkan lebih awal</span><select class="inp" style="width:auto" id="n-awal">${[0, 5, 10, 15, 30].map((x) => `<option value="${x}" ${+n.awal === x ? 'selected' : ''}>${x ? x + ' minit' : 'Tidak'}</option>`).join('')}</select></label>
  ${app ? '' : `<label class="row"><span class="g">Bunyi</span><select class="inp" style="width:auto" id="n-bunyi">${[['azan', 'Azan'], ['nada', 'Nada ringkas'], ['senyap', 'Senyap']].map(([v, t]) => `<option value="${v}" ${(n.bunyi || 'azan') === v ? 'selected' : ''}>${t}</option>`).join('')}</select><button class="btn alt" data-uji>Uji</button></label>`}
  <p class="note ${app ? '' : 'warn'}" style="margin:16px 0">${app ? 'Peringatan dijadualkan pada telefon untuk 60 hari akan datang dan berfungsi walaupun aplikasi ditutup.' : 'Dalam pelayar, iPhone dan Windows, peringatan ini hanya berbunyi semasa aplikasi terbuka. Untuk penggera yang sentiasa berbunyi, masukkan waktu solat ke kalendar.'}</p>
  <button class="btn alt wide" data-ics>${icon('cal')}Masukkan ke kalendar telefon</button>`, (r) => {
    const simpan = async () => {
      const v = { on: $('#n-on', r).checked, awal: +$('#n-awal', r).value, bunyi: $('#n-bunyi', r)?.value || n.bunyi };
      W.FARDU.forEach((k) => { v[k] = $('#n-' + k, r).checked; });
      if (v.on && !store.get('notif', {}).on && !(await izinNotif())) { const c = $('#n-on', r); if (c) c.checked = false; v.on = false; }
      store.set('notif', v); jadualkan(); done?.();
    };
    $$('input,select', r).forEach((x) => { x.onchange = simpan; });
    const u = $('[data-uji]', r); if (u) u.onclick = (e) => { e.preventDefault(); if (u.textContent === 'Henti') { hentiBunyi(); u.textContent = 'Uji'; } else { const b = $('#n-bunyi', r).value; bunyi(b); if (b === 'azan') u.textContent = 'Henti'; } };
    $('[data-ics]', r).onclick = eksportKalendar;
  });
  d.addEventListener('close', hentiBunyi, { once: true });
}

/* ---------- Kalendar .ics ---------- */
export function binaIcs(list, nama, awal, sumber) {
  const f = (t) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, ''), e = (s) => s.replace(/([,;\\])/g, '\\$1');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Muslim Tool//Waktu Solat//MS', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Waktu Solat'];
  for (const x of list) L.push('BEGIN:VEVENT', `UID:${x.iso}-${x.k}@muslimtool`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(x.t)}`, `DTEND:${f(x.t + 6e5)}`, `SUMMARY:${W.NAMA[x.k]}`, `LOCATION:${e(nama)}`, `DESCRIPTION:${e(sumber)}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:Waktu ${W.NAMA[x.k]}`, +awal ? `TRIGGER:-PT${awal}M` : "TRIGGER:PT0S", 'END:VALARM', 'END:VEVENT');
  return L.concat('END:VCALENDAR', '').join('\r\n');
}
export function eksportKalendar() {
  const l = W.lokasi();
  sheet('Masukkan ke kalendar', `<div class="stack"><p>Aplikasi membuat fail kalendar untuk ${esc(l.nama)}. Buka fail itu dan pilih “Add all”. Penggera akan berbunyi pada setiap waktu walaupun aplikasi ditutup.</p>
  <label class="fld"><span>Tempoh</span><select class="inp" id="i-h"><option value="30">30 hari</option><option value="90">90 hari</option><option value="400">Hingga akhir jadual</option></select></label>
  <label class="fld"><span>Penggera</span><select class="inp" id="i-a"><option value="0">Tepat pada waktunya</option><option value="5">5 minit awal</option><option value="10">10 minit awal</option><option value="15">15 minit awal</option></select></label>
  <fieldset style="border:0;padding:0"><legend style="font-weight:600;font-size:.9375rem">Waktu</legend>${W.FARDU.map((k) => `<label style="display:inline-flex;gap:8px;align-items:center;min-height:44px;margin-right:18px"><input type="checkbox" value="${k}" checked style="width:20px;height:20px;accent-color:var(--ac)">${W.NAMA[k]}</label>`).join('')}</fieldset>
  <button class="btn wide" data-ok>${icon('down')}Buat fail kalendar</button></div>`, (d) => {
    $('[data-ok]', d).onclick = () => {
      const p = $$('fieldset input:checked', d).map((x) => x.value), list = W.akanDatang(+$('#i-h', d).value, l, p);
      if (!list.length) { toast('Pilih sekurang-kurangnya satu waktu'); return; }
      simpanFail(`waktu-solat-${l.zon || 'luar-negara'}.ics`, 'text/calendar', binaIcs(list, l.nama, $('#i-a', d).value, W.hari(W.kini().iso, l).sumber)); d.close();
    };
  });
}

/* ---------- Jadual sebulan ---------- */
let bln;
export function jadual(root) {
  const l = W.lokasi(), now = W.kini(l).iso; bln ??= now.slice(0, 7);
  const [y, m] = bln.split('-').map(Number), n = new Date(y, m, 0).getDate();
  const j24 = (v) => (v == null ? '–' : store.get('jam24', false) ? `${pad(Math.floor(v / 60) % 24)}:${pad(v % 60)}` : `${(Math.floor(v / 60) % 12) || 12}:${pad(v % 60)}`);
  let est = false;
  const rows = Array.from({ length: n }, (_, i) => { const iso = `${bln}-${pad(i + 1)}`, h = W.hari(iso, l); if (l.mod === 'zon' && !h.rasmi) est = true; return `<tr class="${iso === now ? 'now' : ''}"><td>${i + 1} ${HARI[isoDow(iso)].slice(0, 3)}</td><td>${+h.hijri.slice(-2) || '–'}</td>${['imsak', 'subuh', 'syuruk', 'zohor', 'asar', 'maghrib', 'isyak'].map((k) => `<td>${j24(h.waktu[k])}</td>`).join('')}</tr>`; }).join('');
  root.innerHTML = `<div class="wrap"><div class="head"><a class="icon-btn" href="#solat" aria-label="Kembali">${icon('left')}</a><h1>Jadual sebulan</h1></div>
  <p class="mut">${esc(l.nama)}${l.zon ? `, zon ${l.zon}` : ''}</p>
  <div class="datebar" style="margin-top:10px"><button class="icon-btn" data-b="-1" aria-label="Bulan sebelumnya">${icon('left')}</button><span class="g">${BULAN[m - 1]} ${y}</span><button class="icon-btn" data-b="1" aria-label="Bulan berikutnya">${icon('right')}</button></div>
  ${est ? '<p class="note warn" style="margin-bottom:12px">Sebahagian waktu bulan ini ialah anggaran kerana jadual JAKIM belum tersedia.</p>' : ''}
  <div class="tbl"><table><thead><tr><th>Tarikh</th><th>Hijri</th><th>Imsak</th><th>Subuh</th><th>Syuruk</th><th>Zohor</th><th>Asar</th><th>Maghrib</th><th>Isyak</th></tr></thead><tbody>${rows}</tbody></table></div>
  ${window.MTNative ? '' : '<p class="gap noprint"><button class="btn alt" data-p>Cetak jadual</button></p>'}</div>`;
  $$('[data-b]', root).forEach((b) => { b.onclick = () => { const d = new Date(Date.UTC(y, m - 1 + +b.dataset.b, 1)); bln = d.toISOString().slice(0, 7); jadual(root); }; });
  const p = $('[data-p]', root); if (p) p.onclick = () => print();
}
