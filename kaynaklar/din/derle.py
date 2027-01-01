#!/usr/bin/env python3
"""Ders içeriğini derler: kaynak/*.md → <ders>.json   (biçim, Fen'dekinin aynısıdır)

Kullanım:  python3 kaynaklar/<ders>/derle.py

Her konu dosyası şu biçimde yazılır:

    # Konu adı
    id: mat-1
    unite: 1 | Tema adı
    kodlar: MAT.5.3.1, MAT.5.3.2
    haftalar: 1-8

    ## Çalışma notu
    (markdown)

    ## Test 1
    1. [MAT.5.3.1 | kolay] Soru kökü (birden çok satır ve boş satır olabilir)
       + doğru cevap
       - yanlış
       - yanlış
       - yanlış
       > açıklama

Fen'e ek olarak:
  - Etikette zorluk yazar: kolay, orta, zor, çok zor.
  - Etiketin sonundaki ★, çıkmış sınav sorularının tarzından esinlenen özgün soruyu gösterir.
  - Resim ayrı satırda yazılır: ![açıklama](gorsel/ad.svg). Şık da resim olabilir. Resimleri gorsel.py üretir.
  - Kökte **kalın**, tablo satırı (| a | b |) ve şiir dizesi (/ ile başlar) olabilir.

Doğru şık her zaman "+" ile ve ilk sırada yazılır; derleyici şıkları
her testte A-B-C-D eşit dağılacak şekilde (sabit tohumla) karıştırır.

seviye.md aynı soru biçimini kullanır, etiket [konu-id | kazanım | zorluk] olur.
Script hata bulursa json yazmaz ve hataları listeler.
"""
import hashlib, json, random, re, sys
from pathlib import Path

KOK = Path(__file__).resolve().parent
sys.path.insert(0, str(KOK))
sys.dont_write_bytecode = True
import ayar  # noqa: E402

KAYNAK = KOK / 'kaynak'
ZORLUK = ('kolay', 'orta', 'zor', 'çok zor')
HATALAR = []
RESIM = re.compile(r'!\[[^\]]*\]\((gorsel/[a-z0-9-]+\.svg)\)')
SORU_BAS = re.compile(r'^(\d+)\.\s+\[([^\]]+)\]\s*(.*)$')


def hata(dosya, msg):
    HATALAR.append(f'{dosya}: {msg}')


def sorulari_oku(satirlar, dosya, bolum):
    sorular, cur = [], None
    for ham in satirlar:
        t = ham.strip()
        m = SORU_BAS.match(ham.rstrip())
        if m:
            etiket = [p.strip() for p in m.group(2).split('|')]
            cur = {'no': int(m.group(1)), 'etiket': [p for p in etiket if p != '★'], 'yildiz': '★' in etiket,
                   'kok': [m.group(3).strip()], 'dogru': None, 'yanlis': [], 'x': None}
            sorular.append(cur)
        elif cur is None:
            if t:
                hata(dosya, f'{bolum}: soru dışında satır: {t[:60]}')
        elif t.startswith('+ '):
            if cur['dogru'] is not None:
                hata(dosya, f'{bolum} s{cur["no"]}: birden çok doğru şık')
            cur['dogru'] = t[2:].strip()
        elif t.startswith('- ') and cur['dogru'] is not None:
            cur['yanlis'].append(t[2:].strip())
        elif t.startswith('> '):
            cur['x'] = ((cur['x'] + ' ') if cur['x'] else '') + t[2:].strip()
        elif cur['dogru'] is None:
            cur['kok'].append(t)
        elif t:
            hata(dosya, f'{bolum} s{cur["no"]}: şıklardan sonra kök satırı: {t[:50]}')
    for i, q in enumerate(sorular, 1):
        if q['no'] != i:
            hata(dosya, f'{bolum}: {i}. sıradaki sorunun numarası {q["no"]}')
    return sorular


def tohum(*parcalar):
    return int(hashlib.sha1('|'.join(parcalar).encode()).hexdigest()[:8], 16)


