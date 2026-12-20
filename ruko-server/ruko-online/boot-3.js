const SERVER_MARKS=[
 [S_COND_OLD,S_COND_NEW,'replace'],
 ["['score','A','B','C']","['score','A','B','C','D','E','F']",'replace-all'],
 ["['A','B','C']","['A','B','C','D','E','F']",'replace-all'],
 ["list.slice(0,80)","list.slice(0,300)",'replace'],
 // Up to three head accessories: each one gets its own pocket, and only the head slots get extras.
 ["for(const slot of['head','face','back']){const id=b.gear[slot]","for(const slot of['head','head2','head3','face','back']){const id=b.gear[slot]",'replace'],
 ["if(hs!==slot)continue;ng[slot]=id}","if(hs!==(slot=='head2'||slot=='head3'?'head':slot))continue;ng[slot]=id}",'replace'],
 ["for(const slot of['head','face','back'])if(typeof q.gear[slot]=='string')","for(const slot of['head','head2','head3','face','back'])if(typeof q.gear[slot]=='string')",'replace'],
 ["D.plays[gid]=(D.plays[gid]||0)+1;","try{require('./routes.js').noteVisit(D,gid)}catch(e){}",'after'],
 // Uploaded sounds are bigger than any other request, so the body reader gets a bigger ceiling.
 ["if(s.length>400000){no();req.destroy()}","if(s.length>40000000){no();req.destroy()}",'replace'],
 [DRAFT_F,DRAFT_F_NEW,'replace'],
 [DRAFT_LIST,DRAFT_LIST_NEW,'replace'],
 [GAME_GET,GAME_GET_NEW,'replace'],
 [JOIN_MARK,JOIN_NEW,'replace'],
 [UID_OLD,UID_NEW,'replace'],
 // Screen UI (labels, bars, panels, buttons) is placed in the Studio, but this cleaner only knew
 // platforms, coins, spawns, decorations and weapons, so every label was dropped the moment a game
 // was published and never reached the players who were meant to read it.
 ["const k=['p','c','s','d','w'].includes(o&&o.k)?o.k:null;",
  "const k=['p','c','s','d','w','u'].includes(o&&o.k)?o.k:null;",'replace'],
 ["   if(k=='w')r.wi=clamp(o.wi,0,5,0)|0;",
  "   if(k=='u'){r.ty=['label','bar','panel','button'].includes(o.ty)?o.ty:'label';r.tx=String(o.tx==null?'':o.tx).slice(0,60);r.st=['coins','score','kills','hp','time'].includes(o.st)?o.st:'coins';r.sx=clamp(o.sx,1,100,20);r.sy=clamp(o.sy,.5,100,6);r.s=clamp(o.s,8,48,18);r.c=col(o.c)}\n   if(k=='w')r.wi=clamp(o.wi,0,5,0)|0;",'replace'],
 ["v:['A','B','C','D','E','F'].includes(h.v)?h.v:'A'","v:['score','A','B','C','D','E','F'].includes(h.v)?h.v:'A'",'replace'],
 ["const sStr=(v,n)=>",BLOCK_ASSET,'before'],
 ["case 'say':r={t,m:sStr(b.m,80)",BLOCK_CASES4,'before'],
 ["case 'say':r={t,m:sStr(b.m,80)",BLOCK_CASES3,'before'],
 ["case 'say':r={t,m:sStr(b.m,80)",BLOCK_CASES2,'before'],
 ["case 'say':r={t,m:sStr(b.m,80)",BLOCK_CASES,'before'],
 ["else if(t=='chatCmd')H={t,m:sStr(h.m,30)};",TRIGGER_CASES,'after'],
 // Clothes: players publish pants next to shirts, and a shirt carries a colour and its sleeves.
 ["const mineS=D.hats.filter(h=>h.kind=='shirt'&&h.creator===me.name);",
  "const K=b.kind=='pants'?'pants':'shirt';const mineS=D.hats.filter(h=>h.kind==K&&h.creator===me.name);",'replace'],
 // A shirt keeps its fabric colour and how much sleeve it has: 0 none, 1 short, 2 long.
 ["D.hats.push({id,kind:'shirt',slot:'shirt',",
  "D.hats.push({id,kind:K,slot:K,col:K=='shirt'?(/^#[0-9a-f]{6}$/i.test(b.col||'')?b.col:'#2f6fed'):undefined,sleeves:K=='shirt'?Math.max(0,Math.min(2,b.sleeves===true?1:+b.sleeves||0)):0,",'replace'],
 ["const id=p.slice(11),h=D.hats.find(x=>x.id==id&&x.kind=='shirt'),",
  "const id=p.slice(11),h=D.hats.find(x=>x.id==id&&(x.kind=='shirt'||x.kind=='pants')),",'replace'],
 ["const h=D.hats.find(x=>x.id==b.id&&x.kind=='shirt');if(!h)return send(res,404,{error:'Not found.'});",
  "const h=D.hats.find(x=>x.id==b.id&&(x.kind=='shirt'||x.kind=='pants'));if(!h)return send(res,404,{error:'Not found.'});",'replace'],
 // The avatar may also wear a shirt and a pair of pants the player made.
 ["tee:typeof a.tee=='string'&&/^[\\w-]{1,30}$/.test(a.tee)?a.tee:undefined}",
  "tee:typeof a.tee=='string'&&/^[\\w-]{1,30}$/.test(a.tee)?a.tee:undefined,shirtTex:typeof a.shirtTex=='string'&&/^[\\w-]{1,30}$/.test(a.shirtTex)?a.shirtTex:undefined,pantsTex:typeof a.pantsTex=='string'&&/^[\\w-]{1,30}$/.test(a.pantsTex)?a.pantsTex:undefined}",'replace'],
 // A worn shirt or pair of pants has to be one the player actually owns.
 ["if(a&&a.tee&&!me.owned.includes(a.tee))delete a.tee;",
  "if(a&&a.tee&&!me.owned.includes(a.tee))delete a.tee;if(a&&a.shirtTex&&!me.owned.includes(a.shirtTex))delete a.shirtTex;if(a&&a.pantsTex&&!me.owned.includes(a.pantsTex))delete a.pantsTex;",'replace'],
 [NAME_MARK,NAME_HOOK,'after'],
 ...CHAT_MARKS.map(mark=>[mark,FILTER_HOOK,'after'])
];

