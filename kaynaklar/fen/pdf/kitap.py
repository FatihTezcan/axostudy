#!/usr/bin/env python3
"""fen.json → soru bankası PDF'i (Chrome ile basılır).

Kullanım:  python3 kaynaklar/fen/pdf/kitap.py
Çıktı:     kaynaklar/fen/pdf/fen-5-soru-bankasi.pdf (ve aynı adla .html)
"""
import html, json, re, subprocess, sys
from pathlib import Path

KOK = Path(__file__).resolve().parent
VERI = json.loads((KOK.parent / 'fen.json').read_text(encoding='utf-8'))
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
HARF = 'ABCD'
RESIM = re.compile(r'^!\[([^\]]*)\]\((gorsel/[a-z0-9-]+\.svg)\)$')
RESIMLI = sum('gorsel' in q for q in VERI['seviyeBelirleme']['sorular'] + [q for k in VERI['konular'] for t in k['testler'] for q in t['sorular']])

KAZANIM = {
    'FB.5.1.1': "Güneş'in yapısı ve dönme hareketi ile ilgili bilgileri toplayabilme",
    'FB.5.1.2': "Ay'ın özellikleri, dönme ve dolanma hareketleri ile ilgili bilimsel çıkarım yapabilme",
    'FB.5.1.3': "Ay'ın evrelerini temsil eden bilimsel model oluşturabilme",
    'FB.5.1.4': "Güneş, Dünya ve Ay'ın birbirlerine göre hareketlerini ve hacimsel büyüklüklerini temsil eden bilimsel model oluşturabilme",
    'FB.5.2.1': 'Kuvveti büyüklüğü ile operasyonel tanımlayabilme',
    'FB.5.2.2': 'Basit araç gereçle bilimsel bir dinamometre modeli oluşturabilme',
    'FB.5.2.3': 'Kütle ve ağırlık kavramlarını karşılaştırabilme',
    'FB.5.2.4': 'Sürtünme kuvvetinin çeşitli ortamlardaki etkilerine yönelik tümevarımsal akıl yürütebilme',
    'FB.5.3.1': 'Bitki ve hayvan hücrelerini temel kısımları ve özellikleri açısından karşılaştırabilme',
    'FB.5.3.2': 'Hücre-doku-organ-sistem-organizma kavramlarını yapılandırabilme',
    'FB.5.3.3': 'Destek ve hareket sistemine ait yapıları sınıflandırabilme',
    'FB.5.3.4': 'Destek ve hareket sisteminin sağlığı için yapılması gerekenler konusunda bilgi toplayabilme',
    'FB.5.4.1': 'Bir kaynaktan çıkan ışığın her yönde doğrusal bir yol izlediğini bilimsel olarak gözlemleyebilme',
    'FB.5.4.2': 'Maddeleri ışığı geçirme durumlarına göre sınıflandırabilme',
    'FB.5.4.3': 'Tam gölgeyi bilimsel olarak gözlemleyebilme',
    'FB.5.5.1': 'Maddeleri tanecikli, boşluklu ve hareketli yapısına göre sınıflandırabilme',
    'FB.5.5.2': 'Isı ve sıcaklık kavramlarını karşılaştırabilme',
    'FB.5.5.3': 'Sıcaklığı farklı olan sıvıların karıştırılması sonucu ısı alışverişi olduğuna yönelik bilimsel çıkarım yapabilme',
    'FB.5.5.4': 'Maddenin ısı etkisiyle hâl değiştirebileceğini bilimsel gözleme dayalı tahmin edebilme',
    'FB.5.5.5': 'Maddeleri ısı iletimi bakımından sınıflandırabilme',
    'FB.5.5.6': 'Isı yalıtımını gösteren model oluşturabilme',
    'FB.5.6.1': 'Bir elektrik devresindeki elemanları sembollerinin olup olmamasına göre sınıflandırabilme',
    'FB.5.6.2': 'Şemasını çizdiği elektrik devresine uygun deney yapabilme',
    'FB.5.6.3': 'Bir elektrik devresindeki ampul parlaklığını etkileyen değişkenlerin neler olduğuna ilişkin hipotez oluşturabilme',
    'FB.5.7.1': 'Evsel atıklarda geri dönüştürülebilen ve dönüştürülemeyen maddeleri sınıflandırabilme',
    'FB.5.7.2': 'Kaynakların etkili kullanımı konusunda geri dönüşümün önemli olduğuna yönelik bilimsel çıkarımda bulunabilme',
    'FB.5.7.3': 'Yakın çevresinde atık yönetiminin uygulanabilirliğine ilişkin deneyimlerini yansıtabilme',
}

