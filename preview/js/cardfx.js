'use strict';
/* 카드 그림·효과 연출
   - CARDFX.elem(def): 카드의 속성(베기·둔기·찌르기·불·얼음·피·독·번개·그림자·빛·기계·비전·저주·방어·강화·회복·뽑기·에너지)
   - ART.cardIll 덮어쓰기: 속성별 배경 무늬 + 입체 아이콘 + 떠오르는 빛 알갱이
   - CARDFX.cast / hit / draw: 전투 연출(ui.js의 캔버스에 그림)
   그림 아이콘: game-icons.net (CC BY 3.0) */
const CARDFX = (() => {
  const EL = {
    slash: { c: '#fff1c8', c2: '#ffb347', bg: ['#ffcf8a', '#4a1e0c', '#120604'], n: '베기' },
    blunt: { c: '#ffc08a', c2: '#c46a2a', bg: ['#ffb070', '#3e1c0a', '#100604'], n: '타격' },
    pierce: { c: '#e8f4ff', c2: '#7ab8ff', bg: ['#cfe6ff', '#1a2c4a', '#060a14'], n: '관통' },
    fire: { c: '#ffd06a', c2: '#ff4a12', bg: ['#ff9a3a', '#5a1404', '#140402'], n: '불' },
    ice: { c: '#e8fbff', c2: '#5cc8ff', bg: ['#bfefff', '#0e3a5a', '#030c16'], n: '얼음' },
    blood: { c: '#ffb0bc', c2: '#e8183c', bg: ['#ff5a74', '#4a0612', '#120206'], n: '피' },
    poison: { c: '#d8ff9a', c2: '#5ad01e', bg: ['#a8ff6a', '#1a4008', '#060e02'], n: '독' },
    lightning: { c: '#fffbd0', c2: '#ffe23a', bg: ['#fff27a', '#3a3a0a', '#0c0c02'], n: '번개' },
    shadow: { c: '#e0d0ff', c2: '#7a4aff', bg: ['#a080ff', '#22104a', '#060210'], n: '그림자' },
    light: { c: '#fffbe8', c2: '#ffd34a', bg: ['#fff0b0', '#5a3e0a', '#140e02'], n: '빛' },
    mech: { c: '#fff0cc', c2: '#e0a040', bg: ['#ffd080', '#3e2a10', '#100a04'], n: '기계' },
    arcane: { c: '#f4e0ff', c2: '#b45cff', bg: ['#d8a0ff', '#3a1060', '#0c0418'], n: '비전' },
    curse: { c: '#f0c8ff', c2: '#9a20d0', bg: ['#b04ae0', '#2a0638', '#08020c'], n: '저주' },
    shield: { c: '#e8f8ff', c2: '#4aa8e8', bg: ['#8fd8ff', '#0f3450', '#040c14'], n: '방어' },
    buff: { c: '#fff4d0', c2: '#ffb020', bg: ['#ffd070', '#4a2a06', '#120a02'], n: '강화' },
    heal: { c: '#e8ffe8', c2: '#3ad06a', bg: ['#9affb0', '#0e4020', '#020e06'], n: '회복' },
    draw: { c: '#eef4ff', c2: '#7a9aff', bg: ['#b8ccff', '#1a2450', '#060814'], n: '지혜' },
    energy: { c: '#fff2c8', c2: '#ff9a1a', bg: ['#ffc860', '#4a2404', '#120802'], n: '에너지' },
  };
  const KEYS = Object.keys(EL);
  // 아이콘 이름 → 속성
  const ICON_RX = [
    ['fire', /fire|flame|burn|torch|lava|ember|blaze|heat|furnace|brazier|campfire|explosion|meteor|volcan/],
    ['ice', /ice|frost|snow|freez|cold|icicle|glacier|winter|frozen/],
    ['lightning', /lightning|bolt|thunder|zap|electric|tesla|spark|storm/],
    ['poison', /poison|toxic|acid|venom|vial|bubbl|slime|gas|rot/],
    ['blood', /blood|bleed|vampire|drop|heart|vein|bite|fang|sacrific|chalice|organ/],
    ['shadow', /shadow|ghost|night|cloak|mask|hood|dark|smoke|bat|moon|invisible|ninja|eclipse/],
    ['light', /sun|light|lantern|candle|halo|beam|ray|star|sparkle|shining|glow|dawn/],
    ['mech', /gear|cog|turret|cannon|robot|wrench|spring|clock|bomb|mine|gun|rocket|piston|engine|anvil|bolt-drop|screw|steam|valve|machine|drill/],
    ['arcane', /rune|magic|orb|spell|crystal-ball|book|scroll|wand|portal|vortex|spiral|eye-of|triangle|prism/],
    ['curse', /skull|curse|evil|grave|tomb|death|coffin|reaper|chain|shackle|tentacle|demon|horn/],
    ['pierce', /spear|arrow|lance|bow|needle|thorn|spike|javelin|trident|pike|harpoon|dart|stab/],
    ['slash', /sword|blade|dagger|knife|slash|scythe|claw|axe|sickle|saber|cut|katana|razor|shuriken/],
    ['blunt', /hammer|mace|fist|punch|club|rock|boulder|stone|flail|knuckle|smash|stomp|anvil|kick|foot|boot|headbutt|ram/],
    ['shield', /shield|armor|armour|helmet|wall|barrier|bastion|fortress|guard/],
    ['heal', /heal|health|leaf|herb|flower|potion|plant|sprout|lotus|bandage/],
    ['draw', /card|cards|scroll-unfurled|open-book|letter|feather/],
    ['energy', /battery|energy|power|lightning-helix|atom/],
  ];
  const ST_EL = { burn: 'fire', ember: 'fire', rad: 'light', chill: 'ice', frozen: 'ice', bleed: 'blood', poison: 'poison', doom: 'curse', mark: 'shadow', weak: 'curse', vuln: 'curse', soul: 'blood' };
  const memo = {};
  function elem(def) {
    if (!def) return 'buff';
    if (memo[def.id]) return memo[def.id];
    let e = def.vfx && EL[def.vfx] ? def.vfx : null;
    const ops = def.fx || [];
    const has = op => ops.some(o => o && o.op === op);
    if (!e && (def.type === 'curse' || def.type === 'status')) e = 'curse';
    if (!e) for (const o of ops) if (o && o.op === 'apply' && ST_EL[o.s]) { e = ST_EL[o.s]; break; }
    if (!e) { const ic = (typeof GI_CARD !== 'undefined' && GI_CARD[def.id]) || ''; for (const [k, rx] of ICON_RX) if (rx.test(ic)) { e = k; break; } }
    if (!e) {
      if (def.type === 'atk') e = ({ w: 'fire', s: 'slash', f: 'ice', m: 'mech', b: 'blood' })[def.cls] || 'slash';
      else if (has('block')) e = 'shield';
      else if (has('draw')) e = 'draw';
      else if (has('energy')) e = 'energy';
      else if (has('heal')) e = 'heal';
      else if (def.type === 'pow') e = ({ w: 'light', s: 'shadow', f: 'ice', m: 'mech', b: 'blood', n: 'arcane' })[def.cls] || 'arcane';
      else e = 'buff';
    }
    // 공격 카드가 방어 속성으로 잡히면 무기 기본값으로
    if (def.type === 'atk' && ['shield', 'draw', 'heal', 'buff', 'energy'].includes(e)) e = ({ w: 'fire', s: 'slash', f: 'ice', m: 'mech', b: 'blood' })[def.cls] || 'slash';
    return (memo[def.id] = e);
  }

  /* ───────── 카드 그림 ───────── */
  let defsDone = false;
  function ensureDefs() {
    if (defsDone || typeof document === 'undefined') return; defsDone = true;
    let h = '';
    for (const k of KEYS) {
      const e = EL[k];
      h += `<radialGradient id="xb-${k}" cx="50%" cy="40%" r="78%"><stop offset="0" stop-color="${e.bg[0]}"/><stop offset=".42" stop-color="${e.bg[1]}"/><stop offset="1" stop-color="${e.bg[2]}"/></radialGradient>`;
      h += `<linearGradient id="xi-${k}" x1="0" y1="0" x2="0" y2="512" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="${e.c}"/><stop offset="1" stop-color="${e.c2}"/></linearGradient>`;
      h += `<radialGradient id="xg-${k}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${e.c2}" stop-opacity=".9"/><stop offset=".5" stop-color="${e.c2}" stop-opacity=".25"/><stop offset="1" stop-color="${e.c2}" stop-opacity="0"/></radialGradient>`;
      // 입체 아이콘: 바깥 빛 + 아래 그림자 + 위쪽 반사광(돋을새김)
      h += `<filter id="xf-${k}" x="-35%" y="-35%" width="170%" height="170%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="14" result="b"/><feFlood flood-color="${e.c2}" flood-opacity=".95"/><feComposite in2="b" operator="in" result="glow"/>
<feOffset in="SourceAlpha" dx="0" dy="16" result="o"/><feGaussianBlur in="o" stdDeviation="9" result="ob"/><feFlood flood-color="#000" flood-opacity=".75"/><feComposite in2="ob" operator="in" result="sh"/>
<feGaussianBlur in="SourceAlpha" stdDeviation="5" result="bump"/><feSpecularLighting in="bump" surfaceScale="6" specularConstant=".9" specularExponent="18" lighting-color="#ffffff" result="spec"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting><feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn"/>
<feOffset in="SourceAlpha" dx="0" dy="-7" result="up"/><feComposite in="SourceAlpha" in2="up" operator="out" result="rimBand"/><feFlood flood-color="#000" flood-opacity=".45"/><feComposite in2="rimBand" operator="in" result="rimDark"/>
<feMerge><feMergeNode in="sh"/><feMergeNode in="glow"/><feMergeNode in="SourceGraphic"/><feMergeNode in="rimDark"/><feMergeNode in="specIn"/></feMerge></filter>`;
    }
    h += `<radialGradient id="xvig" cx="50%" cy="46%" r="72%"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></radialGradient>`;
    h += `<linearGradient id="xsheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    const d = document.createElement('div');
    d.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${h}</defs></svg>`;
    document.body.appendChild(d.firstChild);
  }
  // 작은 의사 난수 (카드마다 무늬가 조금씩 다르게)
  function rng(seed) { let s = 0; for (let i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const f1 = n => n.toFixed(1);
  // 속성별 배경 무늬 (viewBox 120×88)
  function motif(k, r) {
    const e = EL[k]; let s = '';
    switch (k) {
      case 'fire':
        for (let i = 0; i < 7; i++) { const x = 8 + i * 17 + r() * 6, h = 26 + r() * 30; s += `<path d="M${f1(x - 9)} 90 Q${f1(x - 6)} ${f1(90 - h * .5)} ${f1(x)} ${f1(90 - h)} Q${f1(x + 4)} ${f1(90 - h * .45)} ${f1(x + 9)} 90Z" fill="${i % 2 ? e.c2 : '#ffb02a'}" opacity="${(.28 + r() * .25).toFixed(2)}"/>`; }
        break;
      case 'ice':
        for (let i = 0; i < 6; i++) { const x = r() * 120, y = 50 + r() * 40, h = 18 + r() * 26, w = 5 + r() * 6; s += `<path d="M${f1(x - w)} ${f1(y + 10)} L${f1(x)} ${f1(y - h)} L${f1(x + w)} ${f1(y + 10)}Z" fill="#dff6ff" opacity="${(.12 + r() * .18).toFixed(2)}"/>`; }
        for (let i = 0; i < 3; i++) { const x = 15 + r() * 90, y = 10 + r() * 30, R = 4 + r() * 4; s += `<g stroke="#fff" stroke-width=".8" opacity=".35">${[0, 60, 120].map(a => `<line x1="${f1(x - Math.cos(a * Math.PI / 180) * R)}" y1="${f1(y - Math.sin(a * Math.PI / 180) * R)}" x2="${f1(x + Math.cos(a * Math.PI / 180) * R)}" y2="${f1(y + Math.sin(a * Math.PI / 180) * R)}"/>`).join('')}</g>`; }
        break;
      case 'lightning':
        for (let i = 0; i < 3; i++) { let x = 10 + r() * 100, y = -2, d = `M${f1(x)} ${y}`; for (let j = 0; j < 6; j++) { x += (r() - .5) * 22; y += 16; d += ` L${f1(x)} ${y}`; } s += `<path d="${d}" fill="none" stroke="${i ? e.c2 : '#fff'}" stroke-width="${i ? 1.2 : 1.8}" opacity="${i ? .4 : .55}"/>`; }
        break;
      case 'poison':
        for (let i = 0; i < 11; i++) { const x = r() * 120, y = 30 + r() * 58, R = 1.5 + r() * 5; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R)}" fill="none" stroke="${e.c}" stroke-width=".9" opacity="${(.25 + r() * .3).toFixed(2)}"/>`; }
        s += `<path d="M0 78 Q30 66 60 76 T120 72 V88 H0Z" fill="${e.c2}" opacity=".28"/>`;
        break;
      case 'blood':
        for (let i = 0; i < 6; i++) { const x = 6 + r() * 108, h = 8 + r() * 26; s += `<path d="M${f1(x - 2.5)} 0 V${f1(h)} Q${f1(x)} ${f1(h + 7)} ${f1(x + 2.5)} ${f1(h)} V0Z" fill="${e.c2}" opacity="${(.35 + r() * .3).toFixed(2)}"/>`; }
        s += `<ellipse cx="60" cy="86" rx="70" ry="10" fill="#8a0012" opacity=".45"/>`;
        break;
      case 'shadow': case 'curse':
        for (let i = 0; i < 5; i++) { const y = 20 + r() * 64; s += `<path d="M-10 ${f1(y)} C 25 ${f1(y - 18 * r())}, 55 ${f1(y + 16)}, 130 ${f1(y - 8)}" fill="none" stroke="${e.c2}" stroke-width="${f1(4 + r() * 8)}" stroke-linecap="round" opacity="${(.12 + r() * .14).toFixed(2)}"/>`; }
        if (k === 'curse') s += `<g fill="none" stroke="${e.c}" stroke-width=".7" opacity=".3"><circle cx="60" cy="46" r="34"/><circle cx="60" cy="46" r="28" stroke-dasharray="3 4"/></g>`;
        break;
      case 'light':
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + r() * .2, a2 = a + .12; s += `<path d="M60 44 L${f1(60 + Math.cos(a) * 120)} ${f1(44 + Math.sin(a) * 120)} L${f1(60 + Math.cos(a2) * 120)} ${f1(44 + Math.sin(a2) * 120)}Z" fill="#fff6d0" opacity=".13"/>`; }
        break;
      case 'mech':
        for (let i = 0; i < 3; i++) { const x = [14, 104, 96][i], y = [74, 16, 78][i], R = [16, 13, 9][i], n = [10, 8, 7][i]; let d = ''; for (let j = 0; j < n * 2; j++) { const a = j / (n * 2) * 6.283, rr = j % 2 ? R : R * 1.22; d += (j ? 'L' : 'M') + f1(x + Math.cos(a) * rr) + ' ' + f1(y + Math.sin(a) * rr); } s += `<path d="${d}Z" fill="none" stroke="${e.c2}" stroke-width="1.6" opacity=".32"/><circle cx="${x}" cy="${y}" r="${f1(R * .4)}" fill="none" stroke="${e.c2}" stroke-width="1.4" opacity=".32"/>`; }
        break;
      case 'arcane':
        s += `<g fill="none" stroke="${e.c}" opacity=".32"><circle cx="60" cy="44" r="38" stroke-width=".8"/><circle cx="60" cy="44" r="31" stroke-width=".6" stroke-dasharray="1.5 3"/><path d="M60 6 L93 63 L27 63Z M60 82 L27 25 L93 25Z" stroke-width=".7"/></g>`;
        break;
      case 'shield':
        for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) { const cx0 = x * 20 + (y % 2) * 10, cy0 = y * 18 + 4; s += `<path d="M${cx0} ${cy0 - 9} L${cx0 + 8} ${cy0 - 4.5} L${cx0 + 8} ${cy0 + 4.5} L${cx0} ${cy0 + 9} L${cx0 - 8} ${cy0 + 4.5} L${cx0 - 8} ${cy0 - 4.5}Z" fill="none" stroke="${e.c}" stroke-width=".6" opacity=".18"/>`; }
        break;
      case 'buff': case 'energy':
        for (let i = 0; i < 5; i++) { const x = 10 + i * 25 + r() * 6, y = 50 + r() * 30; s += `<path d="M${f1(x - 7)} ${f1(y)} L${f1(x)} ${f1(y - 8)} L${f1(x + 7)} ${f1(y)}" fill="none" stroke="${e.c}" stroke-width="2.2" opacity="${(.18 + r() * .2).toFixed(2)}"/>`; }
        break;
      case 'heal':
        for (let i = 0; i < 6; i++) { const x = r() * 120, y = 40 + r() * 46, a = r() * 180; s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="6" ry="2.6" transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})" fill="${e.c2}" opacity="${(.25 + r() * .2).toFixed(2)}"/>`; }
        break;
      case 'draw':
        for (let i = 0; i < 3; i++) { const x = 18 + i * 34 + r() * 8, a = -15 + i * 15; s += `<rect x="${f1(x)}" y="52" width="20" height="28" rx="3" transform="rotate(${a} ${f1(x + 10)} 66)" fill="none" stroke="${e.c}" stroke-width="1" opacity=".25"/>`; }
        break;
      case 'slash':
        for (let i = 0; i < 3; i++) { const y = 10 + i * 26 + r() * 8; s += `<path d="M-6 ${f1(y + 30)} Q60 ${f1(y + 6)} 126 ${f1(y - 18)}" fill="none" stroke="#fff" stroke-width="${f1(1 + r() * 2)}" opacity="${(.12 + r() * .15).toFixed(2)}"/>`; }
        break;
      case 'blunt':
        { let d = ''; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + r() * .3, L = 22 + r() * 36; d += `M60 50 L${f1(60 + Math.cos(a) * L)} ${f1(50 + Math.sin(a) * L)} `; } s += `<path d="${d}" stroke="${e.c}" stroke-width="1.1" opacity=".28"/>`; }
        break;
      case 'pierce':
        for (let i = 0; i < 8; i++) { const y = 6 + r() * 76, x = r() * 60; s += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + 40 + r() * 40)}" y2="${f1(y)}" stroke="#fff" stroke-width=".8" opacity="${(.12 + r() * .2).toFixed(2)}"/>`; }
        break;
    }
    return s;
  }
  function motes(k, r, n) {
    const e = EL[k]; let s = '';
    for (let i = 0; i < n; i++) { const x = 8 + r() * 104, y = 40 + r() * 44; s += `<circle class="mote" cx="${f1(x)}" cy="${f1(y)}" r="${f1(.8 + r() * 1.6)}" fill="${i % 2 ? '#fff' : e.c}" style="animation-delay:${(-r() * 4).toFixed(2)}s"/>`; }
    return s;
  }
  function cardIll(def) {
    ensureDefs();
    const k = elem(def), r = rng(def.id);
    const name = (typeof GI_CARD !== 'undefined' && GI_CARD[def.id]) || ({ atk: 'broadsword', skl: 'spiked-shield', pow: 'crystal-ball' })[def.type] || 'skull-crossed-bones';
    const body = (typeof GI !== 'undefined' && GI[name]) || '';
    const big = (def.tier || 0) >= 4 || def.type === 'pow';
    const sc = def.type === 'pow' ? .136 : .145;
    return `<svg class="ill ill2 el-${k}" viewBox="0 0 120 88" preserveAspectRatio="xMidYMid slice">` +
      `<rect width="120" height="88" fill="url(#xb-${k})"/>${motif(k, r)}` +
      `<g transform="translate(60 46) scale(.25) translate(-256 -256)" fill="#000" opacity=".22">${body}</g>` +
      `<ellipse class="glow" cx="60" cy="46" rx="${big ? 44 : 36}" ry="${big ? 36 : 30}" fill="url(#xg-${k})"/>` +
      `<g transform="translate(60 45) scale(${sc}) translate(-256 -256)" fill="url(#xi-${k})" filter="url(#xf-${k})">${body}</g>` +
      motes(k, r, [3, 3, 4, 5, 7, 9][def.tier || 0]) +
      `<rect width="120" height="88" fill="url(#xvig)"/><rect width="120" height="88" fill="url(#xsheen)"/></svg>`;
  }
  if (typeof ART !== 'undefined') ART.cardIll = cardIll;

  /* ───────── 전투 연출 (ui.js가 캔버스 api를 넘겨 줌) ───────── */
  // 그리기 종류 등록: ui.js 루프가 f.k 이름으로 찾아 그립니다.
  const DRAW = {};
  DRAW.bolt = (cx, f, q) => { // 번개 줄기
    cx.globalAlpha = (1 - q) * (q < .15 || (q > .3 && q < .4) ? 1 : .75); cx.strokeStyle = f.col; cx.lineWidth = 4 * (1 - q) + 1; cx.shadowColor = f.col; cx.shadowBlur = 18; cx.lineJoin = 'round';
    cx.beginPath(); f.pts.forEach((p, i) => cx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); cx.stroke(); cx.strokeStyle = '#fff'; cx.lineWidth = 1.5; cx.stroke(); cx.shadowBlur = 0;
  };
  DRAW.beam = (cx, f, q) => { // 빛기둥
    const w = f.w * (q < .2 ? q / .2 : 1 - (q - .2) / .8); cx.globalAlpha = .85 * (1 - q * .7);
    const g = cx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, '#fff'); g.addColorStop(.75, f.col); g.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = g; cx.fillRect(-w, -f.h, w * 2, f.h + 20);
  };
  DRAW.shard = (cx, f, q) => { // 얼음 조각/가시
    cx.rotate(f.a); cx.globalAlpha = 1 - q; const L = f.L * (q < .25 ? q / .25 : 1);
    cx.fillStyle = f.col; cx.beginPath(); cx.moveTo(0, -f.w); cx.lineTo(L, 0); cx.lineTo(0, f.w); cx.closePath(); cx.fill(); cx.fillStyle = '#fff'; cx.globalAlpha *= .7; cx.beginPath(); cx.moveTo(0, -f.w * .3); cx.lineTo(L * .8, 0); cx.lineTo(0, f.w * .2); cx.fill();
  };
  DRAW.proj = (cx, f, q) => { // 날아가는 탄 (꼬리 포함)
    const e = q * q * (3 - 2 * q), x = f.dx * e, y = f.dy * e - Math.sin(q * Math.PI) * (f.arc || 0);
    for (let i = 5; i >= 0; i--) { const qq = Math.max(0, e - i * .045), xx = f.dx * qq, yy = f.dy * qq - Math.sin(qq * Math.PI) * (f.arc || 0); cx.globalAlpha = (1 - i / 6) * .8; const s = f.r * (1 - i / 8) * 2; cx.drawImage(f.spr, xx - s, yy - s, s * 2, s * 2); }
    cx.globalAlpha = 1; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, y, f.r * .4, 0, 6.28); cx.fill();
  };
  DRAW.crack = (cx, f, q) => { // 둔기 충격 균열
    cx.globalAlpha = 1 - q; cx.strokeStyle = f.col; cx.lineWidth = 2.5 * (1 - q) + .5; cx.shadowColor = f.col; cx.shadowBlur = 10;
    for (const l of f.lines) { cx.beginPath(); l.forEach((p, i) => cx[i ? 'lineTo' : 'moveTo'](p[0] * Math.min(1, q * 4), p[1] * Math.min(1, q * 4))); cx.stroke(); } cx.shadowBlur = 0;
  };
  DRAW.rune = (cx, f, q) => { // 마법진
    cx.rotate(q * 2 * (f.dir || 1)); cx.globalAlpha = Math.sin(q * Math.PI) * .9; cx.strokeStyle = f.col; cx.lineWidth = 2; cx.shadowColor = f.col; cx.shadowBlur = 12;
    const R = f.r * (.6 + q * .4); cx.beginPath(); cx.arc(0, 0, R, 0, 6.28); cx.stroke(); cx.beginPath(); cx.arc(0, 0, R * .78, 0, 6.28); cx.setLineDash([4, 6]); cx.stroke(); cx.setLineDash([]);
    cx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; cx[i ? 'lineTo' : 'moveTo'](Math.cos(a * 2) * R * .78, Math.sin(a * 2) * R * .78); } cx.closePath(); cx.stroke(); cx.shadowBlur = 0;
  };
  DRAW.claw = (cx, f, q) => { // 세 줄 할퀴기
    cx.rotate(f.a); for (let j = -1; j <= 1; j++) { const p0 = Math.min(1, q * 2.4), p1 = Math.max(0, q * 1.8 - .6), L = f.L; cx.globalAlpha = 1 - q * .7; cx.strokeStyle = j ? f.col : '#fff'; cx.lineWidth = (j ? 3 : 4) * (1 - q) + .5; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(-L + p1 * 2 * L, j * 14); cx.lineTo(-L + p0 * 2 * L, j * 14 + (p0 - p1) * 6); cx.stroke(); }
  };
  DRAW.hexsh = (cx, f, q) => { // 육각 방패막
    cx.globalAlpha = (1 - q) * .9; const R = f.r * (.7 + q * .35); cx.strokeStyle = f.col; cx.lineWidth = 3; cx.shadowColor = f.col; cx.shadowBlur = 14;
    for (let ring = 0; ring < 2; ring++) { const rr = R * (1 - ring * .35); cx.beginPath(); for (let k = 0; k < 6; k++) { const an = k / 6 * 6.28 - 1.57; cx[k ? 'lineTo' : 'moveTo'](Math.cos(an) * rr, Math.sin(an) * rr * 1.1); } cx.closePath(); cx.stroke(); }
    cx.globalAlpha *= .18; cx.fillStyle = f.col; cx.fill(); cx.shadowBlur = 0;
  };
  DRAW.cardfan = (cx, f, q) => { // 카드 뽑기 연출
    cx.globalAlpha = Math.sin(q * Math.PI); for (let i = 0; i < f.n; i++) { cx.save(); cx.rotate((i - (f.n - 1) / 2) * .22 * q); cx.translate(0, -q * 40); cx.fillStyle = 'rgba(30,40,80,.85)'; cx.strokeStyle = f.col; cx.lineWidth = 2; cx.beginPath(); cx.roundRect ? cx.roundRect(-12, -17, 24, 34, 4) : cx.rect(-12, -17, 24, 34); cx.fill(); cx.stroke(); cx.restore(); }
  };
  DRAW.wave = (cx, f, q) => { // 퍼지는 물결/독안개 고리
    cx.globalAlpha = (1 - q) * .7; cx.fillStyle = f.col; const R = f.r * (.3 + q); cx.beginPath(); cx.ellipse(0, 0, R, R * .45, 0, 0, 6.28); cx.fill();
  };

  // 표준 속도: 파티클 생성 도우미
  const spray = (A, x, y, col, n, sp, g, o) => { for (let i = 0; i < n; i++) { const a = (o && o.dir != null ? o.dir + (Math.random() - .5) * (o.spread || 1) : Math.random() * 6.28), v = sp * (.4 + Math.random()); A.parts.push({ x: x + (o && o.jx ? (Math.random() - .5) * o.jx : 0), y: y + (o && o.jy ? (Math.random() - .5) * o.jy : 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o && o.up || 0), l: 1, d: (o && o.d) || .02 + Math.random() * .02, r: (o && o.r || 1.5) + Math.random() * 3, c: col, g, spk: o && o.spk != null ? o.spk : Math.random() < .4 }); } };

  // 카드를 낼 때: 시전자 쪽 연출 + 효과음
  function cast(def, A, from, to) {
    const k = elem(def), e = EL[k];
    A.sfx('c_' + k);
    const px = from.x, py = from.y;
    switch (k) {
      case 'fire': spray(A, px, py, '#ff8a2a', 22, 3, -.05, { up: 1.5, d: .03 }); A.flash(px, py, e.c2, 80); if (to) A.fx({ k: 'proj', x: px, y: py, dx: to.x - px, dy: to.y - py, arc: 40, r: 16, spr: A.glow('#ff7a1a'), t: 0, d: 18 }); break;
      case 'ice': for (let i = 0; i < 7; i++) A.fx({ k: 'shard', x: px, y: py, a: -1.57 + (i - 3) * .35, L: 34 + Math.random() * 20, w: 5, col: '#bfeeff', t: -i, d: 22 }); spray(A, px, py, '#e8f8ff', 14, 2.5, .02, { spk: true }); break;
      case 'lightning': A.fx({ k: 'bolt', x: 0, y: 0, pts: zig(px, py - 10, to ? to.x : px, to ? to.y : py - 160, 9), col: e.c2, t: 0, d: 14 }); A.flash(px, py, '#fff7a0', 70); break;
      case 'poison': spray(A, px, py, '#8cff5a', 18, 1.6, -.03, { up: .8, d: .018, spk: false }); A.fx({ k: 'wave', x: px, y: py + 10, col: 'rgba(120,255,80,.35)', r: 70, t: 0, d: 30 }); break;
      case 'blood': spray(A, px, py, '#e8183c', 20, 3.5, .15, { spk: false, r: 1.2 }); A.ring(px, py, '#ff2d4a', 70, 18); break;
      case 'shadow': spray(A, px, py, '#7a4aff', 22, 1.2, -.02, { up: .6, d: .015, spk: false, jx: 50, jy: 20 }); A.fx({ k: 'wave', x: px, y: py, col: 'rgba(60,20,140,.45)', r: 90, t: 0, d: 26 }); break;
      case 'light': A.fx({ k: 'beam', x: px, y: py + 30, w: 34, h: 300, col: e.c2, t: 0, d: 30 }); A.rise(px, py, '#fff2b0', 18); break;
      case 'mech': for (let i = 0; i < 3; i++) A.ring(px + (i - 1) * 24, py - 10, '#ffcf7a', 36, 14 + i * 4); spray(A, px, py, '#ffd98f', 16, 4, .2, { spk: true }); break;
      case 'arcane': A.fx({ k: 'rune', x: px, y: py, r: 60, col: e.c2, t: 0, d: 34, dir: 1 }); A.rise(px, py, '#d8a0ff', 14); break;
      case 'curse': A.fx({ k: 'rune', x: px, y: py, r: 56, col: '#c040ff', t: 0, d: 32, dir: -1 }); spray(A, px, py, '#9a20d0', 18, 1.4, -.02, { up: .5, spk: false }); break;
      case 'shield': A.fx({ k: 'hexsh', x: px, y: py, r: 58, col: '#8fd8ff', t: 0, d: 30 }); spray(A, px, py, '#bfeaff', 12, 2.5, 0, { spk: true }); break;
      case 'buff': A.rise(px, py, '#ffd060', 22); A.ring(px, py, '#ffb020', 110, 26); break;
      case 'heal': A.rise(px, py, '#7fe08a', 24); A.fx({ k: 'wave', x: px, y: py + 20, col: 'rgba(90,255,140,.3)', r: 80, t: 0, d: 28 }); break;
      case 'draw': A.fx({ k: 'cardfan', x: px, y: py, n: 3, col: '#a0c8ff', t: 0, d: 26 }); break;
      case 'energy': A.ring(px, py, '#ffb547', 90, 18); A.ring(px, py, '#fff2c8', 50, 12); spray(A, px, py, '#ffcf5b', 20, 4, 0, { spk: true }); break;
      default: spray(A, px, py, e.c, 12, 3, .05); // 무기류: 휘두르는 소리와 작은 불꽃
    }
  }
  function zig(x0, y0, x1, y1, n) { const pts = [[x0, y0]]; for (let i = 1; i < n; i++) { const q = i / n; pts.push([x0 + (x1 - x0) * q + (Math.random() - .5) * 34, y0 + (y1 - y0) * q + (Math.random() - .5) * 18]); } pts.push([x1, y1]); return pts; }

  // 공격이 맞을 때: 속성별 타격 연출 (기본 베기 대신)
  function hit(k, A, x, y, v, big) {
    const e = EL[k] || EL.slash; A.sfx((big ? 'h_' : 'i_') + k);
    const n = Math.min(40, 10 + v);
    switch (k) {
      case 'slash': A.slash(x, y, e.c2, big); spray(A, x, y, '#fff1c8', n, 6, .12); break;
      case 'blunt': { const lines = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + Math.random() * .4; let px = 0, py = 0; const l = [[0, 0]]; for (let j = 0; j < 4; j++) { px += Math.cos(a + (Math.random() - .5) * .8) * 14; py += Math.sin(a + (Math.random() - .5) * .8) * 14; l.push([px, py]); } lines.push(l); } A.fx({ k: 'crack', x, y, lines, col: '#ffd0a0', t: 0, d: 20 }); A.ring(x, y, '#ffb070', big ? 160 : 110, 16); A.flash(x, y, '#ffd0a0', big ? 120 : 80); spray(A, x, y, '#c08a5a', n, 5, .25, { spk: false, r: 1 }); A.shake(big ? 10 : 5); break; }
      case 'pierce': for (let i = 0; i < (big ? 3 : 1); i++) A.fx({ k: 'shard', x: x - 90, y: y + (i - 1) * 16, a: 0, L: 150, w: 3.5, col: '#e8f4ff', t: -i * 3, d: 14 }); spray(A, x, y, '#ffffff', n, 7, .05, { dir: 0, spread: .9, spk: true }); A.ring(x, y, '#cfe6ff', 70, 12); break;
      case 'fire': A.flash(x, y, '#ff7a1a', big ? 150 : 100); spray(A, x, y, '#ffb02a', n, 4, -.12, { up: 1.5 }); spray(A, x, y, '#ff4a12', n / 2 | 0, 3, -.08, { spk: false, r: 3 }); A.ring(x, y, '#ff7a2a', big ? 150 : 100, 22); break;
      case 'ice': for (let i = 0; i < (big ? 10 : 7); i++) A.fx({ k: 'shard', x, y, a: Math.random() * 6.28, L: 30 + Math.random() * 30, w: 5, col: '#bfeeff', t: 0, d: 20 }); spray(A, x, y, '#e8fbff', n, 5, .15, { spk: true }); A.flash(x, y, '#a8e8ff', 90); break;
      case 'blood': A.fx({ k: 'claw', x, y, a: -.7, L: 70 * (big ? 1.3 : 1), col: '#ff2d4a', t: 0, d: 16 }); spray(A, x, y, '#c8102e', n, 5, .3, { spk: false, r: 1.2 }); break;
      case 'poison': A.fx({ k: 'wave', x, y, col: 'rgba(120,255,80,.4)', r: big ? 130 : 90, t: 0, d: 26 }); spray(A, x, y, '#8cff5a', n, 2.5, -.04, { spk: false, up: .8 }); A.slash(x, y, '#8cff5a', false); break;
      case 'lightning': A.fx({ k: 'bolt', x: 0, y: 0, pts: zig(x + (Math.random() - .5) * 40, y - 220, x, y, 8), col: '#ffe23a', t: 0, d: 14 }); A.flash(x, y, '#fff7a0', big ? 160 : 110); spray(A, x, y, '#fffbd0', n, 7, .1, { spk: true }); A.shake(big ? 8 : 4); break;
      case 'shadow': A.fx({ k: 'claw', x, y, a: .6, L: 64, col: '#9a6bff', t: 0, d: 16 }); A.fx({ k: 'wave', x, y, col: 'rgba(40,10,90,.5)', r: 90, t: 0, d: 22 }); spray(A, x, y, '#b89aff', n, 4, -.02, { spk: false }); break;
      case 'light': A.fx({ k: 'beam', x, y: y + 40, w: big ? 40 : 28, h: 320, col: '#ffd34a', t: 0, d: 22 }); A.flash(x, y, '#fff6d0', 120); spray(A, x, y, '#fff2b0', n, 5, -.05); break;
      case 'mech': A.flash(x, y, '#ffcf7a', 90); spray(A, x, y, '#ffd98f', n, 7, .3, { spk: true }); A.ring(x, y, '#ffcf7a', 90, 12); A.shake(4); break;
      case 'arcane': A.fx({ k: 'rune', x, y, r: 50, col: '#c08aff', t: 0, d: 22 }); A.flash(x, y, '#d8a0ff', 100); spray(A, x, y, '#f4e0ff', n, 5, 0); break;
      case 'curse': A.fx({ k: 'rune', x, y, r: 46, col: '#c040ff', t: 0, d: 22, dir: -1 }); spray(A, x, y, '#9a20d0', n, 3, -.03, { spk: false }); break;
      default: A.slash(x, y, e.c2, big); spray(A, x, y, e.c, n, 6, .12);
    }
  }
  // 카드 속성의 대표 색 (다른 연출에 사용)
  const color = k => (EL[k] || EL.slash).c2;
  const ATK_EL = ['slash', 'blunt', 'pierce', 'fire', 'ice', 'blood', 'poison', 'lightning', 'shadow', 'light', 'mech', 'arcane', 'curse'];
  return { EL, elem, cardIll, cast, hit, DRAW, color, ATK_EL, name: k => (EL[k] || {}).n };
})();
if (typeof module !== 'undefined') module.exports = CARDFX;
