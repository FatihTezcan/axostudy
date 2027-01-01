# Yazılım Tasarımı ve Programlama
id: bil-6
unite: 6 | Yazılım Tasarımı ve Programlama
kodlar: BTY.5.6.1, BTY.5.6.2, BTY.5.6.3, BTY.5.6.4
haftalar: 24-36

## Çalışma notu
### 1. Algoritma
**Algoritma:** Bir problemi çözmek için izlenen **sıralı ve açık** adımlar. Yemek tarifi de bir algoritmadır.

Önce problem belirlenir. **Girdi:** Elimizde olan bilgi. **Çıktı:** Ulaşmak istediğimiz sonuç.

### 2. Akış şeması
| Şekil | Anlamı |
|---|---|
| Oval | Başla, bitir |
| Paralelkenar | Bilgi alma, sonucu yazma |
| Dikdörtgen | İşlem |
| Eşkenar dörtgen | Karar (evet / hayır sorusu) |

### 3. Üç temel yapı
- **Doğrusal (sıralı):** Adımlar art arda yapılır.
- **Karar:** "**Eğer** yağmur varsa şemsiye al, **değilse** alma."
- **Döngü:** Aynı adımlar tekrarlanır. Kodu kısaltır.

### 4. Kodun parçaları
- **Değişken:** Değeri değişebilen bilgi kutusu (puan, can). **Sabit:** Değeri değişmeyen bilgi.
- **Matematiksel operatör:** + − × ÷ · **Karşılaştırma:** > < = · **Mantıksal:** **ve** (ikisi de doğru olmalı), **veya** (biri yeter), **değil**.

### 5. Test etme ve hata ayıklama
Program denenir. Beklenen sonuç çıkmazsa hatalı adım bulunup düzeltilir. Buna **hata ayıklama** (debug) denir.

### 6. Blok tabanlı kodlama
Hazır bloklar yapboz gibi birleştirilir. Blok türleri: **olay** (bayrak tıklanınca), **hareket** (git, dön), **görünüm** (de), **kontrol** (tekrarla, eğer, bekle).

Yazılım geliştirme sırası: **Planla → tasarla → kodla → test et → düzelt.**

> **Örnek:** puan = 0, sonra 3 kez "puanı 2 artır". Sonuç: 2 + 2 + 2 = 6.

### Sık yapılan hatalar
- Adımların sırasını önemsememek: Önce ayakkabı, sonra çorap giyilmez.
- Döngünün içi ile dışını karıştırmak: Yalnız içindeki bloklar tekrarlanır.
- Robotun dönünce ilerlediğini sanmak: "Dön" yalnız yönü değiştirir.

## Test 1
1. [BTY.5.6.1 | kolay] Bir problemi çözmek için izlenen sıralı adımlara ne denir?
   + Algoritma
   - Klasör
   - Piksel
   - Modem
   > Algoritma, çözüm adımlarının sıralı listesidir.
2. [BTY.5.6.1 | kolay] ![Akış şeması şekilleri: I oval, II paralelkenar, III dikdörtgen, IV eşkenar dörtgen](gorsel/semboller.svg)
   Algoritmanın **başladığını ve bittiğini** gösteren şekil hangisidir?
   + I
   - II
   - III
   - IV
   > Oval şekil "Başla" ve "Bitir" için kullanılır.
3. [BTY.5.6.1 | kolay] Çay demlemek için **ilk** yapılması gereken hangisidir?
   + Çaydanlığa su koymak
   - Çayı bardağa dökmek
   - Çayı içmek
   - Bardağı yıkamak
   > Su olmadan öteki adımlar yapılamaz.
4. [BTY.5.6.4 | kolay] ![Blok kodu](gorsel/blok-selam.svg)
   Program çalışınca **ilk** ne söylenir?
   + Merhaba!
   - Nasılsın?
   - 2 saniye
   - Bayrak
   > Bloklar yukarıdan aşağıya sırayla çalışır.
5. [BTY.5.6.3 | kolay] ![Blok kodu](gorsel/blok-kare.svg)
   "90 derece dön" bloğu kaç kez çalışır?
   + 4
   - 1
   - 2
   - 90
   > Blok, "4 kez tekrarla" döngüsünün içindedir.
