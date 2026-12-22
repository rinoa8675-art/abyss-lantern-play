'use strict';
/* 심연의 등불 — 점검용 장면
   주소 끝에 #dbg-이름 을 붙여 열면 정해진 장면을 바로 띄웁니다 (예: #dbg-boss).
   이때 저장은 점검 전용 칸(js/store.js)에 따로 들어가 실제 진행·기록에 영향이 없고, 함께 보는 기록판에도 올리지 않습니다. */
(function () {
  const m = /^#dbg-([a-z]+)(?::([\w,]*))?$/.exec(location.hash); if (!m || !window.__startFight) return;
  const what = m[1], arg = m[2] || '';
  const run = cls => { E.newRun(D.CLASSES[cls] ? cls : 'w', 0, 20261221); return E.run; };
  const relics = (r, n) => { for (const id of Object.keys(D.RELICS).filter(id => D.RELICS[id].rar === 'common' && !D.RELICS[id].cls && !D.RELICS[id].pickup).slice(0, n)) if (!r.relics.includes(id)) r.relics.push(id); };
  const SC = {
    // 보스전: 내 상태가 두 줄이 될 만큼 많고, 보스에게 약화 효과가 여러 개 걸린 장면 (:many 보스 상태 두 줄, :two 손패 두 줄, :one 손패 4장, :plain 내 상태 한 줄. 쉼표로 여러 개)
    boss() {
      const r = run(); r.act = 2; r.floor = 39; r.maxHp = 84; r.hp = 42; r.gold = 61; relics(r, 9);
      window.__startFight(['heart'], 'boss');
      const P = E.c.p, e = E.c.enemies[0];
      Object.assign(P.st, { str: 2, rad: 19, thorns: 6, plate: 7, regen: 1, keepBlock: 2, pw_burnWill: 3, pw_heatArmor: 14, pw_dawn: 3, pw_bless: 3, pw_lord: 1 }); P.block = 9;
      Object.assign(e.st, { burn: 14, bleed: 4, vuln: 3, weak: 2 });
      if (arg.includes('many')) Object.assign(e.st, { str: 6, plate: 4, thorns: 2, regen: 3, grow: 1, frail: 2, enrage: 1 });
      if (arg.includes('two')) E.addCard('w_strike', 'hand', 3);
      if (arg.includes('one')) E.c.discard.push(...E.c.hand.splice(4));
      if (arg.includes('plain')) for (const k of Object.keys(P.st)) if (k !== 'str') P.st[k] = 0;
      e.hp = 148; window.__upd();
    },
    // 적 여러 마리: 약한 적 묶음에 약화 효과를 걸어 둔 장면 (:5 처럼 수를 줄 수 있음)
    foes() {
      const r = run(); relics(r, 6); const n = Math.max(1, Math.min(5, parseInt(arg, 10) || 3));
      const id = D.ACTS[0].weak[0][0]; window.__startFight(Array.from({ length: n }, () => id), 'battle');
      if (arg.includes('one')) E.c.discard.push(...E.c.hand.splice(4));
      for (const e of E.c.enemies) Object.assign(e.st, { burn: 5, vuln: 2, weak: 1, bleed: 3 });
      window.__upd();
    },
    // 유물 보상: 숫돌 바퀴(무작위 공격 카드 3장 강화)를 보상으로 받는 장면. :forge 는 끝없는 대장간(6장), :none 은 강화할 카드가 없을 때
    relic() {
      const r = run(); r.floor = 7;
      if (arg === 'none') for (const k of r.deck) k.up = 1;
      r.rw = { gold: 30, cards: null, potion: null, relic: arg === 'forge' ? 'r_bk_forge' : 'r_grindstone', relic2: arg === 'forge' ? null : 'r_millstone', kind: 'elite', ring: false, taken: {} };
      window.__go('reward');
    },
    // 여정 끝: 패배(:win 이면 승리) 화면과 기록 보드
    end() {
      const r = run(arg.split(',')[1]); r.act = 1; r.floor = 21; r.gold = 143;
      Object.assign(r.stats, { floors: 21, kills: 34, elites: 3, bosses: 1, start: Date.now() - 31 * 60000 });
      r.over = arg.split(',')[0] === 'win' ? 'win' : 'lose'; if (r.over === 'win') { r.act = 3; r.floor = 39; r.stats.floors = 39; r.stats.bosses = 3; }
      window.__endRun();
    },
    // 기록 보드: 이 브라우저 기록을 여러 개 채워 넣고 보드를 엽니다. :on 은 함께 보는 기록판을 가짜 자료로 흉내 내고(내 기록은 12위), :off 는 연결 실패를 흉내 냅니다.
    board() {
      const names = ['재완', '등불지기', 'ㅇㅇ', 'Abyss Walker 7', '열두글자짜리긴이름이에요', '😀고양이', '카인장인', 'moon', '나그네 X1Y2', '심연탐험가', '초보', '늦깎이'];
      const cls = Object.keys(D.CLASSES), me = BOARD.myId();
      const mk = i => ({ s: 1480 - i * 97, cls: cls[i % cls.length], asc: i % 4 === 0 ? 3 - (i % 3) : 0, win: i < 3 ? 1 : 0, act: i < 7 ? 2 : 1, fl: 39 - i * 2 });
      if (BOARD.local().length < 10) for (let i = 0; i < 12; i++) BOARD.record(mk(i));
      if (arg === 'on' || arg === 'off') {
        const top = Array.from({ length: 14 }, (_, i) => Object.assign(mk(i), { id: i === 11 ? me : 'dbgplayer' + String(i).padStart(3, '0'), n: i === 11 ? BOARD.myName() : names[i % names.length], t: Date.now() - i * 86400000 }));
        BOARD.ONLINE.url = 'https://dbg-scene.firebaseio.com'; /* 아래에서 sync를 바꿔 끼우므로 실제로 보내지 않음 */ BOARD.cached = () => null;
        BOARD.sync = () => new Promise((ok, no) => setTimeout(() => (arg === 'on' ? ok(top) : no(new Error('dbg'))), 900));
      }
      window.__go('title'); window.__board();
    },
    // 사건(미지 칸): #dbg-event:아이디[,직업][,막][,poor]  예) #dbg-event:well  #dbg-event:chainchest,s  #dbg-event:starwhale,w,3
    // 금화 300·물약 1개·저주 1장을 쥔 채로 시작해 모든 선택지를 눌러 볼 수 있습니다. poor 를 붙이면 빈손(잠긴 선택지 확인).
    event() {
      const a = arg.split(','), ev = D.EVENTS.find(e => e.id === a[0]) || D.EVENTS[0];
      const r = run(a[1] || ev.cls); r.act = Math.max(0, Math.min(2, (parseInt(a[2], 10) || ev.act || 1) - 1)); r.floor = 5 + r.act * 13; relics(r, 4);
      if (a.includes('poor')) { r.gold = 0; r.hp = 30; } else { r.gold = 300; r.hp = r.maxHp - 25; r.potions[0] = Object.keys(D.POTIONS)[0]; r.deck.push({ uid: 'dbgcurse', id: 'x_doubt', up: 0 }); }
      r.ef = { hand: 'gold', cat: 'friend', map: 1 };
      window.__go('event', ev.id);
    },
    // v2.8.0 점검 장면들
    // 카드 고르기: "선택" 표가 설명을 가리지 않는지 (설명 3줄짜리 가시 왕관 포함)
    pick() { run(); window.__cardPick([{ id: 'w_thornking', up: 0 }, { id: 'w_twin', up: 0 }, { id: 'n_throw', up: 1 }]); },
    // 상점: 금화를 넉넉히 들고. 아래쪽 물건을 사도 화면이 맨 위로 올라가지 않는지
    shop() { const r = run(arg); r.gold = 999; r.floor = 5; r.hp = r.maxHp - 20; r.shop = E.newShop(); window.__go('shop'); },
    // 마지막 보스 직전: 한 대만 치면 끝. 보상·보스 유물 없이 바로 승리 화면이 뜨는지
    win() { const r = run(arg); r.act = 2; r.floor = 39; r.stats.floors = 39; r.stats.bosses = 2; window.__startFight(['heart'], 'boss'); const e = E.c.enemies[0]; e.hp = 3; e.st = {}; e.block = 0; window.__upd(); },
    // 고리 탐험: 오른쪽에 치유의 샘(체력이 거의 가득이라 실제 회복량이 적음), 왼쪽에 괴물
    ring() { const r = run(arg); r.hp = r.maxHp - 5; E.newRing(); const it = r.ring.items; it[0] = { t: 'fountain', uid: 'dbgf' }; it[it.length - 1] = { t: 'mon', id: 'moss', uid: 'dbgm' }; r.ring.pos = 0; window.__go('ring'); },
    // 손패 이름: 이름이 긴 카드 5장(:10 이면 두 줄 10장)을 손에. 이름이 잘리지 않는지
    hand() {
      run(); window.__startFight(['hound', 'moss', 'moss'], 'battle');
      const n = parseInt(arg, 10) === 10 ? 10 : 5;
      const ids = Object.values(D.CARDS).filter(d => d.type !== 'curse' && d.type !== 'status').sort((a, b) => b.name.length - a.name.length).slice(0, n - 1).map(d => d.id).concat(['w_ember']);
      E.c.hand = ids.map((id, i) => ({ uid: 'dbgh' + i, id, up: i % 3 === 0 ? 1 : 0 })); window.__upd();
    },
    // 이어하기: 전투를 몇 수 진행한 상태. 메뉴 → 타이틀로 → 이어하기, 또는 새로고침 뒤 이어하기로 전투가 그대로인지 확인
    resume() {
      const r = run(arg); r.floor = 3; window.__startFight(['hound', 'moss'], 'battle');
      const k = E.c.hand.find(x => E.canPlay(x) && D.CARDS[x.id].tgt); if (k) window.__play(k, E.c.enemies[0]);
      E.apply(E.c.p, 'burn', 2); E.apply(E.c.enemies[1], 'vuln', 2); window.__upd();
    },
    // v2.9.0 연속 공격: 여러 번 때리는 카드(같은 적 3번·무작위 3번·모든 적 2번)와 3번 때리는 적. 한 대씩 0.5초 간격으로 맞는지 (:m 은 타수가 많은 개틀링, :slow 는 4배 느리게)
    multi() {
      const r = run(arg.includes('m') ? 'm' : 'f'); r.maxHp = 120; r.hp = 120; window.__startFight(['auto', 'crab'], 'battle');
      const ids = arg.includes('m') ? ['m_gatling', 'm_salvo', 'n_throw', 'm_cogstorm'] : ['f_flurry', 'f_hail', 'n_throw', 'n_lastgambit', 'f_flurry'];
      E.c.hand = ids.map((id, i) => ({ uid: 'dbgm' + i, id, up: 0 })); E.c.energy = 9; if (arg.includes('m')) E.c.p.st.gear = 3;
      for (const e of E.c.enemies) { e.hp = e.maxHp = 90; } window.__upd();
      // :slow 는 간격을 4배로 늘려 한 대씩 눈으로 확인. 타격 사이 간격(ms)을 창 제목에 적어 실제 간격을 잼
      if (arg.includes('slow')) window.__gapMul = 4;
      const log = window.__beatLog = [];
      setInterval(() => { if (log.length < 2) return; try { top.document.title = '간격 ' + log.slice(1).map((t, i) => t - log[i]).join(' '); } catch (e) { } }, 300);
    },
    // 지도: 새 여정의 지도 화면 (:2 :3 은 2막·3막)
    map() { const r = run(); const a = Math.max(0, Math.min(2, (parseInt(arg, 10) || 1) - 1)); if (a) { r.act = a; E.genMap(r); } window.__go('map'); },
    // 사건 그림 모아 보기 (:1 :2 :3 은 뒷배경의 막)
    evgal() {
      const act = Math.max(0, Math.min(2, (parseInt(arg, 10) || 1) - 1));
      document.getElementById('screen').innerHTML = `<div style="overflow:auto;height:100%;padding:8px;display:grid;grid-template-columns:repeat(2,1fr);gap:6px;align-content:start">${D.EVENTS.map(e => `<div style="font-size:11px;text-align:center;color:#d7cfc2"><div class="evp" style="width:100%">${ART.eventIll(e, e.act ? e.act - 1 : act)}</div>${e.t}</div>`).join('')}</div>`;
    },
  };
  if (SC[what]) setTimeout(() => { try { SC[what](); } catch (e) { console.error(e); document.title = 'dbg error: ' + e.message; } }, 700);
})();
