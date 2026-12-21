'use strict';
/* 적 그림 묶음 6 — 3막(별 없는 심연) 적 14종에게 각자 새 그림을 줍니다. 종류 이름은 s_ 로 시작.
   200×200, 바닥 y≈186. 몸체 + '<!--G-->' + 빛층. ${u}M 본체, ${u}D 어두운 쪽, ${u}L 뼈·금속, fblur 흐림.
   움직이는 부분은 가능하면 빛층(필터 밖)에 두어 휴대폰에서 가볍게 돕니다. */
(function () {
  if (typeof FOE_K === 'undefined') return;
  /* ── 공통 도구 ── */
  const f1 = v => Math.round(v * 10) / 10;
  const rng = seed => { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
  const EY = (x, y, r, c, sl) => `<circle cx="${x}" cy="${y}" r="${r * 3}" fill="${c}" opacity=".3" filter="url(#fblur)"/><ellipse cx="${x}" cy="${y}" rx="${sl ? r * .5 : r}" ry="${r}" fill="${c}"/><circle cx="${f1(x - r * .25)}" cy="${f1(y - r * .3)}" r="${f1(r * .36)}" fill="#fff" opacity=".95"/>`;
  const SH = (w, cx) => `<ellipse cx="${cx || 100}" cy="186" rx="${w}" ry="8" fill="#000" opacity=".55"/>`;
  const mir = s => `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
  const RG = (id, stops, cx, cy, r) => `<radialGradient id="${id}" cx="${cx || '50%'}" cy="${cy || '50%'}" r="${r || '50%'}">${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('')}</radialGradient>`;
  const LG = (id, stops, x2, y2) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2 == null ? 0 : x2}" y2="${y2 == null ? 1 : y2}">${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('')}</linearGradient>`;
  const star = (x, y, r, c, op) => `<path d="M${x} ${f1(y - r)}L${f1(x + r * .2)} ${f1(y - r * .2)}L${f1(x + r)} ${y}L${f1(x + r * .2)} ${f1(y + r * .2)}L${x} ${f1(y + r)}L${f1(x - r * .2)} ${f1(y + r * .2)}L${f1(x - r)} ${y}L${f1(x - r * .2)} ${f1(y - r * .2)}Z" fill="${c}" opacity="${op == null ? 1 : op}"/>`;
  const thorn = (x, y, a, l, w, fill) => { const c = Math.cos(a), s = Math.sin(a), px = -s, py = c; return `<path d="M${f1(x + px * w)} ${f1(y + py * w)}L${f1(x + c * l)} ${f1(y + s * l)}L${f1(x - px * w)} ${f1(y - py * w)}Z" fill="${fill}"/>`; };
  const dots = (seed, n, cx, cy, rx, ry, rmin, rmax, c, op) => { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const t = r() * 6.283, d = Math.sqrt(r()); s += `<circle cx="${f1(cx + Math.cos(t) * rx * d)}" cy="${f1(cy + Math.sin(t) * ry * d)}" r="${f1(rmin + r() * (rmax - rmin))}" fill="${c}" opacity="${op}"/>`; } return s; };
  const stars = (seed, n, cx, cy, rx, ry, c, cls) => { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const t = r() * 6.283, d = Math.sqrt(r()); const x = f1(cx + Math.cos(t) * rx * d), y = f1(cy + Math.sin(t) * ry * d); s += r() < .3 ? star(x, y, 2.4 + r() * 2.2, c, .9) : `<circle cx="${x}" cy="${y}" r="${f1(.5 + r() * 1.1)}" fill="${c}" opacity="${f1(.5 + r() * .5)}"/>`; } return cls ? `<g class="${cls}">${s}</g>` : s; };
  // 3차 베지어 위를 따라 굵기가 변하는 관(촉수·꼬리·몸통)
  const bz = (p, t) => { const m = 1 - t; return [m * m * m * p[0][0] + 3 * m * m * t * p[1][0] + 3 * m * t * t * p[2][0] + t * t * t * p[3][0], m * m * m * p[0][1] + 3 * m * m * t * p[1][1] + 3 * m * t * t * p[2][1] + t * t * t * p[3][1]]; };
  const bd = (p, t) => { const m = 1 - t; return [3 * m * m * (p[1][0] - p[0][0]) + 6 * m * t * (p[2][0] - p[1][0]) + 3 * t * t * (p[3][0] - p[2][0]), 3 * m * m * (p[1][1] - p[0][1]) + 6 * m * t * (p[2][1] - p[1][1]) + 3 * t * t * (p[3][1] - p[2][1])]; };
  const frames = (p, n, r0, r1) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n; const [x, y] = bz(p, t); let [dx, dy] = bd(p, t); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; o.push({ x, y, dx, dy, nx: -dy, ny: dx, r: r0 + (r1 - r0) * t, t }); } return o; };
  const tube = (p, r0, r1, n) => { const F = frames(p, n || 22, r0, r1); const L = F.map(f => `${f1(f.x + f.nx * f.r)} ${f1(f.y + f.ny * f.r)}`); const R = F.map(f => `${f1(f.x - f.nx * f.r)} ${f1(f.y - f.ny * f.r)}`).reverse(); const e = F[F.length - 1], s = F[0]; return `M${L.join('L')}Q${f1(e.x + e.dx * e.r * 1.3)} ${f1(e.y + e.dy * e.r * 1.3)} ${R.join('L')}Q${f1(s.x - s.dx * s.r * 1.3)} ${f1(s.y - s.dy * s.r * 1.3)} ${L[0]}Z`; };
  const rings = (p, r0, r1, n, c, w, op) => `<path d="${frames(p, n, r0, r1).slice(1, -1).map(f => `M${f1(f.x + f.nx * f.r * .9)} ${f1(f.y + f.ny * f.r * .9)}Q${f1(f.x + f.dx * f.r * .45)} ${f1(f.y + f.dy * f.r * .45)} ${f1(f.x - f.nx * f.r * .9)} ${f1(f.y - f.ny * f.r * .9)}`).join('')}" stroke="${c}" stroke-width="${w || 1.4}" fill="none" opacity="${op || .5}" stroke-linecap="round"/>`;
  const suck = (p, r0, r1, n, side, fill, hole) => frames(p, n, r0, r1).slice(1, -1).map(f => { const x = f1(f.x + f.nx * f.r * .5 * side), y = f1(f.y + f.ny * f.r * .5 * side), rr = f1(Math.max(1, f.r * .32)); return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${fill}"/><circle cx="${x}" cy="${y}" r="${f1(rr * .45)}" fill="${hole}"/>`; }).join('');
  const sideLine = (p, r0, r1, n, side, k) => { const F = frames(p, n, r0, r1); return 'M' + F.map(f => `${f1(f.x + f.nx * f.r * k * side)} ${f1(f.y + f.ny * f.r * k * side)}`).join('L'); };
  const ell = (cx, cy, rx, ry, a) => { const o = []; for (let i = 0; i < 24; i++) { const t = i / 24 * 6.283; o.push(`${f1(cx + Math.cos(t) * rx)} ${f1(cy + Math.sin(t) * ry)}`); } return o; };
  const pts = (cx, cy, rx, ry, n, a0, a1) => { const o = []; for (let i = 0; i < n; i++) { const t = a0 + (a1 - a0) * (n === 1 ? .5 : i / (n - 1)); o.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry, t]); } return o; };
  const anim = (k, dur, org, delay) => `style="animation:${k} ${dur}s infinite ${k === 'spin' ? 'linear' : 'alternate ease-in-out'}${delay ? ` ${delay}s` : ''};transform-origin:${org}"`;

  const K = {};

  /* 1. 공허 거머리: 똑바로 일어선 납작한 몸, 정면을 보는 빨판 입(세 갈래 턱+이빨 고리), 물결 테두리 */
  K.s_leech = Object.assign((u, a, b, e) => {
    const P1 = [[56, 174], [150, 186], [172, 120], [122, 104]], P2 = [[122, 104], [80, 92], [86, 74], [98, 66]];
    const fr = (p, r0, r1) => frames(p, 16, r0, r1).map(f => `<circle cx="${f1(f.x + f.nx * (f.r + 1))}" cy="${f1(f.y + f.ny * (f.r + 1))}" r="3.4"/><circle cx="${f1(f.x - f.nx * (f.r + 1))}" cy="${f1(f.y - f.ny * (f.r + 1))}" r="3.4"/>`).join('');
    const teeth = pts(100, 57, 18, 15, 20, 0, 6.0).map(([x, y, t]) => thorn(f1(x), f1(y), t + Math.PI, 6, 1.8, `url(#${u}L)`)).join('');
    const rimSc = pts(100, 56, 30, 26, 22, 0, 6.0).map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="4.6"/>`).join('');
    const jaw = [-90, 30, 150].map(d => { const t = d * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return `<path d="M${f1(100 + c * 3)} ${f1(57 + s * 3)}Q${f1(100 + c * 9 - s * 6)} ${f1(57 + s * 9 + c * 6)} ${f1(100 + c * 15)} ${f1(57 + s * 15)}Q${f1(100 + c * 9 + s * 6)} ${f1(57 + s * 9 - c * 6)} ${f1(100 + c * 3)} ${f1(57 + s * 3)}Z" fill="url(#${u}L)" stroke="${b}" stroke-width="1"/>`; }).join('');
    const body = `${SH(66, 96)}<defs>${RG(u + 'qt', [[0, '#000'], [.55, b], [1, a]])}</defs>
<g class="flick">
<ellipse cx="54" cy="180" rx="22" ry="7" fill="url(#${u}D)"/><ellipse cx="54" cy="178" rx="15" ry="4" fill="${b}"/>
<g fill="${a}" opacity=".9">${fr(P1, 17, 15)}${fr(P2, 15, 12)}</g>
<path d="${tube(P1, 17, 15)}" fill="url(#${u}M)"/><path d="${tube(P2, 15, 12)}" fill="url(#${u}M)"/>
<path d="${tube(P1, 17, 15)}" fill="url(#${u}Pve)" opacity=".5"/>
${rings(P1, 17, 15, 14, b, 1.6, .6)}${rings(P2, 15, 12, 7, b, 1.6, .6)}
<path d="${sideLine(P1, 17, 15, 18, 1, .25)}" stroke="${e}" stroke-width="2.4" stroke-dasharray="2 5" fill="none" opacity=".55" stroke-linecap="round"/>
<path d="${sideLine(P1, 17, 15, 18, -1, .55)}" stroke="#fff" stroke-width="1.6" fill="none" opacity=".18"/>
<g fill="${a}">${rimSc}</g>
<ellipse cx="100" cy="56" rx="30" ry="26" fill="url(#${u}M)"/>
<ellipse cx="100" cy="57" rx="23" ry="19.5" fill="url(#${u}D)"/>
<ellipse cx="100" cy="57" rx="17" ry="14" fill="url(#${u}qt)"/>
${teeth}${jaw}
<path d="M80 42 Q100 30 120 42" stroke="#fff" stroke-width="3" fill="none" opacity=".3" stroke-linecap="round"/>
<path d="M86 80 q-2 10 1 16 q3 -2 2 -8Z M113 79 q2 8 0 12 q-3 -1 -2 -6Z" fill="${a}" opacity=".9"/>
</g>`;
    const glow = `<g class="flick"><ellipse cx="100" cy="57" rx="10" ry="8" fill="${e}" opacity=".55" filter="url(#fblur)"/>${star(100, 57, 3.4, '#fff', .9)}<circle cx="96" cy="61" r=".9" fill="#fff"/><circle cx="104" cy="53" r=".7" fill="#fff"/>
<g class="blink">${pts(100, 56, 26, 22, 5, -2.5, -.64).map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.8" fill="${e}"/>`).join('')}</g>
${frames(P1, 9, 17, 15).slice(1, -1).map(f => `<circle cx="${f1(f.x + f.nx * f.r * .25)}" cy="${f1(f.y + f.ny * f.r * .25)}" r="2" fill="${e}" opacity=".75"/>`).join('')}
<circle cx="88" cy="96" r="2.4" fill="${e}" opacity=".7" class="spore"/></g>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'slime' });

  /* 2. 공허 두꺼비: 쪼그려 앉아 정면을 봄, 망루 같은 눈, 어깨의 공허 수정, 성운이 든 거대한 울음주머니 */
  K.s_vtoad = Object.assign((u, a, b, e) => {
    const leg = `<ellipse cx="50" cy="146" rx="30" ry="26" fill="url(#${u}M)" transform="rotate(-24 50 146)"/>
<path d="M18 186 Q14 172 30 168 Q50 164 72 174 Q80 180 74 186 Z" fill="url(#${u}D)"/>
<path d="M22 186 q-10 -2 -12 2 M34 186 q-6 -6 -14 -4" stroke="${b}" stroke-width="5" stroke-linecap="round" fill="none"/>
<circle cx="10" cy="187" r="3" fill="${a}"/><circle cx="19" cy="182" r="3" fill="${a}"/>
<path d="M60 112 Q50 140 58 176" stroke="url(#${u}M)" stroke-width="16" stroke-linecap="round" fill="none"/>
<path d="M50 180 q-8 0 -10 5 M58 182 q0 4 0 5 M66 180 q8 0 10 5" stroke="url(#${u}D)" stroke-width="5" stroke-linecap="round" fill="none"/>
<circle cx="39" cy="185" r="3.2" fill="${a}"/><circle cx="58" cy="187" r="3.2" fill="${a}"/><circle cx="77" cy="185" r="3.2" fill="${a}"/>`;
    const cry = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0 L-5 -16 L0 -26 L5 -16Z" fill="${e}" opacity=".85"/><path d="M0 0 L0 -26 L5 -16Z" fill="${b}" opacity=".55"/><path d="M-8 2 L-12 -10 L-8 -16 L-4 -8Z" fill="${e}" opacity=".7"/><path d="M8 2 L12 -8 L9 -14 L5 -6Z" fill="${e}" opacity=".6"/></g>`;
    const tower = (x) => `<ellipse cx="${x}" cy="62" rx="19" ry="17" fill="url(#${u}M)"/><path d="M${x - 19} 58 Q${x} 38 ${x + 19} 58 Q${x} 50 ${x - 19} 58Z" fill="url(#${u}D)"/><circle cx="${x}" cy="64" r="12" fill="#0a0612"/>`;
    const body = `${SH(80)}${leg}${mir(leg)}
<path d="M100 54 C148 52 170 88 162 128 C156 162 132 178 100 178 C68 178 44 162 38 128 C30 88 52 52 100 54 Z" fill="url(#${u}M)"/>
<path d="M100 54 C148 52 170 88 162 128 C156 162 132 178 100 178 C68 178 44 162 38 128 C30 88 52 52 100 54 Z" fill="url(#${u}Psp)" opacity=".7"/>
${dots(31, 26, 100, 96, 56, 40, 1.6, 4.2, b, .45)}${dots(17, 14, 100, 92, 50, 34, 1, 2.4, '#fff', .16)}
${cry(56, 96, 1, -30)}${cry(144, 96, 1, 30)}${cry(100, 60, .7, 0)}
${tower(66)}${tower(134)}
<path d="M48 104 Q100 128 152 104" stroke="${b}" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M52 108 Q100 130 148 108" stroke="#fff" stroke-width="1.6" fill="none" opacity=".2"/>
<circle cx="92" cy="88" r="2.4" fill="${b}"/><circle cx="108" cy="88" r="2.4" fill="${b}"/>
<path d="M60 124 Q100 116 140 124 Q138 168 100 172 Q62 168 60 124Z" fill="${b}" opacity=".5"/>`;
    const eye = x => `<circle cx="${x}" cy="64" r="9" fill="${e}" opacity=".95"/><circle cx="${x}" cy="64" r="12" fill="none" stroke="${e}" stroke-width="1.4" opacity=".6"/><ellipse cx="${x}" cy="64.5" rx="7" ry="2.4" fill="#050208"/><circle cx="${x - 4}" cy="60" r="2.6" fill="#fff" opacity=".9"/><circle cx="${x}" cy="64" r="22" fill="${e}" opacity=".18" filter="url(#fblur)"/>`;
    const glow = `<defs>${RG(u + 'qs', [[0, '#fff', .35], [.45, e, .35], [.85, e, .8], [1, b, .9]], '42%', '38%', '60%')}</defs>
${eye(66)}${eye(134)}
<g class="pulse" ${anim('hb', 1.8, '100px 118px').replace('alternate ease-in-out', 'ease-in-out')}>
<circle cx="100" cy="143" r="31" fill="url(#${u}qs)"/>
<path d="M78 136 Q92 124 108 134 Q120 144 112 156 Q100 162 92 152 Q86 144 96 142" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/>
${stars(5, 14, 100, 146, 22, 20, '#fff')}
<path d="M84 124 Q92 118 104 120" stroke="#fff" stroke-width="3.4" fill="none" opacity=".55" stroke-linecap="round"/>
<path d="M74 150 Q80 168 100 172" stroke="${b}" stroke-width="1" fill="none" opacity=".5"/></g>
<g class="blink">${[[56, 82], [144, 82], [100, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${e}" opacity=".5" filter="url(#fblur)"/>`).join('')}</g>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'skin' });

  /* 3. 꺼진 촛불: 녹아 붙은 세 촛대 덩어리가 웅크린 형체가 됨, 꺼진 심지의 검은 연기, 촛농 팔 */
  K.s_snuff = Object.assign((u, a, b, e) => {
    const W = `url(#${u}qw)`;
    const drip = (x, y, l, w) => `<path d="M${x - w} ${y} L${x - w} ${y + l} Q${x - w} ${y + l + w * 1.6} ${x} ${y + l + w * 1.6} Q${x + w} ${y + l + w * 1.6} ${x + w} ${y + l} L${x + w} ${y}Z" fill="${W}"/>`;
    const stub = (x0, x1, top, bot) => `<path d="M${x0} ${bot} L${x0} ${top + 4} Q${x0 + 3} ${top - 2} ${(x0 + x1) / 2} ${top} Q${x1 - 3} ${top - 2} ${x1} ${top + 4} L${x1} ${bot}Z" fill="${W}"/><ellipse cx="${(x0 + x1) / 2}" cy="${top + 2}" rx="${(x1 - x0) / 2 - 2}" ry="3" fill="${b}" opacity=".45"/><path d="M${(x0 + x1) / 2} ${top + 1} q1 -7 2 -11" stroke="#120a18" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M${x0 + 3} ${top + 6} L${x0 + 3} ${bot - 6}" stroke="#fff" stroke-width="1.6" opacity=".3"/>`;
    const body = `${SH(76)}<defs>${LG(u + 'qw', [[0, '#f6f0fe'], [.4, '#cfc4e6'], [1, a]], 0, 1)}${LG(u + 'qp', [[0, '#8a7aa8'], [1, b]], 0, 1)}</defs>
<path d="M16 184 Q14 174 32 172 Q60 168 100 170 Q150 168 170 172 Q188 176 184 184 Q160 191 100 190 Q40 191 16 184Z" fill="url(#${u}qp)"/>
<path d="M22 182 Q40 176 70 178 M120 178 Q150 176 176 182" stroke="#d8ccec" stroke-width="2" fill="none" opacity=".4"/>
<circle cx="22" cy="183" r="4" fill="${W}"/><circle cx="180" cy="184" r="3.4" fill="${W}"/><circle cx="10" cy="186" r="2.2" fill="${W}"/><circle cx="190" cy="186" r="1.8" fill="${W}"/>
<g transform="rotate(-20 56 132)">${stub(44, 66, 94, 140)}${drip(46, 96, 16, 2.4)}${drip(62, 98, 26, 2.2)}</g>
<g transform="rotate(16 146 122)">${stub(134, 156, 72, 130)}${drip(154, 76, 20, 2.4)}${drip(140, 76, 10, 2)}</g>
<path d="M30 182 C24 150 38 128 60 118 C72 112 80 110 86 108 L114 108 C124 110 136 114 146 122 C166 136 176 160 170 182 Z" fill="url(#${u}M)"/>
<path d="M30 182 C24 150 38 128 60 118 C72 112 80 110 86 108 L114 108 C124 110 136 114 146 122 C166 136 176 160 170 182 Z" fill="${W}" opacity=".5"/>
<path d="M83 130 L82 56 Q80 44 88 40 Q96 36 100 41 Q108 34 116 42 Q122 50 118 58 L117 130Z" fill="${W}"/>
<path d="M88 42 Q100 36 114 44 Q108 48 100 46 Q92 48 88 42Z" fill="${b}" opacity=".4"/>
<path d="M78 62 Q100 50 122 62 Q124 70 118 68 Q114 76 108 68 Q104 76 100 70 Q96 78 92 68 Q86 76 82 68 Q76 70 78 62Z" fill="${W}"/>
${drip(118, 64, 30, 3)}${drip(80, 64, 44, 3.2)}${drip(104, 70, 6, 2)}${drip(90, 68, 12, 2)}
<path d="M58 128 Q40 140 36 160 Q34 176 30 182 Q38 182 40 176 Q42 182 48 182 Q48 174 50 170 Q54 150 68 140Z" fill="${W}"/>
<path d="M142 128 Q160 140 164 160 Q166 176 170 182 Q162 182 160 176 Q158 182 152 182 Q152 174 150 170 Q146 150 132 140Z" fill="${W}"/>
<path d="M86 74 Q91 70 96 74 L95 86 Q90 90 86 85Z M104 74 Q109 70 114 74 L114 85 Q110 90 105 86Z" fill="#0c0616"/>
<path d="M92 100 Q100 96 108 100 L106 108 Q104 118 101 120 Q99 112 94 108Z" fill="#0c0616"/>
<path d="M100 40 q1 -8 3 -14" stroke="#120a18" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<path d="M87 80 L87 124" stroke="#fff" stroke-width="2.4" opacity=".3"/><path d="M40 150 Q44 130 62 122" stroke="#fff" stroke-width="2" fill="none" opacity=".25"/>
<path d="M60 150 q8 4 6 14 M128 146 q10 6 8 18 M100 140 q-4 10 2 18" stroke="${b}" stroke-width="1.4" fill="none" opacity=".4"/>`;
    const smoke = (x, y, d, dl) => `<g class="spore" style="animation-duration:${d}s;animation-delay:${dl}s"><path d="M${x} ${y} q-8 -10 0 -18 q8 -8 -2 -18 q-8 -8 2 -16" stroke="#a898c4" stroke-width="5" fill="none" opacity=".35" filter="url(#blur)" stroke-linecap="round"/><path d="M${x} ${y} q-8 -10 0 -18 q8 -8 -2 -18 q-8 -8 2 -16" stroke="#d8ccec" stroke-width="1.6" fill="none" opacity=".55" stroke-linecap="round"/></g>`;
    const glow = `<ellipse cx="100" cy="92" rx="24" ry="30" fill="${e}" opacity=".18" filter="url(#fblur)"/>
${EY(91, 80, 2.6, e)}${EY(109, 80, 2.6, e)}
<g class="blink">${[[38, 86], [162, 63], [103, 25]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#ff9a5a"/><circle cx="${x}" cy="${y}" r="5" fill="${e}" opacity=".4" filter="url(#fblur)"/>`).join('')}</g>
${smoke(38, 83, 3.4, 0)}${smoke(162, 60, 3, -1.2)}${smoke(103, 22, 3.8, -2)}`;
    return body + '<!--G-->' + glow;
  }, { mat: 'crystal' });

  /* 4. 별여우: 앉아서 옆을 보는 가는 여우, 등 뒤로 크게 휘어 오르는 혜성 꼬리 하나, 몸의 별자리 */
  K.s_sfox = Object.assign((u, a, b, e) => {
    const body = `${SH(56, 104)}<defs>${LG(u + 'qt', [[0, e], [.25, '#c8d0ff'], [.6, a], [1, b]], 0, 1)}${LG(u + 'qr', [[0, '#ffffff'], [.6, '#dfe4ff'], [1, mixc(a, '#fff', .3)]], 0, 1)}</defs>
