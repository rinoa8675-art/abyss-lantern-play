'use strict';
/* 심연의 등불 — 게임 엔진 (DOM 없음). UI는 E.on(fn)으로 이벤트를 받습니다. */
var E = (function () {
  const isNode = typeof module !== 'undefined';
  const Dd = isNode ? require('./data.js') : D;
  const E = { run: null, c: null, L: [] };
  E.on = f => E.L.push(f);
  const emit = (t, d) => { for (const f of E.L) try { f(t, d || {}); } catch (e) { console.error(e); } };
  // 연속 공격의 타격과 타격 사이를 화면에 알림 (규칙에는 영향 없음. 화면이 한 대씩 나눠 보여 주는 데 씀)
  E.beat = () => emit('beat');
  E.emit = emit;

  /* RNG */
  E.rng = () => { const r = E.run; let t = (r.rs.seed = (r.rs.seed + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  E.ri = (a, b) => a + Math.floor(E.rng() * (b - a + 1));
  E.rand = a => a && a.length ? a[Math.floor(E.rng() * a.length)] : null;
  E.shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(E.rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const val = (x, up) => Array.isArray(x) ? x[up ? 1 : 0] : x;
  E.val = val;
  let uidN = 1; const uid = () => 'u' + (Date.now() % 1e6) + '_' + (uidN++);

  /* ───── 런 ───── */
  E.newRun = (cls, asc, seed) => {
    const cd = Dd.CLASSES[cls]; if (E.upLog) E.upLog.length = 0;
    const r = E.run = {
      v: 1, cls, asc: asc || 0, hp: cd.hp, maxHp: cd.hp, gold: 99, deck: [], relics: [], potions: [null, null, null],
      act: 0, map: null, pos: null, floor: 0, removeCost: 75, rs: { seed: (seed || (Date.now() ^ 0x5bd1e995)) | 0 },
      stats: { kills: 0, elites: 0, bosses: 0, floors: 0, start: Date.now(), dmgDealt: 0, cards: 0 }, node: null, seenEvents: [], potionChance: 40, over: null,
    };
    if (r.asc >= 4) { r.maxHp -= 6; r.hp = r.maxHp; }
    for (const id of cd.deck) r.deck.push({ uid: uid(), id, up: 0 });
    if (r.asc >= 2) r.deck.push({ uid: uid(), id: 'x_doubt', up: 0 });
    E.addRelic(r, cd.relic);
    E.genMap(r);
    return r;
  };
  E.addToDeck = (r, id, up) => { r.deck.push({ uid: uid(), id, up: up ? 1 : 0 }); emit('deck'); };
  E.addRelic = (r, id) => { if (r.relics.includes(id)) return; r.relics.push(id); const d = Dd.RELICS[id]; if (d.pickup) { upSrc = d.name; try { d.pickup(r); } finally { upSrc = null; } } emit('relic', { id }); };
  E.has = id => E.run && E.run.relics.includes(id);
  E.hurtRun = (r, n) => { r.hp = Math.max(1, r.hp - n); };
  E.relicPool = (rar) => Object.values(Dd.RELICS).filter(x => x.rar !== 'start' && x.rar !== 'boss' && (!rar || x.rar === rar) && (!x.cls || x.cls === E.run.cls) && !E.run.relics.includes(x.id));
  E.randomRelicId = () => {
    const x = E.rng(); const rar = x < 0.55 ? 'common' : x < 0.88 ? 'uncommon' : 'rare';
    let p = E.relicPool(rar); if (!p.length) p = E.relicPool(); if (!p.length) return null;
    return E.rand(p).id;
  };
  E.giveRelic = r => { const id = E.randomRelicId(); if (!id) { r.gold += 50; return '금화 50을 얻었습니다.'; } E.addRelic(r, id); return `유물 '${Dd.RELICS[id].name}'을(를) 얻었습니다.`; };
  E.randomPotionId = () => E.rand(Object.keys(Dd.POTIONS));
  E.givePotion = r => { const i = r.potions.indexOf(null); if (i < 0) return '물약 칸이 가득 찼습니다.'; const id = E.randomPotionId(); r.potions[i] = id; emit('potion'); return `'${Dd.POTIONS[id].n}'을(를) 얻었습니다.`; };
  // 무작위 강화. 무엇이 강화됐는지 E.upLog에 남겨 화면이 알려 줄 수 있게 합니다 (src: 유물 이름 또는 null, want: 강화하려던 장수, ids: 강화된 카드).
  E.upLog = []; let upSrc = null;
  E.upgradeRandom = (r, type, n) => {
    const c = E.shuffle(r.deck.filter(k => !k.up && E.canUpgrade(k) && (!type || Dd.CARDS[k.id].type === type)));
    const got = c.slice(0, n); for (const k of got) k.up = 1;
    E.upLog.push({ src: upSrc, type: type || null, want: n, ids: got.map(k => k.id) });
    return got.length;
  };
  E.canUpgrade = k => { const d = Dd.CARDS[k.id]; return !k.up && d.type !== 'curse' && d.type !== 'status'; };
  E.gainGold = n => { E.run.gold += n; emit('gold', { n }); };

  /* 카드 보상 */
  /* 카드 등급 5단계: 1 일반 · 2 매직 · 3 레어 · 4 유니크 · 5 신화 (기존 희귀도에서 계산) */
  E.TIERS = [null, { n: '일반', k: 't1' }, { n: '매직', k: 't2' }, { n: '레어', k: 't3' }, { n: '유니크', k: 't4' }, { n: '신화', k: 't5' }];
  (function assignTiers() {
    const all = Object.values(Dd.CARDS);
    const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return (h % 1000) / 1000; };
    const score = d => {
      const c = typeof d.cost === 'object' && d.cost ? (d.cost[0] ?? d.cost.base ?? 1) : (d.cost < 0 ? 2 : d.cost);
      const fx = d.fx || [];
      let v = (d.type === 'pow' ? 2.2 : 0) + Math.min(3, +c || 0) * .7 + fx.length * .5 + (d.d || '').length / 45;
      if (fx.some(o => o && o.op === 'fn')) v += .6;
      if (d.ex) v -= .3;
      if (d.retain) v += .3;
      return v + hash(d.id) * .5;
    };
    for (const d of all) {
      if (d.rar === 'basic' || d.rar === 'common') d.tier = 1;
      else if (d.rar !== 'uncommon' && d.rar !== 'rare') d.tier = 0;
    }
    const groups = {};
    for (const d of all) if (d.rar === 'uncommon' || d.rar === 'rare') (groups[d.cls + ':' + d.rar] = groups[d.cls + ':' + d.rar] || []).push(d);
    for (const key in groups) {
      const g = groups[key].sort((a, b) => score(b) - score(a) || (a.id < b.id ? -1 : 1));
      const rare = key.endsWith(':rare');
      const top = Math.round(g.length * (rare ? .3 : .36));
      g.forEach((d, i) => { d.tier = rare ? (i < top ? 5 : 4) : (i < top ? 3 : 2); });
    }
  })();
  E.tierOf = d => (d && d.tier) || 0;
  E.classPool = (rar, cls) => Object.values(Dd.CARDS).filter(d => d.cls === (cls || E.run.cls) && (typeof rar === 'number' ? d.tier === rar && d.rar !== 'basic' : d.rar === rar));
  /* 등급 굴림: 막이 오를수록, 정예·보스일수록 높은 등급 */
  E.rollTier = (elite) => {
    const a = E.run.act, x = E.rng() * 100;
    const t5 = elite ? 3 : .4 + a * .4, t4 = elite ? 9 : 2 + a * 1.4, t3 = elite ? 18 : 8 + a * 1.5, t2 = elite ? 32 : 26;
    return x < t5 ? 5 : x < t5 + t4 ? 4 : x < t5 + t4 + t3 ? 3 : x < t5 + t4 + t3 + t2 ? 2 : 1;
  };
  E.rollRarity = (elite) => E.rollTier(elite);
  E.cardChoices = (n, opts) => {
    opts = opts || {}; const out = []; const used = new Set();
    for (let i = 0; i < n * 8 && out.length < n; i++) {
      const rar = opts.rar === 'rare' ? (E.rng() < .28 ? 5 : 4) : (opts.rar || E.rollTier(opts.elite));
      const d = E.rand(E.classPool(rar)) || (typeof rar === 'number' && rar > 1 ? E.rand(E.classPool(rar - 1)) : null); if (!d || used.has(d.id)) continue; used.add(d.id);
      const upc = E.run.act === 1 ? 0.12 : E.run.act === 2 ? 0.25 : 0;
      out.push({ id: d.id, up: (d.tier || 1) < 4 && E.rng() < upc ? 1 : 0 });
    }
    return out;
  };
  E.rewardCount = () => 3 + (E.has('r_clover') ? 1 : 0) - (E.has('r_star') ? 1 : 0);

  /* ───── 맵 ───── */
  E.ROWS = 13; // 0..11 일반, 12 보스
  E.COLS = 7;
  E.genMap = r => {
    const R = E.ROWS - 1, Cn = E.COLS;
    const nodes = {}; const key = (y, x) => y + ',' + x;
    const edges = [];
    const ensure = (y, x) => nodes[key(y, x)] || (nodes[key(y, x)] = { y, x, t: null, next: [], prev: [] });
    const starts = [];
    for (let p = 0; p < 6; p++) {
      let x = E.ri(0, Cn - 1); if (p === 1) while (starts.includes(x) && starts.length < Cn) x = E.ri(0, Cn - 1);
      starts.push(x);
      for (let y = 0; y < R - 1; y++) {
        const a = ensure(y, x);
        let nx; let tries = 0;
        do { nx = Math.max(0, Math.min(Cn - 1, x + E.ri(-1, 1))); tries++; }
        while (tries < 10 && nx !== x && edges.some(e => e[0] === y && e[1] === nx && e[2] === x)); // 교차 방지
        if (tries >= 10) nx = x;
        const b = ensure(y + 1, nx);
        if (!a.next.includes(nx)) { a.next.push(nx); b.prev.push(x); edges.push([y, x, nx]); }
        x = nx;
      }
      const last = ensure(R - 1, x); last.next = [3];
    }
    const boss = ensure(R, 3); boss.t = 'boss';
    for (const k in nodes) { const n = nodes[k]; if (n.y === R - 1) { n.next = [3]; } }
    // 유형 배정
    const W = { battle: 36, event: 36, elite: 12, rest: 10, shop: 6, ring: 10 }; // v2.7: 미지(?) 칸을 두 배쯤으로
    const roll = (y) => {
      let tot = 0; const ws = {}; for (const t in W) { let w = W[t]; if (y < 4 && (t === 'elite' || t === 'rest')) w = 0; if (y === R - 2 && t === 'rest') w = 0; ws[t] = w; tot += w; }
      let x = E.rng() * tot; for (const t in ws) { x -= ws[t]; if (x <= 0) return t; } return 'battle';
    };
    const order = Object.values(nodes).sort((a, b) => a.y - b.y);
    for (const n of order) {
      if (n.t) continue;
      if (n.y === 0) n.t = 'battle';
      else if (n.y === 6) n.t = 'treasure';
      else if (n.y === R - 1) n.t = 'rest';
      else {
        const parents = n.prev.map(px => nodes[key(n.y - 1, px)]).filter(Boolean);
        for (let i = 0; i < 8; i++) { const t = roll(n.y); if (['elite', 'rest', 'shop', 'ring'].includes(t) && parents.some(p => p.t === t)) continue; n.t = t; break; }
        if (!n.t) n.t = 'battle';
      }
    }
    if (!order.some(n => n.t === 'shop' && n.y > 1 && n.y < R - 1)) { const c = order.filter(n => n.t === 'battle' && n.y > 2 && n.y < R - 1); const s = E.rand(c); if (s) s.t = 'shop'; }
    if (!order.some(n => n.t === 'ring')) { const c = order.filter(n => n.t === 'battle' && n.y > 1 && n.y < 6); const s = E.rand(c); if (s) s.t = 'ring'; }
    // 어느 길로 가도 미지(?) 칸을 적어도 두 번은 만나도록: 미지 칸이 모자란 길의 전투 칸 하나를 미지로 바꿈 (첫 층 제외)
    {
      const nodeAt = (y, x) => nodes[key(y, x)];
      for (let pass = 0; pass < 40; pass++) {
        // best[k] = 그 칸에서 보스까지 가는 길 중 미지 칸이 가장 적은 길의 미지 수, via[k] = 그 길의 다음 칸
        const best = {}, via = {};
        for (const n of order.slice().sort((a, b) => b.y - a.y)) {
          if (n.t === 'boss') { best[key(n.y, n.x)] = 0; continue; }
          let b = Infinity, v = null;
          for (const nx of n.next) { const c = nodeAt(n.y + 1, nx); if (!c) continue; const cb = best[key(c.y, c.x)]; if (cb < b) { b = cb; v = c; } }
          if (b === Infinity) b = 0;
          best[key(n.y, n.x)] = b + (n.t === 'event' ? 1 : 0); via[key(n.y, n.x)] = v;
        }
        const st = order.filter(n => n.y === 0).sort((a, b) => best[key(a.y, a.x)] - best[key(b.y, b.x)])[0];
        if (!st || best[key(st.y, st.x)] >= 2) break;
        const path = []; for (let c = st; c && c.t !== 'boss'; c = via[key(c.y, c.x)]) path.push(c);
        const cand = path.filter(n => n.t === 'battle' && n.y > 0); const pick = E.rand(cand); if (!pick) break;
        pick.t = 'event';
      }
    }
    const act = Dd.ACTS[r.act];
    r.map = { nodes, boss: E.rand(act.boss), done: [] };
    r.pos = null;
    r.fights = 0;
  };
  /* ───── 미지(?) 칸의 사건 고르기 ───── */
  E.eventOk = (e, r) => (!e.act || e.act === r.act + 1) && (!e.cls || e.cls === r.cls) && (!e.when || e.when(r));
  E.eventPool = () => { const r = E.run; r.seenEvents = r.seenEvents || []; return Dd.EVENTS.filter(e => !r.seenEvents.includes(e.id) && E.eventOk(e, r)); };
  // 가끔은 사건 대신 전투('__fight')나 보물('__treasure'). 한 번 본 사건은 다 돌 때까지 다시 나오지 않음. w가 큰 사건(이어지는 이야기의 뒷편 등)은 더 잘 나옴.
  E.pickEvent = () => {
    const r = E.run; const x = E.rng();
    if (x < .07) return '__fight'; if (x < .11) return '__treasure';
    let pool = E.eventPool();
    if (!pool.length) { r.seenEvents = []; pool = E.eventPool(); }
    if (!pool.length) return '__treasure';
    let tot = 0; for (const e of pool) tot += e.w || 1;
    let y = E.rng() * tot, ev = pool[pool.length - 1];
    for (const e of pool) { y -= e.w || 1; if (y <= 0) { ev = e; break; } }
    r.seenEvents.push(ev.id); return ev.id;
  };
  E.reachable = () => {
    const r = E.run, m = r.map; if (!r.pos) return Object.values(m.nodes).filter(n => n.y === 0);
    const cur = m.nodes[r.pos]; if (!cur) return [];
    return cur.next.map(x => m.nodes[(cur.y + 1) + ',' + x]).filter(Boolean);
  };
  E.enterNode = (n) => {
    const r = E.run; r.pos = n.y + ',' + n.x; r.map.done.push(r.pos); r.floor++; r.stats.floors++;
    r.node = { t: n.t, y: n.y };
    return n.t;
  };

  /* ───── 전투 ───── */
  E.P = () => E.c.p;
  E.alive = () => E.c ? E.c.enemies.filter(e => !e.dead) : [];
  const mkEnemy = (id, scale) => {
    const d = Dd.EN[id]; const r = E.run;
    let hp = Array.isArray(d.hp) ? E.ri(d.hp[0], d.hp[1]) : d.hp;
    hp = Math.round(hp * (1 + r.asc * 0.05) * (scale || 1));
    const e = { uid: uid(), id, name: d.name, hp, maxHp: hp, block: 0, st: {}, intent: null, hist: [], t: 0, dead: false, elite: d.elite, boss: d.boss };
    if (d.start) d.start(e);
    return e;
  };
  E.startCombat = (group, kind, opts) => {
    opts = opts || {};
    const r = E.run;
    const p = { isP: true, get hp() { return r.hp; }, set hp(v) { r.hp = v; }, get maxHp() { return r.maxHp; }, block: 0, st: {} };
    const c = E.c = { kind, enemies: [], p, draw: [], hand: [], discard: [], exhaust: [], energy: 0, turn: 0, playedThisTurn: 0, atkThisTurn: 0, over: null, log: [], noReward: opts.noReward, group };
    const sc = opts.scale || (kind === 'ring' && Dd.TUNE && Dd.TUNE.ringHp) || 1;
    for (const id of group) c.enemies.push(mkEnemy(id, sc));
    if (kind === 'ring' && Dd.TUNE && Dd.TUNE.ringStr) { const v = Dd.TUNE.ringStr[Math.min(r.act, Dd.TUNE.ringStr.length - 1)] || 0; if (v) for (const e of c.enemies) e.st.str = (e.st.str || 0) + v; }
    c.draw = E.shuffle(r.deck.map(k => ({ uid: k.uid, id: k.id, up: k.up, src: k })));
    // 선천성 / 봉인된 책은 핸들링 단순화
    for (const e of c.enemies) E.chooseIntent(e);
    E.hook('combatStart');
    emit('combatStart');
    E.startTurn();
  };
  E.maxEnergy = () => 3 + E.run.relics.reduce((s, id) => s + (Dd.RELICS[id].energy || 0), 0);
  E.hook = (name, a, b) => {
    for (const id of E.run.relics) { const f = Dd.RELICS[id][name]; if (f) f(a, b); }
  };
  // 상태에 붙은 범용 반응: ts(턴 시작) te(턴 종료) cp(카드 사용) gain(자원 획득) hurt(체력 잃음)
  const stHook = (h, a, b, k) => { const P = E.c.p; for (const s of Object.keys(P.st)) { const inf = Dd.ST[s]; if (inf && inf[h] && P.st[s]) inf[h](P.st[s], a, b, k); if (E.c.over) return; } };
  E.stHook = stHook;
  // 태엽 포탑: 턴 종료 시 포탑마다 무작위 적에게 피해
  E.turretDmg = () => 3 + (E.c.p.st.tpow || 0);
  E.fireTurrets = (times) => { const P = E.c.p; const n = times || P.st.tur || 0; for (let i = 0; i < n; i++) { const e = E.rand(E.alive()); if (!e) break; emit('turret', { ent: e }); E.deal(P, e, E.turretDmg(), false); E.hook('turretFired', e); stHook('tf', e); if (E.c.over || checkEnd()) return; } };
  // 체력을 대가로 (혈맹)
  E.payHP = (n) => { const P = E.c.p; if (n <= 0) return 0; const l = E.loseHP(P, n, null, 'pay'); E.c.paidThisTurn = (E.c.paidThisTurn || 0) + l; E.c.paid = (E.c.paid || 0) + l; stHook('pay', l); E.hook('paidHP', l); return l; };
  E.curses = () => { const c = E.c; return [...c.hand, ...c.draw, ...c.discard].filter(k => Dd.CARDS[k.id].type === 'curse').length; };
  const TICK = ['weak', 'vuln', 'frail', 'bleed'];
  E.startTurn = () => {
    const c = E.c, P = c.p; if (c.over) return;
    c.turn++; c.playedThisTurn = 0; c.atkThisTurn = 0; c.sklThisTurn = 0; c.paidThisTurn = 0;
    // 내 약화·취약·허약·출혈은 내 턴이 시작될 때 1 줄어듭니다. 직전 적 턴(또는 내 턴 종료 때 손패의 저주)에 새로 걸린 것은 이번에는 줄이지 않아,
    // '취약 1'이 다음 적 공격까지, '약화 1'이 다음 내 턴까지 실제로 작동합니다. (예전에는 내 턴 종료 때 줄어 1짜리가 아무 효과 없이 사라졌음)
    if (c.turn > 1) for (const s of TICK) if (P.st[s]) { if (c.fresh && c.fresh[s]) continue; P.st[s]--; if (!P.st[s]) delete P.st[s]; }
    c.fresh = null; c.late = 0;
    if (P.st.keepBlock) { P.st.keepBlock--; if (!P.st.keepBlock) delete P.st.keepBlock; } else P.block = 0;
    delete P.st.veil;
    c.energy = E.maxEnergy();
    tickBurn(P); if (checkEnd()) return;
    // 파워
    if (P.st.pw_burnWill) for (const e of E.alive()) E.apply(e, 'burn', P.st.pw_burnWill);
    if (P.st.pw_bless) E.apply(P, 'rad', P.st.pw_bless);
    if (P.st.pw_lord) E.addCard('s_shard', 'hand', P.st.pw_lord);
    stHook('ts');
    let n = 5 + E.run.relics.reduce((s, id) => s + (Dd.RELICS[id].drawBonus || 0), 0);
    if (c.turn === 1 && E.has('r_tome')) n += 2;
    E.draw(n);
    if (c.turn === 1 && E.has('r_tome')) for (const k of c.hand.slice(-2)) k.tmp0 = 1;
    E.hook('turnStart');
    checkEnd();
    emit('turnStart', { turn: c.turn });
  };
  const tickBurn = (ent) => {
    const b = ent.st.burn; if (!b) return;
    E.loseHP(ent, b, null, 'burn');
    if (!ent.isP && E.c.p.st.pw_eternal) return;
    ent.st.burn = b - 1; if (ent.st.burn <= 0) delete ent.st.burn;
  };
  E.draw = (n) => {
    const c = E.c;
    for (let i = 0; i < n; i++) {
      if (c.hand.length >= 10) break;
      if (!c.draw.length) { if (!c.discard.length) break; c.draw = E.shuffle(c.discard); c.discard = []; emit('shuffle'); }
      const k = c.draw.pop(); c.hand.push(k); emit('draw', { k });
    }
  };
  E.addCard = (id, to, n, up) => {
    const c = E.c; if (!c) return;
    for (let i = 0; i < (n || 1); i++) {
      const k = { uid: uid(), id, up: up ? 1 : 0, temp: 1 };
      if (to === 'hand') { if (c.hand.length < 10) c.hand.push(k); else c.discard.push(k); }
      else if (to === 'draw') c.draw.splice(Math.floor(E.rng() * (c.draw.length + 1)), 0, k);
      else c.discard.push(k);
    }
    emit('cardsAdded', { id, to, n });
  };
  E.discardRandom = (n) => { const c = E.c; for (let i = 0; i < n && c.hand.length; i++) { const j = Math.floor(E.rng() * c.hand.length); c.discard.push(c.hand.splice(j, 1)[0]); } };
  E.gainEnergy = n => { E.c.energy += n; emit('energy'); };
  E.cost = (k) => {
    const d = Dd.CARDS[k.id]; let cst = val(d.cost, k.up);
    if (k.tmp0 && cst > 0) cst = 0;
    return cst;
  };
  E.canPlay = (k) => {
    const c = E.c, d = Dd.CARDS[k.id]; if (!c || c.over) return false;
    if (d.unp) return false; const cst = E.cost(k);
    if (d.hp && c.p.hp <= val(d.hp, k.up)) return false;
    return cst < 0 ? true : c.energy >= cst;
  };
  E.needsTarget = k => !!Dd.CARDS[k.id].tgt;

  // 피해 계산
  E.calcAtk = (src, tgt, base) => {
    let d = base + (src.st.str || 0);
    if (src.isP && tgt && tgt.st.frozen && src.st.pw_shatter) d += src.st.pw_shatter;
    if (src.st.weak) d *= 0.75;
    if (tgt && tgt.st.vuln) d *= 1.5;
    return Math.max(0, Math.floor(d));
  };
  E.calcBlock = (base) => { const P = E.c.p; let b = base + (P.st.dex || 0); if (P.st.frail) b *= 0.75; return Math.max(0, Math.floor(b)); };
  E.block = (ent, v, fromCard) => { const b = fromCard ? E.calcBlock(v) : v; if (b <= 0) return; ent.block += b; emit('block', { ent, v: b }); };
  E.heal = (ent, v) => { if (v <= 0) return; const before = ent.hp; ent.hp = Math.min(ent.maxHp, ent.hp + v); const h = ent.hp - before; if (h > 0) emit('heal', { ent, v: h }); };
  E.loseHP = (ent, v, src, kind) => {
    if (ent.dead || v <= 0) return 0;
    const l = Math.min(ent.hp, v); ent.hp -= v; if (ent.hp < 0) ent.hp = 0;
    emit('hit', { ent, v, blocked: 0, kind: kind || 'lose' });
    if (!ent.isP) E.run.stats.dmgDealt += l;
    afterHurt(ent);
    return l;
  };
  const afterHurt = (ent) => {
    if (ent.isP) {
      if (ent.hp <= 0) {
        if (E.has('r_phoenix') && !E.run.rs.phoenixUsed) { E.run.rs.phoenixUsed = 1; ent.hp = Math.floor(ent.maxHp * 0.4); emit('revive'); return; }
        return;
      }
      E.hook('hurt'); stHook('hurt');
      return;
    }
    const d = Dd.EN[ent.id];
    if (ent.hp > 0 && ent.st.doom && ent.st.doom >= ent.hp && !ent._dm) { ent._dm = 1; E.loseHP(ent, ent.hp, E.c.p, 'doom'); ent._dm = 0; return; }
    if (ent.hp > 0 && ent.st.split && d.onHalf && ent.hp * 2 <= ent.maxHp) { delete ent.st.split; d.onHalf(ent); return; }
    if (ent.hp <= 0 && !ent.dead) { ent.dead = true; E.run.stats.kills++; emit('die', { ent }); E.hook('enemyDied', ent); stHook('kill', ent); if (d.boss && ent.id === E.c.group[0]) for (const o of E.alive()) { o.dead = true; o.hp = 0; emit('die', { ent: o }); } }
  };
  // 일반 피해 (공격이면 힘/취약 이미 반영된 값)
  E.deal = (src, tgt, amount, attack) => {
    if (!tgt || tgt.dead) return 0;
    if (attack && tgt.st.veil) { tgt.st.veil--; if (!tgt.st.veil) delete tgt.st.veil; emit('veil', { ent: tgt }); return 0; }
    if (attack && tgt.st.curl && !tgt.isP) { E.block(tgt, tgt.st.curl); delete tgt.st.curl; }
    let a = amount; const blocked = Math.min(tgt.block, a); tgt.block -= blocked; a -= blocked;
    let lost = 0;
    if (a > 0) { lost = Math.min(tgt.hp, a); tgt.hp -= a; if (tgt.hp < 0) tgt.hp = 0; }
    emit('hit', { ent: tgt, v: a, blocked, kind: attack ? 'atk' : 'dmg', src });
    if (!tgt.isP) E.run.stats.dmgDealt += lost;
    if (attack && a > 0 && tgt.st.bleed && tgt.hp > 0) { const b = tgt.st.bleed; const l2 = Math.min(tgt.hp, b); tgt.hp -= b; if (tgt.hp < 0) tgt.hp = 0; lost += l2; emit('hit', { ent: tgt, v: b, blocked: 0, kind: 'bleed' }); }
    afterHurt(tgt);
    if (attack && src && tgt.st.thorns && !src.dead) E.deal(tgt, src, tgt.st.thorns, false);
    return lost;
  };
  // 플레이어가 대상에게 공격
  E.hit = (tgt, base) => {
    if (!tgt || tgt.dead) return 0;
    const P = E.c.p;
    if (P.st.pw_bloodRite && tgt.st.bleed) tgt.st.bleed += P.st.pw_bloodRite;
    const l = E.deal(P, tgt, E.calcAtk(P, tgt, base), true);
    E.hook('attackHit', tgt);
    return l;
  };
  E.apply = (tgt, s, v, src) => {
    if (!tgt || tgt.dead || !v) return;
    const info = Dd.ST[s] || {};
    const isDebuff = info.debuff || (s === 'str' && v < 0) || (s === 'dex' && v < 0);
    if (isDebuff && tgt.st.ward) { tgt.st.ward--; if (!tgt.st.ward) delete tgt.st.ward; emit('ward', { ent: tgt }); return; }
    if (s === 'burn' && !tgt.isP && E.has('r_crystal')) v += 1;
    if (s === 'chill' && !tgt.isP && E.c.p.st.pw_deepcold) v += E.c.p.st.pw_deepcold;
    if (tgt.isP && E.c.late && v > 0 && !tgt.st[s] && TICK.includes(s)) (E.c.fresh = E.c.fresh || {})[s] = 1;
    tgt.st[s] = (tgt.st[s] || 0) + v;
    // 끝없이 쌓여 전투가 끝나지 않게 되는 상태의 상한 (D.ST[s].max: 내 상태, D.ST[s].emax: 적 상태)
    { const cap = tgt.isP ? info.max : info.emax; if (cap && tgt.st[s] > cap) { v -= tgt.st[s] - cap; tgt.st[s] = cap; } }
    if (tgt.st[s] === 0) delete tgt.st[s];
    emit('status', { ent: tgt, s, v });
    if (s === 'chill' && !tgt.isP) { const th = E.freezeAt(tgt); if (tgt.st.chill >= th && !tgt.st.frozen && !tgt.st.thawed) { delete tgt.st.chill; tgt.st.frozen = 1; emit('status', { ent: tgt, s: 'frozen', v: 1 }); emit('freeze', { ent: tgt }); E.hook('frozen', tgt); stHook('frz', tgt); } }
    if (tgt.isP && v > 0) stHook('gain', s, v);
    if (s === 'doom' && !tgt.isP) E.checkDoom(tgt);
    if (s === 'rad' && tgt.isP && v > 0 && tgt.st.pw_dawn) E.block(tgt, tgt.st.pw_dawn);
  };
  // 녹은 뒤 행동을 마친 적: 그사이 쌓인 냉기가 기준을 넘었으면 이제 얼림
  E.refreeze = e => { const th = E.freezeAt(e); if (!e.dead && !e.st.frozen && (e.st.chill || 0) >= th) { delete e.st.chill; e.st.frozen = 1; emit('status', { ent: e, s: 'frozen', v: 1 }); emit('freeze', { ent: e }); E.hook('frozen', e); stHook('frz', e); } };
  E.freezeAt = e => { const d = Dd.EN[e.id]; return d.boss ? 24 : d.elite ? 16 : 10; };
  // 파멸: 수치가 남은 체력 이상이 되면 즉시 쓰러집니다.
  E.checkDoom = e => { if (!e.dead && e.st.doom && e.st.doom >= e.hp) { emit('doomed', { ent: e }); E.loseHP(e, e.hp, E.c.p, 'doom'); } };
  E.summon = (id, n) => {
    const c = E.c;
    for (let i = 0; i < n; i++) { if (E.alive().length >= 5) break; const e = mkEnemy(id); E.chooseIntent(e); c.enemies.push(e); emit('summon', { ent: e }); }
  };
  E.splitEnemy = (e, id) => {
    const c = E.c; const hp = e.hp; e.dead = true; e.hp = 0; emit('die', { ent: e, split: 1 });
    for (let i = 0; i < 2; i++) { const n = mkEnemy(id); n.maxHp = Math.max(8, Math.floor(hp * 0.6)); n.hp = n.maxHp; E.chooseIntent(n); c.enemies.push(n); emit('summon', { ent: n }); }
  };

  // 카드 사용
  E.play = (k, target, opt) => {
    const c = E.c; if (!c || c.over) return false;
    const i = c.hand.indexOf(k); if (i < 0 || !E.canPlay(k)) return false;
    const d = Dd.CARDS[k.id];
    if (d.tgt && (!target || target.dead)) { target = E.alive()[0]; if (!target) return false; }
    let cst = E.cost(k), x = 0;
    if (cst < 0) { x = c.energy; c.energy = 0; } else c.energy -= cst;
    if (d.hp) E.payHP(val(d.hp, k.up));
    c.hand.splice(i, 1);
    emit('play', { k, target });
    const reps = (d.type === 'atk' && c.p.st.echo) ? 2 : 1;
    if (reps > 1) { c.p.st.echo--; if (!c.p.st.echo) delete c.p.st.echo; }
    for (let rep = 0; rep < reps; rep++) {
      if (d.tgt && (!target || target.dead)) target = E.alive()[0];
      if (!target && d.tgt) break;
      const ctx = { card: k, up: k.up, target, x, c, P: c.p };
      for (const op of d.fx) { if (c.over) break; runOp(op, ctx); if (!E.alive().length) break; }
    }
    c.playedThisTurn++; if (d.type === 'atk') c.atkThisTurn++; if (d.type === 'skl') c.sklThisTurn++;
    E.run.stats.cards++;
    // 파워·유물 반응
    const P = c.p;
    if (d.type === 'atk' && P.st.pw_avatar) for (const e of E.alive()) E.apply(e, 'burn', P.st.pw_avatar);
    if (cst === 0 && P.st.pw_assassin) { const e = E.rand(E.alive()); if (e) E.deal(P, e, P.st.pw_assassin, false); }
    if (P.st.pw_thousand) for (const e of E.alive()) E.deal(P, e, P.st.pw_thousand, false);
    if (d.type === 'skl') for (const e of E.alive()) if (e.st.enrage) E.apply(e, 'str', e.st.enrage);
    stHook('cp', d, cst, k);
    E.hook('cardPlayed', { def: d, k });
    // 목적지
    const ex = d.ex !== undefined ? val(d.ex, k.up) : 0;
    if (d.type === 'pow') { /* 사라짐 */ } else if (ex) { c.exhaust.push(k); emit('exhaust', { k }); } else c.discard.push(k);
    checkEnd();
    emit('played', { k });
    return true;
  };
  const runOp = (op, x) => {
    const up = x.up, V = v => val(v, up), P = x.P;
    switch (op.op) {
      case 'dmg': {
        const hits = V(op.hits || 1);
        for (let h = 0; h < hits; h++) {
          if (h) emit('beat');
          const ts = op.all ? E.alive() : op.rand ? [E.rand(E.alive())] : [x.target];
          for (const t of ts) if (t && !t.dead) E.hit(t, V(op.v));
          if (!E.alive().length) break;
        }
        break;
      }
      case 'block': E.block(P, V(op.v), true); break;
      case 'apply': { const ts = op.all ? E.alive() : [x.target]; for (const t of ts) E.apply(t, op.s, V(op.v), P); break; }
      case 'self': E.apply(P, op.s, V(op.v)); break;
      case 'draw': E.draw(V(op.v)); break;
      case 'energy': E.gainEnergy(V(op.v)); break;
      case 'heal': E.heal(P, V(op.v)); break;
      case 'add': E.addCard(op.id, op.to, V(op.n), op.up); break;
      case 'fn': op.f(x, up); break;
    }
  };
  E.usePotion = (slot, target) => {
    const r = E.run, id = r.potions[slot]; if (!id) return false;
    const d = Dd.POTIONS[id];
    if (!E.c || E.c.over) { if (!d.any) return false; r.potions[slot] = null; r.hp = Math.min(r.maxHp, r.hp + Math.floor(r.maxHp * 0.25)); emit('potion'); return true; }
    if (d.tgt && (!target || target.dead)) target = E.alive()[0];
    r.potions[slot] = null; d.use(target); emit('potion', { used: id }); checkEnd(); return true;
  };

  E.endTurn = () => {
    const c = E.c, P = c.p; if (c.over) return;
    c.late = 1; // 여기서부터 다음 내 턴 시작까지 내게 새로 걸리는 약화류는 '방금 걸린 것'
    // 손패 처리
    const keep = [];
    for (const k of c.hand) {
      const d = Dd.CARDS[k.id];
      if (d.endHand) d.endHand();
      if (d.eth) { c.exhaust.push(k); continue; }
      if (d.retain) { keep.push(k); continue; }
      c.discard.push(k);
    }
    for (const k of c.hand) delete k.tmp0;
    c.hand = keep;
    if (P.st.pw_heatArmor) E.block(P, P.st.pw_heatArmor);
    stHook('te');
    if (P.st.tur) E.fireTurrets();
    if (P.st.plate) E.block(P, P.st.plate);
    E.hook('turnEnd');
    if (P.st.regen) { E.heal(P, P.st.regen); }
    emit('endTurn');
    checkEnd();
  };
  // 적 턴은 UI가 하나씩 호출 (애니메이션용)
  E.enemyTurnStart = (e) => { if (e.dead || E.c.over) return false; e.block = 0; tickBurn(e); E.checkDoom(e); checkEnd(); return !e.dead && !E.c.over; };
  E.enemyAct = (e) => {
    const c = E.c; if (e.dead || c.over) return;
    const d = Dd.EN[e.id]; const P = c.p;
    if (e.st.frozen) { delete e.st.frozen; e.st.thawed = 1; /* 방금 녹은 적은 다음 행동을 마칠 때까지 다시 얼지 않음 (계속 얼려 아무것도 못 하게 하는 일 방지) */ emit('thaw', { ent: e }); for (const s of ['weak', 'vuln', 'frail']) if (e.st[s]) { e.st[s]--; if (!e.st[s]) delete e.st[s]; } if (e.st.bleed) { e.st.bleed--; if (!e.st.bleed) delete e.st.bleed; } checkEnd(); return; }
    const m = d.moves[e.intent];
    e.hist.push(e.intent); e.t++;
    emit('enemyAct', { ent: e, m });
    if (m.atk) { const hits = m.hits || 1; for (let i = 0; i < hits; i++) { if (P.hp <= 0 || e.dead) break; if (i) emit('beat'); E.deal(e, P, E.calcAtk(e, P, m.atk), true); if (P.st.frost && !e.dead) E.apply(e, 'chill', P.st.frost); } }
    if (e.dead || c.over) { checkEnd(); return; }
    if (m.block) E.block(e, m.block);
    if (m.buff) for (const s in m.buff) E.apply(e, s, m.buff[s]);
    if (m.debuff) for (const s in m.debuff) E.apply(P, s, m.debuff[s]);
    if (m.add) E.addCard(m.add[0], m.add[2], m.add[1]);
    if (m.heal) E.heal(e, m.heal);
    if (m.fn) m.fn(e);
    // 자기 턴 종료: 디버프 감소
    for (const s of ['weak', 'vuln', 'frail']) if (e.st[s]) { e.st[s]--; if (!e.st[s]) delete e.st[s]; }
    if (e.st.bleed) { e.st.bleed--; if (!e.st.bleed) delete e.st.bleed; }
    if (e.st.plate) E.block(e, e.st.plate);
    if (e.st.grow) E.apply(e, 'str', e.st.grow);
    if (e.st.regen) E.heal(e, e.st.regen);
    if (e.st.thawed) { delete e.st.thawed; E.refreeze(e); }
    E.chooseIntent(e);
    checkEnd();
  };
  E.chooseIntent = (e) => { const d = Dd.EN[e.id]; e.intent = d.ai(e, e.t, E.rng); };
  E.intentInfo = (e) => {
    const d = Dd.EN[e.id]; const m = d.moves[e.intent]; if (!m) return null;
    if (e.st.frozen) return { n: '얼어붙음 (행동 못 함)', kinds: ['frozen'] };
    const o = { n: m.n, kinds: [] };
    if (m.atk) { o.dmg = E.calcAtk(e, E.c.p, m.atk); o.hits = m.hits || 1; o.kinds.push('atk'); }
    if (m.block) o.kinds.push('def');
    if (m.buff || m.fn || m.heal) o.kinds.push('buff');
    if (m.debuff || m.add) o.kinds.push('debuff');
    return o;
  };
  E.runEnemyTurn = () => { // 동기 버전 (테스트용)
    for (const e of E.c.enemies.slice()) { if (E.enemyTurnStart(e)) E.enemyAct(e); if (E.c.over) return; }
    if (!E.c.over) E.startTurn();
  };
  const checkEnd = () => {
    const c = E.c; if (!c || c.over) return !!(c && c.over);
    if (c.p.hp <= 0) { c.over = 'lose'; E.run.over = 'lose'; emit('combatEnd', { win: false }); return true; }
    if (!E.alive().length) {
      c.over = 'win';
      E.hook('combatEnd');
      emit('combatEnd', { win: true });
      return true;
    }
    return false;
  };
  E.checkEnd = checkEnd;

  /* 전투 보상 */
  E.makeRewards = () => {
    const r = E.run, c = E.c, kind = c.kind;
    const rw = { gold: 0, cards: null, potion: null, relic: null, relic2: null };
    if (kind === 'boss') rw.gold = E.ri(95, 110);
    else if (kind === 'elite') rw.gold = E.ri(28, 38);
    else if (kind === 'ring') rw.gold = E.ri(8, 15);
    else rw.gold = E.ri(12, 20);
    if (kind === 'elite') { r.stats.elites++; rw.relic = E.randomRelicId(); if (E.has('r_blackstar')) { r.relics.push('__tmp'); rw.relic2 = E.randomRelicId(); r.relics.pop(); if (rw.relic2 === rw.relic) rw.relic2 = null; } }
    if (kind === 'boss') r.stats.bosses++;
    if (kind !== 'ring' || E.rng() < 0.4) rw.cards = E.cardChoices(E.rewardCount(), { elite: kind === 'elite' || kind === 'boss', rar: kind === 'boss' ? 'rare' : null });
    if (E.rng() * 100 < r.potionChance && kind !== 'boss') { rw.potion = E.randomPotionId(); r.potionChance = Math.max(10, r.potionChance - 10); } else r.potionChance = Math.min(90, r.potionChance + 10);
    return rw;
  };
  E.endCombatCleanup = () => { E.c = null; };
  /* 전투 상태를 JSON으로 옮길 수 있는 값으로 뜨고(snapCombat) 되살립니다(restoreCombat).
     전투 중에 앱을 닫았다 열어도 적 체력·손패·뽑을 카드·상태가 그대로 이어지게 하는 데 씁니다. */
  const cloneV = v => { if (v === null || typeof v !== 'object') return v; if (Array.isArray(v)) return v.map(cloneV); const o = {}; for (const k in v) { if (k === 'src' || typeof v[k] === 'function') continue; o[k] = cloneV(v[k]); } return o; };
  E.snapCombat = () => {
    const c = E.c; if (!c) return null; const o = { v: 1 };
    for (const k in c) { if (k === 'p') continue; o[k] = cloneV(c[k]); }
    const p = {}; for (const k of Object.keys(c.p)) { if (k === 'hp' || k === 'maxHp') continue; p[k] = cloneV(c.p[k]); } o.p = p;
    return o;
  };
  E.restoreCombat = (s) => {
    const r = E.run; if (!s || !r || !Array.isArray(s.enemies) || !s.p) return false;
    for (const e of s.enemies) if (!Dd.EN[e.id]) return false;
    for (const pile of ['draw', 'hand', 'discard', 'exhaust']) { if (!Array.isArray(s[pile])) return false; for (const k of s[pile]) if (!Dd.CARDS[k.id]) return false; }
    const c = {}; for (const k in s) { if (k === 'p' || k === 'v') continue; c[k] = cloneV(s[k]); }
    const p = { isP: true, get hp() { return r.hp; }, set hp(v) { r.hp = v; }, get maxHp() { return r.maxHp; } };
    for (const k in s.p) if (k !== 'isP') p[k] = cloneV(s.p[k]);
    if (!p.st) p.st = {}; if (typeof p.block !== 'number') p.block = 0;
    for (const pile of ['draw', 'hand', 'discard', 'exhaust']) for (const k of c[pile]) { const src = r.deck.find(d => d.uid === k.uid); if (src) k.src = src; }
    c.p = p; E.c = c; return true;
  };

  E.encounter = (type) => {
    const r = E.run, act = Dd.ACTS[r.act];
    if (type === 'boss') return [r.map.boss];
    if (type === 'elite') return E.rand(act.elite);
    r.fights = (r.fights || 0) + 1;
    return E.rand(r.fights <= 2 ? act.weak : act.strong);
  };

  /* ───── 고리 탐험 (Ring) ───── */
  E.newRing = () => {
    const r = E.run, act = Dd.ACTS[r.act];
    const items = [];
    const nM = 3 + (r.act >= 1 ? 1 : 0);
    for (let i = 0; i < nM; i++) items.push({ t: 'mon', id: E.rand(act.ring) });
    items.push({ t: 'gold', v: E.ri(25, 45) }, { t: 'gold', v: E.ri(15, 30) });
    items.push({ t: 'potion' });
    items.push({ t: E.rand(['shrine', 'fountain']) });
    items.push({ t: 'cache' });
    items.push({ t: E.rand(['trap', 'curse', 'trap']) });
    if (E.rng() < 0.5) items.push({ t: 'guard', id: E.rand(act.elite)[0] });
    else items.push({ t: 'oil' });
    E.shuffle(items);
    for (const it of items) it.uid = uid();
    r.ring = { items, pos: 0, oil: 6 + (E.has('r_compass') ? 3 : 0), steps: 0, exitShown: false, log: [] };
    return r.ring;
  };
  E.ringFront = () => { const g = E.run.ring, n = g.items.length; if (!n) return [null, null]; if (n === 1) return [null, g.items[0]]; return [g.items[(g.pos - 1 + n) % n], g.items[g.pos % n]]; };
  E.ringTake = (side) => { // side: 0 왼쪽, 1 오른쪽. 반환: 아이템 (제거됨)
    const g = E.run.ring, n = g.items.length; if (!n) return null;
    let idx = side === 0 ? (g.pos - 1 + n) % n : g.pos % n; if (n === 1) idx = 0;
    const it = g.items.splice(idx, 1)[0];
    if (side === 0) g.pos = idx; else g.pos = idx; // 오른쪽을 가져가면 다음 오른쪽이 같은 index로 당겨짐
    if (g.items.length) g.pos = ((g.pos % g.items.length) + g.items.length) % g.items.length;
    g.steps++;
    if (g.oil > 0) g.oil--; else E.hurtRunReal(3);
    if (g.steps >= 3 && !g.exitShown) { g.exitShown = true; g.items.splice(Math.min(g.pos + 2, g.items.length), 0, { t: 'exit', uid: uid() }); }
    return it;
  };
  E.hurtRunReal = (n) => { const r = E.run; r.hp -= n; if (r.hp <= 0) { r.hp = 0; } };

  /* ───── 상점 ───── */
  E.price = (base) => Math.round(base * (E.has('r_pouch') ? 0.8 : 1) * (0.92 + E.rng() * 0.16));
  E.newShop = () => {
    const r = E.run; const s = { cards: [], relics: [], potions: [], removed: false };
    const rs = [1, 1, 2, E.rng() < .5 ? 2 : 3, E.rng() < .14 ? 5 : E.rng() < .5 ? 4 : 3];
    const TP = [0, 50, 75, 105, 150, 220];
    const used = new Set();
    for (const rar of rs) { const p = E.classPool(rar).filter(d => !used.has(d.id)); const d = E.rand(p) || E.rand(E.classPool(Math.max(1, rar - 1)).filter(d => !used.has(d.id))); if (!d) continue; used.add(d.id); s.cards.push({ id: d.id, up: 0, price: E.price(TP[rar]) }); }
    const neu = E.shuffle(Object.values(Dd.CARDS).filter(d => d.cls === 'n')).slice(0, 2);
    for (const d of neu) s.cards.push({ id: d.id, up: 0, price: E.price([0, 60, 85, 115, 160, 230][d.tier || 1]), neutral: 1 });
    if (s.cards.length) s.cards[E.ri(0, Math.min(4, s.cards.length - 1))].sale = 1;
    for (const k of s.cards) if (k.sale) k.price = Math.round(k.price / 2);
    for (let i = 0; i < 3; i++) { r.relics.push('__x' + i); }
    const rr = []; for (let i = 0; i < 3; i++) { const id = E.randomRelicId(); if (id && !rr.includes(id)) rr.push(id); }
    r.relics = r.relics.filter(x => !x.startsWith('__x'));
    for (const id of rr) { const rar = Dd.RELICS[id].rar; s.relics.push({ id, price: E.price(rar === 'common' ? 150 : rar === 'uncommon' ? 230 : 300) }); }
    for (let i = 0; i < 3; i++) s.potions.push({ id: E.randomPotionId(), price: E.price(55) });
    s.removeCost = r.removeCost;
    return s;
  };

  /* 기타 */
  E.transformCard = (r, k) => {
    const d = Dd.CARDS[k.id]; const pool = Object.values(Dd.CARDS).filter(x => x.cls === r.cls && x.rar !== 'basic' && x.rar !== 'token' && x.id !== k.id);
    const n = E.rand(pool); k.id = n.id; k.up = 0; return n;
  };
  E.nextAct = () => {
    const r = E.run; r.act++;
    if (r.act >= Dd.ACTS.length) { r.over = 'win'; return false; }
    const heal = r.asc >= 5 ? Math.floor((r.maxHp - r.hp) * 0.75) : r.maxHp - r.hp; r.hp += heal;
    E.genMap(r); return true;
  };
  E.bossRelicChoices = () => E.shuffle(Object.values(Dd.RELICS).filter(x => x.rar === 'boss' && (!x.cls || x.cls === E.run.cls) && !E.run.relics.includes(x.id))).slice(0, 3).map(x => x.id);
  E.score = () => { const r = E.run, s = r.stats; return s.floors * 5 + s.kills * 3 + s.elites * 20 + s.bosses * 60 + r.gold + (r.over === 'win' ? 300 + r.asc * 50 : 0); };

  if (isNode) module.exports = E;
  return E;
})();
