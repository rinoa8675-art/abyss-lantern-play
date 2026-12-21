'use strict';
/* 막별 배경 (세로 420×900). 여러 겹(먼 하늘 → 실루엣 → 안개 → 바닥 → 테두리 어둠)으로 깊이를 만듭니다. */
var SCENES = (function () {
  let n = 0;
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rg = (id, stops, cx = '50%', cy = '50%', r = '50%') => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a == null ? 1 : a}"/>`).join('')}</radialGradient>`;
  const lgr = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a == null ? 1 : a}"/>`).join('')}</linearGradient>`;
  const fog = (u, y, h, op, cls) => `<g class="${cls}" opacity="${op}"><ellipse cx="90" cy="${y}" rx="260" ry="${h}" fill="url(#${u}fg)"/><ellipse cx="420" cy="${y + 12}" rx="240" ry="${h * .8}" fill="url(#${u}fg)"/><ellipse cx="700" cy="${y - 6}" rx="260" ry="${h}" fill="url(#${u}fg)"/></g>`;

  // 나무 한 그루: 줄기 + 가지 + 늘어진 이끼
  function tree(r, x, base, h, w, col) {
    const top = base - h;
    let s = `<path d="M${x - w} ${base} C${x - w * .6} ${base - h * .4} ${x - w * .3} ${top + h * .3} ${x - w * .25} ${top} L${x + w * .25} ${top} C${x + w * .3} ${top + h * .3} ${x + w * .6} ${base - h * .4} ${x + w} ${base}Z" fill="${col}"/>`;
    s += `<path d="M${x - w * 1.8} ${base} Q${x - w} ${base - 8} ${x - w * .5} ${base - 20} L${x + w * .5} ${base - 20} Q${x + w} ${base - 8} ${x + w * 1.9} ${base}Z" fill="${col}"/>`;
    const nb = 4 + (r() * 3 | 0);
    for (let i = 0; i < nb; i++) {
      const y = top + h * (.08 + i * .16), d = i % 2 ? 1 : -1, len = w * (3 + r() * 4), bx = x + d * w * .2;
      const ex = bx + d * len, ey = y - 20 - r() * 40;
      s += `<path d="M${bx} ${y + 6} Q${bx + d * len * .5} ${y - 6} ${ex} ${ey} L${ex - d * 2} ${ey + 3} Q${bx + d * len * .45} ${y + 2} ${bx} ${y + 14}Z" fill="${col}"/>`;
      s += `<path d="M${bx + d * len * .55} ${y - 6} q${d * 10} -14 ${d * 16} -30" stroke="${col}" stroke-width="2" fill="none"/>`;
      if (r() < .7) { const mx = bx + d * len * (.4 + r() * .4), my = y - 4; s += `<path d="M${mx - 4} ${my} q2 ${18 + r() * 26} 0 ${30 + r() * 30} M${mx + 3} ${my} q-2 ${14 + r() * 20} 2 ${24 + r() * 22}" stroke="${col}" stroke-width="1.6" fill="none"/>`; }
    }
    return s;
  }

  function forest(u) {
    const r = rnd(11);
    let s = `<defs>${lgr(u + 'sk', [[0, '#0c1a1a'], [.42, '#203a2c'], [.62, '#2c3a22'], [1, '#070a06']])}${rg(u + 'mn', [[0, '#fff6d6', .95], [.18, '#ffe7a8', .55], [1, '#ffd27a', 0]])}${rg(u + 'fg', [[0, '#b8d8b0', .55], [1, '#b8d8b0', 0]])}${lgr(u + 'ry', [[0, '#fff2c0', .32], [1, '#fff2c0', 0]])}${lgr(u + 'gd', [[0, '#1c2414'], [1, '#050703']])}${rg(u + 'vg', [[.55, '#000', 0], [1, '#000', .85]], '50%', '45%', '75%')}${rg(u + 'pl', [[0, '#ffcf7a', .25], [1, '#ffcf7a', 0]])}</defs>`;
    s += `<rect width="420" height="900" fill="url(#${u}sk)"/>`;
    s += `<circle cx="300" cy="200" r="170" fill="url(#${u}mn)"/><circle cx="300" cy="200" r="34" fill="#fff4d0" opacity=".85"/>`;
    // 빛줄기
    s += `<g class="rays" style="mix-blend-mode:screen">${[0, 1, 2, 3, 4].map(i => `<path d="M${250 + i * 26} 120 L${60 + i * 70} 640 L${100 + i * 78} 640 L${264 + i * 26} 120Z" fill="url(#${u}ry)" opacity="${.16 + (i % 2) * .14}"/>`).join('')}</g>`;
    // 먼 숲 (흐린 색)
    s += `<g opacity=".55">${Array.from({ length: 9 }, (_, i) => tree(r, -10 + i * 55 + r() * 20, 470, 260 + r() * 120, 7 + r() * 4, '#2f4a3a')).join('')}</g>`;
    s += fog(u, 420, 40, .7, 'fogA');
    s += `<g opacity=".85">${Array.from({ length: 6 }, (_, i) => tree(r, 10 + i * 80 + r() * 20, 500, 330 + r() * 120, 11 + r() * 5, '#16261c')).join('')}</g>`;
    s += fog(u, 480, 34, .55, 'fogB');
    // 바닥 (전투 무대)
    s += `<path d="M-20 470 C80 450 180 462 260 456 C330 452 390 460 440 468 L440 900 L-20 900Z" fill="url(#${u}gd)"/>`;
    s += `<ellipse cx="210" cy="520" rx="220" ry="46" fill="url(#${u}pl)"/>`;
    s += Array.from({ length: 70 }, () => { const x = r() * 420, y = 465 + r() * 70, h = 6 + r() * 14; return `<path d="M${x} ${y} q${(r() - .5) * 6} ${-h * .6} ${(r() - .5) * 8} ${-h}" stroke="#2a3a1e" stroke-width="1.4" fill="none"/>`; }).join('');
    s += Array.from({ length: 6 }, () => { const x = r() * 420, y = 500 + r() * 60; return `<ellipse cx="${x}" cy="${y}" rx="${10 + r() * 16}" ry="${4 + r() * 4}" fill="#0c1008"/>`; }).join('');
    // 가까운 나무 (가장자리 프레임)
    s += tree(r, -30, 900, 900, 34, '#050805') + tree(r, 450, 900, 860, 30, '#050805');
    s += Array.from({ length: 8 }, () => { const x = r() * 420, y = 120 + r() * 300; return `<circle class="ffly" cx="${x}" cy="${y}" r="${1.5 + r() * 1.5}" fill="#e8ff9a" style="animation-delay:${(r() * 4).toFixed(1)}s"/>`; }).join('');
    s += `<rect width="420" height="900" fill="url(#${u}vg)"/>`;
    return s;
  }

  function castle(u) {
    const r = rnd(23);
    let s = `<defs>${lgr(u + 'sk', [[0, '#041418'], [.45, '#0d3a44'], [.62, '#0a2a32'], [1, '#02070a']])}${rg(u + 'gl', [[0, '#7affe1', .5], [1, '#7affe1', 0]])}${rg(u + 'fg', [[0, '#7fd8d0', .45], [1, '#7fd8d0', 0]])}${lgr(u + 'ry', [[0, '#bffff0', .35], [1, '#bffff0', 0]])}${lgr(u + 'wt', [[0, '#0b3038'], [1, '#020809']])}${rg(u + 'vg', [[.55, '#000', 0], [1, '#000', .88]], '50%', '45%', '75%')}${lgr(u + 'st', [[0, '#2a4448'], [1, '#0c1a1c']])}</defs>`;
    s += `<rect width="420" height="900" fill="url(#${u}sk)"/>`;
    // 물 위에서 내려오는 빛
    s += `<g class="rays">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${40 + i * 70} 0 L${10 + i * 76} 620 L${40 + i * 80} 620 L${70 + i * 70} 0Z" fill="url(#${u}ry)" opacity="${.25 + (i % 3) * .12}"/>`).join('')}</g>`;
    // 먼 성채
    s += `<g fill="#0e2f36" opacity=".9"><path d="M0 470 L0 330 L30 330 L30 300 L44 300 L44 330 L70 330 L70 250 L84 220 L98 250 L98 470Z"/><path d="M120 470 L120 210 L132 210 L132 170 L150 120 L168 170 L168 210 L180 210 L180 470Z"/><path d="M200 470 L200 280 L230 280 L230 250 L250 250 L250 280 L290 280 L290 190 L304 150 L318 190 L318 470Z"/><path d="M330 470 L330 300 L360 300 L360 270 L380 270 L380 300 L420 300 L420 470Z"/></g>`;
    s += `<g fill="#7affe1" opacity=".55">${[[80, 280], [146, 190], [150, 240], [302, 220], [304, 260], [370, 330], [40, 360]].map(([x, y]) => `<rect class="win" x="${x}" y="${y}" width="6" height="10" rx="3" style="animation-delay:${(r() * 3).toFixed(1)}s"/>`).join('')}</g>`;
    s += fog(u, 430, 40, .6, 'fogA');
    // 무너진 기둥 (중간)
    s += `<g fill="url(#${u}st)"><path d="M18 520 L22 300 L20 290 L56 290 L54 300 L58 520Z"/><path d="M14 290 L60 290 L62 278 L12 278Z"/><path d="M362 520 L366 340 L358 330 L404 322 L398 340 L402 520Z"/></g>`;
    s += `<g stroke="#123a2a" stroke-width="3" fill="none" opacity=".9"><path d="M30 300 q8 40 -2 80 q-8 40 6 90"/><path d="M380 330 q-10 40 4 70 q10 40 -4 90"/></g>`;
    // 물에 잠긴 바닥
    s += `<path d="M-20 480 C100 468 300 468 440 480 L440 900 L-20 900Z" fill="url(#${u}wt)"/>`;
    s += `<ellipse cx="210" cy="520" rx="200" ry="40" fill="url(#${u}gl)" opacity=".5"/>`;
    s += Array.from({ length: 16 }, (_, i) => { const y = 488 + i * 9 + r() * 6, x = r() * 380; return `<path class="rip" d="M${x} ${y} h${20 + r() * 50}" stroke="#7affe1" stroke-width="1.2" opacity="${.12 + r() * .15}" style="animation-delay:${(r() * 4).toFixed(1)}s"/>`; }).join('');
    s += fog(u, 500, 26, .45, 'fogB');
    s += Array.from({ length: 18 }, () => { const x = r() * 420, y = 100 + r() * 500, rr = 1.5 + r() * 4; return `<circle class="bub" cx="${x}" cy="${y}" r="${rr}" fill="none" stroke="#bffff0" stroke-width="1" opacity=".35" style="animation-delay:${(r() * 6).toFixed(1)}s"/>`; }).join('');
    // 앞쪽 해초
    s += Array.from({ length: 7 }, (_, i) => { const x = i < 4 ? i * 18 - 6 : 360 + (i - 4) * 22, h = 200 + r() * 160; return `<path class="weed" d="M${x} 900 C${x + 20} ${900 - h * .3} ${x - 20} ${900 - h * .6} ${x + 8} ${900 - h} C${x} ${900 - h * .6} ${x + 30} ${900 - h * .3} ${x + 14} 900Z" fill="#031410" style="animation-delay:${(r() * 2).toFixed(1)}s"/>`; }).join('');
    s += `<rect width="420" height="900" fill="url(#${u}vg)"/>`;
    return s;
  }

  function abyss(u) {
    const r = rnd(37);
    let s = `<defs>${lgr(u + 'sk', [[0, '#05030c'], [.45, '#1a1036'], [.6, '#160c2a'], [1, '#030208']])}${rg(u + 'eye', [[0, '#e4c8ff', .9], [.25, '#9a6aff', .45], [1, '#3a1a7a', 0]])}${rg(u + 'fg', [[0, '#9a7ad0', .4], [1, '#9a7ad0', 0]])}${rg(u + 'vg', [[.5, '#000', 0], [1, '#000', .9]], '50%', '45%', '75%')}${lgr(u + 'rk', [[0, '#2a1e40'], [1, '#08050e']])}${rg(u + 'pl', [[0, '#c9a6ff', .35], [1, '#c9a6ff', 0]])}</defs>`;
    s += `<rect width="420" height="900" fill="url(#${u}sk)"/>`;
    s += Array.from({ length: 70 }, () => `<circle cx="${r() * 420}" cy="${r() * 460}" r="${(r() * 1.3 + .3).toFixed(2)}" fill="#fff" opacity="${(.15 + r() * .5).toFixed(2)}"/>`).join('');
    // 소용돌이 성운
    s += `<g class="spin" style="transform-origin:210px 230px" opacity=".55">${[0, 1, 2, 3].map(i => `<ellipse cx="210" cy="230" rx="${180 - i * 38}" ry="${60 - i * 10}" fill="none" stroke="#9a6aff" stroke-width="${1.5 + i}" opacity="${.15 + i * .08}" transform="rotate(${-12 + i * 9} 210 230)"/>`).join('')}</g>`;
    s += `<circle cx="210" cy="230" r="120" fill="url(#${u}eye)"/><circle cx="210" cy="230" r="10" fill="#fff" opacity=".9"/>`;
    // 떠 있는 바위
    const rock = (x, y, w) => `<path d="M${x - w} ${y} L${x - w * .6} ${y - w * .35} L${x + w * .5} ${y - w * .4} L${x + w} ${y} L${x + w * .3} ${y + w * .9} L${x} ${y + w * 1.4} L${x - w * .4} ${y + w * .8}Z" fill="url(#${u}rk)"/><path d="M${x - w * .6} ${y - w * .35} L${x + w * .5} ${y - w * .4}" stroke="#7a5ab8" stroke-width="1.5" opacity=".6"/>`;
    s += `<g class="float1">${rock(60, 330, 26)}</g><g class="float2">${rock(360, 290, 20)}</g><g class="float1" style="animation-delay:-2s">${rock(300, 400, 12)}</g><g class="float2" style="animation-delay:-1s">${rock(110, 410, 10)}</g>`;
    s += fog(u, 440, 40, .5, 'fogA');
    // 떠 있는 무대 (전투가 벌어지는 섬)
    s += `<ellipse cx="210" cy="512" rx="230" ry="50" fill="url(#${u}pl)"/>`;
    s += `<path d="M-10 480 C90 466 330 466 430 480 L420 520 C330 580 280 640 230 760 C200 650 140 600 60 560 L-10 530Z" fill="url(#${u}rk)"/><path d="M-10 480 C90 466 330 466 430 480" stroke="#b08aff" stroke-width="2" fill="none" opacity=".55"/>`;
    s += Array.from({ length: 10 }, () => { const x = 40 + r() * 340, y = 488 + r() * 30; return `<path d="M${x} ${y} l${3 + r() * 6} ${-(6 + r() * 12)} l${3 + r() * 5} ${6 + r() * 10}Z" fill="#3a2a5a"/>`; }).join('');
    s += `<g opacity=".22">${Array.from({ length: 6 }, () => { const x = 60 + r() * 300, y = 540 + r() * 120; return `<path d="M${x} ${y} l${(r() - .5) * 20} ${20 + r() * 30}" stroke="#b08aff" stroke-width="1.5"/>`; }).join('')}</g>`;
    s += fog(u, 560, 50, .45, 'fogB');
    s += `<rect width="420" height="900" fill="url(#${u}vg)"/>`;
    return s;
  }

  function scene(act) {
    const u = 'bg' + (n++);
    const f = [forest, castle, abyss][act] || forest;
    return `<svg viewBox="0 0 420 900" preserveAspectRatio="xMidYMid slice" class="scn${act}">${f(u)}</svg>`;
  }
  return { scene };
})();