def konumlar(n, *t):
    """Doğru şıkların yerleri: harfler eşit dağılır, aynı harf üç kez üst üste gelmez."""
    r = random.Random(tohum(*t))
    while True:
        k = [i % 4 for i in range(n)]
        r.shuffle(k)
        if not any(k[i] == k[i + 1] == k[i + 2] for i in range(n - 2)):
            return k


def soru_derle(q, dosya, bolum, konum):
    yer = f'{bolum} s{q["no"]}'
    if q['dogru'] is None:
        hata(dosya, f'{yer}: doğru şık yok')
    if len(q['yanlis']) != 3:
        hata(dosya, f'{yer}: 3 yanlış şık olmalı, {len(q["yanlis"])} var')
    if not q['x']:
        hata(dosya, f'{yer}: açıklama (>) yok')
    siklar = [q['dogru']] + q['yanlis']
    if len(set(siklar)) != len(siklar):
        hata(dosya, f'{yer}: aynı şık iki kez yazılmış')
    zorluk = q['etiket'][-1]
    if zorluk not in ZORLUK:
        hata(dosya, f'{yer}: zorluk bilinmiyor: {zorluk}')
    yanlis = q['yanlis'][:]
    random.Random(tohum(dosya, bolum, str(q['no']))).shuffle(yanlis)
    yanlis.insert(konum, q['dogru'])
    s = '\n'.join(q['kok']).strip()
    d = {'s': s, 'c': yanlis, 'a': q['dogru'], 'x': q['x'] or '', 'zorluk': zorluk}
    resimler = RESIM.findall('\n'.join([s] + siklar))
    if (s + ''.join(siklar)).count('![') != len(resimler):
        hata(dosya, f'{yer}: resim satırı hatalı')
    for r in resimler:
        if not (KOK / r).exists():
            hata(dosya, f'{yer}: {r} yok (python3 gorsel.py çalıştır)')
    if resimler:
        d['gorsel'] = resimler
    return d


def bolumlere_ayir(metin):
    bas, bolumler, ad = [], {}, None
    for satir in metin.splitlines():
        if satir.startswith('## '):
            ad = satir[3:].strip()
            bolumler[ad] = []
        elif ad is None:
            bas.append(satir)
        else:
            bolumler[ad].append(satir)
    return bas, bolumler


def konu_oku(yol):
    dosya = yol.name
    bas, bolumler = bolumlere_ayir(yol.read_text(encoding='utf-8'))
    meta, ad = {}, None
    for s in bas:
        if s.startswith('# '):
            ad = s[2:].strip()
        elif ':' in s:
            k, v = s.split(':', 1)
            meta[k.strip()] = v.strip()
    for k in ('id', 'unite', 'kodlar', 'haftalar'):
        if k not in meta:
            hata(dosya, f'başlıkta "{k}" yok')
    un_no, _, un_ad = meta.get('unite', '0 | ?').partition('|')
    kodlar = [k.strip() for k in meta.get('kodlar', '').split(',') if k.strip()]
    for k in kodlar:
        if k not in ayar.KAZANIM:
            hata(dosya, f'{k} ayar.py içindeki KAZANIM listesinde yok')
    konu = {'id': meta.get('id'), 'ad': ad, 'unite': int(un_no.strip() or 0), 'uniteAd': un_ad.strip(), 'kodlar': kodlar,
            'haftalar': meta.get('haftalar'), 'not': '\n'.join(bolumler.get('Çalışma notu', [])).strip(), 'testler': []}
    if not konu['not']:
        hata(dosya, 'çalışma notu boş')
    for no in range(1, 5):
        b = f'Test {no}'
        qs = sorulari_oku(bolumler.get(b, []), dosya, b)
        if len(qs) != 12:
            hata(dosya, f'{b}: 12 soru olmalı, {len(qs)} var')
        kon = konumlar(len(qs), dosya, b)
        sorular = []
        for i, q in enumerate(qs):
            if q['etiket'][0] not in kodlar:
                hata(dosya, f'{b} s{q["no"]}: kazanım {q["etiket"][0]} konunun kodlarında yok')
            d = soru_derle(q, dosya, b, kon[i])
            d.update(id=f'{konu["id"]}-t{no}-{i + 1:02d}', kod=q['etiket'][0])
            if q['yildiz']:
                d['cikmisTarzi'] = True
            sorular.append(d)
        konu['testler'].append({'no': no, 'sorular': sorular})
    return konu


