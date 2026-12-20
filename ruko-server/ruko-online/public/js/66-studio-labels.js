/* ---------- v66: Studio tab names and Explorer trigger names ---------- */
(function () {
  if (window.RK66LABELS) return;
  window.RK66LABELS = 1;
  var SN = {
    start: 'When started', touch: 'When touched', timer: 'Every N seconds', jump: 'When jumping',
    land: 'When landing', die: 'When dying', fall: 'When falling', score: 'When scoring',
    near: 'When near', release: 'When released', press: 'When a key is pressed',
    action: 'When action pressed', chatCmd: 'When chat command typed', varReach: 'When variable reaches',
    event: 'When event sent', coin: 'When a coin is picked up', hpBelow: 'When health is low',
    uiButton: 'When screen button clicked'
  };
  function patch() {
    try {
      document.querySelectorAll('.stu-ribbon [data-tab="code"]').forEach(function (b) {
        if (b.textContent !== '🧩 Blocks') b.textContent = '🧩 Blocks';
      });
      document.querySelectorAll('.stu-tabs [data-tab="code"]').forEach(function (b) {
        if (b.textContent !== 'Blocks') b.textContent = 'Blocks';
      });
      document.querySelectorAll('.stu-pn[data-p="code"] > .stu-h').forEach(function (h) {
        if (h.textContent !== 'Block code') h.textContent = 'Block code';
      });
      var scr = (typeof GE !== 'undefined' && GE && GE.scripts) || [];
      document.querySelectorAll('#exl [data-sc]').forEach(function (d) {
        var j = +d.dataset.sc || 0, s = scr[j];
        if (!s) return;
        var name = SN[(s.h || {}).t] || 'Script';
        var want = name + ' ' + (j + 1);
        var last = d.lastChild;
        if (last && last.nodeType === 3) { if (last.nodeValue.trim() !== want) last.nodeValue = ' ' + want; }
        else if (d.textContent.trim() !== '📜 ' + want) { d.innerHTML = '<span>📜</span> ' + want; }
      });
    } catch (e) {}
  }
  function boot() {
    patch();
    try {
      new MutationObserver(function () { patch(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
