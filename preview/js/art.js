'use strict';
/* 심연의 등불 — 절차적 SVG 아트 (적, 주인공, 배경) */
var ART = (function () {
  let n = 0;
  const g = (id, a, b) => `<radialGradient id="${id}" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const lg = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const eye = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="${c}" opacity=".25" filter="url(#blur)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .35}" fill="#fff" opacity=".9"/>`;
  const shadow = (w) => `<ellipse cx="100" cy="188" rx="${w}" ry="9" fill="#000" opacity=".45"/>`;
  const K = {
    slime: (a, b, e, u) => `${shadow(60)}<path d="M40 180 Q30 120 70 95 Q100 70 130 95 Q172 120 160 180 Z" fill="url(#${u}m)" stroke="${b}" stroke-width="3"/><path d="M62 112 Q80 96 98 100" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35" fill="none"/>${eye(82, 140, 8, e || '#fff')}${eye(122, 140, 8, e || '#fff')}<path d="M88 160 Q102 170 116 160" stroke="${b}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    beast: (a, b, e, u) => `${shadow(70)}<path d="M30 160 Q35 110 80 105 L130 100 Q150 70 160 60 L168 82 L178 70 L182 100 Q190 125 170 140 L160 180 L145 180 L142 150 L90 152 L82 182 L66 182 L64 150 Q40 150 30 160 Z" fill="url(#${u}m)" stroke="${b}" stroke-width="3"/><path d="M30 160 Q12 140 20 118" stroke="${a}" stroke-width="10" stroke-linecap="round" fill="none"/>${eye(166, 98, 5, e || '#ff8a3c')}<path d="M176 118 L184 124 L174 126" fill="#fff"/>`,
    shroom: (a, b, e, u) => `${shadow(50)}<rect x="80" y="110" width="40" height="72" rx="16" fill="#e9dcc8" stroke="${b}" stroke-width="3"/><path d="M30 120 Q30 50 100 45 Q170 50 170 120 Z" fill="url(#${u}m)" stroke="${b}" stroke-width="3"/><circle cx="70" cy="85" r="10" fill="#fff" opacity=".6"/><circle cx="120" cy="72" r="7" fill="#fff" opacity=".6"/><circle cx="140" cy="100" r="8" fill="#fff" opacity=".6"/>${eye(90, 140, 5, e || '#3a1a40')}${eye(110, 140, 5, e || '#3a1a40')}`,
    wisp: (a, b, e, u) => `<g class="flick"><path d="M100 30 Q140 80 135 125 Q130 175 100 178 Q70 175 65 125 Q60 80 100 30 Z" fill="url(#${u}m)" opacity=".92"/><path d="M100 70 Q122 105 118 135 Q112 160 100 160 Q88 160 82 135 Q78 105 100 70 Z" fill="#fff" opacity=".35"/></g>${eye(88, 125, 6, e || '#123')}${eye(113, 125, 6, e || '#123')}`,
    golem: (a, b, e, u) => `${shadow(70)}<rect x="50" y="60" width="100" height="90" rx="14" fill="url(#${u}m)" stroke="${b}" stroke-width="4"/><rect x="18" y="70" width="34" height="80" rx="12" fill="${a}" stroke="${b}" stroke-width="4"/><rect x="148" y="70" width="34" height="80" rx="12" fill="${a}" stroke="${b}" stroke-width="4"/><rect x="60" y="145" width="30" height="38" rx="8" fill="${b}"/><rect x="110" y="145" width="30" height="38" rx="8" fill="${b}"/><rect x="72" y="28" width="56" height="42" rx="10" fill="${a}" stroke="${b}" stroke-width="4"/>${eye(88, 48, 5, e || '#c8ff7a')}${eye(112, 48, 5, e || '#c8ff7a')}<path d="M60 90 Q80 100 70 120 M130 80 Q120 110 140 125" stroke="${b}" stroke-width="3" fill="none" opacity=".6"/>`,
    moth: (a, b, e, u) => `<g class="flap"><path d="M100 100 Q40 30 20 70 Q10 110 95 115 Z" fill="url(#${u}m)" stroke="${b}" stroke-width="3"/><path d="M100 100 Q160 30 180 70 Q190 110 105 115 Z" fill="url(#${u}m)" stroke="${b}" stroke-width="3"/><path d="M98 112 Q60 150 50 140 Q50 120 96 112 Z M102 112 Q140 150 150 140 Q150 120 104 112 Z" fill="${a}" opacity=".8"/><circle cx="55" cy="75" r="10" fill="${b}" opacity=".5"/><circle cx="145" cy="75" r="10" fill="${b}" opacity=".5"/></g><ellipse cx="100" cy="115" rx="10" ry="30" fill="${b}"/>${eye(95, 92, 4, e || '#fff')}${eye(105, 92, 4, e || '#fff')}`,
    knight: (a, b, e, u) => `${shadow(60)}<path d="M60 80 L140 80 L150 150 L130 182 L70 182 L50 150 Z" fill="url(#${u}m)" stroke="${b}" stroke-width="4"/><path d="M70 30 Q100 15 130 30 L134 82 L66 82 Z" fill="${a}" stroke="${b}" stroke-width="4"/><rect x="74" y="50" width="52" height="8" rx="3" fill="${b}"/><circle cx="90" cy="54" r="4" fill="${e || '#ff8a3c'}"/><circle cx="110" cy="54" r="4" fill="${e || '#ff8a3c'}"/><path d="M150 40 L158 40 L160 160 L148 160 Z" fill="#cfd6e2" stroke="${b}" stroke-width="3"/><rect x="138" y="150" width="32" height="8" rx="3" fill="${b}"/><path d="M30 95 Q30 150 58 160 Q70 130 66 95 Z" fill="${b}" stroke="${a}" stroke-width="3"/>`,
    eye: (a, b, e, u) => `<g class="bob">${[0, 1, 2, 3, 4].map(i => `<path d="M${70 + i * 15} 150 Q${60 + i * 18} 175 ${75 + i * 12} 190" stroke="${b}" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}<circle cx="100" cy="100" r="58" fill="url(#${u}m)" stroke="${b}" stroke-width="4"/><circle cx="100" cy="100" r="30" fill="${e || '#ff3b3b'}"/><circle cx="100" cy="100" r="14" fill="#000"/><circle cx="90" cy="90" r="6" fill="#fff" opacity=".9"/>${[0, 1, 2, 3].map(i => `<path d="M${55 + i * 10} ${70 + i * 12} q8 -2 14 4" stroke="#a33" stroke-width="2" fill="none" opacity=".6"/>`).join('')}</g>`,
    stag: (a, b, e, u) => `${shadow(80)}<path d="M40 175 L50 120 Q60 95 100 95 L140 95 Q160 95 165 120 L170 175 L155 175 L148 135 L60 138 L55 175 Z" fill="url(#${u}m)" stroke="${b}" stroke-width="4"/><path d="M120 100 L130 55 Q135 40 150 38 L158 60 Q150 85 140 100 Z" fill="${a}" stroke="${b}" stroke-width="4"/><path d="M135 48 L110 10 M118 22 L100 18 M140 44 L150 8 M146 22 L165 15 M152 40 L185 25 M170 30 L182 45" stroke="#d8ccb0" stroke-width="6" stroke-linecap="round"/>${eye(150, 58, 5, e || '#7affd6')}<path d="M70 110 L74 150 M90 108 L92 150 M110 108 L108 148" stroke="${b}" stroke-width="3" opacity=".7"/>`,
    spider: (a, b, e, u) => `${shadow(80)}${[-1, 1].map(s => [0, 1, 2, 3].map(i => `<path d="M100 120 Q${100 + s * (50 + i * 10)} ${70 + i * 15} ${100 + s * (75 + i * 12)} ${150 + i * 10}" stroke="${b}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')).join('')}<ellipse cx="100" cy="95" rx="48" ry="44" fill="url(#${u}m)" stroke="${b}" stroke-width="4"/><ellipse cx="100" cy="140" rx="30" ry="24" fill="${a}" stroke="${b}" stroke-width="4"/><path d="M80 80 L100 110 L120 80" stroke="${e || '#ff6a2b'}" stroke-width="4" fill="none" opacity=".7"/>${eye(88, 135, 5, e || '#ff6a2b')}${eye(112, 135, 5, e || '#ff6a2b')}${eye(95, 148, 3, e || '#ff6a2b')}${eye(105, 148, 3, e || '#ff6a2b')}`,
    crab: (a, b, e, u) => `${shadow(70)}${[-1, 1].map(s => [0, 1, 2].map(i => `<path d="M${100 + s * 30} 140 L${100 + s * (60 + i * 12)} ${160 + i * 6} L${100 + s * (70 + i * 14)} 185" stroke="${b}" stroke-width="6" fill="none"/>`).join('')).join('')}<ellipse cx="100" cy="130" rx="62" ry="38" fill="url(#${u}m)" stroke="${b}" stroke-width="4"/><path d="M40 110 Q20 80 35 60 Q55 55 60 75 L48 80 Z M160 110 Q180 80 165 60 Q145 55 140 75 L152 80 Z" fill="${a}" stroke="${b}" stroke-width="4"/><path d="M88 96 L84 75 M112 96 L116 75" stroke="${b}" stroke-width="4"/>${eye(84, 72, 6, e || '#111')}${eye(116, 72, 6, e || '#111')}`,
    wraith: (a, b, e, u) => `<g class="bob"><path d="M100 25 Q150 30 155 90 L160 175 Q145 160 135 178 Q120 160 108 182 Q95 160 82 180 Q72 160 60 178 Q50 160 42 175 L45 90 Q50 30 100 25 Z" fill="url(#${u}m)" stroke="${b}" stroke-width="3"/><path d="M70 60 Q100 45 130 60 L128 105 Q100 118 72 105 Z" fill="${b}"/>${eye(88, 82, 6, e || '#e1f6ff')}${eye(112, 82, 6, e || '#e1f6ff')}<path d="M40 110 Q20 130 30 150 M160 110 Q180 130 170 150" stroke="${a}" stroke-width="8" fill="none" stroke-linecap="round"/></g>`,
    robot: (a, b, e, u) => `${shadow(60)}<rect x="55" y="70" width="90" height="80" rx="10" fill="url(#${u}m)" stroke="${b}" stroke-width="4"/><rect x="70" y="30" width="60" height="42" rx="8" fill="${a}" stroke="${b}" stroke-width="4"/><rect x="78" y="42" width="44" height="14" rx="4" fill="#111"/><rect x="82" y="45" width="36" height="8" rx="3" fill="${e || '#ffcf5b'}"/><path d="M100 30 L100 14" stroke="${b}" stroke-width="4"/><circle cx="100" cy="12" r="5" fill="${e || '#ffcf5b'}"/><circle cx="85" cy="100" r="9" fill="${b}"/><circle cx="115" cy="100" r="9" fill="${b}"/><rect x="25" y="78" width="30" height="16" rx="6" fill="${a}" stroke="${b}" stroke-width="3"/><rect x="145" y="78" width="30" height="16" rx="6" fill="${a}" stroke="${b}" stroke-width="3"/><rect x="65" y="150" width="24" height="32" rx="5" fill="${b}"/><rect x="111" y="150" width="24" height="32" rx="5" fill="${b}"/>`,
    worm: (a, b, e, u) => `${shadow(70)}${[0, 1, 2, 3, 4].map(i => `<ellipse cx="${40 + i * 26}" cy="${165 - Math.sin(i * .9) * 18 - i * 14}" rx="${30 - i * 2}" ry="${26 - i * 2}" fill="url(#${u}m)" stroke="${b}" stroke-width="3"/>`).join('')}<circle cx="150" cy="80" r="30" fill="${a}" stroke="${b}" stroke-width="4"/><circle cx="160" cy="84" r="16" fill="#1a0a10"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${160 + Math.cos(i) * 16} ${84 + Math.sin(i) * 16} l${Math.cos(i) * -6} ${Math.sin(i) * -6}" stroke="#fff" stroke-width="3"/>`).join('')}${eye(140, 64, 4, e || '#ffe27a')}`,
    jelly: (a, b, e, u) => `<g class="bob"><path d="M40 100 Q40 40 100 40 Q160 40 160 100 Q150 110 140 100 Q130 112 120 100 Q110 112 100 100 Q90 112 80 100 Q70 112 60 100 Q50 110 40 100 Z" fill="url(#${u}m)" opacity=".9" stroke="${b}" stroke-width="3"/>${[0, 1, 2, 3, 4, 5].map(i => `<path class="tent" d="M${55 + i * 18} 104 Q${45 + i * 18} 140 ${58 + i * 18} 160 T${52 + i * 18} 192" stroke="${a}" stroke-width="4" fill="none" opacity=".7"/>`).join('')}<path d="M65 62 Q85 50 100 52" stroke="#fff" stroke-width="6" opacity=".4" fill="none" stroke-linecap="round"/>${eye(85, 80, 5, e || '#fff')}${eye(115, 80, 5, e || '#fff')}</g>`,
    king: (a, b, e, u) => `${shadow(75)}<path d="M45 182 L55 90 Q100 70 145 90 L155 182 Z" fill="url(#${u}m)" stroke="${b}" stroke-width="4"/><circle cx="100" cy="68" r="32" fill="${a}" stroke="${b}" stroke-width="4"/><path d="M66 45 L72 15 L86 35 L100 8 L114 35 L128 15 L134 45 Z" fill="#d6b45b" stroke="#6b5520" stroke-width="3"/><circle cx="100" cy="25" r="5" fill="${e || '#aaffee'}"/>${eye(88, 70, 6, e || '#aaffee')}${eye(112, 70, 6, e || '#aaffee')}<path d="M85 90 Q100 100 115 90 L110 130 Q100 140 90 130 Z" fill="${b}" opacity=".6"/><path d="M160 30 L165 30 L168 182 L158 182 Z" fill="#b6c4c4"/><path d="M150 30 L163 6 L176 30 M163 6 L163 30" stroke="#b6c4c4" stroke-width="5" fill="none"/>`,
    serpent: (a, b, e, u) => `${shadow(80)}<path d="M20 180 Q40 130 80 150 Q130 175 140 130 Q150 90 120 70 Q100 55 110 35 Q125 15 155 25 Q185 40 175 70 Q170 85 150 80" stroke="url(#${u}m)" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M20 180 Q40 130 80 150 Q130 175 140 130 Q150 90 120 70" stroke="${b}" stroke-width="3" fill="none" stroke-dasharray="6 10" opacity=".5"/><path d="M155 25 Q190 20 195 45 Q170 50 165 40" fill="${a}" stroke="${b}" stroke-width="3"/>${eye(160, 38, 6, e || '#ffe27a')}<path d="M110 30 L95 10 L118 22 M125 20 L120 0 L135 16" fill="${a}" stroke="${b}" stroke-width="2"/>`,
    crystal: (a, b, e, u) => `${shadow(60)}<g class="bob"><path d="M100 15 L145 80 L120 170 L80 170 L55 80 Z" fill="url(#${u}m)" stroke="${b}" stroke-width="4"/><path d="M100 15 L100 170 M55 80 L145 80" stroke="#fff" stroke-width="2" opacity=".5"/><path d="M40 60 L55 40 L65 70 Z M160 60 L145 40 L135 70 Z M30 120 L48 105 L50 135 Z M170 120 L152 105 L150 135 Z" fill="${a}" stroke="${b}" stroke-width="3"/>${eye(100, 95, 9, e || '#fff')}</g>`,
    maw: (a, b, e, u) => `${shadow(85)}<path d="M20 120 Q20 40 100 35 Q180 40 180 120 Q180 180 100 185 Q20 180 20 120 Z" fill="url(#${u}m)" stroke="${b}" stroke-width="4"/><path d="M40 120 Q100 80 160 120 Q100 175 40 120 Z" fill="#0a0205"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${50 + i * 16} ${112 - Math.sin(i / 6 * Math.PI) * 18} l6 16 l6 -16" fill="#f2e8d0"/><path d="M${50 + i * 16} ${130 + Math.sin(i / 6 * Math.PI) * 18} l6 -14 l6 14" fill="#f2e8d0"/>`).join('')}${eye(70, 70, 8, e || '#ffcf5b')}${eye(130, 70, 8, e || '#ffcf5b')}${eye(100, 55, 6, e || '#ffcf5b')}`,
    heart: (a, b, e, u) => `<g class="pulse">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M100 100 Q${100 + Math.cos(i) * 80} ${100 + Math.sin(i) * 80} ${100 + Math.cos(i + .5) * 98} ${100 + Math.sin(i + .5) * 92}" stroke="${b}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}<path d="M100 170 Q30 120 35 75 Q40 35 75 38 Q95 40 100 62 Q105 40 125 38 Q160 35 165 75 Q170 120 100 170 Z" fill="url(#${u}m)" stroke="${b}" stroke-width="4"/><path d="M70 60 Q85 55 92 70 M120 50 L118 80 M80 110 Q100 120 125 100" stroke="${b}" stroke-width="4" fill="none" opacity=".7"/>${eye(100, 100, 10, e || '#ffe27a')}</g>`,
    god: (a, b, e, u) => `<g class="bob"><circle cx="100" cy="80" r="70" fill="none" stroke="${e || '#ffcf5b'}" stroke-width="3" opacity=".6"/><circle cx="100" cy="80" r="56" fill="none" stroke="${e || '#ffcf5b'}" stroke-width="1.5" opacity=".5" stroke-dasharray="4 6"/>${[-1, 1].map(s => `<path d="M100 95 Q${100 + s * 60} 60 ${100 + s * 95} 90 Q${100 + s * 70} 100 ${100 + s * 90} 125 Q${100 + s * 60} 120 ${100 + s * 70} 150 Q${100 + s * 40} 130 100 120 Z" fill="${a}" opacity=".85" stroke="${b}" stroke-width="2"/>`).join('')}<path d="M80 60 Q100 40 120 60 L128 185 L72 185 Z" fill="url(#${u}m)" stroke="${b}" stroke-width="3"/><ellipse cx="100" cy="62" rx="22" ry="26" fill="${a}" stroke="${b}" stroke-width="3"/>${eye(100, 62, 9, e || '#ffcf5b')}${eye(86, 50, 4, e || '#ffcf5b')}${eye(114, 50, 4, e || '#ffcf5b')}</g>`,
  };
  // ───── 적 그림 파이프라인 ─────
  // 재질별 질감·광택 (FOE_K[k].mat 또는 art.mat로 고름)
  const MAT = {
    skin: { f: '.06', n: .2, ss: 6, sc: .7, se: 18, gr: .35 },
    slime: { f: '.035', n: .12, ss: 7, sc: 1.5, se: 34, gr: .15 },
    fur: { f: '.09 .03', n: .3, ss: 5, sc: .3, se: 10, gr: .5 },
    stone: { f: '.09', n: .45, ss: 6, sc: .35, se: 12, gr: .6 },
    metal: { f: '.12', n: .04, ss: 5, sc: 1, se: 30, gr: .22 },
    chitin: { f: '.05', n: .16, ss: 7, sc: 1.3, se: 32, gr: .28 },
    bark: { f: '.05 .02', n: .32, ss: 6, sc: .3, se: 12, gr: .55 },
    ghost: { f: '.022', n: .12, ss: 4, sc: .6, se: 14, gr: .12 },
    crystal: { f: '.03', n: .05, ss: 8, sc: 2, se: 50, gr: .1 },
    flesh: { f: '.07', n: .24, ss: 6, sc: 1.1, se: 26, gr: .35 },
  };
  // 입체감: 높이맵(흐린 실루엣+잡음)에 점광원 확산광(위→아래 감쇠 = 앰비언트 오클루전),
  // 반사광, 결 질감, 뒤쪽 림라이트, 먹선 외곽을 한 필터로 입힙니다.
  const VOL = (u, hi) => `<filter id="${u}v" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="5" result="h"/>
<feDiffuseLighting in="h" surfaceScale="6" diffuseConstant="1.15" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="38"/></feDiffuseLighting>
<feComposite in="d" in2="SourceAlpha" operator="in" result="dd"/>
<feBlend in="SourceGraphic" in2="dd" mode="multiply" result="sh"/>
<feSpecularLighting in="h" surfaceScale="6" specularConstant=".75" specularExponent="22" lighting-color="${hi}" result="s"><fePointLight x="40" y="10" z="120"/></feSpecularLighting>
<feComposite in="s" in2="SourceAlpha" operator="in" result="ss"/>
<feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="3" seed="7" result="n"/>
<feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 -.12" result="nn"/>
<feComposite in="nn" in2="SourceAlpha" operator="in" result="tex"/>
<feMerge result="m"><feMergeNode in="sh"/><feMergeNode in="tex"/></feMerge>
<feComposite in="ss" in2="m" operator="arithmetic" k1="0" k2=".85" k3="1" k4="0"/>
</filter>`;
  const FVOL = (u, hi, rim, ink, m, seed) => `<filter id="${u}v" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="4" result="h"/>
<feTurbulence type="fractalNoise" baseFrequency="${m.f}" numOctaves="2" seed="${seed}" result="n"/>
<feComposite in="n" in2="h" operator="arithmetic" k2="${m.n}" k3=".72" result="hb"/>
<feDiffuseLighting in="hb" surfaceScale="${m.ss}" diffuseConstant="1.3" lighting-color="#fff" result="d"><fePointLight x="60" y="-40" z="118"/></feDiffuseLighting>
<feComposite in="d" in2="SourceAlpha" operator="in" result="dd"/>
<feBlend in="SourceGraphic" in2="dd" mode="multiply" result="sh"/>
<feComposite in="sh" in2="SourceAlpha" operator="in" result="shm"/>
<feSpecularLighting in="hb" surfaceScale="${m.ss}" specularConstant="${m.sc}" specularExponent="${m.se}" lighting-color="${hi}" result="s"><feDistantLight azimuth="230" elevation="48"/></feSpecularLighting>
<feComposite in="s" in2="SourceGraphic" operator="arithmetic" k1="1.3" k2=".28" result="sx"/>
<feComposite in="sx" in2="SourceAlpha" operator="in" result="ss"/>
<feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${m.gr} 0 0 0 ${(-m.gr * .42).toFixed(2)}" result="nn"/>
<feComposite in="nn" in2="SourceAlpha" operator="in" result="tex"/>
<feOffset in="SourceAlpha" dx="-3.5" dy="3" result="o"/>
<feComposite in="SourceAlpha" in2="o" operator="out" result="r0"/>
<feGaussianBlur in="r0" stdDeviation="1.1" result="r1"/>
<feFlood flood-color="${rim}" flood-opacity=".9"/>
<feComposite in2="r1" operator="in" result="r2"/>
<feComposite in="r2" in2="SourceAlpha" operator="in" result="rim"/>
<feMorphology in="SourceAlpha" operator="dilate" radius="1.3" result="dl"/>
<feFlood flood-color="${ink}"/>
<feComposite in2="dl" operator="in" result="ink"/>
<feMerge result="mg"><feMergeNode in="ink"/><feMergeNode in="shm"/><feMergeNode in="tex"/></feMerge>
<feComposite in="ss" in2="mg" operator="arithmetic" k2="1" k3="1" result="m2"/>
<feComposite in="rim" in2="m2" operator="arithmetic" k2=".7" k3="1"/>
</filter>`;
  // 공용 결 무늬 (A2 등 다른 적 그림도 url(#${u}P..)로 사용): sc 비늘, fu 털, hx 육각판, cr 돌 균열,
  // sp 반점, pl 금속판·리벳, ve 핏줄, ri 갑각 마디, gr 나뭇결
  const PATS = (u, ink, li) => {
    const P = (id, w, h, body) => `<pattern id="${u}P${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern>`;
    return P('sc', 12, 10, `<path d="M0 10A6 6 0 0 1 12 10M-6 5A6 6 0 0 1 6 5M6 5A6 6 0 0 1 18 5" fill="none" stroke="${ink}" stroke-width="1.2" opacity=".75"/><path d="M3 8.6A3.6 3.6 0 0 1 9 8.6M-3 3.6A3.6 3.6 0 0 1 3 3.6M9 3.6A3.6 3.6 0 0 1 15 3.6" fill="none" stroke="${li}" stroke-width=".9" opacity=".4"/>`)
      + P('fu', 16, 20, `<path d="M2 20q2-8-1-16M7 18q3-9 0-17M12 20q2-7-2-15M15 12q1-5-2-10" fill="none" stroke="${ink}" stroke-width="1.3" opacity=".7"/><path d="M4 17q2-7 0-13M10 19q2-8-1-14" fill="none" stroke="${li}" stroke-width=".8" opacity=".38"/>`)
      + P('hx', 13.86, 24, `<path d="M6.93 0L13.86 4V12L6.93 16L0 12V4ZM6.93 16V24" fill="none" stroke="${ink}" stroke-width="1.2" opacity=".7"/><path d="M6.93 2L12 5" stroke="${li}" stroke-width=".9" opacity=".4"/>`)
      + P('cr', 40, 40, `<path d="M0 12L10 14L16 8L26 10L34 4L40 6M10 14L12 26L4 32L0 30M12 26L24 28L28 40M24 28L30 20L26 10M30 20L40 22M28 0L26 10" fill="none" stroke="${ink}" stroke-width="1.4" opacity=".75"/><path d="M0 13.5L10 15.5L16 9.5M12 27.5L24 29.5" fill="none" stroke="${li}" stroke-width=".8" opacity=".35"/>`)
      + P('sp', 26, 26, `<circle cx="6" cy="6" r="3" fill="${ink}" opacity=".5"/><circle cx="18" cy="14" r="2" fill="${ink}" opacity=".45"/><circle cx="9" cy="20" r="1.4" fill="${ink}" opacity=".5"/><circle cx="22" cy="3" r="1.1" fill="${ink}" opacity=".4"/><circle cx="5.2" cy="5.2" r="1" fill="${li}" opacity=".5"/><circle cx="17.4" cy="13.4" r=".7" fill="${li}" opacity=".5"/>`)
      + P('pl', 30, 22, `<path d="M0 21.5H30M0 11H30M15 0V11M7 11V22M23 11V22" fill="none" stroke="${ink}" stroke-width="1.3" opacity=".7"/><path d="M0 12.2H30M0 .9H30" stroke="${li}" stroke-width=".8" opacity=".35"/><circle cx="3" cy="3" r="1.2" fill="${ink}" opacity=".7"/><circle cx="27" cy="3" r="1.2" fill="${ink}" opacity=".7"/><circle cx="11" cy="15" r="1.2" fill="${ink}" opacity=".7"/>`)
      + P('ve', 60, 60, `<path d="M0 30C10 26 14 34 24 30S38 18 46 22S56 34 60 30M24 30C26 40 20 46 24 60M46 22C48 12 42 6 46 0M10 28C8 20 12 14 8 8" fill="none" stroke="${ink}" stroke-width="1.5" opacity=".55"/>`)
      + P('ri', 40, 12, `<path d="M0 10Q20 3 40 10" fill="none" stroke="${ink}" stroke-width="1.6" opacity=".7"/><path d="M0 8.4Q20 1.4 40 8.4" fill="none" stroke="${li}" stroke-width=".9" opacity=".4"/>`)
      + P('gr', 24, 40, `<path d="M3 0C6 10 0 20 3 40M11 0C9 14 14 26 11 40M19 0C22 12 16 28 19 40" fill="none" stroke="${ink}" stroke-width="1.3" opacity=".65"/><path d="M14 0C12 14 17 26 14 40" fill="none" stroke="${li}" stroke-width=".8" opacity=".3"/>`);
  };
  const SHADOW_RE = /<ellipse cx="100" cy="1[89]\d" rx="([\d.]+)" ry="([\d.]+)" fill="#000"[^>]*\/>/;
  const DEF_MAT = { slime: 'slime', beast: 'fur', shroom: 'skin', wisp: 'ghost', golem: 'stone', moth: 'chitin', knight: 'metal', eye: 'flesh', stag: 'bark', spider: 'chitin', crab: 'chitin', wraith: 'ghost', robot: 'metal', worm: 'flesh', jelly: 'slime', king: 'skin', serpent: 'skin', crystal: 'crystal', maw: 'flesh', heart: 'flesh', god: 'skin' };
  function enemy(art) {
    const u = 'g' + (n++);
    const s = art.s || 1;
    const fn = (typeof FOE_K !== 'undefined' && FOE_K[art.k]) || null;
    const glow = art.e || '#ffffff';
    const li = lighten(art.a), dk = darken(art.b), bone = art.l || '#efe2c4';
    const ink = darken(dk), rim = art.e ? mix(art.e, li, .45) : lighten(li);
    let body, gl = '';
    if (fn) { const out = fn(u, art.a, art.b, art.e); const k = out.indexOf('<!--G-->'); body = k < 0 ? out : out.slice(0, k); gl = k < 0 ? '' : out.slice(k + 8); }
    else body = (K[art.k] || K.slime)(art.a, art.b, art.e, u);
    // 바닥 그림자는 필터 밖에서 부드러운 그라데이션으로
    let sh = '';
    const sm = body.match(SHADOW_RE);
    if (sm) { body = body.replace(SHADOW_RE, ''); sh = `<ellipse cx="100" cy="186" rx="${+sm[1] * 1.12}" ry="${+sm[2] * 1.5}" fill="url(#${u}s)"/>`; }
    const m = MAT[art.mat || (fn && fn.mat) || DEF_MAT[art.k]] || MAT.skin;
    let seed = 0; for (const ch of art.k + art.a) seed = (seed * 31 + ch.charCodeAt(0)) % 97;
    return `<svg viewBox="0 0 200 200" class="spr k-${art.k}" style="--s:${s}"><defs><radialGradient id="${u}m" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="${li}"/><stop offset=".55" stop-color="${art.a}"/><stop offset="1" stop-color="${art.b}"/></radialGradient><radialGradient id="${u}M" cx="34%" cy="24%" r="88%"><stop offset="0" stop-color="${li}"/><stop offset=".42" stop-color="${art.a}"/><stop offset=".85" stop-color="${art.b}"/><stop offset="1" stop-color="${dk}"/></radialGradient><linearGradient id="${u}D" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(art.a, art.b, .55)}"/><stop offset="1" stop-color="${dk}"/></linearGradient><linearGradient id="${u}L" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".45" stop-color="${bone}"/><stop offset="1" stop-color="${darken(bone)}"/></linearGradient><linearGradient id="${u}E" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${glow}"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></linearGradient><radialGradient id="${u}s"><stop offset="0" stop-color="#000" stop-opacity=".72"/><stop offset=".6" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>${PATS(u, ink, lighten(li))}${FVOL(u, lighten(li), rim, ink, m, seed)}<filter id="blur"><feGaussianBlur stdDeviation="3"/></filter><filter id="fblur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter><radialGradient id="${u}a" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${glow}" stop-opacity=".3"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs><ellipse cx="100" cy="112" rx="96" ry="86" fill="url(#${u}a)" class="aura"/>${sh}<g class="bdy"><g filter="url(#${u}v)">${body}</g><g class="glw">${gl}</g></g></svg>`;
  }
  function mix(a, b, t) {
    const p = h => { const c = parseInt(h.slice(1), 16); return [(c >> 16) & 255, (c >> 8) & 255, c & 255]; };
    const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v * (1 - t) + y[i] * t).toString(16).padStart(2, '0')).join('');
  }
  function darken(hex) {
    const c = parseInt(hex.slice(1), 16); const r = ((c >> 16) & 255) * .45 | 0, gg = ((c >> 8) & 255) * .45 | 0, b = (c & 255) * .45 | 0;
    return '#' + ((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1);
  }
  function lighten(hex) {
    const c = parseInt(hex.slice(1), 16); let r = (c >> 16) & 255, gg = (c >> 8) & 255, b = c & 255;
    r = Math.min(255, r + 70); gg = Math.min(255, gg + 70); b = Math.min(255, b + 70);
    return '#' + ((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1);
  }
  // 주인공 초상
  function hero(cls) {
    const u = 'h' + (n++);
    if (typeof HERO_K !== 'undefined' && HERO_K[cls]) {
      const pal = { w: ['#ffe2c4', '#d89068', '#a83a2a', '#3a1010', '#e8c070'], s: ['#e8dcf0', '#9a88b8', '#3a2c5a', '#0c0818', '#c8c0e0'], f: ['#f4f8ff', '#a8b8d8', '#4a8ac0', '#0c2238', '#dff2ff'], m: ['#ffdcc0', '#c08a62', '#8a5a34', '#2a1608', '#f0c070'], b: ['#f2e2e4', '#a88a96', '#7a1428', '#16040a', '#e0b0c0'] }[cls];
      const out = HERO_K[cls](u), k = out.indexOf('<!--G-->');
      return `<svg viewBox="22 14 156 156" class="hero"><defs>${g(u + 'f', pal[0], pal[1])}${lg(u + 'c', pal[2], pal[3])}<linearGradient id="${u}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".5" stop-color="${pal[4]}"/><stop offset="1" stop-color="#5a4a30"/></linearGradient>${g(u + 'g', '#fff6c0', '#c08a2a')}${VOL(u, '#fff')}<filter id="fblur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs><g filter="url(#${u}v)">${out.slice(0, k)}</g>${out.slice(k + 8)}</svg>`;
    }
    if (cls === 'w') return `<svg viewBox="0 0 200 200"><defs>${g(u + 'f', '#ffe6b8', '#c98a4b')}${lg(u + 'c', '#8a3a2a', '#3a1410')}<radialGradient id="${u}l" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6c8"/><stop offset=".4" stop-color="#ffb547"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/></radialGradient></defs><circle cx="150" cy="120" r="55" fill="url(#${u}l)" class="glow"/><path d="M40 200 Q45 120 100 115 Q155 120 160 200 Z" fill="url(#${u}c)"/><path d="M55 110 Q50 40 100 32 Q150 40 145 110 Q140 70 100 66 Q60 70 55 110 Z" fill="#5a2a1a"/><ellipse cx="100" cy="92" rx="32" ry="38" fill="url(#${u}f)"/><path d="M68 80 Q70 50 100 48 Q132 50 134 80 Q120 62 100 64 Q80 62 68 80 Z" fill="#6b3420"/><circle cx="88" cy="96" r="4" fill="#2a1a10"/><circle cx="112" cy="96" r="4" fill="#2a1a10"/><path d="M92 112 Q100 117 108 112" stroke="#8a4a3a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M150 100 L150 160" stroke="#6b5520" stroke-width="5"/><rect x="136" y="105" width="28" height="34" rx="6" fill="#ffcf5b" stroke="#6b5520" stroke-width="4" opacity=".95"/><path d="M150 112 Q156 122 150 130 Q144 122 150 112 Z" fill="#fff"/></svg>`;
    return `<svg viewBox="0 0 200 200"><defs>${g(u + 'f', '#d8d0f0', '#7a6aa8')}${lg(u + 'c', '#3a2a5a', '#120a20')}</defs><path d="M30 200 Q40 110 100 105 Q160 110 170 200 Z" fill="url(#${u}c)"/><path d="M50 120 Q40 30 100 25 Q160 30 150 120 Q140 60 100 58 Q60 60 50 120 Z" fill="#241838"/><ellipse cx="100" cy="92" rx="30" ry="36" fill="url(#${u}f)"/><path d="M70 98 L130 98 L128 118 Q100 128 72 118 Z" fill="#241838"/><path d="M76 86 L94 90 M124 86 L106 90" stroke="#1a1028" stroke-width="3"/><circle cx="88" cy="92" r="3.5" fill="#c6b8ff"/><circle cx="112" cy="92" r="3.5" fill="#c6b8ff"/><path d="M40 150 L80 120 M160 150 L120 120" stroke="#cfd6e2" stroke-width="5" stroke-linecap="round"/><path d="M38 152 L30 160 M162 152 L170 160" stroke="#a68bff" stroke-width="6" stroke-linecap="round"/></svg>`;
  }
  // 막별 배경 실루엣
  function scene(act) {
    if (typeof SCENES !== 'undefined') return SCENES.scene(act);
    const u = 's' + (n++);
    const a = D.ACTS[act] || D.ACTS[0];
    const top = a.bg[0], bot = a.bg[1];
    let sil = '';
    if (act === 0) sil = Array.from({ length: 9 }, (_, i) => { const x = i * 55 - 20, h = 200 + (i * 37 % 120); return `<path d="M${x} 640 L${x + 25} ${640 - h} L${x + 50} 640 Z" fill="#000" opacity="${.35 + (i % 3) * .15}"/><rect x="${x + 22}" y="${640 - h * .3}" width="6" height="${h * .3}" fill="#000" opacity=".6"/>`; }).join('');
    else if (act === 1) sil = `<path d="M0 640 L0 420 L40 420 L40 380 L70 380 L70 420 L120 420 L120 300 L150 270 L180 300 L180 420 L240 420 L240 350 L270 350 L270 330 L300 330 L300 350 L330 350 L330 420 L420 420 L420 640 Z" fill="#000" opacity=".55"/>` + Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 71) % 420}" cy="${120 + (i * 53) % 400}" r="${2 + i % 4}" fill="#7affe1" opacity=".18"/>`).join('');
    else sil = Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97) % 420}" cy="${(i * 61) % 560}" r="${(i % 3) * .8 + .6}" fill="#fff" opacity="${.2 + (i % 5) * .1}"/>`).join('') + `<ellipse cx="210" cy="660" rx="300" ry="120" fill="#000" opacity=".6"/><circle cx="320" cy="140" r="40" fill="none" stroke="#c9a6ff" stroke-width="1" opacity=".3"/>`;
    return `<svg viewBox="0 0 420 640" preserveAspectRatio="xMidYMid slice"><defs>${lg(u, top, bot)}</defs><rect width="420" height="640" fill="url(#${u})"/>${sil}</svg>`;
  }

  /* ───────── 카드 일러스트 (game-icons.net, CC BY 3.0) ───────── */
  const CLS_FILL = { w: ['#fff8dc', '#ffc85a', '#d0621f'], s: ['#f6f0ff', '#b9a2ff', '#5a3ca8'], f: ['#ffffff', '#a8e6ff', '#2a78b8'], m: ['#fff4dc', '#f0c070', '#8a5420'], b: ['#ffe8ec', '#ff6a86', '#7a0c24'], n: ['#f2fff6', '#a9dcb8', '#3f7552'], x: ['#f0dcf0', '#a07aa8', '#3a1f44'] };
  const CLS_GLOW = { w: '#ffab3d', s: '#9d7bff', f: '#5cc8ff', m: '#ffb84a', b: '#ff2d55', n: '#7fe0a0', x: '#c45cff' };
  const TYPE_BG = { atk: ['#ff6a4a', '#5a1410', '#160606'], skl: ['#4ac8ff', '#0f3a52', '#050f16'], pow: ['#c88aff', '#3a1660', '#0e0618'], curse: ['#b05ad0', '#2a0f36', '#08030c'], status: ['#8a8a9a', '#24222c', '#08080c'] };
  function defs() {
    let h = '';
    for (const c in CLS_FILL) {
      const f = CLS_FILL[c];
      h += `<linearGradient id="ig-${c}" x1="0" y1="0" x2="0" y2="512" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${f[0]}"/><stop offset=".45" stop-color="${f[1]}"/><stop offset="1" stop-color="${f[2]}"/></linearGradient>`;
      h += `<filter id="gl-${c}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="16" result="b"/><feFlood flood-color="${CLS_GLOW[c]}" flood-opacity=".95"/><feComposite in2="b" operator="in" result="g"/><feOffset in="SourceAlpha" dx="0" dy="18" result="o"/><feGaussianBlur in="o" stdDeviation="10" result="ob"/><feFlood flood-color="#000" flood-opacity=".75"/><feComposite in2="ob" operator="in" result="sh"/><feMerge><feMergeNode in="g"/><feMergeNode in="sh"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
      h += `<radialGradient id="cg-${c}" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="${CLS_GLOW[c]}" stop-opacity=".55"/><stop offset="1" stop-color="${CLS_GLOW[c]}" stop-opacity="0"/></radialGradient>`;
    }
    for (const t in TYPE_BG) { const b = TYPE_BG[t]; h += `<radialGradient id="cb-${t}" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="${b[0]}"/><stop offset=".45" stop-color="${b[1]}"/><stop offset="1" stop-color="${b[2]}"/></radialGradient>`; }
    for (const c in EV_PAL) {
      const f = EV_PAL[c];
      h += `<linearGradient id="evg-${c}" x1="0" y1="0" x2="0" y2="512" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${f.f[0]}"/><stop offset=".5" stop-color="${f.f[1]}"/><stop offset="1" stop-color="${f.f[2]}"/></linearGradient>`;
      h += `<filter id="evl-${c}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="14" result="b"/><feFlood flood-color="${f.g}" flood-opacity=".9"/><feComposite in2="b" operator="in" result="g"/><feOffset in="SourceAlpha" dx="0" dy="16" result="o"/><feGaussianBlur in="o" stdDeviation="9" result="ob"/><feFlood flood-color="#000" flood-opacity=".7"/><feComposite in2="ob" operator="in" result="sh"/><feMerge><feMergeNode in="g"/><feMergeNode in="sh"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
      h += `<radialGradient id="evb-${c}" cx="50%" cy="46%" r="72%"><stop offset="0" stop-color="${f.b[0]}"/><stop offset=".5" stop-color="${f.b[1]}"/><stop offset="1" stop-color="${f.b[2]}"/></radialGradient>`;
      h += `<radialGradient id="evh-${c}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${f.g}" stop-opacity=".5"/><stop offset="1" stop-color="${f.g}" stop-opacity="0"/></radialGradient>`;
    }
    h += `<radialGradient id="cvig" cx="50%" cy="45%" r="70%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient>`;
    h += `<linearGradient id="cray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></linearGradient>`;
    h += `<filter id="cnoise" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .5 -.18"/></filter>`;
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${h}</defs></svg>`;
  }
  const RAYS = (() => { let r = ''; for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + .2, a2 = a + .16; r += `<path d="M60 44 L${(60 + Math.cos(a) * 110).toFixed(1)} ${(44 + Math.sin(a) * 110).toFixed(1)} L${(60 + Math.cos(a2) * 110).toFixed(1)} ${(44 + Math.sin(a2) * 110).toFixed(1)} Z"/>`; } return r; })();
  function cardIll(def) {
    const name = (typeof GI_CARD !== 'undefined' && GI_CARD[def.id]) || ({ atk: 'broadsword', skl: 'spiked-shield', pow: 'crystal-ball' })[def.type] || 'skull-crossed-bones';
    const body = (typeof GI !== 'undefined' && GI[name]) || '';
    const c = CLS_FILL[def.cls] ? def.cls : 'n', t = TYPE_BG[def.type] ? def.type : 'status';
    return `<svg class="ill" viewBox="0 0 120 88" preserveAspectRatio="xMidYMid slice"><rect width="120" height="88" fill="url(#cb-${t})"/><rect width="120" height="88" fill="url(#cg-${c})"/><g fill="url(#cray)" opacity=".16">${RAYS}</g><g transform="translate(60 46) scale(.27) translate(-256 -256)" fill="#fff" opacity=".07">${body}</g><rect width="120" height="88" filter="url(#cnoise)" opacity=".35"/><g filter="url(#gl-${c})"><g transform="translate(60 45) scale(.148) translate(-256 -256)" fill="url(#ig-${c})" stroke="#140a06" stroke-opacity=".7" stroke-width="12" paint-order="stroke">${body}</g></g><rect width="120" height="88" fill="url(#cvig)"/></svg>`;
  }
  /* ───────── 사건 그림 (미지 칸) ─────────
     막별 뒷배경(숲 줄기·잠긴 기둥·심연의 별) 위에, 사건마다 다른 그림(game-icons.net, CC BY 3.0)을 색조를 입혀 올립니다. */
  const EV_PAL = {
    gold: { f: ['#fff8dc', '#ffc85a', '#c9641c'], g: '#ffab3d', b: ['#6a4a1c', '#2a1a0c', '#0b0705'] },
    ember: { f: ['#fff0d8', '#ff9a4a', '#b8321a'], g: '#ff6a2a', b: ['#6a2814', '#2a100a', '#0b0504'] },
    green: { f: ['#f4ffe8', '#a9e08a', '#3f7a3a'], g: '#7fe08a', b: ['#28482a', '#122014', '#050a06'] },
    blue: { f: ['#ffffff', '#a8dcff', '#2a6cb8'], g: '#5cb8ff', b: ['#1c3a5c', '#0c1a2c', '#04080e'] },
    teal: { f: ['#f0fffa', '#8ae8d4', '#1f7a72'], g: '#4ae0c8', b: ['#17443f', '#0a201f', '#030a0a'] },
    violet: { f: ['#f8f0ff', '#c4a6ff', '#5a3ca8'], g: '#a07bff', b: ['#3a2460', '#180e2c', '#07040e'] },
    rose: { f: ['#fff0f2', '#ff8aa0', '#8a1c3a'], g: '#ff4a72', b: ['#5a1a2c', '#260a14', '#0b0306'] },
    bone: { f: ['#ffffff', '#d8d2c4', '#6a6456'], g: '#e8dcc0', b: ['#3c3a36', '#1a1917', '#070706'] },
  };
  const evBack = act => {
    let h = '';
    if (act === 0) { // 재가 내리는 숲: 줄기와 재
      for (let i = 0; i < 7; i++) { const x = 8 + i * 37 + (i * 53 % 17), w = 5 + (i * 7 % 6), o = .28 + (i % 3) * .12; h += `<path d="M${x - w} 100 L${x - w * .5} 0 L${x + w * .5} 0 L${x + w} 100 Z" fill="#000" opacity="${o}"/>`; }
      for (let i = 0; i < 16; i++) h += `<circle cx="${(i * 67 + 11) % 240}" cy="${(i * 41 + 7) % 96}" r="${.6 + (i % 3) * .4}" fill="#e8e0d0" opacity="${.18 + (i % 4) * .08}"/>`;
    } else if (act === 1) { // 물에 잠긴 성채: 기둥과 수면
      for (let i = 0; i < 5; i++) { const x = 14 + i * 52; h += `<path d="M${x} 100 L${x} 26 Q${x + 13} 6 ${x + 26} 26 L${x + 26} 100 L${x + 20} 100 L${x + 20} 30 Q${x + 13} 18 ${x + 6} 30 L${x + 6} 100 Z" fill="#000" opacity="${.3 + (i % 2) * .12}"/>`; }
      h += `<rect y="78" width="240" height="22" fill="#061a22" opacity=".55"/>`;
      for (let i = 0; i < 6; i++) h += `<path d="M${10 + i * 40} ${82 + (i % 3) * 5} q10 -3 20 0" stroke="#9ff0e0" stroke-width=".8" fill="none" opacity=".35"/>`;
    } else { // 심연: 별과 고리
      for (let i = 0; i < 26; i++) h += `<circle cx="${(i * 97 + 5) % 240}" cy="${(i * 61 + 9) % 100}" r="${.5 + (i % 3) * .35}" fill="#fff" opacity="${.2 + (i % 5) * .1}"/>`;
      h += `<circle cx="120" cy="50" r="62" fill="none" stroke="#c9a6ff" stroke-width=".7" opacity=".25"/><circle cx="120" cy="50" r="78" fill="none" stroke="#c9a6ff" stroke-width=".4" opacity=".18"/>`;
    }
    return h;
  };
  const EV_RAYS = (() => { let r = ''; for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2 + .3, a2 = a + .13; r += `<path d="M120 50 L${(120 + Math.cos(a) * 170).toFixed(1)} ${(50 + Math.sin(a) * 170).toFixed(1)} L${(120 + Math.cos(a2) * 170).toFixed(1)} ${(50 + Math.sin(a2) * 170).toFixed(1)} Z"/>`; } return r; })();
  function eventIll(ev, act) {
    const body = (typeof GI_EV !== 'undefined' && GI_EV[ev.g]) || (typeof GI !== 'undefined' && GI[ev.g]) || '';
    if (!body) return '';
    const c = EV_PAL[ev.c] ? ev.c : 'gold'; act = Math.max(0, Math.min(2, act | 0));
    return `<svg class="evill" viewBox="0 0 240 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="240" height="100" fill="url(#evb-${c})"/>${evBack(act)}<g fill="url(#cray)" opacity=".13">${EV_RAYS}</g><ellipse cx="120" cy="50" rx="74" ry="46" fill="url(#evh-${c})"/><g transform="translate(120 52) scale(.33) translate(-256 -256)" fill="#fff" opacity=".05">${body}</g><ellipse cx="120" cy="90" rx="46" ry="5" fill="#000" opacity=".5"/><rect width="240" height="100" filter="url(#cnoise)" opacity=".3"/><g filter="url(#evl-${c})"><g transform="translate(120 49) scale(.152) translate(-256 -256)" fill="url(#evg-${c})" stroke="#140a06" stroke-opacity=".75" stroke-width="12" paint-order="stroke">${body}</g></g><rect width="240" height="100" fill="url(#cvig)"/></svg>`;
  }
  return { enemy, hero, scene, defs, cardIll, eventIll };
})();
