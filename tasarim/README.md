# Tasarım taslakları

İlk fikir aşaması — tartışmak için, kesin tasarım değil.

- **Düzenlenebilir hâli (Claude tasarım tuvali, 3 ekran yan yana):** https://claude.ai/artifact/BoWJ1pJBRo89HYanurQmi1
- **Tarayıcıda denemek için:** klasörü indirip `.html` dosyalarına çift tıklayın (`axo-runtime.js` aynı klasörde olmalı). Laboratuvar ve patika tıklanabilir.

Öğrenci adı, token sayıları ve yüzdeler örnektir.

---

## 1. Ana ekran — [ana-ekran.html](ana-ekran.html)

| Masaüstü | Telefon |
|---|---|
| ![Ana ekran masaüstü](ana-ekran-masaustu.png) | <img src="ana-ekran-telefon.png" width="260" alt="Ana ekran telefon"> |

Maskot Axi (büyüme + tokluk, Besle / Özelleştir) · günün görevleri · günün kelimesi · günün deyimi · 5 ders kartı

## 2. Fen laboratuvarı — [laboratuvar.html](laboratuvar.html)

![Fen laboratuvarı](laboratuvar-masaustu.png)

- Bitirilen her Fen ünitesi bir malzeme açar (Kuvvet → Tüy → **Kanat**, Gökyüzü → Yıldız tozu → Yıldızlı desen…)
- Malzeme seç → tüpün rengi değişir, köpürür → **Karıştır** → Axi'ye özellik eklenir
- Kilitli malzemeler ünitesi bitince açılır · Bkz. issue #5

## 3. Öğrenme patikası — [patika.html](patika.html)

| Fen Bilimleri | Matematik | Telefon |
|---|---|---|
| ![Patika Fen](patika-fen.png) | ![Patika Matematik](patika-matematik.png) | <img src="patika-telefon.png" width="200" alt="Patika telefon"> |

- Üniteler okuldaki sırayla (MEB 2026-2027 çerçeve planı) bir patika üzerinde
- **Patika derse göre değişir:** renk + arka plan malzemeleri (Fen: deney şişesi, atom, gezegen, ampul, mıknatıs · Matematik: üçgen, ½, açıölçer, %, cetvel · Türkçe: kitap, kalem, Ç Ş Ğ · Sosyal: dünya, harita iğnesi, pusula, tarihî yapı · İngilizce: ABC, Hello!, saat, çanta)
- **Geçiş animasyonu derse göre değişir:** Axi zıplayarak ilerler; Fen'de baloncuklar, Matematik'te + × =, Türkçe'de Ç Ş Ü harfleri, Sosyal'de ayak izleri, İngilizce'de "Let's go!" balonu çıkar
- Tamamlanan / şu anki / kilitli ünite durumları; "Sonraki üniteye git" ile animasyon denenebilir