<path d="M110 178 C172 184 196 130 182 88 C174 62 164 48 152 38 C158 58 166 84 162 114 C156 148 132 158 114 158 Z" fill="url(#${u}qt)"/>
<path d="M118 172 C164 172 184 132 174 94" stroke="${b}" stroke-width="1.4" fill="none" opacity=".5"/>
<path d="M68 182 C58 152 66 116 90 102 C114 92 136 108 140 134 C144 162 132 180 116 184 Z" fill="url(#${u}M)"/>
<ellipse cx="122" cy="158" rx="22" ry="20" fill="url(#${u}D)" opacity=".6"/>
<path d="M118 176 Q132 178 140 184 L112 186Z" fill="url(#${u}D)"/>
<path d="M72 140 C64 112 66 92 76 78 L104 86 C106 104 100 124 94 142 Z" fill="url(#${u}M)"/>
<path d="M74 132 L70 182 L80 182 L82 136Z M88 132 L86 182 L96 182 L96 134Z" fill="url(#${u}M)"/>
<ellipse cx="75" cy="183" rx="7" ry="3.4" fill="${a}"/><ellipse cx="91" cy="183" rx="7" ry="3.4" fill="${a}"/>
<path d="M76 80 Q66 98 72 118 L66 124 L75 124 L72 132 L81 127 L84 137 L90 128 L96 134 L97 124 L103 126 Q102 104 100 88Z" fill="url(#${u}qr)"/><path d="M78 92 l4 8 M84 104 l3 8 M92 98 l2 8 M80 114 l3 6 M90 116 l2 7" stroke="${a}" stroke-width="1.2" opacity=".5" stroke-linecap="round"/>
<path d="M68 182 C58 152 66 116 90 102 C114 92 136 108 140 134 C144 162 132 180 116 184 Z M72 140 C64 112 66 92 76 78 L104 86 C106 104 100 124 94 142 Z" fill="url(#${u}Pfu)" opacity=".3"/>
<path d="M78 52 L70 12 L92 44Z" fill="url(#${u}M)"/><path d="M94 46 L106 8 L108 50Z" fill="url(#${u}M)"/>
<path d="M78 46 L73 22 L86 42Z M98 44 L105 18 L104 46Z" fill="${b}"/>
<path d="M104 66 C106 50 94 44 82 46 C70 48 64 56 62 62 L40 74 Q38 80 46 80 L68 82 C80 88 100 84 104 66Z" fill="url(#${u}M)"/>
<path d="M44 80 L66 82 C70 86 62 88 54 86Z" fill="url(#${u}qr)"/>
<ellipse cx="41" cy="75" rx="3.4" ry="2.6" fill="#0a0818"/>
<path d="M68 60 Q76 55 84 60" stroke="#0a0818" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<path d="M70 58 l-3 -3 M75 56 l-1 -4 M80 56 l1 -4" stroke="#0a0818" stroke-width="1.2" stroke-linecap="round"/>
${dots(9, 22, 108, 140, 28, 34, .8, 1.8, '#fff', .55)}`;
    const con = [[96, 116], [112, 108], [124, 126], [116, 146], [102, 160], [130, 150], [150, 120], [166, 96]];
    const glow = `<ellipse cx="76" cy="60" rx="7" ry="3" fill="${e}" opacity=".6" filter="url(#fblur)"/><path d="M69 60 Q76 57 83 60 Q76 62 69 60Z" fill="${e}"/>
