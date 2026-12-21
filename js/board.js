'use strict';
/* 심연의 등불 — 이름(브라우저별)과 기록 보드
   · 이름: 처음 연 브라우저에 번호를 하나 만들어 두고, 물어본 이름을 그 번호와 함께 기억합니다.
   · 이 브라우저 기록: 끝난 여정을 점수순으로 30개까지 보관합니다.
   · 함께 보는 기록: ONLINE.url에 Firebase Realtime Database 주소를 넣으면 켜집니다(REST, 열쇠·로그인 없음).
     주소가 비어 있으면 이 브라우저 기록만 씁니다. 한 사람(번호)당 최고 기록 하나만 올립니다.
     자리: board/pub/<번호> 공개 줄, board/own/<번호> 그 번호의 비밀값(처음 한 번만 정해지고 읽을 수 없음),
     board/proof/<번호> 이번에 쓰는 사람이 비밀값을 안다는 증명(읽을 수 없음). 규칙은 tools/firebase-rules.json.
     점수는 게임이 스스로 적어 내는 값이라 꾸며 낸 기록까지 막지는 못합니다. 남의 줄을 덮어쓰거나 지우는 것은 막습니다.
   남이 쓴 값은 그대로 믿지 않습니다. 읽을 때마다 cleanRec으로 다듬고, 화면에 낼 때는 ui.js가 글자를 이스케이프합니다. */
