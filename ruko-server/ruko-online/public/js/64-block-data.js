/* ---------- v64 data: new triggers, blocks, docs and condition fields ---------- */
(function () {
  if (window.RK64DATA) return;
  window.RK64DATA = 1;
  if (typeof BLK === 'undefined' || typeof HATD === 'undefined') return;

  const NEW_HATS = {
    event: { ic: '📨', n: 'When an event is sent…', f: [['t', 'When event '], ['m', 'text', { ph: 'doorOpen' }], ['t', ' is sent']], d: { m: 'event1' } },
    coin: { ic: '🪙', n: 'When a coin is picked up', f: [['t', 'When the player picks up a coin']], d: {} },
    hpBelow: { ic: '❤️', n: 'When health drops below…', f: [['t', 'When player health is below '], ['n', 'num', { min: 1, max: 500, step: 5 }]], d: { n: 25 } },
    uiButton: { ic: '🖱️', n: 'When a screen button is clicked…', f: [['t', 'When screen button '], ['o', 'obj'], ['t', ' is clicked']], d: { o: '' } }
  };
  Object.keys(NEW_HATS).forEach(k => { if (!HATD[k]) HATD[k] = NEW_HATS[k]; });

  const NEW_BLOCKS = {
    timeOfDay: {
      c: 'world', ic: '🌅', n: 'Set time of day',
      f: [['t', 'Set time of day to '], ['k', 'sel', { o: [['dawn', 'Dawn'], ['day', 'Day'], ['sunset', 'Sunset'], ['night', 'Night']] }]],
      d: { k: 'day' }
    },
    fogDist: {
      c: 'world', ic: '🌫', n: 'Set fog distance',
      f: [['t', 'Set fog from '], ['near', 'num', { min: 1, max: 400, step: 5 }], ['t', ' to '], ['far', 'num', { min: 2, max: 900, step: 10 }], ['t', ' studs']],
      d: { near: 25, far: 120 }
    },
    voidY: {
      c: 'world', ic: '🕳', n: 'Set fall limit (void height)',
      f: [['t', 'Respawn the player below height '], ['n', 'num', { min: -200, max: 50, step: 1 }]],
      d: { n: -20 }
    },
    setHealth: {
      c: 'player', ic: '❤️', n: 'Set player health (PVP)',
      f: [['t', 'Set player health to '], ['n', 'num', { min: 1, max: 500, step: 5 }]],
      d: { n: 100 }
    },
    explode: {
      c: 'enemies', ic: '💣', n: 'Explode at an object',
      f: [['t', 'Explode at '], ['o', 'obj'], ['t', ' radius '], ['r', 'num', { min: 1, max: 60, step: 1 }], ['t', ' damage '], ['n', 'num', { min: 0, max: 500, step: 5 }]],
      d: { o: '', r: 10, n: 35 }
    },
    emit: {
      c: 'events', ic: '📨', n: 'Send an event',
      f: [['t', 'Send event named '], ['m', 'text', { ph: 'doorOpen' }]],
      d: { m: 'event1' }
    },
    uiText: {
      c: 'hud', ic: '✏️', n: 'Change screen text',
      f: [['t', 'Set screen text of '], ['o', 'obj'], ['t', ' to '], ['m', 'text', { ph: 'Score: {score}' }]],
      d: { o: '', m: '' }
    },
    uiShow: {
      c: 'hud', ic: '👁', n: 'Show or hide screen element',
      f: [['t', 'Turn '], ['o', 'obj'], ['on', 'sel', { o: [['show', 'visible'], ['hide', 'hidden']] }]],
      d: { o: '', on: 'show' }
    },
    silence: { c: 'sound', ic: '🔇', n: 'Stop all sounds', f: [['t', 'Stop all music and sounds']], d: {} }
  };
  Object.keys(NEW_BLOCKS).forEach(k => { if (!BLK[k]) BLK[k] = NEW_BLOCKS[k]; });
  if (!CATS.some(c => c[0] === 'events')) CATS.push(['events', 'Events', '#8b5cf6']);

  const SIMPLE = new Set([
    'say', 'broadcast', 'hudText', 'hudValue', 'hudClear', 'uiText', 'uiShow', 'wait', 'score', 'var', 'coins',
    'tp', 'respawn', 'win', 'sound', 'playsound', 'music', 'musicStop', 'video', 'videoHide', 'silence', 'show', 'color', 'move', 'spin',
    'shake', 'burst', 'if', 'rep', 'forever', 'waitUntil', 'stop', 'clone', 'warp', 'sky', 'timeOfDay', 'fog',
    'fogCol', 'rain', 'snow', 'weatherOff', 'randvar', 'mathvar', 'heal', 'hurt', 'setHealth', 'phys', 'launch',
    'freeze', 'flash', 'bar', 'explode', 'emit', 'chase', 'damageNear', 'despawn', 'resetPos', 'texture', 'bounce',
    'patrol', 'face', 'scale', 'fade', 'turn', 'opacity', 'nameTag', 'ru', 'whileVar', 'note'
  ]);

  const DOC = {
    timeOfDay: 'Changes the sky, fog and light together: dawn, day, sunset or night.',
    fogDist: 'How close the fog starts and how far away it hides things.',
    voidY: 'The height where a falling player respawns. Useful for changing the level floor.',
    setHealth: 'Sets health straight away in a PVP game.',
    explode: 'Burst particles, a boom, a screen shake, knockback and damage near an object.',
    emit: 'Sends a named event. A script that starts with “When an event is sent” wakes up.',
    uiText: 'Changes a Label, Bar or Button made in the Toolbox. {score}, {coins}, {hp}, {A}…{F} fill in live.',
    uiShow: 'Shows or hides a Label, Bar, Panel or Button while the game runs.',
    silence: 'Stops looping music and every uploaded sound at once.',
    video: 'Plays an uploaded video across the whole screen. The video fills the screen and cuts off the edges to fit. Turn on sound only if you want it heard.',
    videoHide: 'Stops the video and hides it from the screen.',
    say: 'Shows a message under the crosshair for a few seconds.',
    broadcast: 'Puts a line in the in-game chat.',
    score: 'Adds to the score or sets it to a number.',
    var: 'Adds to variable A–F or sets it. Variables keep numbers between scripts.',
    phys: 'Changes running speed, jump power or gravity for the player.',
    tp: 'Teleports the player to a spawn, an object or an exact X Y Z position.',
    clone: 'Creates a coin or a copy of an object. Give it a life to remove it later.',
    warp: 'Moves an object instantly to a position or another object.',
    move: 'Slides an object over time. Use a negative number to move the other way.',
    show: 'Shows or hides an object.',
    color: 'Paints an object a new colour.',
    chase: 'Makes an object run toward the player until stopped.',
    patrol: 'Makes an object pace back and forth across a set distance.',
    damageNear: 'Hurts the player when they are close to an object. Put it in a Forever loop with a Wait.',
    whileVar: 'Repeats its blocks while the question stays true. Put a Wait inside it.',
    waitUntil: 'Pauses this script until the question becomes true.',
    ru: 'Repeats its blocks again and again until the question becomes true.',
    forever: 'Runs its blocks for the whole game. Put a Wait inside so the game stays smooth.',
    if: 'Runs the top blocks when the question is true, otherwise runs the else blocks.',
    emitTrigger: 'Starts when any script sends this event name.',
    uiTextHint: 'Use {score}, {coins}, {hp}, {kills}, {time} or {A}–{F} for live numbers.'
  };
  const HDOC = {
    start: 'Runs once, the moment the game starts.',
    touch: 'Runs when the player touches the chosen object. Leave it on any object for any touch.',
    release: 'Runs when the player stops touching an object.',
    near: 'Runs when the player gets close to an object.',
    timer: 'Runs again and again every few seconds.',
    action: 'Runs when the player presses Action 1 or 2 on a phone.',
    press: 'Runs when the player presses a keyboard key.',
    jump: 'Runs every time the player jumps.',
    land: 'Runs every time the player lands.',
    fall: 'Runs when the player drops below a height.',
    die: 'Runs when the player is eliminated in a PVP game.',
    score: 'Runs the first time the score reaches a number.',
    chatCmd: 'Runs when a player types that exact command in server chat.',
    varReach: 'Runs when a variable or the score reaches a number.',
    event: 'Runs when any script sends this event name.',
    coin: 'Runs each time the player picks up a coin.',
    hpBelow: 'Runs once when health drops below the chosen amount, then again after healing.',
    uiButton: 'Runs when a Button placed on the screen is clicked. Leave it on any button for all buttons.'
  };

  /* ---------- 2. conditions with six comparisons ---------- */
  const VAL_LIST = (typeof VALS !== 'undefined' ? VALS : [['score', 'score'], ['A', 'variable A'], ['B', 'variable B'], ['C', 'variable C'], ['y', 'player height'], ['px', 'player X'], ['pz', 'player Z'], ['time', 'seconds played'], ['coins', 'coins'], ['hp', 'health'], ['kills', 'kills'], ['deaths', 'deaths'], ['chance', 'random chance']]);
  const VAL_ONLY = (typeof VALO !== 'undefined' ? VALO : VAL_LIST.filter(x => x[0] !== 'chance'));
  function condFields(c) {
    c = c || {};
    if (c.v === 'chance') return [['c.v', 'sel', { o: VAL_LIST }], ['t', ' is under '], ['c.n', 'num', { min: 0, max: 100, step: 5 }], ['t', '%']];
    return [['c.v', 'sel', { o: VAL_LIST }],
      ['c.o', 'sel', { o: [['>', 'is more than'], ['>=', 'is at least'], ['<', 'is less than'], ['<=', 'is at most'], ['=', 'is equal to'], ['!=', 'is not equal to']] }],
      ['c.v2', 'sel', { o: [['', 'a fixed number']].concat(VAL_ONLY) }]]
      .concat(c.v2 ? [] : [['c.n', 'num', { min: -9999, max: 9999, step: 1 }]]);
  }
  try {
    BLK.if.f = b => condFields(b.c);
    BLK.ru.f = b => [['t', 'Repeat until ']].concat(condFields(b.c));
    BLK.waitUntil.f = b => [['t', 'Wait until ']].concat(condFields(b.c));
    if (BLK.whileVar) BLK.whileVar.f = b => [['t', 'Repeat while ']].concat(condFields(b.c));
  } catch (e) {}

  window.RK64X = Object.assign(window.RK64X || {}, { SIMPLE, DOC, HDOC });
})();
