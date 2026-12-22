'use strict';
/* 태엽 기술자 (m) — 포탑을 세우고, 태엽을 감았다 풀어 한 번에 몰아칩니다. */
(function () {
  const { C, R, V2, dmg, blk, ap, me, drw, en, fn, addc } = D._h;
  Object.assign(D.KW, {
    '포탑': '턴 종료 시 포탑마다 무작위 적에게 피해 3(+포탑 강화)을 줍니다. 전투 동안 남습니다.',
    '포탑 강화': '포탑 한 발의 피해가 수치만큼 늘어납니다.',
    '태엽': '태엽 기술자가 감아 두는 힘. 일부 카드가 모두 풀어 위력을 높입니다.',
    '과열': '쓸모없는 상태 카드. 휘발.',
    '지뢰': '다음 턴 시작 시 모든 적에게 피해를 줍니다.',
  });
  const P = () => E.P();
  const takeGear = () => { const p = P(), n = p.st.gear || 0; delete p.st.gear; return n; };
  const tur = () => P().st.tur || 0;
  Object.assign(D.ST, {
    tur: { n: '포탑', i: 'fa-tower-observation', c: '#ffcf7a', d: v => `턴 종료 시 포탑 ${v}개가 각각 무작위 적에게 피해 ${E.c ? E.turretDmg() : 3}.` },
    tpow: { n: '포탑 강화', i: 'fa-wrench', c: '#ffd98f' },
    gear: { n: '태엽', i: 'fa-gear', c: '#e0b56b' },
    mine: { n: '지뢰', i: 'fa-bomb', c: '#ff9a3c', d: v => `다음 턴 시작 시 모든 적에게 피해 ${v}.`, ts: v => { delete P().st.mine; for (const e of E.alive()) E.deal(P(), e, v, false); } },
    pw_overclock: { n: '오버클럭', i: 'fa-gauge-high', c: '#ffcf7a', pw: 1, d: v => `턴 시작 시 포탑이 ${v}번 발사.`, ts: v => { for (let i = 0; i < v; i++) E.fireTurrets(); } },
    pw_assembly: { n: '조립 라인', i: 'fa-gears', c: '#e0b56b', pw: 1, d: v => `턴 시작 시 태엽 ${v}.`, ts: v => E.apply(P(), 'gear', v) },
    pw_tesla: { n: '테슬라 코일', i: 'fa-bolt', c: '#7fd6ff', pw: 1, d: v => `포탑이 쏠 때마다 방어도 ${v}.`, tf: v => E.block(P(), v) },
    pw_recycle: { n: '재활용 공정', i: 'fa-recycle', c: '#9ad46b', pw: 1, d: v => `과열 카드를 낼 때마다 태엽 ${v}, 방어도 4.`, cp: (v, d) => { if (d.id === 'x_jam') { E.apply(P(), 'gear', v); E.block(P(), 4); } } },
    pw_autoload: { n: '자동 장전기', i: 'fa-crosshairs', c: '#ffcf7a', pw: 1, d: v => `태엽 1을 얻을 때마다 무작위 적에게 피해 ${v}.`, gain: (v, s, a) => { if (s !== 'gear') return; for (let i = 0; i < a; i++) { const e = E.rand(E.alive()); if (e) E.deal(P(), e, v, false); } } },
    pw_perpetual: { n: '영구 기관', i: 'fa-infinity', c: '#ffcf7a', pw: 1, d: v => `턴 시작 시 에너지 ${v}. 과열 ${v}장을 손에.`, ts: v => { E.gainEnergy(v); E.addCard('x_jam', 'hand', v); } },
    pw_log: { n: '정비 일지', i: 'fa-book-open', c: '#e0b56b', pw: 1, d: v => `턴 시작 시 카드 ${v}장 더 뽑기.`, ts: v => E.draw(v) },
  });
  C('x_jam', '과열', 'x', 'status', 'status', 1, [], '휘발. 사용하면 소멸.', { art: 'fa-temperature-high', ex: 1, eth: 1 });
  // 기본
  C('m_strike', '렌치 휘두르기', 'm', 'atk', 'basic', 1, [dmg(V2(6, 9))], '피해 {d}.', { tgt: 1 });
  C('m_guard', '강철판', 'm', 'skl', 'basic', 1, [blk(V2(5, 8))], '방어도 {b}.');
  C('m_turret', '포탑 조립', 'm', 'skl', 'basic', V2(1, 0), [me('tur', 1)], '포탑 1개 설치.', { ex: 1 });
  C('m_wind', '태엽 감기', 'm', 'skl', 'basic', 1, [blk(V2(5, 7)), me('gear', V2(2, 3))], '방어도 {b}. 태엽 [2|3].');
  // 일반
  C('m_rivet', '리벳 박기', 'm', 'atk', 'common', 1, [dmg(V2(7, 10)), me('gear', 1)], '피해 {d}. 태엽 1.', { tgt: 1 });
  C('m_spring', '용수철 발차기', 'm', 'atk', 'common', 1, [fn((x, up) => E.hit(x.target, (up ? 6 : 4) + takeGear() * 3))], '피해 [4|6]. 태엽을 모두 풀어 1마다 피해 +3.', { tgt: 1 });
  C('m_plating', '장갑 덧대기', 'm', 'skl', 'common', 1, [blk(V2(7, 10)), me('gear', 1)], '방어도 {b}. 태엽 1.');
  C('m_oil', '기름칠', 'm', 'skl', 'common', 0, [me('gear', V2(2, 3))], '태엽 [2|3].');
  C('m_bolt', '볼트 사격', 'm', 'atk', 'common', 0, [dmg(V2(3, 5))], '피해 {d}.', { tgt: 1 });
  C('m_spark', '불꽃 튀기기', 'm', 'atk', 'common', 1, [dmg(V2(6, 8), { all: 1 }), addc('x_jam', 1, 'discard')], '모든 적에게 피해 {d}. 과열 1장을 버린 카드 더미에.');
  C('m_calibrate', '조준 보정', 'm', 'skl', 'common', 1, [me('tpow', 1), drw(V2(1, 2))], '포탑 강화 1. 카드 [1|2]장 뽑기.');
  C('m_fire', '일제 사격', 'm', 'skl', 'common', 1, [fn(() => E.fireTurrets()), blk(V2(4, 6))], '포탑이 즉시 발사. 방어도 {b}.');
  C('m_scrap', '고철 줍기', 'm', 'skl', 'common', 0, [drw(1), me('gear', V2(1, 2))], '카드 1장 뽑기. 태엽 [1|2].');
  C('m_hammer', '증기 망치', 'm', 'atk', 'common', 2, [dmg(V2(14, 18)), addc('x_jam', 1, 'discard')], '피해 {d}. 과열 1장을 버린 카드 더미에.', { tgt: 1 });
  C('m_ratchet', '래칫', 'm', 'atk', 'common', 1, [dmg(V2(4, 5), { hits: 2 }), me('gear', 1)], '피해 {d}을 2번. 태엽 1.', { tgt: 1 });
  C('m_brace', '버팀대', 'm', 'skl', 'common', 1, [fn((x, up) => E.block(P(), (up ? 6 : 4) + 2 * tur(), true))], '방어도 [4|6] + 포탑 1개마다 2.');
  C('m_flare', '섬광 신호', 'm', 'skl', 'common', 1, [ap('vuln', V2(2, 3)), me('gear', 1)], '취약 [2|3]. 태엽 1.', { tgt: 1 });
  C('m_drill', '드릴 돌진', 'm', 'atk', 'common', 1, [fn(x => { if (x.target) x.target.block = 0; }), dmg(V2(6, 9))], '대상의 방어도를 없애고 피해 {d}.', { tgt: 1 });
  C('m_coolant', '냉각수', 'm', 'skl', 'common', 1, [blk(V2(6, 9)), fn(() => { const c = E.c; const j = c.hand.filter(k => k.id === 'x_jam'); for (const k of j) { c.hand.splice(c.hand.indexOf(k), 1); c.exhaust.push(k); } if (j.length) E.draw(j.length); })], '방어도 {b}. 손의 과열을 모두 소멸시키고 그 수만큼 뽑기.');
  // 고급
  C('m_twin', '쌍둥이 포탑', 'm', 'skl', 'uncommon', V2(2, 1), [me('tur', 2)], '포탑 2개 설치.', { ex: 1 });
  C('m_overclock', '오버클럭', 'm', 'pow', 'uncommon', V2(2, 1), [me('pw_overclock', 1)], '턴 시작 시 포탑이 한 번 발사.');
  C('m_assembly', '조립 라인', 'm', 'pow', 'uncommon', 1, [me('pw_assembly', V2(2, 3))], '턴 시작 시 태엽 [2|3].');
  C('m_release', '태엽 해방', 'm', 'atk', 'uncommon', 2, [fn((x, up) => { const b = (up ? 8 : 6) + takeGear() * 2; for (const e of E.alive()) E.hit(e, b); })], '모든 적에게 피해 [6|8]. 태엽을 모두 풀어 1마다 피해 +2.');
  C('m_tesla', '테슬라 코일', 'm', 'pow', 'uncommon', 1, [me('pw_tesla', V2(2, 3))], '포탑이 쏠 때마다 방어도 [2|3].');
  C('m_upgrade', '정밀 개조', 'm', 'skl', 'uncommon', 1, [me('tpow', V2(2, 3))], '포탑 강화 [2|3].', { ex: 1 });
  C('m_cannon', '대포 장전', 'm', 'atk', 'uncommon', 2, [fn((x, up) => E.hit(x.target, (up ? 16 : 12) + takeGear() * 3))], '피해 [12|16]. 태엽을 모두 풀어 1마다 피해 +3.', { tgt: 1 });
  C('m_recycle', '재활용 공정', 'm', 'pow', 'uncommon', 1, [me('pw_recycle', V2(2, 3))], '과열 카드를 낼 때마다 태엽 [2|3], 방어도 4.');
  C('m_minefield', '지뢰 매설', 'm', 'skl', 'uncommon', 1, [me('mine', V2(8, 11))], '다음 턴 시작 시 모든 적에게 피해 [8|11].');
  C('m_gyro', '자이로 안정기', 'm', 'skl', 'uncommon', 1, [blk(V2(8, 11)), fn(() => { if ((P().st.gear || 0) >= 3) E.draw(2); })], '방어도 {b}. 태엽이 3 이상이면 카드 2장 뽑기.');
  C('m_salvo', '연속 발사', 'm', 'atk', 'uncommon', 1, [fn((x, up) => { const n = 2 + tur(); for (let i = 0; i < n; i++) { if (i) E.beat(); const e = E.rand(E.alive()); if (!e) break; E.hit(e, up ? 4 : 3); } })], '무작위 적에게 피해 [3|4]를 (2 + 포탑 수)번.');
  C('m_steam', '증기 분출', 'm', 'skl', 'uncommon', 1, [ap('weak', V2(2, 3), { all: 1 }), addc('x_jam', 1, 'discard')], '모든 적에게 약화 [2|3]. 과열 1장을 버린 카드 더미에.');
  C('m_reactor', '소형 반응로', 'm', 'skl', 'uncommon', 0, [en(2), fn((x, up) => E.addCard('x_jam', 'draw', up ? 1 : 2))], '에너지 2. 과열 [2|1]장을 뽑을 카드에 섞기.');
  C('m_magnet', '자석 끌기', 'm', 'skl', 'uncommon', 1, [drw(V2(2, 3)), me('gear', 1)], '카드 [2|3]장 뽑기. 태엽 1.');
  C('m_bulwark', '강철 성벽', 'm', 'skl', 'uncommon', 2, [blk(V2(15, 20))], '방어도 {b}.');
  C('m_cogstorm', '톱니 폭풍', 'm', 'atk', 'uncommon', 1, [fn((x, up) => { const n = takeGear(); for (let i = 0; i < n; i++) { for (const e of E.alive()) E.hit(e, up ? 4 : 3); if (!E.alive().length) break; } })], '태엽을 모두 풀어 1마다 모든 적에게 피해 [3|4].');
  C('m_autoloader', '자동 장전기', 'm', 'pow', 'uncommon', V2(2, 1), [me('pw_autoload', 2)], '태엽 1을 얻을 때마다 무작위 적에게 피해 2.');
  // 희귀
  C('m_fortress', '요새 포탑', 'm', 'skl', 'rare', V2(3, 2), [me('tur', 3)], '포탑 3개 설치.', { ex: 1 });
  C('m_perpetual', '영구 기관', 'm', 'pow', 'rare', V2(3, 2), [me('pw_perpetual', 1)], '턴 시작 시 에너지 1. 과열 1장을 손에.');
  C('m_mech', '보행 병기', 'm', 'atk', 'rare', 3, [dmg(V2(10, 14), { hits: 2 }), fn(() => E.fireTurrets())], '피해 {d}을 2번. 포탑이 즉시 발사.', { tgt: 1 });
  C('m_masterwork', '걸작', 'm', 'skl', 'rare', 1, [me('tpow', V2(2, 3)), me('tur', 1)], '포탑 강화 [2|3]. 포탑 1개 설치.', { ex: 1 });
  C('m_chainreact', '연쇄 폭발', 'm', 'atk', 'rare', 2, [fn((x, up) => { const n = Math.max(1, tur()); for (let i = 0; i < n; i++) { if (i) E.beat(); const e = E.rand(E.alive()); if (!e) break; E.hit(e, up ? 9 : 7); } })], '포탑 1개마다 무작위 적에게 피해 [7|9] (최소 1번).');
  C('m_log', '정비 일지', 'm', 'pow', 'rare', V2(1, 0), [me('pw_log', 1)], '턴 시작 시 카드 1장 더 뽑기.');
  C('m_bigbang', '압력 폭발', 'm', 'atk', 'rare', -1, [fn((x, up) => { for (let i = 0; i < x.x; i++) { for (const e of E.alive()) E.hit(e, up ? 9 : 7); if (!E.alive().length) break; } if (x.x) E.addCard('x_jam', 'discard', x.x); })], 'X: 모든 적에게 피해 [7|9]를 X번. 과열 X장을 버린 카드 더미에.');
  C('m_drone', '수리 드론', 'm', 'skl', 'rare', 1, [fn((x, up) => E.heal(P(), (up ? 4 : 2) + 2 * tur()))], '체력 [2|4] + 포탑 1개마다 2 회복.', { ex: 1 });
  C('m_clockstop', '역회전 태엽', 'm', 'skl', 'rare', 2, [ap('weak', V2(2, 3), { all: 1 }), ap('vuln', V2(2, 3), { all: 1 }), me('gear', 3)], '모든 적에게 약화 [2|3], 취약 [2|3]. 태엽 3.', { ex: 1 });

  R('r_spring', '낡은 태엽 상자', 'start', 'fa-box-open', '전투 시작 시 포탑 1개 설치, 포탑 강화 1.', { combatStart: () => { E.apply(P(), 'tur', 1); E.apply(P(), 'tpow', 1); } });
  D.CLASSES.m = { name: '태엽 기술자', sub: '브람', hp: 76, color: '#ffcf7a', desc: '포탑을 세워 매 턴 자동으로 쏘고, 태엽을 감았다가 한꺼번에 풀어 몰아칩니다. 과열을 다루는 법을 압니다.', deck: ['m_strike', 'm_strike', 'm_strike', 'm_strike', 'm_guard', 'm_guard', 'm_guard', 'm_guard', 'm_turret', 'm_wind'], relic: 'r_spring' };
})();
