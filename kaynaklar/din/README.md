# Din Kültürü ve Ahlak Bilgisi 5. sınıf içeriği

Türkiye Yüzyılı Maarif Modeli'ne göre hazırlanmış 240 test sorusu, 5 çalışma notu ve 15 soruluk seviye belirleme sınavı. Düzeni [Sosyal Bilgiler içeriğiyle](../sosyal/README.md) aynıdır, resimli soru yoktur. Uygulamaya henüz bağlanmadı.

| Ünite | Ad (dosya) | İçinde neler var? |
|---|---|---|
| 1 | Allah İnancı ([din-1](kaynak/din-1.md)) | evrendeki düzen, tevhit, Esmaül Hüsna, İhlas suresi |
| 2 | Namaz ([din-2](kaynak/din-2.md)) | farz-vacip-nafile, rekâtlar, namazın 12 farzı, kazandırdıkları, Tahiyyat duası |
| 3 | Kur'an-ı Kerim ([din-3](kaynak/din-3.md)) | ayet-sure-cüz, ilk vahiy, meal ve tefsir, ana konular, Kevser suresi |
| 4 | Peygamber Kıssaları ([din-4](kaynak/din-4.md)) | peygamberlik, peygamberlerin özellikleri, 8 kıssa ve öğütleri, Kureyş suresi |
| 5 | Mimarimizde Dinî Motifler ([din-5](kaynak/din-5.md)) | külliye, süsleme sanatları, caminin bölümleri, Selimiye, Süleymaniye, Sultanahmet, Divriği |

## Klasördekiler

| Dosya | Ne var |
|---|---|
| [kaynak/](kaynak/) | 5 ünitenin çalışma notu ve 4'er testi (düz metin, düzenlenebilir) |
| [kaynak/seviye.md](kaynak/seviye.md) | 15 soruluk seviye belirleme sınavı ve puanlama kuralları |
| [din.json](din.json) | Uygulamanın kullanacağı derlenmiş veri |
| [pdf/din-5-soru-bankasi.pdf](pdf/din-5-soru-bankasi.pdf) | Basılabilir konu özetli soru bankası (67 sayfa) |
| [ayar.py](ayar.py) | Derse özel renk, kapak metinleri ve öğrenme çıktıları |

## Düzenleme
İçerik `kaynak/*.md` dosyalarında yazılır. Bir soruyu düzelttikten sonra:

```bash
python3 kaynaklar/din/derle.py        # kaynak/*.md → din.json (kontrol ederek)
python3 kaynaklar/din/pdf/kitap.py    # din.json → PDF (Chrome ve "pip install pymupdf" gerekir)
```

Derleyici her ünitede 4×12 soru, her soruda 1 doğru ve 3 yanlış şık, açıklama ve geçerli öğrenme çıktısı olduğunu kontrol eder. Hata varsa json yazılmaz. Betikler Python 3.9 ile de çalışacak şekilde ayarlandı.

## din.json biçimi
`sosyal.json` ile aynı: `s`, `c`, `a`, `x`, `id`, `kod`, `zorluk`. `gorsel` ve `cikmisTarzi` alanları bu derste yoktur. `haftalar` alanı temanın okulda işlendiği haftaları verir (ör. `14-18`). MEB'in 2026-2027 taslak çerçeve yıllık planından alındı. İki tema aynı haftayı paylaşabilir.

## Nasıl hazırlandı?

- "Konu" olarak MEB'in 5 ünitesi alındı. Her soru, ölçtüğü öğrenme çıktısıyla etiketlidir.
- Sure ve duaların okunuşları ve anlamları Diyanet meallerindeki yaygın ifadelere göre sadeleştirilerek yazıldı.
- Bursluluk sınavında (İOKBS) Din Kültürü sorusu olmadığı için ★ soru yoktur. Test 4, okuldaki ortak yazılı sınavların tarzında (tablo, öncüllü, "söylenemez", senaryo) yazıldı.
- Her testte 12 soru, her soruda 4 seçenek ve tek doğru cevap vardır. Doğru cevaplar A, B, C ve D'ye eşit dağıtıldı.

## Testlerin zorluğu

| Test | Adı | Düzey |
|---|---|---|
| 1 | Kolay | Kolay |
| 2 | Orta | Orta |
| 3 | Zor | Zor |
| 4 | Sınav Tarzı | Çok zor |

Zorluk düzeyleri tahminîdir, gerçek öğrenci sonuçlarıyla güncellenmelidir.

## Kaynak

- Öğrenme çıktıları: [MEB, TYMM Din Kültürü ve Ahlak Bilgisi Dersi (Temel Eğitim) öğretim programı, 5. sınıf ünite sayfaları](https://tymm.meb.gov.tr/ogretim-programlari/din-kulturu-ve-ahlak-bilgisi-dersi-temel-egitim/6). ayar.py'deki 18 öğrenme çıktısı bu sayfalardaki metinle karşılaştırıldı, aynı.
- Hazırlıkta ayrıca kullanılanlar: [5. sınıf konu ve kazanım listesi](https://nerminahmethasoglukizaihl.meb.k12.tr/meb_iys_dosyalar/34/40/768307/dosyalar/2025_02/11103426_10214200_5.sinifdinkulturuburslulukkonuvekazanimlaritymmkapsaminda2025.pdf), [Aydın İl MEB, 1. dönem ortak yazılı öğrenme çıktıları](https://aydin.meb.gov.tr/meb_iys_dosyalar/2024_09/23151931_dinkulturuveahlakbilgisi_ortaokul.pdf), [HazırTest kazanım listesi](https://www.hazirtest.com/kazanimlar/5-sinif-din-kulturu-ve-ahlak-bilgisi/).
