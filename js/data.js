'use strict';
/* 심연의 등불 — 게임 데이터 (카드, 상태, 유물, 물약, 적, 이벤트) */
var D = {};
const V2 = (a, b) => [a, b];

/* ───────── 키워드 / 상태 ───────── */
D.KW = {
  '화상': '자기 턴 시작 시 화상 수치만큼 체력을 잃고(방어도 무시) 1 줄어듭니다.',
  '출혈': '공격으로 체력이 깎일 때마다 출혈 수치만큼 체력을 더 잃습니다. 자기 턴 종료 시 1 줄어듭니다.',
  '취약': '공격으로 받는 피해가 50% 늘어납니다.',
  '약화': '공격으로 주는 피해가 25% 줄어듭니다.',
  '허약': '카드로 얻는 방어도가 25% 줄어듭니다.',
  '힘': '공격 피해가 수치만큼 늘어납니다.',
  '민첩': '카드로 얻는 방어도가 수치만큼 늘어납니다.',
  '빛': '등불지기가 모으는 힘. 일부 카드가 소모해 위력을 높입니다.',
  '장막': '다음 공격 1회의 피해를 완전히 막습니다. 내 턴이 시작되면 사라집니다.',
  '가시': '공격받을 때마다 공격자에게 수치만큼 피해를 줍니다.',
  '갑주': '턴 종료 시 수치만큼 방어도를 얻습니다.',
  '소멸': '사용하면 이번 전투 동안 사라집니다.',
  '휘발': '턴 종료 시 손에 남아 있으면 소멸합니다.',
  '보존': '턴 종료 시 버려지지 않고 손에 남습니다.',
  '선천성': '전투 시작 시 항상 첫 손패에 들어옵니다.',
  '그림자 칼날': '비용 0 공격 카드. 피해 4를 주고 소멸합니다.',
  '결계': '다음 약화 효과 1회를 무효로 합니다.',
  '메아리': '다음 공격 카드가 한 번 더 발동합니다.',
};

D.ST = {
  str: { n: '힘', i: 'fa-hand-fist', c: '#ff8a5b' },
  dex: { n: '민첩', i: 'fa-feather', c: '#7fd6ff' },
  vuln: { n: '취약', i: 'fa-heart-crack', c: '#ff5d8f', debuff: 1, dec: 1 },
  weak: { n: '약화', i: 'fa-face-dizzy', c: '#b9a6ff', debuff: 1, dec: 1 },
  frail: { n: '허약', i: 'fa-shield-virus', c: '#9fb7a4', debuff: 1, dec: 1 },
  burn: { n: '화상', i: 'fa-fire', c: '#ff9a3c', debuff: 1 },
  bleed: { n: '출혈', i: 'fa-droplet', c: '#e8364f', debuff: 1 },
  thorns: { n: '가시', i: 'fa-certificate', c: '#9ad46b' },
  rad: { n: '빛', i: 'fa-sun', c: '#ffe27a' },
  veil: { n: '장막', i: 'fa-ghost', c: '#c6b8ff' },
  plate: { n: '갑주', i: 'fa-shield-halved', c: '#c9d3e0' },
  ward: { n: '결계', i: 'fa-shield', c: '#8ee7ff' },
  grow: { n: '성장', i: 'fa-arrow-trend-up', c: '#ff8a5b', d: v => `턴 종료 시 힘 ${v} 증가.` },
  regen: { n: '재생', i: 'fa-leaf', c: '#7fe08a', d: v => `턴 종료 시 체력 ${v} 회복.` },
  echo: { n: '메아리', i: 'fa-clone', c: '#d9a6ff' },
  keepBlock: { n: '수호', i: 'fa-shield-heart', c: '#ffd27a', d: v => `방어도가 ${v}턴 동안 사라지지 않음.` },
  enrage: { n: '분노', i: 'fa-face-angry', c: '#ff6b6b', d: v => `당신이 스킬 카드를 낼 때마다 힘 ${v} 증가.` },
  curl: { n: '웅크림', i: 'fa-circle-notch', c: '#c9d3e0', d: v => `처음 공격받으면 방어도 ${v}.` },
  split: { n: '분열', i: 'fa-object-ungroup', c: '#9ad46b', d: () => '체력이 절반 이하가 되면 둘로 갈라집니다.' },
  // 파워 (플레이어 지속 효과)
  pw_burnWill: { n: '타오르는 의지', i: 'fa-fire-flame-curved', c: '#ff9a3c', pw: 1, d: v => `턴 시작 시 모든 적에게 화상 ${v}.` },
  pw_dawn: { n: '새벽의 서약', i: 'fa-sun', c: '#ffe27a', pw: 1, d: v => `빛을 얻을 때마다 방어도 ${v}.` },
  pw_heatArmor: { n: '열의 갑옷', i: 'fa-shield-halved', c: '#ffb45b', pw: 1, d: v => `턴 종료 시 방어도 ${v}.` },
  pw_eternal: { n: '영원한 불꽃', i: 'fa-infinity', c: '#ff7a3c', pw: 1, d: () => '적의 화상이 줄어들지 않습니다.' },
  pw_avatar: { n: '불꽃의 화신', i: 'fa-person-burst', c: '#ff7a3c', pw: 1, d: v => `공격 카드를 낼 때마다 모든 적에게 화상 ${v}.` },
  pw_bless: { n: '등불의 축복', i: 'fa-fire-flame-simple', c: '#ffe27a', pw: 1, d: v => `턴 시작 시 빛 ${v}.` },
  pw_assassin: { n: '암살 기술', i: 'fa-user-ninja', c: '#c6b8ff', pw: 1, d: v => `비용 0 카드를 낼 때마다 무작위 적에게 피해 ${v}.` },
  pw_bloodRite: { n: '피의 의식', i: 'fa-droplet', c: '#e8364f', pw: 1, d: v => `출혈 상태인 적을 공격하면 출혈 ${v} 증가.` },
  pw_thousand: { n: '천 개의 칼날', i: 'fa-burst', c: '#c6b8ff', pw: 1, d: v => `카드를 낼 때마다 모든 적에게 피해 ${v}.` },
  pw_lord: { n: '그림자 군주', i: 'fa-crown', c: '#a68bff', pw: 1, d: v => `턴 시작 시 그림자 칼날 ${v}장을 손에.` },
};
D.KEYS_ORDER = ['str', 'dex', 'rad', 'veil', 'plate', 'thorns', 'ward', 'echo', 'keepBlock', 'regen', 'grow', 'enrage', 'curl', 'split', 'burn', 'bleed', 'vuln', 'weak', 'frail'];

/* ───────── 카드 ───────── */
D.CARDS = {};
function C(id, name, cls, type, rar, cost, fx, d, o) {
  D.CARDS[id] = Object.assign({ id, name, cls, type, rar, cost, fx, d }, o || {});
}
const dmg = (v, o) => Object.assign({ op: 'dmg', v }, o || {});
const blk = v => ({ op: 'block', v });
const ap = (s, v, o) => Object.assign({ op: 'apply', s, v }, o || {});
const me = (s, v) => ({ op: 'self', s, v });
const drw = v => ({ op: 'draw', v });
const en = v => ({ op: 'energy', v });
const fn = f => ({ op: 'fn', f });
const addc = (id, n, to, up) => ({ op: 'add', id, n, to: to || 'hand', up });

// 등불지기 (w)
C('w_strike', '베기', 'w', 'atk', 'basic', 1, [dmg(V2(6, 9))], '피해 {d}.', { art: 'fa-slash', tgt: 1 });
C('w_guard', '수호', 'w', 'skl', 'basic', 1, [blk(V2(5, 8))], '방어도 {b}.', { art: 'fa-shield-halved' });
C('w_ember', '불씨 던지기', 'w', 'atk', 'basic', 1, [dmg(V2(4, 5)), ap('burn', V2(3, 5))], '피해 {d}. 화상 [3|5].', { art: 'fa-fire', tgt: 1 });
C('w_lift', '등불 들기', 'w', 'skl', 'basic', 1, [me('rad', V2(2, 3)), drw(1)], '빛 [2|3]. 카드 1장 뽑기.', { art: 'fa-fire-flame-simple' });

