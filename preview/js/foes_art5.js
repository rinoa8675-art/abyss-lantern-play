'use strict';
/* 적 그림 추가 묶음 5 — 2막 요새·3막 별 없는 심연의 적 13종에 고유한 그림을 줍니다.
   각 함수는 몸체 + '<!--G-->' + 빛나는 층을 돌려줍니다. (200×200, 바닥 y≈186)
   ${u}M 본체, ${u}D 어두운 쪽, ${u}L 뼈·금속, ${u}P.. 결 무늬, fblur 흐림 필터를 씁니다.
   빛나는 층의 작은 움직임은 SVG 자체 애니메이션(SMIL)으로, 필터 밖에서만 돌립니다. */
(function () {
  if (typeof FOE_K === 'undefined') return;
  /* ── 공통 도구 ── */
  const f1 = v => Math.round(v * 10) / 10;
  const P2 = p => f1(p[0]) + ' ' + f1(p[1]);
  const EY = (x, y, r, c, sl) => `<circle cx="${x}" cy="${y}" r="${f1(r * 3.2)}" fill="${c}" opacity=".3" filter="url(#fblur)"/><ellipse cx="${x}" cy="${y}" rx="${f1(sl ? r * .5 : r)}" ry="${r}" fill="${c}"/><circle cx="${f1(x - r * .25)}" cy="${f1(y - r * .3)}" r="${f1(r * .38)}" fill="#fff" opacity=".95"/>`;
  const SH = (w, cx) => `<ellipse cx="${cx || 100}" cy="186" rx="${w}" ry="8" fill="#000" opacity=".55"/>`;
  const mir = s => `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
  const rng = seed => { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
  const spark = (x, y, r, c, op) => `<path d="M${x} ${f1(y - r)}Q${x} ${y} ${f1(x + r)} ${y}Q${x} ${y} ${x} ${f1(y + r)}Q${x} ${y} ${f1(x - r)} ${y}Q${x} ${y} ${x} ${f1(y - r)}Z" fill="${c}" opacity="${op == null ? 1 : op}"/>`;
  const RG = (id, stops, cx, cy, r) => `<radialGradient id="${id}" cx="${cx || '50%'}" cy="${cy || '50%'}" r="${r || '50%'}">${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('')}</radialGradient>`;
  const LG = (id, stops, x2, y2) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2 == null ? 0 : x2}" y2="${y2 == null ? 1 : y2}">${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('')}</linearGradient>`;
  // 별 모양 다각형 (n개 끝, 안/바깥 반지름)
  const starPoly = (cx, cy, n, r1, r2, rot, jit) => { const r = rng(7 + n); const p = []; for (let i = 0; i < n * 2; i++) { const an = (rot || 0) + i / (n * 2) * 6.2832; const rr = (i % 2 ? r1 : r2) * (jit ? 1 - jit / 2 + r() * jit : 1); p.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr]); } return 'M' + p.map(P2).join('L') + 'Z'; };
  // 톱니바퀴
  const gear = (cx, cy, r, n, t, rot) => { const p = [], N = n * 4; for (let k = 0; k < N; k++) { const an = (rot || 0) + k / N * 6.2832; const rr = (k % 4 === 1 || k % 4 === 2) ? r + t : r; p.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr]); } return 'M' + p.map(P2).join('L') + 'Z'; };
  // 3차 베지어 사슬을 점들로
  const bez = (a, b, c, d, t) => { const m = 1 - t; return [m * m * m * a[0] + 3 * m * m * t * b[0] + 3 * m * t * t * c[0] + t * t * t * d[0], m * m * m * a[1] + 3 * m * m * t * b[1] + 3 * m * t * t * c[1] + t * t * t * d[1]]; };
  const chain = (P, n) => { const out = [], segs = (P.length - 1) / 3; for (let s = 0; s < segs; s++) for (let i = s ? 1 : 0; i <= n; i++) out.push(bez(P[s * 3], P[s * 3 + 1], P[s * 3 + 2], P[s * 3 + 3], i / n)); return out; };
  // 점 사슬을 따라 굵기가 변하는 관 (w(t) = 반폭)
  const tube = (pts, w) => {
    const L = [], R = [], N = pts.length, nrm = [];
    for (let i = 0; i < N; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, h = w(i / (N - 1));
      nrm.push([nx, ny, h]);
      L.push([pts[i][0] + nx * h, pts[i][1] + ny * h]); R.push([pts[i][0] - nx * h, pts[i][1] - ny * h]);
    }
    return { d: 'M' + L.map(P2).join('L') + 'L' + R.slice().reverse().map(P2).join('L') + 'Z', L, R, nrm, pts };
  };
  const spinG = (cx, cy, dur, rev) => `<animateTransform attributeName="transform" type="rotate" from="${rev ? 360 : 0} ${cx} ${cy}" to="${rev ? 0 : 360} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`;
  const fadeA = (dur, lo, begin) => `<animate attributeName="opacity" values="1;${lo};1" dur="${dur}s" begin="${begin || 0}s" repeatCount="indefinite"/>`;

  const K = {
    /* ── 태엽 인형 여왕 (정예): 톱니 치마, 시계 판, 시곗바늘 홀, 등의 태엽 열쇠 ── */
    r_clockqueen: Object.assign((u, a, b, e) => {
      e = e || '#ffd23c';
      const gold = `${u}q5g`;
      const defs = `<defs>${LG(gold, [[0, '#fff4b8'], [.45, '#d9a640'], [1, '#5e3a0e']], 1, 1)}${RG(`${u}q5c`, [[0, '#fffdf4'], [.7, '#f1e3c4'], [1, '#b89a6a']], '42%', '38%', '60%')}</defs>`;
      // 등 뒤 태엽 열쇠
      const key = `<path d="M110 86 L150 56" stroke="url(#${gold})" stroke-width="6.5" stroke-linecap="round"/><path d="M110 86 L150 56" stroke="#fff" stroke-width="1.4" opacity=".45"/><circle cx="157" cy="49" r="11" fill="none" stroke="url(#${gold})" stroke-width="6"/><circle cx="168" cy="38" r="7" fill="none" stroke="url(#${gold})" stroke-width="4.5"/><circle cx="157" cy="49" r="4" fill="${b}"/><path d="M128 72 l-6 -8 M136 66 l-6 -8" stroke="url(#${gold})" stroke-width="4" stroke-linecap="round"/>`;
      // 치마: 뒤판·앞판·주름·톱니 단
      const skirtB = `<path d="M84 108 Q52 140 30 184 L170 184 Q148 140 116 108Z" fill="url(#${u}D)"/>`;
      const sk = 'M88 108 Q62 140 44 180 L156 180 Q138 140 112 108Z';
      const pleats = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(k => `M${100 + k * 2.6} 112 L${100 + k * 12.4} 178`).join('');
      const hemT = []; for (let x = 46; x <= 152; x += 7) hemT.push(`<rect x="${x}" y="180" width="4.2" height="5" rx="1" fill="url(#${gold})"/>`);
      const skirt = `${skirtB}<path d="${sk}" fill="url(#${u}M)"/><path d="${sk}" fill="url(#${u}Ppl)" opacity=".5"/><path d="${pleats}" stroke="${b}" stroke-width="1.4" opacity=".45" fill="none"/><path d="M45 176 L155 176 L157 182 L43 182Z" fill="url(#${gold})"/>${hemT.join('')}`;
      const gears = `<path d="${gear(62, 158, 13, 9, 4, .2)}" fill="url(#${gold})"/><circle cx="62" cy="158" r="7" fill="${b}"/><circle cx="62" cy="158" r="3.4" fill="url(#${gold})"/><path d="${gear(140, 160, 14, 10, 4, .5)}" fill="url(#${gold})"/><circle cx="140" cy="160" r="7.5" fill="${b}"/><circle cx="140" cy="160" r="3.6" fill="url(#${gold})"/><path d="${gear(80, 128, 8, 7, 3, .3)}" fill="url(#${gold})"/><circle cx="80" cy="128" r="3" fill="${b}"/><path d="${gear(122, 126, 6.5, 6, 2.6, .1)}" fill="url(#${gold})"/><circle cx="122" cy="126" r="2.4" fill="${b}"/>`;
      // 시계 판
      const ticks = Array.from({ length: 12 }, (_, i) => { const an = i / 12 * 6.2832; const r0 = i % 3 ? 13.5 : 12, r1 = 16; return `M${f1(100 + Math.cos(an) * r0)} ${f1(148 + Math.sin(an) * r0)}L${f1(100 + Math.cos(an) * r1)} ${f1(148 + Math.sin(an) * r1)}`; }).join('');
      const clock = `<circle cx="100" cy="148" r="21" fill="url(#${gold})"/><circle cx="100" cy="148" r="18" fill="url(#${u}q5c)"/><path d="${ticks}" stroke="${b}" stroke-width="1.5"/><path d="M100 148 L100 135 M100 148 L109 153" stroke="${b}" stroke-width="2.4" stroke-linecap="round"/><circle cx="100" cy="148" r="2.4" fill="url(#${gold})"/>`;
      // 상체: 코르셋·주름 깃·부푼 소매
      const bod = 'M86 112 Q84 94 79 82 Q100 72 121 82 Q116 94 114 112Z';
      const ruff = Array.from({ length: 9 }, (_, i) => { const an = Math.PI * (1.05 + i / 8 * .9); return `<ellipse cx="${f1(100 + Math.cos(an) * 15)}" cy="${f1(79 + Math.sin(an) * 6 + 4)}" rx="6" ry="4.4" transform="rotate(${f1(an * 57.3 + 90)} ${f1(100 + Math.cos(an) * 15)} ${f1(79 + Math.sin(an) * 6 + 4)})" fill="url(#${u}q5c)"/>`; }).join('');
      const torso = `<path d="${bod}" fill="url(#${u}M)"/><path d="M88 96 L112 96 M87 103 L113 103" stroke="url(#${gold})" stroke-width="2.2"/><path d="M95 86 L105 92 L95 98 L105 104 L95 110 M105 86 L95 92 L105 98 L95 104 L105 110" stroke="${b}" stroke-width="1" opacity=".55" fill="none"/><path d="M84 108 Q100 114 116 108 L117 113 Q100 119 83 113Z" fill="url(#${gold})"/><circle cx="80" cy="84" r="9.5" fill="url(#${u}M)"/><circle cx="120" cy="84" r="9.5" fill="url(#${u}M)"/><path d="M73 80 Q80 76 86 80 M114 80 Q120 76 127 80" stroke="${b}" stroke-width="1" opacity=".5" fill="none"/>${ruff}`;
      // 관절 팔과 시곗바늘 홀
      const arms = `<path d="M76 90 L66 106 L58 122" stroke="${a}" stroke-width="6.5" stroke-linecap="round" fill="none"/><path d="M76 90 L66 106 L58 122" stroke="#fff" stroke-width="1.6" opacity=".35" fill="none"/><circle cx="66" cy="106" r="4" fill="url(#${gold})"/><path d="M124 90 L136 104 L128 116" stroke="${a}" stroke-width="6.5" stroke-linecap="round" fill="none"/><path d="M124 90 L136 104 L128 116" stroke="#fff" stroke-width="1.6" opacity=".35" fill="none"/><circle cx="136" cy="104" r="4" fill="url(#${gold})"/><circle cx="127" cy="117" r="4.6" fill="${a}"/>`;
      const scep = `<rect x="53.5" y="34" width="5" height="146" rx="2" fill="url(#${gold})"/><path d="M56 6 L66 28 L59 25 L59 38 L53 38 L53 25 L46 28Z" fill="url(#${gold})"/><circle cx="56" cy="50" r="6" fill="none" stroke="url(#${gold})" stroke-width="2.6"/><path d="${gear(56, 178, 5, 6, 2)}" fill="url(#${gold})"/><circle cx="57" cy="122" r="5.2" fill="${a}"/>`;
      // 머리: 도자기 얼굴, 금 간 자국, 곱슬머리, 톱니 왕관
      const hairD = 'M80 52 Q78 28 100 26 Q122 28 120 52 Q118 40 100 38 Q82 40 80 52Z';
      const curls = [[80, 56], [78, 66], [120, 56], [122, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${b}"/><path d="M${x - 3} ${y - 2} q3 -3 5 1 q1 4 -3 4" stroke="${a}" stroke-width="1" opacity=".5" fill="none"/>`).join('');
      const head = `<path d="${gear(100, 26, 12, 10, 4.5, .15)}" fill="url(#${gold})"/><circle cx="100" cy="26" r="6" fill="${b}"/><rect x="95" y="64" width="10" height="12" rx="3" fill="${a}"/>${curls}<ellipse cx="100" cy="50" rx="17" ry="20" fill="url(#${u}M)"/><path d="${hairD}" fill="${b}"/><path d="M86 36 Q100 30 114 36" stroke="${a}" stroke-width="1.2" opacity=".4" fill="none"/><circle cx="90" cy="58" r="4" fill="#ff7aa2" opacity=".35"/><circle cx="110" cy="58" r="4" fill="#ff7aa2" opacity=".35"/><ellipse cx="93" cy="50" rx="4.4" ry="3.6" fill="${b}"/><ellipse cx="107" cy="50" rx="4.4" ry="3.6" fill="${b}"/><path d="M88 45 l-2 -2 M90 44.5 l-1 -2.6 M112 45 l2 -2 M110 44.5 l1 -2.6" stroke="${b}" stroke-width="1"/><path d="M96 62 Q100 65 104 62 Q100 63.4 96 62Z" fill="#b0304e"/><path d="M107 33 L104 41 L108 46 L104 53 L106 57" stroke="${b}" stroke-width="1.1" fill="none" opacity=".75"/>`;
      const body = `${defs}${SH(64)}${key}${skirt}${gears}${clock}${torso}${scep}${arms}${head}`;
      const glow = `<circle cx="100" cy="148" r="26" fill="${e}" opacity=".18" filter="url(#fblur)"/>${Array.from({ length: 4 }, (_, i) => { const an = i / 4 * 6.2832; return `<circle cx="${f1(100 + Math.cos(an) * 10)}" cy="${f1(148 + Math.sin(an) * 10)}" r="1.4" fill="${e}"/>`; }).join('')}<g><path d="M100 150 L100 132" stroke="#c0304a" stroke-width="1.2" stroke-linecap="round"/>${spinG(100, 148, 6)}</g>${EY(93, 50, 2.6, e)}${EY(107, 50, 2.6, e)}<circle cx="100" cy="26" r="3" fill="${e}"/><circle cx="100" cy="26" r="7" fill="${e}" opacity=".35" filter="url(#fblur)"/>${spark(56, 12, 6, '#fff8d0', .9)}${spark(160, 46, 4, '#fff8d0', .7)}<path d="M104 30 L108 34" stroke="#fff" stroke-width="1" opacity=".5"/>`;
      return body + '<!--G-->' + glow;
    }, { mat: 'chitin' }),

    /* ── 불어터진 익사자: 부푼 몸통, 따개비, 걸친 해초, 흘러내리는 바닷물 ── */
    r_bloated: Object.assign((u, a, b, e) => {
      e = e || '#c8ffe1';
      const sea = '#1d3426', sea2 = '#3f6a42';
      const barn = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * .8)}" fill="#c8c2ac"/><ellipse cx="${x}" cy="${f1(y - r * .25)}" rx="${f1(r * .62)}" ry="${f1(r * .42)}" fill="#8a8470"/><ellipse cx="${x}" cy="${f1(y - r * .3)}" rx="${f1(r * .3)}" ry="${f1(r * .2)}" fill="#1a1812"/><path d="M${f1(x - r)} ${y} Q${x} ${f1(y + r * .5)} ${f1(x + r)} ${y}" stroke="#5a5444" stroke-width=".8" fill="none"/>`;
      const bd = 'M100 76 C150 74 164 118 160 148 C156 178 130 185 100 185 C70 185 44 178 40 148 C36 118 50 74 100 76Z';
      const legs = `<ellipse cx="76" cy="178" rx="15" ry="9" fill="url(#${u}D)"/><ellipse cx="124" cy="178" rx="15" ry="9" fill="url(#${u}D)"/>`;
      const body0 = `<path d="${bd}" fill="url(#${u}M)"/><path d="${bd}" fill="url(#${u}Pve)" opacity=".3"/><path d="M52 112 Q46 140 54 166 M148 112 Q154 140 146 166" stroke="${b}" stroke-width="6" opacity=".25" fill="none"/>`;
      const belly = `<ellipse cx="104" cy="142" rx="36" ry="31" fill="#fff" opacity=".1"/><path d="M80 128 q6 4 4 10 M124 122 q-5 6 -2 12 M86 160 q8 2 10 -4 M122 158 q-6 4 -12 0" stroke="${b}" stroke-width="1.2" opacity=".35" fill="none"/><ellipse cx="104" cy="146" rx="3" ry="2.4" fill="${b}" opacity=".6"/>`;
      const rag = `<path d="M58 92 Q90 104 134 86 L138 100 L130 98 L126 112 L118 102 L110 118 L104 104 L94 116 L90 104 L80 112 L76 100 L66 106 Z" fill="#3e3a46" opacity=".88"/><path d="M60 94 Q92 106 134 88" stroke="#6a6474" stroke-width="1.2" fill="none"/>`;
      const head = `<path d="M70 80 Q98 100 128 80 L128 88 Q98 106 70 88Z" fill="${b}" opacity=".45"/><ellipse cx="98" cy="64" rx="29" ry="25" fill="url(#${u}M)"/><path d="M70 70 Q98 96 127 70 Q118 90 98 92 Q78 90 70 70Z" fill="${b}" opacity=".18"/><path d="M74 58 Q76 48 84 46" stroke="#fff" stroke-width="2.4" opacity=".3" fill="none"/><path d="M80 44 Q86 52 82 62 M92 40 Q96 50 92 58 M104 40 Q100 52 106 58 M116 44 Q112 52 118 60" stroke="#1b241f" stroke-width="2" fill="none" opacity=".8"/>`;
      const face = `<ellipse cx="85" cy="63" rx="12" ry="11" fill="${b}" opacity=".55"/><ellipse cx="112" cy="61" rx="8.4" ry="7.6" fill="${b}" opacity=".55"/><ellipse cx="85" cy="63" rx="9.4" ry="8.8" fill="#e4ede2"/><ellipse cx="112" cy="61" rx="6" ry="5.6" fill="#e4ede2"/><path d="M75 56 Q85 50 96 56 M104 55 Q112 51 120 56" stroke="${b}" stroke-width="2.4" fill="none" opacity=".8"/><ellipse cx="99" cy="81" rx="11" ry="8.5" fill="#0e0808"/><path d="M90 77 l2 4 l2 -4 M100 76 l2 4 l2 -4" fill="#cfc6a8"/><path d="M90 88 Q99 92 108 88" stroke="${b}" stroke-width="1" opacity=".5" fill="none"/>`;
      const arm = s => `<path d="M${100 + s * 48} 102 C${100 + s * 68} 118 ${100 + s * 72} 148 ${100 + s * 66} 168" stroke="${a}" stroke-width="19" stroke-linecap="round" fill="none"/><path d="M${100 + s * 46} 104 C${100 + s * 64} 118 ${100 + s * 68} 146 ${100 + s * 62} 164" stroke="#fff" stroke-width="3" opacity=".14" fill="none"/><ellipse cx="${100 + s * 66}" cy="172" rx="12" ry="8.5" fill="${a}"/><path d="M${100 + s * 58} 176 l-${s * 2} 6 M${100 + s * 64} 178 l0 7 M${100 + s * 70} 178 l${s * 1} 7 M${100 + s * 75} 175 l${s * 3} 5" stroke="${a}" stroke-width="4.5" stroke-linecap="round"/>`;
      const leaf = (x, y, an) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="2.4" transform="rotate(${an} ${x} ${y})" fill="${sea2}"/>`;
      const weed = `<path d="M76 48 Q64 70 70 96 Q76 120 64 140" stroke="${sea}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M120 50 Q134 66 130 88 Q128 104 138 118" stroke="${sea}" stroke-width="3.4" fill="none" stroke-linecap="round"/>${leaf(64, 82, 40)}${leaf(74, 110, -30)}${leaf(66, 132, 30)}${leaf(136, 78, -40)}${leaf(130, 104, 30)}`;
      const barns = [[60, 104, 5.5], [67, 96, 4.2], [55, 114, 3.6], [142, 150, 5.2], [148, 140, 4], [136, 160, 3.6], [116, 60, 3.2]].map(p => barn(...p)).join('');
      const body = `${SH(66)}${legs}${body0}${belly}${rag}${arm(-1)}${arm(1)}${head}${face}${weed}${barns}`;
      const drip = (x, y, l, d) => `<path d="M${x} ${y} q1 ${f1(l / 2)} -0.5 ${l}" stroke="${e}" stroke-width="1.6" opacity=".55" fill="none"/><circle cx="${f1(x - .5)}" cy="${y + l + 2}" r="1.8" fill="${e}" opacity=".7"><animate attributeName="cy" values="${y + l + 2};${y + l + 14};${y + l + 2}" dur="${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0;.8" dur="${d}s" repeatCount="indefinite"/></circle>`;
      const glow = `<ellipse cx="100" cy="186" rx="60" ry="5" fill="${e}" opacity=".12"/>${EY(86, 64, 4, e)}${EY(112, 61, 2.6, e)}${drip(100, 88, 12, 1.8)}${drip(34, 180, 3, 2.2)}${drip(166, 180, 3, 2.6)}${drip(70, 146, 8, 2.4)}<circle cx="62" cy="130" r="1.4" fill="#fff" opacity=".5"/><circle cx="148" cy="132" r="1.2" fill="#fff" opacity=".5"/>`;
      return body + '<!--G-->' + glow;
    }, { mat: 'slime' }),

    /* ── 물의 정령 (정예): 소용돌이에서 솟는 두 물뱀이 꼬인 몸, 사이의 진주 핵 ── */
    r_tidespirit: Object.assign((u, a, b, e) => {
      e = e || '#e4f8ff';
      const pl = `${u}t5p`;
      const wg = `${u}t5w`;
      const defs = `<defs>${RG(pl, [[0, '#ffffff'], [.4, e], [1, a]], '38%', '34%', '62%')}<linearGradient id="${wg}" gradientUnits="userSpaceOnUse" x1="60" y1="40" x2="140" y2="180"><stop offset="0" stop-color="#e8fbff"/><stop offset=".35" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
      // 나선: 아래에서 위로 두 번 꼬이며 벌어지는 두 물뱀
      const hel = sg => { const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40; p.push([100 + sg * (8 + 30 * t) * Math.sin(t * 7.85), 176 - t * 128]); } p.push([100 + sg * 44, 40], [100 + sg * 50, 34]); return p; };
      const w = t => 15 - t * 7;
      const tL = tube(hel(-1), w), tR = tube(hel(1), w);
      const fins = (T, s) => { let d = ''; for (let i = 6; i < T.pts.length - 4; i += 5) { const p = T.pts[i], n = T.nrm[i]; const bx = p[0] + n[0] * n[2] * s, by = p[1] + n[1] * n[2] * s; d += `M${f1(bx)} ${f1(by)}L${f1(bx + n[0] * 9 * s - n[1] * 5)} ${f1(by + n[1] * 9 * s + n[0] * 5)}L${f1(bx - n[1] * 6)} ${f1(by + n[0] * 6)}Z`; } return `<path d="${d}" fill="${e}" opacity=".5"/>`; };
      const seg = (T, from, to) => { const Lh = T.L.slice(from, to), Rh = T.R.slice(from, to); return `<path d="M${Lh.map(P2).join('L')}L${Rh.slice().reverse().map(P2).join('L')}Z" fill="url(#${wg})"/><path d="M${Lh.slice(1).map(P2).join('L')}" stroke="#fff" stroke-width="1.6" opacity=".45" fill="none"/><path d="M${Rh.map(P2).join('L')}" stroke="${b}" stroke-width="1.4" opacity=".4" fill="none"/>`; };
      // 교차점(t=.25, .5, .75 근처)에서 위아래를 번갈아 그립니다
      const N = tL.pts.length;
      const strands = `${fins(tL, 1)}${fins(tR, -1)}${seg(tL, 0, 12)}${seg(tR, 0, 22)}${seg(tL, 11, 32)}${seg(tR, 21, N)}${seg(tL, 31, N)}`;
      const head = (x, y, rot, s) => `<g transform="translate(${x} ${y}) scale(${s} 1) rotate(${rot})"><path d="M2 -8 L10 -26 L12 -12 L22 -24 L20 -6 L30 -14 L22 2Z" fill="${e}" opacity=".75"/><path d="M-28 2 Q-22 -13 -2 -13 Q16 -12 18 2 Q16 14 -2 13 Q-18 12 -28 2Z" fill="url(#${wg})"/><ellipse cx="-11" cy="-4" rx="4.4" ry="3.6" fill="${b}"/><path d="M-26 2 Q-12 6 6 6" stroke="${b}" stroke-width="1.4" opacity=".6" fill="none"/><path d="M-18 -7 Q-6 -11 8 -9" stroke="#fff" stroke-width="1.8" opacity=".5" fill="none"/><path d="M-24 4 l3 4 l2 -3 l3 4 l2 -3" stroke="#fff" stroke-width="1" fill="none" opacity=".7"/></g>`;
      const pool = `<ellipse cx="100" cy="176" rx="62" ry="12" fill="url(#${u}D)"/><ellipse cx="100" cy="175" rx="48" ry="9" fill="url(#${u}M)" opacity=".9"/><ellipse cx="100" cy="175" rx="33" ry="6" fill="url(#${u}D)"/><ellipse cx="100" cy="175" rx="17" ry="3" fill="${b}"/><path d="M48 174 Q70 164 100 168 M152 176 Q128 186 100 182 M60 180 Q80 186 98 184" stroke="#fff" stroke-width="1.4" opacity=".35" fill="none"/>`;
      const veil = `<path d="M100 30 C150 50 150 130 120 172 L80 172 C50 130 50 50 100 30Z" fill="${a}" opacity=".16"/>`;
      const body = `${defs}${SH(66)}${veil}${pool}${strands}${head(52, 36, 18, 1)}${head(148, 36, 18, -1)}<circle cx="100" cy="112" r="14" fill="url(#${pl})"/><circle cx="100" cy="112" r="14" fill="none" stroke="${b}" stroke-width="1.6" opacity=".6"/>`;
      const bub = (x, y, r, d, bg) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width=".9" opacity=".7"><animate attributeName="cy" values="${y};${y - 34}" dur="${d}s" begin="${bg}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0" dur="${d}s" begin="${bg}s" repeatCount="indefinite"/></circle>`;
      const glow = `<circle cx="100" cy="110" r="30" fill="${e}" opacity=".35" filter="url(#fblur)"/><circle cx="100" cy="110" r="16" fill="#fff" opacity=".25" filter="url(#fblur)"/><circle cx="96" cy="106" r="3.4" fill="#fff" opacity=".9"/>${EY(43, 29, 2, '#bff3ff')}${EY(157, 29, 2, '#bff3ff')}${bub(70, 150, 2.6, 2.6, 0)}${bub(132, 140, 2, 3, 1)}${bub(104, 160, 1.6, 2.2, .6)}${bub(84, 96, 1.8, 2.8, 1.4)}<ellipse cx="100" cy="175" rx="40" ry="6" fill="${e}" opacity=".2" filter="url(#fblur)"/>${spark(30, 60, 4, '#fff', .8)}${spark(172, 64, 3, '#fff', .7)}`;
      return body + '<!--G-->' + glow;
    }, { mat: 'slime' }),

    /* ── 별 먹는 벌레: 굴에서 솟은 마디 몸, 네 갈래로 벌어진 턱 속의 은하 ── */
    r_stareater: Object.assign((u, a, b, e) => {
      e = e || '#ffe27a';
      const pts = chain([[100, 184], [58, 160], [70, 140], [92, 132], [130, 122], [132, 98], [100, 86]], 20);
      const T = tube(pts, t => 22 - Math.sin(t * 3.14) * 4 - t * 2);
      let rings = '', spikes = '';
      for (let i = 3; i < T.pts.length - 2; i += 4) {
        const l = T.L[i], r = T.R[i], p = T.pts[i], n = T.nrm[i];
        rings += `<path d="M${P2(l)} Q${f1(p[0] - n[1] * 5)} ${f1(p[1] + n[0] * 5)} ${P2(r)}" stroke="${b}" stroke-width="2.4" fill="none" opacity=".75"/><path d="M${f1(l[0] - n[1] * 2)} ${f1(l[1] + n[0] * 2)} Q${f1(p[0] - n[1] * 7)} ${f1(p[1] + n[0] * 7)} ${f1(r[0] - n[1] * 2)} ${f1(r[1] + n[0] * 2)}" stroke="#fff" stroke-width="1" fill="none" opacity=".28"/>`;
        const sx = l[0], sy = l[1];
        spikes += `<path d="M${f1(sx - n[1] * 4)} ${f1(sy + n[0] * 4)} L${f1(sx + n[0] * 11)} ${f1(sy + n[1] * 11)} L${f1(sx + n[1] * 4)} ${f1(sy - n[0] * 4)}Z" fill="url(#${u}L)"/>`;
      }
      const hole = `<ellipse cx="100" cy="182" rx="48" ry="9" fill="#07040c"/><path d="M52 182 L58 174 L66 178 L72 172 L80 177 M120 177 L128 172 L136 178 L144 174 L150 182" stroke="url(#${u}D)" stroke-width="5" stroke-linejoin="round" fill="none"/>`;
      const hx = 100, hy = 58;
      const petal = an => { const c = Math.cos(an), s = Math.sin(an), px = -s, py = c; const P = (r, w) => [hx + c * r + px * w, hy + s * r + py * w]; const d = `M${P2(P(14, -12))} Q${P2(P(36, -18))} ${P2(P(54, 6))} Q${P2(P(44, 2))} ${P2(P(40, 10))} Q${P2(P(30, 16))} ${P2(P(14, 12))}Z`; let t = ''; for (let k = -2; k <= 2; k++) { const q = P(22 + Math.abs(k) * 2, k * 5); t += `<path d="M${P2([q[0] - px * 2, q[1] - py * 2])} L${P2([q[0] - c * 7, q[1] - s * 7])} L${P2([q[0] + px * 2, q[1] + py * 2])}Z" fill="url(#${u}L)"/>`; } return `<path d="${d}" fill="url(#${u}D)"/><path d="${d}" fill="url(#${u}Pri)" opacity=".5"/><path d="M${P2(P(18, -8))} Q${P2(P(36, -10))} ${P2(P(44, 0))}" stroke="#fff" stroke-width="1.3" opacity=".3" fill="none"/>${t}`; };
      const petals = [.785, 2.356, 3.927, 5.498].map(petal).join('');
      const iteeth = Array.from({ length: 14 }, (_, i) => { const an = i / 14 * 6.2832, c = Math.cos(an), s = Math.sin(an); return `M${f1(hx + c * 21 - s * 2.4)} ${f1(hy + s * 21 + c * 2.4)}L${f1(hx + c * 14)} ${f1(hy + s * 14)}L${f1(hx + c * 21 + s * 2.4)} ${f1(hy + s * 21 - c * 2.4)}Z`; }).join('');
      const headB = `<circle cx="${hx}" cy="${hy}" r="28" fill="url(#${u}M)"/><circle cx="${hx}" cy="${hy}" r="28" fill="url(#${u}Phx)" opacity=".35"/>${petals}<circle cx="${hx}" cy="${hy}" r="22" fill="#06030c"/><path d="${iteeth}" fill="url(#${u}L)"/>`;
      const body = `${SH(56)}${hole}<path d="${T.d}" fill="url(#${u}M)"/><path d="${T.d}" fill="url(#${u}Psp)" opacity=".35"/>${rings}${spikes}${headB}`;
      // 입 속 은하 (회전)
      let arms = '';
      for (let k = 0; k < 3; k++) { let d = ''; for (let i = 0; i <= 14; i++) { const t = i / 14, r = 2 + t * 15, an = k * 2.094 + t * 4.2; d += (i ? 'L' : 'M') + f1(hx + Math.cos(an) * r) + ' ' + f1(hy + Math.sin(an) * r); } arms += `<path d="${d}" stroke="${e}" stroke-width="${2.4 - k * .3}" opacity=".75" fill="none" stroke-linecap="round"/>`; }
      const r = rng(31); let dust = ''; for (let i = 0; i < 12; i++) { const an = r() * 6.28, rr = 4 + r() * 14; dust += `<circle cx="${f1(hx + Math.cos(an) * rr)}" cy="${f1(hy + Math.sin(an) * rr)}" r="${f1(.5 + r() * .9)}" fill="#fff"/>`; }
      const eyes = [0, 1.571, 3.142, 4.712].map(an => EY(f1(hx + Math.cos(an) * 26), f1(hy + Math.sin(an) * 26), 2.2, e)).join('');
      const sucked = [[30, 30, 152, .9], [168, 24, 210, .8], [174, 96, 160, .7], [26, 92, 20, .7]].map(([x, y, ang, o]) => { const an = ang / 57.3; return `<path d="M${x} ${y} l${f1(Math.cos(an) * 12)} ${f1(Math.sin(an) * 12)}" stroke="${e}" stroke-width="1" opacity="${o * .5}"/>${spark(x, y, 3.4, '#fff', o)}`; }).join('');
      const glow = `<circle cx="${hx}" cy="${hy}" r="18" fill="${e}" opacity=".3" filter="url(#fblur)"/><g>${arms}${dust}${spinG(hx, hy, 9)}</g><circle cx="${hx}" cy="${hy}" r="3.4" fill="#fff"/>${eyes}${sucked}<ellipse cx="100" cy="182" rx="30" ry="4" fill="${e}" opacity=".12"/>`;
      return body + '<!--G-->' + glow;
    }, { mat: 'chitin' }),

    /* ── 망각의 영: 얼굴 없는 가면, 흩어지는 베일, 부서진 고리 ── */
    r_oblivion: Object.assign((u, a, b, e) => {
      e = e || '#efeaff';
      const veil = 'M100 14 C130 14 140 42 141 66 C143 92 158 112 152 140 L145 132 L140 152 L131 140 L125 164 L116 146 L108 170 L100 150 L92 168 L84 146 L75 162 L69 140 L60 152 L55 132 L48 140 C42 112 57 92 59 66 C60 42 70 14 100 14Z';
      const folds = `<path d="M78 84 Q72 120 76 156 M122 84 Q128 120 124 156 M92 96 Q88 130 92 164 M108 96 Q112 130 108 164" stroke="#fff" stroke-width="1.6" opacity=".18" fill="none"/><path d="M84 90 Q80 124 84 150 M116 90 Q120 124 116 150" stroke="${b}" stroke-width="2.4" opacity=".35" fill="none"/>`;
      const hand = s => `<path d="M${100 + s * 46} 104 Q${100 + s * 60} 112 ${100 + s * 64} 124" stroke="${a}" stroke-width="7" stroke-linecap="round" fill="none" opacity=".9"/>${[0, 1, 2, 3].map(i => `<path d="M${100 + s * 64} 124 q${s * (2 + i * 2)} ${6 + i} ${s * (i * 3 - 2)} ${14 + i * 2}" stroke="${a}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`).join('')}`;
      const md = 'M100 44 C112 44 118 54 117 66 C116 80 108 90 100 92 C92 90 84 80 83 66 C82 54 88 44 100 44Z';
      const mask = `<path d="M100 34 C122 34 130 52 128 70 C126 88 114 100 100 102 C86 100 74 88 72 70 C70 52 78 34 100 34Z" fill="#06040e"/><path d="${md}" fill="url(#${u}L)"/><path d="M88 50 Q100 44 112 50" stroke="#fff" stroke-width="1.6" opacity=".5" fill="none"/><path d="M87 64 Q92 67 97 64 M103 64 Q108 67 113 64" stroke="${b}" stroke-width="1.4" opacity=".55" fill="none" stroke-linecap="round"/><path d="M100 60 L100 74" stroke="${b}" stroke-width="1" opacity=".3"/><path d="M95 82 L105 82" stroke="${b}" stroke-width="1.2" opacity=".35" stroke-linecap="round"/><path d="M106 45 L101 54 L105 60 L100 68 L102 76" stroke="${b}" stroke-width="1.2" fill="none" opacity=".8"/>`;
      const r = rng(53); let frag = '';
      for (let i = 0; i < 9; i++) { const x = 58 + r() * 84, y = 156 + r() * 26, s = 2.5 + r() * 4; frag += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(s)}" height="${f1(s)}" transform="rotate(${f1(r() * 90)} ${f1(x)} ${f1(y)})" fill="${a}" opacity="${f1(.35 + r() * .5)}"/>`; }
      const body = `${SH(40)}<g class="bob"><path d="${veil}" fill="url(#${u}M)"/><path d="${veil}" fill="url(#${u}D)" opacity=".25"/>${folds}${hand(-1)}${hand(1)}${mask}${frag}</g>`;
      const drift = (x, y, s, d, bg) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${e}" opacity="0"><animate attributeName="y" values="${y};${y - 40}" dur="${d}s" begin="${bg}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="${d}s" begin="${bg}s" repeatCount="indefinite"/></rect>`;
      const glow = `<g class="bob"><circle cx="100" cy="70" r="52" fill="none" stroke="${e}" stroke-width="2.4" opacity=".4" stroke-dasharray="46 14 24 20 64 12 30 16"><animateTransform attributeName="transform" type="rotate" from="0 100 70" to="-360 100 70" dur="30s" repeatCount="indefinite"/></circle><ellipse cx="100" cy="68" rx="28" ry="34" fill="${e}" opacity=".14" filter="url(#fblur)"/><path d="M108 66 Q109 76 107 88" stroke="${e}" stroke-width="1.6" opacity=".85" fill="none" stroke-linecap="round"/><circle cx="107" cy="91" r="2" fill="${e}">${fadeA(2.4, .2)}</circle><path d="M36 134 Q30 150 34 168 M164 134 Q170 150 166 168" stroke="${e}" stroke-width="1" opacity=".5" fill="none" stroke-dasharray="2 4"/></g>${drift(70, 160, 4, 3.2, 0)}${drift(96, 166, 3, 2.6, .8)}${drift(124, 158, 5, 3.6, 1.6)}${drift(110, 172, 3, 2.8, 2.2)}${drift(82, 170, 3.5, 3, 1.2)}`;
      return body + '<!--G-->' + glow;
    }, { mat: 'ghost' }),

    /* ── 별빛 허물: 갈라진 번데기 껍질, 안에서 새는 별빛, 가는 여섯 다리 ── */
    r_husk: Object.assign((u, a, b, e) => {
      e = e || '#eafcff';
      const clip = `${u}h5c`;
      const inner = 'M100 30 Q78 70 86 104 Q76 134 94 162 L106 162 Q124 134 114 104 Q124 70 100 30Z';
      const defs = `<defs><clipPath id="${clip}"><path d="${inner}"/></clipPath></defs>`;
      const leg = (s, x0, y0, x1, y1, x2, y2) => `<path d="M${100 + s * x0} ${y0} L${100 + s * x1} ${y1} L${100 + s * x2} ${y2}" stroke="${b}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" fill="none"/><path d="M${100 + s * x0} ${y0} L${100 + s * x1} ${y1}" stroke="${a}" stroke-width="1.2" opacity=".5" fill="none"/>`;
      const legs = [-1, 1].map(s => leg(s, 22, 146, 46, 150, 56, 184) + leg(s, 26, 132, 56, 128, 72, 180) + leg(s, 16, 158, 32, 170, 36, 186)).join('');
      const shell = 'M100 22 C134 28 142 80 138 118 C134 152 118 168 100 170 C82 168 66 152 62 118 C58 80 66 28 100 22Z';
      const lh = 'M100 22 C66 28 58 80 62 118 C66 152 82 168 100 170 L94 162 Q74 134 84 104 Q74 70 98 30Z';
      const rh = 'M100 22 C134 28 142 80 138 118 C134 152 118 168 100 170 L106 162 Q126 134 116 104 Q126 70 102 30Z';
      const half = d => `<path d="${d}" fill="url(#${u}M)"/><path d="${d}" fill="url(#${u}Pri)" opacity=".7"/>`;
      const lips = `<path d="M98 30 Q74 70 84 104 Q74 134 94 162" stroke="#fff" stroke-width="2.4" opacity=".5" fill="none"/><path d="M102 30 Q126 70 116 104 Q126 134 106 162" stroke="#fff" stroke-width="2.4" opacity=".4" fill="none"/>`;
      const cracks = `<path d="M70 70 L78 78 L74 88 L82 94 M130 64 L124 74 L130 82 M66 128 L76 132 L72 142 M134 126 L124 134 L128 144" stroke="${b}" stroke-width="1.4" fill="none" opacity=".75"/>`;
      const wings = `<path d="M96 30 L68 4 L76 18 L58 16 L72 26 L60 32 L86 36Z" fill="${a}" opacity=".6"/><path d="M96 30 L70 8 M86 34 L62 30" stroke="#fff" stroke-width=".8" opacity=".5"/><path d="M104 30 L136 8 L126 22 L146 24 L128 32 L140 40 L112 38Z" fill="${a}" opacity=".6"/><path d="M104 30 L134 10 M114 36 L138 38" stroke="#fff" stroke-width=".8" opacity=".5"/>`;
      const body = `${defs}${SH(52)}${legs}<path d="${shell}" fill="url(#${u}D)"/><path d="${inner}" fill="#070b16"/>${half(lh)}${half(rh)}${lips}${cracks}${wings}`;
      const r = rng(71); let st = '';
      for (let i = 0; i < 22; i++) st += `<circle cx="${f1(80 + r() * 40)}" cy="${f1(32 + r() * 130)}" r="${f1(.5 + r() * 1.1)}" fill="#fff" opacity="${f1(.5 + r() * .5)}"/>`;
      const out = (x, y, d, bg) => `<g opacity="0" transform="translate(${x} ${y})">${spark(0, 0, 3, e)}<animateTransform attributeName="transform" type="translate" values="${x} ${y};${x + (x > 100 ? 14 : -14)} ${y - 22}" dur="${d}s" begin="${bg}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="${d}s" begin="${bg}s" repeatCount="indefinite"/></g>`;
      const glow = `<path d="${inner}" fill="${e}" opacity=".35" filter="url(#fblur)"/><g clip-path="url(#${clip})"><ellipse cx="100" cy="96" rx="12" ry="56" fill="${a}" opacity=".35"/>${st}</g>${EY(96, 84, 2.2, e, 1)}${EY(105, 84, 2.2, e, 1)}<path d="M100 36 L100 160" stroke="#fff" stroke-width="1" opacity=".4"/>${out(88, 70, 3, 0)}${out(112, 100, 3.4, 1.1)}${out(90, 132, 2.8, 2)}${out(110, 52, 3.2, .5)}${spark(64, 18, 3, e, .8)}${spark(144, 18, 2.6, e, .7)}`;
      return body + '<!--G-->' + glow;
    }, { mat: 'crystal' }),

    /* ── 공허 나방: 위로 치솟은 낫 모양 앞날개(세로 눈무늬), 땅까지 늘어진 꼬리 날개 ── */
    r_voidmoth: Object.assign((u, a, b, e) => {
      e = e || '#ff6bd6';
      const fw = 'M97 100 C68 112 30 98 12 60 C6 44 8 26 16 12 C40 28 74 48 95 72Z';
      const hw = 'M97 108 C70 108 44 122 44 144 C44 158 60 162 70 152 C68 166 56 176 40 182 C60 184 78 172 84 154 C90 138 94 126 98 120Z';
      const veins = `<path d="M95 80 Q60 66 20 26 M95 86 Q56 84 14 52 M96 94 Q64 100 26 84" stroke="${b}" stroke-width="1.2" fill="none" opacity=".6"/>`;
      const mark = `<path d="M44 62 Q56 40 70 60 Q56 82 44 62Z" fill="${b}"/><path d="M48 62 Q56 48 66 60 Q56 76 48 62Z" fill="${e}" opacity=".85"/><ellipse cx="57" cy="61" rx="1.8" ry="7" fill="#08030c"/>`;
      const half = `<path d="${hw}" fill="url(#${u}D)"/><path d="${hw}" fill="url(#${u}Pfu)" opacity=".35"/><circle cx="42" cy="182" r="3" fill="${e}" opacity=".7"/><ellipse cx="62" cy="136" rx="9" ry="6" fill="${e}" opacity=".22"/><circle cx="62" cy="136" r="3" fill="${b}"/><path d="${fw}" fill="url(#${u}M)"/><path d="${fw}" fill="url(#${u}Pfu)" opacity=".35"/><path d="M16 12 C40 28 74 48 95 72" stroke="${b}" stroke-width="3.4" fill="none"/>${veins}<ellipse cx="30" cy="40" rx="10" ry="5" transform="rotate(-50 30 40)" fill="${e}" opacity=".18"/><ellipse cx="74" cy="92" rx="12" ry="5" transform="rotate(15 74 92)" fill="${e}" opacity=".14"/>${mark}`;
      const ant = s => { let d = `M${100 + s * 3} 70 Q${100 + s * 12} 46 ${100 + s * 26} 30`; let barbs = ''; for (let i = 1; i < 9; i++) { const t = i / 9; const p = bez([100 + s * 3, 70], [100 + s * 8, 56], [100 + s * 14, 44], [100 + s * 26, 30], t); barbs += `M${f1(p[0])} ${f1(p[1])}l${s * 5 * (1 - t * .5)} ${f1(2 - t)}M${f1(p[0])} ${f1(p[1])}l${f1(-s * 3 * (1 - t * .5))} ${f1(-4 + t * 2)}`; } return `<path d="${d}" stroke="${b}" stroke-width="1.8" fill="none"/><path d="${barbs}" stroke="${a}" stroke-width="1" fill="none" opacity=".8"/>`; };
      const torso = `<ellipse cx="100" cy="124" rx="8" ry="24" fill="url(#${u}D)"/><path d="M93 112 Q100 116 107 112 M92 122 Q100 126 108 122 M93 132 Q100 136 107 132 M95 141 Q100 144 105 141" stroke="${a}" stroke-width="1.2" fill="none" opacity=".6"/><ellipse cx="100" cy="94" rx="12" ry="15" fill="url(#${u}M)"/><ellipse cx="100" cy="94" rx="12" ry="15" fill="url(#${u}Pfu)" opacity=".6"/><path d="M90 86 Q100 80 110 86" stroke="#fff" stroke-width="1.4" opacity=".3" fill="none"/><circle cx="100" cy="75" r="8" fill="url(#${u}M)"/>${ant(-1)}${ant(1)}`;
      const body = `${SH(42)}<g class="flap">${half}${mir(half)}</g>${torso}`;
      const r = rng(19); let dust = '';
      for (let i = 0; i < 10; i++) { const x = 20 + r() * 160, y = 20 + r() * 150; dust += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.6 + r() * 1)}" fill="${e}" opacity="${f1(.3 + r() * .5)}"/>`; }
      const edge = `<path d="M16 12 C40 28 74 48 95 72" stroke="${e}" stroke-width="1.2" opacity=".7" fill="none"/><ellipse cx="57" cy="61" rx="14" ry="9" fill="${e}" opacity=".22" filter="url(#fblur)"/>`;
      const glow = `<g class="flap">${edge}${mir(edge)}</g>${EY(95, 74, 2.4, e)}${EY(105, 74, 2.4, e)}<g class="spore">${dust}</g>`;
      return body + '<!--G-->' + glow;
    }, { mat: 'fur' }),

    /* ── 공허의 눈: 세로로 갈라진 거대한 눈, 기울어진 궤도 고리와 위성 눈 ── */
    r_voideye: Object.assign((u, a, b, e) => {
      e = e || '#c56bff';
      const ir = `${u}v5i`;
      const defs = `<defs>${RG(ir, [[0, '#fff'], [.25, e], [.8, b], [1, '#000']], '50%', '50%', '50%')}</defs>`;
      const ring = (rx, ry, rot, w, op) => `<ellipse cx="100" cy="92" rx="${rx}" ry="${ry}" transform="rotate(${rot} 100 92)" fill="none" stroke="url(#${u}L)" stroke-width="${w}" opacity="${op}"/>`;
      const ringFront = (rx, ry, rot, w) => `<path d="M${100 - rx} 92 A${rx} ${ry} 0 0 0 ${100 + rx} 92" transform="rotate(${rot} 100 92)" fill="none" stroke="url(#${u}L)" stroke-width="${w}"/><path d="M${100 - rx} 93 A${rx} ${ry} 0 0 0 ${100 + rx} 93" transform="rotate(${rot} 100 92)" fill="none" stroke="#fff" stroke-width="1" opacity=".4"/>`;
      const lid = 'M100 26 C142 56 142 128 100 158 C58 128 58 56 100 26Z';
      const scl = 'M100 40 C128 64 128 120 100 144 C72 120 72 64 100 40Z';
      const lash = Array.from({ length: 16 }, (_, i) => { const t = (i + .5) / 16, side = i < 8 ? -1 : 1, tt = i < 8 ? t * 2 : (t - .5) * 2; const p = bez([100, 26], [100 + side * 42, 56], [100 + side * 42, 128], [100, 158], tt); const n = side; return `M${f1(p[0])} ${f1(p[1] - 2.4)}L${f1(p[0] + n * 9)} ${f1(p[1])}L${f1(p[0])} ${f1(p[1] + 2.4)}Z`; }).join('');
      const sat = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}M)"/><circle cx="${x}" cy="${y}" r="${f1(r * .72)}" fill="#ece4f4"/><circle cx="${f1(x + r * .15)}" cy="${y}" r="${f1(r * .42)}" fill="${e}"/><ellipse cx="${f1(x + r * .15)}" cy="${y}" rx="${f1(r * .14)}" ry="${f1(r * .36)}" fill="#05020a"/>`;
      const beads = [[84, 150, 6], [100, 156, 6], [116, 150, 6]].map(([x, y, n]) => Array.from({ length: n }, (_, i) => `<circle cx="${f1(x + Math.sin(i * 1.1) * 3)}" cy="${f1(y + i * 5.4)}" r="${f1(4.4 - i * .6)}" fill="url(#${u}M)"/>`).join('')).join('');
      const eye = `<path d="${starPoly(100, 92, 16, 46, 64, .1, .4)}" fill="url(#${u}D)"/><path d="${lash}" fill="url(#${u}L)"/><path d="${lid}" fill="url(#${u}M)"/><path d="${lid}" fill="url(#${u}Pve)" opacity=".4"/><path d="${scl}" fill="#e9e1f0"/><path d="M84 70 q8 6 6 14 M116 112 q-8 -4 -10 -12 M86 118 q6 -2 10 4 M114 66 q-4 6 -2 12" stroke="#b23a6a" stroke-width="1" opacity=".55" fill="none"/><circle cx="100" cy="92" r="22" fill="url(#${ir})"/><ellipse cx="100" cy="92" rx="16" ry="3.6" fill="#05020a"/><path d="M100 40 C128 64 128 120 100 144" stroke="${b}" stroke-width="3" opacity=".35" fill="none"/>`;
      const body = `${defs}${SH(44)}<g class="bob">${ring(84, 22, -16, 5, .85)}${sat(170, 70, 7)}${beads}${eye}${ringFront(84, 22, -16, 5)}${sat(34, 112, 8)}${sat(124, 116, 5.5)}</g>`;
      const glow = `<g class="bob"><circle cx="100" cy="92" r="34" fill="${e}" opacity=".22" filter="url(#fblur)"/><circle cx="100" cy="92" r="21" fill="none" stroke="${e}" stroke-width="2.4" opacity=".8"/><path d="${Array.from({ length: 18 }, (_, i) => { const an = i / 18 * 6.2832; return `M${f1(100 + Math.cos(an) * 7)} ${f1(92 + Math.sin(an) * 7)}L${f1(100 + Math.cos(an) * 19)} ${f1(92 + Math.sin(an) * 19)}`; }).join('')}" stroke="${e}" stroke-width="1" opacity=".55"/><ellipse cx="100" cy="92" rx="16" ry="3.6" fill="#05020a"/><circle cx="92" cy="84" r="4" fill="#fff" opacity=".9"/><circle cx="108" cy="99" r="1.8" fill="#fff" opacity=".6"/><ellipse cx="100" cy="92" rx="70" ry="70" fill="none" stroke="${e}" stroke-width="1" opacity=".35" stroke-dasharray="2 9"><animateTransform attributeName="transform" type="rotate" from="0 100 92" to="360 100 92" dur="24s" repeatCount="indefinite"/></ellipse><circle cx="34" cy="112" r="8" fill="${e}" opacity=".25" filter="url(#fblur)"/>${spark(160, 140, 3, e, .7)}${spark(40, 40, 3.4, e, .8)}</g>`;
      return body + '<!--G-->' + glow;
    }, { mat: 'flesh' }),

    /* ── 공허 사제: 별자리 무늬 겉옷, 행성 궤도 고리, 두 손에 받친 공허 구슬 ── */
    r_voidpriest: Object.assign((u, a, b, e) => {
      e = e || '#ff6bd6';
      const orb = `${u}p5o`;
      const defs = `<defs>${RG(orb, [[0, '#fff'], [.35, e], [1, b]], '40%', '36%', '60%')}</defs>`;
      const orbitBack = `<path d="M60 52 A42 12 0 0 1 140 40" transform="rotate(-10 100 46)" fill="none" stroke="url(#${u}L)" stroke-width="2.4" opacity=".8"/><circle cx="138" cy="36" r="6" fill="url(#${u}M)"/><circle cx="66" cy="44" r="4" fill="url(#${u}L)"/>`;
      const orbitFront = `<path d="M60 52 A42 12 0 0 0 140 40" transform="rotate(-10 100 46)" fill="none" stroke="url(#${u}L)" stroke-width="2.4"/><circle cx="116" cy="58" r="4.6" fill="url(#${orb})"/>`;
      const robe = 'M100 40 C122 40 132 60 134 84 L150 176 Q140 183 128 178 Q116 185 104 180 Q92 185 80 178 Q66 183 50 176 L66 84 C68 60 78 40 100 40Z';
      const panel = 'M90 120 L110 120 L122 178 Q100 184 78 178Z';
      const cons = `<path d="M86 136 L94 128 L104 134 L100 146 M110 150 L116 160 L108 170 M88 160 L96 166" stroke="url(#${u}L)" stroke-width=".9" opacity=".7" fill="none"/>`;
      const folds = `<path d="M74 100 Q70 140 62 174 M126 100 Q130 140 138 174 M84 96 Q80 130 76 176 M116 96 Q120 130 124 176" stroke="${b}" stroke-width="2.2" opacity=".45" fill="none"/><path d="M71 104 Q66 140 58 172 M129 104 Q134 140 142 172" stroke="#fff" stroke-width="1.2" opacity=".15" fill="none"/>`;
      const hem = `<path d="M50 176 Q66 183 80 178 Q92 185 104 180 Q116 185 128 178 Q140 183 150 176 L151 181 Q140 188 128 183 Q116 190 104 185 Q92 190 80 183 Q66 188 49 181Z" fill="url(#${u}L)"/>`;
      const mantle = `<path d="M70 72 Q100 60 130 72 L138 98 Q120 92 100 104 Q80 92 62 98Z" fill="url(#${u}D)"/><path d="M62 98 Q80 92 100 104 Q120 92 138 98" stroke="url(#${u}L)" stroke-width="2" fill="none"/>${[70, 80, 90, 110, 120, 130].map(x => `<circle cx="${x}" cy="${x < 100 ? 97 + (x - 70) * .17 : 97 + (130 - x) * .17}" r="1.4" fill="url(#${u}L)"/>`).join('')}`;
      const hood = `<path d="M100 24 C124 24 134 48 131 70 Q116 82 100 82 Q84 82 69 70 C66 48 76 24 100 24Z" fill="url(#${u}M)"/><path d="M100 24 C110 34 112 50 110 60" stroke="${b}" stroke-width="1.6" opacity=".4" fill="none"/><ellipse cx="100" cy="58" rx="15" ry="18" fill="#05030a"/><path d="M86 52 Q100 38 114 52" stroke="#fff" stroke-width="1.2" opacity=".25" fill="none"/>`;
      const sleeve = s => `<path d="M${100 + s * 30} 86 Q${100 + s * 46} 110 ${100 + s * 34} 132 L${100 + s * 8} 124 Q${100 + s * 14} 104 ${100 + s * 20} 90Z" fill="url(#${u}M)"/><path d="M${100 + s * 34} 132 L${100 + s * 8} 124" stroke="url(#${u}L)" stroke-width="2.4"/><path d="M${100 + s * 10} 122 Q${100 + s * 6} 116 ${100 + s * 9} 110 M${100 + s * 13} 124 Q${100 + s * 12} 116 ${100 + s * 16} 112 M${100 + s * 16} 125 Q${100 + s * 18} 118 ${100 + s * 22} 116" stroke="#d6cde6" stroke-width="2" stroke-linecap="round" fill="none"/>`;
      const staff = `<path d="M152 34 L158 182" stroke="url(#${u}L)" stroke-width="3.4" stroke-linecap="round"/><circle cx="152" cy="24" r="7.5" fill="url(#${orb})"/><ellipse cx="152" cy="24" rx="13" ry="4" transform="rotate(-25 152 24)" fill="none" stroke="url(#${u}L)" stroke-width="1.6"/><ellipse cx="152" cy="24" rx="13" ry="4" transform="rotate(30 152 24)" fill="none" stroke="url(#${u}L)" stroke-width="1.6"/><circle cx="153" cy="44" r="3" fill="url(#${u}L)"/>`;
      const body = `${defs}${SH(58)}${staff}${orbitBack}<path d="${robe}" fill="url(#${u}M)"/><path d="${panel}" fill="url(#${u}D)"/>${cons}${folds}${hem}${mantle}${hood}${orbitFront}${sleeve(-1)}${sleeve(1)}<circle cx="100" cy="112" r="11" fill="url(#${orb})"/><ellipse cx="100" cy="112" rx="17" ry="4.4" transform="rotate(-18 100 112)" fill="none" stroke="url(#${u}L)" stroke-width="1.4"/>`;
      const cdots = [[86, 136], [94, 128], [104, 134], [100, 146], [110, 150], [116, 160], [108, 170], [88, 160], [96, 166]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.1 : 1.7}" fill="${i % 2 ? '#fff' : e}"/>`).join('');
      const r = rng(41); let hs = ''; for (let i = 0; i < 6; i++) hs += `<circle cx="${f1(90 + r() * 20)}" cy="${f1(66 + r() * 8)}" r="${f1(.4 + r() * .6)}" fill="#fff" opacity=".8"/>`;
      const glow = `<circle cx="100" cy="112" r="24" fill="${e}" opacity=".35" filter="url(#fblur)"><animate attributeName="r" values="20;27;20" dur="2.4s" repeatCount="indefinite"/></circle><circle cx="96" cy="108" r="3" fill="#fff" opacity=".9"/>${EY(94, 57, 2.4, e, 1)}${EY(106, 57, 2.4, e, 1)}${hs}${cdots}<circle cx="152" cy="24" r="14" fill="${e}" opacity=".28" filter="url(#fblur)"/><circle cx="116" cy="58" r="8" fill="${e}" opacity=".25" filter="url(#fblur)"/>${spark(166, 54, 3, e, .7)}${spark(140, 70, 2, '#fff', .6)}`;
      return body + '<!--G-->' + glow;
    }, { mat: 'ghost' }),

    /* ── 공허의 사도 (정예): 일식 원반, 별 지도 망토, 네 팔과 두 곡도 ── */
    r_apostle: Object.assign((u, a, b, e) => {
      e = e || '#c56bff';
      const orb = `${u}a5o`, cor = `${u}a5c`;
      const defs = `<defs>${RG(orb, [[0, '#fff'], [.35, e], [1, b]], '40%', '36%', '60%')}${RG(cor, [[0, e, 0], [.5, e, 0], [.58, '#fff', .9], [.66, e, .7], [1, e, 0]], '50%', '50%', '50%')}</defs>`;
      const ecl = `<circle cx="100" cy="58" r="66" fill="url(#${cor})"/><path d="${starPoly(100, 58, 18, 42, 66, .05, .5)}" fill="${e}" opacity=".28"/><circle cx="100" cy="58" r="40" fill="#050208"/><circle cx="100" cy="58" r="40" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/>`;
      const capeH = `<path d="M100 72 C64 72 24 92 10 142 L22 134 L20 164 L34 148 L38 180 L52 160 L62 186 L74 160 L100 130Z" fill="url(#${u}D)"/><path d="M100 72 C64 72 24 92 10 142 L22 134 L20 164 L34 148 L38 180 L52 160 L62 186 L74 160 L100 130Z" fill="${e}" opacity=".08"/><path d="M30 120 L44 110 L52 124 L66 116 M28 152 L40 146 M56 146 L66 138 L74 150" stroke="url(#${u}L)" stroke-width=".8" opacity=".55" fill="none"/><path d="M98 74 C64 76 28 96 14 138" stroke="url(#${u}L)" stroke-width="2.4" fill="none"/>`;
      const blade = `<path d="M38 48 L50 66" stroke="url(#${u}L)" stroke-width="4" stroke-linecap="round"/><path d="M36 50 C18 34 16 16 30 2 C28 20 36 34 44 44Z" fill="url(#${u}L)"/><path d="M36 50 C22 36 20 18 30 2" stroke="#fff" stroke-width="1" opacity=".6" fill="none"/><path d="M30 54 L46 42" stroke="url(#${u}D)" stroke-width="4" stroke-linecap="round"/>`;
      const upArm = `<path d="M70 86 Q54 80 48 64" stroke="url(#${u}D)" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M70 86 Q54 80 48 64" stroke="${a}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/><circle cx="46" cy="62" r="6" fill="url(#${u}M)"/>`;
      const loArm = `<path d="M76 106 Q80 124 94 128" stroke="url(#${u}D)" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M76 106 Q80 124 94 128" stroke="${a}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>`;
      const pauld = `<ellipse cx="72" cy="84" rx="17" ry="11" fill="url(#${u}M)"/><path d="M58 80 L54 66 L64 76 L66 62 L72 74" fill="url(#${u}L)"/><path d="M60 88 Q72 82 86 86" stroke="url(#${u}L)" stroke-width="1.6" fill="none"/>`;
      const half = `${capeH}${upArm}${blade}${loArm}${pauld}`;
      const torso = 'M80 78 L120 78 L127 118 L116 148 L84 148 L73 118Z';
      const skirt = 'M84 144 L116 144 L138 184 L62 184Z';
      const tors = `<path d="${skirt}" fill="url(#${u}M)"/><path d="M92 146 L86 184 M100 146 L100 184 M108 146 L114 184" stroke="${b}" stroke-width="2" opacity=".6"/><path d="M62 184 L138 184 L136 178 L64 178Z" fill="url(#${u}L)" opacity=".7"/><path d="${torso}" fill="url(#${u}M)"/><path d="${torso}" fill="url(#${u}Ppl)" opacity=".45"/><circle cx="100" cy="100" r="10" fill="#07040c"/><circle cx="100" cy="100" r="10" fill="none" stroke="url(#${u}L)" stroke-width="2"/><path d="M78 122 Q100 130 122 122" stroke="url(#${u}L)" stroke-width="2" fill="none"/>`;
      const helm = `${[-50, -30, -14, 0, 14, 30, 50].map(d => { const an = (d - 90) / 57.3, c = Math.cos(an), s = Math.sin(an); return `<path d="M${f1(100 + c * 12 - s * 2.6)} ${f1(46 + s * 12 + c * 2.6)}L${f1(100 + c * (d === 0 ? 34 : 26))} ${f1(46 + s * (d === 0 ? 34 : 26))}L${f1(100 + c * 12 + s * 2.6)} ${f1(46 + s * 12 - c * 2.6)}Z" fill="url(#${u}L)"/>`; }).join('')}<path d="M100 28 C114 28 118 44 116 58 L108 74 L92 74 L84 58 C82 44 86 28 100 28Z" fill="url(#${u}M)"/><path d="M100 30 L100 70" stroke="${b}" stroke-width="5" stroke-linecap="round"/><path d="M88 40 Q100 32 112 40" stroke="#fff" stroke-width="1.4" opacity=".35" fill="none"/>`;
      const body = `${defs}${SH(70)}${ecl}${half}${mir(half)}${tors}${helm}<circle cx="100" cy="128" r="9" fill="url(#${orb})"/>`;
      const r = rng(61); let st = '';
      for (let i = 0; i < 14; i++) { const x = 16 + r() * 56, y = 100 + r() * 76; if (x + (186 - y) * .4 < 30) continue; st += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.5 + r() * 1)}" fill="#fff" opacity="${f1(.4 + r() * .6)}"/>`; }
      const glowH = `${st}<path d="M36 50 C22 36 20 18 30 2" stroke="${e}" stroke-width="1.6" opacity=".7" fill="none"/>`;
      const glow = `${glowH}${mir(glowH)}<path d="M100 28 C114 28 118 44 116 58 L108 74 L92 74 L84 58 C82 44 86 28 100 28Z" fill="none" stroke="${e}" stroke-width="1.2" opacity=".75"/><path d="M80 78 L120 78 L127 118" fill="none" stroke="${e}" stroke-width="1" opacity=".4"/><path d="M100 34 L100 66" stroke="${e}" stroke-width="2.6" stroke-linecap="round"/><path d="M100 34 L100 66" stroke="#fff" stroke-width="1" stroke-linecap="round"/><rect x="94" y="30" width="12" height="40" fill="${e}" opacity=".35" filter="url(#fblur)"/>${EY(91, 52, 1.8, e)}${EY(109, 52, 1.8, e)}<circle cx="100" cy="100" r="5" fill="${e}">${fadeA(2, .4)}</circle><circle cx="100" cy="100" r="12" fill="${e}" opacity=".3" filter="url(#fblur)"/><circle cx="100" cy="128" r="16" fill="${e}" opacity=".35" filter="url(#fblur)"/><circle cx="97" cy="125" r="2.4" fill="#fff"/><circle cx="100" cy="58" r="44" fill="none" stroke="#fff" stroke-width="1" opacity=".5">${fadeA(3, .1)}</circle>`;
      return body + '<!--G-->' + glow;
    }, { mat: 'metal' }),

    /* ── 쌍둥이 별 (정예): 서로 도는 두 별, 플라스마 다리, 강착 원반 ── */
    r_twinstar: Object.assign((u, a, b, e) => {
      e = e || '#ffffff';
      const sA = `${u}w5a`, sB = `${u}w5b`;
      const defs = `<defs>${RG(sA, [[0, '#fffbe6'], [.45, a], [.85, '#e08a1a'], [1, b]], '38%', '34%', '66%')}${RG(sB, [[0, '#ffffff'], [.45, '#cfe8ff'], [.85, '#6a8ad8'], [1, '#1a2448']], '38%', '34%', '66%')}</defs>`;
      const disk = (half) => `<path d="M14 100 A86 20 0 0 ${half} 186 100" transform="rotate(-14 100 100)" fill="none" stroke="${a}" stroke-width="7" opacity="${half ? .9 : .5}"/><path d="M14 100 A86 20 0 0 ${half} 186 100" transform="rotate(-14 100 100)" fill="none" stroke="#fff" stroke-width="1.6" opacity="${half ? .6 : .3}"/>`;
      const star = (x, y, r, g, n) => `<path d="${starPoly(x, y, n, r * 1.02, r * 1.32, .2, .45)}" fill="url(#${g})" opacity=".85"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${g})"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}Psp)" opacity=".28"/><path d="M${f1(x - r * .6)} ${f1(y - r * .55)} Q${x} ${f1(y - r * .9)} ${f1(x + r * .5)} ${f1(y - r * .62)}" stroke="#fff" stroke-width="2" opacity=".55" fill="none"/>`;
      const face = (x, y, r, s) => `<path d="M${f1(x - r * .62)} ${f1(y)} Q${x} ${f1(y - r * .42)} ${f1(x + r * .62)} ${f1(y)} Q${x} ${f1(y + r * .3)} ${f1(x - r * .62)} ${f1(y)}Z" fill="${b}"/><path d="M${f1(x - r * .5)} ${f1(y + r * .5)} Q${x} ${f1(y + r * .62)} ${f1(x + r * .5)} ${f1(y + r * .48)}" stroke="${b}" stroke-width="1.6" opacity=".6" fill="none"/>`;
      const bridge = `<path d="M84 96 C102 92 112 112 126 118" stroke="${a}" stroke-width="12" fill="none" stroke-linecap="round" opacity=".55"/><path d="M84 96 C102 92 112 112 126 118" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>`;
      const body = `${defs}${SH(62)}<g class="orb">${disk(1)}${bridge}${star(68, 80, 31, sA, 14)}${face(68, 82, 31)}${star(138, 126, 20, sB, 11)}${face(138, 127, 20)}${disk(0)}</g>`;
      const loop = (x, y, r, an, c) => { const c1 = Math.cos(an), s1 = Math.sin(an); return `<path d="M${f1(x + c1 * r - s1 * 8)} ${f1(y + s1 * r + c1 * 8)} q${f1(c1 * 22)} ${f1(s1 * 22)} ${f1(s1 * 16)} ${f1(-c1 * 16)}" stroke="${c}" stroke-width="2.4" fill="none" opacity=".85" stroke-linecap="round"/>`; };
      const glow = `<g class="orb"><circle cx="68" cy="80" r="44" fill="${a}" opacity=".22" filter="url(#fblur)"/><circle cx="138" cy="126" r="30" fill="#bfe0ff" opacity=".22" filter="url(#fblur)"/><path d="M84 96 C102 92 112 112 126 118" stroke="#fff" stroke-width="2" fill="none" stroke-dasharray="6 8" opacity=".9"><animate attributeName="stroke-dashoffset" values="0;-28" dur="1s" repeatCount="indefinite"/></path>${loop(68, 80, 30, -2.2, a)}${loop(68, 80, 30, 2.6, '#ffb24a')}${loop(138, 126, 19, -.6, '#dff0ff')}${EY(60, 81, 3.4, e, 1)}${EY(76, 81, 3.4, e, 1)}${EY(133, 126, 2.4, e, 1)}${EY(143, 126, 2.4, e, 1)}${spark(26, 40, 5, '#fff', .9)}${spark(172, 82, 4, '#fff', .8)}${spark(112, 166, 3.4, '#fff', .7)}${spark(150, 30, 3, a, .8)}</g>`;
      return body + '<!--G-->' + glow;
    }, { mat: 'slime' }),

    /* ── 별 조각: 사방으로 튀어나온 결정 파편, 혜성 꼬리, 외눈 핵 ── */
    r_starshard: Object.assign((u, a, b, e) => {
      e = e || '#ffffff';
      const cr = `${u}s5c`, tl = `${u}s5t`;
      const defs = `<defs>${RG(cr, [[0, '#fff'], [.5, a], [1, '#c89a2a']], '40%', '36%', '62%')}<linearGradient id="${tl}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}" stop-opacity=".9"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></linearGradient></defs>`;
      const cx = 104, cy = 86;
      const tail = `<path d="M${cx - 14} ${cy - 8} L4 150 L34 182 L${cx + 10} ${cy + 14}Z" fill="url(#${tl})" opacity=".75" filter="url(#fblur)"/><path d="M${cx - 10} ${cy - 4} L10 150 M${cx - 4} ${cy + 2} L24 170 M${cx + 2} ${cy + 8} L44 176 M${cx - 12} ${cy + 4} L30 148" stroke="url(#${tl})" stroke-width="2" opacity=".75" stroke-linecap="round"/>`;
      const bits = [[52, 70, 20, 7], [160, 120, -30, 6], [150, 40, 50, 5]].map(([x, y, r, l]) => `<path d="M${x} ${y - l} L${x + l * .5} ${y} L${x} ${y + l} L${x - l * .5} ${y}Z" transform="rotate(${r} ${x} ${y})" fill="url(#${u}M)"/>`).join('');
      const sh = [[-92, 74, 12], [-48, 56, 11], [-8, 66, 10], [34, 48, 9], [74, 60, 11], [118, 40, 9], [150, 46, 8], [-140, 50, 9], [200, 30, 7]];
      const shards = sh.map(([deg, len, w]) => { const an = deg / 57.3, c = Math.cos(an), s = Math.sin(an), px = -s, py = c; const b0 = [cx + c * 10, cy + s * 10], mid = [cx + c * len * .55, cy + s * len * .55], tip = [cx + c * len, cy + s * len]; const l = [mid[0] + px * w, mid[1] + py * w], r = [mid[0] - px * w, mid[1] - py * w]; return `<path d="M${P2(b0)}L${P2(l)}L${P2(tip)}Z" fill="url(#${u}M)"/><path d="M${P2(b0)}L${P2(r)}L${P2(tip)}Z" fill="url(#${u}D)"/><path d="M${P2(b0)}L${P2(tip)}" stroke="#fff" stroke-width="1" opacity=".5"/>`; }).join('');
      const body = `${defs}${SH(44)}<g class="orb">${tail}${bits}${shards}<circle cx="${cx}" cy="${cy}" r="18" fill="url(#${cr})"/><path d="M${cx - 10} ${cy} Q${cx} ${cy - 9} ${cx + 10} ${cy} Q${cx} ${cy + 8} ${cx - 10} ${cy}Z" fill="${b}"/></g>`;
      const glow = `<g class="orb"><circle cx="${cx}" cy="${cy}" r="34" fill="${a}" opacity=".35" filter="url(#fblur)"/>${EY(cx, cy, 4.2, e, 1)}${spark(cx, cy - 74, 6, '#fff', .9)}${spark(cx + 40, cy - 30, 4, '#fff', .8)}${spark(cx + 58, cy + 52, 4, '#fff', .8)}${spark(40, 140, 3, a, .8)}${spark(62, 124, 2.4, '#fff', .7)}${spark(28, 160, 2, '#fff', .6)}${spark(50, 160, 1.8, a, .6)}<circle cx="${cx}" cy="${cy}" r="24" fill="none" stroke="#fff" stroke-width="1" opacity=".6"><animate attributeName="r" values="18;40" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values=".7;0" dur="1.8s" repeatCount="indefinite"/></circle></g>`;
      return body + '<!--G-->' + glow;
    }, { mat: 'crystal' }),

    /* ── 공허 박쥐: 망토처럼 감싸는 찢긴 날개 속 성운, 긴 귀, 여섯 눈 ── */
    r_voidbat: Object.assign((u, a, b, e) => {
      e = e || '#c56bff';
      const nb = `${u}b5n`;
      const defs = `<defs>${RG(nb, [[0, e, .55], [.6, e, .12], [1, b, 0]], '40%', '55%', '60%')}</defs>`;
      const wing = 'M98 72 C68 52 32 58 16 92 C8 114 12 142 22 166 L33 150 L39 172 L51 154 L60 178 L70 158 L80 174 Q84 140 92 118Z';
      const bones = `<path d="M40 64 L22 166 M40 64 L39 172 M40 64 L60 178 M40 64 L80 174 M40 64 Q70 64 96 76" stroke="url(#${u}D)" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M40 64 L22 166 M40 64 L60 178" stroke="${a}" stroke-width="1" fill="none" opacity=".6"/><path d="M40 64 Q34 52 42 46 Q40 56 44 62Z" fill="url(#${u}L)"/>`;
      const rips = `<path d="M30 118 L38 124 L34 134 L42 130" stroke="#05030a" stroke-width="2.4" fill="none"/><path d="M58 104 Q62 116 56 126 Q64 118 68 106Z" fill="#05030a"/>`;
      const half = `<path d="${wing}" fill="url(#${u}D)"/><path d="${wing}" fill="url(#${nb})"/>${bones}${rips}`;
      const ear = s => `<path d="M${100 + s * 10} 60 L${100 + s * 32} 12 L${100 + s * 20} 58Z" fill="url(#${u}M)"/><path d="M${100 + s * 12} 58 L${100 + s * 29} 20 L${100 + s * 18} 56Z" fill="${e}" opacity=".3"/><path d="M${100 + s * 14} 50 l${s * 6} -2 M${100 + s * 16} 42 l${s * 6} -2" stroke="${b}" stroke-width="1" opacity=".6"/>`;
      const torso = `<ellipse cx="100" cy="112" rx="23" ry="30" fill="url(#${u}M)"/><ellipse cx="100" cy="112" rx="23" ry="30" fill="url(#${u}Pfu)" opacity=".7"/><path d="M90 96 Q100 104 110 96 Q100 116 90 96Z" fill="#fff" opacity=".1"/><path d="M90 140 l-4 10 l4 -3 l2 6 M110 140 l4 10 l-4 -3 l-2 6" stroke="url(#${u}L)" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M100 140 Q96 160 110 172 Q118 178 116 184" stroke="${b}" stroke-width="2.4" fill="none"/><path d="M116 184 l-4 -6 l8 2Z" fill="${e}" opacity=".8"/>`;
      const head = `${ear(-1)}${ear(1)}<ellipse cx="100" cy="68" rx="20" ry="17" fill="url(#${u}M)"/><ellipse cx="100" cy="68" rx="20" ry="17" fill="url(#${u}Pfu)" opacity=".6"/><path d="M100 64 Q95 72 97 78 L103 78 Q105 72 100 64Z" fill="${a}"/><path d="M100 64 Q95 72 97 78" stroke="#fff" stroke-width=".8" opacity=".35" fill="none"/><path d="M87 80 Q100 94 113 80 Q100 87 87 80Z" fill="#12060e"/><path d="M91 81 l2 7 l2 -6 M105 81 l2 6 l2 -7" fill="#f2ead8"/>`;
      const body = `${defs}${SH(52)}<g class="flap">${half}${mir(half)}</g>${torso}${head}`;
      const r = rng(23); let st = '';
      for (let i = 0; i < 18; i++) { const x = 18 + r() * 66, y = 80 + r() * 90; if (y > 168 || x + (y - 80) * .05 < 20) continue; st += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.5 + r() * 1)}" fill="${r() < .4 ? e : '#fff'}" opacity="${f1(.5 + r() * .5)}"/>`; }
      const glowH = `${st}<path d="M33 150 L39 172 L51 154 L60 178 L70 158 L80 174" stroke="${e}" stroke-width="1" opacity=".6" fill="none"/><path d="M30 118 L38 124 L34 134 L42 130" stroke="${e}" stroke-width=".8" opacity=".7" fill="none"/>`;
      const eyes = [[91, 66, 3], [109, 66, 3], [86, 60, 2], [114, 60, 2], [94, 58, 1.5], [106, 58, 1.5]].map(([x, y, r]) => EY(x, y, r, e)).join('');
      const glow = `<g class="flap">${glowH}${mir(glowH)}</g>${eyes}`;
      return body + '<!--G-->' + glow;
    }, { mat: 'fur' }),
  };
  Object.assign(FOE_K, K);
  const MAP = { dollqueen: 'r_clockqueen', drowned: 'r_bloated', twinsp: 'r_tidespirit', worm: 'r_stareater', oblivion: 'r_oblivion', husk: 'r_husk', voidmoth: 'r_voidmoth', voideye: 'r_voideye', priest: 'r_voidpriest', apostle: 'r_apostle', twinstar: 'r_twinstar', starshard: 'r_starshard', voidbat: 'r_voidbat' };
  // 정예는 조금 더 크게
  const SC = { twinsp: 1.28, twinstar: 1.28, starshard: .72 };
  if (typeof D !== 'undefined') for (const id in MAP) if (D.EN[id]) { D.EN[id].art.k = MAP[id]; if (SC[id]) D.EN[id].art.s = SC[id]; }
})();
