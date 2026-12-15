#!/usr/bin/env python3
"""Fen Bilimleri sorularındaki deney düzeneği, devre, model ve grafik çizimlerini üretir → gorsel/*.svg

Kullanım:  python3 kaynaklar/fen/gorsel.py

Bütün çizimler bu dosyada tanımlıdır, dışarıdan resim alınmadı.
Çizimler sadeleştirilmiştir (şematik); gök cisimlerinin büyüklük ve uzaklıkları ölçekli değildir
(ölçekli çizim yalnız sorunun istediği yerde yapılır).
Yeni bir resim eklemek için aşağıya ekle(...) ya da bir çizim fonksiyonu çağrısı yaz, sonra
konu dosyasında soru kökünün altına ayrı satırda ![açıklama](gorsel/ad.svg) yaz.
"""
import html, math
from pathlib import Path

CIKTI = Path(__file__).resolve().parent / 'gorsel'
KOYU, GRI, ACIK = '#263238', '#78909c', '#eceff1'
MAVI, TURUNCU, YESIL, SARI, MOR, TURKUAZ, PEMBE = '#2E5FA8', '#D9662F', '#2E8B57', '#E0A526', '#7A4FB0', '#1F8FA6', '#C2456F'
KIRMIZI, KAHVE, TEN = '#d32f2f', '#8d6e63', '#f2c9a1'
RENK = [MAVI, TURUNCU, YESIL, SARI, MOR, TURKUAZ, PEMBE]
G = {}


# ---------- temel parçalar (Sosyal Bilgiler gorsel.py ile aynı) ----------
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


def ok(x1, y1, x2, y2, r=KOYU, sw=1.6, uc=7):
    a = math.atan2(y2 - y1, x2 - x1)
    u = [(x2 - uc * math.cos(a + d), y2 - uc * math.sin(a + d)) for d in (.45, -.45)]
    return L(x1, y1, x2, y2, r, sw) + P(f'M{x2:.1f} {y2:.1f}L{u[0][0]:.1f} {u[0][1]:.1f}L{u[1][0]:.1f} {u[1][1]:.1f}Z', r)


def kesik(x1, y1, x2, y2, r=GRI, sw=1):
    return L(x1, y1, x2, y2, r, sw, 'stroke-dasharray="4 3"')