C('w_flameslash', '화염 베기', 'w', 'atk', 'common', 1, [dmg(V2(7, 10)), ap('burn', 2)], '피해 {d}. 화상 2.', { art: 'fa-fire-flame-curved', tgt: 1 });
C('w_ashshield', '재의 방패', 'w', 'skl', 'common', 1, [blk(V2(6, 9)), ap('burn', 1, { all: 1 })], '방어도 {b}. 모든 적에게 화상 1.', { art: 'fa-shield' });
C('w_gather', '빛 모으기', 'w', 'skl', 'common', 0, [me('rad', V2(2, 3))], '빛 [2|3].', { art: 'fa-sun' });
C('w_torch', '횃불 휘두르기', 'w', 'atk', 'common', 1, [dmg(V2(5, 7), { all: 1 })], '모든 적에게 피해 {d}.', { art: 'fa-wind' });
C('w_combust', '연소', 'w', 'atk', 'common', 1, [fn((x, up) => { const b = (x.target.st.burn || 0); E.hit(x.target, (up ? 5 : 3) + b); })], '피해 [3|5] + 대상의 화상 수치.', { art: 'fa-explosion', tgt: 1 });
C('w_stance', '견고한 자세', 'w', 'skl', 'common', 1, [blk(V2(8, 11))], '방어도 {b}.', { art: 'fa-chess-rook' });
C('w_dart', '불꽃 화살', 'w', 'atk', 'common', 0, [dmg(V2(3, 4)), ap('burn', V2(1, 2))], '피해 {d}. 화상 [1|2].', { art: 'fa-meteor', tgt: 1 });
C('w_parry', '등불 막기', 'w', 'skl', 'common', 1, [blk(V2(5, 7)), me('rad', 1)], '방어도 {b}. 빛 1.', { art: 'fa-shield-heart' });
C('w_heatwave', '열기', 'w', 'skl', 'common', 1, [ap('burn', V2(3, 5), { all: 1 })], '모든 적에게 화상 [3|5].', { art: 'fa-temperature-high' });
C('w_flare', '섬광', 'w', 'atk', 'common', 1, [dmg(V2(6, 8)), ap('vuln', V2(1, 2))], '피해 {d}. 취약 [1|2].', { art: 'fa-bolt', tgt: 1 });
C('w_breath', '정화의 숨', 'w', 'skl', 'common', 1, [blk(V2(4, 6)), drw(2)], '방어도 {b}. 카드 2장 뽑기.', { art: 'fa-spa' });
C('w_twin', '이중 베기', 'w', 'atk', 'common', 1, [dmg(V2(4, 5), { hits: 2 })], '피해 {d}을 2번.', { art: 'fa-slash', tgt: 1 });

C('w_radiant', '섬광 일격', 'w', 'atk', 'uncommon', 2, [fn((x, up) => { const r = E.P().st.rad || 0; E.P().st.rad = 0; E.hit(x.target, (up ? 10 : 8) + r * 4); })], '피해 [8|10]. 빛을 모두 소모하고 소모한 빛 1마다 피해 +4.', { art: 'fa-sun', tgt: 1 });
C('w_ring', '불의 고리', 'w', 'atk', 'uncommon', 2, [dmg(V2(8, 11), { all: 1 }), ap('burn', 2, { all: 1 })], '모든 적에게 피해 {d}, 화상 2.', { art: 'fa-ring' });
C('w_will', '타오르는 의지', 'w', 'pow', 'uncommon', V2(2, 1), [me('pw_burnWill', 2)], '턴 시작 시 모든 적에게 화상 2.', { art: 'fa-fire-flame-curved' });
C('w_dawn', '새벽의 서약', 'w', 'pow', 'uncommon', 1, [me('pw_dawn', V2(2, 3))], '빛을 얻을 때마다 방어도 [2|3].', { art: 'fa-sun' });
C('w_immolate', '불사르기', 'w', 'skl', 'uncommon', 1, [fn(x => { const t = x.target; if (t.st.burn) E.apply(t, 'burn', t.st.burn); })], '대상의 화상을 2배로.', { art: 'fa-fire', tgt: 1, ex: V2(1, 0) });
C('w_aegis', '수호의 빛', 'w', 'skl', 'uncommon', 2, [blk(V2(12, 16)), me('rad', 2)], '방어도 {b}. 빛 2.', { art: 'fa-shield-heart' });
C('w_burst', '불씨 폭발', 'w', 'atk', 'uncommon', 1, [dmg(V2(2, 3), { hits: 4, rand: 1 })], '무작위 적에게 피해 {d}을 4번.', { art: 'fa-burst' });
C('w_sacred', '성화', 'w', 'skl', 'uncommon', 1, [ap('burn', V2(5, 7)), me('rad', 1)], '화상 [5|7]. 빛 1.', { art: 'fa-fire-flame-simple', tgt: 1 });
C('w_reflect', '반사의 불꽃', 'w', 'skl', 'uncommon', 1, [me('thorns', V2(3, 5))], '가시 [3|5].', { art: 'fa-certificate' });
C('w_heatarmor', '열의 갑옷', 'w', 'pow', 'uncommon', 1, [me('pw_heatArmor', V2(4, 6))], '턴 종료 시 방어도 [4|6].', { art: 'fa-shield-halved' });
C('w_noon', '대낮', 'w', 'skl', 'uncommon', 0, [fn((x, up) => { const P = E.P(); if ((P.st.rad || 0) >= 3) { P.st.rad -= 3; E.gainEnergy(up ? 3 : 2); } })], '빛 3을 소모해 에너지 [2|3]. 빛이 부족하면 아무 일도 없습니다.', { art: 'fa-sun' });
C('w_chain', '연쇄 점화', 'w', 'atk', 'uncommon', 1, [dmg(V2(5, 7)), fn(x => { const b = x.target.st.burn || 0; if (b) for (const e of E.alive()) if (e !== x.target) E.apply(e, 'burn', b); })], '피해 {d}. 대상의 화상만큼 다른 모든 적에게 화상.', { art: 'fa-link', tgt: 1 });
C('w_searing', '불타는 칼날', 'w', 'atk', 'uncommon', 1, [fn((x, up) => { const b = x.card.bonus || 0; E.hit(x.target, (up ? 12 : 9) + b); x.card.bonus = b + 3; })], '피해 [9|12]. 이번 전투에서 쓸 때마다 이 카드의 피해 +3.', { art: 'fa-fire-flame-curved', tgt: 1 });
C('w_wick', '심지 다듬기', 'w', 'skl', 'uncommon', 0, [drw(V2(1, 2)), me('rad', 1)], '카드 [1|2]장 뽑기. 빛 1.', { art: 'fa-scissors' });
C('w_firewall', '화염벽', 'w', 'skl', 'uncommon', V2(2, 1), [blk(10), ap('burn', 2, { all: 1 })], '방어도 {b}. 모든 적에게 화상 2.', { art: 'fa-dungeon' });

C('w_judge', '태양의 심판', 'w', 'atk', 'rare', 3, [fn((x, up) => { const P = E.P(); const r = P.st.rad || 0; P.st.rad = 0; for (const e of E.alive()) E.hit(e, (up ? 16 : 12) + r * 3); })], '모든 적에게 피해 [12|16]. 빛을 모두 소모하고 소모한 빛 1마다 피해 +3.', { art: 'fa-sun' });
C('w_eternal', '영원한 불꽃', 'w', 'pow', 'rare', V2(3, 2), [me('pw_eternal', 1)], '적의 화상이 더 이상 줄어들지 않습니다.', { art: 'fa-infinity' });
C('w_sanct', '성소', 'w', 'skl', 'rare', 2, [blk(V2(16, 22)), me('keepBlock', 1)], '방어도 {b}. 다음 턴 시작 시 방어도가 사라지지 않습니다.', { art: 'fa-dungeon', ex: 1 });
C('w_avatar', '불꽃의 화신', 'w', 'pow', 'rare', V2(2, 1), [me('pw_avatar', 1)], '공격 카드를 낼 때마다 모든 적에게 화상 1.', { art: 'fa-person-burst' });
C('w_phoenix', '불사조의 깃털', 'w', 'skl', 'rare', 1, [{ op: 'heal', v: V2(8, 12) }], '체력 [8|12] 회복.', { art: 'fa-feather-pointed', ex: 1 });
C('w_bless', '등불의 축복', 'w', 'pow', 'rare', V2(1, 0), [me('pw_bless', 2)], '턴 시작 시 빛 2.', { art: 'fa-fire-flame-simple' });
C('w_incand', '백열', 'w', 'skl', 'rare', -1, [fn((x, up) => { E.apply(x.target, 'burn', x.x * (up ? 4 : 3)); })], 'X: 화상 X×[3|4].', { art: 'fa-star', tgt: 1 });

