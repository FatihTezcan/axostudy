// Axi çizimi. Desen renkleri tasarim/ taslaklarından; çizim tarzı örnek görsele göre yenilendi (tasarim/ taslakları hâlâ eski çizimi kullanıyor).
window.AXI_PATTERNS = {"pembe": {"Base": "#FFB3C7", "Shade": "#EE8AA9", "Hi": "#FFE0EA", "Gill": "#FF4F86", "GillD": "#D8336C", "Eye": "#2A1630", "Line": "#5A2440", "Spot": "#E58BA6", "SpotOp": 0, "Mos": "#FFFFFF", "MosOp": 0}, "vahşi": {"Base": "#7D8C5B", "Shade": "#5F6E43", "Hi": "#A6B47F", "Gill": "#5E6E40", "GillD": "#47552F", "Eye": "#15170E", "Line": "#2B3219", "Spot": "#3E4A28", "SpotOp": 1, "Mos": "#FFFFFF", "MosOp": 0}, "altın": {"Base": "#FFD27A", "Shade": "#F0AC48", "Hi": "#FFF1C6", "Gill": "#FF8A3D", "GillD": "#E2662A", "Eye": "#B8324A", "Line": "#8A4B1E", "Spot": "#F0AC48", "SpotOp": 0, "Mos": "#FFFFFF", "MosOp": 0}, "albino": {"Base": "#FFF4EC", "Shade": "#F2D6CC", "Hi": "#FFFFFF", "Gill": "#FF7FA0", "GillD": "#E85C82", "Eye": "#C2334F", "Line": "#9B5A66", "Spot": "#F2D6CC", "SpotOp": 0, "Mos": "#FFFFFF", "MosOp": 0}, "siyah": {"Base": "#3D3B4C", "Shade": "#2A2836", "Hi": "#605D74", "Gill": "#6E4C80", "GillD": "#523863", "Eye": "#0C0B11", "Line": "#15141C", "Spot": "#2A2836", "SpotOp": 0, "Mos": "#FFFFFF", "MosOp": 0}, "bakır": {"Base": "#E9A37C", "Shade": "#CA7F58", "Hi": "#F9CCB0", "Gill": "#DA613E", "GillD": "#B5472A", "Eye": "#6E2A2A", "Line": "#6E2A2A", "Spot": "#B65D3A", "SpotOp": 1, "Mos": "#FFFFFF", "MosOp": 0}, "mozaik": {"Base": "#FFB3C7", "Shade": "#EE8AA9", "Hi": "#FFE0EA", "Gill": "#FF4F86", "GillD": "#D8336C", "Eye": "#2A1630", "Line": "#5A2440", "Spot": "#E58BA6", "SpotOp": 0, "Mos": "#4A475A", "MosOp": 1}, "benekli": {"Base": "#FFE6EE", "Shade": "#F4C2D2", "Hi": "#FFFFFF", "Gill": "#FF6F97", "GillD": "#DE4D78", "Eye": "#2A1630", "Line": "#5A2440", "Spot": "#3D3B4C", "SpotOp": 1, "Mos": "#FFFFFF", "MosOp": 0}, "lavanta": {"Base": "#C8B7F3", "Shade": "#A592DF", "Hi": "#EAE2FF", "Gill": "#8E6CE1", "GillD": "#6F50C5", "Eye": "#24163F", "Line": "#3B2766", "Spot": "#A592DF", "SpotOp": 0, "Mos": "#FFFFFF", "MosOp": 0}, "parlayan": {"Base": "#E4F7B5", "Shade": "#C2E07E", "Hi": "#F7FFE0", "Gill": "#9BF05A", "GillD": "#6CCB35", "Eye": "#1D3A12", "Line": "#3D5C1E", "Spot": "#C2E07E", "SpotOp": 0, "Mos": "#FFFFFF", "MosOp": 0}};
let __axiU = 0;
// Yeni tarz (örnek görsele göre): tombul yuvarlak kafa, kapalı gülen gözler, pembe yanaklar, "w" ağız,
// kalın koyu kontur, yaprak gibi yuvarlak solungaçlar, kısa kollar, kıvrık kuyruk.
// Aksesuarlar (taç, şapka, gözlük, fular) ve kanat/yıldız yerleri eski çizimle aynı noktalarda.
const __lob = (cx, cy, rx, ry, a, f, line, hi) =>
  `<g transform="rotate(${a} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${line}" stroke-width="6"/><ellipse cx="${cx - rx * .18}" cy="${cy - ry * .3}" rx="${rx * .5}" ry="${ry * .3}" fill="${hi}" opacity=".55"/></g>`;