UNITE_RENK = {1: '#2E5FA8', 2: '#C2552B', 3: '#2E8B57', 4: '#D49A16', 5: '#7A4FB0', 6: '#1F8FA6', 7: '#4E8A2E'}
ASAMA = {
    1: ('KOLAY', 'Temel Düzey', 15),
    2: ('ORTA', 'Uygulama Düzeyi', 20),
    3: ('ZOR', 'Deney ve Çıkarım', 25),
    4: ('YENİ NESİL', 'Bağlam Temelli', 25),
}
OLUMSUZ = re.compile(r'\b(değildir|yanlıştır|yanlış|olamaz|değil|yapılamaz|bulunmaz|gerekmez|çizilmez|yer almaz|uymaz|bulunmayan|gerekli değildir|yazılamaz|seçmemelidir|yazmamalıdır|yanlış gruptadır|yanlış yazılmıştır|yanlış yere)\b')


def e(s):
    return html.escape(s, quote=False)


def satir_ici(s):
    s = e(s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'`(.+?)`', r'<code>\1</code>', s)
    return s.replace('✗', '<span class="carpi">✗</span>').replace('→', '<span class="ok">→</span>')


def md(metin):
    """Çalışma notlarındaki sade markdown'ı HTML'e çevirir."""
    out, liste, tablo = [], None, []

    def tabloyu_bosalt():
        nonlocal tablo
        if not tablo:
            return
        satirlar = [[h.strip() for h in r.strip().strip('|').split('|')] for r in tablo if not re.match(r'^\|[\s:|-]+\|$', r.strip())]
        bas, govde = satirlar[0], satirlar[1:]
        out.append('<table class="not-tablo"><thead><tr>' + ''.join(f'<th>{satir_ici(h)}</th>' for h in bas) + '</tr></thead><tbody>'
                   + ''.join('<tr>' + ''.join(f'<td>{satir_ici(h)}</td>' for h in r) + '</tr>' for r in govde) + '</tbody></table>')
        tablo = []

    def listeyi_kapat():
        nonlocal liste
        if liste:
            out.append(f'</{liste}>')
            liste = None

    for ham in metin.splitlines():
        s = ham.rstrip()
        if s.startswith('|'):
            listeyi_kapat()
            tablo.append(s)
            continue
        tabloyu_bosalt()
        if not s.strip():
            listeyi_kapat()
            continue
        m = re.match(r'^\s*[-•]\s+(.*)', s)
        n = re.match(r'^\s*\d+\.\s+(.*)', s)
        if m or n:
            tur = 'ul' if m else 'ol'
            if liste != tur:
                listeyi_kapat()
                out.append(f'<{tur}>')
                liste = tur
            out.append(f'<li>{satir_ici((m or n).group(1))}</li>')
            continue
        listeyi_kapat()
        tam = re.fullmatch(r'\*\*(.+?)\*\*', s.strip())
        if tam:
            out.append(f'<h4>{satir_ici(tam.group(1))}</h4>')
        elif s.strip().startswith('**') and 'yanlış' in s.lower() and 'sık' in s.lower():
            out.append(f'<h4 class="yanlis-bas">{satir_ici(s.strip())}</h4>')
        else:
            out.append(f'<p>{satir_ici(s.strip())}</p>')
    tabloyu_bosalt()
    listeyi_kapat()
    return '\n'.join(out)


def resim(m):
    """SVG dosyasını sayfaya gömer: ölçü anında belli olur, baskıda keskin kalır."""
    return (KOK.parent / m[2]).read_text(encoding='utf-8')