6. [BTY.5.6.2 | kolay] Programdaki hataları bulup düzeltme işine ne denir?
   + Hata ayıklama
   - Sıkıştırma
   - Yazdırma
   - Kırpma
   > Hata ayıklama, hatalı adımı bulup düzeltmektir.
7. [BTY.5.6.1 | kolay] ![Robot ızgarası: robot sola yakın karede sağa bakıyor, yıldız aynı satırda](gorsel/robot-1.svg)
   Robot yıldıza ulaşmak için kaç kare ilerlemelidir?
   + 3
   - 2
   - 4
   - 5
   > Robot sağa bakıyor. Yıldız üç kare ilerisinde.
8. [BTY.5.6.3 | kolay] Oyundaki "puan" gibi, değeri oyun boyunca değişebilen bilgiye ne denir?
   + Değişken
   - Sabit
   - Klasör
   - Slayt
   > Değişken, değeri değişebilen bir bilgi kutusudur.
9. [BTY.5.6.4 | kolay] ![Dört blok: I hareket, II görünüm, III kontrol, IV olay](gorsel/kod-turleri.svg)
   Karakteri **hareket ettiren** blok hangisidir?
   + I
   - II
   - III
   - IV
   > "10 adım git" bloğu hareket bloğudur.
10. [BTY.5.6.1 | kolay] ![Fide dikme akış şeması](gorsel/akis-fide.svg)
   Soru işaretli yere hangisi gelmelidir?
   + Fideyi sula
   - Çukur kaz
   - Fideyi kopar
   - Toprağı kaldır
   > Dikilen fide son olarak sulanır.
11. [BTY.5.6.3 | orta] Aynı işi birçok kez yaptırmak için hangi yapı kullanılır?
   + Döngü
   - Karar
   - Sabit
   - Başlık
   > Döngü, içindeki adımları tekrarlar.
12. [BTY.5.6.4 | orta] ![Yazılım geliştirme adımları: planla, tasarla, kodla, test et](gorsel/yazilim-adim.svg)
   Soru işaretli yere hangisi gelmelidir?
   + Test et
   - Sil
   - Yazdır
   - Uyu
   > Kodlanan program denenir, hatalar bulunur.

## Test 2
1. [BTY.5.6.1 | kolay] ![Şemsiye alma akış şeması](gorsel/akis-semsiye.svg)
   Yağmur **yoksa** ne yapılır?
   + Şapka takılır
   - Şemsiye alınır
   - Evde kalınır
   - Pencere kapatılır
   > "Hayır" yolu "Şapka tak" adımına gider.
2. [BTY.5.6.3 | kolay] ![Blok kodu](gorsel/blok-puan.svg)
   Program sonunda hangi sayı söylenir?
   + 10
   - 2
   - 5
   - 7
   > Puan 0'dan başlar, 5 kez 2 artar: 5 × 2 = 10.
3. [BTY.5.6.1 | orta] ![İki sayı ile işlem yapan akış şeması](gorsel/akis-toplam.svg)
   A = 7 ve B = 5 girilirse ekrana ne yazılır?
   + 12
   - 2
   - 35
   - 75
   > T = 7 + 5 = 12.
4. [BTY.5.6.4 | orta] ![Robot ızgarası: robot sol altta yukarı bakıyor, yıldız sağ üstte](gorsel/robot-2.svg)
   Robotu yıldıza götüren komutlar hangisidir?
   + 2 ilerle, sağa dön, 2 ilerle
   - 2 ilerle, sola dön, 2 ilerle
   - 3 ilerle, sağa dön, 1 ilerle
   - Sağa dön, 2 ilerle, 2 ilerle
   > Robot yukarı bakıyor. 2 kare çıkar, sağa döner, 2 kare gider.
5. [BTY.5.6.3 | orta] ![Blok kodu](gorsel/blok-eger.svg)
   Sıcaklık 25 iken program ne söyler?
   + Hava serin
   - Hava sıcak
   - 25
   - Hiçbir şey
   > 25, 30'dan büyük değildir. "Değilse" bölümü çalışır.
6. [BTY.5.6.1 | orta] Bir alışveriş programı, ürünlerin fiyatlarını alıp **toplamı** gösteriyor. Programın **girdisi** nedir?
   + Ürün fiyatları
   - Toplam tutar
   - Toplama işlemi
   - Ekranın rengi
   > Girdi programa verilen bilgidir. Toplam ise çıktıdır.
