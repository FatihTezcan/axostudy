# Türkçe 5. sınıf içeriği

Türkiye Yüzyılı Maarif Modeli'ne göre hazırlanmış 288 test sorusu, 6 çalışma notu ve 18 soruluk seviye belirleme sınavı. Düzeni [Fen içeriğiyle](../fen/README.md) aynıdır. Uygulamaya henüz bağlanmadı.

| Tema | Ad (dosya) | İçinde neler var? |
|---|---|---|
| 1 | Oyun Dünyası ([tr-1](kaynak/tr-1.md)) | kelime anlamı, isim – fiil, tahmin, nokta, hece |
| 2 | Atatürk'ü Tanımak ([tr-2](kaynak/tr-2.md)) | şiir, söz sanatları, ikileme, virgül, soru işareti, büyük harf |
| 3 | Duygularımı Tanıyorum ([tr-3](kaynak/tr-3.md)) | hikâye unsurları, atasözü – deyim, düşünceyi geliştirme yolları, amaç, ünlem |
| 4 | Geleneklerimiz ([tr-4](kaynak/tr-4.md)) | çıkarım, ana fikir, özet, karşılaştırma, sayılar, kesme işareti |
| 5 | İletişim ve Sosyal İlişkiler ([tr-5](kaynak/tr-5.md)) | açık – örtük anlatım, yorumlama, zaman sözleri, tarih yazımı, tırnak |
| 6 | Sağlıklı Yaşıyorum ([tr-6](kaynak/tr-6.md)) | sıralı anlatım, örnekleme, gerekçe, yıl tekrarı |

## Klasördekiler

| Dosya | Ne var |
|---|---|
| [kaynak/](kaynak/) | 6 temanın çalışma notu ve 4'er testi (düz metin, düzenlenebilir) |
| [kaynak/seviye.md](kaynak/seviye.md) | 18 soruluk seviye belirleme sınavı ve puanlama kuralları |
| [turkce.json](turkce.json) | Uygulamanın kullanacağı derlenmiş veri |
| [pdf/turkce-5-soru-bankasi.pdf](pdf/turkce-5-soru-bankasi.pdf) | Basılabilir konu özetli soru bankası |
| [ayar.py](ayar.py) | Derse özel renk, kapak metinleri ve öğrenme çıktıları |

## Düzenleme
İçerik `kaynak/*.md` dosyalarında yazılır. Bir soruyu düzelttikten sonra:

```bash
python3 kaynaklar/turkce/derle.py        # kaynak/*.md → turkce.json (kontrol ederek)
python3 kaynaklar/turkce/pdf/kitap.py    # turkce.json → PDF (Chrome ve "pip install pymupdf" gerekir)
```

Derleyici her temada 4×12 soru, her soruda 1 doğru ve 3 yanlış şık, açıklama ve geçerli öğrenme çıktısı olduğunu kontrol eder. Hata varsa json yazılmaz. Doğru şık kaynakta hep ilk sıradadır; derleyici şıkları A-B-C-D eşit dağılacak şekilde karıştırır.

## turkce.json biçimi
`fen.json` ile aynı: `s` (soru), `c` (şıklar), `a` (doğru cevap), `x` (açıklama), `id`, `kod`. Farkları:

- `zorluk` (kolay, orta, zor, çok zor) ve `cikmisTarzi` (bursluluk sınavı tarzında yazılan özgün sorularda `true`) alanları eklendi.
- Soru metninde `**kalın**`, boş satırla ayrılan paragraflar, `/ ` ile başlayan şiir dizeleri ve `| a | b |` tabloları olabilir. Uygulama bunları biçimlendirmeli, yoksa işaretler ekranda görünür.
- `haftalar` alanı temanın okulda işlendiği haftaları verir (ör. `14-18`). MEB'in 2026-2027 taslak çerçeve yıllık planından alındı. İki tema aynı haftayı paylaşabilir.
- Seviye belirlemede tema başına 2 değil **3 soru** vardır; puanlama kuralı json içindedir.

## Nasıl hazırlandı?

- "Konu" olarak MEB'in 6 teması alındı. Sıra, `MUFREDAT.md`'deki okul sırasıdır.
- Her soru, ölçtüğü **öğrenme çıktısıyla** etiketlidir. Sonraki temalarda önceki temaların çıktılarından tekrar soruları da vardır.
- Programın 5. sınıf sınırlarına uyuldu. 6. sınıfta başlayan **gerçek, mecaz ve terim anlam, kök ve ek, yapım ve çekim eki, ses olayları, karşıtlık ve abartma sanatı** sorulmadı.
- Her testte 12 soru, her soruda 4 seçenek ve tek doğru cevap vardır. Doğru cevaplar A, B, C ve D'ye eşit dağıtıldı.
- Okuma parçaları ve şiirler bu çalışma için yazıldı, ders kitabından alınmadı. Nasreddin Hoca fıkraları ve atasözleri halk kültüründendir. Öğrencilere sunulmadan önce bir **Türkçe öğretmeninin gözden geçirmesi** önerilir.
- Dinleme, konuşma, yazma ve akıcı okuma becerileri çoktan seçmeli testle ölçülemez. Bu içerik okuduğunu anlama, söz varlığı, dil yapıları, yazım ve noktalamayı yoklar.

## Testlerin zorluğu

| Test | Adı | Düzey |
|---|---|---|
| 1 | Kolay | Kolay |
| 2 | Orta | Orta |
| 3 | Zor | Zor |
| 4 | Sınav Tarzı | Çok zor |

Zorluk düzeyleri tahminîdir, gerçek öğrenci sonuçlarıyla güncellenmelidir.

## Çıkmış sorulardan esinlenen sorular (★)

Her konuda 12, toplamda 72 soru, MEB'in İOKBS (bursluluk) 5. sınıf Türkçe sorularının **tarzından** esinlenerek yazıldı: cümle sıralama, akışı bozan cümle, değinilmeyen bilgi, asıl anlatılmak istenen, anlamı verilen söz, söz sanatı bulma, tablo yorumlama. Sorular kopya değildir, metinler yenidir. ★ sorular Test 3 ve Test 4'tedir.

- İncelenen kitapçıklar: [2024](https://odsgm.meb.gov.tr/meb_iys_dosyalar/2024_04/22174119_5_sinif_a_24.pdf) ve [2025](https://odsgm.meb.gov.tr/meb_iys_dosyalar/2025_04/28174038_5_sinif_a_25.pdf)
- 2024 sınavı eski programa göredir. Yeni programda olmayan konular alınmadı.
- 2026 kitapçığının Türkçe bölümü incelenmedi.

## Kaynak

Öğrenme çıktıları: [MEB, Türkiye Yüzyılı Maarif Modeli, Ortaokul Türkçe Dersi 5. Sınıf](https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/54)
