# axostudy — 5. Sınıf Su Patikası

5. sınıf öğrencilerine özel, 2026–2027 Türkiye Yüzyılı Maarif Modeli konu sırasına göre hazırlanmış web tabanlı eğitim uygulaması.

## Özellikler
- **Yumurta Çatlatma & 10 Rastgele Aksolotl Türü:** Pembe, Vahşi, Altın, Albino, Siyah, Bakır, Mozaik, Benekli, Lavanta ve Parlayan.
- **Anasayfa:** Karşılama, aksolotl akvaryumu, görünür alanda **Günün Kelimesi (İngilizce)** ve **Günün Deyimi (Türkçe)** kartları ile derslerin hızlı geçiş kartları.
- **Su Patikası:** 7 dersin (Matematik, Fen Bilimleri, Türkçe, Sosyal Bilgiler, İngilizce, Din Kültürü, Bilişim) konu adacıkları arasında suya dalıp yüzerek ilerleyen pürüzsüz animasyon. Adaya tıklayınca konu sayfası açılır: çalışma notları, kaynaklar/ soru bankasından 4 test (PDF görüntüleme ve indirme içinde) ve seviye tespit sınavı.
- **Besleme & 3 Büyüme Evresi:** Kazanılan tokenlarla aksolotlu besleyip Yavru → Genç → Büyük evrelerine büyütme.
- **Fen Laboratuvarı:** 7 Fen ünitesine bağlı görsel özellikleri deney tüpünde gizemli sis perdesiyle karıştırıp maskota ekleme.
- **Hazine Köşesi:** Aksesuarlar, akvaryum ortamları, biriken Kelime & Deyim Defteri ve 10 aksolotl türü atlası.

## Yerelde Çalıştırma
```bash
npm install
npm run dev
```

## Docker ile Çalıştırma
Bilgisayarda yalnızca [Docker Desktop](https://www.docker.com/products/docker-desktop/) olması yeterli; Node kurmaya gerek yok.

```bash
docker compose up --build
```

Ardından tarayıcıda `http://localhost:8080` adresini aç. Durdurmak için `Ctrl+C` ya da `docker compose down`.

Site iki aşamada derlenir (`Dockerfile`): önce Node ile `npm run build`, sonra çıkan `dist/` klasörü nginx ile yayınlanır.

> Proje klasörünün yolunda Türkçe karakter (ör. `CODİNG`) varsa `docker compose` "additional privileges requested" hatası verebilir. Bu durumda klasörü yeniden adlandır ya da komutu şöyle çalıştır:
> `BUILDX_BAKE_ENTITLEMENTS_FS=0 docker compose up --build`

## Canlı Yayın (Deploy)
- **GitHub Pages:** `.github/workflows/deploy-pages.yml` hazırdır. Repo sahibi `Settings → Pages → Source: GitHub Actions` açtığında her `main` push'unda otomatik yayınlanır.
- **Netlify / Vercel / Cloudflare Pages:** Private repodan doğrudan bağlayıp Build Command `npm run build`, Output Directory `dist` seçerek ücretsiz canlı link alınabilir.
