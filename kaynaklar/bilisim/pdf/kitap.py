#!/usr/bin/env python3
"""<ders>.json → soru bankası PDF'i (Chrome ile basılır). Tasarım Fen kitabıyla aynıdır.

Kullanım:  python3 kaynaklar/<ders>/pdf/kitap.py
Gerekenler: Google Chrome ve PyMuPDF (pip install pymupdf)
Yazı tipi:  Avenir Next (Mac) varsa o, yoksa Segoe UI (Windows) kullanılır.
"""
import html, json, os, re, subprocess, sys, tempfile
from pathlib import Path

import pymupdf

KOK = Path(__file__).resolve().parent
sys.path[:0] = [str(KOK.parent), str(KOK)]
sys.dont_write_bytecode = True
import ayar  # noqa: E402
from kapak import CIZIM, MUHUR  # noqa: E402

VERI = json.loads((KOK.parent / f'{ayar.DERS}.json').read_text(encoding='utf-8'))
KONULAR = VERI['konular']
SEVIYE = VERI['seviyeBelirleme']['sorular']
HARF = 'ABCD'
NK, NS, NSV = len(KONULAR), len(KONULAR) * 48, len(SEVIYE)
ASAMA = {1: ('KOLAY', 'Temel Düzey', 15), 2: ('ORTA', 'Uygulama Düzeyi', 20),
         3: ('ZOR', ayar.ZOR_ALT, 25), 4: ('SINAV TARZI', 'Yeni nesil sorular', 25)}
OLUMSUZ = r'paylaşılmamalıdır|paylaşmamalıyız|yazmamalıyız|yazmaması|güvenilmemelidir|güvenilmez|uymamıştır|yapmamıştır|gönderemez|yapmamalıdır|uymamıştır|yememelidir|pişirmemelidir|söyleyemez|değildir|değil|yanlıştır|yanlış|yanlışı|olamaz|konmaz|çıkarılamaz|söylenemez|bulunmaz|yoktur|yapılamaz|değinilmemiştir|yapılmamalıdır|kullanılmamıştır|alınamaz|çağrıştırmaz|gelemez|söylenmez|kullanılmaz|belirtilmemiştir|olmamıştır|olmayan|kalmayan|sunmayan|ulaşılamaz|üretmez|sayılmaz|bırakmaz|yapmaz|etkilenmez|görülmez|edilmemiştir|gerekmeyen'
SAYFA = {}
RESIM = re.compile(r'^!\[([^\]]*)\]\((gorsel/[a-z0-9-]+\.svg)\)$')
RESIMLI = sum('gorsel' in q for q in SEVIYE + [q for k in KONULAR for t in k['testler'] for q in t['sorular']])


def resim(m):
    """SVG dosyasını sayfaya gömer: ölçü anında belli olur, baskıda keskin kalır."""
    return (KOK.parent / m[2]).read_text(encoding='utf-8')


