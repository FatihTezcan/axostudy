"""Kapağa özel çizimler: açık kitap, konuşma balonları, tırnak işareti, dolma kalem."""

CIZIM = '''
<svg class="kp-cizim" viewBox="0 0 800 1130" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#fff" stroke-linejoin="round" stroke-linecap="round">
  <g opacity=".2" stroke-width="2.4">
    <!-- açık kitap -->
    <g transform="translate(600 545)">
      <path d="M0 -70 C-45 -105 -115 -108 -170 -88 V78 C-115 58 -45 62 0 96 C45 62 115 58 170 78 V-88 C115 -108 45 -105 0 -70 Z"/><path d="M0 -70 V96"/>
      <path d="M-145 -58 C-105 -70 -60 -66 -25 -46 M-145 -28 C-105 -40 -60 -36 -25 -16 M-145 2 C-105 -10 -60 -6 -25 14 M-145 32 C-105 20 -80 22 -60 28"/>
      <path d="M145 -58 C105 -70 60 -66 25 -46 M145 -28 C105 -40 60 -36 25 -16 M145 2 C105 -10 60 -6 25 14 M145 32 C105 20 80 22 60 28"/>
    </g>
    <!-- konuşma balonları -->
    <path d="M470 215 h150 a22 22 0 0 1 22 22 v58 a22 22 0 0 1 -22 22 h-92 l-32 34 v-34 h-26 a22 22 0 0 1 -22 -22 v-58 a22 22 0 0 1 22 -22 Z"/>
    <path d="M482 250 h126 M482 280 h80"/>
    <path d="M684 310 h66 a18 18 0 0 1 18 18 v44 a18 18 0 0 1 -18 18 h-10 v26 l-26 -26 h-30 a18 18 0 0 1 -18 -18 v-44 a18 18 0 0 1 18 -18 Z"/>
    <path d="M703 331 q-13 5 -12 22 h15 v14 h-19 v-14 M739 331 q-13 5 -12 22 h15 v14 h-19 v-14"/>
  </g>
  <g opacity=".15" stroke-width="2.2">
    <!-- kalem ucu -->
    <g transform="translate(78 655) rotate(35)"><path d="M0 70 L-34 -10 L-22 -62 H22 L34 -10 Z"/><circle r="9" cy="-8"/><path d="M0 1 V70"/></g>
    <circle cx="735" cy="1060" r="40"/><circle cx="735" cy="1060" r="11"/>
  </g>
</svg>'''

MUHUR = '''
<svg class="kp-muhur" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs><path id="yay" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs>
  <circle cx="100" cy="100" r="96" fill="none" stroke="#fff" stroke-width="3"/>
  <circle cx="100" cy="100" r="58" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/>
  <text font-family="Avenir Next, Segoe UI" font-weight="800" font-size="12.2" letter-spacing="1.55" fill="#fff">
    <textPath href="#yay" startOffset="0">TÜRKİYE YÜZYILI MAARİF MODELİ • PROGRAMA UYGUN •</textPath>
  </text>
  <path d="M74 98 l18 18 l36 -38" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="100" y="140" text-anchor="middle" font-family="Avenir Next, Segoe UI" font-weight="800" font-size="12" letter-spacing="3.5" fill="#fff" opacity=".85">MAARİF</text>
</svg>'''