7. [BTY.5.6.2 | orta] Diş fırçalama algoritması: "1. Macunu sür. 2. Dişlerini fırçala. 3. Fırçayı eline al. 4. Ağzını çalkala."
   Hata nasıl düzeltilir?
   + 3. adım başa alınır
   - 4. adım silinir
   - 2. adım sona alınır
   - 1. adım silinir
   > Fırça ele alınmadan macun sürülemez.
8. [BTY.5.6.4 | orta] ![Blok kodu](gorsel/blok-duz.svg)
   Bu kodu **kısaltmak** için hangisi kullanılır?
   + 5 kez tekrarla: 10 adım git
   - 10 kez tekrarla: 5 adım git
   - 5 kez tekrarla: 50 adım git
   - 1 kez tekrarla: 10 adım git
   > "10 adım git" bloğu 5 kez yazılmıştır. Döngü aynı işi iki blokla yapar.
9. [BTY.5.6.3 | orta] Hangisi oyunda **sabit** olarak tutulabilir?
   + Bir haftadaki gün sayısı
   - Oyuncunun puanı
   - Kalan süre
   - Kalan can
   > Bir hafta her zaman 7 gündür. Diğerleri oyun boyunca değişir.
10. [BTY.5.6.1 | orta] ![Akış şeması şekilleri: I oval, II paralelkenar, III dikdörtgen, IV eşkenar dörtgen](gorsel/semboller.svg)
   "Hava soğuk mu?" sorusu akış şemasında hangi şeklin içine yazılır?
   + IV
   - I
   - II
   - III
   > Evet / hayır soruları eşkenar dörtgen (karar) şekline yazılır.
11. [BTY.5.6.2 | zor] ![Bir programın deneme tablosu](gorsel/test-tablo.svg)
   Program hangi sayıda **hata** vermiştir?
   + 12
   - 3
   - 5
   - 0
   > 12 girilince 24 beklenir, program 14 yazmıştır.
12. [BTY.5.6.4 | zor] ![Blok kodu](gorsel/blok-kare.svg)
   Karakter yürürken çizgi çizerse hangi şekil oluşur?
   + Kare
   - Üçgen
   - Daire
   - Altıgen
   > Dört eşit kenar ve dört dik dönüş kare oluşturur.

## Test 3
1. [BTY.5.6.1 | orta | ★] ![Bir sayı ile iki işlem yapan akış şeması](gorsel/akis-iki.svg)
   Programa 5 girilirse ekrana ne yazılır?
   + 19
   - 12
   - 27
   - 15
   > 5 × 3 = 15, 15 + 4 = 19.
2. [BTY.5.6.3 | orta] ![Blok kodu](gorsel/blok-puan2.svg)
   Program sonunda hangi sayı söylenir?
   + 21
   - 11
   - 25
   - 29
   > 10 + 3 × 5 = 25, 25 − 4 = 21. "4 azalt" bloğu döngünün dışındadır.
3. [BTY.5.6.4 | orta] ![Robot ızgarası: robot sağa bakıyor; A, B, C, D kareleri işaretli](gorsel/robot-5.svg)
   Robota şu kod verilirse hangi karede durur?
   ![Robotun kodu](gorsel/blok-robot.svg)
   + A
   - B
   - C
   - D
   > Robot 2 kare sağa gider, sola (yukarı) döner, 1 kare çıkar.
4. [BTY.5.6.2 | zor | ★] ![Blok kodu](gorsel/blok-bug.svg)
   Oyuncu 4 puan toplamalıyken program 0 söylüyor. Hata nasıl düzeltilir?
   + "puan = 0" döngünün üstüne alınır
   - Döngü 8 kez çalıştırılır
   - "puanı söyle" silinir
   - "puanı 1 artır" silinir
   > Puan her turda yeniden sıfırlanıyor. Sıfırlama, döngüden önce bir kez yapılmalıdır.
5. [BTY.5.6.3 | zor] ![Blok kodu](gorsel/blok-ve.svg)
   Can 2, anahtar 0 iken program ne söyler?
   + Açılmadı
   - Kapı açıldı
   - 2
   - Hiçbir şey
   > "Ve" için iki koşul da doğru olmalıdır. Anahtar 1 değildir.