// 그림자 사냥꾼 (s)
C('s_strike', '찌르기', 's', 'atk', 'basic', 1, [dmg(V2(6, 9))], '피해 {d}.', { art: 'fa-crosshairs', tgt: 1 });
C('s_guard', '회피', 's', 'skl', 'basic', 1, [blk(V2(5, 8))], '방어도 {b}.', { art: 'fa-person-running' });
C('s_lunge', '피의 일격', 's', 'atk', 'basic', 1, [dmg(V2(5, 7)), ap('bleed', V2(2, 3))], '피해 {d}. 출혈 [2|3].', { art: 'fa-droplet', tgt: 1 });
C('s_veil', '장막', 's', 'skl', 'basic', 1, [blk(V2(3, 5)), me('veil', 1)], '방어도 {b}. 장막 1.', { art: 'fa-ghost' });
C('s_shard', '그림자 칼날', 's', 'atk', 'token', 0, [dmg(V2(4, 6))], '피해 {d}.', { art: 'fa-wand-sparkles', tgt: 1, ex: 1 });

C('s_conjure', '칼날 소환', 's', 'skl', 'common', 1, [addc('s_shard', V2(2, 3))], '그림자 칼날 [2|3]장을 손에.', { art: 'fa-wand-sparkles' });
C('s_flurry', '연속 찌르기', 's', 'atk', 'common', 1, [dmg(V2(2, 3), { hits: 3 })], '피해 {d}을 3번.', { art: 'fa-bars-staggered', tgt: 1 });
C('s_lacerate', '상처 내기', 's', 'atk', 'common', 1, [dmg(V2(3, 4)), ap('bleed', V2(3, 4))], '피해 {d}. 출혈 [3|4].', { art: 'fa-droplet', tgt: 1 });
C('s_step', '그림자 걸음', 's', 'skl', 'common', 0, [blk(V2(3, 5)), drw(1)], '방어도 {b}. 카드 1장 뽑기.', { art: 'fa-shoe-prints' });
C('s_exploit', '급소 노리기', 's', 'atk', 'common', 1, [dmg(V2(8, 11)), fn(x => { if (x.target.st.bleed) E.draw(1); })], '피해 {d}. 대상이 출혈 상태면 카드 1장 뽑기.', { art: 'fa-crosshairs', tgt: 1 });
C('s_smoke', '연막', 's', 'skl', 'common', 1, [blk(V2(6, 9)), ap('weak', 1, { all: 1 })], '방어도 {b}. 모든 적에게 약화 1.', { art: 'fa-cloud' });
C('s_whirl', '회전 베기', 's', 'atk', 'common', 1, [dmg(V2(4, 6), { all: 1 }), ap('bleed', 1, { all: 1 })], '모든 적에게 피해 {d}, 출혈 1.', { art: 'fa-arrows-spin' });
C('s_ambush', '기습', 's', 'atk', 'common', 0, [fn((x, up) => { const b = up ? 6 : 4; E.hit(x.target, E.c.playedThisTurn === 0 ? b * 2 : b); })], '피해 [4|6]. 이번 턴 처음 낸 카드면 피해 2배.', { art: 'fa-mask', tgt: 1 });
C('s_prepare', '준비', 's', 'skl', 'common', 0, [drw(V2(2, 3)), fn(() => E.discardRandom(1))], '카드 [2|3]장 뽑고 무작위 카드 1장 버리기.', { art: 'fa-hourglass-half' });
C('s_taste', '피의 맛', 's', 'skl', 'common', 1, [ap('bleed', V2(5, 7))], '출혈 [5|7].', { art: 'fa-tooth', tgt: 1 });
C('s_dual', '쌍검', 's', 'atk', 'common', 1, [dmg(V2(5, 7), { hits: 2 })], '피해 {d}을 2번.', { art: 'fa-scissors', tgt: 1 });
C('s_cloak', '그림자 망토', 's', 'skl', 'common', 1, [blk(V2(8, 11))], '방어도 {b}.', { art: 'fa-user-secret' });

C('s_storm', '칼날 폭풍', 's', 'skl', 'uncommon', V2(2, 1), [addc('s_shard', 4)], '그림자 칼날 4장을 손에.', { art: 'fa-tornado' });
C('s_rend', '상처 벌리기', 's', 'atk', 'uncommon', 1, [fn((x, up) => E.hit(x.target, 3 + (x.target.st.bleed || 0) * (up ? 3 : 2)))], '피해 3 + 대상 출혈의 [2|3]배.', { art: 'fa-heart-crack', tgt: 1 });
C('s_assassin', '암살 기술', 's', 'pow', 'uncommon', 1, [me('pw_assassin', V2(2, 3))], '비용 0 카드를 낼 때마다 무작위 적에게 피해 [2|3].', { art: 'fa-user-ninja' });
C('s_rite', '피의 의식', 's', 'pow', 'uncommon', V2(1, 0), [me('pw_bloodRite', 1)], '출혈 상태인 적을 공격하면 출혈 1 증가.', { art: 'fa-droplet' });
C('s_clone', '그림자 분신', 's', 'skl', 'uncommon', 2, [me('echo', V2(1, 2))], '메아리 [1|2]: 다음 공격 카드 [1|2]장이 두 번 발동.', { art: 'fa-clone' });
C('s_nimble', '날렵함', 's', 'pow', 'uncommon', 1, [me('dex', V2(2, 3))], '민첩 [2|3].', { art: 'fa-feather' });
C('s_disarm', '손목 꺾기', 's', 'skl', 'uncommon', 1, [ap('str', V2(-2, -3))], '대상의 힘 [-2|-3].', { art: 'fa-hand', tgt: 1, ex: 1 });
C('s_fan', '칼부채', 's', 'atk', 'uncommon', V2(2, 1), [dmg(4, { all: 1, hits: 2 })], '모든 적에게 피해 {d}을 2번.', { art: 'fa-fan' });
C('s_siphon', '그림자 흡수', 's', 'atk', 'uncommon', 1, [fn((x, up) => { const l = E.hit(x.target, up ? 10 : 7); E.heal(E.P(), l); })], '피해 [7|10]. 체력을 깎은 만큼 회복.', { art: 'fa-hand-holding-droplet', tgt: 1, ex: 1 });
C('s_layer', '장막 겹치기', 's', 'skl', 'uncommon', 1, [me('veil', 1), drw(V2(1, 2))], '장막 1. 카드 [1|2]장 뽑기.', { art: 'fa-ghost' });
C('s_execute', '처형', 's', 'atk', 'uncommon', 2, [fn((x, up) => { const t = x.target, b = up ? 14 : 10; E.hit(t, t.hp * 2 <= t.maxHp ? b * 2 : b); })], '피해 [10|14]. 체력이 절반 이하인 적에게는 2배.', { art: 'fa-skull', tgt: 1 });
C('s_bloodarmor', '피의 갑옷', 's', 'skl', 'uncommon', 1, [fn((x, up) => { let s = 0; for (const e of E.alive()) s += e.st.bleed || 0; E.block(E.P(), s + (up ? 5 : 3), true); })], '방어도 [3|5] + 모든 적의 출혈 합.', { art: 'fa-shield-heart' });
C('s_vanish', '사라지기', 's', 'skl', 'uncommon', 1, [drw(V2(3, 4))], '카드 [3|4]장 뽑기.', { art: 'fa-eye-slash' });

