"""Kapağa özel çizimler: açıölçer, üçgen ve çember, kesir pastası, koordinat ızgarası."""

CIZIM = '''
<svg class="kp-cizim" viewBox="0 0 800 1130" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#fff">
  <g opacity=".2" stroke-width="2.2">
    <!-- çember içinde üçgen ve altıgen -->
    <g transform="translate(618 330)">
      <circle r="150"/><circle r="5" fill="#fff"/>
      <path d="M0 -150 L129.9 75 L-129.9 75 Z"/>
      <path d="M0 150 L-129.9 -75 L129.9 -75 Z" opacity=".6"/>
      <path d="M0 0 L129.9 75 M0 0 L0 -150" stroke-dasharray="7 6"/>
      <path d="M0 -38 A38 38 0 0 1 32.9 19"/>
    </g>
    <!-- açıölçer -->
    <g transform="translate(560 640)">
      <path d="M-150 0 A150 150 0 0 1 150 0 Z"/><path d="M-96 0 A96 96 0 0 1 96 0"/>
      <path d="M-147.7 -26.0 L-133.9 -23.6"/><path d="M-141.0 -51.3 L-127.8 -46.5"/><path d="M-129.9 -75.0 L-109.1 -63.0"/><path d="M-114.9 -96.4 L-104.2 -87.4"/><path d="M-96.4 -114.9 L-87.4 -104.2"/><path d="M-75.0 -129.9 L-63.0 -109.1"/><path d="M-51.3 -141.0 L-46.5 -127.8"/><path d="M-26.0 -147.7 L-23.6 -133.9"/><path d="M-0.0 -150.0 L-0.0 -126.0"/><path d="M26.0 -147.7 L23.6 -133.9"/><path d="M51.3 -141.0 L46.5 -127.8"/><path d="M75.0 -129.9 L63.0 -109.1"/><path d="M96.4 -114.9 L87.4 -104.2"/><path d="M114.9 -96.4 L104.2 -87.4"/><path d="M129.9 -75.0 L109.1 -63.0"/><path d="M141.0 -51.3 L127.8 -46.5"/><path d="M147.7 -26.0 L133.9 -23.6"/>
      <path d="M0 0 L190 -110"/>
    </g>
  </g>
  <g opacity=".15" stroke-width="2">
    <!-- kesir pastası -->
    <g transform="translate(70 655)"><circle r="58"/><path d="M0 0 V-58 M0 0 H58 M0 0 V58 M0 0 H-58 M0 0 L41 -41 M0 0 L41 41 M0 0 L-41 41 M0 0 L-41 -41"/><path d="M0 0 V-58 A58 58 0 0 1 41 41 Z" fill="#fff" fill-opacity=".5"/></g>
    <!-- ızgara -->
    <path d="M690 1000 h100 M690 1025 h100 M690 1050 h100 M690 1075 h100 M690 1100 h100 M690 1000 v100 M715 1000 v100 M740 1000 v100 M765 1000 v100 M790 1000 v100"/>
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
