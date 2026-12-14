"""Matematik kitabına özel ad, renk ve metinler. derle.py ile pdf/kitap.py bu dosyayı okur."""

DERS, ONEK, AD = 'matematik', 'mat', 'Matematik'
KAYNAK = 'MEB Türkiye Yüzyılı Maarif Modeli, Ortaokul Matematik Dersi 5. sınıf tema sayfaları (tymm.meb.gov.tr)'

# Kapak ve kitap rengi: ana, kapak geçişinin açık ve koyu ucu
ANA, ACIK, KOYU = '#1f2f6e', '#2f4597', '#131d4a'
BASLIK_PT = 78
SEVIYE_DK = 35
ZOR_ALT = 'Analiz ve Çıkarım'
KAPAK_MADDE = ['Her soru programdaki öğrenme çıktısına göre kodlu', 'Bursluluk sınavı tarzında 84 özgün soru', 'Temalar okuldaki işleniş sırasıyla']
ASAMA_ACIKLAMA = [
    'Kavramları ve temel işlemleri yoklar. Konu özetini okuduktan hemen sonra çözülür.',
    'Öğrendiklerini kısa problemlerde ve günlük yaşam durumlarında kullanırsın.',
    'Birden fazla adım isteyen, tablo ve şekil yorumlatan sorular.',
    'Bursluluk sınavında çıkmış soruların tarzında, en zor aşama.',
]

# Tema no: (renk, açılış sayfası açıklaması, içindeki konular)
TEMA = {
    1: ('#2E5FA8', 'Doğru, açı ve çokgenler; çember ve çemberle üçgen yapma.', ['Temel geometrik çizimler ve inşalar', 'Açılar ve açı ölçme', 'Çokgenler ve çember']),
    2: ('#C2552B', 'Çok basamaklı sayılar ve doğal sayılarla dört işlem problemleri.', ['Sayıları okuma ve yazma', 'Basamak değerleri', 'Dört işlem problemleri']),
    3: ('#2E8B57', 'Dikdörtgenin çevre uzunluğu ve alanı, günlük yaşam problemleri.', ['Dikdörtgenin çevre uzunluğu', 'Dikdörtgenin alanı']),
    4: ('#B8800F', 'Kesirlerin kesir, ondalık ve yüzde gösterimleri ve karşılaştırılması.', ['Kesirlerin farklı gösterimleri', 'Kesirleri karşılaştırma']),
    5: ('#7A4FB0', 'Araştırma sorusu sorma, veri toplama, düzenleme ve yorumlama.', ['Araştırma soruları ve veri toplama', 'Kategorik veri dağılımları']),
    6: ('#1F8FA6', 'Eşitlik, işlem özellikleri, işlem önceliği, örüntüler ve algoritma.', ['Eşitliğin korunumu ve işlem özellikleri', 'İşlem önceliği', 'Örüntüler ve algoritma']),
    7: ('#A83262', 'Olayların olasılığını sözle ve 0 ile 1 arasında tahmin etme.', ['Öznel olasılık']),
}

KAZANIM = {
    'MAT.5.1.1': 'Altı basamaklı sayıları okuma ve yazmayı çok basamaklı sayılara genelleyebilme',
    'MAT.5.1.2': 'Doğal sayılar ve işlemler içeren gerçek yaşam problemlerini çözebilme',
    'MAT.5.1.3': 'Gerçek yaşam durumlarına karşılık gelen kesirleri farklı biçimlerde temsil edebilme',
    'MAT.5.1.4': 'Farklı gösterimlerle ifade edilen kesirlerin karşılaştırılmasına yönelik çıkarım yapabilme',
    'MAT.5.2.1': 'Eşitliğin korunumuna ve işlem özelliklerine yönelik çıkarım yapabilme',
    'MAT.5.2.2': 'Karşılaştığı günlük hayat ya da matematiksel durumlarda işlem önceliğini yorumlayabilme',
    'MAT.5.2.3': 'Sayı ve şekil örüntülerinin kuralına ilişkin muhakeme yapabilme',
    'MAT.5.2.4': 'Temel aritmetik işlem içeren durumlardaki algoritmaları yorumlayabilme',
    'MAT.5.3.1': 'Temel geometrik çizimler için matematiksel araç ve teknolojiden yararlanabilme',
    'MAT.5.3.2': 'Temel geometrik çizimlere dayalı deneyimlerini yansıtabilme',
    'MAT.5.3.3': 'Açıları ölçmek için matematiksel araç ve teknolojiden yararlanabilme',
    'MAT.5.3.4': 'Düzlemde iki veya üç doğrunun birbirine göre durumuna bağlı olarak oluşabilecek açılara dair çıkarım yapabilme',
    'MAT.5.3.5': 'Çokgenleri düzlemde ardışık olarak kesişen doğruların oluşturduğu kapalı şekiller olarak yorumlayabilme',
    'MAT.5.3.6': 'Çokgenlerin özellikleri ile ilgili edindiği deneyimleri yansıtabilme',
    'MAT.5.3.7': 'Matematiksel araç ve teknoloji yardımıyla düzlemde iki noktada kesişen çember çiftinin merkezleri ve kesişim noktalarından biri ile inşa edilen üçgenlerin kenar özelliklerine yönelik çıkarım yapabilme',
    'MAT.5.4.1': 'Kenar uzunlukları doğal sayı olan bir dikdörtgenin çevre uzunluğu verildiğinde kenar uzunluklarını yorumlayabilme',
    'MAT.5.4.2': 'Birim karelerden yola çıkarak dikdörtgenin alanını değerlendirebilme',
    'MAT.5.4.3': 'Kenar uzunlukları doğal sayı olan bir dikdörtgenin alanının ölçüsü verildiğinde çevre uzunluğunu, çevre uzunluğu verildiğinde alanını yorumlayabilme',
    'MAT.5.4.4': 'Dikdörtgenin çevre uzunluğu ve alanı ile ilgili problemleri çözebilme',
    'MAT.5.5.1': 'Kategorik veri ile çalışabilme ve veriye dayalı karar verebilme',
    'MAT.5.5.2': 'Başkaları tarafından oluşturulan kategorik veriye dayalı istatistiksel sonuç veya yorumları tartışabilme',
    'MAT.5.6.1': 'Herhangi bir olayın olasılığının 0 (imkânsız) ile 1 (kesin) arasında (0 ve 1 dâhil) olduğunu (olasılık spektrumu) yorumlayabilme',
    'MAT.5.6.2': 'Olayları az ya da çok olasılıklı şeklinde yapılandırabilme',
}