def kok(s):
    """Soru kökü: metin satırları ve ayrı satırdaki resimler (![açıklama](gorsel/ad.svg))."""
    out, par = [], []
    for x in s.split('\n'):
        m = RESIM.match(x.strip())
        if m:
            if par:
                out.append('<p>' + '<br>'.join(par) + '</p>')
                par = []
            out.append(f'<div class="gorsel">{resim(m)}</div>')
        else:
            par.append(OLUMSUZ.sub(r'<u>\1</u>', e(x)))
    if par:
        out.append('<p>' + '<br>'.join(par) + '</p>')
    return ''.join(out)


def soru_html(no, q):
    r = [RESIM.match(c) for c in q['c']]
    sinif = ' resimli' if all(r) else ''
    siklar = ''.join(f'<li><span class="harf">{HARF[i]})</span> {resim(r[i]) if r[i] else e(c)}</li>' for i, c in enumerate(q['c']))
    return f'<div class="soru"><div class="no">{no}</div><div class="govde"><div class="kok">{kok(q["s"])}</div><ol class="siklar{sinif}">{siklar}</ol></div></div>'


def asama_cubugu(n, toplam=4):
    return '<span class="cubuk">' + ''.join(f'<i class="{"dolu" if i < n else ""}"></i>' for i in range(toplam)) + '</span>'


def test_bas(konu, no, sayfa):
    ad, alt, dk = ASAMA[no]
    renk = UNITE_RENK[konu['unite']]
    return f'''<header class="test-bas" style="--u:{renk}">
  <div class="tb-sol"><span>TEST</span><b>{no}</b></div>
  <div class="tb-orta"><small>{e(konu["uniteAd"]).upper()}</small><h3>{e(konu["ad"])}</h3></div>
  <div class="tb-sag"><b>{ad}</b><small>{alt}</small>{asama_cubugu(no)}<em>12 soru · {dk} dk</em></div>
</header>'''


def kapak():
    from kapak import KAPAK
    return KAPAK.replace('%RESIM%', str(RESIMLI))


def kitabi_tani():
    kartlar = ''.join(
        f'<div class="kt-kart"><b>{n}</b><div><h4>{ad} <small>· {alt}</small></h4><p>{a}</p></div></div>'
        for n, (ad, alt, _), a in zip(range(1, 5), ASAMA.values(), [
            'Kavramları ve tanımları yoklar. Konu özetini okuduktan hemen sonra çözülür.',
            'Kavramları karşılaştırma ve günlük yaşamla ilişkilendirme soruları.',
            'Deney düzenekleri, tablolar, değişkenler ve gözleme dayalı çıkarım.',
            'Senaryolu, birden fazla bilgiyi birleştiren yeni nesil (beceri temelli) sorular.',
        ]))
    return f'''<section class="sayfa-on">
<h2 class="bolum-baslik">Kitabı Tanıyalım</h2>
<p class="giris">Bu kitap 5. sınıf Fen Bilimleri dersinin 2026-2027 öğretim yılı çerçeve yıllık planına göre hazırlanmıştır. Konular okulda işlendiği sırayla verilmiştir. Her soru, öğretim programındaki bir öğrenme çıktısına (FB.5.x.x) göre kodlanmıştır.</p>
<div class="kt-akis">
  <div><b>1</b><span>Seviye Belirleme Sınavı</span><small>Kitaba başlamadan önce 36 soruluk sınavı çöz. Sonuç tablosu hangi konudan başlayacağını gösterir.</small></div>
  <div><b>2</b><span>Konu Özeti</span><small>Her konunun başında öğrenme çıktıları, konu özeti ve sık yapılan yanlışlar.</small></div>
  <div><b>3</b><span>Aşamalı Testler</span><small>Her konuda 4 test, her testte 12 soru. Kolaydan zora doğru ilerler.</small></div>
  <div><b>4</b><span>Cevaplar ve Çözümler</span><small>Kitabın sonunda cevap anahtarı ve her sorunun kısa açıklaması.</small></div>
</div>
<h3 class="ara-baslik">Testlerin aşamaları</h3>
<div class="kt-kartlar">{kartlar}</div>
<h3 class="ara-baslik">Soruları çözerken</h3>
<ul class="ipuclari">
<li>Soru kökündeki <u>altı çizili</u> ifadelere dikkat et: "değildir", "yanlıştır" gibi sözcükler sorunun ne istediğini değiştirir.</li>
<li>Her testi tek oturumda, süre tutarak çöz. Süre önerisi test başlığında yazar.</li>
<li>Yanlış yaptığın sorunun açıklamasını Çözümler bölümünden oku, sonra konu özetine geri dön.</li>
<li>Bir testte 12 sorudan 9 ve üstü doğru yaptıysan bir sonraki aşamaya geç.</li>
</ul>
</section>'''