6. [BTY.5.6.1 | zor | ★] ![Puana göre karar veren akış şeması](gorsel/akis-not.svg)
   Puanı **tam 50** olan öğrenci için ne yazılır?
   + Tekrar et
   - Başardın
   - 50
   - İkisi birden
   > 50, 50'den büyük değildir. Cevap "Hayır" olur.
7. [BTY.5.6.1 | zor] Karşıya geçme algoritması: "1. Kaldırımda dur. 2. Işığa bak. 3. Yeşilse geç, kırmızıysa bekle. 4. Karşıya ulaş."
   **Karar** hangi adımda verilir?
   + 3
   - 1
   - 2
   - 4
   > 3. adımda ışığın rengine göre iki ayrı yol vardır.
8. [BTY.5.6.4 | zor] ![Engelli robot ızgarası](gorsel/robot-3.svg)
   Robot duvarlardan geçemez. Yıldıza ulaşan komutlar hangisidir?
   + Sola dön, 1 ilerle, sağa dön, 4 ilerle, sağa dön, 1 ilerle
   - 4 ilerle
   - Sağa dön, 1 ilerle, sola dön, 4 ilerle, sola dön, 1 ilerle
   - Sola dön, 1 ilerle, sağa dön, 3 ilerle, sağa dön, 1 ilerle
   > Robot bir kare yukarı çıkıp duvarın üstünden geçer, 4 kare sağa gider, 1 kare iner.
9. [BTY.5.6.3 | zor | ★] ![Üç öğrencinin oyun bilgileri](gorsel/degisken-tablo.svg)
   Kural: "**Eğer** puan 50'den büyük **ve** can 0'dan büyük ise sonraki bölüme geç." Kim geçer?
   + Yalnız Lale
   - Yalnız Umut
   - Umut ve Lale
   - Ece ve Lale
   > Ece'nin puanı, Umut'un canı yetersiz. İki koşulu da sağlayan Lale'dir.
10. [BTY.5.6.2 | zor] Bir oyunda kahraman sağ oka basınca **sola** gidiyor. Önce hangi bloğa bakılmalıdır?
   + Sağ oka basılınca çalışan hareket bloğuna
   - Oyunun adını yazan bloğa
   - Müziği çalan bloğa
   - Puanı artıran bloğa
   > Hata, sağ ok ile başlayan hareket bloğunda aranır.
11. [BTY.5.6.4 | çok zor] ![Blok kodu](gorsel/blok-ic.svg)
   "Zıpla" kaç kez söylenir?
   + 6
   - 2
   - 3
   - 5
   > İçteki döngü 2 kez, dıştaki 3 kez çalışır: 3 × 2 = 6.
12. [BTY.5.6.1 | çok zor] ![Sayaçlı döngü akış şeması](gorsel/akis-dongu.svg)
   Şemaya göre kaç kez zıplanır?
   + 5
   - 1
   - 4
   - 6
   > Sayaç 0'dan başlar, her zıplamada 1 artar ve 5 olunca durur.

## Test 4
1. [BTY.5.6.1 | zor | ★] ![Bir sayı ile iki işlem yapan akış şeması](gorsel/akis-iki.svg)
   Ekrana **22** yazıldığına göre programa hangi sayı girilmiştir?
   + 6
   - 5
   - 7
   - 18
   > Tersten gidilir: 22 − 4 = 18, 18 ÷ 3 = 6.
2. [BTY.5.6.4 | zor | ★] ![Blok kodu](gorsel/blok-kare-eksik.svg)
   Aynı kod bu kez karakteri **200 adım** yürütüp durdurmalıdır. Soru işareti yerine ne yazılır?
   + 2
   - 4
   - 20
   - 100
   > Her turda 100 adım gidilir. 200 adım için 2 tur gerekir.
3. [BTY.5.6.3 | zor | ★] ![Blok kodu](gorsel/blok-ic.svg)
   Program baştan sona çalışınca "Alkış" ve "Zıpla" **toplam** kaç kez söylenir?
   + 9
   - 5
   - 6
   - 12
   > Her turda 1 alkış ve 2 zıplama vardır: 3 × 3 = 9.
4. [BTY.5.6.2 | çok zor | ★] ![Bir programın deneme tablosu](gorsel/test-tablo.svg)
   Programı yazan öğrenci yalnız 0 ile deneyip "Programım doğru." deseydi ne olurdu?
   + Hatayı fark edemezdi
   - Hata kendiliğinden düzelirdi
   - Program hiç çalışmazdı
   - 12 için doğru sonuç çıkardı
   > 0 için sonuç doğrudur. Hata ancak farklı sayılarla denenince görülür.
