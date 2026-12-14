# axostudy — Planlama Notları

> 5. sınıf öğrencilerine özel eğitim platformu.
> Şu an sadece **ne yapacağımızı belirliyoruz**; kod yok.

Başlangıç: 14 Aralık 2026

---

## 1. Vizyon / Amaç
- [ ] Platform tek cümleyle ne yapıyor?
- [ ] Hangi problemi çözüyor?

## 2. Hedef Kullanıcılar
- [ ] Öğrenci (5. sınıf, ~10-11 yaş)
- [ ] Öğretmen?
- [ ] Veli?

## 3. Dersler / İçerik Kapsamı
- [ ] Hangi dersler? (Matematik, Türkçe, Fen Bilimleri, Sosyal Bilgiler, İngilizce…)
- [ ] MEB müfredatına bağlı mı?

## 4. Özellikler (Fikir Havuzu)
| Özellik | Kimin için | Öncelik (MVP / Sonra) | Not |
|---|---|---|---|
| Maskot sistemi (yumurta → besleme → özelleştirme) | Öğrenci | MVP adayı | Platformun ana motivasyon kancası, bkz. 4.1 |
| Günün kelimesi (İngilizce) | Öğrenci | MVP adayı | Ana ekranda, bkz. 4.2 |
| Günün deyimi (Türkçe) | Öğrenci | MVP adayı | Ana ekranda, bkz. 4.3 |
| Fen laboratuvarı: deney tüpüyle maskota özellik ekleme | Öğrenci | MVP adayı | Özelleştirmenin Fen'e bağlı kısmı, bkz. 4.4 |
| MCP 1: Claude Code'a GitHub + veritabanı MCP'si | Ekip | MVP (bu hafta) | Geliştirmeyi hızlandırır, issue #7 |
| MCP 2: İçerik üretimi MCP sunucusu (soru/kelime/deyim) | Ekip / içerik | MVP adayı | İnsan onayı şart, issue #8 |
| MCP 3: "Axi'ye sor" yapay zekâ asistanı | Öğrenci | Sonra | Çocuk güvenliği + KVKK hazırlığı gerekli, issue #9 |
| Öğretmen paneli: grup açma, kodla katılım, ilerleme takibi | Öğretmen | Karar bekliyor | Asgari hâli (grup aç + kodla katıl + öğrenci listesi) MVP'ye alınabilir, issue #10 |

### 4.1 Maskot Sistemi
Ana fikir: Öğrenci çalıştıkça token kazanıyor, bu tokenlarla maskotunu besliyor ve özelleştiriyor.

**Döngü:**
1. **Yumurta:** Öğrenci başlarken bir yumurta alıyor, maskot yumurtadan çıkıyor.
2. **Çalış → Token kazan:** Ders, soru, görev tamamladıkça token geliyor.
3. **Besle:** Tokenla maskot besleniyor ve büyüyor / gelişiyor.
4. **Özelleştir:** Tokenla kıyafet, aksesuar, renk vb. alınıyor.

