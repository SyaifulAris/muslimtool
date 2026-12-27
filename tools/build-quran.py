# Tukar teks Tanzil (Uthmani) dan terjemahan QuranEnc kepada tatasusunan ringkas. Tiada perkataan diubah.
import json,sys,urllib.request
out=sys.argv[1]; REV='main'
B=f'https://raw.githubusercontent.com/risan/quran-json/{REV}/data/'
g=lambda p:json.loads(urllib.request.urlopen(B+p,timeout=60).read().decode())
def conv(p):
    d=g(p); d=d.get('quran',d) if isinstance(d,dict) and 'quran' in d else d
    r=[[v['text'] for v in sorted(d[str(i)],key=lambda v:v['verse'])] for i in range(1,115)]
    assert sum(map(len,r))==6236; return r
for n,p in (('ar','tanzil/uthmani.json'),('ms','quranenc/malay_basumayyah.json')):
    json.dump(conv(p),open(f'{out}/{n}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
