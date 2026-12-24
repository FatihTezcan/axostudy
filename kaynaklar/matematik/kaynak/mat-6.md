# İşlemlerle Cebirsel Düşünme
id: mat-6
unite: 6 | İşlemlerle Cebirsel Düşünme
kodlar: MAT.5.2.1, MAT.5.2.2, MAT.5.2.3, MAT.5.2.4
haftalar: 30-35

## Çalışma notu
### 1. Eşitliğin korunumu

Eşitlik, dengede duran bir terazi gibidir. Bir tarafa ne yaparsan öbür tarafa da aynısını yaparsan denge bozulmaz:

- İki tarafa aynı sayıyı **ekleyebilir** ya da iki taraftan aynı sayıyı **çıkarabilirsin**.
- İki tarafı aynı sayıyla **çarpabilir** ya da 0 dışında aynı sayıya **bölebilirsin**.

> **Örnek:** 2 + 3 = 7 − 2 ise 2 + 3 + 4 = 7 − 2 + 4 de doğrudur.

### 2. İşlem özellikleri

| Özellik | Toplama | Çarpma |
|---|---|---|
| Değişme | 25 + 48 = 48 + 25 | 6 × 9 = 9 × 6 |
| Birleşme | (17 + 8) + 2 = 17 + (8 + 2) | (7 × 5) × 2 = 7 × (5 × 2) |

**Dağılma özelliği:** Çarpma, toplama ve çıkarma üzerine dağılır.

- 8 × 103 = 8 × (100 + 3) = 8 × 100 + 8 × 3 = 824
- 6 × 99 = 6 × (100 − 1) = 600 − 6 = 594

Çıkarma ve bölmede değişme özelliği **yoktur**: 10 − 4 ile 4 − 10 aynı değildir.

### 3. Üslü ifade ve işlem önceliği

- **Karesi:** 5² = 5 × 5 = 25 **Küpü:** 2³ = 2 × 2 × 2 = 8

**İşlem sırası:**

1. Parantez içi
2. Üslü ifade
3. Çarpma ve bölme (soldan sağa)
4. Toplama ve çıkarma (soldan sağa)

> **Örnek:** 20 − 2 × (3 + 1)² ÷ 4 → 20 − 2 × 4² ÷ 4 → 20 − 2 × 16 ÷ 4 → 20 − 32 ÷ 4 → 20 − 8 = **12**

### 4. Örüntüler

Sabit artan bir örüntüde uzak adımları tek tek saymadan bulmak için kural yazılır.

| Adım | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Terim | 4 | 7 | 10 | 13 |

- Artış miktarı 3 → kural "adım sayısının 3 katı" ile başlar.
- 1. adımda 3 × 1 = 3, terim 4. Demek ki **1 fazlası**.
- **Kural:** Terim = 3 × adım sayısı + 1. 50. terim = 3 × 50 + 1 = 151

### 5. Algoritma

Bir işi yapmak için sırayla izlenen adımlardır. Adı, bilim insanı **Harizmi**'den gelir. *Başla, gir, hesapla, yazdır, bitir* gibi sözcüklerle ya da akış şemasıyla gösterilir.

- Adımların sırası değişirse sonuç da değişebilir.
- "Eğer … ise" bir **karar**, "… olana kadar tekrarla" bir **döngü** bildirir.

### Sık yapılan hatalar

- 5²'yi 5 × 2 = 10 sanmak.
- İşlemleri hep soldan sağa yapmak: 4 + 6 × 5 = 50 değil, 34'tür.
- Dağılmada ikinci sayıyı unutmak: 8 × (100 + 3) = 800 + 3 değildir.
- Örüntüde kuralı yalnız artış miktarından yazmak: 4, 7, 10, … için 50. terim 3 × 50 değildir.

## Test 1
1. [MAT.5.2.4 | kolay] Bir işi yapmak için sırayla izlenen adımlara ne ad verilir?
   + Algoritma
   - Örüntü
   - Eşitlik
   - Üslü ifade
   > Algoritma sözcüğü bilim insanı Harizmi'nin adından gelir.
2. [MAT.5.2.2 | kolay] 5² ifadesinin değeri kaçtır?
   + 25
   - 7
   - 10
   - 52
   > 5² = 5 × 5 = 25.
3. [MAT.5.2.3 | kolay] 5, 9, 13, 17, … örüntüsünde sıradaki terim kaçtır?
   + 21
   - 19
   - 20
   - 22
   > Terimler 4'er artar: 17 + 4 = 21.
