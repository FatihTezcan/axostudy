# Matematik 5. sınıf içeriği

Türkiye Yüzyılı Maarif Modeli'ne göre hazırlanmış 336 test sorusu, 7 çalışma notu ve 21 soruluk seviye belirleme sınavı. Düzeni [Fen içeriğiyle](../fen/README.md) aynıdır. Uygulamaya henüz bağlanmadı.

| Tema | Ad (dosya) | Öğrenme çıktıları |
|---|---|---|
| 1 | Geometrik Şekiller ([mat-1](kaynak/mat-1.md)) | MAT.5.3.1 – MAT.5.3.7 |
| 2 | Sayılar ve Nicelikler (1) ([mat-2](kaynak/mat-2.md)) | MAT.5.1.1 – MAT.5.1.2 |
| 3 | Geometrik Nicelikler ([mat-3](kaynak/mat-3.md)) | MAT.5.4.1 – MAT.5.4.4 |
| 4 | Sayılar ve Nicelikler (2): Kesirler ([mat-4](kaynak/mat-4.md)) | MAT.5.1.3 – MAT.5.1.4 |
| 5 | İstatistiksel Araştırma Süreci ([mat-5](kaynak/mat-5.md)) | MAT.5.5.1 – MAT.5.5.2 |
| 6 | İşlemlerle Cebirsel Düşünme ([mat-6](kaynak/mat-6.md)) | MAT.5.2.1 – MAT.5.2.4 |
| 7 | Veriden Olasılığa ([mat-7](kaynak/mat-7.md)) | MAT.5.6.1 – MAT.5.6.2 |

## Klasördekiler

| Dosya | Ne var |
|---|---|
| [kaynak/](kaynak/) | 7 temanın çalışma notu ve 4'er testi (düz metin, düzenlenebilir) |
| [kaynak/seviye.md](kaynak/seviye.md) | 21 soruluk seviye belirleme sınavı ve puanlama kuralları |
| [matematik.json](matematik.json) | Uygulamanın kullanacağı derlenmiş veri |
| [pdf/matematik-5-soru-bankasi.pdf](pdf/matematik-5-soru-bankasi.pdf) | Basılabilir konu özetli soru bankası |
| [ayar.py](ayar.py) | Derse özel renk, kapak metinleri ve öğrenme çıktıları |

## Düzenleme
İçerik `kaynak/*.md` dosyalarında yazılır. Bir soruyu düzelttikten sonra:

```bash
python3 kaynaklar/matematik/derle.py        # kaynak/*.md → matematik.json (kontrol ederek)
python3 kaynaklar/matematik/pdf/kitap.py    # matematik.json → PDF (Chrome ve "pip install pymupdf" gerekir)
```

Derleyici her temada 4×12 soru, her soruda 1 doğru ve 3 yanlış şık, açıklama ve geçerli öğrenme çıktısı olduğunu kontrol eder. Hata varsa json yazılmaz. Doğru şık kaynakta hep ilk sıradadır; derleyici şıkları A-B-C-D eşit dağılacak şekilde karıştırır.

## matematik.json biçimi
`fen.json` ile aynı: `s` (soru), `c` (şıklar), `a` (doğru cevap), `x` (açıklama), `id`, `kod`. Farkları:

- `zorluk` (kolay, orta, zor, çok zor) ve `cikmisTarzi` (bursluluk sınavı tarzında yazılan özgün sorularda `true`) alanları eklendi.
- Soru metninde `**kalın**`, boş satırla ayrılan paragraflar ve `| a | b |` tabloları olabilir. Uygulama bunları biçimlendirmeli, yoksa işaretler ekranda görünür.
- `haftalar` alanı temanın okulda işlendiği haftaları verir (ör. `14-18`). MEB'in 2026-2027 taslak çerçeve yıllık planından alındı. İki tema aynı haftayı paylaşabilir.
- Seviye belirlemede tema başına 2 değil **3 soru** vardır; puanlama kuralı json içindedir.

## Nasıl hazırlandı?

- "Konu" olarak MEB'in 7 teması alındı. Sıra, `MUFREDAT.md`'deki okul sırasıdır.
- Her soru, ölçtüğü **öğrenme çıktısıyla** etiketlidir.
- Programın 5. sınıf sınırlarına uyuldu. Örneğin kesirlerle dört işlem, alan birimi dönüştürme, köşegen sayısı, üçgen dışındaki çokgenlerin iç açı toplamı, daire grafiğinde dilim açısı, ortalama ve formülle olasılık hesabı **sorulmadı**.
- Her testte 12 soru, her soruda 4 seçenek ve tek doğru cevap vardır. Doğru cevaplar A, B, C ve D'ye eşit dağıtıldı.
- Sorular özgündür, ders kitabından alınmadı. Öğrencilere sunulmadan önce bir **matematik öğretmeninin gözden geçirmesi** önerilir.
- MAT.5.3.1 ve MAT.5.3.3 gibi çıktılardaki çizim ve ölçme becerileri test sorusuyla tam ölçülemez. Bu testler yalnız bilgi kısmını yoklar.

## Testlerin zorluğu

| Test | Adı | Ağırlıklı düzey |
|---|---|---|
| 1 | Kolay | Kolay |
| 2 | Orta | Orta |
| 3 | Zor | Orta ve zor |
| 4 | Sınav Tarzı | Zor ve çok zor |

Her testin içinde de sorular kolaydan zora sıralıdır. Zorluk düzeyleri tahminîdir, gerçek öğrenci sonuçlarıyla güncellenmelidir.

## Çıkmış sorulardan esinlenen sorular (★)

Her konuda 12, toplamda 84 soru, MEB'in İOKBS (bursluluk) 5. sınıf matematik sorularının **tarzından** esinlenerek yazıldı: tablo yorumlama, "hangisi yanlıştır", "en az / en çok", katlama ve kesme, çok adımlı işlemler. Sorular kopya değildir; metinler ve sayılar yenidir.

- İncelenen kitapçıklar: [2024](https://odsgm.meb.gov.tr/meb_iys_dosyalar/2024_04/22174119_5_sinif_a_24.pdf), [2025](https://odsgm.meb.gov.tr/meb_iys_dosyalar/2025_04/28174038_5_sinif_a_25.pdf), [2026](https://cdn.eba.gov.tr/yardimcikaynaklar/2026/04/bursluluk/5_sinifA_26.pdf) (2026'nın ilk 16 sorusu)
- 2024 sınavı eski programa göredir. Yeni programda olmayan konular alınmadı.
- İncelenen matematik sorularında **istatistiksel araştırma**, **olasılık** ve **algoritma** sorusuna rastlanmadı. Bu konulardaki ★ sorular yalnız sınavın genel tarzını taşır.

## Kaynak

Öğrenme çıktıları: [MEB, Türkiye Yüzyılı Maarif Modeli, Ortaokul Matematik Dersi 5. Sınıf](https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/447)
