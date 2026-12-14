# axostudy örnek site

Ekibin hedefi görmesi için tıklanabilir, uçtan uca çalışan örnek. Gerçek uygulama değil: veriler sadece tarayıcıda (localStorage) saklanır, sorular örnektir.

**Çalıştırmak:** proje klasöründe `python3 -m http.server 5317` → http://localhost:5317/site/

## Akış
1. **Yumurta:** Soru çözdükçe ısınır; 10 token kazanınca dokununca çatlar → 10 desenden rastgele biri.
2. **Dersler (patika):** 5 ders, üniteler MEB 2026-2027 sırasıyla. Her derste ilk 3 durak oynanabilir (2'şer soru), gerisi "yakında".
3. **Token:** Her doğru cevap +5 (aynı soru bir kez token verir), durak bonusu +10, günün kelimesi/deyimi +5.
4. **Axi:** Besle (10 token) → tokluk artar; 3 ve 6 beslemede büyür (Bebek → Genç → Yetişkin). Dokununca konuşur.
5. **Dolap:** Parti şapkası, taç, gözlük, fular — al, tak, çıkar.
6. **Fen laboratuvarı:** Fen durağını bitir → kavanoz açılır → karıştır (10 token) → Güneş: yıldızlı desen, Ay: parlayan solungaç, Kuvvet: kanatlar.

Sunumda hızlı göstermek için altta **+50 token** ve **Baştan başla** düğmeleri var.

## Dosyalar
- `index.html` — ekranlar ve oyun mantığı
- `veri.js` — sorular, günün kelimeleri/deyimleri, kavanozlar, dolap
- `axi.js` — Axi çizimi; `tasarim/` taslaklarındaki çizimden üretildi