def chrome():
    for p in (os.environ.get('CHROME'), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
              r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe', '/usr/bin/google-chrome'):
        if p and Path(p).exists():
            return p
    sys.exit('Google Chrome bulunamadı. Yolunu CHROME ortam değişkeniyle ver.')


def e(s):
    return html.escape(s, quote=False)


def buyuk(s):
    return s.replace('i', 'İ').replace('ı', 'I').upper()


def satir_ici(s, soru=False):
    s = re.sub(r'(?<=\d) (?=\d{3}(?!\d))', '\u00a0', e(s))  # 12 500 satır sonunda bölünmesin
    s = re.sub(r'`(.+?)`', r'<code>\1</code>', s)
    kalin = lambda m: f'<u>{m[1]}</u>' if soru and re.search(rf'\b({OLUMSUZ})\b', m[1]) else f'<b>{m[1]}</b>'
    s = re.sub(r'\*\*(.+?)\*\*', kalin, s)
    return re.sub(r'\[([^\]]+)\]\(https?:[^)]+\)', r'\1', s)


def tablo_html(satirlar, sinif, soru=False):
    h = [[x.strip() for x in r.strip().strip('|').split('|')] for r in satirlar if not re.match(r'^\|[\s:|-]+\|$', r.strip())]
    genis = ' genis' if len(h[0]) > 5 else ''
    return (f'<table class="{sinif}{genis}"><thead><tr>' + ''.join(f'<th>{satir_ici(x)}</th>' for x in h[0]) + '</tr></thead><tbody>'
            + ''.join('<tr>' + ''.join(f'<td>{satir_ici(x)}</td>' for x in r) + '</tr>' for r in h[1:]) + '</tbody></table>')


def md(metin):
    """Çalışma notlarındaki sade markdown'ı HTML'e çevirir."""
    out, liste, tablo = [], None, []

    def kapat():
        nonlocal liste, tablo
        if tablo:
            out.append(tablo_html(tablo, 'not-tablo'))
            tablo = []
        if liste:
            out.append(f'</{liste}>')
            liste = None

    for ham in metin.splitlines():
        s = ham.strip()
        if s.startswith('|'):
            if not tablo:
                kapat()
            tablo.append(s)
            continue
        m, n = re.match(r'^[-•]\s+(.*)', s), re.match(r'^\d+\.\s+(.*)', s)
        if m or n:
            tur = 'ul' if m else 'ol'
            if liste != tur or tablo:
                kapat()
                out.append(f'<{tur}>')
                liste = tur
            out.append(f'<li>{satir_ici((m or n)[1])}</li>')
            continue
        kapat()
        if not s:
            continue
        if s.startswith('### '):
            out.append(f'<h4{" class=yanlis-bas" if "hata" in s else ""}>{satir_ici(s[4:])}</h4>')
        elif s.startswith('> '):
            out.append(f'<div class="ornek">{satir_ici(s[2:])}</div>')
        else:
            out.append(f'<p>{satir_ici(s)}</p>')
    kapat()
    return '\n'.join(out)


def kok(s):
    """Soru kökü: paragraflar, tablo (|) ve şiir (/) satırları."""
    out, par, tab, siir = [], [], [], []

    def bosalt():
        if par:
            out.append('<p>' + '<br>'.join(par) + '</p>')
        if tab:
            out.append(tablo_html(tab, 'soru-tablo'))
        if siir:
            out.append('<div class="siir">' + '<br>'.join(siir) + '</div>')
        par.clear(), tab.clear(), siir.clear()

    for l in s.split('\n'):
        m = RESIM.match(l)
        if m:
            bosalt()
            out.append(f'<div class="gorsel">{resim(m)}</div>')
        elif l.startswith('|'):
            if par or siir:
                bosalt()
            tab.append(l)
        elif l.startswith('/ '):
            if par or tab:
                bosalt()
            siir.append(satir_ici(l[2:]))
        elif not l:
            bosalt()
        else:
            if tab or siir:
                bosalt()
            par.append(satir_ici(l, True))
    bosalt()
    return ''.join(out)


def soru_html(no, q):
    r = [RESIM.match(c) for c in q['c']]
    kisa = ' resimli' if all(r) else ' kisa' if max(map(len, q['c'])) <= 14 else ''
    siklar = ''.join(f'<li><span class="harf">{HARF[i]})</span>{resim(r[i]) if r[i] else satir_ici(c)}</li>' for i, c in enumerate(q['c']))
    yildiz = '<i class="yildiz">★</i>' if q.get('cikmisTarzi') else ''
    return f'<div class="soru"><div class="no">{no}{yildiz}</div><div class="govde"><div class="kok">{kok(q["s"])}</div><ol class="siklar{kisa}">{siklar}</ol></div></div>'


def cevap(q):
    return HARF[q['c'].index(q['a'])]


def asama_cubugu(n):
    return '<span class="cubuk">' + ''.join(f'<i class="{"dolu" if i < n else ""}"></i>' for i in range(4)) + '</span>'


def isaret(ad):
    return f'<i class="isaret">@@{ad}@@</i>'


def kapak():
    kartlar = ''.join(f'''<div class="kp-kart"><div class="kk-ust"><b>{n}</b><span>AŞAMA</span></div><h4>{ad}</h4><p>{alt}</p>
<div class="kk-cubuk">{''.join(f'<i class="{"d" if i < n else ""}"></i>' for i in range(4))}</div><em>12 soru · {dk} dk</em></div>''' for n, (ad, alt, dk) in ASAMA.items())
    return f'''<section class="kapak">{CIZIM}
<div class="kp-ust"><div class="kp-logo"><span class="kp-t">T</span><span class="kp-yayin"><b>TEZCAN</b> YAYINLARI</span></div>
<div class="kp-program"><small>ÖĞRETİM PROGRAMINA UYGUN</small><b>TÜRKİYE YÜZYILI MAARİF MODELİ</b></div></div>
<div class="kp-cizgi"></div><div class="kp-sinif">5. SINIF</div>
<h1 class="kp-baslik" style="font-size:{ayar.BASLIK_PT}pt">{buyuk(ayar.AD).replace(' ', '<br>')}</h1>
<h2 class="kp-alt">Konu Özetli Soru Bankası</h2>
<p class="kp-alt2"><b>{NK} tema</b> · {NK * 4} test · {NS} soru · seviye belirleme sınavı</p>
<div class="kp-serit"><b>AŞAMALI TEST KİTABI</b><span>{NK} TEMA × 4 TEST</span></div>
<div class="kp-kartlar">{kartlar}</div>
<div class="kp-alt-kutu">{MUHUR}<div class="kp-maddeler"><small>YENİ ÖĞRETİM PROGRAMI · 2026-2027</small>
<h3>Türkiye Yüzyılı<br>Maarif Modeli'ne uygun</h3><ul>{''.join(f'<li>{m}</li>' for m in ayar.KAPAK_MADDE).replace('%RESIM%', str(RESIMLI))}</ul></div></div>
</section>'''


def kitabi_tani():
    kartlar = ''.join(f'<div class="kt-kart"><b>{n}</b><div><h4>{ad} <small>· {alt}</small></h4><p>{a}</p></div></div>'
                      for (n, (ad, alt, _)), a in zip(ASAMA.items(), ayar.ASAMA_ACIKLAMA))
    return f'''<section class="sayfa-on"><h2 class="bolum-baslik">Kitabı Tanıyalım</h2>
<p class="giris">Bu kitap 5. sınıf {ayar.AD} dersinin Türkiye Yüzyılı Maarif Modeli öğretim programına göre hazırlanmıştır. Temalar okulda işlendiği sırayla verilmiştir. Her soru, programdaki bir öğrenme çıktısına göre kodlanmıştır.</p>
<div class="kt-akis">
<div><b>1</b><span>Seviye Belirleme Sınavı</span><small>Kitaba başlamadan önce {NSV} soruluk sınavı çöz. Sonuç tablosu hangi temadan başlayacağını gösterir.</small></div>
<div><b>2</b><span>Konu Özeti</span><small>Her temanın başında öğrenme çıktıları, konu özeti ve sık yapılan hatalar.</small></div>
<div><b>3</b><span>Aşamalı Testler</span><small>Her temada 4 test, her testte 12 soru. Kolaydan zora doğru ilerler.</small></div>
<div><b>4</b><span>Cevaplar ve Çözümler</span><small>Kitabın sonunda cevap anahtarı ve her sorunun kısa açıklaması.</small></div></div>
<h3 class="ara-baslik">Testlerin aşamaları</h3><div class="kt-kartlar">{kartlar}</div>
<h3 class="ara-baslik">Soruları çözerken</h3><ul class="ipuclari">
<li>Soru kökündeki <u>altı çizili</u> ifadelere dikkat et: "değildir", "yanlıştır" gibi sözcükler sorunun ne istediğini değiştirir.</li>
<li>Numarasının altında <span class="yildiz">★</span> olan sorular sınav tarzındadır: metin, tablo, grafik, akış şeması veya kod okuyup yorumlamanı ister.</li>
<li>Resimli sorularda önce resme, sonra başlığına, sayılarına ve oklarına bak. Cevap çoğu zaman resmin içindedir.</li>
<li>Her testi tek oturumda, süre tutarak çöz. Süre önerisi test başlığında yazar.</li>
<li>Yanlış yaptığın sorunun açıklamasını Çözümler bölümünden oku, sonra konu özetine geri dön.</li>
<li>Bir testte 12 sorudan 9 ve üstü doğru yaptıysan bir sonraki aşamaya geç.</li></ul></section>'''


def ic_satir(ad, anahtar, ozel=''):
    return f'<div class="ic-satir {ozel}"><span>{ad}</span><b class="sayfa-no">{SAYFA.get(anahtar, "")}</b></div>'


def icindekiler():
    s = [ic_satir('Seviye Belirleme Sınavı', 'seviye', 'ic-ozel')]
    for k in KONULAR:
        s.append(f'<div class="ic-tema"><div class="ic-unite" style="--u:{renk(k)}"><b>{k["unite"]}. TEMA</b> {e(k["ad"])}</div>')
        s.append(ic_satir('Konu özeti', k['id']))
        s += [ic_satir(f'Test {n} <small>{ad} · {alt}</small>', f'{k["id"]}-t{n}') for n, (ad, alt, _) in ASAMA.items()] + ['</div>']
    s += [ic_satir('Cevap Anahtarı', 'anahtar', 'ic-ozel'), ic_satir('Çözümler', 'cozumler', 'ic-ozel')]
    return '<section class="sayfa-on"><h2 class="bolum-baslik">İçindekiler</h2><div class="icindekiler">' + ''.join(s) + '</div></section>'


def renk(k):
    return ayar.TEMA[k['unite']][0]


def seviye():
    konu, sira = {k['id']: k for k in KONULAR}, {}
    for i, q in enumerate(SEVIYE, 1):
        sira.setdefault(q['konu'], []).append(str(i))
    satirlar = ''.join(f'<tr><td><span class="nokta" style="--u:{renk(konu[k])}"></span>{e(konu[k]["ad"])}</td><td>{", ".join(n)}</td>'
                       '<td class="kutu">☐ ☐ ☐</td><td class="kutu">☐ Eksik</td><td class="kutu">☐ Tekrar</td><td class="kutu">☐ Tamam</td></tr>' for k, n in sira.items())
    return f'''<section class="seviye">{isaret('seviye')}<header class="test-bas" style="--u:{ayar.ANA}">
<div class="tb-sol"><span>SINAV</span><b>0</b></div><div class="tb-orta"><small>KİTABA BAŞLAMADAN ÖNCE</small><h3>Seviye Belirleme Sınavı</h3></div>
<div class="tb-sag"><b>{NK} TEMA</b><small>Her temadan 3 soru</small>{asama_cubugu(2)}<em>{NSV} soru · {ayar.SEVIYE_DK} dk</em></div></header>
<p class="yonerge">Bu sınav, 5. sınıf {ayar.AD} temalarının hepsinden soru içerir. Henüz okulda işlemediğin konulardan da soru gelecek; bilmiyorsan boş bırak, sorun değil. Sınav bitince cevaplarını anahtarla karşılaştır ve sondaki tabloyu doldur.</p>
<div class="sorular">{''.join(soru_html(i, q) for i, q in enumerate(SEVIYE, 1))}</div></section>
<section class="seviye-sonuc"><h2 class="bolum-baslik">Seviye Belirleme Sonuç Tablosu</h2>
<p class="giris">Her temadaki üç sorudan kaçını doğru yaptığını işaretle. <b>0 veya 1 doğru: Eksik</b> (konu özetini oku, Test 1'den başla) · <b>2 doğru: Tekrar</b> (özete göz at, Test 2'den başla) · <b>3 doğru: Tamam</b> (doğrudan Test 4'ü çöz). Önce "Eksik" çıkan temalara çalış. Okulda henüz işlenmemiş temalarda "Eksik" çıkması normaldir.</p>
<table class="sonuc"><thead><tr><th>Tema</th><th>Soru</th><th>Doğru</th><th colspan="3">Durum</th></tr></thead><tbody>{satirlar}</tbody></table>
<div class="cevap-mini"><h4>Seviye Belirleme Sınavı · Cevap Anahtarı</h4><div class="mini-izgara">{''.join(f"<span><b>{i}</b>{cevap(q)}</span>" for i, q in enumerate(SEVIYE, 1))}</div></div></section>'''


def tema_acilis(k):
    _, aciklama, konular = ayar.TEMA[k['unite']]
    return f'''<section class="unite-acilis" style="--u:{renk(k)}"><div class="ua-no">{k["unite"]}</div><div class="ua-etiket">{k["unite"]}. TEMA</div>
<h1>{e(k["ad"])}</h1><p>{aciklama}</p><ul class="ua-konular">{''.join(f"<li><b>{e(x)}</b></li>" for x in konular)}</ul>
<div class="ua-sayac"><span><b>{len(k["kodlar"])}</b> öğrenme çıktısı</span><span><b>4</b> test</span><span><b>48</b> soru</span></div></section>'''


def konu_ozeti(k):
    kaz = ''.join(f'<li><b>{c}</b> {e(ayar.KAZANIM[c])}</li>' for c in k['kodlar'])
    return f'''<section class="ozet" style="--u:{renk(k)}"><header class="ozet-bas">{isaret(k["id"])}<span>KONU ÖZETİ</span><h2>{e(k["ad"])}</h2><small>{k["unite"]}. Tema · 5. Sınıf {ayar.AD}</small></header>
<div class="kazanim{' cok' if len(k['kodlar']) > 8 else ''}"><h4>Öğrenme çıktıları</h4><ul>{kaz}</ul></div><div class="not{" sik" if len(k["not"]) > 2600 and len(k["kodlar"]) > 10 else ""}">{md(k["not"])}</div></section>'''


def test(k, t):
    """Sorular önce havuza konur; alttaki betik ölçüp sütunlara ve sayfalara dağıtır."""
    n = t['no']
    ad, alt, dk = ASAMA[n]
    bas = f'''<header class="test-bas">{isaret(f'{k["id"]}-t{n}')}<div class="tb-sol"><span>TEST</span><b>{n}</b></div>
<div class="tb-orta"><small>{k["unite"]}. TEMA</small><h3>{e(k["ad"])}</h3></div>
<div class="tb-sag"><b>{ad}</b><small>{alt}</small>{asama_cubugu(n)}<em>12 soru · {dk} dk</em></div></header>'''
    return (f'<section class="test" style="--u:{renk(k)}" data-ad="{html.escape(buyuk(k["ad"]))}" data-no="{n}">{bas}'
            f'<div class="havuz">{"".join(soru_html(i, q) for i, q in enumerate(t["sorular"], 1))}</div></section>')


DAGIT = '''
const MM=96/25.4, sonuc=[];
const gruplar=(n,k,enc)=>k==1?(n<=enc?[[n]]:[]):[...Array(Math.min(n,enc)).keys()].map(i=>i+1).flatMap(a=>gruplar(n-a,k-1,enc).map(g=>[a,...g]));
for(const t of document.querySelectorAll('.test')){
  const bas=t.querySelector('.test-bas'), hv=t.querySelector('.havuz'), q=[...hv.children];
  const h=q.map(x=>x.getBoundingClientRect().height+6.6*MM);
  const bh=bas.getBoundingClientRect().height+4*MM, T=258*MM-8*MM;
  let en=null;
  for(const k of [4,6]){
    for(const g of gruplar(12,k,k==4?5:4)){
      let i=0,p=0,ok=true;
      g.forEach((a,s)=>{const top=h.slice(i,i+a).reduce((x,y)=>x+y,0), yer=s<2?T-bh:T; if(top>yer)ok=false; p+=(top/yer)**4+Math.abs(a-12/k)*.04; i+=a});
      if(ok&&(!en||p<en.p))en={p,g};
    }
    if(en)break;
  }
  if(!en){sonuc.push('SIĞMADI '+t.dataset.ad+' '+t.dataset.no);continue}
  let i=0; const N=en.g.length/2;
  for(let s=0;s<N;s++){
    const d=document.createElement('div'); d.className='tsayfa'; if(!s)d.append(bas);
    const z=document.createElement('div'); z.className='tizgara'; const ilk=i+1;
    for(const a of en.g.slice(2*s,2*s+2)){const c=document.createElement('div'); c.className='tsutun'; c.append(...q.slice(i,i+a)); i+=a; z.append(c)}
    const f=document.createElement('footer'); f.className='test-alt';
    f.innerHTML=`<span>${t.dataset.ad} · <b>TEST ${t.dataset.no}</b></span><span>SORULAR ${ilk}-${i} · ${s<N-1?'DİĞER SAYFAYA GEÇİNİZ':'TEST BİTTİ'}</span>`;
    d.append(z,f); t.append(d);
    if(d.scrollHeight>d.clientHeight+2)sonuc.push('TAŞTI '+t.dataset.ad+' '+t.dataset.no);
  }
  hv.remove();
}
document.documentElement.dataset.sonuc=sonuc.join('; ')||'tamam';
'''


def cevap_anahtari():
    b = ''.join(f'''<div class="anahtar-blok" style="--u:{renk(k)}"><h4>{k["unite"]}. {e(k["ad"])}</h4><table><thead><tr><th></th>{"".join(f"<td>{i}</td>" for i in range(1, 13))}</tr></thead><tbody>'''
                + ''.join(f'<tr><th>Test {t["no"]}</th>' + ''.join(f'<td>{cevap(q)}</td>' for q in t['sorular']) + '</tr>' for t in k['testler']) + '</tbody></table></div>' for k in KONULAR)
    return f'<section class="anahtar">{isaret("anahtar")}<h2 class="bolum-baslik">Cevap Anahtarı</h2><div class="anahtar-izgara">{b}</div></section>'


def coz(sorular):
    return ''.join(f'<p class="coz"><b>{i}. {cevap(q)}</b> {satir_ici(q["x"])} <small>{q["kod"]}</small></p>' for i, q in enumerate(sorular, 1))


def cozumler():
    p = f'<h3 class="coz-konu" style="--u:{ayar.ANA}">Seviye Belirleme Sınavı</h3>' + coz(SEVIYE)
    for k in KONULAR:
        p += f'<h3 class="coz-konu" style="--u:{renk(k)}">{k["unite"]}. {e(k["ad"])}</h3>' + ''.join(f'<h4 class="coz-test">Test {t["no"]}</h4>' + coz(t['sorular']) for t in k['testler'])
    return f'<section class="cozumler">{isaret("cozumler")}<h2 class="bolum-baslik">Çözümler</h2><div class="coz-sutun">{p}</div></section>'


def kitap():
    css = (KOK / 'kitap.css').read_text(encoding='utf-8')
    for a, b in (('%ANA%', ayar.ANA), ('%ACIK%', ayar.ACIK), ('%KOYU%', ayar.KOYU), ('%UST%', buyuk(ayar.AD))):
        css = css.replace(a, b)
    govde = [kapak(), kitabi_tani(), icindekiler(), seviye()]
    for k in KONULAR:
        govde += [tema_acilis(k), konu_ozeti(k)] + [test(k, t) for t in k['testler']]
    govde += [cevap_anahtari(), cozumler()]
    return f'<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>{ayar.AD} 5 · Konu Özetli Soru Bankası</title><style>{css}</style></head><body>{"".join(govde)}<script>{DAGIT}</script></body></html>'


def bas(h, p):
    h.write_text(kitap(), encoding='utf-8')
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profil:
        ortak = [chrome(), '--headless=new', '--disable-gpu', f'--user-data-dir={profil}']
        dom = subprocess.run(ortak + ['--dump-dom', h.as_uri()], check=True, capture_output=True, timeout=180).stdout.decode('utf-8')
        durum = re.search(r'data-sonuc="([^"]*)"', dom)
        if not durum or durum[1] != 'tamam':
            sys.exit(f'Sayfa düzeni hatası: {durum and durum[1]}')
        subprocess.run(ortak + ['--no-pdf-header-footer', f'--print-to-pdf={p}', h.as_uri()], check=True, capture_output=True, timeout=180)
    d = pymupdf.open(stream=p.read_bytes())
    for i, s in enumerate(d, 1):
        for ad in re.findall(r'@@([a-z0-9-]+)@@', s.get_text()):
            SAYFA[ad] = i
    return d


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    h, p = KOK / f'{ayar.DERS}-5-soru-bankasi.html', KOK / f'{ayar.DERS}-5-soru-bankasi.pdf'
    bas(h, p)  # 1. geçiş: sayfa numaralarını bulmak için
    ilk = dict(SAYFA)
    d = bas(h, p)  # 2. geçiş: içindekiler numaralı
    beklenen = {'seviye', 'anahtar', 'cozumler'} | {k['id'] for k in KONULAR} | {f'{k["id"]}-t{n}' for k in KONULAR for n in ASAMA}
    if set(SAYFA) != beklenen or ilk != SAYFA:
        sys.exit(f'İçindekiler tutmuyor: {beklenen ^ set(SAYFA)}')
    yer = [[1, 'Seviye Belirleme Sınavı', SAYFA['seviye']]]
    for k in KONULAR:
        yer += [[1, f'{k["unite"]}. {k["ad"]}', SAYFA[k['id']] - 1], [2, 'Konu özeti', SAYFA[k['id']]]] + [[2, f'Test {n}: {a[0].capitalize() if n < 3 else {3: "Zor", 4: "Sınav tarzı"}[n]}', SAYFA[f'{k["id"]}-t{n}']] for n, a in ASAMA.items()]
    d.set_toc(yer + [[1, 'Cevap Anahtarı', SAYFA['anahtar']], [1, 'Çözümler', SAYFA['cozumler']]])
    p.unlink()
    d.save(p, garbage=3, deflate=True)
    print('yazıldı:', p, f'({len(d)} sayfa, {p.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
