"""Din Kültürü ve Ahlak Bilgisi kitabına özel ad, renk ve metinler. derle.py ile pdf/kitap.py bu dosyayı okur."""

DERS, ONEK, AD = 'din', 'din', 'Din Kültürü ve Ahlak Bilgisi'
KAPAK_BASLIK = 'DİN KÜLTÜRÜ<br>VE AHLAK<br>BİLGİSİ'
KAYNAK = 'MEB Türkiye Yüzyılı Maarif Modeli, Din Kültürü ve Ahlak Bilgisi Dersi (4-8. sınıf) öğretim programı, 5. sınıf (tymm.meb.gov.tr)'

# Kapak ve kitap rengi: ana, kapak geçişinin açık ve koyu ucu
ANA, ACIK, KOYU = '#0f6b5c', '#16806e', '#08443a'
BASLIK_PT = 50
SEVIYE_DK = 25
ZOR_ALT = 'Yorum ve Uygulama'
KAPAK_MADDE = ['Her soru programdaki öğrenme çıktısına göre kodlu', 'İhlas, Kevser, Kureyş sureleri ve Tahiyyat duası', 'Ortak yazılı sınav tarzında 60 özgün soru']
ASAMA_ACIKLAMA = [
    'Kavramları ve temel bilgileri yoklar. Konu özetini okuduktan hemen sonra çözülür.',
    'Öğrendiklerini günlük hayattan örneklerde ve tablolarda kullanırsın.',
    'Metin, tablo ve olay yorumlamayı isteyen sorular.',
    'Okuldaki ortak yazılı sınavların tarzında, en zor aşama.',
]

# Ünite no: (renk, açılış sayfası açıklaması, içindeki konular)
TEMA = {
    1: ('#2E6FB0', 'Evrendeki düzen, Allah’ın varlığı ve birliği, güzel isimleri ve İhlas suresi.', ['Evrendeki mükemmel düzen', 'Allah’ın varlığı ve birliği', 'Allah’ın güzel isimleri', 'Bir sure öğreniyorum: İhlas']),
    2: ('#1F8A6B', 'Namaz ibadeti, kılınışı, insana kazandırdıkları ve Tahiyyat duası.', ['Allah’ın huzurunda olmak: Namaz', 'Namazın kılınışı', 'Namazın insana kazandırdıkları', 'Bir dua öğreniyorum: Tahiyyat']),
    3: ('#B8800F', 'Kur’an-ı Kerim’in iç düzeni, temel özellikleri, ana konuları ve Kevser suresi.', ['Kur’an-ı Kerim’in iç düzeni', 'Kur’an-ı Kerim’in temel özellikleri', 'Kur’an-ı Kerim’in ana konuları', 'Bir sure öğreniyorum: Kevser']),
    4: ('#B0533A', 'Peygamberlik, peygamber kıssalarından öğütler ve Kureyş suresi.', ['Peygamberlik ve peygamberlerin özellikleri', 'Peygamber kıssalarından öğütler', 'Bir sure öğreniyorum: Kureyş']),
    5: ('#7A4FB0', 'Dinin mimarimize etkisi, caminin bölümleri ve kültürümüzdeki camiler.', ['Dinin mimarimize etkisi', 'Caminin bölümleri', 'Kültürümüzdeki cami örnekleri']),
}

KAZANIM = {
    'DKAB.5.1.1': 'Evrendeki mükemmel düzene ilişkin akıl yürütebilme',
    'DKAB.5.1.2': 'Evrendeki mükemmel düzeni gözlem yoluyla fark edip Allah’ın (cc) varlığı ve birliğini gözleme dayalı tahmin edebilme',
    'DKAB.5.1.3': 'Allah’ın (cc) güzel isimleri hakkında bilgi toplayabilme',
    'DKAB.5.1.4': 'İhlas suresini ve bu surenin anlamını okuyarak yorumlayabilme',
    'DKAB.5.2.1': 'Namaz ibadetini özetleyebilme',
    'DKAB.5.2.2': 'Namazın kılınışını gözlemleyebilme',
    'DKAB.5.2.3': 'Namazın insan hayatına etkileri hakkında düşünebilme',
    'DKAB.5.2.4': 'Tahiyyat duasını ve bu duanın anlamını okuyarak yorumlayabilme',
    'DKAB.5.3.1': 'Kur’an-ı Kerim’in iç düzenini çözümleyebilme',
    'DKAB.5.3.2': 'Kur’an-ı Kerim’in temel özellikleri hakkında bilgi toplayabilme',
    'DKAB.5.3.3': 'Kur’an-ı Kerim’in ana konularını sınıflandırabilme',
    'DKAB.5.3.4': 'Kevser suresini ve bu surenin anlamını okuyarak yorumlayabilme',
    'DKAB.5.4.1': 'Peygamberlik hakkında akıl yürütebilme',
    'DKAB.5.4.2': 'Peygamber kıssalarında verilen öğütleri sentezleyebilme',
    'DKAB.5.4.3': 'Kureyş suresini ve bu surenin anlamını okuyarak yorumlayabilme',
    'DKAB.5.5.1': 'Dinin mimarimize etkisini çözümleyebilme',
    'DKAB.5.5.2': 'Camilerin bölümlerini tanıyabilme',
    'DKAB.5.5.3': 'Kültürümüzde yer alan cami örneklerini karşılaştırabilme',
}
