'use strict';
/* 적 그림 추가 묶음 4 — 가라앉은 성채(2막) 13종 전용 그림 (접두사 q_)
   200×200, 바닥 y≈186. 각 함수는 몸체 + '<!--G-->' + 빛나는 층을 돌려줍니다.
   ${u}M 본체, ${u}D 어두운 쪽, ${u}L 뼈·금속, ${u}P.. 결 무늬, fblur 흐림 필터를 씁니다. */
(function () {
  if (typeof FOE_K === 'undefined') return;
  /* ── 공통 도구 (이 파일 안에서만) ── */
  const f1 = v => Math.round(v * 10) / 10;
  const rng = seed => { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
  const EY = (x, y, r, c, sl) => `<circle cx="${x}" cy="${y}" r="${f1(r * 3.2)}" fill="${c}" opacity=".3" filter="url(#fblur)"/><ellipse cx="${x}" cy="${y}" rx="${f1(sl ? r * .5 : r)}" ry="${r}" fill="${c}"/><circle cx="${f1(x - r * .25)}" cy="${f1(y - r * .3)}" r="${f1(r * .38)}" fill="#fff" opacity=".95"/>`;
  const SH = (w, cx) => `<ellipse cx="${cx || 100}" cy="186" rx="${w}" ry="8" fill="#000" opacity=".55"/>`;
  const mir = s => `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
  const rim = (d, w, op) => `<path d="${d}" stroke="#fff" stroke-width="${w || 2}" stroke-opacity="${op || .35}" fill="none" stroke-linecap="round"/>`;
  const LG = (id, stops, x2, y2) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2 == null ? 0 : x2}" y2="${y2 == null ? 1 : y2}">${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('')}</linearGradient>`;
  const RG = (id, stops, cx, cy, r) => `<radialGradient id="${id}" cx="${cx || '50%'}" cy="${cy || '50%'}" r="${r || '50%'}">${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('')}</radialGradient>`;
  const dots = (seed, n, cx, cy, rx, ry, rmin, rmax, c, op, hi) => { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const t = r() * 6.283, d = Math.sqrt(r()); const x = cx + Math.cos(t) * rx * d, y = cy + Math.sin(t) * ry * d, rr = rmin + r() * (rmax - rmin); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${c}" opacity="${op}"/>`; if (hi) s += `<circle cx="${f1(x - rr * .3)}" cy="${f1(y - rr * .3)}" r="${f1(rr * .35)}" fill="#fff" opacity=".45"/>`; } return s; };
  // 3차 베지어를 n점으로
  const bez = (p0, p1, p2, p3, n) => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n, m = 1 - t; out.push([m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0], m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1]]); } return out; };
  // 점열을 따라 굵기가 변하는 띠(촉수·잎·꼬리)
  const ribbon = (pts, w0, w1, wav, pf) => {
    const L = [], R = [], n = pts.length - 1;
    for (let i = 0; i <= n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const t = i / n; let w = (w0 + (w1 - w0) * t) / 2 * (pf ? pf(t) : 1); if (wav) w *= 1 + Math.sin(i * 1.9) * wav;
      L.push([pts[i][0] - ty * w, pts[i][1] + tx * w]); R.push([pts[i][0] + ty * w, pts[i][1] - tx * w]);
    }
    return 'M' + L.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'L' + R.reverse().map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';
  };
  const pline = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
  // 따개비: 작은 원뿔 + 구멍
  const barn = (seed, n, cx, cy, rx, ry, sz) => { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const t = r() * 6.283, d = Math.sqrt(r()); const x = f1(cx + Math.cos(t) * rx * d), y = f1(cy + Math.sin(t) * ry * d), q = f1((sz || 3.4) * (.6 + r() * .7)); s += `<circle cx="${x}" cy="${y}" r="${q}" fill="#cfc8b4"/><circle cx="${x}" cy="${y}" r="${f1(q * .72)}" fill="#8a8270"/><circle cx="${x}" cy="${y}" r="${f1(q * .38)}" fill="#1a1410"/><path d="M${f1(x - q * .7)} ${f1(y - q * .5)}A${q} ${q} 0 0 1 ${f1(x + q * .5)} ${f1(y - q * .8)}" stroke="#fff" stroke-width=".7" opacity=".6" fill="none"/>`; } return s; };
  // 거품(빛나는 층, spore로 떠오름)
  const bubbles = (seed, n, cx, cy, rx, ry, c) => { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const x = f1(cx + (r() - .5) * 2 * rx), y = f1(cy + (r() - .5) * 2 * ry), q = f1(1.2 + r() * 2.6); s += `<g class="spore" style="animation-delay:-${f1(r() * 3)}s"><circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="${c}" stroke-width=".9" opacity=".7"/><circle cx="${f1(x - q * .35)}" cy="${f1(y - q * .35)}" r="${f1(q * .3)}" fill="#fff" opacity=".8"/></g>`; } return s; };
  // 물방울(빛나는 층)
  const drip = (x, y, s, c, op) => `<path d="M${x} ${y} Q${f1(x + 2.6 * s)} ${f1(y + 5 * s)} ${x} ${f1(y + 6.4 * s)} Q${f1(x - 2.6 * s)} ${f1(y + 5 * s)} ${x} ${y}Z" fill="${c}" opacity="${op || .7}"/>`;
  const spark = (x, y, r, c, op) => `<path d="M${x} ${f1(y - r)}L${f1(x + r * .2)} ${f1(y - r * .2)}L${f1(x + r)} ${y}L${f1(x + r * .2)} ${f1(y + r * .2)}L${x} ${f1(y + r)}L${f1(x - r * .2)} ${f1(y + r * .2)}L${f1(x - r)} ${y}L${f1(x - r * .2)} ${f1(y - r * .2)}Z" fill="${c}" opacity="${op == null ? 1 : op}"/>`;
  // 가시: (x,y)에서 각도 a로 길이 l
  const thorn = (x, y, a, l, w, fill) => { const c = Math.cos(a), s = Math.sin(a), px = -s, py = c; return `<path d="M${f1(x + px * w)} ${f1(y + py * w)}L${f1(x + c * l)} ${f1(y + s * l)}L${f1(x - px * w)} ${f1(y - py * w)}Z" fill="${fill}"/>`; };
  // 칼날: (x0,y0) 밑동 → (x1,y1) 끝, 너비 w, 이 빠진 홈 n개
  const blade = (x0, y0, x1, y1, w, nicks, curve) => {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, px = -uy, py = ux;
    const A = [], B = [], N = 14;
    for (let i = 0; i <= N; i++) {
      const t = i / N, bend = (curve || 0) * Math.sin(t * 3.14) * l * .12, hw = w / 2 * (t < .78 ? 1 : (1 - t) / .22);
      const cx = x0 + dx * t + px * bend, cy = y0 + dy * t + py * bend;
      let nk = 0; if (nicks && i > 1 && i < N - 2 && i % Math.max(1, Math.round(N / (nicks + 1))) === 0) nk = w * .28;
      A.push([cx + px * (hw - nk), cy + py * (hw - nk)]); B.push([cx - px * hw, cy - py * hw]);
    }
    return pline(A) + 'L' + B.reverse().map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';
  };
  const RUST = '#8a4e22', DROWN = '#8fae9e';

  const K = {
    /* 익사한 병사: 퉁퉁 불은 몸, 챙 넓은 투구, 녹슨 갑옷, 두 손에 든 이 빠진 칼 */
    q_soldier: Object.assign((u, a, b, e) => {
      e = e || '#9effe1';
      const defs = `<defs>${LG(u + 'qr', [[0, '#c07a34', .95], [1, '#5a2a10', .25]])}${LG(u + 'qb', [[0, '#e6efe8'], [.45, '#93aaa4'], [1, '#3c4a48']], 1, 0)}${LG(u + 'qf', [[0, '#6a8a7c'], [1, '#22342e']])}${LG(u + 'qt', [[0, '#40567a'], [1, '#121a2a']])}</defs>`;
      const leg = (x, s) => `<path d="M${x} 144 L${x - 6 * s} 172 Q${x - 8 * s} 180 ${x - 18 * s} 184 L${x + 10 * s} 186 Q${x + 12 * s} 176 ${x + 14 * s} 150Z" fill="url(#${u}D)"/><path d="M${x - 4 * s} 168 Q${x + 4 * s} 162 ${x + 12 * s} 168 L${x + 11 * s} 178 Q${x + 4 * s} 174 ${x - 5 * s} 178Z" fill="url(#${u}M)"/><circle cx="${x + 4 * s}" cy="158" r="7" fill="url(#${u}M)"/><circle cx="${x + 2 * s}" cy="156" r="2.2" fill="#fff" opacity=".35"/>`;
      const torso = 'M70 90 Q54 112 62 140 Q100 154 138 140 Q146 112 130 90 Q100 80 70 90Z';
      const tab = 'M84 94 L116 94 L118 160 L112 154 L108 168 L102 156 L96 170 L90 156 L84 164Z';
      const sw = blade(158, 84, 190, 14, 11, 4, -.3);
      return `${defs}${SH(56)}${leg(80, 1)}${leg(120, -1)}
<path d="M64 100 Q50 116 52 132" stroke="url(#${u}D)" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M64 100 Q50 116 52 132" stroke="url(#${u}Psc)" stroke-width="16" stroke-linecap="round" fill="none" opacity=".8"/>
<path d="${torso}" fill="url(#${u}M)"/><path d="${torso}" fill="url(#${u}Ppl)" opacity=".5"/>
<path d="M126 98 Q136 104 134 118 Q126 122 122 110Z" fill="url(#${u}qr)"/><path d="M68 112 l-2 14 M132 124 l2 10" stroke="${RUST}" stroke-width="2.4" opacity=".8" stroke-linecap="round"/>
<ellipse cx="128" cy="130" rx="7" ry="6" fill="#0c1414"/><ellipse cx="128" cy="131" rx="5.4" ry="4.4" fill="${DROWN}"/><path d="M124 129 q4 -3 8 0" stroke="#fff" stroke-width=".9" opacity=".5" fill="none"/>
<path d="${tab}" fill="url(#${u}qt)"/><path d="M88 98 L88 156 M112 98 L113 152" stroke="#000" stroke-width="1.2" opacity=".35"/><path d="M86 96 L114 96" stroke="#c9a84e" stroke-width="1.6" opacity=".7"/>
<g opacity=".6" stroke="#d8d0b0" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M92 118 L110 118 M96 112 L96 124 M101 111 L101 125 M106 112 L106 124"/><circle cx="113" cy="118" r="3"/><path d="M92 118 L87 114 M92 118 L87 122"/></g><path d="M100 130 q3 8 -1 14 q-4 5 0 10" stroke="#0a1010" stroke-width="2" fill="none" opacity=".7"/>
<rect x="62" y="130" width="76" height="8" rx="3" fill="#2a1a10"/><rect x="94" y="128" width="12" height="12" rx="2" fill="url(#${u}L)"/><rect x="97" y="131" width="6" height="6" fill="#2a1a10"/><path d="M70 138 l-2 10 M128 138 l3 9" stroke="#2a1a10" stroke-width="3" stroke-linecap="round"/>
<circle cx="48" cy="138" r="21" fill="url(#${u}M)"/><circle cx="48" cy="138" r="21" fill="url(#${u}Pcr)" opacity=".35"/><circle cx="48" cy="138" r="16" fill="none" stroke="${b}" stroke-width="2" opacity=".7"/><circle cx="48" cy="138" r="6" fill="url(#${u}L)"/><circle cx="46" cy="136" r="2" fill="#fff" opacity=".6"/><path d="M36 124 Q30 136 34 150 Q44 156 40 146 Q36 136 42 128Z" fill="url(#${u}qr)"/>${barn(41, 6, 56, 146, 9, 7, 3.2)}${rim('M32 128 Q40 118 54 118', 2, .4)}
<path d="M136 98 Q160 106 154 90" stroke="url(#${u}D)" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M136 98 Q160 106 154 90" stroke="url(#${u}Psc)" stroke-width="16" stroke-linecap="round" fill="none" opacity=".8"/>
<path d="${sw}" fill="url(#${u}qb)"/><path d="${blade(158, 84, 190, 14, 3.5, 0, -.3)}" fill="#fff" opacity=".35"/><path d="M168 60 l5 -2 M177 42 l4 -3 M164 72 l3 1" stroke="${RUST}" stroke-width="3" opacity=".75" stroke-linecap="round"/>
<path d="M142 80 L170 92" stroke="url(#${u}L)" stroke-width="6" stroke-linecap="round"/><path d="M152 96 L146 108" stroke="#2a1c12" stroke-width="6" stroke-linecap="round"/><circle cx="145" cy="110" r="4.4" fill="url(#${u}L)"/>
<path d="M146 92 Q150 82 160 86 Q166 94 160 100 Q150 104 146 92Z" fill="url(#${u}M)"/><path d="M150 88 l8 4 M148 94 l9 3" stroke="${b}" stroke-width="1.4"/>
<ellipse cx="64" cy="96" rx="19" ry="13" fill="url(#${u}M)"/><path d="M47 98 Q64 88 81 98 M48 104 Q64 96 80 104" stroke="${b}" stroke-width="1.8" fill="none" opacity=".8"/>${barn(31, 7, 62, 92, 12, 6, 3.4)}
<ellipse cx="136" cy="96" rx="19" ry="13" fill="url(#${u}M)"/><path d="M119 98 Q136 88 153 98" stroke="${b}" stroke-width="2" fill="none"/>${rim('M52 90 Q62 84 74 86', 2, .35)}
<path d="M84 76 Q84 96 100 98 Q116 96 116 76Z" fill="url(#${u}qf)"/><path d="M86 80 Q100 76 114 80" stroke="#000" stroke-width="6" opacity=".45"/><ellipse cx="100" cy="90" rx="5" ry="4" fill="#050a0a"/><path d="M95 88 l2 3 l2 -2 l2 2 l2 -3" stroke="#a8b8a0" stroke-width="1" fill="none"/><path d="M88 84 q-2 6 0 10 M112 84 q2 6 0 10" stroke="#0a1412" stroke-width="1.6" fill="none"/>
<path d="M76 72 Q75 42 100 39 Q125 42 124 72Z" fill="url(#${u}M)"/><path d="M80 66 Q100 60 120 66" stroke="${b}" stroke-width="3" fill="none"/>${[84, 92, 100, 108, 116].map(x => `<circle cx="${x}" cy="${x === 100 ? 62 : 63.5}" r="1.6" fill="url(#${u}L)"/>`).join('')}<path d="M90 46 Q95 52 91 58" stroke="${b}" stroke-width="2" fill="none" opacity=".6"/><path d="M108 44 q8 6 4 18" stroke="url(#${u}qr)" stroke-width="5" fill="none" opacity=".85"/>${rim('M82 56 Q86 44 100 42', 2.2, .4)}
<path d="M56 74 Q100 60 144 74 Q148 80 138 81 Q100 70 62 81 Q52 80 56 74Z" fill="url(#${u}M)"/><path d="M58 76 Q100 64 142 76" stroke="#fff" stroke-width="1.2" opacity=".35" fill="none"/><path d="M118 70 l6 6 l3 -5" stroke="#0a1010" stroke-width="1.4" fill="none"/>${barn(37, 4, 128, 74, 9, 3, 2.8)}
<path d="M62 79 q-5 10 1 18 q5 8 -2 18 M70 80 q3 8 -2 14 M138 80 q5 9 -1 17" stroke="#2c5a3c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M62 79 q-5 10 1 18" stroke="#6aa070" stroke-width="1" fill="none" opacity=".6"/>
<!--G-->${EY(93, 82, 2.8, e)}${EY(107, 82, 2.8, e)}${drip(100, 98, 1.1, e, .5)}${drip(84, 170, 1, e, .45)}${drip(116, 168, .9, e, .4)}${drip(40, 158, .9, e, .5)}${bubbles(11, 6, 100, 30, 26, 14, e)}`;
    }, { mat: 'metal' }),

    /* 심해 기사단장: 지느러미 볏 투구, 앵무조개 어깨갑, 찢긴 망토, 빛나는 삼지창 */
    q_commander: Object.assign((u, a, b, e) => {
      e = e || '#7affff'; const GD = '#c9a84e';
      const defs = `<defs>${LG(u + 'qg', [[0, '#fff2b8'], [.5, GD], [1, '#5a4416']], 1, 1)}${LG(u + 'qc', [[0, '#1c2a3a'], [1, '#05080e']])}${RG(u + 'qn', [[0, mixHex(a, '#ffffff', .35)], [.6, a], [1, b]], '40%', '35%', '60%')}</defs>`;
      const shell = (cx, cy, s) => { let sp = ''; for (let t = 0; t <= 3 * 6.283; t += .3) { const rr = 2 + t * 1.05; sp += (t ? 'L' : 'M') + f1(cx + Math.cos(t) * rr * s) + ' ' + f1(cy + Math.sin(t) * rr * .9); } let ch = ''; for (let i = 0; i < 9; i++) { const t = 6.283 + i * .9, r1 = 2 + t * 1.05; ch += `M${f1(cx + Math.cos(t) * (r1 - 6) * s)} ${f1(cy + Math.sin(t) * (r1 - 6) * .9)}L${f1(cx + Math.cos(t) * r1 * s)} ${f1(cy + Math.sin(t) * r1 * .9)}`; } return `<ellipse cx="${cx}" cy="${cy}" rx="23" ry="21" fill="url(#${u}qn)"/><path d="${sp}" stroke="${b}" stroke-width="2.6" fill="none"/><path d="${ch}" stroke="${b}" stroke-width="1.3" opacity=".7"/><path d="${sp}" stroke="url(#${u}qg)" stroke-width="1" fill="none" opacity=".7" transform="translate(-.8 -.8)"/>`; };
      const cape = 'M62 70 Q40 110 30 186 L44 176 L52 186 L64 172 L76 184 L88 172 L100 182 L112 172 L124 184 L136 172 L148 186 L156 176 L170 186 Q160 110 138 70Z';
      const prong = (x, h) => `<path d="M${x} 44 L${x} ${44 - h}" stroke="url(#${u}L)" stroke-width="4" stroke-linecap="round"/><path d="M${x - 3} ${48 - h} L${x} ${36 - h} L${x + 3} ${48 - h}Z" fill="url(#${u}L)"/><path d="M${x} ${52 - h} l-4 6" stroke="url(#${u}L)" stroke-width="2"/>`;
      return `${defs}${SH(62)}<path d="${cape}" fill="url(#${u}qc)"/><path d="${cape}" fill="${b}" opacity=".35"/><path d="M60 90 Q46 140 44 176 M78 92 Q70 140 72 180 M122 92 Q132 140 128 180 M140 90 Q154 140 156 176" stroke="#000" stroke-width="2.4" opacity=".45" fill="none"/><path d="M62 70 Q40 110 30 186 L44 176 Q46 120 66 76Z" fill="#5a1222" opacity=".85"/><path d="M138 70 Q160 110 170 186 L156 176 Q154 120 134 76Z" fill="#5a1222" opacity=".85"/><path d="M36 170 Q44 120 64 80" stroke="#c9a84e" stroke-width="1.4" fill="none" opacity=".6"/><path d="M164 170 Q156 120 136 80" stroke="#c9a84e" stroke-width="1.4" fill="none" opacity=".6"/>
<path d="M86 136 L78 170 L66 182 Q74 186 92 186 L94 170 L98 140Z" fill="url(#${u}D)"/><path d="M114 136 L122 170 L134 182 Q126 186 108 186 L106 170 L102 140Z" fill="url(#${u}D)"/><path d="M80 164 L94 164 L92 172 L78 172Z M120 164 L106 164 L108 172 L122 172Z" fill="url(#${u}M)"/><path d="M79 168 l-8 -6 M121 168 l8 -6" stroke="url(#${u}qg)" stroke-width="2.4" stroke-linecap="round"/>
<path d="M70 126 L130 126 L136 152 Q100 160 64 152Z" fill="url(#${u}M)"/><path d="M70 126 L130 126 L136 152 Q100 160 64 152Z" fill="url(#${u}Psc)" opacity=".75"/><path d="M64 152 Q100 160 136 152" stroke="url(#${u}qg)" stroke-width="2.4" fill="none"/>
<path d="M64 70 Q58 100 74 130 L126 130 Q142 100 136 70 Q100 60 64 70Z" fill="url(#${u}M)"/><path d="M64 70 Q58 100 74 130 L126 130 Q142 100 136 70 Q100 60 64 70Z" fill="url(#${u}Ppl)" opacity=".35"/>
<path d="M100 68 L100 130" stroke="${b}" stroke-width="2" opacity=".6"/><path d="M70 84 Q100 96 130 84 M72 104 Q100 114 128 104" stroke="${b}" stroke-width="1.8" fill="none" opacity=".6"/><path d="M74 130 L126 130" stroke="url(#${u}qg)" stroke-width="3"/>
<path d="M100 82 L112 96 L100 112 L88 96Z" fill="url(#${u}qg)"/><path d="M100 86 L108 96 L100 106 L92 96Z" fill="#06121a"/><path d="M84 96 Q78 88 72 92 M116 96 Q122 88 128 92" stroke="url(#${u}qg)" stroke-width="2.2" fill="none"/>
<path d="M118 76 L104 120 M124 80 L112 118 M130 86 L120 116" stroke="#e8f4ff" stroke-width="1.6" opacity=".55"/><path d="M118 76 L104 120 M124 80 L112 118" stroke="#000" stroke-width="1" opacity=".5" transform="translate(1.2 .6)"/>
${rim('M68 74 Q76 68 92 66', 2.4, .4)}
<path d="M48 84 Q36 110 42 132" stroke="url(#${u}D)" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M38 128 l-6 12 l2 4 M43 132 l-2 13 l3 3 M48 131 l3 12 l4 2" stroke="url(#${u}D)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M38 128 l-6 12 M43 132 l-2 13 M48 131 l3 12" stroke="#c9a84e" stroke-width="1" opacity=".6" fill="none"/><ellipse cx="44" cy="128" rx="9" ry="7" fill="url(#${u}M)"/>
<path d="M164 186 L164 30" stroke="#1a140c" stroke-width="7"/><path d="M164 186 L164 30" stroke="url(#${u}qg)" stroke-width="4"/><path d="M164 70 L164 110" stroke="#2a1a10" stroke-width="5" stroke-dasharray="3 2"/>
<path d="M152 44 Q164 54 176 44" stroke="url(#${u}L)" stroke-width="4.5" fill="none" stroke-linecap="round"/>${prong(152, 18)}${prong(164, 30)}${prong(176, 18)}<circle cx="164" cy="48" r="4" fill="url(#${u}qg)"/>
<path d="M152 84 Q162 100 162 112" stroke="url(#${u}D)" stroke-width="15" stroke-linecap="round" fill="none"/><ellipse cx="164" cy="112" rx="9" ry="8" fill="url(#${u}M)"/><path d="M156 108 h16 M156 114 h16" stroke="${b}" stroke-width="1.4"/>
${shell(56, 78, 1)}${shell(144, 78, -1)}
<path d="M84 66 L116 66 L112 76 L88 76Z" fill="url(#${u}D)"/>
<path d="M96 24 Q90 2 112 2 Q132 4 142 22 Q126 18 110 28Z" fill="url(#${u}M)"/><path d="M100 22 L106 6 M106 24 L116 6 M112 26 L126 10 M118 26 L134 16" stroke="${b}" stroke-width="1.6" opacity=".75"/><path d="M98 20 Q96 6 110 4" stroke="#fff" stroke-width="1.2" opacity=".4" fill="none"/>
<path d="M80 66 L80 40 Q82 20 100 17 Q118 20 120 40 L120 66 Q100 74 80 66Z" fill="url(#${u}M)"/><path d="M80 44 L64 34 L68 50 L80 56Z M120 44 L136 34 L132 50 L120 56Z" fill="url(#${u}D)"/><path d="M66 36 L78 48 M134 36 L122 48" stroke="${b}" stroke-width="1.2" opacity=".7"/>
<path d="M86 40 L114 40 L114 46 L103 46 L103 62 L97 62 L97 46 L86 46Z" fill="#020608"/><path d="M80 36 Q100 28 120 36" stroke="url(#${u}qg)" stroke-width="2.6" fill="none"/><path d="M90 66 Q100 70 110 66" stroke="url(#${u}qg)" stroke-width="2" fill="none"/>${rim('M84 34 Q88 22 100 20', 2.2, .45)}
<!--G--><path d="M86 40 L114 40 L114 46 L103 46 L103 62 L97 62 L97 46 L86 46Z" fill="${e}" opacity=".45" filter="url(#fblur)"/><rect x="87" y="41.5" width="26" height="3" rx="1.5" fill="${e}"/><rect x="98.5" y="44" width="3" height="16" rx="1.5" fill="${e}" opacity=".85"/>${EY(92, 43, 2.2, '#ffffff')}${EY(108, 43, 2.2, '#ffffff')}
<path d="M100 86 L108 96 L100 106 L92 96Z" fill="${e}" opacity=".9"/><circle cx="100" cy="96" r="14" fill="${e}" opacity=".35" filter="url(#fblur)"/><circle cx="98" cy="93" r="2" fill="#fff"/>
<g class="blink">${spark(152, 16, 5, e, .9)}${spark(164, 4, 6, e)}${spark(176, 16, 5, e, .9)}</g><circle cx="164" cy="18" r="16" fill="${e}" opacity=".25" filter="url(#fblur)"/>${bubbles(23, 7, 100, 40, 70, 30, e)}`;
    }, { mat: 'metal' }),

    /* 소금 게: 한쪽만 거대한 집게, 등에 소금 결정 무더기 */
    q_saltcrab: Object.assign((u, a, b, e) => {
      e = e || '#ff7a5a';
      const cube = (x, y, s, rot) => `<g transform="rotate(${rot} ${x} ${y + s})"><path d="M${x} ${y}L${f1(x + s * .87)} ${f1(y + s * .5)}L${x} ${y + s}L${f1(x - s * .87)} ${f1(y + s * .5)}Z" fill="#ffffff"/><path d="M${f1(x - s * .87)} ${f1(y + s * .5)}L${x} ${y + s}L${x} ${y + s * 2}L${f1(x - s * .87)} ${f1(y + s * 1.5)}Z" fill="url(#${u}M)"/><path d="M${x} ${y + s}L${f1(x + s * .87)} ${f1(y + s * .5)}L${f1(x + s * .87)} ${f1(y + s * 1.5)}L${x} ${y + s * 2}Z" fill="url(#${u}D)"/><path d="M${f1(x - s * .87)} ${f1(y + s * .5)}L${x} ${y}L${f1(x + s * .87)} ${f1(y + s * .5)}" stroke="#fff" stroke-width="1" fill="none" opacity=".9"/><path d="M${f1(x - s * .5)} ${f1(y + s * .9)}L${f1(x - s * .2)} ${f1(y + s * 1.6)}" stroke="#fff" stroke-width=".8" opacity=".5"/></g>`;
      const legs = [0, 1, 2, 3].map(i => { const x = 72 - i * 9, y = 150 + i * 2; return `<path d="M${x + 14} ${y - 6} L${x - 4} ${y + 8} L${x - 10} ${184 - i}" stroke="url(#${u}D)" stroke-width="${6 - i * .6}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x - 4}" cy="${y + 8}" r="2.6" fill="url(#${u}M)"/>`; }).join('');
      const legsR = [0, 1, 2, 3].map(i => { const x = 128 + i * 9, y = 150 + i * 2; return `<path d="M${x - 14} ${y - 6} L${x + 4} ${y + 8} L${x + 10} ${184 - i}" stroke="url(#${u}D)" stroke-width="${6 - i * .6}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x + 4}" cy="${y + 8}" r="2.6" fill="url(#${u}M)"/>`; }).join('');
      const shellP = 'M52 150 Q48 128 70 122 Q100 114 132 122 Q152 128 148 150 Q100 166 52 150Z';
      return `${SH(66)}${legs}${legsR}
<path d="${shellP}" fill="url(#${u}M)"/><path d="${shellP}" fill="url(#${u}Pcr)" opacity=".45"/><path d="M56 148 Q100 160 144 148" stroke="${b}" stroke-width="2" fill="none" opacity=".6"/><path d="M62 132 Q100 122 138 132" stroke="#fff" stroke-width="1.6" fill="none" opacity=".5"/>${dots(5, 14, 100, 140, 40, 8, .8, 2, '#fff', .7)}
<path d="M84 150 Q100 158 116 150 L112 158 Q100 162 88 158Z" fill="url(#${u}D)"/><path d="M92 152 l2 5 M100 153 v6 M108 152 l-2 5" stroke="${b}" stroke-width="1.2"/>
${cube(84, 92, 14, -14)}${cube(112, 84, 17, 8)}${cube(98, 70, 13, 2)}${cube(70, 108, 10, -26)}${cube(132, 102, 11, 18)}${cube(122, 66, 8, 30)}${cube(80, 76, 7, -34)}
<path d="M100 120 L96 98 M104 120 L112 104" stroke="#fff" stroke-width="2.2" opacity=".7"/>
<path d="M88 124 Q84 112 80 104 M106 122 Q108 112 112 104" stroke="url(#${u}D)" stroke-width="3.4" fill="none" stroke-linecap="round"/>
<path d="M60 146 Q40 140 36 128" stroke="url(#${u}D)" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M36 128 Q22 120 28 108 Q36 112 40 120 Q42 112 38 104 Q48 108 46 126Z" fill="url(#${u}M)"/>
<path d="M140 138 Q160 136 164 122" stroke="url(#${u}D)" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="160" cy="128" r="6" fill="url(#${u}M)"/>
<path d="M154 124 Q144 92 160 70 Q178 60 190 76 Q194 92 178 98 L172 94 Q182 86 178 78 Q170 72 164 82 Q158 96 172 110 Q176 122 164 128Z" fill="url(#${u}M)"/><path d="M154 124 Q144 92 160 70" fill="none" stroke="#fff" stroke-width="1.6" opacity=".45"/>
<path d="M160 70 Q166 52 186 52 Q196 58 192 74 L190 76 Q184 64 176 66 Q168 68 166 78Z" fill="url(#${u}D)"/><path d="M170 60 l-3 -6 l6 3 M180 56 l1 -6 l3 6" fill="#fff" opacity=".8"/><path d="M174 98 l4 4 M176 88 l5 1" stroke="${b}" stroke-width="1.6"/>
${cube(162, 104, 6, 12)}${cube(168, 86, 5, -8)}
<!--G-->${EY(80, 102, 3.4, e)}${EY(112, 102, 3.4, e)}<g class="blink">${spark(96, 70, 4, '#ffffff', .9)}${spark(132, 84, 3, '#ffffff', .85)}${spark(186, 60, 3, '#ffffff', .8)}</g><g class="blink" style="animation-delay:-.7s">${spark(74, 104, 3, '#ffffff', .8)}${spark(122, 64, 3.4, '#ffffff', .9)}${spark(52, 134, 2.4, '#ffffff', .7)}</g>`;
    }, { mat: 'crystal' }),

    /* 녹슨 정찰기: 프로펠러로 떠 있는 둥근 감시 드론, 외눈 렌즈, 매달린 집게팔 */
    q_scout: Object.assign((u, a, b, e) => {
      e = e || '#ff5a3c';
      const defs = `<defs>${LG(u + 'qr', [[0, '#b8682a', .85], [1, '#5a2a10', .1]])}${RG(u + 'ql', [[0, '#3a2a2a'], [.7, '#0a0606'], [1, '#000']])}</defs>`;
      const arm = `<path d="M100 136 L96 150 L104 164" stroke="url(#${u}D)" stroke-width="6" fill="none" stroke-linejoin="round"/><circle cx="96" cy="150" r="4" fill="url(#${u}M)"/><circle cx="104" cy="164" r="4.6" fill="url(#${u}M)"/><path d="M104 166 L94 176 L98 182 M104 166 L110 178 L106 184 M104 166 L104 180" stroke="url(#${u}L)" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      return `${defs}<ellipse cx="100" cy="186" rx="30" ry="6" fill="#000" opacity=".5"/><g class="bob">${arm}
<path d="M58 96 L30 86 L26 96 L58 108Z" fill="url(#${u}D)"/><path d="M30 86 L26 96" stroke="url(#${u}L)" stroke-width="2"/><path d="M142 96 L170 86 L174 96 L142 108Z" fill="url(#${u}D)"/><path d="M36 92 h14 M150 92 h14" stroke="${b}" stroke-width="1.4"/>
<path d="M136 120 L152 132 L160 130" stroke="url(#${u}D)" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="160" cy="130" rx="4" ry="5" fill="#1a1410"/>
<circle cx="100" cy="100" r="40" fill="url(#${u}M)"/><circle cx="100" cy="100" r="40" fill="url(#${u}Ppl)" opacity=".45"/><path d="M62 92 Q100 82 138 92" stroke="${b}" stroke-width="2.2" fill="none"/><path d="M64 118 Q100 128 136 118" stroke="${b}" stroke-width="2.2" fill="none"/>
<path d="M70 70 Q84 60 100 60" stroke="#fff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/>
<path d="M68 96 q-2 10 2 22 M128 96 q3 12 -1 24 M118 126 q0 6 -2 10" stroke="url(#${u}qr)" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M76 72 Q80 80 76 88" stroke="url(#${u}qr)" stroke-width="6" fill="none" stroke-linecap="round"/>
<rect x="114" y="62" width="18" height="14" rx="2" fill="url(#${u}D)" transform="rotate(14 123 69)"/>${[[117, 64], [129, 67], [115, 74], [127, 77]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="url(#${u}L)"/>`).join('')}
<path d="M74 122 L82 116 L80 124 L88 120" stroke="#0a0604" stroke-width="1.8" fill="none"/>
<circle cx="100" cy="102" r="20" fill="url(#${u}L)"/><circle cx="100" cy="102" r="20" fill="${b}" opacity=".35"/>${[0, 1, 2, 3, 4, 5].map(i => { const t = i / 6 * 6.283; return `<circle cx="${f1(100 + Math.cos(t) * 17)}" cy="${f1(102 + Math.sin(t) * 17)}" r="1.4" fill="#1a1410"/>`; }).join('')}<circle cx="100" cy="102" r="14" fill="url(#${u}ql)"/>
<rect x="95" y="50" width="10" height="14" fill="url(#${u}D)"/><rect x="90" y="58" width="20" height="5" rx="2" fill="url(#${u}M)"/><circle cx="100" cy="48" r="6" fill="url(#${u}L)"/>
<path d="M118 62 L124 40 L130 36" stroke="url(#${u}L)" stroke-width="2" fill="none"/>
<rect x="56" y="104" width="9" height="16" rx="2" fill="url(#${u}D)"/><rect x="52" y="116" width="14" height="6" rx="2" fill="#1a1410"/></g>
<!--G--><g class="bob"><g style="animation:flap .09s infinite alternate;transform-origin:100px 47px"><ellipse cx="72" cy="47" rx="28" ry="4" fill="#d8d0c0" opacity=".55"/><ellipse cx="128" cy="47" rx="28" ry="4" fill="#d8d0c0" opacity=".55"/><ellipse cx="100" cy="47" rx="56" ry="7" fill="#fff" opacity=".08"/></g><circle cx="100" cy="48" r="3" fill="#2a2018"/>
<circle cx="100" cy="102" r="9" fill="${e}"/><circle cx="100" cy="102" r="20" fill="${e}" opacity=".35" filter="url(#fblur)"/><circle cx="100" cy="102" r="3.6" fill="#2a0400"/><circle cx="96" cy="98" r="2.6" fill="#fff" opacity=".9"/>
<circle cx="130" cy="35" r="2.6" fill="${e}" class="blink"/><circle cx="130" cy="35" r="7" fill="${e}" opacity=".35" filter="url(#fblur)" class="blink"/>
<g class="blink" style="animation-duration:.5s">${spark(82, 120, 3, '#ffd27a')}${spark(86, 117, 2, '#fff')}</g></g>${bubbles(17, 3, 56, 120, 6, 4, '#b0a890')}`;
    }, { mat: 'metal' }),

    /* 거대 해파리: 주름진 종, 안쪽에 빛나는 생식소와 갇힌 물고기 뼈, 커튼 같은 입팔 */
    q_bigjelly: Object.assign((u, a, b, e) => {
      e = e || '#ffffff';
      const r = rng(41); let tent = '';
      for (let i = 0; i < 16; i++) { const x0 = 26 + i * 9.6, ln = 110 + r() * 70; const pts = bez([x0, 96], [x0 + (r() - .5) * 30, 96 + ln * .35], [x0 + (r() - .5) * 40, 96 + ln * .7], [x0 + (r() - .5) * 24, Math.min(196, 96 + ln)], 18); tent += `<path d="${pline(pts)}" stroke="${i % 2 ? a : b}" stroke-width="${f1(1.4 + r() * 1.4)}" fill="none" opacity=".7" stroke-linecap="round"/>`; }
      let arms = ''; [[86, -18], [100, 6], [114, 20], [94, -4]].forEach(([x, d], i) => { const pts = bez([x, 92], [x + d * .4, 120], [x + d, 150], [x + d * .6, 182 - i * 4], 16); arms += `<path d="${ribbon(pts, 18, 5, .35)}" fill="url(#${u}${i % 2 ? 'D' : 'M'})" opacity=".95"/><path d="${pline(pts)}" stroke="#fff" stroke-width="1" opacity=".3" fill="none"/>`; });
      let edge = 'M22 96'; for (let i = 0; i <= 16; i++) { const x = 22 + i * 9.75; edge += ` Q${f1(x - 4.9)} ${i % 2 ? 108 : 104} ${f1(x)} 96`; }
      const bell = 'M22 96 Q16 16 100 12 Q184 16 178 96';
      let canals = ''; for (let i = 0; i < 12; i++) { const x = 28 + i * 13; canals += `M100 22 Q${f1((x + 100) / 2)} 40 ${f1(x)} 96 `; }
      const fish = `<g transform="translate(120 58) rotate(-18)" opacity=".7"><path d="M-14 0 L12 0 M-8 -5 L-8 5 M-3 -6 L-3 6 M2 -6 L2 6 M7 -4 L7 4" stroke="#fff4ea" stroke-width="1.2"/><circle cx="14" cy="0" r="4" fill="none" stroke="#fff4ea" stroke-width="1.2"/><path d="M-14 0 L-20 -5 L-20 5Z" fill="none" stroke="#fff4ea" stroke-width="1.1"/></g>`;
      return `<ellipse cx="100" cy="188" rx="56" ry="7" fill="#000" opacity=".4"/><g class="bob">${tent}${arms}
<path d="${bell} Q100 104 22 96Z" fill="url(#${u}M)" opacity=".85"/>
<path d="${edge}L178 96 Q170 100 100 102 Q30 100 22 96Z" fill="url(#${u}D)" opacity=".7"/>
<path d="M36 90 Q34 32 100 28 Q166 32 164 90 Q100 80 36 90Z" fill="#fff" opacity=".12"/><path d="${canals}" stroke="${b}" stroke-width="1.2" fill="none" opacity=".45"/>
${fish}<path d="M60 60 Q72 44 88 48 Q84 64 66 70Z M140 60 Q128 44 112 48 Q116 64 134 70Z M76 74 Q84 64 98 66 Q98 80 82 84Z M124 74 Q116 64 102 66 Q102 80 118 84Z" fill="${mixHex(a, '#ffffff', .45)}" opacity=".85"/>
<path d="M44 40 Q60 22 86 20" stroke="#fff" stroke-width="5" opacity=".38" fill="none" stroke-linecap="round"/><path d="M52 52 Q60 42 70 38" stroke="#fff" stroke-width="2.4" opacity=".3" fill="none" stroke-linecap="round"/>
<path d="M150 70 L160 82 L154 86 L164 96" stroke="${b}" stroke-width="2.2" fill="none"/></g>
<!--G--><g class="bob"><path d="M60 60 Q72 44 88 48 Q84 64 66 70Z M140 60 Q128 44 112 48 Q116 64 134 70Z M76 74 Q84 64 98 66 Q98 80 82 84Z M124 74 Q116 64 102 66 Q102 80 118 84Z" fill="${e}" opacity=".55" filter="url(#fblur)"/><circle cx="100" cy="60" r="30" fill="${e}" opacity=".18" filter="url(#fblur)"/>
<g class="blink">${[0, 2, 4, 6, 8, 10, 12, 14, 16].map(i => `<circle cx="${f1(22 + i * 9.75)}" cy="${i % 2 ? 106 : 100}" r="1.6" fill="${e}" opacity=".7"/>`).join('')}</g><g class="blink" style="animation-delay:-.7s">${[1, 3, 5, 7, 9, 11, 13, 15].map(i => `<circle cx="${f1(22 + i * 9.75)}" cy="104" r="1.7" fill="${mixHex(a, '#ffffff', .5)}"/>`).join('')}</g>
${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${30 + i * 28}" cy="${150 + (i % 3) * 12}" r="1.6" fill="${e}" opacity=".7" class="spore" style="animation-delay:-${i * .5}s"/>`).join('')}</g>`;
    }, { mat: 'slime' }),

    /* 동굴 박쥐: 천장 바위에 거꾸로 매달려 날개로 몸을 감싼 눈먼 박쥐 */
    q_cavebat: Object.assign((u, a, b, e) => {
      e = e || '#aaffee'; const bn = mixHex(a, '#ffffff', .3), pk = mixHex(a, '#ff9aa8', .45);
      const defs = `<defs>${LG(u + 'qs', [[0, '#76747c'], [1, '#26242c']])}${LG(u + 'qm', [[0, mixHex(a, '#3a2030', .35)], [1, b]], 1, 1)}${LG(u + 'qn', [[0, b], [1, mixHex(a, '#4a2a3a', .3)]], 1, 0)}</defs>`;
      const rock = 'M28 0 L172 0 L168 8 Q156 16 146 12 L140 28 L134 13 Q122 20 112 15 L106 22 L100 34 L94 22 L86 16 Q74 22 64 13 L58 26 L52 10 Q40 14 32 8Z';
      const wing = 'M100 34 Q72 36 66 66 Q58 104 70 134 L76 128 L80 142 L86 136 L92 150 L100 152Z';
      const panels = `<path d="M100 36 Q80 42 72 70 Q66 100 72 130 L76 128 Q74 96 82 64 Q88 46 100 40Z" fill="url(#${u}qn)" opacity=".8"/><path d="M100 42 Q88 70 86 136 L92 150 Q92 90 100 50Z" fill="url(#${u}qn)" opacity=".55"/>`;
      const bones = `<path d="M96 38 Q76 58 72 128 M98 42 Q86 80 86 136 M94 36 Q70 46 66 70" stroke="${bn}" stroke-width="2" fill="none" opacity=".75" stroke-linecap="round"/><circle cx="72" cy="128" r="2.2" fill="${bn}"/><circle cx="86" cy="136" r="2" fill="${bn}"/><path d="M72 128 l-7 8 l6 -1" stroke="url(#${u}L)" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      return `${defs}<ellipse cx="100" cy="188" rx="22" ry="5" fill="#000" opacity=".4"/><path d="${rock}" fill="url(#${u}qs)"/><path d="${rock}" fill="url(#${u}Pcr)" opacity=".5"/><path d="M40 6 L64 4 M118 5 L150 8 M136 14 L140 24" stroke="#fff" stroke-width="1.2" opacity=".3"/><path d="M96 22 L100 32" stroke="#fff" stroke-width="1" opacity=".35"/>
<g style="animation:flick 2.8s infinite alternate ease-in-out;transform-origin:100px 26px">
<path d="M92 22 L96 38 M100 24 L100 38 M108 22 L104 38" stroke="url(#${u}L)" stroke-width="2.6" stroke-linecap="round"/><path d="M89 20 q3 -5 7 -2 M104 18 q5 -3 8 2" stroke="url(#${u}L)" stroke-width="2" fill="none"/>
<path d="M100 38 Q118 42 120 80 Q120 118 100 142 Q80 118 80 80 Q82 42 100 38Z" fill="url(#${u}M)"/><path d="M100 38 Q118 42 120 80 Q120 118 100 142 Q80 118 80 80 Q82 42 100 38Z" fill="url(#${u}Pfu)"/>
<path d="${wing}" fill="url(#${u}qm)"/>${panels}${bones}${mir(`<path d="${wing}" fill="url(#${u}qm)"/>${panels}${bones}`)}
<path d="M98 46 Q94 100 98 148 M102 46 Q106 100 102 148" stroke="#000" stroke-width="1.6" fill="none" opacity=".45"/><path d="M100 60 L100 146" stroke="url(#${u}M)" stroke-width="8"/><path d="M100 60 L100 146" stroke="url(#${u}Pfu)" stroke-width="8"/>
${rim('M70 72 Q74 48 94 38', 1.8, .3)}
<path d="M84 160 Q72 178 76 194 Q86 182 94 166Z M116 160 Q128 178 124 194 Q114 182 106 166Z" fill="url(#${u}D)"/><path d="M85 166 Q78 180 79 189 M115 166 Q122 180 121 189" stroke="${pk}" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>
<path d="M82 146 Q100 138 118 146 Q122 160 112 170 Q100 176 88 170 Q78 160 82 146Z" fill="url(#${u}M)"/><path d="M82 146 Q100 138 118 146 Q122 160 112 170 Q100 176 88 170 Q78 160 82 146Z" fill="url(#${u}Pfu)" opacity=".7"/>
<path d="M82 146 l-4 -4 l6 1 M90 142 l-2 -5 l5 3 M110 142 l2 -5 l-5 3 M118 146 l4 -4 l-6 1" stroke="url(#${u}M)" stroke-width="2.6" stroke-linecap="round" fill="none"/>
<path d="M100 154 Q93 150 94 142 Q100 146 106 142 Q107 150 100 154Z" fill="${pk}" opacity=".85"/><path d="M98 150 l2 -4 l2 4" stroke="#1a0a10" stroke-width="1.2" fill="none"/>
<path d="M90 142 Q100 136 110 142 L108 136 Q100 133 92 136Z" fill="#200a10"/><path d="M94 141 l1.2 -5 l1.6 5 M103 141 l1.2 -5 l1.6 5" fill="#f2ead6"/>
${rim('M84 154 Q86 146 94 144', 1.4, .3)}</g>
<!--G--><g style="animation:flick 2.8s infinite alternate ease-in-out;transform-origin:100px 26px"><ellipse cx="91" cy="160" rx="4.6" ry="3.6" fill="${e}" opacity=".8"/><ellipse cx="109" cy="160" rx="4.6" ry="3.6" fill="${e}" opacity=".8"/><circle cx="91" cy="160" r="9" fill="${e}" opacity=".22" filter="url(#fblur)"/><circle cx="109" cy="160" r="9" fill="${e}" opacity=".22" filter="url(#fblur)"/><ellipse cx="90" cy="159" rx="1.8" ry="1.1" fill="#fff"/><ellipse cx="108" cy="159" rx="1.8" ry="1.1" fill="#fff"/></g>
<g class="spore">${drip(100, 34, 1, e, .5)}</g><g class="spore" style="animation-delay:-1.5s">${drip(140, 28, .8, e, .45)}</g><g class="spore" style="animation-delay:-.6s">${drip(58, 26, .7, e, .4)}</g>`;
    }, { mat: 'fur' }),

    /* 해초 덩굴: 뿌리 뭉치에서 솟은 다시마 잎들, 빛나는 공기주머니, 꼭대기 외눈 주머니 */
    q_kelp: Object.assign((u, a, b, e) => {
      e = e || '#c8ffe1';
      const leaves = [[[100, 150], [70, 130], [40, 140], [20, 108], 30], [[100, 128], [132, 110], [164, 118], [182, 84], 28], [[100, 106], [72, 90], [50, 84], [38, 50], 24], [[100, 90], [126, 76], [146, 58], [152, 26], 22], [[100, 162], [128, 156], [158, 170], [180, 154], 20]];
      let lv = '', bl = '';
      leaves.forEach(([p0, p1, p2, p3, w], i) => { const pts = bez(p0, p1, p2, p3, 22); const rbn = ribbon(pts, w, w, .1, t => .18 + Math.pow(Math.sin(Math.PI * Math.min(t * .95 + .05, 1)), .8) * .9).replace(/Z$/, ''); lv += `<path d="${rbn}Z" fill="url(#${u}${i % 2 ? 'M' : 'D'})"/><path d="${rbn}Z" fill="url(#${u}Pve)" opacity=".35"/><path d="${pline(pts)}" stroke="${b}" stroke-width="1.6" fill="none" opacity=".75"/><path d="${pline(pts.slice(2, 16))}" stroke="#fff" stroke-width=".9" fill="none" opacity=".3" transform="translate(-1.5 -1.5)"/>`; const q = pts[2]; bl += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="6.5" fill="url(#${u}M)"/><circle cx="${f1(q[0] - 2)}" cy="${f1(q[1] - 2)}" r="2" fill="#fff" opacity=".5"/>`; });
      const stem = bez([100, 184], [84, 150], [116, 110], [100, 64], 24);
      return `${SH(46)}<path d="M66 186 Q76 168 92 170 M134 186 Q124 168 108 170 M80 186 Q90 176 98 176 M120 186 Q110 178 102 176 M56 184 Q70 178 84 180" stroke="url(#${u}D)" stroke-width="6" stroke-linecap="round" fill="none"/><ellipse cx="100" cy="176" rx="20" ry="10" fill="url(#${u}D)"/>${barn(52, 5, 100, 178, 16, 5, 2.6)}
<g style="animation:flick 3s infinite alternate ease-in-out;transform-origin:100px 180px">${lv}
<path d="${ribbon(stem, 14, 7)}" fill="url(#${u}D)"/><path d="${ribbon(stem, 14, 7)}" fill="url(#${u}Pri)" opacity=".5"/><path d="${pline(stem.slice(0, 20))}" stroke="#fff" stroke-width="1.2" opacity=".25" fill="none" transform="translate(-2 0)"/>${bl}
<path d="M92 66 Q84 40 100 26 Q116 40 108 66Z" fill="url(#${u}M)"/><path d="M100 26 Q88 14 80 18 M100 26 Q112 12 122 16 M100 26 Q100 10 96 4" stroke="url(#${u}M)" stroke-width="5" fill="none" stroke-linecap="round"/>
<circle cx="100" cy="56" r="17" fill="url(#${u}M)"/><circle cx="100" cy="56" r="17" fill="url(#${u}Psp)" opacity=".5"/><path d="M88 50 Q100 40 112 50" stroke="${b}" stroke-width="2" fill="none"/><ellipse cx="100" cy="58" rx="10" ry="7" fill="#06140e"/>${rim('M86 48 Q92 40 102 40', 1.8, .4)}
<circle cx="120" cy="140" r="4" fill="#3a2a1e"/><path d="M118 138 q3 -3 5 1" stroke="#c8a070" stroke-width="1.2" fill="none"/></g>
<!--G--><g style="animation:flick 3s infinite alternate ease-in-out;transform-origin:100px 180px">${EY(100, 58, 4.4, e, 1)}${leaves.map(([p0, p1, p2, p3]) => { const q = bez(p0, p1, p2, p3, 22)[2]; return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="10" fill="${e}" opacity=".3" filter="url(#fblur)"/><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3" fill="${e}" opacity=".85"/>`; }).join('')}</g>${bubbles(61, 6, 100, 60, 60, 40, e)}`;
    }, { mat: 'slime' }),

    /* 익사한 촛불: 해초 감긴 촛대, 녹아내린 밀랍 얼굴, 물속에서 타는 푸른 불꽃 */
    q_drowncandle: Object.assign((u, a, b, e) => {
      e = e || '#7affff';
      const defs = `<defs>${LG(u + 'qm', [[0, '#7a8a6a'], [.5, '#3a4a36'], [1, '#141a12']], 1, 0)}${LG(u + 'qw', [[0, mixHex(a, '#ffffff', .5)], [1, a]], 1, 1)}</defs>`;
      const flame = (x, y, s, d) => `<g style="animation:flick ${f1(.9 + d * .3)}s infinite alternate;animation-delay:-${d}s;transform-origin:${x}px ${y}px"><path d="M${x} ${f1(y - 26 * s)} Q${f1(x + 11 * s)} ${f1(y - 10 * s)} ${x} ${y} Q${f1(x - 11 * s)} ${f1(y - 10 * s)} ${x} ${f1(y - 26 * s)}Z" fill="${e}" opacity=".9"/><path d="M${x} ${f1(y - 16 * s)} Q${f1(x + 5 * s)} ${f1(y - 6 * s)} ${x} ${f1(y - 1)} Q${f1(x - 5 * s)} ${f1(y - 6 * s)} ${x} ${f1(y - 16 * s)}Z" fill="#fff"/><circle cx="${x}" cy="${f1(y - 10 * s)}" r="${f1(16 * s)}" fill="${e}" opacity=".35" filter="url(#fblur)"/></g>`;
      const candle = (x, top, bot, w, tilt) => `<g transform="rotate(${tilt} ${x} ${bot})"><path d="M${x - w / 2} ${bot} L${x - w / 2} ${top + 3} Q${x} ${top - 2} ${x + w / 2} ${top + 3} L${x + w / 2} ${bot}Z" fill="url(#${u}qw)"/><path d="M${x - w / 2} ${bot} L${x - w / 2} ${top + 3} Q${x} ${top - 2} ${x + w / 2} ${top + 3} L${x + w / 2} ${bot}Z" fill="url(#${u}M)" opacity=".5"/><path d="M${x - w / 2 + 2} ${top + 4} q-3 10 0 18 q2 4 0 8 M${x + w / 2 - 3} ${top + 3} q3 6 1 14" stroke="#fff" stroke-width="2.6" fill="none" opacity=".55" stroke-linecap="round"/><path d="M${x} ${top} v-6" stroke="#1a1a1a" stroke-width="1.6"/>${rim(`M${x - w / 2 + 1} ${bot - 4} L${x - w / 2 + 1} ${top + 6}`, 1.4, .35)}</g>`;
      const arm = 'M100 128 Q70 132 60 118 Q52 108 56 100';
      return `${defs}${SH(50)}<path d="M100 150 L64 182 M100 150 L136 182 M100 150 L100 184" stroke="url(#${u}qm)" stroke-width="7" stroke-linecap="round"/><path d="M60 180 l-6 4 l10 1 M140 180 l6 4 l-10 1 M100 182 l-5 3 h10" stroke="url(#${u}qm)" stroke-width="3" fill="none"/><ellipse cx="100" cy="186" rx="44" ry="5" fill="url(#${u}qw)" opacity=".9"/>
<path d="M95 150 L95 92 L105 92 L105 150Z" fill="url(#${u}qm)"/><ellipse cx="100" cy="150" rx="13" ry="6" fill="url(#${u}qm)"/><ellipse cx="100" cy="128" rx="9" ry="5" fill="url(#${u}qm)"/><ellipse cx="100" cy="108" rx="8" ry="4" fill="url(#${u}qm)"/>
<path d="${arm}" stroke="url(#${u}qm)" stroke-width="6" fill="none" stroke-linecap="round"/>${mir(`<path d="${arm}" stroke="url(#${u}qm)" stroke-width="6" fill="none" stroke-linecap="round"/>`)}
<path d="M44 100 Q56 108 68 100 L66 96 L46 96Z" fill="url(#${u}qm)"/><path d="M132 100 Q144 108 156 100 L154 96 L134 96Z" fill="url(#${u}qm)"/><path d="M84 92 Q100 102 116 92 L114 86 L86 86Z" fill="url(#${u}qm)"/>
${candle(56, 66, 98, 15, -6)}${candle(144, 74, 98, 14, 14)}
<path d="M88 88 L88 40 Q100 30 112 40 L112 88Z" fill="url(#${u}qw)"/><path d="M88 88 L88 40 Q100 30 112 40 L112 88Z" fill="url(#${u}M)" opacity=".45"/>
<path d="M88 42 Q86 56 90 62 Q92 70 88 80 M112 44 Q116 58 112 66 Q110 76 113 86 M100 36 Q102 46 99 52" stroke="url(#${u}qw)" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M92 54 Q94 50 97 54 L96 62 Q94 64 92 60Z M103 54 Q106 50 108 54 L108 60 Q106 64 104 62Z" fill="#06141c"/><path d="M93 72 Q100 66 107 72 Q104 76 100 74 Q96 76 93 72Z" fill="#06141c"/><path d="M94 62 q-1 6 0 10 M106 62 q1 4 0 8" stroke="url(#${u}qw)" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<path d="M100 34 v-6" stroke="#1a1a1a" stroke-width="1.8"/>
<path d="M50 98 q-2 8 0 14 M62 98 q1 6 0 9 M138 98 q-1 10 1 16 M150 98 q2 5 0 8 M90 90 q-1 8 1 14 M110 90 q2 6 0 12" stroke="url(#${u}qw)" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M96 150 Q84 130 98 112 Q110 96 96 84 M104 152 Q118 132 104 116" stroke="#2a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M96 150 Q84 130 98 112" stroke="#6aa070" stroke-width="1" fill="none" opacity=".5"/>${barn(73, 4, 100, 140, 6, 10, 2.4)}${barn(74, 3, 64, 112, 6, 4, 2.2)}
<!--G-->${flame(100, 28, 1, 0)}${flame(53, 60, .7, .4)}${flame(150, 66, .65, .8)}${EY(95, 58, 1.8, e)}${EY(105, 58, 1.8, e)}${drip(56, 114, 1, a, .8)}${drip(145, 118, .9, a, .7)}${bubbles(81, 6, 100, 14, 40, 10, e)}`;
    }, { mat: 'slime' }),

    /* 해골 궁수: 무릎 꿇고 활시위를 당긴 해골, 찢긴 두건, 등 뒤 화살통 */
    q_skelarch: Object.assign((u, a, b, e) => {
      e = e || '#ffb45b';
      const defs = `<defs>${LG(u + 'qh', [[0, '#3a4a4a'], [1, '#0a1212']])}${LG(u + 'qw', [[0, '#8a5a30'], [1, '#3a2010']], 1, 0)}</defs>`;
      const bone = (x1, y1, x2, y2, w) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="url(#${u}M)" stroke-width="${w}" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="${f1(w * .75)}" fill="url(#${u}M)"/><circle cx="${x2}" cy="${y2}" r="${f1(w * .75)}" fill="url(#${u}M)"/>`;
      let ribs = ''; for (let i = 0; i < 5; i++) { const y = 82 + i * 8; ribs += `<path d="M106 ${y} Q${88 - i} ${y + 2} ${90 + i * 2} ${y + 9}" stroke="url(#${u}M)" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M106 ${y} Q${120 + i} ${y + 2} ${118 - i * 2} ${y + 9}" stroke="url(#${u}D)" stroke-width="3.2" fill="none" stroke-linecap="round"/>`; }
      let spine = ''; for (let i = 0; i < 8; i++) spine += `<ellipse cx="${f1(106 + i * .6)}" cy="${74 + i * 7}" rx="3.6" ry="3" fill="url(#${u}M)"/>`;
      return `${defs}${SH(58, 106)}
<path d="M132 60 L148 120" stroke="url(#${u}qw)" stroke-width="13" stroke-linecap="round"/><path d="M127 61 L143 121" stroke="#000" stroke-width="1.4" opacity=".4"/><path d="M133 62 L139 56 M137 60 L146 50 M140 64 L150 58" stroke="url(#${u}L)" stroke-width="2" stroke-linecap="round"/><path d="M134 52 l4 -10 l4 8Z M142 46 l6 -8 l2 10Z M148 54 l8 -6 l-1 10Z" fill="${e}" opacity=".85"/><path d="M134 80 L144 76 M138 98 L148 94" stroke="#2a1a0c" stroke-width="3"/>
<path d="M88 50 Q84 70 74 86 Q90 84 96 96 Q100 80 112 78 Q124 82 128 70 Q120 54 112 46Z" fill="url(#${u}qh)"/>
${bone(112, 132, 130, 176, 6)}${bone(130, 176, 162, 182, 5)}<path d="M162 182 l8 0 M160 184 l8 2" stroke="url(#${u}M)" stroke-width="2.6" stroke-linecap="round"/>
<path d="M92 132 Q106 122 122 132 L118 142 Q106 136 96 142Z" fill="url(#${u}M)"/><circle cx="101" cy="134" r="2.4" fill="#0a0a0a"/><circle cx="114" cy="134" r="2.4" fill="#0a0a0a"/>
${spine}${ribs}
${bone(98, 134, 82, 152, 6)}${bone(82, 152, 86, 182, 5)}<path d="M86 182 L70 184" stroke="url(#${u}M)" stroke-width="4" stroke-linecap="round"/>
<path d="M92 126 Q96 150 86 164 L96 160 L98 170 L104 156 L112 168 L114 150 Q120 140 118 126Z" fill="url(#${u}qh)" opacity=".92"/>
${bone(98, 80, 76, 88, 5)}${bone(76, 88, 52, 90, 4.4)}
<path d="M54 22 Q36 28 40 46 Q48 90 40 134 Q36 152 54 158" stroke="url(#${u}qw)" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M54 22 Q48 18 52 12 M54 158 Q48 162 52 168" stroke="url(#${u}L)" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M42 44 Q48 90 42 132" stroke="#fff" stroke-width="1.2" opacity=".3" fill="none"/><path d="M38 80 h8 M38 98 h8" stroke="#2a1a0c" stroke-width="3"/>
<path d="M54 22 L104 82 L54 158" stroke="#e8e0c8" stroke-width="1.3" fill="none" opacity=".85"/>
<path d="M104 82 L26 86" stroke="url(#${u}qw)" stroke-width="2.6"/><path d="M98 78 l6 4 l-6 4 M94 78 l6 4 l-6 4" stroke="${e}" stroke-width="2" fill="none" opacity=".9"/><path d="M28 80 L14 86 L28 92 L24 86Z" fill="url(#${u}L)"/>
${bone(112, 80, 128, 92, 5)}${bone(128, 92, 104, 84, 4.4)}<circle cx="102" cy="83" r="5" fill="url(#${u}M)"/><path d="M98 80 l-4 -2 M98 86 l-4 2" stroke="url(#${u}M)" stroke-width="2.4" stroke-linecap="round"/>
<path d="M82 56 Q82 38 98 36 Q114 36 114 54 Q114 64 108 68 L106 76 L92 76 L90 68 Q82 64 82 56Z" fill="url(#${u}M)"/><path d="M90 70 L106 70 L104 78 L92 78Z" fill="url(#${u}D)"/><path d="M93 70 v6 M97 70 v7 M101 70 v7 M105 70 v6" stroke="#0a0a0a" stroke-width="1.2"/>
<path d="M84 56 Q86 48 94 50 Q96 58 88 62Z" fill="#0a0606"/><path d="M98 58 L96 64 L100 64Z" fill="#0a0606"/><path d="M104 46 l4 8 M106 42 l-2 6" stroke="#2a2a2a" stroke-width="1.2"/>
<path d="M78 58 Q74 30 98 24 Q122 24 120 48 Q118 38 104 36 Q86 34 84 58 L80 70Z" fill="url(#${u}qh)"/><path d="M120 48 Q126 62 118 70 L114 58Z" fill="url(#${u}qh)"/><path d="M82 34 Q92 26 104 26" stroke="#fff" stroke-width="1.2" opacity=".25" fill="none"/>
<!--G-->${EY(90, 56, 3, e)}<circle cx="27" cy="86" r="8" fill="${e}" opacity=".45" filter="url(#fblur)"/>${spark(20, 86, 4, e, .9)}<g class="spore">${spark(30, 74, 2, e, .8)}</g><g class="spore" style="animation-delay:-1.4s">${spark(16, 96, 1.8, e, .7)}</g>`;
    }, { mat: 'stone' }),

    /* 성게 갑옷병: 가시 공 같은 몸통 갑옷, 가시 방패, 성게 가시 창 */
    q_urchin: Object.assign((u, a, b, e) => {
      e = e || '#ff8aff';
      const defs = `<defs>${LG(u + 'qp', [[0, b], [1, mixHex(a, '#ffffff', .55)]])}</defs>`;
      const r = rng(19); let back = '', front = '', tips = [];
      for (let i = 0; i < 34; i++) { const an = i / 34 * 6.283 + r() * .1, l = 44 + r() * 26 - (Math.sin(an) > .5 ? 18 : 0); if (Math.sin(an) > .8) continue; const x0 = 100 + Math.cos(an) * 30, y0 = 98 + Math.sin(an) * 30; back += thorn(f1(x0), f1(y0), an, l, 2.8, `url(#${u}D)`); if (i % 3 === 0) tips.push([f1(100 + Math.cos(an) * (30 + l)), f1(98 + Math.sin(an) * (30 + l))]); }
      for (let i = 0; i < 22; i++) { const an = r() * 6.283, d = 18 + r() * 16; const x0 = 100 + Math.cos(an) * d, y0 = 98 + Math.sin(an) * d * .9; front += thorn(f1(x0), f1(y0), an + (r() - .5) * .5, 8 + r() * 10, 1.4, `url(#${u}qp)`); }
      let tub = ''; for (let k = 0; k < 5; k++) { const an = k / 5 * 6.283 - 1.57; for (let j = 1; j < 6; j++) { const d = j * 6.4; tub += `<circle cx="${f1(100 + Math.cos(an) * d * 1.05)}" cy="${f1(98 + Math.sin(an) * d)}" r="${f1(2.6 - j * .2)}" fill="url(#${u}qp)"/>`; } }
      const shieldSp = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const an = i / 10 * 6.283; return thorn(f1(46 + Math.cos(an) * 16), f1(134 + Math.sin(an) * 16), an, 14, 2, `url(#${u}D)`); }).join('');
      return `${defs}${SH(52)}${back}
<path d="M86 132 L82 172 L72 184 L94 186 L96 170 L98 134Z M114 132 L118 172 L128 184 L106 186 L104 170 L102 134Z" fill="url(#${u}D)"/><path d="M80 164 L96 164 M120 164 L104 164" stroke="url(#${u}M)" stroke-width="6"/>
<path d="M156 186 L156 40" stroke="#2a1a2a" stroke-width="5"/><path d="M156 186 L156 40" stroke="url(#${u}qp)" stroke-width="2.4"/><path d="M152 44 L156 2 L160 44Z" fill="url(#${u}qp)"/><path d="M156 6 L156 42" stroke="${b}" stroke-width="1" opacity=".6"/><path d="M150 46 h12 M150 50 h12" stroke="url(#${u}L)" stroke-width="2.4"/>
<circle cx="100" cy="98" r="34" fill="url(#${u}M)"/><circle cx="100" cy="98" r="34" fill="url(#${u}Psp)" opacity=".35"/>${tub}
<path d="M70 92 Q100 84 130 92 L128 106 Q100 100 72 106Z" fill="url(#${u}L)"/><path d="M76 96 Q100 90 124 96 L123 101 Q100 96 77 101Z" fill="#0a0410"/><path d="M70 92 Q100 84 130 92" stroke="#fff" stroke-width="1.2" opacity=".5" fill="none"/>
${front}${rim('M72 80 Q82 66 98 64', 2.4, .4)}
<path d="M128 106 Q146 112 152 118" stroke="url(#${u}D)" stroke-width="10" stroke-linecap="round" fill="none"/><ellipse cx="156" cy="118" rx="7" ry="8" fill="url(#${u}M)"/>
<path d="M72 108 Q58 118 52 126" stroke="url(#${u}D)" stroke-width="10" stroke-linecap="round" fill="none"/>${shieldSp}<circle cx="46" cy="134" r="18" fill="url(#${u}M)"/><circle cx="46" cy="134" r="18" fill="url(#${u}Psp)" opacity=".4"/><circle cx="46" cy="134" r="12" fill="none" stroke="url(#${u}L)" stroke-width="2.4"/><circle cx="46" cy="134" r="4" fill="url(#${u}L)"/>
<!--G-->${EY(90, 98, 2.6, e, 1)}${EY(110, 98, 2.6, e, 1)}<rect x="78" y="96" width="44" height="3" rx="1.5" fill="${e}" opacity=".35" filter="url(#fblur)"/><g class="blink">${tips.slice(0, 6).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${e}"/><circle cx="${x}" cy="${y}" r="5" fill="${e}" opacity=".3" filter="url(#fblur)"/>`).join('')}</g><g class="blink" style="animation-delay:-.7s">${tips.slice(6).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${e}"/>`).join('')}<circle cx="156" cy="4" r="2" fill="${e}"/></g>`;
    }, { mat: 'chitin' }),

    /* 산호 거인: 고릴라처럼 주먹 짚은 거대한 뇌산호 몸, 어깨의 가지산호, 갈라진 가슴의 빛나는 심장 */
    q_coralgiant: Object.assign((u, a, b, e) => {
      e = e || '#aaffff'; const lt = mixHex(a, '#ffffff', .35);
      const torso = 'M38 112 Q34 56 100 46 Q166 56 162 112 Q160 150 130 160 L70 160 Q40 150 38 112Z';
      const r = rng(77); let maze = '';
      for (let i = 0; i < 26; i++) { let x = 44 + r() * 112, y = 56 + r() * 96; let d = `M${f1(x)} ${f1(y)}`; for (let j = 0; j < 4; j++) { const nx = x + (r() - .5) * 26, ny = y + (r() - .5) * 18; d += ` Q${f1((x + nx) / 2 + (r() - .5) * 12)} ${f1((y + ny) / 2 + (r() - .5) * 12)} ${f1(nx)} ${f1(ny)}`; x = nx; y = ny; } maze += d + ' '; }
      const branch = (x, y, an, len, w, dep, rr) => { if (dep === 0 || len < 4) return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(w * .8)}" fill="${lt}"/>`; const x2 = x + Math.cos(an) * len, y2 = y + Math.sin(an) * len; let s = `<path d="M${f1(x)} ${f1(y)}L${f1(x2)} ${f1(y2)}" stroke="url(#${u}M)" stroke-width="${f1(w)}" stroke-linecap="round"/>`; s += branch(x2, y2, an - .45 - rr() * .25, len * .72, w * .72, dep - 1, rr); s += branch(x2, y2, an + .4 + rr() * .25, len * .68, w * .72, dep - 1, rr); return s; };
      const rb = rng(9);
      const arm = 'M58 70 Q20 80 18 126 Q16 160 26 184 L52 186 Q50 160 54 136 Q60 112 76 98Z';
      const star = (x, y, s) => `<path d="${[0, 1, 2, 3, 4].map(i => { const t = i / 5 * 6.283 - 1.57, t2 = t + .628; return `${i ? 'L' : 'M'}${f1(x + Math.cos(t) * 9 * s)} ${f1(y + Math.sin(t) * 9 * s)}L${f1(x + Math.cos(t2) * 3.4 * s)} ${f1(y + Math.sin(t2) * 3.4 * s)}`; }).join('')}Z" fill="#ff9a3c"/>${dots(x | 0, 6, x, y, 4 * s, 4 * s, .6, 1, '#ffe0a0', .8)}`;
      return `<defs><clipPath id="${u}qc"><path d="${torso}"/></clipPath></defs>${SH(84)}
${branch(52, 66, -2.1, 26, 11, 4, rb)}${branch(148, 66, -1.0, 26, 11, 4, rb)}${branch(80, 52, -1.8, 20, 9, 3, rb)}${branch(122, 52, -1.3, 18, 9, 3, rb)}${branch(40, 96, -2.7, 16, 7, 3, rb)}
<path d="M78 160 L74 184 L96 186 L96 160Z M122 160 L126 184 L104 186 L104 160Z" fill="url(#${u}D)"/>
<path d="${torso}" fill="url(#${u}M)"/><g clip-path="url(#${u}qc)"><path d="${maze}" stroke="${b}" stroke-width="3.2" fill="none" opacity=".55" stroke-linecap="round"/><path d="${maze}" stroke="${lt}" stroke-width="1.2" fill="none" opacity=".5" stroke-linecap="round" transform="translate(-1.4 -1.4)"/></g>
<path d="M100 92 L94 104 L102 112 L96 124 L104 136 L100 146" stroke="#1a0406" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M100 104 L110 100 M98 124 L88 128" stroke="#1a0406" stroke-width="3"/>
<path d="${arm}" fill="url(#${u}M)"/><path d="${arm}" fill="url(#${u}Pcr)" opacity=".5"/><path d="M22 176 Q30 170 40 174 Q48 170 54 176" stroke="${b}" stroke-width="2" fill="none"/><path d="M24 180 l-2 6 M34 180 l-1 6 M44 180 l0 6" stroke="${b}" stroke-width="2"/>
${mir(`<path d="${arm}" fill="url(#${u}M)"/><path d="${arm}" fill="url(#${u}Pcr)" opacity=".5"/><path d="M22 176 Q30 170 40 174 Q48 170 54 176" stroke="${b}" stroke-width="2" fill="none"/>`)}
${barn(88, 8, 30, 130, 10, 20, 3.4)}${barn(89, 6, 160, 110, 10, 16, 3)}${star(166, 140, 1)}${star(54, 98, .7)}
${dots(91, 30, 100, 80, 52, 26, 1, 2.2, lt, .8, 1)}
<path d="M74 70 Q100 60 126 70 Q124 92 100 94 Q76 92 74 70Z" fill="#160406"/><path d="M84 88 l3 -6 l3 6 M94 90 l3 -7 l3 7 M104 90 l3 -7 l3 7 M114 88 l3 -6" fill="${lt}" stroke="${lt}" stroke-width="1"/>
${rim('M44 92 Q52 60 92 50', 3, .35)}${rim('M24 120 Q26 88 50 76', 2.4, .3)}
<!--G-->${EY(88, 76, 3.6, e)}${EY(112, 76, 3.6, e)}<g class="pulse" style="transform-origin:100px 118px"><circle cx="100" cy="118" r="26" fill="${e}" opacity=".35" filter="url(#fblur)"/><path d="M100 92 L94 104 L102 112 L96 124 L104 136 L100 146" stroke="${e}" stroke-width="3" fill="none" stroke-linejoin="round"/><circle cx="99" cy="116" r="5" fill="#fff" opacity=".9"/></g>${bubbles(93, 7, 100, 50, 60, 30, e)}`;
    }, { mat: 'stone' }),

    /* 성채의 거대 문어: 부서진 망루를 휘감은 문어, 가로 동공, 빨판 달린 굵은 촉수 */
    q_bigocto: Object.assign((u, a, b, e) => {
      e = e || '#7affd6';
      const defs = `<defs>${LG(u + 'qs', [[0, '#8a9488'], [.6, '#4a544a'], [1, '#1a201a']], 1, 0)}</defs>`;
      const tower = 'M70 186 L72 62 L80 54 L84 62 L92 48 L98 58 L106 50 L112 62 L118 58 L120 186Z';
      let bricks = ''; for (let y = 70; y < 186; y += 12) { bricks += `M72 ${y} L120 ${y} `; for (let x = 72 + (y % 24 ? 8 : 0); x < 120; x += 16) bricks += `M${x} ${y} L${x} ${y + 12} `; }
      const T = (p, w0, w1, suck, back) => { const pts = bez(p[0], p[1], p[2], p[3], 26); let s = `<path d="${ribbon(pts, w0, w1)}" fill="url(#${u}${back ? 'D' : 'M'})"/>`; if (!back) s += `<path d="${ribbon(pts, w0, w1)}" fill="url(#${u}Psp)" opacity=".35"/>`; if (suck) { for (let i = 2; i < 24; i += 2) { const a1 = pts[i], a2 = pts[i + 1]; const tx = a2[0] - a1[0], ty = a2[1] - a1[1], l = Math.hypot(tx, ty) || 1; const w = (w0 + (w1 - w0) * i / 26) / 2 * .78; const x = a1[0] + ty / l * w * suck, y = a1[1] - tx / l * w * suck, rr = Math.max(1, w * .42); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${mixHex(a, '#ffe0e8', .55)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr * .5)}" fill="${b}"/>`; } } return s; };
      return `${defs}${SH(88)}<ellipse cx="100" cy="182" rx="90" ry="10" fill="#0a0612" opacity=".45"/>
${T([[122, 70], [170, 60], [190, 110], [174, 150]], 16, 3, 0, 1)}${T([[80, 68], [34, 56], [14, 100], [30, 128]], 16, 3, 0, 1)}
<path d="${tower}" fill="url(#${u}qs)"/><path d="${bricks}" stroke="#141a14" stroke-width="1.4" opacity=".6"/><path d="${tower}" fill="url(#${u}Pcr)" opacity=".35"/><path d="M74 66 L74 184" stroke="#fff" stroke-width="1.6" opacity=".22"/>
<path d="M86 118 L86 100 Q96 88 106 100 L106 118Z" fill="#05080a"/><path d="M86 160 L86 146 Q96 136 106 146 L106 160Z" fill="#05080a"/>${barn(101, 6, 112, 170, 6, 12, 2.6)}
${T([[118, 78], [150, 90], [150, 120], [114, 128]], 18, 13, 0, 0)}<path d="M74 132 L120 132" stroke="none"/>
${T([[74, 84], [40, 100], [44, 150], [76, 146]], 18, 12, 0, 0)}
${T([[118, 138], [150, 140], [170, 178], [196, 170]], 16, 3, 1, 0)}${T([[76, 150], [44, 150], [30, 184], [4, 174]], 16, 3, -1, 0)}
${T([[116, 96], [124, 120], [100, 132], [72, 128]], 14, 10, 1, 0)}${T([[72, 124], [64, 148], [100, 164], [120, 156]], 12, 8, -1, 0)}
<path d="M84 74 Q66 30 104 10 Q148 -4 166 32 Q176 62 148 78 Q120 90 98 82Z" fill="url(#${u}M)"/><path d="M84 74 Q66 30 104 10 Q148 -4 166 32 Q176 62 148 78 Q120 90 98 82Z" fill="url(#${u}Psp)" opacity=".5"/>${dots(103, 16, 124, 40, 34, 22, 1.4, 3.4, mixHex(a, '#ffffff', .3), .6, 1)}
<path d="M96 22 Q118 6 146 16" stroke="#fff" stroke-width="4" opacity=".3" fill="none" stroke-linecap="round"/><path d="M110 70 Q128 78 150 70" stroke="${b}" stroke-width="2.4" fill="none" opacity=".7"/>
<ellipse cx="104" cy="66" rx="12" ry="10" fill="url(#${u}D)"/><ellipse cx="146" cy="62" rx="12" ry="10" fill="url(#${u}D)"/><path d="M92 60 Q104 50 116 58 M134 56 Q146 48 158 58" stroke="${b}" stroke-width="3" fill="none"/>
<path d="M164 46 l10 2 l-8 6" fill="url(#${u}M)"/>
<!--G--><ellipse cx="104" cy="67" rx="8" ry="6.5" fill="${e}"/><ellipse cx="146" cy="63" rx="8" ry="6.5" fill="${e}"/><rect x="98" y="65.6" width="12" height="2.8" rx="1.4" fill="#061210"/><rect x="140" y="61.6" width="12" height="2.8" rx="1.4" fill="#061210"/><circle cx="104" cy="67" r="16" fill="${e}" opacity=".25" filter="url(#fblur)"/><circle cx="146" cy="63" r="16" fill="${e}" opacity=".25" filter="url(#fblur)"/><circle cx="101" cy="64" r="1.6" fill="#fff"/><circle cx="143" cy="60" r="1.6" fill="#fff"/>
<path d="M88 116 L88 102 Q96 92 104 102 L104 116Z" fill="${e}" opacity=".35"/><circle cx="96" cy="108" r="12" fill="${e}" opacity=".25" filter="url(#fblur)"/>
<g class="blink">${[[118, 30], [136, 22], [150, 40], [126, 50], [108, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${e}"/>`).join('')}</g>${bubbles(107, 6, 120, 20, 50, 16, e)}`;
    }, { mat: 'flesh' }),

    /* 심해 결투자: 망치머리 상어 전사, 이빨 톱날 쌍검, 가슴 흉터, 등지느러미와 꼬리 */
    q_sharklord: Object.assign((u, a, b, e) => {
      e = e || '#ffcf5b'; const belly = mixHex(a, '#f0f4f8', .65);
      const defs = `<defs>${LG(u + 'qk', [[0, '#5a3a22'], [1, '#1a0e06']])}${LG(u + 'qb', [[0, '#f4f8ff'], [.5, '#9aa8b8'], [1, '#3a4450']], 1, 1)}</defs>`;
      const saw = (x0, y0, x1, y1, w, cv) => { const d = blade(x0, y0, x1, y1, w, 0, cv); const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, px = -uy, py = ux; let t = ''; for (let i = 1; i < 9; i++) { const s = i / 10, bend = cv * Math.sin(s * 3.14) * l * .12; const cx = x0 + dx * s + px * (bend + w / 2), cy = y0 + dy * s + py * (bend + w / 2); t += `M${f1(cx - ux * 2.4)} ${f1(cy - uy * 2.4)}L${f1(cx + px * 5)} ${f1(cy + py * 5)}L${f1(cx + ux * 2.4)} ${f1(cy + uy * 2.4)}Z`; } return `<path d="${t}" fill="#f2ecdc"/><path d="${d}" fill="url(#${u}qb)"/><path d="${blade(x0, y0, x1, y1, w * .3, 0, cv)}" fill="#fff" opacity=".4"/>`; };
      const torso = 'M70 66 Q56 92 72 128 L128 128 Q144 92 130 66 Q100 56 70 66Z';
      return `${defs}${SH(66)}
<path d="M120 140 Q150 150 166 128 L188 96 L180 132 L194 160 L170 146 Q150 166 116 156Z" fill="url(#${u}D)"/><path d="M168 130 L186 100" stroke="#fff" stroke-width="1" opacity=".3"/>
<path d="M118 70 Q136 30 150 22 Q148 50 136 76Z" fill="url(#${u}D)"/><path d="M122 66 Q138 36 148 26" stroke="#fff" stroke-width="1.2" opacity=".3" fill="none"/><path d="M140 40 l-4 8 M136 50 l2 6" stroke="${belly}" stroke-width="1.6" opacity=".7"/>
<path d="M84 128 L74 164 L62 184 L88 186 L92 166 L98 132Z" fill="url(#${u}M)"/><path d="M116 128 L128 162 L142 182 L116 186 L110 166 L104 132Z" fill="url(#${u}M)"/><path d="M74 162 L92 162 L90 172 L72 172Z M126 160 L110 160 L112 170 L130 170Z" fill="url(#${u}qk)"/><path d="M76 150 L66 144 L74 158Z M124 150 L134 144 L126 158Z" fill="url(#${u}D)"/>
<path d="M74 122 L126 122 L132 142 L118 150 L112 138 L100 152 L88 138 L82 150 L68 142Z" fill="url(#${u}qk)"/><path d="M74 128 L126 128" stroke="url(#${u}L)" stroke-width="3"/>
<path d="${torso}" fill="url(#${u}M)"/><path d="M82 74 Q100 70 118 74 Q122 100 112 126 L88 126 Q78 100 82 74Z" fill="${belly}" opacity=".85"/><path d="M86 90 Q100 94 114 90 M88 104 Q100 108 112 104" stroke="${b}" stroke-width="1.4" fill="none" opacity=".45"/>
<path d="M84 78 L112 108 M90 74 L118 100 M80 92 L104 118" stroke="#c86a6a" stroke-width="2.6" stroke-linecap="round" opacity=".85"/><path d="M84 78 L112 108 M90 74 L118 100" stroke="#ffd8d8" stroke-width="1" opacity=".6"/>
<path d="M66 70 L136 116" stroke="url(#${u}qk)" stroke-width="7"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${74 + i * 13} ${f1(73 + i * 8.6)} l-2 -6 l5 3Z" fill="#f2ecdc"/>`).join('')}
<path d="M74 62 Q72 70 76 80 M78 62 Q76 70 80 80 M82 62 Q80 70 84 80 M126 62 Q128 70 124 80 M122 62 Q124 70 120 80" stroke="${b}" stroke-width="1.8" fill="none"/>
<path d="M138 78 Q156 96 160 120" stroke="url(#${u}M)" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M152 102 l10 -6 l-2 10Z" fill="url(#${u}D)"/>
${saw(162, 124, 192, 176, 9, -.5)}<rect x="154" y="114" width="18" height="6" rx="2" fill="url(#${u}L)" transform="rotate(40 163 117)"/><circle cx="160" cy="122" r="8" fill="url(#${u}M)"/>
<path d="M62 74 Q42 84 38 104" stroke="url(#${u}M)" stroke-width="16" stroke-linecap="round" fill="none"/>
<path d="M50 62 Q60 50 78 58 Q82 74 72 84 Q56 86 50 62Z" fill="url(#${u}qk)"/>${[0, 1, 2, 3].map(i => `<path d="M${54 + i * 6} ${f1(60 - i * 1.4)} l2 -9 l3 8Z" fill="#f2ecdc"/>`).join('')}<path d="M52 66 Q62 58 76 62" stroke="url(#${u}L)" stroke-width="2" fill="none"/>
${saw(36, 102, 14, 20, 9, .5)}<rect x="28" y="94" width="18" height="6" rx="2" fill="url(#${u}L)" transform="rotate(-15 37 97)"/><circle cx="38" cy="104" r="8" fill="url(#${u}M)"/>
<path d="M54 40 Q100 26 146 40 Q152 48 144 54 Q122 50 114 60 L112 74 Q100 86 88 74 L86 60 Q78 50 56 54 Q48 48 54 40Z" fill="url(#${u}M)"/><path d="M60 44 Q100 32 140 44" stroke="#fff" stroke-width="2" opacity=".3" fill="none"/><path d="M90 66 Q100 72 110 66" stroke="${b}" stroke-width="1.6" fill="none"/>
<path d="M88 72 Q100 82 112 72 Q110 82 100 84 Q90 82 88 72Z" fill="#1a0408"/><path d="M90 73 l2 4 l2 -3 l2 4 l2 -4 l2 4 l2 -4 l2 4 l2 -4 l2 4" stroke="#f2ecdc" stroke-width="1.4" fill="none"/>
<path d="M120 38 L132 50 M126 36 L136 46" stroke="#c86a6a" stroke-width="1.8" opacity=".8"/>${rim('M66 84 Q72 70 86 64', 2.4, .35)}
<!--G-->${EY(56, 47, 3.6, e, 1)}${EY(144, 47, 3.6, e, 1)}<g class="blink">${spark(16, 24, 5, '#ffffff', .9)}${spark(190, 172, 4, '#ffffff', .8)}</g><path d="M84 78 L112 108 M90 74 L118 100" stroke="${e}" stroke-width="1" opacity=".25"/>${bubbles(115, 5, 100, 20, 60, 10, '#cfe8ff')}`;
    }, { mat: 'flesh' }),
  };

  // 색 섞기 (지역)
  function mixHex(x, y, t) {
    const p = h => { const c = parseInt(h.slice(1), 16); return [(c >> 16) & 255, (c >> 8) & 255, c & 255]; };
    const A = p(x), B = p(y); return '#' + A.map((v, i) => Math.round(v * (1 - t) + B[i] * t).toString(16).padStart(2, '0')).join('');
  }

  Object.assign(FOE_K, K);
  const MAP = { soldier: 'q_soldier', commander: 'q_commander', saltcrab: 'q_saltcrab', scout: 'q_scout', bigjelly: 'q_bigjelly', cavebat: 'q_cavebat', kelp: 'q_kelp', drowncandle: 'q_drowncandle', skelarch: 'q_skelarch', urchin: 'q_urchin', coralgiant: 'q_coralgiant', bigocto: 'q_bigocto', sharklord: 'q_sharklord' };
  if (typeof D !== 'undefined') for (const id in MAP) if (D.EN[id]) D.EN[id].art.k = MAP[id];
})();
