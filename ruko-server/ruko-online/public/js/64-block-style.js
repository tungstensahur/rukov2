/* ---------- v64 style: block editor look ---------- */
(function () {
  if (document.getElementById('b64-style')) return;
  const st = document.createElement('style');
  st.id = 'b64-style';
  st.textContent = `#stu:has(.stu-pn[data-p="code"].on)>.stu-main{grid-template-columns:210px minmax(0,1fr) minmax(430px,44%)}
#b64{display:flex;flex-direction:column;gap:9px;color:#e8ecf7;font-size:13.5px;padding-bottom:14px}
#b64 .b64-top{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap}
#b64 .b64-brand{display:flex;align-items:center;gap:9px;min-width:0}
#b64 .b64-mark{display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:linear-gradient(145deg,#2c7dff,#7c5cff);font-size:19px;box-shadow:0 6px 16px #0007}
#b64 .b64-brand b{display:block;font-size:15px;letter-spacing:-.01em;line-height:1.2}
#b64 .b64-brand small{display:block;color:#8f9ab4;font-size:11.5px;margin-top:2px}
#b64 .b64-tools{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
#stu #b64 button{border-radius:8px;border:1px solid #2a3245;background:#171c28;color:#dfe5f3;font-size:12px;padding:6px 9px;min-height:32px;font-weight:600}
#stu #b64 button:hover{background:#1f2637;border-color:#3a4560}
#stu #b64 button.pri{background:linear-gradient(180deg,#1aa7ff,#0088e8);border-color:#1aa7ff;color:#fff;box-shadow:0 4px 12px #0088e855}
#stu #b64 button:disabled{opacity:.38}
#stu #b64 .b64-ico{width:32px;padding:0;font-size:15px}
#b64 .b64-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#b64 .b64-chips{display:flex;gap:4px;flex-wrap:wrap}
#stu #b64 .b64-chips button{background:#111622;border-color:#232b3d;color:#aab4c9;font-size:11.5px;min-height:28px;padding:4px 9px;border-radius:99px}
#stu #b64 .b64-chips button.on{background:#00a2ff24;border-color:#00a2ff88;color:#8fd4ff}
#b64 .b64-chips em{font-style:normal;opacity:.6;font-size:10.5px;margin-left:2px}
#b64 .b64-sel{font-size:11px;color:#7f8aa3;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#b64 .b64-sel b{color:#c7d4ef}
#b64 .b64-list{display:flex;flex-direction:column;gap:10px}
#b64 .b64-scr{background:#101520;border:1px solid #232c3e;border-radius:14px;overflow:hidden;box-shadow:0 8px 22px #0004}
#b64 .b64-scr.b64-isoff{opacity:.68}
#b64 .b64-hat{margin:0}
#b64 .blk{margin:5px 0}
#b64 .bl-h{display:flex;align-items:center;flex-wrap:wrap;gap:5px;padding:7px 8px;border-radius:9px;background:var(--bc);color:#111;box-shadow:inset 0 1px 0 #fff5}
#b64 .b64-hat>.bl-h{border-radius:0;padding:9px 10px;background:linear-gradient(180deg,#ffd23f,#f0c010);color:#201a00}
#b64 .bl-i{font-size:16px;line-height:1.2;flex:none}
#b64 .bl-f{display:flex;flex-wrap:wrap;gap:4px;align-items:center;flex:1 1 180px;min-width:0;font-size:12.5px}
#b64 .bt{font-size:12.5px;font-weight:600}
#b64 .bi{background:#fff;color:#111;border:1px solid #0000001f;border-radius:6px;font-size:12.5px;padding:4px 6px;min-height:29px;margin:0;max-width:100%;min-width:0}
#b64 .bi:focus{outline:2px solid #00a2ff88;border-color:#00a2ff}
#b64 .bi.n{width:70px}
#b64 .bi.c{width:38px;height:29px;padding:1px}
#b64 select.bi{max-width:190px}
#b64 .b64-acts{display:flex;gap:3px;flex:none;margin-left:auto}
#stu #b64 .b64-acts button{width:26px;height:26px;min-height:0;padding:0;border-radius:6px;border:0;background:#00000024;color:#1115;font-size:11px;line-height:1}
#stu #b64 .b64-acts button:hover{background:#0000003d;color:#111}
#stu #b64 .b64-hat .b64-acts button{color:#3b2f00;background:#0000001c}
#stu #b64 .b64-hat .b64-acts button:hover{background:#00000030}
#b64 .b64-body{padding:8px 9px 10px}
#b64 .b64-offnote{font-size:11.5px;color:#ffd27a;background:#3b2f0a;border:1px solid #5c4a12;border-radius:7px;padding:5px 8px;margin-bottom:6px}
#b64 .bl-in{margin:4px 0 2px 9px;padding-left:8px;border-left:3px solid var(--bc,#555);border-radius:0 0 0 4px}
#b64 .bl-l{font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#8b96af;margin:5px 0 3px}
#stu #b64 .addb{display:flex;align-items:center;justify-content:center;gap:5px;width:100%;min-height:34px;margin:5px 0 2px;padding:5px 10px;background:#121926;border:1px dashed #35415a;color:#9fb0cf;font-size:12px;font-weight:600;border-radius:8px}
#stu #b64 .addb:hover{border-color:#00a2ff;color:#fff;background:#141d2d}
#b64 .b64-unknown{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:8px;background:#3a1e24;border:1px solid #6b303a;color:#ffc2cb;font-size:12px}
#b64 .b64-empty{background:linear-gradient(180deg,#131a28,#0f141e);border:1px solid #263147;border-radius:16px;padding:20px 18px;text-align:left}
#b64 .b64-empty-ic{font-size:32px;line-height:1;margin-bottom:8px}
#b64 .b64-empty b{font-size:16px}
#b64 .b64-empty p{color:#9aa6bf;font-size:12.5px;line-height:1.65;margin:7px 0 10px}
#b64 .b64-empty ol{margin:8px 0 14px;padding-left:19px;color:#b7c2d8;font-size:12.5px;line-height:1.75}
#b64 .b64-empty li b{font-size:12.5px;color:#e8ecf7}
#b64 .b64-quick{display:flex;gap:6px;flex-wrap:wrap}
#b64 .b64-foot{font-size:11px;line-height:1.55;color:#6f7b96;padding:2px 2px 0}
.b64-modal{position:fixed;inset:0;z-index:95;background:#03060bd0;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px}
.b64-mbox{background:#121722;color:#e8ecf7;border:1px solid #2c3650;border-radius:16px;width:min(620px,100%);max-height:88dvh;display:flex;flex-direction:column;box-shadow:0 30px 90px #000c;overflow:hidden}
.b64-modal.b64-wide .b64-mbox{width:min(760px,100%)}
.b64-mh{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid #232c3e;background:#161c2a;flex:none}
.b64-mh b{font-size:15px}
.b64-x{width:32px;height:32px;min-height:0;padding:0;border-radius:8px;background:#1c2435;border:1px solid #2d3850;color:#cdd6e8;font-size:14px}
.b64-mb{padding:12px 14px 16px;overflow:auto;font-size:13px;line-height:1.55}
.b64-mnote{color:#94a0ba;font-size:12px;margin:0 0 9px;line-height:1.55}
.b64-search{width:100%;margin:0 0 10px;padding:9px 11px;border-radius:9px;background:#0d121b;border:1px solid #2b3650;color:#eef2fb;font-size:14px}
.b64-search:focus{outline:2px solid #00a2ff66;border-color:#00a2ff}
.b64-modes{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:7px}
.b64-modal .b64-modes button{background:#171d2a;border:1px solid #2b354a;color:#cdd6e8;border-radius:99px;font-size:12px;padding:5px 11px;min-height:31px}
.b64-modal .b64-modes button.on{background:#00a2ff;border-color:#00a2ff;color:#fff}
.b64-gh{font-size:10.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--gc,#8fa0bd);margin:13px 0 6px}
.b64-gh:first-child{margin-top:2px}
.b64-gh em{font-style:normal;opacity:.55;margin-left:4px}
.b64-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:6px}
.b64-modal .b64-pi{display:flex;align-items:flex-start;gap:8px;text-align:left;background:#171d2a;border:1px solid #28334a;border-left:3px solid var(--bc,#3c4a68);color:#e7edfa;border-radius:9px;padding:8px 9px;min-height:46px;font-size:12.5px;line-height:1.3}
.b64-modal .b64-pi:hover{background:#1e2739;border-color:#3a4968}
.b64-pi-ic{font-size:17px;line-height:1.25;flex:none;width:21px;text-align:center}
.b64-pi-tx{display:flex;flex-direction:column;gap:2px;min-width:0}
.b64-pi-tx b{font-size:12.5px;font-weight:700}
.b64-pi-tx small{font-size:11px;color:#8e9bb5;line-height:1.4}
.b64-tlab{display:block;font-size:11.5px;color:#94a0ba;margin:0 0 4px}
.b64-tsel{width:100%;margin:0 0 11px;background:#0d121b;border:1px solid #2b3650;color:#eef2fb;border-radius:8px;padding:8px 10px;font-size:13px}
.b64-explain{background:#0e131d;border:1px solid #252f43;border-radius:10px;padding:10px 12px}
.b64-explain .scr{background:none;border:0;padding:0;margin:0 0 10px;box-shadow:none}
.b64-help{display:flex;flex-direction:column;gap:8px}
.b64-hcard{background:#161d2b;border:1px solid #27324a;border-radius:10px;padding:10px 12px}
.b64-hcard b{display:block;font-size:13px;margin-bottom:3px}
.b64-hcard p{margin:0;color:#a9b5cc;font-size:12.5px;line-height:1.6}
@media(max-width:980px){
 #stu:has(.stu-pn[data-p="code"].on)>.stu-main{grid-template-columns:none}
 #b64 .b64-top{gap:8px}
 #b64 .b64-tools{width:100%}
 #stu #b64 button{min-height:40px;font-size:12.5px;padding:7px 10px}
 #stu #b64 .b64-ico{width:40px}
 #stu #b64 .b64-acts button{width:34px;height:34px;font-size:13px}
 #b64 .bl-f{flex-basis:100%;order:3;gap:5px}
 #b64 .b64-hat .bl-f{order:3}
 #b64 .bi{font-size:14px;min-height:36px}
 #b64 .bi.n{width:84px}
 #b64 .bi.c{width:44px;height:36px}
 #stu #b64 .addb{min-height:42px;font-size:13px}
 #b64 .b64-empty{padding:16px 13px}
 .b64-modal{align-items:flex-end;padding:0}
 .b64-mbox{border-radius:16px 16px 0 0;max-height:90dvh;width:100%}
 .b64-modal.b64-wide .b64-mbox{width:100%}
 .b64-mb{padding:12px 12px calc(18px + env(safe-area-inset-bottom,0px))}
 .b64-grid{grid-template-columns:1fr}
 .b64-modal .b64-pi{min-height:52px}
 .b64-search{font-size:16px}
}`;
  document.head.appendChild(st);
})();