C('s_thousand', '천 개의 칼날', 's', 'pow', 'rare', V2(2, 1), [me('pw_thousand', 1)], '카드를 낼 때마다 모든 적에게 피해 1.', { art: 'fa-burst' });
C('s_lord', '그림자 군주', 's', 'pow', 'rare', 1, [me('pw_lord', V2(1, 2))], '턴 시작 시 그림자 칼날 [1|2]장을 손에.', { art: 'fa-crown' });
C('s_hemo', '출혈 폭발', 's', 'atk', 'rare', 2, [fn((x, up) => { for (const e of E.alive()) { const b = e.st.bleed || 0; if (b) E.loseHP(e, b * (up ? 4 : 3), E.P()); } })], '모든 적이 출혈 수치의 [3|4]배만큼 체력을 잃습니다.', { art: 'fa-explosion', ex: 1 });
C('s_dance', '그림자 춤', 's', 'skl', 'rare', 0, [en(V2(2, 3))], '에너지 [2|3].', { art: 'fa-moon', ex: 1 });
C('s_mark', '죽음의 표식', 's', 'skl', 'rare', 1, [ap('vuln', V2(3, 4)), ap('bleed', V2(3, 5))], '취약 [3|4]. 출혈 [3|5].', { art: 'fa-skull-crossbones', tgt: 1 });
C('s_perfect', '완벽한 회피', 's', 'skl', 'rare', V2(2, 1), [me('veil', 2)], '장막 2.', { art: 'fa-person-running', ex: 1 });
C('s_song', '칼날의 노래', 's', 'skl', 'rare', -1, [fn((x, up) => E.addCard('s_shard', 'hand', x.x + (up ? 1 : 0)))], 'X: 그림자 칼날 X[|+1]장을 손에.', { art: 'fa-music' });

// 무색 (n)
C('n_bandage', '응급 처치', 'n', 'skl', 'uncommon', 0, [{ op: 'heal', v: V2(4, 6) }], '체력 [4|6] 회복.', { art: 'fa-kit-medical', ex: 1 });
C('n_flash', '섬광탄', 'n', 'skl', 'uncommon', 0, [ap('weak', V2(1, 2), { all: 1 })], '모든 적에게 약화 [1|2].', { art: 'fa-lightbulb', ex: 1 });
C('n_swift', '재빠른 일격', 'n', 'atk', 'uncommon', 0, [dmg(V2(5, 8))], '피해 {d}.', { art: 'fa-bolt-lightning', tgt: 1 });
C('n_insight', '통찰', 'n', 'skl', 'uncommon', 0, [drw(V2(2, 3))], '카드 [2|3]장 뽑기.', { art: 'fa-eye', ex: 1 });
C('n_forge', '단련', 'n', 'skl', 'rare', V2(2, 1), [fn(() => { for (const k of E.c.hand) k.up = 1; })], '손에 있는 모든 카드를 이번 전투 동안 강화.', { art: 'fa-hammer', ex: 1 });
C('n_purify', '정화', 'n', 'skl', 'uncommon', 1, [fn(() => { const P = E.P(); for (const s of ['weak', 'vuln', 'frail', 'burn', 'bleed']) delete P.st[s]; }), blk(V2(3, 6))], '내 약화 효과를 모두 제거. 방어도 {b}.', { art: 'fa-hand-sparkles', ex: 1 });
C('n_coin', '행운의 동전', 'n', 'skl', 'rare', 0, [fn((x, up) => E.gainGold(up ? 30 : 20))], '금화 [20|30] 획득.', { art: 'fa-coins', ex: 1 });
C('n_rally', '결의', 'n', 'skl', 'uncommon', 1, [me('str', V2(1, 2)), me('dex', 1)], '힘 [1|2], 민첩 1.', { art: 'fa-flag', ex: 1 });

// 저주 / 상태
C('x_dread', '공포', 'x', 'curse', 'curse', -2, [], '사용할 수 없음.', { art: 'fa-skull', unp: 1 });
C('x_doubt', '의심', 'x', 'curse', 'curse', -2, [], '사용할 수 없음. 턴 종료 시 손에 있으면 약화 1.', { art: 'fa-question', unp: 1, endHand: () => E.apply(E.P(), 'weak', 1) });
C('x_wound', '상처', 'x', 'status', 'status', -2, [], '사용할 수 없음.', { art: 'fa-band-aid', unp: 1 });
C('x_cinder', '잿덩이', 'x', 'status', 'status', -2, [], '사용할 수 없음. 턴 종료 시 손에 있으면 피해 2.', { art: 'fa-fire-burner', unp: 1, endHand: () => E.loseHP(E.P(), 2) });
C('x_slime', '점액', 'x', 'status', 'status', 1, [], '소멸.', { art: 'fa-droplet', ex: 1 });

D.CLASSES = {
  w: { name: '등불지기', sub: '세라', hp: 80, color: '#ffb547', desc: '화상으로 적을 서서히 태우고, 빛을 모아 강력한 일격을 날립니다. 방어가 단단합니다.', deck: ['w_strike', 'w_strike', 'w_strike', 'w_strike', 'w_guard', 'w_guard', 'w_guard', 'w_guard', 'w_ember', 'w_lift'], relic: 'r_lantern' },
  s: { name: '그림자 사냥꾼', sub: '카인', hp: 70, color: '#a68bff', desc: '출혈과 그림자 칼날로 여러 번 몰아칩니다. 장막으로 공격을 흘려 냅니다.', deck: ['s_strike', 's_strike', 's_strike', 's_strike', 's_guard', 's_guard', 's_guard', 's_guard', 's_lunge', 's_veil'], relic: 'r_ring' },
};