4. [MAT.5.2.1 | kolay] 8 + 5 = 13 eşitliğinin iki tarafına da 6 eklenirse hangi eşitlik elde edilir?
   + 8 + 5 + 6 = 13 + 6
   - 8 + 5 + 6 = 13
   - 8 + 5 = 13 + 6
   - 8 + 5 + 6 = 13 × 6
   > Eşitliğin korunması için iki tarafa da aynı sayı eklenir.
5. [MAT.5.2.4 | kolay] Aşağıdaki algoritmada sayı olarak 6 girilirse ne yazdırılır?

   1. Başla
   2. Sayıyı gir
   3. Sayıyı 4 ile çarp
   4. Sonuca 5 ekle
   5. Sonucu yazdır
   6. Bitir
   + 29
   - 15
   - 24
   - 44
   > 6 × 4 = 24 ve 24 + 5 = 29.
6. [MAT.5.2.2 | kolay] 4 × 4 × 4 çarpımının üslü ifade olarak yazılışı hangisidir?
   + 4³
   - 3⁴
   - 4 × 3
   - 4²
   > 3 tane 4 çarpılmıştır: 4'ün küpü.
7. [MAT.5.2.3 | kolay] Kuralı "adım sayısının 2 katı" olan bir örüntünün 50. terimi kaçtır?
   + 100
   - 25
   - 52
   - 102
   > 2 × 50 = 100.
8. [MAT.5.2.1 | kolay] 47 + 36 = 36 + ■ eşitliğinde ■ yerine hangi sayı gelmelidir?
   + 47
   - 11
   - 36
   - 83
   > Toplamada sayıların yeri değişirse sonuç değişmez (değişme özelliği).
9. [MAT.5.2.2 | kolay] 4 + 6 × 5 işleminin sonucu kaçtır?
   + 34
   - 15
   - 50
   - 120
   > Önce çarpma: 6 × 5 = 30. Sonra 4 + 30 = 34.
10. [MAT.5.2.3 | kolay] Ela kumbarasına ilk gün 10 TL, sonraki her gün de 5 TL atıyor. 4. günün sonunda kumbarada kaç TL olur?
   + 25
   - 20
   - 30
   - 40
   > 10, 15, 20, 25.
11. [MAT.5.2.1 | kolay] (7 × 5) × 2 = 7 × (5 × 2) eşitliği hangi özelliği gösterir?
   + Çarpmanın birleşme özelliği
   - Çarpmanın değişme özelliği
   - Çarpmanın toplama üzerine dağılma özelliği
   - Toplamanın birleşme özelliği
   > Sayıların yeri değişmemiş, yalnız gruplama değişmiştir.
12. [MAT.5.2.2 | kolay] (9 + 3) ÷ 4 işleminin sonucu kaçtır?
   + 3
   - 4
   - 9
   - 16
   > Önce parantez: 12 ÷ 4 = 3.

## Test 2
1. [MAT.5.2.3 | orta | ★] Bir şekil örüntüsünün her adımında 1 daire ve adım sayısının 2 katı kadar yıldız vardır. Kaçıncı adımda toplam 15 şekil bulunur?
   + 7
   - 6
   - 8
   - 14
   > Toplam 2 × adım + 1'dir. 15 − 1 = 14 ve 14 ÷ 2 = 7.
2. [MAT.5.2.2 | orta | ★] (84 ÷ 4) − 2³ işleminin sonucu kaçtır?
   + 13
   - 12
   - 15
   - 29
   > 84 ÷ 4 = 21 ve 2³ = 8. 21 − 8 = 13.
3. [MAT.5.2.4 | orta] Aşağıdaki algoritma 5 sayısı için çalıştırılıyor. Yazdırılan sayı kaçtır?

   1. Başla
   2. Sayıyı gir
   3. Sayıya 3 ekle
   4. Sonucun karesini hesapla
   5. Sonucu yazdır
   6. Bitir
   + 64
   - 16
   - 28
   - 34
   > 5 + 3 = 8 ve 8² = 64.
4. [MAT.5.2.1 | orta] 8 × 103 işlemini zihinden yapmak isteyen Nehir hangi ifadeyi kullanabilir?
   + 8 × 100 + 8 × 3
   - 8 × 100 + 3
   - 8 + 100 × 3
   - 8 × 100 × 3
   > 103 = 100 + 3 yazılır, 8 iki sayıyla da çarpılır.
