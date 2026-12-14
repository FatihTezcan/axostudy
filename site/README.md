# axostudy örnek site

Ekibin hedefi görmesi için tıklanabilir, uçtan uca çalışan örnek. Gerçek uygulama değil: veriler sadece tarayıcıda (localStorage) saklanır, sorular örnektir.

**Çalıştırmak:** proje klasöründe `python3 -m http.server 5317` → http://localhost:5317/site/

## Akış
1. **Yumurta:** Soru çözdükçe ısınır; 10 axotoken kazanınca dokununca çatlar → 10 desenden rastgele biri.
2. **Dersler (patika):** 5 ders, üniteler MEB 2026-2027 sırasıyla. Her derste ilk 3 durak oynanabilir (2'şer soru), gerisi "yakında".
3. **Axotoken:** Her doğru cevap +5 (aynı soru bir kez token verir), durak bonusu +10, günün kelimesi/deyimi +5.
4. **Axi:** Besle (10 axotoken) → tokluk artar; 3 ve 6 beslemede büyür (Bebek → Genç → Yetişkin). Dokununca konuşur.
5. **Dolap:** Parti şapkası, taç, gözlük, fular — al, tak, çıkar.
6. **Fen laboratuvarı:** Fen durağını bitir → kavanoz açılır → karıştır (10 axotoken) → Güneş: yıldızlı desen, Ay: parlayan solungaç, Kuvvet: kanatlar.

Sunumda hızlı göstermek için altta **+50 axotoken** ve **Baştan başla** düğmeleri var.

## Axotoken
Platformun parası. Altın bir para, ortasında Axi'nin yüzü: [axotoken.svg](axotoken.svg). Sitedeki küçük ikon bunun sadeleştirilmiş hâli.

## Animasyon kuralları
[Emil Kowalski'nin skill'lerine](https://github.com/emilkowalski/skills) göre (`.claude/skills/emil-design-eng`):
- Sadece `transform` ve `opacity` canlandırılır (renk değişimleri anında; sıvı rengi opaklıkla geçer, parlama solungaç filtresi yerine arkadaki bir haleyle yapılır).
- Arayüz animasyonları 300 ms'nin altında; basılan her şey `scale(.97)`; hover sadece fareli cihazlarda.
- Birlikte giren öğeler (kartlar, patika durakları, cevap şıkları) 30-80 ms'lik düzensiz aralıklarla gelir.
- Giriş animasyonları sadece içerik gerçekten değişince oynar; sürekli hareketler saate bağlı olduğu için sayfa yeniden çizilince zıplamaz.
- Modal ve bildirim çıkışları girişten hızlı. "Hareketi azalt" açıksa hareket yok, yumuşak opaklık geçişleri kalır.
- Bilinçli istisnalar (seyrek görülen kutlama/sahne anları): yem düşmesi, yumurtanın çatlaması, laboratuvar patlaması, ders değişirken baloncuk perdesi (500 ms) ve Axi'nin patikada yüzmesi (uzaklığa göre 380-1000 ms).

## Tasarım kuralları
`apple-design`, `mobile-native`, `break-ui` ve `emil-design-eng` skill'lerine göre:
- **Telefon:** dokunma parlaması yok, düğme yazıları uzun basınca seçilmez, çentik/ana ekran çubuğu için güvenli alan boşlukları, tarayıcı çubuğu üst çubukla aynı renk, `100svh`.
- **Yazı:** boyutlar `rem` (telefonun yazı büyütme ayarına uyar), büyük başlıklarda sıkı harf aralığı, sayılar `128.450` biçiminde ve eşit genişlikte.
- **Üst çubuk:** yarı saydam, içerik altından akar; "saydamlığı azalt" ve "kontrastı artır" ayarlarında düz renk.
- **Geri bildirim:** bir düğme kapalıysa nedeni yazar (ör. "Beslemek için 10 axotoken lazım").
- **Zorlu veri testi:** altta **Zorlu veriyle dene** (`?veri=zor`) — uzun ad, 6 haneli axotoken, bütün aksesuar ve özellikler. Kaydedilmez, ilerlemeye dokunmaz. 320 px genişlikte ve yazı %200 büyütülmüşken taşma yok.

## Taslaklardan gelenler
- **Ders dünyaları:** Matematik kristal mağara, Fen mercan resifi, Türkçe yosun ormanı, Sosyal batık şehir, İngilizce liman (`dunyalar.js`).
- **Patikada Axi:** Bulunduğu durağın yanında durur; açık bir durağa tıklayınca oraya yüzer, varınca sorular açılır.
- **Ders değişimi:** Baloncuk perdesi eski sahneyi siler, yeni dünya aşağıdan yükselir.
- **Günün görevleri ve seri:** 3 günlük görev (+15, +10, +20 axotoken). Her gün çalışınca seri bir artar; bir gün atlanırsa yeniden başlar.
- **Dönen günün kartları:** Ön yüzde kelime/deyim ve tahmin, arka yüzde anlamı ve örnek cümle.

## Axi'nin evreleri
Axi beslendikçe büyür ve her evrede görünüşü değişir (taç, gözlük, fular her evrede yerinde kalır):
- **Bebek** (yumurtadan çıkınca): iri parlak açık gözler, iki küçük solungaç filizi, kısa kuyruk
- **Genç** (3. beslemede): gülen gözler, üç solungaç, kıvrık kuyruk
- **Yetişkin** (6. beslemede): dört solungaçlı gür taç, uzun kuyruk ve yüzgeç

Axi kartında üç evre yan yana durur; sıradakiler gölge olarak görünür. Büyüyünce kutlama penceresi açılır.

## Çizim tarzı
Axi, axotoken ve logo örnek görsele göre çizildi: tombul yuvarlak kafa, kapalı gülen gözler, pembe yanaklar, "w" ağız, kalın koyu kontur, yaprak gibi solungaçlar. `tasarim/` taslakları hâlâ eski çizimi kullanıyor.

## Dosyalar
- `index.html` — ekranlar ve oyun mantığı
- `veri.js` — sorular, günün kelimeleri/deyimleri, kavanozlar, dolap
- `axi.js` — Axi çizimi (10 desen)
- `dunyalar.js` — derslerin su altı sahneleri; `tasarim/patika.html` taslağından üretildi
- `axotoken.svg` — axotoken'ın büyük hâli