/* ───────── 유물 ───────── */
D.RELICS = {};
function R(id, name, rar, i, d, h) { D.RELICS[id] = Object.assign({ id, name, rar, i, d }, h || {}); }
R('r_lantern', '작은 등불', 'start', 'fa-fire-flame-simple', '전투가 끝나면 체력 6 회복.', { combatEnd: () => E.heal(E.P(), 6) });
R('r_ring', '피 묻은 반지', 'start', 'fa-ring', '전투 시작 시 그림자 칼날 1장을 손에. 첫 공격이 출혈 2를 겁니다.', { combatStart: () => { E.addCard('s_shard', 'hand', 1); E.c.ringFirst = 1; }, attackHit: t => { if (E.c.ringFirst) { E.c.ringFirst = 0; E.apply(t, 'bleed', 2); } } });
R('r_coin', '오래된 동전', 'common', 'fa-coins', '획득 시 금화 80.', { pickup: run => { run.gold += 80; } });
R('r_whet', '숫돌', 'common', 'fa-gem', '획득 시 무작위 공격 카드 2장 강화.', { pickup: run => E.upgradeRandom(run, 'atk', 2) });
R('r_anvil', '작은 모루', 'common', 'fa-hammer', '획득 시 무작위 스킬 카드 2장 강화.', { pickup: run => E.upgradeRandom(run, 'skl', 2) });
R('r_anchor', '닻 돌', 'common', 'fa-anchor', '전투 시작 시 방어도 10.', { combatStart: () => E.block(E.P(), 10) });
R('r_vial', '피의 병', 'common', 'fa-flask', '전투 시작 시 체력 2 회복.', { combatStart: () => E.heal(E.P(), 2) });
R('r_fang', '늑대 이빨', 'common', 'fa-tooth', '전투 시작 시 힘 1.', { combatStart: () => E.apply(E.P(), 'str', 1) });
R('r_scale', '구리 비늘', 'common', 'fa-certificate', '전투 시작 시 가시 3.', { combatStart: () => E.apply(E.P(), 'thorns', 3) });
R('r_oil', '등잔 기름', 'common', 'fa-oil-can', '각 전투 첫 턴에 에너지 1 추가.', { turnStart: () => { if (E.c.turn === 1) E.gainEnergy(1); } });
R('r_bell', '새벽 종', 'common', 'fa-bell', '각 전투 첫 턴에 카드 2장 더 뽑기.', { turnStart: () => { if (E.c.turn === 1) E.draw(2); } });
R('r_soup', '따뜻한 수프', 'common', 'fa-bowl-food', '획득 시 최대 체력 8 증가.', { pickup: run => { run.maxHp += 8; run.hp += 8; } });
R('r_clover', '네잎 클로버', 'common', 'fa-clover', '카드 보상 선택지가 1장 늘어납니다.', {});
R('r_feather', '바람 깃털', 'common', 'fa-feather', '전투 시작 시 민첩 1.', { combatStart: () => E.apply(E.P(), 'dex', 1) });
R('r_compass', '탐험가의 나침반', 'common', 'fa-compass', '고리 탐험을 시작할 때 등불 기름 +3.', {});
R('r_crystal', '불씨 결정', 'uncommon', 'fa-gem', '적에게 화상을 걸 때마다 화상 +1.', {});
R('r_fan', '접이 부채', 'uncommon', 'fa-fan', '한 턴에 공격 카드를 3장 낼 때마다 방어도 4.', { cardPlayed: k => { if (k.def.type === 'atk' && E.c.atkThisTurn % 3 === 0) E.block(E.P(), 4); } });
R('r_dream', '꿈잡이', 'uncommon', 'fa-moon', '휴식처에서 쉬면 카드 보상도 받습니다.', {});
R('r_vamp', '흡혈 송곳니', 'uncommon', 'fa-bone', '적을 처치할 때마다 체력 3 회복.', { enemyDied: () => E.heal(E.P(), 3) });
R('r_mask', '쇠 가면', 'uncommon', 'fa-masks-theater', '턴 종료 시 방어도가 0이면 방어도 6.', { turnEnd: () => { if (E.P().block === 0) E.block(E.P(), 6); } });
R('r_bloodstone', '혈석', 'uncommon', 'fa-heart', '전투 중 처음으로 체력이 절반 이하가 되면 체력 12 회복.', { hurt: () => { const P = E.P(); if (!E.c.bloodstone && P.hp > 0 && P.hp * 2 <= P.maxHp) { E.c.bloodstone = 1; E.heal(P, 12); } } });
R('r_hourglass', '모래시계', 'uncommon', 'fa-hourglass-half', '매 3턴마다 에너지 1 추가.', { turnStart: () => { if (E.c.turn % 3 === 0) E.gainEnergy(1); } });
R('r_quill', '은 깃펜', 'uncommon', 'fa-pen-nib', '스킬 카드 5장을 낼 때마다 카드 1장 뽑기.', { cardPlayed: k => { if (k.def.type === 'skl') { const r = E.run; r.rs.quill = (r.rs.quill || 0) + 1; if (r.rs.quill % 5 === 0) E.draw(1); } } });
R('r_mirror', '은빛 거울', 'uncommon', 'fa-circle-half-stroke', '전투 시작 시 결계 1.', { combatStart: () => E.apply(E.P(), 'ward', 1) });
R('r_pouch', '상인의 주머니', 'uncommon', 'fa-sack-dollar', '상점 가격이 20% 싸집니다.', {});
R('r_phoenix', '불사조 깃털', 'rare', 'fa-feather-pointed', '죽음에 이르면 한 번 최대 체력의 40%로 되살아납니다.', {});
R('r_blackstar', '검은 별', 'rare', 'fa-star', '정예를 처치하면 유물을 하나 더 얻습니다.', {});
R('r_lens', '심연의 렌즈', 'rare', 'fa-eye', '전투 시작 시 모든 적에게 취약 1.', { combatStart: () => { for (const e of E.alive()) E.apply(e, 'vuln', 1); } });
R('r_kettle', '끓는 주전자', 'rare', 'fa-mug-hot', '턴 시작 시 무작위 적에게 화상 2.', { turnStart: () => { const e = E.rand(E.alive()); if (e) E.apply(e, 'burn', 2); } });
R('r_shuriken', '별 표창', 'rare', 'fa-star-of-life', '한 턴에 공격 카드를 3장 낼 때마다 힘 1.', { cardPlayed: k => { if (k.def.type === 'atk' && E.c.atkThisTurn % 3 === 0) E.apply(E.P(), 'str', 1); } });
R('r_tome', '봉인된 책', 'rare', 'fa-book', '전투 시작 시 카드 2장 더 뽑기, 그 카드들의 비용이 이번 턴 0.', {});
// 보스 유물
R('r_star', '별 조각', 'boss', 'fa-star', '턴마다 에너지 +1. 카드 보상 선택지가 1장 줄어듭니다.', { energy: 1 });
R('r_crown', '녹슨 왕관', 'boss', 'fa-crown', '턴마다 에너지 +1. 휴식처에서 쉴 수 없습니다.', { energy: 1 });
R('r_eye', '심연의 눈', 'boss', 'fa-eye', '턴마다 에너지 +1. 전투 시작 시 공포 1장이 뽑을 카드에 섞입니다.', { energy: 1, combatStart: () => E.addCard('x_dread', 'draw', 1) });
R('r_heart', '거인의 심장', 'boss', 'fa-heart-pulse', '최대 체력 +25. 매 턴 카드를 1장 더 뽑습니다.', { pickup: run => { run.maxHp += 25; run.hp += 25; }, drawBonus: 1 });
R('r_censer', '향로', 'boss', 'fa-wind', '턴 시작 시 모든 적에게 약화 1. 획득 시 체력 전부 회복.', { pickup: run => { run.hp = run.maxHp; }, turnStart: () => { for (const e of E.alive()) E.apply(e, 'weak', 1); } });

/* ───────── 물약 ───────── */
D.POTIONS = {
  p_heal: { n: '회복 물약', i: 'fa-flask', c: '#ff5d8f', d: '최대 체력의 25% 회복.', any: 1, use: () => E.heal(E.P(), Math.floor(E.P().maxHp * 0.25)) },
  p_str: { n: '힘의 물약', i: 'fa-flask', c: '#ff8a5b', d: '힘 2.', use: () => E.apply(E.P(), 'str', 2) },
  p_block: { n: '돌껍질 물약', i: 'fa-flask', c: '#c9d3e0', d: '방어도 14.', use: () => E.block(E.P(), 14) },
  p_fire: { n: '화염 병', i: 'fa-bottle-droplet', c: '#ff9a3c', d: '적 하나에게 피해 20.', tgt: 1, use: t => E.deal(E.P(), t, 20, false) },
  p_bomb: { n: '폭발 병', i: 'fa-bomb', c: '#ffcf5b', d: '모든 적에게 피해 10.', use: () => { for (const e of E.alive()) E.deal(E.P(), e, 10, false); } },
  p_bleed: { n: '독날 기름', i: 'fa-droplet', c: '#e8364f', d: '적 하나에게 출혈 8.', tgt: 1, use: t => E.apply(t, 'bleed', 8) },
  p_energy: { n: '번개 물약', i: 'fa-bolt', c: '#7fd6ff', d: '에너지 2.', use: () => E.gainEnergy(2) },
  p_dex: { n: '바람 물약', i: 'fa-wind', c: '#7fd6ff', d: '민첩 2.', use: () => E.apply(E.P(), 'dex', 2) },
  p_weak: { n: '안개 물약', i: 'fa-cloud', c: '#b9a6ff', d: '적 하나에게 약화 3.', tgt: 1, use: t => E.apply(t, 'weak', 3) },
  p_draw: { n: '통찰 물약', i: 'fa-eye', c: '#a6ffcb', d: '카드 3장 뽑기.', use: () => E.draw(3) },
  p_veil: { n: '그림자 물약', i: 'fa-ghost', c: '#c6b8ff', d: '장막 1.', use: () => E.apply(E.P(), 'veil', 1) },
};

