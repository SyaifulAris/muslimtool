# Muslim Tool

Aplikasi harian Muslim untuk **iPhone, Windows dan Android** — percuma, tanpa iklan, tanpa akaun.

**Buka aplikasi: <https://syaifularis.github.io/muslimtool/>**

## Ciri

| Bahagian | Apa yang ada |
|---|---|
| Muka depan | Jam sebenar (digital atau analog), gambar masjid mengikut waktu solat, ayat al-Quran dan hadis pilihan dengan terjemahan |
| Waktu solat | Jadual rasmi JAKIM e-Solat untuk 60 zon, disimpan dalam aplikasi supaya boleh dibaca tanpa internet; kira detik ke waktu berikut; jadual bulanan; waktu dhuha dan sepertiga malam |
| Luar negara | Cari mana-mana bandar; waktu dikira pada peranti mengikut kaedah rantau (pustaka adhan) |
| Peringatan | Fail kalendar (.ics) dengan penggera untuk iPhone, Windows dan Android; notifikasi asli dan widget dalam APK Android |
| Kiblat | Kompas dengan pembetulan utara magnet, dan kaedah matahari untuk komputer tanpa kompas |
| Al-Quran | 114 surah, terjemahan Basmeih, audio lima qari, carian, penanda, sambung bacaan; pembaca PDF mushaf sendiri |
| Zikir & doa | Kaunter tasbih, zikir selepas solat, pagi dan petang, doa harian |
| Kalendar Hijrah | Tarikh penting dan hari puasa sunat berdasarkan takwim JAKIM |
| Rekod & zakat | Jejak solat harian, kaunter qada, kalkulator zakat |

## Pasang

- **iPhone / iPad:** buka pautan di Safari → butang Kongsi → *Add to Home Screen*.
- **Android:** buka di Chrome → menu ⋮ → *Install app*. Untuk notifikasi azan automatik, pasang APK daripada halaman [Releases](https://github.com/SyaifulAris/muslimtool/releases/latest).
- **Windows:** buka di Edge atau Chrome → ikon pasang pada bar alamat.

## Data dan sumber

- Waktu solat: [JAKIM e-Solat](https://www.e-solat.gov.my/), dengan [api.waktusolat.app](https://api.waktusolat.app/) sebagai sandaran dan untuk padanan GPS kepada zon. GitHub Actions mengemas kini jadual setiap bulan.
- Teks al-Quran: [Tanzil](https://tanzil.net) (Uthmani), CC BY 3.0, tanpa sebarang pindaan.
- Terjemahan: Abdullah Muhammad Basmeih, [QuranEnc.com](https://quranenc.com/en/browse/malay_basumayyah) v1.0.0.
- Audio: [EveryAyah](https://everyayah.com). Azan: [AlAdhan](https://aladhan.com). Carian bandar: [Open-Meteo](https://open-meteo.com).
- Gambar: Wikimedia Commons (CC0, CC BY, CC BY-SA); kredit penuh dalam *Lagi → Tentang*. Hadis: Hadis 40 Imam al-Nawawi, terjemahan menunggu semakan.
- Pustaka: adhan (MIT), geomagnetism (Apache-2.0), PDF.js (Apache-2.0), fon Amiri Quran dan Plus Jakarta Sans (OFL).

Idea asal: [ihsanmyhealth-art/muslimtool](https://github.com/ihsanmyhealth-art/muslimtool). Aplikasi ini ditulis semula sepenuhnya; tiada kod asal disalin.

## Privasi

Semua tetapan, penanda, rekod solat dan PDF kekal pada peranti. Koordinat GPS dibundarkan sebelum dihantar kepada api.waktusolat.app untuk mencari zon.

## Struktur

```
site/       aplikasi web (PWA), tanpa langkah binaan
android/    pembalut Android: notifikasi waktu solat dan widget
tools/      skrip kemas kini jadual dan ujian
```
