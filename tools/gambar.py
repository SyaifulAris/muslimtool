# Potong dan mampatkan gambar Wikimedia Commons untuk muka depan. Guna: python3 tools/gambar.py <folder jpg> <folder site/img>
# Kredit dan lesen setiap gambar: site/js/muka.js (GAMBAR)
import sys, os
from PIL import Image
src, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
# nama: (kiri, atas, kanan, bawah) sebagai pecahan, lebar akhir
POTONG = {
    'subuh': (0.12, 0, 1, 1, 1300), 'syuruk': (0, 0.08, 1, 0.92, 1100), 'zohor': (0, 0, 1, 1, 1300), 'asar': (0.12, 0, 1, 1, 1300),
    'maghrib': (0.1, 0, 1, 1, 1300), 'isyak': (0, 0, 1, 1, 1300), 'quran': (0.02, 0.02, 0.98, 0.98, 1000), 'hadis': (0, 0.05, 1, 0.95, 1000),
}
for n, (a, b, c, d, w) in POTONG.items():
    im = Image.open(f'{src}/{n}.jpg').convert('RGB')
    im = im.crop((int(a * im.width), int(b * im.height), int(c * im.width), int(d * im.height)))
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(f'{out}/{n}.webp', quality=74, method=6)
    print(n, im.size, os.path.getsize(f'{out}/{n}.webp'))
