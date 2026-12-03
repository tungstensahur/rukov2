/* ---------- v62: building a map with a thumb ---------- */
/* Ruko Studio was made for a mouse. The toolbox sits in a panel, the camera is moved with two
   fingers, and a new piece appears wherever the camera happens to be pointing — so on a phone,
   making a map means pan, open the sheet, tap a piece, close the sheet, pan again, and guess where
   the piece went.

   This adds one row of big buttons along the top of the viewport, and one idea: pick a piece, tap
   the ground, and it lands exactly there. The piece stays picked, so laying out a whole course is
   tap, tap, tap, then Done. Tapping the top of a block puts the next one on top of it. Tapping
   something already built selects it, a bin appears to remove it, and dragging a finger across it
   slides it along the ground. The editor moves a selected object with three little arrows that a
   thumb cannot hit; this drag does the same job with one finger and nothing to aim at.

   Nothing in the editor is changed. It drops the piece with its own Toolbox (which places it where
   the camera looks), then fills in the three position boxes in its own Properties panel with the
   point that was tapped. To know where a tap lands, it only listens in on the renderer that draws
   the Studio, so it sees the same camera and scene the editor is drawing. Delete this file and the
   phone Studio is exactly as it was. */
(function(){
 if(window.RK62)return;
 window.RK62=1;

 const CSS=`
/* the bar only exists on the layout the phone shell (27) builds */
#stu .rk62-dock{display:none}
@media (max-width:980px){
 #stu .stu-vp,#stu .stu-vp canvas{touch-action:none}
 #stu .rk62-dock{display:flex;align-items:stretch;gap:6px;flex:0 0 auto;padding:6px 6px 5px;
  background:#0e1118;border-bottom:1px solid var(--rk-line);box-shadow:0 6px 18px #0006;z-index:5}
 #stu .rk62-undo,#stu .rk62-more{flex:0 0 auto;width:50px;min-height:64px;display:flex;flex-direction:column;
  align-items:center;justify-content:center;gap:1px;border-radius:12px;background:#1b2130;
  border:1px solid #2b3346;color:#cdd5e6;font-size:19px;line-height:1;padding:4px 2px}
 #stu .rk62-undo em,#stu .rk62-more em{font-style:normal;font-size:8.5px;color:#8f9ab4;margin-top:2px}
 #stu .rk62-row{display:flex;gap:6px;flex:1 1 auto;min-width:0;overflow-x:auto;overflow-y:hidden;
  padding:0 1px 1px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;scrollbar-width:none}
 #stu .rk62-row::-webkit-scrollbar{display:none}
 #stu .rk62-row button{flex:0 0 auto;width:66px;min-height:64px;display:flex;flex-direction:column;
  align-items:center;justify-content:center;gap:3px;padding:4px 2px;border-radius:12px;
  background:#151a25;border:1px solid #2b3346;color:#dfe4f2;font-size:10px;line-height:1.1;
  scroll-snap-align:start;transition:background .12s,border-color .12s,transform .06s}
 #stu .rk62-row button span{font-size:22px;line-height:1}
 #stu .rk62-row button em{font-style:normal;font-size:9.5px;color:#9aa5bd;max-width:100%;overflow:hidden;
  text-overflow:ellipsis;white-space:nowrap}
 #stu .rk62-row button.on{background:linear-gradient(180deg,#8a6bff,#6d4dff);border-color:#8a6bff;color:#fff;
  box-shadow:0 6px 16px #6d4dff55}
 #stu .rk62-row button.on em{color:#f2eeff}
 #stu .rk62-row button:active{transform:translateY(1px)}
 #stu .rk62-tip{position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:7;
  display:none;align-items:center;gap:9px;max-width:calc(100% - 16px);white-space:nowrap;
  background:#0b0e15ee;border:1px solid #3a4358;border-radius:99px;padding:5px 5px 5px 14px;
  color:#e8ecf7;font-size:12px;box-shadow:0 10px 26px #0008}
 #stu .rk62-tip.on{display:flex}
 #stu .rk62-tip b{font-weight:700;overflow:hidden;text-overflow:ellipsis}
 #stu .rk62-tip button{flex:none;min-height:34px;padding:4px 14px;border-radius:99px;
  background:#7c5cff;border:1px solid #8a6bff;color:#fff;font-size:12.5px;font-weight:700}
 #stu button.rk62-del{position:absolute;right:8px;top:8px;z-index:7;display:none;width:46px;height:46px;
  border-radius:50%;background:#2a1620f0;border:1px solid #7a2b3d;color:#ff9aad;font-size:20px;
  line-height:1;box-shadow:0 8px 20px #0008}
 #stu button.rk62-del.on{display:block;background:#2a1620f0;border-color:#7a2b3d;color:#ff9aad}

 /* the panels are read with a thumb, so nothing in them is smaller than a fingertip */
 #stu input,#stu select{font-size:16px;min-height:44px}
 #stu .stu-tabs button{min-height:44px;font-size:12px}
 #stu .stu-pn label{font-size:13px}
 #stu .nrc button{width:44px;min-height:44px;font-size:18px}
 #stu .nrc input{width:78px;min-height:44px;font-size:16px;text-align:center}
 #stu .stgrid button{min-height:76px;font-size:11px}
 #stu .stgrid button span{font-size:22px}
 #stu .ex{min-height:44px;font-size:13.5px;padding:10px}
 #stu .rk-nh{min-height:40px;font-size:13px}
 #stu .stbox{font-size:13.5px;line-height:1.7}
 #stu .stu-pn .chips button{min-height:44px}
 #stu .stu-palb{max-height:88dvh}
}
@media (max-width:980px) and (max-height:460px){
 #stu .rk62-row button,#stu .rk62-undo,#stu .rk62-more{min-height:52px}
 #stu .rk62-row button span{font-size:18px}
 #stu .rk62-row button em{display:none}
}
`;

 const PIECES=[
  ['p','solid','⬜','Block'],['p','lava','🟧','Lava'],['p','bounce','🟩','Bounce'],
  ['p','move','↔️','Moving'],['p','check','🔵','Checkpoint'],['p','goal','🟡','Goal'],
  ['p','wall','🧱','Wall'],['p','crumble','🟫','Crumbling'],['c','','🪙','Coin'],
  ['s','','🚩','Spawn'],['d','box','▢','Shape'],['x','spark','✨','Sparks'],['n','','🔊','Speaker']
 ];

 if(!document.getElementById('rk62-style')){
  const st=document.createElement('style');
  st.id='rk62-style';
  st.textContent=CSS;
  document.head.appendChild(st);
 }

 const buzz=ms=>{try{if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}};
 const PHONE=matchMedia('(max-width:980px)');   // dragging a piece is for the phone layout only
 const r2=v=>Math.round(v*100)/100;
 const num=(root,sel,d)=>{const i=root.querySelector(sel),v=i?parseFloat(i.value):NaN;return isFinite(v)?v:d};

 /* ---------- the renderer the Studio draws with ---------- */
 /* Every WebGLRenderer keeps the last scene and camera it was asked to draw. That is the whole
    hook: it tells this file the same camera the editor is looking through, so a tap can be turned
    into a point in the level without touching the editor's own code. */
 const RT=[];
 function hookThree(){
  const T=window.THREE;
  if(!T||typeof T.WebGLRenderer!=='function'||T.__rk62)return !!(T&&T.__rk62);
  const R=T.WebGLRenderer;
  function Patched(){
   const r=new R(...arguments);
   try{
    const draw=r.render;
    r.render=function(scene,camera){r.__rk62s=scene;r.__rk62c=camera;return draw.call(r,scene,camera)};
    RT.push(r);
   }catch(e){}
   return r;
  }
  Patched.prototype=R.prototype;
  try{Object.setPrototypeOf(Patched,R)}catch(e){}
  T.WebGLRenderer=Patched;
  T.__rk62=1;
  return true;
 }

 /* Where a tap on the viewport lands: the surface of whatever is under it, or the ground. */
 function surfaceAt(cx,cy){
  const stu=document.getElementById('stu');
  const cv=stu&&stu.querySelector('.stu-vp canvas');
  if(!cv)return null;
  const r=RT.find(x=>x.domElement===cv);
  if(!r||!r.__rk62s||!r.__rk62c)return null;
  const T=window.THREE;
  if(!T)return null;
  const b=cv.getBoundingClientRect();
  if(!b.width||!b.height)return null;
  const nd=new T.Vector2(((cx-b.left)/b.width)*2-1,-((cy-b.top)/b.height)*2+1);
  const rc=new T.Raycaster();
  rc.setFromCamera(nd,r.__rk62c);
  const hits=rc.intersectObjects(r.__rk62s.children,true).filter(h=>{
   const o=h.object;
   if(!o||o.type!=='Mesh'||!h.face)return false;
   if(o.renderOrder)return false;                    // the move arrows drawn on top of everything
   const m=Array.isArray(o.material)?o.material[0]:o.material;
   if(m&&(m.opacity===0||(m.transparent&&m.opacity<0.05)))return false;
   return true;
  });
  if(hits.length){
   const h=hits[0];
   const n=h.face.normal.clone().transformDirection(h.object.matrixWorld);
   // a side of something is not a landing surface, so that lands on the ground beside it
   return {x:h.point.x,y:n.y>0.5?h.point.y:0,z:h.point.z};
  }
  const pl=new T.Plane(new T.Vector3(0,1,0),0),v=new T.Vector3();
  return rc.ray.intersectPlane(pl,v)?{x:v.x,y:0,z:v.z}:null;
 }

 /* Drop the piece with the editor's own Toolbox, then type the tapped point into its own
    Properties boxes. That is what a person would do with a mouse, only in one tap. */
 function place(kind,type,cx,cy){
  const stu=document.getElementById('stu');
  if(!stu)return 0;
  const btn=stu.querySelector('[data-ins="'+kind+':'+type+'"]');
  if(!btn)return 0;
  const surf=surfaceAt(cx,cy);                  // look first: the new piece would be in the way
  btn.click();
  const pp=document.getElementById('pp');
  if(!surf||!pp)return 1;                       // it is on the level, just where the camera looks
  const set=(k,v)=>{const i=pp.querySelector('[data-nv="'+k+'"]');if(!i)return;if(String(i.value)===String(v))return;
   i.value=v;i.dispatchEvent(new Event('change'))};
  if(kind=='u'){                                  // screen UI has no place in the level
   set('x',r2(Math.max(2,Math.min(98,surf.x))));
   return 1;
  }
  const off=kind=='p'?num(pp,'[data-nv="th"]',.5)/2+.02
   :kind=='d'?num(pp,'[data-nv="sy"]',1)/2+.02
   :kind=='c'?1.2:kind=='x'?.6:0;
  set('y',r2(surf.y+off));
  set('x',r2(surf.x));
  set('z',r2(surf.z));
  return 1;
 }

 /* ---------- moving what is already built ---------- */
 /* The editor wraps the selected object in a BoxHelper (its green selection box). That helper is
    the only handle needed: it carries the object it follows, so a touch can be checked against the
    object itself, whatever its size or shape, and the same X and Z boxes in Properties can be
    filled in as the finger moves. */
 function selRoot(){
  const stu=document.getElementById('stu');
  const cv=stu&&stu.querySelector('.stu-vp canvas');
  if(!cv||!window.THREE)return null;
  const r=RT.find(x=>x.domElement===cv);
  if(!r||!r.__rk62s||!r.__rk62c)return null;
  let bh=null;
  r.__rk62s.traverse(o=>{if(!bh&&o&&o.object&&o.type==='BoxHelper')bh=o});
  if(!bh||!bh.object)return null;
  return {root:bh.object,cam:r.__rk62c,cv};
 }

 const rayAt=(cam,cv,cx,cy)=>{
  const b=cv.getBoundingClientRect();
  if(!b.width||!b.height)return null;
  const T=window.THREE;
  const rc=new T.Raycaster();
  rc.setFromCamera(new T.Vector2(((cx-b.left)/b.width)*2-1,-((cy-b.top)/b.height)*2+1),cam);
  return rc;
 };

 /* The flat ground the finger slides the piece across. A horizon-level camera makes this thin, so
    the plane is the one at the height the piece already sits at, not the floor. */
 const groundHit=(rc,y)=>{
  const T=window.THREE;
  const pl=new T.Plane(new T.Vector3(0,1,0),-y),v=new T.Vector3();
  return rc.ray.intersectPlane(pl,v)?v:null;
 };

 const gridNow=()=>{const s=document.querySelector('#stu #snp');const v=s?parseFloat(s.value):NaN;return isFinite(v)&&v>0?v:.5};

 /* Everything about a drag that started on the selected object: where the finger landed, where the
    piece was, and which of the editor's boxes it will be typed into. */
 function grab(cx,cy){
  const t=selRoot();
  if(!t)return null;
  const rc=rayAt(t.cam,t.cv,cx,cy);
  if(!rc||!rc.intersectObject(t.root,true).length)return null;      // the finger is not on it
  const start=groundHit(rc,t.root.position.y);
  if(!start)return null;
  const pp=document.getElementById('pp');
  const xi=pp&&pp.querySelector('[data-nv="x"]'),zi=pp&&pp.querySelector('[data-nv="z"]');
  if(!xi||!zi)return null;                                        // screen UI and the like
  const sx=parseFloat(xi.value),sz=parseFloat(zi.value);
  if(!isFinite(sx)||!isFinite(sz))return null;
  return {cam:t.cam,cv:t.cv,at:start,y:t.root.position.y,pp,sx,sz,moved:0};
 }

 /* ---------- the bar ---------- */
 function mount(stu){
  if(!stu||stu.dataset.rk62)return;
  const vp=stu.querySelector('.stu-vp');
  if(!vp)return;
  stu.dataset.rk62='1';

  const dock=document.createElement('div');
  dock.className='rk62-dock';
  dock.id='rk62dock';
  dock.innerHTML='<button class="rk62-undo" data-rk62undo="1" title="Undo">↩<em>Undo</em></button>'
   +'<div class="rk62-row">'+PIECES.map(([k,t,ic,n])=>`<button data-rk62="${k}:${t}"><span>${ic}</span><em>${n}</em></button>`).join('')+'</div>'
   +'<button class="rk62-more" data-rk62more="1" title="Every tool">⋯<em>More</em></button>';
  vp.parentNode.insertBefore(dock,vp);

  const tip=document.createElement('div');
  tip.className='rk62-tip';
  tip.id='rk62tip';
  tip.innerHTML='<b id="rk62msg">Tap the ground to place</b><button data-rk62done="1">Done</button>';
  vp.appendChild(tip);

  const bin=document.createElement('button');
  bin.className='rk62-del';
  bin.id='rk62del';
  bin.type='button';
  bin.title='Delete what is selected';
  bin.textContent='🗑';
  vp.appendChild(bin);

  let armed=null;
  const paint=()=>{
   dock.querySelectorAll('[data-rk62]').forEach(b=>b.classList.toggle('on',b.dataset.rk62===armed));
   tip.classList.toggle('on',!!armed);
   if(armed){
    const p=PIECES.find(x=>x[0]+':'+x[1]===armed);
    const m=tip.querySelector('#rk62msg');
    if(m)m.textContent='Tap the ground to place '+(p?p[3].toLowerCase():'it');
   }
  };

  dock.addEventListener('click',e=>{
   if(e.target.closest('[data-rk62more]')){
    const tab=stu.querySelector('.stu-tabs [data-tab=tools]')||stu.querySelector('[data-tab=tools]');
    if(tab)tab.click();
    return;
   }
   if(e.target.closest('[data-rk62undo]')){
    const u=stu.querySelector('#un')||document.getElementById('un');
    if(u)u.click();
    return;
   }
   const b=e.target.closest('[data-rk62]');
   if(!b)return;
   armed=armed===b.dataset.rk62?null:b.dataset.rk62;
   paint();
   if(armed)buzz(10);
  });
  tip.addEventListener('click',e=>{
   if(e.target.closest('[data-rk62done]')){armed=null;paint()}
  });
  bin.addEventListener('click',()=>{
   const d=stu.querySelector('#dl')||document.getElementById('dl');
   if(d)d.click();
  });

  /* A tap is a press and a release in the same place. A look-around or a pinch is not, so those
     still belong to the editor's own camera: only a still finger places anything.

     A finger that lands on the selected piece holds it instead, and slides it across the ground.
     The editor is not told about that press, so its camera stays still while the piece moves. */
  let px=0,py=0,live=0,drag=0,dg=null,next=null,raf=0;

  const flush=()=>{
   raf=0;
   if(!dg||!next)return;
   const box=dg.pp;
   const set=(k,v)=>{const i=box&&box.querySelector('[data-nv="'+k+'"]');if(!i)return;
    if(String(i.value)===String(v))return;i.value=v;i.dispatchEvent(new Event('change'))};
   set('x',next.x);set('z',next.z);
   next=null;
  };

  vp.addEventListener('pointerdown',e=>{
   if(!e.target||e.target.tagName!=='CANVAS')return;
   live++;px=e.clientX;py=e.clientY;drag=0;
   if(dg&&e.pointerId!==dg.id){dg=null;next=null}      // a second finger: the camera can have it
   if(armed||live>1||!PHONE.matches)return;            // not while a piece is being laid out
   const g=grab(e.clientX,e.clientY);
   if(!g)return;
   g.id=e.pointerId;
   dg=g;
   try{e.target.setPointerCapture(e.pointerId)}catch(x){}
   // a drag should be undoable, so open the same snapshot the editor takes when a box is pressed
   try{const xi=g.pp.querySelector('[data-nv="x"]');if(xi)xi.dispatchEvent(new Event('focus'))}catch(x){}
   e.stopPropagation();
  },true);

  vp.addEventListener('pointermove',e=>{
   if(!live)return;
   const dx=e.clientX-px,dy=e.clientY-py;
   drag+=Math.abs(dx)+Math.abs(dy);
   px=e.clientX;py=e.clientY;
   if(!dg||e.pointerId!==dg.id)return;
   dg.moved+=Math.abs(dx)+Math.abs(dy);
   if(dg.moved<5)return;                               // a finger resting on it must not nudge it
   const rc=rayAt(dg.cam,dg.cv,e.clientX,e.clientY);
   const v=rc&&groundHit(rc,dg.y);
   if(!v)return;
   const gr=gridNow(),to=Math.round;
   next={x:r2(to((dg.sx+v.x-dg.at.x)/gr)*gr),z:r2(to((dg.sz+v.z-dg.at.z)/gr)*gr)};
   if(!raf)raf=requestAnimationFrame(flush);
  },true);

  vp.addEventListener('pointerup',e=>{
   const one=live===1;
   live=Math.max(0,live-1);
   if(dg&&e.pointerId===dg.id){
    const moved=dg.moved;
    if(raf){cancelAnimationFrame(raf);raf=0}
    flush();
    dg=null;next=null;
    if(moved>8)buzz(12);
    return;
   }
   if(!armed||!one||drag>14)return;
   if(!e.target||e.target.tagName!=='CANVAS')return;
   const bits=armed.split(':');
   if(place(bits[0],bits[1],e.clientX,e.clientY))buzz(16);
  },true);

  vp.addEventListener('pointercancel',()=>{
   live=0;drag=99;dg=null;next=null;
   if(raf){cancelAnimationFrame(raf);raf=0}
  },true);

  return {stu,bin};
 }

 /* The editor rebuilds its markup every time a Studio opens, so the bar is put back whenever the
    #stu element is a new one. Nothing happens on any other page. */
 let cur=null;
 function tick(){
  hookThree();
  const stu=document.getElementById('stu');
  if(!stu){cur=null;return}
  if(!cur||cur.stu!==stu){
   cur=null;
   const made=mount(stu);
   if(made)cur=made;
  }
  if(!cur)return;
  cur.bin.classList.toggle('on',!!stu.querySelector('.ex.sel'));
 }

 setInterval(tick,350);
 tick();
})();
