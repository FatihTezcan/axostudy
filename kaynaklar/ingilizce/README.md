# İngilizce 5. sınıf içeriği

Türkiye Yüzyılı Maarif Modeli'ne göre hazırlanmış 384 test sorusu, 8 çalışma notu ve 24 soruluk seviye belirleme sınavı. 408 sorunun **189'u resimlidir** (resim, tablo, harita, afiş, grafik, saat). Düzeni [Sosyal Bilgiler içeriğiyle](../sosyal/README.md) aynıdır. Uygulamaya henüz bağlanmadı.

| Tema | Ad (dosya) | İçinde neler var? |
|---|---|---|
| 1 | School Life ([eng-1](kaynak/eng-1.md)) | okuldaki kişiler ve yerler, kulüpler, kurallar, ülkeler; can't / mustn't, a / an / the |
| 2 | Classroom Life ([eng-2](kaynak/eng-2.md)) | dersler, günler, saatler, sınıf eşyaları; there is / are, me / him / her |
| 3 | Personal Life ([eng-3](kaynak/eng-3.md)) | dış görünüş, kıyafetler, günlük işler; geniş zaman, sıklık zarfları, soru ekleri |
| 4 | Family Life ([eng-4](kaynak/eng-4.md)) | aile görevleri, hobiler; şimdiki zaman, mine / hers |
| 5 | Life in the Neighbourhood & City ([eng-5](kaynak/eng-5.md)) | şehirdeki yerler, evler, eşyalar; karşılaştırma, 's |
| 6 | Life in the World ([eng-6](kaynak/eng-6.md)) | yiyecekler, tarif, restoran; have got, how many / much |
| 7 | Life in Nature ([eng-7](kaynak/eng-7.md)) | hayvanlar, yaşam alanları; can, must, en üstünlük |
| 8 | Life in the Universe & Future ([eng-8](kaynak/eng-8.md)) | Dünya, tatil, planlar; be going to |

Konu numaraları (`eng-1` … `eng-8`) uygulamadaki İngilizce konularıyla aynıdır.

## Klasördekiler

| Dosya | Ne var |
|---|---|
| [kaynak/](kaynak/) | 8 temanın çalışma notu ve 4'er testi (düz metin, düzenlenebilir) |
| [kaynak/seviye.md](kaynak/seviye.md) | 24 soruluk seviye belirleme sınavı ve puanlama kuralları |
| [gorsel/](gorsel/) | Sorulardaki 165 resim (SVG) |
| [gorsel.py](gorsel.py) | Resimleri çizen betik |
| [ingilizce.json](ingilizce.json) | Uygulamanın kullanacağı derlenmiş veri |
| [pdf/ingilizce-5-soru-bankasi.pdf](pdf/ingilizce-5-soru-bankasi.pdf) | Basılabilir konu özetli soru bankası (95 sayfa) |
| [ayar.py](ayar.py) | Derse özel renk, kapak metinleri ve öğrenme çıktıları |

## Düzenleme
İçerik `kaynak/*.md` dosyalarında yazılır. Bir soruyu düzelttikten sonra:

```bash
python3 kaynaklar/ingilizce/gorsel.py       # yalnız resim değiştiyse: gorsel/*.svg
python3 kaynaklar/ingilizce/derle.py        # kaynak/*.md → ingilizce.json (kontrol ederek)
python3 kaynaklar/ingilizce/pdf/kitap.py    # ingilizce.json → PDF (Chrome ve "pip install pymupdf" gerekir)
```

Soruya resim eklemek için ayrı satıra `![açıklama](gorsel/ad.svg)` yazılır. Şık da resim olabilir. Derleyici resim dosyasının var olduğunu, her temada 4×12 soru, her soruda 1 doğru ve 3 yanlış şık, açıklama ve geçerli öğrenme çıktısı olduğunu kontrol eder. Hata varsa json yazılmaz.

## ingilizce.json biçimi
`sosyal.json` ile aynıdır. Bağlarken dikkat edilecekler:

- Resmin yeri soru metninde `![açıklama](gorsel/ad.svg)` satırıyla gösterilir. 21 soruda şıklar da bu biçimdedir. **Uygulama bu satırları resim olarak göstermeli**, yoksa sorular çözülemez.
- Resimlerin açıklaması (alt metin) bazı sorularda cevabı söyler. Ekrana yazılmamalı.
- Küçük simgeler emoji karakteridir. Her cihaz kendi emoji çizimini gösterir, PDF'teki görünüm Windows'a aittir.
- `cikmisTarzi`, bu derste "sınav tarzı" anlamına gelir (aşağıya bak). Alan adı diğer derslerle aynı kalsın diye değiştirilmedi.
- `haftalar` alanı temanın okulda işlendiği haftaları verir (ör. `14-18`). MEB'in 2026-2027 taslak çerçeve yıllık planından alındı. İki tema aynı haftayı paylaşabilir.

## Nasıl hazırlandı?

- "Konu" olarak MEB'in 8 teması alındı. Sözcükler ve dil yapıları programdaki "Target Vocabulary" ve "Target Grammatical Structures" listelerine göre seçildi. Metinlerde bu listelerin dışında basit sözcükler de geçer.
- Her soru üç çıktıdan birini ölçer: **V1** sözcük, **G1** dil yapısı, **R3** okuduğunu anlama. Çıktıların Türkçesi bizim kısaltmamızdır, programdaki metinler İngilizcedir.
- Dinleme, konuşma, yazma ve telaffuz çoktan seçmeli testle ölçülmedi.
- Çalışma notları ve açıklamalar Türkçedir. Soru kökleri kolay testlerde çoğunlukla Türkçe, ilerledikçe daha çok İngilizcedir.
- Resimler, tablolar ve afişler bu çalışma için hazırlandı. Fiyatlar, sıcaklıklar ve kişiler uydurmadır. Hayvanların hız ve boyları yaklaşıktır.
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

Her temada 12, toplamda 96 soru. Kısa metin, konuşma, tablo, afiş ve grafik yorumlama sorularıdır. **Çıkmış sorulardan esinlenmedi:** İncelediğimiz 2024 bursluluk (İOKBS) 5. sınıf kitapçığında İngilizce testi yoktur. ★ sorular Test 3 ve Test 4'tedir.

## Öğretmen kontrolü

İçeriği henüz bir İngilizce öğretmeni incelemedi. Yayından önce dil bilgisi, seviye ve açıklamalar kontrol edilmeli.

## Kaynak

[MEB, Türkiye Yüzyılı Maarif Modeli, İngilizce Dersi (Temel Eğitim) 5. Sınıf](https://tymm.meb.gov.tr/ogretim-programlari/ingilizce-dersi-temel-egitim/6)
