// axostudy örnek site — içerik verisi (örnek sorular, günün kelimesi/deyimi)
// Ders sırası: MEB 2026-2027 çerçeve yıllık planı (MUFREDAT.md)

window.DERSLER = [
  {
    id: 'mat', ad: 'Matematik', renk: '#2F6BE0', koyu: '#1D4BB0', ikon: '7×8', dunya: 'Kristal mağara',
    uniteler: [
      { id: 'mat1', ad: 'Temel Çizimler', tema: 'Geometrik Şekiller', sorular: [
        { s: 'Bir ucu sınırlı, diğer ucu sınırsız olan çizgiye ne denir?', c: ['Işın', 'Doğru', 'Doğru parçası', 'Nokta'], a: 'Işın', x: 'Işın bir noktadan başlar ve bir yönde sonsuza kadar gider.' },
        { s: 'Doğru parçası kaç noktayla sınırlıdır?', c: ['2', '1', '0', '3'], a: '2', x: 'Doğru parçasının iki ucu da birer noktayla sınırlıdır.' }
      ]},
      { id: 'mat2', ad: 'Açı Ölçme', tema: 'Geometrik Şekiller', sorular: [
        { s: 'Dik açı kaç derecedir?', c: ['90°', '45°', '180°', '60°'], a: '90°', x: 'Dik açı tam 90 derecedir, kitabın köşesi gibi.' },
        { s: 'Ölçüsü 120° olan açı hangi türdür?', c: ['Geniş açı', 'Dar açı', 'Dik açı', 'Doğru açı'], a: 'Geniş açı', x: '90° ile 180° arasındaki açılar geniş açıdır.' }
      ]},
      { id: 'mat3', ad: 'Çokgenler ve Çember', tema: 'Geometrik Şekiller', sorular: [
        { s: 'Beşgenin kaç kenarı vardır?', c: ['5', '4', '6', '8'], a: '5', x: 'Beşgen 5 kenarlı ve 5 köşeli bir çokgendir.' },
        { s: 'Çemberin merkezini çember üzerindeki bir noktaya birleştiren doğru parçasına ne denir?', c: ['Yarıçap', 'Çap', 'Kiriş', 'Çevre'], a: 'Yarıçap', x: 'Yarıçap merkezden çembere uzanır; çap bunun iki katıdır.' }
      ]},
      { ad: 'Sayılar ve Nicelikler (1)' }, { ad: 'Geometrik Nicelikler' }, { ad: 'Sayılar ve Nicelikler (2)' },
      { ad: 'İstatistiksel Araştırma' }, { ad: 'Cebirsel Düşünme' }, { ad: 'Veriden Olasılığa' }
    ]
  },
  {
    id: 'fen', ad: 'Fen Bilimleri', renk: '#0E9C8A', koyu: '#0A6F62', ikon: 'H₂O', dunya: 'Mercan resifi',
    uniteler: [
      { id: 'fen1', ad: 'Güneş', tema: 'Gökyüzündeki Komşularımız ve Biz', sorular: [
        { s: 'Güneş nedir?', c: ['Bir yıldız', 'Bir gezegen', 'Bir uydu', 'Bir kuyruklu yıldız'], a: 'Bir yıldız', x: 'Güneş, Dünya\'ya en yakın yıldızdır.' },
        { s: 'Güneş kendi ekseni etrafında döner mi?', c: ['Evet, döner', 'Hayır, hareketsizdir', 'Sadece geceleri döner', 'Sadece yazın döner'], a: 'Evet, döner', x: 'Güneş de tıpkı Dünya gibi kendi ekseni etrafında döner.' }
      ]},
      { id: 'fen2', ad: 'Ay', tema: 'Gökyüzündeki Komşularımız ve Biz', sorular: [
        { s: 'Ay ışığını nereden alır?', c: ['Güneş\'ten alıp yansıtır', 'Kendisi üretir', 'Dünya\'dan alır', 'Yıldızlardan alır'], a: 'Güneş\'ten alıp yansıtır', x: 'Ay\'ın kendi ışığı yoktur; Güneş ışığını yansıtır.' },
        { s: 'Ay, Dünya\'nın neyidir?', c: ['Doğal uydusu', 'Gezegeni', 'Yıldızı', 'Galaksisi'], a: 'Doğal uydusu', x: 'Ay, Dünya\'nın etrafında dolanan doğal uydusudur.' }
      ]},
      { id: 'fen3', ad: 'Kuvvet', tema: 'Kuvveti Tanıyalım', sorular: [
        { s: 'Kuvvet hangi aletle ölçülür?', c: ['Dinamometre', 'Termometre', 'Terazi', 'Cetvel'], a: 'Dinamometre', x: 'Dinamometrenin içindeki yay, kuvvet uygulandıkça uzar.' },
        { s: 'Kuvvetin birimi nedir?', c: ['Newton', 'Kilogram', 'Metre', 'Litre'], a: 'Newton', x: 'Kuvvet, Isaac Newton\'un adıyla "newton" (N) birimiyle ölçülür.' }
      ]},
      { ad: 'Canlıların Yapısına Yolculuk' }, { ad: 'Işığın Dünyası' }, { ad: 'Maddenin Doğası' },
      { ad: 'Yaşamımızdaki Elektrik' }, { ad: 'Sürdürülebilir Yaşam' }
    ]
  },
  {
    id: 'tr', ad: 'Türkçe', renk: '#E0457B', koyu: '#A82B59', ikon: 'Aa', dunya: 'Yosun ormanı',
    uniteler: [
      { id: 'tr1', ad: 'Oyun Dünyası', tema: 'Oyun Dünyası', sorular: [
        { s: '"Neşeli" kelimesinin eş anlamlısı hangisidir?', c: ['Şen', 'Üzgün', 'Yorgun', 'Sessiz'], a: 'Şen', x: 'Neşeli ve şen aynı anlama gelir.' },
        { s: '"Kazanmak" kelimesinin zıt anlamlısı hangisidir?', c: ['Kaybetmek', 'Bulmak', 'Almak', 'Oynamak'], a: 'Kaybetmek', x: 'Kazanmanın tersi kaybetmektir.' }
      ]},
      { id: 'tr2', ad: 'Atatürk\'ü Tanımak', tema: 'Atatürk\'ü Tanımak', sorular: [
        { s: 'Atatürk hangi şehirde doğmuştur?', c: ['Selanik', 'İstanbul', 'Ankara', 'İzmir'], a: 'Selanik', x: 'Mustafa Kemal 1881\'de Selanik\'te doğdu.' },
        { s: 'Atatürk\'ün annesinin adı nedir?', c: ['Zübeyde Hanım', 'Makbule Hanım', 'Latife Hanım', 'Emine Hanım'], a: 'Zübeyde Hanım', x: 'Annesi Zübeyde Hanım, babası Ali Rıza Efendi\'dir.' }
      ]},
      { id: 'tr3', ad: 'Duygularımı Tanıyorum', tema: 'Duygularımı Tanıyorum', sorular: [
        { s: '"Yüreği ağzına gelmek" deyimi hangi duyguyu anlatır?', c: ['Korku', 'Sevinç', 'Öfke', 'Merak'], a: 'Korku', x: 'Çok korkmak, heyecanlanmak anlamına gelir.' },
        { s: 'Hangisi bir duygu değildir?', c: ['Masa', 'Sevinç', 'Korku', 'Heyecan'], a: 'Masa', x: 'Masa bir eşyadır; diğerleri duygudur.' }
      ]},
      { ad: 'Geleneklerimiz' }, { ad: 'İletişim ve Sosyal İlişkiler' }, { ad: 'Sağlıklı Yaşıyorum' }
    ]
  },
  {
    id: 'sos', ad: 'Sosyal Bilgiler', renk: '#E07B2F', koyu: '#A8541A', ikon: '1923', dunya: 'Batık şehir',
    uniteler: [
      { id: 'sos1', ad: 'Birlikte Yaşamak', tema: 'Birlikte Yaşamak', sorular: [
        { s: 'Hangisi bir yardımlaşma örneğidir?', c: ['Afetzedeler için kermes düzenlemek', 'Sırayı beklemeden öne geçmek', 'Kitabı yırtmak', 'Arkadaşına gülmek'], a: 'Afetzedeler için kermes düzenlemek', x: 'Yardımlaşma, ihtiyacı olanlara destek olmaktır.' },
        { s: 'Bir kişi aynı anda hem ailesinin hem sınıfının üyesi olabilir mi?', c: ['Evet, birden fazla grupta yer alabilir', 'Hayır, sadece bir grupta olur', 'Sadece büyüyünce olabilir', 'Sadece tatilde olabilir'], a: 'Evet, birden fazla grupta yer alabilir', x: 'Hepimiz aile, sınıf, takım gibi birçok grubun üyesiyiz.' }
      ]},
      { id: 'sos2', ad: 'Evimiz Dünya', tema: 'Evimiz Dünya', sorular: [
        { s: 'Hangisi Türkiye\'nin kara komşularından biridir?', c: ['Gürcistan', 'Mısır', 'İtalya', 'Ukrayna'], a: 'Gürcistan', x: 'Türkiye\'nin 8 kara komşusu var; Gürcistan bunlardan biri.' },
        { s: 'Deprem nasıl bir olaydır?', c: ['Doğal afet', 'Bir hastalık', 'Bir mevsim', 'Bir bayram'], a: 'Doğal afet', x: 'Deprem, doğanın kendisinden kaynaklanan bir afettir.' }
      ]},
      { id: 'sos3', ad: 'Ortak Mirasımız', tema: 'Ortak Mirasımız', sorular: [
        { s: 'Göbeklitepe hangi ilimizdedir?', c: ['Şanlıurfa', 'Konya', 'İzmir', 'Trabzon'], a: 'Şanlıurfa', x: 'Göbeklitepe, Şanlıurfa\'da yaklaşık 12 bin yıllık bir yerleşimdir.' },
        { s: 'Hangisi somut olmayan kültürel mirasımızdır?', c: ['Nasreddin Hoca fıkraları', 'Ayasofya', 'Efes Antik Kenti', 'Göbeklitepe'], a: 'Nasreddin Hoca fıkraları', x: 'Fıkralar dokunulamaz ama kuşaktan kuşağa aktarılır.' }
      ]},
      { ad: 'Yaşayan Demokrasimiz' }, { ad: 'Hayatımızdaki Ekonomi' }, { ad: 'Teknoloji ve Sosyal Bilimler' }
    ]
  },
  {
    id: 'ing', ad: 'İngilizce', renk: '#6A4BE0', koyu: '#4A2FB0', ikon: 'Hi!', dunya: 'Liman',
    uniteler: [
      { id: 'ing1', ad: 'School Life', tema: 'Theme 1', sorular: [
        { s: '"Kütüphane" İngilizcede nedir?', c: ['library', 'kitchen', 'garden', 'gym'], a: 'library', x: 'Library = kütüphane. I read books in the library.' },
        { s: 'Which one is a school club?', c: ['Chess club', 'Bus stop', 'Bedroom', 'Supermarket'], a: 'Chess club', x: 'Chess club = satranç kulübü.' }
      ]},
      { id: 'ing2', ad: 'Classroom Life', tema: 'Theme 2', sorular: [
        { s: '"Silgi" İngilizcede nedir?', c: ['eraser', 'ruler', 'pencil', 'bag'], a: 'eraser', x: 'Eraser = silgi, ruler = cetvel.' },
        { s: 'Which day comes after Monday?', c: ['Tuesday', 'Sunday', 'Friday', 'Thursday'], a: 'Tuesday', x: 'Monday (pazartesi) → Tuesday (salı).' }
      ]},
      { id: 'ing3', ad: 'Personal Life', tema: 'Theme 3', sorular: [
        { s: '"Baş, kafa" İngilizcede nedir?', c: ['head', 'hand', 'foot', 'arm'], a: 'head', x: 'Head = baş, hand = el.' },
        { s: 'I ___ up at 7 o\'clock every morning.', c: ['get', 'gets', 'getting', 'got'], a: 'get', x: '"I" ile geniş zamanda fiil yalın kalır: I get up.' }
      ]},
      { ad: 'Family Life' }, { ad: 'Neighbourhood and City' }, { ad: 'Life in the World' },
      { ad: 'Life in Nature' }, { ad: 'Universe and Future' }
    ]
  }
];

