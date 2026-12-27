# Bina site/data/pilihan.json: ayat dan hadis pilihan muka depan.
# Ayat disalin terus daripada data al-Quran aplikasi. Hadis disalin daripada Hadis 40 dalam app surau (bahagian matan sahaja).
# Guna: python3 tools/pilihan.py <hadis40.json> <site/data>
import json, sys
H = {h['no']: h for h in json.load(open(sys.argv[1], encoding='utf-8'))}
D = sys.argv[2]
AR = json.load(open(f'{D}/quran/ar.json', encoding='utf-8')); MS = json.load(open(f'{D}/quran/ms.json', encoding='utf-8')); SU = json.load(open(f'{D}/quran/surah.json', encoding='utf-8'))
AYAT = [(94, 5, 6, 'Bersama kesukaran ada kemudahan'), (13, 28, 28, 'Hati tenang dengan zikir'), (2, 186, 186, 'Allah sentiasa hampir'), (14, 7, 7, 'Syukur menambah nikmat'), (2, 153, 153, 'Sabar dan solat'), (39, 53, 53, 'Jangan berputus asa'), (9, 51, 51, 'Bertawakal kepada Allah'), (25, 74, 74, 'Doa untuk keluarga'), (3, 139, 139, 'Jangan lemah dan berdukacita'), (29, 69, 69, 'Bersungguh-sungguh'), (33, 41, 41, 'Banyakkan berzikir'), (49, 10, 10, 'Orang beriman bersaudara'), (49, 13, 13, 'Saling mengenali'), (50, 16, 16, 'Lebih dekat daripada urat leher'), (55, 60, 60, 'Kebaikan dibalas kebaikan'), (59, 18, 18, 'Bersedia untuk hari esok'), (62, 10, 10, 'Bekerja dan mengingati Allah'), (64, 11, 11, 'Allah memimpin hati'), (93, 5, 5, 'Sehingga engkau reda'), (99, 7, 7, 'Kebaikan seberat zarah'), (20, 14, 14, 'Solat untuk mengingati Allah'), (29, 45, 45, 'Solat mencegah kemungkaran'), (23, 1, 2, 'Khusyuk dalam solat'), (103, 1, 3, 'Demi masa'), (51, 56, 56, 'Tujuan penciptaan'), (2, 45, 45, 'Mohon pertolongan'), (2, 152, 152, 'Ingatlah kepada-Ku'), (16, 97, 97, 'Kehidupan yang baik'), (7, 204, 204, 'Dengarkan al-Quran'), (40, 60, 60, 'Berdoalah kepada-Ku')]
# nombor hadis: (awal matan, akhir matan)
HADIS = {7: ('الدِّينُ النَّصِيحَةُ', 'وَعَامَّتِهِمْ'), 11: ('دَعْ مَا', 'لَا يُرِيبُك'), 12: ('مِنْ حُسْنِ', 'لَا يَعْنِيهِ'), 13: ('لَا يُؤْمِنُ', 'لِنَفْسِهِ'), 15: ('مَنْ كَانَ يُؤْمِنُ', 'ضَيْفَهُ'), 16: ('أَنَّ رَجُلًا', None), 18: ('اتَّقِ اللَّهَ', 'بِخُلُقٍ حَسَنٍ'), 21: ('قُلْت: يَا رَسُولَ', 'ثُمَّ اسْتَقِمْ'), 26: ('كُلُّ سُلَامَى', 'عَنْ الطَّرِيقِ صَدَقَةٌ'), 31: ('جَاءَ رَجُلٌ', 'يُحِبَّك النَّاسُ'), 32: ('لَا ضَرَرَ', 'وَلَا ضِرَارَ'), 34: ('مَنْ رَأَى', 'أَضْعَفُ الْإِيمَانِ'), 39: ('إنَّ اللَّهَ تَجَاوَزَ', 'اسْتُكْرِهُوا عَلَيْهِ')}
import unicodedata
def cari(A, x, mula=0):
    # Padanan tanpa tanda baris; pulangkan kedudukan (awal, akhir) dalam teks asal
    idx = [i for i, c in enumerate(A) if not unicodedata.combining(c)]
    a = ''.join(A[i] for i in idx); q = ''.join(c for c in x if not unicodedata.combining(c))
    s = next(k for k, i in enumerate(idx) if i >= mula); j = a.index(q, s); e = j + len(q)
    return idx[j], (idx[e] if e < len(idx) else len(A))
out = []
for s, a, b, t in AYAT:
    ar = []
    for i in range(a, b + 1):
        x = AR[s - 1][i - 1]
        ar.append([' '.join(x.split(' ')[4:]) if i == 1 and s not in (1, 9) else x, i])
    out.append({'j': 'ayat', 't': t, 'r': [s, a, b], 'ar': ar, 'ms': ' '.join(MS[s - 1][i - 1] for i in range(a, b + 1)), 's': f'{SU[s - 1][0]} {s}:{a}' + (f'–{b}' if b > a else '')})
for n, (x, y) in HADIS.items():
    h = H[n]; A = h['ar'].replace('<br>', ' ').replace('"', ''); i = cari(A, x)[0]
    k = A.index('رَوَاهُ', i) if y is None else cari(A, y, i)[1]
    out.append({'j': 'hadis', 't': h['tema'], 'n': n, 'ar': A[i:k].strip().rstrip('". ').strip(), 'ms': h['terjemahan'], 's': h['sumber'], 'p': h['perawi']})
json.dump(out, open(f'{D}/pilihan.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(out), 'pilihan')
