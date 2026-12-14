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
