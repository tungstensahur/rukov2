/* ---------- v34: game sound stops when you leave the game ---------- */
/* A looping track is an audio element owned by the block runner. Leaving a game tears down the
   scene and the renderer but nothing told that element to stop, so the music carried on until the
   page was reloaded. This watches every audio element the game creates and stops them all when the
   player leaves, however they leave. */
(function(){
 if(window.RKSOUNDSTOP)return;
 window.RKSOUNDSTOP=1;
 const A=window.Audio; if(!A)return;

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
  if(live.size)live.forEach(el=>{
   try{if(!el.paused)el.pause();if(el.loop)el.currentTime=0;else live.delete(el)}catch(e){}
  });
  try{document.querySelectorAll('#game video').forEach(v=>{v.pause();try{v.removeAttribute('src');v.load()}catch(e){};v.remove()})}catch(e){}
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
  const hasVid=!!document.querySelector('#game video');
  if(!live.size&&!hasVid)return;
  if(inGame())sawGame=true;
  else if(sawGame)stopAll();
 },400);
})();
/* ---------- the snow, phone controls and game pages ----------
   These small add-ons ride along here: the snow layer, the Studio's phone build bar, and the page
   for every game. Each request leaves a flag of its own, so running this file twice asks for them
   once. The old text-script files are not fetched any more: the Code tab is block coding now.

   This file is one the server stamps with its own timestamp on every deploy, so nothing loaded
   from here is served from a browser's cache. */