SAYFA = {}


def icindekiler():
    satir = [f'<div class="ic-satir ic-ozel"><span>Seviye Belirleme Sınavı</span><b class="sayfa-no">{SAYFA.get("seviye", "")}</b></div>']
    son = None
    for k in VERI['konular']:
        if k['unite'] != son:
            son = k['unite']
            satir.append(f'<div class="ic-unite" style="--u:{UNITE_RENK[son]}"><b>{son}. ÜNİTE</b> {e(k["uniteAd"])}</div>')
        satir.append(f'<div class="ic-satir"><span>{e(k["ad"])} <small>{", ".join(k["kodlar"])}</small></span><b class="sayfa-no">{SAYFA.get(k["id"], "")}</b></div>')
    satir.append(f'<div class="ic-satir ic-ozel"><span>Cevap Anahtarı</span><b class="sayfa-no">{SAYFA.get("anahtar", "")}</b></div>')
    satir.append(f'<div class="ic-satir ic-ozel"><span>Çözümler</span><b class="sayfa-no">{SAYFA.get("cozumler", "")}</b></div>')
    return '<section class="sayfa-on"><h2 class="bolum-baslik">İçindekiler</h2><div class="icindekiler">' + ''.join(satir) + '</div></section>'


def seviye():
    sv = VERI['seviyeBelirleme']
    sorular = ''.join(soru_html(i + 1, q) for i, q in enumerate(sv['sorular']))
    konu_ad = {k['id']: k for k in VERI['konular']}
    satirlar, sira = [], {}
    for i, q in enumerate(sv['sorular']):
        sira.setdefault(q['konu'], []).append(i + 1)
    for kid, nolar in sira.items():
        k = konu_ad[kid]
        satirlar.append(f'<tr><td><span class="nokta" style="--u:{UNITE_RENK[k["unite"]]}"></span>{e(k["ad"])}</td><td>{nolar[0]}, {nolar[1]}</td>'
                        '<td class="kutu">☐ ☐</td><td class="kutu">☐ Eksik</td><td class="kutu">☐ Tekrar</td><td class="kutu">☐ Tamam</td></tr>')
    return f'''<section id="seviye" class="seviye"><i class="isaret">@@seviye@@</i>
<header class="test-bas seviye-bas" style="--u:#0b4f49">
  <div class="tb-sol"><span>SINAV</span><b>0</b></div>
  <div class="tb-orta"><small>KİTABA BAŞLAMADAN ÖNCE</small><h3>Seviye Belirleme Sınavı</h3></div>
  <div class="tb-sag"><b>18 KONU</b><small>Her konudan 2 soru</small>{asama_cubugu(2)}<em>36 soru · 50 dk</em></div>
</header>
<p class="yonerge">Bu sınav, 5. sınıf Fen Bilimleri konularının hepsinden soru içerir. Henüz okulda işlemediğin konulardan da soru gelecek; bilmiyorsan boş bırak, sorun değil. Sınav bitince cevaplarını anahtarla karşılaştır ve sondaki tabloyu doldur.</p>
<div class="sorular">{sorular}</div>
</section>
<section class="seviye-sonuc">
<h2 class="bolum-baslik">Seviye Belirleme Sonuç Tablosu</h2>
<p class="giris">Her konudaki iki sorudan kaçını doğru yaptığını işaretle. <b>0 doğru: Eksik</b> (konu özetini oku, Test 1'den başla) · <b>1 doğru: Tekrar</b> (özete göz at, Test 2'den başla) · <b>2 doğru: Tamam</b> (Test 3 ve 4'ü çöz). Okulda henüz işlenmemiş konularda "Eksik" çıkması normaldir.</p>
<table class="sonuc"><thead><tr><th>Konu</th><th>Soru</th><th>Doğru</th><th colspan="3">Durum</th></tr></thead><tbody>{"".join(satirlar)}</tbody></table>
<div class="cevap-mini"><h4>Seviye Belirleme Sınavı · Cevap Anahtarı</h4><div class="mini-izgara">{"".join(f"<span><b>{i + 1}</b>{HARF[q['c'].index(q['a'])]}</span>" for i, q in enumerate(sv['sorular']))}</div></div>
</section>'''