5. [MAT.5.2.3 | orta] 4, 7, 10, 13, … örüntüsünün kuralı hangisidir?
   + Adım sayısının 3 katının 1 fazlası
   - Adım sayısının 3 katı
   - Adım sayısının 4 katı
   - Adım sayısının 3 fazlası
   > 1. adım 3 × 1 + 1 = 4, 2. adım 3 × 2 + 1 = 7.
6. [MAT.5.2.4 | orta] Bir algoritma girilen sayıyı önce 2 ile çarpıyor, sonra 7 çıkarıyor ve sonucu yazdırıyor. Ekrana 13 yazdırılmışsa girilen sayı kaçtır?
   + 10
   - 3
   - 19
   - 20
   > Geriye doğru gidilir: 13 + 7 = 20 ve 20 ÷ 2 = 10.
7. [MAT.5.2.1 | orta] Dengede olan bir terazinin sol kefesinde 3 eş paket ve 2 kg'lık ağırlık, sağ kefesinde 14 kg vardır. İki kefeden de 2 kg alınıyor. Bir paket kaç kg'dır?
   + 4
   - 3
   - 6
   - 12
   > Sol kefede 3 paket, sağ kefede 12 kg kalır. 12 ÷ 3 = 4 kg.
8. [MAT.5.2.2 | orta] 24 ÷ 4 × 2 işleminin sonucu kaçtır?
   + 12
   - 3
   - 8
   - 24
   > Çarpma ve bölme aynı önceliktedir, soldan sağa yapılır: 24 ÷ 4 = 6 ve 6 × 2 = 12.
9. [MAT.5.2.4 | orta] Aşağıdaki algoritmada 17 girilirse ne yazdırılır?

   1. Sayıyı gir
   2. Eğer sayı 10'dan büyükse sayıdan 10 çıkar, değilse sayıya 10 ekle
   3. Sonucu yazdır
   + 7
   - 10
   - 17
   - 27
   > 17 > 10 olduğundan 10 çıkarılır: 7.
10. [MAT.5.2.3 | orta] 6, 11, 16, 21, … örüntüsünün 20. terimi kaçtır?
   + 101
   - 96
   - 100
   - 106
   > Kural 5 × adım + 1: 5 × 20 + 1 = 101.
11. [MAT.5.2.1 | orta] Hesap yapmadan düşün: 56 + 29 = 55 + ■ eşitliğinde ■ kaçtır?
   + 30
   - 28
   - 29
   - 31
   > Birinci sayı 1 azalmış, eşitlik için ikinci sayı 1 artmalıdır: 29 + 1 = 30.
12. [MAT.5.2.2 | orta] 30 − 2 × 3² işleminin sonucu kaçtır?
   + 12
   - 18
   - 84
   - 252
   > 3² = 9, 2 × 9 = 18, 30 − 18 = 12.

## Test 3
1. [MAT.5.2.4 | zor | ★] Aşağıdaki algoritma çalıştırılınca ne yazdırılır?

   1. Sayı = 3 ile başla
   2. Sayıyı 2 ile çarp
   3. Sayı 50'den büyük değilse 2. adıma dön
   4. Sayıyı yazdır
   + 96
   - 48
   - 50
   - 54
   > 6, 12, 24, 48, 96. 50'den büyük olan ilk sayı 96'dır.
2. [MAT.5.2.1 | zor | ★] 3 defterin fiyatı 2 kitabın fiyatına eşittir. Bir kitap 45 TL ise bir defter kaç TL'dir?
   + 30
   - 15
   - 43
   - 90
   > 2 kitap 90 TL'dir. 3 defter de 90 TL eder: 90 ÷ 3 = 30 TL.
3. [MAT.5.2.3 | zor | ★] Yan yana birleştirilen masalardan 1 masaya 6, 2 masaya 10, 3 masaya 14 kişi oturabiliyor. 50 kişinin oturabilmesi için kaç masa birleştirilmelidir?
   + 12
   - 8
   - 11
   - 13
   > Kural 4 × masa + 2'dir. 50 − 2 = 48 ve 48 ÷ 4 = 12.
4. [MAT.5.2.2 | zor] 6 + 4 × 5 − 2 sayı cümlesinde parantez nereye konulursa sonuç 48 olur?
   + (6 + 4) × 5 − 2
   - 6 + (4 × 5) − 2
   - 6 + 4 × (5 − 2)
   - (6 + 4 × 5) − 2
   > (6 + 4) × 5 − 2 = 50 − 2 = 48. Diğerleri 24, 18 ve 24'tür.