(function(){
 // The snow is decoration that every screen wants and depends on nothing, so it starts at once.
 // It stays out of the way by itself while a game is being played.
 if(!window.RKS_SNOWASK
^ÂˆÚ[™ÝË”’Ô×ÔÓ“ÕÐTÒÏLNÂˆÛÛœÝÏYØÝ[Y[˜Ü™X]Q[[Y[
	ÜØÜš\	ÊNÂˆËœÜ˜ÏIÚœËÍŒK\Û›ÝËšœÏÝIÊÑ]K››ÝÊ
NÂˆË˜\Þ[˜ÏY˜[ÙNÂˆØÝ[Y[šXY˜\[™Ú[
ÊNÂˆBˆËÈHÝY[ÉÜÈÛ™HZ[˜\‹ˆÛX[Ù\È›Ý[™È[[HÝY[ÈÜ[œË[™]\ÈHÛ™Hš[BˆËÈ]XZÙ\ÈXÚ[™ÈH›ØÚÈHÚ[™ÛH\‚šYŠ]Ú[™ÝË”’Ô×ÕÕPÒTÒÊ^ÂˆÚ[™ÝË”’Ô×ÕÕPÒTÒÏLNÂˆÛÛœÝYØÝ[Y[˜Ü™X]Q[[Y[
	ÜØÜš\	ÊNÂˆ‹œÜ˜ÏIÚœËÍŒ‹\ÝY[Ë]ÝXÚšœÏÝIÊÑ]K››ÝÊ
NÂˆ‹˜\Þ[˜ÏY˜[ÙNÂˆØÝ[Y[šXY˜\[™Ú[
ŠNÂˆBˆËÈHYÙH›Üˆ]™\žHØ[YNˆËÙØ[YKÏY‹ÛÈHØ[YHØ[ˆ™HÛÚÙY][™Ù[ÈHœšY[™‚ˆYŠ]Ú[™ÝË”’Ô×ÑÐSQTQÑPTÒÊ^ÂˆÚ[™ÝË”’Ô×ÑÐSQTQÑPTÒÏLNÂˆÛÛœÝYØÝ[Y[˜Ü™X]Q[[Y[
	ÜØÜš\	ÊNÂˆœÜ˜ÏIÚœËÍŒËYØ[YK\YÙ\ËšœÏÝIÊÑ]K››ÝÊ
NÂˆ˜\Þ[˜ÏY˜[ÙNÂˆØÝ[Y[šXY˜\[™Ú[

NÂˆBˆËÈHÛ^\ØÜš\Y[Ûˆ
Œ
H\È›ÈÛ™Ù\ˆ™]ÚYˆHÛÙHXˆ\È›ØÚÈÛÙ[™È›ÝË‚ŸJJ
NÂ‹ÊˆKKKKKKKKKHÛXÚÜÈ[œÚYHHÝY[È™[Û™ÈÈHÝY[ÈKKKKKKKKKBˆHØ]ÚX[[™\ˆ[ˆˆ\›œÈ[ž][™ÈYÙÙY]K]H[ÈH[šÈÈH^Y\‰ÜÈ›Ùš[KˆBˆÝY[È[ÛÈYÜÈHØÜ™Y[ˆRH]˜]ÜÈÝ™\ˆHšY]ÜÜÚ]]K]H
]\ÈHØš™XÝ	ÜÂˆ[X™\ŠKÛÈÛXÚÚ[™ÈH[™[X™[˜\ˆÜˆ]Ûˆ[ˆHY]Üˆ[\YÝ]ÈËÝ\Ù\‹Ì[™ÜÝˆÚ]]™\ˆ]™[Ø\È™Z[™ÈXYKˆ›Ý[™È[œÚYHHÝY[È\ÈH›Ùš[H[šËÛÈÜÙHÛXÚÜÈÝÜˆ\™Kˆ\Èš[H\ÈÝ[\YÚ]]ÈÝÛˆ[Y\Ý[\Ûˆ]™\žH\ÞKÛÈHš^\È™]™\ˆÙ\™Yˆœ›ÛHHœ›ÝÜÙ\‰ÜÈØXÚKˆ
‹ÂŠ[˜Ý[ÛŠ
^ÂˆYŠÚ[™ÝË”’ÔÕPÓPÒÊ\™]\›ŽÂˆÚ[™ÝË”’ÔÕPÓPÒÏLNÂˆØÝ[Y[˜Y]™[\Ý[™\Š	ØÛXÚÉËOOžÂˆÛÛœÝYK\™Ù]ÂˆYŠ	‰˜ÛÜÙ\Ý	‰˜ÛÜÙ\Ý
	ÈÜÝHÙ]K]WIÊJYKœÝÜ›ÜYØ][ÛŠ
NÂˆKYJNÂŸJJ
NÂ‹ÊˆKKKKKKKKKHšY[ÜÈ]š[HÚÛHØ[YHØÜ™Y[ˆKKKKKKKKKH
‹ÂŠ[˜Ý[ÛŠ
^ÂˆYŠÚ[™ÝË”’Ì’QSÊ\™]\›ŽÂˆÚ[™ÝË”’Ì’QSÏLNÂˆž^ÂˆYŠ\[ÙˆÐUÈOOIÝ[™Yš[™Y	Ê^ØÛÛœÝÏPÐUË™š[™
OžÌOOOIØ\ÜÙ]ÉÊNÚYŠÊXÖÌWOIÔXÝ\™\ËšY[ÜÈ[™ÛÝ[™	ßBˆXØ]Ú
J^ßBˆž^ÂˆYŠ\[Ùˆ“ÈOOIÝ[™Yš[™Y	Ê^Âˆ“ËšY[Ï^ØÎ‰Ø\ÜÙ]ÉËYÎ‰ü'ã«	ËŽ‰Ô^HHšY[ÈXÜ›ÜÜÈHÚÛHØÜ™Y[‰ËŽ–ÖÉÝ	Ë	Ô^HšY[È	×KÉØIË	Ø\ÜÙ]	ËÚÚ[™‰ÝšY	ßWKÉÝ	Ë	ÈXÜ›ÜÜÈHÚÛHØÜ™Y[ˆ	×KÉÚÉË	ÜÙ[	ËÛÎ–ÖÉÛÛÜ	Ë	ÛÛˆ™\X]	×KÉÛÛ˜ÙIË	ÛÛ˜ÙI×W_WKÉÝ	Ë	Ë	×KÉÜÛ™	Ë	ÜÙ[ÛÎ–ÖÉÛ]]IË	ÝÚ]›ÈÛÝ[™	×KÉÜÛÝ[™	Ë	ÝÚ]ÛÝ[™	×W_WWKžØN‰ÉËÎ‰ÛÛÜ	ËÛ™‰ÛWGBwÓ°¢$Ä²çf–FVô†–FS×¶3¢v76WG2rÆ–C¢	ù¹rÆã¢t†–FRF†Rf–FVòrÆc¥µ²wBrÂt†–FRF†Rf–FVòuÕÒÆC§·×Ó°¢Ð¢Ö6F6‚†R—·Ð¢6öç7BvÖTVÃÒ‚“ÓæFö7VÖVçBævWDVÆVÖVçD'”–B‚vvÖRr“°¢6öç7B76WEW&ÃÖÓç¶6öç7Bv–CÒ‡v–æF÷rå$µÄ’bgv–æF÷rå$µÄ’æ–B—ÇÂrs·&WGW&â†bfv–B“ò‚rö’ö76WBòr¶Væ6öFUU$”6ö×öæVçB†v–B’²ròr·7G&–æræVæ6öFUU$”6ö×öæVçB†’“¢rwÓ°¢gVæ7F–öâ7G–ÆR‚—°¢–b†Fö7VÖVçBævWDVÆVÖVçD'”–B‚w&³#Gf–B×7G–ÆRr’—&WGW&ã°¢6öç7B7CÖFö7VÖVçBæ7&VFTVÆVÖVçB‚w7G–ÆRr“·7Bæ–CÒw&³#Gf–B×7G–ÆRs°¢7BçFW‡D6öçFVçCÒr7&³#Gf–G·÷6—F–öã¦'6öÇWFS¶–ç6WC£·v–GFƒ£S¶†V–v‡C£S¶ö&¦V7BÖf—C¦6÷fW#¶ö&¦V7B×÷6—F–öã¦6VçFW#¶&6¶w&÷VæC¢3¶F—7Æ“¦æöæS·¢Ö–æFWƒ£·ö–çFW"ÖWfVçG3¦æöæWÒs°¢Fö7VÖVçBæ†VBæVæD6†–ÆB‡7B“°¢Ð¢ÆWBÆ7E66VæSÒrs°¢gVæ7F–öâ7F÷f–FVò‡&VÖ÷fR—°¢6öç7BVÃÖFö7VÖVçBævWDVÆVÖVçD'”–B‚w&³#Gf–Br“¶–b‚VÂ—&WGW&ã°¢G'—¶VÂçW6R‚—Ö6F6‚†R—·Ð¢–b‡&VÖ÷fR—·G'—¶VÂç&VÖ÷fTGG&–'WFR‚w7&2r“¶VÂæÆöB‚—Ö6F6‚†R—·Ó·G'—¶VÂç&VÖ÷fR‚—Ö6F6‚†R—·×Ð¢VÇ6W·G'—¶VÂç7G–ÆRæF—7Æ“ÒvæöæRwÖ6F6‚†R—·×Ð¢Ð¢6öç7B66W3×°¢f–FVò…‚Æ"—°¢7G–ÆR‚“°¢6öç7BSÖ76WEW&Â†"æ“¶–b‚R—&WGW&ã°¢6öç7BsÖvÖTVÂ‚“¶–b‚r—&WGW&ã°¢ÆWBVÃÖFö7VÖVçBævWDVÆVÖVçD'”–B‚w&³#Gf–Br“°¢–b‚VÂ—°¢VÃÖFö7VÖVçBæ7&VFTVÆVÖVçB‚wf–FVòr“¶VÂæ–CÒw&³#Gf–Bs¶VÂçÆ—4–æÆ–æS×G'VS¶VÂç6WDGG&–'WFR‚wÆ—6–æÆ–æRrÂrr“¶VÂç6WDGG&–'WFR‚wvV&¶—B×Æ—6–æÆ–æRrÂrr“¶VÂç6WDGG&–'WFR‚w&VÆöBrÂvWFòr“°¢6öç7B7cÖrçVW'•6VÆV7F÷"‚v6çf2r“¶–b†7bbf7bç&VçDæöFSÓÓÖrg.insertBefore(el,cv.nextSibling);else g.appendChild(el);
   }
   if(el.dataset.src!==u){el.dataset.src=u;el.src=u;try{el.load()}catch(e){}}
   el.loop=b.k!=='once';
   const want=b.snd==='sound';
   el.muted=!want;
   try{el.volume=.8}catch(e){}
   el.style.display='block';
   if(el.paused){
    const play=()=>{try{const p=el.play();if(p&&p.catch)p.catch(()=>{if(!el.muted){el.muted=true;try{const p2=el.play();if(p2&&p2.catch)p2.catch(()=>{})}catch(e){}}})}catch(e){}};
    play();
   }
  },
  videoHide(){stopVideo(false)}
 };
 try{
  if(typeof SKX!=='undefined'&&SKX&&typeof SKX.run==='function'){
   const prev=SKX.run.bind(SKX);
   SKX.run=function(b,run,now,X){
    const f=b&&cases[b.t];
    if(f){try{f(X||{},b)}catch(e){}return}
    return prev(b,Run,now,X);
   };
  }
 }catch(e){}
 try{
  if(typeof SKX!=='undefined&&SKX&&typeof SKX.tick==='function'){
   const prevTick=SKX.tick.bind(SKX);
   SKX.tick=function(t,dt,X){
    try{
     const g=gameEl();
     const k=(g&&g.style.display!=='none')?(X&&X.S&&X.sS.uuid)||'':'';
     if(k!==lastScene){lastScene=k;if(!k)stopVideo(true)}
    }catch(e){}
    return prevTick(t,dt,X);
   };
  }
 }catch(e){}
 function fixPickers(){
  try{document.querySelectorAll('.rk-af').forEach(sp=>{
   if(!sp.querySelector('.rk-up[data-kind="vid"]'))return;
   const op=sp.querySelector('select option');
   if(op&&/picture/.test(op.textContent))op.textContent='(choose a video)';
   sp.querySelectorAll('select option').forEach(o=>{if(/^\(missing picture\)$/.test(o.textContent))o.textContent='(missing video)'});
  })}catch(e){}
 }
 let ft=0;const fv=()=>{if(ft)return;ft=setTimeout(()=>{ft=0;fixPickers()},30)};
 try{new MutationObserver(fv).observe(document.getElementById('app')||document.body,{childList:true,subtree:true})}catch(e){}
 fixPickers();
})();
