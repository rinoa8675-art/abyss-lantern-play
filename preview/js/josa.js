'use strict';
/* 조사 맞추기: 숫자·이름 뒤의 을/를, 이/가, 은/는, 와/과, (으)로 를 앞 글자의 받침에 맞게 고칩니다.
   - "피해 4을 2번" → "피해 4를 2번" (숫자 바로 뒤의 조사)
   - "유물 '숫돌'을(를)" → "유물 '숫돌'을", "심연 단계 1이(가)" → "심연 단계 1이" (둘 다 적어 둔 꼴)
   글 안의 <b>…</b>, <span>…</span>, 따옴표, 강화 표시 + 는 건너뛰고 그 앞 글자를 봅니다. */
var JOSA = (function () {
  // 숫자를 읽었을 때 끝소리: 0 영/십/백, 1 일, 3 삼, 6 육, 7 칠, 8 팔 은 받침 있음. 1·7·8 은 ㄹ 받침.
  const DIG = { 0: 1, 1: 2, 2: 0, 3: 1, 4: 0, 5: 0, 6: 1, 7: 2, 8: 2, 9: 0 };
  // 0 받침 없음, 1 받침 있음, 2 ㄹ 받침, -1 모름
  const tail = ch => {
    if (ch >= '0' && ch <= '9') return DIG[ch];
    const c = ch.charCodeAt(0);
    if (c >= 0xAC00 && c <= 0xD7A3) { const j = (c - 0xAC00) % 28; return j === 0 ? 0 : j === 8 ? 2 : 1; }
    return -1;
  };
  const PAIR = { '을': ['를', '을'], '를': ['를', '을'], '이': ['가', '이'], '가': ['가', '이'], '은': ['는', '은'], '는': ['는', '은'], '와': ['와', '과'], '과': ['와', '과'] };
  const pick = (t, j) => {
    if (t < 0) return null;
    if (j === '로' || j === '으로') return t === 1 ? '으로' : '로';
    const p = PAIR[j]; return p ? p[t ? 1 : 0] : null;
  };
  const SKIP = '((?:<\\/b>|<\\/span>|&#39;|&quot;|[\'"’”」』)\\]+])*)';
  const BOTH = new RegExp('([가-힣0-9])' + SKIP + '(을\\(를\\)|를\\(을\\)|이\\(가\\)|가\\(이\\)|은\\(는\\)|는\\(은\\)|와\\(과\\)|과\\(와\\)|\\(으\\)로|\\(이\\)가)', 'g');
  const NUM = new RegExp('([0-9])' + '((?:<\\/b>|<\\/span>)*)' + '(으로|을|를|이|가|은|는|와|과|로)(?=[\\s.,!?·:;)\\]<]|$)', 'g');
  function fix(s) {
    if (s == null) return s; s = String(s);
    if (s.indexOf('(') >= 0) s = s.replace(BOTH, (m, ch, mid, j) => {
      const t = tail(ch); if (t < 0) return m;
      const base = j === '(으)로' ? '로' : j === '(이)가' ? '가' : j[0];
      const r = pick(t, base); return r ? ch + mid + r : m;
    });
    return s.replace(NUM, (m, ch, mid, j) => { const r = pick(tail(ch), j); return r ? ch + mid + r : m; });
  }
  const api = { fix, tail };
  if (typeof module !== 'undefined') module.exports = api;
  return api;
})();