def seviye_oku(yol, konu_kodlari):
    dosya = yol.name
    _, bolumler = bolumlere_ayir(yol.read_text(encoding='utf-8'))
    qs = sorulari_oku(bolumler.get('Sorular', []), dosya, 'Sorular')
    kon = konumlar(len(qs), dosya, 'seviye')
    sorular, sayac = [], {}
    for i, q in enumerate(qs):
        konu_id, kod = (q['etiket'] + ['', ''])[:2]
        if konu_id not in konu_kodlari:
            hata(dosya, f's{q["no"]}: bilinmeyen konu {konu_id}')
        elif kod not in konu_kodlari[konu_id]:
            hata(dosya, f's{q["no"]}: {kod} {konu_id} konusunun kodu değil')
        sayac[konu_id] = sayac.get(konu_id, 0) + 1
        d = soru_derle(q, dosya, 'Sorular', kon[i])
        d.update(id=f'seviye-{i + 1:02d}', konu=konu_id, kod=kod)
        sorular.append(d)
    for k in konu_kodlari:
        if sayac.get(k, 0) != 3:
            hata(dosya, f'{k} konusundan 3 soru olmalı, {sayac.get(k, 0)} var')
    # Uygulamanın okuyacağı kurallar; ayrıntısı seviye.md "Açıklama" bölümünde.
    puanlama = {
        'konuBasinaSoru': 3,
        'durumlar': {'0': 'eksik', '1': 'eksik', '2': 'tekrar', '3': 'tamam'},
        'baslangicTesti': {'eksik': 1, 'tekrar': 2, 'tamam': 4},
        'oneriSirasi': ['islenmis-eksik', 'islenmis-tekrar', 'islenmemis'],
        'seviyeAtlamaTestEsigi': 9,
    }
    return {'aciklama': '\n'.join(bolumler.get('Açıklama', [])).strip(), 'puanlama': puanlama, 'sorular': sorular}


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    konular = [konu_oku(p) for p in sorted(KAYNAK.glob(f'{ayar.ONEK}-*.md'), key=lambda p: [int(x) for x in re.findall(r'\d+', p.stem)])]
    ids = [k['id'] for k in konular]
    if len(set(ids)) != len(ids):
        hata('genel', 'tekrar eden konu id')
    seviye = None
    sp = KAYNAK / 'seviye.md'
    if sp.exists():
        seviye = seviye_oku(sp, {k['id']: k['kodlar'] for k in konular})
    else:
        hata('genel', 'seviye.md yok')
    cikti = KOK / f'{ayar.DERS}.json'
    if HATALAR:
        print(f'HATA, {cikti.name} yazılmadı:')
        for h in HATALAR:
            print(' -', h)
        sys.exit(1)
    veri = {'ders': ayar.DERS, 'ad': ayar.AD, 'sinif': 5, 'kaynak': ayar.KAYNAK, 'seviyeBelirleme': seviye, 'konular': konular}
    with open(cikti, 'w', encoding='utf-8', newline='\n') as f:
        f.write(json.dumps(veri, ensure_ascii=False, indent=1))
    toplam = sum(len(t['sorular']) for k in konular for t in k['testler'])
    resimli = sum('gorsel' in q for q in [q for k in konular for t in k['testler'] for q in t['sorular']] + seviye['sorular'])
    print(f'{cikti.name} yazıldı: {len(konular)} konu, {toplam} test sorusu, seviye belirleme {len(seviye["sorular"])} soru, resimli {resimli}')


if __name__ == '__main__':
    main()
