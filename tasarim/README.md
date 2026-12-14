# Tasarım taslakları

İkinci sürüm: bütün uygulama Axi'nin yaşadığı **su altı dünyasında** geçiyor. Hâlâ tartışmak için, kesin tasarım değil.

**Axi yeni tarzda (örnek görsele göre):** tombul yuvarlak kafa, kapalı gülen gözler, pembe yanaklar, "w" ağız, kalın koyu kontur, yaprak gibi solungaçlar, kısa kollar, kıvrık kuyruk. Logo ve token parası da aynı tarzda (yeşil axotoken). Çizim `site/axi.js` ile aynı. Aşağıdaki ekran görüntüleri eski çizimden kalma. Tuvaldeki "desen" ayarıyla 10 desenin hepsi denenebilir: pembe, vahşi, altın, albino, siyah, bakır, mozaik, benekli, lavanta, parlayan (issue #6).

- **Düzenlenebilir hâli (Claude tasarım tuvali, 3 ekran yan yana):** https://claude.ai/artifact/BoWJ1pJBRo89HYanurQmi1
- **Tarayıcıda denemek için:** klasörü indirip `.html` dosyalarına çift tıklayın (`axo-runtime.js` aynı klasörde olmalı). Üç ekran da tıklanabilir.

Öğrenci adı, token sayıları ve yüzdeler örnektir.

**Animasyon kuralları:** Hareketler [Emil Kowalski'nin skill'lerine](https://github.com/emilkowalski/skills) göre ayarlandı (`.claude/skills/` altında kurulu). Kısaca: sadece `transform` ve `opacity` canlandırılır; giriş-çıkışlarda güçlü ease-out (`cubic-bezier(0.23, 1, 0.32, 1)`), ekranda hareket eden şeylerde ease-in-out kullanılır; arayüz animasyonları 300 ms'nin altındadır; basılan her şey hafifçe küçülür (`scale(.97)`); hover efektleri yalnızca fareli cihazlarda çalışır; birlikte giren öğeler 30-80 ms'lik düzensiz aralıklarla gelir.

---

## 1. Ana ekran — [ana-ekran.html](ana-ekran.html)

| Masaüstü | Telefon |
|---|---|
| ![Ana ekran masaüstü](ana-ekran-masaustu.png) | <img src="ana-ekran-telefon.png" width="260" alt="Ana ekran telefon"> |

- Ekranın üst yarısı akvaryum: Axi kumda duruyor, baloncuklar yükseliyor
- **Besle** → yem düşer, Axi ağzını açıp yer, tokluk artar, token azalır · Axi'ye dokununca kıpırdar ve konuşur
- Günün kelimesi ve günün deyimi kartları dokununca çevrilir (anlam + örnek cümle)
- Son görev tıklanınca tamamlanır ve +20 token eklenir · 5 ders, ilerleme halkalarıyla

## 2. Fen laboratuvarı — [laboratuvar.html](laboratuvar.html)

![Fen laboratuvarı](laboratuvar-masaustu.png)

- Axi büyük bir cam kapsülün içinde yüzüyor; rafta Fen ünitelerinin kavanozları var
- Kavanoz seç → kapsüldeki sıvının rengi değişir → **Karıştır** düğmesi → Axi'ye özellik eklenir (Tüy → çırpan **kanatlar**, Yıldız tozu → yıldızlı desen)
- Kazanılan özellikler takılıp çıkarılabilir · Kilitli kavanozlar ünitesi bitince açılır, Pul %30'da · Bkz. issue #5

## 3. Öğrenme patikası — [patika.html](patika.html)

| Fen Bilimleri | Matematik | Telefon |
|---|---|---|
| ![Patika Fen](patika-fen.png) | ![Patika Matematik](patika-matematik.png) | <img src="patika-telefon.png" width="200" alt="Patika telefon"> |

- Üniteler okuldaki sırayla (MEB 2026-2027 çerçeve planı) bir patika üzerinde
- **Her ders ayrı bir su altı dünyası:** Fen → mercan resifi (gezegen baloncukları, denizanası) · Matematik → kristal mağara (üçgen, kare, sayılar) · Türkçe → yosun ormanı (kitap sayfası, Ğ Ş harfleri) · Sosyal → batık şehir (sütunlar, eski harita, amfora, pusula) · İngilizce → liman (tekne, çapa, Hello! / School tabelaları)
- **Ders değiştirince** baloncuk perdesi sahneyi siler, yeni dünya aşağıdan yükselir
- **Durağa tıklayınca** Axi yüzerek oraya gider (gittiği yöne döner, baloncuk izi bırakır) · "Sonraki üniteye yüz" de aynı animasyonu oynatır
