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
