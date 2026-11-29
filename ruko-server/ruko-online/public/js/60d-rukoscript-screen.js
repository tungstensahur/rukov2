/* ---------- v60d: RukoScript, words for the screen ---------- */
/* Part four of the language: changing what a label, button or bar on the screen says, while the
   game is running. A label placed from the Toolbox shows whatever was typed into it, which is fine
   until the game has something to say. "text" changes those words, and anything in {curly braces}
   is filled in every frame, so one line can count coins, show health or read a variable.

   This is its own file so the main command table stays as it was: the language is loaded in order
   and this one only adds to it. It hooks the game runtime the same way the other add-ons do, with
   one case in front of SKX.run. Everything is guarded, so a missing piece changes nothing else. */
(function () {
  if (!window.RKS || !window.RKS.CMD || window.RKS.SCREENTEXT) return;
  window.RKS.SCREENTEXT = 1;
  const R = window.RKS;
  const ge = R.ge, Q = R.Q;

  /* ---------- 6a. what a screen element is called ---------- */
  // A label, bar, panel or button is called by the Name typed into the Explorer. With no name it is
  // called by its kind and its number among the others of that kind: label, label2, bar, button3.
  // "ui3" means the third screen element of any kind, and the words it already shows also work.
  const screens = () => {
    const g = ge();
    return ((g && g.objs) || []).filter(o => o && o.k == 'u');
  };
  const kindOf = o => (o && o.ty) || 'label';
  function uiName(o) {
    if (!o) return 'label';
    const nm = String(o.nm || '').replace(/\s+/g, '_');
    if (nm) return nm;
    const same = screens().filter(x => kindOf(x) == kindOf(o));
    return kindOf(o) + (same.length > 1 ? same.indexOf(o) + 1 : '');
  }
  const uiNames = () => screens().filter(o => kindOf(o) != 'panel').map(uiName);
  const byUid = u => screens().find(o => o.u === u) || null;
  function uiOf(tok) {
    const g = ge();
    const list = screens();
    const t = String(tok == null ? '' : tok).trim();
    if (!t) {
      // Nothing named: whatever is selected, or the only thing on the screen with words on it.
      const s = g && g.sel >= 0 && g.objs ? g.objs[g.sel] : null;
      if (s && s.k == 'u') return s.u;
      const wordy = list.filter(o => kindOf(o) != 'panel');
      return wordy.length == 1 ? wordy[0].u : null;
    }
    if (/^(this|selected)$/i.test(t)) {
      const s = g && g.sel >= 0 && g.objs ? g.objs[g.sel] : null;
      return s && s.k == 'u' ? s.u : null;
    }
    const byId = list.find(o => o.u === t);
    if (byId) return byId.u;
    const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const want = norm(t);
    const byNm = list.find(o => norm(o.nm) === want);
    if (byNm) return byNm.u;
    const m = want.match(/^(label|text|bar|panel|button)(\d*)$/);
    if (m) {
      const same = list.filter(o => kindOf(o) == (m[1] == 'text' ? 'label' : m[1]));
      const pick = m[2] ? same[+m[2] - 1] : same[0];
      if (pick) return pick.u;
    }
    const mu = want.match(/^ui(\d+)$/);
    if (mu && list[+mu[1] - 1]) return list[+mu[1] - 1].u;
    const byWords = list.find(o => norm(o.tx) === want);
    if (byWords) return byWords.u;
    return null;
  }

  /* ---------- 6b. the word itself ---------- */
  const TEXT = {
    args: '[label] "new text"',
    doc: 'Change what a screen label, button or bar says. {score}, {coins}, {hp}, {kills}, {time} and {A} to {F} fill themselves in while the game runs.',
    map: a => {
      const first = a[0] || '';
      const named = !!first && !/^"/.test(first);
      const u = uiOf(named ? first : '');
      if (!u) {
        const list = uiNames();
        if (named) return { err: 'I cannot find a screen element called "' + first + '". ' + (list.length ? 'This game has: ' + list.join(', ') + '.' : 'Add one from the Toolbox (UI, then Label) first.') };
        return { err: 'There is more than one screen element, so say which one: ' + (list.join(', ') || 'label') + '.' };
      }
      const o = byUid(u);
      if (o && kindOf(o) == 'panel') return { err: 'A panel has no words of its own. Put a Label on the panel and change that instead.' };
      return { o: u, m: (named ? a.slice(1) : a).join(' ').replace(/"/g, '').slice(0, 60) };
    },
    out: b => 'text ' + uiName(byUid(b.o)) + ' "' + Q(b.m || '') + '"',
    t: 'uiText'
  };
  // Words people reach for first.
  R.CMD.text = TEXT;
  R.CMD.settext = TEXT;
  R.CMD.caption = TEXT;
  R.CMD.uitext = TEXT;
  R.uiOf = uiOf;
  R.uiName = uiName;
  R.uiNames = uiNames;

  /* ---------- 6c. the runtime ---------- */
  // The screen is drawn by the game kit, which remembers each element and fills in {values}, so the
  // block only hands it the new words. If the kit is not there yet the words go on the game object,
  // which is what the kit draws from anyway.
  function apply(b) {
    const u = b && b.o;
    if (!u) return;
    try {
      const K = window.RKGK;
      if (K && typeof K.setText === 'function') { K.setText(u, b.m); return; }
      const g = ge();
      const o = g && g.objs && g.objs.find(x => x && x.u === u);
      if (o) o.tx = b.m;
    } catch (e) {}
  }
  function install() {
    if (typeof SKX === 'undefined' || !SKX || typeof SKX.run !== 'function') return false;
    if (SKX.__rkText) return true;
    const prev = SKX.run.bind(SKX);
    SKX.run = function (b, run, now, X) {
      if (b && b.t === 'uiText') { apply(b); return; }
      return prev(b, run, now, X);
    };
    SKX.__rkText = 1;
    return true;
  }
  try { install(); } catch (e) {}
  [140, 500, 1200, 2500, 5000].forEach(t => setTimeout(install, t));
})();
