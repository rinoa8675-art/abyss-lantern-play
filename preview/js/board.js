'use strict';
/* 심연의 등불 — 이름(브라우저별)과 기록 보드
   · 이름: 처음 연 브라우저에 번호를 하나 만들어 두고, 물어본 이름을 그 번호와 함께 기억합니다.
   · 이 브라우저 기록: 끝난 여정을 점수순으로 30개까지 보관합니다.
   · 함께 보는 기록: ONLINE.url에 JSON 문서 하나({ v, top: [...] })를 두고 GET으로 읽고 PUT으로 씁니다.
     주소가 비어 있으면 이 브라우저 기록만 씁니다. 한 사람(번호)당 최고 기록 하나만 올립니다.
   남이 쓴 값은 그대로 믿지 않습니다. 읽을 때마다 cleanRec으로 다듬고, 화면에 낼 때는 ui.js가 글자를 이스케이프합니다. */
var BOARD = (function () {
  const isNode = typeof module !== 'undefined';
  const ONLINE = { url: '' };
  const KEY_P = 'abyss-lantern-player-v1', KEY_R = 'abyss-lantern-records-v1', KEY_C = 'abyss-lantern-board-cache-v1', KEY_Q = 'abyss-lantern-board-pending-v1';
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

  const pure = { cleanName, makeId, cleanRec, rank, parseDoc, mergeBest, sameList, localAdd, placeOf, TOP, NAME_MAX };
  if (isNode) { module.exports = pure; return pure; }

  /* ───── 이름 ───── */
  let prof = null;
  function profile() {
    if (prof) return prof;
    const p = STORE.getJ(KEY_P);
    if (p && typeof p === 'object' && typeof p.id === 'string' && /^[a-z0-9]{6,24}$/.test(p.id)) prof = { id: p.id, name: cleanName(p.name), t: +p.t || 0 };
    return prof;
  }
  const hasName = () => !!(profile() && profile().name);
  function myId() { let p = profile(); if (!p) { p = prof = { id: makeId(), name: '', t: Date.now() }; STORE.setJ(KEY_P, p); } return p.id; }
  const tag = () => myId().slice(-4).toUpperCase();
  const defaultName = () => '나그네 ' + tag();
  function setName(name) {
    const id = myId(); name = cleanName(name) || defaultName();
    prof = { id, name, t: prof.t || Date.now() }; STORE.setJ(KEY_P, prof);
    return name;
  }
  const myName = () => (hasName() ? profile().name : defaultName());

  /* ───── 이 브라우저 기록 ───── */
  function local() { const a = STORE.getJ(KEY_R); return rank((Array.isArray(a) ? a : []).map(cleanRec).filter(Boolean)).slice(0, KEEP_LOCAL); }
  // 끝난 여정을 기록합니다. o: { s, cls, asc, win, act, fl }. 반환: { rec, place(이 브라우저 순위), list }
  function record(o) {
    const rec = cleanRec(Object.assign({}, o, { id: myId(), n: myName(), t: Date.now() }));
    if (!rec) return null;
    const list = localAdd(local(), rec); STORE.setJ(KEY_R, list);
    const mine = list.find(x => x.t === rec.t && x.s === rec.s) || null;
    if (ONLINE.url) { const q = cleanRec(STORE.getJ(KEY_Q)); if (!q || rec.s > q.s) STORE.setJ(KEY_Q, rec); }
    return { rec: mine || rec, place: mine ? placeOf(list, mine) : KEEP_LOCAL + 1, list };
  }
  // 저장 코드로 옮길 때 함께 넘기는 것
  function exportData() { return { player: profile(), records: local() }; }
  function importData(d) {
    if (!d || typeof d !== 'object') return;
    const p = d.player;
    if (p && typeof p.id === 'string' && /^[a-z0-9]{6,24}$/.test(p.id)) { prof = { id: p.id, name: cleanName(p.name), t: +p.t || Date.now() }; STORE.setJ(KEY_P, prof); }
    if (Array.isArray(d.records)) { let list = local(); for (const x of d.records.slice(0, 60)) { const r = cleanRec(x); if (r && !list.some(y => y.t === r.t && y.s === r.s && y.id === r.id)) list = localAdd(list, r); } STORE.setJ(KEY_R, list); }
  }

  /* ───── 함께 보는 기록 ───── */
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function req(method, body) {
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const tm = setTimeout(() => { if (ctl) ctl.abort(); }, 9000);
    try {
      const r = await fetch(ONLINE.url, { method, headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: ctl ? ctl.signal : undefined, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(tm); }
  }
  const cached = () => { const c = STORE.getJ(KEY_C); return c && Array.isArray(c.top) ? { top: parseDoc(c), at: +c.at || 0 } : null; };
  const keep = top => { STORE.setJ(KEY_C, { top, at: Date.now() }); return top; };
  async function push(rec) {
    let last = null;
    for (let i = 0; i < 3; i++) {
      const cur = parseDoc(await req('GET')); const next = mergeBest(cur, rec);
      if (sameList(cur, next)) return keep(cur);
      await req('PUT', { v: 1, top: next });
      last = parseDoc(await req('GET'));
      // 다른 사람이 같은 순간에 쓰면 내 줄이 지워질 수 있어, 다시 읽어 확인하고 없으면 한 번 더 씁니다.
      const mine = last.find(x => x.id === rec.id);
      if ((mine && mine.s >= rec.s && mine.n === cleanName(rec.n)) || !next.some(x => x.id === rec.id)) return keep(last);
      await sleep(250 + Math.random() * 500);
    }
    return keep(last || []);
  }
  // 기록판을 읽습니다. 아직 못 올린 내 기록이 있으면 먼저 올립니다. 실패하면 오류를 던집니다.
  let busy = null;
  function sync() {
    if (!ONLINE.url) return Promise.reject(new Error('off'));
    if (busy) return busy;
    busy = (async () => {
      const q = cleanRec(STORE.getJ(KEY_Q));
      if (q) { const top = await push(Object.assign({}, q, { n: myName() })); STORE.del(KEY_Q); return top; }
      return keep(parseDoc(await req('GET')));
    })();
    const done = () => { busy = null; }; busy.then(done, done);
    return busy;
  }
  // 이름을 바꿨을 때: 기록판에 내 줄이 있으면 이름을 맞춥니다.
  function renameOnline() {
    if (!ONLINE.url || !prof) return;
    const c = cached(); const mine = c && c.top.find(x => x.id === prof.id);
    const q = cleanRec(STORE.getJ(KEY_Q));
    if (q) STORE.setJ(KEY_Q, Object.assign({}, q, { n: myName() }));
    else if (mine) STORE.setJ(KEY_Q, Object.assign({}, mine, { n: myName() }));
    if (q || mine) sync().catch(() => { });
  }

  if (STORE.dbg) ONLINE.url = ''; // 점검용 장면에서는 함께 보는 기록판을 건드리지 않습니다.
  const api = Object.assign({}, pure, { ONLINE, profile, hasName, myId, myName, tag, defaultName, setName, local, record, exportData, importData, cached, sync, renameOnline });
  Object.defineProperty(api, 'online', { get: () => !!ONLINE.url, enumerable: true });
  return api;
})();