const posts=require('./posts.js'),descs=require('./descs.js');
const create=http.createServer.bind(http);
http.createServer=function(handler){
 return create(function(req,res){
  const url=String(req.url||'').split('?')[0];
  if(url===CORE||url===ASSET_JS){
   try{
    const js=url===CORE?coreSource():assetSource();
    res.writeHead(200,{'content-type':'application/javascript; charset=utf-8','cache-control':'no-store, must-revalidate'});
    return res.end(js);
   }
   catch(e){console.error('boot.js: patched script serve failed:',e&&e.message)}
  }
  // The page itself is never cached, so a new deploy is picked up on the next visit instead of
  // serving whatever the browser kept from last time.
  if(url==='/'||url==='/index.html'){
   try{
    let html=fs.readFileSync(path.join(__dirname,'public','index.html'),'utf8');
    // The late overlays are added here, so the page file itself stays untouched.
    ['30-hat-three.js','31-home-games.js','32-hat-builder.js','33-studio-upgrades.js','34-sound-stop.js','35-game-saves.js','36-tickets.js','38-layout.js','39-clothes.js','40-game-touch.js','41-theme.js','42-ingame-chat.js','43-studio-cpp.js','44-ingame-rust.js','46-game-kit.js','64-block-data.js','64-block-style.js','64-block-templates.js','64-block-studio.js','65-block-runtime.js','66-studio-labels.js'].forEach(name=>{
     if(html.indexOf(name)>=0)return;
     // The version is the file's own timestamp, so a changed overlay is never served from cache.
     const hv=Math.round(fs.statSync(path.join(__dirname,'public','js',name)).mtimeMs);
     html=html.replace('</body>','<script src="js/'+name+'?v='+hv+'"></script></body>');
    });
    res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store, must-revalidate'});
    return res.end(html);
   }catch(e){console.error('boot.js: could not serve the page:',e&&e.message)}
  }
  const mod=url==='/api/posts'?posts:url==='/api/descs'?descs:null;
  if(mod){
   mod(req,res).catch(e=>{console.error('extra api:',e&&e.message);try{res.writeHead(500,{'content-type':'application/json'});res.end('{"error":"Server error."}')}catch(_){}});
   return;
  }
  return handler(req,res);
 });
};
const file=path.join(__dirname,'server.js');
let src=fs.readFileSync(file,'utf8');
const MARK=" if(p=='/api/profile'){";
if(src.indexOf(MARK)<0)throw new Error('boot.js: could not find the route marker in server.js');
// Tickets live in their own module: it keeps its own storage and clocks.
src=src.replace(MARK," if(p=='/api/reports'||p=='/api/daily'||p=='/api/stats'||p=='/api/glike'||p=='/api/comments'||p=='/api/analytics'||p=='/api/drafts'||p.indexOf('/api/asset')===0||p.indexOf('/api/faces')===0||p.indexOf('/api/ticket')===0){return require(p.indexOf('/api/ticket')===0?'./tickets.js':'./routes.js')({req,res,p,b,me,send,need,D,save,staff,PRICE});}\n"+MARK);
SERVER_MARKS.forEach(([mark,hook,where])=>{
 const out=splice(src,mark,hook,where);
 if(out===null){console.error('boot.js: block sanitizer marker missing ('+mark.slice(0,26)+'), saving without that patch');return}
 src=out;
});
// PvP: every shot is settled in one place, pvpweapons.js, so each weapon model behaves the way its
// picture and description say. The block this replaces decided all guns with one formula.
const PVP_A="if(wd.t=='melee'){",PVP_B="if(fx.length)bc(r,{t:'fx',peer:String(b.peer),w:fx});";
const PVP_CALL="const PW=require('./pvpweapons.js').shoot({ps,wd,dx,dz,sl,pv,targets,ray:rayBox3});\n   for(const[k,d]of PW.dmg)dmg.set(k,(dmg.get(k)||0)+d);\n   for(const f of PW.fx)fx.push(f);\n   ";
{
 const i=src.indexOf(PVP_A),j=src.indexOf(PVP_B,i);
 if(i<0||j<0)console.error('boot.js: pvp shot block not found, weapons keep the old rules');
 else src=src.slice(0,i)+PVP_CALL+src.slice(j);
}
const m=new Module(file,module);
m.filename=file;
m.paths=Module._nodeModulePaths(__dirname);
m._compile(src,file);
