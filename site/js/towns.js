/* Bandar rujukan bagi setiap zon JAKIM. Entri pertama setiap zon ialah titik kiraan zon itu.
   Digunakan untuk mencari zon apabila tiada internet; dengan internet, sempadan daerah sebenar digunakan. */
const T = `
JHR01|Pulau Aur|2.45|104.52;Pulau Pemanggil|2.58|104.33
JHR02|Johor Bahru|1.49|103.74;Kota Tinggi|1.74|103.90;Mersing|2.43|103.84;Kulai|1.66|103.60;Pasir Gudang|1.47|103.90;Pengerang|1.37|104.10;Bandar Penawar|1.55|104.23;Jemaluang|2.27|103.86;Endau (Johor)|2.63|103.63;Iskandar Puteri|1.42|103.63;Felda Tenggaroh|2.10|103.95;Ulu Tiram|1.60|103.82;Sedili|1.93|104.10;Bandar Tenggara|1.83|103.64;Sedenak|1.72|103.52;Kahang Timur|2.25|103.70
JHR03|Kluang|2.03|103.32;Pontian|1.49|103.39;Kahang|2.23|103.55;Renggam|1.88|103.40;Simpang Renggam|1.83|103.31;Paloh|2.19|103.20;Benut|1.65|103.26;Pekan Nanas|1.51|103.52;Kukup|1.33|103.45;Layang-Layang|1.82|103.47;Niyor|2.10|103.28
JHR04|Batu Pahat|1.85|102.93;Muar|2.04|102.57;Segamat|2.51|102.82;Gemas Johor|2.60|102.62;Tangkak|2.27|102.55;Labis|2.39|103.02;Yong Peng|2.01|103.06;Chaah|2.25|103.04;Pagoh|2.15|102.77;Bekok|2.32|103.13;Ayer Hitam|1.92|103.18;Rengit|1.68|103.15;Batu Anam|2.57|102.71;Jementah|2.44|102.68;Buloh Kasap|2.55|102.76;Bukit Gambir|2.18|102.65;Senggarang|1.74|103.05;Parit Sulong|1.98|102.88;Pekan Air Panas|2.48|103.05;Ledang|2.37|102.62;Lenga|2.27|102.82
KDH01|Alor Setar|6.12|100.37;Jitra|6.27|100.42;Kubang Pasu|6.40|100.45;Changlun|6.43|100.43;Pokok Sena|6.17|100.52;Kuala Kedah|6.10|100.29;Bukit Kayu Hitam|6.51|100.42;Ayer Hitam Kedah|6.25|100.22;Langgar|6.11|100.46
KDH02|Sungai Petani|5.65|100.49;Yan|5.80|100.37;Pendang|5.99|100.48;Guar Chempedak|5.86|100.45;Kota Kuala Muda|5.58|100.34;Tobiar|5.91|100.55;Merbok|5.72|100.38;Sungai Tiang|6.00|100.62;Bukit Selambau|5.68|100.60
KDH03|Kuala Nerang|6.26|100.61;Sik|5.81|100.74;Padang Sanai|6.34|100.69;Jeniang|5.82|100.63;Naka|6.12|100.65;Pedu|6.24|100.78
KDH04|Baling|5.68|100.92;Kupang|5.65|100.85;Kuala Ketil|5.60|100.65;Tawar|5.62|100.76;Siong|5.75|100.92
KDH05|Kulim|5.37|100.56;Bandar Baharu|5.13|100.50;Serdang Kedah|5.21|100.61;Lunas|5.42|100.54;Padang Serai|5.51|100.55;Mahang|5.35|100.72;Karangan|5.43|100.63
KDH06|Langkawi|6.35|99.80;Kuah|6.32|99.85;Pantai Cenang|6.29|99.73
KDH07|Puncak Gunung Jerai|5.787|100.434
KTN01|Kota Bharu|6.13|102.24;Bachok|6.07|102.40;Machang|5.76|102.22;Pasir Mas|6.05|102.14;Pasir Puteh|5.83|102.40;Tanah Merah|5.81|102.15;Tumpat|6.20|102.17;Kuala Krai|5.53|102.20;Rantau Panjang|6.02|101.98;Manek Urai|5.38|102.24;Dabong|5.38|102.02;Chiku|4.95|102.18;Laloh|5.30|102.28
KTN02|Gua Musang|4.88|101.97;Jeli|5.70|101.84;Lojing|4.66|101.50;Bertam|5.10|102.03;Batu Melintang|5.70|101.72;Ayer Lanas|5.77|101.89;Pos Blau|4.75|101.72;Kuala Betis|4.89|101.77;Kuala Balah|5.45|101.89;Pos Gob|5.20|101.60
MLK01|Bandaraya Melaka|2.19|102.25;Alor Gajah|2.38|102.21;Jasin|2.31|102.43;Masjid Tanah|2.35|102.11;Merlimau|2.15|102.43;Selandar|2.38|102.38
NGS01|Tampin|2.47|102.23;Bahau|2.81|102.40;Gemas|2.58|102.61;Jempol|2.90|102.40;Rompin (N. Sembilan)|2.71|102.51;Gemencheh|2.52|102.39;Serting|2.93|102.45
NGS02|Kuala Pilah|2.74|102.25;Jelebu|2.95|102.07;Rembau|2.59|102.09;Kuala Klawang|2.94|102.06;Titi|3.00|102.06;Chengkau|2.58|102.13;Seri Menanti|2.69|102.16;Johol|2.60|102.27
NGS03|Seremban|2.73|101.94;Port Dickson|2.52|101.80;Nilai|2.82|101.80;Lukut|2.57|101.82;Senawang|2.70|101.99;Linggi|2.49|102.00;Lenggeng|2.85|101.93;Teluk Kemang|2.45|101.86;Mantin|2.82|101.90
PHG01|Pulau Tioman|2.79|104.17
PHG02|Kuantan|3.81|103.33;Pekan|3.49|103.39;Muadzam Shah|3.07|103.08;Gambang|3.71|103.10;Sungai Lembing|3.92|103.03;Nenasi|3.13|103.44;Chini|3.37|102.95;Keratong|2.92|102.90;Bukit Ibam|3.15|102.97;Balok|3.94|103.38;Kuala Rompin Utara|2.95|103.42;Bandar Tun Razak|2.85|102.95
PHG03|Temerloh|3.45|102.42;Jerantut|3.94|102.36;Maran|3.58|102.77;Bera|3.27|102.45;Chenor|3.49|102.60;Jengka|3.77|102.55;Mentakab|3.49|102.35;Kuala Tahan|4.38|102.40;Triang|3.25|102.42;Kemayan|3.13|102.37;Lanchang|3.50|102.19;Kerdau|3.57|102.36;Karak Setia|3.42|102.62;Tembeling|4.13|102.42
PHG04|Raub|3.79|101.86;Bentong|3.52|101.91;Kuala Lipis|4.18|102.05;Benta|4.02|101.97;Karak|3.41|102.04;Padang Tengku|4.24|101.98;Merapoh|4.69|102.00;Sungai Koyan|4.17|101.78;Penjom|4.17|102.00;Dong|3.91|101.87;Telom|4.37|101.65
PHG05|Genting Sempah|3.35|101.79;Janda Baik|3.33|101.86;Bukit Tinggi|3.35|101.83
PHG06|Cameron Highlands|4.47|101.38;Genting Highlands|3.42|101.79;Bukit Fraser|3.71|101.74;Ringlet|4.41|101.38;Kampung Raja|4.57|101.41
PHG07|Kuala Rompin|2.80|103.49;Endau|2.66|103.62;Pontian Rompin|2.95|103.45
PLS01|Kangar|6.44|100.20;Arau|6.43|100.27;Padang Besar|6.66|100.32;Kuala Perlis|6.40|100.13;Kaki Bukit|6.64|100.21
PNG01|George Town|5.41|100.33;Bukit Mertajam|5.36|100.46;Kepala Batas|5.52|100.43;Nibong Tebal|5.17|100.48;Balik Pulau|5.35|100.23;Butterworth|5.40|100.37;Bayan Lepas|5.30|100.26
PRK01|Tapah|4.20|101.26;Tanjung Malim|3.69|101.52;Slim River|3.83|101.40;Bidor|4.11|101.29;Sungkai|3.99|101.31
PRK02|Ipoh|4.60|101.09;Kuala Kangsar|4.77|100.94;Sungai Siput|4.82|101.07;Batu Gajah|4.47|101.04;Kampar|4.31|101.15;Manong|4.60|100.87;Gopeng|4.47|101.17;Lasah|4.95|101.12;Tanjung Rambutan|4.67|101.16
PRK03|Gerik|5.42|101.13;Lenggong|5.11|100.97;Pengkalan Hulu|5.71|100.99;Klian Intan|5.60|101.02
PRK04|Temengor|5.33|101.35;Belum|5.75|101.45;Banding|5.55|101.35
PRK05|Teluk Intan|4.02|101.02;Kampung Gajah|4.18|100.94;Bagan Datuk|3.99|100.78;Seri Iskandar|4.36|100.97;Beruas|4.50|100.78;Parit|4.47|100.91;Lumut|4.23|100.63;Sitiawan|4.21|100.70;Pulau Pangkor|4.22|100.57;Hutan Melintang|3.88|100.93;Langkap|4.08|101.14;Ayer Tawar|4.30|100.75;Pantai Remis|4.45|100.63
PRK06|Taiping|4.85|100.74;Selama|5.22|100.69;Bagan Serai|5.01|100.53;Parit Buntar|5.13|100.49;Kuala Kurau|5.00|100.43;Batu Kurau|4.98|100.80;Trong|4.70|100.71;Kuala Sepetang|4.83|100.63;Kuala Gula|4.93|100.47
PRK07|Bukit Larut|4.862|100.793
SBH01|Bandar Sandakan|5.84|118.12;Bukit Garam|5.57|117.92;Semawang|5.70|118.05;Sukau|5.51|118.30;Temanggong|5.65|118.30;Tambisan|5.45|119.10;Kota Kinabatangan|5.55|118.00
SBH02|Beluran|5.90|117.55;Telupid|5.63|117.12;Pinangah|5.22|116.83;Terusan|6.15|117.40;Kuamut|5.08|117.55;Tongod|5.27|116.97;Paitan|6.35|117.30
SBH03|Lahad Datu|5.03|118.33;Kunak|4.68|118.25;Semporna|4.48|118.61;Silabukan|5.05|118.55;Sahabat|5.10|119.10;Tungku|5.00|118.88
SBH04|Bandar Tawau|4.24|117.89;Kalabakan|4.42|117.48;Balong|4.45|118.05;Merotai|4.38|117.80;Pulau Sebatik|4.17|117.85
SBH05|Kudat|6.88|116.85;Kota Marudu|6.49|116.74;Pitas|6.71|117.03;Pulau Banggi|7.25|117.17;Matunggong|6.68|116.80
SBH06|Gunung Kinabalu|6.075|116.559
SBH07|Kota Kinabalu|5.98|116.07;Ranau|5.95|116.66;Kota Belud|6.35|116.43;Tuaran|6.18|116.23;Penampang|5.92|116.12;Papar|5.73|115.93;Kundasang|5.99|116.57;Putatan|5.89|116.05;Kimanis|5.60|115.90
SBH08|Keningau|5.34|116.16;Tambunan|5.67|116.36;Nabawan|5.05|116.44;Pensiangan|4.55|116.32;Sook|5.15|116.30;Sepulut|4.72|116.47
SBH09|Beaufort|5.35|115.75;Kuala Penyu|5.57|115.60;Sipitang|5.08|115.55;Tenom|5.12|115.94;Membakut|5.47|115.80;Weston|5.22|115.60;Long Pasia|4.40|115.72;Menumbok|5.30|115.37;Kemabong|4.92|115.92
SGR01|Shah Alam|3.07|101.52;Petaling Jaya|3.10|101.63;Gombak|3.25|101.65;Rawang|3.32|101.58;Kajang|2.99|101.79;Sepang|2.69|101.75;Hulu Langat|3.11|101.82;Kuala Kubu Bharu|3.56|101.66;Bangi|2.92|101.78;Semenyih|2.95|101.84;Batang Kali|3.47|101.64;Subang Jaya|3.05|101.58;Selayang|3.24|101.65;Cyberjaya|2.92|101.65;Kalumpang|3.63|101.57;Ampang|3.15|101.76;Puchong|3.02|101.62;Sungai Buloh|3.21|101.58;KLIA|2.75|101.71;Serendah|3.37|101.60;Seri Kembangan|3.02|101.71;Bukit Beruntung|3.43|101.56;Dengkil|2.86|101.68
SGR02|Kuala Selangor|3.34|101.25;Sabak Bernam|3.77|100.99;Sekinchan|3.50|101.10;Tanjong Karang|3.42|101.18;Bestari Jaya|3.38|101.41;Sungai Besar|3.67|100.99;Ijok|3.32|101.41;Puncak Alam|3.23|101.42;Jeram|3.22|101.31;Saujana Utama|3.21|101.48
SGR03|Klang|3.04|101.45;Banting|2.81|101.50;Pelabuhan Klang|3.00|101.40;Kapar|3.14|101.38;Jenjarom|2.88|101.50;Morib|2.75|101.44;Meru|3.14|101.44;Telok Panglima Garang|2.92|101.47;Pulau Carey|2.87|101.37;Tanjong Sepat|2.66|101.56
SWK01|Limbang|4.75|115.01;Lawas|4.85|115.40;Sundar|4.88|115.21;Trusan|4.78|115.27;Ba'kelalan|3.97|115.62;Nanga Medamit|4.47|114.93
SWK02|Miri|4.40|113.99;Niah|3.87|113.72;Bekenu|4.05|113.84;Marudi|4.18|114.32;Sibuti|3.98|113.75;Beluru|3.93|114.10;Mulu|4.05|114.81;Long Lama|3.77|114.40;Bario|3.73|115.47;Batu Niah|3.80|113.75;Long Akah|3.32|114.78
SWK03|Bintulu|3.17|113.04;Belaga|2.70|113.78;Tatau|2.88|112.85;Sebauh|3.11|113.27;Suai|3.80|113.60;Pandan|3.13|113.36;Sungai Asap|2.95|113.90;Bakun|2.75|114.05;Murum|2.65|114.35
SWK04|Sibu|2.29|111.83;Mukah|2.90|112.09;Dalat|2.74|111.94;Song|2.01|112.55;Kanowit|2.10|112.15;Kapit|2.02|112.94;Balingian|2.92|112.54;Igan|2.82|111.71;Oya|2.86|111.88;Selangau|2.52|112.33;Nanga Merit|2.27|113.10
SWK05|Sarikei|2.13|111.52;Bintangor|2.17|111.63;Matu|2.68|111.53;Daro|2.52|111.43;Julau|2.02|111.91;Rajang|2.15|111.23;Belawai|2.23|111.21;Pakan|1.88|111.70;Tanjung Manis|2.13|111.33
SWK06|Sri Aman|1.24|111.46;Lubok Antu|1.04|111.83;Betong|1.41|111.53;Saratok|1.74|111.35;Kabong|1.80|111.12;Debak|1.58|111.43;Roban|1.88|111.36;Spaoh|1.52|111.45;Pusa|1.63|111.28;Lingga|1.35|111.17;Pantu|1.13|111.10;Engkilili|1.13|111.67;Batang Ai|1.20|111.95
SWK07|Kota Samarahan|1.46|110.49;Serian|1.17|110.57;Simunjan|1.39|110.75;Sebuyau|1.51|110.93;Meludam|1.66|111.02;Asajaya|1.55|110.57;Tebedu|1.02|110.36;Gedong|1.27|110.68;Balai Ringin|1.05|110.75
SWK08|Kuching|1.55|110.34;Bau|1.42|110.15;Lundu|1.67|109.85;Sematan|1.81|109.77;Santubong|1.73|110.32;Padawan|1.28|110.28
SWK09|Kampung Patarikan|4.83|115.30
TRG01|Kuala Terengganu|5.33|103.14;Marang|5.21|103.21;Kuala Nerus|5.39|103.08;Batu Rakit|5.45|103.05;Wakaf Tapai|5.14|103.10
TRG02|Jerteh|5.74|102.49;Kuala Besut|5.83|102.55;Setiu|5.52|102.74;Permaisuri|5.53|102.75;Sungai Tong|5.36|102.88;Penarik|5.62|102.82;Jabi|5.68|102.56
TRG03|Kuala Berang|5.07|103.01;Tasik Kenyir|5.00|102.65;Ajil|5.08|103.09;Pulau Hulu Kenyir|4.75|102.70
TRG04|Dungun|4.76|103.42;Kemaman|4.23|103.42;Kerteh|4.52|103.45;Paka|4.64|103.44;Bukit Besi|4.76|103.18;Ketengah Jaya|4.63|103.02;Cukai|4.24|103.41;Cheneh|4.32|103.20;Al-Muktafi Billah Shah|4.65|103.12;Pasir Raja|4.75|102.95
WLY01|Kuala Lumpur|3.14|101.69;Putrajaya|2.93|101.69;Cheras|3.09|101.73;Kepong|3.21|101.64;Setiawangsa|3.17|101.74;Bukit Jalil|3.06|101.68;Wangsa Maju|3.20|101.74;Bangsar|3.13|101.67
WLY02|Labuan|5.29|115.24`;
export const TOWNS = T.trim().split('\n').flatMap((l) => { const [z, ...r] = l.split('|'); return r.join('|').split(';').map((x) => { const [n, a, b] = x.split('|'); return { zone: z, name: n, lat: +a, lon: +b }; }); });
export const titik = (zone) => TOWNS.find((t) => t.zone === zone);
export const jarak = (a, b, c, d) => { const p = Math.PI / 180, h = Math.sin((c - a) * p / 2) ** 2 + Math.cos(a * p) * Math.cos(c * p) * Math.sin((d - b) * p / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
export const terdekat = (lat, lon) => TOWNS.reduce((m, t) => { const d = jarak(lat, lon, t.lat, t.lon); return d < m.km ? { ...t, km: d } : m; }, { km: Infinity });
