# Bilişim Teknolojileri ve Yazılım 5. sınıf içeriği

Türkiye Yüzyılı Maarif Modeli'ne göre hazırlanmış 288 test sorusu, 6 çalışma notu ve 18 soruluk seviye belirleme sınavı. 306 sorunun **156'sı resimlidir** (akış şeması, kod bloğu, robot ızgarası, ekran, ağ şeması, grafik). Düzeni [Sosyal Bilgiler içeriğiyle](../sosyal/README.md) aynıdır.

| Tema | Ad (dosya) | Programdaki ders saati | İçinde neler var? |
|---|---|---|---|
| 1 | Bilişim Teknolojilerinin Hayatımızdaki Yeri ([bil-1](kaynak/bil-1.md)) | 14 | dijital sağlık, dijital vatandaşlık, donanım ve yazılım, dosya ve klasör |
| 2 | Dijital Ürün Tasarımı ve Geliştirme ([bil-2](kaynak/bil-2.md)) | 12 | görsel düzenleme, kurgu, kelime işlemci, sunum |
| 3 | Bilgisayar Ağları ve İletişim ([bil-3](kaynak/bil-3.md)) | 6 | ağ bileşenleri, bağlanma yöntemleri, güvenilir kaynak |
| 4 | Bilişim Etiği ve Siber Güvenlik ([bil-4](kaynak/bil-4.md)) | 4 | telif, siber zorbalık, kişisel veri, parola |
| 5 | Yapay Zekâ ([bil-5](kaynak/bil-5.md)) | 8 | öğrenme adımları, alt dallar, etik ve gizlilik |
| 6 | Yazılım Tasarımı ve Programlama ([bil-6](kaynak/bil-6.md)) | 24 | algoritma, akış şeması, hata ayıklama, blok tabanlı kodlama |

## Klasördekiler

| Dosya | Ne var |
|---|---|
| [kaynak/](kaynak/) | 6 temanın çalışma notu ve 4'er testi (düz metin, düzenlenebilir) |
| [kaynak/seviye.md](kaynak/seviye.md) | 18 soruluk seviye belirleme sınavı ve puanlama kuralları |
| [gorsel/](gorsel/) | Sorulardaki 112 resim (SVG) |
| [gorsel.py](gorsel.py) | Resimleri çizen betik |
| [bilisim.json](bilisim.json) | Uygulamanın kullanacağı derlenmiş veri |
| [pdf/bilisim-5-soru-bankasi.pdf](pdf/bilisim-5-soru-bankasi.pdf) | Basılabilir konu özetli soru bankası (74 sayfa) |
| [ayar.py](ayar.py) | Derse özel renk, kapak metinleri ve öğrenme çıktıları |

## Düzenleme
İçerik `kaynak/*.md` dosyalarında yazılır. Bir soruyu düzelttikten sonra:

```bash
python3 kaynaklar/bilisim/gorsel.py       # yalnız resim değiştiyse: gorsel/*.svg
python3 kaynaklar/bilisim/derle.py        # kaynak/*.md → bilisim.json (kontrol ederek)
python3 kaynaklar/bilisim/pdf/kitap.py    # bilisim.json → PDF (Chrome ve "pip install pymupdf" gerekir)
```

Akış şeması `akis(...)`, kod `blok(...)`, robot ızgarası `izgara(...)` ile birkaç satırda çizilir. Örnekleri `gorsel.py` içindedir.

## bilisim.json biçimi
`sosyal.json` ile aynıdır. Bağlarken dikkat edilecekler:

- Uygulamada `bilisim` dersi ve 6 konusu (`bil-1` … `bil-6`) `src/data/curriculum.ts` içinde tanımlı.
- Resmin yeri soru metninde `![açıklama](gorsel/ad.svg)` satırıyla gösterilir. Uygulama bu satırları resim olarak gösterir (`src/components/RichText.tsx`); açıklama yalnız `alt` metni olur. Açıklama bazı sorularda cevabı söyleyebilir, ekrana yazılmamalı.
- Küçük simgeler emoji karakteridir. Her cihaz kendi emoji çizimini gösterir, PDF'teki görünüm Windows'a aittir.
- `cikmisTarzi`, bu derste "sınav tarzı" anlamına gelir. Alan adı diğer derslerle aynı kalsın diye değiştirilmedi.
- `haftalar` alanı temanın okulda işlendiği haftaları verir (ör. `14-18`). MEB'in 2026-2027 taslak çerçeve yıllık planından alındı. İki tema aynı haftayı paylaşabilir.

## Nasıl hazırlandı?

- "Konu" olarak MEB'in 6 teması alındı. Her soru programdaki bir öğrenme çıktısına göre kodlandı (`BTY.5.1.1` … `BTY.5.6.4`, toplam 24 çıktı).
- Bu ders uygulamalıdır. Program ve dosya kullanma, tasarım yapma, kod yazma becerileri çoktan seçmeli testle ancak kısmen ölçülür.
- Sorular bir programa bağlı değildir. Kod blokları, ekranlar ve pencereler sade çizimlerdir.
- Kişiler, mesajlar, grafik ve tablo sayıları uydurmadır. İndirme süreleri ve yapay zekâ deneme sonuçları gerçek ölçüm değildir.
- Her testte 12 soru, her soruda 4 seçenek ve tek doğru cevap vardır. Doğru cevaplar A, B, C ve D'ye eşit dağıtıldı.

## Testlerin zorluğu

| Test | Adı | Düzey |
|---|---|---|
| 1 | Kolay | Kolay |
| 2 | Orta | Orta |
| 3 | Zor | Zor |
| 4 | Sınav Tarzı | Çok zor |

Zorluk düzeyleri tahminîdir, gerçek öğrenci sonuçlarıyla güncellenmelidir.

## Sınav tarzı sorular (★)

Her temada 12 (Test 3'te 4, Test 4'te 8), toplamda 72 soru. Metin, tablo, grafik, akış şeması ve kod yorumlama sorularıdır. **Çıkmış sorulardan esinlenmedi.**

## Öğretmen kontrolü

İçeriği henüz bir bilişim öğretmeni incelemedi. Yayından önce bilgiler, seviye ve açıklamalar kontrol edilmeli.

## Kaynak

[MEB, Türkiye Yüzyılı Maarif Modeli, Bilişim Teknolojileri ve Yazılım Dersi 5. Sınıf](https://tymm.meb.gov.tr/ogretim-programlari/bilisim-teknolojileri-ve-yazilim-dersi/6)