/* ───────── 적 ───────── */
// 행동 m: {n, atk, hits, block, buff:{s:v}, debuff:{s:v}, add:[id,n,to], heal, fn, all(아군 버프)}
D.EN = {};
function EN(id, name, hp, art, moves, ai, o) { D.EN[id] = Object.assign({ id, name, hp, art, moves, ai }, o || {}); }
const cyc = arr => (e, t) => arr[t % arr.length];
const pick = (w) => (e, t, r) => { // 가중치, 같은 행동 3연속 방지
  const ks = Object.keys(w); let tot = 0; for (const k of ks) tot += w[k];
  for (let tries = 0; tries < 6; tries++) { let x = r() * tot, k0 = ks[0]; for (const k of ks) { x -= w[k]; if (x <= 0) { k0 = k; break; } } const h = e.hist; if (!(h.length >= 2 && h[h.length - 1] === k0 && h[h.length - 2] === k0)) return k0; }
  return ks[0];
};

// 1막: 잿빛 숲
EN('moss', '이끼 방울', [13, 17], { k: 'slime', a: '#7fc46a', b: '#2b4d2a' }, { bite: { n: '물기', atk: 5 }, spit: { n: '점액 뱉기', atk: 3, debuff: { weak: 1 } } }, pick({ bite: 6, spit: 4 }));
EN('hound', '재 늑대', [30, 34], { k: 'beast', a: '#8b8f99', b: '#2c2f38', e: '#ff8a3c' }, { claw: { n: '할퀴기', atk: 7 }, howl: { n: '울부짖음', buff: { str: 2 }, block: 4 }, bite: { n: '물어뜯기', atk: 4, hits: 2 } }, cyc(['claw', 'bite', 'howl']));
EN('spore', '포자 버섯', [24, 28], { k: 'shroom', a: '#d07ad6', b: '#4a2350' }, { puff: { n: '포자 퍼뜨리기', debuff: { vuln: 2 } }, slam: { n: '몸통 박기', atk: 7 }, grow: { n: '부풀기', block: 7, buff: { str: 1 } } }, cyc(['puff', 'slam', 'grow', 'slam']));
EN('wisp', '숲 망령', [18, 21], { k: 'wisp', a: '#8de8ff', b: '#1d4a66' }, { flick: { n: '도깨비불', atk: 3, hits: 2 }, fade: { n: '희미해지기', block: 7 } }, pick({ flick: 7, fade: 3 }));
EN('golem', '덩굴 골렘', [46, 50], { k: 'golem', a: '#6f8f5a', b: '#2a3a22', e: '#c8ff7a' }, { smash: { n: '내려찍기', atk: 12 }, root: { n: '뿌리내리기', block: 10, buff: { thorns: 2 } }, sweep: { n: '휩쓸기', atk: 6, debuff: { frail: 1 } } }, cyc(['root', 'smash', 'sweep', 'smash']));
EN('moth', '재나방', [15, 18], { k: 'moth', a: '#d8c08a', b: '#4b3f26' }, { dust: { n: '인분 날리기', atk: 2, hits: 3 }, blind: { n: '눈 가리기', atk: 3, debuff: { weak: 1 } } }, pick({ dust: 6, blind: 4 }));
EN('thornk', '가시 수호자', [82, 86], { k: 'golem', a: '#4f7d3c', b: '#1c2d15', e: '#ff4f6d', s: 1.25 }, { lash: { n: '가시 채찍', atk: 5, hits: 3 }, crush: { n: '짓누르기', atk: 15 }, bloom: { n: '가시 꽃', buff: { thorns: 2 }, block: 12 } }, cyc(['lash', 'bloom', 'crush', 'lash', 'crush']), { elite: 1, start: e => { e.st.thorns = 2; } });
EN('ashkn', '재의 기사', [92, 96], { k: 'knight', a: '#7c7f8a', b: '#24262c', e: '#ff8a3c', s: 1.25 }, { cleave: { n: '대검 베기', atk: 17 }, brace: { n: '방패 들기', block: 14, buff: { str: 2 } }, bash: { n: '방패 치기', atk: 8, debuff: { vuln: 2 } } }, cyc(['bash', 'cleave', 'brace']), { elite: 1 });
EN('twineye', '쌍둥이 감시자', [40, 44], { k: 'eye', a: '#e8d6b8', b: '#5a2b2b', e: '#ff3b3b' }, { gaze: { n: '응시', atk: 9 }, glare: { n: '노려보기', debuff: { vuln: 1, weak: 1 }, atk: 4 } }, cyc(['glare', 'gaze', 'gaze']), { elite: 1 });
EN('stag', '속 빈 사슴왕', 166, { k: 'stag', a: '#a89a7c', b: '#2d261c', e: '#7affd6', s: 1.55 }, {
  charge: { n: '돌진', atk: 18 }, sweep: { n: '뿔 휩쓸기', atk: 7, hits: 2 }, roar: { n: '숲의 포효', buff: { str: 3 }, block: 16 }, call: { n: '덩굴 부르기', fn: e => E.summon('moss', 2), block: 8 },
}, cyc(['sweep', 'charge', 'call', 'roar', 'sweep', 'charge']), { boss: 1 });
EN('spiderq', '잿불 거미 여왕', 150, { k: 'spider', a: '#4b3a3a', b: '#160e0e', e: '#ff6a2b', s: 1.5 }, {
  web: { n: '거미줄', atk: 6, add: ['x_wound', 2, 'discard'] }, bite: { n: '독니', atk: 11, debuff: { weak: 1 } }, brood: { n: '알 낳기', fn: e => E.summon('moth', 2), block: 10 }, frenzy: { n: '광란', atk: 4, hits: 4 },
}, cyc(['web', 'bite', 'brood', 'frenzy', 'bite']), { boss: 1 });

// 2막: 가라앉은 성채
EN('soldier', '익사한 병사', [50, 54], { k: 'knight', a: '#5b8a8f', b: '#1a2e31', e: '#9effe1' }, { slash: { n: '녹슨 칼', atk: 13 }, guard: { n: '대열 정비', block: 11, buff: { str: 1 } }, thrust: { n: '찌르기', atk: 7, hits: 2 } }, cyc(['slash', 'guard', 'thrust']));
EN('crab', '산호 갑각', [42, 46], { k: 'crab', a: '#ff7f6b', b: '#4a1a18' }, { pinch: { n: '집게', atk: 10 }, shell: { n: '껍질 닫기', block: 15 } }, cyc(['shell', 'pinch', 'pinch']), { start: e => { e.st.thorns = 2; } });
EN('siren', '물귀신', [32, 36], { k: 'wraith', a: '#7fb6d6', b: '#16304a', e: '#e1f6ff' }, { song: { n: '흐린 노래', debuff: { vuln: 2, weak: 1 } }, claw: { n: '할퀴기', atk: 9 }, wail: { n: '통곡', atk: 4, hits: 2 } }, cyc(['song', 'claw', 'wail', 'claw']));
EN('auto', '녹슨 기계병', [56, 60], { k: 'robot', a: '#b08a5b', b: '#33261a', e: '#ffcf5b' }, { laser: { n: '광선', atk: 5, hits: 3 }, charge: { n: '재충전', block: 12, buff: { str: 2 } } }, cyc(['laser', 'charge']));
EN('leech', '거머리', [17, 20], { k: 'worm', a: '#8a4a5a', b: '#2a1018' }, { suck: { n: '흡혈', atk: 5, heal: 5 }, lunge: { n: '달려들기', atk: 7 } }, pick({ suck: 6, lunge: 4 }));
EN('jelly', '해파리', [28, 31], { k: 'jelly', a: '#b88aff', b: '#2b1a4a', e: '#ffffff' }, { zap: { n: '전기 촉수', atk: 6, add: ['x_wound', 1, 'discard'] }, drift: { n: '떠다니기', block: 9 } }, pick({ zap: 7, drift: 3 }));
EN('commander', '심해 기사단장', [128, 134], { k: 'knight', a: '#3d6a7a', b: '#0e1d24', e: '#7affff', s: 1.3 }, { rally: { n: '집결', block: 18, buff: { str: 3 } }, crush: { n: '심해의 일격', atk: 24 }, flurry: { n: '연격', atk: 7, hits: 3 } }, cyc(['flurry', 'rally', 'crush', 'flurry', 'crush']), { elite: 1 });
EN('twinsp', '물의 정령', [62, 66], { k: 'wisp', a: '#5fc8ff', b: '#0f3a5a', s: 1.15 }, { wave: { n: '파도', atk: 11 }, mist: { n: '물안개', block: 10, debuff: { frail: 2 } }, torrent: { n: '격류', atk: 4, hits: 3 } }, cyc(['wave', 'mist', 'torrent']), { elite: 1 });
EN('bigjelly', '거대 해파리', [140, 146], { k: 'jelly', a: '#ff8ad6', b: '#4a1a3a', e: '#ffffff', s: 1.35 }, { sting: { n: '독침', atk: 14, debuff: { weak: 2 } }, pulse: { n: '맥동', atk: 8, add: ['x_wound', 2, 'draw'] }, glow: { n: '발광', block: 16, buff: { str: 2 } } }, cyc(['pulse', 'sting', 'glow']), { elite: 1, start: e => { e.st.split = 1; }, onHalf: e => { E.splitEnemy(e, 'jelly'); } });
EN('drownking', '익사한 왕', 290, { k: 'king', a: '#4f8f8a', b: '#0d2422', e: '#aaffee', s: 1.6 }, {
  decree: { n: '심연의 칙령', debuff: { weak: 2, vuln: 2 }, block: 20 }, trident: { n: '삼지창', atk: 26 }, tide: { n: '해일', atk: 9, hits: 3 }, guard: { n: '근위병 소환', fn: e => E.summon('soldier', 1), buff: { str: 2 } },
}, cyc(['decree', 'tide', 'trident', 'guard', 'tide', 'trident']), { boss: 1 });
EN('levia', '조수의 짐승', 300, { k: 'serpent', a: '#2f6f9a', b: '#0a1a2a', e: '#ffe27a', s: 1.6 }, {
  coil: { n: '휘감기', atk: 12, debuff: { frail: 2 } }, crash: { n: '물기둥', atk: 30 }, shed: { n: '허물 벗기', block: 25, buff: { str: 3 } }, spray: { n: '소금물 뿜기', atk: 6, hits: 3, add: ['x_wound', 1, 'discard'] },
}, cyc(['coil', 'spray', 'shed', 'crash', 'spray']), { boss: 1, start: e => { e.st.plate = 6; } });

