'use strict';
/* 심연의 등불 — 소리 (Web Audio로 직접 합성. 외부 음원 파일 없음)
   SND.sfx(이름), SND.music(장면), SND.set({master, music, sfx, mute}) */
var SND = (function () {
  const KEY = 'abyss-lantern-audio-v2';
  let cfg = { master: .9, music: .8, sfx: .85, mute: false };
  try {
    const o = STORE.getJ(KEY);
    if (o) Object.assign(cfg, o);
    else { const old = STORE.getJ('abyss-lantern-audio-v1'); if (old && old.mute) cfg.mute = true; }
  } catch (e) { }
  // 효과음 변주: sfx 한 번 실행하는 동안만 음높이(PV)·음량(VV) 배수가 바뀜
  let PV = 1, VV = 1;
  const R = () => Math.random();
  let C = null, an, out, comp, mBus, sBus, rev, revIn, noiseBuf;
  let cur = null, want = null, timer = null;

  function init() {
    if (C) { if (C.state === 'suspended') C.resume(); return C; }
    try { C = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    comp = C.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2;
    const lim = C.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12; // 클리핑 막는 리미터
    out = C.createGain(); out.connect(comp).connect(lim).connect(C.destination); an = C.createAnalyser(); an.fftSize = 2048; lim.connect(an);
    mBus = C.createGain(); sBus = C.createGain(); mBus.connect(out); sBus.connect(out);
    // 잔향: 지수 감쇠 노이즈로 만든 임펄스
    rev = C.createConvolver(); const len = C.sampleRate * 2.6, ir = C.createBuffer(2, len, C.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    rev.buffer = ir; revIn = C.createGain(); revIn.gain.value = .9; const revOut = C.createGain(); revOut.gain.value = .5; revIn.connect(rev).connect(revOut).connect(out);
    noiseBuf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    apply();
    if (want) { const w = want; want = null; music(w); }
    return C;
  }
  function apply() {
    if (!C) return;
    const t = C.currentTime;
    out.gain.setTargetAtTime(cfg.mute ? 0 : cfg.master, t, .05);
    mBus.gain.setTargetAtTime(cfg.music * 3.0, t, .05);
    sBus.gain.setTargetAtTime(cfg.sfx, t, .05);
  }
  function set(o) { Object.assign(cfg, o); STORE.setJ(KEY, cfg); apply(); }

  /* ───── 소리 재료 ───── */
  const now = () => C.currentTime;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function env(g, t, a, peak, d, sus, r, end) {
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setTargetAtTime(sus, t + a, d); g.gain.setTargetAtTime(0.0001, end, r);
  }
  function osc(type, f, t, dur, vol, dest, o = {}) {
    f *= PV; vol *= VV; if (PV !== 1 && o.to) o = Object.assign({}, o, { to: o.to * PV });
    const ob = C.createOscillator(), g = C.createGain(); ob.type = type; ob.frequency.setValueAtTime(f, t);
    if (o.to) ob.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
    if (o.det) ob.detune.value = o.det;
    let node = ob;
    if (o.lp) { const fl = C.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(o.lp, t); if (o.lpTo) fl.frequency.exponentialRampToValueAtTime(o.lpTo, t + dur); fl.Q.value = o.q || .7; node.connect(fl); node = fl; }
    node.connect(g); g.connect(dest);
    if (o.rev) { const s = C.createGain(); s.gain.value = o.rev; g.connect(s); s.connect(revIn); }
    const a = o.a || .005;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    ob.start(t); ob.stop(t + dur + .05); return ob;
  }
  function nz(t, dur, vol, dest, o = {}) {
    vol *= VV; if (PV !== 1) o = Object.assign({}, o, { f: (o.f || 1200) * PV, fTo: o.fTo && o.fTo * PV });
    const s = C.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = C.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1200, t); if (o.fTo) f.frequency.exponentialRampToValueAtTime(o.fTo, t + dur); f.Q.value = o.q || 1;
    const g = C.createGain(); s.connect(f).connect(g).connect(dest);
    if (o.rev) { const r = C.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(revIn); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (o.a || .003)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  // FM 종소리
  function bell(f, t, dur, vol, dest, ratio = 3.5, idx = 2, rv = .35) {
    f *= PV; vol *= VV;
    const car = C.createOscillator(), mod = C.createOscillator(), mg = C.createGain(), g = C.createGain();
    car.frequency.value = f; mod.frequency.value = f * ratio; mg.gain.setValueAtTime(f * idx, t); mg.gain.exponentialRampToValueAtTime(f * .05, t + dur);
    mod.connect(mg).connect(car.frequency); car.connect(g).connect(dest); const s = C.createGain(); s.gain.value = rv; g.connect(s); s.connect(revIn);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    car.start(t); mod.start(t); car.stop(t + dur + .05); mod.stop(t + dur + .05);
  }

  /* ───── 효과음 ───── */
  const FX = {
    click: t => { osc('triangle', 1400, t, .05, .12, sBus, { to: 900 }); nz(t, .03, .08, sBus, { f: 4000, q: 2 }); },
    card: t => { nz(t, .16, .28, sBus, { f: 1800, fTo: 5200, q: .8, type: 'bandpass' }); osc('sine', 660, t + .02, .12, .05, sBus, { to: 990 }); },
    draw: t => { nz(t, .1, .16, sBus, { f: 3000, fTo: 1500, q: 1.2 }); },
    shuffle: t => { for (let i = 0; i < 7; i++) nz(t + i * .045, .05, .14, sBus, { f: 2500 + i * 200, q: 1.5 }); },
    swing: t => { nz(t, .22, .35, sBus, { f: 600, fTo: 3800, q: 1.6, a: .06 }); },
    hit: t => { osc('sine', 170, t, .22, .9, sBus, { to: 48, glide: .18 }); nz(t, .14, .55, sBus, { f: 1400, fTo: 400, q: .7, type: 'lowpass' }); nz(t, .05, .4, sBus, { f: 3500, q: 1 }); osc('square', 90, t, .08, .12, sBus, { lp: 800 }); },
    big: t => { osc('sine', 120, t, .5, 1, sBus, { to: 32, glide: .4 }); nz(t, .45, .7, sBus, { f: 900, fTo: 120, type: 'lowpass', rev: .4 }); nz(t, .08, .5, sBus, { f: 2600, q: .8 }); osc('sawtooth', 60, t, .35, .2, sBus, { lp: 400, to: 30 }); },
    block: t => { [523, 1046, 1568, 2350].forEach((f, i) => osc('sine', f * (1 + Math.random() * .01), t, .55 - i * .1, .16 / (i + 1), sBus, { rev: .3 })); nz(t, .06, .3, sBus, { f: 5000, q: 3 }); osc('triangle', 220, t, .12, .25, sBus, { to: 160 }); },
    burn: t => { nz(t, .35, .25, sBus, { f: 2200, q: .6, type: 'highpass', a: .02 }); for (let i = 0; i < 6; i++) nz(t + Math.random() * .3, .02, .25, sBus, { f: 3000 + Math.random() * 3000, q: 4 }); osc('sine', 200, t, .3, .12, sBus, { to: 90 }); },
    bleed: t => { nz(t, .18, .3, sBus, { f: 700, fTo: 300, q: 2 }); osc('sine', 320, t, .2, .14, sBus, { to: 140 }); },
    buff: t => { [0, 4, 7, 12].forEach((s, i) => bell(mtof(72 + s), t + i * .05, .7, .1, sBus, 2, 1.2)); nz(t, .4, .08, sBus, { f: 6000, q: .5, type: 'highpass', a: .2 }); },
    debuff: t => { osc('sawtooth', 300, t, .45, .14, sBus, { to: 110, lp: 900, lpTo: 300 }); osc('sawtooth', 307, t, .45, .1, sBus, { to: 104, lp: 900 }); nz(t, .3, .12, sBus, { f: 500, q: 4 }); },
    heal: t => { [0, 4, 7, 11, 14].forEach((s, i) => bell(mtof(76 + s), t + i * .07, 1, .09, sBus, 1, .6, .5)); },
    coin: t => { bell(1975, t, .35, .16, sBus, 2.4, 1.5, .2); bell(2637, t + .07, .45, .14, sBus, 2.4, 1.5, .2); },
    turn: t => { bell(mtof(67), t, 1.1, .16, sBus, 1.5, 1.4); bell(mtof(74), t + .12, 1.2, .14, sBus, 1.5, 1.4); osc('sine', 98, t, .7, .2, sBus, { a: .05 }); },
    energy: t => { osc('sine', 440, t, .25, .12, sBus, { to: 880 }); bell(1320, t + .08, .4, .06, sBus); },
    die: t => { osc('sawtooth', 140, t, .9, .3, sBus, { to: 40, lp: 1200, lpTo: 150, glide: .8, rev: .4 }); nz(t, .8, .4, sBus, { f: 600, fTo: 80, type: 'lowpass', rev: .5 }); [0, 3, 7, 10].forEach((s, i) => bell(mtof(84 + s), t + .25 + i * .06, .9, .05, sBus)); },
    win: t => { const n = [60, 64, 67, 72, 76, 79, 84]; n.forEach((m, i) => { bell(mtof(m), t + i * .08, 1.4, .11, sBus, 2, 1.1); }); osc('sawtooth', mtof(48), t, 1.6, .12, sBus, { lp: 1400, a: .05, rev: .3 }); osc('sawtooth', mtof(55), t, 1.6, .1, sBus, { lp: 1400, a: .05, rev: .3 }); },
    lose: t => { [67, 63, 60, 55].forEach((m, i) => osc('triangle', mtof(m), t + i * .32, .9, .16, sBus, { lp: 1600, rev: .5, a: .03 })); osc('sine', 55, t, 2.4, .3, sBus, { a: .3, rev: .4 }); },
    potion: t => { for (let i = 0; i < 5; i++) osc('sine', 400 + Math.random() * 500, t + i * .06, .12, .1, sBus, { to: 900 + Math.random() * 600 }); },
    relic: t => { [0, 7, 12, 16, 19, 24].forEach((s, i) => bell(mtof(67 + s), t + i * .06, 1.6, .09, sBus, 3.01, 1.6, .6)); nz(t, 1.2, .07, sBus, { f: 7000, type: 'highpass', a: .3, rev: .5 }); },
    step: t => { nz(t, .12, .2, sBus, { f: 300, q: .8, type: 'lowpass' }); osc('sine', 110, t, .1, .15, sBus, { to: 70 }); },
    open: t => { osc('square', 180, t, .2, .06, sBus, { to: 120, lp: 600 }); nz(t, .25, .15, sBus, { f: 900, fTo: 400, q: 2 }); FX.relic(t + .15); },
    boss: t => { osc('sawtooth', 55, t, 2.2, .35, sBus, { lp: 300, lpTo: 900, a: .2, rev: .6 }); osc('sawtooth', 55.6, t, 2.2, .3, sBus, { lp: 300, a: .2 }); nz(t, 1.6, .4, sBus, { f: 150, type: 'lowpass', a: .05, rev: .6 }); osc('sine', 80, t, .9, .7, sBus, { to: 30 }); },
  };
  /* ───── 카드 속성별 효과음: c_ 낼 때, i_ 맞을 때, h_ 크게 맞을 때 ───── */
  const thump = (t, v) => { osc('sine', 150, t, .3, .8 * v, sBus, { to: 40, glide: .25 }); nz(t, .12, .4 * v, sBus, { f: 900, fTo: 200, type: 'lowpass' }); };
  Object.assign(FX, {
    c_slash: t => { nz(t, .2, 0.64, sBus, { f: 900, fTo: 5200, q: 2.2, a: .05 }); osc('sine', 1800, t + .08, .12, 0.048, sBus, { to: 3200 }); },
    c_blunt: t => { nz(t, .3, 0.72, sBus, { f: 300, fTo: 1400, q: 1.2, a: .1 }); },
    c_pierce: t => { nz(t, .12, 0.56, sBus, { f: 2400, fTo: 7000, q: 4, a: .02 }); osc('triangle', 2200, t, .08, 0.08, sBus, { to: 900 }); },
    c_fire: t => { nz(t, .5, 0.56, sBus, { f: 400, fTo: 2600, q: .8, a: .08, rev: .2 }); for (let i = 0; i < 8; i++) nz(t + Math.random() * .45, .02, 0.28, sBus, { f: 2500 + Math.random() * 4000, q: 5 }); osc('sawtooth', 90, t, .4, 0.112, sBus, { lp: 500, to: 160 }); },
    c_ice: t => { [2093, 2637, 3136, 3951].forEach((f, i) => bell(f, t + i * .04, .6, .05, sBus, 3.7, 1.4, .5)); nz(t, .3, .15, sBus, { f: 6000, q: 2, type: 'highpass', a: .05 }); },
    c_lightning: t => { nz(t, .35, .5, sBus, { f: 3000, fTo: 600, q: .5, a: .005 }); for (let i = 0; i < 5; i++) osc('square', 80 + Math.random() * 400, t + i * .03, .05, .07, sBus, { lp: 3000 }); osc('sawtooth', 60, t, .4, .12, sBus, { lp: 900, to: 40 }); },
    c_poison: t => { for (let i = 0; i < 6; i++) osc('sine', 300 + Math.random() * 300, t + i * .06, .1, 0.154, sBus, { to: 120 + Math.random() * 120 }); nz(t, .4, 0.264, sBus, { f: 700, q: 3, a: .1 }); },
    c_blood: t => { nz(t, .25, .3, sBus, { f: 500, fTo: 220, q: 2.5 }); osc('sine', 110, t, .35, .3, sBus, { to: 60 }); osc('sine', 98, t + .18, .3, .25, sBus, { to: 55 }); },
    c_shadow: t => { osc('sawtooth', 110, t, .6, 0.18, sBus, { lp: 600, lpTo: 200, to: 70, rev: .5 }); nz(t, .5, 0.36, sBus, { f: 400, fTo: 150, q: 2, a: .15, rev: .4 }); },
    c_light: t => { [0, 7, 12, 19].forEach((s, i) => bell(mtof(79 + s), t + i * .05, 1.1, .07, sBus, 2, .8, .6)); nz(t, .6, .06, sBus, { f: 7000, type: 'highpass', a: .25 }); },
    c_mech: t => { for (let i = 0; i < 4; i++) { nz(t + i * .07, .03, 0.54, sBus, { f: 3500, q: 6 }); osc('square', 220 - i * 30, t + i * .07, .04, 0.108, sBus, { lp: 1500 }); } osc('sawtooth', 70, t + .25, .2, 0.18, sBus, { lp: 600, to: 120 }); },
    c_arcane: t => { [0, 3, 7, 10, 14].forEach((s, i) => bell(mtof(72 + s), t + i * .045, .9, .06, sBus, 1.41, 2.2, .7)); osc('sine', 220, t, .8, .08, sBus, { to: 440, a: .2, rev: .5 }); },
    c_curse: t => { osc('sawtooth', 160, t, .8, .1, sBus, { to: 80, lp: 700, rev: .6 }); osc('sawtooth', 169, t, .8, .08, sBus, { to: 84, lp: 700 }); bell(mtof(54), t + .1, 1.2, .07, sBus, 1.07, 3, .7); },
    c_shield: t => { FX.block(t); },
    c_buff: t => { FX.buff(t); },
    c_heal: t => { FX.heal(t); },
    c_draw: t => { for (let i = 0; i < 3; i++) nz(t + i * .06, .08, 0.3, sBus, { f: 3200 + i * 400, fTo: 1800, q: 1.2 }); bell(1568, t + .15, .4, .05, sBus); },
    c_energy: t => { osc('sine', 330, t, .35, 0.196, sBus, { to: 990 }); osc('triangle', 660, t + .05, .3, 0.084, sBus, { to: 1980 }); bell(1760, t + .2, .5, .06, sBus); },
    i_slash: t => { nz(t, .09, .45, sBus, { f: 4200, fTo: 1600, q: 1.5 }); osc('sine', 200, t, .14, .4, sBus, { to: 80 }); },
    i_blunt: t => { thump(t, 1.1); nz(t, .2, .5, sBus, { f: 500, fTo: 120, type: 'lowpass' }); osc('square', 70, t, .1, .15, sBus, { lp: 500 }); },
    i_pierce: t => { nz(t, .06, .4, sBus, { f: 5000, q: 3 }); osc('triangle', 900, t, .1, .12, sBus, { to: 300 }); thump(t, .5); },
    i_fire: t => { thump(t, .7); nz(t, .4, .5, sBus, { f: 1800, fTo: 500, q: .5, rev: .3 }); for (let i = 0; i < 6; i++) nz(t + Math.random() * .3, .02, .25, sBus, { f: 3000 + Math.random() * 3000, q: 4 }); },
    i_ice: t => { thump(t, .6); [3136, 4186, 2637].forEach((f, i) => bell(f, t + i * .03, .5, .07, sBus, 5.1, 2, .4)); nz(t, .12, .4, sBus, { f: 6500, q: 1.5 }); },
    i_lightning: t => { nz(t, .25, .7, sBus, { f: 5000, fTo: 300, q: .4, a: .002 }); osc('sawtooth', 50, t, .35, .3, sBus, { lp: 800, to: 30 }); for (let i = 0; i < 4; i++) osc('square', 600 + Math.random() * 1500, t + i * .02, .03, .05, sBus); },
    i_poison: t => { thump(t, .5); for (let i = 0; i < 5; i++) osc('sine', 200 + Math.random() * 200, t + i * .05, .09, .09, sBus, { to: 600 }); nz(t, .25, .2, sBus, { f: 900, q: 4 }); },
    i_blood: t => { thump(t, .8); nz(t, .2, .4, sBus, { f: 800, fTo: 250, q: 2 }); nz(t + .05, .15, .2, sBus, { f: 400, q: 3 }); },
    i_shadow: t => { thump(t, .6); osc('sawtooth', 220, t, .3, .1, sBus, { to: 60, lp: 900 }); nz(t, .3, .25, sBus, { f: 600, fTo: 150, q: 1.5, rev: .4 }); },
    i_light: t => { thump(t, .5); bell(mtof(91), t, .7, .1, sBus, 2, 1.5, .5); bell(mtof(98), t + .05, .7, .08, sBus, 2, 1.5, .5); nz(t, .1, .3, sBus, { f: 6000, q: 1 }); },
    i_mech: t => { thump(t, .8); nz(t, .05, .5, sBus, { f: 4000, q: 5 }); osc('square', 140, t, .12, .15, sBus, { lp: 1200, to: 60 }); nz(t + .06, .05, .3, sBus, { f: 2500, q: 6 }); },
    i_arcane: t => { thump(t, .5); [0, 4, 7].forEach((s, i) => bell(mtof(84 + s), t + i * .02, .6, .08, sBus, 1.41, 3, .5)); },
    i_curse: t => { thump(t, .6); osc('sawtooth', 120, t, .5, .14, sBus, { to: 50, lp: 600, rev: .5 }); bell(mtof(49), t, .8, .08, sBus, 1.06, 4, .6); },
  });
  for (const k of ['slash', 'blunt', 'pierce', 'fire', 'ice', 'lightning', 'poison', 'blood', 'shadow', 'light', 'mech', 'arcane', 'curse']) FX['h_' + k] = t => { FX['i_' + k](t); FX.big(t + .01); };
  /* ───── 새 효과음: 적 공격·피격·사망, 방어막, UI, 보상, 등급별 카드 획득 ───── */
  Object.assign(FX, {
    eatk: (t, o) => {
      const big = o && o.big;
      nz(t, .22, .42, sBus, { f: 380, fTo: 2600, q: 1.4, a: .05 });
      osc('triangle', 260, t, .12, .08, sBus, { to: 140 });
      if (big) { osc('sawtooth', 85, t, .34, .24, sBus, { to: 38, lp: 420 }); nz(t + .04, .32, .38, sBus, { f: 650, fTo: 140, type: 'lowpass' }); }
    },
    ehurt: t => { thump(t, .9); nz(t, .13, .42, sBus, { f: 720, fTo: 240, q: 1.8 }); osc('sine', 270, t, .13, .14, sBus, { to: 115 }); nz(t + .04, .08, .16, sBus, { f: 380, q: 3 }); },
    phurt: t => {
      osc('sine', 115, t, .36, .85, sBus, { to: 44, glide: .28 });
      nz(t, .26, .48, sBus, { f: 820, fTo: 150, type: 'lowpass' });
      osc('triangle', 210, t, .1, .14, sBus, { to: 150 });
      nz(t + .06, .2, .11, sBus, { f: 1250, fTo: 680, q: 3, a: .035 }); // 짧은 숨
    },
    crit: t => { nz(t, .05, .6, sBus, { f: 6200, q: 1.5 }); osc('square', 1900, t, .07, .09, sBus, { to: 620, lp: 5000 }); FX.big(t + .01); bell(mtof(96), t + .02, .45, .07, sBus, 4.2, 2, .4); },
    shatter: t => {
      for (let i = 0; i < 10; i++) bell(2000 + R() * 4200, t + R() * .14, .25 + R() * .3, .045, sBus, 4.7 + R(), 2, .4);
      nz(t, .32, .48, sBus, { f: 5200, fTo: 2000, q: .8, type: 'highpass' });
      osc('triangle', 420, t, .2, .18, sBus, { to: 120 });
    },
    blockhit: t => {
      osc('square', 300, t, .08, .1, sBus, { to: 220, lp: 2000 });
      [690, 1150, 1730].forEach((f, i) => osc('sine', f, t, .32 - i * .06, .11 / (i + 1), sBus, { rev: .25 }));
      nz(t, .05, .33, sBus, { f: 3600, q: 2 }); thump(t, .4);
    },
    edie: t => {
      osc('sawtooth', 230, t, .62, .22, sBus, { to: 50, lp: 1500, lpTo: 200, glide: .55, rev: .3 });
      nz(t, .5, .34, sBus, { f: 620, fTo: 100, type: 'lowpass', rev: .4 });
      nz(t + .1, .42, .15, sBus, { f: 3200, fTo: 800, q: .6, rev: .45 });
      bell(mtof(88), t + .22, .7, .05, sBus); bell(mtof(81), t + .3, .8, .045, sBus);
    },
    bossdie: t => {
      FX.big(t);
      osc('sawtooth', 72, t, 2.8, .26, sBus, { to: 26, lp: 900, lpTo: 120, glide: 2.4, rev: .5 });
      osc('sawtooth', 72.8, t, 2.8, .2, sBus, { to: 27, lp: 800, glide: 2.4 });
      nz(t, 2.4, .55, sBus, { f: 700, fTo: 60, type: 'lowpass', rev: .6, a: .02 });
      nz(t + .6, 2.0, .22, sBus, { f: 5000, type: 'highpass', rev: .7, a: .05 });
      bell(mtof(36), t + .6, 3.5, .24, sBus, 1.4, 3, .8);
      [0, 7, 12, 16, 19, 24].forEach((s, i) => bell(mtof(72 + s), t + .9 + i * .09, 2.2, .07, sBus, 2, 1, .7));
    },
    ui: t => { osc('sine', 1800, t, .045, .07, sBus, { to: 1300 }); nz(t, .02, .04, sBus, { f: 6000, q: 3 }); },
    tab: t => { nz(t, .13, .14, sBus, { f: 900, fTo: 2600, q: 1.2, a: .02 }); osc('triangle', 700, t, .09, .06, sBus, { to: 1000 }); },
    legend: t => { for (let i = 0; i < 4; i++) nz(t + i * .035, .05, .13, sBus, { f: 1500 + i * 520, fTo: 900, q: .9 }); osc('triangle', 520, t + .12, .06, .04, sBus, { to: 760 }); },
    reward: t => {
      [67, 72, 76, 79].forEach((m, i) => { osc('sawtooth', mtof(m), t + i * .09, .32, .06, sBus, { lp: 1900, a: .02, rev: .3 }); bell(mtof(m + 12), t + i * .09, .5, .04, sBus, 2, 1); });
      [72, 76, 79, 84].forEach(m => osc('sawtooth', mtof(m), t + .38, .9, .045, sBus, { lp: 1600, lpTo: 700, a: .04, rev: .45 }));
      nz(t + .36, .7, .06, sBus, { f: 7000, type: 'highpass', a: .15, rev: .5 });
    },
    chest: t => {
      osc('sawtooth', 145, t, .36, .1, sBus, { to: 92, lp: 700, q: 4 });
      osc('sine', 120, t + .3, .16, .38, sBus, { to: 68 }); nz(t + .3, .1, .3, sBus, { f: 500, type: 'lowpass' });
      [0, 4, 7, 12, 16].forEach((s, i) => bell(mtof(79 + s), t + .38 + i * .05, 1.1, .06, sBus, 3.01, 1.4, .6));
      nz(t + .38, .8, .06, sBus, { f: 7000, type: 'highpass', a: .2, rev: .5 });
    },
    get1: t => { FX.card(t); bell(mtof(84), t + .05, .35, .06, sBus, 2, 1); },
    get2: t => { FX.card(t); bell(mtof(84), t + .05, .5, .07, sBus, 3.5, 1.4, .5); bell(mtof(91), t + .12, .6, .06, sBus, 3.5, 1.4, .5); nz(t + .05, .4, .07, sBus, { f: 7000, type: 'highpass', a: .1 }); },
    get3: t => {
      FX.card(t);
      [72, 76, 79, 84].forEach((m, i) => bell(mtof(m), t + .05 + i * .05, 1, .07, sBus, 2, 1.1, .55));
      [60, 64, 67].forEach(m => osc('triangle', mtof(m), t + .05, .9, .05, sBus, { a: .05, rev: .4 }));
    },
    get4: t => {
      FX.card(t);
      osc('sine', 300, t, .6, .1, sBus, { to: 1200, a: .1, rev: .4 });
      [79, 83, 86, 91, 95].forEach((m, i) => bell(mtof(m), t + .08 + i * .06, 1.4, .07, sBus, 3.01, 1.6, .6));
      bell(mtof(43), t + .1, 2.2, .16, sBus, 1.4, 2.5, .7);
      nz(t + .1, .9, .07, sBus, { f: 7500, type: 'highpass', a: .25, rev: .5 });
    },
    get5: t => {
      FX.card(t);
      osc('sine', 82, t, 1.3, .42, sBus, { to: 40, glide: 1 });
      [60, 64, 67, 72, 76].forEach(m => { osc('sawtooth', mtof(m), t + .05, 2.3, .035, sBus, { lp: 1300, a: .3, rev: .6 }); osc('sawtooth', mtof(m) * 1.006, t + .05, 2.3, .03, sBus, { lp: 1200, a: .35 }); osc('triangle', mtof(m + 12), t + .05, 2.1, .03, sBus, { a: .3, rev: .6 }); });
      [72, 76, 79, 84, 88, 91, 96, 100].forEach((m, i) => bell(mtof(m), t + .15 + i * .06, 1.6, .06, sBus, 3.01, 1.5, .7));
      nz(t + .1, 1.8, .09, sBus, { f: 7500, type: 'highpass', a: .4, rev: .6 });
    },
  });
  let lastT = {};
  function sfx(k, opt) {
    if (!FX[k]) k = /^[ih]_/.test(k) ? (k[0] === 'h' ? 'big' : 'hit') : /^c_/.test(k) ? 'card' : /^get/.test(k) ? 'get1' : k;
    const c = init(); if (!c || cfg.mute || !FX[k]) return;
    const t = now(); if (lastT[k] && t - lastT[k] < .035) return; lastT[k] = t;
    opt = opt || {};
    PV = 1 + (R() - .5) * .12;
    VV = (.9 + R() * .2) * (opt.v != null ? .6 + .6 * Math.max(0, Math.min(1, +opt.v || 0)) : 1);
    try {
      FX[k](t + .005, opt);
      // 작은 레이어 차이: 가끔 공기·마찰 소리를 덧댐
      if (R() < .45 && !/^(get|reward|win|lose|boss|bossdie|turn|chest)/.test(k)) nz(t + .005, .04 + R() * .07, .045, sBus, { f: 1500 + R() * 5000, q: 1 + R() * 3 });
    } catch (e) { }
    PV = 1; VV = 1;
  }

  /* ───── 배경음악 (실시간 생성) ───── */
  // 각 곡: 템포, 조(근음 MIDI), 음계, 화음 진행(음계 도수), 악기 구성
  const SC = { min: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], phr: [0, 1, 3, 5, 7, 8, 10], hmin: [0, 2, 3, 5, 7, 8, 11], lyd: [0, 2, 4, 6, 7, 9, 11], maj: [0, 2, 4, 5, 7, 9, 11] };
  /* 곡 설정
     bpm·root(근음 MIDI)·sc(음계)·prog(A구간 화음 진행)·progB(B구간, 8마디마다 A/B 교대)
     악기: pad 패드, choir 합창, bell 종, harp 하프(harpF 빠르게), pluck, guitar, pizz, cello 첼로 스타카토,
           str 현악 스타카토, brass 금관, timp 팀파니, bass(ost 오스티나토), arp 아르페지오
     선율: mel(밀도), voice(soft|flute|square|brass|bell|cello), bUp(B구간 옥타브 위)
     북: drum 0 없음, 1 가벼움, 2 전투, 3 보스, 4 상점, 5 부족 북, 6 행진, 7 심장 박동, 8 성긴 박
     once: 그 마디 수만 연주하고 패드만 남김 */
  const SONGS = {
    title: { bpm: 60, root: 50, sc: 'min', prog: [0, 5, 3, 4], progB: [5, 3, 0, 4], pad: .14, choir: .08, bell: .08, harp: .05, voice: 'flute', mel: .55, bass: .16, drum: 0 },
    map1: { gain: 1.2, bpm: 84, root: 57, sc: 'dor', prog: [0, 3, 6, 4], progB: [3, 4, 0, 6], pad: .09, pluck: .09, harp: .04, voice: 'soft', mel: .55, bass: .15, drum: 1, hat: .03 },
    map2: { gain: 1.3, bpm: 92, root: 55, sc: 'min', prog: [0, 6, 5, 6], progB: [3, 0, 4, 4], pad: .08, harp: .06, cello: .06, voice: 'flute', mel: .6, bass: .16, drum: 4 },
    map3: { bpm: 76, root: 52, sc: 'phr', prog: [0, 1, 6, 0], progB: [5, 1, 0, 4], pad: .1, choir: .08, bell: .07, voice: 'bell', mel: .45, bass: .17, drum: 1, hat: .025 },
    combat1: { bpm: 118, root: 52, sc: 'phr', prog: [0, 0, 5, 6], progB: [5, 6, 0, 1], pad: .07, bass: .24, ost: 1, drum: 2, arp: 2, str: .08, mel: .35, voice: 'square', hat: .05 },
    combat2: { bpm: 124, root: 50, sc: 'dor', prog: [0, 6, 5, 4], progB: [3, 4, 0, 0], pad: .06, bass: .22, ost: 1, cello: .1, drum: 2, hat: .05, str: .07, voice: 'brass', mel: .35, bUp: 1 },
    combat3: { bpm: 136, root: 47, sc: 'hmin', prog: [0, 5, 6, 4], progB: [3, 1, 4, 4], pad: .06, bass: .25, ost: 2, drum: 6, hat: .05, str: .09, choir: .06, timp: .2, voice: 'square', mel: .35 },
    elite1: { gain: 0.9, bpm: 126, root: 50, sc: 'hmin', prog: [0, 5, 3, 4], progB: [5, 1, 4, 4], pad: .07, bass: .26, ost: 1, drum: 2, arp: 2, str: .09, timp: .18, mel: .35, voice: 'square', hat: .06 },
    elite2: { gain: 0.85, bpm: 132, root: 48, sc: 'phr', prog: [0, 1, 0, 6], progB: [5, 1, 4, 0], pad: .06, bass: .26, ost: 2, drum: 3, hat: .06, brass: .08, cello: .1, voice: 'brass', mel: .35 },
    elite3: { bpm: 140, root: 46, sc: 'hmin', prog: [0, 4, 5, 1], progB: [3, 4, 0, 4], pad: .06, bass: .27, ost: 2, drum: 5, hat: .04, timp: .25, choir: .08, str: .1, voice: 'square', mel: .4 },
    boss_stag: { gain: 0.85, bpm: 128, root: 49, sc: 'hmin', prog: [0, 5, 1, 4], progB: [3, 5, 4, 4], pad: .09, bass: .28, ost: 2, drum: 3, arp: 3, str: .1, brass: .12, timp: .18, mel: .4, voice: 'brass', hat: .06 },
    boss_spider: { bpm: 140, root: 51, sc: 'phr', prog: [0, 1, 0, 1], progB: [5, 6, 1, 0], pad: .06, bass: .24, ost: 1, arp: 3, str: .1, pizz: .1, drum: 2, hat: .07, mel: .4, voice: 'square' },
    boss_treant: { bpm: 104, root: 45, sc: 'dor', prog: [0, 3, 0, 6], progB: [5, 4, 3, 4], pad: .1, bass: .24, drum: 5, hat: .03, timp: .25, cello: .12, choir: .08, mel: .45, voice: 'flute' },
    boss_king: { bpm: 120, root: 48, sc: 'hmin', prog: [0, 3, 4, 0], progB: [5, 3, 1, 4], pad: .08, bass: .26, ost: 1, brass: .16, drum: 6, hat: .05, timp: .22, choir: .07, mel: .4, voice: 'brass' },
    boss_serpent: { bpm: 112, root: 50, sc: 'phr', prog: [0, 1, 6, 1], progB: [3, 1, 0, 4], pad: .07, bass: .22, ost: 1, harp: .05, harpF: 1, cello: .1, drum: 2, hat: .05, mel: .55, voice: 'flute' },
    boss_colossus: { bpm: 96, root: 41, sc: 'min', prog: [0, 5, 6, 4], progB: [3, 4, 5, 4], pad: .1, bass: .3, ost: 2, drum: 5, hat: .03, timp: .3, brass: .14, choir: .1, mel: .35, voice: 'brass' },
    boss_god: { gain: 0.85, bpm: 138, root: 50, sc: 'lyd', prog: [0, 1, 4, 0], progB: [5, 1, 3, 4], pad: .08, bass: .26, ost: 1, choir: .12, brass: .12, bell: .08, drum: 3, hat: .05, timp: .2, arp: 2, mel: .4, voice: 'bell' },
    boss_weaver: { bpm: 130, root: 53, sc: 'hmin', prog: [0, 2, 5, 4], progB: [6, 5, 4, 4], pad: .07, bass: .25, ost: 1, harp: .06, harpF: 1, arp: 3, str: .1, drum: 2, hat: .06, mel: .4, voice: 'square' },
    boss_heart: { gain: 0.9, bpm: 150, root: 45, sc: 'hmin', prog: [0, 5, 1, 4], progB: [3, 6, 5, 4], pad: .09, bass: .3, ost: 2, drum: 7, hat: .06, timp: .3, choir: .14, brass: .16, str: .12, cello: .12, arp: 3, mel: .45, voice: 'brass', bUp: 1 },
    shop: { gain: 1.1, bpm: 100, root: 65, sc: 'lyd', prog: [0, 1, 0, 4], progB: [3, 4, 1, 4], pad: .06, bell: .09, pizz: .12, harp: .04, mel: .55, voice: 'soft', bass: .14, drum: 4, swing: .18 },
    rest: { gain: 1.3, bpm: 70, root: 55, sc: 'maj', prog: [0, 5, 3, 4], progB: [3, 0, 4, 4], pad: .11, guitar: .12, mel: .4, voice: 'flute', bass: .12, drum: 0, fire: 1 },
    event: { gain: 1.15, bpm: 72, root: 54, sc: 'dor', prog: [0, 1, 0, 6], progB: [3, 6, 4, 0], pad: .12, bell: .08, choir: .05, mel: .4, voice: 'flute', bass: .12, drum: 0 },
    ring: { bpm: 88, root: 54, sc: 'hmin', prog: [0, 1, 0, 5], progB: [3, 1, 4, 0], pad: .1, bell: .1, harp: .05, choir: .07, cello: .06, drum: 8, mel: .4, voice: 'bell', bass: .15 },
    win: { bpm: 112, root: 60, sc: 'maj', prog: [0, 3, 4, 0], pad: .1, brass: .1, harp: .06, choir: .08, timp: .2, bass: .15, drum: 0, mel: .7, voice: 'brass', once: 4 },
    lose: { gain: 1.2, bpm: 54, root: 45, sc: 'min', prog: [0, 5, 3, 4], progB: [5, 3, 4, 0], pad: .12, cello: .08, choir: .08, timp: .12, mel: .45, voice: 'flute', bass: .15, drum: 0 },
  };
  const ALIAS = { map: 'map1', combat: 'combat1', battle: 'combat1', elite: 'elite1', boss: 'boss_stag' };
  function resolve(name) {
    if (!name) return null;
    if (SONGS[name]) return name;
    if (ALIAS[name]) return ALIAS[name];
    const b = String(name).replace(/[_\d].*$/, '');
    if (SONGS[b]) return b;
    if (ALIAS[b]) return ALIAS[b];
    return 'map1';
  }
  function chordNotes(sg, deg, oct) { const sc = SC[sg.sc]; const n = i => { const d = deg + i; return sg.root + oct * 12 + sc[((d % 7) + 7) % 7] + Math.floor(d / 7) * 12; }; return [n(0), n(2), n(4), n(6)]; }
  function srng(seed) { let x = 7; for (let i = 0; i < seed.length; i++) x = (x * 31 + seed.charCodeAt(i)) >>> 0; x = x || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
  // 모티프: 2마디 분량. 칸(16분음표)마다 { o: 화음 기준 음계 도수 차, l: 길이 }
  function mkMotif(r, dens) {
    const out = [[], []]; let o = [0, 2, 4][(r() * 3) | 0];
    for (let b = 0; b < 2; b++) {
      const slots = [];
      for (let i = 0; i < 16; i += 2) {
        if (i === 0) { if (b === 0 || r() < .7) slots.push(i); continue; }
        if (r() < (i % 4 === 0 ? dens + .2 : dens * .55)) slots.push(i);
      }
      if (!slots.length) slots.push(0);
      slots.forEach((i, k) => {
        const nxt = k + 1 < slots.length ? slots[k + 1] : 16;
        if (k || b) o += [-2, -1, -1, 1, 1, 2, 0, 3, -3][(r() * 9) | 0];
        o = Math.max(-3, Math.min(9, o));
        out[b][i] = { o, l: nxt - i };
      });
    }
    const ks = Object.keys(out[1]).map(Number); const last = out[1][Math.max(...ks)];
    if (last) { last.o = [0, 2, 4, 7][(r() * 4) | 0]; last.l = Math.max(last.l, 4); }
    return out;
  }

  function startSong(name) {
    const sg = SONGS[name]; if (!sg) return null;
    const g = C.createGain(); g.gain.value = 0; g.connect(mBus); g.gain.setTargetAtTime(sg.gain || 1, now(), .8);
    const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500; lp.connect(g);
    const r = srng(name);
    const s = { name, sg, g, lp, step: 0, next: now() + .08, live: true, nodes: [], mA: mkMotif(r, sg.mel || .4), mB: mkMotif(r, Math.min(.85, (sg.mel || .4) + .12)) };
    if (sg.fire) { // 모닥불 타닥임
      const src = C.createBufferSource(); src.buffer = noiseBuf; src.loop = true; const f = C.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2500; const fg = C.createGain(); fg.gain.value = .012; src.connect(f).connect(fg).connect(lp); src.start(); s.nodes.push(src);
    }
    return s;
  }
  function stopSong(s, fast) {
    if (!s) return; s.live = false; const t = now();
    s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, fast ? .15 : .6);
    setTimeout(() => { s.nodes.forEach(n => { try { n.stop(); } catch (e) { } }); try { s.g.disconnect(); } catch (e) { } }, 4000);
  }
  // 16분음표 단위 스케줄
  function tick() {
    if (!cur || !C) return;
    const s = cur, sg = s.sg, sp = 60 / sg.bpm / 4;
    while (s.next < now() + .2) {
      schedStep(s, s.step, s.next, sp);
      s.step++; s.next += sp * (sg.swing && s.step % 2 ? 1 + sg.swing : sg.swing && s.step % 2 === 0 ? 1 - sg.swing : 1);
    }
  }
  // 음 하나에 비브라토
  function vib(o, t, dur, cents) { const l = C.createOscillator(), g = C.createGain(); l.frequency.value = 4.6 + R(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(cents, t + Math.min(.35, dur * .5)); l.connect(g).connect(o.detune); l.start(t); l.stop(t + dur + .05); }
  function lead(sg, m, t, len, d) {
    const v = sg.voice || (sg.drum >= 2 ? 'square' : 'soft'), L = Math.max(len, .12);
    if (v === 'square') osc('square', mtof(m + 12), t, L * 1.1, .045, d, { lp: 2600, lpTo: 1200, rev: .35 });
    else if (v === 'brass') { osc('sawtooth', mtof(m), t, L * 1.15, .055, d, { lp: 600, lpTo: 2400, a: .04, rev: .3 }); osc('sawtooth', mtof(m) * 1.005, t, L * 1.15, .04, d, { lp: 700, a: .05 }); }
    else if (v === 'flute') { const o = osc('sine', mtof(m + 12), t, L * 1.3, .085, d, { a: .05, rev: .45 }); vib(o, t, L * 1.3, 9); nz(t, .07, .018, d, { f: 2400, q: 2 }); osc('triangle', mtof(m + 24), t, L, .012, d, { a: .05 }); }
    else if (v === 'bell') bell(mtof(m + 24), t, Math.min(2.2, L * 3), .07, d, 3.5, 1.2, .5);
    else if (v === 'cello') { const o = osc('sawtooth', mtof(m - 12), t, L * 1.2, .07, d, { lp: 1100, a: .06, rev: .3 }); vib(o, t, L * 1.2, 12); }
    else { osc('sine', mtof(m + 12), t, L * 1.4, .09, d, { a: .02, rev: .45 }); osc('triangle', mtof(m + 24), t, L, .02, d, { a: .02 }); }
  }
  function pad(ch, t, barLen, v, d) {
    ch.slice(0, 3).forEach((m, k) => { [-7, 7].forEach(det => { const o = C.createOscillator(), g = C.createGain(), f = C.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = det + k; f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1300, t + barLen * .5); f.frequency.linearRampToValueAtTime(600, t + barLen); o.connect(f).connect(g).connect(d); const rv = C.createGain(); rv.gain.value = .4; g.connect(rv).connect(revIn); env(g, t, barLen * .3, v / 6, 1, v / 8, barLen * .18, t + barLen * .92); o.start(t); o.stop(t + barLen * 1.6); }); });
  }
  // 합창: 모음 '아'처럼 들리게 띠통과 필터 + 비브라토
  function choir(ch, t, barLen, v, d) {
    ch.slice(0, 3).forEach((m, k) => {
      const o = C.createOscillator(), o2 = C.createOscillator(), f = C.createBiquadFilter(), g = C.createGain();
      o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = mtof(m + 12); o2.frequency.value = mtof(m + 12) * 1.004;
      f.type = 'bandpass'; f.frequency.value = 760 + k * 170; f.Q.value = 1.3;
      o.connect(f); o2.connect(f); f.connect(g).connect(d); const rv = C.createGain(); rv.gain.value = .6; g.connect(rv).connect(revIn);
      env(g, t, barLen * .35, v, 1, v * .75, barLen * .2, t + barLen * .95);
      vib(o, t, barLen * 1.5, 10); o.start(t); o2.start(t); o.stop(t + barLen * 1.5); o2.stop(t + barLen * 1.5);
    });
  }
  function timp(m, t, v, d) { let f = mtof(m); while (f > 130) f /= 2; while (f < 60) f *= 2; osc('sine', f, t, 1.1, v, d, { to: f * .94, glide: .6, rev: .35 }); osc('sine', f * 1.5, t, .5, v * .25, d, { to: f * 1.42 }); nz(t, .08, v * .35, d, { f: 400, type: 'lowpass' }); }

  function schedStep(s, st, t, sp) {
    const sg = s.sg, d = s.lp, i16 = st % 16, bar = Math.floor(st / 16);
    const B = ((bar >> 3) & 1) === 1;
    const prog = B && sg.progB ? sg.progB : sg.prog;
    const deg = prog[bar % prog.length], ch = chordNotes(sg, deg, 0), sc = SC[sg.sc];
    const barLen = sp * 16, done = sg.once && bar >= sg.once, boost = B ? 1.15 : 1, hat = sg.hat || .04;
    // 패드: 마디마다 한 번
    if (i16 === 0 && sg.pad) pad(ch, t, barLen, sg.pad * (done ? .55 : 1), d);
    if (done) return;
    if (i16 === 0 && sg.choir && (B || bar % 2 === 0)) choir(ch, t, barLen * (B ? 1 : 2), sg.choir, d);
    // 베이스
    if (sg.bass) {
      const root = ch[0] - 12;
      if (sg.ost) { if (i16 % 2 === 0) osc('sawtooth', mtof(root + (sg.ost === 2 && i16 % 8 === 6 ? 12 : 0)), t, sp * 1.6, sg.bass * (i16 % 4 === 0 ? 1 : .7), d, { lp: 420, lpTo: 160, q: 3 }); }
      else if (i16 === 0 || i16 === 10 && R() < .6) osc('triangle', mtof(root), t, sp * 7, sg.bass, d, { a: .02 });
    }
    // 아르페지오 / 뜯는 소리
    if (sg.arp && (sg.arp >= 2 ? true : i16 % 2 === 0)) { const pat = [0, 1, 2, 3, 2, 1, 0, 2]; const m = ch[pat[(i16 >> (sg.arp >= 2 ? 0 : 1)) % 8]] + 12; osc(sg.arp >= 2 ? 'square' : 'triangle', mtof(m), t, sp * 1.8, (sg.arp >= 2 ? .032 : .06) * (i16 % 4 === 0 ? 1.3 : 1), d, { lp: sg.arp >= 3 ? 3200 : sg.arp >= 2 ? 2400 : 3000, lpTo: 700, rev: .25 }); }
    if (sg.harp && (sg.harpF || i16 % 2 === 0)) { const k = (sg.harpF ? i16 : i16 >> 1) % 8, up = B ? 7 - k : k; const m = ch[up % 4] + 12 * (1 + (up >> 2)); osc('triangle', mtof(m), t, .9, sg.harp, d, { lp: 4200, lpTo: 1400, a: .003, rev: .45 }); }
    if (sg.pluck && i16 % 2 === 0 && R() < .7) { const m = ch[(R() * 4) | 0] + 12; osc('triangle', mtof(m), t, sp * 3, sg.pluck * .6, d, { lp: 2600, lpTo: 500, rev: .3 }); }
    if (sg.guitar && i16 % 2 === 0) { const pat = [0, 2, 1, 3, 2, 1, 3, 2]; osc('sawtooth', mtof(ch[pat[(i16 >> 1) % 8]]), t, sp * 6, sg.guitar * .45, d, { lp: 1800, lpTo: 300, rev: .35 }); }
    if (sg.pizz && (i16 % 4 === 0 || i16 % 4 === 3 && R() < .3)) osc('triangle', mtof(ch[(i16 / 4 | 0) % 3] - (i16 % 8 ? 0 : 12)), t, sp * 1.5, sg.pizz, d, { lp: 1800 });
    // 첼로 스타카토: 8분음표, B구간은 더 촘촘
    if (sg.cello && (i16 % 2 === 0) && (B || i16 % 4 === 0 || i16 === 6)) { const pat = [0, 0, 2, 0, 1, 0, 2, 3]; const m = ch[pat[(i16 >> 1) % 8] % 3] - 12; osc('sawtooth', mtof(m), t, sp * 1.3, sg.cello * .5 * boost, d, { lp: 950, lpTo: 380, a: .01, rev: .2 }); }
    // 현악 스타카토 (전투)
    if (sg.str && (i16 % 4 === 2 || i16 % 8 === 7)) ch.slice(0, 3).forEach(m => osc('sawtooth', mtof(m + 12), t, sp * 1.2, sg.str * .4 * boost, d, { lp: 2200, lpTo: 900, rev: .2 }));
    // 금관: A구간은 2마디마다, B구간은 매 마디
    if (sg.brass && (i16 === 0 || i16 === 6) && (B || bar % 2 === 0)) ch.slice(0, 2).forEach(m => { osc('sawtooth', mtof(m), t, sp * (i16 ? 8 : 5), sg.brass * .6, d, { lp: 500, lpTo: 1600, a: .06, rev: .3 }); osc('sawtooth', mtof(m) * 1.004, t, sp * (i16 ? 8 : 5), sg.brass * .5, d, { lp: 500, a: .06 }); });
    // 팀파니: 첫 박, 4마디 끝에서 굴림
    if (sg.timp) { if (i16 === 0 && (B || bar % 2 === 0)) timp(ch[0], t, sg.timp, d); else if (bar % 4 === 3 && i16 >= 12) timp(ch[0], t, sg.timp * (.35 + (i16 - 12) * .12), d); }
    // 종소리 (조용한 곡)
    if (sg.bell && i16 % 8 === 0 && R() < .55) bell(mtof(ch[(R() * 4) | 0] + 24), t, 2.4, sg.bell, d, 3.5, 1.4, .55);
    // 선율: 곡마다 만든 모티프를 반복·변형 (A/B 구간 다른 모티프, 3·4마디째는 3도 위로)
    if (sg.mel) {
      const mot = (B ? s.mB : s.mA)[bar % 2], n = mot[i16];
      if (n && (i16 === 0 || R() < .9)) {
        let o = n.o + (bar % 4 >= 2 ? 2 : 0);
        if (R() < .12) o += R() < .5 ? 1 : -1;
        const p = deg + o; const m = sg.root + 12 + sc[((p % 7) + 7) % 7] + Math.floor(p / 7) * 12 + (B && sg.bUp ? 12 : 0);
        lead(sg, m, t, sp * n.l, d);
      }
    }
    // 북
    const dr = sg.drum;
    if (i16 === 0 && bar > 0 && bar % 8 === 0 && dr >= 2) drum('crash', t, .1, d);
    if (dr === 1) { if (i16 === 0 || i16 === 8) drum('low', t, .35, d); if (i16 % 4 === 2) drum('hat', t, hat, d); }
    else if (dr === 2) { if (i16 === 0 || i16 === 6 || i16 === 10) drum('kick', t, .55 * boost, d); if (i16 === 4 || i16 === 12) drum('snare', t, .3, d); if (i16 % 2 === 0) drum('hat', t, hat * (i16 % 4 ? .6 : 1), d); if (i16 === 14 && bar % 4 === 3) drum('tom', t, .35, d); }
    else if (dr === 3) { if (i16 % 4 === 0 || i16 === 6 || i16 === 14) drum('kick', t, .6 * boost, d); if (i16 === 4 || i16 === 12) drum('snare', t, .35, d); if (i16 % 2 === 0) drum('hat', t, hat, d); if (bar % 2 === 1 && i16 >= 12) drum('tom', t, .3 + (i16 - 12) * .05, d); if (i16 === 0 && bar % 4 === 0) drum('crash', t, .12, d); }
    else if (dr === 4) { if (i16 === 0 || i16 === 8) drum('low', t, .25, d); if (i16 === 4 || i16 === 12) drum('tick', t, .12, d); }
    else if (dr === 5) { if (i16 === 0 || i16 === 3 || i16 === 8) drum('low', t, .45 * boost, d); if (i16 === 10 || i16 === 13 || (B && i16 === 15)) drum('tom', t, .3, d); if (i16 === 12) drum('snare', t, .2, d); if (i16 % 4 === 2) drum('hat', t, hat, d); }
    else if (dr === 6) { if (i16 === 0 || i16 === 8) drum('kick', t, .5 * boost, d); if (i16 === 4 || i16 === 12) drum('snare', t, .32, d); if (i16 === 14 || i16 === 15) drum('snare', t, .12, d); if (i16 % 2 === 0) drum('hat', t, hat * .7, d); if (bar % 4 === 3 && i16 >= 8 && i16 % 2 === 1) drum('snare', t, .1 + (i16 - 8) * .02, d); }
    else if (dr === 7) { if (i16 === 0 || i16 === 3 || i16 === 8 || i16 === 11) drum('kick', t, (i16 % 8 ? .45 : .68) * boost, d); if (i16 === 4 || i16 === 12) drum('snare', t, .35, d); if (i16 % 2 === 0) drum('hat', t, hat, d); if (bar % 2 === 1 && i16 >= 12) drum('tom', t, .3 + (i16 - 12) * .05, d); if (i16 === 0 && bar % 4 === 0) drum('crash', t, .12, d); }
    else if (dr === 8) { if (bar % 2 === 0 && i16 === 0) drum('low', t, .38, d); if (bar % 2 === 0 && i16 === 3) drum('low', t, .22, d); if (i16 % 8 === 6 && R() < .4) drum('tick', t, .1, d); }
  }
  function drum(k, t, v, d) {
    d = d || cur.lp;
    if (k === 'kick') { osc('sine', 150, t, .32, v, d, { to: 42, glide: .12 }); nz(t, .02, v * .4, d, { f: 3000 }); }
    else if (k === 'low') { osc('sine', 90, t, .5, v, d, { to: 50, glide: .3, rev: .3 }); }
    else if (k === 'snare') { nz(t, .16, v, d, { f: 1800, q: .6, rev: .25 }); osc('triangle', 200, t, .08, v * .5, d, { to: 140 }); }
    else if (k === 'hat') nz(t, .04, v, d, { f: 8000, type: 'highpass' });
    else if (k === 'tom') osc('sine', 140, t, .3, v, d, { to: 70, rev: .3 });
    else if (k === 'crash') nz(t, 1.4, v, d, { f: 6000, type: 'highpass', rev: .6 });
    else if (k === 'tick') osc('square', 2400, t, .02, v * .4, d, { lp: 4000, rev: .3 });
  }
  function music(name) {
    name = resolve(name);
    if (!C) { want = name; return; }
    if (cur && cur.name === name) return;
    stopSong(cur); cur = name ? startSong(name) : null;
    if (!timer) timer = setInterval(tick, 40);
  }
  const SONG_KEYS = Object.keys(SONGS);

  // 브라우저는 첫 터치 전에 소리를 막습니다. 첫 입력에서 오디오를 깨웁니다.
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => init(), { once: false, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!C) return; if (document.hidden) C.suspend(); else C.resume(); });
  function level() { if (!an) return null; const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); let pk = 0, sq = 0; for (const v of d) { pk = Math.max(pk, Math.abs(v)); sq += v * v; } return { peak: pk, rms: Math.sqrt(sq / d.length), song: cur && cur.name, state: C.state }; }
  return { sfx, music, set, get cfg() { return cfg; }, init, level, songs: SONG_KEYS, fxKeys: () => Object.keys(FX) };
})();
