"""İngilizce kitabına özel ad, renk ve metinler. derle.py ile pdf/kitap.py bu dosyayı okur."""

DERS, ONEK, AD = 'ingilizce', 'eng', 'İngilizce'
KAYNAK = 'MEB Türkiye Yüzyılı Maarif Modeli, İngilizce Dersi (Temel Eğitim) 5. sınıf tema sayfaları (tymm.meb.gov.tr)'

# Kapak ve kitap rengi: ana, kapak geçişinin açık ve koyu ucu
ANA, ACIK, KOYU = '#2f5a96', '#4674b4', '#1c3a66'
BASLIK_PT = 74
SEVIYE_DK = 40
ZOR_ALT = 'Okuma ve Yorum'
KAPAK_MADDE = ['Her soru programdaki öğrenme çıktısına göre kodlu', '%RESIM% resimli soru: resim, tablo, harita, afiş', 'Sınav tarzında 96 özgün soru']
ASAMA_ACIKLAMA = [
    'Temel sözcükleri ve dil yapılarını yoklar. Konu özetini okuduktan hemen sonra çözülür.',
    'Sözcükleri ve yapıları cümle içinde, resim ve tablolarla kullanırsın.',
    'Kısa metin, konuşma ve grafik okuyup anlamayı isteyen sorular.',
    'Metni, tabloyu ve resmi birlikte yorumlamayı isteyen en zor aşama.',
]

# Tema no: (renk, açılış sayfası açıklaması, içindeki konular)
TEMA = {
    1: ('#2E5FA8', 'Okuldaki kişiler, yerler, kurallar, kulüpler ve ülkeler.', ['People and places at school', 'School clubs', 'School rules', 'Countries and national days']),
    2: ('#2E8B57', 'Sınıf dili, dersler, ders programı, günler ve saatler.', ['Classroom rules and objects', 'School subjects', 'Days and timetables', 'Telling the time']),
    3: ('#7A4FB0', 'Dış görünüş, kıyafetler ve günlük işler.', ['Body parts and features', 'Clothes', 'Daily routines', 'How often?']),
    4: ('#C2456F', 'Aile bireylerinin görevleri, hobileri ve şu anda yaptıkları.', ['Family members', 'Tasks at home', 'Hobbies', 'What are they doing now?']),
    5: ('#C2552B', 'Şehirdeki yerler, evler, eşyalar ve karşılaştırma.', ['Places in the city', 'Houses and furniture', 'Comparing things', 'Whose is it?']),
    6: ('#B8800F', 'Yiyecekler, tarifler ve restoranda sipariş.', ['Food types', 'Recipes', 'At the restaurant', 'How many? How much?']),
    7: ('#3B7A3A', 'Hayvanlar, yaşam alanları ve neler yapabildikleri.', ['Types of animals', 'Habitats', 'Can and must', 'The biggest, the fastest']),
    8: ('#1F8FA6', 'Gezegenimiz, tatiller ve gelecek planları.', ['Planet Earth', 'Seasons and climate', 'Holiday places', 'Plans: be going to']),
}

_AD = {1: 'okul hayatı', 2: 'sınıf hayatı', 3: 'kişisel yaşam', 4: 'aile hayatı', 5: 'mahalle ve şehir hayatı', 6: 'dünyada yaşam (yiyecekler)', 7: 'doğada yaşam', 8: 'evren ve gelecek'}
# Programdaki İngilizce çıktıların kısaltılmış Türkçe karşılığı. Testle ölçülebilenler alındı.
KAZANIM = {f'ENG.5.{t}.{k}': m.format(a.capitalize()) for t, a in _AD.items() for k, m in (
    ('V1', '{} temasının hedef sözcüklerini seçip doğru kullanabilme'),
    ('G1', '{} temasının hedef dil yapılarını seçip doğru kullanabilme'),
    ('R3', '{} temasıyla ilgili metinleri dikkatle okuyup anlamlandırabilme'))}
