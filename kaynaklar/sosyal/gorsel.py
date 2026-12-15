#!/usr/bin/env python3
"""Sosyal Bilgiler sorularındaki harita, grafik ve çizimleri üretir → gorsel/*.svg

Kullanım:  python3 kaynaklar/sosyal/gorsel.py

Bütün çizimler bu dosyada tanımlıdır, dışarıdan resim alınmadı.
Haritalar sadeleştirilmiştir (şematik), ölçüm için kullanılmaz.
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


# ---------- haritalar ----------
TRAKYA = [(28.0, 41.98), (28.1, 41.6), (28.6, 41.35), (29.08, 41.23), (28.98, 41.02), (28.5, 40.98), (27.95, 40.98), (27.5, 40.97), (27.2, 40.7), (26.75, 40.45), (26.35, 40.15), (26.2, 40.05), (26.25, 40.3), (26.8, 40.62), (26.05, 40.62), (26.04, 40.73), (26.35, 40.95), (26.35, 41.25), (26.6, 41.35), (26.55, 41.65), (26.35, 41.72), (26.6, 41.95), (27.0, 42.08), (27.5, 42.08)]
ANADOLU = [(29.12, 41.2), (29.6, 41.17), (30.3, 41.2), (31.0, 41.1), (31.4, 41.3), (31.8, 41.47), (32.4, 41.75), (33.0, 41.9), (33.7, 42.0), (34.5, 41.96), (35.1, 42.08), (35.2, 41.95), (35.5, 41.65), (36.0, 41.72), (36.35, 41.3), (36.7, 41.35), (37.1, 41.15), (37.9, 41.03), (38.4, 40.93), (39.0, 41.07), (39.7, 41.0), (40.3, 41.0), (40.9, 41.2), (41.55, 41.52),
           (42.0, 41.5), (42.5, 41.45), (42.85, 41.55), (43.2, 41.28), (43.47, 41.12), (43.6, 41.0), (43.73, 40.7), (43.6, 40.4), (43.65, 40.1), (44.3, 40.03), (44.75, 39.71), (44.82, 39.63), (44.4, 39.45), (44.05, 39.35), (44.3, 38.9), (44.3, 38.4), (44.5, 38.3), (44.3, 37.85), (44.6, 37.7), (44.6, 37.2), (44.8, 37.15),
           (44.3, 36.98), (44.0, 37.3), (43.3, 37.3), (42.75, 37.35), (42.36, 37.11), (41.8, 37.1), (41.0, 37.08), (40.2, 36.9), (39.4, 36.7), (38.7, 36.72), (38.0, 36.83), (37.4, 36.65), (36.75, 36.8), (36.65, 36.6), (36.55, 36.4), (36.65, 36.22), (36.4, 36.2), (36.2, 35.95), (35.95, 35.93),
           (35.8, 36.3), (36.15, 36.6), (36.2, 36.85), (35.8, 36.8), (35.55, 36.6), (35.3, 36.6), (34.9, 36.75), (34.6, 36.8), (34.0, 36.3), (33.7, 36.15), (33.0, 36.07), (32.5, 36.07), (32.0, 36.5), (31.3, 36.8), (30.7, 36.87), (30.55, 36.6), (30.4, 36.25), (29.7, 36.15), (29.25, 36.3), (29.05, 36.65), (28.5, 36.8), (28.2, 36.7), (27.4, 36.68), (28.0, 36.95), (28.3, 37.03), (27.35, 37.02), (27.3, 37.3), (27.2, 37.65), (27.25, 37.9), (26.8, 38.15), (26.3, 38.27), (26.4, 38.65), (26.9, 38.4), (27.1, 38.45), (26.75, 38.7), (26.9, 38.95), (26.7, 39.3), (26.95, 39.55), (26.1, 39.47), (26.17, 39.95), (26.4, 40.1), (26.8, 40.36), (27.3, 40.42), (27.6, 40.32), (27.8, 40.5), (28.0, 40.48), (28.0, 40.37), (28.9, 40.37), (29.1, 40.45), (28.85, 40.55), (29.45, 40.7), (29.9, 40.73), (29.3, 40.84), (29.06, 41.0)]
BALKAN = [(20, 44.5), (28.6, 44.5), (28, 43.3), (27.7, 42.5), (28.0, 41.98), (27.5, 42.08), (27.0, 42.08), (26.6, 41.95), (26.35, 41.72), (26.55, 41.65), (26.6, 41.35), (26.35, 41.25), (26.35, 40.95), (26.04, 40.73), (25.3, 40.9), (24.4, 40.85), (23.8, 40.7), (22.8, 40.5), (22.6, 39.9), (23.2, 39.2), (22.5, 38.6), (20, 38.6)]
DOGU = [(41.0, 44.5), (41.0, 43.2), (41.3, 42.8), (41.6, 42.2), (41.55, 41.52)] + ANADOLU[24:63] + [(35.95, 35.93), (35.9, 35.0), (36, 33), (49, 33), (49, 44.5)]
SINIR = [[(26.35, 41.72), (25.4, 41.3), (24.5, 41.55), (23, 41.35), (20, 41.2)], [(43.47, 41.12), (44.6, 41.2), (45.1, 41.35), (46.6, 41.3)], [(44.75, 39.71), (45.2, 39.6), (45.8, 39.5), (46.2, 39.1), (46.5, 38.88)], [(44.82, 39.63), (45.4, 39.0), (46.0, 38.85), (46.5, 38.88), (49, 39.3)], [(44.8, 37.15), (45.3, 36.0), (46.1, 35.6), (46, 34.8), (46, 33)], [(42.36, 37.11), (41.4, 36.5), (41.2, 34.7), (40, 34)], [(45.1, 41.35), (45.6, 40.6), (46.0, 40.0), (46.5, 39.5), (46.2, 39.1)]]
FIRAT = [(41.0, 39.95), (39.7, 39.7), (38.9, 39.4), (38.6, 38.9), (38.9, 38.3), (38.4, 37.8), (38.0, 37.2), (38.0, 36.6), (38.8, 35.9), (40.2, 35.2), (41.2, 34.4), (42.8, 33.8), (43.8, 33.2), (44.4, 32.5), (45.5, 31.2), (47.4, 31.0)]
DICLE = [(39.5, 38.4), (40.2, 37.9), (41.3, 37.6), (42.3, 37.2), (43.1, 36.4), (43.4, 35.4), (44.0, 34.2), (44.4, 33.3), (45.6, 32.5), (46.9, 31.8), (47.4, 31.0)]
SEHIR = {'İzmir': (27.14, 38.42), 'Ankara': (32.85, 39.93), 'İstanbul': (28.9, 41.08), 'Antalya': (30.7, 36.95), 'Konya': (32.5, 37.87), 'Trabzon': (39.72, 40.95), 'Van': (43.35, 38.5), 'Edirne': (26.6, 41.62), 'Samsun': (36.3, 41.22), 'Kars': (43.1, 40.6), 'Hatay': (36.2, 36.3), 'Rize': (40.5, 40.97), 'Malatya': (38.3, 38.35), 'Zonguldak': (31.85, 41.38), 'Adana': (35.3, 37.0), 'Sivas': (37.0, 39.75), 'Ordu': (37.9, 40.93), 'Şanlıurfa': (38.8, 37.15), 'Kayseri': (35.5, 38.73)}


def proj(kutu, w):
    b, d, g, k = kutu
    o = w / ((d - b) * .777)
    return (lambda n: ((n[0] - b) * .777 * o, (k - n[1]) * o)), round((k - g) * o)


def yol(n, f, kapali=True):
    return 'M' + 'L'.join('%.1f %.1f' % f(p) for p in n) + ('Z' if kapali else '')


def pusula(x, y, s=1):
    return GR(x, y, s, P('M0 -13L4 0H-4Z', TURUNCU), P('M0 13L4 0H-4Z', GRI), T(0, -15, 'K', 9, w=700))


def turkiye(ad, alt, noktalar=(), ek='', w=300, kutu=(25.4, 45.2, 35.5, 42.7), b=9.5, deniz=True, dolgu='#f3e3c3'):
    """noktalar: (boylam, enlem, etiket, yan) — yan: ust, alt, sag, sol"""
    f, h = proj(kutu, w)
    ic = [R(0, 0, w, h, '#d6eaf5', 4), P(yol(TRAKYA, f), dolgu, '#8d6e63', .9), P(yol(ANADOLU, f), dolgu, '#8d6e63', .9)]
    if deniz:
        ic += [T(*f((34.5, 42.25)), 'KARADENİZ', 7, '#5b8fb0'), T(*f((32.2, 35.62)), 'AKDENİZ', 7, '#5b8fb0'), T(*f((25.95, 38.9)), 'EGE', 7, '#5b8fb0')]
    for bo, en, et, yan in noktalar:
        x, y = f((bo, en))
        dx, dy, a = {'ust': (0, -6, 'middle'), 'alt': (0, 12, 'middle'), 'sag': (6, 3.5, 'start'), 'sol': (-6, 3.5, 'end')}[yan]
        ic += [C(x, y, 3.4, TURUNCU, '#fff', 1), T(x + dx, y + dy, et, b, a=a, w=700)]
    ekle(ad, alt, w, h, *ic, ek(f) if callable(ek) else ek, pusula(w - 13, 27, .8))


def komsular(ad, alt, etiket, w=300, b=9):
    f, h = proj((21.4, 48.8, 34.0, 43.8), w)
    ic = [R(0, 0, w, h, '#d6eaf5', 4), f'<svg width="{w}" height="{h}">', P(yol(BALKAN, f), '#e6e6e0', '#9e9e9e', .8), P(yol(DOGU, f), '#e6e6e0', '#9e9e9e', .8)]
    ic += [P(yol(s, f, False), st='#9e9e9e', sw=.9, ek='stroke-dasharray="3 2"') for s in SINIR]
    ic += [P(yol(TRAKYA, f), '#f0c9a0', '#8d6e63', 1), P(yol(ANADOLU, f), '#f0c9a0', '#8d6e63', 1), '</svg>', T(*f((34.8, 38.8)), 'TÜRKİYE', 12, '#6d3a12', w=700)]
    yer = {'YUN': (24.9, 41.02), 'BUL': (25.4, 42.6), 'GUR': (43.4, 42.1), 'ERM': (44.95, 40.45), 'NAH': (45.75, 39.22), 'IRN': (46.1, 37.6), 'IRK': (43.4, 35.7), 'SUR': (38.6, 35.5)}
    adyer = {**yer, 'YUN': (23.7, 41.0), 'GUR': (43.9, 42.2), 'ERM': (45.7, 40.5), 'NAH': (46.6, 39.3), 'IRN': (46.9, 37.6), 'IRK': (43.6, 35.6)}
    for k, s in etiket.items():
        tek = len(s) == 1
        x, y = f((yer if tek else adyer)[k])
        ic += [C(x, y, 7, '#fff', KOYU, 1) if tek else '', T(x, y + 3.5, s, 10 if tek else b, w=700)]
    ekle(ad, alt, w, h, *ic, T(*f((34.5, 42.9)), 'KARADENİZ', 7.5, '#5b8fb0'), T(*f((31, 35)), 'AKDENİZ', 7.5, '#5b8fb0'))


def nokta(*adlar, **etiket):
    return [(*SEHIR[a], e, y) for a, e, y in adlar]


turkiye('harita-sehir-no', 'Türkiye haritasında 1, 2, 3 ve 4 ile gösterilmiş dört il', nokta(('İzmir', '1', 'sag'), ('Trabzon', '2', 'alt'), ('Antalya', '3', 'ust'), ('Van', '4', 'sol')), b=12)
turkiye('harita-sehir-ad', 'Türkiye haritasında İstanbul, Ankara, İzmir, Antalya, Sivas, Trabzon ve Van', nokta(('İstanbul', 'İstanbul', 'sag'), ('Ankara', 'Ankara', 'alt'), ('İzmir', 'İzmir', 'sag'), ('Antalya', 'Antalya', 'ust'), ('Sivas', 'Sivas', 'alt'), ('Trabzon', 'Trabzon', 'alt'), ('Van', 'Van', 'sol')))
turkiye('harita-gezi', 'Haritada Edirne, Ankara, Kayseri ve Hatay arasında oklarla gösterilen gezi yolu', nokta(('Edirne', 'Edirne', 'sag'), ('Ankara', 'Ankara', 'ust'), ('Kayseri', 'Kayseri', 'sag'), ('Hatay', 'Hatay', 'sag')),
        lambda f: ''.join(ok(*f(a), *f(b), MAVI, 1.5) for a, b in (((27.2, 41.3), (32.3, 40.0)), ((33.2, 39.7), (35.2, 38.95)), ((35.6, 38.4), (36.15, 36.7)))))
turkiye('harita-yerlesim', 'Anadolu haritasında 1, 2, 3 ve 4 ile gösterilen ilk yerleşim yerleri', [(30.08, 37.58, '1', 'ust'), (32.83, 37.67, '2', 'ust'), (38.92, 37.22, '3', 'ust'), (39.73, 38.22, '4', 'ust')], b=12)
turkiye('harita-yerlesim-ad', 'Anadolu haritasında Hacılar, Çatalhöyük, Göbeklitepe ve Çayönü', [(30.08, 37.58, 'Hacılar', 'ust'), (32.83, 37.67, 'Çatalhöyük', 'ust'), (38.92, 37.22, 'Göbeklitepe', 'sol'), (39.73, 38.22, 'Çayönü', 'ust')])
turkiye('harita-urun', 'Türkiye haritasında Rize, Malatya, Zonguldak ve Antalya illeri ve ürünleri; Zonguldak’ın yanında soru işareti', nokta(('Rize', 'Rize: çay', 'alt'), ('Malatya', 'Malatya: kayısı', 'alt'), ('Zonguldak', 'Zonguldak: ?', 'alt'), ('Antalya', 'Antalya: turizm', 'ust')), b=9)
komsular('harita-komsu-no', 'Türkiye ve komşu ülkelerin 1-8 arası numaralandığı harita', dict(zip(('YUN', 'BUL', 'GUR', 'ERM', 'NAH', 'IRN', 'IRK', 'SUR'), '12345678')))
komsular('harita-komsu-ad', 'Türkiye ve komşularının adlarının yazılı olduğu harita', {'YUN': 'Yunanistan', 'BUL': 'Bulgaristan', 'GUR': 'Gürcistan', 'ERM': 'Ermenistan', 'NAH': 'Nahçıvan', 'IRN': 'İran', 'IRK': 'Irak', 'SUR': 'Suriye'}, b=7.4)


def mezopotamya(ad, alt, etiket):
    w = 300
    f, h = proj((25, 50, 29.5, 42.5), w)
    kara = [(35.95, 35.93), (35.9, 35), (35.4, 33.5), (34.8, 32), (34.3, 31.3), (33, 31), (32, 29), (47, 29), (47.7, 30), (48.5, 30.2), (50, 30.1), (50, 43), (41, 43), (41.3, 42.8), (41.6, 42.2), (41.55, 41.52)] + ANADOLU[24:63]
    ic = [R(0, 0, w, h, '#d6eaf5', 4), f'<svg width="{w}" height="{h}">', P(yol(kara, f), '#f3e3c3'), P(yol(TRAKYA, f), '#f3e3c3'), P(yol(ANADOLU, f), '#f3e3c3')]
    ic += [P(yol(FIRAT, f, False), st='#3b82b5', sw=1.8), P(yol(DICLE, f, False), st='#3b82b5', sw=1.8), '</svg>']
    for bo, en, s, b, r in etiket:
        x, y = f((bo, en))
        if len(s) == 1:
            ic.append(C(x, y, 8, '#fff', KOYU, 1) + T(x, y + 3.8, s, 11, w=700))
        else:
            ic.append(T(x, y, s, b, r, w=700))
    ekle(ad, alt, w, h, *ic, pusula(w - 13, 25, .8))


mezopotamya('harita-medeniyet-no', 'Anadolu ve Mezopotamya haritasında 1, 2, 3 ve 4 ile gösterilen bölgeler', [(27.0, 37.4, '1', 0, 0), (28.6, 38.9, '2', 0, 0), (34.5, 39.8, '3', 0, 0), (46.2, 30.9, '4', 0, 0), (40.6, 36.2, 'Fırat', 8, '#3b82b5'), (44.5, 36.4, 'Dicle', 8, '#3b82b5')])
mezopotamya('harita-mezopotamya', 'Fırat ve Dicle nehirleri ile iki nehir arasındaki bölgenin işaretlendiği harita', [(39.2, 34.9, 'Fırat', 9, '#3b82b5'), (45.2, 34.9, 'Dicle', 9, '#3b82b5'), (42.4, 35.2, '?', 22, TURUNCU), (34, 39.2, 'ANADOLU', 10, '#8d6e63')])
w0 = 280
ekle('il-komsu', 'Ortada Çınar ili; kuzeyinde deniz, doğusunda Kaya ili, güneyinde Göl ili, batısında Ova ili', w0, 150, R(0, 0, w0, 150, '#eef2e6', 4), R(0, 0, w0, 34, '#bfe0f2', 4), T(120, 21, 'DENİZ', 11, MAVI, w=700),
     P('M85 34H175L185 70L170 100H90L78 72Z', '#f7c98b', '#8d6e63', 1.5), P('M0 34H85L78 72L90 100H0Z', '#dbe8c8', '#8d6e63', 1), P('M175 34H280V100H170L185 70Z', '#e3d7ec', '#8d6e63', 1), P('M0 100H280V150H0Z', '#f4ddd3', '#8d6e63', 1),
     T(130, 72, 'Çınar ili', 12, w=700), T(40, 72, 'Ova ili', 11), T(225, 64, 'Kaya ili', 11), T(130, 130, 'Göl ili', 11), P('M205 92L218 72L231 92Z', '#a1887f'), P('M222 92L233 78L244 92Z', '#8d6e63'), pusula(262, 22, .9))
ekle('kroki', 'Mahalle krokisi: ortada okul, kuzeyde park, doğuda hastane, güneyde market, batıda kütüphane', 270, 160, R(0, 0, 270, 160, '#f7f3ea', 4), R(84, 0, 12, 160, '#b0bec5'), R(168, 0, 12, 160, '#b0bec5'), R(0, 48, 270, 11, '#b0bec5'), R(0, 104, 270, 11, '#b0bec5'),
     R(100, 63, 64, 37, '#ffe0b2', 3), T(132, 86, 'OKUL', 11, w=700), R(100, 5, 64, 39, '#c8e6c9', 3), agac(114, 40, .7), T(141, 29, 'PARK', 10, w=700), R(184, 63, 82, 37, '#ffcdd2', 3), T(225, 86, 'HASTANE', 10, w=700), R(100, 119, 64, 37, '#bbdefb', 3), T(132, 142, 'MARKET', 10, w=700), R(4, 63, 76, 37, '#d7ccc8', 3), T(42, 86, 'KÜTÜPHANE', 9.5, w=700), pusula(250, 26, 1))

# ---------- 1. tema ----------
def gruplar(ad, alt, orta, dallar):
    ic, yer = [], [(62, 26), (218, 26), (62, 124), (218, 124)]
    for (x, y), (a, b), r in zip(yer, dallar, RENK):
        ic += [L(140, 75, x, y, '#b0bec5', 2), R(x - 58, y - 18, 116, 36, r, 8), T(x, y - 3, a, 10.5, '#fff', w=700), T(x, y + 11, b, 10, '#fff')]
    ekle(ad, alt, 280, 150, *ic, C(140, 75, 25, '#fff3e0', TURUNCU, 2), T(140, 79, orta, 12, w=700))


gruplar('grup-elif', "Elif'in dâhil olduğu dört grup ve her gruptaki rolü", 'Elif', [('Aile', 'abla'), ('Okul', 'sınıf başkanı'), ('Halk oyunları ekibi', 'oyuncu'), ('Fidan dikme ekibi', 'gönüllü')])
gruplar('grup-kerem', "Kerem'in grupları ve rolleri; bir rolün yerinde soru işareti var", 'Kerem', [('Aile', 'kardeş'), ('Okul', '?'), ('Futbol takımı', 'kaleci'), ('Mahalle', 'komşu')])
ekle('nobetci', 'Okul koridorunda nöbetçi kolluğu takan bir öğrenci', 220, 125, R(0, 0, 220, 125, '#fff8e7', 4), R(0, 105, 220, 20, '#d7ccc8'), R(14, 28, 44, 77, '#a1887f', 2), C(50, 68, 2.5, SARI), R(18, 14, 36, 11, '#fff', 2, GRI), T(36, 23, '5-B', 8.5, w=700), kisi(120, 112, MAVI, 1.45, sag='yan'), R(104, 60, 10, 10, '#d32f2f', 1), R(150, 22, 62, 26, '#fff', 3, GRI), T(181, 39, 'NÖBETÇİ', 10.5, '#d32f2f', w=700), L(152, 46, 113, 64, '#d32f2f', 1))
ekle('gorev-pano', "5-A sınıfının proje görevleri panosu: Ayşe yönetici, Can kampanya sorumlusu, Ece kaynak belirleyici, Mert boş", 270, 135, R(2, 2, 266, 131, '#c69c6d', 6), R(9, 9, 252, 117, '#fffdf5', 2), T(135, 26, 'PROJEMİZ: KÖY OKULUNA KİTAP', 11, w=700),
     *(R(16 + 61 * i, 38, 56, 78, r, 3) + T(44 + 61 * i, 54, a, 10.5, w=700) + ''.join(T(44 + 61 * i, 74 + 12 * j, s, 8.8) for j, s in enumerate(b.split('\n'))) for i, (a, b, r) in enumerate([('Ayşe', 'yönetici', '#ffe0b2'), ('Can', 'kampanya\nsorumlusu\n(duyuru)', '#c8e6c9'), ('Ece', 'kaynak\nbelirleyici', '#bbdefb'), ('Mert', '?', '#f8bbd0')])))
sutun('bagis-sinif', 'Sınıfların topladığı kitap sayısı: 5-A 40, 5-B 60, 5-C 30, 5-D 50', 'Sınıfların Topladığı Kitap Sayısı', [('5-A', 40), ('5-B', 60), ('5-C', 30), ('5-D', 50)], 60, 10, 'kitap')
ekle('afis-kitap', 'Kitap bağışı kampanyası afişi', 200, 150, R(2, 2, 196, 146, '#fff3e0', 6, TURUNCU, 2), T(100, 26, 'BİR KİTAP DA SEN VER!', 12.5, '#b23c17', w=700), *(R(52 + 17 * i, 48 + (i % 2) * 4, 14, 42 - (i % 2) * 4, r, 1) for i, r in enumerate(RENK[:6])), L(44, 91, 160, 91, '#795548', 3), T(100, 111, 'Toplanan kitaplar depremden', 9.5), T(100, 123, 'etkilenen okullara gönderilecek.', 9.5), T(100, 140, 'Okul kütüphanesi · 4-15 Ocak', 9, GRI, w=700))
ekle('afis-kan', 'Kan bağışı afişi', 190, 140, R(2, 2, 186, 136, '#fff', 6, '#d32f2f', 2), P('M95 14Q121 50 121 64A26 26 0 0 1 69 64Q69 50 95 14Z', '#d32f2f'), P('M95 52V76M83 64H107', st='#fff', sw=5), T(95, 110, 'Kan ver, hayat kurtar.', 12.5, '#b71c1c', w=700), T(95, 127, 'Kan bağışı günü: 15 Ocak', 9.5, GRI))
ekle('imece', 'Köylülerin birlikte bir evin çatısını onardığı çizim', 270, 130, R(0, 0, 270, 130, '#e3f2fd', 4), R(0, 108, 270, 22, '#aed581'), ev(135, 112, 1.75), L(92, 112, 108, 62, '#795548', 3), L(100, 112, 116, 64, '#795548', 3), *(L(94 + 3.2 * i, 106 - 10 * i, 101 + 3.2 * i, 106 - 10 * i, '#795548', 2) for i in range(5)), kisi(48, 118, MAVI, .95, sag='yukari'), kisi(74, 120, PEMBE, .9, uzun=True, sag='yan'), kisi(200, 119, YESIL, .95, sol='yukari'), kisi(230, 121, MOR, .9, sol='yan', uzun=True), R(174, 104, 22, 5, '#8d6e63'), R(176, 99, 22, 5, '#a1887f'), kisi(112, 58, TURUNCU, .5, sag='yukari'))
ekle('market-yardim', 'Yaşlı bir komşunun poşetlerini taşıyan çocuk', 220, 120, R(0, 0, 220, 120, '#fff8e7', 4), R(0, 100, 220, 20, '#cfd8dc'), apartman(36, 101, 6, 1.1, '#bcaaa4'), kisi(112, 110, YESIL, 1.1), kisi(160, 110, MOR, 1.15, '#cfd8dc', uzun=True), L(177, 85, 179, 110, '#795548', 2.5), P('M92 88H105V104H92Z', '#fff', GRI), P('M95 88Q98 80 102 88', st=GRI, sw=1.2), P('M118 88H131V104H118Z', '#fff', GRI), P('M121 88Q124 80 128 88', st=GRI, sw=1.2))
ekle('konusma-kutlama', 'İki arkadaşın konuşması', 280, 135, R(0, 0, 280, 135, '#f1f8e9', 4), kisi(36, 130, TURUNCU, 1), kisi(244, 130, MAVI, 1, uzun=True), balon(48, 8, 126, 48, ['Bizim ülkemizde yeni yıl', 'baharda kutlanır. Sofraya', 'yedi çeşit yiyecek koyarız.'], (48, 76), b=9), balon(110, 66, 118, 46, ['Ne güzel! Bize de', 'anlatır mısın? Biz de', 'baklava getirelim.'], (232, 84), b=9))
ekle('konusma-alay', 'İki öğrencinin yeni gelen öğrenci hakkında konuşması', 280, 130, R(0, 0, 280, 130, '#fff3e0', 4), kisi(34, 126, MOR, 1), kisi(246, 126, YESIL, 1), balon(46, 8, 128, 44, ['Ayla: Yeni gelen çocuğun', 'konuşması değişik, oyuna', 'almayalım.'], (46, 72), b=9), balon(104, 60, 124, 44, ['Ozan: Şivesi farklı olabilir.', 'Gel, onu da oyuna', 'çağıralım.'], (234, 80), b=9))
ekle('venn-kktc', 'Türkiye ve KKTC kümeleri; ortak bölümde soru işareti', 260, 130, E(95, 70, 82, 54, '#ffcdd2cc', '#c62828', 1.2), E(165, 70, 82, 54, '#bbdefbaa', MAVI, 1.2), T(58, 50, 'TÜRKİYE', 10.5, w=700), T(203, 50, 'KKTC', 10.5, w=700), T(54, 72, 'Başkent:', 9.5), T(54, 84, 'Ankara', 9.5), T(206, 72, 'Başkent:', 9.5), T(206, 84, 'Lefkoşa', 9.5), T(130, 80, '?', 26, TURUNCU, w=700), T(130, 12, 'Ortak özellikler nereye yazılır?', 9, GRI))
ekle('kultur-cay', 'Çay bardağı', 100, 90, E(50, 78, 30, 6, '#fff', GRI), P('M36 16Q40 40 38 48Q34 66 42 74H58Q66 66 62 48Q60 40 64 16Z', '#ffffff', GRI, 1.2), P('M38 28Q40 40 38.500 49Q35.500 65 42.500 73H57.500Q64.500 65 61.500 49Q60 40 62 28Z', '#c0392b'))
ekle('kultur-kilim', 'Geometrik motifli kilim', 100, 90, R(12, 12, 76, 66, '#a93226', 1), R(17, 17, 66, 56, '#f5e6c8'), *(P(f'M{28 + 22 * i} {32 + 26 * j}l9 -11l9 11l-9 11Z'.replace('M', 'M'), [MAVI, '#a93226', YESIL][(i + j) % 3], KOYU, .8) for i in range(2) for j in range(2)), *(L(15 + 5 * i, y, 15 + 5 * i, y + 5 * d, '#8d6e63', 1) for i in range(15) for y, d in ((12, -1), (78, 1))))
ekle('kultur-baglama', 'Bağlama', 100, 90, GR(50, 45, 1, '<g transform="rotate(40)">', E(0, 20, 13, 18, '#b9772e', '#6d4c41', 1.2), R(-2.5, -42, 5, 48, '#8d5524'), R(-4, -46, 8, 8, '#6d4c41', 1), L(-1, -40, -1, 30, '#eee', .7), L(1, -40, 1, 30, '#eee', .7), C(0, 18, 2.5, '#4e342e'), '</g>'))
ekle('kultur-kahve', 'Köpüklü Türk kahvesi fincanı', 100, 90, E(46, 74, 34, 7, '#fff', GRI), P('M22 34H70Q70 68 46 70Q22 68 22 34Z', '#fff', GRI, 1.3), E(46, 34, 24, 6, '#6d3b1f', GRI), E(42, 34, 12, 3, '#a9714b'), P('M70 42Q86 42 80 54Q76 60 66 58', st=GRI, sw=2.5), *(P(f'M{36 + 10 * i} 24q-4 -6 0 -10', st='#bbb', sw=1.4) for i in range(3)))
pasta('gonullu-pasta', 'Öğrencilerin katıldığı gönüllülük çalışmaları: kitap toplama %40, fidan dikme %30, hayvanlara mama %20, huzurevi ziyareti %10', 'Katılmak İstenen Gönüllülük Çalışması', [('Kitap toplama', 40), ('Fidan dikme', 30), ('Hayvanlara mama', 20), ('Huzurevi ziyareti', 10)])
ekle('terazi-hak', 'Bir kefesinde hak, diğer kefesinde sorumluluk yazan dengede duran terazi', 220, 120, L(110, 18, 110, 100, '#6d4c41', 4), L(45, 32, 175, 32, '#6d4c41', 3.5), C(110, 18, 5, SARI), R(84, 100, 52, 8, '#6d4c41', 3), *(L(x, 32, x - 26, 66, GRI) + L(x, 32, x + 26, 66, GRI) + P(f'M{x - 30} 66H{x + 30}Q{x} 92 {x - 30} 66Z', r) + T(x, 61, s, 10 if len(s) < 5 else 7.6, w=700) for x, s, r in ((45, 'HAK', MAVI), (175, 'SORUMLULUK', YESIL))))

# ---------- 2. tema ----------
def degisim(ad, alt, sol, sag, a='1985', b='2025'):
    ekle(ad, alt, 290, 118, R(0, 0, 141, 100, '#dff0fa', 4), R(149, 0, 141, 100, '#dff0fa', 4), *sol, *sag, T(70, 113, a, 11, w=700), T(219, 113, b, 11, w=700))


degisim('degisim-kent', 'Aynı yerin 1985 ve 2025 çizimi: önce tarla ve iki ev, sonra apartmanlar ve yol', [R(0, 62, 141, 38, '#b7d98a'), ev(30, 70, .8), ev(72, 66, .7), *(agac(102 + 16 * i, 72 + 4 * (i % 2), .8) for i in range(3)), *(L(8, 80 + 5 * i, 132, 80 + 5 * i, '#8bb35c', 2) for i in range(4))],
        [R(149, 62, 141, 38, '#cfd8dc'), *(apartman(170 + 33 * i, 80, k, .95, r) for i, (k, r) in enumerate([(5, '#b0bec5'), (6, '#bcaaa4'), (4, '#c5cae9'), (5, '#b0bec5')])), R(149, 84, 141, 12, '#607d8b'), *(R(156 + 24 * i, 89, 12, 2, '#fff') for i in range(6))])
degisim('degisim-golkurak', 'Aynı gölün 1985 ve 2025 çizimi: önce dolu göl ve kuşlar, sonra çok küçülmüş göl ve çatlak toprak', [R(0, 50, 141, 50, '#b7d98a'), E(70, 76, 60, 19, '#4fa3d1'), *(P(f'M{30 + 28 * i} {24 + 6 * (i % 2)}q5 -6 9 0q5 -6 9 0', st=KOYU, sw=1.4) for i in range(3)), agac(14, 60, .6), agac(126, 60, .6)],
        [R(149, 50, 141, 50, '#d9c08c'), E(219, 77, 18, 6, '#4fa3d1'), *(P(f'M{158 + 22 * i} {62 + 8 * (i % 2)}l6 7l-4 8l7 6', st='#a1824a', sw=1.2) for i in (0, 1, 4, 5))])
degisim('degisim-orman', 'Aynı yamacın 2005 ve 2025 çizimi: önce çıplak yamaç, sonra ağaçlandırılmış yamaç', [P('M0 100V70Q70 20 141 60V100Z', '#d2b48c'), cam(40, 66, .5), *(P(f'M{60 + 20 * i} {60 + 5 * i}l4 18', st='#a1824a', sw=1.4) for i in range(3))],
        [P('M149 100V70Q219 20 290 60V100Z', '#a5cf87'), *(cam(162 + 19 * i, y, .75) for i, y in enumerate((78, 66, 58, 56, 58, 64, 74))), *(cam(172 + 24 * i, 92, .8) for i in range(5))], '2005', '2025')
sutun('nufus-il', 'Bir ilin nüfusu (bin kişi): 1980 200, 2000 450, 2010 700, 2025 900', 'Yeşilova İlinin Nüfusu', [('1980', 200), ('2000', 450), ('2010', 700), ('2025', 900)], 1000, 200, 'bin kişi', renkler=[TURKUAZ])
cizgi('tarim-alani', 'Bir ilde tarım alanı: 1990 80, 2000 65, 2010 50, 2020 30 bin hektar', 'Yeşilova İlinde Tarım Alanı', [('1990', 80), ('2000', 65), ('2010', 50), ('2020', 30)], 100, 20, 'bin hektar', r=YESIL)
ekle('balik-kilcigi', 'Balık kılçığı diyagramı: nedenler fabrikaların kurulması, göç, yeni yollar; sonuç kısmında soru işareti', 290, 120, L(10, 62, 208, 62, KOYU, 2.5), P('M208 44L284 44L284 80L208 80L196 62Z', '#ffe0b2', TURUNCU, 1.3), T(243, 59, 'SONUÇ', 9.5, w=700), T(243, 73, '?', 13, TURUNCU, w=700), *(L(x, y, x + 24, 62, GRI, 1.8) + R(x - 34, y - (17 if y < 62 else 0), 80, 17, '#e3f2fd', 4) + T(x + 6, y - (5 if y < 62 else -12), s, 9, w=600) for x, y, s in ((40, 30, 'Köyden kente göç'), (136, 30, 'Yeni yollar'), (86, 94, 'Yeni fabrikalar'))), T(64, 8.5, 'NEDENLER', 9, GRI, w=700))


def afet(ad, alt, *ic):
    ekle(ad, alt, 110, 84, R(0, 0, 110, 84, '#e8f1f5', 4), *ic)


afet('afet-sel', 'Suların içinde kalmış ev', ev(55, 66, 1.1), P('M0 54Q14 48 28 54T56 54T84 54T110 54V84H0Z', '#4fa3d1cc'), *(L(12 + 18 * i, 6, 8 + 18 * i, 16, '#4fa3d1', 1.6) for i in range(6)))
afet('afet-deprem', 'Duvarları çatlamış, yana yatmış bina ve yarılmış yer', R(0, 68, 110, 16, '#bcaaa4'), '<g transform="rotate(9 55 68)">', apartman(55, 68, 5, .95), P('M44 12l8 12l-6 10l9 14l-5 12', st=KOYU, sw=1.8), '</g>', P('M20 68l8 6l-5 10M84 68l-6 7l8 9', st=KOYU, sw=1.6))
afet('afet-heyelan', 'Yamaçtan kayan toprak ve önündeki ev', P('M0 84V14Q40 18 64 60L110 70V84Z', '#8d6e63'), P('M18 24Q46 34 60 62L84 72H30Z', '#6d4c41'), *(C(x, y, r, '#4e342e') for x, y, r in ((50, 50, 4), (62, 60, 5), (72, 66, 3.5), (40, 38, 3))), ev(92, 74, .7), ok(22, 18, 44, 38, '#d32f2f', 2))
afet('afet-cig', 'Karlı dağ yamacından aşağı kayan kar kütlesi', P('M0 84L44 8L70 46L84 30L110 70V84Z', '#90a4ae'), P('M44 8L58 29L50 34L42 28L34 34L31 31Z', '#fff'), P('M40 36Q58 46 70 66Q88 64 92 78H34Q44 62 40 36Z', '#fff', '#b0bec5', 1), *(C(x, y, r, '#fff', '#b0bec5') for x, y, r in ((62, 68, 6), (76, 71, 7), (88, 75, 5))), ok(60, 28, 80, 54, '#d32f2f', 2))
afet('afet-yangin', 'Alevler içindeki orman', R(0, 70, 110, 14, '#8d6e63'), *(cam(16 + 26 * i, 72, 1) for i in range(4)), *(P(f'M{x} 74Q{x - 11} 60 {x} 42Q{x + 2} 52 {x + 6} 50Q{x + 13} 64 {x + 6} 74Z', '#f4511e') + P(f'M{x + 1} 74Q{x - 4} 66 {x + 2} 56Q{x + 8} 66 {x + 5} 74Z', '#ffca28') for x in (28, 54, 82)))
ekle('cok-kapan', 'Deprem anında yapılacak hareketin üç adımı', 290, 112, *(R(97 * i, 0, 94, 94, '#fff8e7', 5, '#e0d5bd') for i in range(3)), *(T(47 + 97 * i, 108, s, 11, w=700) for i, s in enumerate(('1. ?', '2. KAPAN', '3. TUTUN'))),
     P('M44 84H60M36 84L40 62L56 70L60 84', st='#37474f', sw=6), P('M38 64L46 40', st=MAVI, sw=13), C(50, 30, 8.5, '#f2c9a1'), P('M41.500 29Q42 19 51 20Q59 22 58 30Q50 24 41.500 29Z', '#4e342e'), L(46, 44, 60, 56, '#f2c9a1', 4.5),
     R(108, 34, 72, 5, '#8d6e63'), R(111, 39, 4, 46, '#8d6e63'), R(173, 39, 4, 46, '#8d6e63'), P('M132 80Q130 58 150 60Q164 64 160 82Z', MAVI), C(135, 68, 8, '#f2c9a1'), P('M127 66Q128 58 136 59Q143 61 143 67Q136 62 127 66Z', '#4e342e'), P('M148 64Q136 54 130 62', st='#f2c9a1', sw=4.5), L(140, 83, 166, 83, '#37474f', 5),
     R(205, 34, 72, 5, '#8d6e63'), R(208, 39, 4, 46, '#8d6e63'), R(270, 39, 4, 46, '#8d6e63'), P('M232 80Q232 58 250 60Q262 64 260 82Z', MAVI), C(236, 67, 8, '#f2c9a1'), P('M228 65Q229 57 237 58Q244 60 244 66Q237 61 228 65Z', '#4e342e'), P('M240 72L211 56', st='#f2c9a1', sw=4.5), L(240, 83, 264, 83, '#37474f', 5))
ekle('toplanma', 'Yeşil zemin üzerinde, dört yönden ortadaki insan grubunu gösteren oklar bulunan levha', 110, 110, R(3, 3, 104, 104, '#1b8a4b', 8, '#fff', 2), *(GR(x, 76, .62, C(0, -52, 8, '#fff'), P('M-9 0V-40H9V0Z', '#fff')) for x in (41, 55, 69)), *(ok(a, b, c, d, '#fff', 3.2) for a, b, c, d in ((15, 15, 30, 30), (95, 15, 80, 30), (15, 95, 30, 80), (95, 95, 80, 80))))
ekle('deprem-cantasi', 'Afet çantası ve yanında su, fener, düdük, ilk yardım malzemesi, battaniye ve oyun konsolu', 290, 130, R(0, 0, 290, 130, '#fffaf0', 4), R(16, 34, 66, 78, '#c0392b', 12), P('M34 34Q34 16 49 16Q64 16 64 34', st='#7b241c', sw=4), R(24, 72, 50, 30, '#e57368', 6), T(49, 60, 'AFET', 10, '#fff', w=700), T(49, 92, 'ÇANTASI', 9, '#fff', w=700),
     R(107, 18, 14, 32, '#8ecae6', 3), R(110, 12, 8, 7, MAVI, 1), T(114, 62, 'su', 9), P('M162 24H182L190 18V44L182 38H162Z', SARI, GRI), T(176, 62, 'fener', 9), E(240, 34, 11, 10, '#f4a261', GRI), R(216, 25, 22, 9, '#f4a261', 1, GRI), T(234, 62, 'düdük', 9),
     R(98, 78, 34, 26, '#fff', 3, '#d32f2f', 1.5), P('M115 83V99M107 91H123', st='#d32f2f', sw=4), T(115, 119, 'ilk yardım', 9), R(158, 78, 38, 26, '#9fa8da', 4), *(L(158, 84 + 6 * i, 196, 84 + 6 * i, '#5c6bc0') for i in range(4)), T(177, 119, 'battaniye', 9), R(214, 80, 46, 24, '#455a64', 10), C(226, 92, 4, '#cfd8dc'), C(246, 88, 2.5, '#ef5350'), C(252, 95, 2.5, '#66bb6a'), T(237, 119, 'oyun konsolu', 9))
pasta('afet-pasta', 'Bir ilde 20 yılda yaşanan afetlerin dağılımı: sel %45, heyelan %30, deprem %15, çığ %10', 'Dereköy İlinde 20 Yılda Yaşanan Afetler', [('Sel', 45), ('Heyelan', 30), ('Deprem', 15), ('Çığ', 10)])
ekle('dere-yatagi', 'Dere yatağının içine yapılmış evler ve yamaçtaki ev, 1 ve 2 ile işaretli', 280, 130, R(0, 0, 280, 130, '#e3f2fd', 4), P('M0 130V70Q60 66 100 100H180Q220 60 280 40V130Z', '#a5cf87'), P('M100 101H180V130H100Z', '#4fa3d1'), ev(122, 108, .85), ev(160, 108, .85), ev(246, 56, .85), agac(26, 74, .8), agac(50, 78, .8), C(141, 58, 10, '#fff', KOYU), T(141, 62, '1', 12, w=700), C(246, 10, 9, '#fff', KOYU), T(246, 14, '2', 11, w=700))
sutun('sinir-uzunluk', 'Kara sınırı uzunlukları (km, yaklaşık): Suriye 911, İran 560, Irak 384, Bulgaristan 269, Yunanistan 203', 'Komşularımızla Kara Sınırımız (yaklaşık)', [('Suriye', 911), ('İran', 560), ('Irak', 384), ('Bulgaristan', 269), ('Yunanistan', 203)], 1000, 200, 'km', b=8.6)


def bayrak(ad, alt, *ic):
    ekle(ad, alt, 108, 72, *ic, R(.5, .5, 107, 71, 'none', 0, '#9e9e9e'))


bayrak('bayrak-bg', 'Üstten alta beyaz, yeşil, kırmızı yatay şeritli bayrak', R(0, 0, 108, 24, '#fff'), R(0, 24, 108, 24, '#00966E'), R(0, 48, 108, 24, '#D62612'))
bayrak('bayrak-ge', 'Beyaz zeminde bir büyük ve dört küçük kırmızı haç bulunan bayrak', R(0, 0, 108, 72, '#fff'), R(47, 0, 14, 72, '#e41e26'), R(0, 29, 108, 14, '#e41e26'), *(R(x - 2.5, y - 8, 5, 16, '#e41e26') + R(x - 8, y - 2.5, 16, 5, '#e41e26') for x in (23.5, 84.5) for y in (14.5, 57.5)))
bayrak('bayrak-gr', 'Mavi beyaz çizgili, sol üst köşesinde beyaz haç bulunan bayrak', *(R(0, 8 * i, 108, 8, '#0D5EAF' if i % 2 == 0 else '#fff') for i in range(9)), R(0, 0, 40, 40, '#0D5EAF'), R(16, 0, 8, 40, '#fff'), R(0, 16, 40, 8, '#fff'))
bayrak('bayrak-tr', 'Kırmızı zeminde beyaz ay ve yıldız bulunan bayrak', R(0, 0, 108, 72, '#E30A17'), C(38, 36, 18, '#fff'), C(42.5, 36, 14.4, '#E30A17'), P('M' + 'L'.join(f'{63 + (9 if i % 2 == 0 else 3.45) * math.cos(math.radians(180 + 36 * i)):.2f} {36 + (9 if i % 2 == 0 else 3.45) * math.sin(math.radians(180 + 36 * i)):.2f}' for i in range(10)) + 'Z', '#fff'))

# ---------- 3. tema ----------
def serit(ad, alt, noktalar, w=290):
    ic = [L(12, 50, w - 12, 50, KOYU, 3), P(f'M{w - 12} 50l-9 -6v12Z', KOYU), L(150, 34, 150, 66, '#d32f2f', 2.5), T(150, 28, 'MİLAT (0)', 9.5, '#d32f2f', w=700), T(52, 92, '← MÖ (milattan önce)', 9, GRI), T(228, 92, 'MS (milattan sonra) →', 9, GRI)]
    for x, u, a in noktalar:
        ic += [C(x, 50, 5, TURUNCU, '#fff', 1.2), T(x, 38, u, 10.5, w=700), T(x, 70, a, 9)]
    ekle(ad, alt, w, 98, *ic)


serit('serit-no', 'Tarih şeridi: I 3200 ve II 700 miladın solunda, III 330 ve IV 1453 miladın sağında', [(50, 'I', '3200'), (105, 'II', '700'), (200, 'III', '330'), (255, 'IV', '1453')])
serit('serit-olay', 'Tarih şeridi: yazının icadı MÖ 3200, para MÖ 600, İstanbul’un fethi MS 1453, Cumhuriyet MS 1923', [(42, 'Yazı', '3200'), (104, 'Para', '600'), (206, 'Fetih', '1453'), (252, 'Cumhuriyet', '1923')])
ekle('gobeklitepe', 'Üzerinde hayvan kabartmaları olan T biçimli dikili taşlar', 250, 130, R(0, 0, 250, 130, '#fdf3dc', 4), P('M0 104Q60 92 125 100T250 98V130H0Z', '#d9bf8c'), *(GR(x, y, s, P('M-26 -84H26V-62H10V0H-10V-62H-26Z', '#c8b08a', '#8d7348', 1.4), P('M-6 -36Q-4 -46 4 -44Q8 -40 2 -36ZM3 -43Q6 -50 2 -53L-2 -51M-2 -36V-29M1 -36V-29', '#a88f62', '#8d7348', 1.2), P('M-6 -14q3 -6 6 0t6 0', st='#8d7348', sw=1.6)) for x, y, s in ((52, 112, .85), (125, 120, 1.15), (200, 112, .85))))
ekle('catalhoyuk', 'Birbirine bitişik evler; damlarda insanlar ve merdivenler var', 270, 135, R(0, 0, 270, 135, '#fdf3dc', 4), R(0, 118, 270, 17, '#b7d98a'), *(R(x, y, 56, 118 - y, r, 1, '#8d6e63') + R(x + 34, y + 8, 7, 7, '#5d4037') for x, y, r in ((20, 60, '#d9b98a'), (76, 46, '#cfae7d'), (132, 58, '#d9b98a'), (188, 50, '#cfae7d'))), *(L(x, y, x + 6, y - 26, '#5d4037', 2.2) + L(x + 8, y, x + 14, y - 26, '#5d4037', 2.2) + ''.join(L(x + 1.3 * i + 1, y - 5 * i - 4, x + 1.3 * i + 9, y - 5 * i - 4, '#5d4037', 1.5) for i in range(4)) for x, y in ((44, 62, ), (154, 60))), kisi(102, 47, TURUNCU, .55), kisi(216, 51, MAVI, .55, uzun=True), kisi(70, 60, YESIL, .5))
ekle('avci-ciftci', 'İki yaşam biçimi: solda mağara önünde mızraklı avcı, sağda tarlasını süren ve evi olan çiftçi', 290, 118, R(0, 0, 141, 98, '#e8e4d8', 4), P('M0 98V40Q36 4 74 44V98Z', '#8d8577'), P('M16 98Q18 54 40 54Q60 56 60 98Z', '#4e4a42'), kisi(92, 94, '#8d6e63', .9, sag='yan'), L(112, 34, 108, 94, '#5d4037', 2), P('M112 24l4 12h-8Z', GRI), P('M120 90q6 -12 14 -6l4 -6v14h-3v-5h-9v5Z', '#a1887f'), R(149, 0, 141, 98, '#e3f2fd', 4), R(149, 66, 141, 32, '#b7d98a'), ev(176, 74, .9), kisi(216, 94, YESIL, .85, sag='yan'), *(P(f'M{240 + 10 * i} 94v-18m0 2l-3 -4m3 4l3 -4m-3 9l-3 -4m3 4l3 -4', st='#c79a1c', sw=1.6) for i in range(5)), T(70, 113, 'I', 12, w=700), T(219, 113, 'II', 12, w=700))
ekle('hoyuk', 'Höyük kesiti: en üstte 4, en altta 1 numaralı katman', 260, 125, R(0, 0, 260, 125, '#e3f2fd', 4), R(0, 106, 260, 19, '#8d6e63'), P('M20 106Q130 -60 240 106Z', '#c69c6d'), P('M30 92Q130 70 230 92L240 106H20Z', '#8a5a33'), P('M44 74Q130 52 216 74L230 92Q130 70 30 92Z', '#a9744a'), P('M64 54Q130 36 196 54L216 74Q130 52 44 74Z', '#bf8d5e'), *(C(130, y, 8, '#fff', KOYU) + T(130, y + 4, s, 10.5, w=700) for y, s in ((34, '4'), (54, '3'), (72, '2'), (93, '1'))), P('M70 92l8 -3l-2 8Z', '#f5deb3'), agac(236, 106, .6))
ekle('tablet', 'Üzerinde çivi biçimli işaretler bulunan kil tablet', 130, 110, R(18, 6, 94, 98, '#c9a27a', 14, '#8d6e63', 1.6), *(P(f'M{30 + 15 * i} {22 + 16 * j}l7 2l-5 3Zm3 3l{4 if (i + j) % 2 else 1} 8', '#6d4c41', '#6d4c41', 1) for i in range(5) for j in range(5) if (i * 3 + j) % 7))
ekle('sikke', 'Üzerinde bir baş kabartması olan eski metal para', 110, 110, C(55, 55, 46, '#d8b04a', '#9c7a21', 2.5), C(55, 55, 38, 'none', '#9c7a21', 1), P('M36 72Q30 44 48 32Q68 24 78 42L84 52L76 56L80 64L68 66Q62 78 36 72Z', '#b98f2c', '#7a5c14', 1.5), C(66, 46, 2.5, '#4e3a0c'), P('M48 32Q42 40 46 48M42 42Q38 54 44 62', st='#7a5c14', sw=1.6))
ekle('tekerlek', 'Tahta parçalardan yapılmış eski bir tekerlek', 110, 110, C(55, 55, 46, '#b07a42', '#5d4037', 3), L(38, 13, 38, 97, '#5d4037', 1.8), L(72, 13, 72, 97, '#5d4037', 1.8), R(20, 30, 70, 7, '#7b5230', 2), R(20, 73, 70, 7, '#7b5230', 2), C(55, 55, 8, '#f3e3c3', '#5d4037', 2))
ekle('kanun-tas', 'Üst bölümünde iki figür, alt bölümünde yazılar olan yüksek siyah taş', 100, 130, P('M28 126L24 20Q50 0 76 20L72 126Z', '#4a4a4a', '#222', 1.5), GR(40, 46, .42, C(0, -53, 8, '#bdbdbd'), P('M-8 0V-42H8V0Z', '#bdbdbd')), GR(62, 46, .46, C(0, -53, 8, '#bdbdbd'), P('M-9 0V-42H9V0Z', '#bdbdbd')), L(30, 50, 70, 50, '#bdbdbd', 1), *(L(31, 58 + 6 * i, 69, 58 + 6 * i, '#8f8f8f', 1.6, 'stroke-dasharray="3 2 1 2"') for i in range(11)))
ekle('miras-peribacasi', 'Peri bacaları', 110, 84, R(0, 0, 110, 84, '#fbe9d0', 4), *(P(f'M{x - 11} 80L{x - 5} {y}H{x + 5}L{x + 11} 80Z', '#e3c193', '#a9824f') + P(f'M{x - 10} {y + 2}Q{x} {y - 18} {x + 10} {y + 2}Z', '#8d6e63') for x, y in ((24, 36), (54, 26), (86, 40))), R(51, 58, 6, 9, '#5d4037', 2), R(0, 78, 110, 6, '#d2b48c'))
ekle('miras-cami', 'Büyük kubbeli ve dört minareli cami', 110, 84, R(0, 0, 110, 84, '#e3f2fd', 4), R(24, 48, 62, 30, '#d7ccc8'), P('M30 48Q55 12 80 48Z', '#90a4ae'), L(55, 24, 55, 30, SARI, 2), *(R(x - 2, 20, 4, 58, '#d7ccc8') + P(f'M{x - 3} 20L{x} 6L{x + 3} 20Z', '#78909c') for x in (12, 22, 88, 98)), P('M49 78V64Q55 56 61 64V78Z', '#5d4037'), R(0, 78, 110, 6, '#a5cf87'))
ekle('miras-karagoz', 'Perdede iki gölge oyunu figürü', 110, 84, R(4, 4, 102, 76, '#8e2f2f', 4), R(12, 12, 86, 58, '#fff6d5'), GR(38, 68, .8, P('M-9 0V-38H9V0Z', '#c0392b'), C(0, -47, 9, '#e6b17e'), P('M-11 -52Q0 -72 11 -52Z', '#2e7d32'), P('M-7 -42Q0 -32 8 -42Z', '#222'), L(9, -30, 22, -40, '#e6b17e', 4)), GR(72, 68, .8, P('M-8 0V-40H8V0Z', '#2E5FA8'), C(0, -48, 8, '#e6b17e'), P('M-8 -54L0 -72L8 -54Z', '#c0392b'), P('M-4 -42L-10 -34L0 -40Z', '#222'), L(-8, -30, -18, -26, '#e6b17e', 4)))
ekle('miras-tiyatro', 'Yarım daire biçiminde basamaklı antik tiyatro', 110, 84, R(0, 0, 110, 84, '#e3f2fd', 4), *(P(f'M{55 - r} 20A{r} {r * .95} 0 0 0 {55 + r} 20Z', c, '#8d7348', 1) for r, c in ((50, '#d9c7a0'), (41, '#e8dab8'), (32, '#d9c7a0'), (23, '#e8dab8'), (14, '#c8ad7a'))), R(34, 10, 42, 10, '#cbb58a', 0, '#8d7348'))
sutun('muze-ziyaret', 'Bir müzenin ziyaretçi sayıları: 2022 30, 2023 45, 2024 70, 2025 90 bin kişi', 'Höyük Müzesinin Ziyaretçi Sayısı', [('2022', 30), ('2023', 45), ('2024', 70), ('2025', 90)], 100, 20, 'bin kişi', renkler=[TURUNCU])

# ---------- 4. tema ----------
ekle('sandik', 'Oy sandığına zarf atan ve sırada bekleyen öğrenciler', 270, 125, R(0, 0, 270, 125, '#f3e5f5', 4), R(0, 108, 270, 17, '#d1c4e9'), R(56, 8, 158, 20, '#fff', 3, MOR), T(135, 22, '5-C SINIF BAŞKANI SEÇİMİ', 10.5, MOR, w=700), R(38, 70, 52, 40, '#fff', 3, MAVI, 2), R(50, 74, 28, 3.5, KOYU), T(64, 97, 'SANDIK', 9.5, MAVI, w=700), '<g transform="rotate(-8 72 62)">', R(60, 55, 24, 15, '#fffde7', 1, GRI), P('M60 55L72 64L84 55', st=GRI), '</g>', kisi(112, 114, TURUNCU, 1.05, sol='yan'), kisi(156, 114, YESIL, 1.05, uzun=True), kisi(194, 114, MAVI, 1.05), kisi(232, 114, PEMBE, 1.05, uzun=True))
sutun('secim-sonuc', 'Sınıf başkanı seçimi sonuçları: Derya 12, Emir 8, Zehra 7, Boran 3 oy', 'Sınıf Başkanı Seçimi Sonuçları', [('Derya', 12), ('Emir', 8), ('Zehra', 7), ('Boran', 3)], 14, 2, 'oy')
ekle('dilekce', 'Belediyeye yazılmış, bazı bölümleri numaralanmış dilekçe', 230, 190, R(2, 2, 226, 186, '#fff', 2, GRI), T(115, 22, 'ÇINAR BELEDİYE BAŞKANLIĞINA', 9.5, w=700), C(212, 19, 8, SARI), T(212, 23, '1', 10, w=700), *(T(14, 46 + 14 * i, s, 9.2, a='start') for i, s in enumerate(('   Ihlamur Sokak’taki çocuk parkının salıncağı', 'kırıktır. Küçük çocuklar için tehlikelidir.', '   Salıncağın onarılmasını arz ederim.'))), C(212, 70, 8, SARI), T(212, 74, '2', 10, w=700), T(196, 102, '12.01.2027', 9.2, a='end'), C(212, 99, 8, SARI), T(212, 103, '3', 10, w=700), T(170, 120, 'Ali Yurt', 9.2), P('M150 132q8 -10 14 0t12 -4t16 2', st=MAVI, sw=1.3), T(14, 152, 'Adres:', 9.2, a='start', w=700), T(14, 166, '?', 14, TURUNCU, 'start', 700))
ekle('sokak-sorun', 'Bir sokakta çukurlu yol, yanmayan sokak lambası, taşmış çöp kutusu', 280, 130, R(0, 0, 280, 130, '#37474f', 4), C(252, 20, 9, '#fff9c4'), apartman(40, 92, 6, 1, '#78909c'), apartman(78, 92, 5, 1, '#90a4ae'), R(0, 92, 280, 12, '#b0bec5'), R(0, 104, 280, 26, '#546e7a'), E(176, 117, 24, 6, '#263238', '#90a4ae', 1.5), R(146, 30, 4, 64, '#cfd8dc'), P('M148 32Q150 20 168 24', st='#cfd8dc', sw=3.5), E(171, 27, 8, 4, '#607d8b', '#cfd8dc'), P('M165 33l12 12M177 33l-12 12', st='#ef5350', sw=2), R(214, 72, 22, 24, YESIL, 2), *(C(x, y, 5, r) for x, y, r in ((217, 70, '#8d6e63'), (226, 66, '#ffb74d'), (234, 70, '#b0bec5'), (208, 92, '#ffb74d'), (242, 93, '#8d6e63'))), *(C(x, y, 9, '#fff', KOYU) + T(x, y + 4, s, 11, w=700) for x, y, s in ((176, 97, 'I'), (132, 24, 'II'), (225, 48, 'III'))))
ekle('venn-cumhuriyet', 'Demokrasi ve cumhuriyet kümeleri; ortak bölümde soru işareti', 260, 126, E(92, 66, 84, 54, '#e1bee7cc', MOR, 1.2), E(168, 66, 84, 54, '#ffe0b2aa', TURUNCU, 1.2), T(56, 46, 'DEMOKRASİ', 9, w=700), T(205, 46, 'CUMHURİYET', 8.5, w=700), T(48, 64, 'yönetim', 9.5), T(48, 76, 'anlayışı', 9.5), T(212, 64, 'yönetim', 9.5), T(212, 76, 'biçimi', 9.5), T(130, 76, '?', 26, '#b23c17', w=700))


def hak(ad, alt, *ic):
    ekle(ad, alt, 110, 84, R(0, 0, 110, 84, '#fffaf0', 4), *ic)


hak('hak-egitim', 'Sırada oturup ders dinleyen öğrenciler ve tahta', R(26, 6, 58, 30, '#2e6b4f', 2, '#8d6e63', 2), T(55, 25, 'a b c', 11, '#fff'), kisi(30, 76, MAVI, .6), kisi(80, 76, PEMBE, .6, uzun=True), R(14, 58, 32, 5, '#b07a42'), R(64, 58, 32, 5, '#b07a42'), L(18, 63, 18, 78, '#b07a42', 2), L(42, 63, 42, 78, '#b07a42', 2), L(68, 63, 68, 78, '#b07a42', 2), L(92, 63, 92, 78, '#b07a42', 2))
hak('hak-saglik', 'Doktorun muayene ettiği çocuk', kisi(36, 78, '#ffffff', 1, sag='yan'), P('M30 40Q36 56 42 40', st=GRI, sw=1.5), kisi(74, 78, YESIL, .8), P('M92 8V28M82 18H102', st='#d32f2f', sw=6))
hak('hak-oyun', 'Parkta topla oynayan çocuklar', R(0, 66, 110, 18, '#a5cf87'), agac(94, 68, .9), kisi(28, 76, TURUNCU, .8, sag='yukari'), kisi(70, 76, MAVI, .8, sol='yukari', uzun=True), C(49, 24, 7, '#fff', KOYU, 1.3), P('M44 20l5 4l6 -2M49 24v7', st=KOYU, sw=1))
hak('hak-oy', 'Oy sandığına zarf atan yetişkin', R(18, 48, 40, 30, '#fff', 2, MAVI, 2), R(27, 51, 22, 3, KOYU), R(30, 36, 20, 13, '#fffde7', 1, GRI), P('M30 36L40 43L50 36', st=GRI), kisi(80, 80, MOR, 1.05, sol='yan'))
ekle('kurum-tabela', 'Üç kapı tabelası: Muhtarlık, Belediye, Kaymakamlık', 290, 105, *(R(97 * i + 2, 4, 92, 96, r, 4) + R(97 * i + 8, 12, 80, 20, '#fff', 2, GRI) + T(97 * i + 48, 26, s, 9.5, w=700) + R(97 * i + 34, 50, 28, 50, '#6d4c41', 1) + C(97 * i + 57, 76, 2, SARI) + T(97 * i + 48, 45, n, 11, w=700) for i, (s, r, n) in enumerate([('MUHTARLIK', '#ffe0b2', 'I'), ('BELEDİYE', '#bbdefb', 'II'), ('KAYMAKAMLIK', '#c8e6c9', 'III')])))
ekle('telefon-112', 'Ekranında 112 yazan cep telefonu', 90, 130, R(12, 4, 66, 122, '#263238', 10), R(17, 14, 56, 100, '#fff', 3), T(45, 48, '112', 24, '#d32f2f', w=700), T(45, 66, 'Acil Çağrı', 9.5), C(45, 92, 11, YESIL), P('M40 88q1 8 9 9', st='#fff', sw=3))
ekle('park-levha', 'Çöplerin yere atıldığı park; çöp kutusu ve "Parkımız hepimizin" levhası', 270, 125, R(0, 0, 270, 125, '#e3f2fd', 4), R(0, 80, 270, 45, '#a5cf87'), agac(28, 86, 1.3), agac(244, 84, 1.2), R(78, 34, 96, 26, '#fff8e1', 3, '#8d6e63', 1.5), T(126, 51, 'Parkımız hepimizin', 9.8, w=700), L(126, 60, 126, 84, '#8d6e63', 3), R(196, 64, 18, 24, MAVI, 2), T(205, 80, 'ÇÖP', 7, '#fff', w=700), kisi(70, 108, TURUNCU, .85, sag='yan'), *(R(x, y, 8, 6, r, 1) for x, y, r in ((104, 100, '#e57373'), (126, 112, '#ffd54f'), (148, 98, '#90a4ae'), (168, 110, '#e57373'), (92, 112, '#90a4ae'))), kisi(228, 112, YESIL, .85, sol='one'), R(209, 92, 9, 8, '#ffd54f', 1))
pasta('katilim-pasta', 'Okul bahçesi için yapılan oylama: basketbol sahası %45, çiçek bahçesi %30, satranç masaları %25', 'Okul Bahçesine Ne Yapılsın?', [('Basketbol sahası', 45), ('Çiçek bahçesi', 30), ('Satranç masaları', 25)])
ekle('hak-balon', 'Dört çocuğun temel haklar hakkındaki sözleri', 290, 150, R(0, 0, 290, 150, '#f1f8e9', 4), *(kisi(x, 146, r, .8, uzun=u) for x, r, u in ((36, MAVI, 0), (108, PEMBE, 1), (182, YESIL, 0), (254, MOR, 1))), *(balon(x, y, 68, 62, s, (k, 92), b=8.6) for x, y, s, k in ((3, 10, ['Ece: Hasta', 'olunca', 'doktora', 'giderim.'], 36), (75, 10, ['Arda: Okula', 'gidip', 'öğrenirim.'], 108), (148, 10, ['Umut: İstediğim', 'kişiye', 'vurabilirim.'], 182), (220, 10, ['Naz: Fikrimi', 'saygıyla', 'söylerim.'], 254))))

# ---------- 5. tema ----------
sutun('su-tuketim', 'Bir ailenin aylık su tüketimi: Ocak 18, Şubat 16, Mart 12, Nisan 10 metreküp', 'Yılmaz Ailesinin Su Tüketimi', [('Ocak', 18), ('Şubat', 16), ('Mart', 12), ('Nisan', 10)], 20, 4, 'metreküp', renkler=[TURKUAZ])
ekle('musluk', 'İki çocuk diş fırçalıyor: birinin musluğu açık, diğerininki kapalı', 290, 120, R(0, 0, 141, 104, '#e1f5fe', 4), R(149, 0, 141, 104, '#e1f5fe', 4), *(P(f'M{x} 78H{x + 62}Q{x + 58} 98 {x + 31} 98Q{x + 4} 98 {x} 78Z', '#fff', GRI, 1.3) + P(f'M{x + 12} 76V52H{x + 30}V60', st='#90a4ae', sw=5) for x in (72, 221)), P('M102 63V84', st='#4fa3d1', sw=6), E(102, 86, 18, 4, '#4fa3d1'), *(kisi(x, 104, r, 1.1, sag='yukari') + L(x + 4, 45, x + 20, 38, '#d32f2f', 2.5) for x, r in ((36, TURUNCU), (185, YESIL))), T(70, 116, 'I', 11, w=700), T(219, 116, 'II', 11, w=700))
pasta('butce-pasta', 'Aile bütçesinde giderlerin payı: mutfak %35, kira %30, faturalar %15, ulaşım %10, birikim %10', 'Demir Ailesinin Aylık Bütçesi', [('Mutfak', 35), ('Kira', 30), ('Faturalar', 15), ('Ulaşım', 10), ('Birikim', 10)])
ekle('kumbara', 'Kumbara ve üzerinde birikim hedefi notu', 230, 115, R(0, 0, 230, 115, '#fff8e7', 4), E(62, 66, 38, 28, '#f48fb1', '#ad1457', 1.5), C(96, 58, 12, '#f48fb1', '#ad1457', 1.5), E(100, 60, 6, 4.5, '#f8bbd0', '#ad1457'), C(93, 51, 1.8, KOYU), P('M84 44l4 -12l8 10Z', '#f48fb1', '#ad1457', 1.3), R(38, 88, 9, 14, '#f48fb1', 2), R(74, 88, 9, 14, '#f48fb1', 2), R(52, 38, 20, 3.5, '#6a1b3d', 1), C(62, 24, 9, SARI, '#9c7a21', 1.3), T(62, 28, '₺', 10, '#7a5c14', w=700), R(124, 18, 98, 80, '#fffde7', 2, SARI), T(173, 36, 'HEDEFİM', 10.5, w=700), T(173, 54, 'Kitap seti: 600 ₺', 10), T(173, 70, 'Haftalık: 50 ₺', 10), T(173, 88, 'Biriken: 200 ₺', 10, '#b23c17', w=700))


def is_(ad, alt, *ic):
    ekle(ad, alt, 110, 84, R(0, 0, 110, 84, '#e3f2fd', 4), *ic)


is_('is-tarim', 'Tarlada çalışan traktör', R(0, 58, 110, 26, '#c8a46b'), *(L(0, 64 + 6 * i, 110, 64 + 6 * i, '#a1824a', 1.2) for i in range(4)), R(34, 36, 34, 16, '#c0392b', 2), R(34, 20, 18, 18, '#fff', 1, '#c0392b', 2.5), R(62, 26, 3, 11, KOYU), C(42, 56, 11, KOYU), C(42, 56, 5, SARI), C(70, 59, 7, KOYU), C(70, 59, 3, SARI))
is_('is-sanayi', 'Bacası tüten fabrika', R(0, 70, 110, 14, '#b0bec5'), fabrika(52, 72, 1))
is_('is-turizm', 'Deniz kıyısında şemsiye ve şezlong', R(0, 34, 110, 24, '#4fa3d1'), R(0, 56, 110, 28, '#f5deb3'), C(92, 14, 8, '#ffca28'), L(46, 26, 46, 72, '#795548', 2.5), P('M20 34Q46 4 72 34Z', '#ef5350'), P('M37 34Q46 4 55 34Z', '#fff'), P('M58 72H88L98 60', st='#1565c0', sw=4), P('M18 46h22l-4 6h-14Z', '#fff'))
is_('is-hayvan', 'Çayırda otlayan koyunlar', R(0, 48, 110, 36, '#a5cf87'), *(GR(x, y, s, P('M-8 8V15M6 8V15', st=KOYU, sw=2.5), *(C(a, b, 7, '#fff', '#cfd8dc') for a, b in ((-8, 0), (0, -4), (8, 0), (0, 4))), C(16, -2, 5, '#455a64')) for x, y, s in ((30, 52, 1.1), (74, 62, 1.1), (66, 40, .8))))
is_('is-maden', 'Kasklı madenci ve kömür dolu vagon', R(0, 0, 110, 84, '#5d4037', 4), P('M10 84V36Q55 -6 100 36V84Z', '#3e2723'), kisi(34, 76, '#f57c00', .95), P('M25 24Q34 10 44 24Z', SARI), C(34, 18, 2.5, '#fff'), P('M56 52H94L88 70H62Z', '#90a4ae'), *(C(x, y, 5, '#111') for x, y in ((63, 50), (72, 47), (81, 48), (89, 51))), C(66, 74, 4, KOYU), C(84, 74, 4, KOYU), L(50, 79, 100, 79, '#90a4ae', 2))
is_('is-balik', 'Denizde balıkçı teknesi ve ağ', R(0, 44, 110, 40, '#4fa3d1'), P('M18 44H82L70 60H28Z', '#c0392b'), R(38, 28, 20, 16, '#fff', 1, GRI), L(62, 44, 62, 14, '#6d4c41', 2.5), L(62, 16, 88, 44, '#6d4c41', 1.2), P('M84 44Q100 56 94 74Q82 72 78 58Z', '#ffffff66', '#fff', 1.2), P('M30 72q8 -6 14 0q-6 6 -14 0l-5 -4v8Z', SARI))
sutun('sektor-il', 'Bir ilde çalışanların dağılımı: tarım 50, sanayi 20, turizm 10, ticaret 20 (her yüz kişiden)', 'Gülova İlinde Her 100 Çalışanın Dağılımı', [('Tarım', 50), ('Sanayi', 20), ('Turizm', 10), ('Ticaret', 20)], 60, 10, 'kişi')
ekle('atik-kutu', 'Renkli dört geri dönüşüm kutusu: mavi kâğıt, sarı plastik, yeşil cam, gri metal', 280, 110, R(0, 0, 280, 110, '#f1f8e9', 4), *(R(14 + 66 * i, 34, 50, 62, r, 4) + R(10 + 66 * i, 26, 58, 10, r, 3) + R(24 + 66 * i, 29, 30, 3.5, '#263238') + T(39 + 66 * i, 70, s, 10.5, t, w=700) for i, (s, r, t) in enumerate([('KÂĞIT', '#1e6fc0', '#fff'), ('PLASTİK', '#f2c230', KOYU), ('CAM', '#2e8b57', '#fff'), ('METAL', '#8a949a', '#fff')])), T(140, 16, 'SIFIR ATIK KUTULARI', 10.5, w=700))
ekle('etiket', 'İki defter paketi: A paketinde 5 defter 100 lira, B paketinde 3 defter 75 lira', 250, 105, *(R(x, 4, 118, 97, '#fff', 6, r, 2) + R(x + 12, 14, 30, 38, r, 2) + R(x + 16, 22, 22, 8, '#fff', 1) + T(x + 78, 30, a, 11, w=700) + T(x + 78, 46, b, 10) + R(x + 12, 62, 94, 28, '#fffde7', 4, SARI) + T(x + 59, 81, f, 14, '#b23c17', w=700) for x, r, a, b, f in ((3, MAVI, 'A paketi', '5 defter', '100 ₺'), (129, YESIL, 'B paketi', '3 defter', '75 ₺'))))
ekle('harcama-fis', "Zeynep'in haftalık harcama listesi: harçlık 200, simit 60, ulaşım 80, oyuncak 90", 190, 140, P('M8 4H182V132' + ''.join(f'L{182 - 8.7 * k:.1f} {126 if k % 2 else 132}' for k in range(1, 21)) + 'Z', '#fffef8', GRI), T(95, 22, "Zeynep'in Haftası", 11, w=700), *(T(20, 42 + 17 * i, a, 10.5, r, 'start', w) + T(170, 42 + 17 * i, b, 10.5, r, 'end', w) for i, (a, b, r, w) in enumerate([('Harçlık (gelir)', '200 ₺', YESIL, 700), ('Simit ve ayran', '60 ₺', KOYU, 400), ('Ulaşım', '80 ₺', KOYU, 400), ('Oyuncak', '90 ₺', KOYU, 400)])), L(20, 100, 170, 100, GRI), T(20, 116, 'Toplam gider', 10.5, a='start', w=700), T(170, 116, '?', 13, TURUNCU, 'end', 700))
ekle('uretim-zinciri', 'Buğday tarlası, un fabrikası ve fırın; aralarında oklar', 290, 98, *(R(100 * i, 0, 88, 78, '#fff8e7', 5, '#e0d5bd') for i in range(3)), ok(89, 40, 99, 40), ok(189, 40, 199, 40), *(P(f'M{16 + 9 * i} 66v-34m0 4l-4 -5m4 5l4 -5m-4 12l-4 -5m4 5l4 -5', st='#c79a1c', sw=1.8) for i in range(7)), fabrika(142, 70, .85), R(214, 24, 60, 44, '#d7a86e', 3), P('M210 26L244 8L278 26Z', '#b5533c'), E(232, 50, 10, 6, '#c98b45', '#8d5524'), E(256, 50, 10, 6, '#c98b45', '#8d5524'), *(T(44 + 100 * i, 93, s, 10, w=700) for i, s in enumerate(('I. Tarla', 'II. Fabrika', 'III. Fırın'))))

# ---------- 6. tema ----------
ekle('iletisim-serit', 'Haberleşme araçları: I mektup, II çevirmeli telefon, III tuşlu cep telefonu, IV akıllı telefon', 290, 95, L(8, 74, 282, 74, GRI, 2), *(C(38 + 71 * i, 74, 4, TURUNCU) + T(38 + 71 * i, 90, s, 10.5, w=700) for i, s in enumerate(('I', 'II', 'III', 'IV'))), R(16, 24, 44, 30, '#fff8e1', 2, GRI, 1.3), P('M16 24L38 42L60 24', st=GRI, sw=1.3), R(50, 26, 8, 8, '#d32f2f'), P('M86 60Q88 36 109 36Q130 36 132 60Z', '#37474f'), C(109, 49, 8, '#cfd8dc'), C(109, 49, 3, '#37474f'), P('M84 34Q84 22 109 22Q134 22 134 34H122V29H96V34Z', '#37474f'), R(170, 14, 20, 46, '#455a64', 4), R(173, 20, 14, 13, '#a5d6a7', 1), *(R(173 + 5 * a, 37 + 5 * b, 3.5, 3, '#eceff1') for a in range(3) for b in range(4)), L(173, 14, 173, 7, '#455a64', 2.5), R(236, 10, 30, 52, '#212121', 5), R(239, 15, 24, 42, '#64b5f6', 2), *(R(242 + 7 * a, 19 + 8 * b, 5, 5, RENK[(a + b) % 7], 1) for a in range(3) for b in range(4)))
cizgi('internet-kullanim', 'Bir ilçede internet kullanan her 100 evin sayısı: 2005 10, 2010 35, 2015 60, 2020 85, 2025 95', 'İnternet Kullanan Evler (her 100 evde)', [('2005', 10), ('2010', 35), ('2015', 60), ('2020', 85), ('2025', 95)], 100, 20, 'ev', r=MOR)
def telefon(ad, alt, ust, satirlar, ek='', w=170, h=150):
    ekle(ad, alt, w, h, R(8, 2, w - 16, h - 4, '#263238', 14), R(14, 12, w - 28, h - 26, '#f5f7f8', 4), R(14, 12, w - 28, 18, MAVI, 4), T(w / 2, 25, ust, 9.5, '#fff', w=700), *(T(w / 2, 47 + 13 * i, s, 9.4, r, w=k) for i, (s, r, k) in enumerate(satirlar)), ek)


telefon('mesaj-sahte', 'Cep telefonuna bilinmeyen numaradan gelen ödül mesajı', 'Bilinmeyen Numara', [('TEBRİKLER!', '#d32f2f', 700), ('Telefon kazandınız.', KOYU, 400), ('Ödül için linke tıklayın,', KOYU, 400), ('T.C. kimlik numaranızı ve', KOYU, 400), ('kart şifrenizi yazın.', KOYU, 400)], R(40, 112, 90, 16, '#d32f2f', 4) + T(85, 123, 'ÖDÜLÜ AL', 9, '#fff', w=700))
telefon('paylasim', 'Bir öğrencinin herkese açık sosyal medya paylaşımı', 'Herkese Açık Paylaşım', [('“Bir hafta tatildeyiz!', KOYU, 400), ('Ev adresimiz: Lale Sokak', KOYU, 400), ('No: 7. Anahtar paspasın', KOYU, 400), ('altında :)”', KOYU, 400)], P('M30 108q5 -7 10 0q5 -7 10 0q-2 8 -10 13q-8 -5 -10 -13Z', '#d32f2f') + T(56, 117, '12 beğeni', 9, GRI, 'start'))
ekle('eticaret', 'İki alışveriş sitesinin adres çubuğu ve bilgileri', 290, 130, *(R(x, 2, 140, 126, '#fff', 5, GRI) + R(x, 2, 140, 18, '#eceff1', 5) + R(x + 8, 5.5, 124, 11, '#fff', 5, '#cfd8dc') + T(x + 22, 14.5, u, 8.2, r, 'start', 700) + ik + T(x + 70, 37, a, 11.5, w=700) + ''.join(T(x + 10, 56 + 15 * i, s, 9.2, a='start') for i, s in enumerate(m)) for x, u, r, ik, a, m in (
    (2, 'https://kirtasiyem', YESIL, R(12, 10, 7, 5.5, YESIL, 1) + P('M13.500 10v-1.500a2 2 0 0 1 4 0V10', st=YESIL, sw=1.2), 'I. SİTE', ['✓ Adres ve telefon var', '✓ İade koşulları yazılı', '✓ Güvenli ödeme', '✓ Müşteri yorumları var']),
    (148, 'http://cok-ucuz-x', '#d32f2f', T(161, 15, '!', 10, '#d32f2f', w=700), 'II. SİTE', ['✗ Adres, telefon yok', '✗ İade bilgisi yok', '✗ “Parayı hemen yolla”', '✗ Yorum yok']))))
sutun('ekran-suresi', "Deniz'in günlük ekran süresi (dakika): Pzt 60, Sal 90, Çar 60, Per 120, Cum 150", "Deniz'in Günlük Ekran Süresi", [('Pzt', 60), ('Sal', 90), ('Çar', 60), ('Per', 120), ('Cum', 150)], 180, 30, 'dakika')
ekle('ayak-izi', 'İçinde paylaşım, arama, yorum ve konum yazan büyük bir ayak izi', 170, 150, P('M62 142Q44 132 52 104Q58 84 50 66Q44 40 78 36Q112 34 112 64Q112 84 104 102Q98 120 100 132Q92 148 62 142Z', '#b3e5fc', TURKUAZ, 2), *(E(x, y, a, b, '#b3e5fc', TURKUAZ, 2) for x, y, a, b in ((56, 22, 11, 13), (79, 16, 8, 10), (96, 19, 7, 9), (110, 27, 6, 8), (120, 38, 5.5, 7))), *(T(80, 60 + 21 * i, s, 10, w=700) for i, s in enumerate(('fotoğraflar', 'aramalar', 'yorumlar', 'konum'))))
ekle('priz', 'Bir çoklu prize takılmış çok sayıda fiş; kablolar ısınmış', 200, 105, R(0, 0, 200, 105, '#fff3e0', 4), R(30, 58, 140, 24, '#eceff1', 5, GRI, 1.3), *(R(38 + 22 * i, 44, 14, 18, '#455a64', 2) + P(f'M{45 + 22 * i} 44Q{45 + 22 * i} 22 {30 + 28 * i} 6', st='#455a64', sw=3) for i in range(6)), P('M170 70H196', st='#d32f2f', sw=5), *(P(f'M{176 + 7 * i} 60q-3 -6 0 -11', st='#f4511e', sw=1.6) for i in range(3)), T(100, 97, 'Aynı prizde 6 alet', 10, w=700))
ekle('uzaktan-egitim', 'Evinde bilgisayardan canlı ders izleyen öğrenci', 220, 120, R(0, 0, 220, 120, '#e8eaf6', 4), R(0, 92, 220, 28, '#c5cae9'), R(90, 22, 96, 58, '#263238', 4), R(95, 27, 86, 47, '#fff'), R(100, 31, 50, 26, '#2e6b4f'), T(125, 48, '3 × 4', 10, '#fff'), kisi(166, 72, PEMBE, .55, uzun=True), T(125, 69, 'CANLI DERS', 8.5, '#d32f2f', w=700), R(130, 80, 16, 8, '#455a64'), R(54, 88, 150, 6, '#8d6e63'), kisi(52, 116, MAVI, 1.1, sag='yan'))
ekle('aydinlatma', 'Aydınlatma araçları: mum, gaz lambası, ampul', 240, 100, *(R(81 * i, 0, 76, 80, '#37474f', 4) for i in range(3)), R(31, 38, 14, 34, '#fff3c4', 1), P('M38 36Q30 28 38 16Q46 28 38 36Z', '#ffb300'), P('M106 72H132L128 56H110Z', '#b5893a'), P('M110 56Q104 40 114 28V16H124V28Q134 40 128 56Z', '#ffffff55', '#fff', 1.3), P('M119 54Q113 46 119 36Q125 46 119 54Z', '#ffb300'), C(200, 34, 18, '#fff59d'), R(193, 51, 14, 12, '#cfd8dc', 2), P('M195 36l3 8h4l3 -8', st='#f57f17', sw=1.3), *(L(200 + 22 * math.cos(a), 34 + 22 * math.sin(a), 200 + 28 * math.cos(a), 34 + 28 * math.sin(a), '#fff59d', 2) for a in (math.radians(d) for d in (180, 215, 250, 290, 325, 0))), *(T(38 + 81 * i, 95, s, 11, w=700) for i, s in enumerate(('I', 'II', 'III'))))
pasta('zaman-pasta', 'Teknoloji kullanım amaçları: oyun %50, video %25, ders %15, haberleşme %10', "Mert'in Tableti Kullanma Amacı", [('Oyun', 50), ('Video', 25), ('Ders', 15), ('Haberleşme', 10)])
ekle('sofra-telefon', 'Sofrada oturan dört kişilik ailede herkes telefonuna bakıyor', 260, 120, R(0, 0, 260, 120, '#fff8e7', 4), *(kisi(x, 104, r, 1.05, uzun=u) for x, r, u in ((42, MAVI, 0), (100, PEMBE, 1), (160, YESIL, 0), (218, MOR, 1))), *(R(x - 4, 66, 8, 13, '#212121', 1.5) + R(x - 2.7, 68, 5.4, 9, '#64b5f6') for x in (42, 100, 160, 218)), R(14, 82, 232, 7, '#8d6e63', 2), *(E(x, 81, 15, 3, '#fff', GRI) for x in (70, 130, 190)), R(30, 89, 6, 28, '#8d6e63'), R(224, 89, 6, 28, '#8d6e63'))
ekle('ulasim-sure', 'Aynı yolun gidiş süresi: kervan 20 gün, buharlı tren 2 gün, uçak 1 saat', 280, 112, baslik(280, 'Aynı Yolun Gidiş Süresi'), *(T(62, 40 + 27 * i, a, 10.5, a='end', w=700) + R(70, 29 + 27 * i, g, 16, RENK[i], 2) + T(76 + g, 41 + 27 * i, s, 10, a='start') for i, (a, g, s) in enumerate([('Kervan', 160, '20 gün'), ('Tren', 18, '2 gün'), ('Uçak', 3, '1 saat')])))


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
