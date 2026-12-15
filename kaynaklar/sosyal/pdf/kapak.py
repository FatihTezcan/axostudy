"""Kapağa özel çizimler: yerküre, antik sütunlar, pusula, konum işareti."""

CIZIM = '''
<svg class="kp-cizim" viewBox="0 0 800 1130" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#fff" stroke-linejoin="round" stroke-linecap="round">
  <g opacity=".2" stroke-width="2.4">
    <!-- yerküre -->
    <g transform="translate(640 270)">
      <circle r="92"/><ellipse rx="40" ry="92"/><path d="M0 -92 V92 M-92 0 H92 M-80 -46 H80 M-80 46 H80"/>
      <path d="M-66 -86 A110 110 0 1 0 86 68 M10 112 V142 M-34 142 H54"/>
    </g>
    <!-- antik sütunlar -->
    <g transform="translate(610 560)">
      <path d="M-125 -62 L0 -118 L125 -62 Z M-125 -62 V-46 H125 V-62 M-138 78 H138 V92 H-138 Z"/>
      <path d="M-105 -46 V78 M-77 -46 V78 M-91 -40 V72 M-46 -46 V78 M-18 -46 V78 M-32 -40 V72 M18 -46 V78 M46 -46 V78 M32 -40 V72 M77 -46 V78 M105 -46 V78 M91 -40 V72"/>
    </g>
  </g>
  <g opacity=".15" stroke-width="2.2">
    <!-- pusula -->
    <g transform="translate(70 668)"><circle r="48"/><circle r="38"/><path d="M0 -32 L9 0 L0 32 L-9 0 Z M-9 0 H9"/></g>
    <!-- konum işareti -->
    <path d="M735 1100 C705 1060 700 1046 700 1030 a35 35 0 0 1 70 0 C770 1046 765 1060 735 1100 Z"/><circle cx="735" cy="1030" r="12"/>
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