def ekle(ad, alt, w, h, *ic):
    assert ad not in G, ad
    G[ad] = (alt, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="\'Segoe UI\', \'Avenir Next\', Arial, sans-serif">{"".join(ic)}</svg>')


def kisi(x, y, renk, s=1, sac='#4e342e', ten=TEN, sol='asagi', sag='asagi', uzun=False):
    """Ayakları (x, y) noktasında duran sade insan figürü, yaklaşık 64 birim boyunda."""
    kol = {'asagi': 'L{0} -22', 'yukari': 'L{1} -58', 'yan': 'L{2} -38', 'one': 'L{0} -32'}
    def k(yon, d):
        uc = kol[yon].format(d * 13, d * 15, d * 21)
        return P(f'M{d * 7} -40{uc}', st=ten, sw=4.5)
    return GR(x, y, s, P('M-9 -56Q-14 -40 -11 -33H11Q14 -40 9 -56Z', sac) if uzun else '', P('M-4 -18V-1M4 -18V-1', st='#37474f', sw=5), k(sol, -1), k(sag, 1),
              P('M-9 -16V-38Q-9 -44 -3 -44H3Q9 -44 9 -38V-16Z', renk),
              C(0, -53, 8.5, ten), P('M-8.500 -53Q-9 -63 0 -63Q9 -63 8.500 -53Q4 -58 -8.500 -53Z', sac),
              C(-3, -52, .9, KOYU), C(3, -52, .9, KOYU), P('M-2.500 -48.500Q0 -46.500 2.500 -48.500', st=KOYU, sw=.8))


def balon(x, y, w, h, satirlar, kuyruk, r='#fff', b=10):
    kx, ky = kuyruk
    ust = ky < y
    kn = f'M{min(max(kx, x + 12), x + w - 20)} {y + 1 if ust else y + h - 1}L{kx} {ky}L{min(max(kx, x + 12), x + w - 20) + 10} {y + 1 if ust else y + h - 1}Z'
    ort = y + h / 2 - (len(satirlar) - 1) * (b + 3) / 2 + b * .35
    return P(kn, r, GRI, 1) + R(x, y, w, h, r, 8, GRI) + P(kn, r) + ''.join(T(x + w / 2, ort + i * (b + 3), s, b) for i, s in enumerate(satirlar))


def baslik(w, s, y=13):
    return T(w / 2, y, s, 11.5, KOYU, w=700)


def etiket(x, y, s, b=10, r=KOYU, zemin='#fff'):
    """Beyaz kutulu küçük etiket (numara ya da kısa ad)."""
    g = max(14, len(str(s)) * b * .62 + 8)
    return R(x - g / 2, y - b * .8, g, b * 1.45, zemin, 3, GRI, .8) + T(x, y + b * .32, s, b, r, w=700)


def numara(x, y, s, r=KOYU, b=9.5):
    return C(x, y, b * .78, '#fff', r, 1.2) + T(x, y + b * .36, s, b, r, w=700)


# ---------- grafik ve tablo ----------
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


def grafik(ad, alt, bas, xler, seriler, alt_s, ust_s, adim, xbirim='', ybirim='', w=290, h=160, etiketler=True):
    """Çizgi grafiği: seriler = [(ad, renk, [y değerleri])]; x eksenindeki değerler eşit aralıklı yazılır."""
    x0, y0, yk = 36, h - 30, h - 66
    def yy(v):
        return y0 - yk * (v - alt_s) / (ust_s - alt_s)
    ic = [baslik(w, bas), T(6, 27, ybirim, 8.5, GRI, 'start'), T(w - 6, h - 4, xbirim, 8.5, GRI, 'end')]
    for v in range(alt_s, ust_s + 1, adim):
        ic += [L(x0, yy(v), w - 8, yy(v), '#cfd8dc', .7), T(x0 - 4, yy(v) + 3, v, 8.5, GRI, 'end')]
    g = (w - 20 - x0) / (len(xler) - 1)
    for i, k in enumerate(xler):
        ic.append(T(x0 + 6 + g * i, y0 + 12, k, 9))
    for j, (sad, r, ys) in enumerate(seriler):
        n = [(x0 + 6 + g * i, yy(v)) for i, v in enumerate(ys) if v is not None]
        ic.append(P('M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in n), st=r, sw=2.4))
        ic += [C(x, y, 3.2, r, '#fff', 1) for x, y in n]
        if sad and etiketler:
            ic.append(T(n[0][0] + 7, n[0][1] + (-6 if j == 0 else 13), sad, 9.5, r, 'start', 700))
    ekle(ad, alt, w, h, *ic, L(x0, y0, w - 8, y0, KOYU, 1.2), L(x0, y0, x0, 24, KOYU, 1.2))


def tablo(ad, alt, satirlar, gen, bas=None, sy=19, b=10, vurgu=None):
    """Basit tablo: ilk satır başlıktır; gen = sütun genişlikleri."""
    w, y0 = sum(gen) + 2, (22 if bas else 1)
    ic = [baslik(w, bas)] if bas else []
    for i, satir in enumerate(satirlar):
        y, x = y0 + i * sy, 1
        zemin = '#dcebf5' if i == 0 else ('#fff3c4' if vurgu and i in vurgu else ('#fff' if i % 2 else '#f6f8f9'))
        ic.append(R(1, y, w - 2, sy, zemin))
        for j, s in enumerate(satir):
            ic.append(T(x + gen[j] / 2, y + sy / 2 + b * .36, s, b, KOYU, w=700 if i == 0 else 400))
            x += gen[j]
    x = 1
    for g in gen[:-1]:
        x += g
        ic.append(L(x, y0, x, y0 + sy * len(satirlar), '#b0bec5', .8))
    ic += [L(1, y0 + sy * i, w - 1, y0 + sy * i, '#b0bec5', .8) for i in range(1, len(satirlar))]
    ic.append(R(1, y0, w - 2, sy * len(satirlar), 'none', 2, '#78909c', 1.2))
    ekle(ad, alt, w, y0 + sy * len(satirlar) + 2, *ic)


def kartlar(ad, alt, metinler, w=290, kh=None, b=9.5, sutun_=2, basliklar=None):
    """Numaralı bilgi kartları; her kart birkaç satır olabilir (\\n ile)."""
    n = len(metinler)
    satir_say = max(len(m.split('\n')) for m in metinler)
    kh = kh or 14 + satir_say * (b + 3)
    kw = (w - 6 * (sutun_ - 1)) / sutun_
    ic = []
    for i, m in enumerate(metinler):
        x, y = (i % sutun_) * (kw + 6), (i // sutun_) * (kh + 6) + 1
        ic.append(R(x + .5, y, kw - 1, kh, '#fffdf3', 5, '#d7c79a', 1))
        ic.append(etiket(x + 12, y + 11, (basliklar or [str(k + 1) for k in range(n)])[i], 9, MAVI))
        sat = m.split('\n')
        for j, s in enumerate(sat):
            ic.append(T(x + kw / 2 + 6, y + kh / 2 - (len(sat) - 1) * (b + 3) / 2 + b * .35 + j * (b + 3), s, b))
    ekle(ad, alt, w, ((n + sutun_ - 1) // sutun_) * (kh + 6) - 4, *ic)


# ---------- gök cisimleri ----------
def gunes(x, y, r, isinli=True, leke=()):
    ic = []
    if isinli:
        for i in range(12):
            a = math.radians(i * 30)
            ic.append(L(x + (r + 3) * math.cos(a), y + (r + 3) * math.sin(a), x + (r + 3 + r * .35) * math.cos(a), y + (r + 3 + r * .35) * math.sin(a), '#f4b400', max(1.2, r / 9)))
    ic += [C(x, y, r, '#ffca28', '#f4a300', 1.2), C(x - r * .25, y - r * .25, r * .55, '#ffe082')]
    ic += [E(x + lx * r, y + ly * r, lr * r, lr * r * .8, '#8d5a1b') for lx, ly, lr in leke]
    return ''.join(ic)


def dunya(x, y, r, karanlik=None, isaret=None):
    """karanlik: Güneş'e bakmayan yarım ('sag', 'sol', 'ust', 'alt')."""
    ic = [C(x, y, r, '#4fa3d1', '#2e6f99', 1)]
    ic.append(P(f'M{x - r * .55:.1f} {y - r * .5:.1f}q{r * .3:.1f} {-r * .25:.1f} {r * .55:.1f} 0t{r * .2:.1f} {r * .45:.1f}t{-r * .35:.1f} {r * .25:.1f}Z', '#6cbf5a'))
    ic.append(P(f'M{x + r * .1:.1f} {y + r * .2:.1f}q{r * .35:.1f} {-r * .1:.1f} {r * .5:.1f} {r * .2:.1f}t{-r * .2:.1f} {r * .4:.1f}t{-r * .35:.1f} {-r * .1:.1f}Z', '#6cbf5a'))
    if karanlik:
        d = {'sag': (0, -1, 0, 1, 1), 'sol': (0, -1, 0, 1, 0), 'alt': (-1, 0, 1, 0, 0), 'ust': (-1, 0, 1, 0, 1)}[karanlik]
        ic.append(P(f'M{x + d[0] * r:.1f} {y + d[1] * r:.1f}A{r} {r} 0 0 {d[4]} {x + d[2] * r:.1f} {y + d[3] * r:.1f}Z', '#1a2a3acc'))
    if isaret:
        ic.append(C(x + isaret[0] * r, y + isaret[1] * r, max(2.2, r * .13), KIRMIZI, '#fff', 1))
    return ''.join(ic)


def ay(x, y, r, aydinlik=None):
    """Ay; aydinlik verilirse yalnız o yarısı aydınlık, öbür yarısı karanlık çizilir."""
    ic = [C(x, y, r, '#cfd8dc', '#90a4ae', 1)]
    ic += [C(x + a * r, y + b * r, c * r, '#b0bec5') for a, b, c in ((-.35, -.3, .22), (.3, .2, .18), (-.1, .45, .12), (.4, -.35, .1))]
    if aydinlik:
        d = {'sol': (0, -1, 0, 1, 1), 'sag': (0, -1, 0, 1, 0), 'alt': (-1, 0, 1, 0, 1), 'ust': (-1, 0, 1, 0, 0)}[aydinlik]
        ic.append(P(f'M{x + d[0] * r:.1f} {y + d[1] * r:.1f}A{r} {r} 0 0 {d[4]} {x + d[2] * r:.1f} {y + d[3] * r:.1f}Z', '#263238d9'))
    return ''.join(ic)


def evre(x, y, r, k):
    """Dünya'dan (kuzey yarım küreden) görünen Ay evresi. k: 0 Yeni Ay, 1 hilal, 2 İlk Dördün, 3 şişkin,
    4 Dolunay, 5 şişkin, 6 Son Dördün, 7 hilal."""
    k %= 8
    ic = [C(x, y, r, '#37474f', '#90a4ae', 1)]
    lit = '#fbe9a6'
    if k == 4:
        ic.append(C(x, y, r, lit, '#d4b95e', 1))
    elif k:
        sag = k < 4
        t = math.radians((k if sag else 8 - k) * 45)
        rx = abs(math.cos(t)) * r
        hilal = t < math.pi / 2
        s1 = 1 if sag else 0
        s2 = (0 if hilal else 1) if sag else (1 if hilal else 0)
        ic.append(P(f'M{x} {y - r}A{r} {r} 0 0 {s1} {x} {y + r}A{rx:.2f} {r} 0 0 {s2} {x} {y - r}Z', lit, '#d4b95e', .8))
    return ''.join(ic)


def isinlar(x, y1, y2, n=4, uz=40, r='#f4b400'):
    """Soldan sağa giden paralel Güneş ışınları."""
    return ''.join(ok(x, y1 + (y2 - y1) * i / (n - 1), x + uz, y1 + (y2 - y1) * i / (n - 1), r, 1.4, 6) for i in range(n))


# ---------- kuvvet ve ölçme ----------
def dinamometre(x, y, maks, okuma, adim=1, h=120, kalin=False, yuk=None, yuk_r='#90a4ae', etiket_her=None, ad=None):
    """Asılı dinamometre; (x, y) üst halkanın merkezi. Ölçek 0..maks, ibre okuma değerinde."""
    ic = [C(x, y, 5, 'none', '#607d8b', 2), R(x - 11, y + 5, 22, h, '#eef3f6', 4, '#607d8b', 1.3)]
    y0, y1 = y + 30, y + h - 6
    her = etiket_her or adim * (1 if maks / adim <= 10 else 2)
    v = 0
    while v <= maks + 1e-9:
        yy = y0 + (y1 - y0) * v / maks
        uzun = abs(v / her - round(v / her)) < 1e-6
        ic.append(L(x + 4, yy, x + (11 if uzun else 8), yy, KOYU, .9))
        if uzun:
            ic.append(T(x + 14, yy + 3, f'{v:g}', 8, KOYU, 'start'))
        v += adim
    py = y0 + (y1 - y0) * okuma / maks
    n = 9
    z = 'L'.join(f'{x - 4 + 8 * (i % 2)} {y + 8 + (py - y - 10) * i / n:.1f}' for i in range(n + 1))
    ic.append(P(f'M{x} {y + 5}L{z}L{x} {py:.1f}', st='#455a64', sw=2.6 if kalin else 1.2))
    ic.append(P(f'M{x - 9} {py:.1f}L{x + 3} {py:.1f}', st=KIRMIZI, sw=2.2))
    ic.append(L(x, py, x, y + h + 10, '#455a64', 1.6))
    ic.append(P(f'M{x} {y + h + 10}v5a4 4 0 1 1 -6 3', st='#455a64', sw=1.6))
    if ad:
        ic.append(T(x, y - 9, ad, 10, KOYU, w=700))
    if yuk is not None:
        ic.append(L(x - 2, y + h + 22, x - 2, y + h + 27, '#455a64', 1))
        ic.append(R(x - 17, y + h + 27, 30, 22, yuk_r, 3, '#546e7a', 1))
        ic.append(T(x - 2, y + h + 42, yuk, 9, '#fff' if yuk_r not in ('#90a4ae', '#ffe082', '#cfd8dc') else KOYU, w=700))
    return ''.join(ic)


def yatay_dinamometre(x, y, okuma, maks=10, w=70):
    """Sağa doğru çeken yatay dinamometre; (x, y) sol kanca ucu."""
    ic = [L(x, y, x + 8, y, '#455a64', 1.6), R(x + 8, y - 7, w, 14, '#eef3f6', 3, '#607d8b', 1.1)]
    for v in range(0, maks + 1, 2):
        ic.append(L(x + 14 + (w - 16) * v / maks, y + 2, x + 14 + (w - 16) * v / maks, y + 6, KOYU, .7))
    p = x + 14 + (w - 16) * okuma / maks
    ic.append(L(p, y - 6, p, y + 6, KIRMIZI, 2))
    ic.append(L(x + w + 8, y, x + w + 22, y, '#455a64', 1.6))
    return ''.join(ic)


def terazi(x, y, egim=0, sol=None, sag=None, s=1):
    """Eşit kollu terazi; egim > 0 ise sağ kefe aşağıda. sol/sag: kefeye konacak çizim (x=0 kefe ortası)."""
    a = math.radians(egim)
    dx, dy = 52 * math.cos(a), 52 * math.sin(a)
    ic = [P('M-30 0H30L22 -8H-22Z', '#8d6e63'), R(-3, -70, 6, 64, '#a1887f'), P('M-7 -74L0 -82L7 -74Z', '#6d4c41')]
    ic.append(L(-dx, -74 - dy, dx, -74 + dy, '#5d4037', 3))
    for k, (ux, uy) in enumerate(((-dx, -74 - dy), (dx, -74 + dy))):
        ic.append(L(ux, uy, ux - 14, uy + 26, '#90a4ae', .9) + L(ux, uy, ux + 14, uy + 26, '#90a4ae', .9))
        ic.append(P(f'M{ux - 18:.1f} {uy + 26:.1f}Q{ux:.1f} {uy + 36:.1f} {ux + 18:.1f} {uy + 26:.1f}Z', '#b0bec5', '#78909c', 1))
        c = (sol, sag)[k]
        if c:
            ic.append(f'<g transform="translate({ux:.1f} {uy + 26:.1f})">{c}</g>')
    return GR(x, y, s, *ic)


def blok(x, y, w, h, s='', r='#a1887f', b=10):
    return R(x, y, w, h, r, 2, '#5d4037', 1) + (T(x + w / 2, y + h / 2 + b * .35, s, b, '#fff', w=700) if s else '')


def zemin(x, y, w, tur):
    """Yatay zemin şeridi: 'buz', 'parke', 'hali', 'kum', 'cam', 'zimpara', 'masa', 'cim', 'beton'."""
    renk = {'buz': '#d6eef8', 'parke': '#d7a86e', 'hali': '#c0504d', 'kum': '#e8cf8f', 'cam': '#e3f2fd', 'zimpara': '#9e8a6c', 'masa': '#bcaaa4', 'cim': '#8bc34a', 'beton': '#b0bec5'}[tur]
    ic = [R(x, y, w, 10, renk, 0, '#78909c', .6)]
    if tur == 'parke':
        ic += [L(x + i, y, x + i, y + 10, '#a1773f', .7) for i in range(18, int(w), 22)]
    elif tur == 'hali':
        ic += [L(x + i, y + 2, x + i + 3, y + 8, '#8e2f2c', .8) for i in range(3, int(w), 5)]
    elif tur in ('kum', 'zimpara'):
        ic += [C(x + (i * 7.3) % w, y + 2 + (i * 3.1) % 7, .9, '#8d6e63') for i in range(int(w / 3))]
    elif tur in ('buz', 'cam'):
        ic += [L(x + i, y + 7, x + i + 8, y + 3, '#fff', 1.2) for i in range(6, int(w), 26)]
    elif tur == 'cim':
        ic += [P(f'M{x + i} {y}l2 -5l2 5', st='#558b2f', sw=1) for i in range(2, int(w), 6)]
    return ''.join(ic)


def araba(x, y, r=TURUNCU, s=1):
    """Oyuncak araba; (x, y) tekerleklerin altı."""
    return GR(x, y, s, P('M-18 -7V-15Q-16 -18 -10 -18L-6 -25H7L12 -18Q18 -18 18 -12V-7Z', r, '#5d4037', .8), R(-4, -23, 9, 5, '#bbdefb'),
              C(-10, -5, 5, '#37474f'), C(10, -5, 5, '#37474f'), C(-10, -5, 2, '#cfd8dc'), C(10, -5, 2, '#cfd8dc'))


# ---------- hücre, iskelet ----------
def bitki_hucresi(x, y, s=1, nolar=None, kloroplast=True):
    """Köşeli bitki hücresi (yaklaşık 120x86). nolar: {parça: numara} → numaralı oklar."""
    ic = [R(-60, -43, 120, 86, '#9ccc65', 10, '#558b2f', 3), R(-55, -38, 110, 76, '#f1f8e9', 7, '#7cb342', 1.2),
          R(-30, -26, 60, 46, '#b3e5fc', 16, '#4fc3f7', 1), C(-38, 16, 11, '#ce93d8', '#8e24aa', 1), C(-38, 16, 4, '#8e24aa')]
    if kloroplast:
        ic += [E(px, py, 7, 4, '#43a047', '#1b5e20', .7) for px, py in ((-44, -24), (42, -28), (44, 22), (0, 30), (-14, -32), (40, 2))]
    ic += [E(30, 28, 6, 3, '#ff8a65', '#bf360c', .6), C(-20, 30, 1.6, KOYU), C(18, -32, 1.6, KOYU), C(-48, -6, 1.6, KOYU)]
    ic += _nolar(nolar, {'duvar': (-60, -10, -76, -14), 'zar': (55, -10, 76, -14), 'koful': (10, -6, 76, 10), 'cekirdek': (-38, 16, -76, 30),
                         'kloroplast': (44, 22, 76, 34), 'mitokondri': (30, 28, 52, 50), 'sitoplazma': (-20, -14, -76, -32)})
    return GR(x, y, s, *ic)


def hayvan_hucresi(x, y, s=1, nolar=None):
    ic = [P('M-56 -6C-58 -36 -22 -46 6 -42C38 -40 60 -22 56 6C54 34 26 44 -4 42C-36 40 -54 22 -56 -6Z', '#fce4ec', '#c2185b', 1.6),
          C(-4, 0, 14, '#ce93d8', '#8e24aa', 1), C(-4, 0, 5, '#8e24aa'),
          E(30, -16, 7, 3.5, '#ff8a65', '#bf360c', .6), E(-30, 22, 7, 3.5, '#ff8a65', '#bf360c', .6),
          C(28, 18, 4, '#b3e5fc', '#4fc3f7', .8), C(-32, -18, 3.5, '#b3e5fc', '#4fc3f7', .8), C(18, 30, 3, '#b3e5fc', '#4fc3f7', .8),
          P('M10 -30l4 4M14 -30l-4 4', st='#6a1b9a', sw=1.4), C(-20, -30, 1.6, KOYU), C(40, 4, 1.6, KOYU), C(-44, 2, 1.6, KOYU)]
    ic += _nolar(nolar, {'zar': (54, -14, 74, -22), 'cekirdek': (-4, 0, -74, -6), 'mitokondri': (30, -16, 74, -34), 'koful': (28, 18, 74, 26),
                         'sentrozom': (12, -28, 30, -48), 'sitoplazma': (-30, 6, -74, 18)})
    return GR(x, y, s, *ic)


def _nolar(nolar, yer):
    ic = []
    for parca, no in (nolar or {}).items():
        a, b, c, d = yer[parca]
        ic += [L(a, b, c, d, KOYU, .9), numara(c + (4 if c > 0 else -4), d, no)]
    return ic


def kemik(x, y, uz, aci=0, r='#f5f0e1', k=6):
    """Uzun kemik (iki ucu şişkin)."""
    return f'<g transform="translate({x} {y}) rotate({aci})">' + R(-uz / 2 + k, -k * .55, uz - 2 * k, k * 1.1, r, 2, '#a1887f', 1) + ''.join(
        C(s * (uz / 2 - k * .7), d * k * .45, k * .62, r, '#a1887f', 1) for s in (-1, 1) for d in (-1, 1)) + R(-uz / 2 + k, -k * .5, uz - 2 * k, k, r) + '</g>'


# ---------- ışık ----------
def lamba(x, y, s=1, yanik=True):
    """Ampullü küçük lamba; (x, y) ampul merkezi."""
    ic = []
    if yanik:
        ic.append(C(0, 0, 15, '#fff59d88'))
    ic += [C(0, 0, 9, '#fff176' if yanik else '#eceff1', '#f9a825' if yanik else '#90a4ae', 1.2), R(-5, 8, 10, 8, '#90a4ae', 1.5)]
    return GR(x, y, s, *ic)


def mum(x, y, s=1):
    """Mum; (x, y) mumun alt ortası."""
    return GR(x, y, s, R(-5, -26, 10, 26, '#fff8e1', 1.5, '#bcaaa4', .8), L(0, -26, 0, -30, KOYU, 1),
              P('M0 -42Q-5 -34 0 -29Q5 -34 0 -42Z', '#ffb300'), P('M0 -38Q-2 -33 0 -30Q2 -33 0 -38Z', '#fff176'))


def fener(x, y, s=1, yon=1):
    """El feneri; (x, y) ışık çıkan ağzın ortası, yon=1 ise sağa bakar."""
    return GR(x, y, s, f'<g transform="scale({yon} 1)">', R(-34, -5, 24, 10, '#546e7a', 2), P('M-10 -5L0 -9V9L-10 5Z', '#78909c'), L(0, -8, 0, 8, '#fff59d', 2.4), '</g>')


def goz(x, y, s=1, yon=1):
    """Yandan göz; yon=1 sağa bakar."""
    return GR(x, y, s, f'<g transform="scale({yon} 1)">', P('M-9 0Q0 -8 9 0Q0 8 -9 0Z', '#fff', KOYU, 1.1), C(3, 0, 3.4, '#5d4037'), C(3, 0, 1.5, KOYU), '</g>')


def golge_duzenek(ad, alt, kaynak, cisim, ekran, yaricap=14, w=290, h=130, uzaklik=True, top_r=TURUNCU, ek=()):
    """Noktasal kaynak - top - ekran; ışınlar topun kenarlarından ekrana uzatılır, gölge koyu çizilir."""
    yc = h / 2 - 6
    ic = [R(0, 0, w, h - 16, '#fafcfd', 4), L(4, h - 22, w - 4, h - 22, GRI, 1)]
    alt_y = yc + yaricap * (ekran - kaynak) / (cisim - kaynak)
    ust_y = yc - yaricap * (ekran - kaynak) / (cisim - kaynak)
    ic += [P(f'M{kaynak} {yc}L{ekran} {ust_y:.1f}L{ekran} {alt_y:.1f}Z', '#fff59d66')]
    ic += [L(kaynak, yc, ekran, ust_y, '#f9a825', 1), L(kaynak, yc, ekran, alt_y, '#f9a825', 1)]
    ic += [R(ekran, 10, 8, h - 32, '#e0e0e0', 1, '#9e9e9e', .8), R(ekran, ust_y, 8, alt_y - ust_y, '#37474f')]
    ic += [lamba(kaynak, yc), C(cisim, yc, yaricap, top_r, '#5d4037', 1)]
    ic += [R(cisim - 1.5, yc + yaricap, 3, h - 22 - yc - yaricap, '#8d6e63'), R(kaynak - 1.5, yc + 16, 3, h - 38 - yc, '#8d6e63')]
    ic += [T(kaynak, h - 4, 'Işık kaynağı', 9), T(cisim, h - 4, 'Cisim', 9), T(ekran + 4, h - 4, 'Ekran', 9)]
    if uzaklik:
        ic += [ok(kaynak + 12, h - 30, cisim - 4, h - 30, GRI, 1, 5), ok(cisim - 4, h - 30, kaynak + 12, h - 30, GRI, 1, 5)]
    ic += list(ek)
    ekle(ad, alt, w, h, *ic)


# ---------- madde ve ısı ----------
def tanecikler(x, y, w, h, hal, r=MAVI, tr=4):
    """Kap içinde tanecik modeli: 'kati', 'sivi', 'gaz'."""
    ic = [R(x, y, w, h, '#fff', 2, '#607d8b', 1.4)]
    if hal == 'kati':
        n = int((w - 8) // (2 * tr + 1))
        m = int((h - 8) // (2 * tr + 1))
        for i in range(n):
            for j in range(min(m, 4)):
                ic.append(C(x + 4 + tr + i * (2 * tr + 1) + (w - 8 - n * (2 * tr + 1)) / 2, y + h - 4 - tr - j * (2 * tr + 1), tr, r))
    elif hal == 'sivi':
        import random
        rnd = random.Random(int(w * 7 + h))
        ic.append(R(x + 1.5, y + h * .45, w - 3, h * .55 - 1.5, '#e3f2fd'))
        for j in range(3):
            for i in range(int((w - 8) // (2 * tr + 3))):
                ic.append(C(x + 4 + tr + i * (2 * tr + 3) + rnd.uniform(-1.5, 2.5), y + h - 4 - tr - j * (2 * tr + 2.5) + rnd.uniform(-1.5, 1), tr, r))
    else:
        import random
        rnd = random.Random(int(w * 3 + h))
        for i in range(9):
            ic.append(C(x + tr + 3 + rnd.uniform(0, w - 2 * tr - 6), y + tr + 3 + rnd.uniform(0, h - 2 * tr - 6), tr, r))
    return ''.join(ic)


def termometre(x, y, deger, alt_s=0, ust_s=100, h=100, adim=20, yazi=True):
    """Dikey termometre; (x, y) haznenin merkezi, cam boru yukarı doğru h uzunluğunda."""
    y0, y1 = y - 10, y - h + 6
    yy = lambda v: y0 + (y1 - y0) * (v - alt_s) / (ust_s - alt_s)
    ic = [R(x - 4, y - h, 8, h - 4, '#fff', 4, '#78909c', 1), C(x, y, 7, KIRMIZI, '#b71c1c', 1), R(x - 1.8, yy(deger), 3.6, y - yy(deger), KIRMIZI)]
    v = alt_s
    while v <= ust_s:
        ic.append(L(x + 4, yy(v), x + 8, yy(v), KOYU, .8))
        if yazi:
            ic.append(T(x + 10, yy(v) + 3, v, 7.5, GRI, 'start'))
        v += adim
    return ''.join(ic)


def kap(x, y, w=40, h=46, doluluk=.7, su='#bbdefb', ad=None, ust_yazi=None, b=10):
    """Beher (kap); (x, y) sol üst köşe."""
    ic = [R(x + 1.5, y + h * (1 - doluluk), w - 3, h * doluluk - 1.5, su), P(f'M{x} {y}V{y + h}H{x + w}V{y}', st='#607d8b', sw=1.6)]
    if ad:
        ic.append(T(x + w / 2, y + h + b + 3, ad, b, KOYU, w=700))
    if ust_yazi:
        ic.append(T(x + w / 2, y - 5, ust_yazi, b, KIRMIZI, w=700))
    return ''.join(ic)


def alev(x, y, s=1):
    return GR(x, y, s, P('M0 0Q-9 -10 -3 -22Q-1 -14 2 -16Q0 -26 6 -30Q4 -18 9 -10Q10 -3 0 0Z', '#ff7043'), P('M1 -1Q-4 -7 0 -14Q2 -9 4 -9Q6 -4 1 -1Z', '#ffca28'))


def hal_semasi(ad, alt, a, b, c, d, e='', f='', w=290, h=120):
    """Katı - Sıvı - Gaz kutuları; a: katı→sıvı, b: sıvı→katı, c: sıvı→gaz, d: gaz→sıvı, e: katı→gaz, f: gaz→katı."""
    kutu = lambda x, s, r: R(x, 46, 64, 30, r, 6, '#546e7a', 1.2) + T(x + 32, 66, s, 11.5, KOYU, w=700)
    ic = [kutu(4, 'KATI', '#cfd8dc'), kutu(113, 'SIVI', '#bbdefb'), kutu(222, 'GAZ', '#e1f5fe')]
    ic += [ok(70, 52, 111, 52, MAVI, 1.4, 5), ok(111, 70, 70, 70, TURUNCU, 1.4, 5), ok(179, 52, 220, 52, MAVI, 1.4, 5), ok(220, 70, 179, 70, TURUNCU, 1.4, 5)]
    ic += [T(90, 44, a, 10, KOYU, w=700), T(90, 86, b, 10, KOYU, w=700), T(199, 44, c, 10, KOYU, w=700), T(199, 86, d, 10, KOYU, w=700)]
    if e:
        ic += [P('M36 44Q145 0 254 44', st=MAVI, sw=1.4), ok(250, 40, 254, 44, MAVI, 1.4, 5), T(145, 19, e, 10, KOYU, w=700)]
    if f:
        ic += [P('M254 78Q145 122 36 78', st=TURUNCU, sw=1.4), ok(40, 82, 36, 78, TURUNCU, 1.4, 5), T(145, 112, f, 10, KOYU, w=700)]
    ekle(ad, alt, w, h, *ic)


# ---------- elektrik ----------
def _sembol(tur, x, y, yatay=True):
    """Devre sembolü; (x, y) merkezi, 28 birim yer kaplar. Kablo uçları ±14."""
    if not yatay:
        return f'<g transform="rotate(90 {x} {y})">' + _sembol(tur, x, y) + '</g>'
    if tur == 'pil':
        return R(x - 6, y - 12, 12, 24, '#fff') + L(x - 14, y, x - 3, y, KOYU, 1.6) + L(x + 3, y, x + 14, y, KOYU, 1.6) + L(x - 3, y - 11, x - 3, y + 11, KOYU, 2) + L(x + 3, y - 6, x + 3, y + 6, KOYU, 3.2)
    if tur.startswith('ampul'):
        p = int(tur[5:] or 0)
        isik = ''.join(L(x + 12 * math.cos(math.radians(a)), y + 12 * math.sin(math.radians(a)), x + (12 + 3 * p) * math.cos(math.radians(a)), y + (12 + 3 * p) * math.sin(math.radians(a)), '#f9a825', 1.4) for a in range(-150, 181, 30)) if p else ''
        hale = C(x, y, 9 + 2.5 * p, '#fff59d') if p else ''
        return isik + hale + C(x, y, 8, '#fff' if not p else '#fff9c4', KOYU, 1.6) + L(x - 5.6, y - 5.6, x + 5.6, y + 5.6, KOYU, 1.4) + L(x - 5.6, y + 5.6, x + 5.6, y - 5.6, KOYU, 1.4) + L(x - 14, y, x - 8, y, KOYU, 1.6) + L(x + 8, y, x + 14, y, KOYU, 1.6)
    if tur == 'anahtar-acik':
        return R(x - 9, y - 12, 18, 13, '#fff') + L(x - 14, y, x - 8, y, KOYU, 1.6) + C(x - 8, y, 1.8, KOYU) + C(x + 8, y, 1.8, KOYU) + L(x - 8, y, x + 7, y - 9, KOYU, 1.6) + L(x + 8, y, x + 14, y, KOYU, 1.6)
    if tur == 'anahtar-kapali':
        return L(x - 14, y, x + 14, y, KOYU, 1.6) + C(x - 8, y, 1.8, KOYU) + C(x + 8, y, 1.8, KOYU)
    if tur == 'kopuk':
        return L(x - 14, y, x - 4, y, KOYU, 1.6) + L(x + 4, y, x + 14, y, KOYU, 1.6) + R(x - 3, y - 2, 6, 4, '#fff')
    if tur == 'motor':
        return C(x, y, 9, '#fff', KOYU, 1.6) + T(x, y + 4, 'M', 11, KOYU, w=700) + L(x - 14, y, x - 9, y, KOYU, 1.6) + L(x + 9, y, x + 14, y, KOYU, 1.6)
    if tur == 'kablo':
        return L(x - 14, y, x + 14, y, KOYU, 1.6)
    raise ValueError(tur)


def devre(x, y, w, h, ust=(), alt=(), sol=(), sag=(), s=1):
    """Dikdörtgen devre şeması; kenarlara sırayla semboller yerleşir, aralar kablodur."""
    ic = []
    for elems, (ax, ay_, bx, by) in ((ust, (0, 0, w, 0)), (alt, (0, h, w, h)), (sol, (0, 0, 0, h)), (sag, (w, 0, w, h))):
        yatay = ay_ == by
        n = len(elems)
        uz = w if yatay else h
        noktalar = [uz * (i + 1) / (n + 1) for i in range(n)]
        bas = 0
        for t, e in zip(noktalar, elems):
            if yatay:
                ic.append(L(ax + bas, ay_, ax + t - 14, ay_, KOYU, 1.6))
                ic.append(_sembol(e, ax + t, ay_))
            else:
                ic.append(L(ax, ay_ + bas, ax, ay_ + t - 14, KOYU, 1.6))
                ic.append(_sembol(e, ax, ay_ + t, False))
            bas = t + 14
        ic.append(L(ax + bas, ay_, bx, by, KOYU, 1.6) if yatay else L(ax, ay_ + bas, bx, by, KOYU, 1.6))
    return GR(x, y, s, *ic)


def pil_g(x, y, s=1, yatay=True):
    """Gerçek görünüşlü pil; (x, y) merkez."""
    ic = [R(-16, -7, 32, 14, '#37474f', 3), R(-16, -7, 12, 14, '#ffb300', 3), R(-6, -7, 2, 14, '#ffb300'), R(16, -3, 3, 6, '#90a4ae', 1),
          T(9, 3.5, '+', 9, '#fff', w=700)]
    return f'<g transform="translate({x} {y}) rotate({0 if yatay else -90}) scale({s})">' + ''.join(ic) + '</g>'


def ampul_g(x, y, s=1, yanik=0):
    """Duy üzerinde ampul; (x, y) duyun alt ortası. yanik: 0 sönük, 1-3 parlaklık."""
    ic = []
    if yanik:
        ic.append(C(0, -26, 12 + 5 * yanik, '#fff59d' + ('55', '88', 'bb')[yanik - 1]))
        ic += [L(0 + (14 + 2 * yanik) * math.cos(math.radians(a)), -26 + (14 + 2 * yanik) * math.sin(math.radians(a)),
                 (19 + 4 * yanik) * math.cos(math.radians(a)), -26 + (19 + 4 * yanik) * math.sin(math.radians(a)), '#f9a825', 1.3) for a in range(-180, 1, 30)]
    ic += [P('M-6 -14Q-11 -20 -11 -27A11 11 0 1 1 11 -27Q11 -20 6 -14Z', '#fffde7' if yanik else '#f5f5f5', '#9e9e9e', 1),
           P('M-3 -15V-24L0 -28L3 -24V-15', st='#795548', sw=.9), R(-6, -14, 12, 6, '#b0bec5', 1), R(-10, -8, 20, 8, '#455a64', 2)]
    return GR(x, y, s, *ic)


def anahtar_g(x, y, acik=False, s=1):
    ic = [R(-16, -4, 32, 8, '#8d6e63', 2), C(-10, -4, 2.4, '#b0bec5'), C(10, -4, 2.4, '#b0bec5')]
    ic.append(L(-10, -5, 11, -12 if acik else -5, '#90a4ae', 2.6))
    return GR(x, y, s, *ic)


# ---------- atıklar ----------
def cop_kutusu(x, y, renk, yazi, s=1, b=8.5):
    """Geri dönüşüm kutusu; (x, y) alt orta."""
    return GR(x, y, s, P('M-17 -44H17L14 0H-14Z', renk, '#37474f', 1), R(-20, -50, 40, 7, renk, 2, '#37474f', 1),
              P('M-6 -30l6 -6l6 6M0 -36v12', st='#fff', sw=1.6), T(0, -10, yazi, b, '#fff', w=700))


KUTU_RENK = {'Kâğıt': '#1e6fc2', 'Plastik': '#f2b705', 'Cam': '#2e8b57', 'Metal': '#78909c', 'Pil': '#c62828', 'Organik': '#795548'}


def atik(tur, x, y, s=1):
    """Küçük atık çizimi; (x, y) alt orta."""
    d = {
        'pet': [R(-6, -30, 12, 26, '#b3e5fc', 4, '#4fc3f7', 1), R(-3, -36, 6, 6, '#1e88e5', 1), R(-6, -20, 12, 7, '#e3f2fd')],
        'gazete': [R(-14, -20, 28, 20, '#f5f5f5', 1, '#9e9e9e', 1)] + [L(-10, -16 + 4 * i, 10, -16 + 4 * i, '#9e9e9e', 1) for i in range(4)],
        'kutu': [R(-7, -24, 14, 24, '#e53935', 3, '#b71c1c', 1), R(-7, -24, 14, 3, '#b0bec5', 1), R(-7, -3, 14, 3, '#b0bec5', 1), T(0, -9, '~', 9, '#fff')],
        'kavanoz': [R(-9, -24, 18, 24, '#c8e6c9cc', 4, '#43a047', 1), R(-7, -28, 14, 5, '#9e9e9e', 1)],
        'sise': [P('M-6 0V-18Q-6 -22 -3 -24V-32H3V-24Q6 -22 6 -18V0Z', '#81c784', '#2e7d32', 1)],
        'konserve': [R(-9, -20, 18, 20, '#b0bec5', 2, '#607d8b', 1), R(-9, -15, 18, 10, '#ffcc80')],
        'muz': [P('M-14 -4Q-4 -2 8 -14Q12 -18 14 -16Q10 -4 -4 2Q-14 2 -14 -4Z', '#fdd835', '#8d6e63', .8)],
        'pil': [R(-5, -22, 10, 22, '#37474f', 2), R(-5, -22, 10, 8, '#ffb300', 2), R(-2, -25, 4, 3, '#90a4ae')],
        'pecete': [P('M-12 0L-14 -14L-4 -20L8 -16L13 -4L4 0Z', '#fafafa', '#bdbdbd', 1), P('M-6 -12l6 4l4 -6', st='#bdbdbd', sw=.8)],
        'tabak': [P('M-15 -6Q0 4 15 -6L13 -10Q0 -2 -13 -10Z', '#fff', '#90a4ae', 1), P('M-2 -8l3 3l-2 3', st=KOYU, sw=.9)],
        'karton': [R(-11, -26, 22, 26, '#d7ccc8', 1, '#8d6e63', 1), P('M-11 -26L0 -32L11 -26', '#efebe9', '#8d6e63', 1), R(-7, -18, 14, 8, '#fff')],
        'yogurt': [P('M-10 -18H10L7 0H-7Z', '#fff', '#90a4ae', 1), R(-11, -21, 22, 3, '#1e88e5', 1)],
        'kabuk': [P('M-12 -2Q-12 -14 0 -14Q12 -14 12 -2Z', '#ff9800', '#e65100', 1), P('M-8 -6l4 -4M0 -6l3 -5', st='#e65100', sw=.8)],
        'bez': [P('M-12 -22H12L14 0H-14Z', '#c5e1a5', '#558b2f', 1), P('M-6 -22Q0 -34 6 -22', st='#558b2f', sw=1.6)],
        'yag': [P('M-7 0V-20L-4 -26H4L7 -20V0Z', '#ffe082', '#f9a825', 1), R(-3, -30, 6, 4, '#ef6c00', 1)],
    }[tur]
    return GR(x, y, s, *d)


# ======================================================================
#   ÇİZİMLER (konu sırasıyla)
# ======================================================================

# ---------- 1. ünite: Güneş, Ay, Dünya ----------
def donme_oku(x, y, rx, ry, r=KIRMIZI):
    """Bir cismin önünden soldan sağa geçen dönme oku (cisim kendi ekseni etrafında döner)."""
    return P(f'M{x - rx:.1f} {y:.1f}A{rx} {ry} 0 0 0 {x + rx:.1f} {y:.1f}', st=r, sw=1.8) + ok(x + rx - 3, y + 4, x + rx, y - 2, r, 1.8, 6)


def ucak(x, y, s=1):
    return GR(x, y, s, P('M-30 0Q-30 -5 -22 -5H24Q32 -4 34 0Q32 4 24 4H-22Q-30 4 -30 0Z', '#eceff1', '#78909c', 1),
              P('M-2 -4L-12 -20H-6L10 -4Z', '#b0bec5', '#78909c', .8), P('M-2 3L-12 18H-6L10 3Z', '#b0bec5', '#78909c', .8),
              P('M-27 -4L-32 -14H-27L-20 -4Z', '#b0bec5', '#78909c', .8), *(C(-14 + 6 * i, -1, 1.3, '#4fc3f7') for i in range(7)))


def bas_ustten(x, y, yon=180, r=16):
    """Üstten görülen baş: saçlı daire ve yon açısına bakan burun."""
    a = math.radians(yon)
    return (P(f'M{x + r * math.cos(a) * .9:.1f} {y + r * math.sin(a) * .9:.1f}L{x + (r + 6) * math.cos(a):.1f} {y + (r + 6) * math.sin(a):.1f}', st=TEN, sw=6)
            + C(x, y, r, TEN, '#a1887f', 1) + C(x - r * .25 * math.cos(a), y - r * .25 * math.sin(a), r * .78, '#5d4037'))


ekle('gunes-leke', "Güneş'in yüzeyinde koyu lekeler; lekelerden biri okla gösterilmiş, yanında soru işareti var", 230, 118,
     gunes(80, 58, 38, leke=((.3, -.2, .13), (.42, -.02, .08), (-.35, .32, .1), (-.1, -.45, .06))), ok(190, 34, 123, 49, KOYU, 1.4), etiket(202, 30, '?', 13))
ekle('gunes-dunya-olcek', "Aynı ölçekte çizilmiş Güneş ve Dünya: Güneş'in yalnız bir kısmı sayfaya sığıyor, Dünya küçük bir nokta kadar", 290, 140,
     R(0, 0, 290, 140, '#0d1b2a', 4), C(-95, 70, 140, '#ffca28', '#f4a300', 1.5), C(-110, 60, 90, '#ffe082'), T(18, 74, 'GÜNEŞ', 13, '#6d4c00', 'middle', 800),
     C(214, 70, 1.3, '#4fc3f7'), ok(250, 44, 218, 66, '#fff', 1.2, 5), T(254, 40, 'Dünya', 10.5, '#fff', 'start', 700), T(286, 132, 'Ölçekli çizim', 8.5, '#b0bec5', 'end'))
ekle('gunes-katman', "Güneş'in iç içe katmanları: dıştan içe 1, 2 ve 3 numaralı katmanlar; içe doğru ok", 230, 118,
     C(70, 58, 52, '#ffe082', '#f4a300', 1.2), C(70, 58, 35, '#ffb74d'), C(70, 58, 17, '#e64a19'), numara(70, 15, '1'), numara(70, 32, '2'), numara(70, 58, '3'),
     ok(200, 30, 140, 50, KOYU, 1.4), ok(140, 50, 92, 58, KOYU, 1.4), T(206, 22, 'içe doğru', 10, KOYU, w=700))
ekle('gunes-leke-yol', "Güneş'in yüzeyinde aynı lekenin 1., 3. ve 5. günlerdeki yerleri; leke hep aynı yöne kaymış", 230, 120,
     gunes(115, 58, 50, False), *(E(115 + dx, 58, 6, 4.5, '#8d5a1b') + T(115 + dx, 58 + dy, g, 9, KOYU, w=700) for dx, dy, g in ((-30, -10, '1. gün'), (0, 18, '3. gün'), (30, -10, '5. gün'))),
     ok(80, 92, 150, 92, KIRMIZI, 1.5), T(115, 117, 'Lekenin yeri', 9.5, GRI))
ekle('ucak-uzak', 'Gökyüzünde aynı büyüklükte iki uçak: yakındaki büyük, uzaktaki çok küçük görünüyor; aşağıda bakan bir çocuk', 270, 110,
     R(0, 0, 270, 110, '#e3f2fd', 4), R(0, 92, 270, 18, '#a5d6a7'), ucak(92, 34, 1.2), ucak(222, 24, .22), kisi(28, 104, MAVI, .75, sag='yukari'),
     T(92, 70, 'yakın uçak', 9.5, KOYU), T(222, 38, 'uzak uçak', 9.5, KOYU))
ekle('gunes-dunya-donme', "Güneş ve Dünya; ikisinin önünde de kendi çevresinde dönmeyi gösteren eğri oklar", 260, 104,
     gunes(70, 50, 30, False), L(70, 10, 70, 92, '#5d4037', 1.2), donme_oku(70, 50, 40, 12),
     L(196, 22, 196, 78, '#5d4037', 1.2), dunya(196, 50, 18), donme_oku(196, 50, 27, 8), T(70, 102, 'Güneş', 10, w=700), T(196, 102, 'Dünya', 10, w=700))
ekle('gunes-leke-3gun', "Üç günde çekilen Güneş fotoğrafları: leke 1. gün solda, 2. gün ortada, 3. gün sağda", 290, 88,
     *(gunes(48 + 97 * i, 36, 28, False, leke=((dx, 0, .14),)) + T(48 + 97 * i, 82, f'{i + 1}. gün', 10, w=700) for i, dx in enumerate((-.55, 0, .55))))
ekle('top-uzaklik', 'Göz, yakındaki ve uzaktaki aynı büyüklükte iki top; gözden toplara çizilen çizgiler uzaktaki top için daha dar açı yapıyor', 290, 104,
     goz(18, 52, 1.2), kesik(28, 52, 86, 36, '#1e88e5'), kesik(28, 52, 86, 68, '#1e88e5'), C(92, 52, 15, TURUNCU, '#bf360c', 1),
     kesik(28, 52, 254, 40, '#43a047'), kesik(28, 52, 254, 64, '#43a047'), C(260, 52, 15, TURUNCU, '#bf360c', 1),
     T(92, 90, 'yakın top', 10, w=700), T(260, 90, 'uzak top', 10, w=700))
tablo('leke-tablo', 'Güneş lekesi gözlem tablosu: gün, saat, leke sayısı ve lekenin yeri', [['Gün', 'Saat', 'Leke sayısı', 'Lekenin yeri'],
      ['1', '09.00', '3', 'sol kenar'], ['2', '09.00', '3', 'sola yakın'], ['3', '09.00', '3', 'orta'], ['4', '09.00', '2', 'sağa yakın']], [44, 60, 82, 96], 'Güneş Lekesi Gözlem Tablosu')
ekle('leke-tartisma', 'Ali, Ece ve Kerem Güneş lekeleri hakkında konuşma balonlarında açıklama yapıyor', 290, 156,
     balon(2, 2, 92, 52, ['Güneş lekeleri', "Güneş'teki", 'deliklerdir.'], (46, 70), b=9), balon(99, 2, 92, 52, ['Lekeler çevresinden', 'daha az sıcak', 'bölgelerdir.'], (145, 70), b=9),
     balon(196, 2, 92, 52, ["Lekeler Ay'ın", "Güneş'e düşen", 'gölgesidir.'], (242, 70), b=9),
     kisi(48, 140, MAVI, .85), kisi(145, 140, PEMBE, .85, uzun=True), kisi(242, 140, YESIL, .85, sac='#212121'),
     T(48, 153, 'Ali', 10, w=700), T(145, 153, 'Ece', 10, w=700), T(242, 153, 'Kerem', 10, w=700))
ekle('gunes-ustten', "Güneş'in üstten görünüşü: dönme yönünü gösteren ok, Dünya'ya bakan yüzde bir leke ve aşağıda Dünya yönü", 230, 150,
     C(100, 64, 46, '#ffca28', '#f4a300', 1.5), P('M44 64A56 56 0 0 0 156 64', st=KIRMIZI, sw=1.8), ok(152, 74, 156, 62, KIRMIZI, 1.8, 6),
     E(100, 104, 6, 3.6, '#8d5a1b'), T(112, 98, 'leke', 9.5, KOYU, 'start', 700), T(100, 60, 'GÜNEŞ', 11, '#6d4c00', w=800), T(100, 74, '(üstten)', 8.5, '#6d4c00'),
     ok(100, 142, 100, 124, MAVI, 1.4, 6), T(112, 146, 'Dünya bu yönde', 9, MAVI, 'start', 700))
kartlar('bilgi-kartlari-gunes', "Güneş hakkında dört bilgi kartı: 1 Güneş, Güneş Sistemi'nin merkezindedir; 2 Güneş ışık ve ısı kaynağıdır; 3 Güneş, Dünya'nın etrafında dolanır; 4 Güneş kendi ekseni etrafında döner",
        ["Güneş, Güneş\nSistemi'nin\nmerkezindedir.", 'Güneş ışık ve ısı\nkaynağıdır.', "Güneş, Dünya'nın\netrafında dolanır.", 'Güneş kendi ekseni\netrafında döner.'])

for _k, _ad in enumerate(('hiç aydınlık kısım görünmüyor', 'sağ kenarında ince aydınlık bir şerit', 'sağ yarısı aydınlık', 'sağ tarafta yarısından fazlası aydınlık',
                          'tamamı aydınlık', 'sol tarafta yarısından fazlası aydınlık', 'sol yarısı aydınlık', 'sol kenarında ince aydınlık bir şerit')):
    ekle(f'evre-{_k}', f"Dünya'dan görünen Ay: {_ad}", 64, 64, evre(32, 32, 27, _k))  # açıklama evrenin adını vermez (şık olarak kullanılıyor)
ekle('ay-krater', "Ay'ın yüzeyi; çukurlardan biri okla gösterilmiş, yanında soru işareti var", 220, 112,
     C(72, 56, 50, '#cfd8dc', '#90a4ae', 1.2), *(C(72 + a, 56 + b, c, '#b0bec5', '#90a4ae', 1) + C(72 + a + c * .2, 56 + b + c * .2, c * .7, '#a7b6bd') for a, b, c in ((-20, -18, 11), (18, 10, 13), (-8, 28, 7), (26, -24, 6), (-30, 14, 5), (4, -34, 4))),
     ok(180, 36, 104, 62, KOYU, 1.4), etiket(192, 32, '?', 13))
ekle('dunya-ay-olcek', "Aynı ölçekte çizilmiş Dünya ve Ay: Ay'ın çapı Dünya'nınkinin yaklaşık dörtte biri kadar", 220, 104,
     dunya(62, 46, 42), ay(168, 50, 12), T(62, 102, 'Dünya', 10, w=700), T(168, 80, 'Ay', 10, w=700), T(216, 12, 'Ölçekli çizim', 8.5, GRI, 'end'))
ekle('ay-model-lamba', 'Ay evreleri modeli: masada yanan lamba, elinde top tutan öğrenci', 260, 116,
     R(6, 86, 64, 6, '#8d6e63'), R(10, 92, 4, 20, '#8d6e63'), R(62, 92, 4, 20, '#8d6e63'), R(34, 66, 4, 20, '#607d8b'), lamba(36, 56, 1.1),
     kisi(200, 112, MAVI, 1.25, sol='one'), C(170, 60, 9, '#eceff1', '#90a4ae', 1), etiket(36, 26, 'lamba', 9.5), etiket(160, 38, 'top', 9.5), etiket(232, 22, 'baş', 9.5))


def ay_hucre(x, k, ust):
    return R(x, 0, 60, 84, '#0d1b2a', 3) + (evre(x + 30, 34, 22, k) if k is not None else T(x + 30, 44, '?', 26, '#fff', w=800)) + T(x + 30, 76, ust, 10, '#fff', w=700)


ekle('ay-gunluk-tablo', "Ay gözlem tablosu: 1. gün Yeni Ay, 8. gün İlk Dördün, 15. gün Dolunay, 22. gün soru işareti", 258, 84,
     *(ay_hucre(66 * i, k, g) for i, (k, g) in enumerate(((0, '1. gün'), (2, '8. gün'), (4, '15. gün'), (None, '22. gün')))))
ekle('ay-model-yeniay', 'Modelin üstten görünüşü: solda lamba, ortada top, sağda topa bakan öğrencinin başı', 250, 100,
     lamba(28, 48, 1.1), isinlar(46, 38, 58, 3, 30), ay(126, 48, 13, 'sol'), kesik(144, 48, 196, 48, GRI), bas_ustten(214, 48, 180),
     T(28, 86, 'lamba', 10, w=700), T(126, 86, 'top', 10, w=700), T(214, 86, 'baş', 10, w=700))
ekle('ay-10gun', "On günlük Ay çizimleri: 2. gün ince hilal, 6. gün yarısı aydınlık, 10. gün yarısından fazlası aydınlık", 240, 84,
     *(R(80 * i, 0, 74, 84, '#0d1b2a', 3) + evre(37 + 80 * i, 36, 24, k) + T(37 + 80 * i, 78, g, 10, '#fff', w=700) for i, (k, g) in enumerate(((1, '2. gün'), (2, '6. gün'), (3, '10. gün')))))
ekle('ay-defter', "Gözlem defterindeki Ay çizimleri: ince hilal, sağ yarısı aydınlık, yarısından fazlası aydınlık, tam yuvarlak; aralarında 5 gün", 290, 84,
     R(0, 0, 290, 84, '#0d1b2a', 3), *(evre(34 + 74 * i, 36, 24, k) + T(34 + 74 * i, 78, f'{i + 1}. çizim', 9.5, '#fff', w=700) for i, k in enumerate((1, 2, 3, 4))),
     *(T(71 + 74 * i, 40, '→', 13, '#ffca28', w=700) for i in range(3)))
_konum = {1: (180, 'sol'), 2: (90, 'sol'), 3: (0, 'sol'), 4: (-90, 'sol')}
ekle('ay-model-4konum', 'Modelin üstten görünüşü: solda lamba, ortada öğrencinin başı; top başın çevresinde 1 (lambaya doğru), 2, 3 (lambanın tersi), 4 konumlarında', 270, 160,
     lamba(26, 80, 1.1), isinlar(44, 55, 105, 4, 26), P('M128 80A54 54 0 1 0 236 80A54 54 0 1 0 128 80', st='#b0bec5', sw=1, ek='stroke-dasharray="4 3"'), bas_ustten(182, 80, 180, 13),
     *(ay(182 + 54 * math.cos(math.radians(a)), 80 + 54 * math.sin(math.radians(a)), 10, 'sol') + numara(182 + 73 * math.cos(math.radians(a)), 80 + 71 * math.sin(math.radians(a)), str(n)) for n, (a, _) in _konum.items()),
     T(26, 113, 'lamba', 10, w=700), T(26, 125, '(Güneş)', 9, GRI))
ekle('ay-iki-hafta', "Bu akşam görülen Ay: sağ yarısı aydınlık; yaklaşık 2 hafta sonra görülecek evre soru işareti", 230, 90,
     R(0, 0, 230, 90, '#0d1b2a', 4), evre(50, 40, 26, 2), T(50, 82, 'bu akşam', 10, '#fff', w=700), ok(92, 40, 138, 40, '#ffca28', 1.6), T(115, 32, '2 hafta', 9, '#ffca28', w=700),
     C(180, 40, 26, 'none', '#90a4ae', 1.2, ), T(180, 50, '?', 28, '#fff', w=800), T(180, 82, '2 hafta sonra', 10, '#fff', w=700))

ekle('gece-gunduz', "Soldan Güneş ışınları gelen Dünya: sol yarısı aydınlık, sağ yarısı karanlık; Dünya'nın önünde dönme oku", 220, 100,
     isinlar(4, 22, 78, 4, 50), dunya(130, 50, 32, 'sag'), L(130, 8, 130, 92, '#5d4037', 1.1), donme_oku(130, 50, 42, 12), T(30, 96, 'Güneş ışınları', 9.5, '#b07d00', w=700))
ekle('dunya-yorunge', "Ortada Güneş, çevresindeki yörüngede Dünya ve dolanma yönünü gösteren ok", 250, 110,
     E(125, 55, 108, 42, 'none', '#90a4ae', 1.2), gunes(125, 55, 20, True), dunya(233, 55, 11), ok(196, 92, 212, 86, KIRMIZI, 1.8, 7), ok(54, 18, 38, 24, KIRMIZI, 1.8, 7),
     T(125, 104, 'Güneş', 10, w=700), T(233, 80, 'Dünya', 10, w=700))
ekle('dunya-kl', 'Soldan Güneş ışınları gelen Dünya; aydınlık tarafta K, karanlık tarafta L noktası', 230, 100,
     isinlar(4, 22, 78, 4, 50), dunya(140, 50, 36, 'sag'), C(112, 40, 4, KIRMIZI, '#fff', 1.2), T(100, 36, 'K', 12, KIRMIZI, w=800), C(166, 60, 4, KIRMIZI, '#fff', 1.2), T(188, 66, 'L', 12, KIRMIZI, w=800))
ekle('kure', "Ayaklı bir küre: Dünya'nın küçültülmüş modeli", 120, 120,
     P('M60 112H30Q40 104 60 104Q80 104 90 112Z', '#8d6e63'), R(57, 92, 6, 12, '#8d6e63'), P('M24 64A40 40 0 0 0 92 88', st='#b0884b', sw=3), dunya(60, 54, 36), L(32, 24, 88, 84, '#5d4037', 1.4))
ekle('ali-model', "Ali'nin modelindeki iki malzeme: Ay için basketbol topu, Dünya için tenis topu", 230, 100,
     C(62, 48, 38, '#ef6c00', '#bf360c', 1.2), P('M24 48H100M62 10V86M36 20Q58 48 36 76M88 20Q66 48 88 76', st='#5d2a00', sw=1.4), T(62, 98, 'Ay', 11, w=800),
     C(176, 62, 16, '#d4e157', '#9e9d24', 1.2), P('M162 54Q176 62 162 70M190 54Q176 62 190 70', st='#fff', sw=1.6), T(176, 98, 'Dünya', 11, w=800))
ekle('dunya-iki-ulke', "Soldan Güneş ışınları gelen Dünya; aydınlık tarafta Türkiye, tam öbür tarafta soru işaretli bir ülke", 240, 100,
     isinlar(4, 22, 78, 4, 50), dunya(140, 50, 36, 'sag'), C(106, 44, 4, KIRMIZI, '#fff', 1.2), T(100, 24, 'Türkiye', 9.5, KOYU, 'end', 700), L(100, 28, 105, 40, KOYU, .8),
     C(174, 56, 4, KIRMIZI, '#fff', 1.2), T(200, 60, '?', 15, KOYU, w=800))
ekle('ay-gunes-aci', "Gözden çıkan iki çizgi yakındaki küçük Ay'ın ve çok uzaktaki büyük Güneş'in kenarlarına değiyor (ölçekli değil)", 290, 120,
     goz(14, 60, 1.1), L(22, 60, 280, 8, '#90a4ae', 1, 'stroke-dasharray="4 3"'), L(22, 60, 280, 112, '#90a4ae', 1, 'stroke-dasharray="4 3"'),
     ay(70, 60, 9), T(70, 84, 'Ay', 10, w=700), C(282, 60, 50, '#ffca28', '#f4a300', 1.2), T(258, 64, 'Güneş', 10, '#6d4c00', 'end', 800), T(160, 118, '(ölçekli değil)', 8.5, GRI))
ekle('fener-kure', 'Karanlık odada el feneriyle aydınlatılan küre; kürenin fenere bakan yüzü aydınlık, öbür yüzü karanlık; küre dönüyor', 250, 100,
     R(0, 0, 250, 100, '#263238', 4), P('M56 50L140 14V86Z', '#fff59d55'), fener(56, 50, 1.3), dunya(176, 50, 34, 'sag'), L(176, 8, 176, 92, '#bcaaa4', 1.1), donme_oku(176, 50, 44, 12, '#ff8a65'))
ekle('rol-model', 'Üç öğrencinin modeli (üstten): 1 ortada, 2 büyük çember üzerinde, 3 de 2’nin çevresindeki küçük çemberde', 240, 130,
     C(120, 65, 54, 'none', '#90a4ae', 1.2), C(174, 65, 22, 'none', '#90a4ae', 1, ), bas_ustten(120, 65, 0, 12), bas_ustten(174, 65, 0, 9), bas_ustten(196, 65, 0, 6),
     numara(120, 46, '1'), numara(162, 44, '2'), numara(214, 50, '3'), ok(80, 104, 68, 94, KIRMIZI, 1.6, 6))
tablo('gok-cismi-tablo', 'Gök cismi tablosu: A kendi ışığını üretir ve en büyüktür; B kendi etrafında 1 günde döner; C, B’nin etrafında dolanır',
      [['Gök cismi', 'Özellik'], ['A', 'Kendi ışığını üretir, en büyüktür.'], ['B', 'Kendi etrafında 1 günde döner.'], ['C', "B'nin etrafında dolanır."]], [70, 210])
ekle('yanlis-model', "Bir öğrencinin modeli: ortada Güneş, Güneş'in etrafında Ay, Ay'ın etrafında Dünya dolanıyor", 250, 120,
     C(110, 60, 52, 'none', '#90a4ae', 1.2), gunes(110, 60, 18, True), C(162, 60, 24, 'none', '#90a4ae', 1), ay(162, 60, 8), dunya(186, 60, 6),
     T(110, 92, 'Güneş', 10, w=700), T(158, 82, 'Ay', 9.5, w=700), T(212, 50, 'Dünya', 9.5, w=700), L(194, 56, 202, 52, KOYU, .7))
ekle('defne-model', "Defne'nin modeli: Güneş için karpuz, Dünya için portakal, Ay için mandalina", 270, 112,
     E(60, 48, 46, 38, '#43a047', '#1b5e20', 1.2), *(P(f'M{60 + d} 12Q{60 + d * 1.6} 48 {60 + d} 84', st='#1b5e20', sw=2) for d in (-24, 0, 24)), T(60, 98, 'karpuz', 10, w=700), T(60, 110, '(Güneş)', 9.5, GRI),
     C(158, 62, 18, '#fb8c00', '#e65100', 1), P('M158 44l3 -5', st='#33691e', sw=2), T(158, 98, 'portakal', 10, w=700), T(158, 110, '(Dünya)', 9.5, GRI),
     C(236, 68, 12, '#ffa726', '#e65100', 1), P('M236 56l2 -4', st='#33691e', sw=2), T(236, 98, 'mandalina', 10, w=700), T(236, 110, '(Ay)', 9.5, GRI))
ekle('fener-kure-isaret', 'El feneriyle aydınlatılan dönen küre; Türkiye’yi gösteren kırmızı işaret kürenin ışık almayan tarafında', 250, 100,
     R(0, 0, 250, 100, '#263238', 4), P('M56 50L140 14V86Z', '#fff59d55'), fener(56, 50, 1.3), dunya(176, 50, 34, 'sag', (.6, -.1)), L(176, 8, 176, 92, '#bcaaa4', 1.1),
     donme_oku(176, 50, 44, 12, '#ff8a65'), T(226, 22, 'işaret', 9.5, '#fff', w=700), L(218, 26, 200, 44, '#fff', .8))
ekle('model-tartisma', 'Zeynep, Burak ve Selin modeller hakkında konuşma balonlarında görüş bildiriyor', 290, 156,
     balon(2, 2, 92, 52, ['Model', 'gerçeğin', 'aynısıdır.'], (46, 70), b=9), balon(99, 2, 92, 52, ['Model yeni', 'bilgilerle', 'yenilenebilir.'], (145, 70), b=9),
     balon(196, 2, 92, 52, ['Modelin', 'sınırlılıkları', 'olabilir.'], (242, 70), b=9),
     kisi(48, 140, PEMBE, .85, uzun=True), kisi(145, 140, MAVI, .85), kisi(242, 140, MOR, .85, uzun=True, sac='#212121'),
     T(48, 153, 'Zeynep', 10, w=700), T(145, 153, 'Burak', 10, w=700), T(242, 153, 'Selin', 10, w=700))

# ---------- 2. ünite: Kuvvet, kütle-ağırlık, sürtünme ----------
def cetvel(x, y, uz, s=1, dikey=False, cm=None):
    ic = [R(0, 0, uz, 14, '#fff59d', 1.5, '#c0a000', 1)]
    n = cm or int(uz // 10)
    ic += [L(4 + i * (uz - 8) / n, 0, 4 + i * (uz - 8) / n, 6 if i % 5 else 9, KOYU, .7) for i in range(n + 1)]
    return f'<g transform="translate({x} {y}) rotate({90 if dikey else 0}) scale({s})">' + ''.join(ic) + '</g>'


def yuk_kutu(x, y, s, r='#90a4ae', w=30, h=22):
    return R(x - w / 2, y, w, h, r, 3, '#546e7a', 1) + T(x, y + h / 2 + 3.5, s, 9.5, '#fff' if r not in ('#90a4ae', '#cfd8dc', '#ffe082') else KOYU, w=700)


def elma(x, y, s=1, r='#e53935'):
    return GR(x, y, s, P('M0 -2Q-11 -4 -11 -13Q-10 -22 -2 -19Q0 -18 2 -19Q10 -22 11 -13Q11 -4 0 -2Z', r, '#8e1b1b', .8), P('M0 -19Q1 -24 3 -26', st='#5d4037', sw=1.4), P('M2 -22Q7 -26 9 -21Q5 -20 2 -22Z', '#43a047'))


def armut(x, y, s=1):
    return GR(x, y, s, P('M0 -2Q-10 -3 -10 -11Q-10 -17 -5 -20Q-4 -27 0 -28Q4 -27 5 -20Q10 -17 10 -11Q10 -3 0 -2Z', '#cddc39', '#827717', .8), P('M0 -28L1 -32', st='#5d4037', sw=1.4))


def agirlik(s='200 g', r='#78909c'):
    """Terazi kefesine konan ağırlık (kefenin ortası 0,0)."""
    return P('M-11 -2L-8 -16H8L11 -2Z', r, '#455a64', .8) + R(-4, -20, 8, 4, r, 1) + T(0, -6, s, 7, '#fff', w=700)


def astronot(x, y, s=1, aci=0):
    return f'<g transform="translate({x} {y}) rotate({aci}) scale({s})">' + ''.join([
        R(-9, -40, 18, 24, '#eceff1', 6, '#90a4ae', 1), R(-14, -38, 6, 16, '#cfd8dc', 2, '#90a4ae', .8),
        P('M-6 -16V-2M6 -16V-2', st='#eceff1', sw=7), P('M-6 -16V-2M6 -16V-2', st='#90a4ae', sw=.6),
        P('M-9 -34L-17 -24M9 -34L17 -26', st='#eceff1', sw=5.5), C(0, -50, 11, '#eceff1', '#90a4ae', 1), P('M-7 -53Q0 -58 7 -53V-47Q0 -43 -7 -47Z', '#ffb300', '#8d6e00', .7)]) + '</g>'


ekle('arac-dinamometre', 'Halkalı, içinde yay ve ölçek bulunan, altında kanca olan ölçme aracı', 80, 96, dinamometre(30, 8, 10, 0, 2, h=66))
ekle('arac-termometre', 'Kırmızı sıvılı, dereceli cam boru şeklindeki ölçme aracı', 80, 96, termometre(36, 86, 30, 0, 50, 78, 10))
ekle('arac-terazi', 'İki kefeli, ortadan dayanaklı ölçme aracı', 80, 96, terazi(40, 92, 0, s=.62))
ekle('arac-cetvel', 'Üzerinde santimetre çizgileri olan düz ölçme aracı', 80, 96, cetvel(8, 40, 64, cm=10))
ekle('hamur', 'Önce yuvarlak bir oyun hamuru, sonra elle sıkılıp ezilmiş ve basıklaşmış hamur', 240, 84,
     E(48, 46, 26, 24, '#ff8a80', '#c62828', 1), T(48, 82, 'önce', 10, w=700), ok(92, 46, 138, 46, KOYU, 1.6), T(115, 38, 'elle sıkılıyor', 9, GRI),
     P('M160 58Q160 38 196 40Q232 38 232 58Q196 66 160 58Z', '#ff8a80', '#c62828', 1), *(P(f'M{176 + 10 * i} 44q3 6 0 10', st='#c62828', sw=.8) for i in range(4)), T(196, 82, 'sonra', 10, w=700))
ekle('dinamometre-ab-yay', 'İki dinamometre: A’nın yayı ince, B’nin yayı kalın', 200, 158,
     dinamometre(60, 18, 10, 0, 1, h=104, etiket_her=2, ad='A'), dinamometre(150, 18, 10, 0, 1, h=104, kalin=True, etiket_her=2, ad='B'),
     T(60, 154, 'ince yaylı', 9.5, GRI), T(150, 154, 'kalın yaylı', 9.5, GRI))
ekle('dinamometre-iki-yuk', 'Aynı dinamometreye önce hafif bir cisim, sonra ağır bir cisim asılmış; ağır cisimde yay daha uzun', 200, 186,
     dinamometre(60, 10, 10, 2, 1, h=110, etiket_her=2, yuk='hafif', ad=''), dinamometre(150, 10, 10, 6, 1, h=110, etiket_her=2, yuk='ağır', yuk_r='#546e7a'))
ekle('dinamometre-10n-30n', 'En çok 10 N ölçebilen dinamometre ve yanında 30 N ağırlığında bir kutu', 200, 160,
     dinamometre(60, 22, 10, 0, 1, h=120, etiket_her=2, ad='en çok 10 N'), R(122, 96, 52, 40, '#8d6e63', 3, '#5d4037', 1), T(148, 121, '30 N', 12, '#fff', w=800), L(110, 136, 190, 136, GRI, 1))


def lastik_panel(x, n, uz, birim=12):
    ic = [R(x, 6, 66, 6, '#8d6e63'), cetvel(x + 58, 14, 96, 1, True, 8)]
    alt = 30 + uz * birim if uz is not None else 30 + 7 * birim
    ic.append(P(f'M{x + 26} 12V{alt}M{x + 32} 12V{alt}', st='#e57373' if uz is not None else '#e5737388', sw=2))
    ic.append(P(f'M{x + 22} {alt}H{x + 36}L{x + 33} {alt + 9}H{x + 25}Z', '#bcaaa4', '#6d4c41', .8))
    ic += [C(x + 25 + 4 * (i % 2), alt + 4 - 5 * (i // 2), 2.6, '#1e88e5') for i in range(n)]
    ic.append(T(x + 30, 136, f'{n} bilye', 9.5, w=700))
    ic.append(T(x + 30, 150, (f'{uz} cm uzadı' if uz else 'uzama yok') if uz is not None else '? cm', 9, KIRMIZI if uz is None else GRI, w=700 if uz is None else 400))
    return ''.join(ic)


ekle('lastik-bilye', 'Lastikli dinamometre modeli: 0 bilyede uzama yok, 1 bilyede 2 cm, 2 bilyede 4 cm uzama; 3 bilyede soru işareti', 290, 154,
     *(lastik_panel(4 + 72 * i, n, u) for i, (n, u) in enumerate(((0, 0), (1, 2), (2, 4), (3, None)))))
ekle('kafa-vurus', 'Futbolcu gelen topa kafa vuruyor; topun geliş yolu ve çarpıştıktan sonra başka yöne giden yolu oklarla gösterilmiş', 240, 110,
     R(0, 96, 240, 14, '#a5d6a7'), kisi(120, 100, KIRMIZI, 1.25), kesik(12, 30, 106, 40, GRI, 1.2), ok(80, 37, 104, 40, GRI, 1.2), C(110, 33, 6, '#fff', KOYU, 1), kesik(116, 30, 200, 6, KIRMIZI, 1.2), ok(186, 10, 214, 2, KIRMIZI, 1.4),
     T(30, 22, 'gelen top', 9, GRI), T(210, 24, 'giden top', 9, KIRMIZI))
tablo('dinamometre-tablo', 'Dinamometreye asılan cisimler ve gösterilen değerler: kalem 1 N, kitap 6 N, su şişesi 5 N, silgi 0,5 N',
      [['Asılan cisim', 'Gösterilen değer'], ['Kalem', '1 N'], ['Kitap', '6 N'], ['Su şişesi', '5 N'], ['Silgi', '0,5 N']], [120, 120])
ekle('dinamometre-7', 'Ölçeği 0-10 N arasında, iki çizgi arası 1 N olan dinamometre; ibre bir çizginin hizasında', 130, 194,
     dinamometre(50, 10, 10, 7, 1, h=130, etiket_her=2, yuk='', yuk_r='#8d6e63'), T(96, 30, 'N', 10, GRI))
ekle('dinamometre-sifir', 'Aynı dinamometrenin boşken ibresi 1’i, cisim asılınca 5’i gösteriyor', 220, 186,
     dinamometre(60, 10, 10, 1, 1, h=110, etiket_her=1), T(60, 176, 'boşken', 10, w=700), dinamometre(160, 10, 10, 5, 1, h=110, etiket_her=1, yuk='', yuk_r='#8d6e63'), T(160, 182, 'cisim asılınca', 10, w=700))
ekle('model-gercek', 'Aynı cisim gerçek dinamometreye asılınca 3 N, öğrencinin lastikli modeline asılınca 5 N gösteriyor', 230, 186,
     dinamometre(60, 16, 10, 3, 1, h=110, etiket_her=1, yuk='', yuk_r='#8d6e63', ad='gerçek'), dinamometre(170, 16, 10, 5, 1, h=110, etiket_her=1, yuk='', yuk_r='#8d6e63', ad='model'))
ekle('market-arabasi', 'İki çocuk bir market arabasını aynı yöne doğru itiyor; iki kuvvet oku da aynı yönde', 260, 110,
     R(0, 96, 260, 14, '#cfd8dc'), P('M120 46H210L200 82H128Z', '#90caf9', '#1565c0', 1.4), *(L(128 + 12 * i, 48, 132 + 10 * i, 80, '#1565c0', .7) for i in range(7)),
     P('M120 46L112 34H104', st='#1565c0', sw=2), C(138, 90, 5, '#37474f'), C(196, 90, 5, '#37474f'), kisi(90, 100, YESIL, 1, sag='one'),
     L(210, 52, 219, 62, '#6d4c41', 1.4), kisi(240, 100, TURUNCU, 1, sol='yan'), ok(66, 20, 106, 20, KIRMIZI, 2), ok(222, 20, 256, 20, KIRMIZI, 2),
     T(86, 12, 'itiyor', 9, KIRMIZI), T(238, 12, 'çekiyor', 9, KIRMIZI))
ekle('iki-dinamometre-ab', 'İki dinamometre: A ince yaylı, en çok 5 N ölçer; B kalın yaylı, en çok 50 N ölçer', 210, 170,
     dinamometre(60, 18, 5, 0, .5, h=116, etiket_her=1, ad='A'), dinamometre(155, 18, 50, 0, 5, h=116, kalin=True, etiket_her=10, ad='B'),
     T(60, 166, 'ince yay · en çok 5 N', 8.5, GRI), T(155, 166, 'kalın yay · en çok 50 N', 8.5, GRI))
sutun('lastik-sutun', 'Lastikli model: 1 bilyede 2 cm, 2 bilyede 4 cm, 3 bilyede 6 cm, 4 bilyede 15 cm uzama', 'Lastiğin Uzaması', [('1 bilye', 2), ('2 bilye', 4), ('3 bilye', 6), ('4 bilye', 15)], 16, 4, 'cm', renkler=[TURKUAZ, TURKUAZ, TURKUAZ, TURUNCU])
grafik('lastik-grafik', 'Lastikli dinamometre modeli: 0 bilyede 0 cm, 1 bilyede 3 cm, 2 bilyede 6 cm, 3 bilyede 9 cm uzama', 'Bilye Sayısı ve Lastiğin Uzaması',
       ['0', '1', '2', '3'], [('', MAVI, [0, 3, 6, 9])], 0, 10, 2, 'bilye sayısı', 'uzama (cm)')
ekle('dinamometre-45', 'Bölmeleri 1 N olan dinamometre; ibre iki çizginin tam ortasında', 130, 200,
     dinamometre(50, 10, 10, 4.5, 1, h=136, etiket_her=1, yuk='', yuk_r='#8d6e63'), T(96, 30, 'N', 10, GRI))

ekle('dunya-ay-kutu', "Dünya'daki 3 kg'lık kutu Ay'a götürülüyor; Ay'daki kutunun üzerinde soru işareti", 260, 100,
     P('M0 100V70Q65 50 130 70V100Z', '#4fa3d1'), P('M10 78Q40 64 70 64L78 72Q48 70 10 84Z', '#6cbf5a'), yuk_kutu(64, 38, '3 kg', '#8d6e63', 38, 24), T(30, 96, 'Dünya', 10, '#fff', w=700),
     ok(108, 40, 150, 40, KOYU, 1.6), P('M140 100V76Q200 56 260 76V100Z', '#cfd8dc', '#90a4ae', 1), C(170, 86, 5, '#b0bec5'), C(232, 84, 4, '#b0bec5'), yuk_kutu(200, 44, '? kg', '#8d6e63', 38, 24), T(230, 96, 'Ay', 10, w=700))
ekle('dinamometre-dunya-ay', "Aynı cisim Dünya'da dinamometreyle 60 N, Ay'da 10 N ölçülüyor", 220, 186,
     dinamometre(60, 16, 80, 60, 10, h=110, etiket_her=20, yuk='', yuk_r='#8d6e63', ad="Dünya'da"), dinamometre(165, 16, 80, 10, 10, h=110, etiket_her=20, yuk='', yuk_r='#8d6e63', ad="Ay'da"))
ekle('terazi-denge', 'Eşit kollu terazinin bir kefesinde elma, öbür kefesinde armut; terazi dengede', 180, 104, terazi(90, 100, 0, elma(0, 0, .8), armut(0, 0, .85)))
ekle('astronot-zipla', "Ay yüzeyinde zıplayarak ilerleyen astronot; zıplama yolu kesik çizgiyle gösterilmiş", 240, 110,
     R(0, 0, 240, 110, '#0d1b2a', 4), P('M0 110V86Q60 80 120 88T240 84V110Z', '#b0bec5'), C(60, 96, 6, '#90a4ae'), C(190, 94, 4, '#90a4ae'),
     P('M30 86Q80 0 130 86Q160 40 196 80', st='#fff', sw=1, ek='stroke-dasharray="4 3"'), astronot(110, 66, .9, 12), C(214, 20, 10, '#4fa3d1'))
ekle('dinamometre-60n', "Dünya'da dinamometreye asılan cisim; dinamometre 60 N gösteriyor", 130, 186, dinamometre(50, 10, 80, 60, 10, h=120, etiket_her=20, yuk='', yuk_r='#8d6e63'), T(98, 26, 'N', 10, GRI))
ekle('terazi-elma-200', "Eşit kollu terazinin sol kefesinde elma, sağ kefesinde 200 g'lık ağırlık; terazi elmanın olduğu tarafa eğilmiş", 180, 112,
     terazi(90, 106, -12, elma(0, 0, .9), agirlik('200 g')))
ekle('iki-kutu-ab', 'Aynı yerde dinamometreyle ölçülen iki kutu: A kutusu 30 N, B kutusu 15 N', 220, 186,
     dinamometre(60, 16, 40, 30, 5, h=110, etiket_her=10, yuk='A', yuk_r='#8d6e63'), dinamometre(165, 16, 40, 15, 5, h=110, etiket_her=10, yuk='B', yuk_r='#8d6e63'))
tablo('oyuncak-tablo', "Bir oyuncağın ağırlığı: Dünya'da 12 N, Ay'da 2 N", [['Ölçüldüğü yer', 'Ağırlık'], ["Dünya", '12 N'], ["Ay", '2 N']], [130, 100], 'Oyuncağın Ağırlığı')
ekle('baskul', 'Banyo baskülü; ekranında 38 yazıyor', 160, 110, R(20, 30, 120, 74, '#eceff1', 14, '#90a4ae', 1.5), R(52, 40, 56, 24, '#263238', 4), T(80, 58, '38', 15, '#80deea', w=700),
     E(55, 86, 18, 10, '#cfd8dc'), E(105, 86, 18, 10, '#cfd8dc'))
tablo('astronot-tablo', "Astronotun ölçümleri: Dünya'da kütle 70 kg, ağırlık 700 N; Ay'da kütle ve ağırlık soru işareti",
      [['', 'Kütle', 'Ağırlık'], ["Dünya'da", '70 kg', '700 N'], ["Ay'da", '?', '?']], [90, 80, 80])
ekle('kutle-tartisma', 'Ayşe ve Kerem astronotun kütlesi ve ağırlığı hakkında konuşuyor', 270, 150,
     balon(4, 4, 124, 54, ["Ay'a giden astronot", 'zayıflar, kütlesi', 'azalır.'], (60, 76), b=9.5), balon(142, 4, 124, 54, ['Astronotun sadece', 'ağırlığı azalır.'], (208, 76), b=9.5),
     kisi(60, 136, PEMBE, .85, uzun=True), kisi(208, 136, MAVI, .85), T(60, 148, 'Ayşe', 10, w=700), T(208, 148, 'Kerem', 10, w=700))


def kavram(x, y, w, s, r='#e3f2fd', st=MAVI, b=9.5):
    sat = s.split('\n')
    return R(x - w / 2, y - 8 - 6 * (len(sat) - 1), w, 16 + 12 * (len(sat) - 1), r, 6, st, 1.2) + ''.join(T(x, y + 3.5 - 6 * (len(sat) - 1) + 12 * i, t, b, KOYU, w=700) for i, t in enumerate(sat))


ekle('kavram-haritasi-kutle', 'Kavram haritası: Kütle (kg, eşit kollu terazi) ve Ağırlık (N, dinamometre) kutuları; ayrıca hangi kavrama bağlanacağı soru işaretiyle gösterilen Yer çekimi kuvveti kutusu', 290, 132,
     kavram(145, 14, 150, 'Ölçülebilen büyüklükler', '#f5f5f5', GRI), L(110, 22, 70, 44, GRI, 1.1), L(180, 22, 220, 44, GRI, 1.1),
     kavram(70, 52, 90, 'Kütle'), kavram(220, 52, 90, 'Ağırlık'), L(70, 60, 70, 76, GRI), L(220, 60, 220, 76, GRI),
     kavram(70, 90, 110, 'kg\neşit kollu terazi', '#fff', '#90a4ae', 8.5), kavram(220, 90, 110, 'N\ndinamometre', '#fff', '#90a4ae', 8.5),
     kavram(145, 122, 120, 'Yer çekimi kuvveti', '#fff3c4', TURUNCU), kesik(145, 112, 145, 100, TURUNCU, 1.2), T(156, 106, '?', 13, TURUNCU, 'start', 800))

ekle('surtunme-yon', 'Zeminde sağa doğru kayan kutu; kutudan dört yöne çıkan numaralı oklar: 1 sağa, 2 sola, 3 yukarı, 4 aşağı', 260, 118,
     zemin(0, 96, 260, 'parke'), blok(100, 56, 60, 40, '', '#a1887f'), ok(100, 20, 160, 20, GRI, 1.4), T(130, 13, 'hareket yönü', 9.5, GRI),
     ok(160, 76, 214, 76, KIRMIZI, 1.8), numara(226, 76, '1'), ok(100, 76, 46, 76, KIRMIZI, 1.8), numara(34, 76, '2'),
     ok(130, 56, 130, 30, KIRMIZI, 1.8), numara(146, 36, '3'), ok(130, 96, 130, 116, KIRMIZI, 1.8), numara(146, 110, '4'))
ekle('parasut', 'Açık paraşütle yavaşça yere inen paraşütçü', 150, 130, P('M20 50Q75 -10 130 50Q112 42 94 50Q75 40 56 50Q38 42 20 50Z', '#ef5350', '#b71c1c', 1),
     P('M56 50Q75 10 94 50', st='#ffcdd2', sw=1), *(L(x, 50, 75, 86, '#607d8b', .8) for x in (20, 56, 94, 130)), kisi(75, 128, MAVI, .75, 'yukari', 'yukari'), R(0, 126, 150, 4, '#a5d6a7'))
ekle('zincirli-teker', 'Karlı yolda araç tekerleği; lastiğin üzerine çapraz zincirler takılmış', 170, 110, R(0, 92, 170, 18, '#eceff1'), *(C(14 + 23 * i, 96, 4, '#fff') for i in range(8)),
     C(85, 54, 40, '#37474f'), C(85, 54, 20, '#90a4ae', '#607d8b', 2), C(85, 54, 6, '#607d8b'),
     *(P(f'M{85 + 40 * math.cos(math.radians(a)):.1f} {54 + 40 * math.sin(math.radians(a)):.1f}L{85 + 32 * math.cos(math.radians(a + 18)):.1f} {54 + 32 * math.sin(math.radians(a + 18)):.1f}', st='#cfd8dc', sw=2.4) for a in range(0, 360, 30)))


def zemin_sira(i, tur, ad, y0=8, aralik=34):
    y = y0 + i * aralik
    return zemin(60, y + 20, 226, tur) + T(54, y + 29, ad, 10, KOYU, 'end', 700)


ekle('araba-zeminler', 'Aynı oyuncak araba halı, parke ve buz zeminlerde başlangıç çizgisinde', 290, 112,
     *(zemin_sira(i, t, a) + araba(84, 28 + 34 * i, TURUNCU, .9) for i, (t, a) in enumerate((('hali', 'Halı'), ('parke', 'Parke'), ('buz', 'Buz')))), L(102, 4, 102, 110, KIRMIZI, 1, 'stroke-dasharray="3 3"'), T(106, 10, 'başlangıç', 8.5, KIRMIZI, 'start'))
ekle('hizli-tren', 'Ön kısmı sivri yapılmış hızlı tren', 260, 70, R(0, 58, 260, 4, '#90a4ae'), P('M4 52V24H160Q230 24 256 50L254 52Z', '#eceff1', '#546e7a', 1.2), P('M190 28Q226 30 244 44H200Z', '#263238'),
     R(4, 34, 180, 6, KIRMIZI), *(R(14 + 28 * i, 26, 18, 6, '#90caf9', 1) for i in range(6)), *(C(30 + 60 * i, 54, 5, '#37474f') for i in range(4)))
ekle('dolap-tasiyici', 'Ağır bir dolap tekerlekli taşıyıcının üzerinde; bir kişi itiyor', 220, 120, R(0, 108, 220, 12, '#cfd8dc'),
     R(96, 24, 70, 74, '#a1887f', 3, '#5d4037', 1.2), L(131, 28, 131, 94, '#5d4037', 1), C(126, 60, 2, '#5d4037'), C(136, 60, 2, '#5d4037'),
     R(88, 98, 86, 6, '#455a64', 1), C(98, 106, 4, '#263238'), C(164, 106, 4, '#263238'), kisi(82, 108, YESIL, 1.1, sag='one'))
sutun('blok-yuzey-sutun', 'Aynı blok çekilirken dinamometre: camda 2 N, tahtada 4 N, zımparada 8 N', 'Bloğu Çekmek İçin Gereken Kuvvet', [('Cam', 2), ('Tahta', 4), ('Zımpara', 8)], 10, 2, 'N', renkler=['#81d4fa', '#bcaaa4', '#8d6e63'])
sutun('parasut-sure', 'Paraşüt modellerinin düşme süreleri: küçük paraşüt 2 saniye, orta 4 saniye, büyük 6 saniye', 'Paraşüt Modellerinin Düşme Süresi', [('Küçük', 2), ('Orta', 4), ('Büyük', 6)], 8, 2, 'saniye', renkler=[PEMBE, PEMBE, PEMBE])
ekle('blok-zimpara', 'Birinci düzenekte tahta blok masada çekiliyor ve dinamometre 3 N gösteriyor; ikinci düzenekte aynı blok zımpara kâğıdı üzerinde çekiliyor, değer soru işareti', 290, 104,
     zemin(4, 38, 132, 'masa'), blok(16, 16, 40, 22, 'blok'), yatay_dinamometre(56, 27, 3, 10, 56), etiket(96, 10, '3 N', 10), T(70, 66, 'masa üzerinde', 9.5, w=700),
     zemin(152, 38, 132, 'zimpara'), blok(164, 16, 40, 22, 'blok'), yatay_dinamometre(204, 27, 0, 10, 56), etiket(244, 10, '? N', 10, KIRMIZI), T(218, 66, 'zımpara kâğıdı üzerinde', 9.5, w=700),
     T(145, 96, '(Dinamometre sağa doğru sabit hızla çekiliyor.)', 8.5, GRI))


def rampa(x, harf, durum, uz):
    ic = [P(f'M{x} 90L{x + 84} 90L{x} 40Z', '#d7ccc8', '#8d6e63', 1), f'<g transform="rotate(30.8 {x + 24} {54})">', blok(x + 12, 40, 22, 14, ''), '</g>']
    if uz:
        ic.append(ok(x + 40, 54, x + 40 + uz * .86, 54 + uz * .51, KIRMIZI, 1.6, 6))
    ic += [T(x + 42, 104, harf, 11, w=800), T(x + 42, 116, durum, 9, GRI)]
    return ''.join(ic)


ekle('uc-rampa', 'Aynı kutu üç rampada: A rampasında hiç kaymıyor, B rampasında yavaş, C rampasında hızlı kayıyor', 290, 120,
     rampa(4, 'A', 'kaymıyor', 0), rampa(100, 'B', 'yavaş kayıyor', 18), rampa(196, 'C', 'hızlı kayıyor', 40))
ekle('blok-kalem', 'Birinci düzenekte blok masada 5 N ile, ikinci düzenekte altına 4 kalem konulan blok 1 N ile çekiliyor', 290, 84,
     zemin(4, 40, 132, 'masa'), blok(16, 18, 40, 22, 'blok'), yatay_dinamometre(56, 29, 5, 10, 56), etiket(96, 10, '5 N', 10), T(70, 68, 'masa üzerinde', 9.5, w=700),
     zemin(152, 40, 132, 'masa'), *(C(166 + 9 * i, 37, 3, '#fbc02d', '#5d4037', .6) for i in range(4)), blok(162, 12, 40, 22, 'blok'), yatay_dinamometre(202, 23, 1, 10, 56), etiket(242, 8, '1 N', 10),
     T(218, 68, 'altında 4 kalem', 9.5, w=700))
ekle('top-zeminler', 'Aynı kuvvetle itilen top: halıda kısa, çimde orta, betonda uzun yol alıyor', 290, 112,
     *(zemin_sira(i, t, a) + C(72, 20 + 34 * i, 6, '#fff', KOYU, 1) + kesik(80, 20 + 34 * i, 80 + u, 20 + 34 * i, KIRMIZI, 1.4) + C(86 + u, 20 + 34 * i, 6, '#fff', KOYU, 1)
       for i, (t, a, u) in enumerate((('hali', 'Halı', 30), ('cim', 'Çim', 90), ('beton', 'Beton', 180)))))

# ---------- 3. ünite: Hücre, destek ve hareket sistemi ----------
def mikroskop_alani(x, y, r, tur, kid):
    """Mikroskopta görülen yuvarlak alan: 'yaprak' (köşeli hücreler, yeşil taneler), 'yanak' (yuvarlak hücreler), 'sogan' (köşeli, yeşilsiz)."""
    ic = [f'<clipPath id="{kid}"><circle cx="{x}" cy="{y}" r="{r}"/></clipPath>', C(x, y, r, '#fbfbf2' if tur != 'yanak' else '#fdf3f5'), f'<g clip-path="url(#{kid})">']
    if tur in ('yaprak', 'sogan'):
        for j in range(-4, 5):
            for i in range(-4, 5):
                cx, cy = x + i * 26 + (j % 2) * 13, y + j * 16
                ic.append(R(cx - 12, cy - 7, 24, 14, '#dcedc8' if tur == 'yaprak' else '#f5efe0', 2, '#7cb342' if tur == 'yaprak' else '#a1887f', 1.6))
                if tur == 'yaprak':
                    ic += [E(cx + a, cy + b, 2.6, 1.6, '#2e7d32') for a, b in ((-7, -3), (6, 3), (-1, 3), (8, -3))]
                else:
                    ic.append(C(cx + 5, cy, 2.2, '#8d6e63'))
    else:
        for i, (a, b) in enumerate(((-22, -18), (12, -24), (-30, 14), (4, 6), (30, 22), (-6, 34), (34, -6))):
            ic.append(P(f'M{x + a - 12} {y + b}Q{x + a - 10} {y + b - 12} {x + a + 2} {y + b - 11}Q{x + a + 13} {y + b - 6} {x + a + 11} {y + b + 4}Q{x + a + 6} {y + b + 12} {x + a - 4} {y + b + 10}Q{x + a - 13} {y + b + 8} {x + a - 12} {y + b}Z', '#f8bbd0', '#c2185b', 1))
            ic.append(C(x + a, y + b, 2.4, '#8e24aa'))
    ic += ['</g>', C(x, y, r, 'none', '#37474f', 4)]
    return ''.join(ic)


def mikroskop(x, y, s=1, adlar=True):
    ic = [P('M-34 0H34L30 -10H-30Z', '#455a64'), P('M14 -10Q30 -40 16 -78', st='#546e7a', sw=9), R(-26, -44, 44, 5, '#37474f', 1),
          R(-6, -104, 12, 40, '#607d8b', 2), R(-4, -114, 8, 10, '#37474f', 1), R(-3, -64, 6, 14, '#90a4ae', 1),
          C(22, -60, 6, '#78909c', '#37474f', 1), C(22, -60, 2.4, '#37474f'), C(-4, -24, 6, '#fff59d', '#f9a825', 1), R(-16, -46, 16, 2, '#b3e5fc')]
    if adlar:
        ic += [L(-4, -112, -46, -112, KOYU, .8), T(-48, -109, 'göz merceği', 9, KOYU, 'end'),
               L(28, -60, 52, -60, KOYU, .8), T(54, -57, 'ayar vidası', 9, KOYU, 'start'),
               L(-26, -42, -46, -50, KOYU, .8), T(-48, -47, 'tabla', 9, KOYU, 'end'),
               L(-10, -24, -46, -24, KOYU, .8), T(-48, -21, 'ışık kaynağı', 9, KOYU, 'end'),
               L(4, -58, 54, -80, KOYU, .8), T(56, -77, 'mercek (objektif)', 9, KOYU, 'start')]
    return GR(x, y, s, *ic)


ekle('hucre-cekirdek-ok', 'Hayvan hücresi; ortadaki yuvarlak yapı soru işaretli bir çizgiyle gösterilmiş', 210, 100, hayvan_hucresi(118, 50, 1, {'cekirdek': '?'}))
ekle('bitki-kloroplast-ok', 'Bitki hücresi; içindeki küçük yeşil yapılardan biri 1 numarayla gösterilmiş', 230, 100, bitki_hucresi(110, 50, 1, {'kloroplast': '1'}))
ekle('bitki-koful-ok', 'Bitki hücresi; ortadaki büyük, içi sıvı dolu yapı 1 numarayla gösterilmiş', 230, 100, bitki_hucresi(110, 50, 1, {'koful': '1'}))
ekle('bitki-hayvan-hucre', 'Solda köşeli bitki hücresi, sağda yuvarlak hayvan hücresi', 290, 116, bitki_hucresi(72, 52, .98), hayvan_hucresi(218, 52, 1),
     T(72, 112, 'Bitki hücresi', 10, w=700), T(218, 112, 'Hayvan hücresi', 10, w=700))
ekle('bitki-duvar-zar', 'Bitki hücresi; en dıştaki kalın tabaka 1, onun hemen içindeki ince tabaka 2 numarayla gösterilmiş', 230, 100, bitki_hucresi(115, 50, 1, {'duvar': '1', 'zar': '2'}))


def zincir_satiri(y, adlar, r, st):
    return ''.join(R(4 + 57 * i, y, 52, 22, r if a != '?' else '#fff3c4', 5, st if a != '?' else TURUNCU, 1.1) + T(30 + 57 * i, y + 15, a, 9.5 if len(a) < 8 else 8.3, KOYU, w=700) + (ok(57 * i + 57, y + 11, 57 * i + 61, y + 11, GRI, 1, 4) if i < 4 else '') for i, a in enumerate(adlar))


ekle('benzetme-zincir', 'Benzetme: ev, mahalle, ilçe, il, ülke dizisinin altında hücre, soru işareti, soru işareti, soru işareti, organizma dizisi', 290, 74,
     zincir_satiri(4, ['Ev', 'Mahalle', 'İlçe', 'İl', 'Ülke'], '#e3f2fd', MAVI), *(L(30 + 57 * i, 27, 30 + 57 * i, 47, GRI, 1, 'stroke-dasharray="2 2"') for i in range(5)),
     zincir_satiri(48, ['Hücre', '?', '?', '?', 'Organizma'], '#e8f5e9', YESIL))
ekle('mikroskop-yaprak', 'Mikroskopta görülen hücreler: köşeli, kalın duvarlı ve içlerinde yeşil küçük taneler var', 130, 130, mikroskop_alani(65, 65, 60, 'yaprak', 'k1'))
ekle('mikroskop-ab', 'Mikroskopta görülen iki örnek: A’da köşeli hücreler ve yeşil küçük yapılar, B’de yuvarlak hücreler, yeşil yapı yok', 270, 132,
     mikroskop_alani(66, 62, 56, 'yaprak', 'k2'), mikroskop_alani(204, 62, 56, 'yanak', 'k3'), T(66, 130, 'A', 12, w=800), T(204, 130, 'B', 12, w=800))
tablo('hucre-karsilastirma-tablo', 'Öğrencinin tablosu: çekirdek bitki hücresinde var, hayvan hücresinde var; hücre duvarı bitkide var, hayvanda yok; mitokondri bitkide var, hayvanda yok; sentrozom bitkide yok, hayvanda var',
      [['Yapı', 'Bitki hücresi', 'Hayvan hücresi'], ['Çekirdek', 'var', 'var'], ['Hücre duvarı', 'var', 'yok'], ['Mitokondri', 'var', 'yok'], ['Sentrozom', 'yok', 'var']], [96, 92, 96])


def kas_hucresi(x, y, s=1, r='#ef9a9a'):
    return GR(x, y, s, P('M-22 0Q-10 -6 0 -6Q10 -6 22 0Q10 6 0 6Q-10 6 -22 0Z', r, '#c62828', .8), C(0, 0, 1.8, '#8e24aa'))


ekle('kas-yapilar', 'Dört yapı: I tek bir kas hücresi, II yan yana kas hücrelerinden oluşan kas dokusu, III kalp, IV kalp ve damarlardan oluşan dolaşım sistemi', 290, 100,
     *(R(73 * i, 0, 68, 80, '#fafafa', 5, '#cfd8dc') + T(34 + 73 * i, 96, n, 11, w=800) for i, n in enumerate(('I', 'II', 'III', 'IV'))),
     kas_hucresi(34, 40, 1.1), *(kas_hucresi(107 + (j % 2) * 11, 16 + 9 * j, .8) for j in range(7)),
     P('M180 30Q180 18 170 18Q160 18 160 32Q160 46 180 62Q200 46 200 32Q200 18 190 18Q180 18 180 30Z', '#e53935', '#b71c1c', 1),
     P('M253 38Q253 30 247 30Q241 30 241 39Q241 48 253 58Q265 48 265 39Q265 30 259 30Q253 30 253 38Z', '#e53935', '#b71c1c', 1),
     P('M247 30Q236 10 222 14M259 30Q270 10 284 14M245 52Q228 64 228 76M261 52Q278 64 278 76M222 14V76M284 14V76', st='#e53935', sw=1.6), P('M226 18V72M280 18V72', st='#1e88e5', sw=1.2))
ekle('mikroskop', 'Mikroskop ve parçaları: göz merceği, mercek, tabla, ayar vidası, ışık kaynağı', 260, 124, mikroskop(120, 120, 1))
ekle('hucre-modeli-kutu', 'Hücre modeli: dış kısım ayakkabı kutusu, içinde poşet, poşetin içinde ceviz, yeşil boncuklar ve büyük su balonu', 290, 124,
     P('M30 24H200L214 36V112H44L30 100Z', '#d7ccc8', '#6d4c41', 1.4), P('M30 24V100L44 112V36Z', '#bcaaa4', '#6d4c41', 1), R(44, 36, 170, 76, '#efebe9', 0, '#6d4c41', 1.4),
     R(54, 44, 150, 60, '#e1f5fe88', 12, '#4fc3f7', 1.4, ), E(146, 72, 32, 20, '#b3e5fcdd', '#0288d1', 1), C(84, 74, 11, '#8d6e63', '#4e342e', 1), P('M76 70q4 -4 8 0t8 0M76 78q4 -4 8 0t8 0', st='#4e342e', sw=.8),
     *(C(px, py, 3.2, '#43a047', '#1b5e20', .6) for px, py in ((70, 54), (102, 52), (108, 92), (188, 52), (190, 92), (66, 94))),
     T(222, 14, 'ayakkabı kutusu', 9, KOYU, 'start'), L(220, 12, 206, 30, KOYU, .7), T(222, 46, 'poşet', 9, KOYU, 'start'), L(220, 43, 202, 50, KOYU, .7),
     T(222, 70, 'su balonu', 9, KOYU, 'start'), L(220, 67, 178, 70, KOYU, .7), T(222, 94, 'yeşil boncuk', 9, KOYU, 'start'), L(220, 91, 194, 92, KOYU, .7),
     T(26, 122, 'ceviz', 9, KOYU, 'start'), L(48, 116, 78, 84, KOYU, .7))
tablo('hucre-veri-tablo', 'Bir hücreyle ilgili veriler: hücre zarı var, hücre duvarı yok, sentrozom var, kloroplast yok', [['Yapı', 'Hücrede'], ['Hücre zarı', 'var'], ['Hücre duvarı', 'yok'], ['Sentrozom', 'var'], ['Kloroplast', 'yok']], [120, 90])


def kafatasi(x, y, s=1, dikis=False):
    ic = [P('M-30 6Q-36 -30 -4 -36Q30 -38 34 -6Q36 10 26 16L24 30Q14 36 2 34L-2 26Q-18 26 -24 18Q-30 14 -30 6Z', '#f5f0e1', '#a1887f', 1.4),
          E(10, 0, 7, 6, '#5d4037'), P('M-4 12L0 6L2 14Z', '#5d4037'), P('M4 24h16M8 24v6M14 24v6', st='#a1887f', sw=1)]
    if dikis:
        ic += [P('M-20 -30l4 4l3 -4l4 4l3 -4l4 4l3 -4l4 4l3 -5l4 4l3 -4', st=KIRMIZI, sw=1.6), P('M-29 -4l4 -3l2 4l4 -3l2 4l4 -3', st=KIRMIZI, sw=1.6)]
    return GR(x, y, s, *ic)


ekle('eklem-ok', 'Kol kemiği ile ön kol kemiklerinin dirsekte birleştiği yer; bu yer soru işaretli okla gösterilmiş', 230, 100,
     kemik(68, 42, 102, 13.7, k=7), kemik(157, 35, 84, -23.6, k=5), kemik(160, 42, 84, -23.6, k=4.5), C(118, 54, 11, '#fff3c4aa', TURUNCU, 1.4), ok(176, 84, 128, 62, KOYU, 1.3), etiket(190, 88, '?', 12))
ekle('uyluk-kemigi', 'Uyluk kemiği: iki ucu şişkin, uzun bir kemik', 230, 64, kemik(115, 28, 200, 0, k=12), T(115, 60, 'uyluk kemiği', 10, w=700))
ekle('kafatasi-eklem', 'Kafatası; kemiklerin birleştiği yerler kırmızı zikzak çizgilerle gösterilmiş', 120, 90, kafatasi(58, 46, 1.15, True))
ekle('omurga', 'Omurganın bir bölümü: üst üste omurlar ve aralarında mavi renkli yumuşak diskler', 120, 130,
     *(R(32, 6 + 24 * i, 56, 18, '#f5f0e1', 5, '#a1887f', 1.2) + P(f'M88 {12 + 24 * i}L104 {18 + 24 * i}L88 {20 + 24 * i}Z', '#f5f0e1', '#a1887f', 1) for i in range(5)),
     *(R(36, 24 + 24 * i, 48, 6, '#81d4fa', 3, '#0288d1', .8) for i in range(4)), T(14, 70, 'omur', 9, KOYU, 'middle'), L(22, 64, 32, 58, KOYU, .7))
ekle('kaburga', 'Göğüs kafesi: ortada göğüs kemiği, iki yanda kavisli kaburgalar; içeride kalp ve akciğerler görülüyor', 200, 130,
     E(76, 66, 26, 40, '#f8bbd0', '#ec407a', 1), E(124, 66, 26, 40, '#f8bbd0', '#ec407a', 1), P('M100 60Q92 52 88 60Q86 70 100 84Q114 70 112 60Q108 52 100 60Z', '#e53935'),
     R(95, 14, 10, 74, '#f5f0e1', 3, '#a1887f', 1.2),
     *(P(f'M95 {20 + 12 * i}Q{56 - 4 * i} {14 + 13 * i} {50 - 2 * i} {36 + 13 * i}Q{56} {50 + 13 * i} {70} {52 + 12 * i}', st='#e8dcc0', sw=3.6) + P(f'M105 {20 + 12 * i}Q{144 + 4 * i} {14 + 13 * i} {150 + 2 * i} {36 + 13 * i}Q{144} {50 + 13 * i} {130} {52 + 12 * i}', st='#e8dcc0', sw=3.6) for i in range(6)),
     T(100, 126, 'göğüs kafesi', 10, w=700))


def canta_kisi(tur):
    k = kisi(40, 96, MAVI, 1.25, sag='asagi')
    if tur == 'iki':
        return R(20, 30, 40, 40, '#e57373', 8, '#c62828', 1) + k + P('M31 44V66M49 44V66', st='#c62828', sw=3)
    if tur == 'tek':
        return k + P('M50 44L30 72', st='#c62828', sw=3) + R(14, 64, 22, 26, '#e57373', 6, '#c62828', 1)
    if tur == 'agir':
        return f'<g transform="rotate(7 40 96)">' + R(14, 18, 52, 58, '#e57373', 8, '#c62828', 1) + R(20, 8, 40, 12, '#90caf9', 1, '#1565c0', .8) + R(24, 0, 34, 9, '#ffe082', 1, '#f9a825', .8) + k + P('M31 44V66M49 44V66', st='#c62828', sw=3) + '</g>'
    return k + L(56, 70, 58, 76, '#c62828', 2) + R(48, 76, 22, 22, '#e57373', 5, '#c62828', 1) + P('M66 70q6 4 4 10M70 64q8 6 6 14', st=GRI, sw=1)


ekle('canta-iki-omuz', 'Sırt çantasının iki askısı iki omzunda olan öğrenci', 80, 100, canta_kisi('iki'))
ekle('canta-tek-omuz', 'Çantasını tek omzuna asmış öğrenci', 80, 100, canta_kisi('tek'))
ekle('canta-agir', 'Çok dolu ve ağır bir çantayı taşırken öne eğilmiş öğrenci', 80, 100, canta_kisi('agir'))
ekle('canta-elde', 'Çantasını elinde sallayarak taşıyan öğrenci', 80, 100, canta_kisi('elde'))


def grup_kutu(x, ad, *ic):
    return R(x, 0, 92, 86, '#fafafa', 5, '#cfd8dc') + T(x + 46, 100, ad, 10, w=800) + ''.join(ic)


ekle('kemik-gruplari', 'Kemik grupları: Grup 1 uyluk kemiği ve kol kemiği; Grup 2 kafatası ve kaburga; Grup 3 el bileği kemikleri', 290, 104,
     grup_kutu(0, 'Grup 1', kemik(46, 26, 76, 0, k=7), kemik(46, 56, 60, 0, k=6), T(46, 82, 'uyluk · kol', 8.5, GRI)),
     grup_kutu(98, 'Grup 2', kafatasi(124, 38, .55), P('M156 14Q178 24 172 62', st='#e8dcc0', sw=6), P('M156 14Q178 24 172 62', st='#a1887f', sw=.6), T(144, 82, 'kafatası · kaburga', 8.5, GRI)),
     grup_kutu(196, 'Grup 3', *(R(214 + 15 * (i % 4), 22 + 15 * (i // 4), 12, 12, '#f5f0e1', 3, '#a1887f', 1) for i in range(8)), T(242, 82, 'el bileği kemikleri', 8.5, GRI)))
ekle('eklem-hareket', 'Üç gözlem: dirsek kolayca bükülüyor, omurga biraz eğiliyor, kafatası kemikleri hiç oynamıyor', 290, 110,
     R(0, 0, 92, 90, '#fafafa', 5, '#cfd8dc'), kemik(36, 30, 50, 10, k=5), kemik(56, 58, 46, -70, k=4.5), P('M74 26A26 26 0 0 1 72 56', st=KIRMIZI, sw=1.6), ok(73, 50, 72, 57, KIRMIZI, 1.6, 5),
     T(46, 104, 'dirsek', 10, w=700),
     R(98, 0, 92, 90, '#fafafa', 5, '#cfd8dc'), *(f'<g transform="rotate({i * 4} 144 84)">' + R(132, 8 + 15 * i, 24, 10, '#f5f0e1', 3, '#a1887f', 1) + '</g>' for i in range(5)), P('M168 20Q178 40 170 60', st=KIRMIZI, sw=1.6), ok(172, 54, 170, 61, KIRMIZI, 1.6, 5),
     T(144, 104, 'omurga', 10, w=700),
     R(196, 0, 92, 90, '#fafafa', 5, '#cfd8dc'), kafatasi(240, 44, .9, True), T(242, 104, 'kafatası', 10, w=700))


def iskelet(x, y, s=1, nolar=True):
    k = '#f5f0e1'
    ic = [kafatasi(0, -168, .55), R(-2, -146, 4, 70, k, 2, '#a1887f', .8),
          *(P(f'M-2 {-138 + 8 * i}Q-26 {-140 + 8 * i} -22 {-124 + 8 * i}M2 {-138 + 8 * i}Q26 {-140 + 8 * i} 22 {-124 + 8 * i}', st='#a1887f', sw=2.4) for i in range(5)),
          P('M-24 -146H24', st='#a1887f', sw=3), kemik(-30, -122, 44, 80, k=3.5), kemik(30, -122, 44, 100, k=3.5), kemik(-34, -82, 38, 85, k=3), kemik(34, -82, 38, 95, k=3),
          P('M-18 -78Q0 -66 18 -78L14 -64Q0 -58 -14 -64Z', k, '#a1887f', 1), kemik(-11, -38, 52, 84, k=4), kemik(11, -38, 52, 96, k=4),
          C(-13, -12, 3.6, '#ffe082', '#a1887f', 1), C(13, -12, 3.6, '#ffe082', '#a1887f', 1), kemik(-14, 14, 46, 90, k=3.5), kemik(14, 14, 46, 90, k=3.5)]
    if nolar:
        ic += [L(14, -170, 44, -176, KOYU, .8), numara(50, -176, '1'), L(22, -128, 44, -134, KOYU, .8), numara(50, -134, '2'),
               L(-12, -40, -40, -44, KOYU, .8), numara(-46, -44, '3'), L(16, -12, 40, -12, KOYU, .8), numara(46, -12, '4')]
    return GR(x, y, s, *ic)


ekle('iskelet-numarali', 'Sadeleştirilmiş insan iskeleti; dört yer numaralanmış: 1 kafatası, 2 kaburgalar, 3 uyluk kemiği, 4 diz', 150, 200, iskelet(75, 166, .88))
ekle('robot-kol', 'Öğrencilerin tasarladığı robot kol: omuz, dirsek ve bilek yerlerinde dönebilen bağlantılar, ucunda tutucu', 260, 110,
     R(10, 94, 50, 12, '#607d8b', 3), R(28, 74, 14, 20, '#78909c', 2), C(35, 72, 8, '#ffb300', '#8d6e00', 1.2), P('M35 72L118 30', st='#90a4ae', sw=11), C(118, 30, 8, '#ffb300', '#8d6e00', 1.2),
     P('M118 30L196 60', st='#90a4ae', sw=9), C(196, 60, 7, '#ffb300', '#8d6e00', 1.2), P('M200 62L224 54M200 62L226 72', st='#546e7a', sw=4), T(118, 14, 'dirsek', 9.5, KOYU, w=700), T(206, 88, 'bilek', 9.5, KOYU, w=700), T(64, 104, 'omuz', 9.5, KOYU, 'start', 700))
ekle('kavram-haritasi-destek', 'Kavram haritası: Destek ve hareket sistemi; altında İskelet (kemik, kıkırdak, eklem) ve Kaslar (iskelet kası, düz kas, X)', 300, 110,
     kavram(150, 14, 170, 'Destek ve hareket sistemi', '#f5f5f5', GRI), L(115, 22, 76, 40, GRI, 1.1), L(185, 22, 226, 40, GRI, 1.1),
     kavram(76, 48, 90, 'İskelet'), kavram(226, 48, 90, 'Kaslar', '#fce4ec', PEMBE),
     *(L(76, 56, x, 76, GRI) + kavram(x, 84, 46, a, '#fff', '#90a4ae', 8.5) for x, a in ((26, 'kemik'), (76, 'kıkırdak'), (126, 'eklem'))),
     *(L(226, 56, x, 76, GRI) + kavram(x, 84, w, a, '#fff' if a != 'X' else '#fff3c4', '#90a4ae' if a != 'X' else TURUNCU, 8.5) for x, w, a in ((176, 60, 'iskelet kası'), (234, 48, 'düz kas'), (280, 32, 'X'))))
tablo('kemik-tablo', 'Öğrencinin sınıflandırma tablosu: uzun kemik kol kemiği; yassı kemik göğüs kemiği; yassı kemik el bileği kemikleri; kısa kemik ayak bileği kemikleri',
      [['Kemik çeşidi', 'Örnek'], ['Uzun kemik', 'Kol kemiği'], ['Yassı kemik', 'Göğüs kemiği'], ['Yassı kemik', 'El bileği kemikleri'], ['Kısa kemik', 'Ayak bileği kemikleri']], [110, 150])

# ---------- 4. ünite: Işık ----------
def isin_her_yon(x, y, r1=16, r2=44, n=12, r='#f9a825'):
    return ''.join(ok(x + r1 * math.cos(math.radians(a)), y + r1 * math.sin(math.radians(a)), x + r2 * math.cos(math.radians(a)), y + r2 * math.sin(math.radians(a)), r, 1.4, 6) for a in range(0, 360, 360 // n))


def dalga(x1, y, x2, r=KIRMIZI, sw=1.6, gen=4):
    n = int((x2 - x1) / 10)
    d = f'M{x1} {y}' + ''.join(f'q2.5 {-gen} 5 0t5 0' for _ in range(n))
    return P(d, st=r, sw=sw)


ekle('lamba-her-yon', 'Ortada yanan bir ampul ve ampulden her yöne çıkan düz oklar', 130, 110, isin_her_yon(65, 55, 18, 50), lamba(65, 55, 1.1))
ekle('duvar-arkasi', 'Bir duvarın iki yanında iki çocuk; birinden diğerine çizilen düz çizgi duvara çarpıp kesiliyor', 270, 110,
     R(0, 100, 270, 10, '#cfd8dc'), R(124, 16, 22, 84, '#bf8b6b', 1, '#8d5a3b', 1), *(L(124, 26 + 12 * i, 146, 26 + 12 * i, '#8d5a3b', .7) for i in range(6)),
     kisi(54, 100, MAVI, 1.2), kisi(214, 100, PEMBE, 1.2, uzun=True), kesik(60, 37, 124, 50, '#f9a825', 1.4), P('M117 43l8 8M125 43l-8 8', st=KIRMIZI, sw=2))
ekle('gorme', 'Lambadan çıkan ışık elmaya, elmadan da çocuğun gözüne giden oklarla gösterilmiş', 270, 110,
     R(30, 18, 4, 26, '#90a4ae'), lamba(32, 18, 1), R(0, 100, 270, 10, '#cfd8dc'), R(110, 74, 60, 26, '#bcaaa4'), elma(140, 74, 1.1),
     ok(42, 26, 132, 58, '#f9a825', 1.6), ok(152, 60, 214, 46, '#f9a825', 1.6), kisi(238, 100, YESIL, 1.2))


def secenek_isin(tur):
    ic = [lamba(18, 30, .9)]
    if tur == 'dogru':
        ic.append(ok(32, 30, 84, 30, '#e65100', 1.8))
    elif tur == 'kivrik':
        ic += [P('M84 10Q50 4 40 24', st='#e65100', sw=1.8), ok(44, 20, 38, 26, '#e65100', 1.8)]
    elif tur == 'daire':
        ic.append(C(18, 30, 24, 'none', '#e65100', 1.8))
    else:
        ic.append(L(32, 30, 84, 30, '#e65100', 1.8))
    return ic


ekle('isin-dogru', 'Lambadan başlayıp düz bir çizgiyle uzaklaşan, ucunda ok olan çizgi', 90, 60, *secenek_isin('dogru'))
ekle('isin-kivrik', 'Uzaktan kıvrılarak lambaya doğru gelen oklu çizgi', 90, 60, *secenek_isin('kivrik'))
ekle('isin-daire', 'Lambanın çevresine çizilmiş bir daire', 90, 60, *secenek_isin('daire'))
ekle('isin-oksuz', 'Lambadan çıkan, ucunda ok olmayan düz çizgi', 90, 60, *secenek_isin('oksuz'))
ekle('deniz-feneri', 'Deniz feneri; fenerden çıkan ışık farklı yönlerdeki üç gemiye ulaşıyor', 290, 120,
     R(0, 0, 290, 120, '#1a2a3a', 4), R(0, 96, 290, 24, '#1f4e79'), P('M134 96L138 40H152L156 96Z', '#eceff1', '#90a4ae', 1), *(R(136 + i * .6, 50 + 16 * i, 18 - i * 1.2, 6, KIRMIZI) for i in range(3)),
     R(136, 30, 18, 10, '#fff59d'), P('M132 30L145 20L158 30Z', KIRMIZI), ok(136, 35, 40, 74, '#fff176', 1.4), ok(154, 35, 250, 70, '#fff176', 1.4), ok(150, 30, 220, 12, '#fff176', 1.4),
     *(GR(gx, gy, gs, P('M-16 0H16L10 8H-10Z', '#90a4ae'), R(-4, -10, 8, 10, '#eceff1')) for gx, gy, gs in ((30, 92, 1), (260, 90, 1), (232, 20, .7))))


def boru_panel(x, y, bukuk):
    ic = [goz(x + 14, y + 30, 1.1)]
    if bukuk:
        ic += [P(f'M{x + 26} {y + 22}H{x + 80}Q{x + 96} {y + 22} {x + 96} {y + 6}', st='#90a4ae', sw=14), P(f'M{x + 26} {y + 22}H{x + 80}Q{x + 96} {y + 22} {x + 96} {y + 6}', st='#eceff1', sw=10),
               lamba(x + 150, y + 30, 1), P(f'M{x + 118} {y + 20}l8 8M{x + 126} {y + 20}l-8 8', st=KIRMIZI, sw=2)]
    else:
        ic += [L(x + 26, y + 30, x + 118, y + 30, '#90a4ae', 14), L(x + 26, y + 30, x + 118, y + 30, '#eceff1', 10), lamba(x + 150, y + 30, 1), ok(x + 136, y + 30, x + 24, y + 30, '#f9a825', 1.2, 5)]
    return ''.join(ic)


ekle('boru-duz-bukuk', 'Üstte düz boru: gözden bakınca boru ucundaki lamba görülüyor. Altta bükülmüş boru: lamba görülmüyor', 236, 120, boru_panel(10, 0, False), boru_panel(10, 60, True),
     T(232, 34, 'görünür', 9, YESIL, 'end', 700), T(232, 94, 'görünmez', 9, KIRMIZI, 'end', 700))


def karton_panel(x, y, kay):
    ic = [mum(x + 186, y + 48, .8), goz(x + 12, y + 28, 1.1)]
    for i, dx in enumerate((50, 100, 150)):
        dy = 12 if (kay and i == 1) else 0
        ic += [R(x + dx - 3, y + 4 + dy, 6, 48, '#bcaaa4', 1, '#795548', .8), R(x + dx - 3, y + 26 + dy, 6, 5, '#fff')]
    ic.append(kesik(x + 22, y + 28, x + 186, y + 28, '#f9a825', 1.2) if not kay else kesik(x + 186, y + 28, x + 103, y + 28, '#f9a825', 1.2))
    return ''.join(ic)


ekle('uc-karton', 'Ortası delikli üç karton, arkada yanan mum ve göz. Üstte kartonlar aynı hizada, altta ortadaki karton aşağı kaydırılmış', 260, 136,
     karton_panel(0, 0, False), T(256, 32, 'görünür', 9, YESIL, 'end', 700), L(0, 64, 260, 64, '#eceff1', 1), karton_panel(0, 70, True), T(256, 102, 'görünmez', 9, KIRMIZI, 'end', 700))
ekle('fener-duvar', 'El feneri duvara yakın tutulunca duvardaki aydınlık alan küçük, uzak tutulunca büyük', 280, 120,
     R(150, 2, 10, 52, '#e0e0e0'), P('M110 28L150 20V36Z', '#fff59d99'), fener(110, 28, 1), E(150, 28, 3, 8, '#fff176'), T(60, 32, 'yakın', 10, w=700),
     L(0, 60, 280, 60, '#eceff1', 1), R(270, 64, 10, 54, '#e0e0e0'), P('M110 91L270 68V114Z', '#fff59d99'), fener(110, 91, 1), E(270, 91, 4, 22, '#fff176'), T(60, 95, 'uzak', 10, w=700))


def cizim_secenek(tur):
    if tur == 'her-yon':
        return isin_her_yon(45, 40, 14, 36, 8, '#e65100') + lamba(45, 40, .9)
    if tur == 'ice':
        return lamba(45, 40, .9) + ''.join(P(f'M{45 + 38 * math.cos(math.radians(a)):.1f} {40 + 30 * math.sin(math.radians(a)):.1f}Q{45 + 30 * math.cos(math.radians(a + 25)):.1f} {40 + 24 * math.sin(math.radians(a + 25)):.1f} {45 + 16 * math.cos(math.radians(a)):.1f} {40 + 14 * math.sin(math.radians(a)):.1f}', st='#e65100', sw=1.6) for a in range(0, 360, 60))
    if tur == 'tek-dalga':
        return lamba(18, 40, .9) + dalga(32, 40, 86, '#e65100')
    return lamba(76, 40, .9) + goz(14, 40, 1.1) + ok(24, 40, 62, 40, '#e65100', 1.6)


ekle('cizim-her-yon', 'Lambadan her yöne çıkan düz oklar', 90, 80, cizim_secenek('her-yon'))
ekle('cizim-ice', 'Lambaya doğru giden kıvrımlı çizgiler', 90, 80, cizim_secenek('ice'))
ekle('cizim-tek-dalga', 'Lambadan tek yöne giden dalgalı çizgi', 90, 80, cizim_secenek('tek-dalga'))
ekle('cizim-gozden', 'Gözden lambaya giden düz ok', 90, 80, cizim_secenek('gozden'))
ekle('cadir', 'Gece içinde fener yanan çadır; çadırın kumaşı aydınlık, dışarıda bir kişi çadıra bakıyor', 260, 110,
     R(0, 0, 260, 110, '#1a2a3a', 4), R(0, 96, 260, 14, '#2e4d2e'), P('M40 96L100 24L160 96Z', '#ffe082', '#f9a825', 1.2), P('M100 24L100 96', st='#f9a825', sw=1),
     C(100, 70, 16, '#fff59d88'), R(96, 70, 8, 12, '#546e7a', 1), C(220, 24, 10, '#cfd8dc'), kisi(214, 98, MAVI, 1.1))
tablo('isik-kaynagi-tablo', 'Öğrencinin gözlem tablosu: el feneri, ateş böceği, Ay ve mum ışık kaynağı olarak işaretlenmiş',
      [['Gözlenen', 'Işık kaynağı mı?'], ['El feneri', '✓'], ['Ateş böceği', '✓'], ['Ay', '✓'], ['Mum', '✓']], [110, 120], 'Gözlem Tablosu')


def tunel_panel(x, y, kivrik):
    ic = [goz(x + 10, y + 26, 1.1)]
    if kivrik:
        ic += [P(f'M{x + 24} {y + 14}H{x + 90}Q{x + 120} {y + 14} {x + 120} {y + 44}H{x + 160}', st='#6d4c41', sw=26), P(f'M{x + 24} {y + 14}H{x + 90}Q{x + 120} {y + 14} {x + 120} {y + 44}H{x + 160}', st='#3e2723', sw=20),
               C(x + 168, y + 44, 9, '#fff59d'), P(f'M{x + 96} {y + 22}l8 8M{x + 104} {y + 22}l-8 8', st=KIRMIZI, sw=2)]
    else:
        ic += [L(x + 24, y + 26, x + 160, y + 26, '#6d4c41', 26), L(x + 24, y + 26, x + 160, y + 26, '#3e2723', 20), C(x + 168, y + 26, 9, '#fff59d'), kesik(x + 160, y + 26, x + 24, y + 26, '#fff59d', 1.2)]
    return ''.join(ic)


ekle('tunel', 'Üstte düz tünel: girişten bakan kişi çıkıştaki ışığı görüyor. Altta kıvrımlı tünel: çıkıştaki ışık görünmüyor', 200, 130,
     tunel_panel(4, 0, False), T(196, 12, 'düz', 9, KOYU, 'end', 700), tunel_panel(4, 62, True), T(196, 76, 'kıvrımlı', 9, KOYU, 'end', 700))


def fener_madde(y, madde, parlak, ad=None):
    renk = {'cam': '#e3f2fdaa', 'buzlu': '#eceff1', 'tahta': '#a1887f', 'tul': '#fafafa'}[madde]
    ic = [fener(28, y, .9), P(f'M28 {y}L92 {y - 14}V{y + 14}Z', '#fff59d99'), R(92, y - 18, 12, 36, renk, 1, '#78909c', 1)]
    if madde == 'buzlu':
        ic += [C(95 + (i * 5) % 8, y - 14 + i * 4, .9, '#b0bec5') for i in range(8)]
    if madde == 'tahta':
        ic += [L(94, y - 10 + 6 * i, 102, y - 8 + 6 * i, '#6d4c41', .7) for i in range(4)]
    if parlak:
        ic.append(P(f'M104 {y - 14}L176 {y - 22}V{y + 22}L104 {y + 14}Z', '#fff59d' + ('aa' if parlak == 2 else '44')))
    ic += [R(176, y - 26, 8, 52, '#e0e0e0', 1, '#9e9e9e', .8), E(180, y, 3, 18, '#fff176' if parlak == 2 else ('#fff9c4' if parlak == 1 else '#455a64'))]
    if ad:
        ic.append(T(98, y + 30, ad, 10, KOYU, w=700))
    return ''.join(ic)


ekle('isik-gecirme-uc', 'El feneri ışığı üç maddeye tutuluyor: K’nin arkasındaki ekran çok aydınlık, L’nin arkasındaki az aydınlık, M’nin arkasındaki karanlık', 200, 190,
     fener_madde(28, 'cam', 2, 'K'), fener_madde(86, 'buzlu', 1, 'L'), fener_madde(144, 'tahta', 0, 'M'), T(180, 186, 'ekran', 9, GRI))
ekle('tul-perde', 'Pencereye asılmış ince, beyaz tül perde; dışarıdaki ağaç perdenin arkasından bulanık görünüyor', 160, 130,
     R(20, 10, 120, 110, '#bbdefb', 2, '#8d6e63', 4), C(70, 60, 22, '#66bb6a'), R(66, 78, 8, 30, '#795548'), R(20, 10, 120, 110, '#ffffffbb'),
     *(L(26 + 12 * i, 12, 28 + 12 * i, 118, '#e0e0e0', 1.2) for i in range(10)), R(14, 4, 132, 6, '#8d6e63', 2))
ekle('buzlu-cam-pencere', 'Banyo penceresinde buzlu cam: ışık içeri giriyor ama dışarıdan içerisi net görünmüyor', 150, 120,
     R(20, 10, 110, 100, '#eceff1', 2, '#90a4ae', 5), *(C(28 + (i * 17) % 96, 18 + (i * 23) % 84, 2.2, '#cfd8dc') for i in range(40)), L(75, 10, 75, 110, '#90a4ae', 4),
     E(52, 60, 16, 26, '#f2c9a166'), C(52, 32, 10, '#f2c9a166'))
ekle('tul-kat', 'Fenerin önüne konan tek kat tülden geçen ışık ekranda parlak; beş kat üst üste tülden geçen ışık çok sönük', 200, 124,
     fener_madde(28, 'tul', 2, '1 kat tül'), fener_madde(86, 'tul', 1, '5 kat tül'), *(R(92 + 2.5 * i, 68, 2, 36, '#e0e0e0', 0, '#bdbdbd', .5) for i in range(5)))
ekle('deniz-derinlik', 'Denizin kesiti: yüzeyde Güneş ışığı var, derine inildikçe ışık azalıyor ve dip karanlık', 200, 140,
     '<defs><linearGradient id="dz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fc3f7"/><stop offset=".55" stop-color="#1565c0"/><stop offset="1" stop-color="#0a1929"/></linearGradient></defs>',
     R(0, 16, 200, 124, 'url(#dz)'), gunes(178, 14, 10, False), *(L(40 + 30 * i, 18, 30 + 30 * i, 70 - 6 * i, '#fff59d', 2 - .3 * i, 'opacity=".8"') for i in range(4)),
     T(6, 34, 'az derin: aydınlık', 9, '#fff', 'start', 700), T(6, 132, 'çok derin: karanlık', 9, '#90caf9', 'start', 700),
     P('M120 80q8 -6 16 0q-8 6 -16 0zM136 80l6 -4v8z', '#ffb74d'))
ekle('sera', 'Bitkilerin yetiştirildiği, üstü örtülü bir sera', 220, 110, R(0, 100, 220, 10, '#8d6e63'), P('M20 100V50Q110 0 200 50V100Z', '#e1f5fe99', '#4fc3f7', 1.4),
     *(P(f'M{20 + 30 * i} 100V{50 - 20 * math.sin(math.pi * i / 6):.0f}', st='#4fc3f7', sw=1) for i in range(1, 6)), *(agac_ for agac_ in [P(f'M{40 + 24 * i} 100v-14', st='#2e7d32', sw=2) + C(40 + 24 * i, 82, 7, '#66bb6a') for i in range(7)]), gunes(200, 14, 9, False))
ekle('kagit-kat-deney', 'Aynı kâğıttan yapılmış 1, 3 ve 6 katlı kâğıtların arkasına el feneri tutuluyor; her birinin önünde ekran var', 200, 164,
     *(fener(28, 24 + 52 * i, .9) + P(f'M28 {24 + 52 * i}L92 {10 + 52 * i}V{38 + 52 * i}Z', '#fff59d99') + ''.join(R(92 + 3 * j, 6 + 52 * i, 2.4, 36, '#fafafa', 0, '#bdbdbd', .6) for j in range(n))
       + R(176, 2 + 52 * i, 8, 44, '#e0e0e0', 1, '#9e9e9e', .8) + T(100, 52 + 52 * i, f'{n} kat', 9.5, KOYU, w=700) for i, n in enumerate((1, 3, 6))), T(180, 160, 'ekran', 9, GRI))
ekle('yazi-xyz', 'Üç maddenin arkasına konan "FEN" yazısı: X’in arkasındaki yazı net, Y’nin arkasındaki bulanık, Z’nin arkasındaki hiç görünmüyor', 270, 104,
     '<defs><filter id="bul"><feGaussianBlur stdDeviation="2.2"/></filter></defs>',
     *(R(4 + 90 * i, 4, 82, 72, '#fff', 4, '#90a4ae', 1) for i in range(3)), T(45, 50, 'FEN', 24, MAVI, w=800), R(4, 4, 82, 72, '#e3f2fd55', 4),
     T(135, 50, 'FEN', 24, MAVI, w=800, ek='filter="url(#bul)"'), R(94, 4, 82, 72, '#eceff1aa', 4), R(184, 4, 82, 72, '#a1887f', 4, '#6d4c41', 1),
     *(T(45 + 90 * i, 96, a, 12, w=800) for i, a in enumerate('XYZ')))
ekle('sut-su', 'Üç bardak su: birincide hiç süt yok, ikincide biraz, üçüncüde daha çok süt var; fener ışığı bardaklardan geçiyor', 296, 100,
     *(fener(8 + 100 * i, 44, .5) + P(f'M{10 + 100 * i} 44L{32 + 100 * i} 36V52Z', '#fff59d99') + kap(32 + 100 * i, 22, 34, 44, .8, c) + P(f'M{66 + 100 * i} 36L{88 + 100 * i} 32V56L{66 + 100 * i} 52Z', '#fff59d' + a)
       + T(49 + 100 * i, 86, s, 9, KOYU, w=700) for i, (c, a, s) in enumerate((('#e3f2fd', 'cc', 'süt yok'), ('#f1f5f8', '66', 'biraz süt'), ('#fbfbfb', '18', 'çok süt')))))
sutun('isik-olcer', 'Işık ölçerle ölçülen, malzemeden geçen ışık: A 100, B 40, C 0, D 95 birim', 'Malzemeden Geçen Işık', [('A', 100), ('B', 40), ('C', 0), ('D', 95)], 100, 20, 'birim', renkler=[SARI])
ekle('cam-kalinlik', 'Kalınlığı 1 cm, 5 cm ve 20 cm olan üç cam levha; her birine aynı fenerle ışık tutuluyor', 280, 90,
     *(fener(14 + 94 * i, 40, .6) + P(f'M{14 + 94 * i} 40L{34 + 94 * i} 30V50Z', '#fff59d99') + R(34 + 94 * i, 16, w, 48, '#b3e5fcaa', 1, '#4fc3f7', 1) + T(34 + 94 * i + w / 2, 80, f'{c} cm', 10, KOYU, w=700)
       for i, (w, c) in enumerate(((3, 1), (12, 5), (46, 20)))))

golge_duzenek('golge-temel', 'Işık kaynağı, top ve ekran; ekrandaki karanlık bölge soru işaretli okla gösterilmiş', 40, 130, 230, 16, uzaklik=False, ek=[ok(276, 24, 240, 50, KOYU, 1.3), etiket(280, 18, '?', 11)])
golge_duzenek('golge-yaklastir', 'Işık kaynağı, top ve ekran düzeneği; top, ok yönünde ışık kaynağına doğru yaklaştırılıyor', 40, 150, 240, 16, uzaklik=False, ek=[ok(150, 30, 104, 30, KIRMIZI, 2), T(130, 22, 'yaklaştırılıyor', 9, KIRMIZI)])
ekle('golge-buyuk-kucuk', 'Aynı düzenekte biri büyük biri küçük iki top; ekrandaki gölgeler soru işaretiyle gösterilmiş', 270, 130,
     *(lamba(30, y, .9) + C(130, y, r, TURUNCU, '#5d4037', 1) + R(220, y - 28, 8, 56, '#e0e0e0', 1, '#9e9e9e', .8) + T(244, y + 5, '?', 15, KOYU, w=800) + T(130, y + 30, a, 9.5, KOYU, w=700)
       for y, r, a in ((30, 16, 'büyük top'), (92, 8, 'küçük top'))))
ekle('el-golge', 'El feneri sabit; el fenere doğru yaklaştırılıyor, duvarda elin gölgesi var', 270, 110,
     R(250, 4, 12, 102, '#e0e0e0', 1, '#9e9e9e', .8), fener(30, 56, 1.1), P('M30 56L250 10V102Z', '#fff59d55'),
     P('M150 46Q146 36 152 34L156 46V30Q158 26 162 30V46V28Q165 24 168 28V48V32Q171 29 174 32V60Q172 74 160 76Q150 76 146 66L136 56Q134 50 140 50Z', TEN, '#a1887f', 1),
     P('M250 30Q246 18 252 14L256 30V8Q258 4 262 8V30', '#37474f'), R(250, 30, 12, 56, '#37474f'), ok(132, 90, 92, 90, KIRMIZI, 2), T(112, 104, 'el yaklaştırılıyor', 9, KIRMIZI))
ekle('golge-oyunu', 'Gölge oyunu: arkada lamba, önde beyaz perde; çubuğa takılı insan biçimli bir tasvir lamba ile perde arasında', 250, 120,
     lamba(30, 50, 1.1), P('M44 50L200 10V100Z', '#fff59d55'), R(200, 6, 10, 98, '#fffde7', 1, '#bcaaa4', 1),
     P('M120 34A7 7 0 1 1 120.1 34ZM114 44H128L132 70H124L122 86H118L116 70H110Z', '#6d4c41'), L(121, 86, 124, 112, '#8d6e63', 2),
     C(205, 28, 8, '#37474f'), P('M198 40H212L216 76H208L206 96H204L202 76H194Z', '#37474f'), T(30, 80, 'lamba', 9.5, w=700), T(205, 116, 'perde', 9.5, w=700), T(146, 112, 'tasvir', 9.5, w=700))
ekle('kup-golge', 'Işık kaynağının önünde bir küp ve ekranda küpün kare şeklindeki gölgesi', 250, 110,
     lamba(30, 52, 1), P('M30 52L224 14V90Z', '#fff59d44'), P('M110 40H136V66H110Z', '#ffb74d', '#e65100', 1), P('M110 40L118 34H144L136 40ZM136 40L144 34V60L136 66Z', '#ffcc80', '#e65100', 1),
     R(224, 4, 10, 100, '#e0e0e0', 1, '#9e9e9e', .8), R(224, 28, 10, 46, '#37474f'), T(30, 84, 'kaynak', 9.5, w=700), T(126, 84, 'küp', 9.5, w=700), T(229, 108, 'ekran', 9.5, w=700))
grafik('golge-grafik', 'Ekran sabitken: cisim kaynaktan 10 cm uzakta gölge 30 cm, 20 cm uzakta 15 cm, 30 cm uzakta 10 cm', 'Cisim-Kaynak Uzaklığı ve Gölge Boyu',
       ['10', '20', '30'], [('', MOR, [30, 15, 10])], 0, 35, 5, 'cisim-kaynak uzaklığı (cm)', 'gölge boyu (cm)')
ekle('cam-tahta-levha', 'Aynı büyüklükte cam levha ve tahta levha, aynı el feneriyle aydınlatılıyor; arkalarındaki ekranda ne oluştuğu soru işaretiyle gösterilmiş', 270, 130,
     *(fener(26, y, .9) + P(f'M26 {y}L226 {y - 26}V{y + 26}Z', '#fff59d44') + R(120, y - 16, 8, 32, r, 1, st, 1) + R(226, y - 28, 8, 56, '#e0e0e0', 1, '#9e9e9e', .8) + T(250, y + 5, '?', 15, KOYU, w=800) + T(124, y + 28, a, 9.5, KOYU, w=700)
       for y, r, st, a in ((30, '#b3e5fcaa', '#4fc3f7', 'cam levha'), (94, '#a1887f', '#6d4c41', 'tahta levha'))))
golge_duzenek('golge-isin-bolge', 'Işık kaynağından topun üst ve alt kenarlarına çizilen iki ışın ekrana uzatılmış; ekranda iki ışın arasında kalan bölge soru işaretiyle gösterilmiş', 40, 140, 240, 16, uzaklik=False,
              ek=[T(262, 68, '?', 15, KIRMIZI, w=800), L(248, 64, 258, 64, KIRMIZI, 1)])
golge_duzenek('golge-ekran-geri', 'Işık kaynağı ve top yerinde duruyor; ekran ok yönünde geriye çekiliyor', 40, 120, 220, 16, uzaklik=False, ek=[ok(234, 18, 274, 18, KIRMIZI, 2), T(254, 12, 'geri', 9, KIRMIZI, w=700)])
tablo('golge-veri', 'Öğrencinin verileri: kaynak-top uzaklığı 15 cm iken gölge 24 cm, 30 cm iken gölge 12 cm, 20 cm iken soru işareti',
      [['Kaynak-top uzaklığı', 'Gölge boyu'], ['15 cm', '24 cm'], ['20 cm', '?'], ['30 cm', '12 cm']], [140, 100], vurgu=(2,))
ekle('vazo-golge', 'Kum saati biçimli vazo ışık kaynağı ile duvar arasında; duvarda kum saati biçimli gölge; vazo ok yönünde kaynağa yaklaştırılıyor', 260, 120,
     lamba(26, 56, 1), P('M26 56L236 6V110Z', '#fff59d44'), P('M110 30H140L128 56L140 82H110L122 56Z', '#90caf9', '#1565c0', 1),
     R(236, 4, 10, 108, '#e0e0e0', 1, '#9e9e9e', .8), P('M236 20H246V40L241 56L246 72V92H236V72L241 56L236 40Z', '#37474f'), ok(104, 100, 64, 100, KIRMIZI, 2), T(84, 114, 'yaklaştırılıyor', 9, KIRMIZI))

# ---------- 5. ünite: Madde ve Doğası ----------
ekle('tanecik-hal3', 'Üç kapta tanecik modelleri: katıda tanecikler sık ve düzenli, sıvıda biraz aralıklı, gazda çok uzak ve dağınık', 270, 96,
     *(tanecikler(8 + 90 * i, 6, 74, 64, h_) + T(45 + 90 * i, 88, a, 10.5, KOYU, w=700) for i, (h_, a) in enumerate((('kati', 'Katı'), ('sivi', 'Sıvı'), ('gaz', 'Gaz')))))
ekle('tanecik-abc', 'A, B ve C kaplarında üç farklı tanecik modeli: A’da tanecikler sık ve düzenli, B’de biraz aralıklı ve düzensiz, C’de çok uzak ve dağınık', 270, 96,
     *(tanecikler(8 + 90 * i, 6, 74, 64, h_) + T(45 + 90 * i, 90, a, 13, KOYU, w=800) for i, (h_, a) in enumerate((('kati', 'A'), ('sivi', 'B'), ('gaz', 'C')))))
ekle('oteleme', 'Bir kapta bir tanecik 1 numaralı yerden 2 numaralı yere ok boyunca gidiyor', 200, 110,
     R(6, 6, 188, 98, '#fff', 4, '#607d8b', 1.4), *(C(30 + 37 * (i % 5), 26 + 30 * (i // 5) + (i * 7) % 11, 6, '#b0bec5') for i in range(10) if i not in (0, 9)),
     C(30, 30, 7, MAVI), C(168, 82, 7, MAVI, ek_ := 'none') if False else C(168, 82, 7, '#90caf9', MAVI, 1.2), P('M38 34Q90 10 110 50T160 80', st=KIRMIZI, sw=1.6, ek='stroke-dasharray="4 3"'), ok(150, 74, 160, 80, KIRMIZI, 1.6),
     numara(30, 50, '1'), numara(168, 62, '2'))


def koku_noktalari(x, y, w, h, n=26, r='#ab47bc', tohum=3):
    import random
    rnd = random.Random(tohum)
    return ''.join(C(x + rnd.random() ** 1.6 * w, y + rnd.uniform(0, h), 2.2, r) for _ in range(n))


ekle('parfum', 'Odanın bir köşesinde açık parfüm şişesi; şişeden çıkan koku tanecikleri odaya yayılıyor ve uzaktaki çocuk kokuyu alıyor', 270, 120,
     R(0, 0, 270, 120, '#fafafa'), R(0, 108, 270, 12, '#d7ccc8'), R(20, 80, 44, 28, '#bcaaa4'), R(32, 58, 20, 22, '#f8bbd0', 3, '#ad1457', 1), R(38, 50, 8, 8, '#ad1457'),
     koku_noktalari(46, 14, 190, 70), kisi(238, 108, YESIL, 1.1), T(42, 116, 'parfüm', 9, KOYU, w=700))
ekle('seker-su', 'İki bardak su: soldaki bardağa yeni atılan şeker küpleri dipte görünüyor; sağdaki bardakta bir süre sonra şeker görünmüyor', 230, 110,
     kap(30, 20, 60, 68, .8), *(R(44 + 14 * i, 76, 11, 11, '#fff', 1.5, '#90a4ae', 1) for i in range(3)), T(60, 104, 'başta', 10, KOYU, w=700),
     ok(104, 54, 130, 54, KOYU, 1.6), kap(144, 20, 60, 68, .8, '#e3f2fd'), T(174, 104, 'bir süre sonra', 10, KOYU, w=700))


def murekkep_kabi(x, sicak):
    ic = [kap(x, 26, 70, 66, .85, '#ffebee' if sicak else '#e3f2fd')]
    if sicak:
        ic.append(E(x + 35, 66, 30, 20, '#5c6bc066'))
    else:
        ic += [E(x + 35, 40, 7, 9, '#3949ab'), P(f'M{x + 35} 48q-3 6 0 12', st='#3949ab', sw=2)]
    ic.append(T(x + 35, 108, 'sıcak su' if sicak else 'soğuk su', 10, KIRMIZI if sicak else MAVI, w=700))
    return ''.join(ic)


ekle('murekkep', 'Sıcak su ve soğuk su dolu iki kaba aynı anda birer damla mürekkep damlatılmış; sıcak sudaki mürekkep geniş alana dağılmış, soğuk sudaki az dağılmış', 220, 114,
     murekkep_kabi(24, True), murekkep_kabi(126, False), *(P(f'M{50 + 10 * i} 20q-3 -5 0 -10q3 -5 0 -10', st='#ef9a9a', sw=1.2) for i in range(3)))


def siringa(x, y, ici, itildi):
    ic = [R(x, y - 10, 110, 20, '#fff', 3, '#78909c', 1.2), R(x - 6, y - 3, 6, 6, '#78909c')]
    p = 40 if itildi else 82
    if ici == 'hava':
        ic += [C(x + 8 + (i * 13) % (p - 12), y - 5 + (i * 7) % 10, 2.4, MAVI) for i in range(6)]
    else:
        ic += [R(x + 1, y - 9, p - 1, 18, '#bbdefb'), *(C(x + 6 + 5.5 * i, y - 5 + (i % 2) * 7, 2.4, MAVI) for i in range(int((p - 4) / 5.5)))]
    ic += [R(x + p, y - 9, 4, 18, '#455a64'), R(x + p + 4, y - 2, 60, 4, '#90a4ae'), R(x + p + 62, y - 10, 5, 20, '#455a64')]
    return ''.join(ic)


ekle('siringa', 'Ucu kapalı iki şırınga: üsttekinde hava, alttakinde su var. Pistonlar itildiğinde havalı şırınganın pistonu içeri girmiş, sulu şırınganınki girmemiş', 270, 110,
     siringa(20, 28, 'hava', True), T(20, 12, 'hava', 10, MAVI, 'start', 700), ok(170, 28, 150, 28, KIRMIZI, 1.8),
     siringa(20, 84, 'su', False), T(20, 68, 'su', 10, MAVI, 'start', 700), ok(214, 84, 194, 84, KIRMIZI, 1.8))


def olcu(x, y, hc, ml, sivi, ad):
    """Dereceli silindir; (x, y) üst sol, hc yükseklik."""
    ic = [R(x + 1, y + hc * (1 - ml / 120), 22, hc * ml / 120, sivi), P(f'M{x} {y}V{y + hc}H{x + 24}V{y}', st='#607d8b', sw=1.4)]
    for v in range(20, 121, 20):
        yy = y + hc * (1 - v / 120)
        ic += [L(x + 24, yy, x + 30, yy, KOYU, .8), T(x + 32, yy + 3, v, 7, GRI, 'start')]
    ic += [R(x - 8, y + hc, 40, 4, '#90a4ae', 1), T(x + 12, y + hc + 16, ad, 9.5, KOYU, w=700)]
    return ''.join(ic)


ekle('alkol-su', 'Dereceli kaplarda 50 mL su ve 50 mL alkol; ikisi karıştırılınca karışımın hacmi 100 mL çizgisinin biraz altında kalıyor', 270, 124,
     olcu(24, 8, 90, 50, '#bbdefb', '50 mL su'), T(80, 60, '+', 16, KOYU, w=700), olcu(104, 8, 90, 50, '#f3e5f5', '50 mL alkol'), T(162, 60, '→', 16, KOYU, w=700),
     olcu(188, 8, 90, 97, '#d1c4e9', 'karışım'), L(184, 8 + 90 * (1 - 100 / 120), 214, 8 + 90 * (1 - 100 / 120), KIRMIZI, 1, 'stroke-dasharray="3 2"'))


def kavanoz(x, y, ici):
    ic = [R(x, y, 70, 80, '#f5fbff', 8, '#78909c', 1.4), R(x - 3, y - 8, 76, 10, '#8d6e63', 2)]
    if ici == 'gaz':
        import random
        rnd = random.Random(5)
        ic += [C(x + rnd.uniform(8, 62), y + rnd.uniform(8, 72), 3, '#9575cd') for _ in range(14)]
    else:
        ic += [R(x + 1.5, y + 50, 67, 28.5, '#bbdefb', 6)] + [C(x + 7 + 7 * (i % 9), y + 72 - 7 * (i // 9), 3, MAVI) for i in range(27)]
    return ''.join(ic)


ekle('kavanoz-gaz-su', 'İki kapalı kavanoz: soldakinde gaz tanecikleri kavanozun her yerine dağılmış; sağdakinde su yalnızca alt kısmı dolduruyor', 220, 116,
     kavanoz(24, 14, 'gaz'), T(59, 112, 'gaz', 10, KOYU, w=700), kavanoz(126, 14, 'su'), T(161, 112, 'su', 10, KOYU, w=700))
ekle('model-yanlis', 'Bir öğrencinin "katı" başlıklı tanecik modeli: tanecikler birbirinden uzak ve dağınık çizilmiş', 150, 110,
     R(2, 2, 146, 106, '#fffdf3', 4, '#d7c79a', 1), T(75, 20, 'KATI', 12, KOYU, w=800), tanecikler(35, 28, 80, 70, 'gaz', TURUNCU))
ekle('balon-buzdolabi', 'Oda sıcaklığında şişkin bir balon; aynı balon buzdolabında bekletildikten sonra biraz küçülmüş', 240, 120,
     E(60, 48, 32, 38, '#ef5350'), P('M60 86l-4 6h8z', '#c62828'), T(60, 116, 'oda sıcaklığında', 9.5, KOYU, w=700), R(140, 6, 90, 96, '#e3f2fd', 4, '#90a4ae', 1.4), E(185, 48, 24, 29, '#ef5350'), P('M185 77l-4 6h8z', '#c62828'),
     *(P(f'M{150 + 70 * i} 92l4 -6l4 6', st='#90caf9', sw=1.2) for i in range(2)), T(185, 116, 'buzdolabında', 9.5, KOYU, w=700))
ekle('boncuk-kum', 'Kaba doldurulmuş iri boncuklar; üstten dökülen kum boncukların arasındaki boşluklara yerleşmiş', 150, 120,
     *(C(33 + (i * 37) % 85, 30 + (i * 53) % 72, 1.1, '#a1887f') for i in range(140)), P('M30 20V104H120V20', st='#607d8b', sw=1.6),
     *(C(41 + 17 * (i % 5) + (8 if (i // 5) % 2 else 0), 95 - 15 * (i // 5), 8, '#ef9a9a', '#c62828', 1) for i in range(25) if 41 + 17 * (i % 5) + (8 if (i // 5) % 2 else 0) < 112), T(75, 14, 'boncuk + kum', 9.5, KOYU, w=700))


def beher_t(x, y, t, r, ad=None, deger=None, soru=False, w=54, h=56):
    ic = [kap(x, y, w, h, .75, r), termometre(x + w - 14, y + h - 8, t if deger is None else deger, 0, 100, h + 22, 20, False)]
    ic.append(etiket(x + w / 2 - 6, y - 26, '? °C' if soru else f'{t} °C', 10, KIRMIZI if t >= 40 else MAVI))
    if ad:
        ic.append(T(x + w / 2, y + h + 15, ad, 9.5, KOYU, w=700))
    return ''.join(ic)


def karisim(ad, alt, t1, t2):
    ekle(ad, alt, 280, 120, beher_t(10, 40, t1, '#ffcdd2' if t1 > t2 else '#bbdefb'), T(82, 76, '+', 16, KOYU, w=700), beher_t(96, 40, t2, '#bbdefb' if t1 > t2 else '#ffcdd2'),
         ok(162, 70, 188, 70, KOYU, 1.6), beher_t(202, 40, 0, '#e1bee7', deger=0, soru=True, w=70), T(237, 114, 'karışım', 9.5, KOYU, w=700))


karisim('karisim-20-60', '20 °C’lik su ile 60 °C’lik su karıştırılıyor; karışımın sıcaklığı soru işaretiyle gösterilmiş', 20, 60)
karisim('karisim-30-70', 'Eşit miktarda 30 °C’lik su ile 70 °C’lik su karıştırılıyor; karışımın sıcaklığı soru işaretiyle gösterilmiş', 30, 70)
ekle('sicak-soguk-isi', 'Sıcak su dolu kap ile soğuk su dolu kap; sıcak su soğuk suyun içine dökülüyor', 240, 120,
     GR(70, 50, 1, '<g transform="rotate(-35)">', kap(-26, -30, 52, 56, .6, '#ffcdd2'), '</g>'), P('M98 46Q120 50 124 74', st='#ef9a9a', sw=6), T(60, 112, 'sıcak su', 10, KIRMIZI, w=700),
     kap(130, 56, 70, 50, .55, '#bbdefb'), T(165, 116, 'soğuk su', 10, MAVI, w=700), *(P(f'M{50 + 10 * i} 16q-3 -5 0 -10q3 -5 0 -10', st='#ef9a9a', sw=1.2) for i in range(3)))


def tanecik_kabi(x, sicak):
    import random
    rnd = random.Random(11 if sicak else 4)
    ic = [kap(x, 20, 84, 70, .85, '#ffebee' if sicak else '#e3f2fd')]
    for _ in range(9):
        cx, cy = x + rnd.uniform(14, 70), rnd.uniform(38, 82)
        a = rnd.uniform(0, 6.28)
        uz = 13 if sicak else 4
        ic += [L(cx - uz * math.cos(a), cy - uz * math.sin(a), cx - 4 * math.cos(a), cy - 4 * math.sin(a), '#90a4ae', 1.2), C(cx, cy, 3.2, MAVI)]
    ic.append(T(x + 42, 108, 'sıcak su' if sicak else 'soğuk su', 10, KIRMIZI if sicak else MAVI, w=700))
    return ''.join(ic)


ekle('tanecik-sicaklik', 'Soğuk su ve sıcak su dolu iki kaptaki tanecikler; taneciklerin arkasındaki çizgiler hareketi gösteriyor, sıcak sudakilerin çizgileri daha uzun', 230, 114,
     tanecik_kabi(18, False), tanecik_kabi(128, True))


def cay(x, y, buhar=True):
    ic = [P(f'M{x} {y}L{x + 6} {y + 34}H{x + 26}L{x + 32} {y}Z', '#ffcc80aa', '#a1887f', 1.2), R(x + 3, y + 6, 26, 26, '#bf360c55'), E(x + 16, y + 38, 22, 4, '#e0e0e0', '#9e9e9e', 1)]
    if buhar:
        ic += [P(f'M{x + 8 + 8 * i} {y - 4}q-4 -6 0 -12q4 -6 0 -12', st='#b0bec5', sw=1.4) for i in range(3)]
    return ''.join(ic)


ekle('cay-sogu', 'Masaya konan sıcak çayın sıcaklığı başta 80 °C; bir saat sonra 25 °C. Odanın sıcaklığı 25 °C', 280, 110,
     R(0, 92, 280, 8, '#bcaaa4'), cay(40, 50), etiket(56, 16, '80 °C', 10, KIRMIZI), T(56, 108, 'başta', 10, KOYU, w=700),
     ok(98, 70, 132, 70, KOYU, 1.6), cay(150, 50, False), etiket(166, 16, '25 °C', 10, MAVI), T(166, 108, '1 saat sonra', 10, KOYU, w=700),
     termometre(250, 80, 25, 0, 100, 70, 20, False), T(250, 108, 'oda: 25 °C', 9, GRI))
ekle('termometre-su', 'Su dolu bir kaba konmuş termometre 30 °C gösteriyor', 120, 130,
     kap(20, 50, 80, 70, .75, '#bbdefb'), termometre(60, 108, 30, 0, 100, 104, 20, True))
tablo('karisim-tablo', 'Tablo: Kap A 80 °C, Kap B 20 °C; karıştırıldıktan 5 dakika sonra karışım 50 °C', [['Kap', 'Başlangıç', '5 dk sonra'], ['A', '80 °C', ''], ['B', '20 °C', ''], ['A + B karışımı', '', '50 °C']], [100, 80, 80])
grafik('denge-grafik', 'Sıcaklık-zaman grafiği: sıcak suyun çizgisi 80 °C’den iniyor, soğuk suyunki 20 °C’den çıkıyor; iki çizgi 50 °C’de birleşip yatay devam ediyor', 'Karıştırılan Suların Sıcaklığı',
       ['0', '2', '4', '6', '8'], [('sıcak su', KIRMIZI, [80, 62, 52, 50, 50]), ('soğuk su', MAVI, [20, 38, 48, 50, 50])], 0, 100, 20, 'zaman (dk)', 'sıcaklık (°C)')


def el_kap(x, t, ad):
    r = '#ffcdd2' if t > 36 else '#bbdefb'
    return (kap(x, 46, 80, 56, .8, r) + P(f'M{x + 40} 0V70Q{x + 40} 80 {x + 50} 80Q{x + 60} 80 {x + 60} 70V0', TEN, '#a1887f', 1) + etiket(x + 16, 30, f'{t} °C', 10, KIRMIZI if t > 36 else MAVI)
            + T(x + 40, 118, ad, 9.5, KOYU, w=700))


ekle('el-su', 'Birinci öğrenci elini 40 °C’lik suya, ikinci öğrenci 10 °C’lik suya sokuyor', 240, 124, el_kap(20, 40, '1. öğrenci'), el_kap(140, 10, '2. öğrenci'))
tablo('deney-tablo', 'Tabloda karıştırılan sular: Deney 1’de 20 °C ile 20 °C, Deney 2’de 20 °C ile 80 °C, Deney 3’te 50 °C ile 50 °C', [['Deney', '1. su', '2. su'], ['Deney 1', '20 °C', '20 °C'], ['Deney 2', '20 °C', '80 °C'], ['Deney 3', '50 °C', '50 °C']], [90, 80, 80])
grafik('ab-grafik', 'Sıcaklık-zaman grafiği: A sıvısı 90 °C’den 60 °C’ye iniyor, B sıvısı 30 °C’den 60 °C’ye çıkıyor ve ikisi 60 °C’de yatay devam ediyor', 'A ve B Sıvılarının Sıcaklığı',
       ['0', '2', '4', '6', '8'], [('A', KIRMIZI, [90, 72, 63, 60, 60]), ('B', MAVI, [30, 48, 57, 60, 60])], 0, 100, 20, 'zaman (dk)', 'sıcaklık (°C)')

ekle('camasir', 'Güneşli bir günde ipte asılı ıslak çamaşırlar; çamaşırlardan su damlıyor', 270, 110, gunes(240, 22, 12, False), L(16, 30, 220, 30, KOYU, 1.2), L(16, 30, 16, 108, '#8d6e63', 3), L(220, 30, 220, 108, '#8d6e63', 3),
     P('M40 30H84V44L78 42V76H46V42L40 44Z', '#64b5f6', '#1565c0', 1), R(104, 30, 40, 48, '#ef9a9a', 0, '#c62828', 1), P('M164 30H204V58L184 66L164 58Z', '#a5d6a7', '#2e7d32', 1),
     *(P(f'M{x} {y}q-2 4 0 6q2 -2 0 -6', '#64b5f6') for x, y in ((60, 84), (120, 86), (184, 74), (70, 96), (130, 98))),
     *(P(f'M{80 + 40 * i} 20q-3 -5 0 -10q3 -5 0 -10', st='#b0bec5', sw=1.2) for i in range(3)))


def tencere_ocak(x, y, ic_su=True, kabarcik=True):
    ic = [R(x, y, 90, 56, '#90a4ae', 3, '#546e7a', 1.2), R(x - 12, y + 6, 12, 6, '#37474f', 2), R(x + 90, y + 6, 12, 6, '#37474f', 2)]
    if ic_su:
        ic.append(R(x + 4, y + 10, 82, 42, '#bbdefb'))
    if kabarcik:
        ic += [C(x + 12 + (i * 19) % 70, y + 18 + (i * 11) % 30, 2.6, '#fff', '#64b5f6', 1) for i in range(9)]
    ic += [R(x - 6, y + 56, 102, 8, '#455a64'), alev(x + 25, y + 74, .8), alev(x + 45, y + 74, .9), alev(x + 65, y + 74, .8)]
    return ''.join(ic)


ekle('kaynama', 'Ocakta ısıtılan ve kaynamakta olan saf su; suya konan termometrenin gösterdiği değer soru işaretiyle kapatılmış', 200, 140,
     tencere_ocak(40, 56), termometre(104, 98, 0, 0, 100, 96, 20, False), etiket(140, 18, '? °C', 11, KIRMIZI), L(108, 14, 124, 18, KIRMIZI, 1))
ekle('bardak-damla', 'İçinde buzlu su bulunan bardağın dış yüzeyinde su damlacıkları oluşmuş', 140, 120,
     P('M36 14L44 108H96L104 14Z', '#e3f2fd', '#78909c', 1.4), R(46, 50, 48, 56, '#bbdefb'), *(R(50 + 16 * (i % 3), 52 + 14 * (i // 3), 12, 12, '#fff', 2, '#90caf9', 1) for i in range(3)),
     *(P(f'M{x} {y}q-2.5 4 0 6q2.5 -2 0 -6', '#64b5f6') for x, y in ((38, 30), (39, 60), (41, 84), (102, 40), (100, 70), (98, 96), (36, 48), (101, 54))))
ekle('buz-su-termo', 'Kapta buz ve su karışımı; karışıma termometre konmuş, gösterdiği değer soru işaretiyle gösterilmiş', 150, 140,
     kap(24, 56, 90, 70, .8, '#e3f2fd'), *(R(32 + 22 * i, 74 + 8 * (i % 2), 16, 16, '#ffffffcc', 3, '#90caf9', 1) for i in range(4)),
     termometre(104, 116, -20, -20, 100, 108, 20, False), etiket(126, 14, '? °C', 11, KIRMIZI))
ekle('ayna-bugu', 'Sıcak duştan sonra banyo aynası buğulanmış; aynanın üzerinde su damlacıkları var', 220, 120,
     R(120, 10, 90, 100, '#cfd8dc', 6, '#78909c', 3), R(126, 16, 78, 88, '#eceff1cc', 3), *(C(130 + (i * 23) % 70, 22 + (i * 31) % 78, 1.6, '#90a4ae') for i in range(30)),
     R(10, 70, 60, 40, '#e3f2fd', 4, '#90a4ae', 1), *(P(f'M{24 + 14 * i} 64q-6 -10 0 -20q6 -10 0 -20', st='#b0bec5', sw=2) for i in range(4)), T(40, 118, 'sıcak duş', 9, GRI))
ekle('ciy-yaprak', 'Sabah erken saatte bitkinin yapraklarında su damlaları (çiy) oluşmuş', 200, 110, R(0, 0, 200, 110, '#e3f2fd'), gunes(24, 92, 12, False), R(0, 98, 200, 12, '#7cb342'),
     P('M110 98V40', st='#558b2f', sw=3), P('M110 70Q70 70 60 40Q100 40 110 70Z', '#7cb342', '#558b2f', 1), P('M110 56Q150 56 164 26Q122 26 110 56Z', '#7cb342', '#558b2f', 1),
     *(C(x, y, 3.2, '#e1f5fe', '#4fc3f7', 1) for x, y in ((76, 48), (90, 58), (100, 64), (128, 46), (146, 36), (156, 32))))
grafik('erime-grafik', 'Buz ısıtılırken çizilen sıcaklık-zaman grafiği: 0. dakikada -10 °C, 2, 4 ve 6. dakikalarda 0 °C, 8. dakikada 20 °C', 'Isıtılan Buzun Sıcaklığı',
       ['0', '2', '4', '6', '8'], [('', MAVI, [-10, 0, 0, 0, 20])], -10, 20, 10, 'zaman (dk)', 'sıcaklık (°C)')
ekle('mendil', 'İki özdeş ıslak mendil: biri güneşe, diğeri ağacın gölgesine asılmış', 270, 120, gunes(30, 22, 12), R(0, 108, 270, 12, '#a5d6a7'),
     L(50, 46, 110, 46, KOYU, 1), L(50, 46, 50, 108, '#8d6e63', 2.4), L(110, 46, 110, 108, '#8d6e63', 2.4), R(66, 46, 28, 30, '#90caf9', 0, '#1565c0', 1), T(80, 92, 'güneşte', 9.5, KOYU, w=700),
     R(222, 54, 10, 54, '#795548'), C(226, 40, 34, '#66bb6a'), P('M160 108H270V74Q230 60 160 74Z', '#00000014'),
     L(168, 70, 214, 70, KOYU, 1), L(168, 70, 168, 108, '#8d6e63', 2.4), R(178, 70, 28, 30, '#90caf9', 0, '#1565c0', 1), T(192, 116, 'gölgede', 9.5, KOYU, w=700))
hal_semasi('hal-ab', 'Akış şeması: katıdan sıvıya A ile, sıvıdan gaza B ile gösterilen oklar', 'A', '', 'B', '')
ekle('su-dongusu', 'Su döngüsü: Güneş deniz suyunu ısıtıyor, su yukarı çıkıyor, yükseklerde bulut oluşuyor ve yağmur yağıyor', 280, 140,
     R(0, 0, 280, 140, '#e3f2fd'), gunes(36, 26, 14), R(0, 104, 150, 36, '#1e88e5'), P('M150 140V96L200 60L240 80L280 50V140Z', '#8d6e63'),
     *(ok(50 + 26 * i, 98, 58 + 26 * i, 54, '#e57373', 1.4, 5) for i in range(4)), T(100, 76, '1', 11, KIRMIZI, w=800) if False else numara(130, 70, '1'),
     P('M140 26a14 14 0 0 1 26 -8a16 16 0 0 1 30 4a12 12 0 0 1 4 22H144a12 12 0 0 1 -4 -18Z', '#fff', '#90a4ae', 1), numara(214, 18, '2'),
     *(L(160 + 12 * i, 50, 154 + 12 * i, 64, '#1e88e5', 1.6) for i in range(4)), T(70, 124, 'deniz', 10, '#fff', w=700))
ekle('mum-erime', 'Yanan bir mumun bir kısmı sıvılaşıp aşağı akıyor (1); aşağıda tekrar katılaşıyor (2)', 160, 140,
     R(0, 128, 160, 12, '#bcaaa4'), R(60, 50, 26, 78, '#fff8e1', 2, '#bcaaa4', 1), P('M60 52q-4 0 -4 8v20q0 6 4 6', '#fff3c4', '#e0c46c', 1), L(73, 50, 73, 44, KOYU, 1.2),
     P('M73 22Q64 36 73 44Q82 36 73 22Z', '#ffb300'), P('M73 30Q69 37 73 42Q77 37 73 30Z', '#fff176'), E(58, 126, 14, 4, '#fff3c4', '#e0c46c', 1),
     ok(40, 62, 52, 64, KOYU, 1.2, 5), numara(30, 60, '1'), ok(30, 116, 44, 122, KOYU, 1.2, 5), numara(22, 112, '2'))
def sise(x, y, su):
    return P(f'M{x + 10} {y}H{x + 20}V{y + 12}Q{x + 30} {y + 18} {x + 30} {y + 28}V{y + 74}H{x}V{y + 28}Q{x} {y + 18} {x + 10} {y + 12}Z', '#e3f2fd', '#78909c', 1.2) + R(x + 1, y + 74 - su, 28, su - 1, '#64b5f6')


ekle('tabak-sise', 'Aynı miktarda su konan geniş ağızlı tabak ve dar ağızlı şişe; bir gün sonra tabaktaki su daha çok azalmış', 290, 116,
     T(72, 12, 'başta', 10, KOYU, w=700), P('M6 74H104L94 90H16Z', '#eceff1', '#78909c', 1.2), R(14, 74, 82, 5, '#64b5f6'), sise(112, 24, 30), T(55, 106, 'tabak', 9, GRI), T(127, 112, 'şişe', 9, GRI),
     L(150, 6, 150, 112, '#cfd8dc', 1), T(218, 12, '1 gün sonra', 10, KOYU, w=700),
     P('M156 74H254L244 90H166Z', '#eceff1', '#78909c', 1.2), R(190, 75, 30, 2, '#64b5f6'), sise(258, 24, 28), T(205, 106, 'tabak', 9, GRI), T(273, 112, 'şişe', 9, GRI))


def tencere(x, y, govde, sap, yazi=True, s=1):
    renk = {'metal': ('#b0bec5', '#607d8b'), 'plastik': ('#37474f', '#212121'), 'tahta': ('#a1887f', '#6d4c41')}
    gr, gs = renk[govde]
    sr, ss = renk[sap]
    ic = [R(-36, -24, 72, 44, gr, 4, gs, 1.2), R(-40, -28, 80, 6, gr, 2, gs, 1), R(-66, -18, 30, 8, sr, 3, ss, 1), R(36, -18, 30, 8, sr, 3, ss, 1)]
    if yazi:
        ic += [T(0, 2, govde, 10, KOYU if govde != 'plastik' else '#fff', w=700), T(-54, -32, sap, 8.5, KOYU, w=700), T(54, -32, sap, 8.5, KOYU, w=700)]
    return GR(x, y, s, *ic)


ekle('tencere', 'Ocaktaki tencerenin gövdesi metalden, sapları plastikten yapılmış', 200, 110, tencere(100, 52, 'metal', 'plastik'), R(40, 72, 120, 8, '#455a64'), alev(80, 92, .8), alev(100, 92, .9), alev(120, 92, .8))
ekle('eldiven', 'Fırın eldiveni giyilmiş ellerle fırından çıkan sıcak tepsi tutuluyor', 230, 100,
     R(50, 46, 130, 10, '#78909c', 2, '#455a64', 1), *(E(80 + 34 * i, 40, 12, 7, '#ffb74d') for i in range(3)), *(P(f'M{80 + 34 * i} 26q-3 -5 0 -10q3 -5 0 -10', st='#ef9a9a', sw=1.2) for i in range(3)),
     P('M18 40Q14 24 30 26L52 40V62Q40 70 24 64Q12 58 18 40Z', '#e57373', '#b71c1c', 1.2), P('M212 40Q216 24 200 26L178 40V62Q190 70 206 64Q218 58 212 40Z', '#e57373', '#b71c1c', 1.2),
     T(115, 92, 'fırın eldiveni', 10, KOYU, w=700))
ekle('termos-kesit', 'Termosun kesiti: iç ve dış olmak üzere iki duvarı var, iki duvar arasında boşluk bırakılmış, içinde sıcak çay var', 170, 150,
     R(40, 24, 90, 120, '#cfd8dc', 12, '#607d8b', 1.6), R(50, 34, 70, 104, '#fff', 8, '#607d8b', 1.2), R(56, 40, 58, 92, '#eceff1', 6, '#90a4ae', 1), R(58, 60, 54, 70, '#bf360c88', 4),
     R(52, 8, 66, 18, '#455a64', 4), ok(150, 40, 124, 50, KOYU, 1.2, 5), T(158, 36, 'iki duvar arası boşluk', 8.5, KOYU, 'end') if False else T(166, 34, 'boşluk', 9, KOYU, 'end', 700),
     ok(16, 100, 54, 100, KOYU, 1.2, 5), T(4, 94, 'iç duvar', 8.5, KOYU, 'start', 700), T(85, 98, 'çay', 10, '#fff', w=700))


def kasik_bardak(x, metal):
    ic = [P(f'M{x} 50L{x + 6} 104H{x + 54}L{x + 60} 50Z', '#ffcc80aa', '#a1887f', 1.2), R(x + 3, 58, 54, 44, '#bf360c55')]
    r, st = ('#b0bec5', '#607d8b') if metal else ('#fff176', '#f9a825')
    ic += [P(f'M{x + 26} 96L{x + 54} 10', st=st, sw=5), P(f'M{x + 26} 96L{x + 54} 10', st=r, sw=3.4), E(x + 25, 98, 6, 4, r, st, 1)]
    if metal:
        ic += [P(f'M{x + 62 + 7 * i} 18q-3 -5 0 -10q3 -5 0 -10', st=KIRMIZI, sw=1.2) for i in range(3)]
    ic.append(T(x + 30, 120, 'metal kaşık' if metal else 'plastik kaşık', 9.5, KOYU, w=700))
    return ''.join(ic)


ekle('kasik-cay', 'Sıcak çaya konan iki kaşık: metal kaşığın sapı kısa sürede ısınmış, plastik kaşığın sapı ısınmamış', 230, 124, kasik_bardak(16, True), kasik_bardak(130, False))
ekle('cift-cam', 'Çift camlı pencerenin kesiti: iki cam arasında hava var; bir yanda sıcak oda, diğer yanda soğuk dış ortam', 240, 120,
     R(0, 0, 120, 120, '#fff3e0'), R(120, 0, 120, 120, '#e3f2fd'), R(108, 10, 8, 100, '#b3e5fc', 0, '#4fc3f7', 1), R(124, 10, 8, 100, '#b3e5fc', 0, '#4fc3f7', 1), R(116, 10, 8, 100, '#ffffff'),
     T(60, 60, 'sıcak oda', 11, KIRMIZI, w=700), T(184, 60, 'soğuk dış', 11, MAVI, w=700), ok(120, 116, 120, 102, KOYU, 1, 4) if False else '', T(120, 6, 'hava', 8.5, KOYU, w=700) if False else '',
     ok(146, 90, 124, 80, KOYU, 1.2, 5), T(178, 96, 'iki cam arası hava', 8.5, KOYU, w=700))


def kus(x, y, s, kabarik):
    g = [E(0, 0, 26 if kabarik else 20, 22 if kabarik else 14, '#8d6e63'), C(16 if not kabarik else 20, -12 if not kabarik else -14, 9, '#8d6e63'), C(19 if not kabarik else 23, -14 if not kabarik else -16, 1.8, KOYU),
         P(f'M{25 if not kabarik else 29} -12l7 2l-7 2z', '#ffa000'), L(-4, 12 if not kabarik else 20, -4, 24, KOYU, 1.2), L(4, 12 if not kabarik else 20, 4, 24, KOYU, 1.2)]
    if kabarik:
        g += [P(f'M{-26 + 6 * i} {(-1) ** i * 4}l4 -6', st='#6d4c41', sw=1) for i in range(8)]
    return GR(x, y, s, *g)


ekle('kus-tuy', 'Aynı kuş: ılık havada tüyleri düz; soğuk havada tüylerini kabartmış ve daha yuvarlak görünüyor', 240, 100,
     kus(60, 50, 1.2, False), T(60, 94, 'ılık havada', 9.5, KOYU, w=700), L(120, 6, 120, 96, '#cfd8dc', 1), kus(178, 48, 1.2, True), T(178, 94, 'soğuk havada', 9.5, KOYU, w=700),
     *(P(f'M{220 + 6 * i} {10 + 8 * i}l2 4l2 -4', st='#90caf9', sw=1) for i in range(3)))


def cubuk(x, r, ad):
    return R(x, 10, 10, 110, r, 2, KOYU, .6) + C(x + 5, 16, 5, '#ffe082', '#f9a825', 1) + C(x + 5, 16, 2.4, KIRMIZI) + T(x + 5, 136, ad, 9.5, KOYU, w=700)


ekle('cubuk-deney', 'Aynı boydaki demir, tahta ve plastik çubukların alt uçları sıcak suya konmuş; üst uçlarına tereyağı ile boncuk yapıştırılmış', 200, 142,
     kap(30, 74, 140, 50, .75, '#ffcdd2'), cubuk(54, '#90a4ae', 'demir'), cubuk(96, '#a1887f', 'tahta'), cubuk(138, '#ffee58', 'plastik'),
     *(P(f'M{50 + 40 * i} 70q-3 -5 0 -10q3 -5 0 -10', st='#ef9a9a', sw=1.2) for i in range(3)), T(12, 104, 'sıcak su', 8.5, KIRMIZI, 'start', 700) if False else '')
sutun('buz-kutu-sutun', 'Buzun erime süreleri: A kaplamasız kutu 20 dakika, B köpük kaplı kutu 60 dakika, C alüminyum folyo kaplı kutu 25 dakika', 'Buzun Erime Süresi',
      [('A\nkaplamasız', 20), ('B\nköpük', 60), ('C\nfolyo', 25)], 60, 10, 'dakika', h=175, renkler=[MAVI])


def yun_bardak(x, sarili, t):
    ic = [kap(x, 40, 60, 70, .8, '#ffcdd2')]
    if sarili:
        ic += [R(x - 5, 50, 70, 56, '#ce93d8', 3, '#8e24aa', 1)] + [P(f'M{x - 3} {56 + 8 * i}q8 -5 16 0t16 0t16 0t16 0', st='#8e24aa', sw=1) for i in range(6)]
    ic += [termometre(x + 46, 100, t, 0, 100, 98, 20, False), etiket(x + 20, 16, f'{t} °C', 10, KIRMIZI), T(x + 30, 126, 'yün sarılı' if sarili else 'sarılmamış', 9.5, KOYU, w=700)]
    return ''.join(ic)


ekle('yun-bardak', 'Aynı sıcaklıkta sıcak su doldurulan iki bardaktan biri yün kumaşa sarılmış; 20 dakika sonra sarılı bardak 60 °C, sarılmayan 40 °C', 220, 130,
     yun_bardak(24, True, 60), yun_bardak(136, False, 40))
for g_, s_ in (('metal', 'plastik'), ('plastik', 'metal'), ('metal', 'metal'), ('tahta', 'tahta')):
    ekle(f'tencere-{g_}-{s_}', f'Gövdesi {g_}, sapları {s_} tencere', 150, 66, tencere(75, 44, g_, s_))
tablo('iletkenlik-tablo', 'Öğrencinin tablosu: bakır ısıyı iyi, yün kötü, cam kötü, alüminyum iyi iletiyor', [['Madde', 'Isıyı iletme'], ['Bakır', 'iyi'], ['Yün', 'kötü'], ['Cam', 'kötü'], ['Alüminyum', 'iyi']], [110, 110])
ekle('kalorifer', 'Kalorifer peteği ile duvar arasına parlak yansıtıcı yalıtım levhası konmuş', 220, 120,
     R(0, 0, 30, 120, '#d7ccc8'), *(L(0, 12 * i, 30, 12 * i, '#bcaaa4', .8) for i in range(1, 10)), R(30, 14, 6, 92, '#cfd8dc', 0, '#90a4ae', 1), R(32, 16, 2, 88, '#ffffff'),
     *(R(48 + 14 * i, 26, 10, 70, '#eceff1', 3, '#90a4ae', 1) for i in range(6)), R(44, 96, 88, 6, '#90a4ae', 2),
     *(P(f'M{60 + 20 * i} 20q-4 -6 0 -12', st=KIRMIZI, sw=1.2) for i in range(3)), ok(140, 60, 182, 60, KIRMIZI, 1.6), T(170, 50, 'oda', 10, KOYU, w=700),
     ok(28, 112, 50, 112, KOYU, 1, 4) if False else T(58, 116, 'levha', 9, KOYU, w=700), L(40, 110, 34, 100, KOYU, .8))

#@@U6


def main():
    CIKTI.mkdir(exist_ok=True)
    for f in CIKTI.glob('*.svg'):
        if f.stem not in G:
            f.unlink()
    for ad, (_, s) in G.items():
        with open(CIKTI / f'{ad}.svg', 'w', encoding='utf-8', newline='\n') as f:
            f.write(s + '\n')
    print(len(G), 'görsel yazıldı')


if __name__ == '__main__':
    main()
