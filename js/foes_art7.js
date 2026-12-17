'use strict';
/* 적 그림 추가 묶음 7 — 보스 9종(stag, spider, treant, king, serpent, colossus, heart, god, weaver)과 덩굴 골렘을
   크고 화려하게 다시 그립니다. 같은 종류 이름으로 FOE_K를 덮어씁니다. (200×200, 바닥 y≈186, 위쪽 y≥12)
   몸체는 입체 필터 안, '<!--G-->' 뒤 빛나는 층(눈·균열·불씨·움직임)은 필터 밖에 둡니다. */
(function () {
  if (typeof FOE_K === 'undefined') return;
  /* ── 공통 도구 ── */
  const R = v => Math.round(v * 10) / 10;
  const hx = h => { const c = parseInt(h.slice(1), 16); return [(c >> 16) & 255, (c >> 8) & 255, c & 255]; };
  const mx = (a, b, t) => { const x = hx(a), y = hx(b); return '#' + x.map((v, i) => Math.round(v * (1 - t) + y[i] * t).toString(16).padStart(2, '0')).join(''); };
  const rng = seed => { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
  const RG = (id, st, cx, cy, r) => `<radialGradient id="${id}" cx="${cx || '50%'}" cy="${cy || '50%'}" r="${r || '50%'}">${st.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('')}</radialGradient>`;
  const LG = (id, st, x2, y2) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2 == null ? 0 : x2}" y2="${y2 == null ? 1 : y2}">${st.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('')}</linearGradient>`;
  // 칠한 면 + 결 무늬
  const F = (u, d, f, p, o) => `<path d="${d}" fill="${f[0] === '#' ? f : `url(#${f.length > 2 ? f : u + f})`}"/>${p ? `<path d="${d}" fill="url(#${u}P${p})" opacity="${o || .6}"/>` : ''}`;
  const S = (d, o) => `<path d="${d}" fill="#000" opacity="${o || .35}"/>`;
  const L = (d, c, w, o) => `<path d="${d}" stroke="${c}" stroke-width="${w || 1.5}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${o == null ? 1 : o}"/>`;
  const poly = pts => 'M' + pts.map(p => R(p[0]) + ' ' + R(p[1])).join('L') + 'Z';
  const mir = s => `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
  // 캣멀롬 곡선
  const cr = (pts, t) => { const k = pts.length - 1, s = t * k, i = Math.min(k - 1, Math.floor(s)), f = s - i; const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(k, i + 2)], f2 = f * f, f3 = f2 * f; return [0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * f + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * f2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * f3)); };
  // 매끈한 선 경로
  const sp = pts => { let d = `M${R(pts[0][0])} ${R(pts[0][1])}`; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; d += `C${R(p1[0] + (p2[0] - p0[0]) / 6)} ${R(p1[1] + (p2[1] - p0[1]) / 6)} ${R(p2[0] - (p3[0] - p1[0]) / 6)} ${R(p2[1] - (p3[1] - p1[1]) / 6)} ${R(p2[0])} ${R(p2[1])}`; } return d; };
  // 가늘어지는 팔다리·촉수·가지: 점들을 지나는 굵기 w0→w1 모양
  const limb = (pts, w0, w1, n) => { n = n || 18; const A = [], B = []; for (let i = 0; i <= n; i++) { const t = i / n, p = cr(pts, t), q = cr(pts, Math.min(1, t + .01)), o = cr(pts, Math.max(0, t - .01)); let dx = q[0] - o[0], dy = q[1] - o[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const w = (w0 + (w1 - w0) * t) / 2; A.push([p[0] - dy * w, p[1] + dx * w]); B.push([p[0] + dy * w, p[1] - dx * w]); } const e = cr(pts, 1); return 'M' + A.map(p => R(p[0]) + ' ' + R(p[1])).join('L') + `Q${R(e[0] + (A[n][0] - A[n - 1][0]) * 1.2 + (B[n][0] - A[n][0]) / 2)} ${R(e[1] + (A[n][1] - A[n - 1][1]) * 1.2 + (B[n][1] - A[n][1]) / 2)} ` + B.reverse().map(p => R(p[0]) + ' ' + R(p[1])).join('L') + 'Z'; };
  // 눈: t 0=동공, 1=세로 동공, 2=빛만
  const EY = (x, y, r, c, t) => `<circle cx="${x}" cy="${y}" r="${R(r * 3)}" fill="${c}" opacity=".32" filter="url(#fblur)"/><ellipse cx="${x}" cy="${y}" rx="${R(t === 1 ? r * .85 : r)}" ry="${r}" fill="${c}"/>${t === 1 ? `<ellipse cx="${x}" cy="${y}" rx="${R(r * .22)}" ry="${R(r * .85)}" fill="#140606"/>` : t === 2 ? `<circle cx="${x}" cy="${y}" r="${R(r * .5)}" fill="#fff" opacity=".8"/>` : `<circle cx="${x}" cy="${y}" r="${R(r * .45)}" fill="#140606" opacity=".85"/>`}<circle cx="${R(x - r * .32)}" cy="${R(y - r * .35)}" r="${R(r * .28)}" fill="#fff" opacity=".95"/>`;
  // 반짝이는 빛 점 (불투명도 깜빡임)
  const tw = (x, y, r, c, dur, beg) => `<circle cx="${R(x)}" cy="${R(y)}" r="${R(r)}" fill="${c}"><animate attributeName="opacity" values=".25;1;.25" dur="${dur}s" begin="${beg || 0}s" repeatCount="indefinite"/></circle>`;
  // 떠오르는 불씨·거품 (y0→y1)
  const rise = (x, y0, y1, r, c, dur, beg, dx) => `<circle cx="${R(x)}" cy="${y0}" r="${r}" fill="${c}"><animate attributeName="cy" values="${y0};${y1}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/><animate attributeName="cx" values="${R(x)};${R(x + (dx || 0))};${R(x)}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;.8;0" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></circle>`;
  // 숨쉬듯 빛 세기 변화로 감싸기
  const glowp = (s, dur, lo) => `<g>${s}<animate attributeName="opacity" values="${lo || .55};1;${lo || .55}" dur="${dur || 2.4}s" repeatCount="indefinite"/></g>`;
  // 흔들림 (회전) 으로 감싸기
  const sway = (s, cx, cy, deg, dur, beg) => `<g>${s}<animateTransform attributeName="transform" type="rotate" values="${-deg} ${cx} ${cy};${deg} ${cx} ${cy};${-deg} ${cx} ${cy}" dur="${dur}s" begin="${beg || 0}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/></g>`;
  const SH = (w, cx) => `<ellipse cx="${cx || 100}" cy="186" rx="${w}" ry="8" fill="#000" opacity=".55"/>`;

  /* 덩굴 골렘: 웅크린 바위 거인, 큰 주먹, 이끼 덮개, 감긴 덩굴, 가슴 틈의 빛나는 핵 */
  FOE_K.golem = Object.assign((u, a, b, e) => {
    e = e || '#c8ff7a';
    const st = mx(a, '#8a8880', .8), sd = mx(b, '#22231e', .45), moss = mx(a, '#9ad05a', .3), vine = mx(b, '#4a7a2a', .6), leaf = mx(a, '#86c850', .45);
    const defs = `<defs>${RG(u + 'r', [[0, mx(st, '#ffffff', .35)], [.5, st], [1, sd]], '35%', '25%', '80%')}${LG(u + 'o', [[0, '#000', 0], [.5, '#000', 0], [1, '#000', .55]])}${RG(u + 'g', [[0, mx(moss, '#ffffff', .3)], [.6, moss], [1, mx(moss, '#000000', .45)]], '40%', '20%', '80%')}</defs>`;
    const rock = d => F(u, d, 'r', 'cr', .5) + `<path d="${d}" fill="url(#${u}o)"/>`;
    const mossCap = (x, y, w, n) => { n = n || 4; let d = `M${x - w / 2} ${y + 3}Q${x - w / 2 + 2} ${y - 7} ${x} ${y - 8}Q${x + w / 2 - 2} ${y - 7} ${x + w / 2} ${y + 3}`; for (let i = n; i > 0; i--) { const x1 = x - w / 2 + w * (i - .5) / n, x0 = x - w / 2 + w * (i - 1) / n; d += `Q${R(x1)} ${y + 9 + (i % 2) * 3} ${R(x0)} ${y + 3}`; } return F(u, d + 'Z', 'g', 'fu', .55); };
    const lf = (x, y, ang, s) => `<path d="M0 0Q5 -5 11 0Q5 5 0 0Z" fill="${leaf}" transform="translate(${x} ${y}) rotate(${ang}) scale(${s || 1})"/><path d="M1 0L9 0" stroke="${vine}" stroke-width=".7" transform="translate(${x} ${y}) rotate(${ang}) scale(${s || 1})"/>`;
    const fl = (x, y) => [0, 1, 2, 3, 4].map(i => `<circle cx="${R(x + Math.cos(i * 1.26) * 2.2)}" cy="${R(y + Math.sin(i * 1.26) * 2.2)}" r="1.5" fill="#f6d8e6"/>`).join('') + `<circle cx="${x}" cy="${y}" r="1.1" fill="#ffe07a"/>`;
    const side = (big) => {
      const k = big ? 1.04 : 1;
      const P = pts => pts.map(([x, y]) => [100 - (100 - x) * k, 186 - (186 - y) * (big ? 1.03 : 1)]);
      return rock(poly(P([[24, 90], [52, 94], [44, 124], [18, 126]]))) // 위팔
        + rock(poly(P([[13, 120], [42, 120], [47, 148], [11, 150]]))) // 아래팔
        + rock(poly(P([[5, 149], [28, 140], [53, 147], [57, 170], [45, 185], [15, 185], [3, 168]]))) // 주먹
        + L(sp(P([[16, 158], [26, 162], [36, 160]])), sd, 1.6, .8) + L(sp(P([[12, 170], [26, 174], [42, 172]])), sd, 1.6, .8)
        + rock(poly(P([[20, 74], [33, 55], [58, 51], [72, 64], [70, 92], [50, 103], [26, 97]]))) // 어깨 바위
        + S(poly(P([[58, 51], [72, 64], [70, 92], [56, 82]])), .25)
        + mossCap(P([[44, 56]])[0][0], P([[44, 56]])[0][1], 34, 5) + mossCap(P([[30, 146]])[0][0], P([[30, 146]])[0][1], 28, 4)
        + L(sp(P([[62, 60], [40, 70], [26, 98], [48, 108], [20, 126], [42, 138], [16, 156], [24, 184]])), vine, 3.4) + L(sp(P([[62, 60], [40, 70], [26, 98], [48, 108], [20, 126], [42, 138], [16, 156], [24, 184]])), leaf, 1, .5)
        + lf(...P([[38, 71]])[0], 200) + lf(...P([[27, 99]])[0], 150, .9) + lf(...P([[46, 107]])[0], -20) + lf(...P([[22, 127]])[0], 160) + lf(...P([[40, 139]])[0], -30, .8)
        + fl(...P([[36, 52]])[0]) + fl(...P([[26, 143]])[0]);
    };
    const body = defs + SH(82)
      + (lg => lg + mir(lg))(rock(poly([[64, 142], [90, 140], [95, 168], [97, 180], [61, 182], [58, 166]])) + rock(poly([[56, 175], [98, 173], [99, 187], [54, 188]])) + L('M60 181L95 179', '#000', 1, .4))
      + rock(poly([[62, 126], [138, 126], [147, 150], [121, 161], [79, 161], [53, 150]]))
      + rock('M60 72L100 59L140 72L147 104L134 137L100 147L66 137L53 104Z')
      + `<path d="M60 72L100 59L97 92L58 100Z" fill="#fff" opacity=".1"/>` + S('M140 72L147 104L134 137L112 120L119 90Z', .22)
      + L('M97 92L58 100M97 92L119 90M112 120L100 147M66 137L84 118', sd, 1.2, .7)
      + `<path d="M91 86L104 81L113 96L110 115L100 125L89 112L87 98Z" fill="#0b1006"/>`
      + mossCap(76, 70, 26, 4) + mossCap(124, 70, 22, 3) + mossCap(100, 130, 50, 6)
      + side(0) + mir(side(1))
      + rock('M83 53L100 43L118 49L123 70L112 83L88 83L77 70Z')
      + `<path d="M79 62L121 59L119 69L81 71Z" fill="#000" opacity=".4"/>` + mossCap(100, 47, 30, 4)
      + L(sp([[64, 78], [80, 96], [76, 120], [96, 134], [120, 128], [140, 108], [134, 82]]), vine, 3) + L(sp([[64, 78], [80, 96], [76, 120], [96, 134], [120, 128], [140, 108], [134, 82]]), leaf, .9, .5)
      + lf(79, 96, 30) + lf(96, 134, 100, .8) + lf(138, 108, -60) + fl(118, 128) + fl(70, 66);
    const veins = L('M100 104L78 92L66 98M100 104L120 88L132 92M100 104L84 128L74 132M100 104L118 124L128 134M100 104L100 140', e, 1.3, .85);
    const glow = glowp(`<circle cx="100" cy="104" r="26" fill="${e}" opacity=".35" filter="url(#fblur)"/>${veins}<path d="M100 86L109 102L100 121L91 102Z" fill="${e}"/><path d="M100 92L104 102L100 113L96 102Z" fill="#fff" opacity=".85"/>`, 2.2, .5)
      + `<ellipse cx="91" cy="72" rx="6" ry="4" fill="${e}" opacity=".4" filter="url(#fblur)"/><ellipse cx="109" cy="72" rx="6" ry="4" fill="${e}" opacity=".4" filter="url(#fblur)"/><ellipse cx="91" cy="72" rx="4.2" ry="1.6" fill="${e}"/><ellipse cx="109" cy="72" rx="4.2" ry="1.6" fill="${e}"/><ellipse cx="91" cy="72" rx="1.8" ry=".8" fill="#fff"/><ellipse cx="109" cy="72" rx="1.8" ry=".8" fill="#fff"/>`
      + rise(40, 60, 20, 1.3, e, 3.4, -1) + rise(160, 62, 18, 1.1, e, 4, -2.6, -6) + rise(100, 130, 70, 1, e, 3.8, -.4, 5) + rise(70, 140, 90, 1.2, mx(e, '#ffffff', .4), 4.4, -3.1, -4);
    return body + '<!--G-->' + glow;
  }, { mat: 'stone' });
  /* 심연의 심장: 혹이 난 거대한 장기 덩어리, 가운데 갈라진 틈의 빛나는 눈, 뼈 갈퀴 우리, 촉수, 땅에 박힌 혈관 */
  FOE_K.heart = Object.assign((u, a, b, e) => {
    e = e || '#ffe27a';
    const fl = mx(a, '#c03050', .2), dkf = mx(b, '#000000', .2), bn = '#d8c8a8';
    const blob = (cx, cy, r, ry, ph, k) => { const P = []; for (let i = 0; i < 40; i++) { const t = i / 40 * 6.2832, rr = r * (1 + .12 * Math.sin(3 * t + ph) + .08 * Math.sin(5 * t + ph * 2.1) + .05 * Math.sin(8 * t + ph * 3.3) * (k || 1)); P.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr * ry]); } P.push(P[0], P[1], P[2]); return sp(P.slice(1)) + 'Z'; };
    const defs = `<defs>${RG(u + 'o', [[0, mx(fl, '#ffb0a0', .35)], [.3, fl], [.7, mx(a, '#3a0a30', .35)], [1, dkf]], '38%', '30%', '75%')}${LG(u + 'o2', [[0, '#fff', .15], [.6, '#5a3a28', .15], [1, '#2a140a', .75]], 0, 1) + RG(u + 'f', [[0, '#fff'], [.25, e], [.7, mx(e, '#ff4020', .5)], [1, '#3a0008']], '50%', '50%', '55%')}</defs>`;
    const tent = (pts, w0, w1) => { const d = limb(pts, w0, w1, 24); return F(u, d, 'D', 'sp', .5) + `<path d="${d}" fill="${a}" opacity=".25"/>`; };
    const back = tent([[72, 92], [46, 78], [24, 88], [14, 112], [24, 130], [36, 126]], 15, 2)
      + tent([[76, 124], [50, 136], [32, 154], [30, 172], [40, 178]], 12, 2)
      + tent([[80, 70], [60, 46], [38, 34], [22, 40], [20, 54]], 11, 2)
      + tent([[128, 90], [154, 74], [176, 82], [188, 104], [180, 124], [168, 122]], 15, 2)
      + tent([[124, 126], [150, 140], [168, 158], [170, 176], [160, 180]], 12, 2)
      + tent([[120, 68], [140, 44], [162, 30], [178, 36], [180, 50]], 11, 2);
    const roots = [[[86, 138], [74, 162], [56, 184]], [[114, 138], [128, 164], [148, 185]], [[100, 144], [102, 168], [98, 187]], [[76, 128], [54, 158], [30, 184]]].map(p => F(u, limb(p, 13, 5), 'D') + L(sp(p), fl, 1.4, .35)).join('');
    const organ = F(u, blob(140, 72, 20, .9, 1.2), 'o', 've', .5) + F(u, blob(100, 98, 54, .9, .4), 'o', 've', .55)
      + F(u, blob(60, 120, 20, .95, 2.4), 'o', 've', .5) + F(u, blob(132, 134, 16, .9, 3.1), 'o', 've', .5)
      + S(blob(104, 112, 46, .78, .4), .18)
      + L(sp([[58, 84], [72, 70], [82, 76], [90, 62]]), dkf, 4, .7) + L(sp([[58, 84], [72, 70], [82, 76], [90, 62]]), fl, 1.2, .6)
      + L(sp([[148, 98], [132, 92], [126, 108], [138, 124]]), dkf, 4, .7) + L(sp([[148, 98], [132, 92], [126, 108], [138, 124]]), fl, 1.2, .6)
      + L(sp([[70, 136], [84, 128], [88, 140]]), dkf, 3.5, .7) + L(sp([[112, 56], [122, 66], [134, 62]]), dkf, 3.5, .7)
      + `<path d="M100 57L107 76L114 97L107 121L100 141L92 121L86 97L93 76Z" fill="#1a0008"/>`
      + L('M100 57L107 76L114 97L107 121L100 141', fl, 2.2, .7) + L('M100 57L93 76L86 97L92 121L100 141', dkf, 2.5, .8)
      + [[-1.9, 60, 70], [-1.5, 100, 46], [-1.2, 136, 56], [-2.3, 50, 92]].map(([an, x, y]) => { const c = Math.cos(an), s2 = Math.sin(an); return `<path d="M${R(x - s2 * 5)} ${R(y + c * 5)}L${R(x + c * 16)} ${R(y + s2 * 16)}L${R(x + s2 * 5)} ${R(y - c * 5)}Z" fill="url(#${u}L)"/>`; }).join('');
    const rib = (pts, w) => { const d = limb(pts, w, 1.5, 22); let segs = ''; for (let i = 1; i < 6; i++) { const t = i / 7, p = cr(pts, t), q = cr(pts, t + .02); const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), ww = (w + (1.5 - w) * t) * .55; segs += `M${R(p[0] - dy / l * ww)} ${R(p[1] + dx / l * ww)}L${R(p[0] + dy / l * ww)} ${R(p[1] - dx / l * ww)}`; } return `<path d="${d}" fill="${bn}"/><path d="${d}" fill="url(#${u}o2)"/>` + L(segs, '#3a2418', 1.6, .55) + L(sp(pts.slice(0, -1)), '#fff', 1, .3); };
    const ribs = rib([[56, 187], [34, 152], [30, 106], [44, 64], [72, 36]], 15) + rib([[74, 187], [54, 156], [48, 118], [58, 86], [74, 70]], 11)
      + rib([[144, 187], [167, 150], [171, 102], [156, 60], [128, 34]], 15) + rib([[126, 187], [148, 158], [153, 120], [142, 88], [126, 72]], 11)
      + `<ellipse cx="65" cy="186" rx="16" ry="5" fill="#2a1a10"/><ellipse cx="135" cy="186" rx="16" ry="5" fill="#2a1a10"/>`;
    const body = defs + SH(76) + roots + back + `<g class="pulse">${organ}</g>` + ribs;
    const cracks = 'M93 80L76 72L66 78M89 104L66 100L56 108M66 100L62 88M92 122L78 136M108 82L126 74L132 62M112 102L136 104L146 96M136 104L142 116M106 122L120 134';
    const pus = [[70, 88], [132, 82], [60, 124], [138, 130], [84, 132], [120, 60], [142, 70]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="${e}" opacity=".3" filter="url(#fblur)"/>` + tw(x, y, 2.2, e, 1.6 + i * .3, -i * .4)).join('');
    const arc = (d, dur, beg) => `<path d="${d}" stroke="${e}" stroke-width="1.3" fill="none" opacity="0"><animate attributeName="opacity" values="0;0;1;0;.8;0" keyTimes="0;.6;.66;.72;.78;1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></path>`;
    const glow = arc('M72 38L80 48L76 56L86 62', 2.6, -.3) + arc('M128 36L120 46L126 52L114 60', 3.1, -1.7) + arc('M32 110L44 108L42 118L56 116', 3.7, -2.2) + arc('M170 104L158 106L162 114L148 112', 2.9, -1.1) + `<g class="pulse"><path d="M100 60L106 78L112 97L106 119L100 137L93 119L88 97L94 78Z" fill="${e}" opacity=".55" filter="url(#fblur)"/><path d="M100 62L106 79L111 97L106 118L100 135L94 118L89 97L94 79Z" fill="url(#${u}f)"/>${L(cracks, e, 4, .3)}${L(cracks, e, 1.4, .9)}${L(cracks, '#fff', .5, .7)}<ellipse cx="100" cy="98" rx="3.2" ry="15" fill="#1a0408"/><ellipse cx="98.6" cy="91" rx="1.2" ry="3.5" fill="#fff" opacity=".9"/></g>`
      + glowp(pus, 2, .6) + rise(60, 150, 40, 1.4, e, 4.2, -1) + rise(140, 150, 36, 1.2, e, 3.6, -2.4, -6) + rise(100, 160, 30, 1, e, 5, -3.3, 8) + rise(30, 120, 30, 1.1, mx(e, '#ff4060', .5), 4.6, -.6, 5) + rise(170, 120, 30, 1.1, mx(e, '#ff4060', .5), 4.8, -3.8, -5);
    return body + '<!--G-->' + glow;
  }, { mat: 'flesh' });
  /* 잊혀진 신: 금 간 도자기 가면과 칼날 머리장식, 여섯 팔, 뒤로 부채꼴로 뜬 부서진 석판, 별이 비치는 텅 빈 옷자락 (테두리 안에 들어옴) */
  FOE_K.god = Object.assign((u, a, b, e) => {
    e = e || '#ffcf5b';
    const pale = mx(a, '#ffffff', .2), robe = mx(b, a, .12), inner = mx(a, b, .45), slab = mx(b, '#8a86a0', .55);
    const defs = `<defs>${LG(u + 'r', [[0, mx(robe, '#ffffff', .16)], [.55, robe], [1, mx(b, '#000000', .4)]])}${LG(u + 'n', [[0, mx(inner, '#ffffff', .2)], [1, mx(inner, '#000000', .3)]])}${LG(u + 'k', [[0, mx(slab, '#ffffff', .35)], [1, mx(slab, '#000000', .5)]], 1, 1)}${RG(u + '7v', [[0, mx(b, '#5a4ac0', .55)], [.6, '#0a0722'], [1, '#020108']], '50%', '35%', '75%')}${RG(u + 'q', [[0, '#fff'], [.35, e], [1, e, 0]])}${LG(u + 'w', [[0, mx(pale, '#fff', .5)], [1, mx(pale, b, .35)]])}</defs>`;
    const SA = [-168, -146, -124, -56, -34, -12];
    const shards = SA.map((deg, i) => { const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), px = -s, py = c, r0 = 46, r1 = 70 + (i % 2) * 4, w0 = 6, w1 = 9; const cx = 100, cy = 86; const P = [[cx + c * r0 + px * w0, cy + s * r0 + py * w0], [cx + c * r1 + px * w1, cy + s * r1 + py * w1], [cx + c * (r1 + 6) + px * 1, cy + s * (r1 + 6) + py * 1], [cx + c * (r1 + 2) - px * w1, cy + s * (r1 + 2) - py * w1], [cx + c * r0 - px * w0, cy + s * r0 - py * w0]]; return F(u, poly(P), 'k', 'cr', .45) + L(`M${R(P[0][0])} ${R(P[0][1])}L${R(P[1][0])} ${R(P[1][1])}`, '#fff', 1, .3); }).join('');
    const hand = (x, y, ang, s) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s || 1})"><ellipse cx="0" cy="0" rx="5.5" ry="4.4" fill="${pale}"/>${[-.7, -.25, .2, .65].map((k, i) => `<path d="${limb([[3, k * 5], [9 + (i === 1 || i === 2 ? 3 : 0), k * 9], [14 + (i === 1 || i === 2 ? 3 : 0), k * 12]], 2.6, .8, 6)}" fill="${pale}"/>`).join('')}</g>`;
    const arm = (pts, ang, s) => { const d = limb(pts, 9, 5); const h = pts[pts.length - 1]; return `<path d="${d}" fill="url(#${u}w)"/>` + hand(h[0], h[1], ang, s); };
    const arms = arm([[78, 92], [62, 74], [50, 56], [44, 42]], -100, 1) + arm([[76, 100], [56, 104], [36, 100], [22, 96]], 185, .95) + arm([[78, 112], [64, 130], [50, 142], [38, 150]], 150, .9);
    const hem = (x0, x1, y, n, amp) => { let d = ''; for (let i = 0; i <= n; i++) d += `L${R(x1 - i * (x1 - x0) / n)} ${R(y + (i % 2) * amp + (i % 3) * 2)}`; return d; };
    const cape = `M66 84Q100 72 134 84Q150 110 160 140Q170 166 178 178${hem(22, 178, 176, 18, 10)}Q30 166 40 140Q50 110 66 84Z`;
    const gown = `M80 92Q100 86 120 92L130 132L136 180${hem(64, 136, 178, 10, 8)}L70 132Z`;
    const blades = [-150, -128, -110, -90, -70, -52, -30].map((deg, i) => { const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), L0 = i === 3 ? 30 : i === 2 || i === 4 ? 27 : 22; return `<path d="${limb([[100 + c * 10, 52 + s * 6], [100 + c * (10 + L0 * .6), 52 + s * (6 + L0 * .6)], [100 + c * (10 + L0), 52 + s * (6 + L0)]], 7, .6, 8)}" fill="url(#${u}L)"/>`; }).join('');
    const body = defs + SH(70) + shards
      + F(u, cape, 'r', 'ri', .18) + L('M58 104Q50 140 40 172M142 104Q150 140 160 172M76 96Q70 140 62 176M124 96Q130 140 138 176', mx(b, '#000000', .3), 1.6, .5)
      + mir(arms) + arms
      + F(u, gown, 'n', 'ri', .2) + L('M88 104L84 176M112 104L116 176', mx(inner, '#000000', .3), 1.2, .45)
      + `<path d="M100 96L112 126L116 182L84 182L88 126Z" fill="url(#${u}7v)"/>`
      + `<path d="M70 86Q84 70 100 76Q116 70 130 86Q120 98 100 96Q80 98 70 86Z" fill="url(#${u}L)"/>` + L('M78 84Q90 90 100 88Q110 90 122 84', '#000', 1, .25)
      + blades
      + `<path d="M84 48Q86 32 100 30Q114 32 116 48L115 66Q112 80 100 86Q88 80 85 66Z" fill="${mx(pale, '#fff', .45)}"/>`
      + `<path d="M84 48Q86 32 100 30Q114 32 116 48L115 66Q112 80 100 86Q88 80 85 66Z" fill="url(#${u}w)" opacity=".35"/>`
      + `<path d="M88 56Q93 51 98 56Q93 60 88 56ZM112 56Q107 51 102 56Q107 60 112 56Z" fill="#0a0618"/><path d="M96 74Q100 76 104 74" stroke="#5a4a70" stroke-width="1.2" fill="none" opacity=".5"/>`;
    const glyph = SA.map((deg, i) => { const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); const p = r => `${R(100 + c * r)} ${R(86 + s * r)}`; return `<g opacity=".4"><path d="M${p(50)}L${p(58)}M${p(62)}L${p(70)}" stroke="${e}" stroke-width="1.6" stroke-linecap="round"/><circle cx="${R(100 + c * 60)}" cy="${R(86 + s * 60)}" r="1.8" fill="${e}"/><animate attributeName="opacity" values=".3;1;.3" dur="3s" begin="${-i * .5}s" repeatCount="indefinite"/></g>`; }).join('');
    const orb = (x, y, beg) => `<g class="bob" style="animation-delay:${beg}s"><circle cx="${x}" cy="${y}" r="12" fill="url(#${u}q)" opacity=".85"/><circle cx="${x}" cy="${y}" r="4" fill="#fff"/></g>`;
    const stars = [[97, 112, 1.1], [106, 126, 1.4], [92, 142, 1], [104, 154, 1.2], [96, 168, .9], [109, 172, 1], [91, 128, .8], [101, 138, .9]].map(([x, y, r], i) => tw(x, y, r, i % 3 ? '#fff' : e, 1.4 + i * .23, -i * .37)).join('');
    const crack = 'M101 31L98 40L102 46L99 52M102 46L108 49M95 62L92 70L95 78M105 62L109 70';
    const trim = 'M66 84Q50 110 40 140Q30 166 22 178M134 84Q150 110 160 140Q170 166 178 178M100 96L112 126L116 182M100 96L88 126L84 182';
    const glow = glyph + L(trim, e, 1.2, .55) + stars + orb(39, 34, 0) + orb(161, 34, -1.3)
      + `<circle cx="100" cy="136" r="16" fill="${mx(b, '#6a5aff', .5)}" opacity=".35" filter="url(#fblur)"/>`
      + L(crack, e, 3, .35) + L(crack, e, 1, 1)
      + glowp(`<ellipse cx="93" cy="56" rx="7" ry="4.5" fill="${e}" opacity=".55" filter="url(#fblur)"/><ellipse cx="107" cy="56" rx="7" ry="4.5" fill="${e}" opacity=".55" filter="url(#fblur)"/><ellipse cx="93" cy="56" rx="2.8" ry="1.5" fill="#fff"/><ellipse cx="107" cy="56" rx="2.8" ry="1.5" fill="#fff"/>`, 2.6, .5)
      + [-150, -110, -90, -70, -30].map((deg, i) => { const t = deg * Math.PI / 180, L0 = deg === -90 ? 30 : deg === -110 || deg === -70 ? 27 : 22; return tw(100 + Math.cos(t) * (10 + L0), 52 + Math.sin(t) * (6 + L0), 1.6, e, 1.8 + i * .3, -i * .5); }).join('')
      + [[46, 98], [154, 98], [57, 60], [143, 60], [52, 140], [148, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${e}"/>`).join('')
      + rise(60, 40, 140, 1.2, e, 6, -1, 8) + rise(140, 36, 150, 1, e, 7, -4, -6) + rise(100, 20, 110, .9, '#fff', 6.5, -2.5, 5) + rise(30, 60, 170, 1, e, 8, -5.5, 6) + rise(170, 60, 170, 1, e, 7.5, -3, -6);
    return body + '<!--G-->' + glow;
  }, { mat: 'skin' });
  /* 시간의 직공: 뒤에서 도는 물레 바퀴, 두건 속 여섯 눈, 바늘을 쥔 여섯 팔, 가슴의 모래시계, 실로 된 치맛자락 (떠 있음) */
  FOE_K.weaver = Object.assign((u, a, b, e) => {
    e = e || '#ffe27a';
    const ch = mx(b, a, .35), chL = mx(a, '#ffffff', .25), hood = mx(b, '#000000', .15), wood = mx(b, '#6a5030', .45);
    const defs = `<defs>${LG(u + 'c', [[0, mx(ch, '#ffffff', .3)], [1, mx(ch, '#000000', .4)]], 1, 1)}${LG(u + 'h', [[0, mx(hood, a, .25)], [1, '#05030c']])}${RG(u + 'q', [[0, '#fff'], [.35, e], [1, e, 0]])}${LG(u + 'k', [[0, mx(wood, '#ffffff', .25)], [1, mx(wood, '#000000', .4)]], 1, 1)}${LG(u + 'y', [[0, mx(a, '#ffffff', .2), .9], [1, ch, .2]])}</defs>`;
    const C = [100, 84], WR = 62;
    let spokes = ''; for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3 + .52; spokes += limb([[C[0] + Math.cos(t) * 10, C[1] + Math.sin(t) * 10], [C[0] + Math.cos(t) * WR, C[1] + Math.sin(t) * WR]], 4, 3, 4); }
    const wheel = `<path d="${spokes}" fill="url(#${u}k)"/><circle cx="${C[0]}" cy="${C[1]}" r="${WR}" fill="none" stroke="url(#${u}k)" stroke-width="9"/><circle cx="${C[0]}" cy="${C[1]}" r="${WR - 4.5}" fill="none" stroke="#000" stroke-width="1.2" opacity=".4"/><circle cx="${C[0]}" cy="${C[1]}" r="${WR + 4.5}" fill="none" stroke="#000" stroke-width="1.2" opacity=".4"/>`
      + Array.from({ length: 16 }, (_, i) => { const t = i * Math.PI / 8; return `<circle cx="${R(C[0] + Math.cos(t) * WR)}" cy="${R(C[1] + Math.sin(t) * WR)}" r="2.4" fill="url(#${u}L)"/>`; }).join('');
    const nd = (x, y, ang, l) => { const c = Math.cos(ang), s = Math.sin(ang); return `<path d="M${R(x - s * 1.6)} ${R(y + c * 1.6)}L${R(x + c * l)} ${R(y + s * l)}L${R(x + s * 1.6)} ${R(y - c * 1.6)}Z" fill="url(#${u}L)"/><circle cx="${R(x - c * 2)}" cy="${R(y - s * 2)}" r="2.2" fill="none" stroke="url(#${u}L)" stroke-width="1.2"/>`; };
    const arm = (pts, w) => { const d = limb(pts, w, 2.4, 20); return `<path d="${d}" fill="url(#${u}c)"/>` + L(sp(pts.slice(0, -1)), chL, .9, .45) + pts.slice(1, -1).map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${R(w * .42)}" fill="url(#${u}c)"/>`).join(''); };
    const spk = (x, y, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return `<path d="M${R(x - s * 3)} ${R(y + c * 3)}L${R(x + c * 9)} ${R(y + s * 9)}L${R(x + s * 3)} ${R(y - c * 3)}Z" fill="url(#${u}c)"/>`; };
    const arms = arm([[80, 82], [60, 62], [46, 40], [38, 30]], 10) + spk(60, 62, -1.2) + nd(38, 30, -2.2, 18)
      + arm([[76, 96], [50, 102], [32, 92], [16, 84]], 9.5) + spk(50, 102, 1.9) + nd(16, 84, -2.8, 16)
      + arm([[80, 116], [58, 134], [40, 138], [24, 132]], 9) + spk(58, 134, 1.3) + nd(24, 132, 3.0, 14);
    let strands = ''; for (let i = 0; i <= 14; i++) { const t = i / 14, x0 = 76 + t * 48, x1 = 46 + t * 108 + Math.sin(i * 2.3) * 3, y1 = 170 + (i % 3) * 5 + Math.sin(i) * 3; strands += `M${R(x0)} 128Q${R((x0 + x1) / 2 + (t - .5) * 8)} 152 ${R(x1)} ${R(y1)}`; }
    const skirt = `<path d="M76 126Q100 120 124 126Q142 148 154 172Q100 182 46 172Q58 148 76 126Z" fill="url(#${u}y)" opacity=".55"/>` + L(strands, mx(a, '#ffffff', .1), 1.3, .85) + L(strands, b, .5, .5);
    const body = defs + `<ellipse cx="100" cy="186" rx="34" ry="6" fill="#000" opacity=".4"/>` + wheel
      + F(u, 'M76 80Q58 110 54 146Q52 164 44 178Q70 172 82 182Q100 174 118 182Q130 172 156 178Q148 164 146 146Q142 110 124 80Z', 'h', 'ri', .2) + L('M66 120Q62 150 58 172M134 120Q138 150 142 172M84 130L82 176M116 130L118 176', mx(a, '#ffffff', .1), 1, .25)
      + mir(arms) + arms + skirt
      + F(u, 'M74 78Q100 66 126 78L132 108Q124 130 100 136Q76 130 68 108Z', 'c', 'ri', .4)
      + `<path d="M86 86L114 86L104 104L114 122L86 122L96 104Z" fill="#0c0818" stroke="url(#${u}L)" stroke-width="2.2" stroke-linejoin="round"/>`
      + F(u, 'M72 84Q70 46 84 30Q100 14 116 30Q130 46 128 84Q114 72 100 74Q86 72 72 84Z', 'h', 'ri', .15)
      + `<path d="M84 46Q100 34 116 46Q118 64 100 72Q82 64 84 46Z" fill="#05030a"/>`
      + L('M72 84Q86 72 100 74Q114 72 128 84', chL, 1.2, .4);
    const thr = 'M38 30L58 26L100 22M16 84L36 90M24 132L42 146M162 30L142 26L100 22M184 84L164 90M176 132L158 146M38 30Q70 64 100 104Q130 64 162 30M16 84Q60 108 100 104Q140 108 184 84';
    const rimDots = Array.from({ length: 12 }, (_, i) => { const t = i * Math.PI / 6; return `<circle cx="${R(C[0] + Math.cos(t) * WR)}" cy="${R(C[1] + Math.sin(t) * WR)}" r="${i % 3 ? 1.4 : 2.6}" fill="${e}"/>`; }).join('');
    const eyes = [[93, 52, 2.6], [107, 52, 2.6], [88, 58, 1.7], [112, 58, 1.7], [96, 61, 1.5], [104, 61, 1.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${e}" opacity=".35" filter="url(#fblur)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${e}"/><circle cx="${R(x - r * .3)}" cy="${R(y - r * .3)}" r="${R(r * .35)}" fill="#fff"/>`).join('');
    const sand = `<path d="M89 89L111 89L105 97L95 97Z" fill="${e}"/><path d="M90 120L110 120L103 111L97 111Z" fill="${e}"/><path d="M100 97L100 119" stroke="${e}" stroke-width="1.2" stroke-dasharray="1.5 2.5"><animate attributeName="stroke-dashoffset" values="8;0" dur=".7s" repeatCount="indefinite"/></path>`;
    const glow = `<g>${rimDots}<circle cx="${C[0]}" cy="${C[1]}" r="${WR}" fill="none" stroke="${e}" stroke-width="1" stroke-dasharray="3 9" opacity=".8"/><animateTransform attributeName="transform" type="rotate" from="0 ${C[0]} ${C[1]}" to="360 ${C[0]} ${C[1]}" dur="24s" repeatCount="indefinite"/></g>`
      + glowp(L(thr, e, 2.6, .25) + L(thr, e, .8, .9), 2.8, .45)
      + `<circle cx="100" cy="104" r="16" fill="${e}" opacity=".3" filter="url(#fblur)"/>` + sand
      + glowp(eyes, 3.2, .6)
      + [[38, 30], [16, 84], [24, 132], [162, 30], [184, 84], [176, 132]].map(([x, y], i) => tw(x, y, 2, '#fff', 1.6 + i * .2, -i * .3)).join('')
      + sway(L('M58 172Q56 178 60 185M84 176Q86 181 82 187M116 176Q114 181 118 187M142 172Q144 178 140 185', mx(a, '#ffffff', .2), 1, .7), 100, 168, 4, 3.4)
      + rise(70, 150, 40, 1, e, 5.5, -1, 6) + rise(130, 150, 40, 1.1, e, 6, -3.6, -6) + rise(100, 170, 30, .9, '#fff', 6.4, -2, 4);
    return body + '<!--G-->' + glow;
  }, { mat: 'chitin' });
  /* 속 빈 사슴왕: 하늘을 덮는 가지뿔, 사슴 머리뼈, 털 갈기, 비어 있는 갈비뼈 속 혼불, 뿔에 매달린 영혼 등불 */
  FOE_K.stag = Object.assign((u, a, b, e) => {
    e = e || '#7affd6';
    const fur = mx(a, b, .25), furD = mx(b, '#000000', .2), moss = mx(a, '#5a7a4a', .5), bn = '#e4d8bc';
    const defs = `<defs>${RG(u + 'f', [[0, mx(a, '#ffffff', .25)], [.5, fur], [1, furD]], '45%', '25%', '80%')}${LG(u + 'b', [[0, '#fffaf0'], [.5, bn], [1, mx(bn, '#3a2a18', .55)]], 1, 1)}${RG(u + 'q', [[0, '#fff'], [.3, e], [1, e, 0]])}</defs>`;
    // 가지뿔 (재귀)
    let ant = '', tips = [];
    // (오른쪽 뿔은 왼쪽을 거울로)
    const br2 = (x, y, ang, len, w, d) => { const x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len, xm = x + Math.cos(ang - .12) * len * .5, ym = y + Math.sin(ang - .12) * len * .5; ant += limb([[x, y], [xm, ym], [x1, y1]], w, d ? w * .62 : 1.2, 8); if (!d) { tips.push([x1, y1]); return; } br2(x1, y1, ang - .28, len * .8, w * .62, d - 1); br2(xm, ym, ang + .8, len * .55, w * .5, 0); if (d === 2) br2(x1, y1, ang + .5, len * .62, w * .5, 0); };
    br2(88, 50, -2.4, 30, 13, 2); br2(92, 46, -1.75, 16, 6, 0);
    tips = tips.concat(tips.map(([x, y]) => [200 - x, y]));
    const A1 = `<path d="${ant}" fill="url(#${u}b)"/><path d="${ant}" fill="url(#${u}Pgr)" opacity=".35"/>`;
    const antlers = A1 + mir(A1);
    const leg = (x0, x1, w, sh) => `<path d="${limb([[x0, 128], [x0 + (x1 - x0) * .4, 150], [x1, 168], [x1, 182]], w, w * .55)}" fill="${sh ? furD : `url(#${u}f)`}"/><path d="M${x1 - w * .45} 178L${x1 + w * .45} 178L${x1 + w * .55} 187L${x1 - w * .55} 187Z" fill="#1a1208"/>`;
    const mane = (() => { const r = rng(7); let d = ''; for (let i = 0; i < 26; i++) { const t = i / 25, x = 48 + t * 104, y = 94 + Math.sin(t * Math.PI) * -6, l = 22 + r() * 18 - Math.abs(t - .5) * 10; d += `M${R(x)} ${R(y)}q${R((t - .5) * 10 + (r() - .5) * 6)} ${R(l * .6)} ${R((t - .5) * 14)} ${R(l)}`; } return d; })();
    const body = defs + SH(70)
      + leg(64, 56, 13, 1) + leg(136, 144, 13, 1)
      + F(u, 'M48 104Q100 90 152 104L158 134Q134 154 100 156Q66 154 42 134Z', 'f', 'fu', .5)
      + (() => { const r = rng(3); let d = ''; for (let i = 0; i < 22; i++) { const x = 46 + i * 5 + r() * 3, y0 = 130 + Math.sin(i / 21 * Math.PI) * 22, l = 5 + r() * 7; d += `M${R(x)} ${R(y0)}q${R((r() - .5) * 4)} ${R(l * .6)} ${R((r() - .5) * 3)} ${R(l)}`; } return L(d, moss, 2, .85) + L(d, mx(moss, '#ffffff', .3), .7, .4); })()
      + leg(84, 80, 15) + leg(116, 120, 15)
      + `<path d="M80 118Q100 112 120 118L118 142Q100 150 82 142Z" fill="#06100c"/>`
      + L('M82 122Q100 118 118 122M81 129Q100 125 119 129M82 136Q100 132 118 136', bn, 3, .9) + L('M100 114L100 148', bn, 3.5, .9)
      + antlers
      + F(u, 'M44 98Q50 80 76 76Q100 70 124 76Q150 80 156 98Q138 118 100 120Q62 118 44 98Z', 'f', 'fu', .55)
      + L(mane, furD, 2.2, .7) + L(mane, mx(a, '#ffffff', .3), .7, .35)
      + `<path d="M82 58Q66 50 56 58Q64 66 82 64Z" fill="url(#${u}f)"/><path d="M118 58Q134 50 144 58Q136 66 118 64Z" fill="url(#${u}f)"/>`
      + `<path d="M84 50Q100 38 116 50L119 66Q114 84 108 96L104 108L96 108L92 96Q86 84 81 66Z" fill="url(#${u}b)"/>`
      + `<path d="M86 60Q91 56 96 62Q94 70 88 70Q85 66 86 60ZM114 60Q109 56 104 62Q106 70 112 70Q115 66 114 60Z" fill="#05100c"/><path d="M97 98L100 104L103 98Z" fill="#05100c"/>`
      + L('M92 78Q100 84 108 78M94 88Q100 92 106 88', '#6a5a40', 1, .6)
      + L(sp([[56, 60], [48, 80], [52, 104], [46, 120]]), moss, 2.2, .8) + L(sp([[144, 60], [152, 82], [148, 102], [154, 118]]), moss, 2.2, .8) + L(sp([[70, 40], [66, 58], [70, 72]]), moss, 1.6, .7) + L(sp([[130, 40], [134, 58], [130, 70]]), moss, 1.6, .7);
    const lant = [[46, 44], [154, 44], [26, 30], [174, 30]].map(([x, y], i) => sway(`<path d="M${x} ${y - 8}L${x} ${y}" stroke="${bn}" stroke-width=".8" opacity=".7"/><circle cx="${x}" cy="${y + 5}" r="9" fill="url(#${u}q)" opacity=".7"/><circle cx="${x}" cy="${y + 5}" r="2.6" fill="#fff"/>`, x, y - 8, 7, 2.6 + i * .4, -i * .7)).join('');
    const glow = `<g class="flick" style="transform-origin:100px 146px"><path d="M100 146Q84 136 92 124Q94 130 98 128Q94 118 102 112Q104 122 110 124Q116 136 100 146Z" fill="${e}" opacity=".85"/><path d="M100 144Q92 136 98 128Q102 134 106 132Q108 140 100 144Z" fill="#fff" opacity=".8"/></g><circle cx="100" cy="132" r="20" fill="${e}" opacity=".25" filter="url(#fblur)"/>`
      + glowp(EY(91, 64, 3, e, 2) + EY(109, 64, 3, e, 2), 2.8, .6)
      + L('M100 46Q96 50 100 53Q104 56 100 60', e, 1.2, .75)
      + tips.slice(0, 12).map(([x, y], i) => tw(x, y, 1.6, e, 1.8 + i * .17, -i * .3)).join('')
      + lant
      + rise(64, 150, 50, 1.2, e, 5, -1, 6) + rise(136, 150, 46, 1.1, e, 5.6, -3.2, -6) + rise(100, 170, 70, 1, '#fff', 4.6, -2, 4) + rise(84, 130, 30, .9, e, 6.2, -4.6, -4);
    return body + '<!--G-->' + glow;
  }, { mat: 'fur' });
  /* 잿불 거미 여왕: 등 뒤로 솟은 용암 균열 배, 가시 왕관, 여덟 눈, 늘어진 독니, 높이 꺾인 여덟 다리 */
  FOE_K.spider = Object.assign((u, a, b, e) => {
    e = e || '#ff6a2b';
    const ch = mx(a, '#000000', .15), chL = mx(a, '#ffffff', .2);
    const defs = `<defs>${RG(u + 'c', [[0, mx(a, '#ffffff', .3)], [.45, a], [1, mx(b, '#000000', .4)]], '40%', '25%', '80%')}${LG(u + 'g', [[0, mx(a, '#ffffff', .06)], [1, mx(b, '#000000', .35)]], 1, 1)}${RG(u + 'q', [[0, '#fff'], [.3, e], [1, e, 0]])}</defs>`;
    const legs = [[[82, 112], [52, 66], [36, 120], [56, 186]], [[80, 106], [36, 52], [22, 110], [30, 182]], [[80, 100], [24, 44], [10, 96], [12, 168]], [[84, 96], [40, 30], [16, 46], [6, 74]]];
    const legD = pts => { let s = ''; for (let i = 0; i < 3; i++) s += limb([pts[i], [(pts[i][0] + pts[i + 1][0]) / 2 + (i === 0 ? -4 : 2), (pts[i][1] + pts[i + 1][1]) / 2 + (i === 0 ? -6 : 0)], pts[i + 1]], [11, 8, 5][i], [8, 5, 1.6][i], 10); return s; };
    const side = legs.map((p, i) => { const d = legD(p); return `<path d="${d}" fill="url(#${u}g)"/><path d="${d}" fill="url(#${u}Pri)" opacity=".35"/>` + [p[1], p[2]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="${i < 2 ? 5 : 4}" fill="url(#${u}c)"/>`).join('') + `<path d="M${p[1][0]} ${p[1][1] - 4}l-3 -9l6 6Z" fill="${ch}"/>`; }).join('');
    const spikes = [[-2.5, 64, 64], [-2.0, 76, 44], [-1.57, 100, 30], [-1.14, 124, 44], [-.64, 136, 64], [-1.8, 86, 34], [-1.34, 114, 34]].map(([an, x, y]) => { const c = Math.cos(an), s = Math.sin(an); return `<path d="M${R(x - s * 4)} ${R(y + c * 4)}L${R(x + c * 11)} ${R(y + s * 11)}L${R(x + s * 4)} ${R(y - c * 4)}Z" fill="${ch}"/>`; }).join('');
    const crown = [[84, 100, 9], [92, 94, 12], [100, 90, 16], [108, 94, 12], [116, 100, 9]].map(([x, y, h]) => `<path d="M${x - 4} ${y + 4}L${x} ${y - h}L${x + 4} ${y + 4}Z" fill="url(#${u}c)"/>`).join('');
    const fang = (x, s) => `<path d="M${x} 132Q${x - s * 8} 142 ${x - s * 4} 156Q${x - s * 1} 162 ${x + s * 2} 166Q${x + s * 4} 150 ${x + s * 6} 134Z" fill="url(#${u}g)"/><path d="M${x - s * 4} 156Q${x} 162 ${x + s * 2} 166L${x + s * 1} 156Z" fill="url(#${u}L)"/>`;
    const body = defs + SH(88) + side + mir(side)
      + spikes
      + F(u, 'M100 24Q148 28 150 68Q150 100 120 108L80 108Q50 100 50 68Q52 28 100 24Z', 'c', 'ri', .5)
      + F(u, 'M100 96Q132 96 134 120Q132 142 100 146Q68 142 66 120Q68 96 100 96Z', 'c', 'pl', .2)
      + crown
      + `<path d="${limb([[80, 132], [70, 144], [74, 156]], 6, 3, 8)}" fill="url(#${u}g)"/><path d="${limb([[120, 132], [130, 144], [126, 156]], 6, 3, 8)}" fill="url(#${u}g)"/>`
      + fang(92, 1) + fang(108, -1)
      + L('M60 40Q100 56 140 40M54 62Q100 80 146 62M58 86Q100 100 142 86', '#000', 1.6, .35);
    const lava = 'M100 30L96 44L102 56L94 70L100 84L96 100M96 44L82 40L72 46M102 56L118 50L128 56M94 70L76 72L64 80M100 84L118 82L132 88M82 40L74 32M128 56L140 60M64 80L56 76';
    const eyes = EY(93, 114, 4.6, e, 1) + EY(107, 114, 4.6, e, 1) + [[86, 106, 2.4], [114, 106, 2.4], [80, 116, 2], [120, 116, 2], [96, 104, 1.8], [104, 104, 1.8]].map(([x, y, r]) => EY(x, y, r, e, 2)).join('');
    const glow = glowp(`<path d="${lava}" stroke="${e}" stroke-width="5" opacity=".35" fill="none" filter="url(#fblur)"/>` + L(lava, e, 1.8, 1) + L(lava, '#ffe0a0', .6, .9) + `<circle cx="100" cy="64" r="10" fill="url(#${u}q)"/>`, 2.2, .45)
      + eyes
      + legs.map(p => [p[1], p[2]]).flat().map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${e}" opacity=".85"/><circle cx="${200 - x}" cy="${y}" r="1.6" fill="${e}" opacity=".85"/>`).join('')
      + [[88, 166, -.2], [112, 166, -1.4]].map(([x, y, beg]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${e}"><animate attributeName="cy" values="${y};${y + 18}" dur="1.6s" begin="${beg}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.6s" begin="${beg}s" repeatCount="indefinite"/></circle>`).join('')
      + L('M6 74Q4 120 8 150M194 74Q196 120 192 150M36 52Q30 30 40 14M164 52Q170 30 160 14', '#e8d8d0', .5, .35)
      + rise(70, 110, 20, 1.3, e, 3.4, -1, 6) + rise(130, 110, 18, 1.2, e, 3.8, -2.6, -6) + rise(100, 40, 12, 1, '#ffd080', 3, -.5, 4) + rise(50, 150, 60, 1.1, e, 4.2, -3.4, 5) + rise(150, 150, 60, 1.1, e, 4.6, -1.8, -5);
    return body + '<!--G-->' + glow;
  }, { mat: 'chitin' });
  /* 재의 고목: 불에 그을린 거대한 줄기, 불씨 균열, 불꽃이 이는 입, 치켜든 가지 팔, 불타는 가지 머리, 뻗은 뿌리 */
  FOE_K.treant = Object.assign((u, a, b, e) => {
    e = e || '#ffb43c';
    const bk = mx(a, '#000000', .1), chr = mx(b, '#000000', .3);
    const defs = `<defs>${LG(u + 't', [[0, mx(a, '#ffffff', .1)], [.45, mx(a, '#000000', .25)], [1, mx(b, '#000000', .3)]], 1, .3)}${RG(u + 'q', [[0, '#fff'], [.3, e], [1, e, 0]])}${RG(u + 'm2', [[0, '#fff6c0'], [.3, e], [.75, mx(e, '#a01000', .6)], [1, '#1a0400']], '50%', '40%', '60%')}</defs>`;
    const wood = (d, o) => `<path d="${d}" fill="url(#${u}t)"/><path d="${d}" fill="url(#${u}Pgr)" opacity="${o || .7}"/>`;
    const twig = (x, y, ang, len, w) => limb([[x, y], [x + Math.cos(ang) * len * .55, y + Math.sin(ang) * len * .55 - 2], [x + Math.cos(ang) * len, y + Math.sin(ang) * len]], w, .8, 6);
    // 가지 머리
    let crown = '';
    const cb = (x, y, ang, len, w, d) => { const x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len; crown += limb([[x, y], [x + Math.cos(ang + .2) * len * .5, y + Math.sin(ang + .2) * len * .5], [x1, y1]], w, d ? w * .6 : 1, 8); if (d) { cb(x1, y1, ang - .4, len * .7, w * .6, d - 1); cb(x1, y1, ang + .45, len * .66, w * .55, d - 1); } };
    cb(84, 66, -2.1, 22, 14, 3); cb(116, 66, -1.0, 22, 14, 3); cb(100, 60, -1.62, 18, 11, 2);
    const roots = [[[66, 168], [44, 178], [18, 184]], [[76, 172], [64, 184], [48, 188]], [[134, 168], [156, 176], [184, 182]], [[124, 172], [138, 184], [156, 188]], [[100, 176], [102, 188]]].map(p => limb(p, 16, 2, 10)).join('');
    const armL = limb([[66, 92], [44, 76], [30, 56], [24, 34]], 18, 9, 18), armR = limb([[134, 98], [158, 112], [172, 134], [176, 156]], 18, 9, 18);
    const clawL = twig(24, 36, -2.0, 18, 5) + twig(24, 36, -1.5, 22, 5) + twig(24, 36, -1.0, 16, 4.5) + twig(26, 40, -2.6, 14, 4);
    const clawR = twig(176, 154, 1.2, 18, 5) + twig(176, 154, 1.7, 20, 5) + twig(176, 154, 2.2, 15, 4.5) + twig(174, 150, .6, 14, 4);
    const trunk = 'M54 186Q60 150 62 120Q62 88 70 66Q84 56 100 56Q116 56 130 66Q138 88 138 120Q140 150 146 186Z';
    const body = defs + SH(90)
      + `<path d="${crown}" fill="${chr}"/><path d="${crown}" fill="url(#${u}t)" opacity=".55"/>`
      + wood(roots) + wood(armR) + wood(clawR)
      + wood(trunk)
      + `<path d="M62 140Q70 132 64 118L58 150ZM138 120Q132 132 140 150L142 126ZM88 160Q96 152 104 162L98 176Z" fill="${chr}" opacity=".85"/>`
      + wood(armL) + wood(clawL)
      + `<path d="M70 84Q84 74 98 86Q90 90 72 92ZM130 84Q116 74 102 86Q110 90 128 92Z" fill="${bk}"/>`
      + `<path d="M76 94Q86 88 94 96Q92 108 82 108Q74 104 76 94ZM124 94Q114 88 106 96Q108 108 118 108Q126 104 124 94Z" fill="#0a0402"/>`
      + `<path d="M78 120Q100 112 122 120L120 132L114 126L110 140L104 128L100 144L96 128L90 140L86 126L80 132Z" fill="#0a0402"/>`
      + L('M100 88L98 100L102 110M68 70Q76 64 84 68M132 70Q124 64 116 68', chr, 2, .8)
      + L(sp([[80, 140], [78, 156], [82, 170]]) + sp([[100, 146], [100, 160], [98, 172]]) + sp([[120, 140], [122, 156], [118, 168]]), mx(a, '#6a8040', .4), 2.4, .7);
    const fis = 'M66 150L74 138L70 128L78 118M134 148L126 136L132 124L124 112M90 66L94 76L88 84M112 66L108 76L114 82M84 176L90 164L86 154M118 178L112 166L118 156M40 70L50 80M164 120L154 116';
    const embersC = (() => { const r = rng(11); let s = ''; for (let i = 0; i < 18; i++) { const x = 40 + r() * 120, y = 18 + r() * 44; s += `<circle cx="${R(x)}" cy="${R(y)}" r="${R(1 + r() * 1.6)}" fill="${i % 3 ? e : '#ffe6a0'}"><animate attributeName="opacity" values=".2;1;.2" dur="${R(1.2 + r() * 1.6)}s" begin="${R(-r() * 2)}s" repeatCount="indefinite"/></circle>`; } return s; })();
    const smoke = [[80, 54, 0], [120, 50, -2], [100, 46, -4]].map(([x, y, b2]) => `<circle cx="${x}" cy="${y}" r="7" fill="#6a6058" opacity="0"><animate attributeName="cy" values="${y};${y - 28}" dur="6s" begin="${b2}s" repeatCount="indefinite"/><animate attributeName="r" values="4;11" dur="6s" begin="${b2}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.35;0" dur="6s" begin="${b2}s" repeatCount="indefinite"/></circle>`).join('');
    const glow = smoke + embersC
      + glowp(`<path d="${fis}" stroke="${e}" stroke-width="4.5" opacity=".35" fill="none" filter="url(#fblur)"/>` + L(fis, e, 1.6, 1) + L(fis, '#fff0c0', .5, .9), 2.6, .4)
      + `<g class="flick" style="transform-origin:100px 140px"><path d="M82 124Q100 118 118 124L114 130L110 138L104 130L100 142L96 130L90 138L86 130Z" fill="url(#${u}m2)"/></g><ellipse cx="100" cy="128" rx="22" ry="10" fill="${e}" opacity=".3" filter="url(#fblur)"/>`
      + glowp(EY(85, 100, 3.6, e, 2) + EY(115, 100, 3.6, e, 2), 2, .6)
      + rise(60, 150, 30, 1.3, e, 4, -1, 6) + rise(140, 150, 28, 1.2, e, 4.4, -2.8, -6) + rise(100, 120, 10, 1.1, '#ffe6a0', 3.6, -.4, 4) + rise(30, 60, 10, 1, e, 3.2, -1.9, 3) + rise(170, 130, 40, 1, e, 3.8, -3.3, -3);
    return body + '<!--G-->' + glow;
  }, { mat: 'bark' });
  /* 익사한 왕: 산호가 자란 녹슨 왕관, 반쯤 드러난 머리뼈, 미역 수염, 소라 어깨, 따개비 붙은 젖은 망토, 미늘 작살 */
  FOE_K.king = Object.assign((u, a, b, e) => {
    e = e || '#aaffee';
    const rb = mx(a, b, .45), sk = mx(a, '#b8c4ac', .5), kelp = mx(a, '#3a6a2a', .5), coral = mx('#e07a6a', a, .25), gold = mx('#b89a48', a, .35);
    const defs = `<defs>${LG(u + 'r', [[0, mx(rb, '#ffffff', .15)], [.5, rb], [1, mx(b, '#000000', .3)]])}${RG(u + 'k', [[0, mx(sk, '#ffffff', .35)], [.6, sk], [1, mx(sk, '#000000', .45)]], '40%', '30%', '70%')}${LG(u + 'g', [[0, mx(gold, '#ffffff', .45)], [.5, gold], [1, mx(gold, '#000000', .6)]], 1, 1)}${RG(u + 'q', [[0, '#fff'], [.35, e], [1, e, 0]])}${RG(u + 'h', [[0, mx(a, '#ffffff', .4)], [.6, a], [1, mx(b, '#000000', .2)]], '35%', '30%', '75%')}</defs>`;
    const hem = (() => { let d = ''; for (let i = 0; i <= 14; i++) d += `L${R(170 - i * 140 / 14)} ${R(180 + (i % 2) * 7 + (i % 3) * 2)}`; return d; })();
    const robe = `M62 84Q100 74 138 84Q150 120 158 150Q164 168 170 180${hem}Q36 168 42 150Q50 120 62 84Z`;
    const shell = (cx, cy, s) => { let d = '', ring = ''; for (let i = 0; i < 26; i++) { const t = i / 25 * 4.4 * Math.PI, r = 2 + 19 * Math.pow(i / 25, 1.4); d += `${i ? 'L' : 'M'}${R(cx + s * Math.cos(t) * r)} ${R(cy + Math.sin(t) * r * .9)}`; } for (let i = 0; i < 8; i++) { const t = 2.4 * Math.PI + i * .5, r = 2 + 19 * Math.pow((t / (4.4 * Math.PI)), 1.4); ring += `M${R(cx + s * Math.cos(t) * r * .5)} ${R(cy + Math.sin(t) * r * .45)}L${R(cx + s * Math.cos(t) * r)} ${R(cy + Math.sin(t) * r * .9)}`; } return `<ellipse cx="${cx}" cy="${cy}" rx="21" ry="19" fill="url(#${u}h)"/>` + L(d, mx(b, '#000000', .2), 1.8, .7) + L(ring, mx(b, '#000000', .2), 1.2, .5) + L(d, '#ffffff', .6, .25); };
    const barn = (x, y) => [0, 1, 2].map(i => `<circle cx="${R(x + (i - 1) * 4)}" cy="${R(y + (i % 2) * 3)}" r="2.6" fill="${mx(sk, '#ffffff', .2)}"/><circle cx="${R(x + (i - 1) * 4)}" cy="${R(y + (i % 2) * 3)}" r="1" fill="#1a2a28"/>`).join('');
    const kelpS = (pts, w) => `<path d="${limb(pts, w, 1.2, 14)}" fill="${kelp}"/>`;
    const crown = `M74 46L72 22L80 34L86 16L94 32L100 12L106 32L114 16L120 34L128 22L126 46Q100 40 74 46Z`;
    const coralB = L(sp([[80, 34], [76, 24], [70, 20]]) + sp([[78, 27], [82, 20]]) + sp([[120, 34], [126, 24], [132, 22]]) + sp([[125, 26], [122, 18]]), coral, 2.6) + L(sp([[74, 30], [70, 22]]), coral, 1.8);
    const body = defs + SH(80)
      + `<path d="M158 30L162 30L163 186L157 186Z" fill="url(#${u}g)"/><path d="M160 14L168 34L163 30L163 42L157 42L157 30L152 34Z" fill="url(#${u}L)"/><path d="M152 34L148 28M168 34L172 28" stroke="url(#${u}L)" stroke-width="2.5"/>`
      + F(u, robe, 'r', 'ri', .2)
      + L('M70 100Q62 140 52 176M84 96L80 180M116 96L120 180M130 100Q138 140 148 176', mx(b, '#000000', .3), 1.6, .5)
      + `<path d="M82 92L100 100L118 92L114 130Q100 140 86 130Z" fill="${mx(b, '#000000', .3)}"/>` + L('M86 100L100 108L114 100M88 112L100 120L112 112', gold, 1.6, .7)
      + kelpS([[64, 92], [58, 120], [66, 150], [60, 176]], 6) + kelpS([[136, 92], [142, 124], [134, 150], [140, 178]], 6)
      + barn(60, 140) + barn(138, 160) + barn(78, 166) + barn(126, 120)
      + `<path d="${limb([[66, 96], [52, 112], [44, 128]], 16, 12)}" fill="url(#${u}r)"/><ellipse cx="44" cy="130" rx="7" ry="6" fill="url(#${u}k)"/>`
      + `<path d="${limb([[134, 96], [150, 108], [160, 118]], 16, 12)}" fill="url(#${u}r)"/><ellipse cx="160" cy="120" rx="7" ry="7" fill="url(#${u}k)"/><path d="M155 116L165 116M155 121L165 121" stroke="#2a3a30" stroke-width="1"/>`
      + shell(56, 86, 1) + shell(144, 86, -1)
      + `<path d="M68 90Q60 64 72 42L84 58Q100 50 116 58L128 42Q140 64 132 90Z" fill="url(#${u}r)"/>` + L('M68 90Q60 64 72 42L84 58M132 90Q140 64 128 42L116 58', gold, 1.4, .7)
      + `<path d="M84 52Q86 38 100 38Q114 38 116 52L115 72Q110 90 100 94Q90 90 85 72Z" fill="url(#${u}k)"/>`
      + `<path d="M86 70Q92 76 94 86L90 82ZM114 70Q108 76 106 86L110 82Z" fill="#000" opacity=".25"/><path d="M86 56Q93 52 98 60Q95 68 88 67Q84 62 86 56ZM114 56Q107 52 102 60Q105 68 112 67Q116 62 114 56Z" fill="#061210"/><path d="M98 72L100 77L102 72Z" fill="#061210"/>`
      + `<path d="M92 84L108 84L106 89L94 89Z" fill="${mx(sk, '#000000', .25)}"/>` + L('M95 84L95 89M98.5 84L98.5 89M102 84L102 89M105 84L105 89', '#0a1412', .8, .8)
      + [[88, 86], [94, 90], [100, 92], [106, 90], [112, 86]].map(([x, y], i) => kelpS([[x, y], [x + (i - 2) * 2, y + 16], [x + (i - 2) * 3 + (i % 2 ? 3 : -3), y + 34]], 6)).join('')
      + coralB + F(u, crown, 'g', 'pl', .2) + L('M76 42Q100 36 124 42', '#3a2a10', 1.4, .6)
      + [[86, 16], [100, 12], [114, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y + 2}" r="2.6" fill="#eef4f0"/>`).join('');
    const bub = [[44, 118, 0], [100, 40, -1.4], [70, 150, -2.6], [130, 140, -.8], [150, 60, -3.2], [30, 160, -1.9]].map(([x, y, b2], i) => `<circle cx="${x}" cy="${y}" r="${1.5 + i % 3}" fill="none" stroke="${e}" stroke-width=".8"><animate attributeName="cy" values="${y};${y - 40}" dur="${3 + i * .4}s" begin="${b2}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${3 + i * .4}s" begin="${b2}s" repeatCount="indefinite"/></circle>`).join('');
    const drip = [[64, 176, -.3], [96, 186, -1.1], [134, 180, -.7], [160, 132, -1.6]].map(([x, y, b2]) => `<ellipse cx="${x}" cy="${y}" rx="1.2" ry="2" fill="${e}"><animate attributeName="cy" values="${y};${y + 8}" dur="1.4s" begin="${b2}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.4s" begin="${b2}s" repeatCount="indefinite"/></ellipse>`).join('');
    const glow = `<g class="bob"><circle cx="44" cy="114" r="14" fill="url(#${u}q)" opacity=".8"/><circle cx="44" cy="114" r="6" fill="${e}" opacity=".7"/><circle cx="42" cy="112" r="2" fill="#fff"/></g>`
      + glowp(EY(92, 61, 3, e, 2) + EY(108, 61, 3, e, 2), 3, .55)
      + `<ellipse cx="100" cy="186" rx="60" ry="5" fill="none" stroke="${e}" stroke-width=".8" opacity="0"><animate attributeName="rx" values="40;76" dur="3s" repeatCount="indefinite"/><animate attributeName="opacity" values=".6;0" dur="3s" repeatCount="indefinite"/></ellipse>`
      + [[86, 16], [100, 12], [114, 16]].map(([x, y], i) => tw(x, y + 2, 1.4, '#fff', 2 + i * .4, -i * .6)).join('')
      + L('M86 100L100 108L114 100', e, .8, .5) + tw(160, 14, 1.8, e, 1.6, 0)
      + bub + drip;
    return body + '<!--G-->' + glow;
  }, { mat: 'skin' });
  /* 조수의 짐승: 물결을 뚫고 솟은 비늘 목, 지느러미 부채가 달린 머리, 벌린 턱, 빛나는 점 무늬, 물 위의 똬리 */
  FOE_K.serpent = Object.assign((u, a, b, e) => {
    e = e || '#ffe27a';
    const bl = mx(a, '#ffffff', .2), belly = mx(a, '#e8d8a8', .55), fin = mx(a, '#7ad0e0', .3), wv = mx(a, '#0a3050', .45);
    const defs = `<defs>${RG(u + 'c', [[0, mx(a, '#ffffff', .35)], [.5, a], [1, mx(b, '#000000', .25)]], '35%', '30%', '80%')}${LG(u + 'f', [[0, mx(fin, '#ffffff', .3), .95], [1, mx(a, b, .5), .85]], 1, 1)}${LG(u + 'w', [[0, mx(wv, '#9ae0ff', .35)], [.4, wv], [1, mx(b, '#000000', .4)]])}${LG(u + 'y', [[0, mx(belly, '#ffffff', .3)], [1, mx(belly, '#000000', .35)]], 1, 0)}</defs>`;
    const coil = (pts, w) => { const d = limb(pts, w, w * .85, 22); return `<path d="${d}" fill="url(#${u}c)"/><path d="${d}" fill="url(#${u}Psc)" opacity=".5"/>`; };
    const HT = 'translate(100 64) scale(1.2) translate(-100 -56)';
    const neckP = [[100, 188], [88, 156], [112, 120], [100, 96], [100, 80]];
    const neck = limb(neckP, 50, 38, 26);
    const bellyD = limb(neckP.map(([x, y]) => [x + 5, y]), 22, 18, 26);
    let dors = ''; for (let i = 1; i < 9; i++) { const t = i / 10, p = cr(neckP, t), q = cr(neckP, t + .02); const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), w = 20 - t * 8; const bx = p[0] + dy / l * w * -1, by = p[1] - dx / l * w * -1; dors += `M${R(bx)} ${R(by)}l${R(-10 - (i % 2) * 4)} ${R(-4)}l${R(6)} ${R(8)}Z`; }
    const finFan = (s) => { const P = [[76, 46], [44, 22], [52, 38], [30, 34], [46, 50], [26, 58], [48, 62], [74, 60]]; const pts = P.map(([x, y]) => [s < 0 ? 200 - x : x, y]); return `<path d="${poly(pts)}" fill="url(#${u}f)"/>` + L(pts.filter((_, i) => i % 2 === 1 || i === 4).map(p => `M${s < 0 ? 126 : 74} 52L${p[0]} ${p[1]}`).join(''), mx(b, '#000000', .2), 1.4, .6); };
    const teethU = [82, 88, 94, 100, 106, 112, 118].map((x, i) => `<path d="M${x - 2.4} ${68 + Math.abs(i - 3) * -1}L${x} ${76 - Math.abs(i - 3)}L${x + 2.4} ${68 + Math.abs(i - 3) * -1}Z" fill="#f0ead8"/>`).join('');
    const teethL = [86, 93, 100, 107, 114].map((x, i) => `<path d="M${x - 2.2} ${86 - Math.abs(i - 2) * 3}L${x} ${79 - Math.abs(i - 2) * 3}L${x + 2.2} ${86 - Math.abs(i - 2) * 3}Z" fill="#f0ead8"/>`).join('');
    const wave = (y, amp, ph) => { let d = `M4 189Q4 ${y} 12 ${y}`; for (let x = 12; x < 188; x += 22) { const k = Math.sin(Math.PI * (x + 11) / 200); d += `Q${x + 11} ${R(y - amp * k * (1 + .4 * Math.sin(x * .07 + ph)))} ${Math.min(188, x + 22)} ${y}`; } return d + `Q196 ${y} 196 189Q100 194 4 189Z`; };
    const body = defs + SH(92)
      + coil([[14, 178], [20, 140], [44, 124], [64, 144], [70, 180]], 26) + coil([[130, 180], [136, 144], [160, 124], [182, 140], [188, 176]], 28)
      + `<path d="${dors}" fill="url(#${u}f)"/>`
      + `<path d="${neck}" fill="url(#${u}c)"/><path d="${neck}" fill="url(#${u}Psc)" opacity=".55"/><path d="${bellyD}" fill="url(#${u}y)"/><path d="${bellyD}" fill="url(#${u}Pri)" opacity=".55"/>`
      + `<g transform="${HT}">` + finFan(1) + finFan(-1)
      + `<path d="M86 34Q78 22 66 16Q76 18 90 30ZM114 34Q122 22 134 16Q124 18 110 30Z" fill="url(#${u}L)"/>`
      + `<path d="M80 70Q100 100 120 70L118 82Q100 102 82 82Z" fill="url(#${u}c)"/><path d="M82 70Q100 92 118 70Q100 76 82 70Z" fill="#1a0610"/>` + teethL
      + `<path d="M72 58Q70 34 100 28Q130 34 128 58L122 70Q100 78 78 70Z" fill="url(#${u}c)"/><path d="M72 58Q70 34 100 28Q130 34 128 58L122 70Q100 78 78 70Z" fill="url(#${u}Psc)" opacity=".45"/>` + teethU
      + `<path d="M84 46Q90 40 96 46L94 52Q88 54 84 50ZM116 46Q110 40 104 46L106 52Q112 54 116 50Z" fill="#06101a"/>`
      + L('M96 62Q98 66 96 68M104 62Q102 66 104 68', '#06101a', 1.4, .7) + '</g>'
      + `<path d="${wave(162, 12, 0)}" fill="url(#${u}w)" opacity=".9"/><path d="${wave(174, 9, 2)}" fill="url(#${u}w)"/>`;
    const spots = []; for (let i = 0; i < 8; i++) { const t = .26 + i * .085, p = cr(neckP, t); spots.push([p[0] - 12 + (i % 2) * 2, p[1]], [p[0] + 14, p[1] + 2]); }
    const foam = (y, ph, dur, amp) => { let d = `M12 ${y}`; for (let x = 12; x < 188; x += 22) { const k = Math.sin(Math.PI * (x + 11) / 200); d += `Q${x + 11} ${R(y - amp * k * (1 + .4 * Math.sin(x * .07 + ph)))} ${Math.min(188, x + 22)} ${y}`; } return `<path d="${d}" stroke="#e8fbff" stroke-width="1.6" fill="none" opacity=".75"><animateTransform attributeName="transform" type="translate" values="0 0;-6 1;0 0" dur="${dur}s" repeatCount="indefinite"/></path>`; };
    const spray = [[30, 150, -.2], [64, 140, -1.1], [140, 140, -.6], [172, 150, -1.5], [100, 156, -2]].map(([x, y, b2], i) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#e8fbff"><animate attributeName="cy" values="${y};${y - 14};${y}" dur="1.8s" begin="${b2}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="1.8s" begin="${b2}s" repeatCount="indefinite"/></circle>`).join('');
    const glow = glowp(spots.map(([x, y], i) => `<circle cx="${R(x)}" cy="${R(y)}" r="${i % 3 ? 1.6 : 2.2}" fill="${e}"/>`).join('') + [[40, 134], [52, 132], [150, 134], [164, 132], [30, 150], [176, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${e}"/>`).join(''), 2.4, .4)
      + `<g transform="${HT}">` + glowp(EY(90, 47, 3.4, e, 1) + EY(110, 47, 3.4, e, 1), 2.6, .6)
      + `<ellipse cx="100" cy="80" rx="12" ry="5" fill="${mx(e, '#ff6030', .4)}" opacity=".35" filter="url(#fblur)"/>` + '</g>'
      + foam(162, 0, 3.2, 12) + foam(174, 2, 2.6, 9) + spray
      + `<path d="M74 112Q72 122 76 132" stroke="#bfefff" stroke-width="1" fill="none" opacity=".6"><animate attributeName="opacity" values=".7;0" dur="1.5s" repeatCount="indefinite"/></path>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'skin' });
  /* 녹슨 거상: 리벳 박힌 판갑, 가슴의 화로 창살, 등의 굴뚝 두 개, 피스톤 주먹, 사슬 철퇴, 빛나는 관절 */
  FOE_K.colossus = Object.assign((u, a, b, e) => {
    e = e || '#ff8a2b';
    const ir = mx(a, '#5a5a60', .35), rust = mx(a, '#b0502a', .3), dkI = mx(b, '#000000', .2);
    const defs = `<defs>${RG(u + 'i', [[0, mx(ir, '#ffffff', .4)], [.45, ir], [1, mx(b, '#000000', .3)]], '35%', '25%', '85%')}${LG(u + 'p', [[0, mx(ir, '#ffffff', .25)], [.5, ir], [1, dkI]], 1, 0)}${RG(u + 'q', [[0, '#fff'], [.3, e], [1, e, 0]])}${LG(u + 'h', [[0, '#fff3c0'], [.4, e], [1, mx(e, '#7a1000', .6)]])}</defs>`;
    const plate = (d, pat) => F(u, d, 'i', pat || 'pl', .45) + `<path d="${d}" fill="${rust}" opacity=".18"/>`;
    const rv = pts => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="url(#${u}L)"/>`).join('');
    const pipe = (x0, x1, y0, y1, w) => `<path d="${limb([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]], w, w, 6)}" fill="url(#${u}p)"/><ellipse cx="${x1}" cy="${y1}" rx="${w * .62}" ry="3" fill="${dkI}"/><ellipse cx="${x1}" cy="${y1 + 4}" rx="${w * .6}" ry="2.4" fill="none" stroke="url(#${u}L)" stroke-width="2"/>`;
    const chain = (() => { let s = ''; for (let i = 0; i < 5; i++) { const y = 142 + i * 6; s += `<ellipse cx="${172 - i * 1.5}" cy="${y}" rx="${i % 2 ? 2 : 3.4}" ry="3.6" fill="none" stroke="url(#${u}L)" stroke-width="2"/>`; } return s; })();
    const body = defs + SH(90)
      + pipe(70, 62, 66, 30, 13) + pipe(130, 140, 66, 32, 12)
      + plate('M64 140L94 140L96 172L100 182L60 184L62 170Z') + plate('M106 140L136 140L138 170L140 184L100 182L104 172Z')
      + `<path d="M56 176L98 176L100 188L54 188ZM102 176L144 176L146 188L100 188Z" fill="url(#${u}p)"/>`
      + plate('M58 70Q100 54 142 70L150 112L138 142L100 150L62 142L50 112Z')
      + `<path d="M80 92L120 92L118 128Q100 136 82 128Z" fill="#120806"/>` + L('M86 94L86 128M93 94L93 131M100 94L100 132M107 94L107 131M114 94L114 128', '#3a2418', 3)
      + L('M82 92L118 92', '#3a2418', 3) + rv([[62, 78], [138, 78], [56, 110], [144, 110], [70, 136], [130, 136], [100, 146]])
      + `<path d="M76 70Q88 64 100 64Q112 64 124 70L120 82Q100 78 80 82Z" fill="${dkI}" opacity=".5"/>`
      + `<path d="${limb([[40, 92], [32, 112], [28, 130]], 22, 18)}" fill="url(#${u}p)"/>` + `<path d="M18 126L40 124L42 150L16 152Z" fill="url(#${u}p)"/>` + L('M20 132L40 130M20 140L40 138', dkI, 1.4, .7)
      + plate('M10 150Q14 138 30 138Q46 138 50 150L50 168Q46 180 30 180Q14 180 10 168Z') + L('M12 160L48 160M20 150L20 178M30 150L30 180M40 150L40 178', dkI, 1.4, .6)
      + `<path d="${limb([[160, 92], [168, 112], [172, 128]], 22, 18)}" fill="url(#${u}p)"/>` + plate('M160 126Q172 120 182 128L182 144L162 144Z')
      + chain + `<circle cx="164" cy="168" r="17" fill="url(#${u}i)"/><circle cx="164" cy="168" r="17" fill="url(#${u}Pcr)" opacity=".4"/>`
      + [[0, -1], [1, 0], [0, 1], [-1, 0], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]].map(([c, s]) => `<path d="M${R(164 + c * 16 - s * 3)} ${R(168 + s * 16 + c * 3)}L${R(164 + c * 24)} ${R(168 + s * 24)}L${R(164 + c * 16 + s * 3)} ${R(168 + s * 16 - c * 3)}Z" fill="url(#${u}L)"/>`).join('')
      + plate('M24 76Q30 56 52 56Q70 58 74 76L70 100Q50 108 30 102Z') + plate('M126 76Q130 58 148 56Q170 56 176 76L170 102Q150 108 130 100Z')
      + L('M30 78Q50 70 72 80M28 90Q50 82 72 92M128 80Q150 70 172 78M128 92Q150 82 172 90', dkI, 1.6, .6) + rv([[40, 64], [160, 64], [32, 96], [168, 96]])
      + plate('M84 46Q100 38 116 46L118 70Q100 78 82 70Z', 'cr') + `<path d="M86 56L114 56L114 62L86 62Z" fill="#0a0504"/>` + L('M92 66L92 72M100 66L100 72M108 66L108 72', '#0a0504', 2.4) + ``
      + `<path d="M84 46L78 34L86 42M116 46L122 34L114 42" stroke="url(#${u}L)" stroke-width="3" fill="none"/>`;
    const sparks = [[62, 30], [140, 32]].map(([x, y], j) => [0, 1, 2].map(i => `<circle cx="${x}" cy="${y}" r="1.2" fill="${i ? e : '#fff2c0'}"><animate attributeName="cy" values="${y};${y - 14}" dur="${1.2 + i * .3}s" begin="${-i * .4 - j * .2}s" repeatCount="indefinite"/><animate attributeName="cx" values="${x};${x + (i - 1) * 6}" dur="${1.2 + i * .3}s" begin="${-i * .4 - j * .2}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="${1.2 + i * .3}s" begin="${-i * .4 - j * .2}s" repeatCount="indefinite"/></circle>`).join('')).join('');
    const smoke = [[62, 30, 0], [140, 32, -2.5], [62, 30, -4], [140, 32, -1]].map(([x, y, b2]) => `<circle cx="${x}" cy="${y}" r="5" fill="#5a5048" opacity="0"><animate attributeName="cy" values="${y};${y - 10}" dur="5s" begin="${b2}s" repeatCount="indefinite"/><animate attributeName="r" values="3;7" dur="5s" begin="${b2}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.4;0" dur="5s" begin="${b2}s" repeatCount="indefinite"/></circle>`).join('');
    const joints = [[28, 130], [172, 128], [78, 142], [122, 142], [100, 150]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="${e}" opacity=".35" filter="url(#fblur)"/>` + tw(x, y, 2, e, 1.8 + i * .2, -i * .3)).join('');
    const glow = smoke + sparks
      + glowp(`<path d="M82 94L118 94L116 127Q100 134 84 127Z" fill="url(#${u}h)" opacity=".9"/>` + L('M86 94L86 128M93 94L93 131M100 94L100 132M107 94L107 131M114 94L114 128', '#2a1008', 3, .9) + `<ellipse cx="100" cy="112" rx="34" ry="26" fill="${e}" opacity=".3" filter="url(#fblur)"/>`, 1.8, .55)
      + glowp(`<path d="M87 57L113 57L113 61L87 61Z" fill="${e}"/><ellipse cx="100" cy="60" rx="18" ry="6" fill="${e}" opacity=".45" filter="url(#fblur)"/>`, 2.4, .6)
      + joints + `<circle cx="164" cy="168" r="4" fill="${e}" opacity=".8"/>`;
    return body + '<!--G-->' + glow;
  }, { mat: 'metal' });
})();