<path d="M76 40 L72 24 L84 40Z M100 42 L104 22 L104 44Z" fill="${e}" opacity=".35" filter="url(#blur)"/>
<path d="M${con.slice(0, 5).map(p => p.join(' ')).join('L')} M124 126 L130 150 M124 126 L150 120 L166 96" stroke="${e}" stroke-width=".9" fill="none" opacity=".6"/>
<g class="blink">${con.map(([x, y], i) => i % 2 ? `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>` : star(x, y, 4, '#fff', .95)).join('')}</g>
${stars(44, 10, 170, 110, 14, 50, '#fff', 'blink')}
<g class="spore" style="animation-duration:2.6s">${star(178, 140, 3, e)}${star(164, 70, 2.4, '#fff')}</g>
<g class="spore" style="animation-duration:3.2s;animation-delay:-1.4s">${star(186, 104, 2.6, '#fff')}${star(144, 30, 2.2, e)}</g>
<g class="pulse" style="transform-origin:153px 40px;animation-duration:1.6s"><circle cx="153" cy="40" r="16" fill="${e}" opacity=".55" filter="url(#fblur)"/><circle cx="153" cy="40" r="6.5" fill="#fff"/>${star(153, 40, 15, '#fff', .95)}</g>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'fur' });

  /* 5. 삼켜진 기사: 가슴이 뚫려 공허가 소용돌이치는 갑옷, 찢긴 망토, 땅에 꽂은 대검, T자 투구 */
  K.s_hknight = Object.assign((u, a, b, e) => {
    const steel = `url(#${u}qs)`;
    const hole = [];
    { const r = rng(7); for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283, rr = 15 + r() * 7; hole.push(`${f1(100 + Math.cos(t) * rr)} ${f1(104 + Math.sin(t) * rr * .9)}`); } }
    const paul = `<path d="M38 96 Q34 70 60 66 Q78 66 82 86 Q70 96 38 96Z" fill="url(#${u}M)"/><path d="M38 96 Q58 90 80 90 L78 100 Q58 100 40 106Z" fill="url(#${u}D)"/><path d="M40 106 Q58 104 76 106 L72 114 Q56 112 44 116Z" fill="url(#${u}D)"/>
${thorn(50, 72, -2.2, 18, 4, `url(#${u}L)`)}${thorn(62, 66, -1.9, 14, 3.4, `url(#${u}L)`)}<path d="M42 88 Q58 72 78 82" stroke="url(#${u}L)" stroke-width="2.4" fill="none"/>`;
    const leg = x => `<path d="M${x - 9} 140 L${x - 8} 174 L${x + 8} 174 L${x + 9} 140Z" fill="url(#${u}M)"/><circle cx="${x}" cy="152" r="7.5" fill="url(#${u}M)"/><path d="M${x - 10} 186 L${x - 10} 174 L${x + 10} 174 Q${x + 18} 180 ${x + 20} 186Z" fill="url(#${u}D)"/>`;
    const body = `${SH(70)}<defs>${LG(u + 'qs', [[0, '#f4f0ff'], [.5, '#9a94b4'], [1, '#2a2638']], 1, 0)}${RG(u + 'qh', [[0, '#000'], [.7, '#05020a'], [1, b]])}</defs>
<path d="M54 72 Q100 60 146 72 L170 122 L184 178 L168 170 L160 184 L146 172 L134 186 L120 176 L108 186 L94 176 L80 186 L66 174 L52 184 L40 172 L18 180 L30 122Z" fill="url(#${u}D)"/>
<path d="M54 72 L30 122 L18 180 L40 172 L44 128 Z M146 72 L170 122 L184 178 L168 170 L158 126Z" fill="${mixc(e, b, .55)}" opacity=".7"/>
<path d="M34 130 Q40 150 36 170 M166 130 Q160 150 166 168 M52 140 L50 176" stroke="#000" stroke-width="1.6" fill="none" opacity=".4"/>
<circle cx="46" cy="160" r="3" fill="#000" opacity=".6"/><circle cx="160" cy="150" r="2.4" fill="#000" opacity=".6"/>
${leg(84)}${leg(116)}
<path d="M66 128 L134 128 L138 144 L100 150 L62 144Z" fill="url(#${u}D)"/><path d="M64 138 L136 138 L140 154 L100 160 L60 154Z" fill="url(#${u}M)"/>
<path d="M62 78 Q100 66 138 78 L134 132 Q100 142 66 132 Z" fill="url(#${u}M)"/>
<path d="M62 78 Q100 66 138 78 L134 132 Q100 142 66 132 Z" fill="url(#${u}Ppl)" opacity=".45"/>
<path d="M100 72 L100 136" stroke="url(#${u}L)" stroke-width="2" opacity=".6"/>
<path d="M${hole.join('L')}Z" fill="url(#${u}qh)"/>
<path d="M${hole.join('L')}Z" fill="none" stroke="url(#${u}L)" stroke-width="2.6" stroke-linejoin="round"/>
${paul}${mir(paul)}
<path d="${tube([[58, 100], [50, 110], [46, 120], [46, 130]], 7, 6, 10)}" fill="url(#${u}M)"/><circle cx="47" cy="118" r="6" fill="url(#${u}M)"/>
<path d="M38 132 Q38 124 46 124 Q56 124 56 134 Q56 144 47 145 Q38 144 38 132Z" fill="url(#${u}M)"/><path d="M40 136 L54 136 M41 140 L53 140" stroke="${b}" stroke-width="1.2" opacity=".6"/>
<path d="M142 98 Q152 100 160 98" stroke="url(#${u}M)" stroke-width="13" stroke-linecap="round" fill="none"/>
<path d="M153 112 L167 112 L163 180 L160 187 L157 180Z" fill="${steel}"/><path d="M160 116 L160 176" stroke="#3a3450" stroke-width="1.8"/>
<path d="M138 105 Q160 110 182 105 L182 112 Q160 116 138 112Z" fill="url(#${u}L)"/><circle cx="138" cy="108.5" r="3.4" fill="url(#${u}L)"/><circle cx="182" cy="108.5" r="3.4" fill="url(#${u}L)"/>
<rect x="157" y="80" width="6" height="26" rx="2" fill="#2a1a2a"/><path d="M157 84 L163 88 M157 90 L163 94 M157 96 L163 100" stroke="#5a4a5a" stroke-width="1"/><circle cx="160" cy="77" r="5.4" fill="url(#${u}L)"/>
<path d="M150 92 Q150 84 160 84 Q170 84 170 94 Q170 102 160 102 Q150 102 150 92Z" fill="url(#${u}M)"/><path d="M152 92 L168 92 M153 96 L167 96" stroke="${b}" stroke-width="1.2" opacity=".6"/>
<path d="M78 66 Q100 76 122 66 L120 74 Q100 82 80 74Z" fill="url(#${u}D)"/>
<path d="M80 66 L80 32 Q100 14 120 32 L120 66 Q100 72 80 66Z" fill="url(#${u}M)"/>
<path d="M80 50 Q100 46 120 50" stroke="url(#${u}L)" stroke-width="2" fill="none"/>
<path d="M84 40 L116 40 L116 45 L102 45 L102 60 L98 60 L98 45 L84 45Z" fill="#06030a"/>
<path d="M100 18 C104 6 120 -2 140 2 C126 8 114 16 110 32 Z" fill="url(#${u}L)"/><path d="M104 14 C112 6 124 4 134 4" stroke="${b}" stroke-width="1" fill="none" opacity=".6"/>
<circle cx="86" cy="58" r="1.6" fill="url(#${u}L)"/><circle cx="114" cy="58" r="1.6" fill="url(#${u}L)"/>`;
    const glow = `<path d="M84 40 L116 40 L116 45 L102 45 L102 60 L98 60 L98 45 L84 45Z" fill="${e}"/><rect x="82" y="36" width="36" height="12" fill="${e}" opacity=".4" filter="url(#fblur)"/>
<circle cx="100" cy="104" r="20" fill="${e}" opacity=".25" filter="url(#fblur)"/>
<g ${anim('spin', 9, '100px 104px')}><path d="M100 104 m-14 0 a14 12 0 0 1 14 -12 M100 104 m14 0 a14 12 0 0 1 -14 12 M100 104 m0 -7 a7 7 0 0 1 7 7 M100 104 m0 7 a7 7 0 0 1 -7 -7" stroke="${e}" stroke-width="1.6" fill="none" opacity=".85"/>${star(110, 96, 2.6, '#fff')}${star(90, 112, 2.2, '#fff')}<circle cx="100" cy="104" r="1.6" fill="#fff"/></g>
<g class="spore" style="animation-duration:3.4s"><path d="M96 88 q-6 -10 2 -16 q6 -6 0 -12" stroke="${e}" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/></g>
<g class="spore" style="animation-duration:2.8s;animation-delay:-1.5s"><path d="M108 90 q6 -8 0 -14" stroke="${e}" stroke-width="1.6" fill="none" opacity=".5" stroke-linecap="round"/></g>
<g class="blink">${[126, 140, 154, 168].map(y => `<path d="M158 ${y} l2 -4 l2 4" stroke="${e}" stroke-width="1.2" fill="none"/>`).join('')}</g>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'metal' });

  /* 6. 심연 문어: 뒤로 기운 두건 같은 외투막, 다리 사이 막이 종처럼 퍼지고 끝이 소용돌이로 말림 */
  K.s_aocto = Object.assign((u, a, b, e) => {
    const sc = [[20, 166], [48, 172], [74, 172], [100, 176], [126, 172], [152, 172], [180, 166]];
    let web = 'M100 96 C62 94 36 126 20 166';
    for (let i = 1; i < sc.length; i++) { const [x0, y0] = sc[i - 1], [x1, y1] = sc[i]; web += ` Q${(x0 + x1) / 2} ${Math.min(y0, y1) - 14} ${x1} ${y1}`; }
    web += ' C164 126 138 94 100 96Z';
    const curl = (x, y, s) => { const p = [[x, y], [x + s * 10, y + 10], [x + s * 26, y + 2], [x + s * 22, y - 10]]; const q = [[x + s * 22, y - 10], [x + s * 19, y - 17], [x + s * 10, y - 12], [x + s * 14, y - 6]]; return `<path d="${tube(p, 5.5, 3.2, 12)}" fill="url(#${u}M)"/><path d="${tube(q, 3.2, 1.2, 8)}" fill="url(#${u}M)"/>`; };
    const body = `${SH(78)}
<g class="bob">
${curl(20, 164, -1)}${curl(48, 170, -1)}${curl(74, 172, -.6)}${curl(126, 172, .6)}${curl(152, 170, 1)}${curl(180, 164, 1)}
<path d="${web}" fill="url(#${u}D)"/>
<path d="${web}" fill="url(#${u}Pve)" opacity=".4"/>
${sc.map(([x, y]) => `<path d="M100 100 Q${f1(100 + (x - 100) * .55)} ${f1(100 + (y - 100) * .45)} ${x} ${y}" stroke="url(#${u}M)" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}
<path d="M70 104 C56 72 68 30 104 16 C132 6 156 22 152 52 C148 78 136 94 132 106 Q100 116 70 104Z" fill="url(#${u}M)"/>
<path d="M70 104 C56 72 68 30 104 16 C132 6 156 22 152 52 C148 78 136 94 132 106 Q100 116 70 104Z" fill="url(#${u}Psp)" opacity=".7"/>
<path d="M84 28 Q104 14 128 22" stroke="#fff" stroke-width="4" fill="none" opacity=".22" stroke-linecap="round"/>
<path d="M86 70 Q100 62 120 66 M80 86 Q100 78 128 82" stroke="${b}" stroke-width="1.6" fill="none" opacity=".45"/>
<circle cx="74" cy="100" r="12" fill="url(#${u}M)"/><circle cx="128" cy="100" r="12" fill="url(#${u}M)"/>
<circle cx="74" cy="101" r="8.4" fill="#0a0410"/><circle cx="128" cy="101" r="8.4" fill="#0a0410"/>
<path d="M64 96 Q74 88 84 96 Q74 92 64 96Z M118 96 Q128 88 138 96 Q128 92 118 96Z" fill="${b}"/>
<path d="M140 104 q10 2 12 10 q-6 0 -10 -4Z" fill="url(#${u}M)"/>
</g>`;
    const eye = x => `<circle cx="${x}" cy="101" r="7" fill="${e}"/><rect x="${x - 6}" y="99.6" width="12" height="3" rx="1.5" fill="#050208"/><circle cx="${x - 3}" cy="98" r="1.6" fill="#fff"/><circle cx="${x}" cy="101" r="16" fill="${e}" opacity=".2" filter="url(#fblur)"/>`;
    const glow = `<g class="bob">${eye(74)}${eye(128)}
<g class="blink">${[[92, 40, 2.2], [118, 34, 1.8], [132, 58, 2.4], [96, 56, 1.6], [112, 82, 2], [140, 76, 1.6], [84, 74, 1.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${e}"/><circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="${e}" opacity=".25" filter="url(#blur)"/>`).join('')}</g>
${sc.map(([x, y], i) => `<circle cx="${x}" cy="${y - 4}" r="2" fill="${e}" opacity="${i % 2 ? .9 : .6}"/>`).join('')}
${pts(100, 140, 52, 26, 9, 3.4, 6.0).map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.3" fill="${e}" opacity=".7"/>`).join('')}</g>
<g class="spore" style="animation-duration:3.6s">${dots(3, 6, 100, 160, 60, 10, 1, 2.2, e, .5)}</g>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'flesh' });

  /* 7. 망각의 인형: 줄에 매달린 마리오네트, 깨진 도자기 얼굴 틈의 별 눈, 가슴의 시계, 층층 치마 */
  K.s_fdoll = Object.assign((u, a, b, e) => {
    const wood = `url(#${u}qw)`;
    const frill = (y, w, n, f) => { let d = `M${100 - w} ${y}`; const s = w * 2 / n; for (let i = 0; i < n; i++) d += ` q${f1(s / 2)} 7 ${f1(s)} 0`; return `<path d="${d} L${100 + w} ${y - 4} L${100 - w} ${y - 4}Z" fill="${f}"/>`; };
    const body = `${SH(40)}<defs>${LG(u + 'qw', [[0, '#9a6a4a'], [1, '#3a2216']], 0, 1)}${RG(u + 'qp', [[0, '#ffffff'], [.6, '#e8e4f2'], [1, a]], '40%', '35%', '65%')}</defs>
<g class="bob">
<rect x="58" y="10" width="84" height="6" rx="3" fill="${wood}"/><rect x="97" y="2" width="6" height="34" rx="3" fill="${wood}"/><rect x="82" y="28" width="36" height="5" rx="2.5" fill="${wood}"/>
<circle cx="61" cy="13" r="3" fill="url(#${u}L)"/><circle cx="139" cy="13" r="3" fill="url(#${u}L)"/>
<path d="M72 168 L70 178 Q66 184 72 184 L76 174Z M128 168 L130 178 Q134 184 128 184 L124 174Z" fill="${b}"/>
<path d="M84 150 L74 170 M116 150 L126 170" stroke="url(#${u}qp)" stroke-width="7" stroke-linecap="round"/>
<circle cx="79" cy="160" r="4.4" fill="url(#${u}qp)"/><circle cx="121" cy="160" r="4.4" fill="url(#${u}qp)"/>
<path d="M88 110 L58 160 Q100 172 142 160 L112 110Z" fill="url(#${u}M)"/>
${frill(162, 44, 9, `url(#${u}L)`)}${frill(148, 34, 7, `url(#${u}D)`)}${frill(132, 26, 5, `url(#${u}L)`)}
<path d="M64 156 L90 112 M136 156 L110 112 M100 112 L100 164" stroke="${b}" stroke-width="1.2" opacity=".5"/>
<path d="M86 84 L114 84 L116 112 L84 112Z" fill="url(#${u}M)"/>
<path d="M84 84 Q100 94 116 84 L116 88 Q100 98 84 88Z" fill="url(#${u}L)"/>
<circle cx="100" cy="101" r="8" fill="url(#${u}L)"/><circle cx="100" cy="101" r="6" fill="#f6f0e2"/>${[0, 1, 2, 3].map(i => `<circle cx="${f1(100 + Math.cos(i * 1.571) * 4.6)}" cy="${f1(101 + Math.sin(i * 1.571) * 4.6)}" r=".7" fill="${b}"/>`).join('')}
<circle cx="84" cy="90" r="4.6" fill="url(#${u}qp)"/><circle cx="116" cy="90" r="4.6" fill="url(#${u}qp)"/>
<path d="M84 90 L70 98" stroke="url(#${u}qp)" stroke-width="6" stroke-linecap="round"/><circle cx="68" cy="99" r="3.6" fill="url(#${u}qp)"/><path d="M68 99 L62 112" stroke="url(#${u}qp)" stroke-width="5" stroke-linecap="round"/><ellipse cx="61" cy="115" rx="3.6" ry="4.4" fill="url(#${u}qp)"/>
<path d="M116 90 L130 84" stroke="url(#${u}qp)" stroke-width="6" stroke-linecap="round"/><circle cx="131" cy="83" r="3.6" fill="url(#${u}qp)"/><path d="M131 83 L140 72" stroke="url(#${u}qp)" stroke-width="5" stroke-linecap="round"/><ellipse cx="141" cy="69" rx="3.6" ry="4.4" fill="url(#${u}qp)"/>
<path d="M76 70 Q72 44 100 40 Q128 44 124 70 Q128 82 120 90 L118 74 Q100 52 82 74 L80 90 Q72 82 76 70Z" fill="${b}"/>
<path d="M78 76 q-6 6 -2 14 M122 76 q6 6 2 14" stroke="${b}" stroke-width="5" fill="none" stroke-linecap="round"/>
<circle cx="100" cy="64" r="19" fill="url(#${u}qp)"/>
<path d="M104 47 L112 56 L109 63 L118 70 L113 80 L106 74 L104 64Z" fill="#06040c"/>
<path d="M104 47 L100 40 M113 80 L114 84 M109 63 L102 60 M106 74 L98 78" stroke="#4a4060" stroke-width=".9"/>
<path d="M85 66 Q91 70 97 66" stroke="#2a2030" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M87 68 l-1 3 M91 69.5 l0 3 M95 68 l1 3" stroke="#2a2030" stroke-width="1" stroke-linecap="round"/>
<ellipse cx="88" cy="74" rx="4" ry="2.4" fill="#e88aa8" opacity=".45"/>
<path d="M96 79 Q100 77 103 79 Q100 82 96 79Z" fill="#a83a5a"/>
<path d="M114 46 Q126 34 134 44 Q128 52 118 50Z M114 46 Q118 32 108 30 Q104 40 110 48Z" fill="${e}" opacity=".5"/><circle cx="114" cy="47" r="3" fill="${b}"/>
<path d="M84 52 Q92 44 102 46" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6" stroke-linecap="round"/>
</g>`;
    const glow = `<g class="bob"><path d="M61 13 L61 112 M139 13 L141 66 M100 33 L100 45 M82 30 L79 156 M118 30 L121 156" stroke="#e4dcff" stroke-width=".7" opacity=".55"/>
${EY(110, 66, 3, e)}<circle cx="110" cy="66" r="6" fill="none" stroke="${e}" stroke-width=".8" opacity=".7"/>
${stars(12, 6, 111, 70, 4, 6, '#fff')}
<g ${anim('spin', 6, '100px 101px')}><path d="M100 101 L100 96.6" stroke="${b}" stroke-width="1.2" stroke-linecap="round"/></g>
<g ${anim('spin', 30, '100px 101px')}><path d="M100 101 L103 101" stroke="${b}" stroke-width="1.4" stroke-linecap="round"/></g>
<circle cx="100" cy="101" r="1.2" fill="${e}"/></g>
<g class="spore" style="animation-duration:3s">${star(124, 56, 2.2, e)}</g>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'crystal' });

  /* 8. 별빛 아귀: 앞을 보며 쩍 벌린 세로 입, 바늘 이빨, 이마에서 앞으로 휜 낚싯대 끝의 작은 은하 */
  K.s_sangler = Object.assign((u, a, b, e) => {
    const UP = [[54, 110], [74, 94], [126, 90], [150, 104]], LO = [[54, 112], [62, 156], [136, 162], [150, 106]];
    const teethU = frames(UP, 11, 0, 0).slice(1, -1).map((f, i) => { const l = 10 + (i % 3) * 6; return `<path d="M${f1(f.x - 2.4)} ${f1(f.y)} L${f1(f.x + (100 - f.x) * .08)} ${f1(f.y + l)} L${f1(f.x + 2.4)} ${f1(f.y)}Z" fill="url(#${u}L)"/>`; }).join('');
    const teethL = frames(LO, 12, 0, 0).slice(1, -1).map((f, i) => { const l = 9 + ((i + 1) % 3) * 6; return `<path d="M${f1(f.x - 2.4)} ${f1(f.y)} L${f1(f.x + (100 - f.x) * .1)} ${f1(f.y - l)} L${f1(f.x + 2.4)} ${f1(f.y)}Z" fill="url(#${u}L)"/>`; }).join('');
    const fin = (s) => `<path d="M${100 + s * 62} 126 Q${100 + s * 94} 116 ${100 + s * 96} 150 Q${100 + s * 86} 140 ${100 + s * 80} 156 Q${100 + s * 72} 144 ${100 + s * 62} 150Z" fill="url(#${u}D)" opacity=".9"/><path d="M${100 + s * 62} 130 L${100 + s * 94} 136 M${100 + s * 62} 136 L${100 + s * 86} 148 M${100 + s * 62} 142 L${100 + s * 76} 154" stroke="${a}" stroke-width="1" opacity=".7"/>`;
    const body = `${SH(66)}<defs>${RG(u + 'qm', [[0, mixc(e, '#000', .75)], [.5, '#060410'], [1, '#000']], '50%', '55%', '55%')}</defs>
<g class="bob">
<path d="M158 70 Q192 46 196 58 Q186 80 194 104 Q186 108 160 92Z" fill="url(#${u}D)"/><path d="M162 74 L192 56 M164 82 L190 80 M162 90 L190 100" stroke="${a}" stroke-width="1" opacity=".6"/>
${fin(-1)}
<path d="M40 120 C34 72 70 42 112 42 C152 44 174 78 168 118 C164 152 140 174 104 176 C66 178 44 156 40 120 Z" fill="url(#${u}M)"/>
<path d="M40 120 C34 72 70 42 112 42 C152 44 174 78 168 118 C164 152 140 174 104 176 C66 178 44 156 40 120 Z" fill="url(#${u}Psc)" opacity=".35"/>
${[70, 92, 114, 136].map((x, i) => thorn(x, 46 - Math.sin(i) * 2, -1.5 - (x - 100) * .004, 14 - i, 3, `url(#${u}D)`)).join('')}
<path d="M48 112 C52 88 122 80 156 102 C160 146 128 172 98 172 C64 172 46 140 48 112Z" fill="${a}"/>
<path d="M54 110 C74 94 126 90 150 104 C150 140 126 164 96 166 C68 166 52 140 54 110Z" fill="url(#${u}qm)"/>
${teethU}${teethL}
<path d="M54 110 C74 94 126 90 150 104" stroke="${a}" stroke-width="3" fill="none"/>
<path d="M64 68 Q90 50 124 54" stroke="#fff" stroke-width="4" fill="none" opacity=".2" stroke-linecap="round"/>
<circle cx="80" cy="76" r="6.5" fill="#0a0814"/><circle cx="130" cy="72" r="6.5" fill="#0a0814"/>
<path d="${tube([[104, 46], [100, 16], [70, 2], [44, 22]], 2.8, 1.4, 16)}" fill="${mixc(a, '#fff', .4)}"/>
${fin(1)}
</g>`;
    const glow = `<g class="bob"><circle cx="100" cy="134" r="18" fill="${e}" opacity=".18" filter="url(#fblur)"/>${stars(21, 9, 100, 134, 26, 18, '#fff')}
${EY(80, 76, 3, mixc(e, '#fff', .5))}${EY(130, 72, 3, mixc(e, '#fff', .5))}
<g class="blink">${frames(LO, 10, 0, 0).slice(1, -1).map(f => `<circle cx="${f1(f.x)}" cy="${f1(f.y + 7)}" r="1.6" fill="${e}"/>`).join('')}${[[150, 130], [146, 144], [140, 156]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${e}"/>`).join('')}</g>
<g class="pulse" style="transform-origin:42px 24px;animation-duration:2s"><circle cx="42" cy="24" r="16" fill="${e}" opacity=".5" filter="url(#fblur)"/>
<path d="M42 24 q8 -8 14 0 M42 24 q-8 8 -14 0 M42 24 q8 8 0 14 M42 24 q-8 -8 0 -14" stroke="${e}" stroke-width="2" fill="none" opacity=".9"/>
<circle cx="42" cy="24" r="4.4" fill="#fff"/>${star(42, 24, 11, '#fff', .9)}</g></g>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'skin' });

  /* 9. 작은 촉수: 땅의 균열(작은 차원 틈)에서 솟은 촉수 하나, 옆구리의 세로 눈, 갈고리 끝 */
  K.s_tentlet = Object.assign((u, a, b, e) => {
    const P1 = [[98, 178], [66, 132], [144, 112], [118, 70]], P2 = [[118, 70], [104, 44], [70, 42], [74, 62]];
    const sm = (x, y, s) => { const p = [[x, y], [x + s * 4, y - 16], [x + s * 18, y - 18], [x + s * 14, y - 30]]; return `<path d="${tube(p, 4.6, 1.4, 10)}" fill="url(#${u}M)"/>`; };
    const rocks = pts(100, 178, 48, 11, 12, 0, 6.0).map(([x, y], i) => `<path d="M${f1(x - 6)} ${f1(y + 3)} L${f1(x - 3)} ${f1(y - 5 - (i % 3))} L${f1(x + 5)} ${f1(y - 3)} L${f1(x + 6)} ${f1(y + 4)}Z" fill="url(#${u}D)"/>`).join('');
    const body = `${SH(60)}<defs>${RG(u + 'qr', [[0, '#000'], [.7, '#05020a'], [1, b]])}</defs>
<ellipse cx="100" cy="178" rx="46" ry="10" fill="url(#${u}qr)"/>
${rocks.split('</path>').length ? rocks : ''}
<g class="flick" style="animation-duration:1.6s">
${sm(70, 178, -1)}${sm(132, 178, 1)}
<path d="${tube(P1, 15, 10)}" fill="url(#${u}M)"/><path d="${tube(P2, 10, 2.4, 14)}" fill="url(#${u}M)"/>
${rings(P1, 15, 10, 10, b, 2.2, .5)}${rings(P2, 10, 2.4, 6, b, 1.6, .5)}
<path d="${sideLine(P1, 15, 10, 20, -1, .55)}" stroke="#fff" stroke-width="2" fill="none" opacity=".25" stroke-linecap="round"/>
${suck(P1, 15, 10, 8, 1, mixc(a, '#fff', .35), b)}${suck(P2, 10, 2.4, 5, 1, mixc(a, '#fff', .35), b)}
${thorn(74, 62, 1.9, 12, 2.6, `url(#${u}L)`)}
<ellipse cx="126" cy="100" rx="7" ry="10" fill="#1a0a14" transform="rotate(-20 126 100)"/>
<path d="M118 94 Q126 86 134 96" stroke="url(#${u}D)" stroke-width="3" fill="none"/>
</g>`;
    const glow = `<ellipse cx="100" cy="178" rx="40" ry="7" fill="none" stroke="${e}" stroke-width="1.6" opacity=".5"/><ellipse cx="100" cy="176" rx="30" ry="5" fill="${e}" opacity=".25" filter="url(#fblur)"/>
<g class="flick" style="animation-duration:1.6s"><ellipse cx="126" cy="100" rx="4.6" ry="7.4" fill="${e}" transform="rotate(-20 126 100)"/><ellipse cx="126" cy="100" rx="1.4" ry="6" fill="#0a0408" transform="rotate(-20 126 100)"/><circle cx="124" cy="96" r="1.4" fill="#fff"/><circle cx="126" cy="100" r="12" fill="${e}" opacity=".2" filter="url(#fblur)"/></g>
<g class="spore" style="animation-duration:2.4s">${dots(8, 5, 100, 172, 34, 4, .8, 1.8, e, .8)}</g>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'flesh' });

  /* 10. 촉수 군체(정예): 살아 있는 탑 같은 둔덕, 구멍마다 촉수, 꼭대기의 큰 눈, 밑동의 알주머니 */
  K.s_hive = Object.assign((u, a, b, e) => {
    const T = [
      [[[64, 132], [40, 130], [14, 120], [22, 96]], [[22, 96], [28, 84], [40, 88], [34, 96]], 9, 'L'],
      [[[138, 124], [162, 122], [188, 110], [182, 86]], [[182, 86], [178, 74], [166, 78], [170, 88]], 9, 'R'],
      [[[84, 96], [64, 86], [40, 72], [44, 48]], [[44, 48], [46, 36], [58, 38], [54, 48]], 7, 'L2'],
      [[[118, 88], [138, 76], [162, 62], [156, 38]], [[156, 38], [152, 28], [142, 32], [146, 42]], 7, 'R2'],
    ];
    const tent = ([p, q, r], i) => `<g ${anim('weed', 2 + i * .4, `${p[0][0]}px ${p[0][1]}px`, -i * .7)}><path d="${tube(p, r, r * .55)}" fill="url(#${u}M)"/><path d="${tube(q, r * .55, 1.4, 10)}" fill="url(#${u}M)"/>${rings(p, r, r * .55, 8, b, 1.6, .5)}${suck(p, r, r * .55, 7, -1, mixc(a, '#fff', .3), b)}</g>`;
    const hole = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx + 4}" ry="${ry + 3}" fill="url(#${u}M)"/>${pts(x, y, rx + 2, ry + 1.6, 10, 0, 5.7).map(([px, py]) => `<circle cx="${f1(px)}" cy="${f1(py)}" r="2.2" fill="${b}" opacity=".5"/>`).join('')}<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${u}qh)"/>`;
    const roots = [[40, 176, -1, 30], [64, 180, -1, 22], [136, 180, 1, 22], [160, 176, 1, 30]].map(([x, y, s, l]) => `<path d="${tube([[x, y], [x + s * l * .4, y + 2], [x + s * l * .8, y + 4], [x + s * l, y + 8]], 7, 1.4, 10)}" fill="url(#${u}D)"/>`).join('');
    const mound = 'M26 184 C34 152 44 142 50 120 C54 98 62 86 66 66 C70 46 80 34 100 32 C120 34 130 46 134 66 C138 86 146 98 150 120 C156 142 166 152 174 184 Z';
    const body = `${SH(90)}<defs>${RG(u + 'qh', [[0, mixc(e, '#000', .3)], [.45, '#1a0410'], [1, '#000']], '50%', '60%', '60%')}</defs>
${roots}
${tent(T[2], 2)}${tent(T[3], 3)}
<path d="${mound}" fill="url(#${u}M)"/>
<path d="${mound}" fill="url(#${u}Pri)" opacity=".5"/><path d="${mound}" fill="url(#${u}Pve)" opacity=".45"/>
<ellipse cx="44" cy="158" rx="16" ry="20" fill="url(#${u}M)"/><ellipse cx="158" cy="150" rx="14" ry="22" fill="url(#${u}M)"/><ellipse cx="128" cy="168" rx="18" ry="14" fill="url(#${u}M)"/>
${hole(64, 132, 8, 6)}${hole(138, 124, 8, 6)}${hole(84, 96, 7, 5)}${hole(118, 88, 7, 5)}${hole(98, 140, 9, 7)}${hole(112, 116, 5, 4)}${hole(80, 160, 6, 5)}
${tent(T[0], 0)}${tent(T[1], 1)}
<ellipse cx="100" cy="36" rx="26" ry="10" fill="url(#${u}D)"/><ellipse cx="100" cy="36" rx="20" ry="7" fill="#08020a"/>
${[-3, -2, -1, 0, 1, 2, 3].map(i => thorn(100 + i * 8, 34 - Math.abs(i) * -1, -1.57 + i * .3, 12 - Math.abs(i), 3, `url(#${u}L)`)).join('')}
<circle cx="100" cy="24" r="15" fill="url(#${u}M)"/><circle cx="100" cy="25" r="11" fill="#f4e8ea"/>
<path d="M85 20 Q100 8 115 20 Q100 14 85 20Z" fill="url(#${u}D)"/>
<path d="M72 60 Q100 44 128 60" stroke="#fff" stroke-width="3" fill="none" opacity=".18" stroke-linecap="round"/>`;
    const egg = (x, y, r, d) => `<g class="pulse" style="transform-origin:${x}px ${y}px;animation-duration:${d}s"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 1.25)}" fill="url(#${u}qe)"/><ellipse cx="${x + 1}" cy="${y + 1}" rx="${f1(r * .35)}" ry="${f1(r * .45)}" fill="#2a0406" opacity=".7"/><ellipse cx="${f1(x - r * .35)}" cy="${f1(y - r * .5)}" rx="${f1(r * .25)}" ry="${f1(r * .35)}" fill="#fff" opacity=".6"/></g>`;
    const glow = `<defs>${RG(u + 'qe', [[0, '#fff2c0', .9], [.5, e, .85], [1, mixc(e, '#000', .5), .9]], '40%', '35%', '60%')}</defs>
${[[64, 132], [138, 124], [84, 96], [118, 88], [98, 140], [112, 116], [80, 160]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + 1}" rx="4" ry="2.6" fill="${e}" opacity=".7"/>`).join('')}
<circle cx="100" cy="25" r="7" fill="${e}"/><ellipse cx="100" cy="25" rx="2.2" ry="6" fill="#0a0204"/><circle cx="97" cy="22" r="2" fill="#fff"/><circle cx="100" cy="25" r="20" fill="${e}" opacity=".22" filter="url(#fblur)"/>
${egg(30, 172, 7, 1.4)}${egg(42, 178, 5.4, 1.7)}${egg(166, 172, 7.4, 1.5)}${egg(178, 180, 5, 1.9)}${egg(154, 180, 4.6, 1.3)}
<g class="spore" style="animation-duration:3s">${dots(41, 7, 100, 60, 40, 30, .8, 1.8, e, .7)}</g>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'chitin' });

  /* 11. 아기 성운: 몽실몽실 구름 몸, 큰 별빛 눈, 배의 소용돌이, 머리의 별 새싹, 도는 작은 별들 */
  K.s_nebling = Object.assign((u, a, b, e) => {
    const lumps = [[100, 114, 42], [64, 104, 22], [136, 104, 22], [80, 78, 24], [120, 80, 22], [100, 70, 24], [70, 134, 20], [130, 134, 20], [100, 148, 22]];
    const body = `${SH(44)}
<g class="bob">
<path d="M92 156 Q70 170 54 162 Q44 156 52 150 Q60 160 80 150Z" fill="url(#${u}D)"/>
${lumps.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}M)"/>`).join('')}
<circle cx="50" cy="124" r="12" fill="url(#${u}M)"/><circle cx="150" cy="124" r="12" fill="url(#${u}M)"/>
<ellipse cx="80" cy="120" rx="18" ry="12" fill="#f0a8e8" opacity=".3" filter="url(#blur)"/><ellipse cx="124" cy="96" rx="14" ry="9" fill="#a8c8ff" opacity=".3" filter="url(#blur)"/>
<path d="M100 48 Q96 40 102 34 Q108 30 106 24" stroke="url(#${u}D)" stroke-width="3.4" fill="none" stroke-linecap="round"/>
<ellipse cx="86" cy="102" rx="11" ry="12" fill="#120a26"/><ellipse cx="116" cy="102" rx="11" ry="12" fill="#120a26"/>
<ellipse cx="74" cy="118" rx="7" ry="4" fill="#ff8ac8" opacity=".5"/><ellipse cx="128" cy="118" rx="7" ry="4" fill="#ff8ac8" opacity=".5"/>
<path d="M94 120 Q97 124 100 120 Q103 124 106 120" stroke="#120a26" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M70 70 Q86 56 104 60" stroke="#fff" stroke-width="4" fill="none" opacity=".35" stroke-linecap="round"/>
</g>`;
    const eye = x => `<circle cx="${x}" cy="102" r="9" fill="${mixc(e, a, .5)}" opacity=".5"/><circle cx="${x - 3}" cy="97" r="3.8" fill="#fff"/><circle cx="${x + 3}" cy="106" r="1.8" fill="#fff" opacity=".9"/>${star(x + 2, 100, 3, e, .9)}`;
    const glow = `<g class="bob">${eye(86)}${eye(116)}
<path d="M100 136 m-12 0 a12 10 0 1 1 12 10 a8 7 0 1 1 6 -10 a4 4 0 1 0 -4 4" stroke="${e}" stroke-width="1.6" fill="none" opacity=".55"/>
${stars(6, 10, 100, 120, 40, 34, '#fff')}
<g class="pulse" style="transform-origin:106px 22px;animation-duration:1.6s"><circle cx="106" cy="22" r="9" fill="${e}" opacity=".6" filter="url(#fblur)"/>${star(106, 22, 8, '#fff')}<circle cx="106" cy="22" r="2.4" fill="${e}"/></g></g>
<g class="orb" style="animation-delay:-.4s">${star(40, 70, 5, e)}<circle cx="40" cy="70" r="7" fill="${e}" opacity=".3" filter="url(#blur)"/></g>
<g class="orb" style="animation-delay:-1.1s">${star(162, 66, 4, '#fff')}<circle cx="162" cy="66" r="6" fill="${e}" opacity=".3" filter="url(#blur)"/></g>
<g class="orb" style="animation-delay:-1.6s">${star(156, 156, 3.4, e)}</g>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'ghost' });

  /* 12. 성운 포식자(정예): 둥근 성운 덩어리 한가운데 이빨 고리가 겹친 소용돌이 입, 블랙홀, 테두리의 눈들, 발톱 팔 */
  K.s_nebmaw = Object.assign((u, a, b, e) => {
    const arm = `<path d="${tube([[40, 112], [20, 116], [8, 132], [12, 152]], 11, 6, 14)}" fill="url(#${u}M)"/>${[-.4, 0, .4].map(d => thorn(12 + d * 10, 152, 1.57 + d * 1.6, 15, 3.2, `url(#${u}L)`)).join('')}`;
    const fangs = (r, n, l, w) => pts(100, 100, r, r, n, 0, 6.283 * (1 - 1 / n)).map(([x, y, t]) => thorn(f1(x), f1(y), t + Math.PI + .25, l, w, `url(#${u}L)`)).join('');
    const body = `${SH(80)}
<path d="M58 150 Q50 172 30 184 Q60 178 74 186 Q92 176 100 186 Q110 176 126 186 Q140 178 170 184 Q150 172 142 150Z" fill="url(#${u}D)"/>
${arm}${mir(arm)}
${pts(100, 100, 66, 64, 16, 0, 5.9).map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="16" fill="url(#${u}M)"/>`).join('')}
<circle cx="100" cy="100" r="68" fill="url(#${u}M)"/>
<ellipse cx="64" cy="64" rx="24" ry="14" fill="${e}" opacity=".22" filter="url(#blur)"/><ellipse cx="146" cy="128" rx="20" ry="12" fill="#ff6ad8" opacity=".2" filter="url(#blur)"/>
<circle cx="100" cy="100" r="50" fill="url(#${u}D)"/>
${fangs(48, 22, 13, 3.4)}
<circle cx="100" cy="100" r="36" fill="#0c0820"/>
${fangs(35, 16, 10, 2.6)}
<circle cx="100" cy="100" r="24" fill="#000"/>
${pts(100, 100, 60, 58, 6, 3.6, 5.8).map(([x, y]) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="7.4" ry="5.6" fill="#08040e"/>`).join('')}
<path d="M48 54 Q70 34 104 32" stroke="#fff" stroke-width="5" fill="none" opacity=".2" stroke-linecap="round"/>`;
    const glow = `${pts(100, 100, 60, 58, 6, 3.6, 5.8).map(([x, y], i) => `<g class="${i % 2 ? 'blink' : ''}">${EY(f1(x), f1(y), 3.4, e, 1)}</g>`).join('')}
<circle cx="100" cy="100" r="26" fill="none" stroke="${e}" stroke-width="6" opacity=".4" filter="url(#blur)"/>
<g ${anim('spin', 10, '100px 100px')}>${[0, 1, 2, 3].map(i => `<path d="M100 100 m0 -22 a22 22 0 0 1 16 8 a14 14 0 0 1 -6 14" transform="rotate(${i * 90} 100 100)" stroke="${i % 2 ? e : '#fff'}" stroke-width="2" fill="none" opacity=".75" stroke-linecap="round"/>`).join('')}<circle cx="100" cy="100" r="4" fill="#fff" opacity=".2"/></g>
<g transform="rotate(-16 100 100)"><ellipse cx="100" cy="100" rx="40" ry="9" fill="none" stroke="${e}" stroke-width="5" opacity=".5" filter="url(#blur)"/><ellipse cx="100" cy="100" rx="40" ry="9" fill="none" stroke="#fff4d8" stroke-width="1.6" opacity=".85"/></g>
${stars(77, 18, 100, 92, 78, 74, '#fff', 'blink')}
<g class="spore" style="animation-duration:2.4s">${star(160, 40, 3.4, e)}${star(40, 150, 3, '#fff')}</g>
<g class="spore" style="animation-duration:3.1s;animation-delay:-1.2s">${star(36, 46, 3, '#fff')}${star(168, 150, 3.4, e)}</g>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'ghost' });

  /* 13. 별 삼키는 손(정예): 공허의 웅덩이에서 솟은 대리석 주먹이 별을 움켜쥠, 손가락 틈의 빛, 금 팔찌와 끊긴 사슬 */
  K.s_bighand = Object.assign((u, a, b, e) => {
    const fing = [[50, 46, 23], [74, 38, 25], [100, 40, 25], [126, 48, 23]];
    const finger = ([x, y, w]) => `<path d="M${x} ${y + 12} Q${x} ${y} ${x + w / 2} ${y} Q${x + w} ${y} ${x + w} ${y + 12} L${x + w} 100 Q${x + w} 112 ${x + w / 2} 112 Q${x} 112 ${x} 100Z" fill="url(#${u}M)"/>
<path d="M${x + 4} ${y + 24} Q${x + w / 2} ${y + 28} ${x + w - 4} ${y + 24} M${x + 5} ${y + 46} Q${x + w / 2} ${y + 50} ${x + w - 5} ${y + 46}" stroke="${b}" stroke-width="1.6" fill="none" opacity=".55"/>
<path d="M${x + 5} 104 Q${x + w / 2} 96 ${x + w - 5} 104 Q${x + w / 2} 110 ${x + 5} 104Z" fill="#f4eef8" opacity=".85"/>
<path d="M${x + 5} ${y + 8} Q${x + w / 2} ${y + 2} ${x + w - 6} ${y + 6}" stroke="#fff" stroke-width="2.4" fill="none" opacity=".35" stroke-linecap="round"/>`;
    const band = y => `<path d="M68 ${y - 6} Q100 ${y - 13} 132 ${y - 6} L133 ${y + 4} Q100 ${y - 3} 67 ${y + 4}Z" fill="url(#${u}qg)"/><path d="M68 ${y - 1} Q100 ${y - 8} 132 ${y - 1}" stroke="${b}" stroke-width="1" fill="none" stroke-dasharray="3 4" opacity=".6"/>`;
    const chain = (x, y, n) => { let s = ''; for (let i = 0; i < n; i++) s += `<ellipse cx="${x}" cy="${y + i * 7}" rx="${i % 2 ? 1.6 : 3.4}" ry="4.4" fill="none" stroke="url(#${u}qg)" stroke-width="2"/>`; return s; };
    const body = `${SH(80)}
<defs>${LG(u + 'qg', [[0, '#fff4c4'], [.4, '#e8b04a'], [1, '#5a3006']], 0, 1)}</defs>
<ellipse cx="100" cy="180" rx="66" ry="13" fill="#05030c"/>
<path d="M68 182 C66 160 70 140 72 122 L128 122 C130 140 134 160 132 182 Z" fill="url(#${u}M)"/>
<path d="M68 182 C66 160 70 140 72 122 L128 122 C130 140 134 160 132 182 Z" fill="url(#${u}Pcr)" opacity=".6"/>
${band(140)}${band(156)}${band(170)}
${chain(66, 172, 3)}${chain(136, 170, 2)}
<path d="M46 66 C44 44 68 34 100 34 C134 34 156 44 154 66 L156 110 C154 128 132 134 100 134 C68 134 46 128 44 110 Z" fill="url(#${u}M)"/>
${fing.map(finger).join('')}
<path d="M46 66 C44 44 68 34 100 34 C134 34 156 44 154 66 L156 110 C154 128 132 134 100 134 C68 134 46 128 44 110 Z" fill="url(#${u}Pcr)" opacity=".45"/>
<path d="${tube([[40, 92], [46, 118], [74, 120], [96, 112]], 13, 10, 16)}" fill="url(#${u}M)"/>
<path d="M86 106 Q96 102 102 110 Q96 118 86 114Z" fill="#f4eef8" opacity=".85"/>
<path d="M46 98 Q60 116 84 116" stroke="${b}" stroke-width="1.6" fill="none" opacity=".5"/>
<path d="M56 40 Q100 26 146 42" stroke="#fff" stroke-width="3" fill="none" opacity=".25" stroke-linecap="round"/>`;
    const glow = `<ellipse cx="100" cy="180" rx="60" ry="10" fill="none" stroke="${e}" stroke-width="2" opacity=".45"/><ellipse cx="100" cy="180" rx="44" ry="6" fill="none" stroke="#a878ff" stroke-width="1.4" opacity=".5"/>
<defs>${LG(u + 'qy', [[0, e, 0], [1, e, .6]], 0, 1)}</defs>
${[-1.92, -1.57, -1.22, -2.3, -.84].map((t, i) => { const r0 = 30, r1 = i < 3 ? 104 : 84, w0 = .05, w1 = .1; return `<path d="M${f1(100 + Math.cos(t - w0) * r0)} ${f1(64 + Math.sin(t - w0) * r0)} L${f1(100 + Math.cos(t - w1) * r1)} ${f1(64 + Math.sin(t - w1) * r1)} L${f1(100 + Math.cos(t + w1) * r1)} ${f1(64 + Math.sin(t + w1) * r1)} L${f1(100 + Math.cos(t + w0) * r0)} ${f1(64 + Math.sin(t + w0) * r0)}Z" fill="url(#${u}qy)"/>`; }).join('')}
<path d="M60 58 l8 10 l-2 12 l8 8 M138 52 l-6 12 l4 10 l-8 10 M104 116 l6 -6 l8 4 M52 112 l10 -4 l6 6" stroke="${e}" stroke-width="1.3" fill="none" opacity=".6"/>
<g class="aura" style="transform-origin:100px 70px;animation-duration:1.8s">
${[73.5, 99, 125].map(x => `<path d="M${x} 44 L${x} 108" stroke="${e}" stroke-width="5" opacity=".55" filter="url(#blur)"/><path d="M${x} 50 L${x} 104" stroke="#fffbe8" stroke-width="1.2" opacity=".9"/>`).join('')}
<ellipse cx="100" cy="38" rx="40" ry="8" fill="${e}" opacity=".45" filter="url(#fblur)"/>${star(100, 34, 14, '#fff', .95)}<circle cx="100" cy="34" r="4" fill="#fff"/></g>
<path d="M76 150 l6 -6 l4 4 l6 -8 M112 166 l6 -4 l2 6 M74 130 l4 -6 l6 2" stroke="${e}" stroke-width="1.4" fill="none" opacity=".75"/>
<g class="spore" style="animation-duration:2.2s">${star(70, 26, 3, e)}${star(132, 22, 2.6, '#fff')}</g><g class="spore" style="animation-duration:2.8s;animation-delay:-1s">${star(112, 14, 2.4, e)}${star(84, 16, 2, '#fff')}</g>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'stone' });

  /* 14. 가면 연회의 주인(정예): 키 큰 어릿광대 왕관 금가면, 겹주름 깃, 마름모 무늬 예복, 높이 든 잔, 주위를 도는 세 가면 */
  K.s_mking = Object.assign((u, a, b, e) => {
    const hem = (() => { let d = 'M66 84 C56 110 40 150 22 180'; for (let i = 0; i < 8; i++) { const x0 = 22 + i * 19.5; d += ` L${f1(x0 + 9.75)} ${i % 2 ? 188 : 184} L${f1(x0 + 19.5)} 180`; } return d + ' C160 150 144 110 134 84Z'; })();
    const ruff = pts(100, 86, 40, 13, 20, 0, 6.283 * .95).map(([x, y, t]) => `<path d="M100 86 L${f1(x)} ${f1(y)} L${f1(100 + Math.cos(t + .3) * 40)} ${f1(86 + Math.sin(t + .3) * 13)}Z" fill="${Math.round(t * 3.2) % 2 ? '#f6f0e4' : '#c8bca8'}"/>`).join('');
    const crown = [[64, 18], [80, 6], [100, 0], [120, 6], [136, 18]];
    const body = `${SH(84)}<defs><pattern id="${u}qh" width="20" height="28" patternUnits="userSpaceOnUse"><rect width="20" height="28" fill="#2a0a1e"/><path d="M10 0 L20 14 L10 28 L0 14Z" fill="#7a1440"/><path d="M10 0 L20 14 L10 28 L0 14Z" fill="none" stroke="${a}" stroke-width=".8" opacity=".7"/></pattern>${RG(u + 'qx', [[.5, '#000', 0], [1, '#000', .6]], '50%', '40%', '60%')}</defs>
<path d="${hem}" fill="url(#${u}qh)"/><path d="${hem}" fill="url(#${u}qx)"/>
<path d="M94 92 L106 92 L110 184 L90 184Z" fill="url(#${u}L)"/>${[110, 128, 146, 164].map(y => `<circle cx="100" cy="${y}" r="3" fill="${e}"/>`).join('')}
<path d="M66 92 Q48 100 40 122 Q50 128 60 120 Q66 108 74 102Z" fill="url(#${u}qh)"/><path d="M40 122 Q50 128 60 120" stroke="url(#${u}L)" stroke-width="3" fill="none"/>
<path d="M134 92 Q156 104 160 140 Q150 146 140 140 Q138 116 128 104Z" fill="url(#${u}qh)"/><path d="M160 140 Q150 146 140 140" stroke="url(#${u}L)" stroke-width="3" fill="none"/>
<ellipse cx="150" cy="148" rx="8" ry="7" fill="#f4eee4"/><path d="M144 150 l-3 8 M149 154 l-1 8 M154 152 l1 7" stroke="#f4eee4" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="44" cy="116" rx="7" ry="6" fill="#f4eee4"/><path d="M42 112 L40 100" stroke="#f4eee4" stroke-width="4" stroke-linecap="round"/>
<path d="M37 110 L37 92 M33 110 L41 110" stroke="url(#${u}L)" stroke-width="2.4"/><path d="M26 76 L48 76 Q48 92 37 94 Q26 92 26 76Z" fill="url(#${u}L)"/>
<path d="M76 80 Q72 40 100 30 Q128 40 124 80Z" fill="#1a0a14"/>
${ruff}<ellipse cx="100" cy="86" rx="40" ry="13" fill="none" stroke="#a89880" stroke-width="1"/>
<path d="M78 58 Q78 30 100 30 Q122 30 122 58 Q122 84 100 88 Q78 84 78 58Z" fill="url(#${u}M)"/>
<path d="M82 50 Q90 44 96 50 Q90 52 82 50Z M104 50 Q110 44 118 50 Q110 52 104 50Z" fill="#14060a"/>
<path d="M86 72 Q100 80 114 72 Q100 76 86 72Z" fill="#5a1020"/>
<path d="M88 56 l2 8 l2 -8Z M108 56 l2 8 l2 -8Z" fill="${e}"/>
<path d="M78 46 q-6 -2 -8 6 q4 6 8 2 M122 46 q6 -2 8 6 q-4 6 -8 2" stroke="url(#${u}L)" stroke-width="1.6" fill="none"/>
<path d="M80 36 ${crown.map(([x, y]) => `Q${f1((x + 100) / 2)} ${f1((y + 36) / 2 + 6)} ${x} ${y} Q${f1((x + 100) / 2 + 4)} ${f1((y + 36) / 2 + 2)} ${f1(x + (100 - x) * .2)} 34`).join(' ')} L120 36 Q100 40 80 36Z" fill="url(#${u}L)"/>
${crown.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="url(#${u}L)"/>`).join('')}
<path d="M84 40 Q100 30 116 40" stroke="#fff" stroke-width="2.4" fill="none" opacity=".5" stroke-linecap="round"/>`;
    const mask = (x, y, k, d) => `<g class="orb" style="animation-delay:${d}s"><ellipse cx="${x}" cy="${y}" rx="11" ry="13" fill="url(#${u}qm)"/><path d="M${x - 7} ${y - 3} q3 -3 6 0 q-3 1 -6 0Z M${x + 1} ${y - 3} q3 -3 6 0 q-3 1 -6 0Z" fill="#1a0a12"/>${k === 0 ? `<path d="M${x - 5} ${y + 7} q5 -5 10 0" stroke="#1a0a12" stroke-width="1.6" fill="none"/><path d="M${x - 4} ${y} q-1 4 0 6" stroke="#6ab8ff" stroke-width="1.6" fill="none"/>` : k === 1 ? `<path d="M${x - 6} ${y + 3} q6 8 12 0Z" fill="#1a0a12"/>` : `<circle cx="${x + 4}" cy="${y - 2.6}" r="1.6" fill="${e}"/>`}<ellipse cx="${x - 3}" cy="${y - 7}" rx="4" ry="2" fill="#fff" opacity=".6"/></g>`;
    const glow = `<defs>${RG(u + 'qm', [[0, '#ffffff'], [.6, '#e8dcc8'], [1, '#8a7a60']], '38%', '30%', '70%')}</defs>
${EY(89, 50, 2.6, e)}${EY(111, 50, 2.6, e)}
<ellipse cx="37" cy="78" rx="9" ry="2.6" fill="${e}"/><circle cx="37" cy="78" r="10" fill="${e}" opacity=".35" filter="url(#fblur)"/>
<g class="spore" style="animation-duration:2.4s">${star(34, 66, 2.4, '#fff')}</g>
${mask(28, 44, 0, -.3)}${mask(174, 52, 1, -1)}${mask(172, 120, 2, -1.6)}
<g class="blink">${crown.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${a}" opacity=".35" filter="url(#blur)"/>`).join('')}</g>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'metal' });

  // 색 섞기 (art.js의 mix는 바깥에서 볼 수 없어 따로 둠)
  function mixc(c1, c2, t) { const p = c => { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); }; const A = p(c1), B = p(c2); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }

  Object.assign(FOE_K, K);
  const MAP = { voidleech: 's_leech', voidtoad: 's_vtoad', nullcandle: 's_snuff', starfox: 's_sfox', hollowkn: 's_hknight', abyssocto: 's_aocto', forgetdoll: 's_fdoll', starangler: 's_sangler', tentlet: 's_tentlet', hive: 's_hive', nebling: 's_nebling', nebmaw: 's_nebmaw', bighand: 's_bighand', maskking: 's_mking' };
  if (typeof D !== 'undefined') for (const id in MAP) if (D.EN[id]) D.EN[id].art.k = MAP[id];
})();
