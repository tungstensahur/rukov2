/* ---------- v63: a game page worth visiting ---------- */
/* Ruko already had a game page at #/g/<id>, but it was a small card: two buttons, a description and
   a comment box, and nothing on the site linked to it — the only way in was a tiny "💬 · ❤ 0" button
   under a Play button.

   This rebuilds that page as the front door of a game: big art, who made it, how many people have
   visited, likes, comments, who is playing right now, Share, and the rest of that creator's games.
   Tapping a game card anywhere in the app (picture, name or body) now opens its page, so the cards
   behave the way people expect them to.

   Nothing is duplicated: likes use the existing /api/glike, comments use the existing comment box,
   and the numbers come from the existing /api/stats. Deleting this file brings back the old page. */
(function(){
 if(window.RK63)return;
 window.RK63=1;

 const CSS=`
#app .rk63{max-width:1060px}
#app .rk63-back{min-height:40px}
#app .rk63-top{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:22px;align-items:start;margin-top:12px}
#app .rk63-shot{position:relative;border-radius:16px;overflow:hidden;aspect-ratio:16/9;background:var(--bg);border:1px solid var(--bd)}
#app .rk63-shot img{display:block;width:100%;height:100%;object-fit:cover}
#app .rk63-gr{position:absolute;inset:0}
#app .rk63-badges{position:absolute;left:10px;bottom:10px;display:flex;gap:6px;flex-wrap:wrap}
#app .rk63-badge{font-size:11px;font-weight:700;padding:4px 10px;border-radius:99px;background:#0b0e15d9;color:#fff;border:1px solid #ffffff33}
#app .rk63 h1{font-size:30px;line-height:1.12;margin:0 0 6px;word-break:break-word}
#app .rk63-by{color:var(--mut);font-size:13px;line-height:1.5}
#app .rk63-by b{color:var(--ac);cursor:pointer}
#app .rk63-stats{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 0}
#app .rk63-stat{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:8px 12px;min-width:78px}
#app .rk63-stat b{display:block;font-size:17px;line-height:1.2}
#app .rk63-stat span{font-size:11px;color:var(--mut)}
#app .rk63-cta{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
#app .rk63-cta button{min-height:48px;font-size:14px;padding:0 16px;border-radius:11px}
#app .rk63-play{flex:1 1 100%;font-size:17px;font-weight:800}
#app .rk63-cta .rk63-sub{flex:1 1 0;min-width:0}
#app .rk63-like.on{background:#ff4d6d;border-color:#ff4d6d;color:#fff}
#app .rk63-rep{margin:10px 0 0;background:none;border:0;color:var(--mut);font-size:12px;padding:6px 0;min-height:0;text-align:left}
#app .rk63-desc{color:var(--mut);font-size:14px;line-height:1.65;margin:14px 0 0;white-space:pre-wrap;word-break:break-word}
#app .rk63-more{font-size:16px;margin:22px 0 10px;display:flex;align-items:center;gap:8px}
#app .rk63-empty{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:18px;color:var(--mut);font-size:14px}
#app .rk63-cmh{font-size:16px;margin:22px 0 8px;display:flex;align-items:center;gap:8px}
#app .grid .card{cursor:pointer}
#app .grid .card:hover img{outline:2px solid var(--ac);outline-offset:2px}
@media (max-width:760px){
 #app .rk63-top{grid-template-columns:1fr;gap:12px}
 #app .rk63 h1{font-size:23px}
 #app .rk63-stat{flex:1 1 0;min-width:0;padding:7px 10px}
 #app .rk63-stat b{font-size:16px}
 #app .rk63-cta .rk63-sub{font-size:13px;padding:0 8px}
 #app .rk63-cta button{min-height:50px}
}
`;

 if(!document.getElementById('rk63-style')){
  const st=document.createElement('style');
  st.id='rk63-style';
  st.textContent=CSS;
  document.head.appendChild(st);
 }

 /* ---------- the small things browsers and phones show ---------- */
 /* The page itself is served from index.html, which this file does not touch, so the tab icon and
    the colour of the phone's address bar are added here. Nothing visual depends on them; without
    them Ruko looked like an untitled page in a browser tab and had no icon on a home screen. */
 (function head(){
  try{
   const H=document.head;if(!H)return;
   const meta=(name,content,media)=>{
    if(H.querySelector('meta[name="'+name+'"][content="'+content+'"]'))return;
    const m=document.createElement('meta');m.setAttribute('name',name);m.setAttribute('content',content);
    if(media)m.setAttribute('media',media);H.appendChild(m);
   };
   meta('description','Ruko — free 3D games in your browser. Play obby courses and coin hunts, dress up your avatar, and build your own game in Ruko Studio.');
   meta('theme-color','#f4f5fb','(prefers-color-scheme: light)');
   meta('theme-color','#0f1020','(prefers-color-scheme: dark)');
   meta('apple-mobile-web-app-title','Ruko');
   if(!H.querySelector('link[rel="icon"]')){
    const l=document.createElement('link');l.rel='icon';
    l.href='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22><rect width=%2264%22 height=%2264%22 rx=%2214%22 fill=%22%235b4bff%22/><text x=%2232%22 y=%2246%22 font-family=%22Arial%22 font-size=%2242%22 font-weight=%22bold%22 fill=%22white%22 text-anchor=%22middle%22>R</text></svg>';
    H.appendChild(l);
   }
  }catch(e){}
 })();

 const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const genreOf=g=>{try{return gGenre(g)}catch(e){return g.genre||({obby:'Obby',coins:'Coin hunt',roam:'Free roam',custom:'Custom'}[g.mode]||'Obby')}};
 const shotOf=g=>g.thumb||(g.ht?'/api/thumb/'+encodeURIComponent(g.id)+'?v='+(g.tv||0):'');
 const parts=g=>g.n!=null?g.n:(g.objs?g.objs.length:0);
 const scripts=g=>g.sc!=null?g.sc:(g.scripts?g.scripts.length:0);
 const num=n=>{try{return rkNum(n)}catch(e){return String(n||0)}};
 const stat=id=>{try{return rkGameStat(id)}catch(e){return {likes:0,plays:0,comments:0}}};
 const liked=id=>{try{return !!(RKST0&&RKST0.liked&&RKST0.liked.indexOf(id)>=0)}catch(e){return false}};
 const ago=ms=>{try{return rkAgo(ms)}catch(e){return ''}};

 function share(g){
  const url=location.origin+location.pathname+'#/g/'+encodeURIComponent(g.id);
  if(navigator.share){
   navigator.share({title:g.name+' · Ruko',text:'Play '+g.name+' on Ruko',url}).catch(()=>{});
   return;
  }
  const done=()=>toast('Link copied. Send it to a friend.',true);
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(done).catch(()=>{});return}
  try{const i=document.createElement('input');i.value=url;document.body.appendChild(i);i.select();document.execCommand('copy');i.remove();done()}
  catch(e){toast('Copy this link: '+url)}
 }

 function paint(id){
  const g=(typeof games==='function'?games():[]).find(x=>x.id===id);
  if(!g){
   app.innerHTML='<button class="rk63-back" id="rk63bk">← All games</button>'+
    '<div class="rk63" style="margin-top:14px"><div class="rk63-empty"><b>This game is not here any more.</b>'+
    '<div style="margin-top:6px">It may have been deleted by its creator. There are plenty of others.</div></div>'+
    '<div style="margin-top:14px"><button class="pri" id="rk63find">🎮 Find a game</button></div></div>';
   const b=document.getElementById('rk63bk'),f=document.getElementById('rk63find');
   if(b)b.onclick=()=>location.hash='#/games';
   if(f)f.onclick=()=>location.hash='#/games';
   document.title='Game not found · Ruko';
   return;
  }
  const me=typeof cur==='function'?cur():null;
  const t=shotOf(g),s=stat(id),isLiked=liked(id);
  const mine=!!(me&&g.creator&&String(g.creator).toLowerCase()===String(me.name).toLowerCase());
  const live=(typeof LIVE!=='undefined'&&LIVE[g.id])||0;
  const v=s.plays||(typeof GP!=='undefined'?GP[g.id]:0)||0;
  const others=(typeof games==='function'?games():[]).filter(x=>x.id!==g.id&&x.creator===g.creator).slice(0,6);

  app.innerHTML='<button class="rk63-back" id="rk63bk">← All games</button>'+
  '<div class="rk63"><div class="rk63-top">'+
   '<div class="rk63-shot">'+
    (t?'<img src="'+E(t)+'" alt="'+E(g.name)+'">':'<div class="rk63-gr" style="background:linear-gradient('+E(g.sky||'#8fd3ff')+','+E(g.ground||'#5bd16a')+')"></div>')+
    '<div class="rk63-badges"><span class="rk63-badge">'+E(genreOf(g))+'</span>'+
     (g.pvp?'<span class="rk63-badge">⚔️ PVP</span>':'')+
     '<span class="rk63-badge rk63-now"'+(live?'':' style="display:none"')+'>🟢 '+live+' playing</span></div>'+
   '</div>'+
   '<div>'+
    '<h1>'+E(g.name||'Untitled')+'</h1>'+
    '<div class="rk63-by">By <b data-u="'+E(g.creator||'Ruko')+'">'+E(g.creator||'Ruko')+'</b>'+
     (g.at?' · made '+ago(g.at):'')+(mine?' · your game':'')+'</div>'+
    '<div class="rk63-stats">'+
     '<div class="rk63-stat"><b>'+num(v)+'</b><span>'+(v==1?'visit':'visits')+'</span></div>'+
     '<div class="rk63-stat"><b id="rk63likes">'+num(s.likes)+'</b><span>'+(s.likes==1?'like':'likes')+'</span></div>'+
     '<div class="rk63-stat"><b id="rk63cms">'+num(s.comments)+'</b><span>'+(s.comments==1?'comment':'comments')+'</span></div>'+
     '<div class="rk63-stat"><b>'+num(parts(g))+'</b><span>'+(parts(g)==1?'part':'parts')+'</span></div>'+
    '</div>'+
    '<div class="rk63-cta">'+
     '<button class="pri rk63-play" id="rk63play">▶ Play</button>'+
     '<button class="rk63-sub rk63-like'+(isLiked?' on':'')+'" id="rk63like">'+(isLiked?'❤ Liked':'♡ Like')+'</button>'+
     '<button class="rk63-sub" id="rk63solo">Practice solo</button>'+
     '<button class="rk63-sub" id="rk63share">🔗 Share</button>'+
    '</div>'+
    '<button class="rk63-rep" id="rk63rep">⚑ Report this game</button>'+
    '<p class="rk63-desc">'+(g.desc?E(g.desc):'<i>No description yet.</i>')+
     (scripts(g)?'</p><p class="rk63-desc" style="margin-top:8px">🧠 '+num(scripts(g))+' block script'+(scripts(g)==1?'':'s')+'</p>':'</p>')+
    (mine?'<p class="rk63-desc" style="margin-top:8px">This is yours. Open <b>Create → Game</b> to keep building it.</p>':'')+
   '</div></div>'+

   '<div id="rk63cm"></div>'+

   '<div class="rk63-more">⭐ <b>More from '+E(g.creator||'Ruko')+'</b></div>'+
   (others.length?'<div class="grid">'+others.map(gcard).join('')+'</div>'
    :'<div class="rk63-empty">Nothing else from '+E(g.creator||'Ruko')+' yet.</div>')+
  '</div>';

  document.title=(g.name||'Untitled')+' · Ruko';

  const bk=document.getElementById('rk63bk');if(bk)bk.onclick=()=>location.hash='#/games';
  const pl=document.getElementById('rk63play');
  if(pl)pl.onclick=()=>{try{playAuto(g)}catch(e){try{play(g)}catch(e2){}}};
  const so=document.getElementById('rk63solo');
  if(so)so.onclick=()=>{try{play(g)}catch(e){}};
  const sh=document.getElementById('rk63share');if(sh)sh.onclick=()=>share(g);
  const rp=document.getElementById('rk63rep');
  if(rp)rp.onclick=()=>{try{rModal('game',g.id,g.name)}catch(e){}};
  const lk=document.getElementById('rk63like');
  if(lk)lk.onclick=()=>{
   lk.disabled=true;
   api('/api/glike',{id:g.id}).then(r=>{
    lk.disabled=false;
    if(!r||r.error)return toast((r&&r.error)||'Could not like that game.');
    try{
     if(RKST0&&RKST0.liked)RKST0.liked=r.liked?RKST0.liked.concat([g.id]).filter((v,i,a)=>a.indexOf(v)==i):RKST0.liked.filter(x=>x!=g.id);
     if(RKST0&&RKST0.games&&RKST0.games[g.id])RKST0.games[g.id].likes=r.n;
    }catch(e){}
    const n=document.getElementById('rk63likes');if(n)n.textContent=num(r.n);
    lk.className='rk63-sub rk63-like'+(r.liked?' on':'');
    lk.textContent=r.liked?'❤ Liked':'♡ Like';
    toast(r.liked?'Added to your likes.':'Like removed.',true);
   },()=>{lk.disabled=false;toast('Could not like that game.')});
  };

  /* the cards under "More from" get their Play buttons wired here; their pictures and names open
     this same page through the listener at the bottom of the file */
  app.querySelectorAll('[data-g]').forEach(b=>{if(b.id=='rk63play')return;if(!b.dataset.g)return;
   b.onclick=()=>{const x=games().find(y=>y.id==b.dataset.g);if(x)playAuto(x)}});
  app.querySelectorAll('[data-solo]').forEach(b=>{if(b.id=='rk63solo')return;if(!b.dataset.solo)return;
   b.onclick=()=>{const x=games().find(y=>y.id==b.dataset.solo);if(x)play(x)}});

  /* likes, comments and the number of people playing come from the server, and fill in when they
     arrive so the page never waits on them */
  try{
   if(typeof rkComments==='function')rkComments('game',g.id,document.getElementById('rk63cm'));
  }catch(e){}
  try{
   if(typeof rkStats==='function')rkStats().then(()=>{
    if(!/^#\/g\//.test(location.hash))return;
    const s2=stat(g.id),a=document.getElementById('rk63likes'),b2=document.getElementById('rk63cms');
    if(a)a.textContent=num(s2.likes);
    if(b2)b2.textContent=num(s2.comments);
    const l=document.getElementById('rk63like');
    if(l&&liked(g.id)){l.className='rk63-sub rk63-like on';l.textContent='❤ Liked'}
   });
  }catch(e){}
  api('/api/servers').then(r=>{
   if(!r||!r.players||!/^#\/g\//.test(location.hash))return;
   let n=0;
   r.players.forEach(p=>{if(p.server&&p.server.replace(/x\d+$/,'')===g.id)n++});
   if(!n)return;
   try{LIVE[g.id]=n}catch(e){}
   const badge=document.querySelector('#app .rk63-now');
   if(badge){badge.style.display='';badge.textContent='🟢 '+n+' playing'}
  },()=>{});
 }

 /* ---------- the route ---------- */
 /* The app's router falls back to home() for addresses it does not know, and 22 paints #/g/<id> by
    wrapping render(). This wraps render() once more, so the page below is the one that gets drawn. */
 const gameId=()=>{const m=/^#\/g\/([\w-]+)/.exec(location.hash||'');return m?m[1]:null};
 const alias=()=>{const m=/^#\/game\/([\w-]+)/.exec(location.hash||'');return m?m[1]:null};

 const prevRender=render;
 render=function(){
  const a=alias();
  if(a){location.replace('#/g/'+a);return}
  const id=gameId();
  if(id){
   try{paint(id)}catch(e){}
   scrollTo(0,0);
   return;
  }
  document.title='Ruko';
  return prevRender.apply(this,arguments);
 };

 /* ---------- every game card is a door ---------- */
 /* Cards are built in several places (Games, profiles, this page). One listener turns a tap on the
    picture, the name or the body of a card into a visit to that game's page. A card's own buttons
    keep doing their own job. */
 document.addEventListener('click',e=>{
  const t=e.target;
  if(!t||!t.closest)return;
  if(t.closest('#stu,#game,#msheet,#rkpanel'))return;
  if(t.closest('button,a,input,select,textarea,label,[data-u],[data-h]'))return;
  const card=t.closest('.card');
  if(!card)return;
  const p=card.querySelector('[data-g]');
  if(!p||!p.dataset.g)return;
  e.preventDefault();
  e.stopPropagation();
  location.hash='#/g/'+encodeURIComponent(p.dataset.g);
 },true);

 /* this file arrives after the first screen, so a link straight to a game needs a paint */
 if((gameId()||alias())&&typeof render==='function')try{render()}catch(e){}

 window.RK63GAME={paint,share};
})();
