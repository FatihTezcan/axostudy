# Sosyal Bilgiler 5. sınıf içeriği

Türkiye Yüzyılı Maarif Modeli'ne göre hazırlanmış 288 test sorusu, 6 çalışma notu ve 18 soruluk seviye belirleme sınavı. 306 sorunun **143'ü resimlidir** (harita, grafik, tarih şeridi, afiş, çizim). Düzeni [Fen içeriğiyle](../fen/README.md) aynıdır. Uygulamaya henüz bağlanmadı.

| Tema | Ad (dosya) | İçinde neler var? |
|---|---|---|
| 1 | Birlikte Yaşamak ([sos-1](kaynak/sos-1.md)) | grup, rol, hak, sorumluluk, kültüre saygı, yardımlaşma |
| 2 | Evimiz Dünya ([sos-2](kaynak/sos-2.md)) | göreceli konum, çevredeki değişim, afetler, komşu ülkeler |
| 3 | Ortak Mirasımız ([sos-3](kaynak/sos-3.md)) | somut ve somut olmayan miras, ilk yerleşimler, medeniyetler |
| 4 | Yaşayan Demokrasimiz ([sos-4](kaynak/sos-4.md)) | demokrasi, cumhuriyet, etkin vatandaş, haklar, kurumlar |
| 5 | Hayatımızdaki Ekonomi ([sos-5](kaynak/sos-5.md)) | tasarruf, bütçe, bilinçli tüketici, ekonomik faaliyetler |
| 6 | Teknoloji ve Sosyal Bilimler ([sos-6](kaynak/sos-6.md)) | teknolojinin etkileri, dijital ayak izi, güvenli kullanım |

## Klasördekiler

| Dosya | Ne var |
|---|---|
| [kaynak/](kaynak/) | 6 temanın çalışma notu ve 4'er testi (düz metin, düzenlenebilir) |
| [kaynak/seviye.md](kaynak/seviye.md) | 18 soruluk seviye belirleme sınavı ve puanlama kuralları |
| [gorsel/](gorsel/) | Sorulardaki 108 resim (SVG) |
| [gorsel.py](gorsel.py) | Resimleri çizen betik |
| [sosyal.json](sosyal.json) | Uygulamanın kullanacağı derlenmiş veri |
| [pdf/sosyal-5-soru-bankasi.pdf](pdf/sosyal-5-soru-bankasi.pdf) | Basılabilir konu özetli soru bankası |
| [ayar.py](ayar.py) | Derse özel renk, kapak metinleri ve öğrenme çıktıları |

## Düzenleme
İçerik `kaynak/*.md` dosyalarında yazılır. Bir soruyu düzelttikten sonra:

```bash
python3 kaynaklar/sosyal/gorsel.py       # yalnız resim değiştiyse: gorsel/*.svg
python3 kaynaklar/sosyal/derle.py        # kaynak/*.md → sosyal.json (kontrol ederek)
python3 kaynaklar/sosyal/pdf/kitap.py    # sosyal.json → PDF (Chrome ve "pip install pymupdf" gerekir)
```

Soruya resim eklemek için ayrı satıra `![açıklama](gorsel/ad.svg)` yazılır. Şık da resim olabilir. Derleyici resim dosyasının var olduğunu, her temada 4×12 soru, her soruda 1 doğru ve 3 yanlış şık, açıklama ve geçerli öğrenme çıktısı olduğunu kontrol eder. Hata varsa json yazılmaz.

## sosyal.json biçimi
`turkce.json` ile aynı: `s`, `c`, `a`, `x`, `id`, `kod`, `zorluk`, `cikmisTarzi`. Farkları:

- Resimli soruda `gorsel` alanı, kullanılan dosyaları listeler.
- Resmin yeri soru metninde `![açıklama](gorsel/ad.svg)` satırıyla gösterilir. 8 soruda şıklar da bu biçimdedir. **Uygulama bu satırları resim olarak göstermeli**, yoksa sorular çözülemez.
- `haftalar` alanı temanın okulda işlendiği haftaları verir (ör. `14-18`). MEB'in 2026-2027 taslak çerçeve yıllık planından alındı. İki tema aynı haftayı paylaşabilir.

## Nasıl hazırlandı?

- "Konu" olarak MEB'in 6 öğrenme alanı alındı. Her soru, ölçtüğü öğrenme çıktısıyla etiketlidir.
- Programda zenginleştirme olarak geçen Frigler ve Urartular sorulmadı.
- Resimlerin hepsi bu çalışma için çizildi, internetten alınmadı. Haritalar sadeleştirilmiş şemalardır, ölçekli değildir.
- Çınar, Yeşilova, Dereköy, Gülova illeri ve bu illerin, sınıfların, ailelerin grafiklerindeki sayılar **uydurmadır**. Sınır uzunlukları gerçektir ama yaklaşıktır.
- Her testte 12 soru, her soruda 4 seçenek ve tek doğru cevap vardır. Doğru cevaplar A, B, C ve D'ye eşit dağıtıldı.

## Testlerin zorluğu

| Test | Adı | Düzey |
|---|---|---|
| 1 | Kolay | Kolay |
| 2 | Orta | Orta |
| 3 | Zor | Zor |
| 4 | Sınav Tarzı | Çok zor |

Zorluk düzeyleri tahminîdir, gerçek öğrenci sonuçlarıyla güncellenmelidir.

## Çıkmış sorulardan esinlenen sorular (★)

Her temada 12, toplamda 72 soru, MEB'in İOKBS (bursluluk) 5. sınıf sorularının **tarzından** esinlenerek yazıldı: kısa metinden çıkarım, vurgulanan düşünce, "söylenemez" ve "ulaşılamaz" soruları, numaralı harita, değişimin nedeni, güvenli parola ve güvenilir bilgi. Sorular kopya değildir, metinler yenidir. ★ sorular Test 3 ve Test 4'tedir.

- Karşılaştırılan kitapçık: [2024](https://odsgm.meb.gov.tr/meb_iys_dosyalar/2024_04/22174119_5_sinif_a_24.pdf), Sosyal Bilgiler testi. Bu sınav eski programa göredir.
- 2025 ve 2026 kitapçıklarının Sosyal Bilgiler bölümü incelenmedi.

## Kaynak

Öğrenme çıktıları: [MEB, Türkiye Yüzyılı Maarif Modeli, Sosyal Bilgiler Dersi 5. Sınıf](https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/379)