5. [MAT.5.2.1 | zor] 7 × 18 + 7 × 12 işleminin kısa yoldan yapılışı hangisidir?
   + 7 × 30
   - 14 × 30
   - 7 × 216
   - 49 × 30
   > Dağılma özelliği tersten kullanılır: 7 × (18 + 12) = 7 × 30 = 210.
6. [MAT.5.2.3 | zor] Efe, "7, 10, 13, 16, … örüntüsünün 50. terimi 3 × 50 = 150'dir." diyor. Doğru değerlendirme hangisidir?
   + Yanlıştır. Kural 3 × adım + 4'tür, 50. terim 154'tür.
   - Doğrudur. Örüntü 3'er arttığı için 3 × 50 yapılır.
   - Yanlıştır. Kural 7 × adım'dır, 50. terim 350'dir.
   - Yanlıştır. Kural 3 × adım + 7'dir, 50. terim 157'dir.
   > Efe kuralını 1. adımda denemeliydi: 3 × 1 = 3, oysa terim 7'dir. 4 eklemek gerekir.
7. [MAT.5.2.2 | zor] (100 − 4 × 15) ÷ 2 sayı cümlesine uygun problem hangisidir?
   + 100 TL ile 15 TL'lik 4 defter alındı. Kalan para 2 kardeşe eşit paylaştırıldı. Birine kaç TL düştü?
   - 100 TL'den 4 TL harcandı. Kalan para 15 ile çarpılıp 2'ye bölündü. Sonuç kaç TL'dir?
   - 100 TL 2 kardeşe paylaştırıldı. Her biri 15 TL'lik 4 defter aldı. Birinin kaç TL'si kaldı?
   - 15 TL'lik 4 defterin fiyatına 100 TL eklendi ve 2'ye bölündü. Sonuç kaç TL'dir?
   > 4 × 15 defterlerin parasıdır, 100'den çıkarılır, kalan 2'ye bölünür: 20 TL.
8. [MAT.5.2.4 | zor] Can'ın algoritması "Sayıyı gir, 2 ekle, 3 ile çarp, yazdır"; Eda'nınki "Sayıyı gir, 3 ile çarp, 2 ekle, yazdır" biçimindedir. İkisine de 4 girilirse yazdırılan sayıların farkı kaçtır?
   + 4
   - 0
   - 2
   - 6
   > Can: (4 + 2) × 3 = 18. Eda: 4 × 3 + 2 = 14. Fark 4'tür.
9. [MAT.5.2.1 | zor] Bir çarpma işleminde çarpanlardan biri 2 katına çıkarılıp diğeri yarıya indirilirse çarpım değişmez. Buna göre 25 × 48 işlemi hangisine eşittir?
   + 50 × 24
   - 50 × 48
   - 50 × 96
   - 100 × 24
   > 25'in 2 katı 50, 48'in yarısı 24'tür. İkisinin de sonucu 1 200'dür.
10. [MAT.5.2.2 | zor] (3 + 2)² − 4 × (9 − 6) işleminin sonucu kaçtır?
   + 13
   - 1
   - 37
   - 63
   > 5² = 25 ve 9 − 6 = 3. 25 − 4 × 3 = 25 − 12 = 13.
11. [MAT.5.2.3 | zor] Noktalarla yapılan örüntünün 1. adımında 3, 2. adımında 6, 3. adımında 9 nokta vardır. Her adıma bir de merkez noktası eklenirse yeni örüntünün 12. adımında kaç nokta olur?
   + 37
   - 36
   - 39
   - 48
   > Yeni kural 3 × adım + 1: 3 × 12 + 1 = 37.
12. [MAT.5.2.1 | zor] 3 × ■ + 4 = 25 eşitliğinde ■ kaçtır?
   + 7
   - 6
   - 8
   - 21
   > İki taraftan 4 çıkar: 3 × ■ = 21. İki tarafı 3'e böl: ■ = 7.

## Test 4
1. [MAT.5.2.4 | zor] Aşağıdaki algoritmada 23 girilirse ne yazdırılır?

   1. Sayıyı gir
   2. Sayı 5'ten küçük olana kadar sayıdan 5 çıkar
   3. Kalan sayıyı yazdır
   + 3
   - 2
   - 4
   - 18
   > 23 → 18 → 13 → 8 → 3. Bu, 23'ün 5'e bölümünden kalandır.
2. [MAT.5.2.2 | zor] Ayşe 18 − 6 ÷ 3 işleminin sonucunu 4 bulmuştur. Hatası nedir?
   + Önce çıkarma yapmıştır. Doğru sonuç 16'dır.
   - Önce bölme yapmıştır. Doğru sonuç 4'tür.
   - Bölmeyi yanlış yapmıştır. Doğru sonuç 15'tir.
   - Hatası yoktur. Doğru sonuç 4'tür.
   > 6 ÷ 3 = 2, 18 − 2 = 16. Ayşe (18 − 6) ÷ 3 işlemini yapmıştır.