// 3막: 별 없는 심연
EN('voideye', '공허의 눈', [64, 68], { k: 'eye', a: '#2b2346', b: '#0b0816', e: '#c56bff', s: 1.1 }, { gaze: { n: '꿰뚫는 응시', debuff: { vuln: 2 }, atk: 6 }, beam: { n: '공허 광선', atk: 18 } }, cyc(['gaze', 'beam']));
EN('worm', '별 먹는 벌레', [80, 86], { k: 'worm', a: '#5a4a8a', b: '#140e2a', e: '#ffe27a', s: 1.15 }, { bite: { n: '삼키기', atk: 15 }, grow: { n: '탈피', buff: { str: 3 }, block: 8 } }, cyc(['bite', 'grow', 'bite']));
EN('priest', '공허 사제', [70, 74], { k: 'wraith', a: '#3a2b5a', b: '#0c0818', e: '#ff6bd6' }, { hex: { n: '저주', atk: 8, add: ['x_dread', 1, 'draw'] }, ward: { n: '어둠의 축복', fn: e => { for (const a of E.c.enemies) if (!a.dead) a.block += 12; } }, smite: { n: '징벌', atk: 14 } }, cyc(['ward', 'hex', 'smite']));
EN('sentinel', '수정 파수꾼', [78, 82], { k: 'crystal', a: '#8fe8ff', b: '#16304a', e: '#ffffff', s: 1.1 }, { wall: { n: '수정벽', block: 22 }, smash: { n: '파쇄', atk: 22 }, shard: { n: '파편', atk: 6, hits: 2, add: ['x_cinder', 1, 'discard'] } }, cyc(['wall', 'smash', 'shard']));
EN('oblivion', '망각의 영', [52, 56], { k: 'wisp', a: '#9a8aff', b: '#1a1040', s: 1.05 }, { drain: { n: '흡수', atk: 10, heal: 10 }, fade: { n: '사라지기', block: 14, debuff: { weak: 1 } } }, cyc(['drain', 'fade', 'drain']));
EN('husk', '별빛 허물', [38, 42], { k: 'moth', a: '#9adfff', b: '#1a2a4a' }, { flutter: { n: '날갯짓', atk: 4, hits: 3 }, dust: { n: '별가루', debuff: { frail: 2, weak: 1 } } }, pick({ flutter: 7, dust: 3 }));
EN('apostle', '공허의 사도', [190, 200], { k: 'king', a: '#2a1a4a', b: '#08050f', e: '#c56bff', s: 1.35 }, { rend: { n: '찢기', atk: 9, hits: 3 }, void: { n: '공허 폭발', atk: 28 }, pray: { n: '기도', buff: { str: 4 }, block: 20 } }, cyc(['rend', 'pray', 'void', 'rend', 'void']), { elite: 1 });
EN('twinstar', '쌍둥이 별', [110, 116], { k: 'crystal', a: '#ffe27a', b: '#4a3a0a', e: '#ffffff', s: 1.2 }, { flare: { n: '플레어', atk: 16 }, shine: { n: '광휘', block: 15, debuff: { vuln: 2 } }, rain: { n: '별비', atk: 5, hits: 4 } }, cyc(['shine', 'rain', 'flare']), { elite: 1 });
EN('maw', '심연의 아가리', [210, 220], { k: 'maw', a: '#5a1a2a', b: '#12040a', e: '#ffcf5b', s: 1.4 }, { devour: { n: '집어삼키기', atk: 32 }, hunger: { n: '굶주림', buff: { str: 4 }, add: ['x_cinder', 2, 'discard'] }, chew: { n: '씹기', atk: 10, hits: 2 } }, cyc(['chew', 'hunger', 'devour']), { elite: 1 });
EN('heart', '심연의 심장', 520, { k: 'heart', a: '#8a1a3a', b: '#1a0410', e: '#ffe27a', s: 1.7 }, {
  beat: { n: '박동', atk: 2, hits: 12 }, crush: { n: '압살', atk: 42 }, blood: { n: '검은 피', debuff: { weak: 2, frail: 2, vuln: 2 }, add: ['x_dread', 1, 'draw'] }, swell: { n: '팽창', buff: { str: 3 }, block: 30 },
}, cyc(['blood', 'beat', 'crush', 'swell', 'beat', 'crush']), { boss: 1, start: e => { e.st.ward = 2; } });
EN('god', '잊혀진 신', 480, { k: 'god', a: '#e8e2ff', b: '#1a1440', e: '#ffcf5b', s: 1.7 }, {
  judge: { n: '심판', atk: 36 }, choir: { n: '천상의 합창', fn: e => E.summon('husk', 2), block: 20 }, light: { n: '눈부신 빛', atk: 8, hits: 4, debuff: { weak: 1 } }, ascend: { n: '승천', buff: { str: 4 }, heal: 30 },
}, cyc(['light', 'choir', 'judge', 'ascend', 'light', 'judge']), { boss: 1 });