5. [BTY.5.6.1 | çok zor | ★] ![Şifre kontrol eden akış şeması](gorsel/akis-tahmin.svg)
   Doğru şifre 7'dir. Bir kişi sırayla 3, 9 ve 7 girerse "Şifreyi al" adımı kaç kez çalışır?
   + 3
   - 1
   - 2
   - 7
   > 3 ve 9 yanlıştır, şema başa döner. Üçüncü girişte (7) kapı açılır.
6. [BTY.5.6.4 | çok zor] ![Robot ızgarası: robot sol üstte sağa bakıyor, yıldız sağ altta](gorsel/robot-4.svg)
   "2 kez tekrarla" döngüsünün içine hangi komutlar yazılırsa robot yıldıza ulaşır?
   + 3 ilerle, sağa dön
   - 3 ilerle, sola dön
   - 2 ilerle, sağa dön
   - Sağa dön, 2 ilerle
   > Birinci tur: 3 kare sağa, aşağı dön. İkinci tur: 3 kare aşağı. Robot yıldızın karesindedir.
7. [BTY.5.6.3 | çok zor | ★] ![Blok kodu](gorsel/blok-eger.svg)
   Bu programın "Hava sıcak" demesi için sıcaklık **en az** kaç olmalıdır? (Sıcaklık tam sayıdır.)
   + 31
   - 29
   - 30
   - 25
   > Koşul "30'dan büyük"tür. 30 bu koşulu sağlamaz.
8. [BTY.5.6.2 | çok zor] İki öğrenci "Üç sayının en büyüğünü bul." problemini çözdü. Kaan'ın algoritması 4, 9, 2 için 9 verdi; 8, 3, 5 için 5 verdi. Kaan'ın algoritması için hangisi söylenebilir?
   + Hatalıdır, 8 bulunmalıydı
   - Doğrudur, iki sonuç da tek sayıdır
   - Doğrudur, birinci deneme yeterlidir
   - Hatalıdır, 2 bulunmalıydı
   > İkinci denemede en büyük sayı 8'dir. Tek doğru sonuç, algoritmanın doğru olduğunu göstermez.
9. [BTY.5.6.1 | çok zor] Bir asansör şöyle çalışıyor: "**Eğer** kapı kapalı **ve** ağırlık 320 kg'dan az ise hareket et." Asansör hangi durumda hareket eder?
   + Kapı kapalı, ağırlık 250 kg
   - Kapı açık, ağırlık 100 kg
   - Kapı kapalı, ağırlık 400 kg
   - Kapı açık, ağırlık 350 kg
   > "Ve" kullanıldığı için iki koşul da sağlanmalıdır.
10. [BTY.5.6.3 | çok zor | ★] Bir yarışma programında puan 20 ile başlıyor. Her doğru cevap puanı 10 artırıyor, her yanlış cevap 5 azaltıyor. 4 doğru ve 2 yanlış yapan oyuncunun puanı kaç olur?
   + 50
   - 30
   - 40
   - 60
   > 20 + 4 × 10 − 2 × 5 = 20 + 40 − 10 = 50.
11. [BTY.5.6.4 | çok zor] ![Blok kodu](gorsel/blok-sonsuz.svg)
   Bu program için hangisi **söylenemez**?
   + 10 adım gidince kendiliğinden biter
   - Karakter kenara değince geri döner
   - Adımlar durdurulana kadar tekrarlanır
   - Bayrağa tıklanınca başlar
   > "Sürekli tekrarla" döngüsü, program durdurulana kadar sürer.
12. [BTY.5.6.4 | çok zor | ★] Bir grup "Çöp Toplama" oyunu yapıyor. Ela oyunun amacını yazdı, Can ekranları çizdi, Su blokları birleştirdi. Oyunu deneyen arkadaşları "Çöpe dokununca puan artmıyor." dedi. Grup şimdi ne yapmalıdır?
   + Puan bloğunu düzeltip oyunu yeniden denemeli
   - Oyunu olduğu gibi yayımlamalı
   - Oyunun amacını silip baştan yazmalı
   - Ekran çizimlerini daha renkli yapmalı
   > Testte bulunan hata ayıklanır, sonra program yeniden test edilir.
