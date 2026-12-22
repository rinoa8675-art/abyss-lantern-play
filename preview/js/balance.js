'use strict';
/* 심연의 등불 — 밸런스 조정 (v2.8.0에서 시작, v2.9.0에서 일반 전투·보스를 더 어렵게).
   원래 데이터(js/data.js, cls_*.js, cards_*.js, enemies_more.js) 위에 덧씌우는 층입니다. 수치를 한곳에서 보고 고칠 수 있게 따로 두었습니다.
   index.html과 test/load.js에서 데이터 파일들 다음, 엔진 앞에 불러옵니다. */
(function () {
  const Dd = (typeof module !== 'undefined' && typeof D === 'undefined') ? require('./data.js') : D;
  const T = Dd.TUNE = { v: '2.9.0' };

  /* ───── 1. 끝없이 쌓이던 상태의 상한 ─────
     결정이 끝없이 쌓여 긴 전투에서 피해를 전혀 안 받게 되고, 적의 재생이 끝없이 쌓여 전투가 끝나지 않던 문제. (엔진 E.apply가 max/emax를 지킴) */
  Dd.ST.cry.max = 10;      // 내 결정
  Dd.ST.plate.max = 10;    // 내 갑주
  Dd.ST.regen.emax = 6;    // 적의 재생
  Dd.ST.thorns.emax = 6;   // 적의 가시
  Dd.KW['결정'] = '서리 술사가 모으는 힘. 턴 종료 시 결정 1마다 방어도 1. 일부 카드가 소모해 위력을 높입니다. 최대 10.';
  Dd.KW['갑주'] = '턴 종료 시 수치만큼 방어도를 얻습니다. 내 갑주는 최대 10.';
  Dd.ST.cry.d = v => `턴 종료 시 방어도 ${v}. 일부 카드가 소모합니다. (최대 ${Dd.ST.cry.max})`;
  Dd.ST.regen.d = v => `턴 종료 시 체력 ${v} 회복. (적의 재생은 최대 ${Dd.ST.regen.emax})`;
  Dd.KW['가시'] = '공격받을 때마다 공격자에게 수치만큼 피해를 줍니다. 적의 가시는 최대 6.';
  Dd.KW['취약'] = '공격으로 받는 피해가 50% 늘어납니다. 턴이 지날 때마다 1 줄어듭니다.';
  Dd.KW['약화'] = '공격으로 주는 피해가 25% 줄어듭니다. 턴이 지날 때마다 1 줄어듭니다.';
  Dd.KW['허약'] = '카드로 얻는 방어도가 25% 줄어듭니다. 턴이 지날 때마다 1 줄어듭니다.';
  Dd.KW['출혈'] = '공격으로 체력이 깎일 때마다 출혈 수치만큼 체력을 더 잃습니다. 턴이 지날 때마다 1 줄어듭니다.';

  /* ───── 2. 적 ─────
     점검 결과: 일반 전투는 평균 3~4턴에 체력을 2~3%만 잃고(고리 안 전투는 오히려 회복), 2·3막 보스는 절반 넘게 지는 벽.
     일반 적은 체력·공격을 올리고, 2·3막 보스는 내리고, 정예는 막마다 비슷한 부담이 되게 맞춥니다. */
  const EN = Dd.EN, ACT = Dd.ACTS;
  const rnd = Math.round;
  const mulHp = (d, m) => { d.hp = Array.isArray(d.hp) ? d.hp.map(v => rnd(v * m)) : rnd(d.hp * m); };
  const mulAtk = (d, m) => { for (const k in d.moves) { const mv = d.moves[k]; if (mv.atk) mv.atk = Math.max(mv.atk + (m > 1 && mv.atk >= 5 ? 1 : 0), rnd(mv.atk * m)); } };
  // 막별 일반 적 (약한·강한 조우와 고리 탐험에 나오는 적 + 갈라져 나오는 작은 촉수)
  const normalsOf = i => { const s = new Set(); for (const key of ['weak', 'strong']) for (const g of ACT[i][key]) for (const id of g) s.add(id); for (const id of ACT[i].ring) s.add(id); if (i === 2) s.add('tentlet'); return [...s].filter(id => EN[id] && !EN[id].elite && !EN[id].boss); };
  // (점검용) node에서 AL_TUNE='{"n":[[체력,공격]×3],"rh":고리 체력,"rs":[고리 힘×3],"b":[[체력,공격]×3]}' 을 주면 아래 값을 바꿔 자동 플레이로 비교할 수 있습니다. 브라우저에서는 쓰이지 않습니다.
  const OV = (typeof process !== 'undefined' && process.env && process.env.AL_TUNE) ? JSON.parse(process.env.AL_TUNE) : {};
  // v2.8.0: 체력 1.25배·공격 1.15배 → 그래도 일반 전투에서 체력을 4~7%만 잃어, v2.9.0에서 더 올림 (원래 수치 기준 배수)
  T.normal = [{ hp: 1.35, atk: 1.28 }, { hp: 1.35, atk: 1.25 }, { hp: 1.38, atk: 1.3 }];
  if (OV.n) T.normal = OV.n.map(a => ({ hp: a[0], atk: a[1] }));
  // 고리 탐험 안의 적: 한 마리씩 나와 체력을 거의 안 잃던 전투. 체력을 더 올리고, 어둠 속에서 힘을 얻은 채 나옴(막마다 +1)
  T.ringHp = 1.6; T.ringStr = [2, 2, 3];
  if (OV.rh) T.ringHp = OV.rh; if (OV.rs) T.ringStr = OV.rs;
  const done = new Set();
  for (let i = 0; i < ACT.length; i++) for (const id of normalsOf(i)) { if (done.has(id)) continue; done.add(id); mulHp(EN[id], T.normal[i].hp); mulAtk(EN[id], T.normal[i].atk); }
  // 개별 조정: { hp: 배수 또는 [최소, 최대], atk: 배수, moves: { 행동: { 바꿀 값 } }, start: 시작 상태 }
  const tune = (id, o) => {
    const d = EN[id]; if (!d) throw new Error('balance: 적 없음 ' + id);
    if (o.hp) { if (Array.isArray(o.hp) || o.hp > 10) d.hp = o.hp; else mulHp(d, o.hp); }
    if (o.atk) mulAtk(d, o.atk);
    if (o.moves) for (const k in o.moves) { if (!d.moves[k]) throw new Error('balance: 행동 없음 ' + id + '.' + k); Object.assign(d.moves[k], o.moves[k]); }
    if (o.start !== undefined) d.start = o.start;
  };
  T.tune = tune;
  /* 1막 정예: 멧돼지 군주·허수아비 왕은 체력 절반을 잃던 적, 거목 파수꾼·가시 수호자는 재생·가시가 쌓여 끝나지 않던 적 */
  tune('boarlord', { hp: [84, 88], moves: { trample: { atk: 14 }, tusk: { atk: 7 }, roar: { buff: { str: 1 }, block: 10 } } });
  tune('scareking', { hp: [72, 76], moves: { harvest: { atk: 4 }, burn: { atk: 6, debuff: { burn: 2 } }, caw: { n: '까마귀 부르기', fn: e => { if (E.alive().filter(a => a.id === 'crow').length < 2) E.summon('crow', 1); }, block: 8 } } });
  tune('elder', { moves: { sap: { block: 12, buff: { regen: 1 } } }, start: e => { e.st.plate = 2; } });
  tune('thornk', { moves: { bloom: { buff: { thorns: 1 }, block: 12 } } });
  /* 2막 정예: 1막보다 쉬웠음 (패배 7%, 체력 손실 18%) */
  for (const id of ['twinsp', 'bigjelly', 'dollqueen', 'coralgiant']) tune(id, { hp: 1.15, atk: 1.1 });
  /* 3막 정예 */
  tune('twinstar', { hp: [98, 104], moves: { flare: { atk: 14 }, rain: { atk: 4 } } });
  tune('maskking', { moves: { mock: { debuff: { vuln: 1, weak: 1 } }, finale: { atk: 8 } } });
  tune('nebmaw', { hp: [180, 190], moves: { swallow: { atk: 18, heal: 10 } } });
  for (const id of ['bighand', 'hive']) tune(id, { hp: 1.08, atk: 1.08 });
  /* 보스 */
  tune('stag', { hp: 150, moves: { charge: { atk: 16 }, roar: { buff: { str: 2 }, block: 16 } } });
  tune('oldtree', { hp: 160, moves: { wrath: { atk: 19 } } });
  tune('spiderq', { hp: 142, moves: { bite: { atk: 10 } } });
  tune('colossus', { hp: 240, moves: { anchor: { atk: 22 }, steam: { atk: 5, add: ['x_cinder', 1, 'discard'] }, chain: { atk: 9, debuff: { frail: 1, weak: 1 } }, boil: { buff: { str: 2 }, block: 18 } }, start: e => { e.st.plate = 2; } });
  tune('drownking', { hp: 240, moves: { trident: { atk: 20 }, tide: { atk: 7 }, decree: { debuff: { weak: 2, vuln: 1 }, block: 18 }, guard: { buff: { str: 1 } } } });
  tune('levia', { hp: 288, moves: { crash: { atk: 27 } } });
  tune('heart', { hp: 450, moves: { crush: { atk: 35 }, blood: { debuff: { weak: 2, frail: 2, vuln: 1 } }, swell: { buff: { str: 1 }, block: 28 } } });
  tune('god', { hp: 395, moves: { judge: { atk: 28 }, light: { atk: 7 }, choir: { n: '천상의 합창', fn: e => E.summon('husk', 1), block: 16 }, ascend: { buff: { str: 2 }, heal: 22 } } });
  tune('weaver', { hp: 465, moves: { cut: { atk: 33 }, rewind: { heal: 30, buff: { str: 2 } } } });
  /* v2.9.0: 보스를 다시 올림. v2.8.0에서 2·3막 보스를 내린 뒤 패배율이 30% 안팎으로 떨어졌던 것을 되돌리는 방향.
     (공격 배수 1.05는 5 이상인 공격을 1씩 올립니다) */
  tune('levia', { hp: 1.08, atk: 1.05 });
  tune('colossus', { hp: 1.03 });
  tune('drownking', { hp: 1.03, atk: 1.03 });
  tune('god', { hp: 1.3, atk: 1.2 });
  tune('heart', { hp: 1.15, atk: 1.1 });
  tune('weaver', { hp: 1.04, atk: 1.03 });
  T.boss = [{ hp: 1, atk: 1 }, { hp: 1, atk: 1 }, { hp: 1, atk: 1 }];
  if (OV.b) T.boss = OV.b.map(a => ({ hp: a[0], atk: a[1] }));
  for (let i = 0; i < ACT.length; i++) for (const id of ACT[i].boss) { if (T.boss[i].hp !== 1) mulHp(EN[id], T.boss[i].hp); if (T.boss[i].atk !== 1) mulAtk(EN[id], T.boss[i].atk); }
  if (OV.bx) for (const id in OV.bx) { mulHp(EN[id], OV.bx[id][0]); if (OV.bx[id][1] !== 1) mulAtk(EN[id], OV.bx[id][1]); }

  /* ───── 3. 직업·카드 ─────
     약했던 카드는 올리고, 지나치게 강했던 카드는 내립니다. (점검에서 이름이 나온 카드들) */
  const { V2, dmg, blk, ap, me, drw, fn } = Dd._h;
  const CARDS = Dd.CARDS;
  const P = () => E.P();
  const card = (id, o) => { const d = CARDS[id]; if (!d) throw new Error('balance: 카드 없음 ' + id); Object.assign(d, o); };
  T.card = card;
  // 올림
  card('n_throw', { fx: [dmg(3, { rand: 1, hits: V2(2, 3) })], d: '무작위 적에게 피해 {d}을 [2|3]번.' });
  card('w_lanternbash', { fx: [dmg(V2(14, 18)), me('rad', V2(2, 3))], d: '피해 {d}. 빛 [2|3].' });
  card('s_snare', { fx: [blk(V2(7, 10)), ap('mark', V2(3, 4))], d: '방어도 {b}. 표식 [3|4].' });
  card('m_scrap', { fx: [drw(1), me('gear', V2(2, 3))], d: '카드 1장 뽑기. 태엽 [2|3].' });
  card('b_cut', { fx: [me('soul', V2(3, 4)), drw(1)], d: '대가: 체력 2. 영혼 [3|4]. 카드 1장 뽑기.', hp: 2 });
  card('b_darkdeal', { fx: [ap('doom', V2(7, 9), { all: 1 })], d: '대가: 체력 [3|2]. 모든 적에게 파멸 [7|9].', hp: V2(3, 2) });
  card('s_clot', { fx: [fn((x, up) => { let s = 0; for (const e of E.alive()) { s += e.st.bleed || 0; delete e.st.bleed; } E.block(P(), 6 + s * (up ? 3 : 2), true); })], d: '모든 적의 출혈을 없앰. 방어도 6 + 없앤 출혈×[2|3].' });
  card('m_recycle', { fx: [me('pw_recycle', V2(3, 4))], d: '과열 카드를 낼 때마다 태엽 [3|4], 방어도 6.' });
  Object.assign(Dd.ST.pw_recycle, { d: v => `과열 카드를 낼 때마다 태엽 ${v}, 방어도 6.`, cp: (v, d) => { if (d.id === 'x_jam') { E.apply(P(), 'gear', v); E.block(P(), 6); } } });
  card('w_sunforge', { fx: [me('pw_sunforge', V2(4, 6))], d: '빛을 얻을 때마다 무작위 적에게 피해 [4|6].' });
  card('m_heatsink', { fx: [me('tur', 1), me('pw_heatsink', V2(1, 2))], d: '포탑 1개 설치. 과열을 낼 때마다 포탑 [1|2]개가 발사.' });
  card('n_bulwark', { fx: [blk(V2(18, 24))] });
  card('f_crystalspear', { fx: [fn((x, up) => { const p = P(), n = p.st.cry || 0; delete p.st.cry; E.hit(x.target, (up ? 10 : 7) + n * 3); })], d: '피해 [7|10]. 결정을 모두 소모하고 1마다 피해 +3.' });
  card('f_icicles', { fx: [fn((x, up) => { const p = P(), n0 = p.st.cry || 0; delete p.st.cry; const n = 3 + n0; for (let i = 0; i < n; i++) { if (i) E.beat(); const e = E.rand(E.alive()); if (!e) break; E.hit(e, up ? 4 : 3); } })], d: '무작위 적에게 피해 [3|4]를 3번. 결정을 모두 소모하고 1마다 1번 더.' });
  card('f_bitter', { cost: V2(1, 0) });
  // 내림
  card('w_avatar', { cost: V2(3, 2) });
  card('w_thornking', { fx: [me('thorns', 2), me('pw_thornarmor', 1)], d: '가시 2. 턴 종료 시 가시 수치만큼 방어도.' });
  card('s_mark', { fx: [ap('vuln', V2(2, 3)), ap('bleed', V2(3, 5))], d: '취약 [2|3]. 출혈 [3|5].' });
  card('s_lord', { cost: 2 });
  card('m_factory', { cost: V2(3, 2) });
  card('b_deathmark', { fx: [fn((x, up) => { const t = x.target; if (t) E.apply(t, 'doom', Math.max(1, Math.floor(t.hp * (up ? 0.35 : 0.25)))); })], d: '대상에게 남은 체력의 [25|35]%만큼 파멸.' });
  card('f_icework', { fx: [me('pw_shardsmith', V2(1, 2))], d: '턴 시작 시 얼음 조각 [1|2]장을 손에.' });
  /* 서리 술사: 계속 얼려 적이 아무것도 못 하게 하던 것을 막음 (엔진: 방금 녹은 적은 다음 행동을 마칠 때까지 다시 얼지 않음) */
  Dd.KW['빙결'] = '다음 행동 1번을 건너뜁니다. 방금 녹은 적은 다음 행동을 마칠 때까지 다시 얼지 않습니다.';
  Dd.ST.frozen.d = () => '다음 행동을 건너뜁니다. 녹은 뒤 한 번 행동하기 전에는 다시 얼지 않습니다.';
  Dd.ST.thawed = { n: '해동', i: 'fa-droplet-slash', c: '#bfe8ff', d: () => '방금 녹았습니다. 다음 행동을 마칠 때까지 다시 얼지 않습니다(냉기는 쌓입니다).' };
  /* 태엽 기술자: 1막 보스 패배율이 6%로 혼자 낮았음. 시작 유물의 포탑 강화를 뺌 */
  Object.assign(Dd.RELICS.r_spring, { d: '전투 시작 시 포탑 1개 설치.', combatStart: () => { E.apply(P(), 'tur', 1); } });
  /* 혈맹 술사: 승률이 가장 낮던 직업. 시작 카드와 시작 유물을 올림 */
  card('b_hex', { fx: [ap('doom', V2(9, 12))], d: '파멸 [9|12].' });
  Object.assign(Dd.RELICS.r_chalice, { d: '대가로 체력을 잃을 때마다 영혼 1. 전투가 끝나면 체력 6 회복.', combatEnd: () => E.heal(P(), 6) });
})();