UNITE_ACIKLAMA = {
    1: 'Güneş, Ay ve Dünya: yapıları, hareketleri, Ay\'ın evreleri ve büyüklüklerini gösteren modeller.',
    2: 'Kuvvetin ölçülmesi, dinamometre, kütle ile ağırlığın farkı ve sürtünmenin farklı ortamlardaki etkileri.',
    3: 'Bitki ve hayvan hücresi, hücreden organizmaya yapılanma, destek ve hareket sistemi.',
    4: 'Işığın yayılması, maddelerin ışığı geçirme durumları ve tam gölgenin oluşumu.',
    5: 'Maddenin tanecikli yapısı, ısı ve sıcaklık, hâl değişimleri, ısı iletkenleri ve yalıtım.',
    6: 'Devre elemanlarının sembolleri, devre şemaları ve ampul parlaklığını etkileyen değişkenler.',
    7: 'Evsel atıklar, geri dönüşüm, sıfır atık ve kaynakların etkili kullanımı.',
}


def unite_acilis(no, ad, konular):
    renk = UNITE_RENK[no]
    liste = ''.join(f'<li><b>{e(k["ad"])}</b><small>{", ".join(k["kodlar"])} · {k["haftalar"]}. hafta</small></li>' for k in konular)
    return f'''<section class="unite-acilis" style="--u:{renk}">
  <div class="ua-no">{no}</div>
  <div class="ua-etiket">{no}. ÜNİTE</div>
  <h1>{e(ad)}</h1>
  <p>{UNITE_ACIKLAMA[no]}</p>
  <ul class="ua-konular">{liste}</ul>
  <div class="ua-sayac"><span><b>{len(konular)}</b> konu</span><span><b>{len(konular) * 4}</b> test</span><span><b>{len(konular) * 48}</b> soru</span></div>
</section>'''


def konu_ozeti(k):
    renk = UNITE_RENK[k['unite']]
    kaz = ''.join(f'<li><b>{c}</b> {e(KAZANIM[c])}</li>' for c in k['kodlar'])
    return f'''<section class="ozet" id="{k["id"]}" style="--u:{renk}">
<header class="ozet-bas"><i class="isaret">@@{k["id"]}@@</i><span>KONU ÖZETİ</span><h2>{e(k["ad"])}</h2><small>{k["unite"]}. Ünite · {e(k["uniteAd"])} · {k["haftalar"]}. hafta</small></header>
<div class="kazanim"><h4>Öğrenme çıktıları</h4><ul>{kaz}</ul></div>
<div class="not">{md(k["not"])}</div>
</section>'''


def test_sayfasi(k, t):
    q = t['sorular']
    renk = UNITE_RENK[k['unite']]

    def sayfa(bas, ilk, ust=''):
        sol = ''.join(soru_html(ilk + i + 1, q[ilk + i]) for i in range(3))
        sag = ''.join(soru_html(ilk + i + 4, q[ilk + i + 3]) for i in range(3))
        alt = f'<footer class="test-alt"><span>{e(k["ad"]).upper()} · <b>TEST {t["no"]}</b></span><span>{bas}</span></footer>'
        return f'<div class="tsayfa">{ust}<div class="tizgara"><div class="tsutun">{sol}</div><div class="tsutun">{sag}</div></div>{alt}</div>'

    return (f'<section class="test" style="--u:{renk}">'
            + sayfa('SORULAR 1-6 · DİĞER SAYFAYA GEÇİNİZ', 0, test_bas(k, t['no'], None))
            + sayfa('SORULAR 7-12 · TEST BİTTİ', 6) + '</section>')


