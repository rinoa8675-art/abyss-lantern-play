'use strict';
/* 확장 카드: 서리 술사(f)·태엽 기술자(m)·혈맹 술사(b) 각 42장 + 직업별 토큰 1장.
   새 시너지 — 서리: 보존 카드가 손에서 자라남, 얼음 조각·갑주
               태엽: 부품 토큰 조합, 충전(다음 턴 에너지), 과열 활용
               혈맹: 잃은 체력이 많을수록 강해짐, 핏방울, 파멸 증폭 */
(function () {
  const { C, V2, dmg, blk, ap, me, drw, en, fn, addc } = D._h;
  const P = () => E.P();
  const frz = t => !!(t && t.st.frozen);
  const take = s => { const p = P(), n = p.st[s] || 0; delete p.st[s]; return n; };
  const spend = (s, n) => { const p = P(); if ((p.st[s] || 0) < n) return false; p.st[s] -= n; if (!p.st[s]) delete p.st[s]; return true; };
  const chilled = () => E.alive().filter(e => e.st.chill || e.st.frozen).length;
  const tur = () => P().st.tur || 0;
  const miss = () => Math.max(0, P().maxHp - P().hp);
  const low = () => P().hp * 2 <= P().maxHp;
  const rnd = () => E.rand(E.alive());
  // 보존 카드 성장: 손에 남은 채 턴이 끝날 때마다 이 카드의 보너스 +n (같은 카드가 여러 장이어도 한 번씩만)
  const grow = (id, f) => () => { const c = E.c; if (!c) return; for (const k of c.hand) if (k.id === id && k._g !== c.turn) { k._g = c.turn; k.bonus = f(k.bonus || 0, k.up); } };
  const freeze = t => { if (t && !t.dead && !t.st.frozen) E.apply(t, 'chill', Math.max(1, E.freezeAt(t) - (t.st.chill || 0))); };
  const exhaustAll = id => { const c = E.c; let n = 0; for (const pile of ['hand', 'draw', 'discard']) { const keep = []; for (const k of c[pile]) { if (k.id === id) { c.exhaust.push(k); n++; } else keep.push(k); } c[pile] = keep; } return n; };

  Object.assign(D.KW, {
    '얼음 조각': '0비용 공격 토큰. 피해와 냉기 2를 주고 소멸합니다.',
    '부품': '0비용 토큰. 태엽 1과 방어도를 얻고 소멸합니다.',
    '충전': '다음 턴 시작 시 수치만큼 에너지를 얻습니다.',
    '핏방울': '0비용 토큰. 체력 2를 회복하고 영혼 1을 얻고 소멸합니다.',
  });

  Object.assign(D.ST, {
    // 서리
    pw_hoard: { n: '얼음 저장고', i: 'fa-box-archive', c: '#a8e6ff', pw: 1, d: v => `턴 종료 시 손에 남은 카드 1장마다 결정 ${v}.`, te: v => { const n = E.c.hand.length; if (n) E.apply(P(), 'cry', v * n); } },
    pw_stillness: { n: '고요한 겨울', i: 'fa-snowflake', c: '#dff6ff', pw: 1, d: v => `보존 카드를 낼 때마다 방어도 ${v}, 모든 적에게 냉기 2.`, cp: (v, d) => { if (d.retain) { E.block(P(), v); for (const e of E.alive()) E.apply(e, 'chill', 2); } } },
    pw_icicle: { n: '고드름 장막', i: 'fa-icicles', c: '#cfefff', pw: 1, d: v => `적이 빙결될 때마다 모든 적에게 피해 ${v}.`, frz: v => { for (const e of E.alive()) E.deal(P(), e, v, false); } },
    pw_snowfield: { n: '설원', i: 'fa-mountain', c: '#dff6ff', pw: 1, d: v => `적이 쓰러질 때마다 모든 적에게 냉기 ${v}.`, kill: v => { for (const e of E.alive()) E.apply(e, 'chill', v); } },
    pw_shardsmith: { n: '얼음 공방', i: 'fa-icicles', c: '#a8e6ff', pw: 1, d: v => `턴 시작 시 얼음 조각 ${v}장을 손에.`, ts: v => E.addCard('f_shard', 'hand', v) },
    pw_polar: { n: '극야', i: 'fa-moon', c: '#9fe3ff', pw: 1, d: v => `적이 빙결될 때마다 에너지 ${v}.`, frz: v => E.gainEnergy(v) },
    pw_lattice: { n: '결정 격자', i: 'fa-cubes', c: '#a8e6ff', pw: 1, d: v => `턴 시작 시 결정이 5 이상이면 에너지 ${v}, 카드 1장 뽑기.`, ts: v => { if ((P().st.cry || 0) >= 5) { E.gainEnergy(v); E.draw(1); } } },
    // 태엽
    charged: { n: '충전', i: 'fa-car-battery', c: '#ffe08a', d: v => `다음 턴 시작 시 에너지 ${v}.`, ts: v => { delete P().st.charged; E.gainEnergy(v); } },
    pw_workshop: { n: '작업대', i: 'fa-screwdriver-wrench', c: '#ffcf7a', pw: 1, d: v => `부품 카드를 낼 때마다 무작위 적에게 피해 ${v}.`, cp: (v, d) => { if (d.part) { const e = rnd(); if (e) E.deal(P(), e, v, false); } } },
    pw_supply: { n: '보급 상자', i: 'fa-box', c: '#e0b56b', pw: 1, d: v => `턴 시작 시 부품 ${v}장을 손에.`, ts: v => E.addCard('m_part', 'hand', v) },
    pw_heatsink: { n: '방열판', i: 'fa-fan', c: '#7fd6ff', pw: 1, d: v => `과열을 낼 때마다 포탑 ${v}개가 발사.`, cp: (v, d) => { if (d.id === 'x_jam' && tur()) E.fireTurrets(v); } },
    pw_ammo: { n: '탄약 벨트', i: 'fa-link', c: '#ffcf7a', pw: 1, d: v => `포탑이 쏠 때마다 태엽 ${v}.`, tf: v => E.apply(P(), 'gear', v) },
    pw_flywheel: { n: '플라이휠', i: 'fa-circle-notch', c: '#e0b56b', pw: 1, d: v => `태엽 1을 얻을 때마다 방어도 ${v}.`, gain: (v, s, a) => { if (s === 'gear') E.block(P(), v * a); } },
    pw_mainspring: { n: '주태엽', i: 'fa-gear', c: '#ffcf7a', pw: 1, d: v => `턴 시작 시 태엽 5를 풀어 에너지 ${v}, 카드 1장 뽑기.`, ts: v => { if (spend('gear', 5)) { E.gainEnergy(v); E.draw(1); } } },
    // 혈맹
    pw_wrath: { n: '피의 보복', i: 'fa-droplet', c: '#ff4d6d', pw: 1, d: v => `체력을 잃을 때마다 무작위 적에게 피해 ${v}.`, hurt: v => { const e = rnd(); if (e) E.deal(P(), e, v, false); } },
    pw_desperate: { n: '절박함', i: 'fa-heart-pulse', c: '#ff4d6d', pw: 1, d: v => `턴 시작 시 체력이 절반 이하면 에너지 ${v}.`, ts: v => { if (low()) E.gainEnergy(v); } },
    pw_reaper: { n: '죽음의 사신', i: 'fa-skull', c: '#c070ff', pw: 1, d: v => `적이 쓰러질 때마다 모든 적에게 파멸 ${v}.`, kill: v => { for (const e of E.alive()) E.apply(e, 'doom', v); } },
    pw_doomclock: { n: '종말 시계', i: 'fa-clock', c: '#c070ff', pw: 1, d: v => `턴 종료 시 파멸 상태인 적의 파멸 +${v}.`, te: v => { for (const e of E.alive()) if (e.st.doom) E.apply(e, 'doom', v); } },
    pw_sanguine: { n: '붉은 눈뜸', i: 'fa-eye', c: '#ff4d6d', pw: 1, d: v => `턴 시작 시 체력 2를 대가로 카드 ${v}장 더 뽑기.`, ts: v => { if (P().hp > 2) { E.payHP(2); E.draw(v); } } },
    pw_lowtide: { n: '진홍의 화신', i: 'fa-fire', c: '#ff2d55', pw: 1, d: v => `턴 시작 시 체력이 절반 이하면 힘 ${v}.`, ts: v => { if (low()) E.apply(P(), 'str', v); } },
    pw_bond: { n: '피의 맹약', i: 'fa-handshake', c: '#c070ff', pw: 1, d: v => `대가로 잃은 체력 1마다 모든 적에게 파멸 ${v}.`, pay: (v, l) => { for (const e of E.alive()) E.apply(e, 'doom', v * l); } },
  });

  /* ───────── 토큰 ───────── */
  C('f_shard', '얼음 조각', 'f', 'atk', 'token', 0, [dmg(V2(3, 4)), ap('chill', 2)], '피해 {d}. 냉기 2.', { tgt: 1, ex: 1, vfx: 'ice' });
  C('m_part', '부품', 'm', 'skl', 'token', 0, [me('gear', 1), blk(V2(3, 4))], '태엽 1. 방어도 {b}.', { ex: 1, part: 1, vfx: 'mech' });
  C('b_drop', '핏방울', 'b', 'skl', 'token', 0, [{ op: 'heal', v: 2 }, me('soul', 1)], '체력 2 회복. 영혼 1.', { ex: 1, vfx: 'heal' });

  /* ───────── 서리 술사 (f) +42 ───────── */
  // 일반 17
  C('f_flurry', '눈송이 난무', 'f', 'atk', 'common', 1, [fn((x, up) => { for (let i = 0; i < 3; i++) { if (!x.target || x.target.dead) break; E.hit(x.target, up ? 3 : 2); E.apply(x.target, 'chill', 1); } })], '피해 [2|3]과 냉기 1을 3번.', { tgt: 1 });
  C('f_hoarfrost', '상고대', 'f', 'skl', 'common', 1, [blk(V2(6, 9))], '보존. 방어도 {b}.', { retain: 1, vfx: 'shield' });
  C('f_shardtoss', '얼음 조각 던지기', 'f', 'skl', 'common', 1, [addc('f_shard', V2(2, 3), 'hand')], '얼음 조각 [2|3]장을 손에.');
  C('f_chillwind', '찬바람', 'f', 'atk', 'common', 1, [dmg(V2(4, 6), { all: 1 }), fn(() => { for (const e of E.alive()) if (e.st.chill) E.apply(e, 'chill', 2); })], '모든 적에게 피해 {d}. 냉기 상태인 적은 냉기 2 더.');
  C('f_frostguard', '서리 수호', 'f', 'skl', 'common', 1, [blk(V2(5, 7)), ap('chill', V2(3, 5))], '방어도 {b}. 냉기 [3|5].', { tgt: 1 });
  C('f_iceplate', '얼음 갑주', 'f', 'skl', 'common', 1, [me('plate', V2(3, 4))], '갑주 [3|4].', { vfx: 'shield' });
  C('f_patience', '기다리는 결정', 'f', 'skl', 'common', 0, [fn((x, up) => E.apply(P(), 'cry', (up ? 2 : 1) + (x.card.bonus || 0)))], '보존. 결정 [1|2]. 손에 남은 채 턴이 끝날 때마다 +1.', { retain: 1, endHand: grow('f_patience', b => Math.min(b + 1, 9)) });
  C('f_glacialblade', '빙하 검', 'f', 'atk', 'common', 1, [fn((x, up) => E.hit(x.target, (up ? 10 : 7) + (x.card.bonus || 0)))], '보존. 피해 [7|10]. 손에 남은 채 턴이 끝날 때마다 +3.', { tgt: 1, retain: 1, vfx: 'slash', endHand: grow('f_glacialblade', b => Math.min(b + 3, 30)) });
  C('f_coldfront', '한랭 전선', 'f', 'skl', 'common', 1, [ap('chill', V2(2, 3), { all: 1 }), addc('f_shard', 1, 'hand')], '모든 적에게 냉기 [2|3]. 얼음 조각 1장을 손에.');
  C('f_brittle', '부서지기 쉬운 몸', 'f', 'skl', 'common', 1, [ap('vuln', V2(1, 2)), ap('chill', 4)], '취약 [1|2]. 냉기 4.', { tgt: 1 });
  C('f_rimeslash', '서리 베기', 'f', 'atk', 'common', 1, [dmg(V2(8, 11)), fn(x => { if (x.target && (x.target.st.chill || frz(x.target))) E.block(P(), 4); })], '피해 {d}. 대상이 냉기·빙결 상태면 방어도 4.', { tgt: 1, vfx: 'slash' });
  C('f_crystalshot', '결정 탄환', 'f', 'atk', 'common', 0, [fn((x, up) => E.hit(x.target, (up ? 6 : 4) + (spend('cry', 1) ? 4 : 0)))], '피해 [4|6]. 결정 1을 소모해 피해 +4.', { tgt: 1, vfx: 'pierce' });
  C('f_snowbank', '눈더미', 'f', 'skl', 'common', 2, [blk(V2(11, 15)), me('keepBlock', 1)], '방어도 {b}. 다음 턴에도 방어도가 남습니다.', { vfx: 'shield' });
  C('f_freezeburn', '동상 자국', 'f', 'atk', 'common', 1, [fn((x, up) => { const l = E.hit(x.target, up ? 8 : 6); if (x.target && !x.target.dead) E.apply(x.target, 'chill', Math.max(2, Math.floor(l / 2))); })], '피해 [6|8]. 깎은 체력의 절반만큼 냉기(최소 2).', { tgt: 1 });
  C('f_meltwater', '녹은 물', 'f', 'skl', 'common', 0, [fn((x, up) => { if (spend('cry', 1)) { E.gainEnergy(1); if (up) E.draw(1); } })], '결정 1을 소모해 에너지 1[|, 카드 1장 뽑기].', { vfx: 'energy' });
  C('f_wintersong', '겨울 노래', 'f', 'skl', 'common', 1, [blk(V2(4, 6)), ap('chill', 2, { all: 1 })], '보존. 방어도 {b}. 모든 적에게 냉기 2.', { retain: 1 });
  C('f_icepick', '얼음 송곳', 'f', 'atk', 'common', 1, [dmg(V2(6, 9)), fn(x => { if (frz(x.target)) E.addCard('f_shard', 'hand', 2); })], '피해 {d}. 빙결된 적이면 얼음 조각 2장을 손에.', { tgt: 1, vfx: 'pierce' });
  // 고급 17
  C('f_hoard', '얼음 저장고', 'f', 'pow', 'uncommon', V2(1, 0), [me('pw_hoard', 1)], '턴 종료 시 손에 남은 카드 1장마다 결정 1.');
  C('f_stillness', '고요한 겨울', 'f', 'pow', 'uncommon', 1, [me('pw_stillness', V2(4, 6))], '보존 카드를 낼 때마다 방어도 [4|6], 모든 적에게 냉기 2.');
  C('f_shardsmith', '조각 연마', 'f', 'pow', 'uncommon', V2(2, 1), [me('pw_shardsmith', 1)], '턴 시작 시 얼음 조각 1장을 손에.');
  C('f_icicleveil', '고드름 장막', 'f', 'pow', 'uncommon', 1, [me('pw_icicle', V2(5, 7))], '적이 빙결될 때마다 모든 적에게 피해 [5|7].');
  C('f_glacialwall', '빙벽 쌓기', 'f', 'skl', 'uncommon', 2, [blk(V2(8, 11)), me('plate', 3)], '방어도 {b}. 갑주 3.', { vfx: 'shield' });
  C('f_frozenspear', '동결 투창', 'f', 'atk', 'uncommon', 2, [fn((x, up) => E.hit(x.target, (up ? 16 : 12) + (x.card.bonus || 0)))], '보존. 피해 [12|16]. 손에 남은 채 턴이 끝날 때마다 +4.', { tgt: 1, retain: 1, vfx: 'pierce', endHand: grow('f_frozenspear', b => Math.min(b + 4, 40)) });
  C('f_crystalcannon', '결정 대포', 'f', 'atk', 'uncommon', 2, [fn((x, up) => { const n = take('cry'); E.hit(x.target, 4 + n * (up ? 5 : 4)); if (n && x.target && !x.target.dead) E.apply(x.target, 'chill', n); })], '피해 4 + 결정 1마다 [4|5], 냉기도 그만큼. 결정을 모두 소모.', { tgt: 1, vfx: 'arcane' });
  C('f_deepfreeze', '심층 동결', 'f', 'skl', 'uncommon', 1, [fn((x, up) => { const t = x.target, was = frz(t); E.apply(t, 'chill', up ? 12 : 8); if (!was && frz(t)) E.draw(2); })], '냉기 [8|12]. 이번에 빙결되면 카드 2장 뽑기.', { tgt: 1 });
  C('f_shardburst', '조각 폭발', 'f', 'atk', 'uncommon', 1, [fn((x, up) => { const n = exhaustAll('f_shard'); for (let i = 0; i < n; i++) { for (const e of E.alive()) E.hit(e, up ? 7 : 5); if (!E.alive().length) break; } })], '얼음 조각을 모두 소멸시켜 1장마다 모든 적에게 피해 [5|7].');
  C('f_frostfang', '서리 송곳니', 'f', 'atk', 'uncommon', 1, [dmg(V2(3, 4), { hits: 2 }), ap('chill', V2(3, 4))], '피해 {d}을 2번. 냉기 [3|4].', { tgt: 1, vfx: 'slash' });
  C('f_bitter', '혹한', 'f', 'skl', 'uncommon', V2(2, 1), [fn(() => { for (const e of E.alive()) if (e.st.chill) E.apply(e, 'chill', e.st.chill); })], '모든 적의 냉기를 2배로.', { ex: 1 });
  C('f_crystalaegis', '결정 방벽', 'f', 'skl', 'uncommon', 1, [me('cry', V2(3, 4)), me('plate', 1)], '결정 [3|4]. 갑주 1.', { vfx: 'shield' });
  C('f_icebridge', '얼음 다리', 'f', 'skl', 'uncommon', 1, [drw(V2(2, 3))], '보존. 카드 [2|3]장 뽑기.', { retain: 1, vfx: 'draw' });
  C('f_thaw', '해빙', 'f', 'atk', 'uncommon', 1, [fn((x, up) => { for (const e of E.alive()) if (e.st.frozen) { delete e.st.frozen; E.hit(e, up ? 16 : 12); } })], '빙결된 적을 모두 녹이고 각각 피해 [12|16].');
  C('f_frostlink', '서리 사슬', 'f', 'skl', 'uncommon', 0, [fn((x, up) => { const n = (up ? 1 : 0) + chilled(); if (n) E.apply(P(), 'cry', n); })], '결정 [0|1] + 냉기·빙결 상태인 적 하나마다 1.');
  C('f_snowfield', '설원', 'f', 'pow', 'uncommon', 1, [me('pw_snowfield', V2(4, 6))], '적이 쓰러질 때마다 모든 적에게 냉기 [4|6].');
  C('f_glaciate', '빙하화', 'f', 'skl', 'uncommon', 2, [blk(V2(10, 14)), fn(() => { const n = take('cry'); if (n) E.apply(P(), 'plate', n); })], '방어도 {b}. 결정을 모두 소모해 1마다 갑주 1.', { vfx: 'shield' });
  // 희귀 8
  C('f_eternalwinter', '영원한 겨울', 'f', 'pow', 'rare', V2(3, 2), [me('pw_blizzard', 3), me('pw_deepcold', 1)], '턴 시작 시 모든 적에게 냉기 3. 냉기를 걸 때마다 +1.');
  C('f_icecoffin', '얼음 관', 'f', 'skl', 'rare', 2, [fn(x => freeze(x.target)), me('plate', V2(3, 5))], '대상을 빙결시킵니다. 갑주 [3|5].', { tgt: 1, ex: 1 });
  C('f_icework', '얼음 공방', 'f', 'pow', 'rare', 2, [me('pw_shardsmith', V2(2, 3))], '턴 시작 시 얼음 조각 [2|3]장을 손에.');
  C('f_perfectcrystal', '완벽한 결정', 'f', 'atk', 'rare', 1, [fn((x, up) => E.hit(x.target, (up ? 14 : 10) + (x.card.bonus || 0)))], '보존. 피해 [10|14]. 손에 남은 채 턴이 끝날 때마다 피해 2배.', { tgt: 1, retain: 1, vfx: 'arcane', endHand: grow('f_perfectcrystal', (b, up) => Math.min(b * 2 + (up ? 14 : 10), 90)) });
  C('f_polarnight', '극야', 'f', 'pow', 'rare', V2(2, 1), [me('pw_polar', 1)], '적이 빙결될 때마다 에너지 1.');
  C('f_icestorm', '얼음 유성우', 'f', 'atk', 'rare', 3, [fn((x, up) => { for (let i = 0; i < 6; i++) { if (i) E.beat(); const e = rnd(); if (!e) break; const b = up ? 6 : 5; E.hit(e, frz(e) ? b * 2 : b); } })], '무작위 적에게 피해 [5|6]를 6번. 빙결된 적에게는 2배.');
  C('f_mirrorlake', '거울 호수', 'f', 'skl', 'rare', V2(2, 1), [fn(() => { const b = P().block; if (b) E.block(P(), b); })], '방어도를 2배로.', { ex: 1, vfx: 'shield' });
  C('f_lattice', '결정 격자', 'f', 'pow', 'rare', V2(2, 1), [me('pw_lattice', 1), me('cry', 2)], '턴 시작 시 결정이 5 이상이면 에너지 1, 카드 1장. 결정 2.');

  /* ───────── 태엽 기술자 (m) +42 ───────── */
  const parts = () => E.c.hand.filter(k => D.CARDS[k.id].part).length;
  // 일반 17
  C('m_toolbox', '공구 상자', 'm', 'skl', 'common', 1, [addc('m_part', V2(2, 3), 'hand')], '부품 [2|3]장을 손에.');
  C('m_weld', '용접', 'm', 'atk', 'common', 1, [dmg(V2(7, 10)), addc('m_part', 1, 'hand')], '피해 {d}. 부품 1장을 손에.', { tgt: 1, vfx: 'fire' });
  C('m_nailgun', '못총', 'm', 'atk', 'common', 1, [dmg(V2(2, 3), { rand: 1, hits: 4 })], '무작위 적에게 피해 [2|3]를 4번.', { vfx: 'pierce' });
  C('m_crank', '크랭크 돌리기', 'm', 'skl', 'common', 1, [me('gear', V2(3, 4)), drw(1)], '태엽 [3|4]. 카드 1장 뽑기.');
  C('m_shrapnel', '파편탄', 'm', 'atk', 'common', 1, [dmg(V2(4, 6), { all: 1 }), addc('m_part', 1, 'hand')], '모든 적에게 피해 {d}. 부품 1장을 손에.', { vfx: 'blunt' });
  C('m_battery', '축전지', 'm', 'skl', 'common', 1, [me('charged', V2(2, 3))], '충전 [2|3].', { vfx: 'energy' });
  C('m_sentry', '보초 포탑', 'm', 'skl', 'common', 2, [me('tur', 1), blk(V2(5, 8))], '포탑 1개 설치. 방어도 {b}.', { ex: 1 });
  C('m_piston', '피스톤 주먹', 'm', 'atk', 'common', 2, [dmg(V2(11, 14)), me('gear', 2)], '피해 {d}. 태엽 2.', { tgt: 1, vfx: 'blunt' });
  C('m_springboard', '도약판', 'm', 'skl', 'common', 1, [blk(V2(5, 8)), fn(() => { const g = P().st.gear || 0; if (g) E.block(P(), g); })], '방어도 {b}. 태엽 1마다 방어도 +1.', { vfx: 'shield' });
  C('m_hotshot', '과열 사격', 'm', 'atk', 'common', 0, [dmg(V2(6, 9)), addc('x_jam', 1, 'hand')], '피해 {d}. 과열 1장을 손에.', { tgt: 1, vfx: 'fire' });
  C('m_tinker', '땜질', 'm', 'skl', 'common', 0, [addc('m_part', 1, 'hand'), fn((x, up) => { if (up) E.draw(1); })], '부품 1장을 손에.[| 카드 1장 뽑기.]');
  C('m_tripwire', '인계철선', 'm', 'skl', 'common', 1, [blk(3), me('mine', V2(6, 9))], '방어도 {b}. 지뢰 [6|9].', { vfx: 'fire' });
  C('m_aimassist', '조준 보조', 'm', 'skl', 'common', 1, [ap('vuln', V2(1, 2), { all: 1 }), fn(() => E.fireTurrets())], '모든 적에게 취약 [1|2]. 포탑이 즉시 발사.');
  C('m_counterweight', '평형추', 'm', 'skl', 'common', 1, [blk(V2(8, 11)), fn(() => { const c = E.c, k = c.hand.find(k => k.id === 'x_jam'); if (k) { c.hand.splice(c.hand.indexOf(k), 1); c.exhaust.push(k); } })], '방어도 {b}. 손의 과열 1장을 소멸.', { vfx: 'shield' });
  C('m_cogthrow', '톱니 던지기', 'm', 'atk', 'common', 1, [fn((x, up) => { const b = up ? 7 : 5; E.hit(x.target, b); if (spend('gear', 2)) E.hit(x.target, b); })], '피해 [5|7]. 태엽 2를 풀어 한 번 더.', { tgt: 1, vfx: 'slash' });
  C('m_lubricate', '윤활', 'm', 'skl', 'common', 0, [drw(V2(2, 3)), addc('x_jam', 1, 'discard')], '카드 [2|3]장 뽑기. 과열 1장을 버린 카드 더미에.', { vfx: 'draw' });
  C('m_jackhammer', '착암기', 'm', 'atk', 'common', 1, [dmg(V2(3, 4), { hits: 3 })], '피해 {d}을 3번.', { tgt: 1, vfx: 'blunt' });
  // 고급 17
  C('m_workshop', '작업대', 'm', 'pow', 'uncommon', 1, [me('pw_workshop', V2(3, 4))], '부품 카드를 낼 때마다 무작위 적에게 피해 [3|4].');
  C('m_supply', '보급 상자', 'm', 'pow', 'uncommon', 1, [me('pw_supply', V2(1, 2))], '턴 시작 시 부품 [1|2]장을 손에.');
  C('m_heatsink', '방열판', 'm', 'pow', 'uncommon', 1, [me('pw_heatsink', V2(1, 2))], '과열을 낼 때마다 포탑 [1|2]개가 발사.');
  C('m_ammobelt', '탄약 벨트', 'm', 'pow', 'uncommon', V2(1, 0), [me('pw_ammo', 1)], '포탑이 쏠 때마다 태엽 1.');
  C('m_flywheel', '플라이휠', 'm', 'pow', 'uncommon', 1, [me('pw_flywheel', V2(1, 2))], '태엽 1을 얻을 때마다 방어도 [1|2].');
  C('m_retrofit', '개조 작업', 'm', 'skl', 'uncommon', 1, [fn((x, up) => { const c = E.c; const ps = c.hand.filter(k => D.CARDS[k.id].part); for (const k of ps) { c.hand.splice(c.hand.indexOf(k), 1); c.exhaust.push(k); } const n = Math.min(ps.length, up ? 3 : 2); if (n) E.apply(P(), 'tpow', n); })], '손의 부품을 모두 소멸시켜 1장마다 포탑 강화 1(최대 [2|3]).', { ex: 1 });
  C('m_railgun', '레일건', 'm', 'atk', 'uncommon', 2, [fn((x, up) => { if (x.target) x.target.block = 0; E.hit(x.target, (up ? 18 : 14) + take('gear') * 2); })], '방어도를 무시하고 피해 [14|18]. 태엽을 모두 풀어 1마다 +2.', { tgt: 1, vfx: 'lightning' });
  C('m_shockcoil', '충격 코일', 'm', 'atk', 'uncommon', 1, [dmg(V2(5, 7), { all: 1 }), ap('weak', 1, { all: 1 })], '모든 적에게 피해 {d}, 약화 1.', { vfx: 'lightning' });
  C('m_lockon', '표적 고정', 'm', 'skl', 'uncommon', 1, [fn((x, up) => { for (let i = 0; i < (up ? 3 : 2); i++) { E.fireTurrets(); if (E.c.over) break; } })], '포탑이 즉시 [2|3]번 발사.');
  C('m_capacitor', '축전기', 'm', 'skl', 'uncommon', 1, [fn((x, up) => { const n = Math.floor(take('gear') / (up ? 2 : 3)); if (n) E.apply(P(), 'charged', n); })], '태엽을 모두 풀어 [3|2]마다 충전 1.', { vfx: 'energy' });
  C('m_minelayer', '지뢰 부설기', 'm', 'skl', 'uncommon', 2, [blk(6), me('mine', V2(12, 16))], '방어도 {b}. 지뢰 [12|16].', { vfx: 'fire' });
  C('m_scrapgolem', '고철 골렘', 'm', 'atk', 'uncommon', 2, [fn((x, up) => E.hit(x.target, (up ? 10 : 8) + 2 * E.c.exhaust.length))], '피해 [8|10] + 소멸된 카드 1장마다 2.', { tgt: 1, vfx: 'blunt' });
  C('m_emergency', '비상 수리', 'm', 'skl', 'uncommon', 1, [fn((x, up) => { E.heal(P(), up ? 6 : 4); exhaustAll('x_jam'); })], '체력 [4|6] 회복. 모든 과열을 소멸.', { ex: 1, vfx: 'heal' });
  C('m_gearbomb', '톱니 폭탄', 'm', 'atk', 'uncommon', 1, [dmg(V2(4, 6), { all: 1 }), me('mine', V2(4, 6))], '모든 적에게 피해 {d}. 지뢰 [4|6].', { vfx: 'fire' });
  C('m_blueprint', '설계도', 'm', 'skl', 'uncommon', 1, [drw(V2(2, 3)), addc('m_part', 1, 'hand')], '카드 [2|3]장 뽑기. 부품 1장을 손에.', { vfx: 'draw' });
  C('m_valve', '압력 밸브', 'm', 'skl', 'uncommon', 0, [en(V2(1, 2)), addc('x_jam', 1, 'hand')], '에너지 [1|2]. 과열 1장을 손에.', { vfx: 'energy' });
  C('m_walker', '보행 장갑', 'm', 'skl', 'uncommon', 2, [blk(V2(12, 16)), fn(() => { if (tur()) E.block(P(), 3 * tur()); })], '방어도 {b}. 포탑 1개마다 방어도 +3.', { vfx: 'shield' });
  // 희귀 8
  C('m_factory', '자동화 공장', 'm', 'pow', 'rare', V2(2, 1), [me('pw_supply', 2), me('pw_workshop', 2)], '턴 시작 시 부품 2장을 손에. 부품을 낼 때마다 피해 2.');
  C('m_colossus', '거대 포탑', 'm', 'skl', 'rare', V2(3, 2), [me('tur', 2), me('tpow', 2)], '포탑 2개 설치. 포탑 강화 2.', { ex: 1 });
  C('m_gatling', '개틀링', 'm', 'atk', 'rare', 2, [fn((x, up) => { const n = 6 + take('gear'); for (let i = 0; i < n; i++) { if (i) E.beat(); const e = rnd(); if (!e) break; E.hit(e, up ? 4 : 3); } })], '무작위 적에게 피해 [3|4]를 (6 + 태엽)번. 태엽을 모두 풂.', { vfx: 'pierce' });
  C('m_supercond', '초전도체', 'm', 'pow', 'rare', V2(2, 1), [me('pw_tesla', 2), me('pw_ammo', 1)], '포탑이 쏠 때마다 방어도 2, 태엽 1.', { vfx: 'lightning' });
  C('m_meltdown', '노심 융해', 'm', 'atk', 'rare', V2(3, 2), [dmg(V2(20, 26), { all: 1 }), addc('x_jam', 3, 'discard')], '모든 적에게 피해 {d}. 과열 3장을 버린 카드 더미에.', { vfx: 'fire' });
  C('m_timebomb', '시한폭탄', 'm', 'skl', 'rare', 1, [me('mine', V2(20, 28))], '다음 턴 시작 시 모든 적에게 피해 [20|28].', { ex: 1, vfx: 'fire' });
  C('m_prototype', '시제품', 'm', 'skl', 'rare', 0, [fn((x, up) => { const n = parts() + (up ? 1 : 0); if (n) E.addCard('m_part', 'hand', n); })], '손의 부품 수만큼 부품을 손에[| (+1)].', { ex: 1 });
  C('m_mainspring', '주태엽', 'm', 'pow', 'rare', V2(2, 1), [me('pw_mainspring', 1), me('gear', 3)], '턴 시작 시 태엽 5를 풀어 에너지 1, 카드 1장. 태엽 3.');

  /* ───────── 혈맹 술사 (b) +42 ───────── */
  // 일반 17
  C('b_desperate', '필사의 일격', 'b', 'atk', 'common', 1, [fn((x, up) => E.hit(x.target, (up ? 8 : 6) + 3 * Math.floor(miss() / 10)))], '피해 [6|8] + 잃은 체력 10마다 3.', { tgt: 1, vfx: 'blood' });
  C('b_bloodshield', '피의 방패', 'b', 'skl', 'common', 1, [fn((x, up) => E.block(P(), (up ? 7 : 5) + 2 * Math.floor(miss() / 10), true))], '방어도 [5|7] + 잃은 체력 10마다 2.', { vfx: 'shield' });
  C('b_cut', '손목 긋기', 'b', 'skl', 'common', 0, [me('soul', V2(2, 3)), drw(1)], '대가: 체력 3. 영혼 [2|3]. 카드 1장 뽑기.', { hp: 3, vfx: 'blood' });
  C('b_bloodletting', '사혈', 'b', 'atk', 'common', 1, [dmg(V2(4, 5), { hits: 3 })], '대가: 체력 2. 피해 {d}을 3번.', { tgt: 1, hp: 2, vfx: 'blood' });
  C('b_cursetouch', '저주의 손길', 'b', 'skl', 'common', 1, [ap('doom', V2(5, 7)), ap('weak', 1)], '파멸 [5|7]. 약화 1.', { tgt: 1, vfx: 'curse' });
  C('b_scythe', '수확의 낫', 'b', 'atk', 'common', 1, [fn((x, up) => { let k = 0; for (const e of E.alive()) { E.hit(e, up ? 7 : 5); if (e.dead) k++; } if (k) E.apply(P(), 'soul', 2 * k); })], '모든 적에게 피해 [5|7]. 쓰러뜨린 적마다 영혼 2.', { vfx: 'slash' });
  C('b_drops', '핏방울 맺기', 'b', 'skl', 'common', 1, [addc('b_drop', V2(2, 3), 'hand')], '핏방울 [2|3]장을 손에.', { vfx: 'blood' });
  C('b_gnaw', '물어뜯기', 'b', 'atk', 'common', 1, [fn((x, up) => { const b = up ? 10 : 7; E.hit(x.target, b); if (low()) E.hit(x.target, b); })], '피해 [7|10]. 체력이 절반 이하면 한 번 더.', { tgt: 1, vfx: 'blood' });
  C('b_omen', '불길한 징조', 'b', 'skl', 'common', 0, [ap('doom', V2(3, 5)), drw(1)], '파멸 [3|5]. 카드 1장 뽑기.', { tgt: 1, vfx: 'curse' });
  C('b_scab', '딱지', 'b', 'skl', 'common', 1, [fn((x, up) => E.block(P(), (up ? 6 : 4) + (E.c.paidThisTurn || 0) * 2, true))], '방어도 [4|6] + 이번 턴 대가로 잃은 체력의 2배.', { vfx: 'shield' });
  C('b_veinrip', '핏줄 뜯기', 'b', 'atk', 'common', 1, [dmg(V2(5, 7)), ap('bleed', V2(3, 4))], '피해 {d}. 출혈 [3|4].', { tgt: 1, vfx: 'blood' });
  C('b_soulshard', '영혼 조각', 'b', 'atk', 'common', 0, [fn((x, up) => E.hit(x.target, (up ? 6 : 4) + (spend('soul', 1) ? 5 : 0)))], '피해 [4|6]. 영혼 1을 소모해 피해 +5.', { tgt: 1, vfx: 'shadow' });
  C('b_lastbreath', '마지막 숨', 'b', 'skl', 'common', V2(1, 0), [fn(() => { if (low()) E.gainEnergy(2); }), drw(1)], '체력이 절반 이하면 에너지 2. 카드 1장 뽑기.', { vfx: 'energy' });
  C('b_darkdeal', '어둠의 거래', 'b', 'skl', 'common', 1, [ap('doom', 5, { all: 1 })], '대가: 체력 [4|3]. 모든 적에게 파멸 5.', { hp: V2(4, 3), vfx: 'curse' });
  C('b_dreadfeed', '공포를 삼키다', 'b', 'skl', 'common', 1, [blk(4), fn((x, up) => E.apply(P(), 'soul', (up ? 2 : 1) + E.curses()))], '방어도 {b}. 영혼 [1|2] + 저주 1장마다 1.', { vfx: 'shadow' });
  C('b_bloodspear', '피의 창', 'b', 'atk', 'common', 2, [dmg(V2(18, 24))], '대가: 체력 3. 피해 {d}.', { tgt: 1, hp: 3, vfx: 'pierce' });
  C('b_mourning', '애도', 'b', 'skl', 'common', 1, [blk(V2(6, 9)), ap('doom', 2, { all: 1 })], '방어도 {b}. 모든 적에게 파멸 2.', { vfx: 'curse' });
  // 고급 17
  C('b_wrath', '피의 보복', 'b', 'pow', 'uncommon', 1, [me('pw_wrath', V2(3, 4))], '체력을 잃을 때마다 무작위 적에게 피해 [3|4].');
  C('b_desperation', '절박함', 'b', 'pow', 'uncommon', V2(1, 0), [me('pw_desperate', 1)], '턴 시작 시 체력이 절반 이하면 에너지 1.');
  C('b_reaper', '죽음의 사신', 'b', 'pow', 'uncommon', 1, [me('pw_reaper', V2(4, 6))], '적이 쓰러질 때마다 모든 적에게 파멸 [4|6].', { vfx: 'curse' });
  C('b_doomclock', '종말 시계', 'b', 'pow', 'uncommon', V2(2, 1), [me('pw_doomclock', 3)], '턴 종료 시 파멸 상태인 적의 파멸 +3.', { vfx: 'curse' });
  C('b_sanguine', '붉은 눈뜸', 'b', 'pow', 'uncommon', 1, [me('pw_sanguine', V2(1, 2))], '턴 시작 시 체력 2를 대가로 카드 [1|2]장 더 뽑기.');
  C('b_berserk', '피의 광기', 'b', 'atk', 'uncommon', 2, [fn((x, up) => E.hit(x.target, (up ? 13 : 10) + 2 * Math.floor(miss() / 5)))], '피해 [10|13] + 잃은 체력 5마다 2.', { tgt: 1, vfx: 'blood' });
  C('b_bloodbath', '피바다', 'b', 'atk', 'uncommon', 2, [dmg(V2(8, 10), { all: 1, hits: 2 })], '대가: 체력 4. 모든 적에게 피해 {d}을 2번.', { hp: 4, vfx: 'blood' });
  C('b_lifetap', '생명 잇기', 'b', 'skl', 'uncommon', 1, [{ op: 'heal', v: V2(6, 9) }, me('soul', 1)], '체력 [6|9] 회복. 영혼 1.', { ex: 1, vfx: 'heal' });
  C('b_soulchain', '영혼 사슬', 'b', 'skl', 'uncommon', 1, [fn((x, up) => { const n = take('soul'); if (n) for (const e of E.alive()) E.apply(e, 'doom', n * (up ? 3 : 2)); })], '영혼을 모두 소모해 1마다 모든 적에게 파멸 [2|3].', { vfx: 'curse' });
  C('b_marrow', '골수 빨기', 'b', 'atk', 'uncommon', 1, [fn((x, up) => { const d = !!(x.target && x.target.st.doom); const l = E.hit(x.target, up ? 10 : 7); if (d) E.heal(P(), l); })], '피해 [7|10]. 파멸 상태인 적이면 깎은 체력만큼 회복.', { tgt: 1, vfx: 'blood' });
  C('b_painshare', '고통 나누기', 'b', 'skl', 'uncommon', 0, [fn((x, up) => { const n = (E.c.paidThisTurn || 0) * (up ? 3 : 2); if (n) for (const e of E.alive()) E.apply(e, 'doom', n); })], '이번 턴 대가로 잃은 체력의 [2|3]배만큼 모든 적에게 파멸.', { vfx: 'curse' });
  C('b_cursedblood', '저주받은 피', 'b', 'skl', 'uncommon', 0, [en(V2(1, 2)), addc('x_dread', 1, 'discard')], '에너지 [1|2]. 공포 1장을 버린 카드 더미에.', { vfx: 'energy' });
  C('b_crimsonveil', '진홍 장막', 'b', 'skl', 'uncommon', 2, [blk(6), me('veil', V2(1, 2))], '대가: 체력 3. 방어도 {b}. 장막 [1|2].', { hp: 3, vfx: 'shadow' });
  C('b_lifedrain', '생명 흡수', 'b', 'atk', 'uncommon', 2, [fn((x, up) => { let s = 0; for (const e of E.alive()) s += E.hit(e, up ? 8 : 6); if (s) E.heal(P(), s); })], '모든 적에게 피해 [6|8]. 깎은 체력의 합만큼 회복.', { ex: 1, vfx: 'blood' });
  C('b_hungerblade', '굶주린 칼', 'b', 'atk', 'uncommon', 1, [fn((x, up) => { const t = x.target; E.hit(t, up ? 13 : 10); if (t && t.dead) { E.run.maxHp += 3; E.heal(P(), 3); } })], '피해 [10|13]. 처치하면 최대 체력 +3.', { tgt: 1, ex: 1, vfx: 'slash' });
  C('b_martyrdom', '순교', 'b', 'skl', 'uncommon', 1, [fn((x, up) => E.block(P(), 3 + (up ? 5 : 4) * Math.floor(miss() / 10), true))], '방어도 3 + 잃은 체력 10마다 [4|5].', { vfx: 'shield' });
  C('b_hexbolt', '저주탄', 'b', 'atk', 'uncommon', 1, [fn((x, up) => { const t = x.target; E.hit(t, (up ? 8 : 6) + Math.floor(((t && t.st.doom) || 0) / 2)); })], '피해 [6|8] + 대상 파멸의 절반.', { tgt: 1, vfx: 'curse' });
  // 희귀 8
  C('b_avatar', '진홍의 화신', 'b', 'pow', 'rare', V2(3, 2), [me('pw_lowtide', 2)], '턴 시작 시 체력이 절반 이하면 힘 2.', { vfx: 'blood' });
  C('b_apocalypse', '종말', 'b', 'skl', 'rare', V2(3, 2), [fn((x, up) => { const n = (up ? 16 : 12) + 2 * E.curses(); for (const e of E.alive()) E.apply(e, 'doom', n); })], '모든 적에게 파멸 [12|16] + 저주 1장마다 2.', { ex: 1, vfx: 'curse' });
  C('b_bloodbond', '피의 맹약', 'b', 'pow', 'rare', V2(2, 1), [me('pw_bond', 1)], '대가로 잃은 체력 1마다 모든 적에게 파멸 1.', { vfx: 'curse' });
  C('b_deathdance', '죽음의 춤', 'b', 'atk', 'rare', 2, [fn((x, up) => { const n = 3 + Math.floor(miss() / 10); for (let i = 0; i < n; i++) { if (i) E.beat(); const e = rnd(); if (!e) break; E.hit(e, up ? 5 : 4); } })], '무작위 적에게 피해 [4|5]를 (3 + 잃은 체력 10마다 1)번.', { vfx: 'slash' });
  C('b_soulfeast', '영혼의 만찬', 'b', 'skl', 'rare', 1, [fn((x, up) => { const n = take('soul'); if (n) { E.heal(P(), n * 2); E.block(P(), n * (up ? 4 : 3)); } })], '영혼을 모두 소모해 1마다 체력 2 회복, 방어도 [3|4].', { ex: 1, vfx: 'heal' });
  C('b_overflow', '피의 범람', 'b', 'skl', 'rare', 0, [en(3), drw(2)], '대가: 체력 [8|6]. 에너지 3. 카드 2장 뽑기.', { hp: V2(8, 6), ex: 1, vfx: 'blood' });
  C('b_finalpact', '최후의 계약', 'b', 'atk', 'rare', 3, [fn((x, up) => E.hit(x.target, (up ? 14 : 10) + Math.floor(miss() / 2)))], '피해 [10|14] + 잃은 체력의 절반.', { tgt: 1, ex: 1, vfx: 'blood' });
  C('b_grimharvest', '죽음의 수확', 'b', 'skl', 'rare', V2(2, 1), [fn(() => { for (const e of E.alive()) if (e.st.doom) E.deal(P(), e, e.st.doom, false); })], '파멸 상태인 모든 적에게 파멸 수치만큼 피해.', { vfx: 'curse' });
})();
