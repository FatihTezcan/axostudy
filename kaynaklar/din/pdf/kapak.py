"""Kapağa özel çizimler: kubbe ve minare, sekiz köşeli yıldız, açık kitap, hilal."""

CIZIM = '''
<svg class="kp-cizim" viewBox="0 0 800 1130" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#fff" stroke-linejoin="round" stroke-linecap="round">
  <g opacity=".2" stroke-width="2.4">
    <!-- sekiz köşeli yıldız (geometrik motif) -->
    <g transform="translate(640 270)">
      <rect x="-70" y="-70" width="140" height="140"/><rect x="-70" y="-70" width="140" height="140" transform="rotate(45)"/>
      <circle r="44"/><circle r="99"/>
    </g>
    <!-- kubbe ve minareler -->
    <g transform="translate(600 640)">
      <path d="M-120 80 V0 H120 V80 Z M-120 0 C-120 -90 120 -90 120 0 M0 -66 V-96 M-8 -96 a8 8 0 1 0 16 0"/>
      <path d="M-60 80 V40 a20 20 0 0 1 40 0 V80 M20 80 V40 a20 20 0 0 1 40 0 V80"/>
      <path d="M-160 80 V-120 M-176 80 V-120 M-184 -120 H-152 M-176 -120 L-168 -175 L-160 -120 M-180 -40 H-156"/>
      <path d="M160 80 V-120 M176 80 V-120 M152 -120 H184 M160 -120 L168 -175 L176 -120 M156 -40 H180"/>
      <path d="M-200 80 H200"/>
    </g>
  </g>
  <g opacity=".15" stroke-width="2.2">
    <!-- açık kitap -->
    <g transform="translate(80 668)"><path d="M0 -26 C-18 -38 -40 -38 -56 -30 V30 C-40 22 -18 22 0 34 C18 22 40 22 56 30 V-30 C40 -38 18 -38 0 -26 Z M0 -26 V34"/></g>
    <!-- hilal -->
    <path d="M748 1040 a40 40 0 1 1 -10 -50 a30 30 0 1 0 10 50 Z"/>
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