def cevap_anahtari():
    bloklar = []
    for k in VERI['konular']:
        satirlar = ''.join(
            f'<tr><th>Test {t["no"]}</th>' + ''.join(f'<td>{HARF[q["c"].index(q["a"])]}</td>' for q in t['sorular']) + '</tr>'
            for t in k['testler'])
        bloklar.append(f'''<div class="anahtar-blok" style="--u:{UNITE_RENK[k["unite"]]}"><h4>{e(k["ad"])}</h4>
<table><thead><tr><th></th>{"".join(f"<td>{i}</td>" for i in range(1, 13))}</tr></thead><tbody>{satirlar}</tbody></table></div>''')
    return f'<section id="anahtar" class="anahtar"><i class="isaret">@@anahtar@@</i><h2 class="bolum-baslik">Cevap Anahtarı</h2><div class="anahtar-izgara">{"".join(bloklar)}</div></section>'


def cozumler():
    parcalar = []
    for k in VERI['konular']:
        parcalar.append(f'<h3 class="coz-konu" style="--u:{UNITE_RENK[k["unite"]]}">{e(k["ad"])}</h3>')
        for t in k['testler']:
            parcalar.append(f'<h4 class="coz-test">Test {t["no"]}</h4>')
            for i, q in enumerate(t['sorular']):
                parcalar.append(f'<p class="coz"><b>{i + 1}. {HARF[q["c"].index(q["a"])]}</b> {e(q["x"])}</p>')
    sv = VERI['seviyeBelirleme']['sorular']
    sv_coz = ''.join(f'<p class="coz"><b>{i + 1}. {HARF[q["c"].index(q["a"])]}</b> {e(q["x"])}</p>' for i, q in enumerate(sv))
    return f'''<section id="cozumler" class="cozumler"><i class="isaret">@@cozumler@@</i><h2 class="bolum-baslik">Çözümler</h2>
<div class="coz-sutun"><h3 class="coz-konu" style="--u:#0b4f49">Seviye Belirleme Sınavı</h3>{sv_coz}{"".join(parcalar)}</div></section>'''


def kitap():
    govde = [kapak(), kitabi_tani(), icindekiler(), seviye()]
    son = None
    for k in VERI['konular']:
        if k['unite'] != son:
            son = k['unite']
            govde.append(unite_acilis(son, k['uniteAd'], [x for x in VERI['konular'] if x['unite'] == son]))
        govde.append(f'<div class="u{k["unite"]}">' + konu_ozeti(k) + ''.join(test_sayfasi(k, t) for t in k['testler']) + '</div>')
    govde += [cevap_anahtari(), cozumler()]
    css = (KOK / 'kitap.css').read_text(encoding='utf-8')
    return f'<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Fen Bilimleri 5 · Konu Özetli Soru Bankası</title><style>{css}</style></head><body>{"".join(govde)}</body></html>'


def bas(h, p):
    h.write_text(kitap(), encoding='utf-8')
    subprocess.run([CHROME, '--headless=new', '--no-pdf-header-footer', '--disable-gpu',
                    f'--print-to-pdf={p}', h.as_uri()], check=True, capture_output=True)


def main():
    sys.path.insert(0, str(KOK))
    h = KOK / 'fen-5-soru-bankasi.html'
    p = KOK / 'fen-5-soru-bankasi.pdf'
    bas(h, p)  # 1. geçiş: sayfa numaralarını bulmak için
    cikti = subprocess.run(['swift', str(KOK / 'sayfalar.swift'), str(p)], check=True, capture_output=True, text=True).stdout
    for satir in cikti.strip().splitlines():
        ad, no = satir.split('\t')
        SAYFA.setdefault(ad, int(no))
    eksik = [k['id'] for k in VERI['konular'] if k['id'] not in SAYFA]
    if eksik:
        print('uyarı: sayfa numarası bulunamadı:', eksik)
    bas(h, p)  # 2. geçiş: içindekiler numaralı
    print('yazıldı:', p, f'({p.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
