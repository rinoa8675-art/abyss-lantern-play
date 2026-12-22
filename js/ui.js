'use strict';
/* 심연의 등불 — 화면, 입력, 연출 */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const app = $('#app'), scr = $('#screen'), ov = $('#ov'), bgEl = $('#bg');
  document.body.insertAdjacentHTML('afterbegin', ART.defs());
  // 화면에 내는 글은 조사(을/를, 이/가 …)를 앞 글자에 맞춰 고친 뒤 내보냅니다 (js/josa.js).
  const jo = s => (typeof JOSA !== 'undefined' ? JOSA.fix(s) : s);
  const esc = s => String(jo(String(s))).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let REC = null, VIEW = null, HOLD_INTENT = false; // 연속 공격을 한 대씩 보여 주는 데 씀 (아래 '엔진 이벤트 → 연출' 참고)
  const VER = 'v2.9.0';
  const S = { scr: 'title', sel: null, busy: false, cls: 'w', asc: 0, sound: true, potSel: null };
  const SAVE = 'abyss-lantern-run-v1', META = 'abyss-lantern-meta-v1';
  const ls = { get: k => STORE.getJ(k), set: (k, v) => STORE.setJ(k, v), del: k => STORE.del(k) };
  let meta = ls.get(META) || { maxAsc: { w: 0, s: 0 }, runs: 0, wins: 0, best: 0, sound: true };
  S.sound = true; if (meta.sound === false && !STORE.get('abyss-lantern-audio-v1') && !STORE.get('abyss-lantern-audio-v2')) SND.set({ mute: true });
  const saveMeta = () => ls.set(META, meta);
  let hotSave = null;
  // 끝난 여정(over)은 저장하지 않습니다. 여정 끝 화면에서 창을 닫아도 끝난 여정이 '이어하기'로 되살아나지 않게 합니다.
  // 전투 중에는 전투 상태(적 체력·손패·더미·상태)도 함께 저장해, 나갔다 이어해도 전투가 처음부터 다시 시작되지 않게 합니다.
  // 적의 차례가 돌아가는 동안에는 저장하지 않습니다(직전 내 차례의 저장이 그대로 남음).
  const save = () => {
    const r = E.run; if (!r || r.over) return;
    if (S.scr === 'combat' && E.c && !E.c.over) { if (S.busy) return; r.cs = E.snapCombat(); } else delete r.cs;
    ls.set(SAVE, r); hotSave = JSON.stringify(r);
  };
  const clearSave = () => { ls.del(SAVE); hotSave = null; };
  const TYPE_N = { atk: '공격', skl: '스킬', pow: '파워', curse: '저주', status: '상태이상' };
  // 카드 유형 표기: 아이콘·색·설명 (색은 css의 --ty-* 와 같음. 등급 테두리·선택 표시 색과 겹치지 않게 붉은색·청록·자주)
  const TYPE_I = { atk: 'fa-burst', skl: 'fa-hand-sparkles', pow: 'fa-infinity' };
  const TYPE_C = { atk: '#ff9486', skl: '#62e2cf', pow: '#f590d4' };
  const TYPE_D = {
    atk: '이름 띠가 붉은 카드입니다. 적에게 피해를 줍니다.',
    skl: '이름 띠가 청록색인 카드입니다. 방어도·상태 부여·카드 뽑기처럼 공격이 아닌 효과를 냅니다. 방어 카드도 스킬 카드입니다.',
    pow: '이름 띠가 자주색인 카드입니다. 한 번 내면 이번 전투가 끝날 때까지 효과가 이어지고, 낸 카드는 덱으로 돌아오지 않습니다.',
  };
  const TYPE_K = { '공격': 'atk', '스킬': 'skl', '파워': 'pow' };
  const tyIcon = t => TYPE_I[t] ? `<span class="tyi fa-solid ${TYPE_I[t]}"></span>` : '';
  // 설명 글 속 "공격 카드 / 스킬 카드 / 파워 카드"를 유형 색으로 표시 (태그 안쪽은 건드리지 않고, 두 번 불러도 한 번만 감쌈)
  const tyMark = h => String(h == null ? '' : h).replace(/<span class="tw \w+">([^<]*)<\/span>/g, '$1').replace(/(공격|스킬|파워) 카드(?![^<]*>)/g, (m, w) => `<span class="tw ${TYPE_K[w]}">${m}</span>`);
  // 글에 유형 낱말이 나오면 그 유형이 무엇인지 알려 주는 설명 줄
  const tyRows = text => { const t = String(text || '').replace(/<[^>]+>/g, ''); return Object.keys(TYPE_K).filter(w => t.includes(w + ' 카드')).map(w => { const k = TYPE_K[w]; return `<div class="xk"><b style="color:${TYPE_C[k]}">${tyIcon(k)} ${w} 카드</b> ${TYPE_D[k]}</div>`; }).join(''); };
  const TIER_N = ['', '일반', '매직', '레어', '유니크', '신화'];
  const tierTag = def => { const t = def && def.tier; if (!t) return def ? `<span class="tier tx">${({ token: '토큰', curse: '저주', status: '상태이상' })[def.rar] || ''}</span>` : ''; return `<span class="tier t${t}"><i></i>${TIER_N[t]}</span>`; };
  const NODE_I = { battle: 'fa-skull', elite: 'fa-dragon', rest: 'fa-campground', shop: 'fa-store', treasure: 'fa-box-open', event: 'fa-question', ring: 'fa-ring', boss: 'fa-skull-crossbones' };
  const NODE_N = { battle: '전투', elite: '정예', rest: '휴식처', shop: '상인', treasure: '보물', event: '미지', ring: '고리 탐험', boss: '보스' };
  const NODE_D = { battle: '일반 적과 싸움', elite: '강한 적, 유물 보상', rest: '회복 또는 카드 강화', shop: '카드·유물·물약 구매', treasure: '유물 상자', event: '선택지를 고르는 사건', ring: '칸을 뒤집는 탐험', boss: '막의 마지막 적' };
  const LEG_KEY = 'abyss-lantern-legend';
  const legendHTML = () => { let open = true; open = STORE.get(LEG_KEY) !== '0'; return `<div class="legbox ${open ? 'open' : ''}" id="legbox"><button class="legbtn" data-leg="1" aria-label="지도 범례"><i class="fa-solid fa-circle-info"></i><span>범례</span><i class="fa-solid fa-chevron-down legcv"></i></button><div class="legp">${Object.keys(NODE_N).map(t => `<div class="legi"><span class="node ${t} lg"><i class="fa-solid ${NODE_I[t]}"></i></span><div><b>${NODE_N[t]}</b><small>${NODE_D[t]}</small></div></div>`).join('')}</div></div>`; };

  /* ───────── 소리 (js/audio.js) ───────── */
  const actx = () => SND.init();
  function sfx(k, o) { SND.sfx(k, o); }
  // 화면 → 배경음악
  const MUS = { title: 'title', pick: 'title', map: 'map', shop: 'shop', rest: 'rest', event: 'event', ring: 'ring', treasure: 'map', reward: 'win' };
  const musKey = k => { const a = Math.min(3, Math.max(1, (E.run && E.run.act) || 1)); return k === 'map' ? 'map' + a : k; };
  function drone(on) { if (!on) SND.music(null); }


  /* ───────── 파티클 ───────── */
  const cv = $('#fx'), cx = cv.getContext('2d'); let PW = 0, PH = 0, DPR = 1; const parts = []; let emberCol = '#ffb547';
  function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); const r = app.getBoundingClientRect(); PW = r.width; PH = r.height; cv.width = PW * DPR; cv.height = PH * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); layoutHand(); }
  window.addEventListener('resize', () => { resize(); fitFoes(); });
  // 부드러운 빛 알갱이를 미리 그려 두고 재사용합니다.
  const glowCache = {};
  function glowSpr(col) { if (glowCache[col]) return glowCache[col]; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.18, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (glowCache[col] = c); }
  const fxs = [];
  function burst(x, y, col, n, sp) { for (let i = 0; i < (n || 18); i++) { const a = Math.random() * 6.28, v = (sp || 4) * (.4 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, l: 1, d: .02 + Math.random() * .02, r: 1.5 + Math.random() * 3, c: col, g: .12, spk: Math.random() < .5 }); } }
  // 베기 자국 + 충격파 + 번쩍임
  function slash(x, y, col, big) { const a = -.6 + (Math.random() - .5) * .8; fxs.push({ k: 'sl', x, y, a, col, t: 0, d: big ? 22 : 16, s: big ? 1.4 : 1 }); if (big) fxs.push({ k: 'sl', x, y, a: a + 1.3, col, t: -4, d: 22, s: 1.2 }); ring(x, y, col, big ? 110 : 70); fxs.push({ k: 'fl', x, y, t: 0, d: 10, r: big ? 140 : 90, col }); }
  function ring(x, y, col, r, d) { fxs.push({ k: 'rg', x, y, col, t: 0, d: d || 20, r }); }
  function impact(x, y, v, big, col) {
    fxs.push({ k: 'rg', x, y, col: col || '#ffffff', t: 0, d: big ? 16 : 11, r: big ? 120 : 70 });
    const n = Math.min(26, 6 + v / 2 | 0);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, sp = 3 + Math.random() * (big ? 9 : 6); parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5, l: 1, d: .03 + Math.random() * .03, r: 1 + Math.random() * 2, c: col || ['#fff6d8', '#ffd27a', '#ffffff'][i % 3], g: .18, spk: true }); }
    if (big) { fxs.push({ k: 'fl', x, y, t: 0, d: 10, r: 130, col: col || '#fff2c0' }); for (let i = 0; i < 8; i++) { const a = Math.random() * 6.28, sp = 2 + Math.random() * 4; parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, l: 1, d: .015, r: 2.5 + Math.random() * 2.5, c: col ? '#8a1020' : '#6a5a4a', g: .3, spk: false }); } }
  }
  function shatterFx(x, y) {
    if (typeof CARDFX !== 'undefined' && CARDFX.DRAW.shard) for (let i = 0; i < 9; i++) fxs.push({ k: 'shard', x, y, a: Math.random() * 6.28, L: 22 + Math.random() * 26, w: 5, col: '#cfefff', t: 0, d: 20 });
    ring(x, y, '#9fdcff', 110, 18); burst(x, y, '#e6f8ff', 26, 6);
  }
  function lowHp() { const r = E.run; let v = document.getElementById('lowv'); if (!v) { v = document.createElement('div'); v.id = 'lowv'; app.appendChild(v); } const hp = r ? (VIEW && VIEW.p ? VIEW.p.hp : r.hp) : 0; v.classList.toggle('on', !!(S.scr === 'combat' && r && hp > 0 && hp <= r.maxHp * .3)); }
  function shieldFx(x, y) { fxs.push({ k: 'sh', x, y, t: 0, d: 26 }); burst(x, y, '#8fe0ff', 14, 3); }
  function rise(x, y, col, n) { for (let i = 0; i < (n || 16); i++) parts.push({ x: x + (Math.random() - .5) * 70, y: y + Math.random() * 40, vx: (Math.random() - .5) * .6, vy: -1.2 - Math.random() * 2, l: 1, d: .018 + Math.random() * .015, r: 2 + Math.random() * 3, c: col, g: -.02 }); }
  // 카드 속성 연출이 쓰는 그리기 도구
  const FXA = { parts, fx: f => fxs.push(f), flash: (x, y, col, r) => fxs.push({ k: 'fl', x, y, t: 0, d: 12, r, col }), ring: (x, y, col, r, d) => ring(x, y, col, r, d), rise: (x, y, col, n) => rise(x, y, col, n), slash: (x, y, col, big) => slash(x, y, col, big), glow: c => glowSpr(c), shake: () => shake(), sfx: k => sfx(k) };
  function loop() {
    cx.clearRect(0, 0, PW, PH);
    if (parts.length < 70 && Math.random() < .35) parts.push({ x: Math.random() * PW, y: PH + 10, vx: (Math.random() - .5) * .3, vy: -.4 - Math.random() * .8, l: 1, d: .003 + Math.random() * .004, r: .8 + Math.random() * 2, c: emberCol, g: 0, amb: 1 });
    cx.globalCompositeOperation = 'lighter';
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.x += p.vx + (p.amb ? Math.sin((p.y + i) * .02) * .3 : 0); p.y += p.vy; p.vy += p.g; p.vx *= .98; p.l -= p.d;
      if (p.l <= 0) { parts.splice(i, 1); continue; }
      const al = Math.max(0, p.l) * (p.amb ? .6 : 1), rr = p.r * (p.amb ? 1 : p.l + .3);
      cx.globalAlpha = al;
      if (p.spk) { cx.strokeStyle = p.c; cx.lineWidth = rr * .8; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * 3, p.y - p.vy * 3); cx.stroke(); }
      else { const sz = rr * 6; cx.drawImage(glowSpr(p.c), p.x - sz / 2, p.y - sz / 2, sz, sz); }
    }
    for (let i = fxs.length - 1; i >= 0; i--) {
      const f = fxs[i]; f.t++; if (f.t < 0) continue; const q = f.t / f.d; if (q >= 1) { fxs.splice(i, 1); continue; }
      cx.save(); cx.translate(f.x, f.y);
      if (f.k === 'sl') { cx.rotate(f.a); const L = 120 * f.s, p0 = Math.min(1, q * 2.2), p1 = Math.max(0, q * 1.6 - .5); cx.globalAlpha = 1 - q * .6; const gr = cx.createLinearGradient(-L, 0, L, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, '#fff'); gr.addColorStop(1, f.col); cx.fillStyle = gr; cx.beginPath(); const a0 = -L + p1 * 2 * L, a1 = -L + p0 * 2 * L, w = 9 * f.s * (1 - q); cx.moveTo(a0, 0); cx.quadraticCurveTo((a0 + a1) / 2, -w * 2.2, a1, 0); cx.quadraticCurveTo((a0 + a1) / 2, -w * .6, a0, 0); cx.fill(); cx.shadowColor = f.col; }
      else if (f.k === 'rg') { cx.globalAlpha = (1 - q) * .9; cx.strokeStyle = f.col; cx.lineWidth = 6 * (1 - q) + 1; cx.beginPath(); cx.ellipse(0, 0, f.r * (.25 + q), f.r * (.25 + q) * .6, 0, 0, 6.28); cx.stroke(); }
      else if (f.k === 'fl') { cx.globalAlpha = (1 - q) * .8; const sz = f.r * 2 * (1 + q * .3); cx.drawImage(glowSpr(f.col), -sz / 2, -sz / 2, sz, sz); }
      else if (typeof CARDFX !== 'undefined' && CARDFX.DRAW[f.k]) CARDFX.DRAW[f.k](cx, f, q);
      else if (f.k === 'sh') { cx.globalAlpha = (1 - q) * .9; cx.strokeStyle = '#8fe0ff'; cx.lineWidth = 3; const R = 40 + q * 26; cx.beginPath(); for (let k = 0; k < 6; k++) { const an = k / 6 * 6.28 - 1.57; cx[k ? 'lineTo' : 'moveTo'](Math.cos(an) * R, Math.sin(an) * R); } cx.closePath(); cx.stroke(); cx.globalAlpha *= .25; cx.fillStyle = '#8fe0ff'; cx.fill(); }
      cx.restore();
    }
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(loop);
  }

  /* ───────── 공통 ───────── */
  function toast(t) { const d = document.createElement('div'); d.className = 'tst'; d.textContent = jo(t); $('#toast').appendChild(d); setTimeout(() => d.remove(), 2000); }
  function setBg(act) { S.bgAct = act; bgEl.innerHTML = ART.scene(act); emberCol = (D.ACTS[act] || D.ACTS[0]).ember; }
  function relPos(el) { const a = app.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, w: r.width, h: r.height, top: r.top - a.top }; }
  function floatNum(el, text, cls, dy) { if (!el) return; const p = relPos(el); const d = document.createElement('div'); d.className = 'dmgn ' + (cls || ''); d.textContent = text; d.style.left = (p.x + (Math.random() - .5) * 30) + 'px'; d.style.top = (p.y - p.h * .15 + (dy || 0)) + 'px'; app.appendChild(d); setTimeout(() => d.remove(), 1000); }
  function shake(lv) { lv = lv || 1; scr.classList.toggle('shk', false); scr.classList.toggle('shk2', false); scr.classList.toggle('shk3', false); void scr.offsetWidth; scr.classList.add(lv >= 3 ? 'shk3' : lv === 2 ? 'shk2' : 'shk'); }
  function closeOv() { ov.innerHTML = ''; }
  function modal(html, cls) { ov.innerHTML = `<div class="mod ${cls || ''}">${html}</div>`; return ov.firstChild; }

  function topBar() {
    const r = E.run; if (!r) return '';
    const pots = r.potions.map((p, i) => { const d = p && D.POTIONS[p]; return `<button class="pot ${d ? 'full' : ''}" data-pot="${i}" style="${d ? 'color:' + d.c : ''}" aria-label="물약 ${i + 1}">${d ? `<i class="fa-solid ${d.i}"></i>` : ''}</button>`; }).join('');
    const rels = r.relics.map(id => { const d = D.RELICS[id]; return `<button class="rel ${d.rar === 'boss' ? 'boss' : ''}" data-rel="${id}" aria-label="${esc(d.name)}"><i class="fa-solid ${d.i}"></i></button>`; }).join('');
    const act = D.ACTS[Math.min(r.act, 2)];
    return `<div class="top"><div class="hp"><i class="fa-solid fa-heart"></i><span id="tHp">${r.hp}/${r.maxHp}</span></div><div class="gold"><i class="fa-solid fa-coins"></i><span id="tGold">${r.gold}</span></div><div class="pots">${pots}</div><div class="fl">${act.sub} ${esc(act.name)}<br>${r.floor}층</div><button class="ic" data-act="deck" aria-label="덱 보기"><i class="fa-solid fa-layer-group"></i><b>${r.deck.length}</b></button><button class="ic" data-act="menu" aria-label="메뉴"><i class="fa-solid fa-gear"></i></button><div class="relics">${rels}</div></div>`;
  }
  function updTop() { const r = E.run; if (!r) return; const h = $('#tHp'); if (h) h.textContent = (VIEW && VIEW.p ? VIEW.p.hp : r.hp) + '/' + r.maxHp; const g = $('#tGold'); if (g) g.textContent = r.gold; }
  function refreshTop() { const t = $('.top'); if (t) t.outerHTML = topBar(); }

  /* ───────── 카드 표시 ───────── */
  const KWS = Object.keys(D.KW).sort((a, b) => b.length - a.length);
  function cardDesc(def, up, k) {
    let d = def.d.replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, a, b) => up ? b : a);
    const dmgOps = def.fx.filter(o => o.op === 'dmg'), blkOps = def.fx.filter(o => o.op === 'block');
    const show = (base, v) => v > base ? `<span class="bu">${v}</span>` : v < base ? `<span class="bd">${v}</span>` : `<b>${v}</b>`;
    d = d.replace('{d}', () => { const b = E.val(dmgOps[0].v, up); return E.c && E.c.p ? show(b, E.calcAtk(E.c.p, S.hoverTgt || null, b)) : `<b>${b}</b>`; });
    d = d.replace('{b}', () => { const b = E.val(blkOps[0].v, up); return E.c && E.c.p ? show(b, E.calcBlock(b)) : `<b>${b}</b>`; });
    if (k && k.bonus) d += ` <span class="bu">(+${k.bonus})</span>`;
    d = d.replace(/(\d+)(?![^<]*>)/g, '<b>$1</b>').replace(/<b><b>/g, '<b>').replace(/<\/b><\/b>/g, '</b>');
    const ex = def.ex !== undefined ? E.val(def.ex, up) : 0;
    if (ex && def.type !== 'status') d += ' 소멸.';
    return tyMark(jo(d));
  }
  function cardHTML(k, o) {
    o = o || {}; const def = D.CARDS[k.id]; if (!def) return '';
    let cost = def.cost === -2 ? '' : def.cost === -1 ? 'X' : E.val(def.cost, k.up);
    let costCls = '';
    if (E.c && o.inHand) { const c2 = E.cost(k); if (c2 >= 0 && c2 < E.val(def.cost, k.up)) { cost = c2; costCls = 'dn'; } }
    if (def.cost !== -2 && def.cost !== -1 && k.up && E.val(def.cost, 1) < E.val(def.cost, 0)) costCls = 'dn';
    const tr = def.tier || 0, tk = tr ? 't' + tr : '', rc = (def.rar === 'uncommon' || def.rar === 'rare') ? '' : def.rar;
    return `<div class="card ${def.cls} ${def.type} ${rc} ${tk} ${k.up ? 'up' : ''} ${o.no ? 'no' : ''} ${o.cls || ''}" data-uid="${k.uid || ''}" data-i="${o.i ?? ''}"><div class="cin"><div class="artw"><div class="art">${ART.cardIll(def)}</div></div><div class="ban"><span class="nm">${esc(def.name)}${k.up ? '+' : ''}</span></div><div class="ty"><i></i><span class="tyn">${tyIcon(def.type)}${TYPE_N[def.type] || ''}</span>${tr ? `<b class="tnm">${TIER_N[tr]}</b>` : ''}<i></i></div><div class="ds ${def.d.length > 40 ? 'l2' : def.d.length > 26 ? 'l1' : ''}"><span>${cardDesc(def, k.up, k)}</span></div></div>${cost !== '' ? `<div class="cost ${costCls}"><span>${cost}</span></div>` : ''}<div class="gem"></div>${tr >= 4 ? '<div class="spk"><i></i><i></i><i></i></div>' : ''}</div>`;
  }
  function kwList(def, up, typeRow) {
    const txt = def.d.replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, a, b) => up ? b : a) + (def.ex ? ' 소멸' : '');
    return explain(txt, { self: def.id, selfName: def.name, ids: idsIn(def.fx), type: def.type, typeRow });
  }

  /* ───────── 용어·생성 카드·소환 설명 ───────── */
  // 설명 글에 나오는 키워드·상태이상, 만들어지는 카드(미리보기), 불러내는 적을 찾아 함께 보여 줍니다.
  const SPECIAL_RAR = new Set(['token', 'curse', 'status']);
  const CNAMES = Object.keys(D.CARDS).map(id => [D.CARDS[id].name, id]).filter(x => x[0].length >= 2)
    .sort((a, b) => b[0].length - a[0].length || (SPECIAL_RAR.has(D.CARDS[b[1]].rar) - SPECIAL_RAR.has(D.CARDS[a[1]].rar)));
  const GLOSS = (() => {
    const g = new Map();
    for (const w in D.KW) g.set(w, { d: () => D.KW[w] });
    if (!g.has('방어도')) g.set('방어도', { d: () => '적의 공격 피해를 먼저 막아 줍니다. 대부분 다음 내 턴이 시작되면 사라집니다.', c: '#8ec9ff', i: 'fa-shield' });
    if (!g.has('에너지')) g.set('에너지', { d: () => '카드를 낼 때 드는 힘. 매 턴 다시 채워집니다(왼쪽 아래 숫자).', c: '#ffcf6b', i: 'fa-bolt' });
    for (const k in D.ST) { const s = D.ST[k]; if (s.pw || g.has(s.n) || !s.d) continue; g.set(s.n, { d: v => s.d(v), c: s.c, i: s.i }); }
    for (const [w, o] of g) { const s = Object.values(D.ST).find(x => x.n === w && !x.pw); if (s) { o.c = s.c; o.i = s.i; } }
    for (const w in TYPE_K) g.set(w + ' 카드', { d: () => TYPE_D[TYPE_K[w]], c: TYPE_C[TYPE_K[w]], i: TYPE_I[TYPE_K[w]] });
    return [...g.entries()].sort((a, b) => b[0].length - a[0].length);
  })();
  const isHan = ch => ch && ch >= '가' && ch <= '힣';
  function idsIn(o, out, seen) {
    out = out || []; seen = seen || new Set();
    if (o == null) return out;
    if (typeof o === 'string') { if (D.CARDS[o] && !out.includes(o)) out.push(o); return out; }
    if (typeof o === 'function') { const s = o.toString(); for (const m of s.matchAll(/['"]([a-z]_[a-zA-Z0-9_]+)['"]/g)) if (D.CARDS[m[1]] && !out.includes(m[1])) out.push(m[1]); return out; }
    if (typeof o === 'object') { if (seen.has(o)) return out; seen.add(o); for (const k in o) idsIn(o[k], out, seen); }
    return out;
  }
  function summonsIn(fn) {
    const out = []; if (typeof fn !== 'function') return out;
    for (const m of fn.toString().matchAll(/summon\(\s*['"]([a-z0-9_]+)['"]\s*,\s*(\d+)/g)) if (D.EN[m[1]]) out.push([m[1], +m[2]]);
    return out;
  }
  // 특수 행동(함수)의 내용을 글로 풀어 씁니다.
  function fnText(fn) {
    if (typeof fn !== 'function') return '';
    const s = fn.toString(), p = [];
    for (const [id, n] of summonsIn(fn)) p.push(`'${D.EN[id].name}' ${n}마리를 불러냄`);
    const all = /alive\(\)|enemies/.test(s);
    for (const m of s.matchAll(/block\s*\+=\s*(\d+)/g)) p.push(`${all ? '모든 적 ' : ''}방어도 ${m[1]}`);
    for (const m of s.matchAll(/apply\(\s*a\s*,\s*['"](\w+)['"]\s*,\s*(\d+)/g)) if (D.ST[m[1]]) p.push(`${all ? '모든 적 ' : ''}${D.ST[m[1]].n} ${m[2]}`);
    return p.join(' · ');
  }
  function plainCardDesc(def) { const d = def.d.replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, a) => a); const f = def.fx.find(o => o.op === 'dmg'), bl = def.fx.find(o => o.op === 'block'); return esc(d.replace('{d}', f ? E.val(f.v, 0) : '').replace('{b}', bl ? E.val(bl.v, 0) : '')) + (def.ex && def.type !== 'status' ? ' 소멸.' : ''); }
  function cardRefsIn(text, self) {
    const out = []; let t = text;
    for (const [n, id] of CNAMES) {
      if (id === self || out.includes(id)) continue;
      const i = t.indexOf(n); if (i < 0) continue;
      const c = D.CARDS[id]; const after = t.slice(i + n.length, i + n.length + 10); const q = t[i - 1] === "'" || t[i - 1] === '「' || t[i - 1] === '‘';
      if (isHan(t[i - 1]) && !q) continue;
      if (SPECIAL_RAR.has(c.rar) || q || /^['’」]?\s*(\[[^\]]*\]|\d+|X)?\s*장/.test(after)) { out.push(id); t = t.split(n).join(' '.repeat(n.length)); }
    }
    return out;
  }
  function glossIn(text, skip) {
    const out = []; let t = text;
    for (const [w, o] of GLOSS) {
      if (skip && skip.includes(w)) continue;
      let i = t.indexOf(w); while (i >= 0 && w.length === 1 && isHan(t[i - 1])) i = t.indexOf(w, i + 1);
      if (i < 0) continue;
      const num = t.slice(i + w.length).match(/^\s*(\d+)/); let d = o.d(num ? +num[1] : 'X');
      if (/NaN|undefined/.test(d)) d = o.d(1);
      out.push([w, d, o]); t = t.split(w).join(' '.repeat(w.length));
    }
    return out;
  }
  // text: 설명 글, o: { self, selfName, ids: [카드 id], foes: [[적 id, 수]], sts: [상태 키] }
  function explain(text, o) {
    o = o || {}; text = String(text || '').replace(/<[^>]+>/g, '');
    const cards = [...new Set([...(o.ids || []), ...cardRefsIn(text, o.self)])].filter(id => id !== o.self && D.CARDS[id]).slice(0, 4);
    const skip = [o.selfName].filter(Boolean).concat(cards.map(id => D.CARDS[id].name));
    let gl = glossIn(text, skip);
    for (const k of o.sts || []) { const s = D.ST[k]; if (s && !gl.some(g => g[0] === s.n)) { const gg = GLOSS.find(x => x[0] === s.n); if (gg) gl.push([s.n, gg[1].d('X').includes('NaN') ? gg[1].d(1) : gg[1].d('X'), gg[1]]); } }
    // 만들어지는 카드의 설명에 나오는 용어도 함께
    for (const id of cards) for (const g of glossIn(plainCardDesc(D.CARDS[id]), skip)) if (!gl.some(x => x[0] === g[0])) gl.push(g);
    const types = new Set(cards.map(id => D.CARDS[id].type).concat(o.type ? [o.type] : []));
    if (types.has('status')) gl.unshift(['상태이상 카드', '적이 덱에 섞어 넣는 방해 카드입니다. 이번 전투가 끝나면 사라집니다.', { c: '#9fb7a4', i: 'fa-triangle-exclamation' }]);
    if (types.has('curse')) gl.unshift(['저주 카드', '손패를 막는 카드입니다. 전투 중 적이 넣은 것은 전투가 끝나면 사라지고, 덱에 들어온 저주는 상점의 카드 제거 등으로 없앨 수 있습니다.', { c: '#c58bff', i: 'fa-skull' }]);
    if (o.typeRow && TYPE_D[o.type] && !gl.some(g => g[0] === TYPE_N[o.type] + ' 카드')) gl.unshift([TYPE_N[o.type] + ' 카드', TYPE_D[o.type], { c: TYPE_C[o.type], i: TYPE_I[o.type] }]);
    gl = gl.slice(0, 7);
    const rows = [];
    for (const id of cards) { const def = D.CARDS[id]; rows.push(`<div class="xc">${cardHTML({ id, up: 0 }, { cls: 'mini' })}<div><b>${esc(def.name)}</b> <span class="xt">${TYPE_N[def.type] || ''}</span><br>${plainCardDesc(def)}</div></div>`); }
    for (const [id, n] of o.foes || []) { const en = D.EN[id]; if (!en) continue; const mv = Object.values(en.moves).map(m => m.n).join(', '); rows.push(`<div class="xc xf"><div class="xfi">${ART.enemy(Object.assign({}, en.art, { s: 1 }))}</div><div><b>${esc(en.name)}</b> <span class="xt">체력 ${Array.isArray(en.hp) ? en.hp.join('~') : en.hp}</span><br>${esc(mv)}</div></div>`); }
    for (const [w, d, g] of gl) rows.push(`<div class="xk"><b style="${g && g.c ? 'color:' + g.c : ''}">${g && g.i ? `<i class="fa-solid ${g.i}"></i> ` : ''}${esc(w)}</b> ${esc(d)}</div>`);
    return rows.length ? tyMark(`<div class="kwx">${rows.join('')}</div>`) : '';
  }
  window.__explain = explain;

  /* ───────── 화면 전환 ───────── */
  function go(name, ...a) { { const lv = document.getElementById('lowv'); if (lv) lv.classList.toggle('on', false); } S.scr = name; S.sel = null; closeOv(); scr.innerHTML = ''; if (MUS[name]) SND.music(musKey(MUS[name])); SCREENS[name](...a); upNote(); }
  const SCREENS = {};

  /* 타이틀 */
  SCREENS.title = () => {
    setBg(2);
    const sv = ls.get(SAVE); if (sv && sv.over) clearSave();
    const has = !!(sv && !sv.over);
    scr.innerHTML = `<div class="title"><div class="lantern"><div class="hal"></div><svg viewBox="0 0 120 150"><path d="M60 4 Q60 0 64 4 L64 16" stroke="#6b5520" stroke-width="4" fill="none"/><path d="M40 24 L80 24 L88 40 L32 40 Z" fill="#3a2a14" stroke="#c9a23a" stroke-width="2"/><rect x="34" y="40" width="52" height="78" rx="8" fill="rgba(255,207,91,.12)" stroke="#c9a23a" stroke-width="3"/><path d="M34 70 L86 70 M60 40 L60 118" stroke="#c9a23a" stroke-width="1.5" opacity=".5"/><path d="M30 118 L90 118 L82 134 L38 134 Z" fill="#3a2a14" stroke="#c9a23a" stroke-width="2"/></svg><div class="fl"></div></div>
      <h1 class="logo serif">심연의 등불<small>ABYSS LANTERN</small></h1>
      <div class="menu">${has ? '<button class="btn pri" data-a="cont"><i class="fa-solid fa-play"></i>이어하기</button>' : ''}<button class="btn ${has ? '' : 'pri'}" data-a="new"><i class="fa-solid fa-fire-flame-simple"></i>새 여정</button><div class="mrow"><button class="btn ghost sm" data-a="lb"><i class="fa-solid fa-ranking-star"></i>기록 보드</button><button class="btn ghost sm" data-a="how"><i class="fa-solid fa-book-open"></i>플레이 방법</button><button class="btn ghost sm" data-a="snd"><i class="fa-solid ${SND.cfg.mute ? 'fa-volume-xmark' : 'fa-volume-high'}"></i>소리 설정</button><button class="btn ghost sm" data-a="svm"><i class="fa-solid fa-floppy-disk"></i>저장 관리</button></div></div>${STORE.ok ? '' : '<div class="savewarn"><i class="fa-solid fa-triangle-exclamation"></i> 이 브라우저는 저장을 막고 있어요. 창을 닫기 전에 저장 관리에서 저장 코드를 복사해 두세요.</div>'}
      <button class="whoami" data-a="name" aria-label="이름 바꾸기"><i class="fa-solid fa-user-pen"></i><b>${esc(BOARD.myName())}</b><span>이름 바꾸기</span></button>
      <div class="hint">기록: 여정 ${meta.runs}회 · 승리 ${meta.wins}회${meta.best ? ' · 최고 점수 ' + meta.best : ''}</div>
      <div class="ver">${VER} · 오리지널 게임</div></div>`;
    scr.onclick = e => {
      const a = e.target.closest('[data-a]'); if (!a) return; sfx('click'); actx();
      if (a.dataset.a === 'new') { if (has) { confirmBox('진행 중인 여정이 사라집니다. 새로 시작할까요?', () => go('pick')); } else go('pick'); }
      if (a.dataset.a === 'cont') resume(ls.get(SAVE));
      if (a.dataset.a === 'how') howTo();
      if (a.dataset.a === 'snd') soundMenu(() => go('title'));
      if (a.dataset.a === 'svm') saveMenu(() => go('title'));
      if (a.dataset.a === 'lb') boardMenu();
      if (a.dataset.a === 'name') nameMenu(false);
    };
    // 이 브라우저를 처음 보면 이름을 묻습니다. 한 번 정하면 다음부터는 묻지 않습니다.
    if (!BOARD.hasName() && !S.asked) { S.asked = 1; nameMenu(true); }
  };
  /* ───────── 이름 · 기록 보드 (js/board.js) ───────── */
  function nameMenu(first, after) {
    const cur = BOARD.hasName() ? BOARD.profile().name : '';
    const m = modal(`<h2 class="serif">${first ? '이름을 알려 주세요' : '이름 바꾸기'}</h2><p class="sub nmsub">기록 보드에 이 이름으로 올라가요.<br>이 브라우저가 기억해 두고 다음부터는 묻지 않아요.</p><input id="nmin" class="nmin" type="text" maxlength="24" value="${esc(cur)}" placeholder="이름 (${BOARD.NAME_MAX}자까지)" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="이름"><p class="hint">브라우저 번호 #${BOARD.tag()} · 이름은 제목 화면에서 언제든 바꿀 수 있어요.</p><div class="row"><button class="btn ghost" data-a="x">${first ? '나중에' : '취소'}</button><button class="btn pri" data-a="ok">확인</button></div>`, 'nm');
    const inp = $('#nmin', m);
    const done = ok => {
      const v = BOARD.cleanName(inp.value);
      if (ok && !v) { toast('이름을 한 글자 이상 적어 주세요'); inp.focus(); return; }
      if (ok || first) { const nm = BOARD.setName(ok ? v : ''); if (ok && nm !== cur) { toast(nm + ' 님, 반가워요'); BOARD.renameOnline(); } }
      closeOv(); if (after) after(); else if (S.scr === 'title') go('title');
    };
    m.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; sfx('click'); done(a.dataset.a === 'ok'); };
    inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); done(true); } };
  }
  function recRow(x, rk, me, hl) {
    const c = D.CLASSES[x.cls] || {}, act = D.ACTS[Math.min(x.act, 2)];
    const dt = x.t ? new Date(x.t) : null;
    const sub = [`<span style="color:${c.color || '#ccc'}">${esc(c.name || '')}</span>`, x.win ? '<span class="win"><i class="fa-solid fa-sun"></i> 승리</span>' : esc(`${act ? act.sub : ''} ${x.fl}층`), x.asc ? '심연 ' + x.asc : '', dt ? `${dt.getMonth() + 1}.${dt.getDate()}` : ''].filter(Boolean).join(' · ');
    return `<div class="lbr ${me ? 'me' : ''} ${hl ? 'new' : ''}"><span class="rk r${rk}">${rk}</span><div class="who"><b>${esc(x.n)}</b>${me ? '<em>나</em>' : ''}${hl ? '<em class="nw">이번 기록</em>' : ''}<small>${sub}</small></div><b class="sc">${x.s}</b></div>`;
  }
  // 기록 보드: 함께 보는 기록(연결돼 있을 때)과 이 브라우저 기록. hl: 방금 끝난 여정의 기록(강조)
  function boardMenu(after, hl) {
    const on = BOARD.online, myid = BOARD.myId(); let tab = on ? 'on' : 'me';
    const st = { top: null, loading: on, err: false };
    const isHl = x => !!(hl && x.t === hl.t && x.s === hl.s && x.id === hl.id);
    const m = modal('', 'lb');
    const draw = () => {
      let body = '', foot = '';
      if (tab === 'me') {
        const l = BOARD.local().slice(0, BOARD.TOP);
        body = l.length ? l.map((x, i) => recRow(x, i + 1, false, isHl(x))).join('') : '<p class="hint lbe">아직 끝난 여정이 없어요.<br>여정이 끝나면 점수가 여기에 남아요.</p>';
        foot = '이 브라우저에서 끝낸 여정 가운데 점수가 높은 10개예요.';
      } else {
        const top = st.top;
        if (!top) body = st.loading ? '<p class="hint lbe"><i class="fa-solid fa-spinner fa-spin"></i> 기록을 불러오는 중…</p>' : '<p class="hint lbe">기록판을 불러오지 못했어요.<br>인터넷 연결을 확인하고 다시 열어 주세요.</p>';
        else if (!top.length) body = '<p class="hint lbe">아직 올라온 기록이 없어요.<br>첫 기록의 주인공이 되어 보세요.</p>';
        else {
          body = top.slice(0, BOARD.TOP).map((x, i) => recRow(x, i + 1, x.id === myid, isHl(x))).join('');
          const mi = top.findIndex(x => x.id === myid); if (mi >= BOARD.TOP) body += '<div class="lbsep"><i class="fa-solid fa-ellipsis-vertical"></i></div>' + recRow(top[mi], mi + 1, true, isHl(top[mi]));
        }
        foot = (st.err && top ? '지금은 연결이 안 돼 마지막으로 불러온 기록이에요. ' : '') + '한 사람당 가장 높은 기록 하나가 올라가요.';
      }
      m.innerHTML = `<h2 class="serif"><i class="fa-solid fa-ranking-star"></i> 기록 보드</h2>${on ? `<div class="lbtabs"><button class="${tab === 'on' ? 'on' : ''}" data-t="on">모두의 TOP 10</button><button class="${tab === 'me' ? 'on' : ''}" data-t="me">이 브라우저</button></div>` : '<p class="sub">이 브라우저 TOP 10</p>'}<div class="lbl">${body}</div><p class="hint lbf">${foot}</p><div class="row"><button class="btn pri" data-a="x">닫기</button></div>`;
    };
    m.onclick = e => {
      const t = e.target.closest('[data-t]'); if (t) { tab = t.dataset.t; sfx('click'); return draw(); }
      if (e.target.closest('[data-a]')) { sfx('click'); closeOv(); if (after) after(); }
    };
    if (on) { const c = BOARD.cached(); if (c) st.top = c.top; BOARD.sync().then(top => { st.top = top; st.loading = false; st.err = false; if (m.isConnected) draw(); }, () => { st.loading = false; st.err = true; if (m.isConnected) draw(); }); }
    draw();
  }
  // 유물·사건이 무작위로 강화한 카드가 무엇인지 알려 줍니다 (엔진의 E.upLog).
  function upNote() {
    if (!E.upLog || !E.upLog.length) return;
    const logs = E.upLog.splice(0); if (!E.run) return;
    const ids = [].concat(...logs.map(l => l.ids)), want = logs.reduce((n, l) => n + l.want, 0), src = (logs.find(l => l.src) || {}).src;
    const by = src ? `'${src}' 효과로 ` : '';
    if (!ids.length) { toast('강화할 수 있는 카드가 없었습니다'); return; }
    const m = modal(`<h2 class="serif"><i class="fa-solid fa-hammer"></i> 카드 ${ids.length}장 강화</h2><p class="sub">${esc(by)}아래 카드가 강화되었습니다.${ids.length < want ? `<br>강화할 수 있는 카드가 ${ids.length}장뿐이었습니다.` : ''}</p><div class="cgrid upg n${Math.min(ids.length, 6)}">${ids.map(id => cardHTML({ id, up: 1 })).join('')}</div><button class="btn pri" data-a="x">확인</button>`, 'upn');
    m.onclick = e => { if (e.target.closest('[data-a]')) { sfx('click'); closeOv(); } };
    sfx('buff');
  }
  function confirmBox(msg, yes) {
    const m = modal(`<div class="panel" style="text-align:center"><p style="margin:0 0 14px;font-size:16px">${esc(msg)}</p><div class="row"><button class="btn ghost" data-a="n">취소</button><button class="btn pri" data-a="y">확인</button></div></div>`);
    m.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) { if (e.target === m) closeOv(); return; } closeOv(); if (a.dataset.a === 'y') yes(); };
  }
  function howTo() {
    const m = modal(`<h2 class="serif">플레이 방법</h2><div class="panel" style="font-size:14.5px;line-height:1.6;max-height:64vh;overflow:auto">
      <p><b style="color:var(--gold2)">목표</b> 세 개의 막을 내려가 마지막 보스를 쓰러뜨리세요. 한 판은 보통 45~70분입니다.</p>
      <p><b style="color:var(--gold2)">지도</b> 아래에서 위로, 선으로 이어진 칸을 골라 나아갑니다. 전투, 정예, 휴식처, 상인, 보물, 미지(이벤트), 고리 탐험이 있습니다.</p>
      <p><b style="color:var(--gold2)">미지(?) 칸</b> 들어가면 사건이 벌어지고, 선택지 중 하나를 고릅니다. 선택지 아래에 얻는 것(초록)과 잃는 것(붉은색), 확률이 적혀 있습니다. 직업에 따라 보이는 선택지가 있고, 고른 것에 따라 장면이 이어지거나 전투가 벌어지기도 합니다. 한 번 겪은 사건은 그 여정에서 다시 나오지 않습니다.</p>
      <p><b style="color:var(--gold2)">전투</b> 매 턴 에너지 3과 카드 5장. 카드를 위로 끌어 올리거나, 눌러서 고른 뒤 적을 누르면 사용합니다. 적 머리 위의 표시는 다음 행동입니다. 방어도는 내 턴이 시작되면 사라집니다.</p>
      <p><b style="color:var(--gold2)">카드 유형</b> 이름 띠 색과 카드의 표시로 구분합니다. <span class="tw atk">${tyIcon('atk')} 공격 카드</span>는 붉은 띠, <span class="tw skl">${tyIcon('skl')} 스킬 카드</span>는 청록 띠(방어 카드 포함), <span class="tw pow">${tyIcon('pow')} 파워 카드</span>는 자주 띠이며 한 번 내면 전투 내내 이어집니다. 카드 바깥 테두리 색은 등급(일반·매직·레어·유니크·신화)입니다.</p>
      <p><b style="color:var(--gold2)">고리 탐험</b> 고리 모양 통로에서 눈앞의 두 칸 중 하나를 고릅니다. 고를 때마다 등불 기름이 줄고, 기름이 떨어지면 한 걸음마다 체력을 잃습니다. 세 걸음 뒤 출구가 나타납니다. 괴물은 몰래 지나갈 수도 있습니다.</p>
      <p><b style="color:var(--gold2)">팁</b> 카드를 길게 누르면 크게 보고 용어 설명을 볼 수 있습니다. 적이나 유물, 상태 아이콘을 누르면 설명이 나옵니다. 덱이 얇을수록 좋은 카드가 자주 나옵니다.</p>
      <p><b style="color:var(--gold2)">심연 단계</b> 승리하면 더 어려운 단계가 열립니다.</p>
      <p><b style="color:var(--gold2)">기록 보드</b> 여정이 끝나면 점수가 기록 보드에 남습니다. 이름은 제목 화면에서 바꿀 수 있습니다.</p></div><button class="btn pri" data-a="x">알겠어요</button>`);
    m.onclick = e => { if (e.target.closest('[data-a]')) closeOv(); };
  }

  /* 캐릭터 선택 */
  SCREENS.pick = () => {
    const mx = meta.maxAsc[S.cls] || 0; if (S.asc > mx) S.asc = mx;
    scr.innerHTML = `<div class="pickc"><h2 class="serif">등불을 들 자를 고르세요</h2>${Object.entries(D.CLASSES).map(([k, c]) => `<button class="hero ${S.cls === k ? 'on' : ''}" data-c="${k}" style="--c:${c.color}"><div class="pt">${ART.hero(k)}</div><div><h3 class="serif">${c.name} <small style="font-size:14px;color:var(--dim)">${c.sub}</small></h3><p>${c.desc}</p><div class="st"><i class="fa-solid fa-heart" style="color:#ff6b6b"></i> ${c.hp} · 시작 유물: ${D.RELICS[c.relic].name}</div></div></button>`).join('')}
      <div class="asc"><button data-a="am" aria-label="단계 낮추기"><i class="fa-solid fa-minus"></i></button><span>심연 단계 <b style="color:var(--gold2);font-size:18px">${S.asc}</b> / ${mx}</span><button data-a="ap" aria-label="단계 높이기"><i class="fa-solid fa-plus"></i></button></div>
      <div class="hint">${ascDesc(S.asc)}</div>
      <div class="row"><button class="btn ghost" data-a="back">뒤로</button><button class="btn pri" data-a="go"><i class="fa-solid fa-person-walking-arrow-right"></i>출발</button></div>
      <p style="color:var(--dim);font-size:12.5px"><b>만든 것과 출처</b> 카드·사건 그림은 game-icons.net(Lorc, Delapouite 외, CC BY 3.0) 아이콘을 바탕으로 했습니다. 단추 아이콘은 Font Awesome Free입니다. 적·배경 그림과 모든 소리·음악은 이 게임에서 직접 만들었습니다.</p></div>`;
    scr.onclick = e => {
      const c = e.target.closest('[data-c]'); if (c) { S.cls = c.dataset.c; sfx('click'); return go('pick'); }
      const a = e.target.closest('[data-a]'); if (!a) return; sfx('click');
      if (a.dataset.a === 'am') { S.asc = Math.max(0, S.asc - 1); go('pick'); }
      if (a.dataset.a === 'ap') { S.asc = Math.min(mx, S.asc + 1); go('pick'); }
      if (a.dataset.a === 'back') go('title');
      if (a.dataset.a === 'go') { E.newRun(S.cls, S.asc); meta.runs++; saveMeta(); drone(S.sound); actIntro(); }
    };
  };
  function ascDesc(a) {
    if (!a) return '기본 난이도';
    const l = ['적 체력 +' + (a * 5) + '%']; if (a >= 2) l.push('저주 \'의심\'으로 시작'); if (a >= 4) l.push('최대 체력 -6'); if (a >= 5) l.push('막 사이 회복 감소');
    return l.join(' · ');
  }
  function actIntro() {
    const r = E.run, a = D.ACTS[r.act]; setBg(r.act); save();
    scr.innerHTML = `<div class="title"><div class="hint" style="letter-spacing:6px;color:var(--gold)">${a.sub}</div><h1 class="logo serif" style="font-size:44px">${a.name}</h1><p style="color:#cfc7ba;max-width:300px">${['재가 내리는 숲. 등불만이 길을 비춥니다.', '물에 잠긴 옛 성채. 차가운 것들이 깨어납니다.', '별빛조차 닿지 않는 바닥. 심연의 심장이 뛰고 있습니다.'][r.act]}</p><button class="btn pri" data-a="go">나아가기</button></div>`;
    scr.onclick = e => { if (e.target.closest('[data-a]')) { sfx('click'); go('map'); } };
    upNote();
  }
  function resume(run) {
    if (!run || run.over) return go('title');
    E.run = run; E.c = null; E.upLog.length = 0; drone(S.sound); setBg(Math.min(run.act, 2));
    const u = run.ui || {};
    if (u.scr === 'combat' && u.group) return startFight(u.group, u.kind, u.ringItem, true, run.cs);
    if (u.scr === 'reward' && run.rw) return go('reward');
    if (u.scr === 'shop' && run.shop) return go('shop');
    if (u.scr === 'ring' && run.ring) return go('ring');
    if (u.scr === 'event' && u.ev) return go('event', u.ev, u.res, u.step);
    if (u.scr === 'rest') return go('rest');
    if (u.scr === 'bossrelic') return go('bossrelic');
    if (u.scr === 'treasure') return go('treasure');
    go('map');
  }
  function setUi(o) { E.run.ui = o; save(); }

  /* ───────── 지도 ───────── */
  SCREENS.map = () => {
    const r = E.run; setBg(r.act); setUi({ scr: 'map' });
    const act = D.ACTS[r.act], m = r.map, rows = E.ROWS, rowH = 80, H = rows * rowH + 120;
    const can = new Set(E.reachable().map(n => n.y + ',' + n.x));
    const px = n => n.t === 'boss' ? 50 : ((n.x + .5) / E.COLS * 84 + 8);
    const py = n => H - 70 - n.y * rowH - (n.t === 'boss' ? 30 : 0);
    let lines = '', nodes = '';
    for (const k in m.nodes) {
      const n = m.nodes[k];
      for (const nx of n.next) { const b = m.nodes[(n.y + 1) + ',' + nx]; if (!b) continue; const done = m.done.includes(k) && m.done.includes(b.y + ',' + b.x); lines += `<line x1="${px(n)}%" y1="${py(n)}" x2="${px(b)}%" y2="${py(b)}" stroke="${done ? '#ffb547' : 'rgba(255,226,170,.28)'}" stroke-width="${done ? 3 : 2}" stroke-dasharray="${done ? '0' : '5 7'}"/>`; }
      const cls = [n.t, m.done.includes(k) ? 'done' : '', r.pos === k ? 'cur' : '', can.has(k) ? 'can' : ''].join(' ');
      nodes += `<button class="node ${cls}" data-n="${k}" style="left:${px(n)}%;top:${py(n)}px" aria-label="${NODE_N[n.t]}"><i class="fa-solid ${NODE_I[n.t]}"></i></button>`;
    }
    scr.innerHTML = topBar() + `<div class="mapw" id="mapw"><div class="maph"><h2 class="serif">${act.sub} · ${act.name}</h2><p>보스: ${D.EN[m.boss].name}</p></div><div class="map" style="height:${H}px"><svg class="lines" width="100%" height="${H}">${lines}</svg>${nodes}</div></div>${legendHTML()}`;
    const w = $('#mapw'); const cur = r.pos ? m.nodes[r.pos] : null; const target = cur ? py(cur) : H - 70;
    requestAnimationFrame(() => { w.scrollTop = Math.max(0, target - w.clientHeight * .45); });
    const lb = $('#legbox'); if (lb) lb.onclick = e => { if (!e.target.closest('[data-leg]')) return; const o = lb.classList.toggle('open'); STORE.set(LEG_KEY, o ? '1' : '0'); sfx('legend'); };
    w.onclick = e => {
      const b = e.target.closest('.node.can'); if (!b) return;
      const n = m.nodes[b.dataset.n]; sfx('step');
      const t = E.enterNode(n); save(); enterType(t);
    };
    bindTop();
  };
  function enterType(t) {
    if (t === 'battle' || t === 'elite' || t === 'boss') return startFight(E.encounter(t), t);
    if (t === 'rest') return go('rest');
    if (t === 'shop') { E.run.shop = E.newShop(); return go('shop'); }
    if (t === 'treasure') return go('treasure');
    if (t === 'ring') { E.newRing(); return go('ring'); }
    if (t === 'event') return go('event', pickEvent());
  }
  const pickEvent = () => E.pickEvent();

  /* 상단 바 상호작용 */
  function bindTop() {
    const t = $('.top'); if (!t) return;
    t.onclick = e => {
      const p = e.target.closest('[data-pot]'); if (p) return potionMenu(+p.dataset.pot, p);
      const rl = e.target.closest('[data-rel]'); if (rl) { const d = D.RELICS[rl.dataset.rel]; return tip(rl, d.name, d.d + relEx(d)); }
      const a = e.target.closest('[data-act]'); if (!a) return; sfx('click');
      if (a.dataset.act === 'deck') showPile(E.run.deck, '나의 덱');
      if (a.dataset.act === 'menu') gameMenu();
    };
  }
  function relEx(d) { return explain(d.d, { selfName: d.name, ids: idsIn(d) }); }
  function potEx(d) { return explain(d.d, { selfName: d.n, ids: idsIn(d) }); }
  function tip(el, h, d, o) {
    o = o || {};
    closeOv(); const p = relPos(el); const t = document.createElement('div'); t.className = 'tip';
    t.innerHTML = `<h4>${esc(h)}</h4>${tyMark(d)}`; ov.appendChild(t);
    const w = Math.min(300, PW - 20); t.style.maxWidth = w + 'px';
    const tb = $('.top'); const topLim = tb ? relPos(tb).top + tb.offsetHeight + 4 : 10;
    // 적 설명은 내 체력바·손패를 가리지 않도록 내 자리 위쪽에만 띄웁니다.
    const me = o.foe && $('#me'); const botLim = me ? relPos(me).top - 6 : PH - 10;
    t.style.maxHeight = Math.max(120, botLim - topLim) + 'px'; t.style.overflowY = 'auto';
    const tw = t.offsetWidth, th = t.offsetHeight; let x = Math.max(10, Math.min(PW - tw - 10, p.x - tw / 2));
    let y = p.y + p.h / 2 + 8;
    if (o.foe) { y = Math.min(y, botLim - th); y = Math.max(topLim, y); }
    else if (y + th > PH - 10) { y = p.top - th - 8; if (y < topLim) y = Math.max(10, PH - 10 - th); }
    t.style.left = x + 'px'; t.style.top = y + 'px';
    const close = ev => { if (!t.contains(ev.target)) { t.remove(); document.removeEventListener('pointerdown', close, true); } };
    setTimeout(() => document.addEventListener('pointerdown', close, true), 0);
  }
  function soundMenu(done) {
    const c = SND.cfg, sl = (k, n) => `<label class="vol"><span>${n}</span><input type="range" min="0" max="100" value="${Math.round(c[k] * 100)}" data-v="${k}"><b>${Math.round(c[k] * 100)}</b></label>`;
    const m = modal(`<h2 class="serif">소리 설정</h2><div class="vols">${sl('master', '전체 음량')}${sl('music', '배경음악')}${sl('sfx', '효과음')}<label class="vol mute"><span>소리 끄기</span><input type="checkbox" data-m ${c.mute ? 'checked' : ''}></label></div><div class="menu"><button class="btn pri" data-a="ok">확인</button></div>`);
    m.oninput = e => { const v = e.target.dataset.v; if (v) { SND.set({ [v]: e.target.value / 100 }); e.target.nextElementSibling.textContent = e.target.value; } if (e.target.dataset.m !== undefined) SND.set({ mute: e.target.checked }); };
    m.onchange = e => { if (e.target.dataset.v === 'sfx') sfx('coin'); };
    m.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; sfx('click'); closeOv(); if (done) done(); };
  }
  function saveMenu(after) {
    const st = STORE.ok ? '<p class="svs ok"><i class="fa-solid fa-circle-check"></i> 이 기기 브라우저에 자동으로 저장하고 있어요. 같은 브라우저로 다시 열면 이어하기가 돼요.</p>'
      : '<p class="svs no"><i class="fa-solid fa-triangle-exclamation"></i> 이 브라우저는 저장을 막고 있어요. 창을 닫으면 진행이 사라지니 아래 저장 코드를 복사해 두세요.</p>';
    const m = modal(`<h2 class="serif">저장 관리</h2>${st}<p class="hint">저장 코드로 다른 기기·브라우저에 진행과 기록, 이름을 옮길 수 있어요.</p><div class="menu"><button class="btn pri" data-a="cp"><i class="fa-solid fa-copy"></i>저장 코드 복사</button></div><textarea id="svcode" class="svcode" rows="3" placeholder="저장 코드를 여기에 붙여넣기" spellcheck="false" autocomplete="off"></textarea><div class="row"><button class="btn ghost" data-a="x">닫기</button><button class="btn" data-a="ld"><i class="fa-solid fa-file-import"></i>불러오기</button></div>`);
    const ta = m.querySelector('#svcode');
    m.onclick = e => {
      const a = e.target.closest('[data-a]'); if (!a) return; sfx('click');
      const k = a.dataset.a;
      if (k === 'x') { closeOv(); if (after) after(); return; }
      if (k === 'cp') {
        if (E.run) save();
        const code = STORE.encode(Object.assign({ v: 1, run: ls.get(SAVE), meta }, BOARD.exportData()));
        ta.value = code; ta.select();
        const done = () => toast('저장 코드를 복사했어요');
        try { navigator.clipboard.writeText(code).then(done, () => toast('위 칸의 코드를 길게 눌러 복사해 주세요')); } catch (er) { toast('위 칸의 코드를 길게 눌러 복사해 주세요'); }
      }
      if (k === 'ld') {
        const d = STORE.decode(ta.value);
        if (!d || !d.meta) return toast('저장 코드를 읽을 수 없어요');
        const apply = () => { meta = Object.assign({ maxAsc: {}, runs: 0, wins: 0, best: 0, sound: true }, d.meta); saveMeta(); BOARD.importData(d); if (d.run && d.run.cls) ls.set(SAVE, d.run); else clearSave(); E.run = null; E.c = null; closeOv(); toast('저장 코드를 불러왔어요'); go('title'); };
        if (ls.get(SAVE)) confirmBox('지금 진행 중인 여정이 저장 코드의 내용으로 바뀝니다. 불러올까요?', apply); else apply();
      }
    };
  }
  function gameMenu() {
    const m = modal(`<h2 class="serif">일시정지</h2><div class="menu"><button class="btn pri" data-a="x">계속하기</button><button class="btn ghost" data-a="how">플레이 방법</button><button class="btn ghost" data-a="snd">소리 설정</button><button class="btn ghost" data-a="svm">저장 관리</button><button class="btn ghost" data-a="title">타이틀로 (저장됨)</button><button class="btn ghost" data-a="ab" style="color:#ff8a8a">여정 포기</button></div>`);
    m.onclick = e => {
      const a = e.target.closest('[data-a]'); if (!a) return; sfx('click');
      const k = a.dataset.a; closeOv();
      if (k === 'how') howTo();
      if (k === 'snd') soundMenu();
      if (k === 'svm') { save(); saveMenu(); }
      if (k === 'title') { save(); drone(false); E.c = null; S.busy = false; go('title'); }
      if (k === 'ab') confirmBox('이번 여정을 포기할까요?', () => { E.run.over = 'lose'; endRun(); });
    };
  }
  function showPile(cards, title, sorted) {
    const list = sorted === false ? cards : cards.slice().sort((a, b) => { const A = D.CARDS[a.id], B = D.CARDS[b.id]; return (A.type > B.type ? 1 : A.type < B.type ? -1 : 0) || (A.name > B.name ? 1 : -1); });
    const m = modal(`<h2 class="serif">${esc(title)} <small style="color:var(--dim);font-size:16px">${cards.length}장</small></h2><div class="cgrid wide">${list.map(k => cardHTML(k)).join('') || '<p class="hint" style="grid-column:1/-1">비어 있습니다.</p>'}</div><button class="btn pri" data-a="x">닫기</button>`);
    m.onclick = e => { if (e.target.closest('[data-a]')) closeOv(); };
  }
  function potionMenu(i, el) {
    const r = E.run, id = r.potions[i]; if (!id) return; const d = D.POTIONS[id];
    const inCombat = E.c && !E.c.over && S.scr === 'combat';
    const canUse = inCombat ? !S.busy : !!d.any;
    const m = modal(`<div class="panel" style="text-align:center"><div style="font-size:44px;color:${d.c}"><i class="fa-solid ${d.i}"></i></div><h2 class="serif" style="margin:6px 0">${d.n}</h2><p style="margin:0 0 10px;color:#d7cfc2">${d.d}</p>${potEx(d)}<div style="height:10px"></div><div class="row"><button class="btn ghost sm" data-a="drop">버리기</button><button class="btn ghost sm" data-a="x">닫기</button><button class="btn pri sm" data-a="use" ${canUse ? '' : 'disabled'}>사용</button></div></div>`);
    m.onclick = e => {
      const a = e.target.closest('[data-a]'); if (!a) { if (e.target === m) closeOv(); return; } closeOv();
      if (a.dataset.a === 'drop') { r.potions[i] = null; refreshTop(); bindTop(); save(); }
      if (a.dataset.a === 'use') {
        if (inCombat && d.tgt && E.alive().length > 1) { S.potSel = i; S.sel = null; toast('대상을 고르세요'); updCombat(); return; }
        E.usePotion(i); sfx('potion'); refreshTop(); bindTop(); save(); if (inCombat) { updCombat(); afterAction(); }
      }
    };
  }

  /* ───────── 전투 ───────── */
  function startFight(group, kind, ringItem, resumed, cs) {
    if (group === '__none') return;
    S.scr = 'combat'; S.sel = null; S.potSel = null; S.busy = false; closeOv();
    // 이어하기: 저장된 전투 상태가 있으면 그대로 되살립니다. 없거나(예전 버전 저장) 망가졌으면 전투를 처음부터 시작합니다.
    E.c = null;
    const back = !!(resumed && cs && E.restoreCombat(cs));
    if (!back) { E.run.ui = { scr: 'combat', group, kind, ringItem }; delete E.run.cs; E.startCombat(group, kind); }
    S.ringItem = ringItem;
    buildCombat();
    save();
    banner(back ? '전투 이어하기' : kind === 'boss' ? D.EN[group[0]].name : kind === 'elite' ? '정예 등장' : '전투 시작', !back && (kind === 'boss' || kind === 'elite'));
    { const a = Math.min(3, Math.max(1, E.run.act || 1)); SND.music(kind === 'boss' ? ({ stag: 'boss_stag', spiderq: 'boss_spider', oldtree: 'boss_treant', drownking: 'boss_king', levia: 'boss_serpent', colossus: 'boss_colossus', weaver: 'boss_weaver', heart: 'boss_heart', god: 'boss_god' })[group[0]] || 'boss' : kind === 'elite' ? 'elite' + a : 'combat' + a); }
    if (kind === 'boss') sfx('boss');
  }
  function buildCombat() {
    const r = E.run;
    scr.innerHTML = topBar() + `<div class="cb"><div class="foes" id="foes"></div><div class="me" id="me"><div class="pt">${ART.hero(r.cls)}</div><div class="info"><div class="hpw" id="meHp"></div><div class="sts" id="meSt"></div></div></div><div class="handz" id="handz"><div class="orb" id="orb"></div><div class="piles"><button class="pile" data-pile="draw"><i class="fa-solid fa-layer-group"></i><span id="pDraw"></span></button><button class="pile" data-pile="disc"><i class="fa-solid fa-trash-can"></i><span id="pDisc"></span></button><button class="pile" data-pile="exh" id="pExhB"><i class="fa-solid fa-fire"></i><span id="pExh"></span></button></div><button class="btn pri endt" id="endt">턴 종료</button><div class="hand" id="hand"></div><div class="cact" id="cact"><button class="btn pri sm" data-ca="use"><i class="fa-solid fa-play"></i>사용</button><button class="btn ghost sm" data-ca="info"><i class="fa-solid fa-magnifying-glass"></i>상세보기</button></div></div><svg class="aim" id="aim"></svg></div>`;
    bindTop(); bindCombat();
    // 적 자리의 높이가 바뀌면(내 상태 줄이 늘어나는 등) 적 그림 크기를 다시 맞춥니다.
    if (foeRO) foeRO.disconnect(); if (window.ResizeObserver) { foeRO = new ResizeObserver(queueFit); foeRO.observe($('#foes')); }
    updCombat();
  }
  function hpBar(ent) {
    const pct = Math.max(0, ent.hp / ent.maxHp * 100);
    return `<div class="bar ${ent.st.burn ? 'burn' : ''}"><i class="lag" style="width:${pct}%"></i><i style="width:${pct}%"></i><span>${ent.hp} / ${ent.maxHp}</span></div>${ent.block ? `<div class="blk">${ent.block}</div>` : ''}`;
  }
  function stHTML(st) {
    const ks = Object.keys(st).filter(k => st[k]).sort((a, b) => { const ia = D.KEYS_ORDER.indexOf(a), ib = D.KEYS_ORDER.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    return ks.map(k => { const d = D.ST[k] || { n: k, i: 'fa-circle', c: '#ccc' }; const v = st[k]; return `<span class="stt" data-st="${k}" style="color:${d.c}"><i class="fa-solid ${d.i}"></i>${d.pw && v === 1 && k === 'pw_eternal' ? '' : v}</span>`; }).join('');
  }
  function intentHTML(e) {
    const o = E.intentInfo(e); if (!o) return '';
    let h = '';
    if (o.kinds.includes('frozen')) return `<span class="d"><i class="fa-solid fa-snowflake"></i> 빙결</span>`;
    if (o.dmg !== undefined) h += `<span class="a"><i class="fa-solid ${o.dmg * o.hits >= 20 ? 'fa-burst' : 'fa-hand-back-fist'}"></i> ${o.dmg}${o.hits > 1 ? '×' + o.hits : ''}</span>`;
    if (o.kinds.includes('def')) h += `<span class="d"><i class="fa-solid fa-shield"></i></span>`;
    if (o.kinds.includes('buff')) h += `<span class="b"><i class="fa-solid fa-arrow-up"></i></span>`;
    if (o.kinds.includes('debuff')) h += `<span class="x"><i class="fa-solid fa-skull"></i></span>`;
    return h;
  }
  function intentText(e) {
    const m = D.EN[e.id].moves[e.intent]; if (!m) return ''; const o = E.intentInfo(e); const p = [];
    if (o.dmg !== undefined) p.push(`공격 ${o.dmg}${o.hits > 1 ? ' × ' + o.hits : ''}`);
    if (m.block) p.push(`방어도 ${m.block}`);
    if (m.buff) p.push('강화: ' + Object.entries(m.buff).map(([s, v]) => D.ST[s].n + ' ' + v).join(', '));
    if (m.debuff) p.push('약화 효과: ' + Object.entries(m.debuff).map(([s, v]) => D.ST[s].n + ' ' + v).join(', '));
    if (m.add) p.push(`'${D.CARDS[m.add[0]].name}' ${m.add[1]}장을 덱에 넣음`);
    if (m.heal) p.push(`체력 ${m.heal} 회복`);
    if (m.fn) p.push(fnText(m.fn) || '특수 행동');
    return `<b>${esc(m.n)}</b> · ${p.join(' · ')}`;
  }
  function updCombat() {
    lowHp();
    const c = E.c; if (!c || S.scr !== 'combat') return;
    const foes = $('#foes'); if (!foes) return;
    const live = c.enemies.filter(e => !vDead(e) || $(`.foe[data-uid="${e.uid}"]`));
    // 칸 너비는 화면에 보이는 적 수(쓰러지는 연출 중인 적 포함)로 정합니다. 쓰러진 적이 사라진 뒤에 남은 적 수에 맞춰 다시 넓힙니다.
    const setFw = () => { const n = Math.max($$('.foe', foes).length, c.enemies.filter(e => !vDead(e)).length); const fw = n <= 1 ? '72%' : n === 2 ? '48%' : n === 3 ? '31%' : n === 4 ? '32%' : '31%'; if (foes.dataset.fw !== fw) { foes.dataset.fw = fw; foes.style.setProperty('--fw', fw); requestAnimationFrame(fitFoes); } };
    setFw();
    for (const e of live) {
      let el = $(`.foe[data-uid="${e.uid}"]`, foes);
      if (!el) {
        if (vDead(e)) continue;
        el = document.createElement('div'); el.className = 'foe' + (e.elite ? ' elite' : '') + (e.boss ? ' boss' : ''); el.dataset.uid = e.uid;
        el.innerHTML = `<div class="intent"></div><div class="sp">${ART.enemy(D.EN[e.id].art)}</div><div class="hpw"></div><div class="sts"></div><div class="fname">${esc(e.name)}</div>`;
        foes.appendChild(el);
      }
      if (vDead(e)) { if (!el.classList.contains('dead')) { el.classList.add('dead'); setTimeout(() => { el.remove(); if (E.c === c && S.scr === 'combat') setFw(); queueFit(); }, 800); } continue; }
      el.classList.toggle('frz', !!e.st.frozen);
      const it = $('.intent', el); if (!HOLD_INTENT || !it.innerHTML) it.innerHTML = intentHTML(e);
      $('.hpw', el).innerHTML = hpBar(vw(e));
      $('.sts', el).innerHTML = stHTML(e.st);
      const needT = (S.sel && E.needsTarget(selCard())) || S.potSel !== null;
      el.classList.toggle('pickable', !!needT);
    }
    setFw();
    const P = c.p;
    $('#meHp').innerHTML = hpBar(vw(P)); $('#meSt').innerHTML = stHTML(P.st);
    const orb = $('#orb'); orb.textContent = c.energy + '/' + E.maxEnergy(); orb.classList.toggle('zero', c.energy === 0);
    $('#pDraw').textContent = c.draw.length; $('#pDisc').textContent = c.discard.length; $('#pExh').textContent = c.exhaust.length; $('#pExhB').style.display = c.exhaust.length ? '' : 'none';
    const et = $('#endt'); et.disabled = S.busy || !!c.over;
    renderHand(); updTop(); queueFit();
  }
  const selCard = () => E.c && E.c.hand.find(k => k.uid === S.sel);
  function renderHand() {
    const c = E.c, hand = $('#hand'); if (!hand) return;
    const have = new Map($$('.card', hand).map(el => [el.dataset.uid, el]));
    let idx = 0;
    for (const k of c.hand) {
      const no = !E.canPlay(k) || S.busy;
      const sig = [k.id, k.up, E.cost(k), no, c.p.st.str || 0, c.p.st.weak || 0, c.p.st.dex || 0, c.p.st.frail || 0, k.bonus || 0, S.hoverTgt ? S.hoverTgt.uid : ''].join('|');
      let el = have.get(k.uid);
      if (el) { have.delete(k.uid); if (el.dataset.sig !== sig) { const tmp = document.createElement('div'); tmp.innerHTML = cardHTML(k, { no, inHand: 1 }); const n2 = tmp.firstChild; n2.style.cssText = el.style.cssText; n2.className = n2.className + (el.classList.contains('sel') ? ' sel' : ''); el.replaceWith(n2); el = n2; } }
      else { const tmp = document.createElement('div'); tmp.innerHTML = cardHTML(k, { no, inHand: 1, cls: 'inn' }); el = tmp.firstChild; el.style.animationDelay = (idx * 55) + 'ms'; const e2 = el; e2.addEventListener('animationend', ev => { if (ev.target === e2 && /dealin/.test(ev.animationName)) { e2.classList.toggle('inn', false); e2.style.animationDelay = ''; } }); hand.appendChild(el); }
      el.dataset.sig = sig; idx++;
    }
    for (const el of have.values()) el.remove();
    // 순서 맞추기
    // 순서가 달라졌을 때만 옮깁니다 (옮기면 카드 애니메이션이 처음부터 다시 돌아 깜빡여 보임)
    const want = c.hand.map(k => k.uid).join(','), cur = $$('.card', hand).map(e => e.dataset.uid).join(',');
    if (want !== cur) for (const k of c.hand) { const el = $(`.card[data-uid="${k.uid}"]`, hand); if (el) hand.appendChild(el); }
    layoutHand();
  }
  // 손패: 겹치지 않게 한 줄 최대 5장, 6장 이상이면 두 줄. 고른 카드는 손패 위로 크게 띄웁니다.
  const HCOLS = 5, HGAP = 4, HASP = 1.6;
  function fitText(el) {
    // 설명·이름이 카드 안에 다 들어가도록 글자 크기를 줄입니다.
    const ds = el.querySelector('.ds'), sp = ds && ds.firstElementChild;
    if (ds && sp) { ds.style.fontSize = ''; let fs = parseFloat(getComputedStyle(ds).fontSize), g = 0; while (sp.offsetHeight > ds.clientHeight - 2 && fs > 7 && g++ < 12) { fs -= .5; ds.style.fontSize = fs + 'px'; } }
    fitName(el);
  }
  // 카드 이름이 이름 띠 안에 다 보이도록: 한 줄로 글자를 줄여 보고, 그래도 넘치면 두 줄로 나눕니다. (손패·보상·덱·상점 어디서나)
  // 폭은 소수점까지 재서, 0.몇 픽셀 차이로 "불씨 던…"처럼 잘리던 일을 막습니다.
  function fitName(el) {
    const nm = el.querySelector('.nm'); if (!nm || !nm.offsetWidth) return;
    nm.classList.remove('two'); el.classList.remove('nm2'); nm.style.fontSize = ''; nm.style.letterSpacing = '';
    let fs = parseFloat(getComputedStyle(nm).fontSize), g = 0;
    const pad = () => { const c2 = getComputedStyle(nm); return (parseFloat(c2.paddingLeft) || 0) + (parseFloat(c2.paddingRight) || 0); };
    const textW = () => { const r = document.createRange(); r.selectNodeContents(nm); const w = r.getBoundingClientRect().width; const sc = nm.getBoundingClientRect().width / nm.offsetWidth; return sc > 0 ? w / sc : w; };
    const fits = () => textW() <= nm.clientWidth - pad() - 1;
    const min1 = Math.max(7.5, fs * .74);
    while (!fits() && fs > min1 && g++ < 24) { fs -= .5; nm.style.fontSize = fs + 'px'; }
    if (!fits()) {
      nm.classList.add('two'); el.classList.add('nm2'); // 이름 띠를 조금 키우고 두 줄로
      const bh = nm.parentNode.clientHeight || 16; fs = Math.min(fs, bh / 2.5); nm.style.fontSize = fs + 'px'; g = 0;
      const fits2 = () => nm.offsetHeight <= bh + .5 && nm.scrollWidth <= nm.clientWidth + 1;
      while (!fits2() && fs > 5.5 && g++ < 16) { fs -= .5; nm.style.fontSize = fs + 'px'; }
    }
  }
  // 적 자리가 모자라면(손패가 두 줄이 되거나, 내 상태·적 상태 줄이 늘어나면) 적 그림만 줄입니다.
  // 다음 행동·체력바·상태 아이콘·이름은 제 크기로 두어, 줄어들거나 내 체력바 뒤로 밀려 안 보이는 일이 없게 합니다.
  // 적이 하나뿐인데 그림을 많이 줄여야 하면(보스전에서 손패가 두 줄일 때 등) 그림을 왼쪽, 정보를 오른쪽에 두는 가로 배치(.foes.side)로 바꿉니다.
  // 그래도 넘칠 때에만 적 칸 전체를 조금 줄입니다.
  window.__fitFoes = () => fitFoes();
  const SPMIN = .3, SIDE_AT = .62; let fitQ = 0, foeRO = null;
  function queueFit() { if (fitQ) return; fitQ = requestAnimationFrame(() => { fitQ = 0; fitFoes(); }); }
  function fitFoes() {
    const f = $('#foes'); if (!f) return; const kids = $$('.foe:not(.dead)', f); if (!kids.length) return;
    const cs = getComputedStyle(f), px = v => parseFloat(v) || 0;
    const have = f.clientHeight - px(cs.paddingTop) - px(cs.paddingBottom), W = f.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight);
    if (have < 20) return;
    const need = () => { let t = 1e9, b = -1e9; for (const k of kids) { t = Math.min(t, k.offsetTop); b = Math.max(b, k.offsetTop + k.offsetHeight); } return b - t; };
    const set = (side, z, zm) => { f.classList.toggle('side', side); f.style.setProperty('--spz', z.toFixed(2)); for (const k of kids) k.style.zoom = zm > .995 ? '' : zm.toFixed(3); };
    let side = false, z = 1, zm = 1; set(false, 1, 1); const n1 = need();
    if (n1 > have + 1) {
      set(false, .5, 1); const slope = (n1 - need()) / .5; // 그림 크기에 따라 높이가 줄어드는 정도
      const zr = slope > 1 ? 1 - (n1 - have) / slope : 0;
      if (kids.length === 1 && zr < SIDE_AT) {
        side = true; f.style.setProperty('--sph', Math.max(48, Math.min(Math.floor(have), Math.round(W * .44))) + 'px');
        set(true, 1, 1); const n2 = need(); if (n2 > have + 1) zm = Math.max(.5, have / n2);
      } else {
        z = Math.max(SPMIN, Math.min(1, Math.floor(zr * 100) / 100));
        set(false, z, 1); let n2 = need();
        if (n2 > have + 1 && z > SPMIN) { z = Math.max(SPMIN, z - .03); set(false, z, 1); n2 = need(); }
        if (n2 > have + 1) zm = Math.max(.45, have / n2);
      }
    }
    set(side, z, zm);
  }
  function layoutHand() {
    const hand = $('#hand'), hz = $('#handz'); if (!hand || !E.c) return;
    const els = $$('.card', hand); const n = els.length;
    const W = hand.clientWidth || app.clientWidth;
    const cw = Math.min(118, Math.floor((W - 8 - HGAP * (HCOLS - 1)) / HCOLS)), ch = Math.round(cw * HASP);
    const rows = Math.max(1, Math.ceil(n / HCOLS));
    const hh = rows * ch + (rows - 1) * HGAP;
    if (hand.dataset.cw !== String(cw)) { hand.style.setProperty('--cw', cw + 'px'); hand.dataset.cw = cw; els.forEach(el => { el.dataset.fit = ''; }); }
    hand.style.height = hh + 'px'; if (hz) hz.style.setProperty('--hh', hh + 'px');
    els.forEach((el, i) => {
      if (el.dataset.fit !== el.dataset.sig) { fitText(el); el.dataset.fit = el.dataset.sig || '1'; }
      if (el.classList.contains('drag')) return;
      const r = Math.floor(i / HCOLS), inRow = Math.min(HCOLS, n - r * HCOLS), j = i - r * HCOLS;
      const rowW = inRow * cw + (inRow - 1) * HGAP;
      let x = -rowW / 2 + j * (cw + HGAP), y = -(rows - 1 - r) * (ch + HGAP);
      const sel = el.dataset.uid === S.sel;
      let sc = 1;
      // 고른 카드는 제자리에서 살짝만 올립니다 (적·내 체력바를 가리지 않게). 자세한 내용은 '상세보기'로.
      if (sel && !el.classList.contains('drag')) { sc = 1.04; y -= 3; }
      el.style.transform = `translate(${x}px,${y}px) scale(${sc})`;
      el.style.zIndex = sel ? 30 : 10 + i;
      el.classList.toggle('sel', sel);
    });
    if (hz && hz.dataset.hh !== String(hh)) { hz.dataset.hh = hh; requestAnimationFrame(() => requestAnimationFrame(fitFoes)); }
    placeActs();
  }
  // 고른 카드 옆에 '사용'·'상세보기' 버튼
  function placeActs() {
    const ca = $('#cact'), hz = $('#handz'); if (!ca) return;
    const k = selCard(); const el = k && $(`#hand .card[data-uid="${k.uid}"]`);
    const show = !!(k && el && !el.classList.contains('drag') && !S.busy && !(E.c && E.c.over));
    ca.classList.toggle('on', show); if (hz) hz.classList.toggle('selon', show); if (!show) return;
    const u = $('[data-ca=use]', ca); const ok = E.canPlay(k); u.classList.toggle('no', !ok);
    const tg = E.needsTarget(k) && E.alive().length > 1;
    u.innerHTML = `<i class="fa-solid ${tg ? 'fa-crosshairs' : 'fa-play'}"></i>${tg ? '대상 선택' : '사용'}`;
  }
  function useSel() {
    const k = selCard(); if (!k) return;
    if (!E.canPlay(k)) { toast(D.CARDS[k.id].unp ? '사용할 수 없는 카드입니다' : '에너지가 부족합니다'); return; }
    if (!E.needsTarget(k) || E.alive().length === 1) return playCard(k, E.alive()[0]);
    toast('공격할 적을 누르세요');
    $$('.foe:not(.dead)').forEach(f => { f.classList.toggle('hint', false); void f.offsetWidth; f.classList.add('hint'); });
  }
  function cardInfo(k) {
    const def = D.CARDS[k.id];
    const m = modal(`<div class="cinfo">${cardHTML(k, { cls: 'big', inHand: 1 })}<div class="cimeta">${TYPE_N[def.type] ? `<span class="tyc ${def.type}">${tyIcon(def.type)}${TYPE_N[def.type]}</span>` : ''}${tierTag(def)}${def.cost >= 0 || Array.isArray(def.cost) ? `<span class="cty">비용 ${E.val(def.cost, k.up)}</span>` : ''}</div><div class="kw">${kwList(def, k.up, 1) ||'<p class="hint">따로 설명할 용어가 없습니다.</p>'}</div><button class="btn ghost" data-a="x">닫기</button></div>`);
    m.onclick = e => { if (e.target.closest('[data-a]') || !e.target.closest('.cinfo')) { sfx('click'); closeOv(); } };
  }
  function banner(t, en) { const d = document.createElement('div'); d.className = 'turnban serif' + (en ? ' en' : ''); d.textContent = t; scr.appendChild(d); setTimeout(() => d.remove(), 1100); }
  function bindCombat() {
    const hand = $('#hand'), foes = $('#foes');
    $('#endt').onclick = () => { if (!S.busy) { sfx('click'); endTurn(); } };
    $('.piles').onclick = e => { const b = e.target.closest('[data-pile]'); if (!b) return; const c = E.c; const t = b.dataset.pile; if (t === 'draw') showPile(c.draw, '뽑을 카드 (순서 비공개)'); if (t === 'disc') showPile(c.discard, '버린 카드'); if (t === 'exh') showPile(c.exhaust, '소멸한 카드'); };
    foes.onclick = e => {
      const f = e.target.closest('.foe'); if (!f) { deselect(); return; }
      const en = E.c.enemies.find(x => x.uid === f.dataset.uid); if (!en || en.dead) return;
      if (S.potSel !== null && !S.busy) { const i = S.potSel; S.potSel = null; E.usePotion(i, en); sfx('potion'); refreshTop(); bindTop(); save(); updCombat(); afterAction(); return; }
      const k = selCard();
      if (k && E.needsTarget(k)) { playCard(k, en); return; }
      if (k) { playCard(k, null); return; }
      foeTip(f, en);
    };
    $('#me').onclick = e => { const k = selCard(); if (k && !E.needsTarget(k)) return playCard(k, null); const s = e.target.closest('[data-st]'); tip($('#me .pt'), D.CLASSES[E.run.cls].name + ' ' + D.CLASSES[E.run.cls].sub, stDesc(E.c.p.st) || '상태 효과가 없습니다.'); };
    $('#cact').onclick = e => { const b = e.target.closest('[data-ca]'); if (!b || S.busy) return; sfx('click'); const k = selCard(); if (!k) return; if (b.dataset.ca === 'use') useSel(); else cardInfo(k); };
    // 카드 입력 (탭/드래그/길게 누르기)
    let drag = null;
    hand.addEventListener('pointerdown', e => {
      const el = e.target.closest('.card'); if (!el || S.busy) return;
      const k = E.c.hand.find(x => x.uid === el.dataset.uid); if (!k) return;
      actx();
      drag = { el, k, x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId, lp: setTimeout(() => { if (drag && !drag.moved) { drag.long = true; zoomCard(k); } }, 480) };
    });
    window.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.moved && Math.hypot(dx, dy) > 10) {
        if (drag.long) return;
        clearTimeout(drag.lp);
        if (!E.canPlay(drag.k)) { const kk = drag.k; drag = null; toast(D.CARDS[kk.id].unp ? '사용할 수 없는 카드입니다' : '에너지가 부족합니다'); return; }
        drag.moved = true; S.sel = drag.k.uid; drag.el.classList.add('drag'); layoutHand(); updCombat();
      }
      if (!drag.moved) return;
      const hr = $('#hand').getBoundingClientRect();
      const needT = E.needsTarget(drag.k) && E.alive().length > 1;
      const above = e.clientY < hr.top - 10;
      if (needT && above) {
        // 카드 고정 + 조준선
        drag.el.style.transform = `translate(${-drag.el.offsetWidth / 2}px,${-$("#hand").offsetHeight - 24}px) scale(1.15)`;
        const ar = app.getBoundingClientRect(); const cr = drag.el.getBoundingClientRect();
        const sx = cr.left + cr.width / 2 - ar.left, sy = cr.top - ar.top, tx = e.clientX - ar.left, ty = e.clientY - ar.top;
        $('#aim').innerHTML = `<defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffe27a"/></marker></defs><path d="M${sx} ${sy} Q${sx} ${(sy + ty) / 2 - 40} ${tx} ${ty}" stroke="#ffe27a" stroke-width="5" fill="none" stroke-dasharray="2 9" stroke-linecap="round" marker-end="url(#ah)"/>`;
        const f = foeAt(e.clientX, e.clientY); $$('.foe').forEach(x => x.classList.toggle('tgt', x === f));
        const en = f && E.c.enemies.find(x => x.uid === f.dataset.uid); if ((en || null) !== (S.hoverTgt || null)) { S.hoverTgt = en || null; }
      } else {
        $('#aim').innerHTML = ''; $$('.foe').forEach(x => x.classList.remove('tgt'));
        const x = e.clientX - hr.left - hr.width / 2 - drag.el.offsetWidth / 2, y = e.clientY - hr.bottom + drag.el.offsetHeight * .6;
        drag.el.style.transform = `translate(${x}px,${y}px) scale(1.1)`;
      }
    });
    const up = e => {
      if (!drag || e.pointerId !== drag.id) return;
      clearTimeout(drag.lp); const d = drag; drag = null;
      $('#aim').innerHTML = ''; $$('.foe').forEach(x => x.classList.remove('tgt')); S.hoverTgt = null;
      if (d.long) { closeOv(); return; }
      if (!d.moved) { // 탭
        sfx('click');
        if (S.sel === d.k.uid) { if (!E.canPlay(d.k)) { toast(D.CARDS[d.k.id].unp ? '사용할 수 없는 카드입니다' : '에너지가 부족합니다'); return; } if (!E.needsTarget(d.k) || E.alive().length === 1) return playCard(d.k, E.alive()[0]); toast('대상을 고르세요'); return; }
        S.sel = d.k.uid; S.potSel = null; updCombat(); return;
      }
      d.el.classList.remove('drag');
      const hr = $('#hand').getBoundingClientRect();
      if (e.clientY < hr.top - 10) {
        if (E.needsTarget(d.k)) { const f = foeAt(e.clientX, e.clientY); const en = f ? E.c.enemies.find(x => x.uid === f.dataset.uid) : (E.alive().length === 1 ? E.alive()[0] : null); if (en) return playCard(d.k, en); }
        else return playCard(d.k, null);
      }
      S.sel = null; layoutHand(); updCombat();
    };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    scr.addEventListener('click', e => { if (!e.target.closest('.card,.foe,#me,.top,.piles,#endt,.orb,.cact') && (S.sel || S.potSel !== null)) deselect(); });
  }
  function foeAt(x, y) { const el = document.elementFromPoint(x, y); const f = el && el.closest('.foe'); if (f && !f.classList.contains('dead')) return f; let best = null, bd = 1e9; for (const f2 of $$('.foe:not(.dead)')) { const r = f2.getBoundingClientRect(); if (y > r.bottom + 30) continue; const d = Math.abs(x - (r.left + r.width / 2)); if (x >= r.left && x <= r.right && d < bd) { bd = d; best = f2; } } return best; }
  function deselect() { if (S.sel || S.potSel !== null) { S.sel = null; S.potSel = null; updCombat(); } }
  function foeTip(f, en) {
    const m = D.EN[en.id].moves[en.intent] || {};
    const ex = explain(intentText(en), { ids: m.add ? [m.add[0]] : [], foes: summonsIn(m.fn), sts: Object.keys(Object.assign({}, m.buff, m.debuff)) });
    const sd = stDesc(en.st);
    tip(f, en.name, `<div>${intentText(en)}</div>${ex}${sd ? `<div class="xsep">현재 상태</div>${sd}` : ''}`, { foe: 1 });
  }
  function stDesc(st) {
    const h = Object.keys(st).filter(k => st[k]).map(k => { const d = D.ST[k]; if (!d) return ''; const kw = D.KW[d.n]; const txt = d.d ? d.d(st[k]) : kw || ''; return `<div style="margin-top:4px"><b style="color:${d.c}"><i class="fa-solid ${d.i}"></i> ${d.n} ${d.pw ? '' : st[k]}</b> ${txt}</div>`; }).join('');
    const tr = tyRows(h); // 상태 설명이 카드 유형을 가리키면(예: 분노) 그 유형이 무엇인지 덧붙임
    return tyMark(h) + (tr ? `<div class="kwx">${tr}</div>` : '');
  }
  function zoomCard(k) {
    const def = D.CARDS[k.id];
    const m = modal(`${cardHTML(k, { cls: 'big', inHand: 1 })}<div class="kw">${kwList(def, k.up, 1)}</div><p class="hint">손을 떼면 닫힙니다</p>`);
    m.style.pointerEvents = 'none';
  }
  function playCard(k, target) {
    const c = E.c; if (!c || S.busy || c.over) return;
    if (!E.canPlay(k)) { toast(D.CARDS[k.id].unp ? '사용할 수 없는 카드입니다' : '에너지가 부족합니다'); S.sel = null; updCombat(); return; }
    const el = $(`#hand .card[data-uid="${k.uid}"]`);
    if (el) { // 날아가는 카드
      const p = relPos(el); const fly = el.cloneNode(true); fly.classList.remove('sel', 'drag', 'inn'); fly.classList.add('flycard'); fly.style.left = (p.x - p.w / 2) + 'px'; fly.style.top = (p.y - p.h / 2) + 'px'; fly.style.transform = 'none'; app.appendChild(fly);
      let tx = PW / 2 - p.x, ty = PH * .35 - p.y;
      if (target) { const fe = $(`.foe[data-uid="${target.uid}"]`); if (fe) { const q = relPos(fe); tx = q.x - p.x; ty = q.y - p.y; } }
      requestAnimationFrame(() => { fly.style.transform = `translate(${tx}px,${ty}px) scale(.55) rotate(${(Math.random() - .5) * 30}deg)`; fly.style.opacity = '0'; });
      setTimeout(() => fly.remove(), 360);
      el.remove();
    }
    const def = D.CARDS[k.id];
    if (typeof CARDFX !== 'undefined') {
      const me = $('#me .pt'), from = me ? relPos(me) : { x: PW / 2, y: PH * .7 };
      let to = null; if (target) { const fe = $(`.foe[data-uid="${target.uid}"] .sp .spr`) || $(`.foe[data-uid="${target.uid}"] .sp`); if (fe) { to = relPos(fe); to.y += to.h * .14; } } else if (def.type === 'atk') { const fs = $('#foes'); if (fs) to = relPos(fs); }
      S.curEl = def.type === 'atk' || (def.fx || []).some(o => o && o.op === 'dmg') ? CARDFX.elem(def) : null;
      try { CARDFX.cast(def, FXA, from, to); } catch (e) { sfx('card'); }
    } else sfx(def.type === 'atk' ? 'swing' : def.type === 'pow' ? 'buff' : 'card');
    S.sel = null;
    let evs; REC = [];
    try { E.play(k, target); } finally { evs = REC; REC = null; S.curEl = null; }
    const beats = beatsOf(evs);
    save();
    if (beats.length < 2) { for (const ev of evs) if (ev.t !== 'beat') fxPlay(ev); updCombat(); afterAction(); return; }
    // 여러 번 때리는 카드: 한 대씩 차례로. 다 맞을 때까지 다음 카드·턴 종료는 잠깐 기다립니다.
    stagePlay(beats, c).then(ok => { if (ok) { updCombat(); afterAction(); } });
  }
  function afterAction() { const c = E.c; if (c && c.over) finishCombat(); }
  async function endTurn() {
    const c = E.c; if (!c || c.over || S.busy) return;
    S.busy = true; S.sel = null; S.potSel = null;
    // 적의 차례 도중에 타이틀로 나가거나 다른 전투가 시작되면(E.c가 바뀜) 여기서 멈춥니다.
    const gone = () => E.c !== c || S.scr !== 'combat';
    E.endTurn(); updCombat();
    if (c.over) return finishCombat();
    await wait(250); if (gone()) return; banner('적의 차례', true); await wait(650);
    for (const e of c.enemies.slice()) {
      if (gone()) return;
      if (c.over) break;
      if (e.dead) continue;
      const ok = E.enemyTurnStart(e); updCombat(); if (!ok) { await wait(300); continue; }
      const el = $(`.foe[data-uid="${e.uid}"]`); const m = D.EN[e.id].moves[e.intent];
      if (el && m && m.atk) { el.classList.remove('lunge'); void el.offsetWidth; el.classList.add('lunge'); sfx('eatk', { big: !!(D.EN[e.id].boss || D.EN[e.id].elite) }); await wait(180); if (gone()) return; }
      let evs; REC = [];
      try { E.enemyAct(e); } finally { evs = REC; REC = null; }
      const beats = beatsOf(evs);
      if (beats.length < 2) { for (const ev of evs) if (ev.t !== 'beat') fxPlay(ev); updCombat(); }
      else {
        // 여러 번 때리는 공격: 한 대마다 다시 달려들어 때립니다
        HOLD_INTENT = true;
        const big = !!(D.EN[e.id].boss || D.EN[e.id].elite);
        const ok = await stagePlay(beats, c, { preMs: 180, pre: async () => { const el2 = $(`.foe[data-uid="${e.uid}"]`); if (el2) { el2.classList.remove('lunge'); void el2.offsetWidth; el2.classList.add('lunge'); } sfx('eatk', { big }); await wait(180); } });
        HOLD_INTENT = false; if (!ok) return; updCombat();
      }
      await wait(m && m.atk ? 480 : 380);
      if (el) el.classList.remove('lunge');
    }
    if (gone()) return;
    if (c.over) { S.busy = false; return finishCombat(); }
    E.startTurn(); S.busy = false;
    if (c.over) return finishCombat();
    banner('나의 차례'); sfx('turn'); updCombat(); save();
  }
  let finishing = false;
  async function finishCombat() {
    if (finishing) return; finishing = true;
    const c = E.c; S.busy = true; updCombat();
    await wait(900);
    finishing = false; S.busy = false;
    if (E.c !== c) return; // 그사이 타이틀로 나갔음
    if (c.over === 'lose') { sfx('lose'); return endRun(); }
    // 마지막 막의 보스를 잡으면 쓸 곳 없는 카드 보상·보스 유물 고르기를 건너뛰고 바로 승리 화면으로 (금화는 점수에 들어가므로 자동으로 받음)
    if (c.kind === 'boss' && E.run.act >= D.ACTS.length - 1) { const rw0 = E.makeRewards(); E.c = null; E.run.gold += rw0.gold; E.nextAct(); return endRun(); }
    sfx('win'); SND.music('win'); setTimeout(() => sfx('reward'), 450);
    const kind = c.kind; const rw = E.makeRewards(); E.c = null;
    E.run.rw = { gold: rw.gold, cards: rw.cards, potion: rw.potion, relic: rw.relic, relic2: rw.relic2, kind, ring: !!S.ringItem, taken: {} };
    E.run.rw.cardsOpen = !!rw.cards;
    go('reward');
  }

  /* 엔진 이벤트 → 연출 */
  const HITC = { w: '#ffc46a', s: '#b9a2ff', f: '#9fe3ff', m: '#ffd98f', b: '#ff5a78' };
  const entEl = ent => ent && (ent.isP ? $('#me .pt') : ($(`.foe[data-uid="${ent.uid}"] .sp .spr`) || $(`.foe[data-uid="${ent.uid}"] .sp`)));
  /* 연속 공격을 한 대씩 보여 주기.
     엔진은 카드 한 장·적의 행동 하나를 한꺼번에 계산합니다. 그 사이 나온 연출 이벤트를 모아 두었다가(REC), 타격마다 묶어(beatsOf) 간격을 두고 틀어 줍니다(stagePlay).
     틀어 주는 동안 체력·방어도·쓰러짐은 그 타격까지의 값(VIEW)으로 그립니다. 규칙과 저장은 이미 끝난 상태 그대로입니다. */
  const viewSnap = () => { const c = E.c; if (!c) return null; const o = { p: { hp: c.p.hp, block: c.p.block } }; for (const e of c.enemies) o[e.uid] = { hp: e.hp, block: e.block, dead: !!e.dead }; return o; };
  const vw = ent => { const v = VIEW && VIEW[ent.isP ? 'p' : ent.uid]; if (!v) return ent; const o = Object.create(ent); Object.defineProperty(o, 'hp', { value: v.hp }); Object.defineProperty(o, 'block', { value: v.block }); return o; };
  const vDead = e => { const v = VIEW && VIEW[e.uid]; return v ? v.dead : e.dead; };
  function beatsOf(evs) {
    const beats = [[]]; let seen = new Set();
    const cut = () => { if (beats[beats.length - 1].some(x => x.t === 'hit')) { beats.push([]); seen = new Set(); } };
    for (const ev of evs) {
      if (ev.t === 'beat') { cut(); continue; }
      // 같은 대상을 한 번 더 때리면 다음 타격 (모든 적을 한 번씩 때리는 것은 한 타격)
      if (ev.t === 'hit' && ev.d.kind === 'atk') { const key = ev.d.ent.isP ? 'p' : ev.d.ent.uid; if (seen.has(key)) cut(); seen.add(key); }
      beats[beats.length - 1].push(ev);
    }
    while (beats.length > 1 && !beats[beats.length - 1].some(x => x.t === 'hit')) { const tail = beats.pop(); beats[beats.length - 1].push(...tail); }
    return beats;
  }
  // 타격 사이 간격: 0.5초. 타수가 많으면(5번 이상) 전체가 너무 길어지지 않게 줄입니다.
  const beatGap = n => n <= 4 ? 500 : n <= 6 ? 400 : Math.max(170, Math.round(2400 / n));
  const fxPlay = ev => { const pc = S.curEl; S.curEl = ev.cur; try { fxEvent(ev.t, ev.d, ev); } catch (e) { console.error(e); } finally { S.curEl = pc; } };
  async function stagePlay(beats, c, opt) {
    opt = opt || {}; const gap = beatGap(beats.length) * (window.__gapMul || 1), pre = opt.preMs || 0; // __gapMul·__beatLog 는 점검 장면(#dbg-multi)에서만 씀
    const gone = () => E.c !== c || S.scr !== 'combat';
    const was = S.busy; S.busy = true;
    try {
      for (let i = 0; i < beats.length; i++) {
        if (i) { await wait(Math.max(60, gap - pre)); if (gone()) return false; if (opt.pre) { await opt.pre(i); if (gone()) return false; } }
        if (window.__beatLog) window.__beatLog.push(Math.round(performance.now()));
        for (const ev of beats[i]) fxPlay(ev);
        let lv = null; for (const ev of beats[i]) if (ev.v) lv = ev.v;
        VIEW = i < beats.length - 1 ? (lv || VIEW) : null;
        updCombat();
      }
      return true;
    } finally { VIEW = null; if (E.c === c) S.busy = was; }
  }
  E.on((t, d) => { if (REC) { REC.push({ t, d, cur: S.curEl, v: (t === 'hit' || t === 'die' || t === 'block' || t === 'heal') ? viewSnap() : null }); return; } if (t !== 'beat') fxEvent(t, d); });
  function fxEvent(t, d, ev) {
    if (S.scr !== 'combat') { if (t === 'relic') { } return; }
    const el = entEl(d.ent);
    if (t === 'hit') {
      if (d.kind === 'burn') { floatNum(el, d.v, 'burn'); sfx('burn'); if (el) { const p = relPos(el); burst(p.x, p.y, '#ff9a3c', 14, 3); } }
      else if (d.kind === 'bleed') { floatNum(el, d.v, 'bleed', 20); sfx('bleed'); if (el) { const p = relPos(el); burst(p.x, p.y, '#e8364f', 12, 3); } }
      else {
        const sv = ev && ev.v && ev.v[d.ent.isP ? 'p' : d.ent.uid]; const isP = d.ent.isP, mx = d.ent.maxHp || 50, big = d.v >= 15 || d.v >= mx * .3, broke = d.blocked > 0 && !(sv ? sv.block : d.ent.block);
        if (d.blocked && !d.v) { floatNum(el, '막음', 'blk st'); sfx(broke ? 'shatter' : 'blockhit'); }
        else {
          floatNum(el, big ? d.v + '!' : d.v, 'dv ' + (d.v >= 30 ? 'd4' : d.v >= 15 ? 'd3' : d.v >= 6 ? 'd2' : 'd1') + (big ? ' crit' : '') + (isP ? ' pme' : ''));
          if (d.blocked && !broke) floatNum(el, '방어 -' + d.blocked, 'blk st absb', -38);
          if (isP) sfx('phurt', { v: Math.min(1, d.v / 25) });
          else { if (!S.curEl) sfx(d.v >= 15 ? 'big' : 'hit'); if (d.v > 0) sfx('ehurt', { v: Math.min(1, d.v / 30) }); if (big) sfx('crit'); }
        }
        if (el && d.v > 0 && S.curEl && !isP && typeof CARDFX !== 'undefined') { const p = relPos(el); CARDFX.hit(S.curEl, FXA, p.x, p.y + p.h * .14, d.v, d.v >= 15); impact(p.x, p.y + p.h * .14, d.v, big, null); }
        else if (el && d.v > 0) { const p = relPos(el); const col = isP ? '#ff4d5e' : (HITC[E.run && E.run.cls] || '#ffc46a'); burst(p.x, p.y, col, Math.min(44, 12 + d.v), 6); slash(p.x, p.y, col, d.v >= 15); impact(p.x, p.y, d.v, big, isP ? '#ff3a4a' : null); }
        else if (el && d.blocked) { const p = relPos(el); shieldFx(p.x, p.y); }
        if (el && broke) { const p = relPos(el); shatterFx(p.x, p.y); floatNum(el, '방어 깨짐!', 'blk st brk', -62); if (d.v) sfx('shatter'); }
      }
      if (d.ent.isP && d.v > 0) {
        const me = $('#me'); if (me) { me.classList.toggle('hit', false); void me.offsetWidth; me.classList.add('hit'); }
        const vg = document.createElement('div'); vg.className = 'vign' + (d.v >= 15 ? ' v3' : d.v >= 8 ? ' v2' : ''); scr.appendChild(vg); setTimeout(() => vg.remove(), 900);
        if (d.v >= 6) shake(d.v >= 25 ? 3 : d.v >= 15 ? 2 : 1);
        lowHp();
      } else if (!d.ent.isP && d.v > 0) {
        const f = $(`.foe[data-uid="${d.ent.uid}"]`); const hs = d.v >= 30 ? 130 : d.v >= 15 ? 95 : 55;
        if (f) { f.classList.toggle('hit', false); f.classList.add('hstop'); setTimeout(() => { f.classList.toggle('hstop', false); void f.offsetWidth; f.classList.add('hit'); setTimeout(() => f.classList.toggle('hit', false), 380); }, hs); }
        if (d.v >= 12) shake(d.v >= 40 ? 3 : d.v >= 25 ? 2 : 1);
      } else if (!d.ent.isP && d.blocked) { const f = $(`.foe[data-uid="${d.ent.uid}"]`); if (f) { f.classList.toggle('bhit', false); void f.offsetWidth; f.classList.add('bhit'); setTimeout(() => f.classList.toggle('bhit', false), 300); } }
    } else if (t === 'block') { floatNum(el, '+' + d.v, 'blk'); sfx('block'); if (el) { const p = relPos(el); shieldFx(p.x, p.y); } }
    else if (t === 'heal') { floatNum(el, '+' + d.v, 'heal'); sfx('heal'); if (el) { const p = relPos(el); rise(p.x, p.y, '#7fe08a', 18); } }
    else if (t === 'status') { const s = D.ST[d.s]; if (!s || d.s.startsWith('pw_')) return; floatNum(el, `${s.n} ${d.v > 0 ? '+' : ''}${d.v}`, 'st', -30); sfx(s.debuff || d.v < 0 ? 'debuff' : 'buff'); }
    else if (t === 'turret') { const me = $('#me .pt'); if (me && el) { const a = relPos(me), b = relPos(el); burst(a.x + 30, a.y - 20, '#ffcf7a', 10, 3); ring(b.x, b.y, '#ffcf7a', 60, 10); } sfx('swing'); }
    else if (t === 'freeze') { floatNum(el, '빙결!', 'blk st', -50); sfx('block'); if (el) { const p = relPos(el); ring(p.x, p.y, '#bfeaff', 160, 26); burst(p.x, p.y, '#e8f8ff', 30, 5); } }
    else if (t === 'thaw') { floatNum(el, '녹음', 'st', -40); }
    else if (t === 'doomed') { floatNum(el, '파멸!', 'st', -50); sfx('big'); if (el) { const p = relPos(el); ring(p.x, p.y, '#c070ff', 200, 30); burst(p.x, p.y, '#c070ff', 50, 7); } }
    else if (t === 'veil') { floatNum(el, '회피!', 'blk st'); sfx('block'); }
    else if (t === 'ward') { floatNum(el, '결계!', 'blk st'); }
    else if (t === 'die') {
      const boss = !!(D.EN[d.ent.id] && D.EN[d.ent.id].boss);
      if (el) { const p = relPos(el); const k = boss ? 2 : 1;
        fxs.push({ k: 'fl', x: p.x, y: p.y, t: 0, d: 16, r: 160 * k, col: '#fff4d0' });
        burst(p.x, p.y, '#ffcf5b', 50 * k, 7 * k); ring(p.x, p.y, '#ffcf5b', 180 * k, 30); ring(p.x, p.y, '#ffffff', 110 * k, 18); rise(p.x, p.y, '#c9a6ff', 24 * k);
        for (let i = 0; i < 14 * k; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 5 * k; parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, l: 1, d: .012 + Math.random() * .01, r: 2.5 + Math.random() * 3, c: ['#3a2a3a', '#5a4050', '#2a1a20'][i % 3], g: .22, spk: false }); }
        if (boss) { shake(3); setTimeout(() => { ring(p.x, p.y, '#ff9a4a', 320, 40); burst(p.x, p.y, '#ffffff', 60, 9); shake(2); }, 260); }
        const f = $(`.foe[data-uid="${d.ent.uid}"]`); if (f) f.classList.add('dying');
      }
      sfx(boss ? 'bossdie' : 'edie'); if (!boss) sfx('die');
    }
    else if (t === 'revive') { toast('불사조 깃털이 당신을 일으켰습니다!'); }
    else if (t === 'summon') { setTimeout(updCombat, 10); }
    else if (t === 'shuffle') { toast('버린 카드를 섞었습니다'); sfx('shuffle'); }
    else if (t === 'draw') sfx('draw');
    else if (t === 'energy') sfx('energy');
  }

  /* ───────── 보상 ───────── */
  SCREENS.reward = () => {
    const r = E.run, rw = r.rw; setUi({ scr: 'reward' });
    const tk = rw.taken;
    const items = [];
    if (rw.gold) items.push(`<button class="rwi ${tk.gold ? 'taken' : ''}" data-r="gold"><i class="fa-solid fa-coins" style="color:var(--gold2)"></i><div>금화 ${rw.gold}</div></button>`);
    if (rw.potion) { const p = D.POTIONS[rw.potion]; items.push(`<button class="rwi ${tk.potion ? 'taken' : ''}" data-r="potion"><i class="fa-solid ${p.i}" style="color:${p.c}"></i><div>${p.n}<small>${p.d}</small>${potEx(p)}</div></button>`); }
    for (const key of ['relic', 'relic2']) if (rw[key]) { const d = D.RELICS[rw[key]]; items.push(`<button class="rwi ${tk[key] ? 'taken' : ''}" data-r="${key}"><i class="fa-solid ${d.i}" style="color:var(--gold2)"></i><div>${d.name}<small>${tyMark(d.d)}</small>${relEx(d)}</div></button>`); }
    if (rw.cards) items.push(`<button class="rwi ${tk.cards ? 'taken' : ''}" data-r="cards"><i class="fa-solid fa-clone" style="color:#c6b8ff"></i><div>카드를 덱에 추가<small>${rw.cards.length}장 중 1장 선택</small></div></button>`);
    scr.innerHTML = topBar() + `<div class="scn"><div class="big"><i class="fa-solid fa-trophy"></i></div><h2 class="serif">${rw.kind === 'boss' ? '보스 처치!' : rw.kind === 'elite' ? '정예 처치!' : '승리!'}</h2><div class="rw">${items.join('')}</div><button class="btn pri" data-r="next">계속 <i class="fa-solid fa-arrow-right"></i></button></div>`;
    bindTop();
    scr.onclick = e => {
      const b = e.target.closest('[data-r]'); if (!b) return; const k = b.dataset.r;
      if (k === 'gold') { r.gold += rw.gold; tk.gold = 1; sfx('coin'); }
      if (k === 'potion') { const i = r.potions.indexOf(null); if (i < 0) { toast('물약 칸이 가득 찼습니다. 하나를 버려 주세요.'); return; } r.potions[i] = rw.potion; tk.potion = 1; sfx('buff'); }
      if (k === 'relic' || k === 'relic2') { E.addRelic(r, rw[k]); tk[k] = 1; sfx('relic'); if (!E.upLog.length) toast(D.RELICS[rw[k]].name + ' 획득'); }
      if (k === 'cards') return cardPick(rw.cards.map(x => ({ id: x.id, up: x.up })), '카드 1장을 고르세요', sel => { if (sel) { E.addToDeck(r, sel.id, sel.up); tk.cards = 1; sfx('get' + (D.CARDS[sel.id].tier || 1)); toast(D.CARDS[sel.id].name + ' 추가'); } save(); go('reward'); }, true);
      if (k === 'next') {
        const left = (!tk.gold && rw.gold) || (rw.relic && !tk.relic);
        if (left && !b.dataset.ok) { b.dataset.ok = 1; b.innerHTML = '보상을 두고 갈까요? 한 번 더 누르세요'; return; }
        return afterReward();
      }
      save(); go('reward');
    };
  };
  function afterReward() {
    const r = E.run, rw = r.rw; r.rw = null;
    if (rw.ring) { save(); return go('ring'); }
    if (rw.kind === 'boss') { if (r.act >= D.ACTS.length - 1) { E.nextAct(); return endRun(); } return go('bossrelic'); }
    save(); go('map');
  }
  // 고른 카드 표시: 등급 테두리 색과 겹치지 않게 흰 고리 + "선택" 표 + 나머지 카드 어둡게 (css .pick / .pkm / .haspick)
  function markPick(root, c) {
    $$('.cgrid .card', root).forEach(x => { const on = x === c; x.classList.toggle('pick', on); const b = $('.pkm', x); if (on && !b) x.insertAdjacentHTML('beforeend', '<div class="pkm"><i class="fa-solid fa-check"></i>선택</div>'); if (!on && b) b.hidden = true; if (on && b) b.hidden = false; });
    const g = c.closest('.cgrid'); if (g) g.classList.add('haspick');
  }
  function cardPick(list, title, cb, canSkip) {
    const m = modal(`<h2 class="serif">${esc(title)}</h2><p class="sub">카드를 누르면 고릅니다. 길게 보려면 아래 설명을 확인하세요.</p><div class="cgrid">${list.map((k, i) => cardHTML(k, { i })).join('')}</div><div class="kw" id="pkw"></div><div class="row">${canSkip ? '<button class="btn ghost" data-a="skip">건너뛰기</button>' : ''}<button class="btn pri" data-a="ok" disabled>선택</button></div>`);
    let sel = -1;
    m.onclick = e => {
      const c = e.target.closest('.cgrid .card'); if (c) { sel = +c.dataset.i; markPick(m, c); $('[data-a=ok]', m).disabled = false; $('#pkw').innerHTML = kwList(D.CARDS[list[sel].id], list[sel].up); sfx('click'); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      closeOv(); if (a.dataset.a === 'skip') cb(null); else cb(list[sel]);
    };
  }
  // 덱에서 카드 고르기 (강화/제거/복제/변환)
  function deckPick(mode, cb, cancelable) {
    const r = E.run; const T = { upgrade: '강화할 카드', remove: '제거할 카드', dup: '복제할 카드', transform: '변환할 카드' };
    let list = r.deck.slice();
    if (mode === 'upgrade') list = list.filter(k => E.canUpgrade(k));
    if (mode === 'dup' || mode === 'transform') list = list.filter(k => D.CARDS[k.id].type !== 'curse' || mode === 'transform');
    if (!list.length) { toast('고를 수 있는 카드가 없습니다'); cb(null); return; }
    list.sort((a, b) => (D.CARDS[a.id].type > D.CARDS[b.id].type ? 1 : -1));
    const m = modal(`<h2 class="serif">${T[mode]}를 고르세요</h2><div class="cgrid wide">${list.map((k, i) => cardHTML(k, { i })).join('')}</div><div id="prev" class="row"></div><div class="row">${cancelable ? '<button class="btn ghost" data-a="x">취소</button>' : ''}<button class="btn pri" data-a="ok" disabled>확인</button></div>`);
    let sel = -1;
    m.onclick = e => {
      const c = e.target.closest('.cgrid .card'); if (c) { sel = +c.dataset.i; markPick(m, c); $('[data-a=ok]', m).disabled = false; if (mode === 'upgrade') $('#prev').innerHTML = `<span class="hint" style="align-self:center">강화 후 →</span>` + cardHTML({ id: list[sel].id, up: 1 }); sfx('click'); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      closeOv(); if (a.dataset.a === 'x') return cb(null);
      const k = list[sel]; let msg = '';
      if (mode === 'upgrade') { k.up = 1; msg = D.CARDS[k.id].name + '+ 강화 완료'; }
      if (mode === 'remove') { r.deck.splice(r.deck.indexOf(k), 1); msg = D.CARDS[k.id].name + ' 제거'; }
      if (mode === 'dup') { E.addToDeck(r, k.id, k.up); msg = D.CARDS[k.id].name + ' 복제'; }
      if (mode === 'transform') { const old = D.CARDS[k.id].name; const n = E.transformCard(r, k); msg = `${old} → ${n.name}`; }
      sfx('buff'); toast(msg); save(); cb(k, msg);
    };
  }

  /* 보스 유물 + 다음 막 */
  SCREENS.bossrelic = () => {
    const r = E.run;
    if (r.act >= D.ACTS.length - 1) { E.nextAct(); return endRun(); } // 예전 버전 저장으로 마지막 보스 뒤 이 화면에 온 경우
    setUi({ scr: 'bossrelic' });
    if (!r.bossChoices) { r.bossChoices = E.bossRelicChoices(); save(); }
    scr.innerHTML = topBar() + `<div class="scn"><div class="big"><i class="fa-solid fa-crown"></i></div><h2 class="serif">보스의 유물</h2><p>하나를 고르세요. 강력하지만 대가가 있습니다.</p><div class="rw">${r.bossChoices.map(id => { const d = D.RELICS[id]; return `<button class="rwi" data-b="${id}"><i class="fa-solid ${d.i}" style="color:#ff8ad6"></i><div>${d.name}<small>${tyMark(d.d)}</small>${relEx(d)}</div></button>`; }).join('')}</div><button class="btn ghost" data-b="skip">고르지 않기</button></div>`;
    bindTop();
    scr.onclick = e => {
      const b = e.target.closest('[data-b]'); if (!b) return;
      if (b.dataset.b !== 'skip') { E.addRelic(r, b.dataset.b); sfx('buff'); }
      r.bossChoices = null;
      if (!E.nextAct()) return endRun();
      actIntro();
    };
  };

  /* ───────── 휴식처 ───────── */
  SCREENS.rest = () => {
    const r = E.run; setUi({ scr: 'rest' });
    const heal = Math.floor(r.maxHp * .3); const noRest = E.has('r_crown');
    scr.innerHTML = topBar() + `<div class="scn"><div class="big" style="font-size:80px"><i class="fa-solid fa-campground"></i></div><h2 class="serif">휴식처</h2><p>모닥불이 조용히 타오릅니다.</p><div class="opts"><button class="btn" data-a="rest" ${noRest ? 'disabled' : ''}><i class="fa-solid fa-bed"></i><div>쉬기<br><small style="color:var(--dim)">${noRest ? '녹슨 왕관 때문에 쉴 수 없습니다' : `체력 ${heal} 회복${E.has('r_dream') ? ' + 카드 보상' : ''}`}</small></div></button><button class="btn" data-a="up"><i class="fa-solid fa-hammer"></i><div>단련<br><small style="color:var(--dim)">카드 1장 강화</small></div></button></div></div>`;
    bindTop();
    scr.onclick = e => {
      const a = e.target.closest('[data-a]'); if (!a) return; sfx('click');
      if (a.dataset.a === 'rest') {
        r.hp = Math.min(r.maxHp, r.hp + heal); sfx('heal'); toast(`체력 ${heal} 회복`);
        if (E.has('r_dream')) { const cs = E.cardChoices(E.rewardCount()); return cardPick(cs, '꿈에서 본 카드', s => { if (s) E.addToDeck(r, s.id, s.up); save(); go('map'); }, true); }
        save(); go('map');
      }
      if (a.dataset.a === 'up') deckPick('upgrade', k => { if (k) go('map'); }, true);
    };
  };

  /* 보물 */
  SCREENS.treasure = () => {
    const r = E.run; setUi({ scr: 'treasure' });
    scr.innerHTML = topBar() + `<div class="scn"><div class="big" style="font-size:90px" id="chest"><i class="fa-solid fa-box-archive"></i></div><h2 class="serif">보물 상자</h2><button class="btn pri" data-a="open">열기</button></div>`;
    bindTop();
    scr.onclick = e => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'open') {
        const g = E.ri(20, 45); r.gold += g; const msg = E.giveRelic(r); sfx('chest'); sfx('win');
        const p = relPos($('#chest')); burst(p.x, p.y, '#ffe27a', 60, 7);
        $('#chest').innerHTML = '<i class="fa-solid fa-box-open"></i>';
        a.outerHTML = `<p>${esc(msg)}<br>금화 ${g}</p><button class="btn pri" data-a="go">계속</button>`; refreshTop(); bindTop(); save(); setUi({ scr: 'map' }); upNote();
      }
      if (a.dataset.a === 'go') go('map');
    };
  };

  /* 이벤트 (미지 칸의 사건) */
  // 선택 전후의 차이를 표로: 체력·최대 체력·금화·유물·물약·카드
  function snapRun(r) { return { hp: r.hp, mx: r.maxHp, g: r.gold, deck: r.deck.map(k => [k.uid, k.id]), rel: r.relics.slice(), pot: r.potions.slice() }; }
  function diffRun(a, r) {
    const ch = []; const dm = r.maxHp - a.mx, dg = r.gold - a.g, dh = r.hp - a.hp;
    if (dm) ch.push({ k: dm > 0 ? 'good' : 'bad', i: 'fa-heart-circle-plus', t: `최대 체력 ${dm > 0 ? '+' : ''}${dm}` });
    if (dh) ch.push({ k: dh > 0 ? 'good' : 'bad', i: 'fa-heart', t: `체력 ${dh > 0 ? '+' : ''}${dh}` });
    if (dg) ch.push({ k: dg > 0 ? 'good' : 'bad', i: 'fa-coins', t: `금화 ${dg > 0 ? '+' : ''}${dg}` });
    for (const id of r.relics) if (!a.rel.includes(id) && D.RELICS[id]) ch.push({ k: 'good', i: D.RELICS[id].i || 'fa-gem', t: D.RELICS[id].name, rel: id });
    const cnt = l => { const m = {}; for (const x of l) if (x) m[x] = (m[x] || 0) + 1; return m; }; const p0 = cnt(a.pot), p1 = cnt(r.potions);
    for (const id in p1) for (let i = 0; i < p1[id] - (p0[id] || 0); i++) if (D.POTIONS[id]) ch.push({ k: 'good', i: 'fa-flask', t: D.POTIONS[id].n });
    for (const id in p0) for (let i = 0; i < p0[id] - (p1[id] || 0); i++) if (D.POTIONS[id]) ch.push({ k: 'bad', i: 'fa-flask', t: D.POTIONS[id].n + ' 사용' });
    const before = new Map(a.deck), now = new Map(r.deck.map(k => [k.uid, k.id]));
    for (const [u, id] of now) { const d = D.CARDS[id]; if (!d) continue; if (!before.has(u)) ch.push(d.type === 'curse' ? { k: 'bad', i: 'fa-skull', t: '저주 ' + d.name, card: id } : { k: 'good', i: 'fa-clone', t: '카드 ' + d.name, card: id }); else if (before.get(u) !== id && D.CARDS[before.get(u)]) ch.push({ k: 'good', i: 'fa-shuffle', t: `${D.CARDS[before.get(u)].name} → ${d.name}`, card: id }); }
    for (const [u, id] of before) if (!now.has(u) && D.CARDS[id]) ch.push({ k: D.CARDS[id].type === 'curse' ? 'good' : 'gone', i: 'fa-trash-can', t: D.CARDS[id].name + ' 제거' });
    return ch.slice(0, 8);
  }
  // 선택지의 귀띔 글에 색: 잃는 것은 붉게, 얻는 것은 초록, 확률은 금색
  function hintHTML(h) {
    const paint = t => esc(t).replace(/(\d+%|\d\/\d)(?=:| 확률)/g, '<b class="pc">$1</b>')
      .replace(/((?:최대 )?체력 -\d+|금화 -\d+|저주 &#39;[^&]*&#39;|무작위 저주 \d장|정예 전투|전투|도둑맞음|잃음|뜯김|빈손)/g, '<b class="bd">$1</b>')
      .replace(/((?:최대 )?체력 \+\d+|체력 \d+%? 회복|희귀 유물|고급 유물|유물|물약 \d개|물약 획득|물약|(?:희귀|유니크|신화) 카드(?: 선택| 획득)?|카드 보상|(?:무작위 )?(?:공격 |스킬 )?카드 \d장 강화|카드 \d장 (?:복제|변환|제거)|저주 \d장 제거|금화 \d+(?:~\d+)?)/g, '<b class="gd">$1</b>');
    const i = h.indexOf(' → '); if (i < 0) return paint(h);
    return `<span class="cs">${esc(h.slice(0, i))}</span> → ${paint(h.slice(i + 3))}`;
  }
  function evOptHTML(o, i, r) {
    const lock = o.need && !o.need(r); let t = o.t, h = o.h || '';
    if (!h) { const m = /^(.*?)\s*\((.+)\)$/.exec(t); if (m) { t = m[1]; h = m[2]; } }
    const cb = o.cls && D.CLASSES[o.cls] ? `<span class="ecls c-${o.cls}"><i class="fa-solid fa-star"></i>${esc(D.CLASSES[o.cls].name)}</span>` : '';
    return `<button class="btn eo${lock ? ' lock' : ''}${o.cls ? ' ocls' : ''}" data-o="${i}" ${lock ? 'disabled' : ''}><i class="fa-solid ${lock ? 'fa-lock' : 'fa-chevron-right'} eoi"></i><div><span class="eot">${cb}${esc(t)}</span>${h ? `<small class="eoh">${hintHTML(h)}</small>` : ''}${lock && o.nt ? `<small class="eon"><i class="fa-solid fa-lock"></i> ${esc(o.nt)}</small>` : ''}</div></button>`;
  }
  const evHead = ev => { const ill = ART.eventIll ? ART.eventIll(ev, E.run.act) : ''; return (ill ? `<div class="evp">${ill}</div>` : `<div class="big"><i class="fa-solid ${ev.i || 'fa-question'}"></i></div>`) + `<h2 class="serif">${esc(ev.t)}</h2>`; };
  SCREENS.event = (id, res, step) => {
    const r = E.run;
    if (id === '__fight') { return startFight(E.encounter('battle'), 'battle'); }
    if (id === '__treasure') return go('treasure');
    const ev = D.EVENTS.find(e => e.id === id); if (!ev) return go('map');
    if (S.bgAct !== r.act) { setBg(r.act); }
    if (typeof res === 'string') res = { m: res }; // 예전 저장
    const pg = !res && step && ev.s && ev.s[step] ? ev.s[step] : ev; if (pg === ev) step = null;
    setUi({ scr: 'event', ev: id, res: res || null, step: step || null });
    const opts = pg.o.filter(o => !o.cls || o.cls === r.cls);
    let body;
    if (res) {
      const chips = (res.ch || []).map(c => `<span class="ech ${c.k}"${c.rel ? ` data-rel="${c.rel}"` : ''}${c.card ? ` data-card="${c.card}"` : ''}><i class="fa-solid ${c.i}"></i>${esc(c.t)}</span>`).join('');
      const ids = (res.ch || []).filter(c => c.card).map(c => c.card); const rels = (res.ch || []).filter(c => c.rel).map(c => D.RELICS[c.rel]).filter(Boolean);
      body = `<p class="evr">${esc(res.m || '당신은 다시 길을 나섭니다.')}</p>${chips ? `<div class="echs">${chips}</div>` : ''}${rels.map(d => `<div class="evrel"><i class="fa-solid ${d.i}"></i><div><b>${esc(d.name)}</b><small>${tyMark(d.d)}</small></div></div>`).join('')}<button class="btn pri" data-o="${res.fight ? 'fight' : 'go'}">${res.fight ? '<i class="fa-solid fa-skull"></i>맞서 싸운다' : '계속'}</button>${ids.length ? explain('', { ids }) : ''}`;
    } else {
      body = `<p class="evd">${esc(pg.d)}</p><div class="opts">${opts.map((o, i) => evOptHTML(o, i, r)).join('')}</div>${explain(opts.map(o => o.t + ' ' + (o.h || '')).join(' '), { ids: idsIn(opts) })}`;
    }
    scr.innerHTML = topBar() + `<div class="scn ev${res ? ' res' : ''}"><div class="evw">${evHead(ev)}${body}</div></div>`;
    bindTop();
    scr.onclick = e => {
      const b = e.target.closest('[data-o]'); if (!b || b.disabled) return; sfx('click');
      if (b.dataset.o === 'go') { save(); return go('map'); }
      if (b.dataset.o === 'fight') { const f = res.fight; return startFight(f.group, f.kind); }
      const o = opts[+b.dataset.o]; if (!o) return; scr.onclick = null;
      const snap = snapRun(r); const out = o.f(r);
      const join = (...a) => a.filter(Boolean).join(' ');
      const done = msg => { const ch = diffRun(snap, r); const k = ch.some(c => c.rel) ? 'relic' : ch.some(c => c.k === 'bad' && /체력/.test(c.t)) ? 'phurt' : ch.some(c => /금화 \+/.test(c.t)) ? 'coin' : ch.some(c => /체력 \+/.test(c.t)) ? 'heal' : ch.some(c => c.k === 'bad') ? 'debuff' : null; if (k) sfx(k); save(); go('event', id, { m: msg || '당신은 다시 길을 나섭니다.', ch }); };
      const runPick = (kind, cb) => {
        if (kind === 'rare' || kind === 'card') { const cs = kind === 'rare' ? E.cardChoices(3, { rar: 'rare' }) : E.cardChoices(E.rewardCount()); return cardPick(cs, kind === 'rare' ? '희귀 카드 선택' : '카드 선택', c => { if (c) { E.addToDeck(r, c.id, c.up); sfx('get' + (D.CARDS[c.id].tier || 1)); } cb(c ? `'${D.CARDS[c.id].name}'을(를) 얻었습니다.` : '아무것도 고르지 않았습니다.'); }, true); }
        deckPick(kind, (k, msg) => cb(msg ? msg + '.' : null), false);
      };
      if (out && typeof out === 'object') {
        if (out.go && ev.s && ev.s[out.go]) { save(); return go('event', id, null, out.go); }
        if (out.fight) { const kind = out.fight === 'elite' ? 'elite' : 'battle'; const group = E.encounter(kind); save(); return go('event', id, { m: out.m || '싸움을 피할 수 없습니다.', ch: diffRun(snap, r), fight: { group, kind } }); }
        if (out.pick) return runPick(out.pick, m1 => { if (out.then) return runPick(out.then, m2 => done(join(out.m, m1, m2))); done(join(out.m, m1)); });
        return done(out.m);
      }
      done(out);
    };
  };

  /* ───────── 상점 ───────── */
  SCREENS.shop = () => {
    const r = E.run, s = r.shop; setUi({ scr: 'shop' });
    const pc = p => `<div class="price ${r.gold < p ? 'no' : ''}"><i class="fa-solid fa-coins"></i>${p}</div>`;
    scr.innerHTML = topBar() + `<div class="shopw"><div class="scn" style="flex:none;padding:6px 0 0"><h2 class="serif" style="font-size:24px"><i class="fa-solid fa-store" style="color:#7fe08a"></i> 떠돌이 상인</h2><p style="font-size:14px">"어둠 속에선 뭐든 비싸지. 그래도 살 만할걸?"</p></div>
      <h3>카드</h3><div class="sgrid">${s.cards.map((k, i) => `<div class="sitem ${k.sold ? 'sold' : ''}" data-s="c${i}">${k.sale ? '<span class="sale">할인</span>' : ''}${cardHTML(k)}${pc(k.price)}</div>`).join('')}</div>
      <h3>유물 · 물약</h3><div class="srow">${s.relics.map((x, i) => { const d = D.RELICS[x.id]; return `<div class="sitem ${x.sold ? 'sold' : ''}" data-s="r${i}"><div class="srel"><i class="fa-solid ${d.i}"></i></div>${pc(x.price)}</div>`; }).join('')}${s.potions.map((x, i) => { const d = D.POTIONS[x.id]; return `<div class="sitem ${x.sold ? 'sold' : ''}" data-s="p${i}"><div class="srel" style="color:${d.c};border-radius:50%"><i class="fa-solid ${d.i}"></i></div>${pc(x.price)}</div>`; }).join('')}</div>
      <h3>서비스</h3><div class="srow"><div class="sitem ${s.removed ? 'sold' : ''}" data-s="rm"><div class="srel" style="color:#ff8a8a"><i class="fa-solid fa-trash-can"></i></div><small>카드 제거</small>${pc(s.removeCost)}</div></div>
      <button class="btn pri" data-s="leave" style="margin-top:6px">떠나기</button></div>`;
    bindTop();
    // 뭔가 사거나 카드를 없앤 뒤 화면을 다시 그려도 보던 자리 그대로
    { const w = $('.shopw'); if (w && S.shopY) { w.scrollTop = S.shopY; requestAnimationFrame(() => { w.scrollTop = S.shopY2 || w.scrollTop; }); S.shopY2 = S.shopY; } S.shopY = 0; }
    const keepY = () => { const w = $('.shopw'); S.shopY = w ? w.scrollTop : 0; S.shopY2 = S.shopY; };
    scr.onclick = e => {
      const it = e.target.closest('[data-s]'); if (!it) return; const k = it.dataset.s; sfx('click');
      if (k === 'leave') { r.shop = null; save(); return go('map'); }
      if (k === 'rm') { if (r.gold < s.removeCost) return toast('금화가 부족합니다'); keepY(); return deckPick('remove', c => { if (c) { r.gold -= s.removeCost; s.removed = true; r.removeCost += 25; sfx('coin'); } save(); go('shop'); }, true); }
      const t = k[0], i = +k.slice(1);
      const item = t === 'c' ? s.cards[i] : t === 'r' ? s.relics[i] : s.potions[i];
      let detail = '';
      if (t === 'c') detail = `${cardHTML(item, { cls: 'big' })}<div class="kw">${kwList(D.CARDS[item.id], 0, 1)}</div>`;
      if (t === 'r') { const d = D.RELICS[item.id]; detail = `<div class="panel" style="text-align:center"><div class="srel" style="margin:0 auto 8px;width:80px;height:80px;font-size:36px"><i class="fa-solid ${d.i}"></i></div><h2 class="serif">${d.name}</h2><p>${tyMark(d.d)}</p>${relEx(d)}</div>`; }
      if (t === 'p') { const d = D.POTIONS[item.id]; detail = `<div class="panel" style="text-align:center"><div style="font-size:44px;color:${d.c}"><i class="fa-solid ${d.i}"></i></div><h2 class="serif">${d.n}</h2><p>${d.d}</p>${potEx(d)}</div>`; }
      const m = modal(`${detail}<div class="row"><button class="btn ghost" data-a="x">닫기</button><button class="btn pri" data-a="buy" ${r.gold < item.price ? 'disabled' : ''}><i class="fa-solid fa-coins"></i>${item.price} 구매</button></div>`);
      m.onclick = ev => {
        const a = ev.target.closest('[data-a]'); if (!a) return; closeOv(); if (a.dataset.a !== 'buy') return;
        if (t === 'p' && r.potions.indexOf(null) < 0) return toast('물약 칸이 가득 찼습니다');
        r.gold -= item.price; item.sold = true; sfx('coin');
        if (t === 'c') { E.addToDeck(r, item.id, item.up); sfx('get' + (D.CARDS[item.id].tier || 1)); }
        if (t === 'r') E.addRelic(r, item.id);
        if (t === 'p') r.potions[r.potions.indexOf(null)] = item.id;
        keepY(); save(); go('shop');
      };
    };
  };

  /* ───────── 고리 탐험 ───────── */
  const RING_I = { mon: ['fa-skull', '괴물', 'mon'], guard: ['fa-dragon', '보물 수호자', 'mon'], gold: ['fa-coins', '금화', 'gold'], potion: ['fa-flask', '물약', 'loot'], shrine: ['fa-hammer', '대장간 제단', 'loot'], fountain: ['fa-droplet', '치유의 샘', 'loot'], cache: ['fa-clone', '카드 꾸러미', 'loot'], trap: ['fa-burst', '함정', 'bad'], curse: ['fa-box', '수상한 상자', 'bad'], oil: ['fa-oil-can', '등잔 기름', 'gold'], exit: ['fa-door-open', '출구', 'exit'] };
  SCREENS.ring = () => {
    const r = E.run, g = r.ring; setUi({ scr: 'ring' });
    if (!g || !g.items.length) { r.ring = null; save(); return go('map'); }
    const [L, R] = E.ringFront(); const n = g.items.length;
    const W = Math.min(PW * .92, 420), rad = W * .4;
    const cells = g.items.map((it, i) => {
      // 오른쪽 앞(pos)이 각도 60°, 왼쪽 앞(pos-1)이 120° (아래쪽). 나머지는 시계 반대로 위쪽을 돎
      const rel = ((i - g.pos) % n + n) % n; // 0 = 오른쪽 앞
      const ang = n === 1 ? 90 : 60 - rel * (300 / Math.max(1, n - 1));
      const a = ang * Math.PI / 180; const x = 50 + Math.cos(a) * 40, y = 50 + Math.sin(a) * 40;
      const front = it === L || it === R; const info = RING_I[it.t];
      let inner = `<i class="fa-solid fa-question"></i>`;
      if (front || it.t === 'exit') {
        if ((it.t === 'mon' || it.t === 'guard') && front) inner = `${ART.enemy(D.EN[it.id].art)}<small>${esc(D.EN[it.id].name)}</small>`;
        else inner = `<i class="fa-solid ${info[0]}"></i>${front ? `<small>${info[1]}${it.t === 'gold' ? ' ' + it.v : ''}</small>` : ''}`;
      }
      const side = it === L ? 0 : it === R ? 1 : -1;
      return `<div class="rc ${front || it.t === 'exit' ? info[2] : ''} ${front ? 'front' : ''}" ${side >= 0 ? `data-side="${side}"` : ''} style="left:${front ? (side === 0 ? 27 : 73) : x}%;top:${front ? 80 : y}%">${inner}</div>`;
    }).join('');
    const oil = Array.from({ length: Math.max(g.oil, 6) }, (_, i) => `<i class="fa-solid fa-fire-flame-simple ${i < g.oil ? '' : 'off'}"></i>`).join('');
    scr.innerHTML = topBar() + `<div class="ringw"><h2 class="serif" style="margin:0;font-size:22px">고리 탐험</h2><div class="hint">눈앞의 두 칸 중 하나로 나아가세요. ${g.exitShown ? '출구가 열렸습니다.' : `${3 - g.steps}걸음 뒤 출구가 열립니다.`}</div><div class="ring" style="--oil:${g.oil}"><div class="ctr"><div class="pt">${ART.hero(r.cls)}</div><div class="oil">${oil}</div><small class="hint">${g.oil > 0 ? '등불 기름 ' + g.oil : '<span style="color:#ff7a7a">어둠! 걸음마다 체력 -3</span>'}</small></div>${cells}</div><div class="rlog">${esc(g.last || '')}</div></div>`;
    bindTop();
    scr.onclick = e => {
      const c = e.target.closest('[data-side]'); if (!c) return; sfx('click');
      const side = +c.dataset.side; const [l, rr] = E.ringFront(); const it = side === 0 ? l : rr;
      if (it.t === 'mon' || it.t === 'guard') return monChoice(it, side);
      takeRing(side);
    };
  };
  function monChoice(it, side) {
    const d = D.EN[it.id]; const guard = it.t === 'guard';
    const m = modal(`<div class="panel" style="text-align:center"><div style="width:140px;margin:0 auto">${ART.enemy(d.art)}</div><h2 class="serif">${esc(d.name)}</h2><p style="color:#d7cfc2">${guard ? '보물을 지키는 강한 적입니다. 이기면 유물을 얻습니다.' : '어둠 속에서 괴물이 길을 막고 있습니다.'}</p><div class="opts" style="margin:12px auto 0"><button class="btn pri" data-a="f"><i class="fa-solid fa-hand-back-fist"></i>싸운다</button>${guard ? '' : '<button class="btn" data-a="s"><i class="fa-solid fa-user-ninja"></i>몰래 지나간다 (55%, 실패 시 기습당함)</button>'}<button class="btn ghost" data-a="x">돌아서기</button></div></div>`);
    m.onclick = e => {
      const a = e.target.closest('[data-a]'); if (!a) return; closeOv(); const r = E.run;
      if (a.dataset.a === 'x') return;
      const taken = E.ringTake(side);
      if (r.hp <= 0) { r.over = 'lose'; return endRun(); }
      if (a.dataset.a === 's') {
        if (E.rng() < .55) { r.ring.last = `${d.name} 옆을 소리 없이 지나쳤습니다.`; save(); return go('ring'); }
        const m0 = Object.values(d.moves).find(x => x.atk); const dmg = m0 ? m0.atk * (m0.hits || 1) : 5;
        r.hp = Math.max(1, r.hp - dmg); r.ring.last = `들켰지만 ${d.name}을(를) 물리쳤습니다. (기습으로 체력 -${dmg})`; toast(`기습! 체력 -${dmg}`); sfx('hit');
      } else r.ring.last = `${d.name}을(를) 물리쳤습니다.`; // 전투에서 이기고 돌아오면 보이는 글 (예전에는 전투 전 글이 그대로 남았음)
      save();
      startFight([taken.id], guard ? 'elite' : 'ring', 1);
    };
  }
  function takeRing(side) {
    const r = E.run, g = r.ring; const it = E.ringTake(side); if (!it) return go('map');
    if (r.hp <= 0) { r.over = 'lose'; return endRun(); }
    let msg = '';
    switch (it.t) {
      case 'gold': r.gold += it.v; msg = `금화 ${it.v}을 주웠습니다.`; sfx('coin'); break;
      case 'potion': msg = E.givePotion(r); sfx('buff'); break;
      case 'oil': g.oil += 3; msg = '등잔 기름을 채웠습니다. 기름 +3'; sfx('buff'); break;
      case 'fountain': { const b = r.hp; r.hp = Math.min(r.maxHp, r.hp + Math.floor(r.maxHp * .2)); const h = r.hp - b; msg = h > 0 ? `샘물을 마셨습니다. 체력 +${h}` : '샘물을 마셨습니다. 체력은 이미 가득합니다.'; sfx('heal'); break; }
      case 'trap': { const d = 5 + r.act * 2; r.hp = Math.max(1, r.hp - d); msg = `함정! 체력 -${d}`; sfx('hit'); shake(); break; }
      case 'curse': r.gold += 50; E.addToDeck(r, 'x_doubt'); msg = '금화 50을 얻었지만 저주 \'의심\'이 따라붙었습니다.'; sfx('debuff'); break;
      case 'shrine': g.last = '대장간 제단을 찾았습니다.'; save(); return deckPick('upgrade', () => go('ring'), true);
      case 'cache': { const cs = E.cardChoices(3); save(); return cardPick(cs, '카드 꾸러미', s => { if (s) E.addToDeck(r, s.id, s.up); g.last = s ? `'${D.CARDS[s.id].name}'을(를) 챙겼습니다.` : '꾸러미를 두고 왔습니다.'; save(); go('ring'); }, true); }
      case 'exit': r.ring = null; toast('고리를 빠져나왔습니다'); save(); return go('map');
    }
    g.last = msg; save(); go('ring');
  }

  /* ───────── 런 종료 ───────── */
  function endRun() {
    const r = E.run; const win = r.over === 'win'; SND.music(win ? 'win' : 'lose');
    const score = E.score();
    if (win) { meta.wins++; meta.maxAsc[r.cls] = Math.max(meta.maxAsc[r.cls] || 0, Math.min(10, r.asc + 1)); }
    meta.best = Math.max(meta.best || 0, score); saveMeta(); clearSave();
    // 한 층도 오르지 않고 끝낸 여정은 기록에 남기지 않습니다.
    const res = r.stats.floors > 0 ? BOARD.record({ s: score, cls: r.cls, asc: r.asc, win: win ? 1 : 0, act: Math.min(r.act, 2), fl: r.floor }) : null;
    const mins = Math.round((Date.now() - r.stats.start) / 60000);
    E.c = null; S.scr = 'end'; closeOv();
    scr.innerHTML = `<div class="scn end"><div class="big" style="color:${win ? 'var(--gold2)' : '#ff6b6b'}"><i class="fa-solid ${win ? 'fa-sun' : 'fa-skull'}"></i></div><h2 class="serif" style="font-size:34px">${win ? '심연을 밝혔습니다' : '등불이 꺼졌습니다'}</h2><p>${win ? '심연의 바닥까지 빛이 닿았습니다. 당신의 이름이 전해질 것입니다.' : `${D.ACTS[Math.min(r.act, 2)].name}, ${r.floor}층에서 여정이 끝났습니다.`}</p>
      <div class="stats"><div><b>${score}</b><span>점수</span></div><div><b>${r.stats.floors}</b><span>오른 층</span></div><div><b>${r.stats.kills}</b><span>처치한 적</span></div><div><b>${r.stats.elites} / ${r.stats.bosses}</b><span>정예 / 보스</span></div><div><b>${r.deck.length}</b><span>덱 크기</span></div><div><b>${mins}분</b><span>플레이 시간</span></div></div>
      ${win && r.asc < 10 ? `<p style="color:var(--gold2)">${jo(`심연 단계 ${r.asc + 1}이(가) 열렸습니다!`)}</p>` : ''}${res ? `<p class="lbnote"><i class="fa-solid fa-ranking-star"></i> <b>${esc(res.rec.n)}</b> · 이 브라우저 ${res.place}위${res.place === 1 && res.list.length > 1 ? ' · 새 최고 기록!' : ''}<span id="lbon"></span></p>` : ''}<div class="row"><button class="btn ghost" data-a="lb"><i class="fa-solid fa-ranking-star"></i>기록 보드</button><button class="btn pri" data-a="t">타이틀로</button></div></div>`;
    sfx(win ? 'win' : 'lose');
    scr.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; sfx('click'); if (a.dataset.a === 'lb') return boardMenu(null, res && res.rec); E.run = null; go('title'); };
    if (res && BOARD.online) {
      const note = t => { const el = $('#lbon'); if (el && S.scr === 'end') el.textContent = t; };
      BOARD.sync().then(top => { const i = top.findIndex(x => x.id === BOARD.myId()); note(i < 0 ? '' : top[i].s > res.rec.s ? ` · 내 최고 기록은 모두 중 ${i + 1}위` : ` · 모두 중 ${i + 1}위`); }, () => note(' · 기록판 연결이 안 돼 다음에 다시 올려요'));
    }
  }

  /* ───────── 시작 ───────── */
  function boot(data) {
    resize(); loop();
    if (data && data.save && !ls.get(SAVE)) { try { ls.set(SAVE, JSON.parse(data.save)); } catch (e) { } }
    if (data && data.meta && !STORE.ok) { try { meta = Object.assign(meta, JSON.parse(data.meta)); } catch (e) { } }
    go('title');
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ save: hotSave, meta: JSON.stringify(meta) }));
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data || {});
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  // 글꼴이 늦게 도착하면 카드 이름 폭이 달라지므로, 도착한 뒤 손패 글자 크기를 다시 맞춥니다 (이름이 "불씨 던…"처럼 잘리던 문제).
  let nameQ = 0;
  const fitNames = () => { nameQ = 0; for (const el of $$('.card')) { if (el.closest('#hand')) continue; const nm = el.querySelector('.nm'); if (!nm) continue; const key = nm.textContent + '|' + el.offsetWidth; if (el.dataset.nf === key) continue; fitName(el); el.dataset.nf = key; } };
  const queueNames = () => { if (!nameQ) nameQ = requestAnimationFrame(fitNames); };
  if (window.MutationObserver) { const mo = new MutationObserver(queueNames); mo.observe(scr, { childList: true, subtree: true }); mo.observe(ov, { childList: true, subtree: true }); }
  const refitHand = () => { $$('#hand .card').forEach(el => { el.dataset.fit = ''; }); if (S.scr === 'combat' && E.c) layoutHand(); $$('.card').forEach(el => { delete el.dataset.nf; }); queueNames(); };
  if (document.fonts) { if (document.fonts.ready) document.fonts.ready.then(refitHand); if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', refitHand); }
  window.__S = S; window.__go = go; window.__startFight = startFight; window.__upd = () => updCombat(); window.__play = (k, t) => playCard(k, t); window.__endRun = () => endRun(); window.__board = () => boardMenu(); window.__cardInfo = k => cardInfo(k); window.__cardPick = l => cardPick(l, "등급 확인", () => {}, true);
  // 점검용: 주소 끝에 #sel-check 를 붙여 열면 등급별 카드 1장씩으로 선택 표시를 확인합니다 (저장·진행에 영향 없음).
  if (location.hash === '#sel-check') setTimeout(() => cardPick([1, 2, 3, 4, 5].map(t => ({ id: Object.values(D.CARDS).find(d => d.cls === 'w' && d.tier === t && d.rar !== 'basic').id, up: 0 })), '선택 표시 확인', () => {}, true), 900);
})();
