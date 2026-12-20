// The editor offers more blocks and triggers than the server's save sanitizer used to accept,
// so anything using them was silently deleted on save (and then gone when the editor reopened).
// These two snippets teach the sanitizer the rest of the editor's blocks.
const BLOCK_CASES="case 'note':r={t,m:sStr(b.m,120)};break;\n  case 'shake':r={t,s:clamp(b.s,.1,5,.6)};break;\n  case 'coins':r={t,n:clamp(b.n,-999,999,10)|0};break;\n  case 'launch':r={t,n:clamp(b.n,1,60,18)};break;\n  case 'freeze':r={t,s:clamp(b.s,.1,30,2)};break;\n  case 'fog':r={t,k:['off','near','far'].includes(b.k)?b.k:'near'};break;\n  case 'ru':r={t,c:sCond(b.c),b:sBlocks(b.b,d+1)};break;\n  case 'waitUntil':r={t,c:sCond(b.c)};break;\n  case 'scale':r={t,o:sUid(b.o),p:clamp(b.p,0,400,200),s:clamp(b.s,0,20,1)};break;\n  case 'fade':r={t,o:sUid(b.o),p:clamp(b.p,0,100,0),s:clamp(b.s,0,20,1)};break;\n  case 'turn':r={t,o:sUid(b.o),deg:clamp(b.deg,-360,360,90),s:clamp(b.s,0,20,1)};break;\n  case 'face':r={t,o:sUid(b.o)};break;\n  ";
const TRIGGER_CASES="else if(t=='release')H={t,o:sUid(h.o)};else if(t=='near')H={t,n:clamp(h.n,1,60,5),o:sUid(h.o)};else if(t=='press')H={t,k:['space','shift','control','f','e','r','1','2'].includes(h.k)?h.k:'space'};else if(t=='jump')H={t};else if(t=='land')H={t};else if(t=='fall')H={t,n:clamp(h.n,-200,200,-15)};else if(t=='die')H={t};else if(t=='event')H={t,m:sStr(h.m,30)};else if(t=='coin')H={t};else if(t=='hpBelow')H={t,n:clamp(h.n,0,1000,25)};else if(t=='uiButton')H={t,o:sUid(h.o)}";
// Two small validators the newer blocks need: an uploaded file id, and a value name.
const BLOCK_ASSET="const sA=v=>/^a[0-9a-z]{4,12}$/.test(String(v))?String(v):'';const sV=v=>['score','A','B','C','D','E','F','y','px','pz','time','coins','hp','kills','deaths'].includes(v)?v:'score';\n";
// A block whose object field was left empty used to be saved as the literal text "undefined",
// which then pointed at no object and showed up as a missing object in the editor.
const UID_OLD="test(String(v))?String(v):''";
const UID_NEW="test(String(v==null?'':v))?String(v==null?'':v):''";
// Site chat, in-game chat and direct messages each build their text the same way. The filter runs
// straight after that, so a blocked message is never stored and never sent to anyone else.
const FILTER_HOOK="if(require('./chatfilter.js').blocked(text))return send(res,200,{ok:1,filtered:1});";
// A username is the name every other player sees, so it goes through the same filter as chat: no
// swearing, no rude words hidden inside a longer name, no letter-by-letter spelling around them.
const NAME_MARK="if(!/^\\w{3,16}$/.test(name))return send(res,400,{error:'Username: 3-16 letters, numbers or underscores.'});";
const NAME_HOOK="if(require('./chatfilter.js').nameBlocked(name))return send(res,400,{error:'Please pick a username without swearing or rude words.'});";
const CHAT_MARKS=[
 "const text=String(b.text||'').trim().slice(0,200);if(!text)return send(res,400,{error:'Empty message.'});",
 "const text=String(b.text||'').trim().slice(0,160);if(!text)return send(res,400,{error:'Empty message.'});",
 "const text=String(b.text||'').trim().slice(0,500);if(!text)return send(res,400,{error:'Empty message.'});"
];
// The 34-block pack: weather, on-screen text, pictures, uploaded sound and simple enemy AI.
const BLOCK_CASES2=[
"case 'fogCol':r={t,c:col(b.cc)};break;",
"case 'bright':r={t,p:clamp(b.p,0,300,100)};break;",
"case 'rain':case 'snow':case 'weatherOff':r={t};break;",
"case 'hudText':r={t,m:sStr(b.m,120)};break;",
"case 'hudClear':r={t};break;",
"case 'hudValue':r={t,v:sV(b.v),m:sStr(b.m,24)};break;",
"case 'flash':r={t,c:col(b.cc),s:clamp(b.s,.1,3,.4)};break;",
"case 'bar':r={t,p:clamp(b.p,0,100,50),c:col(b.cc)};break;",
"case 'vibrate':r={t,s:clamp(b.s,.1,3,.3)};break;",
"case 'picture':r={t,a:sA(b.a),p:clamp(b.p,10,100,60)};break;",
"case 'pictureHide':r={t};break;",
"case 'texture':r={t,o:sUid(b.o),a:sA(b.a)};break;",
"case 'playsound':r={t,a:sA(b.a)};break;",
"case 'music':r={t,a:sA(b.a)};break;",
"case 'musicStop':r={t};break;",
"case 'video':r={t,a:sA(b.a),k:b.k=='once'?'once':'loop',snd:b.snd=='sound'?'sound':'mute'};break;",
"case 'videoHide':r={t};break;",
"case 'volume':r={t,p:clamp(b.p,0,100,80)};break;",
"case 'chase':r={t,o:sUid(b.o),n:clamp(b.n,.5,30,6)};break;",
"case 'flee':r={t,o:sUid(b.o),n:clamp(b.n,.5,30,6)};break;",
"case 'orbit':r={t,o:sUid(b.o),n:clamp(b.n,.5,30,4)};break;",
"case 'follow':r={t,o:sUid(b.o),n:clamp(b.n,1,30,4)};break;",
"case 'bounce':r={t,o:sUid(b.o),n:clamp(b.n,.2,10,2)};break;",
"case 'patrol':r={t,o:sUid(b.o),n:clamp(b.n,.2,10,4),x:clamp(b.x,1,60,2)};break;",
"case 'damageNear':r={t,o:sUid(b.o),n:clamp(b.n,1,500,20),x:clamp(b.x,1,40,3)};break;",
"case 'pushAway':r={t,o:sUid(b.o),n:clamp(b.n,1,60,12)};break;",
"case 'despawn':r={t,o:sUid(b.o)};break;",
"case 'resetPos':r={t,o:sUid(b.o)};break;",
"case 'opacity':r={t,o:sUid(b.o),p:clamp(b.p,0,100,100)};break;",
"case 'nameTag':r={t,o:sUid(b.o),m:sStr(b.m,24)};break;",
"case 'uiText':r={t,o:sUid(b.o),m:sStr(b.m,60)};break;",
"case 'labelHide':r={t,o:sUid(b.o)};break;",
"case 'spawnCoin':r={t,o:sUid(b.o),x:clamp(b.x,-60,60,0),y:clamp(b.y,-30,30,0),z:clamp(b.z,-60,60,0)};break;",
"case 'slowPlayer':r={t,p:clamp(b.p,10,100,40),s:clamp(b.s,.2,20,2)};break;",
"case 'jumpBoost':r={t,p:clamp(b.p,100,400,200),s:clamp(b.s,.2,20,3)};break;"
].join('\n  ');
// Drafts: a game can be saved without being published. A draft is invisible to everyone else,
// cannot be opened or joined by another player, and the creator can publish it later.
const DRAFT_F="const f={name:String(b.name||'Untitled')";
const DRAFT_F_NEW="const f={saveCoins:!!b.saveCoins,draft:!!b.draft,name:String(b.name||'Untitled')";
const DRAFT_LIST="games:D.games.map(g=>({...g,";
const DRAFT_LIST_NEW="games:D.games.filter(g=>!g.draft).map(g=>({...g,";
const GAME_GET="if(p=='/api/game'){const g=D.games.find(x=>x.id==new URL(req.url,'http://x').searchParams.get('id'));return g?";
const GAME_GET_NEW="if(p=='/api/game'){const g=D.games.find(x=>x.id==new URL(req.url,'http://x').searchParams.get('id'));if(g&&g.draft&&(!me||(g.creator!==me.name&&!me.admin)))return send(res,404,{error:'Not found.'});return g?";
const JOIN_MARK="const gid=String(b.game||'');if(!/^\\w{1,30}$/.test(gid)";
const JOIN_NEW="const gid=String(b.game||'');{const gd=(D.games||[]).find(x=>x.id===gid);if(gd&&gd.draft&&gd.creator!==me.name&&!me.admin)return send(res,403,{error:'That game is not published yet.'});}if(!/^\\w{1,30}$/.test(gid)";
// The 17 "code" blocks: maths on variables, measuring, keys, a stopwatch and a while loop.
const BLOCK_CASES3=[
"case 'whileVar':r={t,c:sCond(b.c),b:sBlocks(b.b,d+1)};break;",
"case 'clampVar':r={t,v:sV(b.v),lo:clamp(b.lo,-9999,9999,0),hi:clamp(b.hi,-9999,9999,10)};break;",
"case 'copyVar':r={t,v:sV(b.v),v2:sV(b.v2)};break;",
"case 'swapVar':r={t,v:sV(b.v),v2:sV(b.v2)};break;",
"case 'roundVar':r={t,v:sV(b.v),step:clamp(b.step,.1,100,1)};break;",
"case 'absVar':r={t,v:sV(b.v)};break;",
"case 'powVar':r={t,v:sV(b.v),x:clamp(b.x,-4,4,2)};break;",
"case 'modVar':r={t,v:sV(b.v),x:clamp(b.x,1,100,2)};break;",
"case 'distVar':r={t,v:sV(b.v),o:sUid(b.o)};break;",
"case 'posVar':r={t,v:sV(b.v),o:sUid(b.o),ax:['x','y','z'].includes(b.ax)?b.ax:'x'};break;",
"case 'angleVar':r={t,v:sV(b.v),o:sUid(b.o)};break;",
"case 'nearCount':r={t,v:sV(b.v),r:clamp(b.r,1,100,10)};break;",
"case 'keyHeld':r={t,v:sV(b.v),k:['space','shift','control','f','e','r'].includes(b.k)?b.k:'space'};break;",
"case 'timerReset':r={t};break;",
"case 'timerVar':r={t,v:sV(b.v)};break;",
"case 'hudMix':r={t,m:sStr(b.m,60),v:sV(b.v)};break;"
].join('\n  ');
// The block editor's newest pack: time of day, fog range, events, screen control, explosions and more.
const BLOCK_CASES4=[
"case 'timeOfDay':r={t,k:['dawn','day','sunset','night'].includes(b.k)?b.k:'day'};break;",
"case 'fogDist':r={t,near:clamp(b.near,1,400,25),far:clamp(b.far,2,900,120)};break;",
"case 'voidY':r={t,n:clamp(b.n,-200,50,-20)};break;",
"case 'setHealth':r={t,n:clamp(b.n,1,500,100)};break;",
"case 'explode':r={t,o:sUid(b.o),r:clamp(b.r,1,60,10),n:clamp(b.n,0,500,35)};break;",
"case 'emit':r={t,m:sStr(b.m,30)};break;",
"case 'uiShow':r={t,o:sUid(b.o),on:b.on=='show'?'show':'hide'};break;",
"case 'silence':r={t};break;"
].join('\n  ');
const S_COND_OLD="const sCond=c=>{c=c||{};const v=['score','A','B','C','y','time','coins','chance'].includes(c.v)?c.v:'score',v2=['score','A','B','C'].includes(c.v2)?c.v2:undefined;const r={v,o:['>','<','='].includes(c.o)?c.o:'>'};if(v2)r.v2=v2;else r.n=clamp(c.n,-99999,99999,0);return r};";
const S_COND_NEW="const sCond=c=>{c=c||{};const VV=['score','A','B','C','D','E','F','y','px','pz','time','coins','hp','kills','deaths','chance'];const v=VV.includes(c.v)?c.v:'score',v2=(c.v2&&c.v2!='chance'&&VV.includes(c.v2))?c.v2:undefined;const r={v,o:['>','<','=','>=','<=','!='].includes(c.o)?c.o:'>'};if(v2)r.v2=v2;else r.n=clamp(c.n,-99999,99999,0);return r};";
