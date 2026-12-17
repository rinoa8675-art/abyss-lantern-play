'use strict';
/* 유물 확장: 공용(일반·고급·희귀·보스) + 직업 전용(cls) + 물약 추가. 모두 오리지널. */
(function () {
  const { R } = D._h;
  const add = (id, name, rar, i, d, h) => { if (D.RELICS[id]) throw new Error('유물 id 중복: ' + id); R(id, name, rar, i, d, h); };
  const cl = (cls, id, name, rar, i, d, h) => add(id, name, rar, i, d, Object.assign({ cls }, h || {}));
  // 짧은 도우미 (훅이 불릴 때만 E를 씁니다)
  const P = () => E.P();
  const foes = () => E.alive();
  const rnd = () => E.rand(E.alive());
  const hitAll = v => { for (const e of foes()) E.deal(P(), e, v, false); };
  const hitRnd = v => { const e = rnd(); if (e) E.deal(P(), e, v, false); };
  const toAll = (s, v) => { for (const e of foes()) E.apply(e, s, v); };
  const me = (s, v) => E.apply(P(), s, v);
  const cnt = (k, n) => { const c = E.c; c[k] = (c[k] || 0) + (n || 1); return c[k]; };            // 전투 안 누적
  const runCnt = (k, n) => { const r = E.run.rs; r[k] = (r[k] || 0) + (n || 1); return r[k]; };   // 런 전체 누적
  const once = k => { if (E.c[k]) return false; E.c[k] = 1; return true; };                      // 전투당 한 번
  const turnOnce = k => { if (E.c[k] === E.c.turn) return false; E.c[k] = E.c.turn; return true; }; // 턴당 한 번
  const half = () => P().hp * 2 <= P().maxHp;
  const big = () => E.c && (E.c.kind === 'elite' || E.c.kind === 'boss');
  const costOf = x => (x.k && x.k.tmp0) ? 0 : E.val(x.def.cost, x.k && x.k.up);
  const isAtk = x => x.def.type === 'atk', isSkl = x => x.def.type === 'skl';
  // 체력을 실제로 잃은 양: 'hit' 이벤트를 한 번만 구독해 기록 (방어도로 막은 공격은 0)
  const watch = () => { if (E._rmLoss) return; E._rmLoss = 1; E.on((t, d) => { if (t === 'hit' && d.ent && d.ent.isP && d.v > 0 && E.c) E.c._loss = d.v; }); };
  const lost = () => { const l = E.c._loss || 0; E.c._loss = 0; return l; };
  // 체력을 잃을 때 반응하는 유물: hurt + combatStart(구독)
  const onLoss = (f, extra) => Object.assign({}, extra || {}, {
    combatStart: () => { watch(); E.c._loss = 0; if (extra && extra.combatStart) extra.combatStart(); },
    hurt: () => { const l = E.c._loss || 0; if (l > 0) { E.c._loss = 0; f(l); } },
  });

  /* ───────── 공용 · 일반 (46) ───────── */
  add('r_flint', '부싯돌', 'common', 'fa-fire', '전투 시작 시 무작위 적에게 화상 4.', { combatStart: () => { const e = rnd(); if (e) E.apply(e, 'burn', 4); } });
  add('r_helmet', '낡은 투구', 'common', 'fa-helmet-safety', '각 전투 첫 턴 종료 시 방어도 8.', { turnEnd: () => { if (E.c.turn === 1) E.block(P(), 8); } });
  add('r_bandage', '붕대 묶음', 'common', 'fa-bandage', '전투가 끝나면 체력 3 회복.', { combatEnd: () => E.heal(P(), 3) });
  add('r_whistle', '사냥 호루라기', 'common', 'fa-bullhorn', '전투 시작 시 모든 적에게 약화 1.', { combatStart: () => toAll('weak', 1) });
  add('r_caltrop', '마름쇠', 'common', 'fa-burst', '턴 종료 시 무작위 적에게 피해 2.', { turnEnd: () => hitRnd(2) });
  add('r_mapcase', '가죽 지도통', 'common', 'fa-map', '획득 시 금화 50, 최대 체력 4 증가.', { pickup: run => { run.gold += 50; run.maxHp += 4; run.hp += 4; } });
  add('r_apple', '은빛 사과', 'common', 'fa-apple-whole', '획득 시 최대 체력 5 증가, 체력 15 회복.', { pickup: run => { run.maxHp += 5; run.hp = Math.min(run.maxHp, run.hp + 20); } });
  add('r_spur', '박차', 'common', 'fa-shoe-prints', '전투에서 처음 낸 공격 카드 뒤에 무작위 적에게 피해 5.', { cardPlayed: x => { if (isAtk(x) && once('_spur')) hitRnd(5); } });
  add('r_salt', '소금 주머니', 'common', 'fa-cubes-stacked', '매 턴 처음 낸 스킬 카드 뒤에 방어도 3.', { cardPlayed: x => { if (isSkl(x) && turnOnce('_salt')) E.block(P(), 3); } });
  add('r_tinder', '불쏘시개', 'common', 'fa-fire-flame-curved', '화상 상태인 적을 공격하면 화상 1 추가.', { attackHit: t => { if (t && !t.dead && t.st.burn) E.apply(t, 'burn', 1); } });
  add('r_lure', '반짝이 미끼', 'common', 'fa-fish', '전투 시작 시 무작위 적에게 취약 2.', { combatStart: () => { const e = rnd(); if (e) E.apply(e, 'vuln', 2); } });
  add('r_padding', '솜 누비옷', 'common', 'fa-shirt', '전투 시작 시 갑주 2.', { combatStart: () => me('plate', 2) });
  add('r_wallet', '닳은 지갑', 'common', 'fa-wallet', '전투가 끝나면 금화 7.', { combatEnd: () => E.gainGold(7) });
  add('r_flask2', '보온 물통', 'common', 'fa-bottle-water', '체력이 절반 이하면 턴 시작 시 방어도 5.', { turnStart: () => { if (half()) E.block(P(), 5); } });
  add('r_chalk', '분필 토막', 'common', 'fa-pencil', '각 전투 둘째 턴 시작 시 카드 2장 뽑기.', { turnStart: () => { if (E.c.turn === 2) E.draw(2); } });
  add('r_horseshoe', '녹슨 편자', 'common', 'fa-horse', '정예·보스 전투 시작 시 힘 1, 방어도 6.', { combatStart: () => { if (big()) { me('str', 1); E.block(P(), 6); } } });
  add('r_coal', '숯 덩이', 'common', 'fa-cube', '각 전투 셋째 턴에 에너지 1 추가.', { turnStart: () => { if (E.c.turn === 3) E.gainEnergy(1); } });
  add('r_rope', '꼬인 밧줄', 'common', 'fa-link', '전투 시작 시 방어도 5, 수호 1.', { combatStart: () => { E.block(P(), 5); me('keepBlock', 1); } });
  add('r_sharkfang', '상어 이빨', 'common', 'fa-teeth', '공격 카드를 10장 낼 때마다 힘 1(이번 전투).', { cardPlayed: x => { if (isAtk(x) && runCnt('sharkfang') % 10 === 0) me('str', 1); } });
  add('r_ladle', '구리 국자', 'common', 'fa-spoon', '획득 시 최대 체력 4 증가. 전투가 끝나면 체력 2 회복.', { pickup: run => { run.maxHp += 4; run.hp += 4; }, combatEnd: () => E.heal(P(), 2) });
  add('r_crowfeather', '까마귀 깃', 'common', 'fa-crow', '매 4턴마다 카드 2장 더 뽑기.', { turnStart: () => { if (E.c.turn % 4 === 0) E.draw(2); } });
  add('r_kite', '종이 연', 'common', 'fa-wind', '매 4턴마다 장막 1.', { turnStart: () => { if (E.c.turn % 4 === 0) me('veil', 1); } });
  add('r_seed', '움트는 씨앗', 'common', 'fa-seedling', '전투 시작 시 재생 1.', { combatStart: () => me('regen', 1) });
  add('r_dice', '행운 주사위', 'common', 'fa-dice', '전투 시작 시 힘 1, 민첩 1, 방어도 8 중 하나를 무작위로 얻습니다.', { combatStart: () => { const x = E.ri(0, 2); if (x === 0) me('str', 1); else if (x === 1) me('dex', 1); else E.block(P(), 8); } });
  add('r_bead', '유리구슬', 'common', 'fa-circle-dot', '비용 0 카드를 낼 때마다 방어도 2.', { cardPlayed: x => { if (costOf(x) === 0) E.block(P(), 2); } });
  add('r_glove', '가죽 장갑', 'common', 'fa-hand', '비용 2 이상인 공격 카드를 낼 때마다 방어도 4.', { cardPlayed: x => { if (isAtk(x) && costOf(x) >= 2) E.block(P(), 4); } });
  add('r_buckler', '손방패', 'common', 'fa-shield-halved', '한 턴에 스킬 카드를 3장 낼 때마다 무작위 적에게 피해 5.', { cardPlayed: x => { if (isSkl(x) && E.c.sklThisTurn % 3 === 0) hitRnd(5); } });
  add('r_vinegar', '식초 병', 'common', 'fa-wine-bottle', '적이 쓰러질 때마다 방어도 5.', { enemyDied: () => E.block(P(), 5) });
  add('r_batwing', '박쥐 날개', 'common', 'fa-feather', '적이 쓰러질 때마다 카드 1장 뽑기.', { enemyDied: () => { if (E.alive().length) E.draw(1); } });
  add('r_pot', '흙 화분', 'common', 'fa-plant-wilt', '획득 시 무작위 카드 1장 강화, 최대 체력 3 증가.', { pickup: run => { E.upgradeRandom(run, null, 1); run.maxHp += 3; run.hp += 3; } });
  add('r_ticket', '낡은 승차권', 'common', 'fa-ticket', '획득 시 금화 40과 무작위 물약 1개.', { pickup: run => { run.gold += 40; E.givePotion(run); } });
  add('r_sling', '돌팔매', 'common', 'fa-mountain', '각 전투 첫 턴 시작 시 모든 적에게 피해 4.', { turnStart: () => { if (E.c.turn === 1) hitAll(4); } });
  add('r_mitten', '털장갑', 'common', 'fa-mitten', '첫 두 턴 동안 턴 종료 시 방어도 4.', { turnEnd: () => { if (E.c.turn <= 2) E.block(P(), 4); } });
  add('r_ink', '먹물 주머니', 'common', 'fa-fill-drip', '전투 시작 시 무작위 적에게 약화 2.', { combatStart: () => { const e = rnd(); if (e) E.apply(e, 'weak', 2); } });
  add('r_drum', '가죽 북', 'common', 'fa-drum', '각 전투 셋째 턴 시작 시 힘 1.', { turnStart: () => { if (E.c.turn === 3) me('str', 1); } });
  add('r_flute', '갈대 피리', 'common', 'fa-music', '매 3턴마다 모든 적에게 약화 1.', { turnStart: () => { if (E.c.turn % 3 === 0) toAll('weak', 1); } });
  add('r_firefly', '반딧불 병', 'common', 'fa-jar', '턴 시작 시 체력이 최대의 30% 이하면 체력 3 회복.', { turnStart: () => { if (P().hp * 10 <= P().maxHp * 3) E.heal(P(), 3); } });
  add('r_millstone', '맷돌', 'common', 'fa-circle-notch', '획득 시 무작위 공격 카드와 스킬 카드 1장씩 강화.', { pickup: run => { E.upgradeRandom(run, 'atk', 1); E.upgradeRandom(run, 'skl', 1); } });
  add('r_nail', '녹슨 대못', 'common', 'fa-thumbtack', '공격 뒤 대상에게 방어도가 남아 있으면 피해 3.', { attackHit: t => { if (t && !t.dead && t.block > 0) E.deal(P(), t, 3, false); } });
  add('r_bucket', '물 양동이', 'common', 'fa-bucket', '전투 시작 시 방어도 5, 체력 2 회복.', { combatStart: () => { E.block(P(), 5); E.heal(P(), 2); } });
  add('r_pinwheel', '바람개비', 'common', 'fa-arrows-spin', '카드를 12장 낼 때마다 에너지 1.', { cardPlayed: () => { if (runCnt('pinwheel') % 12 === 0) E.gainEnergy(1); } });
  add('r_luckycharm', '행운 부적', 'common', 'fa-star-half-stroke', '전투가 끝나면 25% 확률로 물약 1개.', { combatEnd: () => { if (E.rng() < 0.25) E.givePotion(E.run); } });
  add('r_tinsoldier', '양철 병정', 'common', 'fa-chess-pawn', '전투 시작 시 방어도 3, 가시 1.', { combatStart: () => { E.block(P(), 3); me('thorns', 1); } });
  add('r_quiver', '화살통', 'common', 'fa-bullseye', '공격 카드를 4장 낼 때마다 무작위 적에게 피해 6.', { cardPlayed: x => { if (isAtk(x) && runCnt('quiver') % 4 === 0) hitRnd(6); } });
  add('r_pebble', '강가 조약돌', 'common', 'fa-circle', '턴 종료 시 방어도가 5 이하면 방어도 3.', { turnEnd: () => { if (P().block <= 5) E.block(P(), 3); } });

  /* ───────── 공용 · 고급 (40) ───────── */
  add('r_furnace', '작은 용광로', 'uncommon', 'fa-fire-burner', '턴 종료 시 모든 적에게 화상 1.', { turnEnd: () => toAll('burn', 1) });
  add('r_razor', '면도날', 'uncommon', 'fa-scissors', '공격으로 적을 4번 맞힐 때마다 그 적에게 출혈 3.', { attackHit: t => { if (t && !t.dead && cnt('_razor') % 4 === 0) E.apply(t, 'bleed', 3); } });
  add('r_magnet', '말굽 자석', 'uncommon', 'fa-magnet', '매 3턴마다 버린 카드 중 무작위 1장을 손으로.', { turnStart: () => { const c = E.c; if (c.turn % 3 === 0 && c.discard.length && c.hand.length < 10) { const j = Math.floor(E.rng() * c.discard.length); c.hand.push(c.discard.splice(j, 1)[0]); } } });
  add('r_metronome', '메트로놈', 'uncommon', 'fa-stopwatch', '한 턴에 다섯 번째 카드를 낼 때 에너지 1.', { cardPlayed: () => { if (E.c.playedThisTurn === 5) E.gainEnergy(1); } });
  add('r_bellows', '풀무', 'uncommon', 'fa-fan', '화상 상태인 적이 쓰러지면 모든 적에게 화상 3.', { enemyDied: e => { if (e && e.st && e.st.burn) toAll('burn', 3); } });
  add('r_net', '사냥 그물', 'uncommon', 'fa-table-cells', '전투 시작 시 모든 적에게 약화 1, 취약 1.', { combatStart: () => { toAll('weak', 1); toAll('vuln', 1); } });
  add('r_hedge', '산울타리 가지', 'uncommon', 'fa-tree', '턴 종료 시 방어도가 12 이상이면 가시 1.', { turnEnd: () => { if (P().block >= 12) me('thorns', 1); } });
  add('r_brooch', '톱니 브로치', 'uncommon', 'fa-gear', '전투 시작 시 포탑 1. (포탑은 턴 종료 시 무작위 적을 쏩니다)', { combatStart: () => me('tur', 1) });
  add('r_frostgem', '서리 보석', 'uncommon', 'fa-snowflake', '공격으로 적을 맞힐 때마다 냉기 1.', { attackHit: t => { if (t && !t.dead) E.apply(t, 'chill', 1); } });
  add('r_sundial', '해시계', 'uncommon', 'fa-sun', '매 4턴마다 에너지 1, 카드 1장 뽑기.', { turnStart: () => { if (E.c.turn % 4 === 0) { E.gainEnergy(1); E.draw(1); } } });
  add('r_eel', '전기뱀장어 비늘', 'uncommon', 'fa-bolt-lightning', '매 턴 처음 낸 공격 카드 뒤에 무작위 적에게 피해 3.', { cardPlayed: x => { if (isAtk(x) && turnOnce('_eel')) hitRnd(3); } });
  add('r_leech', '거머리 병', 'uncommon', 'fa-vial', '적이 쓰러질 때마다 최대 체력 1 증가.', { enemyDied: () => { E.run.maxHp += 1; E.heal(P(), 1); } });
  add('r_scarf', '붉은 목도리', 'uncommon', 'fa-scroll', '체력이 절반 이하면 턴 시작 시 힘 1(전투당 최대 3).', { turnStart: () => { if (half() && cnt('_scarf') <= 3) me('str', 1); } });
  add('r_scab', '딱지 연고', 'uncommon', 'fa-hand-holding-droplet', '체력을 잃을 때마다 방어도 3.', onLoss(() => E.block(P(), 3)));
  add('r_spikeshell', '가시 등껍질', 'uncommon', 'fa-shield-virus', '체력을 잃을 때마다 무작위 적에게 피해 4.', onLoss(() => hitRnd(4)));
  add('r_prism', '작은 프리즘', 'uncommon', 'fa-gem', '전투 시작 시 메아리 1(다음 공격 카드가 두 번 발동).', { combatStart: () => me('echo', 1) });
  add('r_toolkit', '수리 공구함', 'uncommon', 'fa-toolbox', '획득 시 무작위 카드 3장 강화.', { pickup: run => E.upgradeRandom(run, null, 3) });
  add('r_cauldron', '작은 솥', 'uncommon', 'fa-mortar-pestle', '획득 시 물약 2개.', { pickup: run => { E.givePotion(run); E.givePotion(run); } });
  add('r_venom', '독샘 주머니', 'uncommon', 'fa-droplet', '출혈 상태인 적을 공격하면 출혈 1 추가.', { attackHit: t => { if (t && !t.dead && t.st.bleed) E.apply(t, 'bleed', 1); } });
  add('r_shackle', '무쇠 족쇄', 'uncommon', 'fa-link-slash', '전투 시작 시 체력이 가장 높은 적에게 취약 2, 약화 1.', { combatStart: () => { const a = foes(); if (!a.length) return; const e = a.reduce((m, o) => o.hp > m.hp ? o : m, a[0]); E.apply(e, 'vuln', 2); E.apply(e, 'weak', 1); } });
  add('r_evenglass', '거꾸로 모래시계', 'uncommon', 'fa-hourglass-start', '짝수 번째 턴마다 카드 1장 더 뽑기.', { turnStart: () => { if (E.c.turn % 2 === 0) E.draw(1); } });
  add('r_bittertea', '쓴 차 한 잔', 'uncommon', 'fa-mug-saucer', '턴 종료 시 남은 에너지 1마다 방어도 3.', { turnEnd: () => { const n = Math.max(0, E.c.energy || 0); if (n) E.block(P(), 3 * n); } });
  add('r_banner', '찢긴 깃발', 'uncommon', 'fa-flag', '정예·보스 전투 시작 시 힘 2.', { combatStart: () => { if (big()) me('str', 2); } });
  add('r_lockbox', '자물쇠 상자', 'uncommon', 'fa-lock', '전투가 끝나면 금화 10. 정예·보스면 30.', { combatEnd: () => E.gainGold(big() ? 30 : 10) });
  add('r_bonepipe', '뼈 피리', 'uncommon', 'fa-bone', '적이 쓰러질 때마다 무작위 적에게 피해 6.', { enemyDied: () => hitRnd(6) });
  add('r_counterweight', '평형추', 'uncommon', 'fa-scale-balanced', '턴 시작 시 손패가 5장 이하면 카드 1장 더 뽑기.', { turnStart: () => { if (E.c.hand.length <= 5) E.draw(1); } });
  add('r_windchime', '풍경', 'uncommon', 'fa-bell', '한 턴에 여섯 번째 카드를 낼 때 모든 적에게 피해 7.', { cardPlayed: () => { if (E.c.playedThisTurn === 6) hitAll(7); } });
  add('r_overcoat', '두꺼운 외투', 'uncommon', 'fa-vest', '턴 종료 시 방어도 2. 체력이 절반 이하면 대신 6.', { turnEnd: () => E.block(P(), half() ? 6 : 2) });
  add('r_vise', '바이스', 'uncommon', 'fa-compress', '셋째 턴부터 턴 종료 시 방어도 4.', { turnEnd: () => { if (E.c.turn >= 3) E.block(P(), 4); } });
  add('r_spyglass', '망원경', 'uncommon', 'fa-binoculars', '각 전투 첫 턴에 카드 3장 더 뽑고 무작위 1장 버리기.', { turnStart: () => { if (E.c.turn === 1) { E.draw(3); E.discardRandom(1); } } });
  add('r_catpaw', '고양이 발', 'uncommon', 'fa-paw', '체력을 3번 잃을 때마다 장막 1.', onLoss(() => { if (cnt('_paw') % 3 === 0) me('veil', 1); }));
  add('r_starchart', '별자리 판', 'uncommon', 'fa-compass-drafting', '매 3턴마다 손에 있는 무작위 카드 1장의 비용이 이번 턴 0.', { turnStart: () => { if (E.c.turn % 3 === 0) { const h = E.c.hand.filter(k => E.cost(k) > 0); const k = E.rand(h); if (k) k.tmp0 = 1; } } });
  add('r_crow', '밤까마귀', 'uncommon', 'fa-kiwi-bird', '적이 쓰러지면 에너지 1(턴당 한 번).', { enemyDied: () => { if (E.alive().length && turnOnce('_crow')) E.gainEnergy(1); } });
  add('r_meteorite', '운석 조각', 'uncommon', 'fa-meteor', '전투 시작 시 모든 적에게 피해 6.', { combatStart: () => hitAll(6) });
  add('r_brazier', '청동 화로', 'uncommon', 'fa-fire-flame-simple', '턴 시작 시 화상 상태인 적 하나마다 방어도 2.', { turnStart: () => { const n = foes().filter(e => e.st.burn).length; if (n) E.block(P(), 2 * n); } });
  add('r_poultice', '약초 찜질', 'uncommon', 'fa-leaf', '턴 종료 시 내 약화·취약·허약 중 하나를 없앱니다.', { turnEnd: () => { const p = P(); for (const s of ['vuln', 'weak', 'frail']) if (p.st[s]) { delete p.st[s]; E.emit('status', { ent: p, s, v: 0 }); break; } } });
  add('r_snowglobe', '스노우볼', 'uncommon', 'fa-snowman', '적이 빙결될 때마다 카드 2장 뽑기.', { frozen: () => E.draw(2) });
  add('r_pocketwatch', '회중시계', 'uncommon', 'fa-clock', '각 전투 첫 턴에 손에 있는 무작위 카드 1장의 비용이 0.', { turnStart: () => { if (E.c.turn === 1) { const k = E.rand(E.c.hand.filter(k => E.cost(k) > 0)); if (k) k.tmp0 = 1; } } });
  add('r_hornet', '말벌 침', 'uncommon', 'fa-mosquito', '공격 카드를 낼 때마다 무작위 적에게 피해 1.', { cardPlayed: x => { if (isAtk(x)) hitRnd(1); } });
  add('r_grindstone', '숫돌 바퀴', 'uncommon', 'fa-compact-disc', '획득 시 무작위 공격 카드 3장 강화.', { pickup: run => E.upgradeRandom(run, 'atk', 3) });

  /* ───────── 공용 · 희귀 (26) ───────── */
  add('r_wyrmscale', '용비늘', 'rare', 'fa-dragon', '전투 시작 시 갑주 4.', { combatStart: () => me('plate', 4) });
  add('r_twinblade', '쌍날 단검', 'rare', 'fa-hand-scissors', '매 3턴마다 메아리 1(다음 공격 카드가 두 번 발동).', { turnStart: () => { if (E.c.turn % 3 === 0) me('echo', 1); } });
  add('r_starmap', '별의 지도', 'rare', 'fa-map-location-dot', '매 턴 처음 낸 카드가 공격 카드면 방어도 5, 스킬 카드면 무작위 적에게 피해 5.', { cardPlayed: x => { if (!turnOnce('_starmap')) return; if (isAtk(x)) E.block(P(), 5); else if (isSkl(x)) hitRnd(5); } });
  add('r_emberheart', '불씨 심장', 'rare', 'fa-heart-circle-bolt', '적이 쓰러지면 그 적의 화상만큼 다른 모든 적에게 화상.', { enemyDied: e => { const b = e && e.st && e.st.burn; if (b) toAll('burn', b); } });
  add('r_glacier', '빙하 조각', 'rare', 'fa-icicles', '턴 시작 시 모든 적에게 냉기 2.', { turnStart: () => toAll('chill', 2) });
  add('r_clockcore', '시계 심장', 'rare', 'fa-gears', '한 턴에 네 번째 카드를 낼 때 에너지 1, 카드 1장 뽑기.', { cardPlayed: () => { if (E.c.playedThisTurn === 4) { E.gainEnergy(1); E.draw(1); } } });
  add('r_redcup', '붉은 잔', 'rare', 'fa-wine-glass', '체력을 잃을 때마다 힘 1(전투당 최대 3).', onLoss(() => { if (cnt('_redcup') <= 3) me('str', 1); }));
  add('r_vortex', '소용돌이 구슬', 'rare', 'fa-hurricane', '한 턴에 카드를 6장 이상 내면 다음 턴 에너지 1 추가.', { turnEnd: () => { E.c._vortex = E.c.playedThisTurn >= 6 ? 1 : 0; }, turnStart: () => { if (E.c._vortex) { E.c._vortex = 0; E.gainEnergy(1); } } });
  add('r_bombpouch', '폭약 주머니', 'rare', 'fa-bomb', '매 3턴마다 모든 적에게 피해 10.', { turnStart: () => { if (E.c.turn % 3 === 0) hitAll(10); } });
  add('r_mirrorblade', '거울 칼', 'rare', 'fa-clone', '공격 카드를 5장 낼 때마다 메아리 1.', { cardPlayed: x => { if (isAtk(x) && runCnt('mirrorblade') % 5 === 0) me('echo', 1); } });
  add('r_dragonegg', '용의 알', 'rare', 'fa-egg', '획득 시 무작위 카드 4장 강화.', { pickup: run => E.upgradeRandom(run, null, 4) });
  add('r_wolfpelt', '늑대 가죽', 'rare', 'fa-paw', '전투 시작 시 힘 1, 민첩 1.', { combatStart: () => { me('str', 1); me('dex', 1); } });
  add('r_tidecharm', '조수 조개', 'rare', 'fa-water', '턴 종료 시 내 방어도 4마다 무작위 적에게 피해 1.', { turnEnd: () => { const n = Math.floor(P().block / 4); if (n) hitRnd(n); } });
  add('r_carvedstone', '새김 돌', 'rare', 'fa-gem', '스킬 카드를 4장 낼 때마다 에너지 1.', { cardPlayed: x => { if (isSkl(x) && runCnt('carvedstone') % 4 === 0) E.gainEnergy(1); } });
  add('r_ashfeather', '재의 깃털', 'rare', 'fa-feather-pointed', '보스 전투 시작 시 체력 15 회복, 힘 2.', { combatStart: () => { if (E.c.kind === 'boss') { E.heal(P(), 15); me('str', 2); } } });
  add('r_titanbelt', '거인의 허리띠', 'rare', 'fa-ring', '획득 시 최대 체력 12 증가. 전투 시작 시 방어도 6.', { pickup: run => { run.maxHp += 12; run.hp += 12; }, combatStart: () => E.block(P(), 6) });
  add('r_thunderjar', '천둥 항아리', 'rare', 'fa-cloud-bolt', '턴 시작 시 무작위 적에게 피해 5.', { turnStart: () => hitRnd(5) });
  add('r_blackpearl', '흑진주', 'rare', 'fa-circle', '비용 0 카드를 낼 때마다 무작위 적에게 피해 3.', { cardPlayed: x => { if (costOf(x) === 0) hitRnd(3); } });
  add('r_honeycomb', '꿀벌집', 'rare', 'fa-cookie', '전투가 끝나면 최대 체력 1 증가, 체력 5 회복.', { combatEnd: () => { E.run.maxHp += 1; E.heal(P(), 5); } });
  add('r_shadowcloak', '그림자 망토', 'rare', 'fa-user-ninja', '각 전투 첫 두 턴 동안 장막 1.', { turnStart: () => { if (E.c.turn <= 2) me('veil', 1); } });
  add('r_gravity', '중력석', 'rare', 'fa-weight-hanging', '전투 시작 시 모든 적의 힘 1 감소.', { combatStart: () => toAll('str', -1) });
  add('r_hornplenty', '풍요의 뿔', 'rare', 'fa-bullhorn', '전투가 끝나면 금화 15, 체력 3 회복.', { combatEnd: () => { E.gainGold(15); E.heal(P(), 3); } });
  add('r_newmoon', '그믐 조각', 'rare', 'fa-cloud-moon', '한 턴에 스킬 카드를 3장 이상 내면 턴 종료 시 힘 1(전투당 최대 4).', { turnEnd: () => { if ((E.c.sklThisTurn || 0) >= 3 && cnt('_newmoon') <= 4) me('str', 1); } });
  add('r_tentacle', '심해 촉수', 'rare', 'fa-worm', '매 턴 처음 공격으로 맞힌 적에게 약화 1.', { attackHit: t => { if (t && !t.dead && turnOnce('_tentacle')) E.apply(t, 'weak', 1); } });
  add('r_threadtime', '시간의 실타래', 'rare', 'fa-infinity', '일곱 번째 턴부터 매 턴 에너지 1 추가.', { turnStart: () => { if (E.c.turn >= 7) E.gainEnergy(1); } });
  add('r_wellmirror', '우물 거울', 'rare', 'fa-circle-half-stroke', '전투 시작 시 체력이 가득하면 힘 2, 아니면 체력 6 회복.', { combatStart: () => { if (P().hp >= P().maxHp) me('str', 2); else E.heal(P(), 6); } });

  /* ───────── 공용 · 보스 (12) ───────── */
  add('r_bk_engine', '검은 엔진', 'boss', 'fa-gears', '턴마다 에너지 +1. 턴 시작 시 체력 1을 잃습니다.', { energy: 1, turnStart: () => { if (P().hp > 1) E.loseHP(P(), 1, null, 'lose'); } });
  add('r_bk_lamp', '꺼진 등', 'boss', 'fa-lightbulb', '턴마다 에너지 +1. 전투 시작 시 모든 적이 힘 1을 얻습니다.', { energy: 1, combatStart: () => toAll('str', 1) });
  add('r_bk_chain', '무거운 사슬', 'boss', 'fa-link', '턴마다 에너지 +1. 매 턴 카드를 1장 덜 뽑습니다.', { energy: 1, drawBonus: -1 });
  add('r_bk_coin', '쪼개진 금화', 'boss', 'fa-coins', '턴마다 에너지 +1. 획득 시 금화를 모두 잃습니다.', { energy: 1, pickup: run => { run.gold = 0; } });
  add('r_bk_hive', '군단의 핵', 'boss', 'fa-cubes', '매 턴 카드 2장 더 뽑기. 전투 시작 시 상처 2장이 뽑을 카드에 섞입니다.', { drawBonus: 2, combatStart: () => E.addCard('x_wound', 'draw', 2) });
  add('r_bk_crown', '서리 덮인 관', 'boss', 'fa-crown', '턴마다 에너지 +1. 전투 시작 시 약화 2를 받습니다.', { energy: 1, combatStart: () => { const p = P(); p.st.weak = (p.st.weak || 0) + 2; E.emit('status', { ent: p, s: 'weak', v: 2 }); } });
  add('r_bk_heartstone', '심장석', 'boss', 'fa-heart-pulse', '획득 시 최대 체력 15 증가. 턴 종료 시 방어도 4.', { pickup: run => { run.maxHp += 15; run.hp += 15; }, turnEnd: () => E.block(P(), 4) });
  add('r_bk_sands', '시간의 모래', 'boss', 'fa-hourglass', '매 턴 카드 1장 더 뽑기, 턴마다 에너지 +1. 전투 시작 시 공포 1장이 뽑을 카드에 섞입니다.', { energy: 1, drawBonus: 1, combatStart: () => E.addCard('x_dread', 'draw', 1) });
  add('r_bk_tome', '금지된 서', 'boss', 'fa-book-skull', '턴마다 에너지 +1. 획득 시 덱에 의심 1장 추가.', { energy: 1, pickup: run => E.addToDeck(run, 'x_doubt', 0) });
  add('r_bk_forge', '끝없는 대장간', 'boss', 'fa-hammer', '획득 시 무작위 카드 6장 강화, 최대 체력 10 증가.', { pickup: run => { E.upgradeRandom(run, null, 6); run.maxHp += 10; run.hp += 10; } });
  add('r_bk_maw', '굶주린 아가리', 'boss', 'fa-teeth-open', '전투 시작 시 힘 1. 적이 쓰러질 때마다 최대 체력 2 증가.', { combatStart: () => me('str', 1), enemyDied: () => { E.run.maxHp += 2; E.heal(P(), 2); } });
  add('r_bk_comet', '붉은 혜성', 'boss', 'fa-meteor', '턴 시작 시 모든 적에게 피해 3.', { turnStart: () => hitAll(3) });

  /* ───────── 직업 전용 ───────── */
  // 등불지기 (w): 화상·빛
  cl('w', 'r_w_wick', '굵은 심지', 'common', 'fa-fire-flame-simple', '전투 시작 시 빛 2.', { combatStart: () => me('rad', 2) });
  cl('w', 'r_w_cinder', '잿불 주머니', 'common', 'fa-fire', '각 전투 첫 턴 시작 시 모든 적에게 화상 2.', { turnStart: () => { if (E.c.turn === 1) toAll('burn', 2); } });
  cl('w', 'r_w_shade', '유리 등갓', 'common', 'fa-lightbulb', '턴 종료 시 빛이 있으면 방어도 3.', { turnEnd: () => { if (P().st.rad) E.block(P(), 3); } });
  cl('w', 'r_w_brand', '낙인 인두', 'uncommon', 'fa-temperature-high', '화상 상태인 적을 공격하면 피해 2 추가.', { attackHit: t => { if (t && !t.dead && t.st.burn) E.deal(P(), t, 2, false); } });
  cl('w', 'r_w_reflector', '반사경', 'uncommon', 'fa-sun', '매 3턴마다 빛 3.', { turnStart: () => { if (E.c.turn % 3 === 0) me('rad', 3); } });
  cl('w', 'r_w_oilcask', '기름통', 'uncommon', 'fa-oil-can', '화상 상태인 적이 쓰러지면 에너지 1.', { enemyDied: e => { if (e && e.st && e.st.burn && E.alive().length) E.gainEnergy(1); } });
  cl('w', 'r_w_sunstone', '태양석', 'rare', 'fa-certificate', '턴 시작 시 빛 1, 모든 적에게 화상 1.', { turnStart: () => { me('rad', 1); toAll('burn', 1); } });
  cl('w', 'r_w_pyre', '꺼지지 않는 화톳불', 'boss', 'fa-fire-flame-curved', '턴마다 에너지 +1. 턴 종료 시 나에게 화상 1.', { energy: 1, turnEnd: () => { const p = P(); p.st.burn = (p.st.burn || 0) + 1; E.emit('status', { ent: p, s: 'burn', v: 1 }); } });
  // 그림자 사냥꾼 (s): 출혈·그림자 칼날·장막
  cl('s', 'r_s_whet', '그림자 숫돌', 'common', 'fa-wand-sparkles', '각 전투 둘째 턴 시작 시 그림자 칼날 2장을 손에.', { turnStart: () => { if (E.c.turn === 2) E.addCard('s_shard', 'hand', 2); } });
  cl('s', 'r_s_hook', '쇠갈고리', 'common', 'fa-anchor', '매 턴 처음 공격으로 맞힌 적에게 출혈 2.', { attackHit: t => { if (t && !t.dead && turnOnce('_shook')) E.apply(t, 'bleed', 2); } });
  cl('s', 'r_s_smoke', '연막탄', 'common', 'fa-smog', '전투 시작 시 장막 1.', { combatStart: () => me('veil', 1) });
  cl('s', 'r_s_garrote', '가는 철사', 'uncommon', 'fa-route', '출혈 상태인 적이 쓰러지면 카드 2장 뽑기.', { enemyDied: e => { if (e && e.st && e.st.bleed && E.alive().length) E.draw(2); } });
  cl('s', 'r_s_coin', '그림자 동전', 'uncommon', 'fa-coins', '한 턴에 비용 0 카드를 3장 낼 때마다 에너지 1.', { cardPlayed: x => { if (costOf(x) === 0) { if (E.c._s0t !== E.c.turn) { E.c._s0t = E.c.turn; E.c._s0 = 0; } if (++E.c._s0 % 3 === 0) E.gainEnergy(1); } } });
  cl('s', 'r_s_crescent', '초승달 칼', 'uncommon', 'fa-moon', '매 3턴마다 그림자 칼날 2장을 손에.', { turnStart: () => { if (E.c.turn % 3 === 0) E.addCard('s_shard', 'hand', 2); } });
  cl('s', 'r_s_nightmark', '밤의 표식', 'rare', 'fa-eye-slash', '턴 시작 시 출혈 상태인 적마다 출혈 2 추가.', { turnStart: () => { for (const e of foes()) if (e.st.bleed) E.apply(e, 'bleed', 2); } });
  cl('s', 'r_s_twinfang', '칠흑의 쌍검', 'boss', 'fa-mask', '턴마다 에너지 +1. 턴 시작 시 그림자 칼날 1장을 손에. 매 턴 카드를 1장 덜 뽑습니다.', { energy: 1, drawBonus: -1, turnStart: () => E.addCard('s_shard', 'hand', 1) });
  // 서리 술사 (f): 냉기·빙결·결정
  cl('f', 'r_f_icicle', '고드름', 'common', 'fa-icicles', '전투 시작 시 모든 적에게 냉기 3.', { combatStart: () => toAll('chill', 3) });
  cl('f', 'r_f_rimeglove', '서리 장갑', 'common', 'fa-mitten', '턴 종료 시 결정 1.', { turnEnd: () => me('cry', 1) });
  cl('f', 'r_f_snowcap', '눈송이 모자', 'common', 'fa-snowflake', '적이 빙결될 때마다 방어도 6.', { frozen: () => E.block(P(), 6) });
  cl('f', 'r_f_coldheart', '차가운 심장', 'uncommon', 'fa-heart', '적이 빙결될 때마다 에너지 1.', { frozen: () => E.gainEnergy(1) });
  cl('f', 'r_f_frostring', '서리 고리', 'uncommon', 'fa-ring', '턴 시작 시 무작위 적에게 냉기 3.', { turnStart: () => { const e = rnd(); if (e) E.apply(e, 'chill', 3); } });
  cl('f', 'r_f_hammer', '파쇄 망치', 'uncommon', 'fa-hammer', '빙결된 적을 공격하면 피해 5 추가.', { attackHit: t => { if (t && !t.dead && t.st.frozen) E.deal(P(), t, 5, false); } });
  cl('f', 'r_f_aurora', '극광 조각', 'rare', 'fa-wand-magic-sparkles', '적이 빙결될 때마다 다른 모든 적에게 냉기 3, 카드 1장 뽑기.', { frozen: t => { for (const e of foes()) if (e !== t && !e.st.frozen) E.apply(e, 'chill', 3); E.draw(1); } });
  cl('f', 'r_f_wintercrown', '겨울 왕관', 'boss', 'fa-crown', '턴마다 에너지 +1. 전투 시작 시 결정 3.', { energy: 1, combatStart: () => me('cry', 3) });
  // 태엽 기술자 (m): 포탑·태엽
  cl('m', 'r_m_oilcan', '정비 기름', 'common', 'fa-oil-can', '전투 시작 시 태엽 3.', { combatStart: () => me('gear', 3) });
  cl('m', 'r_m_bolt', '예비 볼트', 'common', 'fa-screwdriver-wrench', '각 전투 첫 턴 종료 시 포탑 강화 1.', { turnEnd: () => { if (E.c.turn === 1) me('tpow', 1); } });
  cl('m', 'r_m_tripod', '삼각대', 'common', 'fa-tower-broadcast', '포탑이 3번 쏠 때마다 방어도 3.', { turretFired: () => { if (cnt('_tripod') % 3 === 0) E.block(P(), 3); } });
  cl('m', 'r_m_capacitor', '축전기', 'uncommon', 'fa-car-battery', '포탑이 쏠 때마다 방어도 1.', { turretFired: () => E.block(P(), 1) });
  cl('m', 'r_m_blueprint', '설계도', 'uncommon', 'fa-compass-drafting', '매 3턴마다 포탑 1.', { turnStart: () => { if (E.c.turn % 3 === 0) me('tur', 1); } });
  cl('m', 'r_m_gearbox', '기어 상자', 'uncommon', 'fa-gear', '턴 종료 시 태엽이 5 이상이면 태엽 5를 써서 포탑 강화 1.', { turnEnd: () => { const p = P(); if ((p.st.gear || 0) >= 5) { p.st.gear -= 5; if (!p.st.gear) delete p.st.gear; me('tpow', 1); } } });
  cl('m', 'r_m_dynamo', '발전기', 'rare', 'fa-charging-station', '턴 시작 시 포탑 하나마다 방어도 2.', { turnStart: () => { const n = P().st.tur || 0; if (n) E.block(P(), 2 * n); } });
  cl('m', 'r_m_reactor', '소형 반응로', 'boss', 'fa-radiation', '턴마다 에너지 +1. 전투 시작 시 포탑 2. 매 턴 과열 1장을 손에.', { energy: 1, combatStart: () => me('tur', 2), turnStart: () => E.addCard('x_jam', 'hand', 1) });
  // 혈맹 술사 (b): 대가·영혼·파멸
  cl('b', 'r_b_ink', '피 잉크', 'common', 'fa-pen-nib', '전투 시작 시 영혼 2.', { combatStart: () => me('soul', 2) });
  cl('b', 'r_b_needle', '은 바늘', 'common', 'fa-syringe', '대가로 체력을 잃을 때마다 방어도 3.', { paidHP: () => E.block(P(), 3) });
  cl('b', 'r_b_doll', '저주 인형', 'common', 'fa-person-burst', '전투 시작 시 무작위 적에게 파멸 6.', { combatStart: () => { const e = rnd(); if (e) E.apply(e, 'doom', 6); } });
  cl('b', 'r_b_vein', '검은 혈관', 'uncommon', 'fa-dna', '매 턴 처음 대가로 체력을 잃으면 카드 1장 뽑기.', { paidHP: () => { if (turnOnce('_bvein')) E.draw(1); } });
  cl('b', 'r_b_knell', '종말의 종', 'uncommon', 'fa-bell', '턴 종료 시 파멸 상태인 적마다 파멸 2 추가.', { turnEnd: () => { for (const e of foes()) if (e.st.doom) E.apply(e, 'doom', 2); } });
  cl('b', 'r_b_urn', '영혼 단지', 'uncommon', 'fa-jar', '적이 쓰러질 때마다 영혼 2.', { enemyDied: () => { if (E.alive().length) me('soul', 2); } });
  cl('b', 'r_b_bloodmoon', '핏빛 달', 'rare', 'fa-moon', '대가로 체력을 5 잃을 때마다 힘 1.', { paidHP: l => { const a = cnt('_bmoon', l || 0); const got = E.c._bmoonG || 0; const want = Math.floor(a / 5); if (want > got) { E.c._bmoonG = want; me('str', want - got); } } });
  cl('b', 'r_b_seal', '계약 인장', 'boss', 'fa-stamp', '턴마다 에너지 +1. 턴 시작 시 대가로 체력 1을 잃습니다.', { energy: 1, turnStart: () => { if (P().hp > 1) E.payHP(1); } });

  /* ───────── 물약 추가 ───────── */
  Object.assign(D.POTIONS, {
    p_frost: { n: '서리 병', i: 'fa-snowflake', c: '#a8e6ff', d: '모든 적에게 냉기 6.', use: () => toAll('chill', 6) },
    p_freeze: { n: '얼음 결정 병', i: 'fa-icicles', c: '#7fd6ff', d: '적 하나를 즉시 빙결.', tgt: 1, use: t => { if (t && !t.dead && !t.st.frozen) E.apply(t, 'chill', E.freezeAt(t)); } },
    p_turret: { n: '휴대 포탑 상자', i: 'fa-box-open', c: '#ffcf7a', d: '포탑 1.', use: () => me('tur', 1) },
    p_gear: { n: '태엽 기름', i: 'fa-oil-can', c: '#e0b56b', d: '태엽 3, 방어도 8.', use: () => { me('gear', 3); E.block(P(), 8); } },
    p_soul: { n: '영혼 정수', i: 'fa-hand-holding-heart', c: '#ff8fb1', d: '체력 6 회복, 영혼 3.', use: () => { E.heal(P(), 6); me('soul', 3); } },
    p_doom: { n: '파멸의 잉크', i: 'fa-skull', c: '#b03a5b', d: '적 하나에게 파멸 15.', tgt: 1, use: t => E.apply(t, 'doom', 15) },
    p_light: { n: '햇빛 병', i: 'fa-sun', c: '#ffe27a', d: '빛 4, 방어도 6.', use: () => { me('rad', 4); E.block(P(), 6); } },
    p_blades: { n: '그림자 칼날 병', i: 'fa-wand-sparkles', c: '#a68bff', d: '그림자 칼날 3장을 손에.', use: () => E.addCard('s_shard', 'hand', 3) },
    p_moss: { n: '이끼 물약', i: 'fa-leaf', c: '#7fe08a', d: '재생 2(턴 종료마다 체력 2 회복, 이번 전투).', use: () => me('regen', 2) },
    p_thorns: { n: '가시 물약', i: 'fa-certificate', c: '#9ad46b', d: '가시 5.', use: () => me('thorns', 5) },
    p_echo: { n: '메아리 물약', i: 'fa-clone', c: '#d9a6ff', d: '메아리 1(다음 공격 카드가 두 번 발동).', use: () => me('echo', 1) },
    p_ward: { n: '결계 물약', i: 'fa-shield', c: '#8ee7ff', d: '결계 2.', use: () => me('ward', 2) },
    p_acid: { n: '부식 산', i: 'fa-flask-vial', c: '#c8ff7a', d: '모든 적에게 취약 2.', use: () => toAll('vuln', 2) },
    p_steel: { n: '강철 물약', i: 'fa-shield-halved', c: '#c9d3e0', d: '갑주 4(턴 종료마다 방어도 4, 이번 전투).', use: () => me('plate', 4) },
    p_lava: { n: '용암 병', i: 'fa-volcano', c: '#ff7a3c', d: '모든 적에게 화상 7.', use: () => toAll('burn', 7) },
    p_spring: { n: '맑은 샘물', i: 'fa-droplet', c: '#8de8ff', d: '내 약화·취약·허약을 없애고 체력 5 회복.', use: () => { const p = P(); for (const s of ['weak', 'vuln', 'frail']) delete p.st[s]; E.emit('status', { ent: p, s: 'weak', v: 0 }); E.heal(p, 5); } },
  });
})();
