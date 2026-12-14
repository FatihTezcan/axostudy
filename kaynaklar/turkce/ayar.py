"""Türkçe kitabına özel ad, renk ve metinler. derle.py ile pdf/kitap.py bu dosyayı okur."""

DERS, ONEK, AD = 'turkce', 'tr', 'Türkçe'
KAYNAK = 'MEB Türkiye Yüzyılı Maarif Modeli, Ortaokul Türkçe Dersi 5. sınıf tema sayfaları (tymm.meb.gov.tr)'

# Kapak ve kitap rengi: ana, kapak geçişinin açık ve koyu ucu
ANA, ACIK, KOYU = '#741d39', '#8a2545', '#56122a'
BASLIK_PT = 92
SEVIYE_DK = 30
ZOR_ALT = 'Analiz ve Çıkarım'
KAPAK_MADDE = ['Her soru programdaki öğrenme çıktısına göre kodlu', 'Bursluluk sınavı tarzında 72 özgün soru', 'Temalar okuldaki işleniş sırasıyla']
ASAMA_ACIKLAMA = [
    'Kavramları ve temel kuralları yoklar. Konu özetini okuduktan hemen sonra çözülür.',
    'Öğrendiklerini kısa metinlerde ve cümlelerde kullanırsın.',
    'Metin, şiir ve tablo üzerinde düşünmeyi ve çıkarım yapmayı isteyen sorular.',
    'Bursluluk sınavında çıkmış soruların tarzında, en zor aşama.',
]

# Tema no: (renk, açılış sayfası açıklaması, içindeki konular)
TEMA = {
    1: ('#2E5FA8', 'Metni anlamaya giriş, kelimeler arasındaki ilişkiler, isim ve fiil.', ['Tahmin, yüzey anlam, anahtar kelime', 'Eş, yakın, zıt anlamlı ve eş sesli kelimeler', 'İsim ve fiil · Tahmin sözleri', 'Hece, nokta ve kısa çizgi']),
    2: ('#C2552B', 'Şiir bilgisi, söz sanatları ve isimleri betimleyen kelimeler.', ['Şiirin biçimi ve söz sanatları', 'İkileme ve pekiştirme', 'Niteleyen ve belirten kelimeler', 'Büyük harf, virgül ve soru işareti']),
    3: ('#2E8B57', 'Hikâye unsurları, düşünceyi geliştirme yolları ve duyguları anlatan sözler.', ['Hikâye unsurları ve metnin bölümleri', 'Düşünceyi geliştirme yolları', 'Atasözü, deyim, kalıp söz', 'İsim çeşitleri · Amaç bildiren sözler']),
    4: ('#B8800F', 'Metnin derin anlamı, özet ve karşılaştırma.', ['Çıkarım, konu ve ana fikir', 'Özetleme ve karşılaştırma', 'İsmin yerine kullanılan sözler', 'Sayıların yazımı, kesme işareti, üç nokta']),
    5: ('#7A4FB0', 'Açık ve örtük anlatım, metni yorumlama ve iyi iletişim.', ['Açık ve örtük ifade', 'Metni yorumlama', 'Zaman bildiren ve çelişen sözler', 'Tarih yazımı ve tırnak işareti']),
    6: ('#1F8FA6', 'Sıralı anlatım, gerekçeli görüş ve yılın genel tekrarı.', ['Sıralı anlatım ve önemli bilgi', 'Örnek bildiren sözler', 'Görüş ve gerekçe', 'Genel tekrar']),
}

KAZANIM = {
    'T.O.5.1': 'Okumada materyal seçimini yönetebilme',
    'T.O.5.3': 'Okumada strateji, yöntem ve teknik seçimlerini yönetebilme',
    'T.O.5.4': 'Okuyacağı metnin içeriğine yönelik tahminde bulunabilme',
    'T.O.5.5': 'Metinde geçen anlamını bilmediği söz varlığı unsurlarının anlamını tahmin edebilme',
    'T.O.5.6': 'Metnin yüzey anlamını belirleyebilme',
    'T.O.5.7': 'Görselle iletilen anlamı belirleyebilme',
    'T.O.5.8': 'Basit çıkarımlar yoluyla metnin derin anlamını belirleyebilme',
    'T.O.5.9': 'Üst düzey çıkarımlar yoluyla metnin derin anlamını belirleyebilme',
    'T.O.5.10': 'Okuduklarını karşılaştırabilme',
    'T.O.5.11': 'Metindeki unsurları sınıflandırabilme',
    'T.O.5.12': 'Metni yorumlayabilme',
    'T.O.5.13': 'Öyküleyici metinde hikâye unsurlarını belirlemeye yönelik çözümleme yapabilme',
    'T.O.5.14': 'Bilgilendirici metinde metin yapılarından hareketle önemli bilgileri belirlemeye yönelik çözümleme yapabilme',
    'T.O.5.15': 'Metnin anahtar kelimelerini belirlemeye yönelik çözümleme yapabilme',
    'T.O.5.16': 'Metnin bölümlerini belirlemeye yönelik çözümleme yapabilme',
    'T.O.5.17': 'Şiirin biçim özelliklerini belirlemeye yönelik çözümleme yapabilme',
    'T.O.5.18': 'Bilgilendirici metinde düşünceyi geliştirme yollarını belirlemeye yönelik çözümleme yapabilme',
    'T.O.5.19': 'Metindeki söz sanatlarını belirlemeye yönelik çözümleme yapabilme',
    'T.O.5.20': 'Metinden hareketle söz varlığını geliştirmeye yönelik çözümleme yapabilme',
    'T.O.5.21': 'Okuduğunu özetleyebilme',
    'T.Y.5.11': 'Yazılı üretiminde ve yazılı etkileşiminde tartışabilme',
    'T.Y.5.13': 'Yazısını zenginleştirecek biçimde söz varlığını kullanabilme',
    'T.Y.5.15': 'Uygun bağlantı ifadelerini kullanabilme',
    'T.Y.5.16': 'Yazım ve noktalama işaretleriyle ilgili kuralları uygulayabilme',
    'DYS.DO.5.1': 'İsim ve fiili ayırt etme (dil yapısı)',
    'DYS.DO.5.2': 'İsmin tür özelliklerini belirleme (dil yapısı)',
    'DYS.DO.5.3': 'İsmi niteleyen ve belirten sözleri belirleme (dil yapısı)',
    'DYS.DO.5.4': 'Betimleme işlevli fiilimsileri belirleme (dil yapısı)',
    'DYS.DO.5.5': 'İsmin yerine kullanılan sözleri belirleme (dil yapısı)',
    'DYS.DO.5.6': 'Karşılaştırma, benzerlik ve farklılık ifadelerini belirleme (dil yapısı)',
    'DYS.DO.5.7': 'Amaç ifadelerini belirleme (dil yapısı)',
    'DYS.DO.5.8': 'Tahmin ifadelerini belirleme (dil yapısı)',
    'DYS.KY.5.6': 'Özet ifadelerini kullanma (dil yapısı)',
    'DYS.KY.5.9': 'Cümleyi kendi ifadesiyle yeniden kurma (dil yapısı)',
}
