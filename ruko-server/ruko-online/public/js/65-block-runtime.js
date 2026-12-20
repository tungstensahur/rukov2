/* ---------- v64 runtime: newest blocks and triggers, plus old text markers ---------- */
(function () {
  if (window.RK64RUN) return;
  window.RK64RUN = 1;
  /* ---------- 10. runtime: new blocks ---------- */
  const EVENTS = Object.create(null);
  let EV_SEQ = 0;
  const UI_CLICKS = Object.create(null);
  let UI_SEQ = 0, UI_LAST = 0, UI_LAST_UID = '';
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest ? e.target.closest('#rk-ui .rk-u-button[data-u]') : null;
    if (!b) return;
    const u = b.dataset.u || '';
    UI_SEQ += 1; UI_CLICKS[u] = UI_SEQ; UI_LAST = UI_SEQ; UI_LAST_UID = u;
  }, true);

  const MARKER = /^@rk(while|until)\s+(.+)$/;
  function skVal(v, X) {
    try { if (typeof SKX !== 'undefined' && SKX.val) return +SKX.val(v, X) || 0; } catch (e) {}
    return 0;
  }
  function condTextTrue(txt, X) {
    const s = String(txt || '').trim();
    const ch = /^chance\s+(-?\d+(?:\.\d+)?)$/i.exec(s);
    if (ch) return Math.random() * 100 < +ch[1];
    const m = /^(\w+)\s*(>=|<=|!=|==|=|>|<)\s*(\w+|-?\d+(?:\.\d+)?)$/.exec(s);
    if (!m) return false;
    const a = skVal(m[1], X);
    const isN = /^-?\d/.test(m[3]);
    const b = isN ? +m[3] : skVal(m[3], X);
    const o = m[2] === '==' ? '=' : m[2];
    return o === '>' ? a > b : o === '<' ? a < b : o === '>=' ? a >= b : o === '<=' ? a <= b : o === '!=' ? Math.abs(a - b) > 0.001 : Math.abs(a - b) < 0.001;
  }
  function applyText(u, raw, X) {
    if (!u) return;
    try {
      if (window.RKGK && typeof RKGK.setText === 'function') { RKGK.setText(u, raw); return; }
    } catch (e) {}
    const g = window.RKGAME;
    const o = g && g.objs && g.objs.find(x => x && x.u === u);
    if (o) o.tx = raw;
    try {
      const el = document.querySelector('#rk-ui .rk-u[data-u="' + String(u).replace(/"/g, '\\"') + '"]');
      if (el) {
        const sp = el.querySelector('span');
        if (el.classList.contains('rk-u-bar') && sp) sp.textContent = String(raw == null ? '' : raw);
        else el.textContent = String(raw == null ? '' : raw);
      }
    } catch (e) {}
  }
  function applyShow(u, on, X) {
    if (!u) return;
    try { if (window.RKGK && typeof RKGK.setShown === 'function') { RKGK.setShown(u, on); return; } } catch (e) {}
    const g = window.RKGAME;
    const o = g && g.objs && g.objs.find(x => x && x.u === u);
    if (o) o.hid = !on;
    try {
      const el = document.querySelector('#rk-ui .rk-u[data-u="' + String(u).replace(/"/g, '\\"') + '"]');
      if (el) el.style.display = on ? '' : 'none';
    } catch (e) {}
  }
  const TIME = {
    dawn: { sky: '#ffb36b', fog: '#ffcf9e', light: 0.85 },
    day: { sky: '#8fd3ff', fog: '#bfe9ff', light: 1 },
    sunset: { sky: '#ff7b6b', fog: '#ffb07a', light: 0.72 },
    night: { sky: '#0b1030', fog: '#1b2550', light: 0.34 }
  };
  const RC = {
    note63: null,
    timeOfDay(X, b) {
      const S = X.S, f = TIME[b.k] || TIME.day;
      if (!S) return;
      if (S.background && S.background.set) S.background.set(f.sky);
      if (S.fog && S.fog.color) S.fog.color.set(f.fog);
      try {
        if (S.traverse) S.traverse(o => {
          if (!o.isLight) return;
          if (o.userData.rkI0 == null) o.userData.rkI0 = o.intensity;
          o.intensity = o.userData.rkI0 * f.light;
        });
      } catch (e) {}
      const g = window.RKGAME; if (g) { g.sky = f.sky; }
    },
    fogDist(X, b) {
      const S = X.S, T = X.THREE; if (!S) return;
      const near = Math.max(1, +b.near || 25), far = Math.max(near + 1, +b.far || 120);
      if (!S.fog && T && S.background && S.background.isColor) S.fog = new T.Fog(S.background.getHex(), near, far);
      if (S.fog) { S.fog.near = near; S.fog.far = far; }
    },
    voidY(X, b) {
      const n = +b.n; if (!isFinite(n)) return;
      try { if (window.RKGAME) window.RKGAME.killY = n; if (X) X.killY = n; } catch (e) {}
    },
    setHealth(X, b) {
      const ST = X.ST; if (!ST || ST.dead) return;
      ST.hp = Math.max(1, Math.min(ST.mx || 100, Math.round(+b.n || 100)));
      try { if (X.hud) X.hud(); } catch (e) {}
    },
    explode(X, b) {
      const e = b.o && X.ent ? X.ent[b.o] : null;
      const c = e && X.entPos ? X.entPos(e) : { x: X.p.x, y: X.p.y + 1, z: X.p.z };
      try { if (X.burst) X.burst(c, '#ff9a3c'); } catch (x) {}
      try { if (X.beep) X.beep('boom'); } catch (x) {}
      try { if (typeof rkShake === 'function') rkShake(0.45); } catch (x) {}
      const radius = Math.max(1, +b.r || 10), dmg = Math.max(0, +b.n || 0);
      if (dmg > 0 && X.ST && !X.ST.dead) {
        const d = Math.hypot(c.x - X.p.x, c.z - X.p.z, c.y - (X.p.y + 1));
        if (d <= radius) {
          X.ST.hp = Math.max(0, (X.ST.hp | 0) - dmg);
          try { if (X.hud) X.hud(); } catch (x) {}
          const vx = X.p.x - c.x, vz = X.p.z - c.z, len = Math.hypot(vx, vz) || 1;
          const push = Math.min(6, radius * 0.25);
          X.p.x += (vx / len) * push; X.p.z += (vz / len) * push;
          X.p.vy = Math.max(X.p.vy || 0, 6);
          if (X.ST.hp <= 0) {
            X.ST.dead = true;
            try { if (X.rsp) X.rsp(); } catch (x) {}
            X.ST.hp = X.ST.mx;
            try { if (X.hud) X.hud(); } catch (x) {}
          }
        }
      }
    },
    emit(X, b) {
      const name = String(b.m || '').trim().slice(0, 30);
      if (!name) return;
      EV_SEQ += 1; EVENTS[name] = EV_SEQ;
    },
    uiText(X, b) { applyText(b.o, b.m, X); },
    uiShow(X, b) { applyShow(b.o, b.on !== 'hide', X); },
    silence(X, b, run, now, prevRun) {
      try { if (typeof window.RKSTOPSOUND === 'function') window.RKSTOPSOUND(); } catch (e) {}
      try { if (typeof prevRun === 'function') prevRun({ t: 'musicStop' }, run, now, X); } catch (e) {}
    }
  };

  /* ---------- 11. runtime hook ---------- */
  try {
    if (typeof SKX !== 'undefined' && SKX) {
      const prevRun = typeof SKX.run === 'function' ? SKX.run.bind(SKX) : null;
      if (prevRun) {
        SKX.run = function (b, run, now, X) {
          if (b && b.t === 'note') {
            const m = MARKER.exec(String(b.m || ''));
            if (m) {
              const ok = condTextTrue(m[2], X);
              if (m[1] === 'while' ? !ok : ok) {
                try { if (run && run.stack && run.stack.length) run.stack.pop(); } catch (e) {}
              }
              return;
            }
          }
          const f = b && RC[b.t];
          if (f) { try { f(X || {}, b, run, now, prevRun); } catch (e) {} return; }
          return prevRun(b, run, now, X);
        };
      }
      const prevTrig = typeof SKX.trig === 'function' ? SKX.trig.bind(SKX) : null;
      SKX.trig = function (s, st, t, X) {
        const h = (s && s.h) || {};
        if (h.t === 'event') {
          const cur = EVENTS[h.m];
          if (cur && st.k_ev !== cur) { st.k_ev = cur; return 1; }
          return 0;
        }
        if (h.t === 'coin') {
          const got = X && X.got ? (X.got | 0) : 0;
          if (st.k_got == null) { st.k_got = got; return 0; }
          if (got > st.k_got) { st.k_got = got; return 1; }
          if (got < st.k_got) st.k_got = got;
          return 0;
        }
        if (h.t === 'hpBelow') {
          const hp = X && X.ST ? (X.ST.hp | 0) : 0, th = +h.n || 25;
          if (hp > 0 && hp < th) { if (!st.k_hp) { st.k_hp = 1; return 1; } }
          else if (hp >= th + 5 || hp <= 0) st.k_hp = 0;
          return 0;
        }
        if (h.t === 'uiButton') {
          const cur = h.o ? UI_CLICKS[h.o] : UI_LAST;
          if (cur && st.k_ui !== cur) { st.k_ui = cur; return 1; }
          return 0;
        }
        return prevTrig ? prevTrig(s, st, t, X) : 0;
      };
      SKX.__rk64 = 1;
    }
  } catch (e) { console.warn('Block code: runtime hook failed', e); }

})();
