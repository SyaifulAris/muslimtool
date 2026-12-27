import { $, icon, esc, toast } from './util.js';
import * as W from './waktu.js';
import { declination } from '../vendor/solat-lib.js';
import { pilihLokasi, kesan } from './solat.js';

let buang, arahKini = null, getar = false;
const beza = (a, b) => ((a - b + 540) % 360) - 180;

/* Arah kompas daripada orientasi peranti, dengan pembetulan condong (rumus W3C) */
export function arahDaripada(alpha, beta, gamma) {
  const R = Math.PI / 180, x = beta * R, y = gamma * R, z = alpha * R;
  const A = -Math.cos(z) * Math.sin(y) - Math.sin(z) * Math.sin(x) * Math.cos(y);
  const B = -Math.sin(z) * Math.sin(y) + Math.cos(z) * Math.sin(x) * Math.cos(y);
  if (Math.abs(beta) < 25 && Math.abs(gamma) < 25) return (360 - alpha) % 360; // telefon mendatar
  return (Math.atan2(A, B) / R + 360) % 360;
}

export function render(root) {
  buang?.();
  const l = W.lokasi(), { lat, lon } = W.koordinat(l), q = W.kiblat(lat, lon);
  let dek = 0; try { dek = declination(lat, lon); } catch { /* guna 0 */ }
  const s = W.matahari(Date.now(), lat, lon), siang = s.alt > 3;
  const ticks = Array.from({ length: 72 }, (_, i) => `<line x1="180" x2="180" y1="18" y2="${i % 18 ? (i % 6 ? 26 : 32) : 36}" transform="rotate(${i * 5} 180 180)" stroke="var(--mut)" stroke-width="${i % 6 ? 1 : 2}"/>`).join('');
  const huruf = [['U', 0], ['T', 90], ['S', 180], ['B', 270]].map(([h, d]) => `<g transform="rotate(${d} 180 180)"><text x="180" y="54" class="hrf" data-d="${d}">${h}</text></g>`).join('');
  root.innerHTML = `<div class="wrap"><div class="head"><h1>Arah kiblat</h1><button class="icon-btn" data-loc aria-label="Tukar lokasi">${icon('pin')}</button></div>
  <p class="kstat" id="ks" aria-live="polite">${Math.round(q.arah)}° dari utara</p>
  <svg class="dial" viewBox="0 0 360 360" role="img" aria-label="Kiblat ${Math.round(q.arah)} darjah dari utara sebenar">
    <path d="M180 0l9 13h-18z" fill="var(--ink)"/>
    <g id="dial"><circle cx="180" cy="180" r="164" fill="var(--sf)"/>${ticks}${huruf}
      ${siang ? `<g transform="rotate(${s.az} 180 180)" id="mth"><circle cx="180" cy="92" r="11" fill="#e9a92b"/><g transform="rotate(${-s.az} 180 92)"><text x="180" y="112" style="font-size:12px;font-weight:600">Matahari</text></g></g>` : ''}
      <g transform="rotate(${q.arah} 180 180)"><path d="M180 78L191 180H169z" fill="var(--brass)"/>
        <g transform="translate(180 48)"><rect x="-17" y="-17" width="34" height="34" rx="2" fill="#141414"/><rect x="-17" y="-8" width="34" height="5" fill="#d9a93f"/><rect x="3" y="3" width="8" height="14" fill="#d9a93f"/></g></g>
    </g><circle cx="180" cy="180" r="9" fill="var(--ink)"/></svg>
  <div id="kb" style="text-align:center;margin-bottom:20px"></div>
  <div class="facts"><div><b>${q.arah.toFixed(1)}°</b><span class="sm mut">kiblat</span></div><div><b id="kh">–</b><span class="sm mut">arah telefon</span></div><div><b>${Math.round(q.km).toLocaleString('ms-MY')} km</b><span class="sm mut">ke Kaabah</span></div></div>
  <section><h2>Guna matahari</h2><p>${siang ? panduMatahari(q.arah, s.az) : 'Matahari berada di bawah atau hampir dengan ufuk sekarang. Kaedah ini boleh digunakan pada waktu siang.'}</p>
  <p class="mut sm" style="margin-top:8px">Setiap tahun sekitar 28 Mei (5:16 petang) dan 16 Julai (5:28 petang) waktu Malaysia, matahari berada tepat di atas Kaabah. Ketika itu, arah matahari ialah arah kiblat.</p></section>
  <section><h2>Supaya tepat</h2><p>Letak telefon mendatar, jauhi besi, magnet dan sarung bermagnet. Jika arah bergerak-gerak, gerakkan telefon membentuk angka 8. Kompas telefon boleh tersasar beberapa darjah, jadi bandingkan dengan arah saf masjid atau surau berdekatan.</p>
  <p class="mut sm" style="margin-top:8px">Lokasi: ${esc(l.nama)}${l.lat == null ? ' (titik tengah zon; kesan lokasi untuk lebih tepat)' : ''}. Beza utara magnet: ${dek.toFixed(1)}°.</p>
  ${l.lat == null ? `<p style="margin-top:12px"><button class="btn alt" data-gps>${icon('gps')}Kesan lokasi saya</button></p>` : ''}</section></div>`;
  $('[data-loc]', root).onclick = () => pilihLokasi(() => render(root));
  const g = $('[data-gps]', root); if (g) g.onclick = () => kesan(g, () => render(root));

  const dial = $('#dial'), ks = $('#ks'), kh = $('#kh'), kb = $('#kb');
  let ada = false; arahKini = null;
  const kemas = (mag) => {
    ada = true; const t = (mag + dek + 360) % 360;
    arahKini = arahKini == null ? t : (arahKini + beza(t, arahKini) * 0.22 + 360) % 360;
    dial.setAttribute('transform', `rotate(${-arahKini} 180 180)`);
    dial.querySelectorAll('.hrf').forEach((x) => x.setAttribute('transform', `rotate(${arahKini - x.dataset.d} 180 54)`));
    const b = beza(q.arah, arahKini), ok = Math.abs(b) <= 3;
    ks.textContent = ok ? 'Anda menghadap kiblat' : `Pusing ${Math.round(Math.abs(b))}° ke ${b > 0 ? 'kanan' : 'kiri'}`;
    ks.classList.toggle('ok', ok); kh.textContent = `${Math.round(arahKini) % 360}°`;
    if (ok && !getar) navigator.vibrate?.(60); getar = ok;
  };
  const skrin = () => screen.orientation?.angle ?? window.orientation ?? 0;
  const onO = (e) => {
    if (e.webkitCompassHeading != null && e.webkitCompassHeading >= 0) kemas((e.webkitCompassHeading + skrin()) % 360);
    else if (e.alpha != null && (e.type === 'deviceorientationabsolute' || e.absolute)) kemas((arahDaripada(e.alpha, e.beta, e.gamma) + skrin()) % 360);
  };
  const pasang = () => { addEventListener('deviceorientationabsolute', onO); addEventListener('deviceorientation', onO); setTimeout(() => { if (!ada && kb.isConnected) kb.innerHTML = '<p class="mut">Tiada kompas pada peranti ini. Dail menunjukkan utara di atas. Gunakan kaedah matahari di bawah.</p>'; }, 2500); };
  buang = () => { removeEventListener('deviceorientationabsolute', onO); removeEventListener('deviceorientation', onO); };
  if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) {
    kb.innerHTML = `<button class="btn">${icon('compass')}Hidupkan kompas</button>`;
    kb.firstChild.onclick = async () => { try { if (await DeviceOrientationEvent.requestPermission() === 'granted') { kb.innerHTML = ''; pasang(); } else toast('Kebenaran kompas ditolak. Tutup dan buka semula aplikasi untuk mencuba lagi.'); } catch { toast('Kompas tidak dapat dihidupkan'); } };
  } else pasang();
}
export const tutup = () => { buang?.(); buang = null; };

export function panduMatahari(kiblat, az) {
  const b = beza(kiblat, az), n = Math.round(Math.abs(b));
  if (n <= 3) return 'Arah matahari sekarang ialah arah kiblat.';
  return `Berdiri menghadap arah matahari (jangan pandang terus), kemudian pusing <b>${n}° ke ${b > 0 ? 'kanan' : 'kiri'}</b>. ${n > 80 && n < 100 ? 'Itu hampir tepat ke sisi anda.' : n > 165 ? 'Matahari hampir tepat di belakang anda.' : ''}`;
}
