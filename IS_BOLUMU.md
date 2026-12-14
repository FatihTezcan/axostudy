# axostudy — 1 Haftalık İş Bölümü (4 kişi)

> Teslim: **21 Aralık 2026 (Pazartesi)** · Başlangıç: 15 Aralık
> Hedef: Çalışan, gösterilebilir bir **MVP (demo)**. Mükemmel değil, uçtan uca çalışan.

---

## MVP Kapsamı (1 haftada yapılabilecek)

**Olacak ✅**
- Öğrenci girişi (basit: isim + şifre, ya da sadece isim)
- Ana ekran: maskot + token sayısı + günün kelimesi + günün deyimi + ders listesi
- 5 ders × 1 tema × ~10 soru (çoktan seçmeli)
- Soru çöz → doğru cevap = token
- Yumurta → aksolotl çıkışı (ilk X token / ilk görev)
- Besleme: token harca → maskot 2-3 büyüme evresi
- Özelleştirme: 4-6 aksesuar (şapka, gözlük vb.) + rastgele renk
- Günün kelimesi/deyimi kartında mini quiz → token

**Sonraya kalıyor ❌**
- Öğretmen/veli paneli, tüm müfredat, mobil uygulama, liderlik tablosu, maskot odası

**Teknik öneri (Gün 1'de kesinleştirilecek):**
Web uygulaması · React (Vite) veya Next.js · Veri: Supabase/Firebase (yoksa localStorage ile demo) · Yayın: Vercel

---

## Roller

### 👤 Kişi 1 — Frontend / Arayüz
- Sayfa iskeleti ve yönlendirme (giriş, ana ekran, ders, soru, maskot)
- Ana ekran tasarımı: "Günün ..." kartları, ders listesi, token göstergesi
- Soru çözme ekranı (soru → cevap → doğru/yanlış → token animasyonu)
- Çocuk dostu genel tasarım: büyük butonlar, renkler, yazı tipi

### 👤 Kişi 2 — Maskot & Oyunlaştırma
- Aksolotl görselleri: yumurta, çatlama, 3 büyüme evresi, 4-6 renk
- Aksesuarlar (şapka, gözlük, fular…) — maskot üstüne katman olarak
- Maskot ekranı: besle butonu, özelleştirme dükkânı
- Token kuralları: kaç soru = kaç token, besleme/aksesuar fiyatları, token kasma koruması (aynı soru 1 kez token verir)

### 👤 Kişi 3 — İçerik
- [MUFREDAT.md](MUFREDAT.md)'ye göre 5 ders × 1 tema × ~10 soru (+ doğru cevap + kısa açıklama)
  - Öneri: o hafta okulda işlenen tema
- 7+ günün kelimesi (anlam, örnek cümle, telaffuz) — İngilizce temalarından
- 7+ günün deyimi (anlam, örnek cümle) — 5. sınıf seviyesinde
- Hepsini ortak bir JSON formatında hazırlamak (Kişi 4 ile Gün 1'de belirlenir)

### 👤 Kişi 4 — Backend / Veri + Sunum (takım lideri)
- Proje kurulumu, repo düzeni, yayın (Vercel)
- Giriş sistemi ve öğrenci verisi: token, maskot durumu, aksesuarlar, çözülen sorular
- İçerik JSON'larının uygulamaya bağlanması
- Entegrasyon ve test; teslim sunumu + demo senaryosu

---

## Günlük Plan

| Gün | Tarih | Herkes |
|---|---|---|
| 1 | Sal 15 Ara | **Kick-off:** teknoloji kararı, JSON formatı, ekran taslakları (kâğıt/Figma), repo kurulumu |
| 2 | Çar 16 Ara | Herkes kendi parçası: iskelet ekranlar, ilk maskot çizimleri, ilk 2 dersin soruları, veri modeli |
| 3 | Per 17 Ara | Soru çözme + token akışı çalışır hâlde |
| 4 | Cum 18 Ara | Maskot: yumurta → çatlama → besleme çalışır hâlde · Tüm içerik bitti |
| 5 | Cmt 19 Ara | Özelleştirme + günün kartları · **Özellik dondurma (yeni özellik yok)** |
| 6 | Paz 20 Ara | Entegrasyon, hata ayıklama, çocuk gözüyle test, sunum hazırlığı |
| 7 | Pzt 21 Ara | **Teslim** · Demo provası |

**Kurallar**
- Her gün 15 dk kısa toplantı: dün ne yaptım / bugün ne yapacağım / takıldığım yer
- Her iş = 1 GitHub issue, kim aldıysa kendine atar
- Gün 5'ten sonra yeni özellik eklenmez, sadece düzeltme
- Bir şey yetişmezse kes: önce özelleştirme, sonra günün kartı quiz'i, en son ders sayısı (5 → 3)

## Kritik Bağımlılıklar
- Gün 1 sonunda **JSON formatı** belli olmalı (Kişi 3 ↔ Kişi 4)
- Gün 2 sonunda **maskot görsel boyutu/formatı** belli olmalı (Kişi 2 ↔ Kişi 1)
- Gün 3'te **token akışı** uçtan uca çalışmalı, maskot buna bağlı