window.KELIMELER = [
  { w: 'library', tr: 'kütüphane', ex: 'I read books in the school library.', exTr: 'Okul kütüphanesinde kitap okurum.', tema: 'School Life' },
  { w: 'timetable', tr: 'ders programı', ex: 'Let\'s look at our timetable.', exTr: 'Haydi ders programımıza bakalım.', tema: 'Classroom Life' },
  { w: 'eraser', tr: 'silgi', ex: 'Can I borrow your eraser?', exTr: 'Silgini ödünç alabilir miyim?', tema: 'Classroom Life' },
  { w: 'hobby', tr: 'hobi', ex: 'My hobby is painting.', exTr: 'Hobim resim yapmak.', tema: 'Family Life' },
  { w: 'neighbour', tr: 'komşu', ex: 'Our neighbour has a cute cat.', exTr: 'Komşumuzun sevimli bir kedisi var.', tema: 'Neighbourhood and City' },
  { w: 'wild', tr: 'vahşi', ex: 'Lions are wild animals.', exTr: 'Aslanlar vahşi hayvanlardır.', tema: 'Life in Nature' },
  { w: 'planet', tr: 'gezegen', ex: 'Earth is our planet.', exTr: 'Dünya bizim gezegenimiz.', tema: 'Universe and Future' }
];

