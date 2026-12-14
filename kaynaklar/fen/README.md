# Fen Bilimleri 5. sınıf içeriği

Kaynak: MEB 2026-2027 Fen Bilimleri 5. sınıf taslak çerçeve yıllık planı (Türkiye Yüzyılı Maarif Modeli) ve tymm.meb.gov.tr ünite sayfalarındaki kapsam sınırları. Her soru bir öğrenme çıktısına (FB.5.x.x) bağlıdır.

## Ne var?
- **18 konu:** Her konuda bir çalışma notu ve 4 test, her testte 12 soru (toplam 864 soru)
  - Test 1: temel kavramlar · Test 2: karşılaştırma ve günlük yaşam · Test 3: deney, tablo, değişken · Test 4: bağlam temelli (yeni nesil) karma
- **Seviye belirleme sınavı:** 36 soru, her konudan 2. Puanlama ve öneri sırası [kaynak/seviye.md](kaynak/seviye.md) içindeki "Açıklama" bölümünde.

| Ünite | Konular (dosya) |
|---|---|
| 1. Gökyüzündeki Komşularımız ve Biz | Güneş (fen-1-1), Ay ve evreleri (fen-1-2), Güneş-Dünya-Ay (fen-1-3) |
| 2. Kuvveti Tanıyalım | Kuvvet ve ölçülmesi (fen-2-1), Kütle ve ağırlık (fen-2-2), Sürtünme (fen-2-3) |
| 3. Canlıların Yapısına Yolculuk | Hücre (fen-3-1), Destek ve hareket sistemi (fen-3-2) |
| 4. Işığın Dünyası | Işığın yayılması (fen-4-1), Madde ve ışık (fen-4-2), Tam gölge (fen-4-3) |
| 5. Maddenin Doğası | Tanecikli yapı (fen-5-1), Isı ve sıcaklık (fen-5-2), Hâl değişimi (fen-5-3), İletken-yalıtkan (fen-5-4) |
| 6. Yaşamımızdaki Elektrik | Devre sembolleri (fen-6-1), Ampul parlaklığı (fen-6-2) |
| 7. Sürdürülebilir Yaşam ve Geri Dönüşüm | Evsel atıklar ve geri dönüşüm (fen-7-1) |

## Düzenleme
İçerik `kaynak/*.md` dosyalarında yazılır, düz metin olarak okunur. Uygulama `fen.json` dosyasını kullanır. Bir soruyu düzelttikten sonra:

```
python3 kaynaklar/fen/derle.py
```

Derleyici her konuda 4×12 soru, her soruda 1 doğru + 3 yanlış şık ve açıklama olduğunu, kazanım kodunun konuya ait olduğunu kontrol eder. Hata varsa `fen.json` yazılmaz. Doğru şık kaynakta hep ilk sırada yazılır; derleyici şıkları her testte A-B-C-D eşit dağılacak şekilde karıştırır.

## fen.json biçimi
Sorular uygulamadaki biçimle aynı: `s` (soru), `c` (şıklar), `a` (doğru cevap), `x` (açıklama), ek olarak `id` ve `kod` (kazanım). Konularda `haftalar` alanı okulda işlendiği haftaları verir (öneri sırası için).
