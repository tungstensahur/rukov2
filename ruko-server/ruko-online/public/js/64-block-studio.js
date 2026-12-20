/* ---------- v64: block coding for Ruko Studio ---------- */
/* The Code tab is block coding again. This file paints the editor: a searchable block palette with
   an Everyday / Advanced split, nested blocks, templates, plain-English explanations, undo/redo and
   a tutorial. It also carries the runtime for the newest blocks and the newest triggers, and it
   keeps games made with the old text language working by handling their uiText and while/until
   markers.

   Nothing here runs code typed by a player: every block is plain data, saved with the game and
   checked by the server's block sanitizer. */
(function () {
  if (window.RKBLOCK64) return;
  window.RKBLOCK64 = 1;

  const ge = () => { try { return typeof GE === 'undefined' ? null : GE; } catch (e) { return null; } };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = m => { try { typeof toast === 'function' ? toast(m, true) : console.log(m); } catch (e) {} };
  const clone = o => JSON.parse(JSON.stringify(o));
  const NUM = { min: -9999, max: 9999, step: 1 };
  const store = () => { try { return typeof ls !== 'undefined' ? ls : null; } catch (e) { return null; } };

  if (typeof BLK === 'undefined' || typeof HATD === 'undefined') return;

  /* ---------- 1-2. triggers, blocks, docs and conditions (loaded in 64-block-data.js) ---------- */
  const _b64x = window.RK64X || {};
  const SIMPLE = _b64x.SIMPLE || new Set();
  const DOC = _b64x.DOC || {};
  const HDOC = _b64x.HDOC || {};

  /* ---------- 3. helpers ---------- */
  const objKind = o => ({ label: 'Label', bar: 'Bar', panel: 'Panel', button: 'Button' }[o && o.ty] || 'Screen text');
  function objLabel(o, i) {
    if (!o) return 'Object';
    const typ = o.k === 'p' ? (((typeof TYPEINFO !== 'undefined' && TYPEINFO[o.t]) || [0, 'Platform'])[1])
      : o.k === 'c' ? 'Coin' : o.k === 's' ? 'Spawn' : o.k === 'w' ? 'Weapon' : o.k === 'u' ? objKind(o)
        : o.k === 'x' ? 'Effect' : o.k === 'n' ? 'Speaker' : 'Decoration';
    return (o.nm || typ) + (o.nm ? '' : ' ' + (i + 1));
  }
  function at(path) {
    const g = ge(); if (!g || !g.scripts) return null;
    const ps = String(path).split('.');
    let cur = g.scripts[+ps[0]];
    for (let i = 1; i < ps.length; i++) { if (cur == null) return null; cur = cur[ps[i]]; }
    return cur;
  }
  function keyOf(obj, key) {
    let c = obj;
    for (const k of String(key).split('.')) { if (c == null) return ''; c = c[k]; }
    return c == null ? '' : c;
  }
  function setKeyPath(obj, key, v) {
    const ks = String(key).split('.'); let c = obj;
    for (let i = 0; i < ks.length - 1; i++) { if (c == null) return; c = c[ks[i]]; }
    if (c != null) c[ks[ks.length - 1]] = v;
  }
  const mkBlock = t => Object.assign({ t }, clone((BLK[t] && BLK[t].d) || {}));
  const mkHat = t => ({ h: Object.assign({ t }, clone((HATD[t] && HATD[t].d) || {})), b: [] });
  function countBlocks(list) {
    return (list || []).reduce((a, b) => {
      if (!b) return a;
      let n = 1;
      if (b.t === 'rep' || b.t === 'forever' || b.t === 'ru' || b.t === 'whileVar') n += countBlocks(b.b);
      else if (b.t === 'if') n += countBlocks(b.y) + countBlocks(b.n);
      return a + n;
    }, 0);
  }
  function totalBlocks(scripts) { return (scripts || []).reduce((a, s) => a + countBlocks((s && s.b) || []), 0); }
  function recentList() { const s = store(); try { return s ? (s.get('ruko_brecent', []) || []) : []; } catch (e) { return []; } }
  function rememberRecent(id) { const s = store(); try { if (s) s.set('ruko_brecent', [id].concat(recentList().filter(x => x !== id)).slice(0, 8)); } catch (e) {} }
  function pushUndo() { try { if (typeof codeSnap === 'function') codeSnap(); } catch (e) {} ST.redo = []; }
  function saveDraw() { try { if (typeof codeSave === 'function') codeSave(); } catch (e) {} render(); }
  function changed(fn) { pushUndo(); fn(); saveDraw(); }
  function undo() {
    let has = false; try { has = typeof CUS !== 'undefined' && CUS && CUS.length > 0; } catch (e) {}
    if (!has) return say('Nothing to undo yet.');
    const g = ge(); if (g) ST.redo.push(JSON.stringify(g.scripts || []));
    try { if (typeof codeUndo === 'function') codeUndo(); else { g.scripts = JSON.parse(CUS.pop()); saveDraw(); } } catch (e) {}
  }
  function redo() {
    if (!ST.redo.length) return say('Nothing to redo.');
    const g = ge(); if (!g) return;
    try { if (typeof codeSnap === 'function') codeSnap(); } catch (e) {}
    g.scripts = JSON.parse(ST.redo.pop());
    saveDraw();
  }

  /* ---------- 4. field inputs ---------- */
  function inputsHTML64(b, fl, path) {
    const g = ge(); const all = (g && g.objs) || [];
    const tgt = at(path);
    let objs = all.map((o, i) => [o.u || '', objLabel(o, i)]);
    let empty = '(choose an object)';
    if (tgt && tgt.t === 'uiText') {
      objs = all.filter(o => o.k === 'u' && o.ty !== 'panel').map(o => [o.u || '', objLabel(o, all.indexOf(o))]);
      empty = '(choose a Label, Bar or Button)';
    } else if (tgt && tgt.t === 'uiShow') {
      objs = all.filter(o => o.k === 'u').map(o => [o.u || '', objLabel(o, all.indexOf(o))]);
      empty = '(choose a screen element)';
    } else if (path && String(path).endsWith('.h') && tgt && tgt.t === 'uiButton') {
      objs = all.filter(o => o.k === 'u' && o.ty === 'button').map(o => [o.u || '', objLabel(o, all.indexOf(o))]);
      empty = '(any screen button)';
    }
    return (fl || []).map(f => {
      const k = f[0], ty = f[1], op = f[2] || {};
      if (k === 't') return `<span class="bt">${E(ty)}</span>`;
      const v = keyOf(b, k);
      const a = `data-bp="${E(path)}" data-bk="${E(k)}"`;
      if (ty === 'text') {
        const max = op.max || 80;
        return `<input class="bi" ${a} value="${E(v)}" maxlength="${max}" placeholder="${E(op.ph || '')}" size="${Math.max(6, Math.min(20, String(v == null ? '' : v).length + 2))}">`;
      }
      if (ty === 'num') {
        const o2 = Object.assign({}, NUM, op);
        const nv = (v === '' || v == null || !isFinite(+v)) ? 0 : +v;
        return `<input class="bi n" type="number" ${a} value="${nv}" min="${E(o2.min)}" max="${E(o2.max)}" step="${E(o2.step || 1)}">`;
      }
      if (ty === 'col') return `<input class="bi c" type="color" ${a} value="${E(/^#[0-9a-f]{6}$/i.test(String(v || '')) ? v : '#ffffff')}">`;
      if (ty === 'sel') return `<select class="bi" ${a}>${(op.o || []).map(x => `<option value="${E(x[0])}" ${String(x[0]) === String(v) ? 'selected' : ''}>${E(x[1])}</option>`).join('')}</select>`;
      if (ty === 'obj') {
        const has = v !== '' && objs.some(x => x[0] === v);
        return `<select class="bi" ${a}><option value="">${E(empty)}</option>${v !== '' && !has ? `<option value="${E(v)}" selected>(missing or deleted object)</option>` : ''}${objs.map(x => `<option value="${E(x[0])}" ${x[0] === v ? 'selected' : ''}>${E(x[1])}</option>`).join('')}</select>`;
      }
      if (ty === 'asset') {
        const kind = op.kind || 'img';
        let items = [];
        try { items = (window.RKASSETS && RKASSETS.list ? RKASSETS.list() : []).filter(x => x.k === kind); } catch (e) {}
        const gid = (g && g.id) || '';
        const url = v ? ('/api/asset/' + encodeURIComponent(gid) + '/' + encodeURIComponent(v)) : '';
        return '<span class="rk-af"><select class="bi" ' + a + '><option value="">(choose ' + (kind === 'snd' ? 'a sound' : 'a picture') + ')</option>'
          + (v && !items.some(x => x.id == v) ? '<option value="' + E(v) + '" selected>(missing ' + (kind === 'snd' ? 'sound' : 'picture') + ')</option>' : '')
          + items.map(x => '<option value="' + E(x.id) + '" ' + (x.id == v ? 'selected' : '') + '>' + E(x.n || 'untitled') + '</option>').join('')
          + '</select><button type="button" class="rk-up" data-au="' + E(path) + '" data-ak="' + E(k) + '" data-kind="' + kind + '">＋ Upload</button>'
          + (url && kind === 'img' ? '<img class="rk-ap" src="' + E(url) + '" alt="">' : '') + '</span>';
      }
      return '';
    }).join('');
  }

  /* ---------- 5. the editor ---------- */
  const ST = { mode: 'simple', filter: 'all', redo: [], closed: {} };
  try { const sv = store() && store().get('ruko_b64', null); if (sv && sv.mode) ST.mode = sv.mode; } catch (e) {}
  function savePrefs() { try { const s = store(); if (s) s.set('ruko_b64', { mode: ST.mode }); } catch (e) {} }

  function blockHTML(b, path) {
    if (!b || !b.t) return '';
    const d = BLK[b.t];
    if (!d) {
      return `<div class="b64-unknown"><span>❔ Unknown block: <b>${E(b.t)}</b></span><span class="b64-acts"><button type="button" data-b64="bdel" data-path="${E(path)}" title="Delete">✕</button></span></div>`;
    }
    const fl = typeof d.f === 'function' ? d.f(b) : (d.f || []);
    const col = typeof catCol === 'function' ? catCol(d.c) : '#888888';
    const doc = DOC[b.t] || '';
    let inner = '';
    if (d.cont === 1) inner = `<div class="bl-in">${listHTML(b.b || [], path + '.b')}</div>`;
    else if (d.cont === 2) inner = `<div class="bl-in"><div class="bl-l">then</div>${listHTML(b.y || [], path + '.y')}<div class="bl-l">else</div>${listHTML(b.n || [], path + '.n')}</div>`;
    return `<div class="blk" style="--bc:${col}">
      <div class="bl-h">
        <span class="bl-i">${d.ic || '▪️'}</span>
        <span class="bl-f">${inputsHTML64(b, fl, path)}</span>
        <span class="b64-acts">
          <button type="button" data-b64="bup" data-path="${E(path)}" title="Move up" aria-label="Move block up">▲</button>
          <button type="button" data-b64="bdn" data-path="${E(path)}" title="Move down" aria-label="Move block down">▼</button>
          <button type="button" data-b64="bcopy" data-path="${E(path)}" title="Copy block" aria-label="Copy block">⧉</button>
          <button type="button" data-b64="bdel" data-path="${E(path)}" title="Delete block" aria-label="Delete block">✕</button>
        </span>
      </div>${inner}
    </div>`;
  }
  function listHTML(list, path) {
    return (list || []).map((b, i) => blockHTML(b, path + '.' + i)).join('')
      + `<button type="button" class="addb" data-b64="add" data-path="${E(path)}">＋ Add block</button>`;
  }
  function scriptHTML(s, i) {
    const h = s.h || {};
    const hd = HATD[h.t] || { ic: '❔', n: 'Script', f: [['t', 'When something happens']] };
    const fl = typeof hd.f === 'function' ? hd.f(h) : (hd.f || []);
    const folded = !!ST.closed[i];
    const body = folded ? '' : `<div class="b64-body">${s.off ? '<div class="b64-offnote">This script is off. Turn it back on with 🚫.</div>' : ''}${listHTML(s.b || [], i + '.b')}</div>`;
    return `<div class="b64-scr${s.off ? ' b64-isoff' : ''}${folded ? ' b64-folded' : ''}">
      <div class="blk hat b64-hat" style="--bc:#f0c010">
        <div class="bl-h">
          <span class="bl-i">${hd.ic || '❔'}</span>
          <span class="bl-f">${inputsHTML64(h, fl, i + '.h')}</span>
          <span class="b64-acts">
            <button type="button" data-b64="fold" data-i="${i}" title="${folded ? 'Unfold' : 'Fold'} this script" aria-label="${folded ? 'Unfold' : 'Fold'}">${folded ? '▸' : '▾'}</button>
            <button type="button" data-b64="off" data-i="${i}" title="${s.off ? 'Turn this script back on' : 'Turn this script off'}" aria-label="Turn script on or off">${s.off ? '🚫' : '👁'}</button>
            <button type="button" data-b64="sup" data-i="${i}" title="Move script up" aria-label="Move script up">▲</button>
            <button type="button" data-b64="sdn" data-i="${i}" title="Move script down" aria-label="Move script down">▼</button>
            <button type="button" data-b64="scopy" data-i="${i}" title="Copy script" aria-label="Copy script">⧉</button>
            <button type="button" data-b64="sdel" data-i="${i}" title="Delete script" aria-label="Delete script">✕</button>
          </span>
        </div>
      </div>${body}
    </div>`;
  }
  function emptyHTML(hasAny, sel) {
    if (hasAny) return `<div class="b64-empty"><div class="b64-empty-ic">🔎</div><b>No scripts in this view.</b><p>Try “All scripts”, or add a block to the selected object.</p><div class="b64-quick"><button type="button" data-b64="filter" data-f="all">Show all scripts</button><button type="button" class="pri" data-b64="new">＋ New script</button></div></div>`;
    return `<div class="b64-empty">
      <div class="b64-empty-ic">🧩</div>
      <b>Make your game come alive with blocks</b>
      <p>Blocks are easy to read like a sentence. The yellow top of a script says <i>when</i> it happens. The blocks under it say <i>what</i> happens.</p>
      <ol>
        <li><b>New script</b> — pick when it starts, like “When the game starts” or “When a player touches…”.</li>
        <li><b>Add block</b> — choose an action, like “Say a message” or “Change score”.</li>
        <li>Tap the boxes inside a block to change numbers, words, colours and objects.</li>
      </ol>
      <div class="b64-quick">
        <button type="button" class="pri" data-b64="new">＋ Start a script</button>
        <button type="button" data-b64="tpls">✨ Use a template</button>
        <button type="button" data-b64="help">❓ How it works</button>
      </div>
    </div>`;
  }

  function render() {
    const P = document.getElementById('cd');
    const g = ge();
    if (!P || !g) return false;
    style();
    g.scripts = Array.isArray(g.scripts) ? g.scripts : [];
    try { if (window.RKASSETS && RKASSETS.ensure) RKASSETS.ensure(); } catch (e) {}
    const list = g.scripts;
    const sel = (g.sel >= 0 && g.objs && g.objs[g.sel]) || null;
    const objCount = sel ? list.filter(s => s.h && s.h.o === sel.u).length : 0;
    const gameCount = list.filter(s => !(s.h && s.h.o)).length;
    let shown = list.map((s, i) => [s, i]);
    if (ST.filter === 'obj') shown = shown.filter(([s]) => sel && s.h && s.h.o === sel.u);
    else if (ST.filter === 'game') shown = shown.filter(([s]) => !(s.h && s.h.o));
    let canUndo = false; try { canUndo = typeof CUS !== 'undefined' && CUS && CUS.length > 0; } catch (e) {}
    const chips = [['all', 'All', list.length], ['obj', 'This object', objCount], ['game', 'Game', gameCount]];
    P.innerHTML = `<div id="b64">
      <div class="b64-top">
        <div class="b64-brand"><span class="b64-mark">🧩</span><div><b>Block code</b><small>${totalBlocks(list)} blocks · ${list.length}/40 scripts · ${Object.keys(BLK).length} kinds of block</small></div></div>
        <div class="b64-tools">
          <button type="button" class="pri b64-new" data-b64="new">＋ New script</button>
          <button type="button" data-b64="tpls">✨ Templates</button>
          <button type="button" data-b64="explain">📖 Explain</button>
          <button type="button" data-b64="help">❓ Help</button>
          <button type="button" class="b64-ico" data-b64="undo" title="Undo" aria-label="Undo" ${canUndo ? '' : 'disabled'}>↶</button>
          <button type="button" class="b64-ico" data-b64="redo" title="Redo" aria-label="Redo" ${ST.redo.length ? '' : 'disabled'}>↷</button>
        </div>
      </div>
      <div class="b64-bar">
        <div class="b64-chips">${chips.map(([k, n, c]) => `<button type="button" class="${ST.filter === k ? 'on' : ''}" data-b64="filter" data-f="${k}">${n} <em>${c}</em></button>`).join('')}</div>
        <span class="b64-sel">${sel ? `Selected: <b>${E(objLabel(sel, g.sel))}</b>` : 'Select an object in the view to target it'}</span>
      </div>
      ${shown.length ? `<div class="b64-list">${shown.map(([s, i]) => scriptHTML(s, i)).join('')}</div>` : emptyHTML(list.length > 0, sel)}
      <div class="b64-foot">💾 Saved with your game automatically · ▶ Test at the top plays it · Game made with blocks can do player, object, world, enemy, screen and sound things.</div>
    </div>`;
    return true;
  }

  /* ---------- 6. modals ---------- */
  function closeModals() { document.querySelectorAll('.b64-modal').forEach(m => m.remove()); }
  function modal(id, title, body, cls) {
    closeModals();
    const m = document.createElement('div');
    m.id = id; m.className = 'b64-modal' + (cls ? ' ' + cls : '');
    m.innerHTML = `<div class="b64-mbox"><div class="b64-mh"><b>${E(title)}</b><button type="button" class="b64-x" data-b64="close" aria-label="Close">✕</button></div><div class="b64-mb">${body}</div></div>`;
    m.addEventListener('click', e => { if (e.target === m) m.remove(); });
    document.body.appendChild(m);
    return m;
  }
  function triggerList() {
    const order = ['start', 'touch', 'release', 'near', 'timer', 'action', 'press', 'jump', 'land', 'fall', 'die', 'score', 'chatCmd', 'varReach', 'event', 'coin', 'hpBelow', 'uiButton'];
    const seen = new Set();
    const out = [];
    order.forEach(k => { if (HATD[k]) { seen.add(k); out.push([k, HATD[k].ic || '❔', HATD[k].n || k, HDOC[k] || '']); } });
    Object.keys(HATD).forEach(k => { if (!seen.has(k)) out.push([k, HATD[k].ic || '❔', HATD[k].n || k, HDOC[k] || '']); });
    return out;
  }
  function openTriggerPicker() {
    const all = triggerList();
    const m = modal('b64-trig', 'Start a new script', '<p class="b64-mnote">Pick <b>when</b> this script should run. You can add the actions under it next.</p><input class="b64-search" id="b64-tq" placeholder="Search when…" autocomplete="off"><div class="b64-grid" id="b64-tbody"></div>');
    const body = m.querySelector('#b64-tbody'), q = m.querySelector('#b64-tq');
    const draw = () => {
      const s = q.value.trim().toLowerCase();
      const its = all.filter(x => !s || (x[0] + ' ' + x[2] + ' ' + x[3]).toLowerCase().includes(s));
      body.innerHTML = its.map(x => `<button type="button" class="b64-pi" data-b64="pickTrigger" data-id="${E(x[0])}"><span class="b64-pi-ic">${x[1]}</span><span class="b64-pi-tx"><b>${E(x[2])}</b>${x[3] ? `<small>${E(x[3])}</small>` : ''}</span></button>`).join('') || '<p class="b64-mnote">Nothing matches that. Try “touch”, “timer” or “event”.</p>';
    };
    q.addEventListener('input', draw);
    draw();
    setTimeout(() => { try { q.focus(); } catch (e) {} }, 40);
  }
  function openBlockPalette(path) {
    const recent = recentList().filter(k => BLK[k]);
    let mode = ST.mode || 'simple';
    const m = modal('b64-pal', 'Add a block', `<div class="b64-modes">
        <button type="button" data-pmode="simple">🟢 Everyday</button>
        <button type="button" data-pmode="advanced">🔴 Advanced</button>
        <button type="button" data-pmode="all">All blocks</button>
      </div>
      <p class="b64-mnote" id="b64-phint"></p>
      <input class="b64-search" id="b64-pq" placeholder="Search blocks…" autocomplete="off">
      <div id="b64-pbody"></div>`, 'b64-wide');
    m.dataset.path = path;
    const q = m.querySelector('#b64-pq'), body = m.querySelector('#b64-pbody'), hint = m.querySelector('#b64-phint');
    const groups = CATS.map(c => ({ key: c[0], name: c[1], color: c[2], items: Object.keys(BLK).filter(k => BLK[k] && BLK[k].c === c[0]) }));
    const known = new Set(groups.map(g => g.key));
    const rest = Object.keys(BLK).filter(k => BLK[k] && !known.has(BLK[k].c));
    if (rest.length) groups.push({ key: 'more', name: 'More', color: '#64748b', items: rest });
    const drawModes = () => {
      m.querySelectorAll('[data-pmode]').forEach(b => b.classList.toggle('on', b.dataset.pmode === mode));
      hint.textContent = mode === 'simple' ? 'Everyday blocks first. Search is always across every block.'
        : mode === 'advanced' ? 'The advanced set: maths, rules, objects, AI and environment.' : 'Every block in the editor, grouped by what it does.';
    };
    const draw = () => {
      drawModes();
      const s = q.value.trim().toLowerCase();
      const want = k => s ? true : (mode === 'all' ? true : (mode === 'simple' ? SIMPLE.has(k) : !SIMPLE.has(k)));
      const item = (id, ic, n, doc, col) => `<button type="button" class="b64-pi" data-b64="pickBlock" data-id="${E(id)}" style="--bc:${col}"><span class="b64-pi-ic">${ic}</span><span class="b64-pi-tx"><b>${E(n)}</b>${doc ? `<small>${E(doc)}</small>` : ''}</span></button>`;
      let html = '';
      if (!s && recent.length && mode !== 'advanced') {
        const its = recent.filter(want);
        if (its.length) html += `<div class="b64-gh" style="--gc:#7fe08a">Recently used</div><div class="b64-grid">${its.map(k => item(k, BLK[k].ic || '▪️', BLK[k].n || k, DOC[k] || '', '#3a5a4a')).join('')}</div>`;
      }
      html += groups.map(g => {
        const its = g.items.filter(k => want(k) && (!s || (k + ' ' + (BLK[k].n || '') + ' ' + (DOC[k] || '') + ' ' + g.name).toLowerCase().includes(s)));
        if (!its.length) return '';
        return `<div class="b64-gh" style="--gc:${g.color}">${E(g.name)} <em>${its.length}</em></div><div class="b64-grid">${its.map(k => item(k, BLK[k].ic || '▪️', BLK[k].n || k, s || DOC[k] ? (DOC[k] || '') : (DOC[k] || ''), g.color)).join('')}</div>`;
      }).join('');
      body.innerHTML = html || `<p class="b64-mnote">${mode === 'simple' && !s ? 'No everyday blocks match. Switch to Advanced or All blocks.' : 'Nothing matches that search. Try “score”, “move”, “rain” or “event”.'}</p>`;
    };
    m.addEventListener('input', e => { if (e.target.id === 'b64-pq') draw(); });
    m.addEventListener('click', e => {
      const b = e.target.closest ? e.target.closest('[data-pmode]') : null;
      if (!b) return;
      mode = b.dataset.pmode; ST.mode = mode; savePrefs(); draw();
    });
    draw();
    setTimeout(() => { try { if (innerWidth > 900) q.focus(); } catch (e) {} }, 40);
  }
  function openExplain() {
    let html = '<p>No scripts yet. Add a script first, then press Explain to read it in plain words.</p>';
    try { if (typeof explainHTML === 'function') html = explainHTML(); } catch (e) {}
    modal('b64-exp', 'What your blocks do', `<p class="b64-mnote">A plain-English reading of every script in this game.</p><div class="b64-explain">${html}</div>`);
  }
  function openHelp() {
    modal('b64-help', 'How block code works', `
      <div class="b64-help">
        <div class="b64-hcard"><b>1. A script starts with “when”</b><p>A yellow block at the top says when the script runs: when the game starts, when someone touches something, every few seconds, when a key is pressed, and more.</p></div>
        <div class="b64-hcard"><b>2. Blocks under it are the actions</b><p>Press <b>＋ Add block</b> and pick an action. Each block is a sentence with small boxes inside. Tap a box to change a number, word, colour or object.</p></div>
        <div class="b64-hcard"><b>3. Use Everyday first, Advanced when ready</b><p>The palette opens on Everyday blocks such as Say, Wait, Score, Move and Win. Switch to Advanced for maths, variables, object behaviour, enemy AI and environment controls.</p></div>
        <div class="b64-hcard"><b>4. Loops and choices</b><p><b>Repeat</b>, <b>Repeat until</b>, <b>Repeat while</b> and <b>Forever</b> hold other blocks inside them. <b>If … then</b> has a <i>then</i> side and an <i>else</i> side. Put a <b>Wait</b> inside a Forever loop.</p></div>
        <div class="b64-hcard"><b>5. Things you can control</b><p>🧑 Player speed, jump, health, teleport · 🧊 Objects move, scale, fade, turn, show, clone · 🌍 Sky, fog, time of day, weather, brightness · 👹 Enemies chase, run, patrol, orbit · 🖥 HUD text, bars, labels, pictures · 🔊 Built-in and uploaded sounds · 📨 Events let one script wake another.</p></div>
        <div class="b64-hcard"><b>6. Make anything</b><p>Select an object in the 3D view to make object templates and recipes use it. Use <b>Templates</b> for ready-made scripts, <b>Explain</b> to read your game in plain English, and <b>↶ Undo</b> whenever you change your mind.</p></div>
        <p class="b64-mnote">Press <b>▶ Test</b> at the top of the Studio to play your game right away. Blocks save automatically with your game.</p>
      </div>`);
  }

  /* ---------- 7. templates (blueprints loaded in 64-block-templates.js) ---------- */
  const TPL = window.RK64TPL || [];

  function openTemplates() {
    const g = ge(); if (!g) return;
    const list = (g.objs || []).filter(o => o.k !== 'u');
    let selUid = '';
    try { if (g.sel >= 0 && g.objs[g.sel] && g.objs[g.sel].k !== 'u') selUid = g.objs[g.sel].u || ''; } catch (e) {}
    if (!selUid && list.length) selUid = list[0].u || '';
    const opts = list.map((o, i) => `<option value="${E(o.u || '')}" ${(o.u || '') === selUid ? 'selected' : ''}>${E(objLabel(o, (g.objs || []).indexOf(o)))}</option>`).join('');
    const body = `<p class="b64-mnote">Ready-made block scripts. Pick the object used by object templates, then add one. You can change every block after it is added.</p>
      <label class="b64-tlab">Object for object templates</label>
      <select id="b64-tobj" class="b64-tsel">${opts || '<option value="">(No objects yet — add one in the Toolbox)</option>'}</select>
      <div class="b64-grid" id="b64-tplist">${TPL.map(t => `<button type="button" class="b64-pi" data-b64="pickTpl" data-id="${E(t.id)}"><span class="b64-pi-ic">${t.ic}</span><span class="b64-pi-tx"><b>${E(t.n)}</b><small>${E(t.d)}</small></span></button>`).join('')}</div>`;
    modal('b64-tpl', 'Templates', body, 'b64-wide');
  }
  function applyTemplate(id) {
    const g = ge(); if (!g) return;
    const t = TPL.find(x => x.id === id); if (!t) return;
    const scripts = g.scripts || [];
    if (scripts.length + 1 > 40) return say('Up to 40 scripts per game.');
    const selEl = document.querySelector('#b64-tpl #b64-tobj');
    const uid = selEl ? selEl.value : '';
    if (t.obj && !uid) return say('Add an object in the Toolbox first, or pick one from the list.');
    if (totalBlocks(scripts) + 8 > 300) return say('Up to 300 blocks per game.');
    pushUndo();
    const made = t.make(uid).map(s => { try { if (s.fix) s.fix(s); } catch (e) {} const c = { h: s.h, b: s.b }; delete c.fix; return c; });
    made.forEach(s => scripts.push(s));
    saveDraw();
    say('Template added. Press ▶ Test to try it.');
  }

  /* ---------- 8. clicks and edits ---------- */
  document.addEventListener('click', e => {
    const el = e.target && e.target.closest ? e.target.closest('[data-b64]') : null;
    if (!el) return;
    const a = el.dataset.b64;
    const g = ge();
    if (a === 'close') { const m = el.closest('.b64-modal'); if (m) m.remove(); return; }
    if (a === 'new') { openTriggerPicker(); return; }
    if (a === 'tpls') { openTemplates(); return; }
    if (a === 'explain') { openExplain(); return; }
    if (a === 'help') { openHelp(); return; }
    if (a === 'undo') { undo(); return; }
    if (a === 'redo') { redo(); return; }
    if (!g) return;
    g.scripts = Array.isArray(g.scripts) ? g.scripts : [];
    if (a === 'filter') { ST.filter = el.dataset.f || 'all'; render(); return; }
    if (a === 'add') { openBlockPalette(el.dataset.path); return; }
    if (a === 'pickTrigger') {
      const k = el.dataset.id; const m = el.closest('.b64-modal'); if (m) m.remove();
      if (!HATD[k]) return;
      if (g.scripts.length >= 40) return say('Up to 40 scripts per game.');
      pushUndo();
      const s = mkHat(k);
      const sel = g.sel >= 0 ? g.objs[g.sel] : null;
      if ((k === 'touch' || k === 'release' || k === 'near') && sel) s.h.o = sel.u || '';
      if (k === 'uiButton' && sel && sel.k === 'u' && sel.ty === 'button') s.h.o = sel.u || '';
      g.scripts.push(s);
      ST.closed[g.scripts.length - 1] = false;
      ST.filter = 'all';
      saveDraw();
      return;
    }
    if (a === 'pickBlock') {
      const id = el.dataset.id; const m = el.closest('.b64-modal'); const path = m ? m.dataset.path : ''; if (m) m.remove();
      if (!BLK[id] || !path) return;
      if (totalBlocks(g.scripts) >= 300) return say('Up to 300 blocks per game.');
      const list = at(path);
      if (!Array.isArray(list)) return;
      pushUndo();
      list.push(mkBlock(id));
      rememberRecent(id);
      saveDraw();
      return;
    }
    if (a === 'pickTpl') { const id = el.dataset.id; applyTemplate(id); const m = el.closest('.b64-modal'); if (m) m.remove(); return; }
    if (a === 'fold') { const i = el.dataset.i; ST.closed[i] = !ST.closed[i]; render(); return; }
    if (a === 'off') { const i = +el.dataset.i; const s = g.scripts[i]; if (!s) return; changed(() => { s.off = !s.off; }); return; }
    if (a === 'sup' || a === 'sdn') {
      const i = +el.dataset.i, j = a === 'sup' ? i - 1 : i + 1;
      if (!g.scripts[i] || j < 0 || j >= g.scripts.length) return;
      changed(() => { const t = g.scripts[i]; g.scripts[i] = g.scripts[j]; g.scripts[j] = t; });
      return;
    }
    if (a === 'scopy') {
      const i = +el.dataset.i; const s = g.scripts[i]; if (!s) return;
      if (g.scripts.length >= 40) return say('Up to 40 scripts per game.');
      changed(() => { g.scripts.splice(i + 1, 0, clone(s)); });
      return;
    }
    if (a === 'sdel') {
      const i = +el.dataset.i; if (!g.scripts[i]) return;
      changed(() => { g.scripts.splice(i, 1); });
      return;
    }
    if (a === 'bup' || a === 'bdn') {
      const path = el.dataset.path || ''; const ps = path.split('.'); const idx = +ps.pop(); const list = at(ps.join('.'));
      if (!Array.isArray(list)) return;
      const j = a === 'bup' ? idx - 1 : idx + 1; if (j < 0 || j >= list.length) return;
      changed(() => { const t = list[idx]; list[idx] = list[j]; list[j] = t; });
      return;
    }
    if (a === 'bcopy') {
      const path = el.dataset.path || ''; const ps = path.split('.'); const idx = +ps.pop(); const list = at(ps.join('.'));
      if (!Array.isArray(list) || !list[idx]) return;
      if (totalBlocks(g.scripts) >= 300) return say('Up to 300 blocks per game.');
      changed(() => { list.splice(idx + 1, 0, clone(list[idx])); });
      return;
    }
    if (a === 'bdel') {
      const path = el.dataset.path || ''; const ps = path.split('.'); const idx = +ps.pop(); const list = at(ps.join('.'));
      if (!Array.isArray(list)) return;
      changed(() => { list.splice(idx, 1); });
      return;
    }
  });

  // A condition's number box appears or disappears when a second value is chosen.
  document.addEventListener('change', e => {
    const el = e.target && e.target.closest ? e.target.closest('#cd [data-bp][data-bk]') : null;
    if (!el || el.dataset.bk !== 'c.v2') return;
    setTimeout(() => { try { render(); } catch (x) {} }, 0);
  });

  /* ---------- 9. styles (loaded in 64-block-style.js) ---------- */
  function style() {}

  /* ---------- 10-11. runtime (loaded in 65-block-runtime.js) ---------- */

  /* ---------- 12. take over the Code tab ---------- */
  const prevRender = window.codeRender;
  window.codeRender = function () {
    try {
      if (ge() && document.getElementById('cd')) return render();
    } catch (e) { console.warn('Block code:', e); }
    return typeof prevRender === 'function' ? prevRender.apply(this, arguments) : undefined;
  };
  window.RKBLOCK64_API = { render, openBlockPalette, openTemplates, openHelp, TPL, SIMPLE, DOC };

  render();
})();
