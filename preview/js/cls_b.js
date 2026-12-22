'use strict';
/* 혈맹 술사 (b) — 체력을 대가로 힘을 얻고, 파멸을 새겨 적을 단번에 쓰러뜨립니다. */
(function () {
  const { C, R, V2, dmg, blk, ap, me, drw, en, fn, addc } = D._h;
  Object.assign(D.KW, {
    '대가': '카드를 낼 때 적힌 만큼 체력을 잃습니다. 체력이 모자라면 낼 수 없습니다.',
    '영혼': '혈맹 술사가 모으는 힘. 일부 카드가 소모해 위력을 높입니다.',
    '파멸': '적에게 쌓입니다. 파멸 수치가 남은 체력 이상이 되면 즉시 쓰러집니다.',
  });
  const P = () => E.P();
  const takeSoul = () => { const p = P(), n = p.st.soul || 0; delete p.st.soul; return n; };
  Object.assign(D.ST, {
    soul: { n: '영혼', i: 'fa-hand-holding-heart', c: '#ff8fb1' },
    doom: { n: '파멸', i: 'fa-hourglass-end', c: '#c070ff', debuff: 1, d: v => `파멸 ${v}: 남은 체력이 ${v} 이하가 되면 즉시 쓰러집니다.` },
    pw_pact: { n: '피의 계약', i: 'fa-file-signature', c: '#ff4d6d', pw: 1, d: v => `대가로 체력을 잃을 때마다 모든 적에게 피해 ${v}.`, pay: v => { for (const e of E.alive()) E.deal(P(), e, v, false); } },
    pw_crimson: { n: '붉은 달', i: 'fa-moon', c: '#ff4d6d', pw: 1, d: v => `대가로 체력을 잃을 때마다 방어도 ${v}.`, pay: v => E.block(P(), v) },
    pw_feast: { n: '피의 갈증', i: 'fa-wine-glass', c: '#ff4d6d', pw: 1, d: v => `적이 쓰러질 때마다 체력 ${v} 회복, 영혼 1.`, kill: v => { E.heal(P(), v); E.apply(P(), 'soul', 1); } },
    pw_hex: { n: '공포의 기운', i: 'fa-hourglass-end', c: '#c070ff', pw: 1, d: v => `턴 시작 시 모든 적에게 파멸 ${v}.`, ts: v => { for (const e of E.alive()) E.apply(e, 'doom', v); } },
    pw_bloodlord: { n: '혈군주', i: 'fa-crown', c: '#ff4d6d', pw: 1, d: v => `대가로 체력을 잃을 때마다 영혼 ${v}, 카드 1장 뽑기.`, pay: v => { E.apply(P(), 'soul', v); E.draw(1); } },
    pw_curselord: { n: '저주의 군주', i: 'fa-skull', c: '#c070ff', pw: 1, d: v => `턴 시작 시 저주 1장마다 모든 적에게 파멸 ${v}.`, ts: v => { const n = E.curses(); if (n) for (const e of E.alive()) E.apply(e, 'doom', v * n); } },
    pw_wraith: { n: '망령화', i: 'fa-ghost', c: '#c6b8ff', pw: 1, d: v => `턴 시작 시 장막 ${v}. 대가로 체력 1을 잃습니다.`, ts: v => { E.apply(P(), 'veil', v); E.payHP(1); } },
  });
  // 기본
  C('b_strike', '피의 발톱', 'b', 'atk', 'basic', 1, [dmg(V2(6, 9))], '피해 {d}.', { tgt: 1 });
  C('b_guard', '핏빛 장벽', 'b', 'skl', 'basic', 1, [blk(V2(5, 8))], '방어도 {b}.');
  C('b_tithe', '혈세', 'b', 'atk', 'basic', 1, [dmg(V2(11, 15))], '대가: 체력 2. 피해 {d}.', { tgt: 1, hp: 2 });
  C('b_hex', '파멸의 낙인', 'b', 'skl', 'basic', 1, [ap('doom', V2(7, 10))], '파멸 [7|10].', { tgt: 1 });
  // 일반
  C('b_drain', '흡혈', 'b', 'atk', 'common', 1, [fn((x, up) => { const l = E.hit(x.target, up ? 9 : 7); E.heal(P(), Math.floor(l / 2)); })], '피해 [7|9]. 깎은 체력의 절반 회복.', { tgt: 1 });
  C('b_offering', '공물', 'b', 'skl', 'common', 0, [en(1), drw(1)], '대가: 체력 [3|2]. 에너지 1. 카드 1장 뽑기.', { hp: V2(3, 2) });
  C('b_bloodward', '혈막', 'b', 'skl', 'common', 1, [blk(V2(6, 9)), me('soul', 1)], '방어도 {b}. 영혼 1.');
  C('b_wither', '시들게 하기', 'b', 'skl', 'common', 1, [ap('doom', V2(4, 6), { all: 1 })], '모든 적에게 파멸 [4|6].');
  C('b_lash', '피채찍', 'b', 'atk', 'common', 1, [dmg(V2(6, 8), { all: 1 })], '대가: 체력 1. 모든 적에게 피해 {d}.', { hp: 1 });
  C('b_soulfire', '영혼 불꽃', 'b', 'atk', 'common', 1, [fn((x, up) => E.hit(x.target, (up ? 7 : 5) + takeSoul() * 3))], '피해 [5|7]. 영혼을 모두 소모하고 1마다 피해 +3.', { tgt: 1 });
  C('b_covenant', '피의 서약', 'b', 'skl', 'common', 1, [blk(V2(11, 15))], '대가: 체력 2. 방어도 {b}.', { hp: 2 });
  C('b_mark', '죽음의 예고', 'b', 'atk', 'common', 1, [dmg(V2(5, 7)), ap('doom', V2(4, 6))], '피해 {d}. 파멸 [4|6].', { tgt: 1 });
  C('b_leech', '거머리', 'b', 'atk', 'common', 0, [dmg(V2(3, 4)), { op: 'heal', v: 2 }], '피해 {d}. 체력 2 회복.', { tgt: 1 });
  C('b_grim', '음울한 예감', 'b', 'skl', 'common', 0, [drw(V2(2, 3)), addc('x_dread', 1, 'draw')], '카드 [2|3]장 뽑기. 저주 \'공포\' 1장을 뽑을 카드에 섞기.');
  C('b_bonearmor', '뼈 갑옷', 'b', 'skl', 'common', 1, [fn((x, up) => E.block(P(), (up ? 7 : 5) + 3 * E.curses(), true))], '방어도 [5|7] + 저주 1장마다 3.');
  C('b_rend', '살점 뜯기', 'b', 'atk', 'common', 1, [dmg(V2(9, 12)), fn(x => { if (x.target && x.target.st.doom) E.apply(x.target, 'doom', 3); })], '피해 {d}. 대상이 파멸 상태면 파멸 3.', { tgt: 1 });
  C('b_pulse', '심장 고동', 'b', 'skl', 'common', 1, [me('soul', V2(2, 3)), { op: 'heal', v: 2 }, blk(3)], '영혼 [2|3]. 체력 2 회복. 방어도 {b}.');
  C('b_spite', '원한', 'b', 'atk', 'common', 1, [fn((x, up) => E.hit(x.target, (up ? 7 : 5) + (E.c.paidThisTurn || 0) * 2))], '피해 [5|7] + 이번 턴 대가로 잃은 체력의 2배.', { tgt: 1 });
  C('b_crimsonedge', '붉은 칼날', 'b', 'atk', 'common', 2, [dmg(V2(11, 14), { all: 1 })], '대가: 체력 3. 모든 적에게 피해 {d}.', { hp: 3 });
  // 고급
  C('b_pact', '피의 계약', 'b', 'pow', 'uncommon', 1, [me('pw_pact', V2(3, 4))], '대가로 체력을 잃을 때마다 모든 적에게 피해 [3|4].');
  C('b_moon', '붉은 달', 'b', 'pow', 'uncommon', 1, [me('pw_crimson', V2(4, 6))], '대가로 체력을 잃을 때마다 방어도 [4|6].');
  C('b_hexwave', '저주의 물결', 'b', 'atk', 'uncommon', 2, [dmg(V2(7, 10), { all: 1 }), ap('doom', 4, { all: 1 })], '모든 적에게 피해 {d}, 파멸 4.');
  C('b_harvest', '영혼 수확', 'b', 'skl', 'uncommon', 1, [fn((x, up) => E.apply(P(), 'soul', (up ? 2 : 1) + 2 * E.alive().filter(e => e.st.doom).length))], '영혼 [1|2] + 파멸 상태인 적 하나마다 2.');
  C('b_reckoning', '심판의 시간', 'b', 'skl', 'uncommon', 1, [fn(x => { const t = x.target; if (t && t.st.doom) E.apply(t, 'doom', t.st.doom); })], '대상의 파멸을 2배로.', { tgt: 1, ex: V2(1, 0) });
  C('b_feast', '피의 갈증', 'b', 'pow', 'uncommon', V2(2, 1), [me('pw_feast', 5)], '적이 쓰러질 때마다 체력 5 회복, 영혼 1.');
  C('b_vessel', '영혼 그릇', 'b', 'skl', 'uncommon', 1, [fn((x, up) => E.block(P(), 3 + takeSoul() * (up ? 5 : 4), true))], '방어도 3. 영혼을 모두 소모하고 1마다 방어도 +[4|5].');
  C('b_frenzy', '피의 광란', 'b', 'skl', 'uncommon', 0, [en(2)], '대가: 체력 [5|4]. 에너지 2.', { hp: V2(5, 4) });
  C('b_curseblade', '저주받은 칼', 'b', 'atk', 'uncommon', 1, [fn((x, up) => E.hit(x.target, (up ? 8 : 6) + E.curses() * (up ? 5 : 4)))], '피해 [6|8] + 저주 1장마다 [4|5].', { tgt: 1 });
  C('b_dreadaura', '공포의 기운', 'b', 'pow', 'uncommon', 1, [me('pw_hex', V2(2, 3))], '턴 시작 시 모든 적에게 파멸 [2|3].');
  C('b_transfuse', '수혈', 'b', 'skl', 'uncommon', 1, [fn((x, up) => { let s = 0; for (const e of E.alive()) s += E.loseHP(e, up ? 5 : 4, P()); E.heal(P(), s); })], '모든 적이 체력 [4|5]를 잃고, 그 합만큼 회복.', { ex: 1 });
  C('b_scarify', '흉터 새기기', 'b', 'skl', 'uncommon', 1, [me('str', 2)], '대가: 체력 [4|3]. 힘 2.', { hp: V2(4, 3) });
  C('b_souleater', '영혼 포식', 'b', 'atk', 'uncommon', 2, [fn((x, up) => { const t = x.target; E.hit(t, up ? 14 : 11); if (t && t.dead) { E.apply(P(), 'soul', 3); E.heal(P(), 4); } })], '피해 [11|14]. 처치하면 영혼 3, 체력 4 회복.', { tgt: 1 });
  C('b_bleedout', '피 흘리게 하기', 'b', 'atk', 'uncommon', 1, [dmg(V2(4, 5), { hits: 2 }), ap('bleed', V2(2, 3))], '피해 {d}을 2번. 출혈 [2|3].', { tgt: 1 });
  C('b_knife', '제물 단검', 'b', 'atk', 'uncommon', 0, [dmg(V2(7, 9))], '대가: 체력 1. 피해 {d}.', { tgt: 1, hp: 1 });
  C('b_shroud', '피의 장막', 'b', 'skl', 'uncommon', 1, [me('veil', 1), me('soul', V2(1, 2))], '장막 1. 영혼 [1|2].');
  C('b_doombolt', '파멸의 화살', 'b', 'atk', 'uncommon', 1, [dmg(V2(4, 6)), fn(x => { const n = takeSoul(); if (n && x.target) E.apply(x.target, 'doom', n * 3); })], '피해 {d}. 영혼을 모두 소모하고 1마다 파멸 3.', { tgt: 1 });
  // 희귀
  C('b_bloodlord', '혈군주', 'b', 'pow', 'rare', V2(2, 1), [me('pw_bloodlord', 1)], '대가로 체력을 잃을 때마다 영혼 1, 카드 1장 뽑기.');
  C('b_finale', '최후의 의식', 'b', 'skl', 'rare', 2, [fn((x, up) => { const n = (up ? 8 : 5) + takeSoul() * 3; for (const e of E.alive()) E.apply(e, 'doom', n); })], '모든 적에게 파멸 [5|8]. 영혼을 모두 소모하고 1마다 파멸 +3.', { ex: 1 });
  C('b_martyr', '순교자의 일격', 'b', 'atk', 'rare', 2, [dmg(V2(30, 40))], '대가: 체력 6. 피해 {d}.', { tgt: 1, hp: 6 });
  C('b_curselord', '저주의 군주', 'b', 'pow', 'rare', 1, [me('pw_curselord', V2(2, 3)), addc('x_dread', 1, 'draw')], '턴 시작 시 저주 1장마다 모든 적에게 파멸 [2|3]. 공포 1장을 덱에 섞기.');
  C('b_exsanguinate', '피를 말리다', 'b', 'atk', 'rare', 3, [fn((x, up) => { const l = E.hit(x.target, up ? 22 : 17); E.heal(P(), l); })], '피해 [17|22]. 깎은 체력만큼 회복.', { tgt: 1, ex: 1 });
  C('b_soulstorm', '영혼 폭풍', 'b', 'atk', 'rare', -1, [fn((x, up) => { for (let i = 0; i < x.x; i++) { if (i) E.beat(); const e = E.rand(E.alive()); if (!e) break; E.hit(e, up ? 8 : 6); } if (x.x) E.apply(P(), 'soul', x.x); })], 'X: 무작위 적에게 피해 [6|8]를 X번. 영혼 X.');
  C('b_deathmark', '사형 선고', 'b', 'skl', 'rare', 1, [fn((x, up) => { const t = x.target; if (t) E.apply(t, 'doom', Math.max(1, Math.floor(t.hp * (up ? 0.4 : 0.3)))); })], '대상에게 남은 체력의 [30|40]%만큼 파멸.', { tgt: 1, ex: 1 });
  C('b_bloodfeast', '피의 축제', 'b', 'skl', 'rare', 0, [drw(V2(3, 4)), en(1)], '대가: 체력 5. 카드 [3|4]장 뽑기. 에너지 1.', { hp: 5, ex: 1 });
  C('b_wraith', '망령화', 'b', 'pow', 'rare', V2(3, 2), [me('pw_wraith', 1)], '턴 시작 시 장막 1. 대가로 체력 1을 잃습니다.');

  R('r_chalice', '피의 성배', 'start', 'fa-wine-glass', '대가로 체력을 잃을 때마다 영혼 1. 전투가 끝나면 체력 4 회복.', { paidHP: () => E.apply(P(), 'soul', 1), combatEnd: () => E.heal(P(), 4) });
  D.CLASSES.b = { name: '혈맹 술사', sub: '모르간', hp: 88, color: '#ff4d6d', desc: '체력을 대가로 강한 주문을 쓰고, 파멸을 새겨 적을 단번에 쓰러뜨립니다. 저주마저 힘으로 바꿉니다.', deck: ['b_strike', 'b_strike', 'b_strike', 'b_strike', 'b_guard', 'b_guard', 'b_guard', 'b_guard', 'b_tithe', 'b_hex'], relic: 'r_chalice' };
})();
