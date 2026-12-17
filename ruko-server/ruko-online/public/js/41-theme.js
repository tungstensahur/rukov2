/* ---------- v41: the Ruko look ---------- */
/* The page only ever carries /js files, so the look ships as a script that adds its own stylesheet.
   Everything in it is an override, so removing this file puts the old look back.

   v64: the Roblox-website look. A white top bar with the tilted-square mark and a search box,
   cobalt blue for actions, pale grey pills for controls, thin hairlines instead of heavy borders,
   flat cards with small corners, and a dark sign-in page with a tilted wall of game art. Studio
   (.stu) and the in-game screen (#game) keep their own looks; none of this touches them. */
(function(){
 if(document.getElementById('rk-theme'))return;

 /* The page font: Builder Sans is Roblox's own face and is not free to embed, so Figtree is used
    as its stand-in and the real thing (or the system font) is the fallback. */
 try{
  if(!document.getElementById('rk-font')){
   const l=document.createElement('link');l.id='rk-font';l.rel='stylesheet';
   l.href='https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700;900&display=swap';
   document.head.appendChild(l);
  }
 }catch(e){}

 /* Sign-in backdrop: a wall of colourful rounded tiles, laid on at an angle and dimmed. It is built
    here as an SVG so the stylesheet itself stays readable. */
 let MOSAIC='';
 try{
  const COLS=['#335fff','#7c4dff','#ff7a45','#1fae6b','#ff4d8d','#12a3c4','#ffc531','#e5484d','#8b5cf6','#27a96a','#ff9f43','#4aa8ff'];
  let t='';
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
   const i=(r*7+c*3)%COLS.length,x=c*150+(r%2?34:0)-60,y=r*116-40,col=COLS[i];
   t+="<rect x='"+x+"' y='"+y+"' width='122' height='92' rx='16' fill='"+col+"'/>";
   t+="<rect x='"+x+"' y='"+y+"' width='122' height='92' rx='16' fill='url(#g)'/>";
   t+="<circle cx='"+(x+34)+"' cy='"+(y+46)+"' r='17' fill='#fff' fill-opacity='.20'/>";
   t+="<rect x='"+(x+60)+"' y='"+(y+28)+"' width='40' height='36' rx='8' fill='#fff' fill-opacity='.18'/>";
  }
  const svg="<svg xmlns='http://www.w3.org/2000/svg' width='1400' height='1100' viewBox='0 0 1400 1100'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#000' stop-opacity='0'/><stop offset='1' stop-color='#000' stop-opacity='.35'/></linearGradient></defs><rect width='1400' height='1100' fill='#121215'/>"+t+"</svg>";
  MOSAIC='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
 }catch(e){}

 const CSS=`
:root{
 --rk-mark:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cg transform='rotate(-12 12 12)'%3E%3Cpath fill-rule='evenodd' d='M5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4Zm3.3 4.8v6.4h6.4V8.8Z'/%3E%3C/g%3E%3C/svg%3E");
}
:root{
 --bg:#ffffff;
 --bg-2:#f2f4f7;
 --card:#ffffff;
 --tx:#121215;
 --mut:#5c6170;
 --ac:#335fff;
 --ac-d:#1446ff;
 --bd:#e4e6eb;
 --bd-2:#d5d7dd;
 --ok:#1f9d63;
 --bad:#df281f;
 --sh:0 1px 2px rgba(18,18,21,.06);
 --sh-2:0 10px 24px rgba(18,18,21,.12);
 --r:8px;
 --r-lg:12px;
 color-scheme:light;
}
@media (prefers-color-scheme:dark){
 :root:not([data-theme="light"]){
  --bg:#121215;--bg-2:#212326;--card:#191a1f;--tx:#f7f7f8;--mut:#bcbec8;
  --ac:#335fff;--ac-d:#5c7dff;--bd:#2a2d36;--bd-2:#3d414c;
  --ok:#39c582;--bad:#e75750;--sh:0 1px 2px rgba(0,0,0,.35);--sh-2:0 10px 24px rgba(0,0,0,.5);
  color-scheme:dark;
 }
}
:root[data-theme="dark"]{
 --bg:#121215;--bg-2:#212326;--card:#191a1f;--tx:#f7f7f8;--mut:#bcbec8;
 --ac:#335fff;--ac-d:#5c7dff;--bd:#2a2d36;--bd-2:#3d414c;
 --ok:#39c582;--bad:#e75750;--sh:0 1px 2px rgba(0,0,0,.35);--sh-2:0 10px 24px rgba(0,0,0,.5);
 color-scheme:dark;
}

html,body{
 background:var(--bg);color:var(--tx);
 font-family:"Figtree","Builder Sans","Helvetica Neue",Helvetica,Arial,sans-serif;
 font-size:15px;line-height:1.45;-webkit-font-smoothing:antialiased;
}
main{padding:20px 16px 48px}
h1,h2,h3{letter-spacing:-.015em;color:var(--tx)}
h2{font-size:25px;font-weight:700;margin:4px 0 16px;display:flex;align-items:center;gap:8px 10px;flex-wrap:wrap}
h3{font-size:17px;font-weight:700}
h2 .mut,h2 span.mut{font-size:14px;font-weight:400;color:var(--mut)}
.mut{color:var(--mut)}
.err{color:var(--bad);font-weight:600}
a,u{text-underline-offset:2px}

/* ---------- the top bar: white, flat, with the mark and the search box ---------- */
#top{
 background:var(--card);color:var(--tx);border-bottom:1px solid var(--bd);
 box-shadow:none;padding:0 20px;height:60px;gap:10px;align-items:center;
 position:sticky;top:env(safe-area-inset-top,0px);z-index:30;
}
#top .logo{
 color:var(--tx);font-weight:900;font-size:21px;letter-spacing:-.01em;margin-right:2px;
 display:inline-flex;align-items:center;gap:8px;line-height:1;flex:none;
}
#top .logo::before{
 content:"";width:24px;height:24px;flex:none;display:inline-block;background:currentColor;
 -webkit-mask:var(--rk-mark) center/contain no-repeat;mask:var(--rk-mark) center/contain no-repeat;
}
#top nav{gap:2px;align-items:center}
#top nav button{
 background:transparent;color:#494d5a;border:1px solid transparent;border-radius:8px;
 font-weight:600;font-size:14px;padding:7px 11px;min-height:36px;box-shadow:none;gap:6px;
}
#top nav button:hover{background:var(--bg-2);color:var(--tx);border-color:transparent}
#top nav button.on,#top nav button.pri{background:#edf1ff;color:var(--ac);border-color:transparent}
#coins,#tkcoins{
 background:var(--bg-2);border:1px solid transparent;border-radius:8px;
 padding:5px 10px;font-weight:700;font-size:14px;color:var(--tx);white-space:nowrap;
}
#top>button{background:var(--bg-2);border:1px solid transparent;color:var(--tx);font-weight:600;border-radius:8px;padding:7px 12px;font-size:13.5px;box-shadow:none}
#top>button:hover{background:var(--bd)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) #top nav button{color:#bcbec8}:root:not([data-theme="light"]) #top nav button.on,:root:not([data-theme="light"]) #top nav button.pri{background:rgba(51,95,255,.2);color:#9db3ff}}
:root[data-theme="dark"] #top nav button{color:#bcbec8}
:root[data-theme="dark"] #top nav button.on,:root[data-theme="dark"] #top nav button.pri{background:rgba(51,95,255,.2);color:#9db3ff}
#top nav button .ic{font-size:16px;line-height:1}

/* the search field in the bar (wide screens only, so the tabs are never squeezed on a laptop) */
.rk-hsearch{
 display:none;align-items:center;gap:8px;flex:0 1 260px;max-width:300px;min-width:170px;
 height:38px;padding:0 12px;margin:0 6px;background:var(--bg-2);
 border:1px solid transparent;border-radius:8px;
}
@media (min-width:1200px){.rk-hsearch{display:flex}}
.rk-hsearch:focus-within{background:var(--card);border-color:var(--ac);box-shadow:0 0 0 2px rgba(51,95,255,.18)}
.rk-hsearch svg{width:18px;height:18px;color:var(--mut);flex:none}
.rk-hsearch input{
 flex:1;min-width:0;width:auto;margin:0;padding:0;height:auto;min-height:0;
 border:0!important;background:transparent!important;box-shadow:none!important;
 font-size:14px;font-weight:400;color:var(--tx);
}

/* ---------- buttons: flat, 8px corners, cobalt for the main action ---------- */
button{
 border:1px solid transparent;background:var(--bg-2);color:var(--tx);
 padding:8px 16px;border-radius:8px;font-weight:600;font-size:14px;line-height:1.2;
 min-height:36px;cursor:pointer;box-shadow:none;
 transition:background .12s,border-color .12s,color .12s;
}
button:hover{background:var(--bd)}
button:active{transform:none}
button.on{background:var(--tx);color:var(--bg);border-color:var(--tx)}
button.pri{background:var(--ac);color:#fff;border-color:var(--ac);font-weight:700}
button.pri:hover{background:var(--ac-d);border-color:var(--ac-d)}
button:disabled{opacity:.45;box-shadow:none;cursor:default}
button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.chips button,.tabs button,.sc button,.rk-avtabs button{box-shadow:none}

/* ---------- inputs: pale grey fill, white and ringed on focus ---------- */
input,select,textarea{
 background:var(--bg-2);border:1px solid transparent;color:var(--tx);
 border-radius:8px;padding:9px 12px;margin:5px 0 12px;font-weight:400;font-size:14px;
 min-height:40px;transition:border-color .12s,box-shadow .12s,background .12s;
}
select{padding-right:32px}
input::placeholder,textarea::placeholder{color:var(--mut)}
input:hover,select:hover,textarea:hover{border-color:var(--bd-2)}
input:focus,select:focus,textarea:focus{
 outline:0;background:var(--card);border-color:var(--ac);box-shadow:0 0 0 2px rgba(51,95,255,.2);
}
label{font-weight:600;font-size:12.5px;color:var(--mut);display:block;margin-top:8px}
input[type=color]{height:44px;padding:3px}
input[type=range]{padding:0;border:0;background:transparent;min-height:0;accent-color:var(--ac)}
input[type=checkbox]{min-height:0;width:auto}

/* ---------- cards and listings ---------- */
.card{
 background:var(--card);border:1px solid var(--bd);border-radius:12px;
 padding:16px;box-shadow:none;
}
html[data-ui=on] .card{border-radius:12px;padding:16px 18px}
.tile{cursor:pointer;transition:transform .14s ease,box-shadow .14s ease,border-color .14s ease}
.tile:hover{transform:translateY(-2px);box-shadow:var(--sh-2);border-color:var(--bd-2)}
.tile:active{transform:none}
.tile img{border-radius:10px;background:var(--bg-2)}
.gcard{border-radius:10px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:16px}
html[data-ui=on] .grid{grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px}
.wc{box-shadow:none;border-radius:10px}
.wc.sel{border-color:var(--ac);background:var(--bg-2)}

/* ---------- chips and tabs ---------- */
.chips{gap:8px;margin:12px 0}
.chips button{
 padding:7px 12px;border-radius:8px;font-size:13px;font-weight:600;
 background:var(--bg-2);border:1px solid transparent;color:var(--tx);min-height:34px;
}
.chips button:hover{background:var(--bd);border-color:transparent;color:var(--tx)}
.chips button.on{background:var(--tx);color:var(--bg);border-color:var(--tx)}
.tabs{
 gap:4px;padding:4px;background:var(--bg-2);border:0;border-radius:8px;margin:16px 0;box-shadow:none;
}
.tabs button{
 flex:1;border:0;background:transparent;box-shadow:none;border-radius:6px;
 font-size:14px;font-weight:600;color:var(--mut);padding:8px 12px;line-height:1.2;min-height:36px;
}
.tabs button:hover{background:transparent;color:var(--tx)}
.tabs button.on{background:var(--card);color:var(--tx);box-shadow:0 1px 2px rgba(18,18,21,.16)}
html[data-ui=on] .tabs{display:inline-flex;flex-wrap:wrap;background:var(--bg-2);border:0;border-radius:8px;padding:4px;margin:0 0 18px}
html[data-ui=on] .tabs button{flex:0 0 auto;padding:8px 14px;min-height:36px;color:var(--mut);background:transparent}
html[data-ui=on] .tabs button:hover{background:transparent;color:var(--tx)}
html[data-ui=on] .tabs button.on{background:var(--card);color:var(--tx);box-shadow:0 1px 2px rgba(18,18,21,.16)}

/* the avatar's own tab strip, matched to the rest */
.rk-avtabs{background:var(--bg-2);border:0;border-radius:8px;padding:4px;box-shadow:none;gap:4px}
.rk-avtabs button{
 box-shadow:none;border:0;background:transparent;color:var(--mut);font-weight:600;
 border-radius:6px;line-height:1.2;min-height:38px;
}
.rk-avtabs button:hover{background:transparent;color:var(--tx);border-color:transparent}
.rk-avtabs button.on{background:var(--card);color:var(--tx);border-color:transparent;box-shadow:0 1px 2px rgba(18,18,21,.16)}
html[data-ui=on] .rk-avtabs{background:var(--bg-2);border:0;border-radius:8px;padding:4px}
html[data-ui=on] .rk-avtabs button{background:transparent;color:var(--mut);border:0}
html[data-ui=on] .rk-avtabs button.on{background:var(--card);color:var(--tx)}

/* ---------- game tiles: picture, title, info, play ---------- */
.gcx{
 padding:0;border:0;background:transparent;box-shadow:none;border-radius:0;
 display:flex;flex-direction:column;min-width:0;gap:0;height:100%;
}
.gcx>img,.gcx>.gcard{
 width:100%;aspect-ratio:16/9;object-fit:cover;display:block;border-radius:12px;
 margin:0 0 8px;background:var(--bg-2);box-shadow:0 1px 3px rgba(18,18,21,.14);
 transition:filter .12s ease;
}
.gcx:hover>img,.gcx:hover>.gcard{filter:brightness(.93)}
.gcx>b,.gcx>.gcx-name{font-size:15px;font-weight:700;line-height:1.25;color:var(--tx);display:block;margin:0}
.gcx .gcx-meta{font-size:12.5px;color:var(--mut);display:flex;flex-wrap:wrap;gap:2px 8px;margin-top:3px}
.gcx .gcx-by{font-size:12.5px;color:var(--mut);margin-top:2px}
.gcx .gcx-by u{color:var(--mut);cursor:pointer;text-decoration:none}
.gcx .gcx-by u:hover{color:var(--ac);text-decoration:underline}
.gcx .gcx-desc{
 font-size:13px;color:var(--mut);line-height:1.4;margin:5px 0 4px;min-height:2.7em!important;flex:1 1 auto;
 display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;
}
.gcx button[data-g]{width:100%;margin:0;min-height:38px;font-size:14px;font-weight:700}
.gcx button[data-solo]{width:100%;margin:6px 0 0;font-size:13px;min-height:34px;padding:6px 10px}
.gcx .rk-gm,.gcx .rk-rep-game{
 width:auto;margin:4px 0 0;padding:4px 0;min-height:0;font-size:12px;
 background:none;border:0;color:var(--mut);text-align:left;box-shadow:none;
}
.gcx .rk-gm:hover,.gcx .rk-rep-game:hover{color:var(--tx);background:none}
#gg{grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}

/* ---------- catalog ---------- */
.cat-hero{background:var(--card) !important;border:1px solid var(--bd);border-radius:16px;padding:18px;box-shadow:none}
.cat-hero-art{background:var(--bg-2);border:0;border-radius:12px}
.cat-title{font-weight:700;letter-spacing:-.02em}
.cat-kicker{color:var(--ac)}
.cat-tile{
 background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:10px;box-shadow:none;
}
.cat-tile:hover{transform:translateY(-2px);border-color:var(--bd-2);box-shadow:var(--sh-2)}
.cat-shot{background:var(--bg-2);border-radius:10px}
.cat-flag{border-radius:6px;font-weight:700;letter-spacing:0}
.cat-love{background:rgba(18,18,21,.76);border-radius:6px}
.cat-bar{background:var(--card);border:1px solid var(--bd);border-radius:12px;box-shadow:none}
.cat-grid{grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:16px}

/* ---------- home ---------- */
.hgrid{gap:16px}
.hav{background:var(--bg-2);border-radius:12px;box-shadow:none}
.hhd b{font-size:15px;font-weight:700}
.hhd button{font-size:12.5px;padding:5px 10px;min-height:30px}
#rkstreak{border-color:var(--bd)!important;border-radius:12px}
.rk-day{border-radius:6px;font-weight:700}
.rk-dots i{border-radius:99px}
#app .rkrc b{font-weight:700;font-size:13.5px}
#app .rkrc img,#app .rkrc .rkgr{border-radius:12px;border:0;box-shadow:0 1px 3px rgba(18,18,21,.14)}
#app .rkrc:hover img,#app .rkrc:hover .rkgr{outline:0;filter:brightness(.93)}
.hfl button{border-radius:8px;background:var(--bg-2);font-size:13px}
.npost{border-top-color:var(--bd)}

/* ---------- item and profile pages ---------- */
.stat{gap:22px}
.stat b{font-size:23px;font-weight:700}
.hsticky img{border:1px solid var(--bd);border-radius:12px;background:var(--bg-2)}
.hed{gap:18px}
.stg{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--mut);font-weight:700}

/* ---------- game page ---------- */
#app .rk63 h1{font-size:32px;font-weight:700;letter-spacing:-.02em}
#app .rk63-shot{border-radius:12px;border:0;background:var(--bg-2)}
#app .rk63-stat{background:var(--bg-2);border:0;border-radius:8px}
#app .rk63-cta button{border-radius:8px;min-height:46px}
#app .rk63-play{font-weight:700;font-size:17px}
#app .rk63-badge{border-radius:6px;border:0}
#app .rk63-like.on{background:#e0245e;border-color:#e0245e}
#app .rk63-rep{color:var(--mut)}

/* ---------- the sign-in page: dark canvas, wall of game art, centred mark ---------- */
html.rk-login{background:#121215}
html.rk-login body{background:#121215;color:#f7f7f8;overflow-x:hidden}
html.rk-login body::before{
 content:"";position:fixed;inset:-30%;z-index:0;pointer-events:none;
 background:#121215 ${MOSAIC} center/cover no-repeat;
 transform:rotate(-12deg);opacity:.95;
}
html.rk-login body::after{
 content:"";position:fixed;inset:0;z-index:0;pointer-events:none;
 background:radial-gradient(120% 95% at 50% 42%,rgba(18,18,21,.46),rgba(18,18,21,.93));
}
html.rk-login #app{position:relative;z-index:1}
.rw-auth{max-width:440px;margin:0 auto;padding:26px 0 56px}
.rw-hero{text-align:center;padding:4px 0 18px}
.rw-logo{
 display:inline-flex;align-items:center;gap:10px;color:#fff;font-weight:900;font-size:46px;
 letter-spacing:-.02em;line-height:1;text-shadow:none;
}
.rw-logo::before{
 content:"";width:44px;height:44px;flex:none;background:currentColor;
 -webkit-mask:var(--rk-mark) center/contain no-repeat;mask:var(--rk-mark) center/contain no-repeat;
}
.rw-tag{color:#bcbec8;margin:10px 0 0;font-size:15px;font-weight:400}
.rw-pills{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:14px}
.rw-pills span{font-size:12px;background:#ffffff14;border:1px solid #ffffff1f;color:#f7f7f8;padding:5px 11px;border-radius:999px}
.rw-card{
 background:#191a1f;border:1px solid #2a2d36;border-radius:8px;padding:18px;margin:0;max-width:100%;
 color:#f7f7f8;box-shadow:0 24px 60px rgba(0,0,0,.45);
}
.rw-card .tabs{background:#ffffff12;border:0;border-radius:8px;padding:4px;margin:0 0 14px}
.rw-card .tabs button{color:#bcbec8;border-radius:6px;font-weight:600}
.rw-card .tabs button.on{background:#f7f7f8;color:#121215;box-shadow:none}
.rw-card input{background:#ffffff12;border:1px solid #494d5a;color:#f7f7f8;border-radius:8px;min-height:42px}
.rw-card input::placeholder{color:#bcbec8}
.rw-card input:focus{background:#ffffff1c;border-color:#70a0ff;box-shadow:0 0 0 2px rgba(112,160,255,.25)}
.rw-card .pri{background:var(--ac);border-color:var(--ac);min-height:42px;border-radius:8px;font-size:15px}
.rw-card .pri:hover{background:var(--ac-d)}
.rw-fine{color:#bcbec8;font-size:12px;text-align:center;margin:12px 0 0;line-height:1.4}
.rw-list{list-style:none;padding:0;margin:18px 0 0;display:grid;gap:8px}
.rw-list li{display:flex;gap:12px;align-items:center;background:#191a1f;border:1px solid #2a2d36;border-radius:8px;padding:12px;color:#f7f7f8}
.rw-list li>span{font-size:22px;line-height:1;width:28px;text-align:center;flex:none}
.rw-list b{display:block;font-size:14px}
.rw-list small{display:block;color:#bcbec8;font-size:12px;line-height:1.35;margin-top:2px}

/* ---------- phones ---------- */
@media (max-width:600px){
 h2{font-size:21px}
 main{padding:14px 12px 96px}
 .card{padding:14px;border-radius:12px}
 button{padding:9px 13px}
 .grid,#gg{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:14px 10px}
 .gcx>b,.gcx>.gcx-name{font-size:14px}
 .gcx .gcx-desc{display:none}
 .gcx button[data-g]{min-height:36px;font-size:13px;margin-top:8px}
 .gcx button[data-solo]{font-size:12px;min-height:32px}
 .gcx .gcx-by{display:none}
 .cat-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 10px}
 .cat-hero{padding:14px;border-radius:14px}
}
@media (max-width:900px){
 #top{padding:0 12px;height:56px;gap:8px}
 #top .logo{font-size:19px;gap:6px}
 #top .logo::before{width:21px;height:21px}
 #top nav{gap:0}
}
[data-dev=mobile] #top{background:var(--card);border-bottom:1px solid var(--bd)}
[data-dev=mobile] #coins{background:var(--bg-2);color:var(--tx);border-color:transparent}
[data-dev=mobile] #top nav{
 background:var(--card);border-top:1px solid var(--bd);
 box-shadow:0 -2px 10px rgba(18,18,21,.07);
 padding:6px 4px calc(6px + env(safe-area-inset-bottom,0px));
}
[data-dev=mobile] #top nav button{color:var(--mut);border-radius:8px;font-weight:600}
[data-dev=mobile] #top nav button .ic{font-size:19px}
[data-dev=mobile] #top nav button.on{background:transparent;color:var(--ac);border-color:transparent}
[data-dev=mobile] #top nav button:active{background:var(--bg-2)}
#msb{background:var(--card);border-radius:16px 16px 0 0}
.msi{color:var(--tx);border-bottom-color:var(--bd)}
.msi .ic{color:var(--mut)}
`;
 const st=document.createElement('style');
 st.id='rk-theme';
 st.textContent=CSS;
 document.head.appendChild(st);

 /* The sign-in class, kept in step with the page: when the auth card is on screen the whole page
    goes dark, the way Roblox's own sign-in page does. */
 const markLogin=()=>{try{document.documentElement.classList.toggle('rk-login',!!document.querySelector('.rw-auth'))}catch(e){}};
 try{new MutationObserver(markLogin).observe(app,{childList:true,subtree:true})}catch(e){}
 addEventListener('hashchange',markLogin);markLogin();

 /* The search field in the top bar. Enter goes to the Games page with that search already typed. */
 try{
  const top=document.getElementById('top'),nav=top&&top.querySelector('nav');
  if(top&&nav&&!top.querySelector('.rk-hsearch')){
   const d=document.createElement('div');d.className='rk-hsearch';
   d.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20.4 20.4 16.3 16.3"/></svg><input id="rk-hq" type="search" placeholder="Search games" aria-label="Search games" autocomplete="off">';
   top.insertBefore(d,nav);
   const inp=d.querySelector('input');
   inp.addEventListener('keydown',e=>{
    if(e.key!=='Enter')return;
    e.preventDefault();
    const q=inp.value.trim();
    try{GF.q=q}catch(err){}
    if(/^#\/games\b/.test(String(location.hash||''))){try{render()}catch(err){}}
    else location.hash='#/games';
    inp.blur();
   });
  }
 }catch(e){}

 // Faces are shop items now, and their drawings and shop hooks live in their own file. It is
 // started here, the same way 39-clothes.js starts this one: with a timestamp, never a stale copy.
 try{
  if(!window.RKFACE){
   const f=document.createElement('script');
   f.src='js/56-faces.js?v='+Date.now();
   document.body.appendChild(f);
  }
 }catch(e){}
 // The in-game chat is part of the same look, and this file is the last one the page loads, so it
 // starts it the same way 39-clothes.js starts this one.
 try{
  if(!window.RKGC){
   const g=document.createElement('script');
   g.src='js/42-ingame-chat.js?v='+Date.now();
   document.body.appendChild(g);
  }
 }catch(e){}

 // The bar never showed which tab you are on; a game site should. The route lives in the hash, so
 // the matching button is lit from here instead of touching the router.
 const mark=()=>{
  const seg=String(location.hash||'').replace(/^#\/?/,'').split('/')[0];
  document.querySelectorAll('#top nav button').forEach(b=>{
   const r=b.dataset.r==null?'':b.dataset.r;
   b.classList.toggle('on',r?r===seg:seg==='');
  });
 };
 addEventListener('hashchange',mark);setTimeout(mark,300);setInterval(mark,1500);
})();
/* ---------- v57: the tab icons ----------
   The bars used emoji, which render differently on every phone and read like a chat app rather than
   a company. These are drawn in the page instead: 24-unit line icons with rounded joins, one accent
   part each, the same weight for all of them. They take the button's colour, so the active tab still
   lights up, and one observer keeps the bars that are built later (top bar buttons, the More sheet,
   the avatar tabs) in step. */
(function(){
 if(window.rkIcons)return;window.rkIcons=1;
 const A='var(--ac,#335fff)';
 const S=b=>'<svg class="rki" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+b+'</svg>';
 const I={
  home:S('<path d="M3.6 10.7 12 4l8.4 6.7"/><path d="M6 9.5V19a1.6 1.6 0 0 0 1.6 1.6h8.8A1.6 1.6 0 0 0 18 19V9.5"/><path stroke="'+A+'" d="M10.2 20.6v-4.1a1.8 1.8 0 0 1 3.6 0v4.1"/>'),
  catalog:S('<path d="M4.9 8.6h14.2l-1.2 10.1a1.7 1.7 0 0 1-1.7 1.5H7.8a1.7 1.7 0 0 1-1.7-1.5Z"/><path stroke="'+A+'" d="M9.1 8.6V7.2a2.9 2.9 0 0 1 5.8 0v1.4"/><path d="M9.7 13.4h4.6"/>'),
  friends:S('<circle cx="9.4" cy="8.6" r="3.3"/><path d="M3.4 19.7a6 6 0 0 1 12 0"/><circle cx="16.6" cy="7.9" r="2.7" stroke="'+A+'"/><path stroke="'+A+'" d="M15.6 14.1a5.1 5.1 0 0 1 5 5.4"/>'),
  messages:S('<path d="M20.4 12.3c0 3.9-3.8 7.1-8.4 7.1a10 10 0 0 1-2.7-.4l-4.7 1.5 1.1-3.4a6.9 6.9 0 0 1-2-4.8c0-3.9 3.8-7.1 8.4-7.1s8.3 3.2 8.3 7.1Z"/><circle cx="8.6" cy="12.3" r=".95" fill="'+A+'" stroke="none"/><circle cx="12" cy="12.3" r=".95" fill="'+A+'" stroke="none"/><circle cx="15.4" cy="12.3" r=".95" fill="'+A+'" stroke="none"/>'),
  avatar:S('<circle cx="12" cy="8.8" r="4.1"/><path d="M4.5 20.5a7.6 7.6 0 0 1 15 0"/><path stroke="'+A+'" d="M10.4 9.9a2.1 2.1 0 0 0 3.2 0"/>'),
  create:S('<rect x="3.5" y="3.5" width="12.6" height="12.6" rx="3.4"/><path d="M9.8 7.4v4.8M7.4 9.8h4.8"/><path stroke="'+A+'" d="M17.6 14.8l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1Z"/>'),
  more:S('<path d="M4 7.4h16M4 12h11"/><path stroke="'+A+'" d="M4 16.6h7"/>'),
  games:S('<rect x="2.6" y="7.2" width="18.8" height="9.8" rx="4.4"/><path d="M7.7 10.3v3.6M5.9 12.1h3.6"/><circle cx="16.1" cy="11" r="1.15" fill="'+A+'" stroke="none"/><circle cx="18.4" cy="13.3" r="1.15" fill="'+A+'" stroke="none"/>'),
  tickets:S('<path d="M3.6 8.4a1.6 1.6 0 0 1 1.6-1.6h13.6a1.6 1.6 0 0 1 1.6 1.6v2a2.2 2.2 0 0 0 0 4.4v2a1.6 1.6 0 0 1-1.6 1.6H5.2a1.6 1.6 0 0 1-1.6-1.6v-2a2.2 2.2 0 0 0 0-4.4Z"/><path stroke="'+A+'" d="M15.4 9.1l1 2 2.2.3-1.6 1.5.4 2.1-2-1-2 1 .4-2.1-1.6-1.5 2.2-.3Z"/>'),
  reports:S('<path d="M6.2 20.6V3.8"/><path d="M6.2 4.5h11.6l-2.1 4.1 2.1 4.1H6.2Z" fill="'+A+'" fill-opacity=".22"/>'),
  admin:S('<path d="M12 3.4l7.2 2.6v5.6c0 4.2-3 7.5-7.2 8.8-4.2-1.3-7.2-4.6-7.2-8.8V6Z"/><path stroke="'+A+'" d="M8.9 12.1l2.2 2.2 4.2-4.4"/>'),
  settings:S('<path d="M3.6 8.4h5.9M14.5 8.4h5.9M3.6 15.6h9.9M18.5 15.6h1.9"/><circle cx="12" cy="8.4" r="2.5" stroke="'+A+'"/><circle cx="16" cy="15.6" r="2.5" stroke="'+A+'"/>'),
  clothes:S('<path d="M8.7 4.7a3.3 3.3 0 0 0 6.6 0l4.2 2.4-1.9 3.3-2-1.1v8H8.4v-8l-2 1.1-1.9-3.3Z"/><path stroke="'+A+'" d="M8.7 4.7 12 6.2l3.3-1.5"/>'),
  hat:S('<path d="M8.3 15.4V5.4a1.6 1.6 0 0 1 1.6-1.6h4.2a1.6 1.6 0 0 1 1.6 1.6v10"/><path d="M3.9 15.4h16.2a1.4 1.4 0 0 1 0 2.8H3.9a1.4 1.4 0 0 1 0-2.8Z"/><path stroke="'+A+'" d="M8.3 12.6h7.4"/>'),
  profile:S('<circle cx="12" cy="8.4" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
  logout:S('<path d="M13.2 4.6H6.9a1.6 1.6 0 0 0-1.6 1.6v11.6a1.6 1.6 0 0 0 1.6 1.6h6.3"/><path stroke="'+A+'" d="M11.4 12h8.8M17 8.8l3.2 3.2-3.2 3.2"/>'),
  bell:S('<path d="M6.6 10.2a5.4 5.4 0 0 1 10.8 0c0 3 .9 4.6 1.8 5.6H4.8c.9-1 1.8-2.6 1.8-5.6Z"/><path d="M10 19.1a2.1 2.1 0 0 0 4 0"/>'),
  coin:'<svg class="rki" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.6" fill="#ffd23f" stroke="#c08a0a" stroke-width="1.6"/><path d="M9.9 16.2V8.2h2.9a2.4 2.4 0 0 1 0 4.8H9.9M12.5 13.1l2.5 3.1" fill="none" stroke="#7a5500" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
 };
 const K=[['ticket','tickets'],['message','messages'],['catalog','catalog'],['friend','friends'],['report','reports'],['admin','admin'],['avatar','avatar'],['create','create'],['studio','create'],['setting','settings'],['more','more'],['game','games'],['body','avatar'],['cloth','clothes'],['accessor','hat'],['hat','hat'],['profile','profile'],['log out','logout'],['notification','bell'],['home','home']];
 const keyOf=t=>{t=(t||'').toLowerCase();for(const[k,v]of K)if(t.indexOf(k)>=0)return v;return null};
 const st=document.createElement('style');st.id='rk-icons';
 st.textContent='.ic>.rki{width:1.2em;height:1.2em;display:block}#coins>.rki,.tkbal>.rki{width:1.25em;height:1.25em;display:inline-block;vertical-align:-.22em}#coins{display:inline-flex;align-items:center;gap:5px}';
 document.head.appendChild(st);
 const paint=()=>{
  const gm=document.getElementById('game');if(gm&&gm.style.display&&gm.style.display!='none')return;
  document.querySelectorAll('.ic').forEach(s=>{
   if(s.dataset.rki)return;
   const b=s.closest('button,a,li,div[data-r]')||s.parentElement;
   const lb=b&&b.querySelector('.lb');
   // Some bars put the label in a plain span next to the icon, so fall back to the whole button and
   // strip everything that is not a letter (the emoji itself would otherwise match nothing).
   const name=lb?lb.textContent:(b?b.textContent:'');
   const k=keyOf(String(name).replace(/[^A-Za-z ]+/g,' ')+' '+(b?(b.getAttribute('aria-label')||b.getAttribute('title')||''):''));
   if(!k||!I[k])return;s.innerHTML=I[k];s.dataset.rki=k;
  });
  // The two balances in the top bar are plain text that other modules rewrite, so they are painted here
  // as text plus icon instead of being changed where they are set.
  const c=document.getElementById('coins');
  if(c&&c.textContent.indexOf('\u{1FA99}')>=0)c.innerHTML=I.coin+'<span>'+c.textContent.replace('\u{1FA99}','').trim()+'</span>';
  const k=document.getElementById('tkcoins');
  if(k&&k.textContent.indexOf('\u{1F39F}')>=0)k.innerHTML=I.tickets+'<span>'+k.textContent.replace(/[\u{1F39F}\u{FE0F}]/gu,'').trim()+'</span>';
 };
 // A timer rather than an animation frame: bars can appear while the tab is in the background, and
 // frames are throttled there, but the icons still have to be there when the page is looked at.
 let q=0;const soon=()=>{if(q)return;q=setTimeout(()=>{q=0;try{paint()}catch(e){}},40)};
 try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}
 paint();[80,400,1200,2600].forEach(t=>setTimeout(paint,t));
 setInterval(paint,2000);
})();