**Karar verilecekler:**
- [x] Maskot ne olacak? → **Aksolotl** (platform adıyla uyumlu: axo)
- [x] Tek tip mi, farklı varyantlar mı? → **10 belirli desen**, yumurtadan herkese birisi çıkıyor (bkz. GitHub issue #6: pembe, vahşi, altın, albino, siyah, bakır, mozaik, benekli, lavanta, parlayan)
- [ ] Yumurta nasıl çatlıyor? (İlk gün mü, ilk X görevden sonra mı?)
- [ ] Token nelerden kazanılıyor? (Doğru cevap, ders bitirme, günlük seri, tekrar…)
- [ ] Beslemenin bir etkisi var mı? (Büyüme evreleri, seviye, mutluluk göstergesi)
- [ ] Beslenmezse ne oluyor? (Üzülüyor mu? Çocuğu cezalandırmamaya dikkat)
- [ ] Özelleştirme kategorileri: kıyafet, şapka, aksesuar, renk, oda/yaşam alanı?
- [ ] Token ekonomisi: besleme ile özelleştirme arasındaki denge
- [ ] Hile / ezber koruması: aynı kolay soruyu tekrar tekrar çözüp token kasmayı önlemek

### 4.2 Günün Kelimesi (İngilizce)
Ana fikir: Ana ekranda her gün yeni bir İngilizce kelime gösteriliyor.

**Karar verilecekler:**
- [ ] Kartta neler olacak? (Kelime, Türkçe anlamı, okunuşu/sesli telaffuz, örnek cümle, görsel)
- [ ] Kelimeler nereden gelecek? (5. sınıf MEB İngilizce ünitelerindeki kelimeler mi?)
- [ ] Herkese aynı kelime mi, öğrenciye göre mi?
- [ ] Etkileşim olacak mı? (Mini quiz → token kazanma; maskot kelimeyi söylüyor)
- [ ] Geçmiş kelimeler birikip "kelime defteri" olacak mı? Sonradan tekrar soruluyor mu?

### 4.3 Günün Deyimi (Türkçe)
Ana fikir: Ana ekranda her gün bir Türkçe deyim gösteriliyor (günün kelimesinin Türkçe karşılığı).

**Karar verilecekler:**
- [ ] Kartta neler olacak? (Deyim, anlamı, örnek cümle, eğlenceli görsel; ör. "etekleri zil çalmak")
- [ ] Deyimler nereden gelecek? (5. sınıf Türkçe müfredatı / yaşa uygun deyim listesi)
- [ ] Etkileşim: mini quiz ("Bu deyim ne demek?") → token
- [ ] Biriken deyimler "deyim defteri"ne mi gidiyor?
- [ ] Günün kelimesiyle aynı kart tasarımı mı?

### 4.4 Fen Laboratuvarı: Deney Tüpüyle Özelleştirme
Ana fikir: Fen dersinde, karakter özelleştirmenin içinde bir **deney tüpü** var. Öğrenci tüpe ekleme yapıyor, karışım maskota yeni bir özellik kazandırıyor. Örnek: **kanat**.

**Akış (taslak):**
1. Öğrenci laboratuvarı açar, maskot tüpün yanında durur.
2. Tüpe malzeme ekler (Fen'den kazandığı malzemeler / tokenla alınanlar).
3. Tüp karışır, köpürür → maskota özellik eklenir (kanat vb.).

**Fikir: özellikler Fen ünitelerine bağlı olsun** (öğrenme ile ödül aynı konudan)
| Fen ünitesi | Kazanılan özellik (örnek) |
|---|---|
| Gökyüzündeki Komşularımız | Yıldızlı desen / Ay parıltısı |
| Kuvveti Tanıyalım | Kanat (uçma = kuvvet) |
| Canlıların Yapısına Yolculuk | Renk değiştiren pul / kabuk |
| Işığın Dünyası | Karanlıkta parlayan solungaç |
| Maddenin Doğası | Buz / ateş görünümü |
| Yaşamımızdaki Elektrik | Kıvılcımlı kuyruk |
| Geri Dönüşüm | Geri dönüşüm şapkası |

**Karar verilecekler:**
- [ ] "Başlangıçta" ne demek: yumurtadan çıkınca ilk özelleştirmede mi, yoksa her Fen dersinin başında mı?
- [ ] Malzemeler nereden geliyor? (Fen sorusu çöz → malzeme; ya da token ile)
- [ ] Ünitesini bitirmeden özellik açılır mı?
- [ ] Mini deney: malzemeyi doğru seçerse mi özellik çıkıyor (küçük bir bilgi sorusu)?
- [ ] Kaç özellik aynı anda takılabilir? (Kanat + parlayan solungaç birlikte mi?) (Ortak "Günün ..." kart sistemi, ileride diğer derslere de genişler: günün sorusu, günün bilgisi vb.)

## 5. MVP — İlk Sürümde Olacaklar
-

## 6. Sonraya Bırakılanlar
-

## 7. Teknik Tercihler (sonra karar verilecek)
- Platform: Web / mobil / ikisi de?
- Teknoloji:
- Giriş / hesap sistemi:

## 8. Açık Sorular
-

## 9. Alınan Kararlar
| Tarih | Karar | Neden |
|---|---|---|
| 2026-12-14 | Maskot sistemi olacak (yumurta → token → besleme → özelleştirme) | Çalışma motivasyonu |
| 2026-12-14 | Maskot aksolotl | Platform adıyla (axostudy) uyumlu |
| 2026-12-14 | 10 aksolotl deseni, yumurtadan biri çıkar | Her öğrencinin maskotu farklı olsun |
| 2026-12-14 | Dersler konu sırasına göre patika olarak gösterilecek, patika derse göre değişecek | Okul sırasıyla ilerleme hissi |