var BOARD = (function () {
  const isNode = typeof module !== 'undefined';
  const ONLINE = { url: 'https://abyss-lantern-8675-default-rtdb.asia-southeast1.firebasedatabase.app' };
  const KEY_P = 'abyss-lantern-player-v1', KEY_R = 'abyss-lantern-records-v1', KEY_C = 'abyss-lantern-board-cache-v1', KEY_S = 'abyss-lantern-board-sent-v1';
  const NAME_MAX = 12, KEEP_LOCAL = 30, KEEP_ONLINE = 50, TOP = 10, MAX_SCORE = 30000;
  const CLS = ['w', 's', 'f', 'm', 'b'];
  const int = (v, lo, hi) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; };

  /* ───── 순수 규칙 (Node에서 점검: test/board.js) ───── */
  function cleanName(s) {
    if (typeof s !== 'string') return '';
    s = s.replace(/\s+/g, ' ').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\ufeff<>&"'`\\]/g, '').replace(/ +/g, ' ').trim();
    return Array.from(s).slice(0, NAME_MAX).join('').trim();
  }
  function makeId() {
    const A = 'abcdefghijklmnopqrstuvwxyz0123456789'; let out = '';
    const buf = new Uint8Array(12);
    const cr = typeof crypto !== 'undefined' && crypto.getRandomValues ? crypto : null;
    if (cr) cr.getRandomValues(buf); else for (let i = 0; i < 12; i++) buf[i] = Math.floor(Math.random() * 256);
    for (let i = 0; i < 12; i++) out += A[buf[i] % 36];
    return out;
  }
  function cleanRec(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    if (typeof o.id !== 'string' || !/^[a-z0-9]{6,24}$/.test(o.id)) return null;
    if (typeof o.s !== 'number' || !Number.isFinite(o.s) || o.s < 0 || o.s > MAX_SCORE) return null;
    if (!CLS.includes(o.cls)) return null;
    const t = typeof o.t === 'number' && Number.isFinite(o.t) && o.t > 0 && o.t < 4e12 ? Math.round(o.t) : 0;
    return { id: o.id, n: cleanName(o.n) || '이름 없음', s: Math.round(o.s), cls: o.cls, asc: int(o.asc, 0, 10), win: o.win ? 1 : 0, act: int(o.act, 0, 2), fl: int(o.fl, 0, 99), t };
  }
  const rank = list => list.slice().sort((a, b) => b.s - a.s || a.t - b.t || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  function parseDoc(doc) {
    const arr = doc && typeof doc === 'object' && Array.isArray(doc.top) ? doc.top : [];
    const out = [];
    for (const x of arr.slice(0, 400)) { const r = cleanRec(x); if (r) out.push(r); }
    return rank(out).slice(0, KEEP_ONLINE);
  }
  // 한 번호당 최고 기록 하나. 점수가 더 낮은 새 기록이 오면 기록은 두고 이름만 새것으로 맞춥니다.
  function mergeBest(list, rec) {
    const best = new Map();
    for (const x of list) { const o = best.get(x.id); if (!o || x.s > o.s || (x.s === o.s && x.t < o.t)) best.set(x.id, x); }
    rec = cleanRec(rec);
    if (rec) { const o = best.get(rec.id); if (!o || rec.s > o.s) best.set(rec.id, rec); else if (o.n !== rec.n) best.set(rec.id, Object.assign({}, o, { n: rec.n })); }
    return rank([...best.values()]).slice(0, KEEP_ONLINE);
  }
  const sameList = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function localAdd(list, rec) { rec = cleanRec(rec); return rank(rec ? list.concat([rec]) : list).slice(0, KEEP_LOCAL); }
  // rec이 list에서 몇 위인지 (목록에 없으면 들어갔을 때의 자리)
  function placeOf(list, rec) { let p = 1; for (const x of list) { if (x === rec) break; if (x.s > rec.s || (x.s === rec.s && x.t < rec.t)) p++; } return p; }


  /* ───── 함께 보는 기록 규칙 (Node에서 점검: test/board.js, test/board_fb.js) ───── */
  const ID_RE = /^[a-z0-9]{6,24}$/, SID_RE = /^[a-z0-9]{16,64}$/, K_RE = /^[a-z0-9]{8,24}$/;
  const makeSid = () => makeId() + makeId() + makeId().slice(0, 8);
  // Firebase 데이터베이스 주소만 받습니다. 다른 곳으로는 아무것도 보내지 않습니다.
  function fbBase(url) {
    if (typeof url !== 'string') return '';
    let u; try { u = new URL(url.trim()); } catch (e) { return ''; }
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return '';
    if (!/^[a-z0-9-]+\.firebaseio\.com$/.test(u.hostname) && !/^[a-z0-9-]+\.[a-z0-9-]+\.firebasedatabase\.app$/.test(u.hostname)) return '';
    return 'https://' + u.hostname;
  }
  // 한 번에 올리는 내용: 비밀값, 증명(비밀값:증표), 공개 줄(증표 포함). 규칙이 셋을 맞춰 봅니다.
  function fbBody(rec, sid, k) {
    rec = cleanRec(rec);
    if (!rec || typeof sid !== 'string' || !SID_RE.test(sid) || typeof k !== 'string' || !K_RE.test(k)) return null;
    return { ['own/' + rec.id]: sid, ['proof/' + rec.id]: sid + ':' + k, ['pub/' + rec.id]: { n: rec.n, s: rec.s, cls: rec.cls, asc: rec.asc, win: rec.win, act: rec.act, fl: rec.fl, t: rec.t, k } };
  }
  // 읽은 내용({ 번호: 줄 })을 다듬은 순위 목록으로. 번호는 자리 이름만 믿습니다.
  function fbList(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return [];
    const out = [];
    for (const key of Object.keys(obj).slice(0, 400)) { const v = obj[key]; const r = v && typeof v === 'object' && !Array.isArray(v) ? cleanRec(Object.assign({}, v, { id: key })) : null; if (r) out.push(r); }
    return rank(out).slice(0, KEEP_ONLINE);
  }
  // sent: 지난번에 올린 것 { id, s, n }. best: 이 브라우저의 내 최고 기록.
  function needPush(sent, best, id, name) {
    if (!best) return false;
    return !sent || sent.id !== id || best.s > sent.s || sent.n !== name;
  }
  const shouldRekey = (err, p) => !!err && (err.status === 401 || err.status === 403) && !(p && p.rk);
  // io(method, path, body, query) → 응답(JSON). 실패하면 status가 붙은 오류.
  // 기록판의 내 줄을 읽어, 더 높은 쪽을 남기고 이름은 지금 이름으로 맞춥니다. 썼으면 true.
  async function fbPush(io, rec, sid) {
    rec = cleanRec(rec);
    if (!rec || !fbBody(rec, sid, 'k0k0k0k0')) throw new Error('bad record');
    const raw = await io('GET', 'board/pub/' + rec.id);
    const cur = raw && typeof raw === 'object' && !Array.isArray(raw) ? cleanRec(Object.assign({}, raw, { id: rec.id })) : null;
    let next = rec;
    if (cur && cur.s >= rec.s) { if (cur.n === rec.n) return false; next = Object.assign({}, cur, { n: rec.n }); }
    let k = makeId(); if (raw && raw.k === k) k = makeId();
    await io('PATCH', 'board', fbBody(next, sid, k));
    return true;
  }
  const fbTop = async io => fbList(await io('GET', 'board/pub', undefined, 'orderBy=%22s%22&limitToLast=' + KEEP_ONLINE));

  const pure = { cleanName, makeId, cleanRec, rank, parseDoc, mergeBest, sameList, localAdd, placeOf, makeSid, fbBase, fbBody, fbList, needPush, shouldRekey, fbPush, fbTop, TOP, NAME_MAX };
  if (isNode) { module.exports = pure; return pure; }

  /* ───── 이름 ───── */
  let prof = null;
  const asProf = p => (p && typeof p === 'object' && typeof p.id === 'string' && ID_RE.test(p.id) ? { id: p.id, name: cleanName(p.name), t: +p.t || 0, sid: typeof p.sid === 'string' && SID_RE.test(p.sid) ? p.sid : '', rk: p.rk ? 1 : 0 } : null);
  const saveProf = () => STORE.setJ(KEY_P, prof);
  function profile() { if (!prof) prof = asProf(STORE.getJ(KEY_P)); return prof; }
  const hasName = () => !!(profile() && profile().name);
  function myId() { if (!profile()) { prof = { id: makeId(), name: '', t: Date.now(), sid: '', rk: 0 }; saveProf(); } return prof.id; }
  // 이 브라우저만 아는 값. 함께 보는 기록판에서 내 줄을 남이 못 고치게 하는 데 씁니다.
  function mySid() { myId(); if (!prof.sid) { prof.sid = makeSid(); saveProf(); } return prof.sid; }
  const tag = () => myId().slice(-4).toUpperCase();
  const defaultName = () => '나그네 ' + tag();
  function setName(name) { myId(); prof.name = cleanName(name) || defaultName(); if (!prof.t) prof.t = Date.now(); saveProf(); return prof.name; }
  const myName = () => (hasName() ? profile().name : defaultName());

  /* ───── 이 브라우저 기록 ───── */
  function local() { const a = STORE.getJ(KEY_R); return rank((Array.isArray(a) ? a : []).map(cleanRec).filter(Boolean)).slice(0, KEEP_LOCAL); }
  // 끝난 여정을 기록합니다. o: { s, cls, asc, win, act, fl }. 반환: { rec, place(이 브라우저 순위), list }
  function record(o) {
    const rec = cleanRec(Object.assign({}, o, { id: myId(), n: myName(), t: Date.now() }));
    if (!rec) return null;
    const list = localAdd(local(), rec); STORE.setJ(KEY_R, list);
    const mine = list.find(x => x.t === rec.t && x.s === rec.s) || null;
    return { rec: mine || rec, place: mine ? placeOf(list, mine) : KEEP_LOCAL + 1, list };
  }
  // 저장 코드로 옮길 때 함께 넘기는 것
  function exportData() { return { player: profile(), records: local() }; }
  function importData(d) {
    if (!d || typeof d !== 'object') return;
    const p = asProf(d.player);
    if (p) { if (!p.t) p.t = Date.now(); prof = p; saveProf(); STORE.del(KEY_S); }
    if (Array.isArray(d.records)) { let list = local(); for (const x of d.records.slice(0, 60)) { const r = cleanRec(x); if (r && !list.some(y => y.t === r.t && y.s === r.s && y.id === r.id)) list = localAdd(list, r); } STORE.setJ(KEY_R, list); }
  }

  /* ───── 함께 보는 기록 ───── */
  async function io(method, path, body, query) {
    const base = fbBase(ONLINE.url); if (!base) throw new Error('off');
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const tm = setTimeout(() => { if (ctl) ctl.abort(); }, 9000);
    try {
      const r = await fetch(base + '/' + path + '.json' + (query ? '?' + query : ''), { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined, signal: ctl ? ctl.signal : undefined, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
      return await r.json();
    } finally { clearTimeout(tm); }
  }
  const cached = () => { const c = STORE.getJ(KEY_C); return c && Array.isArray(c.top) ? { top: parseDoc(c), at: +c.at || 0 } : null; };
  const keep = top => { STORE.setJ(KEY_C, { top, at: Date.now() }); return top; };
  const myBest = () => { const id = myId(); return local().find(x => x.id === id) || null; };
  async function pushMine() {
    const best = myBest(); const sent = STORE.getJ(KEY_S);
    if (!needPush(sent && typeof sent === 'object' ? sent : null, best, myId(), myName())) return;
    let rec = Object.assign({}, best, { n: myName() });
    try { await fbPush(io, rec, mySid()); }
    catch (e) {
      // 이 번호가 다른 비밀값으로 이미 잡혀 있으면(예: 옛 저장 코드로 옮긴 경우) 번호를 한 번만 새로 받습니다.
      if (!shouldRekey(e, prof)) throw e;
      const oldId = prof.id; prof.id = makeId(); prof.sid = makeSid(); prof.rk = 1; saveProf();
      STORE.setJ(KEY_R, local().map(x => (x.id === oldId ? Object.assign({}, x, { id: prof.id }) : x)));
      rec = Object.assign({}, rec, { id: prof.id });
      await fbPush(io, rec, prof.sid);
    }
    STORE.setJ(KEY_S, { id: rec.id, s: rec.s, n: rec.n });
  }
  // 기록판을 읽습니다. 아직 못 올린 내 최고 기록이나 바뀐 이름이 있으면 먼저 올립니다. 읽기에 실패하면 오류를 던집니다.
  let busy = null;
  function sync() {
    if (!fbBase(ONLINE.url)) return Promise.reject(new Error('off'));
    if (busy) return busy;
    busy = (async () => { try { await pushMine(); } catch (e) { /* 다음에 다시 올립니다 */ } return keep(await fbTop(io)); })();
    const done = () => { busy = null; }; busy.then(done, done);
    return busy;
  }
  // 이름을 바꿨을 때: 기록판의 내 줄 이름을 맞춥니다.
  function renameOnline() { if (fbBase(ONLINE.url) && myBest()) sync().catch(() => { }); }

  if (STORE.dbg) ONLINE.url = ''; // 점검용 장면에서는 함께 보는 기록판을 건드리지 않습니다.
  const api = Object.assign({}, pure, { ONLINE, profile, hasName, myId, myName, tag, defaultName, setName, local, record, exportData, importData, cached, sync, renameOnline });
  Object.defineProperty(api, 'online', { get: () => !!fbBase(ONLINE.url), enumerable: true });
  return api;
})();
