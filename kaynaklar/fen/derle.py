#!/usr/bin/env python3
"""Fen içeriğini derler: kaynak/*.md → fen.json

Kullanım:  python3 kaynaklar/fen/derle.py

Her konu dosyası (kaynak/fen-X-Y.md) şu biçimde yazılır:

    # Güneş
    id: fen-1-1
    unite: 1 | Gökyüzündeki Komşularımız ve Biz
    kodlar: FB.5.1.1
    haftalar: 2-3

    ## Çalışma notu
    (markdown)

    ## Test 1
    1. [FB.5.1.1] Soru kökü (birden çok satır olabilir)
       + doğru cevap
       - yanlış
       - yanlış
       - yanlış
       > açıklama

Resim ayrı satırda yazılır: ![açıklama](gorsel/ad.svg). Şık da resim olabilir.
Resimleri gorsel.py üretir (python3 kaynaklar/fen/gorsel.py).

Doğru şık her zaman "+" ile ve ilk sırada yazılır; derleyici şıkları
her testte A-B-C-D eşit dağılacak şekilde (sabit tohumla) karıştırır.

seviye.md aynı soru biçimini kullanır, etiket [konu-id|kazanım] olur.
Script hata bulursa fen.json yazmaz ve hataları listeler.
"""
import json, random, re, sys, hashlib
from pathlib import Path

KOK = Path(__file__).resolve().parent
KAYNAK = KOK / 'kaynak'
HATALAR = []


def hata(dosya, msg):
    HATALAR.append(f'{dosya}: {msg}')


SORU_BAS = re.compile(r'^(\d+)\.\s+\[([^\]]+)\]\s*(.*)$')
RESIM = re.compile(r'!\[[^\]]*\]\((gorsel/[a-z0-9-]+\.svg)\)')


def sorulari_oku(satirlar, dosya, bolum):
    sorular, cur = [], None
    for ham in satirlar:
        s = ham.rstrip()
        if not s.strip():
            continue
        m = SORU_BAS.match(s)
        if m:
            cur = {'no': int(m.group(1)), 'etiket': m.group(2).strip(), 'kok': [m.group(3).strip()], 'dogru': None, 'yanlis': [], 'x': None}
            sorular.append(cur)
            continue
        if cur is None:
            hata(dosya, f'{bolum}: soru dışında satır: {s[:60]}')
            continue
        t = s.strip()
        if t.startswith('+ '):
            if cur['dogru'] is not None:
                hata(dosya, f'{bolum} s{cur["no"]}: birden çok doğru şık')
            cur['dogru'] = t[2:].strip()
        elif t.startswith('- '):
            cur['yanlis'].append(t[2:].strip())
        elif t.startswith('> '):
            cur['x'] = ((cur['x'] + ' ') if cur['x'] else '') + t[2:].strip()
        else:
            if cur['dogru'] or cur['yanlis']:
                hata(dosya, f'{bolum} s{cur["no"]}: şıklardan sonra kök satırı: {t[:50]}')
            cur['kok'].append(t)
    return sorular


def tohum(*parcalar):
    return int(hashlib.sha1('|'.join(parcalar).encode()).hexdigest()[:8], 16)


def soru_derle(q, dosya, bolum, konum):
    if q['dogru'] is None:
        hata(dosya, f'{bolum} s{q["no"]}: doğru şık yok')
    if len(q['yanlis']) != 3:
        hata(dosya, f'{bolum} s{q["no"]}: 3 yanlış şık olmalı, {len(q["yanlis"])} var')
    if not q['x']:
        hata(dosya, f'{bolum} s{q["no"]}: açıklama (>) yok')
    siklar = [q['dogru']] + q['yanlis']
    if len(set(siklar)) != len(siklar):
        hata(dosya, f'{bolum} s{q["no"]}: aynı şık iki kez yazılmış')
    yanlis = q['yanlis'][:]
    random.Random(tohum(dosya, bolum, str(q['no']))).shuffle(yanlis)
    yanlis.insert(konum, q['dogru'])
    s = '\n'.join(q['kok']).strip()
    d = {'s': s, 'c': yanlis, 'a': q['dogru'], 'x': q['x'] or ''}
    resimler = RESIM.findall('\n'.join([s] + siklar))
    if (s + ''.join(siklar)).count('![') != len(resimler):
        hata(dosya, f'{bolum} s{q["no"]}: resim satırı hatalı')
    for r in resimler:
        if not (KOK / r).exists():
            hata(dosya, f'{bolum} s{q["no"]}: {r} yok (python3 gorsel.py çalıştır)')
    if resimler:
        d['gorsel'] = resimler
    return d


