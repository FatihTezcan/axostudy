"""Kitabın kapağı (tek sayfa, taşmalı)."""

# Arka plan çizimleri: atom, Ay evreleri, ışık ışınları, devre. İnce beyaz çizgiler.
CIZIM = '''
<svg class="kp-cizim" viewBox="0 0 800 1130" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#fff">
  <g opacity=".2" stroke-width="2.2">
    <!-- atom -->
    <g transform="translate(600 420)">
      <ellipse rx="190" ry="62"/>
      <ellipse rx="190" ry="62" transform="rotate(60)"/>
      <ellipse rx="190" ry="62" transform="rotate(-60)"/>
      <circle r="20" fill="#fff" fill-opacity=".35"/>
      <circle cx="190" cy="0" r="7" fill="#fff"/>
      <circle cx="-95" cy="-164" r="7" fill="#fff" transform="rotate(0)"/>
    </g>
    <!-- Ay evreleri yayı -->
    <g transform="translate(20 -455)">
      <circle cx="455" cy="690" r="16"/>
      <path d="M520 655 a16 16 0 1 1 0 32 a9 16 0 1 0 0 -32z" fill="#fff" fill-opacity=".5"/>
      <circle cx="585" cy="640" r="16"/><path d="M585 624 a16 16 0 0 1 0 32z" fill="#fff" fill-opacity=".5"/>
      <circle cx="650" cy="636" r="16" fill="#fff" fill-opacity=".5"/>
      <circle cx="715" cy="646" r="16"/><path d="M715 630 a16 16 0 0 0 0 32z" fill="#fff" fill-opacity=".5"/>
    </g>
  </g>
  <g opacity=".16" stroke-width="2">
    <circle cx="88" cy="660" r="52"/><circle cx="88" cy="660" r="18"/><circle cx="88" cy="660" r="5" fill="#fff"/>
    <circle cx="735" cy="1060" r="40"/><circle cx="735" cy="1060" r="11"/>
  </g>
</svg>'''

MUHUR = '''
<svg class="kp-muhur" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs><path id="yay" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs>
  <circle cx="100" cy="100" r="96" fill="none" stroke="#fff" stroke-width="3"/>
  <circle cx="100" cy="100" r="58" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/>
  <text font-family="Avenir Next" font-weight="800" font-size="12.2" letter-spacing="1.55" fill="#fff">
    <textPath href="#yay" startOffset="0">TÜRKİYE YÜZYILI MAARİF MODELİ • PROGRAMA UYGUN •</textPath>
  </text>
  <path d="M74 98 l18 18 l36 -38" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="100" y="140" text-anchor="middle" font-family="Avenir Next" font-weight="800" font-size="12" letter-spacing="3.5" fill="#fff" opacity=".85">MAARİF</text>
</svg>'''


def kart(no, ad, alt, dolu, soru, dk):
    cubuk = ''.join(f'<i class="{"d" if i < dolu else ""}"></i>' for i in range(4))
    return f'''<div class="kp-kart">
  <div class="kk-ust"><b>{no}</b><span>AŞAMA</span></div>
  <h4>{ad}</h4><p>{alt}</p>
  <div class="kk-cubuk">{cubuk}</div>
  <em>{soru} soru · {dk} dk</em>
</div>'''


KAPAK = f'''<section class="kapak">
{CIZIM}
<div class="kp-ust">
  <div class="kp-logo"><span class="kp-t">T</span><span class="kp-yayin"><b>TEZCAN</b> YAYINLARI</span></div>
  <div class="kp-program"><small>ÖĞRETİM PROGRAMINA UYGUN</small><b>TÜRKİYE YÜZYILI MAARİF MODELİ</b></div>
</div>
<div class="kp-cizgi"></div>
<div class="kp-sinif">5. SINIF</div>
<h1 class="kp-baslik"><span>FEN</span><span>BİLİMLERİ</span></h1>
<h2 class="kp-alt">Konu Özetli Soru Bankası</h2>
<p class="kp-alt2"><b>7 ünite</b> · 18 konu · 864 soru · seviye belirleme sınavı</p>
<div class="kp-serit"><b>AŞAMALI TEST KİTABI</b><span>18 KONU × 4 TEST</span></div>
<div class="kp-kartlar">
{kart(1, 'KOLAY', 'Temel Düzey', 1, 12, 15)}
{kart(2, 'ORTA', 'Uygulama Düzeyi', 2, 12, 20)}
{kart(3, 'ZOR', 'Deney ve Çıkarım', 3, 12, 25)}
{kart(4, 'YENİ NESİL', 'Bağlam Temelli', 4, 12, 25)}
</div>
<div class="kp-alt-kutu">
  {MUHUR}
  <div class="kp-maddeler">
    <small>YENİ ÖĞRETİM PROGRAMI · 2026-2027</small>
    <h3>Türkiye Yüzyılı<br>Maarif Modeli'ne uygun</h3>
    <ul>
      <li>Her soru programdaki öğrenme çıktısına göre kodlu</li>
      <li>Bağlam ve beceri temelli yeni soru modeli</li>
      <li>%RESIM% resimli soru: deney düzeneği, devre, grafik</li>
      <li>MEB 2026-2027 yıllık planındaki konu sırasıyla</li>
    </ul>
  </div>
</div>
</section>'''
