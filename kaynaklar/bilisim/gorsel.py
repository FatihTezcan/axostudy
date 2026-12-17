#!/usr/bin/env python3
"""Bilişim sorularındaki şema, kod bloğu, ekran ve çizimleri üretir → gorsel/*.svg

Kullanım:  python3 kaynaklar/bilisim/gorsel.py

Bütün çizimler bu dosyada tanımlıdır, dışarıdan resim alınmadı.
Küçük simgeler emoji karakteridir; cihazın kendi emoji yazı tipiyle görünür.
Ekranlar ve kod blokları gerçek bir programdan alınmadı, sade çizimlerdir.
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


def kartlar(ad, alt, liste, zemin='#eef3fa', g=74, h=92, b=38, boy=10):
    """Yan yana simge kartları; liste: (simge ya da çizim, yazı)."""
    w = len(liste) * (g + 6) + 2
    ic = []
    for i, (ch, s) in enumerate(liste):
        x = 4 + i * (g + 6)
        ic += [R(x, 2, g, h - 4, zemin, 7, '#b0bec5'), GR(x + g / 2, h * .4, 1, ch) if ch.startswith('<') else em(x + g / 2, h * .4, ch, b), T(x + g / 2, h - 10, s, boy, w=700)]
    ekle(ad, alt, w, h, *ic)


def cizelge(ad, alt, bas, satir, gen, r=MAVI, b=9.5, sy=18, ilk=True):
    """Basit çizelge resmi; ilk satır başlıktır."""
    w, ust = sum(gen) + 2, 20 if bas else 1
    ic = [baslik(w, bas)] if bas else []
    for i, s in enumerate(satir):
        x = 1
        for j, (g, v) in enumerate(zip(gen, s)):
            ic.append(R(x, ust + i * sy, g, sy, r if i == 0 else '#eef3fa' if j == 0 and ilk else '#fff', st='#b0bec5', sw=.7))
            im = v in ('✓', '✗')
            ic.append(T(x + g / 2, ust + i * sy + sy / 2 + b * .35, v, b, '#fff' if i == 0 else YESIL if v == '✓' else '#d32f2f' if v == '✗' else KOYU, w=700 if i == 0 or im or (j == 0 and ilk) else 400))
            x += g
    ekle(ad, alt, w, ust + len(satir) * sy + 1, *ic)


def afis(ad, alt, bas, satirlar, r=TURUNCU, zemin='#fff8ec', ch='', w=230, b=10.5):
    h = 40 + (34 if ch else 0) + 16 * len(satirlar)
    ekle(ad, alt, w, h, R(2, 2, w - 4, h - 4, zemin, 8, r, 2.5), T(w / 2, 23, bas, 13.5, r, w=800), em(w / 2, 45, ch, 24) if ch else '',
         *(T(w / 2, (76 if ch else 42) + 16 * i, s, b) for i, s in enumerate(satirlar)))


def ikonlar(zemin, liste):
    for s in liste.strip().split('\n'):
        ad, ch, alt = s.split('|')
        ekle('ik-' + ad, alt, 100, 80, R(0, 0, 100, 80, zemin, 6), em(50, 40, ch, 50))


ikonlar('#eef3fa', """yazici|🖨️|Yazıcı
fare|🖱️|Fare
klavye|⌨️|Klavye
robot|🤖|Robot
kilit|🔒|Kilit
klasor|📁|Klasör""")


# ---------- pencereler ve telefon ----------
def pencere(ad, alt, bas, satirlar, gen=(120, 70, 55), sutun_ad=('Ad', 'Tür', 'Boyut'), r='#3b6ea8'):
    """Dosya yöneticisi penceresi. Satır: (simge, ad, tür, boyut)."""
    w = sum(gen) + 8
    h = 40 + 18 * len(satirlar) + 5
    ic = [R(1, 1, w - 2, h - 2, '#fff', 5, r, 1.5), P(f'M1 19V6Q1 1 6 1H{w - 6}Q{w - 1} 1 {w - 1} 6V19Z', r), T(9, 14, bas, 10.5, '#fff', 'start', 700),
          T(w - 12, 14, '✕', 9, '#fff'), R(2, 19, w - 4, 17, '#e8eef5')]
    x = 6
    for g, s in zip(gen, sutun_ad):
        ic.append(T(x + 2, 31, s, 9, GRI, 'start', 700))
        x += g
    for i, (ch, *s) in enumerate(satirlar):
        y, x = 49 + 18 * i, 6
        ic.append(em(x + 9, y - 3, ch, 12))
        for j, (g, v) in enumerate(zip(gen, s)):
            ic.append(T(x + (20 if j == 0 else 2), y, v, 9.5, a='start'))
            x += g
    ekle(ad, alt, w, h, *ic)


def telefon(ad, alt, kisi_ad, mesajlar, w=190, r=YESIL):
    """Mesaj ekranı. Mesaj: ('s'ol | 'a' sağ, [satırlar])."""
    y, ic = 34, []
    for yon, s in mesajlar:
        g, bh = max(len(t) for t in s) * 5.3 + 14, 13 * len(s) + 7
        x = 9 if yon == 's' else w - 9 - g
        ic += [R(x, y, g, bh, '#fff' if yon == 's' else '#d7f5d0', 6, '#cfd8dc')] + [T(x + 7, y + 14 + 13 * i, t, 9.8, a='start') for i, t in enumerate(s)]
        y += bh + 6
    ekle(ad, alt, w, y + 6, R(2, 2, w - 4, y + 2, '#eceff1', 10, '#455a64', 3), P(f'M3 27V12Q3 3 12 3H{w - 12}Q{w - 3} 3 {w - 3} 12V27Z', r), T(w / 2, 19, kisi_ad, 10.5, '#fff', w=700), *ic)


# ---------- akış şeması ----------
def _dugum(t, x, y, s):
    g = len(s) * (6.1 if t == 'k' else 5.6) + (58 if t == 'k' else 30)
    g = max(g, 70)
    r, c = {'b': ('#e3f4e8', YESIL), 'g': ('#fff1dd', TURUNCU), 'i': ('#e6effa', MAVI), 'k': ('#f1e9fb', MOR)}[t]
    h = 44 if t == 'k' else 25
    if t == 'b':
        p = R(x - g / 2, y, g, h, r, 12.5, c, 1.4)
    elif t == 'g':
        p = P(f'M{x - g / 2 + 8} {y}H{x + g / 2 + 4}L{x + g / 2 - 8} {y + h}H{x - g / 2 - 4}Z', r, c, 1.4)
    elif t == 'k':
        p = P(f'M{x} {y}L{x + g / 2} {y + h / 2}L{x} {y + h}L{x - g / 2} {y + h / 2}Z', r, c, 1.4)
    else:
        p = R(x - g / 2, y, g, h, r, 2, c, 1.4)
    return p + T(x, y + h / 2 + 3.5, s, 10), g, h


def akis(ad, alt, dugumler, w=250, cx=90, sx=200):
    """Dikey akış şeması. Karar: ('k', yazı, (tür, yazı)) sağ dal sona bağlanır; ('k', yazı, sayı) sağ dal o adıma döner."""
    y, yer, ic = 4, [], []
    for d in dugumler:
        p, g, h = _dugum(d[0], cx, y, d[1])
        ic.append(p)
        yer.append((y, g, h))
        y += h + 17
    for i in range(len(yer) - 1):
        ic.append(ok(cx, yer[i][0] + yer[i][2], cx, yer[i + 1][0] - 1))
        d = dugumler[i]
        if d[0] != 'k':
            continue
        ic.append(T(cx + 5, yer[i][0] + yer[i][2] + 11, 'Evet', 9, YESIL, 'start', 700))
        my = yer[i][0] + 22
        ic.append(T(cx + yer[i][1] / 2 + 3, my - 5, 'Hayır', 9, '#d32f2f', 'start', 700))
        if isinstance(d[2], int):
            hy = yer[d[2]][0] + yer[d[2]][2] / 2
            ic += [L(cx + yer[i][1] / 2, my, sx, my, KOYU, 1.6), L(sx, my, sx, hy, KOYU, 1.6), ok(sx, hy, cx + yer[d[2]][1] / 2 + 6, hy)]
        else:
            sag, sg, _ = _dugum(d[2][0], sx, my + 22, d[2][1])
            son = yer[-1]
            ic += [L(cx + yer[i][1] / 2, my, sx, my, KOYU, 1.6), ok(sx, my, sx, my + 21), sag, L(sx, my + 47, sx, son[0] + 12, KOYU, 1.6), ok(sx, son[0] + 12, cx + son[1] / 2 + 1, son[0] + 12)]
    ekle(ad, alt, w, y - 12, *ic)


# ---------- kod blokları ----------
BLOK_RENK = {'o': '#c98f00', 'h': '#3f7fd0', 'g': '#8a56c4', 'k': '#d07a12', 'd': '#c9541a', 'i': '#3f9a4f', 'a': '#2f8fac'}


def blok(ad, alt, metin, bas=''):
    """Blok tabanlı kod. Satır: girinti (2 boşluk) + renk harfi + yazı. Altında girintili satır olan blok, onları içine alır."""
    sat = [((len(s) - len(s.lstrip())) // 2, s.strip()[0], s.strip()[2:]) for s in metin.strip('\n').split('\n')]
    w = max(max(d * 11 + len(t) * 5.9 + 26 for d, _, t in sat), len(bas) * 7 + 10, 130)
    y, acik, ic = 20 if bas else 3, [], [T(4, 13, bas, 11, a='start', w=700)] if bas else []

    def kapat(derin, ayak=True):
        nonlocal y
        while acik and acik[-1][0] >= derin:
            d, y0, r = acik.pop()
            x = 3 + d * 11
            ic.append(R(x, y0, 9, y - y0 + (7 if ayak else 0), r))
            if ayak:
                ic.append(R(x, y, w - x - 22, 7, r, 2))
                y += 9
    for n, (d, c, t) in enumerate(sat):
        kapat(d, not (t == 'değilse' and acik and acik[-1][0] == d))
        r = BLOK_RENK[c]
        x = 3 + d * 11
        ic += [R(x, y, len(t) * 5.9 + 18 if not (n + 1 < len(sat) and sat[n + 1][0] > d) else w - x - 22, 20, r, 4 if c != 'o' else 8), T(x + 9, y + 14, t, 10.3, '#fff', 'start', 600)]
        if n + 1 < len(sat) and sat[n + 1][0] > d:
            acik.append((d, y + 10, r))
        y += 21
    kapat(0)
    ekle(ad, alt, round(w), y + 3, *ic)


# ---------- robot ızgarası ----------
def izgara(ad, alt, sut, sat, robot, yon, hedef, engel=(), b=30):
    """Robot (sütun, satır) karesinde, yön: 0 sağ, 90 aşağı, 180 sol, 270 yukarı. Yıldız hedeftir."""
    o = lambda p: (4 + (p[0] - .5) * b, 4 + (p[1] - .5) * b)
    ic = [R(4 + i * b, 4 + j * b, b, b, '#f7fafc' if (i + j) % 2 else '#e8f0f8', st='#b0bec5', sw=.8) for i in range(sut) for j in range(sat)]
    for p in engel:
        x, y = o(p)
        ic += [R(x - b / 2 + 2, y - b / 2 + 2, b - 4, b - 4, '#b5533c', 2)] + [L(x - b / 2 + 3, y + k, x + b / 2 - 3, y + k, '#f3d5c8', 1) for k in (-5, 5)]
    x, y = o(hedef)
    ic.append(P('M' + 'L'.join(f'{x + r * math.sin(math.radians(36 * i)):.1f} {y - r * math.cos(math.radians(36 * i)):.1f}' for i, r in enumerate([11, 4.6] * 5)) + 'Z', SARI, '#b07c00', 1))
    x, y = o(robot)
    ic.append(f'<g transform="translate({x} {y}) rotate({yon})">' + C(0, 0, 11, MAVI) + P('M-5 -6L9 0L-5 6Z', '#fff') + '</g>')
    ekle(ad, alt, sut * b + 8, sat * b + 8, *ic)


# ---------- 1. tema ----------
_cevirmeli = R(-20, -4, 40, 22, '#5d4037', 5) + P('M-22 -8Q0 -24 22 -8L18 -2Q0 -13 -18 -2Z', '#3e2723') + C(0, 6, 8.5, '#eceff1') + C(0, 6, 3, '#5d4037')
_tuslu = R(-11, -24, 22, 46, '#455a64', 4) + R(-8, -20, 16, 13, '#b2dfdb', 1) + ''.join(R(-8 + 6 * i, -3 + 6 * j, 4, 4, '#eceff1', 1) for i in range(3) for j in range(4))
kartlar('telefonlar', 'Üç telefon: I çevirmeli, II tuşlu, III dokunmatik ekranlı', [(_cevirmeli, 'I'), (_tuslu, 'II'), ('📱', 'III')])
kartlar('birimler', 'Dört donanım: I fare, II yazıcı, III hoparlör, IV klavye', [('🖱️', 'I'), ('🖨️', 'II'), ('🔊', 'III'), ('⌨️', 'IV')], g=62, h=80, b=32)
kartlar('alanlar', 'Teknoloji kullanan dört kişi ve alan: I öğrenci, II doktor, III çiftçi, IV banka', [('🎓', 'I'), ('🩺', 'II'), ('🚜', 'III'), ('🏧', 'IV')], g=62, h=80, b=32)

ekle('bilgisayar', 'Masaüstü bilgisayar: I ekran, II kasa, III klavye, IV fare', 250, 140, R(2, 112, 246, 8, '#a1887f', 2),
     R(50, 12, 110, 68, '#37474f', 4), R(55, 17, 100, 58, '#90caf9', 2), R(98, 80, 14, 12, '#546e7a'), R(80, 90, 50, 5, '#546e7a', 2),
     R(182, 18, 42, 94, '#455a64', 4), R(188, 26, 30, 6, '#90a4ae', 2), R(188, 36, 30, 6, '#90a4ae', 2), C(203, 98, 4, '#81c784'),
     R(60, 100, 78, 12, '#78909c', 3), *(R(64 + 9 * i, 103, 6.5, 5, '#eceff1', 1) for i in range(8)), E(157, 106, 8, 6, '#78909c'), L(157, 100, 157, 105, '#eceff1', 1),
     T(105, 51, 'I', 18, KOYU, w=800), T(203, 68, 'II', 16, '#fff', w=800), T(99, 133, 'III', 13, KOYU, w=800), T(157, 133, 'IV', 13, KOYU, w=800))


def _otur(x, dogru):
    masa = R(x + 42, 70, 62, 5, '#8d6e63') + R(x + 96, 75, 5, 47, '#8d6e63') + R(x + 70, 34 if dogru else 46, 6, 32 if dogru else 20, '#37474f', 2) + R(x + 64, 66, 18, 4, '#546e7a', 1)
    if dogru:
        g = R(x + 6, 48, 5, 46, '#607d8b', 2) + R(x + 6, 90, 34, 5, '#607d8b', 2) + R(x + 21, 95, 4, 27, '#607d8b') + P(f'M{x + 18} 88V56', st=TURKUAZ, sw=12) + C(x + 20, 37, 10, '#f2c9a1') + P(f'M{x + 10} 37Q{x + 10} 26 {x + 20} 26Q{x + 29} 26 {x + 29} 32Q{x + 20} 30 {x + 10} 37Z', '#4e342e') + P(f'M{x + 20} 58L{x + 32} 70L{x + 48} 67', st='#f2c9a1', sw=5) + P(f'M{x + 20} 88H{x + 42}V119H{x + 50}', st='#37474f', sw=8)
    else:
        g = R(x + 6, 48, 5, 46, '#607d8b', 2) + R(x + 6, 90, 34, 5, '#607d8b', 2) + R(x + 21, 95, 4, 27, '#607d8b') + P(f'M{x + 22} 88Q{x + 14} 66 {x + 36} 54', st=TURUNCU, sw=12) + C(x + 50, 47, 10, '#f2c9a1') + P(f'M{x + 41} 50Q{x + 38} 37 {x + 50} 36Q{x + 58} 36 {x + 58} 41Q{x + 49} 41 {x + 41} 50Z', '#4e342e') + P(f'M{x + 36} 60L{x + 46} 72L{x + 56} 67', st='#f2c9a1', sw=5) + P(f'M{x + 24} 88H{x + 42}L{x + 30} 112H{x + 38}', st='#37474f', sw=8)
    return masa + g


ekle('oturus', 'Bilgisayar başında oturan iki öğrenci: I ve II', 250, 145, R(0, 0, 250, 145, '#f5f9fc', 6), L(4, 123, 246, 123, GRI), _otur(8, False), _otur(134, True), T(62, 139, 'I', 13, w=800), T(188, 139, 'II', 13, w=800))
sutun('ekran-suresi', 'Ece’nin bir haftalık ekran süresi sütun grafiği', 'Ece’nin Ekran Süresi', [('Pzt', 40), ('Sal', 60), ('Çar', 50), ('Per', 40), ('Cum', 80), ('Cmt', 150), ('Paz', 120)], 160, 40, 'dakika')
cizelge('aliskanlik', 'Dört öğrencinin teknoloji alışkanlıkları çizelgesi', 'TEKNOLOJİ ALIŞKANLIKLARI', [('', 'Ara verir', 'Dik oturur', 'Gece ekran kullanır'), ('Arda', '✓', '✓', '✗'), ('Berk', '✗', '✓', '✓'), ('Cemre', '✓', '✗', '✗'), ('Defne', '✗', '✗', '✓')], (55, 58, 62, 108))
afis('goz-afis', 'Göz sağlığı afişi', 'GÖZLERİNİ KORU', ['Ekrana çok yaklaşma.', '20 dakikada bir mola ver.', 'Molada uzağa bak.', 'Karanlıkta ekrana bakma.'], MAVI, '#eef5ff', '👀')
ekle('ayak-izi', 'İçinde yorum, arama, fotoğraf ve konum yazan ayak izi', 160, 170, P('M78 60C112 56 126 84 116 112C110 130 116 150 94 160C70 168 56 150 58 128C60 108 40 66 78 60Z', '#5c7fa8'),
     *(E(x, y, a, b, '#5c7fa8') for x, y, a, b in ((52, 42, 8, 10), (72, 32, 9, 12), (93, 31, 8, 11), (111, 39, 7, 9), (125, 53, 6, 8))), T(86, 82, 'Yorum', 11, '#fff', w=700), T(88, 100, 'Arama', 11, '#fff', w=700), T(87, 118, 'Fotoğraf', 11, '#fff', w=700), T(84, 138, 'Konum', 11, '#fff', w=700))
cizelge('e-uygulama', 'Dijital vatandaşlık uygulamaları çizelgesi', 'DİJİTAL UYGULAMALAR', [('Uygulama', 'Ne işe yarar?'), ('e-Devlet', 'resmî işlemler ve belgeler'), ('e-Nabız', 'sağlık kayıtlarını görme'), ('MHRS', 'hastaneden randevu alma'), ('EBA', 'ders içeriklerine ulaşma')], (70, 160))
ekle('dijital-kimlik', 'Bir oyun sitesindeki profil kartı', 220, 112, R(2, 2, 216, 108, '#f3effa', 8, MOR, 2), P('M3 24V10Q3 3 10 3H210Q217 3 217 10V24Z', MOR), T(110, 18, 'OYUN PROFİLİM', 10.5, '#fff', w=700), C(38, 62, 24, '#fff', MOR, 1.5), em(38, 62, '🦊', 30),
     *(T(74, 39 + 15.5 * i, s, 10, a='start') for i, s in enumerate(('Takma ad: HızlıTilki', 'Seviye: 12', 'Okul: Çınar Ortaokulu', 'Telefon: 05•• ••• •• ••', 'Sevdiği oyun: satranç'))))
ekle('giris-cikis', 'Üç kutu ve oklar: giriş, işlem, çıkış', 270, 74, *(R(4 + 95 * i, 14, 72, 36, r, 6) + T(40 + 95 * i, 36, s, 11.5, '#fff', w=700) for i, (s, r) in enumerate((('GİRİŞ', TURUNCU), ('İŞLEM', MAVI), ('ÇIKIŞ', YESIL)))), ok(78, 32, 97, 32), ok(173, 32, 192, 32), T(40, 66, 'klavye, fare', 9.5), T(135, 66, 'işlemci', 9.5), T(230, 66, '?', 13, w=800))
pencere('p-belgelerim', 'Belgelerim klasörünün içi', 'Belgelerim', [('📁', 'Ödevler', 'Klasör', ''), ('🖼️', 'gezi.jpg', 'Resim', '4 MB'), ('🎵', 'marsimiz.mp3', 'Ses', '6 MB'), ('📄', 'rapor.docx', 'Belge', '1 MB')])
pencere('p-odev', 'Ödevler klasörünün içi', 'Ödevler', [('📄', 'fen-deney.docx', 'Belge', '2 MB'), ('📄', 'turkce-ozet.docx', 'Belge', '1 MB'), ('🖼️', 'harita.png', 'Resim', '3 MB'), ('🎬', 'deney.mp4', 'Video', '90 MB'), ('📄', 'yeni belge (7).docx', 'Belge', '1 MB')])


def agac_klasor(ad, alt, sat, w=190):
    ic = [R(1, 1, w - 2, len(sat) * 19 + 8, '#fff', 5, '#b0bec5')]
    for i, (d, ch, s) in enumerate(sat):
        x, y = 16 + d * 22, 15 + 19 * i
        if d:
            j = max(k for k in range(i) if sat[k][0] == d - 1)
            ic += [L(x - 22, 23 + 19 * j, x - 22, y, '#b0bec5'), L(x - 22, y, x - 9, y, '#b0bec5')]
        ic += [em(x, y, ch, 13), T(x + 11, y + 3.5, s, 10, a='start', w=700 if ch == '📁' else 400)]
    ekle(ad, alt, w, len(sat) * 19 + 10, *ic)


agac_klasor('klasor-agac', 'Klasör yapısı', [(0, '📁', 'Okul'), (1, '📁', 'Fen'), (2, '📄', 'deney.docx'), (1, '📁', 'Matematik'), (2, '📄', 'kesirler.docx'), (2, '🖼️', 'grafik.png'), (1, '📁', 'Müzik')])
sutun('sikistirma', 'Dört dosyanın sıkıştırmadan önceki ve sonraki boyutları', 'Sıkıştırınca Ne Oldu? (önce / sonra)', [('metin\nönce', 10), ('metin\nsonra', 3), ('resim\nönce', 10), ('resim\nsonra', 9), ('tablo\nönce', 10), ('tablo\nsonra', 4)], 10, 2, 'MB', h=178, renkler=[MAVI, '#9dbbe0', TURUNCU, '#f0b493', YESIL, '#9fd0b3'])
kartlar('eski-yeni', 'Eski ve yeni araçlar: I kaset, II radyo, III mektup; A akıllı telefonda müzik, B e-posta, C internet radyosu', [('📼', 'I'), ('📻', 'II'), ('✉️', 'III')], '#f7f1e6')
telefon('konusma-bildirim', 'İki arkadaşın mesajlaşması', 'Mert', [('s', ['Dün gece 1’e kadar oynadım.']), ('a', ['Bugün derste uyuyakaldın!']), ('s', ['Gözlerim de çok yanıyor.'])], 200)
afis('yz-tarih', 'Yapay zekâ tarihinden dört olay', 'YAPAY ZEKÂNIN YOLCULUĞU', ['1950: Alan Turing "Makineler', 'düşünebilir mi?" diye sordu.', '1956: "Yapay zekâ" adı kullanıldı.', '1997: Bilgisayar, dünya satranç', 'şampiyonunu yendi.'], MOR, '#f6f1fc', w=250)

# ---------- 2. tema ----------
KALP = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']
ekle('piksel', 'Küçük karelerden oluşan kalp resmi', 130, 112, *(R(6 + 17 * j, 5 + 17 * i, 17, 17, '#e0455e' if c == '#' else '#fff', st='#cfd8dc', sw=.8) for i, s in enumerate(KALP) for j, c in enumerate(s)))
_bm = ''.join(R(150 + 8 * i, 18 + 8 * j, 8, 8, MAVI) for i in range(10) for j in range(10) if (i - 4.5) ** 2 + (j - 4.5) ** 2 < 22)
ekle('vektor-bitmap', 'Büyütülmüş iki daire: I. resmin kenarı pürüzsüz, II. resmin kenarı kareli', 250, 122, R(6, 4, 112, 112, '#fff', 4, '#b0bec5'), R(132, 4, 112, 112, '#fff', 4, '#b0bec5'), C(62, 57, 38, MAVI), _bm, T(62, 111, 'I', 12, w=800), T(188, 111, 'II', 12, w=800))


def _manzara(x, y, w, h, gok='#bfe3fb', cim='#7fbf74', gunes=True):
    return R(x, y, w, h, gok) + R(x, y + h * .68, w, h * .32, cim) + (C(x + w * .8, y + h * .24, h * .11, '#ffca28') if gunes else '') + ev(x + w * .36, y + h * .82, h / 70)


_ok = ok(112, 45, 134, 45, KOYU, 2.2)
ekle('kirpma', 'Bir fotoğrafın önceki ve sonraki hâli: yalnız evin olduğu bölüm kalmış', 250, 102, _manzara(6, 6, 100, 76), _ok, f'<svg x="158" y="16" width="56" height="56" viewBox="20 24 46 46">{_manzara(6, 6, 100, 76)}</svg>', R(158, 16, 56, 56, 'none', st=KOYU), R(6, 6, 100, 76, 'none', st=KOYU), T(56, 97, 'Önce', 10.5, w=700), T(186, 97, 'Sonra', 10.5, w=700))
ekle('dondurme', 'Bir fotoğrafın önceki ve sonraki hâli: fotoğraf çeyrek tur dönmüş', 250, 118, _manzara(6, 14, 100, 70), _ok, f'<g transform="translate(225 2) rotate(90)">{_manzara(0, 0, 100, 70)}</g>', T(56, 112, 'Önce', 10.5, w=700), T(190, 114, 'Sonra', 10.5, w=700))
ekle('parlaklik', 'Bir fotoğrafın önceki ve sonraki hâli: koyu fotoğraf aydınlanmış', 250, 102, _manzara(6, 6, 100, 76), R(6, 6, 100, 76, '#10182b" opacity=".68'), _ok, _manzara(140, 6, 100, 76), T(56, 97, 'Önce', 10.5, w=700), T(190, 97, 'Sonra', 10.5, w=700))
_kova = P('M-9 -2L3 -13L14 -1L2 11Z', '#90a4ae', KOYU, 1.2) + P('M15 4Q20 11 15 13Q10 11 15 4Z', MAVI) + L(-9, -2, 14, -1, KOYU, 1)
_silgi = f'<g transform="rotate(-30)">{R(-14, -7, 28, 14, "#f48fb1", 3, KOYU, 1.2)}{R(0, -7, 14, 14, "#90caf9", 2, KOYU, 1.2)}</g>'
_firca = em(0, 0, '🖌️', 27)
_metin = T(0, 10, 'A', 29, KOYU, w=800)
kartlar('araclar', 'Çizim programındaki dört araç: I fırça, II silgi, III boya kovası, IV A harfi', [(_firca, 'I'), (_silgi, 'II'), (_kova, 'III'), (_metin, 'IV')], g=54, h=70)


def _afis_kucuk(x, iyi):
    if iyi:
        return R(x, 4, 106, 140, '#fffdf5', 3, KOYU, 1.2) + R(x, 4, 106, 28, YESIL, 3) + T(x + 53, 23, 'KİTAP GÜNÜ', 12.5, '#fff', w=800) + em(x + 53, 62, '📚', 42) + T(x + 53, 103, '14 Mart Cuma', 10.5, w=700) + T(x + 53, 119, 'Saat 10.00', 10.5) + T(x + 53, 135, 'Okul kütüphanesi', 10.5)
    y = ''.join(T(x + 53, 16 + 8 * i, s, 4.7, r) for i, (s, r) in enumerate((('kitap günü var gelin kitap getirin herkes', '#e8d94a'), ('gelsin çok güzel olacak unutmayın yine', '#ff9d9d'), ('kitaplar olacak müzik olacak ikram da var', '#c8f7c5'), ('belki gelecek hafta olur belki sonra yer', '#ffe08a'), ('belli değil arkadaşınıza da söyleyin tamam', '#f7b7f0'))))
    return R(x, 4, 106, 140, '#ffd23f', 3, KOYU, 1.2) + y + em(x + 20, 72, '🚗', 24) + em(x + 55, 80, '🍕', 28) + em(x + 86, 68, '⚽', 24) + em(x + 30, 112, '🐟', 26) + em(x + 76, 116, '🎸', 30)


ekle('afisler', 'Aynı etkinlik için hazırlanmış iki afiş: I ve II', 232, 164, _afis_kucuk(4, False), _afis_kucuk(122, True), T(57, 160, 'I', 12, w=800), T(175, 160, 'II', 12, w=800))
afis('afis-su', 'Su tasarrufu afişi', 'SUYU KORU', ['Dişini fırçalarken musluğu kapat.', 'Duş süreni kısalt.', 'Damlatan musluğu bildir.'], MAVI, '#eaf5ff', '💧')


def _satir_blok(x, y, tur, n=4):
    gen = [58, 40, 52, 30][:n]
    return ''.join(R({'sol': x, 'orta': x + (60 - g) / 2, 'sag': x + 60 - g, 'iki': x}[tur], y + 8 * i, 60 if tur == 'iki' and i < n - 1 else g, 3.6, '#546e7a', 1) for i, g in enumerate(gen))


ekle('hizalama', 'Dört paragraf örneği: I, II, III ve IV', 290, 74, *(R(4 + 72 * i, 3, 66, 48, '#fff', 3, '#b0bec5') + _satir_blok(7 + 72 * i, 12, t) + T(37 + 72 * i, 67, s, 11, w=800) for i, (t, s) in enumerate((('sol', 'I'), ('orta', 'II'), ('sag', 'III'), ('iki', 'IV')))))
ekle('bicim', 'K, T ve altı çizili A düğmeleri', 190, 66, *(R(6 + 62 * i, 4, 54, 38, '#eef3fa', 5, '#90a4ae') + f'<text x="{33 + 62 * i}" y="31" font-size="23" text-anchor="middle" fill="{KOYU}" {ek}>{s}</text>' + T(33 + 62 * i, 60, n, 11, w=800) for i, (s, ek, n) in enumerate((('K', 'font-weight="800"', 'I'), ('T', 'font-style="italic" font-family="Georgia, serif"', 'II'), ('A', 'text-decoration="underline"', 'III')))))
ekle('belge', 'Kelime işlemcide yazılmış kısa bir belge', 220, 150, R(2, 2, 216, 146, '#fff', 3, GRI), T(110, 26, 'OKUL BAHÇEMİZ', 14, MAVI, w=800), T(14, 48, 'Bahçemizde üç çam ağacı var. Ağaçların', 9.8, a='start'), T(14, 62, 'altında', 9.8, a='start'), T(50, 62, 'oturma yerleri', 9.8, a='start', w=800), T(125, 62, 'bulunur.', 9.8, a='start'), T(14, 84, 'Kurallarımız:', 9.8, a='start'), *(C(22, 96 + 15 * i, 2, KOYU) + T(30, 99.5 + 15 * i, s, 9.8, a='start') for i, s in enumerate(('Çöpünü kutuya at.', 'Dalları koparma.', 'Çiçekleri sula.'))))


def _slayt(x, y, w, h, *ic):
    return R(x, y, w, h, '#fff', 2, GRI, 1.2) + ''.join(ic)


ekle('slaytlar', 'Aynı konuda iki slayt: I ve II', 270, 102, _slayt(4, 4, 126, 76, *(T(67, 13 + 6.6 * i, s, 4.9) for i, s in enumerate(('Kaplumbağalar sürüngendir ve kabukları vardır ve', 'çok uzun yaşarlar ve bazıları denizde yaşar bazıları', 'karada yaşar ve yumurtlarlar ve yumurtalarını kuma', 'gömerler ve yavrular denize koşar ve caretta caretta', 'nesli tehlikededir ve ışıklar yavruları şaşırtır ve bu', 'yüzden sahilde ışık yakılmaz ve çöp atılmaz ve sahil', 'korunur ve gönüllüler çalışır ve yuvalar işaretlenir', 've her yıl sayılır ve bilim insanları bunları takip', 'eder ve raporlar yazar ve bunlar yayımlanır ve okunur', 've herkes öğrenir ve korumaya yardım eder')))),
     _slayt(140, 4, 126, 76, T(203, 21, 'Kaplumbağalar', 11.5, YESIL, w=800), em(230, 52, '🐢', 36), T(149, 42, '• Uzun yaşar', 8.5, a='start'), T(149, 56, '• Yumurtlar', 8.5, a='start'), T(149, 70, '• Işıktan etkilenir', 8.5, a='start')), T(67, 97, 'I', 12, w=800), T(203, 97, 'II', 12, w=800))
ekle('slayt-sira', 'Dört slayt: I Dinlediğiniz için teşekkürler, II Güneş Sistemi adlı kapak, III Konular, IV Gezegenler', 290, 78, *(_slayt(4 + 72 * i, 4, 66, 46, *(T(37 + 72 * i, 24 + 11 * j - 5 * (len(s) - 1), t, 7.6, w=700) for j, t in enumerate(s))) + T(37 + 72 * i, 68, n, 11, w=800) for i, (s, n) in enumerate(((('Dinlediğiniz için', 'teşekkürler'), 'I'), (('GÜNEŞ SİSTEMİ', 'Hazırlayan: Ela'), 'II'), (('Konular', '1. Güneş', '2. Gezegenler'), 'III'), (('Gezegenler', 'Dünya, Mars, ...'), 'IV')))))
cizelge('uzanti', 'Resim dosyası uzantıları çizelgesi', 'RESİM UZANTILARI', [('Uzantı', 'Dosya boyutu', 'Saydam arka plan'), ('.jpeg', 'küçük', '✗'), ('.png', 'orta', '✓'), ('.bmp', 'büyük', '✗')], (60, 80, 100))
cizelge('program', 'Üç program türünün yapabildikleri', 'HANGİ PROGRAM?', [('', 'Uzun metin yazma', 'Slayt gösterme', 'Fotoğraf kırpma'), ('A programı', '✓', '✗', '✗'), ('B programı', '✗', '✓', '✗'), ('C programı', '✗', '✗', '✓')], (66, 92, 82, 86))
cizelge('puan-sunum', 'Dört grubun sunum puanları', 'SUNUM PUANLARI', [('', 'İçerik', 'Okunurluk', 'Görsel uyum', 'Kaynak'), ('1. grup', '5', '2', '4', '5'), ('2. grup', '4', '5', '5', '5'), ('3. grup', '5', '4', '4', '0'), ('4. grup', '2', '5', '5', '3')], (56, 50, 64, 74, 52))
ekle('katman', 'Üst üste üç katman: altta gökyüzü, ortada ağaç, üstte kuş', 230, 110, *(P(f'M{20 + 14 * i} {86 - 26 * i}L{60 + 14 * i} {62 - 26 * i}H{150 + 14 * i}L{110 + 14 * i} {86 - 26 * i}Z', r, GRI, 1) for i, r in enumerate(('#bfe3fb', '#d5ecd0', '#fde7c7'))), T(172, 78, '1: Gökyüzü', 10, a='start'), T(176, 54, '2: Ağaç', 10, a='start'), T(184, 29, '3: Kuş', 10, a='start'), T(100, 104, 'Katmanlar', 10.5, w=700))

# ---------- 3. tema ----------
def _dalga(x, y, r=MAVI):
    return ''.join(P(f'M{x - d} {y - d * .7}Q{x} {y - d * 1.5} {x + d} {y - d * .7}', st=r, sw=2) for d in (5, 10, 15))


_modem = R(-22, -2, 44, 15, '#37474f', 3) + L(-15, -2, -19, -18, '#37474f', 3) + L(15, -2, 19, -18, '#37474f', 3) + ''.join(C(-12 + 8 * i, 5.5, 2, '#81c784') for i in range(4))
ekle('ev-agi', 'Ev ağı: modeme masaüstü bilgisayar kabloyla, tablet ve telefon dalga işaretiyle bağlı', 270, 150, em(135, 20, '🌐', 26), L(135, 35, 135, 52, KOYU, 2), GR(135, 72, 1, _modem), T(135, 99, 'Modem', 10, w=700), P('M113 80H50V100', st=KOYU, sw=2.5), em(50, 116, '🖥️', 30), T(50, 145, 'Bilgisayar', 10), _dalga(178, 64), em(218, 60, '📱', 28), T(218, 88, 'Telefon', 10), _dalga(172, 108), R(198, 102, 40, 28, KOYU, 3) + R(202, 105, 32, 22, '#90caf9', 1), T(218, 145, 'Tablet', 10))
ekle('ag-turleri', 'İç içe üç halka: en içte I bina, ortada II şehir, en dışta III ülkeler', 230, 130, E(115, 65, 112, 62, '#e3edf9', MAVI, 1.5), E(115, 75, 78, 44, '#e2f3e8', YESIL, 1.5), E(115, 88, 42, 25, '#fff0de', TURUNCU, 1.5), T(115, 18, 'III: ülkeler arası', 10.5, MAVI, w=700), T(115, 48, 'II: şehir içi', 10.5, YESIL, w=700), T(115, 84, 'I: bir bina', 10.5, TURUNCU, w=700), em(115, 99, '🏫', 18))
ekle('istemci', 'İstemci bilgisayar ile sunucu arasında iki ok: 1 istek, 2 yanıt', 260, 92, em(42, 40, '💻', 44), T(42, 82, 'I', 12, w=800), R(196, 12, 42, 54, '#455a64', 4), *(R(201, 18 + 15 * i, 32, 10, '#90a4ae', 2) + C(228, 23 + 15 * i, 2, '#81c784') for i in range(3)), T(217, 82, 'II', 12, w=800), ok(76, 30, 186, 30, MAVI, 2), T(131, 24, '1. Sayfayı istiyorum', 9.5), ok(186, 52, 76, 52, TURUNCU, 2), T(131, 66, '2. İşte sayfa', 9.5))
ekle('ethernet', 'Ucu şeffaf kare biçimli ağ kablosu', 150, 70, P('M2 40Q40 20 78 36', st=MAVI, sw=9), R(76, 24, 22, 24, '#78909c', 3), R(98, 22, 34, 28, '#e3f2fd', 2, GRI, 1.2), *(L(104 + 4 * i, 26, 104 + 4 * i, 38, SARI, 1.6) for i in range(7)))
ekle('wifi', 'Yay biçiminde üç çizgi ve bir nokta', 110, 80, C(55, 66, 6, MAVI), *(P(f'M{55 - d} {66 - d * .75}Q55 {66 - d * 1.6} {55 + d} {66 - d * .75}', st=MAVI, sw=6) for d in (15, 28, 41)))
ekle('tarayici', 'Tarayıcı penceresi: I adres çubuğu, II sekme, III yenile düğmesi, IV sayfa içeriği', 270, 122, R(2, 2, 266, 118, '#fff', 6, GRI, 1.3), P('M3 24V9Q3 3 9 3H261Q267 3 267 9V24Z', '#cfd8dc'), P('M12 24V12Q12 8 16 8H92Q96 8 96 12V24Z', '#fff'), T(22, 20, 'Okulum', 9, a='start'), T(84, 20, 'II', 10.5, '#d32f2f', w=800), T(18, 41, '⟳', 14), T(34, 41, 'III', 10.5, '#d32f2f', w=800), R(46, 29, 190, 16, '#eceff1', 8), em(56, 37, '🔒', 9), T(65, 41, 'https://www.okulum.example', 9, a='start'), T(226, 41, 'I', 10.5, '#d32f2f', w=800), L(3, 50, 267, 50, '#cfd8dc'), T(20, 70, 'Okulumuza hoş geldiniz', 11.5, MAVI, 'start', 700), R(20, 78, 150, 4, '#cfd8dc'), R(20, 87, 130, 4, '#cfd8dc'), R(20, 96, 140, 4, '#cfd8dc'), R(190, 60, 58, 44, '#e2f3e8', 3), T(219, 87, 'IV', 12, '#d32f2f', w=800))
ekle('arama', 'Arama sonuçları sayfası: kaplumbağa kaç yıl yaşar', 280, 152, R(2, 2, 276, 148, '#fff', 6, GRI, 1.2), R(12, 10, 256, 18, '#f5f7f9', 9, GRI), em(24, 19, '🔍', 10), T(34, 23, 'deniz kaplumbağası kaç yıl yaşar', 9.8, a='start'),
     *(T(12, 44 + 27 * i, b, 10.3, MAVI, 'start', 700) + T(12, 56 + 27 * i, s, 8.8, GRI, 'start') for i, (b, s) in enumerate((('I. Deniz Kaplumbağalarının Ömrü', 'Üniversite, deniz bilimleri sayfası (2025)'), ('II. Kaplumbağa oyuncak çeşitleri', 'Reklam · alışveriş sitesi'), ('III. Kaplumbağalar 1000 yıl yaşıyor!!!', 'Yazarı belli olmayan blog'), ('IV. Kaplumbağam kayboldu', 'Forum sorusu (2011)')))))
kartlar('haberlesme', 'Dört haberleşme yolu: I akıllı telefon, II duman, III telgraf, IV mektup', [('📱', 'I'), (P('M-14 18L14 18L4 8H-4Z', '#795548') + P('M0 6C-12 -2 10 -8 -3 -16C-12 -22 4 -24 2 -30', st='#90a4ae', sw=7), 'II'), (R(-20, 6, 40, 8, '#795548', 2) + R(-14, -2, 5, 8, SARI) + L(-12, -4, 16, -6, SARI, 4) + C(17, -9, 5, KOYU), 'III'), ('✉️', 'IV')], '#f7f1e6', g=62, h=80, b=32)
sutun('hiz', 'Dört bağlantının aynı filmi indirme süresi', 'Aynı Filmi İndirme Süresi', [('Fiber', 2), ('5G', 3), ('4G', 8), ('3G', 40)], 40, 10, 'dakika', w=260)
cizelge('kablolu', 'Kablolu ve kablosuz bağlantı çizelgesi', 'BAĞLANTI TÜRLERİ', [('', 'I', 'II'), ('Serbest dolaşma', '✗', '✓'), ('Kablo gerekir', '✓', '✗'), ('Duvarlardan etkilenir', '✗', '✓')], (115, 50, 50))
cizelge('ag-kayit', 'Bir okulun ağ kayıtları', 'OKUL AĞI KAYITLARI', [('Cihaz', 'Bağlantı', 'Durum'), ('Kütüphane bilgisayarı', 'Ethernet', 'bağlı'), ('Müdür yardımcısının tableti', 'Wi-Fi', 'bağlı değil'), ('Laboratuvar yazıcısı', 'Ethernet', 'bağlı'), ('Öğretmenler odası dizüstü', 'Wi-Fi', 'bağlı değil')], (140, 60, 66))
cizelge('kaynaklar', 'Üç internet kaynağının özellikleri', 'ÜÇ KAYNAK', [('', 'A sitesi', 'B sitesi', 'C sitesi'), ('Yazarı belli', '✓', '✗', '✓'), ('Tarihi güncel', '✗', '✓', '✓'), ('Kaynak gösteriyor', '✓', '✗', '✓'), ('Reklamı az', '✓', '✗', '✓')], (95, 55, 55, 55))
ekle('sinif-agi', 'Sınıf ağı: dört bilgisayar ortadaki anahtara, anahtar yönlendiriciye, o da internete bağlı', 260, 148, *(em(34 + 64 * i, 122, '🖥️', 26) + L(34 + 64 * i, 106, 130, 82, KOYU, 1.8) + T(34 + 64 * i, 146, f'{i + 1}', 10.5, w=700) for i in range(4)), R(100, 68, 60, 18, TURUNCU, 3), T(130, 81, 'Anahtar', 10, '#fff', w=700), L(130, 68, 130, 52, KOYU, 1.8), R(92, 34, 76, 18, MAVI, 3), T(130, 47, 'Yönlendirici', 10, '#fff', w=700), L(168, 43, 206, 28, KOYU, 1.8), em(222, 24, '🌐', 28))
pasta('internet-amac', 'Bir sınıfın interneti kullanma amaçları daire grafiği', '5-B İnterneti Ne İçin Kullanıyor?', [('Ders ve araştırma', 40), ('Oyun', 30), ('Video izleme', 20), ('Mesajlaşma', 10)])

# ---------- 4. tema ----------
cizelge('parolalar', 'Dört parola çizelgesi', 'PAROLALAR', [('Kişi', 'Parola'), ('Ali', 'ali2015'), ('Banu', '12345678'), ('Can', 'Mor#Kedi_7Elma'), ('Derin', 'parola')], (60, 130))
telefon('mesaj-odul', 'Bilinmeyen numaradan gelen ödül mesajı', 'Bilinmeyen numara', [('s', ['Tebrikler! Telefon kazandın.', 'Hemen linke tıkla, adresini', 've kart numaranı yaz!', 'Son 10 dakika!'])], 200, '#c0392b')
telefon('mesaj-zorba', 'Sınıf grubundaki mesajlar', 'Sınıf Grubu', [('s', ['Emir’in fotoğrafına bakın 😂']), ('s', ['Herkese gönderin, gülelim!']), ('a', ['Bu hiç hoş değil. Silelim.'])], 200)
telefon('mesaj-sifre', 'Bir arkadaştan gelen mesaj', 'Oyun Arkadaşı', [('s', ['Şifreni bana ver, sana', '1000 altın yükleyeyim.']), ('a', ['?'])], 190, MOR)
ekle('eposta', 'Bir e-posta: gönderen destek@okuI-odul.example, konu Hesabın kapanacak', 270, 130, R(2, 2, 266, 126, '#fff', 5, GRI, 1.3), R(2, 2, 266, 20, '#546e7a', 5), T(12, 16, 'Gelen Kutusu', 10.5, '#fff', 'start', 700), *(T(12, 38 + 15 * i, s, 9.8, a='start', w=w) for i, (s, w) in enumerate((('Kimden: destek99@odul-kutusu.example', 400), ('Konu: HESABIN KAPANACAK!!!', 700), ('Sayın kullanıcı,', 400), ('Okul hesabın bugün silinecek. Kurtarmak için', 400)))), T(12, 98, 'şifreni aşağıya yaz.', 9.8, a='start'), R(95, 104, 80, 17, '#d32f2f', 4), T(135, 116, 'ŞİFREMİ YAZ', 9.5, '#fff', w=700))
ekle('izinler', 'El feneri uygulamasının istediği izinler: kamera ışığı, rehber, konum, mikrofon', 200, 140, R(2, 2, 196, 136, '#fff', 10, '#455a64', 2), em(28, 22, '🔦', 22), T(46, 19, 'El Feneri uygulaması', 10.5, a='start', w=700), T(46, 33, 'şu izinleri istiyor:', 9.8, a='start'), *(R(14, 44 + 23 * i, 172, 19, '#eef3fa', 4) + em(26, 53.5 + 23 * i, c, 12) + T(40, 57 + 23 * i, s, 10, a='start') for i, (c, s) in enumerate((('💡', 'Kameranın ışığı'), ('📒', 'Rehberdeki kişiler'), ('📍', 'Konum'), ('🎤', 'Mikrofon')))))
ekle('gizlilik-ayar', 'Profil ayarları: hesap açık, konum açık, mesajlar herkesten, fotoğraflar yalnız arkadaşlar', 220, 122, R(2, 2, 216, 118, '#fff', 8, '#455a64', 2), T(110, 19, 'Profil Ayarları', 11.5, w=700), *(T(12, 41 + 21 * i, s, 10, a='start') + T(208, 41 + 21 * i, v, 10, '#d32f2f' if k else YESIL, 'end', 700) + L(10, 48 + 21 * i, 210, 48 + 21 * i, '#eceff1') for i, (s, v, k) in enumerate((('Profilimi görenler', 'Herkes', 1), ('Konumum', 'Açık', 1), ('Mesaj atabilenler', 'Herkes', 1), ('Fotoğraflarım', 'Yalnız arkadaşlar', 0)))))
kartlar('uc-bilesen', 'Bilgi güvenliğinin üç bileşeni: gizlilik, bütünlük, erişilebilirlik', [('🔒', 'Gizlilik'), ('🧩', 'Bütünlük'), ('🔑', 'Erişilebilirlik')], '#f3effa', g=84, boy=10.5)
ekle('telif', 'Daire içinde C harfi', 90, 90, C(45, 45, 38, '#fff', KOYU, 6), T(45, 61, 'C', 46, KOYU, w=800))
pasta('tehdit', 'Bir okulda bildirilen dijital sorunlar daire grafiği', 'Bildirilen Dijital Sorunlar', [('Sahte mesaj', 45), ('Siber zorbalık', 25), ('Zararlı yazılım', 20), ('Hesap çalınması', 10)])
afis('guvenli-afis', 'Güvenli internet afişi', 'GÜVENLİ İNTERNET', ['Şifreni kimseyle paylaşma.', 'Tanımadığın bağlantıya tıklama.', 'Seni üzen mesajı silme, göster.', 'Programlarını güncel tut.'], YESIL, '#eef9f1', '🛡️')
cizelge('paylasim', 'Dört çocuğun paylaşımları', 'KİM NE PAYLAŞTI?', [('Çocuk', 'Paylaşım'), ('Elif', '"En sevdiğim kitap Küçük Prens."'), ('Kaan', '"Evimiz boş, bir hafta tatildeyiz."'), ('Nil', '"Bugün hava çok güzel."'), ('Okan', '"Satranç turnuvasında ikinci oldum."')], (50, 190))
afis('lisans', 'Üç yazılım türünün açıklaması', 'YAZILIM LİSANSLARI', ['Ücretli: Parası ödenerek kullanılır.', 'Ücretsiz: Para ödenmeden kullanılır.', 'Deneme: Kısa süre ücretsiz kullanılır.'], MOR, '#f6f1fc', w=240)

# ---------- 5. tema ----------
ekle('yz-adim', 'Yapay zekânın çalışma adımları: veri toplama, etiketleme, öğrenme, tahmin', 290, 70, *(R(3 + 73 * i, 12, 62, 36, r, 6) + T(34 + 73 * i, 34, s, 9.6, '#fff', w=700) + T(34 + 73 * i, 63, str(i + 1), 11, w=800) for i, (s, r) in enumerate((('Veri', MAVI), ('Etiketleme', TURUNCU), ('Öğrenme', YESIL), ('Tahmin', MOR)))), *(ok(66 + 73 * i, 30, 75 + 73 * i, 30) for i in range(3)))
kartlar('etiket', 'Etiketlenmiş dört meyve fotoğrafı', [('🍌', 'muz'), ('🍎', 'elma'), ('🍐', 'armut'), ('🍑', 'şeftali')], '#fff8ec', g=62, h=80, b=34)
kartlar('etiket-hata', 'Etiketlenmiş dört meyve fotoğrafı', [('🍌', 'muz'), ('🍎', 'elma'), ('🍐', 'elma'), ('🍑', 'şeftali')], '#fff8ec', g=62, h=80, b=34)
kartlar('yz-kart', 'Dört araç: I robot süpürge benzeri robot, II ampul, III yüz tanıyan telefon, IV makas', [('🔨', 'I'), ('💡', 'II'), (R(-13, -23, 26, 46, KOYU, 4) + R(-11, -19, 22, 37, '#e3f2fd') + em(0, 0, '🙂', 18) + P('M-9 -11V-14H-5M9 -11V-14H5M-9 11V14H-5M9 11V14H5', st=YESIL, sw=1.6), 'III'), ('🚲', 'IV')], g=62, h=80, b=32)
ekle('yuz-tanima', 'Telefon ekranında çerçeve içinde bir yüz ve Kilit açıldı yazısı', 120, 130, R(22, 3, 76, 124, KOYU, 10), R(27, 11, 66, 108, '#e3f2fd', 4), em(60, 56, '🙂', 40), P('M36 40V32H44M84 40V32H76M36 74V82H44M84 74V82H76', st=YESIL, sw=3), T(60, 106, 'Kilit açıldı', 9.5, YESIL, w=700))
telefon('yz-sohbet', 'Bir öğrencinin yapay zekâ ile sohbeti', 'Yapay Zekâ Asistanı', [('a', ['Türkiye’nin başkenti neresi?']), ('s', ['Ankara’dır.']), ('a', ['Okulumuzda kaç ağaç var?']), ('s', ['Okulunuzda 87 ağaç var.'])], 200, MOR)
cizelge('yz-test', 'Bir yapay zekâ modelinin deneme sonuçları', 'MODELİN DENEME SONUÇLARI', [('Fotoğraf', 'Doğru cevap', 'Modelin tahmini'), ('1', 'kedi', 'kedi'), ('2', 'köpek', 'köpek'), ('3', 'kedi', 'köpek'), ('4', 'köpek', 'köpek'), ('5', 'kedi', 'köpek')], (62, 76, 100))
sutun('yz-dogruluk', 'Eğitimde kullanılan fotoğraf sayısına göre doğru tahmin sayısı', '100 Denemede Doğru Tahmin', [('10 fotoğraf', 40), ('100 fotoğraf', 70), ('1000 fotoğraf', 95)], 100, 20, '', w=270)
cizelge('yz-dallar', 'Yapay zekânın alt dalları çizelgesi', 'YAPAY ZEKÂNIN ALT DALLARI', [('Alt dal', 'Ne yapar?'), ('Makine öğrenmesi', 'örneklerden öğrenir'), ('Görüntü işleme', 'resim ve videoyu tanır'), ('Doğal dil işleme', 'yazı ve konuşmayı anlar'), ('Robotik', 'makineleri hareket ettirir')], (100, 140), MOR)
ekle('meyve-agac', 'Meyve tanıyan karar ağacı: sarı mı, uzun mu', 260, 150, *(ic for ic in (_dugum('k', 110, 4, 'Sarı mı?')[0], _dugum('k', 70, 62, 'Uzun mu?')[0], _dugum('b', 205, 70, 'Elma')[0], _dugum('b', 38, 122, 'Muz')[0], _dugum('b', 130, 122, 'Limon')[0])), ok(96, 42, 80, 63), T(76, 55, 'Evet', 9, YESIL, w=700), ok(150, 30, 195, 69), T(186, 46, 'Hayır', 9, '#d32f2f', w=700), ok(56, 100, 44, 121), T(34, 112, 'Evet', 9, YESIL, w=700), ok(86, 100, 116, 121), T(120, 110, 'Hayır', 9, '#d32f2f', w=700))
ekle('oneri', 'Video sitesi ekranı: izlediklerin üç uzay videosu, sana önerilen boş', 260, 110, R(2, 2, 256, 106, '#fff', 6, GRI, 1.2), T(12, 18, 'İzlediklerin', 10.5, a='start', w=700), *(R(12 + 60 * i, 24, 54, 32, '#1c2b4a', 3) + em(39 + 60 * i, 40, c, 20) for i, c in enumerate('🚀🪐🌙')), T(12, 74, 'Sana önerilen', 10.5, a='start', w=700), R(96, 64, 54, 34, '#eceff1', 3), T(123, 88, '?', 18, w=800))
cizelge('yz-alan', 'Yapay zekânın kullanıldığı alanlar', 'NEREDE, NE YAPIYOR?', [('Alan', 'Yapay zekânın işi'), ('I', 'röntgen görüntüsünü inceler'), ('II', 'ekim için hava tahminine bakar'), ('III', 'gezilecek yer önerir'), ('IV', 'öğrenciye göre soru seçer')], (45, 190), TURKUAZ)
afis('yz-ilke', 'Yapay zekâ kullanma kuralları', 'YAPAY ZEKÂYI DOĞRU KULLAN', ['Kişisel bilgini yazma.', 'Cevabı başka kaynaktan doğrula.', 'Yararlandığını açıkça söyle.', 'Ödevini kendin yap.'], MOR, '#f6f1fc', '🤖', w=250)
cizelge('yz-veri', 'Bir modelin öğrenmesinde kullanılan fotoğraf sayıları', 'MODELE GÖSTERİLEN FOTOĞRAFLAR', [('Kuş', 'Fotoğraf sayısı'), ('Güvercin', '900'), ('Serçe', '850'), ('Leylek', '800'), ('Baykuş', '12')], (90, 130), YESIL)

# ---------- 6. tema ----------
ekle('semboller', 'Akış şeması şekilleri: I oval, II paralelkenar, III dikdörtgen, IV eşkenar dörtgen', 290, 66, R(5, 12, 62, 26, '#e3f4e8', 13, YESIL, 1.6), P('M86 12H144L134 38H76Z', '#fff1dd', TURUNCU, 1.6), R(152, 12, 60, 26, '#e6effa', 2, MAVI, 1.6), P('M251 3L284 25L251 47L218 25Z', '#f1e9fb', MOR, 1.6), *(T(x, 61, s, 11, w=800) for x, s in ((36, 'I'), (110, 'II'), (182, 'III'), (251, 'IV'))))
akis('akis-fide', 'Fide dikme akış şeması', [('b', 'Başla'), ('i', 'Çukur kaz'), ('i', 'Fideyi yerleştir'), ('i', 'Toprakla kapat'), ('i', '?'), ('b', 'Bitir')], w=180)
akis('akis-semsiye', 'Şemsiye alma akış şeması', [('b', 'Başla'), ('i', 'Pencereden bak'), ('k', 'Yağmur var mı?', ('i', 'Şapka tak')), ('i', 'Şemsiye al'), ('b', 'Evden çık')], w=260, sx=215)
akis('akis-toplam', 'İki sayı ile işlem yapan akış şeması', [('b', 'Başla'), ('g', 'A ve B sayısını al'), ('i', 'T = A + B'), ('g', 'T sayısını yaz'), ('b', 'Bitir')], w=180)
akis('akis-iki', 'Bir sayı ile iki işlem yapan akış şeması', [('b', 'Başla'), ('g', 'Sayıyı al'), ('i', 'Sayıyı 3 ile çarp'), ('i', '4 ekle'), ('g', 'Sonucu yaz'), ('b', 'Bitir')], w=180)
akis('akis-not', 'Puana göre karar veren akış şeması', [('b', 'Başla'), ('g', 'Puanı al'), ('k', 'Puan 50’den büyük mü?', ('g', '"Tekrar et" yaz')), ('g', '"Başardın" yaz'), ('b', 'Bitir')], w=300, cx=100, sx=238)
akis('akis-dongu', 'Sayaçlı döngü akış şeması', [('b', 'Başla'), ('i', 'Sayaç = 0'), ('i', 'Bir kez zıpla'), ('i', 'Sayacı 1 artır'), ('k', 'Sayaç 5 mi?', 2), ('b', 'Bitir')], w=230, sx=205)
akis('akis-tahmin', 'Şifre kontrol eden akış şeması', [('b', 'Başla'), ('g', 'Şifreyi al'), ('k', 'Şifre doğru mu?', 1), ('i', 'Kapıyı aç'), ('b', 'Bitir')], w=240, sx=215)
blok('blok-kare', 'Blok kodu', 'o yeşil bayrak tıklanınca\nk 4 kez tekrarla\n  h 100 adım git\n  h 90 derece dön')
blok('blok-kare-eksik', 'Blok kodu', 'o yeşil bayrak tıklanınca\nk ? kez tekrarla\n  h 100 adım git\n  h 90 derece dön')
blok('blok-duz', 'Blok kodu', 'o yeşil bayrak tıklanınca\nh 10 adım git\nh 10 adım git\nh 10 adım git\nh 10 adım git\nh 10 adım git')
blok('blok-selam', 'Blok kodu', 'o yeşil bayrak tıklanınca\ng "Merhaba!" de\nk 2 saniye bekle\ng "Nasılsın?" de')
blok('blok-puan', 'Blok kodu', 'o yeşil bayrak tıklanınca\nd puan = 0\nk 5 kez tekrarla\n  d puanı 2 artır\ng puanı söyle')
blok('blok-puan2', 'Blok kodu', 'o yeşil bayrak tıklanınca\nd puan = 10\nk 3 kez tekrarla\n  d puanı 5 artır\nd puanı 4 azalt\ng puanı söyle')
blok('blok-eger', 'Blok kodu', 'o yeşil bayrak tıklanınca\nk eğer sıcaklık > 30 ise\n  g "Hava sıcak" de\nk değilse\n  g "Hava serin" de')
blok('blok-ve', 'Blok kodu', 'k eğer can > 0 ve anahtar = 1 ise\n  g "Kapı açıldı" de\nk değilse\n  g "Açılmadı" de')
blok('blok-bug', 'Blok kodu', 'o yeşil bayrak tıklanınca\nk 4 kez tekrarla\n  d puanı 1 artır\n  d puan = 0\ng puanı söyle')
blok('blok-ic', 'Blok kodu', 'o yeşil bayrak tıklanınca\nk 3 kez tekrarla\n  g "Alkış" de\n  k 2 kez tekrarla\n    g "Zıpla" de')
blok('blok-sonsuz', 'Blok kodu', 'o yeşil bayrak tıklanınca\nk sürekli tekrarla\n  h 10 adım git\n  a kenara değdiyse geri dön')
kartlar('kod-turleri', 'Dört blok: I hareket, II görünüm, III kontrol, IV olay', [(R(-30, -10, 60, 20, BLOK_RENK[c], 4) + T(0, 4, s, 8.6, '#fff', w=600), n) for c, s, n in (('h', '10 adım git', 'I'), ('g', '"Selam" de', 'II'), ('k', '5 kez tekrarla', 'III'), ('o', 'tuşa basılınca', 'IV'))], '#f7fafc', g=70, h=64, boy=11)
izgara('robot-1', 'Robot ızgarası: robot sola yakın karede sağa bakıyor, yıldız aynı satırda', 5, 3, (1, 2), 0, (4, 2))
izgara('robot-2', 'Robot ızgarası: robot sol altta yukarı bakıyor, yıldız sağ üstte', 4, 4, (1, 4), 270, (3, 2))
izgara('robot-3', 'Engelli robot ızgarası', 5, 4, (1, 3), 0, (5, 3), [(3, 3), (3, 4)])
izgara('robot-4', 'Robot ızgarası: robot sol üstte sağa bakıyor, yıldız sağ altta', 4, 4, (1, 1), 0, (4, 4))
blok('blok-robot', 'Robotun kodu', 'h 2 kare ilerle\nh sola dön\nh 1 kare ilerle')
izgara('robot-5', 'Robot ızgarası: robot sağa bakıyor; A, B, C, D kareleri işaretli', 5, 4, (1, 3), 0, (5, 1))
G['robot-5'] = (G['robot-5'][0], G['robot-5'][1].replace('</svg>', ''.join(T(4 + (x - .5) * 30, 4 + (y - .5) * 30 + 5, s, 14, '#d32f2f', w=800) for s, x, y in (('A', 3, 2), ('B', 3, 4), ('C', 2, 2), ('D', 4, 2))) + '</svg>'))
cizelge('test-tablo', 'Bir programın deneme tablosu', 'PROGRAM DENEMESİ: "Sayının 2 katını yaz"', [('Girilen', 'Beklenen', 'Çıkan'), ('3', '6', '6'), ('5', '10', '10'), ('0', '0', '0'), ('12', '24', '14')], (84, 84, 84))
cizelge('degisken-tablo', 'Üç öğrencinin oyun bilgileri', 'OYUN BİLGİLERİ', [('Oyuncu', 'Puan', 'Can'), ('Ece', '40', '3'), ('Umut', '65', '0'), ('Lale', '70', '2')], (70, 60, 60), TURUNCU)
ekle('yazilim-adim', 'Yazılım geliştirme adımları: planla, tasarla, kodla, test et', 290, 60, *(R(3 + 73 * i, 8, 62, 34, r, 6) + T(34 + 73 * i, 29, s, 10.5, '#fff', w=700) + T(34 + 73 * i, 56, str(i + 1), 10.5, w=800) for i, (s, r) in enumerate((('Planla', MAVI), ('Tasarla', TURUNCU), ('Kodla', YESIL), ('?', MOR)))), *(ok(66 + 73 * i, 25, 75 + 73 * i, 25) for i in range(3)))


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