window.axiSVG = function (key, o) {
  o = o || {};
  const p = AXI_PATTERNS[key] || AXI_PATTERNS['pembe'];
  const u = 'x' + (++__axiU), L = p.Line;
  // Koyu desende yüz çizgisi açık renk olsun, yoksa gözler kaybolur
  const F = key === 'siyah' ? '#EDE6FF' : L;
  // Evre: 0 bebek, 1 genç, 2 yetişkin. Kafa her evrede aynı (aksesuarlar yerinde kalsın);
  // solungaç sayısı, gövde, kuyruk ve gözler değişir. Boyut farkını sayfa ayrıca ölçekle verir.
  const ev = o.evre == null ? 2 : o.evre;
  const HEAD = 'M200 62C272 62 316 104 316 156C316 208 268 238 200 238C132 238 84 208 84 156C84 104 128 62 200 62Z';
  const BODY = ev === 0 ? 'M200 214C240 214 262 238 262 264C262 292 236 306 200 306C164 306 138 292 138 264C138 238 160 214 200 214Z'
    : 'M200 206C250 206 276 236 276 268C276 300 244 316 200 316C156 316 124 300 124 268C124 236 150 206 200 206Z';
  const LOB = [
    [[72, 120, 26, 13, 22], [72, 174, 24, 12, -24]],                                              // bebek: iki küçük filiz
    [[66, 100, 36, 17, 32], [52, 146, 38, 18, 2], [66, 190, 34, 16, -30]],                       // genç
    [[64, 90, 42, 18, 40], [46, 130, 44, 19, 12], [46, 172, 42, 18, -12], [64, 210, 36, 16, -38]] // yetişkin: gür taç
  ][ev];
  const gL = LOB.map(([x, y, rx, ry, a]) => __lob(x, y, rx, ry, a, p.Gill, L, p.Hi)).join('');
  const gR = LOB.map(([x, y, rx, ry, a]) => __lob(400 - x, y, rx, ry, -a, p.Gill, L, p.Hi)).join('');
  const TAIL = [
    'M248 262C274 258 298 264 310 250C322 268 300 290 252 298Z',
    'M246 252C300 248 340 272 368 244C390 222 382 190 354 188C330 187 322 214 340 222C350 226 350 236 340 242C314 258 288 284 252 304Z',
    'M238 246C304 238 358 268 394 232C420 206 410 166 374 164C344 163 334 200 358 210C370 215 370 230 356 238C322 260 290 290 250 308Z'
  ][ev];
  const yuzgec = ev === 2 ? `<path d="M262 240C300 214 348 230 378 204L386 218C356 244 304 236 268 256Z" fill="${p.Gill}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>` : '';
  const ayakY = ev === 0 ? 304 : 314, kolR = ev === 0 ? [18, 16] : [22, 20];
  const gozler = ev === 0
    ? `<g class="eyes"><g fill="${p.Eye}" stroke="${F}" stroke-width="${key === 'siyah' ? 3 : 0}"><circle cx="152" cy="152" r="16"/><circle cx="248" cy="152" r="16"/></g><g fill="#fff"><circle cx="146" cy="145" r="6"/><circle cx="242" cy="145" r="6"/><circle cx="158" cy="159" r="2.6"/><circle cx="254" cy="159" r="2.6"/></g></g>`
    : `<g class="eyes" stroke="${F}" stroke-width="7" fill="none" stroke-linecap="round"><path d="M132 158Q152 134 172 158"/><path d="M228 158Q248 134 268 158"/></g>`;
  return `<svg viewBox="0 0 440 340" class="axo${o.glow ? ' glow' : ''}" role="img" aria-label="Axi">
<ellipse cx="214" cy="326" rx="140" ry="10" fill="#06303A" opacity=".2"/>
<defs><clipPath id="h${u}"><path d="${HEAD}"/></clipPath><clipPath id="b${u}"><path d="${BODY}"/></clipPath></defs>
<g opacity="${o.wings ? 1 : 0}" class="wingfx ${o.pop === 'wings' ? 'pa' : ''}">
<g class="flapB"><path d="M262 226C256 176 280 132 326 112C320 132 326 146 340 152C322 162 320 178 328 192C306 198 290 210 280 236Z" fill="#BFE1FA" stroke="#5E9BD0" stroke-width="5" stroke-linejoin="round"/></g>
<g class="flapA"><path d="M276 232C278 170 318 124 384 110C372 132 378 146 394 154C372 160 366 176 376 192C350 196 330 212 292 244Z" fill="#E4F4FF" stroke="#5E9BD0" stroke-width="5" stroke-linejoin="round"/><path d="M290 226C306 186 330 158 366 136" stroke="#5E9BD0" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>
</g>
<g class="tail" style="transform-origin:262px 280px">${yuzgec}<path d="${TAIL}" fill="${p.Base}" stroke="${L}" stroke-width="6" stroke-linejoin="round"/><path d="M290 280C316 274 340 270 356 254" style="display:${ev === 0 ? 'none' : 'inline'}" stroke="${p.Hi}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/></g>
<path d="${BODY}" fill="${p.Base}" stroke="${L}" stroke-width="6"/>
<g clip-path="url(#b${u})"><ellipse cx="200" cy="318" rx="90" ry="34" fill="${p.Shade}" opacity=".7"/><ellipse cx="200" cy="262" rx="40" ry="34" fill="${p.Hi}" opacity=".55"/>
<g fill="${p.Spot}" opacity="${p.SpotOp}"><circle cx="160" cy="250" r="6"/><circle cx="244" cy="258" r="5"/><circle cx="226" cy="292" r="4.5"/></g>
<path d="M200 200L276 210 276 320 220 320Z" fill="${p.Mos}" opacity="${p.MosOp}"/></g>
<g fill="${p.Base}" stroke="${L}" stroke-width="6"><ellipse cx="172" cy="${ayakY}" rx="20" ry="12"/><ellipse cx="228" cy="${ayakY}" rx="20" ry="12"/></g>
<g class="gl">${gL}</g><g class="gr">${gR}</g>
<path d="${HEAD}" fill="${p.Base}"/>
<g clip-path="url(#h${u})"><ellipse cx="200" cy="246" rx="150" ry="44" fill="${p.Shade}" opacity=".75"/><ellipse cx="160" cy="98" rx="56" ry="24" fill="${p.Hi}" opacity=".75" transform="rotate(-14 160 98)"/>
<g fill="${p.Spot}" opacity="${p.SpotOp}"><circle cx="146" cy="104" r="6"/><circle cx="240" cy="94" r="5"/><circle cx="270" cy="124" r="4"/><circle cx="118" cy="130" r="4"/><circle cx="208" cy="82" r="3.5"/><circle cx="288" cy="170" r="4"/></g>
<path d="M200 50L260 54 320 150 320 240 200 240Z" fill="${p.Mos}" opacity="${p.MosOp}"/></g>
<path d="${HEAD}" fill="none" stroke="${L}" stroke-width="6"/>
<g fill="#FF8FA8" opacity=".6"><ellipse cx="128" cy="182" rx="18" ry="10"/><ellipse cx="272" cy="182" rx="18" ry="10"/></g>
${gozler}
${o.eating ? `<ellipse cx="200" cy="186" rx="18" ry="14" fill="${F}"/><ellipse cx="200" cy="193" rx="10" ry="5" fill="#FF8FA8"/>`
  : `<path d="M180 176Q190 190 200 178Q210 190 220 176" stroke="${F}" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`}
<g fill="${p.Base}" stroke="${L}" stroke-width="6"><ellipse cx="148" cy="250" rx="${kolR[0]}" ry="${kolR[1]}"/><ellipse cx="252" cy="250" rx="${kolR[0]}" ry="${kolR[1]}"/></g>
<g opacity="${o.stars ? 1 : 0}" fill="#FFF3A3" stroke="#E2A400" stroke-width="2" stroke-linejoin="round" class="starfx ${o.pop === 'stars' ? 'pa' : ''}">
<path d="M170 96l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z"/><path d="M246 104l4 8 9 1.5-6.5 6 1.5 9-8-4.2-8 4.2 1.5-9-6.5-6 9-1.5Z"/><path d="M236 270l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z"/><path d="M170 282l3.5 7 7.5 1.2-5.5 5 1.3 7.5-6.8-3.5-6.8 3.5 1.3-7.5-5.5-5 7.5-1.2Z"/><path d="M380 300l3 6 6.5 1-4.7 4.4 1.1 6.4-5.9-3-5.9 3 1.1-6.4-4.7-4.4 6.5-1Z"/><path d="M40 270l3 6 6.5 1-4.7 4.4 1.1 6.4-5.9-3-5.9 3 1.1-6.4-4.7-4.4 6.5-1Z"/>
</g>
${o.acc || ''}</svg>`;
};
