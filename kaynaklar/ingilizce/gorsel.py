#!/usr/bin/env python3
"""İngilizce sorularındaki resim, grafik, plan ve tabloları üretir → gorsel/*.svg

Kullanım:  python3 kaynaklar/ingilizce/gorsel.py

Bütün çizimler bu dosyada tanımlıdır, dışarıdan resim alınmadı.
Hayvan, yiyecek, kıyafet gibi küçük simgeler emoji karakteridir;
cihazın kendi emoji yazı tipiyle görünür.
"""
import html, math
from pathlib import Path

CIKTI = Path(__file__).resolve().parent / 'gorsel'
KOYU, GRI = '#263238', '#78909c'
MAVI, TURUNCU, YESIL, SARI, MOR, TURKUAZ, PEMBE = '#2E5FA8', '#D9662F', '#2E8B57', '#E0A526', '#7A4FB0', '#1F8FA6', '#C2456F'
RENK = [MAVI, TURUNCU, YESIL, SARI, MOR, TURKUAZ, PEMBE]
G = {}


# ---------- temel parçalar ----------
def T(x, y, s, b=11, r=KOYU, a='middle', w=400, ek=''):
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{b}" fill="{r}" text-anchor="{a}" font-weight="{w}" {ek}>{html.escape(str(s), quote=False)}</text>'


def R(x, y, w, h, r, rx=0, st='none', sw=1):
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" fill="{r}" stroke="{st}" stroke-width="{sw}"/>'


def C(x, y, c, r, st='none', sw=1):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{c}" fill="{r}" stroke="{st}" stroke-width="{sw}"/>'


def E(x, y, a, b, r, st='none', sw=1):
    return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{r}" stroke="{st}" stroke-width="{sw}"/>'


def P(d, r='none', st='none', sw=1, ek=''):
    return f'<path d="{d}" fill="{r}" stroke="{st}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" {ek}/>'


def L(x1, y1, x2, y2, r=GRI, sw=1, ek=''):
    return f'<path d="M{x1:.1f} {y1:.1f}L{x2:.1f} {y2:.1f}" stroke="{r}" stroke-width="{sw}" stroke-linecap="round" fill="none" {ek}/>'


def GR(x, y, s, *ic):
    return f'<g transform="translate({x} {y}) scale({s})">{"".join(ic)}</g>'


def ok(x1, y1, x2, y2, r=KOYU, sw=1.6):
    a = math.atan2(y2 - y1, x2 - x1)
    u = [(x2 - 7 * math.cos(a + d), y2 - 7 * math.sin(a + d)) for d in (.45, -.45)]
    return L(x1, y1, x2, y2, r, sw) + P(f'M{x2:.1f} {y2:.1f}L{u[0][0]:.1f} {u[0][1]:.1f}L{u[1][0]:.1f} {u[1][1]:.1f}Z', r)


