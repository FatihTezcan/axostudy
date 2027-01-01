# axostudy — 5. Sınıf Su Patikası

5. sınıf öğrencilerine özel, 2026–2027 Türkiye Yüzyılı Maarif Modeli konu sırasına göre hazırlanmış web tabanlı eğitim uygulaması.

## Özellikler
- **Yumurta Çatlatma & 10 Rastgele Aksolotl Türü:** Pembe, Vahşi, Altın, Albino, Siyah, Bakır, Mozaik, Benekli, Lavanta ve Parlayan.
- **Anasayfa:** Karşılama, aksolotl akvaryumu, görünür alanda **Günün Kelimesi (İngilizce)** ve **Günün Deyimi (Türkçe)** kartları ile derslerin hızlı geçiş kartları.
- **Su Patikası:** 7 dersin (Matematik, Fen Bilimleri, Türkçe, Sosyal Bilgiler, İngilizce, Din Kültürü, Bilişim) konu adacıkları arasında suya dalıp yüzerek ilerleyen pürüzsüz animasyon. Adaya tıklayınca konu sayfası açılır: çalışma notları, kaynaklar/ soru bankasından 4 test (PDF görüntüleme ve indirme içinde) ve seviye tespit sınavı. Sırası gelmeyen ünite kilitlidir; önceki ünite bitince, ödev verilince ya da seviye sınavına göre açılır. Testte doğru şık bulununca sorunun açıklaması çıkar.
- **Besleme & 3 Büyüme Evresi:** Kazanılan tokenlarla aksolotlu besleyip Yavru → Genç → Büyük evrelerine büyütme.
- **Fen Laboratuvarı:** 7 Fen ünitesine bağlı görsel özellikleri deney tüpünde gizemli sis perdesiyle karıştırıp maskota ekleme.
- **Hazine Köşesi:** Aksesuarlar, akvaryum ortamları, biriken Kelime & Deyim Defteri ve 10 aksolotl türü atlası.
- **36 Haftalık Plan:** Patika sekmesindeki "36 hafta" görünümü bütün derslerin konularını okul haftalarına göre gösterir; hafta kilitli, açık ya da tamamlanmış olabilir. Üstte toplam ilerleme yüzdesi vardır.
- **Soru Tipleri:** Çoktan seçmeli ve resimli sorular, doğru/yanlış, boşluk doldurma ve eşleştirme ("Karışık Alıştırma").
- **Hatalarımı Tekrar Çöz:** Yanlış yapılan soru ertesi gün, sonra 3 gün, sonra 1 hafta arayla yeniden sorulur.
- **Günlük Hedef, Seri ve Seri Dondurma:** 30, 60 ya da 100 XP'lik günlük hedef; aralıksız çalışılan gün sayısı; çalışılmayan günde seriyi koruyan dondurma hakkı (en çok 2, 40 token).
- **XP, Seviye ve 12 Rozet.**
- **Haftalık Ligler:** Bronz, Gümüş, Altın ve Elmas. Hafta sonunda ilk sıradakiler üst lige çıkar.
- **Hesap:** İlerleme sunucuda saklanır, başka cihazdan devam edilir. Hesapsız da çalışılabilir; o zaman ilerleme yalnızca o cihazda kalır ve lig açılmaz.

