"""Bilişim kitabına özel ad, renk ve metinler. derle.py ile pdf/kitap.py bu dosyayı okur."""

DERS, ONEK, AD = 'bilisim', 'bil', 'Bilişim Teknolojileri ve Yazılım'
KAYNAK = 'MEB Türkiye Yüzyılı Maarif Modeli, Bilişim Teknolojileri ve Yazılım Dersi 5. sınıf tema sayfaları (tymm.meb.gov.tr)'

# Kapak ve kitap rengi: ana, kapak geçişinin açık ve koyu ucu
ANA, ACIK, KOYU = '#4a3f8f', '#6a5cb8', '#2b2459'
BASLIK_PT = 38
SEVIYE_DK = 30
ZOR_ALT = 'Analiz ve Yorum'
KAPAK_MADDE = ['Her soru programdaki öğrenme çıktısına göre kodlu', '%RESIM% resimli soru: şema, kod, ekran, grafik', 'Sınav tarzında 72 özgün soru']
ASAMA_ACIKLAMA = [
    'Temel kavramları yoklar. Konu özetini okuduktan hemen sonra çözülür.',
    'Öğrendiklerini günlük hayattan örneklerde ve görsellerde kullanırsın.',
    'Şema, kod, grafik ve durum yorumlamayı isteyen sorular.',
    'Birkaç bilgiyi birlikte kullanmayı isteyen en zor aşama.',
]

# Tema no: (renk, açılış sayfası açıklaması, içindeki konular)
TEMA = {
    1: ('#2E5FA8', 'Bilişim araçları, dijital sağlık, dijital vatandaşlık ve dosya düzeni.', ['Bilişim teknolojileri ve etkileri', 'Dijital vatandaşlık', 'Bilgisayar sistemi', 'Dosya ve klasör yönetimi']),
    2: ('#C2456F', 'Görsel, belge ve sunum tasarlama.', ['Görsel düzenleme', 'Görsel için kurgu', 'Kelime işlemci', 'Sunum hazırlama']),
    3: ('#1F8FA6', 'Ağ bileşenleri, bağlanma yöntemleri ve internette doğru bilgi.', ['Ağ bileşenleri', 'LAN, MAN, WAN', 'Kablolu ve kablosuz bağlantı', 'Güvenilir kaynak bulma']),
    4: ('#B8462E', 'Dijital ortamda doğru davranış ve bilgilerimizi koruma.', ['Bilişim etiği ve telif', 'Siber zorbalık', 'Kişisel veri ve parola', 'Bilgi güvenliğinin üç bileşeni']),
    5: ('#7A4FB0', 'Yapay zekânın öğrenmesi, alt dalları ve doğru kullanımı.', ['Kullanım alanları', 'Veriden tahmine', 'Alt dallar', 'Etik ve gizlilik']),
    6: ('#2E8B57', 'Algoritma, akış şeması ve blok tabanlı kodlama.', ['Algoritma ve akış şeması', 'Hata ayıklama', 'Değişken, karar, döngü', 'Blok tabanlı kodlama']),
}

KAZANIM = {
    'BTY.5.1.1': 'Günlük yaşamda kullanılan bilişim teknolojilerini sınıflandırabilme',
    'BTY.5.1.2': 'Bilişim teknolojilerinin birey ve toplum üzerindeki etkilerini özetleyebilme',
    'BTY.5.1.3': 'Dijital vatandaşlık uygulamalarını sınıflandırabilme',
    'BTY.5.1.4': 'Yapay zekâ ile ilgili temel kavramları ve özellikleri sorgulayabilme',
    'BTY.5.1.5': 'Bilgisayar sistemlerini çözümleyebilme',
    'BTY.5.1.6': 'Dosya ve klasör yönetimi ile ilgili temel işlemlerle çalışabilme',
    'BTY.5.2.1': 'Görsel düzenleme programlarından yararlanabilme',
    'BTY.5.2.2': 'Görsel için kurgu oluşturabilme',
    'BTY.5.2.3': 'Görsel dosyası geliştirebilme',
    'BTY.5.2.4': 'Kelime işlemci programlarından yararlanabilme',
    'BTY.5.2.5': 'Kelime işlemci dosyası geliştirebilme',
    'BTY.5.2.6': 'Sunum programlarından yararlanabilme',
    'BTY.5.2.7': 'Sunum dosyası geliştirebilme',
    'BTY.5.3.1': 'Bilgisayar ağları ve bileşenlerini sorgulayabilme',
    'BTY.5.3.2': 'Bilgisayar ağları ve bağlanma yöntemlerini sınıflandırabilme',
    'BTY.5.3.3': 'İnternet ile amacına uygun olarak çalışabilme',
    'BTY.5.4.1': 'Bilişim etiği kural ve ilkelerini yorumlayabilme',
    'BTY.5.4.2': 'Dijital ortamlarda gizlilik ve güvenlik önlemlerini yönetebilme',
    'BTY.5.5.1': 'Yapay zekâ uygulamalarını sınıflandırabilme',
    'BTY.5.5.2': 'Yapay zekâya ilişkin etik ve güvenlik/gizlilik önlemlerini yönetebilme',
    'BTY.5.6.1': 'Problem çözümü için algoritmik düşünebilme',
    'BTY.5.6.2': 'Algoritma oluşturmada test edebilme-hata ayıklayabilme',
    'BTY.5.6.3': 'Yazılım geliştirme sürecinde kullanılan bileşenlerden yararlanabilme',
    'BTY.5.6.4': 'Blok tabanlı ortamda yazılım geliştirme sürecini yönetebilme',
}
