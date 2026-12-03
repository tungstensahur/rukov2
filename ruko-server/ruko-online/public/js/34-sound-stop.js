/* ---------- v34: game sound stops when you leave the game ---------- */
/* A looping track is an audio element owned by the block runner. Leaving a game tears down the
   scene and the renderer but nothing told that element to stop, so the music carried on until the
   page was reloaded. This watches every audio element the game creates and stops them all when the
   player leaves, however they leave. */
(function(){
 if(window.RKSOUNDSTOP)return;
 window.RKSOUNDSTOP=1;
 const A=window.Audio;
 if(!A)return;

 const live=new Set();
 function Tracked(){
  const el=new A(...arguments);
  try{
   live.add(el);
   el.addEventListener('ended',()=>{if(!el.loop)live.delete(el)});
  }catch(e){}
  return el;
 }
 Tracked.prototype=A.prototype;
 try{Object.setPrototypeOf(Tracked,A)}catch(e){}
 window.Audio=Tracked;

 function stopAll(){
  if(!live.size)return;
  live.forEach(el=>{
   try{if(!el.paused)el.pause();if(el.loop)el.currentTime=0;else live.delete(el)}catch(e){}
  });
 }
 try{window.RKSTOPSOUND=stopAll}catch(e){}

 // The exit button, a change of address, or the tab being put away.
 document.addEventListener('click',e=>{
  const t=e.target;
  if(t&&t.closest&&t.closest('#ex'))setTimeout(stopAll,0);
 },true);
 addEventListener('hashchange',stopAll);
 addEventListener('pagehide',stopAll);

 // A game can also be left some other way: back button, the editor's "Test" session ending, or a
 // route the address bar never hears about. The game screen is the thing that actually goes away,
 // so while anything is still sounding, check that it is still on screen. The editor keeps a
 // canvas of its own, which is why this looks at the game screen and not just any canvas.
 const inGame=()=>{
  const g=document.getElementById('game');
  if(!g||g.style.display==='none')return false;
  return !!g.querySelector('canvas');
 };
 let sawGame=false;
 setInterval(()=>{
  if(!live.size)return;
  if(inGame())sawGame=true;
  else if(sawGame)stopAll();
 },400);
})();
/* ---------- the rest of the language, and the snow ----------
   Two files ride along here: the screen-text part of RukoScript, and the snow layer.

   The first three language files are fetched by a loader in 48-studio-look.js, which claims
   window.RKS_LOADER the moment the page loads — before this file runs — so asking for them from
   here only returned early and 60d was never fetched at all. So these two are loaded on their own
   terms instead of behind that flag. Each request leaves a flag of its own, so running this file
   twice asks for them once.

   This file is one the server stamps with its own timestamp on every deploy, so nothing loaded
   from here is served from a browser's cache. */
(function(){
 // The snow is decoration that every screen wants and depends on nothing, so it starts at once.
 // It stays out of the way by itself while a game is being played.
 if(!window.RKS_SNOWASK){
  window.RKS_SNOWASK=1;
  const s=document.createElement('script');
  s.src='js/61-snow.js?v='+Date.now();
  s.async=false;
  document.head.appendChild(s);
 }
 // The Studio's phone build bar. Small, does nothing until a Studio opens, and it is the one file
 // that makes placing a block a single tap.
 if(!window.RKS_TOUCHASK){
  window.RKS_TOUCHASK=1;
  const b=document.createElement('script');
  b.src='js/62-studio-touch.js?v='+Date.now();
  b.async=false;
  document.head.appendChild(b);
 }
 // A page for every game: #/game/<id>, so a game can be looked at and sent to a friend.
 if(!window.RKS_GAMEPAGEASK){
  window.RKS_GAMEPAGEASK=1;
  const p=document.createElement('script');
  p.src='js/63-game-pages.js?v='+Date.now();
  p.async=false;
  document.head.appendChild(p);
 }
 // 60d adds commands to the table 60-rukoscript.js builds, so it has to wait for that table to
 // exist: the language is fetched after this file runs. A few seconds of looking, then it stops.
 (function wait(n){
  if(window.RKS&&window.RKS.CMD){
   if(!window.RKS.SCREENTEXT&&!window.RKS_SCREENASK){
    window.RKS_SCREENASK=1;
    const s=document.createElement('script');
    s.src='js/60d-rukoscript-screen.js?v='+Date.now();
    s.async=false;
    document.head.appendChild(s);
   }
   return;
  }
  if(n>80)return;
  setTimeout(()=>wait(n+1),100);
 })(0);
})();
/* ---------- clicks inside the Studio belong to the Studio ----------
   A catch-all handler in 06 turns anything tagged data-u into a link to a player's profile. The
   Studio also tags the screen UI it draws over the viewport with data-u (it is the object's
   number), so clicking a panel, label, bar or button in the editor jumped out to #/user/0 and lost
   whatever level was being made. Nothing inside the Studio is a profile link, so those clicks stop
   here. This file is stamped with its own timestamp on every deploy, so the fix is never served
   from a browser's cache. */
(function(){
 if(window.RKSTUCLICK)return;
 window.RKSTUCLICK=1;
 document.addEventListener('click',e=>{
  const t=e.target;
  if(t&&t.closest&&t.closest('#stu [data-u]'))e.stopPropagation();
 },true);
})();