## Docker ile Çalıştırma
Bilgisayarda yalnızca [Docker Desktop](https://www.docker.com/products/docker-desktop/) olması yeterli; Node, PostgreSQL ya da Redis kurmaya gerek yok.

```bash
docker compose up --build
```

Ardından tarayıcıda `http://localhost:8080` adresini aç. Tablolar, ders içeriği ve demo hesabı ilk açılışta kendiliğinden oluşur.

**Demo hesabı**

| E-posta | Şifre |
|---|---|
| `demo@demo.com` | `12345678` |

Demo hesabında özellikler hemen görülebilsin diye örnek veri vardır: 4 günlük seri, bitmiş 2 ünite ve bugün tekrar edilecek 8 soru. Ligdeki "örnek öğrenci" etiketli kişiler de gerçek kullanıcı değildir (`SAMPLE_STUDENTS=false` ile kapanır). Demo şifresi herkese açık olduğu için bu hesap yalnızca deneme içindir.

Durdurmak için `Ctrl+C` ya da `docker compose down`. Veritabanını da silip baştan başlamak için `docker compose down -v`.

| Servis | Görevi |
|---|---|
| `web` | nginx: derlenmiş siteyi yayınlar, `/api` isteklerini `api` servisine iletir |
| `api` | Node.js + Express: giriş, ilerleme, lig, içerik |
| `postgres` | Kalıcı veriler (`postgres-data` biriminde saklanır) |
| `redis` | Oturum, sıralama, önbellek, hız sınırı (`redis-data` biriminde saklanır) |

> Proje klasörünün yolunda Türkçe karakter (ör. `CODİNG`) varsa `docker compose` "additional privileges requested" hatası verebilir. Bu durumda klasörü yeniden adlandır ya da komutu şöyle çalıştır:
> `BUILDX_BAKE_ENTITLEMENTS_FS=0 docker compose up --build`

## Ortam Değişkenleri
Zorunlu değildir, hepsinin varsayılanı vardır. Değiştirmek için `.env.example` dosyasını `.env` adıyla kopyala. `.env` repoya eklenmez.

| Değişken | Varsayılan | Açıklama |
|---|---|---|
| `WEB_PORT` | `8080` | Sitenin açıldığı port |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | `axostudy` | Veritabanı bilgileri. İnternete açılacaksa şifre mutlaka değiştirilmeli |
| `COOKIE_SECURE` | `false` | Site https ile yayınlanıyorsa `true` |
| `SAMPLE_STUDENTS` | `true` | Ligde örnek öğrenciler görünsün mü |
| `DATABASE_URL`, `REDIS_URL`, `PORT` | | Sunucunun bağlantı ayarları. Docker'da `docker-compose.yml` verir |

## PostgreSQL ve Redis Ne İçin Kullanılıyor?

**PostgreSQL: kalıcı veriler.** Tablolar `server/migrations/` klasöründeki SQL dosyalarıyla kurulur, içerik `kaynaklar/` klasöründeki JSON dosyalarından yüklenir (`server/src/seed.js`).

- Kullanıcılar (şifreler özetlenerek saklanır)
- 36 haftalık müfredat, çalışma notları, testler ve sorular
- Öğrencinin ilerlemesi, cevapları ve yanlış yaptığı sorular
- Haftalık XP ve geçmiş haftaların lig sonuçları

**Redis: hızlı ve geçici veriler.**

| Senaryo | Nasıl |
|---|---|
| Oturum | Giriş yapınca oturum Redis'e süreli yazılır, çıkışta silinir |
| Haftalık sıralama | Her lig bir Sorted Set'tir; XP gelince `ZADD`, sıralama için `ZRANGE` |
| Önbellek | Ders içeriği PostgreSQL'den bir kez okunur, sonra Redis'ten verilir |
| Hız sınırı | Çok sayıda giriş denemesi ve istek geçici olarak durdurulur |

Redis silinirse kalıcı veri kaybolmaz: sıralama PostgreSQL'deki puanlardan yeniden kurulur, kullanıcılar yalnızca yeniden giriş yapar.

## Yerelde Geliştirme
Yalnızca site (hesap ve lig olmadan):

```bash
npm install
npm run dev
```

Sunucuyla birlikte (Node 24, PostgreSQL ve Redis gerekir), ikinci bir terminalde:

```bash
cd server
npm install
DATABASE_URL=postgres://axostudy:axostudy@localhost:5432/axostudy REDIS_URL=redis://localhost:6379 npm run dev
```

`npm run dev` ile açılan site `/api` isteklerini 3001 portundaki sunucuya iletir.

Sunucu testleri boş bir veritabanı ister; içindeki her şeyi siler:

```bash
cd server
TEST_DATABASE_URL=postgres://axostudy:axostudy@localhost:5432/axo_test TEST_REDIS_URL=redis://localhost:6379 npm test
```

## Canlı Yayın (Deploy)
Aşağıdaki yöntemler yalnızca siteyi yayınlar. Sunucu olmadığı için site hesapsız modda çalışır: ilerleme cihazda saklanır, giriş ve lig kapalıdır. Hepsi için Docker kurulumu gerekir.

- **GitHub Pages:** `.github/workflows/deploy-pages.yml` hazırdır. Repo sahibi `Settings → Pages → Source: GitHub Actions` açtığında her `main` push'unda otomatik yayınlanır.
- **Netlify / Vercel / Cloudflare Pages:** Private repodan doğrudan bağlayıp Build Command `npm run build`, Output Directory `dist` seçerek ücretsiz canlı link alınabilir.