def ekle(ad, alt, w, h, *ic):
    assert ad not in G, ad
    G[ad] = (alt, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="\'Segoe UI\', \'Avenir Next\', Arial, sans-serif">{"".join(ic)}</svg>')


def kisi(x, y, renk, s=1, sac='#4e342e', ten='#f2c9a1', sol='asagi', sag='asagi', uzun=False):
    """Ayakları (x, y) noktasında duran sade insan figürü, yaklaşık 64 birim boyunda."""
    kol = {'asagi': 'L{0} -22', 'yukari': 'L{1} -58', 'yan': 'L{2} -38', 'one': 'L{0} -32'}
    def k(yon, d):
        uc = kol[yon].format(d * 13, d * 15, d * 21)
        return P(f'M{d * 7} -40{uc}', st=ten, sw=4.5)
    return GR(x, y, s, P('M-9 -56Q-14 -40 -11 -33H11Q14 -40 9 -56Z', sac) if uzun else '', P('M-4 -18V-1M4 -18V-1', st='#37474f', sw=5), k(sol, -1), k(sag, 1),
              P('M-9 -16V-38Q-9 -44 -3 -44H3Q9 -44 9 -38V-16Z', renk),
              C(0, -53, 8.5, ten), P('M-8.500 -53Q-9 -63 0 -63Q9 -63 8.500 -53Q4 -58 -8.500 -53Z', sac),
              C(-3, -52, .9, KOYU), C(3, -52, .9, KOYU), P('M-2.500 -48.500Q0 -46.500 2.500 -48.500', st=KOYU, sw=.8))


def agac(x, y, s=1, r='#4c9a5b'):
    return GR(x, y, s, R(-2.5, -14, 5, 14, '#795548'), C(0, -24, 13, r), C(-8, -17, 8, r), C(8, -17, 8, r))


def cam(x, y, s=1, r='#2f7d4f'):
    return GR(x, y, s, R(-2, -8, 4, 8, '#795548'), P('M0 -40L11 -22H6L14 -7H-14L-6 -22H-11Z', r))


def ev(x, y, s=1, d='#f5deb3', c='#b5533c'):
    return GR(x, y, s, R(-17, -24, 34, 24, d), P('M-21 -23L0 -41L21 -23Z', c), R(-4, -13, 8, 13, '#6d4c41'), R(-13, -18, 6, 6, '#90caf9'), R(7, -18, 6, 6, '#90caf9'))


def apartman(x, y, kat=5, s=1, r='#b0bec5'):
    p = ''.join(R(-11 + 8 * j, -kat * 11 + 3 + 11 * i, 5, 6, '#fff8c4' if (i + j) % 3 else '#81a9c9') for i in range(kat) for j in range(3))
    return GR(x, y, s, R(-15, -kat * 11 - 3, 30, kat * 11 + 3, r), p)


def fabrika(x, y, s=1, duman=True):
    d = C(-12, -56, 5, '#9e9e9e') + C(-5, -63, 7, '#b0b0b0') + C(6, -69, 8, '#c4c4c4') if duman else ''
    return GR(x, y, s, d, R(-17, -50, 8, 32, '#8d6e63'), P('M-22 0V-22L-6 -30V-22L10 -30V-22L26 -30V0Z', '#a1887f'), *(R(-16 + 13 * i, -13, 8, 7, '#fff59d') for i in range(3)))


def balon(x, y, w, h, satirlar, kuyruk, r='#fff', b=10):
    kx, ky = kuyruk
    ust = ky < y
    kn = f'M{min(max(kx, x + 12), x + w - 20)} {y + 1 if ust else y + h - 1}L{kx} {ky}L{min(max(kx, x + 12), x + w - 20) + 10} {y + 1 if ust else y + h - 1}Z'
    ort = y + h / 2 - (len(satirlar) - 1) * (b + 3) / 2 + b * .35
    return P(kn, r, GRI, 1) + R(x, y, w, h, r, 8, GRI) + P(kn, r) + ''.join(T(x + w / 2, ort + i * (b + 3), s, b) for i, s in enumerate(satirlar))


def baslik(w, s, y=13):
    return T(w / 2, y, s, 11.5, KOYU, w=700)


# ---------- grafikler ----------
def sutun(ad, alt, bas, veri, ust, adim, birim='', w=290, h=165, renkler=None, b=9.5):
    x0, y0, yk = 34, h - 24, h - 58
    ic = [baslik(w, bas)] + ([T(6, 28, birim, 8.5, GRI, 'start')] if birim else [])
    for v in range(0, ust + 1, adim):
        y = y0 - yk * v / ust
        ic += [L(x0, y, w - 6, y, '#cfd8dc', .7), T(x0 - 4, y + 3, f'{v:,}'.replace(',', ' '), 8.5, GRI, 'end')]
    g = (w - 10 - x0) / len(veri)
    for i, (k, v) in enumerate(veri):
        bh, x = yk * v / ust, x0 + g * i + g * .22
        ic += [R(x, y0 - bh, g * .56, bh, (renkler or RENK)[i % len(renkler or RENK)], 1.5)]
        ic += [T(x + g * .28, y0 + 11 + 10 * j, s, b) for j, s in enumerate(k.split('\n'))]
    ekle(ad, alt, w, h, *ic, L(x0, y0, w - 6, y0, KOYU, 1.2))


def cizgi(ad, alt, bas, veri, ust, adim, birim='', w=290, h=155, r=MAVI):
    x0, y0, yk = 36, h - 20, h - 54
    ic = [baslik(w, bas), T(6, 28, birim, 8.5, GRI, 'start')]
    for v in range(0, ust + 1, adim):
        y = y0 - yk * v / ust
        ic += [L(x0, y, w - 6, y, '#cfd8dc', .7), T(x0 - 4, y + 3, f'{v:,}'.replace(',', ' '), 8.5, GRI, 'end')]
    g = (w - 14 - x0) / len(veri)
    n = [(x0 + g * (i + .5), y0 - yk * v / ust) for i, (_, v) in enumerate(veri)]
    ic.append(P('M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in n), st=r, sw=2.4))
    ic += [C(x, y, 3.4, r, '#fff', 1) + T(x, y0 + 12, k, 9.5) for (x, y), (k, _) in zip(n, veri)]
    ekle(ad, alt, w, h, *ic, L(x0, y0, w - 6, y0, KOYU, 1.2))


def pasta(ad, alt, bas, veri, w=280, h=140, yuzde=True):
    top, aci, cx, cy, c = sum(v for _, v in veri), -90, 70, 80, 54
    ic = [baslik(w, bas)]
    for i, (k, v) in enumerate(veri):
        son = aci + 360 * v / top
        p = [(cx + c * math.cos(math.radians(a)), cy + c * math.sin(math.radians(a))) for a in (aci, son)]
        ic.append(P(f'M{cx} {cy}L{p[0][0]:.1f} {p[0][1]:.1f}A{c} {c} 0 {int(son - aci > 180)} 1 {p[1][0]:.1f} {p[1][1]:.1f}Z', RENK[i], '#fff', 1.5))
        o = math.radians((aci + son) / 2)
        if yuzde:
            ic.append(T(cx + c * .64 * math.cos(o), cy + c * .64 * math.sin(o) + 3.5, f'%{v}', 9.5, '#fff', w=700))
        ic += [R(145, 36 + i * 18, 10, 10, RENK[i], 2), T(161, 45 + i * 18, k, 10.5, a='start')]
        aci = son
    ekle(ad, alt, w, h, *ic)


# ---------- simgeler ----------
def em(x, y, ch, b=30):
    """(x, y) merkezli emoji."""
    return f'<text x="{x:.1f}" y="{y + b * .35:.1f}" font-size="{b}" text-anchor="middle" font-family="\'Segoe UI Emoji\', \'Apple Color Emoji\', \'Noto Color Emoji\', sans-serif">{ch}</text>'


def ikonlar(zemin, liste):
    for s in liste.strip().split('\n'):
        ad, ch, alt = s.split('|')
        ekle('ik-' + ad, alt, 100, 80, R(0, 0, 100, 80, zemin, 6), em(50, 40, ch, 50))


def saat(ad, s, d, alt='Duvar saati'):
    a, b = math.radians(30 * (s % 12 + d / 60) - 90), math.radians(6 * d - 90)
    ekle(ad, alt, 100, 100, C(50, 50, 47, '#fff', MAVI, 4), *(T(50 + 37 * math.cos(math.radians(30 * i - 90)), 54 + 37 * math.sin(math.radians(30 * i - 90)), i, 11, w=700) for i in range(1, 13)),
         L(50, 50, 50 + 20 * math.cos(a), 50 + 20 * math.sin(a), KOYU, 4.5), L(50, 50, 50 + 30 * math.cos(b), 50 + 30 * math.sin(b), TURUNCU, 2.8), C(50, 50, 3.5, KOYU))


def yasak(ad, alt, ch):
    ekle(ad, alt, 100, 100, C(50, 50, 45, '#fff', '#d32f2f', 7), em(50, 50, ch, 44), L(19, 19, 81, 81, '#d32f2f', 7))


def cizelge(ad, alt, bas, satir, gen, r=MAVI, b=9.5, sy=18, ilk=True):
    """Basit çizelge resmi; ilk satır başlıktır."""
    w, ust = sum(gen) + 2, 20 if bas else 1
    ic = [baslik(w, bas)] if bas else []
    for i, s in enumerate(satir):
        x = 1
        for j, (g, v) in enumerate(zip(gen, s)):
            ic.append(R(x, ust + i * sy, g, sy, r if i == 0 else '#eef3fa' if j == 0 and ilk else '#fff', st='#b0bec5', sw=.7))
            im = v in ('✓', '✗')
            if v and ord(v[0]) > 0x2600 and not im:
                ic.append(em(x + g / 2, ust + i * sy + sy / 2, v, sy * .72))
            else:
                ic.append(T(x + g / 2, ust + i * sy + sy / 2 + b * .35, v, b, '#fff' if i == 0 else YESIL if v == '✓' else '#d32f2f' if v == '✗' else KOYU, w=700 if i == 0 or im or (j == 0 and ilk) else 400))
            x += g
    ekle(ad, alt, w, ust + len(satir) * sy + 1, *ic)


def afis(ad, alt, bas, satirlar, r=TURUNCU, zemin='#fff8ec', ch='', w=230, b=10.5):
    h = 40 + (34 if ch else 0) + 16 * len(satirlar)
    ekle(ad, alt, w, h, R(2, 2, w - 4, h - 4, zemin, 8, r, 2.5), T(w / 2, 23, bas, 13.5, r, w=800), em(w / 2, 45, ch, 24) if ch else '',
         *(T(w / 2, (76 if ch else 42) + 16 * i, s, b) for i, s in enumerate(satirlar)))


# ---------- tek simgeli kartlar ----------
ikonlar('#eef3fa', """chess|♟️|satranç taşı
music|🎵|nota
art|🎨|boya paleti
science|🔬|mikroskop
film|🎬|film klaketi
tech|💻|bilgisayar
env|🌱|fidan
bin|🗑️|çöp kutusu
books|📚|kitaplar
ruler|📏|cetvel
pencil|✏️|kurşun kalem
bag|🎒|okul çantası""")
ikonlar('#f6effa', """trousers|👖|pantolon
dress|👗|elbise
cap|🧢|kep
gloves|🧤|eldiven
scarf|🧣|atkı
socks|🧦|çorap
sunglasses|🕶️|güneş gözlüğü
coat|🧥|palto
tshirt|👕|tişört
ring|💍|yüzük
umbrella|☂️|şemsiye
watch|⌚|kol saati
eye|👁️|göz
nose|👃|burun
hand|✋|el
ear|👂|kulak""")
ikonlar('#eef8f1', """camping|⛺|çadır
fishing|🎣|olta ve balık
cycling|🚴|bisiklet süren kişi
swimming|🏊|yüzen kişi
guitar|🎸|gitar
piano|🎹|piyano tuşları
camera|📷|fotoğraf makinesi
game|🎲|zar
dancing|💃|dans eden kadın
golf|⛳|golf sahası
scooter|🛴|scooter""")
ikonlar('#fdf3ea', """bed|🛏️|yatak
sofa|🛋️|kanepe
spoon|🥄|kaşık
knife|🔪|bıçak
lamp|💡|ampul
bath|🛁|küvet
castle|🏰|kale
mosque|🕌|cami
museum|🏛️|sütunlu tarihî bina
tower|🗼|kule
bike|🚲|bisiklet""")
ikonlar('#fffbe8', """bread|🍞|ekmek
butter|🧈|tereyağı
lemon|🍋|limon
soup|🍲|çorba
cheese|🧀|peynir
egg|🥚|yumurta
meat|🥩|et
pasta|🍝|makarna
salt|🧂|tuzluk
nuts|🥜|yer fıstığı
biscuit|🍪|kurabiye
garlic|🧄|sarımsak
milk|🥛|süt
fish|🐟|balık""")
ikonlar('#eaf6ee', """bear|🐻|ayı
lion|🦁|aslan
tiger|🐅|kaplan
wolf|🐺|kurt
giraffe|🦒|zürafa
monkey|🐒|maymun
elephant|🐘|fil
zebra|🦓|zebra
penguin|🐧|penguen
parrot|🦜|papağan
snake|🐍|yılan
whale|🐋|balina
eagle|🦅|kartal
shark|🦈|köpek balığı
seal|🦭|fok
butterfly|🦋|kelebek
turtle|🐢|kaplumbağa""")
ikonlar('#e6f3fb', """island|🏝️|ada
desert|🏜️|çöl
mountain|🏔️|karlı dağ
beach|🏖️|kumsal
bridge|🌉|köprü
shell|🐚|deniz kabuğu
suitcase|🧳|bavul
plane|✈️|uçak
ship|🚢|gemi
train|🚆|tren
bus|🚌|otobüs""")

# Bu ikisi PDF'te emoji olarak çerçeveli basıldığı için elle çizildi.
def makas(x, y, s=1):
    b = ''.join(f'<g transform="rotate({a})">' + P('M-4 6L-3 -27Q0 -31 3 -27L4 6Z', '#b0bec5', '#78909c', 1) + E(0, 18, 8.5, 11, 'none', r, 6) + '</g>' for a, r in ((28, TURUNCU), (-28, '#c84f1c')))
    return GR(x, y, s, b, C(0, 2, 2.4, '#546e7a'))


def timsah(x, y, s=1):
    y1, y2 = '#4c9a5b', '#2f7d4f'
    return GR(x, y, s, P('M-44 2Q-30 -16 -8 -12Q6 -10 14 -10Q20 -18 26 -10L44 -4Q48 0 44 4H14V8H-10Q-30 14 -44 2Z', y1), P('M14 4H42Q40 12 14 11Z', y2), *(P(f'M{a} {b}l4 -7l4 6Z', y2) for a, b in ((-32, -8), (-23, -11), (-14, -11), (-5, -11), (4, -10))),
              *(P(f'M{a} 4l2.500 5l2.500 -5Z', '#fff') for a in (19, 26, 33)), *(R(a, 6, 7, 13, y2, 3) for a in (-24, 2)), C(23, -10, 3.4, '#fff'), C(24, -10, 1.6, KOYU), C(42, -2, 1, KOYU))


ekle('ik-scissors', 'makas', 100, 80, R(0, 0, 100, 80, '#eef3fa', 6), makas(50, 38))
ekle('ik-crocodile', 'timsah', 100, 80, R(0, 0, 100, 80, '#eaf6ee', 6), timsah(50, 42))

# ---------- 1. tema ----------
for a, alt, ch in (('run', 'Koşmak yasaktır levhası', '🏃'), ('phone', 'Telefon yasaktır levhası', '📱'), ('eat', 'Yiyecek yasaktır levhası', '🍔'), ('ball', 'Top oynamak yasaktır levhası', '⚽')):
    yasak('no-' + a, alt, ch)
cizelge('school-plan', 'Okulun kat planı', 'GREEN SCHOOL', [['Floor', 'Left', 'Middle', 'Right'], ['2nd', 'library', 'science lab', 'art room'], ['1st', 'Class 5-A', 'conference hall', 'Class 5-B'], ['Ground', 'canteen', 'main gate', 'gym']], [46, 70, 88, 74], YESIL, 9.5, 22)
cizelge('clubs', 'Okul kulüplerinin günleri ve yerleri', 'SCHOOL CLUBS', [['Club', 'Day', 'Place'], ['Chess', 'Monday', 'library'], ['Drama', 'Tuesday', 'conference hall'], ['Music', 'Wednesday', 'music room'], ['Science', 'Thursday', 'science lab'], ['Folk dance', 'Friday', 'gym']], [80, 80, 100], MOR)
sutun('clubs-chart', 'Kulüplerdeki öğrenci sayıları: satranç 12, müzik 18, drama 9, resim 15', 'Students in the Clubs', [('Chess', 12), ('Music', 18), ('Drama', 9), ('Art', 15)], 20, 5, 'students')


def bayrak(ad, alt, *ic):
    ekle('flag-' + ad, alt, 110, 74, *ic, R(.5, .5, 109, 73, 'none', st='#90a4ae'))


bayrak('tr', 'Kırmızı zeminde beyaz ay ve yıldızlı bayrak', R(0, 0, 110, 74, '#e30a17'), C(40, 37, 18, '#fff'), C(44.5, 37, 14.5, '#e30a17'), P('M57 37L74 31.500L63.500 46V28L74 42.500Z', '#fff'))
bayrak('jp', 'Beyaz zeminde kırmızı daireli bayrak', R(0, 0, 110, 74, '#fff'), C(55, 37, 21, '#bc002d'))
bayrak('it', 'Yeşil, beyaz, kırmızı dikey şeritli bayrak', R(0, 0, 37, 74, '#009246'), R(37, 0, 36, 74, '#fff'), R(73, 0, 37, 74, '#ce2b37'))
bayrak('fr', 'Mavi, beyaz, kırmızı dikey şeritli bayrak', R(0, 0, 37, 74, '#0055a4'), R(37, 0, 36, 74, '#fff'), R(73, 0, 37, 74, '#ef4135'))
cizelge('kids', 'Dört çocuğun ülkesi ve sevdiği etkinlik', 'NEW FRIENDS', [['Name', 'Country', 'Likes'], ['Yuki', 'Japan', 'drawing'], ['Marco', 'Italy', 'playing chess'], ['Aylin', 'Azerbaijan', 'dancing'], ['Lucas', 'Brazil', 'playing football']], [66, 84, 108], TURKUAZ)
for a, ay, gun, alt in (('apr', 'APRIL', 23, '23 Nisan takvim yaprağı'),):
    ekle('cal-' + a, alt, 100, 100, R(4, 8, 92, 88, '#fff', 8, GRI, 1.5), P('M4 32V16Q4 8 12 8H88Q96 8 96 16V32Z', '#d32f2f'), T(50, 25, ay, 12, '#fff', w=700), T(50, 78, gun, 42, w=800), R(26, 2, 5, 13, KOYU, 2), R(69, 2, 5, 13, KOYU, 2))

# ---------- 2. tema ----------
for a, s, d in (('0700', 7, 0), ('0830', 8, 30), ('0915', 9, 15), ('1045', 10, 45), ('1220', 12, 20), ('0350', 3, 50), ('0205', 2, 5), ('0630', 6, 30)):
    saat('clock-' + a, s, d)
cizelge('timetable', '5-C sınıfının haftalık ders programı', 'CLASS 5-C TIMETABLE', [['', '09:00', '10:00', '11:00', '13:00'], ['Mon', 'Maths', 'English', 'Science', 'Music'], ['Tue', 'Turkish', 'Maths', 'P.E.', 'P.E.'], ['Wed', 'Science', 'Turkish', 'English', 'Art'], ['Thu', 'Social S.', 'Maths', 'Turkish', 'IT'], ['Fri', 'English', 'Science', 'Drama', 'Art']], [38, 62, 62, 62, 62], MAVI, 10)
ekle('desk', 'Sıranın üstünde iki kitap, üç kalem, bir makas ve bir cetvel', 270, 90, R(0, 0, 270, 90, '#fff8ec', 5), *(em(x, 40, c, 32) for x, c in ((28, '📕'), (62, '📕'), (102, '✏️'), (132, '✏️'), (162, '✏️'), (242, '📏'))), makas(202, 40, .62), R(6, 62, 258, 9, '#8d6e63', 3), R(18, 71, 7, 18, '#8d6e63'), R(245, 71, 7, 18, '#8d6e63'))
ekle('classroom', 'Sınıf: tahta, saat, kitaplık, iki sıra ve çöp kutusu', 280, 140, R(0, 0, 280, 140, '#fdf6e3', 5), R(0, 112, 280, 28, '#d7ccc8'), R(80, 14, 120, 54, '#2e6b4f', 3, '#8d6e63', 4), T(140, 45, 'Welcome to 5-C', 12, '#fff', w=700), C(228, 30, 14, '#fff', KOYU, 2), L(228, 30, 228, 40, TURUNCU, 2), L(228, 30, 221.5, 33.5, KOYU, 2.6),
     R(8, 44, 52, 74, '#a1887f', 2), *(R(12, 48 + 23 * i, 44, 19, '#efebe9') + ''.join(R(14 + 7 * j, 51 + 23 * i, 5.5, 16, RENK[(i + j) % 6]) for j in range(5)) for i in range(3)), *(R(x, 96, 58, 6, '#8d6e63') + R(x + 5, 102, 4, 24, '#6d4c41') + R(x + 49, 102, 4, 24, '#6d4c41') for x in (84, 160)), em(256, 110, '🗑️', 26), em(112, 88, '📕', 15), em(188, 88, '🎒', 18))
sutun('subjects', 'En sevilen dersler: Maths 8, Art 14, P.E. 20, Music 10', 'Our Favourite Subjects', [('Maths', 8), ('Art', 14), ('P.E.', 20), ('Music', 10)], 20, 5, 'students')
ekle('lockers', 'Üstünde numara ve ad yazan dört okul dolabı', 260, 100, *(R(5 + 64 * i, 4, 58, 92, r, 4, KOYU, 1.2) + R(14 + 64 * i, 14, 40, 24, '#fff', 3) + T(34 + 64 * i, 32, n, 16, w=800) + T(34 + 64 * i, 62, a, 11.5, '#fff', w=700) + C(54 + 64 * i, 78, 3, '#fff') for i, (n, a, r) in enumerate(((58, 'Ece', MAVI), (67, 'Can', YESIL), (76, 'Lily', TURUNCU), (85, 'Tom', MOR)))))
afis('rules', 'Sınıf kuralları afişi', 'CLASSROOM RULES', ['1. Raise your hand.', '2. Listen to your teacher.', '3. Tidy up your desk.', "4. Don't shout."], MAVI, '#eef3fa')


# ---------- 3. tema ----------
def yuz(x, y, sac, tur, ad, gozluk=False, sapka=False):
    """tur: kivircik/duz ve uzun/kisa"""
    ten, ic = '#f6d2ae', []
    if 'uzun' in tur:
        ic.append(''.join(C(x + d * 25, y - 8 + 11 * i, 9, sac) for d in (-1, 1) for i in range(5)) if 'kivircik' in tur else P(f'M{x - 29} {y - 8}Q{x} {y - 48} {x + 29} {y - 8}V{y + 44}H{x - 29}Z', sac))
    ic.append(C(x, y, 24, ten))
    ic.append(''.join(C(x + 24 * math.cos(math.radians(a)), y - 4 + 22 * math.sin(math.radians(a)), 9, sac) for a in range(190, 360, 22)) if 'kivircik' in tur else P(f'M{x - 26} {y}Q{x - 28} {y - 30} {x} {y - 30}Q{x + 28} {y - 30} {x + 26} {y}Q{x + 16} {y - 15} {x - 6} {y - 15}Q{x - 20} {y - 13} {x - 26} {y}Z', sac))
    ic += [C(x - 9, y, 2.6, KOYU), C(x + 9, y, 2.6, KOYU), P(f'M{x - 8} {y + 11}Q{x} {y + 18} {x + 8} {y + 11}', st='#b5533c', sw=2), T(x, y + 62, ad, 12, w=700)]
    if gozluk:
        ic.append(C(x - 9, y, 7, 'none', KOYU, 1.8) + C(x + 9, y, 7, 'none', KOYU, 1.8) + L(x - 2, y, x + 2, y, KOYU, 1.8))
    if sapka:
        ic.append(P(f'M{x - 25} {y - 14}Q{x - 24} {y - 38} {x} {y - 38}Q{x + 24} {y - 38} {x + 25} {y - 14}Z', '#d32f2f') + R(x - 30, y - 18, 60, 6, '#b71c1c', 3))
    return ''.join(ic)


ekle('four-kids', 'Saçları ve aksesuarları farklı dört çocuk: Mia, Tom, Ada, Ben', 290, 118, R(0, 0, 290, 118, '#f6effa', 5), yuz(40, 46, '#6d4c41', 'kivircik uzun', 'Mia', True), yuz(110, 46, '#e6b422', 'duz kisa', 'Tom'), yuz(180, 46, '#212121', 'duz uzun', 'Ada'), yuz(250, 46, '#c0542a', 'kivircik kisa', 'Ben'))
ekle('two-kids', 'Kırmızı şapkalı Leo ve gözlüklü Sam', 180, 118, R(0, 0, 180, 118, '#f6effa', 5), yuz(48, 46, '#6d4c41', 'duz kisa', 'Leo', sapka=True), yuz(130, 46, '#212121', 'duz kisa', 'Sam', True))
ekle('routine', "Leo'nun günlük programı", 290, 84, *(R(1 + 58 * i, 1, 54, 82, '#f6effa', 5, MOR, 1) + T(28 + 58 * i, 17, s, 11, w=700) + em(28 + 58 * i, 48, c, 30) for i, (s, c) in enumerate((('07:00', '⏰'), ('07:30', '🍳'), ('08:30', '🏫'), ('16:00', '⚽'), ('21:30', '🛏️')))))
cizelge('freq', "Ela'nın beş günlük etkinlik çizelgesi", "ELA'S WEEK", [['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'], ['read a book', '✓', '✓', '✓', '✓', '✓'], ['play video games', '✗', '✗', '✓', '✗', '✗'], ['draw a picture', '✓', '✗', '✓', '✗', '✓'], ['watch TV', '✗', '✗', '✗', '✗', '✗']], [98, 37, 37, 37, 37, 37], MOR)
ekle('shop', 'Kıyafet mağazası: tişört 200, kot pantolon 450, şapka 150, spor ayakkabı 900 lira', 280, 92, R(0, 0, 280, 92, '#f6effa', 5), *(em(36 + 69 * i, 36, c, 40) + R(10 + 69 * i, 66, 52, 18, '#fff8c4', 4, SARI) + T(36 + 69 * i, 79, f, 11, w=700) for i, (c, f) in enumerate((('👕', '200 ₺'), ('👖', '450 ₺'), ('👒', '150 ₺'), ('👟', '900 ₺')))))
ekle('rainy', 'Yağmurlu hava', 150, 90, R(0, 0, 150, 90, '#cfd8dc', 5), em(75, 46, '🌧️', 62))
ekle('snowy', 'Karlı hava ve kardan adam', 150, 90, R(0, 0, 150, 90, '#e3f2fd', 5), em(45, 34, '🌨️', 44), em(106, 52, '⛄', 46))
ekle('sunny', 'Güneşli hava', 150, 90, R(0, 0, 150, 90, '#bbdefb', 5), em(75, 44, '☀️', 58))


# ---------- 4. tema ----------
def kutu(x, y, s, r, g=64):
    return R(x - g / 2, y - 11, g, 22, r, 5) + T(x, y + 4, s, 10.5, '#fff', w=700)


ekle('family-tree', 'Soy ağacı: Ahmet ve Nermin; çocukları Selim ve Elif; Selim ile Zeynep’in çocukları Mert ve Defne', 290, 138, R(0, 0, 290, 138, '#eef8f1', 5), L(95, 20, 165, 20, GRI, 1.5), P('M130 20V45H112V62M130 45H218V62', st=GRI, sw=1.5), L(48, 70, 84, 70, GRI, 1.5), P('M76 70V94H48V112M76 94H124V112', st=GRI, sw=1.5), kutu(90, 20, 'Ahmet', MAVI), kutu(170, 20, 'Nermin', PEMBE), kutu(38, 70, 'Zeynep', PEMBE), kutu(114, 70, 'Selim', MAVI), kutu(218, 70, 'Elif', PEMBE), kutu(48, 118, 'Mert', MAVI), kutu(124, 118, 'Defne', PEMBE))
ekle('busy-home', 'Evde dört kişi: Dad yemek pişiriyor, Mum gitar çalıyor, Tom diş fırçalıyor, Sue kitap okuyor', 290, 88, *(R(1 + 73 * i, 1, 69, 86, '#eef8f1', 5, YESIL, 1) + em(20 + 73 * i, 34, k, 30) + em(50 + 73 * i, 42, c, 26) + T(35 + 73 * i, 78, a, 11, w=700) for i, (a, k, c) in enumerate((('Dad', '👨', '🍳'), ('Mum', '👩', '🎸'), ('Tom', '👦', '🪥'), ('Sue', '👧', '📖')))))
ekle('park-scene', 'Parkta Can bisiklet sürüyor, Lily resim yapıyor, Mr Brown balık tutuyor, Grandpa uyuyor', 290, 112, R(0, 0, 290, 112, '#a5d6a7', 5), R(0, 0, 290, 34, '#e3f2fd', 5), agac(20, 46, 1.1), agac(272, 46, 1.1), E(170, 74, 34, 15, '#4fa3d1'), *(em(x, y, c, b) for x, y, c, b in ((46, 72, '🚴', 36), (96, 66, '👧', 26), (120, 74, '🎨', 20), (168, 58, '🎣', 34), (238, 70, '😴', 30))), *(T(x, 106, s, 10.5, w=700) for x, s in ((46, 'Can'), (106, 'Lily'), (172, 'Mr Brown'), (240, 'Grandpa'))))
cizelge('usually-today', 'Aile bireylerinin her zamanki ve bugünkü etkinlikleri', 'THE KAYA FAMILY', [['', 'Usually', 'Today'], ['Mum', '🚗', '🚲'], ['Dad', '🍳', '📖'], ['Eda', '🎹', '🏊']], [60, 80, 80], YESIL, 10.5, 27)
cizelge('chores', 'Aile bireylerinin cumartesi görevleri', 'SATURDAY TASKS', [['Who', 'Task', 'Time'], ['Mum', 'wash the car', '10:00'], ['Dad', 'cook lunch', '12:00'], ['Ali', 'feed the cat', '09:00'], ['Lale', 'tidy up the room', '11:00']], [60, 120, 60], YESIL, 10)
sutun('hobbies', 'Hobiler: bisiklet 10, yüzme 14, kamp 6, balık tutma 4', 'Favourite Family Hobbies', [('cycling', 10), ('swimming', 14), ('camping', 6), ('fishing', 4)], 16, 4, 'families')

# ---------- 5. tema ----------
ekle('city-map', 'Şehir planı: üst sırada museum, library, park; alt sırada gym, bakery, art gallery; ortada Rose Street', 285, 150, R(0, 0, 285, 150, '#eef1ea', 5), R(0, 64, 285, 24, '#b0bec5'), P('M6 76H105M180 76H280', st='#fff', sw=1.5, ek='stroke-dasharray="9 7"'), T(142, 79, 'ROSE STREET', 8.5, KOYU, w=700), *(R(8 + 92 * i, y, 84, 52, r, 5) + em(50 + 92 * i, y + 20, c, 25) + T(50 + 92 * i, y + 46, a, 10.5, w=700) for y, sat in ((6, (('museum', '🏛️', '#ffe0b2'), ('library', '📚', '#d7ccc8'), ('park', '🌳', '#c8e6c9'))), (94, (('gym', '🏋️', '#bbdefb'), ('bakery', '🥖', '#fff3c4'), ('art gallery', '🖼️', '#e1bee7')))) for i, (a, c, r) in enumerate(sat)))
ekle('house', 'Evin kesiti: üst katta yatak odası ve banyo, zemin katta mutfak ve oturma odası, sağda bahçe', 280, 165, R(0, 0, 280, 165, '#e3f2fd', 5), R(0, 148, 280, 17, '#a5d6a7'), P('M14 46L104 6L194 46Z', '#b5533c'), *(R(x, y, 78, 50, r, 0, '#8d6e63', 2.5) + em(x + 39, y + 21, c, 25) + T(x + 39, y + 44, a, 9.5, w=700) for x, y, a, c, r in ((26, 47, 'bedroom', '🛏️', '#fff'), (104, 47, 'bathroom', '🛁', '#e0f7fa'), (26, 98, 'kitchen', '🍳', '#fff8e1'), (104, 98, 'sitting room', '🛋️', '#fbe9e7'))), agac(232, 148, 1.5), T(232, 161, 'garden', 10, w=700))
cizelge('two-homes', 'İki evin özellikleri', '', [['', 'City flat', 'Village house'], ['rooms', '3', '6'], ['age', '5 years', '60 years'], ['price', '9 000 ₺', '5 000 ₺'], ['garden', '✗', '✓']], [60, 92, 92], TURUNCU, 10.5, 20)
sutun('towers', 'Kulelerin yükseklikleri: Clock Tower 30, Old Tower 60, City Tower 90, Sky Tower 150 metre', 'Towers in the City', [('Clock', 30), ('Old', 60), ('City', 90), ('Sky', 150)], 150, 30, 'metres')
ekle('owners', 'Anna bisikletin, Tom gitarın, Ece fotoğraf makinesinin, Can topun sahibi', 280, 92, *(R(1 + 70 * i, 1, 66, 90, '#fdf3ea', 5, TURUNCU, 1) + em(34 + 70 * i, 34, c, 38) + T(34 + 70 * i, 80, a, 12, w=700) for i, (a, c) in enumerate((('Anna', '🚲'), ('Tom', '🎸'), ('Ece', '📷'), ('Can', '⚽')))))
afis('fair', 'Sokak şenliği afişi', 'STREET FAIR', ['Saturday · 10:00 – 18:00', 'Old Square, next to the castle', 'local food, music, handmade bags', 'Entrance: free'], TURUNCU, '#fff8ec', '🎪')
ekle('fridge', 'Buzdolabı', 100, 80, R(0, 0, 100, 80, '#fdf3ea', 6), R(32, 5, 36, 70, '#eceff1', 4, GRI, 1.5), L(32, 30, 68, 30, GRI, 1.5), R(37, 14, 3, 11, GRI, 1), R(37, 36, 3, 18, GRI, 1))
ekle('wardrobe', 'Elbise dolabı', 100, 80, R(0, 0, 100, 80, '#fdf3ea', 6), R(24, 6, 52, 66, '#a1745a', 2, '#6d4c41', 1.5), L(50, 6, 50, 72, '#6d4c41', 1.5), C(46, 40, 2, SARI), C(54, 40, 2, SARI), R(28, 72, 5, 4, '#6d4c41'), R(67, 72, 5, 4, '#6d4c41'))
ekle('sofas', 'Küçük sandalye 800 lira, büyük kanepe 6 000 lira', 210, 92, R(0, 0, 210, 92, '#fdf3ea', 5), em(52, 42, '🪑', 38), em(150, 36, '🛋️', 60), T(52, 82, 'chair · 800 ₺', 10.5, w=700), T(150, 82, 'sofa · 6 000 ₺', 10.5, w=700))

# ---------- 6. tema ----------
MENU = [('STARTERS', [('lentil soup', 90), ('salad', 80)]), ('MAIN DISHES', [('pasta', 160), ('fish', 240), ('meatballs', 220)]), ('DESSERTS', [('rice pudding', 100), ('lemon tart', 120)]), ('DRINKS', [('water', 20), ('ayran', 40), ('orange juice', 60)])]


def menu():
    ic, y = [R(1, 1, 208, 234, '#fffbe8', 6, SARI, 2), T(105, 20, 'GREEN GARDEN RESTAURANT', 10.5, '#8a5a00', w=800)], 36
    for bas, liste in MENU:
        ic.append(T(14, y, bas, 9.5, TURUNCU, 'start', 800))
        y += 14
        for a, f in liste:
            ic += [T(22, y, a, 10.5, a='start'), T(196, y, f'{f} ₺', 10.5, a='end', w=700)]
            y += 14
        y += 3
    ekle('menu', 'Restoran menüsü: yemekler ve fiyatları', 210, 236, *ic)


menu()
afis('recipe', 'Krep tarifi', 'PANCAKES', ['2 eggs · a glass of milk', 'a glass of flour · a bit of sugar', '1. Mix the eggs and the milk.', '2. Add the flour and the sugar.', '3. Cook slowly with butter.'], SARI, '#fffbe8', '🥞')
ekle('fridge-in', 'Buzdolabının içi: 6 yumurta, 3 limon, 1 süt, 1 peynir, 4 domates', 200, 156, R(2, 2, 196, 152, '#e3f2fd', 8, GRI, 3), L(8, 52, 192, 52, GRI, 2), L(8, 102, 192, 102, GRI, 2), *(em(26 + 29.5 * i, 32, '🥚', 24) for i in range(6)), *(em(34 + 32 * i, 80, '🍋', 25) for i in range(3)), em(160, 80, '🧀', 28), *(em(30 + 30 * i, 129, '🍅', 25) for i in range(4)), em(164, 127, '🥛', 30))
pasta('food-pie', 'Sevilen yemekler: makarna %40, kebap %30, çorba %20, salata %10', 'Favourite Food in Our Class', [('Pasta', 40), ('Kebab', 30), ('Soup', 20), ('Salad', 10)])
afis('festival', 'Limon festivali afişi', 'LEMON FESTIVAL', ['12 – 14 October · Mersin Coast', 'Friday: cooking show, 14:00', 'Saturday: lemon tart competition', 'Sunday: music and free tasting'], SARI, '#fffde7', '🍋')
ekle('restaurant', 'Garson ve çorba düşünen müşteri', 280, 130, R(0, 0, 280, 130, '#fff8ec', 5), kisi(36, 124, KOYU, 1.15), kisi(240, 124, PEMBE, 1.15, uzun=True), balon(56, 10, 104, 34, ['What would you', 'like to order?'], (48, 58)), R(150, 92, 60, 6, '#8d6e63', 2), R(176, 98, 8, 26, '#8d6e63'), C(218, 54, 3, '#fff', GRI), C(211, 46, 4, '#fff', GRI), R(172, 4, 46, 36, '#fff', 16, GRI), em(195, 22, '🍲', 24))

# ---------- 7. tema ----------
ekle('habitats', 'Dört yaşam alanı: I ağaçlar, II deniz ve balina, III kum ve kaktüs, IV tek ağaçlı otluk ova', 290, 92, *(R(1 + 73 * i, 1, 69, 70, r, 4) + T(35 + 73 * i, 87, s, 11.5, w=700) for i, (r, s) in enumerate((('#dcedc8', 'I'), ('#bbdefb', 'II'), ('#ffe0b2', 'III'), ('#fff3c4', 'IV')))), *(cam(x, 66, s) for x, s in ((14, 1.1), (34, 1.4), (55, 1.15), (24, .8), (46, .8))), P('M74 34Q83 26 92 34T110 34T128 34T143 34V71H74Z', '#1e6fb0'), em(112, 54, '🐋', 24), P('M147 71V54Q165 34 182 52Q198 40 216 56V71Z', '#e8a94f'), em(168, 44, '🌵', 24), C(200, 16, 8, '#ffb300'), R(220, 50, 69, 21, '#d4b15a'), P('M262 52V32M262 38L250 28M262 38L274 28', st='#6d4c41', sw=3), E(262, 24, 22, 7, '#7a9a3f'), *(P(f'M{x} 56l-2 -7M{x} 56v-9M{x} 56l2 -7', st='#a8892f', sw=1.2) for x in (228, 238, 284)))
sutun('speeds', 'Hayvanların hızları: fil 40, ayı 55, zebra 65, aslan 80 km/sa', 'How Fast Are They? (km per hour)', [('Elephant', 40), ('Bear', 55), ('Zebra', 65), ('Lion', 80)], 80, 20, 'km/h')
sutun('heights', 'Hayvanların boyları: penguen 1, goril 2, fil 3, zürafa 5 metre', 'How Tall Are They? (metres)', [('Penguin', 1), ('Gorilla', 2), ('Elephant', 3), ('Giraffe', 5)], 5, 1, 'm')
cizelge('abilities', 'Hayvanların yapabildikleri', 'WHAT CAN THEY DO?', [['', 'fly', 'swim', 'climb'], ['Eagle', '✓', '✗', '✗'], ['Penguin', '✗', '✓', '✗'], ['Bear', '✗', '✓', '✓'], ['Parrot', '✓', '✗', '✓']], [74, 58, 58, 58], YESIL, 10.5, 20)
afis('park-rules', 'Millî park kuralları', 'NATIONAL PARK', ['You must stay on the path.', "You mustn't feed the animals.", 'You must be quiet.', 'Open: 09:00 – 17:00'], YESIL, '#eef8f1', '🌲')
ekle('elephant', 'Fil; 1 numaralı ok sivri dişini, 2 numaralı ok arkasını gösteriyor', 230, 120, R(0, 0, 230, 120, '#eaf6ee', 5), P('M62 60Q60 30 100 28H150Q184 30 184 62V106H162V82H112V106H90V86Q66 84 62 60Z', '#90a4ae'), C(66, 50, 26, '#90a4ae'), P('M46 56Q28 70 34 96Q36 104 44 100', st='#90a4ae', sw=13), E(84, 50, 13, 20, '#78909c'), C(58, 44, 2.6, KOYU), P('M60 68Q60 90 42 88Q52 80 50 64Z', '#fff', GRI, 1.2), P('M183 48Q200 56 194 80', st='#78909c', sw=3.5), ok(74, 108, 54, 88, '#d32f2f', 2), T(80, 114, '1', 13, '#d32f2f', w=800), ok(218, 36, 200, 60, '#d32f2f', 2), T(221, 32, '2', 13, '#d32f2f', w=800))
ekle('wild-map', 'Millî park haritası: kuzeyde dağ ve kartal, batıda orman ve ayı, ortada nehir ve timsah, doğuda ova ve zebra', 285, 140, R(0, 0, 285, 140, '#dcedc8', 5), P('M96 6L130 44L150 22L186 50H64Z', '#b0bec5'), P('M118 50Q150 74 128 100Q120 122 146 140H174Q148 120 158 100Q180 72 150 50Z', '#4fa3d1'), *(cam(x, y, 1) for x, y in ((16, 62), (36, 58), (14, 98), (90, 70))), R(192, 56, 88, 78, '#f0dc95', 8), em(126, 22, '🦅', 25), em(52, 86, '🐻', 32), timsah(143, 94, .5), em(236, 88, '🦓', 34), *(T(x, y, s, 10, w=700) for x, y, s in ((212, 20, 'mountains'), (52, 122, 'forest'), (150, 130, 'river'), (236, 124, 'savanna'))))

# ---------- 8. tema ----------
cizelge('planner', "Ece'nin tatil planı", "ECE'S HOLIDAY PLAN", [['Day', 'Plan'], ['Monday', 'visit the museum'], ['Tuesday', 'swim in the sea'], ['Wednesday', 'take a boat tour'], ['Thursday', 'go to the amusement park'], ['Friday', 'pack and go home']], [84, 156], TURKUAZ, 10.5, 19)
sutun('temps', 'Sıcaklıklar: Erzurum 18, Rize 23, Ankara 28, Antalya 34 derece', 'Temperature Today (°C)', [('Erzurum', 18), ('Rize', 23), ('Ankara', 28), ('Antalya', 34)], 40, 10, '°C')
ekle('seasons', 'Dört mevsim resmi: I kardan adam, II lale, III kumsal, IV dökülen yapraklar', 290, 86, *(R(1 + 73 * i, 1, 69, 64, r, 5) + em(35 + 73 * i, 33, c, 40) + T(35 + 73 * i, 81, s, 11.5, w=700) for i, (c, r, s) in enumerate((('⛄', '#e3f2fd', 'I'), ('🌷', '#e8f5e9', 'II'), ('🏖️', '#fff8e1', 'III'), ('🍂', '#fbe9e7', 'IV')))))
for a, alt, l in (('a', 'Bavulda güneş gözlüğü, şapka, terlik ve mayo', ('🕶️', '👒', '🩴', '🩱')), ('b', 'Bavulda atkı, eldiven, palto ve çizme', ('🧣', '🧤', '🧥', '👢'))):
    ekle('case-' + a, alt, 220, 96, R(90, 2, 40, 14, 'none', 5, '#6d4c41', 4), R(6, 14, 208, 78, '#d7a86e', 9, '#6d4c41', 2.5), R(14, 22, 192, 62, '#fff8ec', 5), *(em(40 + 47 * i, 53, c, 34) for i, c in enumerate(l)))
pasta('holiday-pie', 'Tatil tercihleri: deniz kıyısı %50, dağ %20, köy %20, şehir turu %10', 'Where Are We Going to Go?', [('Seaside', 50), ('Mountains', 20), ('Village', 20), ('City tour', 10)])
ekle('ticket', 'Tren bileti: Arda Kaya, Ankara’dan Van’a, 24 Ocak, 09:30, koltuk 56', 250, 104, R(2, 2, 246, 100, '#e6f3fb', 8, TURKUAZ, 2), P('M2 28V10Q2 2 10 2H240Q248 2 248 10V28Z', TURKUAZ), T(14, 20, 'TRAIN TICKET', 12, '#fff', 'start', 800), em(228, 15, '🚆', 18), *(T(x, y, a, 8.5, GRI, 'start') + T(x, y + 14, s, 11.5, a='start', w=700) for x, y, a, s in ((14, 42, 'Passenger', 'Arda Kaya'), (14, 76, 'From', 'Ankara'), (80, 76, 'To', 'Van'), (132, 42, 'Date', '24 January'), (132, 76, 'Time', '09:30'), (194, 76, 'Seat', '56'))))
ekle('earth', 'Yeryüzü şekilleri: I karlı doruk, II suyla çevrili kara, III kum yığını, IV kıvrılan su', 290, 92, *(R(1 + 73 * i, 1, 69, 70, '#e3f2fd', 4) + T(35 + 73 * i, 87, s, 11.5, w=700) for i, s in enumerate(('I', 'II', 'III', 'IV'))), P('M4 71L30 18L46 46L54 34L69 71Z', '#90a4ae'), P('M22 34L30 18L38 33L30 38Z', '#fff'), R(74, 48, 69, 23, '#4fa3d1'), E(108, 50, 22, 8, '#f3d9a0'), em(108, 34, '🌴', 28), P('M147 71V56Q168 22 190 50Q203 36 216 58V71Z', '#e8b04f'), C(202, 16, 8, '#ffb300'), R(220, 1, 69, 70, '#a5d6a7', 4), P('M244 1Q262 20 244 38Q232 54 252 71H274Q252 54 264 38Q280 20 260 1Z', '#4fa3d1'))


def main():
    CIKTI.mkdir(exist_ok=True)
    for f in CIKTI.glob('*.svg'):
        if f.stem not in G:
            f.unlink()
    for ad, (_, s) in G.items():
        (CIKTI / f'{ad}.svg').write_text(s + '\n', encoding='utf-8', newline='\n')
    print(len(G), 'görsel yazıldı')


if __name__ == '__main__':
    main()
