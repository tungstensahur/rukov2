/* ---------- it snows on the site, but not in a game ----------
   A decorative layer of falling snow over every screen. It is one fixed canvas that never takes
   clicks, and it steps out of the way while the game screen is up: inside a game the page should be
   the game's, not a backdrop. The flakes are drawn here rather than with CSS so there is a single
   animation loop and nothing to keep in sync with the page's own markup. */
(function(){
 if(window.RKSNOW)return;
 window.RKSNOW=1;
 // Someone who asked their device for less motion gets the site as it was.
 try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){}

 const cv=document.createElement('canvas');
 cv.id='rksnow';
 cv.setAttribute('aria-hidden','true');
 cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40;display:block';
 (document.body||document.documentElement).appendChild(cv);
 const ctx=cv.getContext('2d');
 if(!ctx)return;

 let W=0,H=0,dpr=1,flakes=[],last=0,probe=0,live=true;

 // The game screen is a fixed dark panel with the scene's canvas inside it. While that is up the
 // page underneath stays put, so there is nothing to decorate: the snow stops and hides.
 function inGame(){
  const g=document.getElementById('game');
  if(!g||!g.style.display||g.style.display==='none')return false;
  return !!g.querySelector('canvas');
 }
 // Snow has to read on both themes: white on the dark one, white with a soft blue shadow on the
 // light one, where plain white would disappear into the near-white page.
 function dark(){
  const t=document.documentElement.dataset.theme;
  if(t)return t==='dark';
  try{return matchMedia('(prefers-color-scheme: dark)').matches}catch(e){return false}
 }
 function size(){
  dpr=Math.min(devicePixelRatio||1,2);
  W=innerWidth;H=innerHeight;
  cv.width=Math.max(1,Math.round(W*dpr));cv.height=Math.max(1,Math.round(H*dpr));
  ctx.setTransform(dpr,0,0,dpr,0,0);
  // Enough flakes to read as weather at any width, and fewer on a phone so it stays smooth.
  const n=Math.max(26,Math.min(110,Math.round(W/15)));
  flakes=[];
  for(let i=0;i<n;i++)flakes.push({
   x:Math.random()*W,y:Math.random()*H,
   r:0.9+Math.random()*2.2,
   vy:14+Math.random()*44,
   vx:-6+Math.random()*12,
   ph:Math.random()*6.283,
   sw:5+Math.random()*16,
   a:0.5+Math.random()*0.5
  });
 }
 function dot(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,6.2832);ctx.fill()}
 function step(dt,t){
  ctx.clearRect(0,0,W,H);
  const d=dark();
  for(const f of flakes){
   f.y+=f.vy*dt;
   f.x+=f.vx*dt;
   // Re-enter from the top (or the far side) instead of vanishing at an edge.
   if(f.y>H+8){f.y=-8;f.x=Math.random()*W}
   if(f.x<-12)f.x=W+12;else if(f.x>W+12)f.x=-12;
   const x=f.x+Math.sin(t*0.0009+f.ph)*f.sw;
   if(!d){ctx.fillStyle='rgba(96,116,170,0.22)';dot(x,f.y,f.r+1.2)}
   ctx.fillStyle=d?'rgba(255,255,255,'+f.a+')':'rgba(255,255,255,0.95)';
   dot(x,f.y,f.r);
  }
 }
 function tick(now){
  requestAnimationFrame(tick);
  const dt=last?Math.min(0.05,(now-last)/1000):0;
  last=now;
  // Whether a game is up is checked a few times a second, not every frame.
  if(now>probe){
   probe=now+250;
   const g=inGame();
   if(g===live){live=!g;cv.style.display=g?'none':'block'}
  }
  if(!live)return;
  step(dt,now);
 }
 size();
 addEventListener('resize',size);
 addEventListener('orientationchange',size);
 requestAnimationFrame(tick);
})();