3. [MAT.5.2.1 | zor] ▲ = ● + 5 eşitliği doğrudur. Hangisi **her zaman** doğrudur?
   + ▲ + 3 = ● + 8
   - ▲ + 3 = ● + 5
   - ▲ − 5 = ● + 5
   - ▲ + 5 = ●
   > İki tarafa da 3 eklenirse ▲ + 3 = ● + 5 + 3 = ● + 8 olur.
4. [MAT.5.2.3 | zor] 3, 8, 13, 18, … örüntüsünde 98 kaçıncı terimdir?
   + 20
   - 18
   - 19
   - 21
   > Kural 5 × adım − 2. 98 + 2 = 100 ve 100 ÷ 5 = 20. adım.
5. [MAT.5.2.4 | zor] Girilen sayıdan art arda 6 çıkarıp sayı 0 olunca duran ve **kaç kez çıkardığını** yazdıran bir algoritma hangi işlemi yapar?
   + Sayıyı 6'ya böler.
   - Sayıyı 6 ile çarpar.
   - Sayıdan yalnız 6 çıkarır.
   - Sayının 6 fazlasını bulur.
   > Bölme, tekrarlı çıkarmadır. 24 girilirse 4 kez çıkarılır: 24 ÷ 6 = 4.
6. [MAT.5.2.2 | çok zor | ★] 2 × (■ + 3)² = 50 eşitliğinde ■ yerine hangi doğal sayı gelmelidir?
   + 2
   - 1
   - 5
   - 22
   > İki taraf 2'ye bölünür: (■ + 3)² = 25. 5² = 25 olduğundan ■ + 3 = 5 ve ■ = 2.
7. [MAT.5.2.3 | çok zor | ★] Ece'nin kumbarasında ilk hafta 50 TL, Can'ınkinde 8 TL vardır. Her hafta Ece 3 TL, Can 5 TL ekliyor. Kaçıncı haftada kumbaralarındaki para **eşit** olur?
   + 22
   - 20
   - 21
   - 42
   > Aradaki 42 TL'lik fark her hafta 2 TL azalır: 42 ÷ 2 = 21 hafta sonra, yani 22. haftada eşitlenir.
8. [MAT.5.2.4 | çok zor | ★] Bir algoritma şöyle çalışıyor: "Sayı çiftse 2'ye böl, tekse 1 ekle. Sayı 1 olunca dur." 20 sayısı girilirse algoritma durana kadar **kaç işlem** yapar?
   + 7
   - 5
   - 6
   - 8
   > 20 → 10 → 5 → 6 → 3 → 4 → 2 → 1. Toplam 7 işlem yapılır.
9. [MAT.5.2.1 | çok zor | ★] ▲ + ▲ + ● = 26 ve ▲ + ● = 17 eşitlikleri veriliyor. ● kaçtır?
   + 8
   - 7
   - 9
   - 13
   > Birinci eşitlikte ▲ + ● yerine 17 yazılır: ▲ + 17 = 26, ▲ = 9. ● = 17 − 9 = 8.
10. [MAT.5.2.2 | çok zor | ★] Bir yarışmada her doğru cevap 5 puan kazandırıyor, her yanlış cevap 2 puan kaybettiriyor. Yarışma sonunda herkese 3² puan ekleniyor. 12 doğru ve 4 yanlış yapan yarışmacının puanı kaçtır?
   + 61
   - 52
   - 58
   - 69
   > 12 × 5 − 4 × 2 + 3² = 60 − 8 + 9 = 61.
11. [MAT.5.2.3 | çok zor | ★] Sabit artan bir sayı örüntüsünün 4. terimi 19, 7. terimi 31'dir. Örüntünün 20. terimi kaçtır?
   + 83
   - 79
   - 80
   - 87
   > 3 adımda 12 artmıştır, artış 4'tür. Kural 4 × adım + 3: 4 × 20 + 3 = 83.
12. [MAT.5.2.1 | çok zor | ★] 25 × 37 + 25 × 63 − 500 işleminin sonucu kaçtır?
   + 2 000
   - 1 500
   - 2 400
   - 2 500
   > Dağılma özelliğiyle 25 × (37 + 63) = 25 × 100 = 2 500. 2 500 − 500 = 2 000.
