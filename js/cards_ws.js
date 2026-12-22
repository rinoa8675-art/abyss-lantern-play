'use strict';
/* 확장 카드: 등불지기(w) · 그림자 사냥꾼(s) · 무색(n) · 저주/상태(x) */
(function () {
  const { C, V2, dmg, blk, ap, me, drw, en, fn, addc } = D._h;
  const P = () => E.P();
  const take = s => { const p = P(), n = p.st[s] || 0; delete p.st[s]; return n; };
  const st = (t, s) => (t && t.st[s]) || 0;
  const rnd = () => E.rand(E.alive());

  Object.assign(D.KW, {
    '잉걸': '등불지기가 쌓는 불씨. 턴 종료 시 모든 적에게 잉걸만큼 화상을 주고 절반으로 줄어듭니다.',
    '표식': '그림자 사냥꾼이 적에게 남기는 흔적. 일부 카드가 표식된 적을 노리거나 표식을 소모합니다.',
    '불티': '비용 0 공격 카드. 피해와 화상 1을 주고 소멸합니다.',
    '일시적 힘': '이번 턴 동안만 힘이 늘어납니다.',
  });

  Object.assign(D.ST, {
    // 등불지기
    emb: { n: '잉걸', i: 'fa-fire-burner', c: '#ff7a3c', d: v => `턴 종료 시 모든 적에게 화상 ${v}. 그 뒤 절반으로 줄어듭니다.`, te: v => { for (const e of E.alive()) E.apply(e, 'burn', v); const p = P(); const h = Math.floor(v / 2); if (h > 0) p.st.emb = h; else delete p.st.emb; } },
    pw_kiln: { n: '가마솥 심장', i: 'fa-fire-burner', c: '#ff7a3c', pw: 1, d: v => `턴 시작 시 잉걸 ${v}.`, ts: v => E.apply(P(), 'emb', v) },
    pw_sunforge: { n: '태양 대장간', i: 'fa-sun', c: '#ffe27a', pw: 1, d: v => `빛을 얻을 때마다 무작위 적에게 피해 ${v}.`, gain: (v, s) => { if (s === 'rad') { const e = rnd(); if (e) E.deal(P(), e, v, false); } } },
    pw_glowskin: { n: '빛나는 피부', i: 'fa-sun', c: '#ffe27a', pw: 1, d: v => `체력을 잃을 때마다 빛 ${v}.`, hurt: v => E.apply(P(), 'rad', v) },
    pw_bramble: { n: '가시 덩굴', i: 'fa-certificate', c: '#9ad46b', pw: 1, d: v => `턴 시작 시 가시 ${v}.`, ts: v => E.apply(P(), 'thorns', v) },
    pw_kindle: { n: '불씨 지기', i: 'fa-fire-flame-simple', c: '#ff9a3c', pw: 1, d: v => `스킬 카드를 낼 때마다 잉걸 ${v}.`, cp: (v, def) => { if (def.type === 'skl') E.apply(P(), 'emb', v); } },
    pw_pyre: { n: '화장터', i: 'fa-fire', c: '#ff7a3c', pw: 1, d: v => `적이 쓰러지면 그 적의 화상 +${v}를 다른 모든 적에게.`, kill: (v, en0) => { const b = st(en0, 'burn') + v; for (const e of E.alive()) E.apply(e, 'burn', b); } },
    pw_lighthouse: { n: '등대', i: 'fa-tower-observation', c: '#ffe27a', pw: 1, d: v => `턴 종료 시 빛 1마다 방어도 ${v}.`, te: v => { const r = P().st.rad || 0; if (r) E.block(P(), r * v); } },
    pw_thornarmor: { n: '가시 왕관', i: 'fa-crown', c: '#9ad46b', pw: 1, d: v => `턴 종료 시 가시 수치의 ${v}배만큼 방어도.`, te: v => { const t = P().st.thorns || 0; if (t) E.block(P(), t * v); } },
    pw_solstice: { n: '하지', i: 'fa-sun', c: '#ffe27a', pw: 1, d: v => `턴 시작 시 빛이 5 이상이면 에너지 ${v}.`, ts: v => { if ((P().st.rad || 0) >= 5) E.gainEnergy(v); } },
    // 그림자 사냥꾼
    mark: { n: '표식', i: 'fa-crosshairs', c: '#d9a6ff', debuff: 1, d: v => `표식 ${v}: 그림자 사냥꾼의 카드가 노립니다.` },
    pw_hunter: { n: '사냥꾼의 눈', i: 'fa-eye', c: '#d9a6ff', pw: 1, d: v => `공격 카드를 낼 때마다 표식된 모든 적에게 출혈 ${v}.`, cp: (v, def) => { if (def.type === 'atk') for (const e of E.alive()) if (e.st.mark) E.apply(e, 'bleed', v); } },
    pw_afterdance: { n: '잔상의 춤', i: 'fa-person-running', c: '#c6b8ff', pw: 1, d: v => `턴 종료 시 이번 턴 낸 카드 1장마다 방어도 ${v}.`, te: v => { const n = E.c.playedThisTurn || 0; if (n) E.block(P(), n * v); } },
    pw_bloodtide: { n: '붉은 물결', i: 'fa-water', c: '#e8364f', pw: 1, d: v => `턴 시작 시 출혈 상태인 모든 적의 출혈 +${v}.`, ts: v => { for (const e of E.alive()) if (e.st.bleed) E.apply(e, 'bleed', v); } },
    pw_shardsmith: { n: '칼날 장인', i: 'fa-wand-sparkles', c: '#c6b8ff', pw: 1, d: v => `그림자 칼날을 낼 때마다 무작위 적에게 출혈 ${v}.`, cp: (v, def) => { if (def.id === 's_shard') { const e = rnd(); if (e) E.apply(e, 'bleed', v); } } },
    pw_zero: { n: '가벼운 손', i: 'fa-feather', c: '#c6b8ff', pw: 1, d: v => `비용 0 카드를 낼 때마다 방어도 ${v}.`, cp: (v, def, cost) => { if (cost === 0) E.block(P(), v); } },
    pw_nightveil: { n: '밤의 장막', i: 'fa-ghost', c: '#c6b8ff', pw: 1, d: v => `턴 시작 시 장막 ${v}.`, ts: v => E.apply(P(), 'veil', v) },
    pw_predator: { n: '포식자', i: 'fa-paw', c: '#a68bff', pw: 1, d: v => `적이 쓰러질 때마다 에너지 1, 카드 ${v}장 뽑기.`, kill: v => { E.gainEnergy(1); E.draw(v); } },
    pw_echoes: { n: '메아리 숲', i: 'fa-clone', c: '#d9a6ff', pw: 1, d: v => `턴 시작 시 메아리 ${v}.`, ts: v => E.apply(P(), 'echo', v) },
    pw_stalk: { n: '추적', i: 'fa-shoe-prints', c: '#d9a6ff', pw: 1, d: v => `턴 시작 시 모든 적에게 표식 ${v}.`, ts: v => { for (const e of E.alive()) E.apply(e, 'mark', v); } },
    // 무색
    tstr: { n: '일시적 힘', i: 'fa-hand-fist', c: '#ffb08a', d: v => `턴 종료 시 힘 ${v}를 잃습니다.`, te: v => { const p = P(); p.st.str = (p.st.str || 0) - v; if (!p.st.str) delete p.st.str; delete p.st.tstr; } },
    pw_berserk: { n: '광전사의 피', i: 'fa-droplet', c: '#ff6b6b', pw: 1, d: v => `턴 시작 시 에너지 ${v}. 대가로 체력 ${v * 2}를 잃습니다.`, ts: v => { E.gainEnergy(v); E.payHP(v * 2); } },
  });

  /* ───────── 등불지기 (w) ───────── */
  // 일반
  C('w_kindling', '불쏘시개', 'w', 'skl', 'common', 1, [blk(V2(5, 8)), me('emb', 2)], '방어도 {b}. 잉걸 2.', { vfx: 'fire' });
  C('w_cinderstrike', '잉걸 베기', 'w', 'atk', 'common', 1, [dmg(V2(7, 10)), me('emb', V2(1, 2))], '피해 {d}. 잉걸 [1|2].', { tgt: 1, vfx: 'fire' });
  C('w_glowstep', '빛 걸음', 'w', 'skl', 'common', 0, [blk(V2(3, 5)), me('rad', 1)], '방어도 {b}. 빛 1.', { vfx: 'light' });
  C('w_sear', '지지기', 'w', 'atk', 'common', 1, [dmg(V2(5, 7)), fn((x, up) => { if (st(x.target, 'burn')) E.apply(x.target, 'burn', up ? 4 : 3); })], '피해 {d}. 대상이 화상 상태면 화상 [3|4].', { tgt: 1, vfx: 'fire' });
  C('w_bulwark', '등불 방벽', 'w', 'skl', 'common', 2, [blk(V2(13, 17)), me('thorns', 1)], '방어도 {b}. 가시 1.', { vfx: 'shield' });
  C('w_sparkrain', '불티 비', 'w', 'atk', 'common', 1, [fn((x, up) => { for (let i = 0; i < 3; i++) { if (i) E.beat(); const e = rnd(); if (!e) break; E.hit(e, up ? 4 : 3); E.apply(e, 'burn', 1); } })], '무작위 적에게 피해 [3|4]와 화상 1을 3번.', { vfx: 'fire' });
  C('w_ashveil', '재의 장막', 'w', 'skl', 'common', 1, [blk(V2(7, 10)), ap('weak', 1)], '방어도 {b}. 약화 1.', { tgt: 1, vfx: 'shield' });
  C('w_lanternbash', '등불 강타', 'w', 'atk', 'common', 2, [dmg(V2(12, 16)), me('rad', V2(1, 2))], '피해 {d}. 빛 [1|2].', { tgt: 1, vfx: 'blunt' });
  C('w_coals', '숯불 고르기', 'w', 'skl', 'common', 1, [fn((x, up) => E.block(P(), 3 + E.alive().filter(e => e.st.burn).length * (up ? 4 : 3), true))], '방어도 3 + 화상 상태인 적 하나마다 [3|4].', { vfx: 'shield' });
  C('w_thornward', '가시 울타리', 'w', 'skl', 'common', 1, [blk(V2(4, 6)), me('thorns', V2(1, 2))], '방어도 {b}. 가시 [1|2].', { vfx: 'shield' });
  C('w_flicker', '깜박이는 불', 'w', 'atk', 'common', 0, [dmg(V2(4, 6)), fn(() => { if ((P().st.rad || 0) >= 3) E.draw(1); })], '피해 {d}. 빛이 3 이상이면 카드 1장 뽑기.', { tgt: 1, vfx: 'light' });
  C('w_brand', '불도장', 'w', 'atk', 'common', 1, [dmg(V2(6, 8)), ap('burn', V2(2, 3)), me('rad', 1)], '피해 {d}. 화상 [2|3]. 빛 1.', { tgt: 1, vfx: 'fire' });
  C('w_hearth', '화롯가', 'w', 'skl', 'common', 1, [blk(V2(5, 7)), me('emb', 1), drw(1)], '방어도 {b}. 잉걸 1. 카드 1장 뽑기.', { vfx: 'fire' });
  C('w_flamewhip', '불채찍', 'w', 'atk', 'common', 1, [dmg(V2(4, 6), { all: 1 }), me('emb', 1)], '모든 적에게 피해 {d}. 잉걸 1.', { vfx: 'fire' });
  C('w_stoke', '불 지피기', 'w', 'skl', 'common', 0, [me('emb', V2(2, 3))], '잉걸 [2|3].', { vfx: 'fire' });
  C('w_radguard', '빛의 수호', 'w', 'skl', 'common', 1, [fn((x, up) => E.block(P(), (up ? 7 : 5) + (P().st.rad || 0), true))], '방어도 [5|7] + 빛 수치. 빛은 그대로.', { vfx: 'light' });
  C('w_scorch', '그슬리기', 'w', 'atk', 'common', 1, [fn((x, up) => E.hit(x.target, (up ? 9 : 6) + (P().st.emb || 0)))], '피해 [6|9] + 잉걸 수치.', { tgt: 1, vfx: 'fire' });
  C('w_wickguard', '심지 방패', 'w', 'skl', 'common', 1, [blk(V2(7, 10)), fn(() => { const p = P(); if (p.st.rad) { p.st.rad--; if (!p.st.rad) delete p.st.rad; E.block(p, 4, true); } })], '방어도 {b}. 빛 1을 소모해 방어도 +4.', { vfx: 'shield' });
  C('w_spark', '불티', 'w', 'atk', 'token', 0, [dmg(V2(3, 5)), ap('burn', 1)], '피해 {d}. 화상 1.', { tgt: 1, ex: 1, vfx: 'fire' });
  // 고급
  C('w_kiln', '가마솥 심장', 'w', 'pow', 'uncommon', 1, [me('pw_kiln', V2(2, 3))], '턴 시작 시 잉걸 [2|3].');
  C('w_sunforge', '태양 대장간', 'w', 'pow', 'uncommon', 1, [me('pw_sunforge', V2(3, 4))], '빛을 얻을 때마다 무작위 적에게 피해 [3|4].');
  C('w_glowskin', '빛나는 피부', 'w', 'pow', 'uncommon', 1, [me('pw_glowskin', V2(1, 2))], '체력을 잃을 때마다 빛 [1|2].');
  C('w_bramble', '가시 덩굴', 'w', 'pow', 'uncommon', V2(2, 1), [me('pw_bramble', 1)], '턴 시작 시 가시 1.');
  C('w_kindle', '불씨 지기', 'w', 'pow', 'uncommon', 1, [me('pw_kindle', V2(1, 2))], '스킬 카드를 낼 때마다 잉걸 [1|2].');
  C('w_bellows', '풀무질', 'w', 'skl', 'uncommon', 1, [fn(() => { const p = P(); if (p.st.emb) E.apply(p, 'emb', p.st.emb); })], '잉걸을 2배로.', { ex: V2(1, 0), vfx: 'fire' });
  C('w_release', '불씨 해방', 'w', 'atk', 'uncommon', 1, [fn((x, up) => { const n = take('emb'); for (const e of E.alive()) E.hit(e, 2 + n * (up ? 4 : 3)); })], '잉걸을 모두 소모. 모든 적에게 피해 2 + 소모량×[3|4].', { vfx: 'fire' });
  C('w_moltenwall', '녹은 성벽', 'w', 'skl', 'uncommon', 2, [blk(V2(14, 18)), me('thorns', V2(2, 3))], '방어도 {b}. 가시 [2|3].', { vfx: 'shield' });
  C('w_flashpoint', '발화점', 'w', 'atk', 'uncommon', 1, [dmg(V2(8, 11)), fn(x => { if (st(x.target, 'burn') >= 8) { E.gainEnergy(1); E.draw(1); } })], '피해 {d}. 대상의 화상이 8 이상이면 에너지 1, 카드 1장.', { tgt: 1, vfx: 'fire' });
  C('w_pillar', '빛기둥', 'w', 'atk', 'uncommon', 2, [fn((x, up) => { const p = P(); if ((p.st.rad || 0) >= 3) { p.st.rad -= 3; if (!p.st.rad) delete p.st.rad; E.hit(x.target, up ? 30 : 24); } else E.hit(x.target, up ? 14 : 10); })], '빛 3을 소모해 피해 [24|30]. 빛이 모자라면 피해 [10|14].', { tgt: 1, vfx: 'light' });
  C('w_cauterize', '상처 지지기', 'w', 'skl', 'uncommon', 1, [{ op: 'heal', v: V2(7, 10) }, me('burn', 2)], '체력 [7|10] 회복. 내게 화상 2.', { ex: 1, vfx: 'heal' });
  C('w_wildfire', '들불', 'w', 'skl', 'uncommon', 1, [fn((x, up) => { for (const e of E.alive()) if (e.st.burn) E.apply(e, 'burn', up ? 6 : 4); })], '화상 상태인 모든 적에게 화상 [4|6].', { vfx: 'fire' });
  C('w_beacon', '봉화', 'w', 'skl', 'uncommon', 1, [me('rad', V2(3, 4)), me('emb', 2)], '빛 [3|4]. 잉걸 2.', { vfx: 'light' });
  C('w_lightburst', '빛 터뜨리기', 'w', 'skl', 'uncommon', 1, [fn((x, up) => { const n = take('rad'); E.block(P(), 2 + n * (up ? 4 : 3), true); })], '빛을 모두 소모. 방어도 2 + 소모량×[3|4].', { vfx: 'light' });
  C('w_twinflame', '쌍불꽃', 'w', 'atk', 'uncommon', 1, [dmg(V2(5, 7), { hits: 2 }), ap('burn', 2)], '피해 {d}을 2번. 화상 2.', { tgt: 1, vfx: 'fire' });
  C('w_sunshield', '햇빛 방패', 'w', 'skl', 'uncommon', 1, [blk(V2(8, 11)), fn(() => { if (E.c.atkThisTurn) E.apply(P(), 'rad', 2); })], '방어도 {b}. 이번 턴 공격 카드를 냈다면 빛 2.', { vfx: 'light' });
  C('w_emberstorm', '잉걸 폭풍', 'w', 'atk', 'uncommon', 2, [fn((x, up) => { const n = (P().st.emb || 0) + (up ? 4 : 3); for (let i = 0; i < n; i++) { if (i) E.beat(); const e = rnd(); if (!e) break; E.hit(e, 3); } })], '무작위 적에게 피해 3을 (잉걸+[3|4])번.', { vfx: 'fire' });
  C('w_sparkcall', '불티 부르기', 'w', 'skl', 'uncommon', 1, [addc('w_spark', V2(2, 3))], '불티 [2|3]장을 손에.', { vfx: 'fire' });
  // 희귀
  C('w_pyre', '화장터', 'w', 'pow', 'rare', 2, [me('pw_pyre', V2(3, 5))], '적이 쓰러지면 그 적의 화상 +[3|5]를 다른 모든 적에게.');
  C('w_lighthouse', '등대', 'w', 'pow', 'rare', V2(2, 1), [me('pw_lighthouse', 1)], '턴 종료 시 빛 1마다 방어도 1.');
  C('w_supernova', '초신성', 'w', 'atk', 'rare', 3, [fn((x, up) => { const n = take('rad') + take('emb'); for (const e of E.alive()) E.hit(e, (up ? 14 : 10) + n * 3); })], '빛·잉걸을 모두 소모. 모든 적에게 피해 [10|14] + 소모량×3.', { vfx: 'light' });
  C('w_everflame', '영원한 등', 'w', 'skl', 'rare', 1, [me('rad', V2(3, 4)), me('emb', V2(3, 4))], '보존. 빛 [3|4]. 잉걸 [3|4].', { retain: 1, vfx: 'light' });
  C('w_inferno', '대화재', 'w', 'atk', 'rare', 2, [dmg(V2(8, 11), { all: 1 }), fn(() => { for (const e of E.alive()) if (e.st.burn) E.apply(e, 'burn', e.st.burn); })], '모든 적에게 피해 {d}. 모든 적의 화상을 2배로.', { ex: 1, vfx: 'fire' });
  C('w_thornking', '가시 왕관', 'w', 'pow', 'rare', V2(2, 1), [me('thorns', 3), me('pw_thornarmor', 1)], '가시 3. 턴 종료 시 가시 수치만큼 방어도.');
  C('w_dawnbreak', '새벽 일격', 'w', 'atk', 'rare', 2, [dmg(V2(16, 21)), me('rad', V2(3, 4))], '피해 {d}. 빛 [3|4].', { tgt: 1, vfx: 'light' });
  C('w_solstice', '하지', 'w', 'pow', 'rare', V2(1, 0), [me('pw_solstice', 1)], '턴 시작 시 빛이 5 이상이면 에너지 1.');

  /* ───────── 그림자 사냥꾼 (s) ───────── */
  // 일반
  C('s_tag', '사냥 표식', 's', 'skl', 'common', 0, [ap('mark', V2(2, 3)), drw(1)], '표식 [2|3]. 카드 1장 뽑기.', { tgt: 1, vfx: 'shadow' });
  C('s_hunt', '사냥 개시', 's', 'atk', 'common', 1, [dmg(V2(6, 8)), ap('mark', 2)], '피해 {d}. 표식 2.', { tgt: 1, vfx: 'pierce' });
  C('s_pinpoint', '정조준', 's', 'atk', 'common', 1, [fn((x, up) => { const m = st(x.target, 'mark'); if (x.target) delete x.target.st.mark; E.hit(x.target, (up ? 6 : 4) + m * (up ? 4 : 3)); })], '피해 [4|6] + 대상 표식×[3|4]. 표식을 없앰.', { tgt: 1, vfx: 'pierce' });
  C('s_quickcut', '빠른 베기', 's', 'atk', 'common', 0, [fn((x, up) => { const b = up ? 5 : 3; E.hit(x.target, E.c.playedThisTurn >= 2 ? b * 2 : b); })], '피해 [3|5]. 이번 턴 카드를 2장 이상 냈다면 2배.', { tgt: 1, vfx: 'slash' });
  C('s_shadowguard', '그림자 막기', 's', 'skl', 'common', 1, [blk(V2(6, 9)), addc('s_shard', 1)], '방어도 {b}. 그림자 칼날 1장을 손에.', { vfx: 'shadow' });
  C('s_vein', '핏줄 긋기', 's', 'atk', 'common', 1, [dmg(V2(6, 8)), fn((x, up) => { if (st(x.target, 'bleed')) E.apply(x.target, 'bleed', up ? 4 : 3); })], '피해 {d}. 대상이 출혈 상태면 출혈 [3|4].', { tgt: 1, vfx: 'blood' });
  C('s_feint', '속임수', 's', 'skl', 'common', 0, [ap('weak', V2(1, 2)), ap('mark', 1)], '약화 [1|2]. 표식 1.', { tgt: 1, vfx: 'shadow' });
  C('s_needle', '바늘 던지기', 's', 'atk', 'common', 0, [dmg(V2(2, 3)), ap('bleed', V2(1, 2))], '피해 {d}. 출혈 [1|2].', { tgt: 1, vfx: 'pierce' });
  C('s_crossslash', '교차 베기', 's', 'atk', 'common', 1, [dmg(V2(4, 5), { hits: 2 }), ap('mark', 1)], '피해 {d}을 2번. 표식 1.', { tgt: 1, vfx: 'slash' });
  C('s_retreat', '물러서기', 's', 'skl', 'common', 1, [blk(V2(7, 10))], '보존. 방어도 {b}.', { retain: 1, vfx: 'shield' });
  C('s_throat', '목 긋기', 's', 'atk', 'common', 2, [dmg(V2(12, 16)), ap('bleed', V2(2, 3))], '피해 {d}. 출혈 [2|3].', { tgt: 1, vfx: 'slash' });
  C('s_dusk', '황혼 걸음', 's', 'skl', 'common', 1, [fn((x, up) => E.block(P(), (up ? 6 : 4) + E.c.playedThisTurn * 2, true))], '방어도 [4|6] + 이번 턴 낸 카드 1장마다 2.', { vfx: 'shadow' });
  C('s_spinkick', '회전 발차기', 's', 'atk', 'common', 1, [dmg(V2(7, 10)), ap('weak', 1)], '피해 {d}. 약화 1.', { tgt: 1, vfx: 'blunt' });
  C('s_scent', '피 냄새', 's', 'skl', 'common', 1, [fn((x, up) => { for (const e of E.alive()) if (e.st.bleed) E.apply(e, 'bleed', up ? 3 : 2); }), drw(1)], '출혈 상태인 모든 적에게 출혈 [2|3]. 카드 1장.', { vfx: 'blood' });
  C('s_twinshard', '쌍칼날', 's', 'atk', 'common', 1, [dmg(V2(5, 7)), addc('s_shard', 1)], '피해 {d}. 그림자 칼날 1장을 손에.', { tgt: 1, vfx: 'shadow' });
  C('s_lurk', '그늘 숨기', 's', 'skl', 'common', 1, [blk(V2(6, 9)), fn(() => { if (E.alive().some(e => e.st.mark)) E.draw(1); })], '방어도 {b}. 표식된 적이 있으면 카드 1장.', { vfx: 'shadow' });
  C('s_rush', '몰아치기', 's', 'atk', 'common', 1, [fn((x, up) => { const n = 1 + (E.c.atkThisTurn || 0); for (let i = 0; i < n; i++) E.hit(x.target, up ? 4 : 3); })], '피해 [3|4]. 이번 턴 낸 공격 카드마다 1번 더.', { tgt: 1, vfx: 'slash' });
  C('s_snare', '올가미', 's', 'skl', 'common', 1, [blk(V2(5, 7)), ap('mark', V2(2, 3))], '방어도 {b}. 표식 [2|3].', { tgt: 1, vfx: 'shadow' });
  // 고급
  C('s_hunter', '사냥꾼의 눈', 's', 'pow', 'uncommon', 1, [me('pw_hunter', V2(1, 2))], '공격 카드를 낼 때마다 표식된 모든 적에게 출혈 [1|2].');
  C('s_afterdance', '잔상의 춤', 's', 'pow', 'uncommon', V2(2, 1), [me('pw_afterdance', 1)], '턴 종료 시 이번 턴 낸 카드 1장마다 방어도 1.');
  C('s_bloodtide', '붉은 물결', 's', 'pow', 'uncommon', 1, [me('pw_bloodtide', V2(2, 3))], '턴 시작 시 출혈 상태인 모든 적의 출혈 +[2|3].');
  C('s_shardsmith', '칼날 장인', 's', 'pow', 'uncommon', 1, [me('pw_shardsmith', V2(1, 2)), addc('s_shard', 1)], '그림자 칼날을 낼 때마다 무작위 적에게 출혈 [1|2]. 칼날 1장.');
  C('s_zero', '가벼운 손', 's', 'pow', 'uncommon', 1, [me('pw_zero', V2(2, 3))], '비용 0 카드를 낼 때마다 방어도 [2|3].');
  C('s_slip', '미끄러지기', 's', 'skl', 'uncommon', 0, [me('veil', 1), drw(V2(0, 1))], '장막 1.[| 카드 1장 뽑기.]', { ex: 1, vfx: 'shadow' });
  C('s_clot', '응고', 's', 'skl', 'uncommon', 1, [fn((x, up) => { let s = 0; for (const e of E.alive()) { s += e.st.bleed || 0; delete e.st.bleed; } E.block(P(), 3 + s * (up ? 3 : 2), true); })], '모든 적의 출혈을 없앰. 방어도 3 + 없앤 출혈×[2|3].', { vfx: 'blood' });
  C('s_trapline', '사냥꾼의 덫', 's', 'skl', 'uncommon', 1, [ap('mark', V2(2, 3), { all: 1 }), ap('weak', 1, { all: 1 })], '모든 적에게 표식 [2|3], 약화 1.', { vfx: 'shadow' });
  C('s_combo', '연계 마무리', 's', 'atk', 'uncommon', 1, [fn((x, up) => E.hit(x.target, (up ? 5 : 4) + E.c.playedThisTurn * (up ? 4 : 3)))], '피해 [4|5] + 이번 턴 낸 카드 1장마다 [3|4].', { tgt: 1, vfx: 'slash' });
  C('s_volley', '칼날 투척', 's', 'atk', 'uncommon', 1, [fn((x, up) => { const c = E.c; const sh = c.hand.filter(k => k.id === 's_shard'); c.hand = c.hand.filter(k => k.id !== 's_shard'); for (const k of sh) c.exhaust.push(k); for (let i = 0; i < sh.length; i++) for (const e of E.alive()) E.hit(e, up ? 7 : 5); })], '손의 그림자 칼날을 모두 소멸. 1장마다 모든 적에게 피해 [5|7].', { vfx: 'shadow' });
  C('s_deepcut', '깊은 상처', 's', 'atk', 'uncommon', 2, [dmg(V2(9, 12)), fn(x => { const b = st(x.target, 'bleed'); if (b) E.apply(x.target, 'bleed', b); })], '피해 {d}. 대상의 출혈을 2배로.', { tgt: 1, vfx: 'blood' });
  C('s_mirror', '거울 그림자', 's', 'skl', 'uncommon', 1, [me('echo', 1), addc('s_shard', V2(1, 2))], '메아리 1. 그림자 칼날 [1|2]장을 손에.', { vfx: 'shadow' });
  C('s_pounce', '덮치기', 's', 'atk', 'uncommon', 1, [fn((x, up) => { const m = st(x.target, 'mark'); E.hit(x.target, up ? 13 : 10); if (m) E.gainEnergy(1); })], '피해 [10|13]. 표식된 적이면 에너지 1.', { tgt: 1, vfx: 'slash' });
  C('s_redmoon', '핏빛 달밤', 's', 'skl', 'uncommon', 1, [ap('bleed', V2(3, 4), { all: 1 })], '모든 적에게 출혈 [3|4].', { vfx: 'blood' });
  C('s_cutpurse', '소매치기', 's', 'atk', 'uncommon', 0, [fn((x, up) => { const t = x.target; E.hit(t, up ? 6 : 4); if (t && t.dead) E.gainGold(up ? 15 : 10); })], '피해 [4|6]. 처치하면 금화 [10|15].', { tgt: 1, vfx: 'slash' });
  C('s_ghoststep', '유령 걸음', 's', 'skl', 'uncommon', 1, [me('veil', 1), addc('s_shard', V2(1, 2))], '장막 1. 그림자 칼날 [1|2]장을 손에.', { vfx: 'shadow' });
  C('s_tempo', '박자 맞추기', 's', 'skl', 'uncommon', 0, [fn((x, up) => { if (E.c.playedThisTurn >= 3) E.gainEnergy(up ? 2 : 1); })], '이번 턴 카드를 3장 이상 냈다면 에너지 [1|2].', { vfx: 'energy' });
  C('s_nightblade', '밤의 칼', 's', 'atk', 'uncommon', 1, [fn((x, up) => { const b = up ? 11 : 8; E.hit(x.target, P().st.veil ? b * 2 : b); })], '피해 [8|11]. 내게 장막이 있으면 피해 2배.', { tgt: 1, vfx: 'shadow' });
  C('s_markburst', '표식 폭발', 's', 'atk', 'uncommon', 1, [fn((x, up) => { for (const e of E.alive()) { const m = e.st.mark || 0; if (!m) continue; delete e.st.mark; E.hit(e, m * (up ? 5 : 4)); } })], '모든 적의 표식을 없애고, 1마다 그 적에게 피해 [4|5].', { vfx: 'shadow' });
  // 희귀
  C('s_nightveil', '밤의 장막', 's', 'pow', 'rare', V2(3, 2), [me('pw_nightveil', 1)], '턴 시작 시 장막 1.');
  C('s_predator', '포식자', 's', 'pow', 'rare', 1, [me('pw_predator', V2(1, 2))], '적이 쓰러질 때마다 에너지 1, 카드 [1|2]장 뽑기.');
  C('s_echoes', '메아리 숲', 's', 'pow', 'rare', V2(3, 2), [me('pw_echoes', 1)], '턴 시작 시 메아리 1.');
  C('s_redrain', '핏빛 소나기', 's', 'atk', 'rare', 2, [dmg(V2(4, 5), { all: 1, hits: 3 }), ap('bleed', 1, { all: 1 })], '모든 적에게 피해 {d}을 3번. 출혈 1.', { vfx: 'blood' });
  C('s_drain', '피 말리기', 's', 'atk', 'rare', 2, [fn((x, up) => { const b = st(x.target, 'bleed'); if (b) E.loseHP(x.target, b * (up ? 4 : 3), P()); })], '대상이 출혈 수치의 [3|4]배만큼 체력을 잃음.', { tgt: 1, vfx: 'blood' });
  C('s_shadowrain', '그림자 폭우', 's', 'skl', 'rare', 1, [addc('s_shard', V2(5, 7))], '그림자 칼날 [5|7]장을 손에.', { ex: 1, vfx: 'shadow' });
  C('s_assassinate', '암살', 's', 'atk', 'rare', 3, [fn((x, up) => { const b = up ? 36 : 28; E.hit(x.target, st(x.target, 'mark') ? b * 2 : b); })], '피해 [28|36]. 표식된 적에게는 2배.', { tgt: 1, ex: 1, vfx: 'pierce' });
  C('s_stalk', '추적', 's', 'pow', 'rare', 1, [me('pw_stalk', V2(2, 3))], '턴 시작 시 모든 적에게 표식 [2|3].');
  C('s_perfectcrime', '완전 범죄', 's', 'skl', 'rare', V2(2, 1), [fn(() => { for (const k of E.c.hand) k.tmp0 = 1; })], '손에 있는 모든 카드가 이번 턴 비용 0.', { ex: 1, vfx: 'energy' });

  /* ───────── 무색 (n) ───────── */
  // 일반
  C('n_jab', '견제', 'n', 'atk', 'common', 1, [dmg(V2(5, 8)), drw(1)], '피해 {d}. 카드 1장 뽑기.', { tgt: 1, vfx: 'blunt' });
  C('n_brace', '몸 굳히기', 'n', 'skl', 'common', 1, [blk(V2(7, 10))], '방어도 {b}.', { vfx: 'shield' });
  C('n_kick', '발길질', 'n', 'atk', 'common', 0, [dmg(V2(3, 5)), ap('weak', 1)], '피해 {d}. 약화 1.', { tgt: 1, vfx: 'blunt' });
  C('n_sidestep', '옆걸음', 'n', 'skl', 'common', 0, [blk(V2(3, 5))], '방어도 {b}.', { vfx: 'shield' });
  C('n_cleave', '내려찍기', 'n', 'atk', 'common', 2, [dmg(V2(14, 18))], '피해 {d}.', { tgt: 1, vfx: 'blunt' });
  C('n_sweep', '쓸어 베기', 'n', 'atk', 'common', 1, [dmg(V2(5, 7), { all: 1 })], '모든 적에게 피해 {d}.', { vfx: 'slash' });
  C('n_focus', '숨 고르기', 'n', 'skl', 'common', 1, [drw(V2(2, 3))], '카드 [2|3]장 뽑기.', { vfx: 'draw' });
  C('n_shieldbash', '방패 밀치기', 'n', 'atk', 'common', 1, [fn((x, up) => E.hit(x.target, (up ? 4 : 2) + P().block))], '피해 [2|4] + 내 방어도.', { tgt: 1, vfx: 'blunt' });
  C('n_whetstone', '숫돌질', 'n', 'skl', 'common', 0, [fn((x, up) => { const h = E.c.hand.filter(k => !k.up && D.CARDS[k.id].type !== 'curse' && D.CARDS[k.id].type !== 'status'); for (let i = 0; i < (up ? 2 : 1) && h.length; i++) h.splice(Math.floor(E.rng() * h.length), 1)[0].up = 1; })], '손의 무작위 카드 [1|2]장을 이번 전투 동안 강화.', { ex: 1, vfx: 'buff' });
  C('n_tonic', '강장제', 'n', 'skl', 'common', 1, [{ op: 'heal', v: V2(3, 5) }, blk(3)], '체력 [3|5] 회복. 방어도 {b}.', { ex: 1, vfx: 'heal' });
  C('n_feintstrike', '헛손질', 'n', 'atk', 'common', 1, [dmg(V2(5, 7)), ap('vuln', 1)], '피해 {d}. 취약 1.', { tgt: 1, vfx: 'slash' });
  C('n_hide', '웅크리기', 'n', 'skl', 'common', 1, [blk(V2(5, 7))], '보존. 방어도 {b}.', { retain: 1, vfx: 'shield' });
  C('n_throw', '돌 던지기', 'n', 'atk', 'common', 0, [dmg(V2(4, 6), { rand: 1 })], '무작위 적에게 피해 {d}.', { vfx: 'blunt' });
  C('n_rummage', '뒤적이기', 'n', 'skl', 'common', 0, [drw(V2(1, 2))], '휘발. 카드 [1|2]장 뽑기.', { eth: 1, vfx: 'draw' });
  // 고급
  C('n_secondwind', '재정비', 'n', 'skl', 'uncommon', 1, [fn((x, up) => { const c = E.c; const bad = c.hand.filter(k => ['curse', 'status'].includes(D.CARDS[k.id].type)); c.hand = c.hand.filter(k => !bad.includes(k)); for (const k of bad) { c.exhaust.push(k); E.block(P(), up ? 7 : 5, true); } })], '손의 저주·상태 카드를 모두 소멸. 1장마다 방어도 [5|7].', { vfx: 'shield' });
  C('n_dust', '먼지 털기', 'n', 'skl', 'uncommon', 0, [fn(() => { const c = E.c; const i = c.hand.findIndex(k => ['curse', 'status'].includes(D.CARDS[k.id].type)); if (i >= 0) c.exhaust.push(c.hand.splice(i, 1)[0]); }), drw(V2(1, 2))], '손의 저주·상태 카드 1장을 소멸. 카드 [1|2]장 뽑기.', { vfx: 'draw' });
  C('n_copy', '거울 상자', 'n', 'skl', 'uncommon', V2(1, 0), [fn(() => { const h = E.c.hand.filter(k => !['curse', 'status'].includes(D.CARDS[k.id].type)); const k = E.rand(h); if (k) E.addCard(k.id, 'hand', 1, k.up); })], '손에 있는 무작위 카드 1장을 복사해 손에.', { ex: 1, vfx: 'arcane' });
  C('n_adrenal', '각성제', 'n', 'skl', 'uncommon', 0, [en(1), drw(V2(1, 2))], '에너지 1. 카드 [1|2]장 뽑기.', { ex: 1, vfx: 'energy' });
  C('n_warcry', '함성', 'n', 'skl', 'uncommon', 0, [me('str', V2(3, 4)), me('tstr', V2(3, 4))], '이번 턴 힘 [3|4].', { ex: 1, vfx: 'buff' });
  C('n_ironskin', '무쇠 피부', 'n', 'pow', 'uncommon', 1, [me('plate', V2(3, 4))], '갑주 [3|4].');
  C('n_vigor', '기운 북돋기', 'n', 'pow', 'uncommon', 2, [me('regen', V2(2, 3))], '재생 [2|3]: 턴 종료 시 체력 회복.');
  C('n_counter', '받아치기', 'n', 'skl', 'uncommon', 1, [blk(V2(6, 8)), me('thorns', V2(2, 3))], '방어도 {b}. 가시 [2|3].', { vfx: 'shield' });
  C('n_stagger', '비틀 타격', 'n', 'atk', 'uncommon', 1, [dmg(V2(6, 8)), ap('weak', V2(1, 2)), ap('vuln', 1)], '피해 {d}. 약화 [1|2]. 취약 1.', { tgt: 1, vfx: 'blunt' });
  C('n_chainswing', '사슬 채찍', 'n', 'atk', 'uncommon', 2, [dmg(V2(7, 10), { all: 1 }), ap('weak', 1, { all: 1 })], '모든 적에게 피해 {d}, 약화 1.', { vfx: 'blunt' });
  C('n_gamble', '판 뒤집기', 'n', 'skl', 'uncommon', 0, [fn((x, up) => { const c = E.c; const n = c.hand.length; for (const k of c.hand) c.discard.push(k); c.hand = []; E.draw(n + (up ? 1 : 0)); })], '손패를 모두 버리고 그 수[|+1]만큼 뽑기.', { ex: 1, vfx: 'draw' });
  C('n_prep', '채비', 'n', 'skl', 'uncommon', 1, [blk(V2(4, 6)), drw(2)], '방어도 {b}. 카드 2장 뽑기.', { vfx: 'draw' });
  C('n_charm', '결계 부적', 'n', 'skl', 'uncommon', 1, [me('ward', V2(1, 2)), blk(4)], '결계 [1|2]. 방어도 {b}.', { vfx: 'arcane' });
  C('n_heavyblow', '묵직한 일격', 'n', 'atk', 'uncommon', 2, [fn((x, up) => E.hit(x.target, (up ? 13 : 10) + 2 * (P().st.str || 0)))], '피해 [10|13]. 힘이 3배로 적용.', { tgt: 1, vfx: 'blunt' });
  C('n_signal', '신호탄', 'n', 'skl', 'uncommon', 0, [ap('vuln', V2(1, 2), { all: 1 })], '모든 적에게 취약 [1|2].', { ex: 1, vfx: 'light' });
  C('n_bulwark', '방패벽', 'n', 'skl', 'uncommon', 2, [blk(V2(16, 21))], '방어도 {b}.', { vfx: 'shield' });
  C('n_bloodtrade', '피의 거래', 'n', 'skl', 'uncommon', 0, [en(2), drw(V2(0, 1))], '대가: 체력 3. 에너지 2.[| 카드 1장 뽑기.]', { hp: 3, ex: 1, vfx: 'blood' });
  C('n_mimic', '흉내 내기', 'n', 'skl', 'uncommon', 1, [me('echo', 1)], '메아리 1: 다음 공격 카드가 두 번 발동.', { ex: V2(1, 0), vfx: 'arcane' });
  // 희귀
  C('n_overdrive', '과부하', 'n', 'skl', 'rare', 0, [en(V2(3, 4)), addc('x_jam', 2, 'discard')], '에너지 [3|4]. 과열 2장을 버린 카드 더미에.', { ex: 1, vfx: 'energy' });
  C('n_timewarp', '시간 비틀기', 'n', 'skl', 'rare', 1, [drw(V2(3, 4)), en(V2(1, 2))], '카드 [3|4]장 뽑기. 에너지 [1|2].', { ex: 1, vfx: 'arcane' });
  C('n_titan', '거인의 일격', 'n', 'atk', 'rare', 3, [dmg(V2(28, 36))], '피해 {d}.', { tgt: 1, vfx: 'blunt' });
  C('n_ironwall', '철벽', 'n', 'skl', 'rare', 2, [blk(V2(20, 26)), me('keepBlock', 1)], '방어도 {b}. 다음 턴 방어도가 사라지지 않음.', { ex: 1, vfx: 'shield' });
  C('n_hoard', '금화 주머니', 'n', 'skl', 'rare', 1, [fn((x, up) => E.gainGold(up ? 50 : 35))], '금화 [35|50] 획득.', { ex: 1, vfx: 'buff' });
  C('n_chaos', '혼돈 주사위', 'n', 'skl', 'rare', 0, [fn((x, up) => { const pool = Object.values(D.CARDS).filter(d => ['common', 'uncommon', 'rare'].includes(d.rar) && d.type !== 'pow' && d.id !== 'n_chaos'); const n = up ? 3 : 2; for (let i = 0; i < n; i++) { const d = E.rand(pool); const before = E.c.hand.length; E.addCard(d.id, 'hand', 1); if (E.c.hand.length > before) E.c.hand[E.c.hand.length - 1].tmp0 = 1; } })], '무작위 카드 [2|3]장을 손에. 이번 턴 비용 0.', { ex: 1, vfx: 'arcane' });
  C('n_berserk', '광전사의 피', 'n', 'pow', 'rare', V2(1, 0), [me('pw_berserk', 1)], '턴 시작 시 에너지 1. 대가로 체력 2를 잃음.');
  C('n_mastery', '달인의 경지', 'n', 'pow', 'rare', V2(2, 1), [me('str', 2), me('dex', 2)], '힘 2. 민첩 2.');
  C('n_panacea', '만병통치약', 'n', 'skl', 'rare', 1, [{ op: 'heal', v: V2(10, 15) }, fn(() => { const p = P(); for (const s of ['weak', 'vuln', 'frail', 'burn', 'bleed']) delete p.st[s]; })], '체력 [10|15] 회복. 내 해로운 효과를 모두 없앰.', { ex: 1, vfx: 'heal' });
  C('n_lastgambit', '마지막 수', 'n', 'atk', 'rare', -1, [fn((x, up) => { for (let i = 0; i < x.x; i++) E.hit(x.target, up ? 9 : 7); })], 'X: 피해 [7|9]를 X번.', { tgt: 1, vfx: 'slash' });

  /* ───────── 저주 (x, curse) ───────── */
  const unp = { unp: 1 };
  const hand = () => E.c.hand.length;
  C('x_regret', '후회', 'x', 'curse', 'curse', -2, [], '사용 불가. 턴 끝에 손에 있으면 손패 1장마다 체력 1 잃기.', Object.assign({ endHand: () => E.loseHP(P(), hand()) }, unp));
  C('x_shackle', '족쇄', 'x', 'curse', 'curse', -2, [], '사용 불가. 턴 끝에 손에 있으면 허약 2.', Object.assign({ endHand: () => E.apply(P(), 'frail', 2) }, unp));
  C('x_crack', '금 간 마음', 'x', 'curse', 'curse', -2, [], '사용 불가. 턴 끝에 손에 있으면 취약 2.', Object.assign({ endHand: () => E.apply(P(), 'vuln', 2) }, unp));
  C('x_debt', '빚', 'x', 'curse', 'curse', -2, [], '사용 불가. 턴 끝에 손에 있으면 금화 5 잃기.', Object.assign({ endHand: () => { E.run.gold = Math.max(0, E.run.gold - 5); } }, unp));
  C('x_rot', '부패', 'x', 'curse', 'curse', -2, [], '사용 불가. 턴 끝에 손에 있으면 체력 2 잃기.', Object.assign({ endHand: () => E.loseHP(P(), 2) }, unp));
  C('x_burden', '짐', 'x', 'curse', 'curse', 2, [], '쓸모없는 저주. 내면 이번 전투에서 치워집니다.', { ex: 1 });
  C('x_nightmare', '악몽', 'x', 'curse', 'curse', -2, [], '사용할 수 없음. 휘발.', { unp: 1, eth: 1 });
  C('x_blight', '역병', 'x', 'curse', 'curse', -2, [], '사용 불가. 턴 끝에 손에 있으면 내게 출혈 2.', Object.assign({ endHand: () => E.apply(P(), 'bleed', 2) }, unp));
  C('x_hollow', '공허감', 'x', 'curse', 'curse', -2, [], '사용 불가. 턴 끝에 손에 있으면 이번 전투 힘 -1.', Object.assign({ endHand: () => { const p = P(); p.st.str = (p.st.str || 0) - 1; if (!p.st.str) delete p.st.str; } }, unp));
  C('x_omen', '흉조', 'x', 'curse', 'curse', -2, [], '사용 불가. 턴 끝에 손에 있으면 무작위 적의 힘 +1.', Object.assign({ endHand: () => { const e = rnd(); if (e) E.apply(e, 'str', 1); } }, unp));
  C('x_bind', '속박', 'x', 'curse', 'curse', -2, [], '사용할 수 없음. 보존.', { unp: 1, retain: 1 });
  /* ───────── 상태 (x, status) ───────── */
  C('x_ash', '재', 'x', 'status', 'status', 1, [], '사용하면 소멸.', { ex: 1 });
  C('x_mud', '진흙', 'x', 'status', 'status', 2, [], '사용하면 소멸.', { ex: 1 });
  C('x_frostbite', '동상', 'x', 'status', 'status', -2, [], '사용 불가. 휘발. 턴 끝에 손에 있으면 체력 1 잃기.', Object.assign({ eth: 1, endHand: () => E.loseHP(P(), 1) }, unp));
  C('x_daze', '현기증', 'x', 'status', 'status', -2, [], '사용할 수 없음. 휘발.', { unp: 1, eth: 1 });
  C('x_splinter', '가시 파편', 'x', 'status', 'status', -2, [], '사용 불가. 턴 끝에 손에 있으면 내게 화상 2.', Object.assign({ endHand: () => E.apply(P(), 'burn', 2) }, unp));
  C('x_leech', '거머리', 'x', 'status', 'status', -2, [], '사용 불가. 턴 끝에 손에 있으면 무작위 적이 체력 3 회복.', Object.assign({ endHand: () => { const e = rnd(); if (e) E.heal(e, 3); } }, unp));
  C('x_static', '정전기', 'x', 'status', 'status', 0, [fn(() => E.loseHP(P(), 1))], '사용하면 체력 1을 잃고 소멸.', { ex: 1, vfx: 'lightning' });
  C('x_soot', '그을음', 'x', 'status', 'status', -2, [], '사용 불가. 휘발. 턴 끝에 손에 있으면 약화 2.', Object.assign({ eth: 1, endHand: () => E.apply(P(), 'weak', 2) }, unp));
})();
