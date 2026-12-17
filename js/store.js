'use strict';
/* 심연의 등불 — 저장소
   기기 브라우저 저장(localStorage)을 먼저 쓰고, 브라우저가 막으면 메모리에 둡니다.
   막힌 경우에도 게임은 그대로 돌아가고, 저장 코드(복사·붙여넣기)로 진행을 옮길 수 있습니다. */
var STORE = (function () {
  const mem = {};
  let mode = 'mem', failed = false;
  try {
    const t = '__al_probe', ls = window.localStorage;
    ls.setItem(t, '1');
    if (ls.getItem(t) === '1') mode = 'local';
    ls.removeItem(t);
  } catch (e) { mode = 'mem'; }
  function get(k) {
    if (mode === 'local') { try { const v = window.localStorage.getItem(k); if (v != null) return v; } catch (e) { } }
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null;
  }
  function set(k, v) {
    mem[k] = String(v);
    if (mode === 'local') { try { window.localStorage.setItem(k, String(v)); failed = false; } catch (e) { failed = true; } }
  }
  function del(k) { delete mem[k]; if (mode === 'local') { try { window.localStorage.removeItem(k); } catch (e) { } } }
  const getJ = k => { try { return JSON.parse(get(k)); } catch (e) { return null; } };
  const setJ = (k, v) => set(k, JSON.stringify(v));
  // 저장 코드: AL1. + base64(UTF-8 JSON)
  function encode(obj) { const s = JSON.stringify(obj); return 'AL1.' + btoa(unescape(encodeURIComponent(s))); }
  function decode(code) {
    code = String(code || '').replace(/\s+/g, '');
    if (!code.startsWith('AL1.')) return null;
    try { return JSON.parse(decodeURIComponent(escape(atob(code.slice(4))))); } catch (e) { return null; }
  }
  return { get, set, del, getJ, setJ, encode, decode, get mode() { return mode; }, get ok() { return mode === 'local' && !failed; } };
})();
