"""Kapağa özel çizimler: ekran ve kod blokları, devre yolları, fare imleci."""

CIZIM = '''
<svg class="kp-cizim" viewBox="0 0 800 1130" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#fff" stroke-linejoin="round" stroke-linecap="round">
  <g opacity=".2" stroke-width="2.4">
    <!-- ekran ve kod blokları -->
    <g transform="translate(540 168)">
      <rect width="196" height="132" rx="12"/><path d="M78 132 V156 H118 V132 M56 156 H140"/>
      <rect x="18" y="20" width="84" height="18" rx="5"/><rect x="18" y="44" width="112" height="18" rx="5"/><rect x="32" y="68" width="76" height="18" rx="5"/><path d="M18 62 V104 H90"/>
    </g>
    <!-- devre yolları -->
    <g transform="translate(600 470)">
      <rect x="20" y="20" width="84" height="84" rx="10"/><rect x="42" y="42" width="40" height="40" rx="5"/>
      <path d="M40 20 V-8 M62 20 V-24 M84 20 V-8 M40 104 V126 M62 104 V142 M84 104 V126 M20 40 H-10 M20 62 H-28 M20 84 H-10 M104 40 H134 M104 62 H150 M104 84 H134"/>
      <circle cx="40" cy="-13" r="5"/><circle cx="62" cy="-29" r="5"/><circle cx="84" cy="-13" r="5"/><circle cx="-15" cy="40" r="5"/><circle cx="-33" cy="62" r="5"/><circle cx="-15" cy="84" r="5"/>
    </g>
  </g>
  <g opacity=".15" stroke-width="2.2">
    <!-- fare imleci -->
    <path transform="translate(44 634) scale(1.5)" d="M0 0 L0 46 L11 36 L19 54 L28 50 L20 33 L35 32 Z"/>
    <g fill="#fff" stroke="none" font-family="Consolas, monospace" font-weight="700"><text x="672" y="1068" font-size="54">&lt;/&gt;</text></g>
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
