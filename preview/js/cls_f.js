'use strict';
/* 서리 술사 (f) — 냉기를 쌓아 빙결시키고, 결정을 모아 주문을 키웁니다. */
(function () {
  const { C, R, V2, dmg, blk, ap, me, drw, en, fn, addc } = D._h;
  Object.assign(D.KW, {
    '냉기': '적에게 쌓입니다. 일정 수치(일반 10, 정예 16, 보스 24)에 이르면 빙결됩니다.',
    '빙결': '다음 행동 1번을 건너뜁니다.',
    '결정': '서리 술사가 모으는 힘. 턴 종료 시 결정 1마다 방어도 1. 일부 카드가 소모해 위력을 높입니다.',
    '서리 갑옷': '공격받을 때마다 공격자에게 냉기를 겁니다.',
  });
  const P = () => E.P();
  const frz = t => !!(t && t.st.frozen);
  const takeCry = () => { const p = P(), n = p.st.cry || 0; delete p.st.cry; return n; };
  const chilled = () => E.alive().filter(e => e.st.chill || e.st.frozen).length;
  Object.assign(D.ST, {
    chill: { n: '냉기', i: 'fa-temperature-low', c: '#9fe3ff', debuff: 1 },
    frozen: { n: '빙결', i: 'fa-snowflake', c: '#dff6ff', debuff: 1, d: () => '다음 행동을 건너뜁니다.' },
    cry: { n: '결정', i: 'fa-gem', c: '#a8e6ff', d: v => `턴 종료 시 방어도 ${v}. 일부 카드가 소모합니다.`, te: v => E.block(P(), v) },
    frost: { n: '서리 갑옷', i: 'fa-icicles', c: '#9fe3ff', d: v => `공격받을 때마다 공격자에게 냉기 ${v}.` },
    pw_deepcold: { n: '깊은 한기', i: 'fa-temperature-low', c: '#9fe3ff', pw: 1, d: v => `냉기를 걸 때마다 냉기 +${v}.` },
    pw_blizzard: { n: '대한파', i: 'fa-snowflake', c: '#cfefff', pw: 1, d: v => `턴 시작 시 모든 적에게 냉기 ${v}.`, ts: v => { for (const e of E.alive()) E.apply(e, 'chill', v); } },
    pw_permafrost: { n: '영구 동토', i: 'fa-mountain', c: '#bfe8ff', pw: 1, d: v => `턴 종료 시 냉기·빙결 상태인 적 하나마다 방어도 ${v}.`, te: v => { const n = chilled(); if (n) E.block(P(), v * n); } },
    pw_cryGrow: { n: '결정 성장', i: 'fa-gem', c: '#a8e6ff', pw: 1, d: v => `턴 시작 시 결정 ${v}.`, ts: v => E.apply(P(), 'cry', v) },
    pw_glacier: { n: '빙하의 주인', i: 'fa-snowflake', c: '#dff6ff', pw: 1, d: v => `적이 빙결될 때마다 결정 ${v}, 카드 1장 뽑기.`, frz: v => { E.apply(P(), 'cry', v); E.draw(1); } },
    pw_shatter: { n: '얼음 파쇄자', i: 'fa-hammer', c: '#dff6ff', pw: 1, d: v => `빙결된 적을 공격하면 피해 +${v}.` },
    pw_cryArmor: { n: '결정의 심장', i: 'fa-gem', c: '#a8e6ff', pw: 1, d: v => `결정 1을 얻을 때마다 방어도 ${v}.`, gain: (v, s, a) => { if (s === 'cry') E.block(P(), v * a); } },
  });
  // 기본
  C('f_strike', '얼음 찌르기', 'f', 'atk', 'basic', 1, [dmg(V2(6, 9))], '피해 {d}.', { tgt: 1 });
  C('f_guard', '서리 막이', 'f', 'skl', 'basic', 1, [blk(V2(5, 8))], '방어도 {b}.');
  C('f_frostbolt', '서리 화살', 'f', 'atk', 'basic', 1, [dmg(V2(6, 8)), ap('chill', V2(5, 7))], '피해 {d}. 냉기 [5|7].', { tgt: 1 });
  C('f_crystalize', '결정화', 'f', 'skl', 'basic', 1, [blk(V2(4, 6)), me('cry', V2(2, 3))], '방어도 {b}. 결정 [2|3].');
  // 일반
  C('f_icelance', '얼음 창', 'f', 'atk', 'common', 1, [fn((x, up) => { const b = up ? 11 : 8; E.hit(x.target, frz(x.target) ? b * 2 : b); })], '피해 [8|11]. 빙결된 적에게는 2배.', { tgt: 1 });
  C('f_snowfall', '눈보라', 'f', 'skl', 'common', 1, [ap('chill', V2(3, 5), { all: 1 })], '모든 적에게 냉기 [3|5].');
  C('f_rime', '서리 갑옷', 'f', 'skl', 'common', 1, [blk(V2(5, 7)), me('frost', V2(1, 2))], '방어도 {b}. 서리 갑옷 [1|2].');
  C('f_shardspray', '파편 흩뿌리기', 'f', 'atk', 'common', 1, [dmg(V2(3, 5), { all: 1 }), ap('chill', 2, { all: 1 })], '모든 적에게 피해 {d}, 냉기 2.');
  C('f_cold', '한기 모으기', 'f', 'skl', 'common', 0, [me('cry', V2(1, 2))], '결정 [1|2].');
  C('f_icewall', '얼음벽', 'f', 'skl', 'common', 1, [blk(V2(8, 11))], '방어도 {b}.');
  C('f_numb', '마비시키는 냉기', 'f', 'skl', 'common', 1, [ap('chill', V2(5, 7)), ap('weak', 1)], '냉기 [5|7]. 약화 1.', { tgt: 1 });
  C('f_snap', '얼음 깨기', 'f', 'atk', 'common', 1, [dmg(V2(6, 8)), fn(x => { if (frz(x.target)) { E.gainEnergy(1); E.draw(1); } })], '피해 {d}. 빙결된 적이면 에너지 1, 카드 1장 뽑기.', { tgt: 1 });
  C('f_hail', '우박', 'f', 'atk', 'common', 1, [fn((x, up) => { for (let i = 0; i < 3; i++) { if (i) E.beat(); const e = E.rand(E.alive()); if (!e) break; E.hit(e, up ? 4 : 3); E.apply(e, 'chill', 1); } })], '무작위 적에게 피해 [3|4]와 냉기 1을 3번.');
  C('f_mist', '차가운 안개', 'f', 'skl', 'common', 1, [blk(V2(4, 6)), ap('chill', 2, { all: 1 }), drw(1)], '방어도 {b}. 모든 적에게 냉기 2. 카드 1장 뽑기.');
  C('f_glint', '반짝이는 결정', 'f', 'skl', 'common', 1, [me('cry', 2), drw(V2(1, 2))], '결정 2. 카드 [1|2]장 뽑기.');
  C('f_frostbite', '동상', 'f', 'atk', 'common', 1, [fn((x, up) => E.hit(x.target, (up ? 6 : 4) + (x.target.st.chill || 0)))], '피해 [4|6] + 대상의 냉기 수치.', { tgt: 1 });
  C('f_coldsnap', '급랭', 'f', 'skl', 'common', 1, [ap('chill', V2(7, 10))], '냉기 [7|10].', { tgt: 1 });
  C('f_prism', '프리즘 방패', 'f', 'skl', 'common', 1, [fn((x, up) => E.block(P(), (up ? 6 : 4) + 2 * (P().st.cry || 0), true))], '방어도 [4|6] + 결정 1마다 2.');
  C('f_glide', '얼음 미끄럼', 'f', 'skl', 'common', 0, [blk(V2(2, 4)), me('cry', 1)], '방어도 {b}. 결정 1.');
  // 고급
  C('f_shatter', '산산조각', 'f', 'atk', 'uncommon', 2, [fn((x, up) => { const b = up ? 11 : 8; E.hit(x.target, frz(x.target) ? b * 3 : b); })], '피해 [8|11]. 빙결된 적에게는 3배.', { tgt: 1 });
  C('f_blizzard', '대한파', 'f', 'pow', 'uncommon', V2(2, 1), [me('pw_blizzard', 2)], '턴 시작 시 모든 적에게 냉기 2.');
  C('f_deepcold', '깊은 한기', 'f', 'pow', 'uncommon', 1, [me('pw_deepcold', V2(1, 2))], '냉기를 걸 때마다 냉기 +[1|2].');
  C('f_avalanche', '눈사태', 'f', 'atk', 'uncommon', 2, [dmg(V2(7, 10), { all: 1 }), ap('chill', 3, { all: 1 })], '모든 적에게 피해 {d}, 냉기 3.');
  C('f_crystalspear', '결정 창', 'f', 'atk', 'uncommon', 1, [fn((x, up) => E.hit(x.target, (up ? 7 : 5) + takeCry() * 3))], '피해 [5|7]. 결정을 모두 소모하고 1마다 피해 +3.', { tgt: 1 });
  C('f_icemirror', '얼음 거울', 'f', 'skl', 'uncommon', 2, [fn((x, up) => E.block(P(), (up ? 11 : 8) + takeCry() * 3, true))], '방어도 [8|11]. 결정을 모두 소모하고 1마다 방어도 +3.');
  C('f_permafrost', '영구 동토', 'f', 'pow', 'uncommon', 1, [me('pw_permafrost', V2(3, 4))], '턴 종료 시 냉기·빙결 상태인 적 하나마다 방어도 [3|4].');
  C('f_freezeray', '빙결 광선', 'f', 'skl', 'uncommon', V2(2, 1), [ap('chill', 10)], '냉기 10.', { tgt: 1, ex: 1 });
  C('f_icicles', '고드름 낙하', 'f', 'atk', 'uncommon', 1, [fn((x, up) => { const n = 2 + takeCry(); for (let i = 0; i < n; i++) { if (i) E.beat(); const e = E.rand(E.alive()); if (!e) break; E.hit(e, up ? 4 : 3); } })], '무작위 적에게 피해 [3|4]를 2번. 결정을 모두 소모하고 1마다 1번 더.');
  C('f_frozenheart', '얼어붙은 심장', 'f', 'skl', 'uncommon', 0, [fn((x, up) => E.gainEnergy((up ? 2 : 1) + E.alive().filter(frz).length))], '에너지 [1|2]. 빙결된 적 하나마다 에너지 1 추가.', { ex: 1 });
  C('f_crystalgrowth', '결정 성장', 'f', 'pow', 'uncommon', 1, [me('pw_cryGrow', V2(1, 2))], '턴 시작 시 결정 [1|2].');
  C('f_frostnova', '서리 폭발', 'f', 'atk', 'uncommon', 1, [fn((x, up) => { const b = up ? 6 : 4; for (const e of E.alive()) E.hit(e, frz(e) ? b * 2 : b); })], '모든 적에게 피해 [4|6]. 빙결된 적에게는 2배.');
  C('f_wintercoat', '겨울 외투', 'f', 'skl', 'uncommon', 1, [fn((x, up) => E.block(P(), (up ? 6 : 4) + 3 * chilled(), true))], '방어도 [4|6] + 냉기·빙결 상태인 적 하나마다 3.');
  C('f_glaze', '빙판', 'f', 'skl', 'uncommon', 1, [ap('weak', V2(1, 2), { all: 1 }), ap('chill', 2, { all: 1 })], '모든 적에게 약화 [1|2], 냉기 2.');
  C('f_shardstorm', '파편 폭풍', 'f', 'atk', 'uncommon', 2, [dmg(V2(6, 8), { all: 1 }), fn(() => { const n = takeCry(); if (n) for (const e of E.alive()) E.hit(e, n * 2); })], '모든 적에게 피해 {d}. 결정을 모두 소모해 1마다 모든 적에게 피해 2 추가.');
  C('f_cryoshield', '냉각 보호막', 'f', 'skl', 'uncommon', 2, [blk(V2(12, 15)), ap('chill', 2, { all: 1 })], '방어도 {b}. 모든 적에게 냉기 2.');
  C('f_refract', '굴절', 'f', 'skl', 'uncommon', 0, [fn((x, up) => { const p = P(); if ((p.st.cry || 0) >= 2) { p.st.cry -= 2; if (!p.st.cry) delete p.st.cry; E.draw(up ? 3 : 2); } })], '결정 2를 소모해 카드 [2|3]장 뽑기.');
  // 희귀
  C('f_absolute', '절대 영도', 'f', 'skl', 'rare', V2(3, 2), [fn(() => { for (const e of E.alive()) if (!e.st.frozen) E.apply(e, 'chill', Math.max(1, E.freezeAt(e) - (e.st.chill || 0))); })], '모든 적을 빙결시킵니다.', { ex: 1 });
  C('f_glacierlord', '빙하의 주인', 'f', 'pow', 'rare', V2(2, 1), [me('pw_glacier', 2)], '적이 빙결될 때마다 결정 2, 카드 1장 뽑기.');
  C('f_comet', '얼음 혜성', 'f', 'atk', 'rare', 3, [fn((x, up) => { const b = up ? 26 : 20; E.hit(x.target, frz(x.target) ? b * 2 : b); })], '피해 [20|26]. 빙결된 적에게는 2배.', { tgt: 1 });
  C('f_shatterer', '얼음 파쇄자', 'f', 'pow', 'rare', 1, [me('pw_shatter', V2(5, 7))], '빙결된 적을 공격하면 피해 +[5|7].');
  C('f_crystalheart', '결정의 심장', 'f', 'pow', 'rare', 2, [me('pw_cryArmor', V2(2, 3))], '결정 1을 얻을 때마다 방어도 [2|3].');
  C('f_whiteout', '화이트아웃', 'f', 'skl', 'rare', 2, [ap('chill', V2(6, 8), { all: 1 }), ap('weak', 2, { all: 1 })], '모든 적에게 냉기 [6|8], 약화 2.', { ex: 1 });
  C('f_iceage', '빙하기', 'f', 'skl', 'rare', -1, [fn((x, up) => { for (const e of E.alive()) E.apply(e, 'chill', x.x * (up ? 5 : 4)); })], 'X: 모든 적에게 냉기 X×[4|5].');
  C('f_frostbloom', '서리꽃', 'f', 'skl', 'rare', V2(1, 0), [fn(() => { const n = P().st.cry || 0; if (n) E.apply(P(), 'cry', n); })], '결정을 2배로.', { ex: 1 });
  C('f_reflection', '거울 분신', 'f', 'skl', 'rare', V2(2, 1), [me('echo', 1), me('cry', 2)], '메아리 1. 결정 2.');

  R('r_snow', '눈송이 부적', 'start', 'fa-snowflake', '전투 시작 시 결정 2, 모든 적에게 냉기 4.', { combatStart: () => { E.apply(P(), 'cry', 2); for (const e of E.alive()) E.apply(e, 'chill', 4); } });
  D.CLASSES.f = { name: '서리 술사', sub: '엘린', hp: 72, color: '#7fd6ff', desc: '냉기를 쌓아 적을 얼려 행동을 막고, 얼어붙은 적을 깨뜨려 큰 피해를 줍니다. 결정을 모아 주문을 키웁니다.', deck: ['f_strike', 'f_strike', 'f_strike', 'f_strike', 'f_guard', 'f_guard', 'f_guard', 'f_guard', 'f_frostbolt', 'f_crystalize'], relic: 'r_snow' };
})();
