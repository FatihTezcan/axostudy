# Kaynaklar

Derslerin içeriğini hazırlarken kullandığımız resmî kaynaklar ve repodaki hazır içerik dosyaları.

## Fen Bilimleri (5. sınıf)

### Resmî kaynaklar (MEB)

İçerik, Türkiye Yüzyılı Maarif Modeli (TYMM) Fen Bilimleri öğretim programına ve 2026-2027 çerçeve yıllık planına göre hazırlandı.

- [TYMM Fen Bilimleri öğretim programı](https://tymm.meb.gov.tr/ogretim-programlari/fen-bilimleri-dersi/6)
- 5. sınıf ünite sayfaları (öğrenme çıktıları, kapsam sınırları ve ölçme önerileri):
  - [1. Ünite: Gökyüzündeki Komşularımız ve Biz](https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/367)
  - [2. Ünite: Kuvveti Tanıyalım](https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/368)
  - [3. Ünite: Canlıların Yapısına Yolculuk](https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/388)
  - [4. Ünite: Işığın Dünyası](https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/399)
  - [5. Ünite: Maddenin Doğası](https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/404)
  - [6. Ünite: Yaşamımızdaki Elektrik](https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/407)
  - [7. Ünite: Sürdürülebilir Yaşam ve Geri Dönüşüm](https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/408)
- `FEN BİLİMLERİ (3-8. SINIFLAR) TASLAK ÇERÇEVE YILLIK PLAN.xlsx` (MEB, 2026-2027): konu sırası, haftalar ve FB.5.1.1 – FB.5.7.3 öğrenme çıktısı kodları bu dosyanın 5. sınıf sayfasından alındı. Dosya repoda yok.

MEB'in resmî örnek sorularına ulaşılamadı. Sorular, ünite sayfalarındaki öğrenme çıktıları ve önerilen ölçme türlerine göre (senaryo, tablo, değişken, model) yazıldı; gerçek MEB sorularından uyarlanmadı.

### Repodaki içerik

| Dosya | Ne var |
|---|---|
| [kaynaklar/fen/README.md](fen/README.md) | İçeriğin açıklaması, düzenleme ve derleme talimatı |
| [kaynaklar/fen/kaynak/](fen/kaynak/) | 18 konunun çalışma notları ve 4'er testi (düz metin, düzenlenebilir) |
| [kaynaklar/fen/kaynak/seviye.md](fen/kaynak/seviye.md) | 36 soruluk seviye belirleme sınavı ve puanlama kuralları |
| [kaynaklar/fen/fen.json](fen/fen.json) | Uygulamanın kullanacağı derlenmiş veri (864 test sorusu + 36 seviye sorusu) |
| [kaynaklar/fen/pdf/fen-5-soru-bankasi.pdf](fen/pdf/fen-5-soru-bankasi.pdf) | Basılabilir konu özetli soru bankası (191 sayfa) |

Komutlar:

```bash
python3 kaynaklar/fen/derle.py        # kaynak/*.md → fen.json (kontrol ederek)
python3 kaynaklar/fen/pdf/kitap.py    # fen.json → soru bankası PDF'i (Chrome gerekir)
```

### Öğretmen kontrolü bekleyenler

- Kemik çeşitleri (uzun, kısa, yassı) ve geri dönüşüm kutusu renkleri (Sıfır Atık: mavi, sarı, yeşil, gri) ders kitabıyla karşılaştırılmalı.
- Doğru şık soruların yaklaşık yarısında en uzun şık; yanlış şıklar uzatılmalı.

## Matematik (5. sınıf)

### Resmî kaynaklar (MEB)

- [TYMM Ortaokul Matematik dersi, 5. sınıf tema sayfaları](https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/447)
- Bursluluk sınavı (İOKBS) 5. sınıf kitapçıkları: [2024](https://odsgm.meb.gov.tr/meb_iys_dosyalar/2024_04/22174119_5_sinif_a_24.pdf), [2025](https://odsgm.meb.gov.tr/meb_iys_dosyalar/2025_04/28174038_5_sinif_a_25.pdf). Yalnız soru tarzı için incelendi, soru alınmadı.

### Repodaki içerik

| Dosya | Ne var |
|---|---|
| [kaynaklar/matematik/README.md](matematik/README.md) | İçeriğin açıklaması, düzenleme ve derleme talimatı |
| [kaynaklar/matematik/kaynak/](matematik/kaynak/) | 7 temanın çalışma notları ve 4'er testi (düz metin, düzenlenebilir) |
| [kaynaklar/matematik/kaynak/seviye.md](matematik/kaynak/seviye.md) | 21 soruluk seviye belirleme sınavı ve puanlama kuralları |
| [kaynaklar/matematik/matematik.json](matematik/matematik.json) | Uygulamanın kullanacağı derlenmiş veri (336 test sorusu + 21 seviye sorusu) |
| [kaynaklar/matematik/pdf/matematik-5-soru-bankasi.pdf](matematik/pdf/matematik-5-soru-bankasi.pdf) | Basılabilir konu özetli soru bankası |

### Öğretmen kontrolü bekleyenler

- Soruların ve çalışma notlarının tamamı. Henüz bir öğretmen incelemedi.
- Geometrik çizim ve ölçme becerileri çoktan seçmeli soruyla tam ölçülemez; bu testler bilgi kısmını yoklar.

## Türkçe (5. sınıf)

### Resmî kaynaklar (MEB)

- [TYMM Ortaokul Türkçe dersi, 5. sınıf tema sayfaları](https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/54)
- Bursluluk sınavı (İOKBS) 5. sınıf kitapçıkları: [2024](https://odsgm.meb.gov.tr/meb_iys_dosyalar/2024_04/22174119_5_sinif_a_24.pdf), [2025](https://odsgm.meb.gov.tr/meb_iys_dosyalar/2025_04/28174038_5_sinif_a_25.pdf). Yalnız soru tarzı için incelendi, soru alınmadı.

### Repodaki içerik

| Dosya | Ne var |
|---|---|
| [kaynaklar/turkce/README.md](turkce/README.md) | İçeriğin açıklaması, düzenleme ve derleme talimatı |
| [kaynaklar/turkce/kaynak/](turkce/kaynak/) | 6 temanın çalışma notları ve 4'er testi (düz metin, düzenlenebilir) |
| [kaynaklar/turkce/kaynak/seviye.md](turkce/kaynak/seviye.md) | 18 soruluk seviye belirleme sınavı ve puanlama kuralları |
| [kaynaklar/turkce/turkce.json](turkce/turkce.json) | Uygulamanın kullanacağı derlenmiş veri (288 test sorusu + 18 seviye sorusu) |
| [kaynaklar/turkce/pdf/turkce-5-soru-bankasi.pdf](turkce/pdf/turkce-5-soru-bankasi.pdf) | Basılabilir konu özetli soru bankası |

### Öğretmen kontrolü bekleyenler

- Soruların ve çalışma notlarının tamamı. Henüz bir öğretmen incelemedi.
- Dinleme, konuşma, yazma ve akıcı okuma testle ölçülemez; içerik okuduğunu anlama, söz varlığı, dil yapıları, yazım ve noktalamayı yoklar.

## Sosyal Bilgiler (5. sınıf)

### Resmî kaynaklar (MEB)

- TYMM Sosyal Bilgiler dersi, 5. sınıf sayfaları:
  - [1. Birlikte Yaşamak](https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/379)
  - [2. Evimiz Dünya](https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/383)
  - [3. Ortak Mirasımız](https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/389)
  - [4. Yaşayan Demokrasimiz](https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/394)
  - [5. Hayatımızdaki Ekonomi](https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/402)
  - [6. Teknoloji ve Sosyal Bilimler](https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/405)
- Bursluluk sınavı (İOKBS) 5. sınıf kitapçığı: [2024](https://odsgm.meb.gov.tr/meb_iys_dosyalar/2024_04/22174119_5_sinif_a_24.pdf). Yalnız soru tarzı için incelendi, soru alınmadı.

### Repodaki içerik

| Dosya | Ne var |
|---|---|
| [kaynaklar/sosyal/README.md](sosyal/README.md) | İçeriğin açıklaması, düzenleme ve derleme talimatı |
| [kaynaklar/sosyal/kaynak/](sosyal/kaynak/) | 6 temanın çalışma notları ve 4'er testi (düz metin, düzenlenebilir) |
| [kaynaklar/sosyal/kaynak/seviye.md](sosyal/kaynak/seviye.md) | 18 soruluk seviye belirleme sınavı ve puanlama kuralları |
| [kaynaklar/sosyal/gorsel/](sosyal/gorsel/) | Sorularda kullanılan 108 özgün resim (SVG) |
| [kaynaklar/sosyal/sosyal.json](sosyal/sosyal.json) | Uygulamanın kullanacağı derlenmiş veri (288 test sorusu + 18 seviye sorusu, 143'ü resimli) |
| [kaynaklar/sosyal/pdf/sosyal-5-soru-bankasi.pdf](sosyal/pdf/sosyal-5-soru-bankasi.pdf) | Basılabilir konu özetli soru bankası |

### Öğretmen kontrolü bekleyenler

- Soruların, çalışma notlarının ve haritaların tamamı. Henüz bir öğretmen incelemedi.
- Tarihler ve komşu ülke bilgileri (sınır uzunlukları yaklaşıktır) ders kitabıyla karşılaştırılmalı.

## İngilizce (5. sınıf)

### Resmî kaynaklar (MEB)

- [TYMM İngilizce dersi, 5. sınıf](https://tymm.meb.gov.tr/ogretim-programlari/ingilizce-dersi-temel-egitim/6). Temalar:
  - [1. School Life](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/716)
  - [2. Classroom Life](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/718)
  - [3. Personal Life](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/724)
  - [4. Family Life](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/729)
  - [5. Life in the Neighbourhood & City](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/736)
  - [6. Life in the World](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/740)
  - [7. Life in Nature](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/747)
  - [8. Life in the Universe & Future](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/750)

### Repodaki içerik

| Dosya | Ne var |
|---|---|
| [kaynaklar/ingilizce/README.md](ingilizce/README.md) | İçeriğin açıklaması, düzenleme ve derleme talimatı |
| [kaynaklar/ingilizce/kaynak/](ingilizce/kaynak/) | 8 temanın çalışma notları ve 4'er testi (düz metin, düzenlenebilir) |
| [kaynaklar/ingilizce/kaynak/seviye.md](ingilizce/kaynak/seviye.md) | 24 soruluk seviye belirleme sınavı ve puanlama kuralları |
| [kaynaklar/ingilizce/gorsel/](ingilizce/gorsel/) | Sorularda kullanılan 165 resim (SVG) |
| [kaynaklar/ingilizce/ingilizce.json](ingilizce/ingilizce.json) | Uygulamanın kullanacağı derlenmiş veri (384 test sorusu + 24 seviye sorusu, 189'u resimli) |
| [kaynaklar/ingilizce/pdf/ingilizce-5-soru-bankasi.pdf](ingilizce/pdf/ingilizce-5-soru-bankasi.pdf) | Basılabilir konu özetli soru bankası |

### Öğretmen kontrolü bekleyenler

- Soruların, çalışma notlarının ve Türkçe açıklamaların tamamı. Henüz bir İngilizce öğretmeni incelemedi.

## Bilişim Teknolojileri ve Yazılım (5. sınıf)

### Resmî kaynaklar (MEB)

- [TYMM Bilişim Teknolojileri ve Yazılım dersi, 5. sınıf](https://tymm.meb.gov.tr/ogretim-programlari/bilisim-teknolojileri-ve-yazilim-dersi/6). Temalar:
  - [1. Bilişim Teknolojilerinin Hayatımızdaki Yeri](https://tymm.meb.gov.tr/bilisim-teknolojileri-ve-yazilim-dersi/unite/674)
  - [2. Dijital Ürün Tasarımı ve Geliştirme](https://tymm.meb.gov.tr/bilisim-teknolojileri-ve-yazilim-dersi/unite/675)
  - [3. Bilgisayar Ağları ve İletişim](https://tymm.meb.gov.tr/bilisim-teknolojileri-ve-yazilim-dersi/unite/676)
  - [4. Bilişim Etiği ve Siber Güvenlik](https://tymm.meb.gov.tr/bilisim-teknolojileri-ve-yazilim-dersi/unite/677)
  - [5. Yapay Zekâ](https://tymm.meb.gov.tr/bilisim-teknolojileri-ve-yazilim-dersi/unite/678)
  - [6. Yazılım Tasarımı ve Programlama](https://tymm.meb.gov.tr/bilisim-teknolojileri-ve-yazilim-dersi/unite/679)

### Repodaki içerik

| Dosya | Ne var |
|---|---|
| [kaynaklar/bilisim/README.md](bilisim/README.md) | İçeriğin açıklaması, düzenleme ve derleme talimatı |
| [kaynaklar/bilisim/kaynak/](bilisim/kaynak/) | 6 temanın çalışma notları ve 4'er testi (düz metin, düzenlenebilir) |
| [kaynaklar/bilisim/kaynak/seviye.md](bilisim/kaynak/seviye.md) | 18 soruluk seviye belirleme sınavı ve puanlama kuralları |
| [kaynaklar/bilisim/gorsel/](bilisim/gorsel/) | Sorularda kullanılan 112 resim (SVG) |
| [kaynaklar/bilisim/bilisim.json](bilisim/bilisim.json) | Uygulamanın kullanacağı derlenmiş veri (288 test sorusu + 18 seviye sorusu, 156'sı resimli) |
| [kaynaklar/bilisim/pdf/bilisim-5-soru-bankasi.pdf](bilisim/pdf/bilisim-5-soru-bankasi.pdf) | Basılabilir konu özetli soru bankası |

### Öğretmen kontrolü bekleyenler

- Soruların, çalışma notlarının ve açıklamaların tamamı. Henüz bir bilişim öğretmeni incelemedi.

## Din Kültürü ve Ahlak Bilgisi (5. sınıf)

### Resmî kaynaklar (MEB)

- [TYMM Din Kültürü ve Ahlak Bilgisi Dersi (Temel Eğitim) öğretim programı](https://tymm.meb.gov.tr/ogretim-programlari/din-kulturu-ve-ahlak-bilgisi-dersi-temel-egitim/6), 5. sınıf ünite sayfaları. Hazırlık sırasında okulların yayımladığı [konu ve kazanım listesi](https://nerminahmethasoglukizaihl.meb.k12.tr/meb_iys_dosyalar/34/40/768307/dosyalar/2025_02/11103426_10214200_5.sinifdinkulturuburslulukkonuvekazanimlaritymmkapsaminda2025.pdf) ve [Aydın İl MEB'in ortak yazılı belgesi](https://aydin.meb.gov.tr/meb_iys_dosyalar/2024_09/23151931_dinkulturuveahlakbilgisi_ortaokul.pdf) de kullanıldı.
- Üniteler: 1. Allah İnancı, 2. Namaz, 3. Kur'an-ı Kerim, 4. Peygamber Kıssaları, 5. Mimarimizde Dinî Motifler (18 öğrenme çıktısı).

### Repodaki içerik

| Dosya | Ne var |
|---|---|
| [kaynaklar/din/README.md](din/README.md) | İçeriğin açıklaması, düzenleme ve derleme talimatı |
| [kaynaklar/din/kaynak/](din/kaynak/) | 5 ünitenin çalışma notları ve 4'er testi (düz metin, düzenlenebilir) |
| [kaynaklar/din/kaynak/seviye.md](din/kaynak/seviye.md) | 15 soruluk seviye belirleme sınavı ve puanlama kuralları |
| [kaynaklar/din/din.json](din/din.json) | Uygulamanın kullanacağı derlenmiş veri (240 test sorusu + 15 seviye sorusu) |
| [kaynaklar/din/pdf/din-5-soru-bankasi.pdf](din/pdf/din-5-soru-bankasi.pdf) | Basılabilir konu özetli soru bankası (67 sayfa) |

### Öğretmen kontrolü bekleyenler

- Soruların ve çalışma notlarının tamamı. Henüz bir öğretmen incelemedi.
- Kıssa seçimi (8 peygamber) ve cami örnekleri ders kitabıyla karşılaştırılmalı. Programın 4. ünitede andığı kıssalar Hz. Nuh, Hz. İbrahim, Hz. Musa ve Hz. İsa (ayrıca Hz. Meryem).
- Sure ve duaların okunuş ve meal metinleri ders kitabındaki metinle aynı olmayabilir.