def konumlar(n, *t):
    k = [i % 4 for i in range(n)]
    random.Random(tohum(*t)).shuffle(k)
    return k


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
    meta = {}
    ad = None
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
    konu = {
        'id': meta.get('id'), 'ad': ad, 'unite': int(un_no.strip() or 0), 'uniteAd': un_ad.strip(),
        'kodlar': kodlar, 'haftalar': meta.get('haftalar'),
        'not': '\n'.join(bolumler.get('Çalışma notu', [])).strip(), 'testler': [],
    }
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
            if q['etiket'] not in kodlar:
                hata(dosya, f'{b} s{q["no"]}: kazanım {q["etiket"]} konunun kodlarında yok')
            d = soru_derle(q, dosya, b, kon[i])
            d['id'] = f'{konu["id"]}-t{no}-{i + 1:02d}'
            d['kod'] = q['etiket']
            sorular.append(d)
        konu['testler'].append({'no': no, 'sorular': sorular})
    return konu


def seviye_oku(yol, konu_kodlari):
    dosya = yol.name
    bas, bolumler = bolumlere_ayir(yol.read_text(encoding='utf-8'))
    qs = sorulari_oku(bolumler.get('Sorular', []), dosya, 'Sorular')
    kon = konumlar(len(qs), dosya, 'seviye')
    sorular, sayac = [], {}
    for i, q in enumerate(qs):
        konu_id, _, kod = q['etiket'].partition('|')
        konu_id, kod = konu_id.strip(), kod.strip()
        if konu_id not in konu_kodlari:
            hata(dosya, f's{q["no"]}: bilinmeyen konu {konu_id}')
        elif kod not in konu_kodlari[konu_id]:
            hata(dosya, f's{q["no"]}: {kod} {konu_id} konusunun kodu değil')
        sayac[konu_id] = sayac.get(konu_id, 0) + 1
        d = soru_derle(q, dosya, 'Sorular', kon[i])
        d.update(id=f'seviye-{i + 1:02d}', konu=konu_id, kod=kod)
        sorular.append(d)
    for k in konu_kodlari:
        if sayac.get(k, 0) != 2:
            hata(dosya, f'{k} konusundan 2 soru olmalı, {sayac.get(k, 0)} var')
    aciklama = '\n'.join(bolumler.get('Açıklama', [])).strip()
    # Uygulamanın okuyacağı kurallar; ayrıntısı seviye.md "Açıklama" bölümünde.
    puanlama = {
        'konuBasinaSoru': 2,
        'durumlar': {'0': 'eksik', '1': 'tekrar', '2': 'tamam'},
        'baslangicTesti': {'eksik': 1, 'tekrar': 2, 'tamam': 3},
        'oneriSirasi': ['islenmis-eksik', 'islenmis-tekrar', 'islenmemis'],
        'seviyeAtlamaTestEsigi': 9,
    }
    return {'aciklama': aciklama, 'puanlama': puanlama, 'sorular': sorular}


def main():
    konular = [konu_oku(p) for p in sorted(KAYNAK.glob('fen-*.md'), key=lambda p: [int(x) for x in re.findall(r'\d+', p.stem)])]
    ids = [k['id'] for k in konular]
    if len(set(ids)) != len(ids):
        hata('genel', 'tekrar eden konu id')
    seviye = None
    sp = KAYNAK / 'seviye.md'
    if sp.exists():
        seviye = seviye_oku(sp, {k['id']: k['kodlar'] for k in konular})
    else:
        hata('genel', 'seviye.md yok')
    if HATALAR:
        print('HATA, fen.json yazılmadı:')
        for h in HATALAR:
            print(' -', h)
        sys.exit(1)
    cikti = {
        'ders': 'fen', 'ad': 'Fen Bilimleri', 'sinif': 5,
        'kaynak': 'MEB 2026-2027 Fen Bilimleri 5. sınıf taslak çerçeve yıllık planı (TYMM)',
        'seviyeBelirleme': seviye, 'konular': konular,
    }
    with open(KOK / 'fen.json', 'w', encoding='utf-8', newline='\n') as f:
        f.write(json.dumps(cikti, ensure_ascii=False, indent=1))
    hepsi = [q for k in konular for t in k['testler'] for q in t['sorular']] + seviye['sorular']
    toplam = sum(len(t['sorular']) for k in konular for t in k['testler'])
    resimli = sum('gorsel' in q for q in hepsi)
    print(f'fen.json yazıldı: {len(konular)} konu, {toplam} test sorusu, seviye belirleme {len(seviye["sorular"])} soru, resimli {resimli}')


if __name__ == '__main__':
    main()