window.DEYIMLER = [
  { d: 'Etekleri zil çalmak', m: 'Çok sevinmek', ex: 'Karne gününde Elif\'in etekleri zil çalıyordu.' },
  { d: 'Dili tutulmak', m: 'Şaşkınlıktan konuşamamak', ex: 'Sürprizi görünce Can\'ın dili tutuldu.' },
  { d: 'Kulak asmamak', m: 'Söyleneni önemsememek', ex: 'Uyarılara kulak asmadı, yağmurda ıslandı.' },
  { d: 'El ele vermek', m: 'Birlikte çalışmak, yardımlaşmak', ex: 'Sınıfça el ele verip bahçeyi temizledik.' },
  { d: 'Göz atmak', m: 'Bir şeye kısaca bakmak', ex: 'Sınavdan önce notlarıma göz attım.' },
  { d: 'Burnu havada olmak', m: 'Kendini beğenmiş olmak', ex: 'Yarışmayı kazanınca burnu havada dolaşmaya başladı.' },
  { d: 'Pire için yorgan yakmak', m: 'Küçük bir sorun yüzünden büyük zarara girmek', ex: 'Bir çizik yüzünden bisikleti atmak, pire için yorgan yakmaktır.' }
];

// Fen laboratuvarı: üniteyi bitir → kavanoz açılır → karıştır → Axi'ye özellik
window.KAVANOZLAR = [
  { id: 'stars', unite: 'fen1', ad: 'Yıldız tozu', ozellik: 'Yıldızlı desen', renk: '#FFD45C', sivi: '#F5C84C', aciklama: 'Güneş bir yıldızdır! Axi\'nin pullarında yıldızlar parlıyor.' },
  { id: 'glow', unite: 'fen2', ad: 'Ay ışığı', ozellik: 'Parlayan solungaç', renk: '#B9F5FF', sivi: '#7FE3F0', aciklama: 'Ay, Güneş ışığını yansıtır. Axi\'nin solungaçları da artık ışıl ışıl.' },
  { id: 'wings', unite: 'fen3', ad: 'Tüy', ozellik: 'Kanatlar', renk: '#E4F4FF', sivi: '#A9D3FF', aciklama: 'Kanatlar havayı iterek kuvvet uygular. Axi artık uçabiliyor!' }
];

window.DOLAP = [
  { id: 'sapka', ad: 'Parti şapkası', fiyat: 15, yer: 'bas' },
  { id: 'tac', ad: 'Taç', fiyat: 40, yer: 'bas' },
  { id: 'gozluk', ad: 'Gözlük', fiyat: 20, yer: 'goz' },
  { id: 'fular', ad: 'Fular', fiyat: 15, yer: 'boyun' }
];