D.ACTS = [
  {
    name: '잿빛 숲', sub: '1막', bg: ['#1b2418', '#0b100b'], ember: '#ffb45b',
    weak: [['moss', 'moss'], ['hound'], ['spore'], ['wisp', 'wisp']],
    strong: [['golem'], ['hound', 'moss'], ['moth', 'moth', 'moth'], ['spore', 'wisp'], ['moss', 'moss', 'moss'], ['hound', 'hound']],
    elite: [['thornk'], ['ashkn'], ['twineye', 'twineye']],
    boss: ['stag', 'spiderq'],
    ring: ['moss', 'hound', 'wisp', 'moth', 'spore'],
  },
  {
    name: '가라앉은 성채', sub: '2막', bg: ['#10252a', '#050c10'], ember: '#7affe1',
    weak: [['soldier'], ['crab'], ['leech', 'leech'], ['jelly', 'jelly']],
    strong: [['soldier', 'siren'], ['auto'], ['crab', 'jelly'], ['leech', 'leech', 'leech'], ['siren', 'siren'], ['auto', 'leech']],
    elite: [['commander'], ['twinsp', 'twinsp'], ['bigjelly']],
    boss: ['drownking', 'levia'],
    ring: ['leech', 'jelly', 'crab', 'siren'],
  },
  {
    name: '별 없는 심연', sub: '3막', bg: ['#160f2a', '#050310'], ember: '#c9a6ff',
    weak: [['voideye'], ['worm'], ['husk', 'husk']],
    strong: [['priest', 'voideye'], ['sentinel'], ['oblivion', 'husk'], ['worm', 'husk'], ['sentinel', 'oblivion'], ['priest', 'worm']],
    elite: [['apostle'], ['twinstar', 'twinstar'], ['maw']],
    boss: ['heart', 'god'],
    ring: ['husk', 'oblivion', 'voideye'],
  },
];

/* ───────── 이벤트 ───────── */
// opts: {t: 텍스트, f: run => 결과 메시지 (string) | {card:true}, need: run => bool}
D.EVENTS = [
  {
    id: 'altar', t: '버려진 제단', i: 'fa-monument', d: '이끼 낀 제단 위에 빛나는 무언가가 놓여 있습니다. 제단은 피를 원하는 듯합니다.', o: [
      { t: '피를 바친다 (체력 -12, 유물 획득)', f: r => { E.hurtRun(r, 12); return E.giveRelic(r); } },
      { t: '그냥 지나간다', f: () => '조용히 자리를 떠났습니다.' }],
  },
  {
    id: 'pool', t: '거울 웅덩이', i: 'fa-water', d: '잔잔한 웅덩이에 당신의 덱이 비쳐 보입니다.', o: [
      { t: '카드 1장 복제', f: r => ({ pick: 'dup' }) },
      { t: '무작위 카드 2장 강화', f: r => { const n = E.upgradeRandom(r, null, 2); return `카드 ${n}장이 강화되었습니다.`; } }],
  },
  {
    id: 'giant', t: '잠든 거인', i: 'fa-bed', d: '거대한 존재가 금화 더미 위에서 잠들어 있습니다.', o: [
      { t: '금화를 훔친다 (50%: 금화 120 / 50%: 체력 -15)', f: r => { if (E.rng() < 0.5) { r.gold += 120; return '금화 120을 챙겼습니다!'; } E.hurtRun(r, 15); return '거인이 뒤척이며 당신을 내리쳤습니다. 체력 -15.'; } },
      { t: '조용히 지나간다', f: () => '발소리를 죽이고 지나갔습니다.' }],
  },
  {
    id: 'shroom', t: '빛나는 버섯', i: 'fa-seedling', d: '은은하게 빛나는 버섯 군락입니다. 먹어도 될까요?', o: [
      { t: '먹는다 (최대 체력 +6, 저주 \'의심\' 획득)', f: r => { r.maxHp += 6; r.hp += 6; E.addToDeck(r, 'x_doubt'); return '몸이 단단해졌지만 마음 한구석이 불안합니다.'; } },
      { t: '포자를 모은다 (물약 획득)', f: r => E.givePotion(r) }],
  },
  {
    id: 'book', t: '불타는 책', i: 'fa-book-skull', d: '꺼지지 않는 불길 속에서 책장이 넘어갑니다.', o: [
      { t: '카드 1장을 태운다 (덱에서 제거, 체력 -5)', f: r => { E.hurtRun(r, 5); return { pick: 'remove' }; } },
      { t: '책을 읽는다 (희귀 카드 선택)', f: r => ({ pick: 'rare' }) }],
  },
  {
    id: 'wraith', t: '망령의 거래', i: 'fa-ghost', d: '창백한 망령이 속삭입니다. "네 생명을 조금만 다오."', o: [
      { t: '거래한다 (최대 체력 -7, 유물 획득)', f: r => { r.maxHp -= 7; r.hp = Math.min(r.hp, r.maxHp); return E.giveRelic(r); } },
      { t: '거절한다', f: () => '망령이 실망한 듯 흩어집니다.' }],
  },
  {
    id: 'spring', t: '맑은 샘', i: 'fa-droplet', d: '어둠 속에서도 맑게 빛나는 샘입니다.', o: [
      { t: '마신다 (체력 30% 회복)', f: r => { const h = Math.floor(r.maxHp * 0.3); r.hp = Math.min(r.maxHp, r.hp + h); return `체력 ${h} 회복.`; } },
      { t: '몸을 씻는다 (저주 1장 제거)', need: r => r.deck.some(k => D.CARDS[k.id].type === 'curse'), f: r => { const i = r.deck.findIndex(k => D.CARDS[k.id].type === 'curse'); const n = D.CARDS[r.deck[i].id].name; r.deck.splice(i, 1); return `저주 '${n}'이(가) 씻겨 나갔습니다.`; } }],
  },
  {
    id: 'gambler', t: '도박꾼 해골', i: 'fa-dice', d: '해골이 주사위를 굴리며 웃습니다. "한 판 어때?"', o: [
      { t: '금화 50을 건다 (50%: 2배)', need: r => r.gold >= 50, f: r => { r.gold -= 50; if (E.rng() < 0.5) { r.gold += 100; return '이겼습니다! 금화 +100.'; } return '졌습니다. 해골이 깔깔 웃습니다.'; } },
      { t: '거절한다', f: () => '해골이 아쉬운 듯 주사위를 집어넣습니다.' }],
  },
  {
    id: 'slab', t: '고대 석판', i: 'fa-scroll', d: '알 수 없는 문자가 새겨진 석판. 손을 대면 무언가 바뀔 것 같습니다.', o: [
      { t: '카드 1장을 변환한다', f: r => ({ pick: 'transform' }) },
      { t: '석판을 연구한다 (카드 1장 강화)', f: r => ({ pick: 'upgrade' }) }],
  },
  {
    id: 'child', t: '길 잃은 작은 불빛', i: 'fa-child', d: '작은 불빛 정령이 길을 잃고 떨고 있습니다.', o: [
      { t: '금화 40을 나눠 준다 (보답을 받을지도)', need: r => r.gold >= 40, f: r => { r.gold -= 40; if (E.rng() < 0.65) return E.giveRelic(r); r.hp = Math.min(r.maxHp, r.hp + 10); return '정령이 고마워하며 상처를 어루만져 줍니다. 체력 +10.'; } },
      { t: '등불을 나눠 준다 (최대 체력 +3)', f: r => { r.maxHp += 3; r.hp += 3; return '마음이 따뜻해집니다. 최대 체력 +3.'; } }],
  },
  {
    id: 'forge', t: '꺼진 대장간', i: 'fa-hammer', d: '오래된 모루와 아직 따뜻한 화로가 남아 있습니다.', o: [
      { t: '카드 1장 강화', f: r => ({ pick: 'upgrade' }) },
      { t: '쓸 만한 것을 뒤진다 (금화 30~70)', f: r => { const g = 30 + Math.floor(E.rng() * 41); r.gold += g; return `금화 ${g}을 찾았습니다.`; } }],
  },
  {
    id: 'star', t: '별빛 우물', i: 'fa-star', d: '심연 깊은 곳, 별빛이 고인 우물입니다.', act: 3, o: [
      { t: '빛을 들이킨다 (최대 체력 +10)', f: r => { r.maxHp += 10; r.hp += 10; return '별빛이 몸을 감쌉니다. 최대 체력 +10.'; } },
      { t: '소원을 빈다 (무작위 유물, 저주 \'공포\')', f: r => { E.addToDeck(r, 'x_dread'); return E.giveRelic(r); } }],
  },
];
D._h = { C, R, EN, V2, dmg, blk, ap, me, drw, en, fn, addc, cyc, pick };
if (typeof module !== 'undefined') module.exports = D;
