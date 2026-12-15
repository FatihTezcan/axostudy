"""Sosyal Bilgiler kitabına özel ad, renk ve metinler. derle.py ile pdf/kitap.py bu dosyayı okur."""

DERS, ONEK, AD = 'sosyal', 'sos', 'Sosyal Bilgiler'
KAYNAK = 'MEB Türkiye Yüzyılı Maarif Modeli, Sosyal Bilgiler Dersi 5. sınıf öğrenme alanı sayfaları (tymm.meb.gov.tr)'

# Kapak ve kitap rengi: ana, kapak geçişinin açık ve koyu ucu
ANA, ACIK, KOYU = '#8f4a14', '#a95a1c', '#5f2f0b'
BASLIK_PT = 62
SEVIYE_DK = 30
ZOR_ALT = 'Analiz ve Yorum'
KAPAK_MADDE = ['Her soru programdaki öğrenme çıktısına göre kodlu', '%RESIM% resimli soru: harita, grafik, çizim', 'Bursluluk sınavı tarzında 72 özgün soru']
ASAMA_ACIKLAMA = [
    'Kavramları ve temel bilgileri yoklar. Konu özetini okuduktan hemen sonra çözülür.',
    'Öğrendiklerini günlük hayattan örneklerde ve görsellerde kullanırsın.',
    'Harita, grafik, tablo ve metin yorumlamayı isteyen sorular.',
    'Bursluluk sınavında çıkmış soruların tarzında, en zor aşama.',
]

# Tema no: (renk, açılış sayfası açıklaması, içindeki konular)
TEMA = {
    1: ('#C2552B', 'Gruplarımız, rollerimiz ve birlikte yaşamanın kuralları.', ['Gruplar ve roller', 'Hak ve sorumluluk', 'Kültürel özelliklere saygı', 'Yardımlaşma ve dayanışma']),
    2: ('#2E8B57', 'Yaşadığımız il, çevremizdeki değişim, afetler ve komşularımız.', ['Göreceli konum', 'Doğal ve beşerî çevredeki değişim', 'Afetler ve önlemler', 'Kara sınırı komşularımız']),
    3: ('#B8800F', 'Geçmişten kalan ortak miras ve Anadolu ile Mezopotamya uygarlıkları.', ['Somut ve somut olmayan miras', 'Tarihi anlatan kavramlar', 'Anadolu’da ilk yerleşimler', 'Medeniyetlerin katkıları']),
    4: ('#2E5FA8', 'Demokrasi, etkin vatandaşlık, haklarımız ve başvuracağımız kurumlar.', ['Demokrasi ve cumhuriyet', 'Etkin vatandaş', 'Temel haklar ve sorumluluklar', 'Kurumlar ve dilekçe']),
    5: ('#1F8FA6', 'Kaynakları verimli kullanma, bütçe ve ilimizdeki ekonomik faaliyetler.', ['Kaynakların verimli kullanımı', 'İhtiyaç, istek ve bütçe', 'Bilinçli tüketici', 'Ekonomik faaliyetler']),
    6: ('#7A4FB0', 'Teknolojinin hayatımıza etkileri ve bilinçli kullanımı.', ['Teknolojinin topluma etkisi', 'Genel ağ ve e-ticaret', 'Dijital ayak izi', 'Bilinçli ve güvenli kullanım']),
}

KAZANIM = {
    'SB.5.1.1': 'Dâhil olduğu gruplar ve bu gruplardaki rolleri arasındaki ilişkileri çözümleyebilme',
    'SB.5.1.2': 'Kültürel özelliklere saygı duymanın birlikte yaşamaya etkisini yorumlayabilme',
    'SB.5.1.3': 'Toplumsal birliği sürdürmeye yönelik yardımlaşma ve dayanışma faaliyetlerine katkı sağlayabilme',
    'SB.5.2.1': 'Yaşadığı ilin göreceli konum özelliklerini algılayabilme',
    'SB.5.2.2': 'Yaşadığı ilde doğal ve beşerî çevredeki değişimi neden ve sonuçlarıyla yorumlayabilme',
    'SB.5.2.3': 'Yaşadığı ilde meydana gelebilecek afetlerin etkilerini azaltmaya yönelik farkındalık etkinliği fikrini eyleme dönüştürebilme',
    'SB.5.2.4': 'Ülkemize kara sınırı olan komşu devletler hakkında bilgi toplayabilme',
    'SB.5.3.1': 'Yaşadığı ildeki ortak miras ögelerine ilişkin oluşturduğu ürünü paylaşabilme',
    'SB.5.3.2': 'Anadolu’da ilk yerleşimleri kuran toplumların sosyal hayatlarına yönelik bakış açısı geliştirebilme',
    'SB.5.3.3': 'Mezopotamya ve Anadolu medeniyetlerinin ortak mirasa katkılarını karşılaştırabilme',
    'SB.5.4.1': 'Demokrasi ve cumhuriyet kavramları arasındaki ilişkiyi çözümleyebilme',
    'SB.5.4.2': 'Toplum düzenine etkisi bakımından etkin vatandaş olmanın önemine yönelik çıkarımda bulunabilme',
    'SB.5.4.3': 'Temel insan hak ve sorumluluklarının önemini sorgulayabilme',
    'SB.5.4.4': 'Bir ihtiyaç hâlinde veya sorun karşısında başvuru yapılabilecek kurumlar hakkında bilgi toplayabilme',
    'SB.5.5.1': 'Kaynakları verimli kullanmanın doğa ve insanlar üzerindeki etkisini yorumlayabilme',
    'SB.5.5.2': 'İhtiyaç ve isteklerini karşılamak için gerekli bütçe kaynaklarını yönetebilme',
    'SB.5.5.3': 'Yaşadığı ildeki ekonomik faaliyetleri özetleyebilme',
    'SB.5.6.1': 'Teknolojik gelişmelerin toplum hayatına etkilerini tartışabilme',
    'SB.5.6.2': 'Teknolojik ürünlerin bilinçli kullanımının önemine ilişkin oluşturduğu ürünü paylaşabilme',
}
