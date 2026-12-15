"""Kapağa özel çizimler: konuşma balonları, saat kulesi, harfler, uçak."""

CIZIM = '''
<svg class="kp-cizim" viewBox="0 0 800 1130" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#fff" stroke-linejoin="round" stroke-linecap="round">
  <g opacity=".2" stroke-width="2.4">
    <!-- konuşma balonları -->
    <path d="M520 175 H690 a22 22 0 0 1 22 22 V262 a22 22 0 0 1 -22 22 H580 L546 316 V284 H520 a22 22 0 0 1 -22 -22 V197 a22 22 0 0 1 22 -22 Z"/>
    <g fill="#fff" stroke="none" font-family="Avenir Next, Segoe UI" font-weight="800"><text x="605" y="248" font-size="54" text-anchor="middle">Hello!</text></g>
    <!-- saat kulesi -->
    <g transform="translate(690 592) scale(.78)">
      <path d="M-34 0 V-190 H34 V0 Z M-42 -190 H42 V-270 H-42 Z M-42 -270 L0 -342 L42 -270 Z M0 -342 V-364 M-20 0 V-176 M0 0 V-176 M20 0 V-176 M-52 0 H52"/>
      <circle cy="-230" r="29"/><path d="M0 -230 V-250 M0 -230 L14 -222"/>
    </g>
  </g>
  <g opacity=".15" stroke-width="2.2">
    <!-- uçak -->
    <path transform="translate(34 640) rotate(-18)" d="M0 30 L96 0 L60 62 L46 40 Z M46 40 L96 0 M46 40 L44 66 L55 54"/>
    <!-- harfler -->
    <g fill="#fff" stroke="none" font-family="Avenir Next, Segoe UI" font-weight="800"><text x="690" y="1068" font-size="58">Aa</text></g>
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
