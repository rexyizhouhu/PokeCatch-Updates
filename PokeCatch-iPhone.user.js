// ==UserScript==
// @name         Poke'Catch · 冒险调节器 · 触屏版
// @namespace    fielddial.pokecatch
// @version      1.9.33
// @updateURL    https://raw.githubusercontent.com/rexyizhouhu/PokeCatch-Updates/master/PokeCatch-iPhone.meta.js
// @downloadURL  https://raw.githubusercontent.com/rexyizhouhu/PokeCatch-Updates/master/PokeCatch-iPhone.user.js
// @description  支持自动补齐闪光、自动最高、当前队伍自动升阶、满阶满级自动换入闪光。野外固定档最高 7000×、地下固定档最高 20000×。支持捕获、孵蛋、团战、超级石掉落和地下自动配队。仅适配 v0.6.41。野外和地下倍速按角色记忆，重开页面、团战或神兽捕获后继续。
// @match        https://pokecatch-online.app/*
// @run-at       document-start
// @grant        GM_addElement
// @grant        unsafeWindow
// @sandbox      raw
// @noframes
// ==/UserScript==
(()=>{
'use strict';
const page=typeof unsafeWindow==='undefined'?window:unsafeWindow;
if(page.top!==page||location.origin!=='https://pokecatch-online.app'||location.pathname!=='/'||'__fieldDial' in page)return;
const build='b24eef46296f786b553799317c35bab96ca95d9cb3f69efde312d363ecf2bde9';
const srcURL=location.origin+'/bundle/app.'+build.slice(0,10)+'.js';
function note(msg){
 const el=document.createElement('div');
 el.style.cssText='position:fixed;right:14px;bottom:14px;max-width:310px;z-index:2147483646;background:#181e30;color:#fed48c;border:1px solid #a58b4e;padding:12px;font:14px/1.6 system-ui;border-radius:12px';
 el.textContent=msg;el.onclick=()=>el.remove();
 (document.body||document.documentElement).append(el);
 setTimeout(()=>el.remove(),13000);
}
const factors=[10,30,50,100,300,500,7000];
function makePanel(){
 const host=document.createElement('div');host.id='field-dial-root';
 document.body.append(host);
const view=host.attachShadow({mode:'open'});
view.innerHTML=`
<style>
:host{all:initial;position:fixed;z-index:2147483646;right:12px;bottom:14px;color:#f4f6fe;font:14px/1.5 "Microsoft YaHei",system-ui,sans-serif;color-scheme:dark}
*{box-sizing:border-box} [hidden]{display:none!important}
button,input{font:inherit;color:inherit;border:1px solid #3a485c;background:#202a3a;border-radius:8px}
button{cursor:pointer;padding:6px 12px;font-weight:600}button:hover{background:#354255}
#mini{box-shadow:0 4px 16px #0006;padding:8px 12px;display:flex;align-items:center;gap:7px;border-radius:20px}
#dot{background:#ffc16a;display:block;width:8px;height:8px;border-radius:50%}
#progress{position:absolute;right:0;bottom:48px;width:max-content;max-width:90vw;padding:10px 14px;border-radius:12px;background:#131c29ed;color:#89f1cf;box-shadow:0 6px 18px #0005;font-variant-numeric:tabular-nums;white-space:pre-line;font-size:13px}
#shifts{display:flex;gap:3px;padding:3px;border-radius:12px;background:#131c29}#shifts button{font-size:12px;padding:6px 8px}
.presets button{min-width:0;padding-inline:3px!important;font-variant-numeric:tabular-nums}
@media(max-width:490px){#rate{display:none}#mini{padding:6px;font-size:12px}#shifts button{font-size:11px;padding:5px 4px}}
#panel{position:absolute;bottom:48px;right:0;width:min(342px,calc(100vw - 24px));background:#131c29;border:1px solid #344255;border-radius:17px;box-shadow:0 14px 60px #0008;overflow:auto;max-height:calc(100dvh - 85px);overscroll-behavior:contain;padding:17px}
header,footer,label,.tabs{display:flex;align-items:center;justify-content:space-between;gap:6px}
h2{font-size:18px;margin:0}small,p{color:#acbace;font-size:12px}p{margin:9px 0 6px;line-height:1.65}
#status{color:#ffd28d;overflow-wrap:anywhere}.tabs{margin:14px 0 8px;padding:3px;background:#0b121d;border-radius:10px}.tabs button{background:transparent;color:#a8b5c8;padding:7px 5px;flex:1;border:0}.tabs button[aria-selected=true]{background:#283849;color:#7ce6be}
label{font-weight:600;margin-top:12px}input{padding:4px;width:76px;text-align:center;font-variant-numeric:tabular-nums}input:disabled{opacity:.6}
label span{display:flex;gap:5px;align-items:center}label button,.presets button{font-size:12px;padding:4px 8px;font-weight:400}
.presets{display:flex;gap:5px;margin:7px 0 14px}.presets button{flex:1}
#panel .presets.quota{display:grid;grid-auto-flow:row;grid-template-columns:repeat(4,minmax(0,1fr))}
#panel .presets.quota button:last-child{grid-column:span 2;white-space:nowrap}
button.on{background:#143d37;color:#87edca;border-color:#32776b}
footer{border-top:1px solid #2c394b;padding-top:12px;margin-top:12px}
#close{background:#7ce6be;color:#0e2825;border-color:transparent}
#reset{font-size:12px}#help{display:block;line-height:1.7}

:host{right:calc(10px + env(safe-area-inset-right,0px));bottom:calc(76px + env(safe-area-inset-bottom,0px));font-family:-apple-system,system-ui,sans-serif;-webkit-text-size-adjust:100%}
#mini,button,#panel input{min-height:44px;font-size:14px;touch-action:manipulation}
#mini{padding:9px 14px;border-radius:24px;border-color:#528578;background:#132b2b}
#panel{position:fixed;right:calc(8px + env(safe-area-inset-right,0px));bottom:calc(8px + env(safe-area-inset-bottom,0px));width:min(388px,calc(100% - 16px - env(safe-area-inset-right,0px) - env(safe-area-inset-left,0px)));padding:0 14px 12px;max-height:calc(100vh - 26px);max-height:calc(100dvh - 20px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));-webkit-overflow-scrolling:touch}
header{position:sticky;top:0;z-index:1;background:#131c29;padding:10px 0 7px;box-shadow:0 1px #2c394b}
header button{min-width:58px}#panel input{font-size:16px;width:96px}
#panel .presets button{padding:5px 0!important;font-size:13px}
#panel .presets{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:5px}


#shifts,#rate,#progress,#panel:not([hidden])+div{display:none!important}
#panel p,#help,small{font-size:13px}
#quick{min-height:44px;background:#43262b;border-color:#a2555d;color:#ffdfdc}
@media(max-height:480px){:host{bottom:calc(12px + env(safe-area-inset-bottom,0px))}}
.tabs{gap:2px}.tabs button{white-space:nowrap;min-width:0;padding-inline:2px}
@media(max-width:360px){.tabs button{font-size:12px}}
#panel .presets.speeds{display:grid;grid-auto-flow:row;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
#panel .presets.speeds button{padding-inline:0!important;min-width:0;white-space:nowrap;font-variant-numeric:tabular-nums}
.speeds button:first-child:nth-last-child(9){grid-column:1/-1}
[data-meter]{display:block;color:#89f1cf;margin-top:5px;font-variant-numeric:tabular-nums}
.speeds button:last-child{font-size:12px}
.rank-options{border-top:1px solid #344255;margin-top:14px;padding-top:12px}
.rank-options button{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:44px;padding:7px 11px}
.rank-options button span{text-align:left}.rank-options button span small{font-size:12px;font-weight:400;margin-top:1px;color:#c5d5e3}
.rank-options button b{font-size:12px;color:#bfcbdd}
.rank-options button[aria-checked=true]{background:#143d37;border-color:#32776b}
.rank-options button[aria-checked=true] b,#rank-result,#rotate-result,#breed-result{color:#89f1cf}
.rank-options small{display:block;line-height:1.55;margin-top:6px;white-space:pre-line;overflow-wrap:anywhere}
#measured{display:block;color:#89f1cf;font-variant-numeric:tabular-nums}

</style>
<div id="progress" role="status" hidden></div>
<section id="panel">
<header><h2>冒险调节器</h2><button id="close">收起</button></header>
<p id="status" role="status">正在启动…</p>
<small id="measured" hidden></small><nav class="tabs"></nav>
<main></main><small id="help"></small>
<footer><button id="reset">重置其他设置</button><small>官网 v0.6.41</small></footer>
<p>改动可能随官网自动同步。重置保留两项倍速，不能撤销已产生的进度。</p>
</section>
<div style="display:flex;align-items:center;gap:4px"><span id="rate" hidden style="font-size:12px;background:#131c29;border-radius:8px;padding:5px"></span><div id="shifts">${factors.map(n=>'<button data-factor="'+n+'">'+n+'×</button>').join('')}</div><button id="quick" hidden>停止</button><button id="mini" aria-expanded="true"><i id="dot"></i><span>调节</span></button></div>`;
const $=s=>view.querySelector(s);
const groups=[
 ['野外','高速档在前台分批结算，暂停战斗画面。自动最高按战斗步数调速，实际速度受设备和战斗内容影响。收起后点「停止」即可退出。只改普通野外的新遭遇和实际投球，不改变捕获筛选、背包容量或重复转糖规则。',[
 ['pace','高速结算','×',factors,10,factors[factors.length-1]],
 ['catch','投球成功率','%',[0,50,90,100]],
 ['shine','野外闪光率','%',[0,1,10,100]]]],
 ['神兽','传说区域或活动中的普通神兽投球（如洛奇亚）用第一项。游走神兽（如雷公）用第二项。设置的是最终概率，选「原版」恢复树果加成和符合条件的传说区域累积捕获加成。游走时有大师球仍会优先消耗并必中。闪光团战请到「团战」调整。',[
 ['legend','传说神兽捕获率','%',[0,10,50,100]],
 ['roam','游走神兽捕获率','%',[0,10,50,100]]]],
 ['孵蛋','产蛋需要百变怪、可生蛋的寄养对象和空位。孵化时间只影响新蛋，蛋闪率仅作用于本机判定的蛋，不覆盖服务器结果或固定结果。',[
 ['lay','产蛋周期','秒',[5,30,60,300],1,14400],
 ['hatch','新蛋孵化','秒',[1,5,30,60],1,14400],
 ['egg','蛋闪光率','%',[0,1,50,100]]]],
 ['团战','每日闪光团战的首领本来就是闪光。捕获率在胜利投球时生效，保底球优先。体力和攻击按原值的百分比设置，保留队伍阶级对体力的影响，下次生成团战路线生效。',[
 ['raid','首领捕获率','%',[0,10,50,100]],
 ['hp','首领体力','%',[1,10,50,100],1,200],
 ['power','首领攻击','%',[1,10,50,100],1,200],
 ['elite','精英闪光团战捕获率','%',[0,10,50,100]]]],
 ['Mega','前两项用于章节 Mega 团战，必闪首领保持必闪。野外掉落需通关卡洛斯并击败符合条件的野生宝可梦。群战按原版次数判定，每次使用所选掉率。地点和天气限制照旧，同色石不重复掉落。',[
 ['mega','首领闪光率','%',[0,10,50,100]],
 ['gem','团战超级石掉落率','%',[0,10,50,100]],
 ['wildGem','野外超级石掉落率','%',[0,10,50,100]]]],
 ['地下','开启自动重置后，已归队的宝可梦可再次出发，每队仍消耗 1 次。持续领取会按守护者配队，保留主队、参战成员和起始层。借用成员不自动配队或重置，含借用成员的队伍不加速，请手动领取。后台暂停循环。倍速只影响探险进度。自动最高按归队实测调速，万倍起按预计归队时间检查，领取和配队仍需时间。',[
 ['dailyTrips','每日探险上限','次',[30,50,100,300,500,99999],10,99999],
 ['tripPace','探险倍速','×',[10,50,100,300,500,20000],10,25000]]]
];
const conf=Object.create(null),spec=groups.flatMap(g=>g[2]);
for(const [k] of spec)conf[k]=null;
const stats=Object.create(null);
let profileKey=null,stored='';
const summary='倍速按角色保留 · 仅在调节器中切换';
// Persist the mode only. Each character and each activity learns independently.
const AUTO='auto',autoLimit=99999;
const controlsBySpeed={pace:{},tripPace:{}};
function selectedSpeed(k){
 const c=controlsBySpeed[k];
 if(conf[k]!==AUTO){c.on=false;return conf[k]}
 if(!c.on){
  const presets=spec.find(row=>row[0]===k)[3];
  Object.assign(c,{on:true,target:presets[presets.length-1],rate:0,good:0,hold:0,work:0,elapsed:0,count:0});
 }
 return c.target;
}
function showRate(k){
 const c=controlsBySpeed[k],el=view.querySelector('[data-meter="'+k+'"]');
 if(!el||conf[k]!==AUTO)return;
 el.textContent='自动目标 '+c.target+'× · '+(c.rate?'近期实测 '+c.rate+'×':'等待结算');
 el.parentNode.querySelector('input').value=c.target;
}
function adapt(k,rate){
 const c=controlsBySpeed[k];
 if(conf[k]!==AUTO||!c.on||!Number.isFinite(rate)||rate<=0)return;
 c.rate=Math.round(rate);
 const ratio=rate/c.target;
 if(ratio<0.95){
  c.target=Math.max(500,Math.round(rate*0.97));
  c.good=0;c.hold=3;
 }else if(c.hold>0)c.hold--;
 else if(ratio>=0.975){
  if(++c.good>=2){c.target=Math.min(autoLimit,Math.ceil(c.target*1.08));c.good=0}
 }else c.good=0;
 stats[k]=c.target;
 showRate(k);
}
function speedText(v){return v===AUTO?'自动':v+'×'}
const isSpeed=k=>k==='pace'||k==='tripPace';
// Advance only the active expeditions, at the game's own progress reads and saves.
// Preserve each route's duration and floor table. No extra network or save calls.
let app=null,tripState=null,stamp=0,tripFactor=1,visible=!document.hidden;
stats.bindTrips=a=>{app=a};
const inactive=Object.freeze({});
const localMode=()=>app?.CONFIG.SOLO&&!app.Cloud?.eggServer&&app.TabLock?.mine()!==false;
Object.defineProperty(stats,'local',{get:()=>localMode()?stats:inactive});
const borrowed=m=>m?.lent||app.FriendLend?.isCopy(m?.uid);
const hasLoan=slot=>slot.mons?.some(borrowed)||slot.team?.some(uid=>app.FriendLend?.isCopy(uid));
// One click processes a snapshot of finished parties and fills each open bay once.
// The loop is opt-in, scoped to this character and game day, with no server polling.
let bays=null,entered=false,autoDay='',cycleTimer=0,running=false,runToken=0;
let autoReset=false,report='',controls=new Set();
const hint='按守护者优化配队，保留主队和已选起始层。';
function paintTrips(){
 for(const c of controls){
  if(!c.node.isConnected){controls.delete(c);continue}
  c.once.disabled=!entered||running||!!autoDay;
  c.clearUsed.disabled=!entered||running;
  c.clearUsed.setAttribute('aria-checked',String(autoReset));
  c.clearUsed.textContent='归队自动重置 · '+(autoReset?'开':'关');
  c.repeat.disabled=!entered||(running&&!autoDay);
  c.repeat.setAttribute('aria-checked',String(!!autoDay));
  c.repeat.textContent='持续领取并出发 · '+(autoDay?'开':'关');
  c.msg.textContent=!entered?'进入游戏后即可使用。':report||hint;
 }
}
function mountTrips(target){
 if(!target||target.querySelector('[data-trip-tools]'))return;
 const node=document.createElement('div');node.dataset.tripTools='';
 target.prepend(node);
 const area=node.attachShadow({mode:'open'});
 area.innerHTML=`<style>
 :host{display:block;margin:2px 0 14px;container-type:inline-size;font:13px/1.5 system-ui,sans-serif}
 section{display:grid;grid-template-columns:auto 1fr;gap:7px}
 button{color:#e5edf8;min-height:44px;font:600 13px/1.35 system-ui,sans-serif;border-radius:10px;border:1px solid #486179;background:#203249;padding:7px 10px;cursor:pointer;touch-action:manipulation}
 button:first-child{background:#82e7c3;color:#102e29;border-color:#82e7c3}
 button:disabled{opacity:.55;cursor:default}
 button[aria-checked=true]{background:#124939;border-color:#6ee5bc;color:#a5ffdb}
 output{display:block;margin-top:7px;color:#bbcbdd;font-size:12px;overflow-wrap:anywhere;white-space:pre-line}
 button[data-clear-used]{grid-column:1/-1}button[data-clear-used][aria-checked=false]{color:#ffe0a2;border-color:#7a6440;background:#322c24}
 @container (min-width:520px){section{grid-template-columns:1fr 1.2fr 1fr}button[data-clear-used]{grid-column:auto}}
 @container (max-width:265px){section{grid-template-columns:1fr}}
 </style><section><button type="button">领取并出发</button><button type="button" role="switch" aria-label="持续领取并出发"></button><button type="button" role="switch" data-clear-used aria-label="归队自动重置" title="开启后立即重置已归队宝可梦的出战记录，之后每次领取自动重置"></button></section><output role="status"></output>`;
 const [once,repeat,clearUsed]=area.querySelectorAll('button'),msg=area.querySelector('output');
 controls.add({node,once,repeat,clearUsed,msg});node.addEventListener('click',ev=>ev.stopPropagation());
 once.onclick=()=>runTrips(false);
 clearUsed.onclick=toggleTripReset;
 repeat.onclick=()=>{
  if(autoDay){stopLoop('已关闭持续出发。正在探险的队伍会正常返回。');return}
  if(running||!readyTrips())return;
  autoDay=app.Underground.dayKey();remember();paintTrips();runTrips(true);
 };
 paintTrips();
}
// Both the native and automatic claim paths run here before the game's own save.
stats.onTripReturn=(day,mons)=>{
 if(!autoReset||!entered||!profileKey||!app.CONFIG.SOLO||app.Cloud?.eggServer||
    app.TabLock?.mine()===false||app.Game.inSandbox()||day!==app.Game.S.under)return;
 for(const m of mons)if(!borrowed(m))delete day.used[m.uid];
};
function toggleTripReset(){
 if(running||!visible||document.hidden||!entered||!profileKey)return;
 if(autoReset){
  autoReset=false;remember();report='已关闭。之后归队的宝可梦保留出战记录。';paintTrips();return;
 }
 if(!readyTrips())return;
 const {Game:g,Underground:u}=app;
 if(g.inSandbox()||u.busy()||document.querySelector('#evt-pick.open')){
  report='请等队伍准备完毕并关闭选队窗口，再开启。';paintTrips();return;
 }
 // Include teammates who returned before the option was enabled. Keep active IDs marked.
 const day=u.today(),prior=day.used,away=new Set(u.slots().flatMap(slot=>slot.team));
 const ids=Object.keys(prior).filter(id=>prior[id]&&!app.FriendLend?.isCopy(id)&&!away.has(id)&&!away.has(Number(id)));
 if(ids.length){
  day.used={...prior};
  for(const id of ids)delete day.used[id];
  try{g.save()}catch{
   day.used=prior;report='保存失败，已还原出战记录。';paintTrips();return;
  }
 }
 autoReset=true;remember();
 report=(ids.length?'已重置 '+ids.length+' 只。':'')+'领取后可再次出发，剩余 '+u.left()+' 次。';
 paintTrips();
 if(ids.length)bays.refresh();
}
// Use the game's active party and its stock-first payment split. Never mutate
// inventory, rank or XP directly. Recompute every payment after the previous save.
function protectedBreeders(g){
 const s=g.S;
 return new Set([...s.team,...(s.road||[]),...g.plannedTeam(),...(s.link?.stash?.team||[])]);
}
// Plan a complete path to a missing form before spending an item. Use the
// current level cap, XP curve and the game's own eligibility checks.
function candyPlan(g,m,goal,stock){
 const items=[];
 if(goal<=m.level)return {items,after:m,stock};
 if(goal>g.capFor(m)||g.capped(m))return null;
 const left={...stock},copy={...m};
 let need=-copy.xp;
 for(let n=m.level;n<goal;n++)need+=g.xpForNext(n,m);
 const sizes=Object.keys(app.CONFIG.EXP_CANDIES).map(key=>({key,xp:g.expCandyXp(key)}))
  .filter(x=>x.xp>0&&left[x.key]>0).sort((a,b)=>a.xp-b.xp);
 while(copy.level<goal){
  if(g.capped(copy))return null;
  const available=sizes.filter(x=>left[x.key]>0);
  const candy=available.filter(x=>x.xp<=need).pop()||available[0];
  const key=candy?.key||'rare-candy';
  if(!(left[key]>0))return null;
  if(candy){g.gainXp(copy,candy.xp);need-=candy.xp}
  else g.levelUp(copy);
  items.push(key);left[key]--;
 }
 return {items,after:copy,stock:left};
}
function evolutionPlan(g,mon,owned,stock,seen=new Set()){
 if(seen.has(mon.id)||g.rankOf(mon)||g.bagOk(mon))return null;
 const visited=new Set(seen).add(mon.id),mega=app.Mega;
 const moves=[];
 for(const evo of g.levelEvolutions({...mon,level:g.capFor(mon)})){
  moves.push({to:evo.to,level:evo.level});
 }
 for(const evo of g.itemEvolutions(mon)){
  if((stock[evo.item]??g.itemCount(evo.item))>0)moves.push({to:evo.to,item:evo.item});
 }
 if(mega?.open())for(const gem of mega.gemsFor(mon.id)){
  if(mega.ready(gem.key,true)&&!mega.why(mon,gem.key,true))moves.push({to:gem.mega,gem:gem.key});
 }
 moves.sort((a,b)=>Number(owned.has(a.to))-Number(owned.has(b.to))||
  Number(!!a.gem)-Number(!!b.gem)||(a.level||0)-(b.level||0));
 for(const move of moves){
  if(!g.DEX[move.to]||visited.has(move.to))continue;
  const plan=candyPlan(g,mon,move.level||mon.level,stock);
  if(!plan)continue;
  const first={...move,items:plan.items};
  if(!owned.has(move.to))return [first];
  if(move.gem)continue;
  const remaining={...plan.stock};
  if(move.item)remaining[move.item]=(remaining[move.item]??g.itemCount(move.item))-1;
  const tail=evolutionPlan(g,{...plan.after,id:move.to},owned,remaining,visited);
  if(tail)return [first,...tail];
 }
 return null;
}
function fillEvolution(g){
 const protectedIds=protectedBreeders(g),groups=new Map(),candidates=[];
 for(const ids of [...(g.S.teamSets?.list||[]),...Object.values(g.S.eventTeams||{})])
  if(Array.isArray(ids))for(const uid of ids)protectedIds.add(uid);
 for(const slot of g.penSupports())protectedIds.add(slot.mon.uid);
 if(g.penLay())protectedIds.add(g.penLay().mon.uid);
 const inPen=new Set(g.penGuests().map(x=>x.mon.uid));
 for(const m of g.ownedMons()){
  if(!m?.shiny||borrowed(m))continue;
  const side=g.groupOf(m.reg);
  if(!groups.has(side))groups.set(side,new Map());
  const counts=groups.get(side);
  counts.set(m.id,(counts.get(m.id)||0)+1);
  if(!protectedIds.has(m.uid)&&!m.fav&&!g.rankOf(m)&&
     (inPen.has(m.uid)||g.getMon(m.uid)===m))candidates.push({m,counts});
 }
 const stock=Object.fromEntries([...Object.keys(app.CONFIG.EXP_CANDIES),'rare-candy'].map(k=>[k,g.itemCount(k)]));
 const shinyPC=candidates.filter(({m,counts})=>counts.get(m.id)>1);
 shinyPC.sort((a,b)=>Number(inPen.has(a.m.uid))-Number(inPen.has(b.m.uid))||b.m.level-a.m.level);
 const choice=g.evoScan(()=>{
  for(const {m,counts} of shinyPC){
   const path=evolutionPlan(g,m,counts,stock);
   if(path)return {m,path};
  }
 });
 if(!choice)return '';
 const {m,path}=choice;
 if(inPen.has(m.uid)&&!g.fromPension(m.uid)?.mon)return '';
 const start=m.id;
 for(const step of path){
  if(g.getMon(m.uid)!==m||!m.shiny||g.rankOf(m)||g.bagOk(m))break;
  if(step.gem){
   const mega=app.Mega;
   if(!mega.open()||!mega.ready(step.gem,true)||mega.why(m,step.gem,true)||!mega.evolve(step.gem,true,m.uid))break;
  }else if(step.item){
   if(!g.itemEvolutions(m).some(e=>e.item===step.item&&e.to===step.to)||!g.useItem(m.uid,step.item,step.to))break;
  }else{
   if(step.items.length){
    g.holdSave(true);
    try{
     for(const item of step.items){
      if(m.level>=step.level||!g.useItem(m.uid,item))break;
     }
    }finally{g.holdSave(false);g.save()}
   }
   if(!g.levelEvolutions(m).some(e=>e.to===step.to)||!g.evolveMon(m.uid,step.to))break;
  }
  if(m.id!==step.to)break;
 }
 return m.id===start?'':'闪光进化 · '+g.DEX[start].name+' → '+g.DEX[m.id].name;
}
// The game chooses the actual egg, its form and the shiny roll. Only plan
// parents whose expected offspring can still join this region's shiny family.
let breedOn=false,breedBusy=false,breedTimer=0,breedToken=0,breedScan=0;
let breedStatus='',breedLast='';
function paintBreed(){
 const button=$('#auto-breed');
 if(!button)return;
 button.disabled=!profileKey;
 button.setAttribute('aria-checked',String(breedOn));
 button.querySelector('b').textContent=breedOn?'已开启':'已关闭';
 const line=$('#breed-result'),message=[breedStatus,breedLast].filter(Boolean).join('\n');
 line.hidden=!message;
 if(line.textContent!==message)line.textContent=message;
}
function mountBreed(){
 const section=document.createElement('section');
 section.className='rank-options';
 section.innerHTML='<button type="button" id="auto-breed" role="switch" aria-label="自动补齐闪光" aria-describedby="breed-help"><span>自动补齐闪光<small>自动寄养、领取和进化</small></span><b></b></button><small id="breed-help">接管已解锁的寄养位并领取到期蛋。优先将闪光百变怪放入空辅助位（锁定 4 小时），否则使用独立产蛋位，不更换已有辅助。用库存糖果、进化道具和闪光超级石进化重复闪光，保留每种形态最后一只。不自动购买。</small><small id="breed-result" role="status"></small>';
 $('main').append(section);
 $('#auto-breed').onclick=()=>{
  if(!profileKey)return;
  resetBreed(!breedOn);remember();paintBreed();
 };
 paintBreed();
}
function scheduleBreed(){
 clearTimeout(breedTimer);
 if(breedOn&&profileKey&&entered&&visible&&!document.hidden&&!breedBusy)breedTimer=setTimeout(checkBreed,1000);
}
function resetBreed(on){
 breedOn=on;breedToken++;breedScan=0;breedLast='';
 breedStatus=on?'等待检查寄养屋…':'';
 scheduleBreed();
}
function planBreed(g,capacity){
 const cfg=app.CONFIG.PENSION,forms=app.FORMS;
 const reserved=protectedBreeders(g);
 const guests=g.penGuests(),residents=new Set(guests.map(slot=>slot.mon.uid));
 const available=g.pcMons().filter(m=>!reserved.has(m.uid)&&!borrowed(m));
 const shinyDitto=available.find(m=>m.id===g.DITTO&&m.shiny);
 const boost=!!shinyDitto&&g.penSupports().length<g.penOpen('support')&&!g.supportBlock(shinyDitto);
 const ditto=g.pensionDitto()||(boost?shinyDitto:available.find(m=>m.id===g.DITTO&&!m.shiny)||shinyDitto);
 if(!ditto)return {why:'需要一只不在队伍中的百变怪。'};
 const groups=new Map(),targets=new Map();
 for(const m of [...guests.map(slot=>slot.mon),...available]){
  if(m.id===g.DITTO||borrowed(m)||!g.canLay(m))continue;
  const egg=cfg.LAYS?.[m.id]??forms?.eggOf?.(m.id)??g.famHead(m.id);
  const id=forms?.hatchForm?.(egg)??egg;
  if(!g.DEX[id]||cfg.SHINY_LOCK?.includes(egg)||cfg.SHINY_LOCK?.includes(id))continue;
  const reg=forms?.regionOf?.(id)||g.regOf(m),group=g.groupOf(reg);
  if(!groups.has(group)){
   const families=new Map();
   for(const shiny of g.famPool(reg,true)){
    const key=g.famRoot(shiny.id);
    if(!families.has(key))families.set(key,[]);
    families.get(key).push(shiny);
   }
   groups.set(group,families);
  }
  const family=g.famRoot(id),key=group+'/'+id;
  if(!targets.has(key)){
   const owned=groups.get(group).get(family)||[];
   const have=owned.some(x=>x.id===id);
   const one=cfg.ONE_ONLY?.includes(id)||Object.values(cfg.LAYS||{}).includes(id);
   const left=Math.min(g.famFree(id,owned),one?(have?0:1):Infinity);
   targets.set(key,{id,reg,familyKey:group+'/'+family,left,have,missing:!owned.length,parents:[]});
  }
  targets.get(key).parents.push(m);
 }
 const rows=[...targets.values()].filter(x=>x.left>0);
 for(const row of rows)row.parents.sort((a,b)=>Number(!!b.shiny)-Number(!!a.shiny)||Number(residents.has(b.uid))-Number(residents.has(a.uid)));
 rows.sort((a,b)=>Number(b.missing)-Number(a.missing)||Number(a.have)-Number(b.have)||
  Number(residents.has(b.parents[0].uid))-Number(residents.has(a.parents[0].uid))||a.id-b.id);
 const picks=[],families=new Set(),singles=new Set(g.penSupports().map(x=>g.singleOf(x.mon.id)).filter(Boolean));
 for(const row of rows){
  if(picks.length>=capacity)break;
  if(families.has(row.familyKey)||g.isDup({id:row.id,reg:row.reg,shiny:true},row.reg))continue;
  const mon=row.parents.find(m=>!singles.has(g.singleOf(m.id)));
  if(!mon)continue;
  const single=g.singleOf(mon.id);
  if(single)singles.add(single);
  families.add(row.familyKey);picks.push({mon,id:row.id,left:row.left});
 }
 return {ditto,picks,reserved,boost};
}
function arrangeBreed(g,changed){
 const capacity=g.penOpen('slots');
 if(capacity<1)return '需要已解锁的寄养位。';
 const plan=planBreed(g,capacity);
 if(plan.why)return plan.why;
 const {ditto,picks,reserved,boost}=plan;
 // v0.6.41 has a dedicated laying slot. Only the shiny bonus needs a support slot.
 if(picks.length&&!g.pensionHasDitto()){
  if(reserved.has(ditto.uid)||g.getMon(ditto.uid)!==ditto||borrowed(ditto))return '百变怪暂不可用。';
  const result=boost?g.toPension(ditto.uid,Infinity,true):g.toLay(ditto.uid);
  if(!result?.mon||!g.pensionHasDitto())return result?.error||'暂时无法放入百变怪。';
  changed();
 }
 const wanted=new Set(picks.map(x=>x.mon.uid));
 const movable=m=>m.id!==g.DITTO&&!borrowed(m)&&!wanted.has(m.uid);
 for(const {mon:m} of picks){
  const guests=g.penGuests();
  if(guests.some(x=>x.mon.uid===m.uid))continue;
  if(reserved.has(m.uid)||g.getMon(m.uid)!==m||borrowed(m))continue;
  const single=g.singleOf(m.id);
  const conflict=single&&guests.find(x=>g.singleOf(x.mon.id)===single);
  if(conflict&&!movable(conflict.mon))continue;
  const out=conflict||(guests.length>=capacity&&guests.find(x=>movable(x.mon)));
  if(!out&&guests.length>=capacity)continue;
  const result=out?g.swapPension(m.uid,out.mon.uid):g.toPension(m.uid);
  if(!result?.mon)return result?.error||'寄养暂不可用。';
  changed();
 }
 for(const {mon} of g.penGuests()){
  if(!movable(mon)||!g.canLay(mon))continue;
  const result=g.fromPension(mon.uid);
  if(!result?.mon)return result?.error||'暂时无法取回亲本。';
  changed();
 }
 if(!picks.length)return '暂无可孵目标，等待新亲本或进化道具。';
 const active=picks.filter(p=>g.penGuests().some(x=>x.mon.uid===p.mon.uid));
 if(!g.pensionHasDitto()||!active.length)return '暂无可用的寄养位。';
 return '孵化目标 · '+active.map(p=>g.DEX[p.id].name+'（缺 '+p.left+'）').join('、');
}
async function checkBreed(){
 if(!breedOn||breedBusy)return;
 const ticket=breedToken,g=app?.Game,state=g?.S;
 const valid=()=>ticket===breedToken&&breedOn&&entered&&visible&&!document.hidden&&profileKey&&state&&
  g.S===state&&profileKey===profileOf(state.trainer)&&localMode()&&!g.inSandbox()&&!app.Cloud?.checking&&!app.CatchUp?.held&&!app.TabLock?.lost&&
  !running&&!app.Underground?.busy?.()&&!document.body.classList.contains('mon-sorting')&&!document.querySelector('.pen-egg.hatching,.modal,.rk-fx,.rk-modal,#evt-pick.open');
 breedBusy=true;
 let changed=false;
 try{
  if(!localMode()){breedStatus='仅在单人本地结算的主标签页运行。';return}
  if(!valid())return;
  if(!g.pensionUnlocked()){breedStatus='寄养屋尚未解锁。';return}
  const pen=g.pension(),received=[];
  for(const egg of [...pen.eggs]){
   if(!valid())return;
   if(!g.eggReady(egg))continue;
   const opened=await g.openEgg(egg.uid);
   if(!valid()||g.pension()!==pen)return;
   if(!opened?.ok||!pen.eggs.includes(egg))continue;
   const result=g.hatchEgg(egg.uid);
   if(result?.error){breedStatus=result.error;return}
   if(!result)continue;
   changed=true;
   const mon=result.mon;
   received.push((mon?.shiny?'★':'')+(g.DEX[mon?.id??result.id]?.name||'宝可梦')+(result.duplicate?'（重复）':''));
  }
  if(received.length)breedLast='最近领取 · '+received.join('、');
  if(!valid())return;
  if(changed||performance.now()>=breedScan){
   const evolved=fillEvolution(g);
   if(evolved){breedLast=[evolved,...(received.length?[breedLast]:[])].join('\n');changed=true}
   breedStatus=arrangeBreed(g,()=>{changed=true});
   breedScan=performance.now()+(evolved?1000:5000);
  }
 }catch(error){
  if(ticket===breedToken){resetBreed(false);breedStatus='自动补齐闪光已停止，请检查寄养屋。';remember()}
  console.warn('FieldDial breeding',error);
 }finally{
  breedBusy=false;paintBreed();scheduleBreed();
  if(changed&&ticket===breedToken&&g.S===state)app.App?.refresh?.();
 }
}
document.addEventListener('visibilitychange',scheduleBreed);
window.addEventListener('pageshow',scheduleBreed);
window.addEventListener('pagehide',()=>{breedToken++;clearTimeout(breedTimer)});
let autoRotate=false,rotateMessage='';
function paintRotation(){
 const button=$('#team-rotate');
 if(!button)return;
 button.disabled=!profileKey;
 button.setAttribute('aria-checked',String(autoRotate));
 button.querySelector('b').textContent=autoRotate?'已开启':'已关闭';
 const result=$('#rotate-result');
 result.hidden=!rotateMessage;
 if(result.textContent!==rotateMessage)result.textContent=rotateMessage;
}
function mountRotation(){
 const section=document.createElement('section');
 section.className='rank-options';
 section.innerHTML='<button type="button" id="team-rotate" role="switch" aria-label="满阶满级自动换队" aria-describedby="rotate-help"><span>满阶满级自动换队<small>2–6 号位 · 只换入闪光</small></span><b></b></button><small id="rotate-help">V 阶满级后，按能力从高到低换入闪光宝可梦。同形态已有 V 阶就跳过，保留 1 号位，全队限 1 只超级进化。途中换队到下个宝可梦中心生效。</small><small id="rotate-result" role="status"></small>';
 $('main').append(section);
 $('#team-rotate').onclick=()=>{
  if(!profileKey)return;
  autoRotate=!autoRotate;rotateMessage=autoRotate?'等待检查常规队伍…':'';
  remember();paintRotation();scheduleTeamCheck();
 };
 paintRotation();
}
function rotateTeam(g,cfg){
 const s=g.S,adv=s.adv,team=s.team;
 if(!adv||adv.event||adv.zone||adv.league||adv.tower||adv.pending||
    !Array.isArray(team)||team.length<2||document.body.classList.contains('mon-sorting'))return;
 const max=cfg.UNDERGROUND.RANK_MAX,slots=[];
 for(let i=1;i<Math.min(team.length,6);i++){
  const mon=g.getMon(team[i]);
  if(mon&&!borrowed(mon)&&mon.level>=cfg.MAX_LEVEL&&g.rankOf(mon)===max&&s.mons.includes(mon))slots.push(i);
 }
 if(!slots.length){
  if(!rotateMessage||rotateMessage.startsWith('等待')||rotateMessage.startsWith('暂无'))rotateMessage='正在检测，暂无 V 阶满级队员可换。';
  return;
 }
 const dex=m=>g.DEX[m.id].num??m.id;
 const excluded=new Set([...team,...(s.road||[])]);
 // Form IDs, unlike the displayed dex number, distinguish alternate forms.
 const blocked=new Set();
 for(const mon of [...g.ownedMons(),...g.tradingMons()]){
  if(mon&&g.DEX[mon.id]&&!borrowed(mon)&&(g.rankOf(mon)===max||team.includes(mon.uid)))blocked.add(mon.id);
 }
 // Match the PC's descending Stats order, independent of its visible filters.
 const pool=[];
 for(const mon of g.pcMons()){
  if(!mon?.shiny||borrowed(mon)||excluded.has(mon.uid)||!g.DEX[mon.id]||
     blocked.has(mon.id)||g.rankOf(mon)>=max||g.can(mon)||g.getMon(mon.uid)!==mon)continue;
  const score=g.statTotal(mon);
  if(Number.isFinite(score))pool.push({mon,score});
 }
 pool.sort((a,b)=>b.score-a.score||b.mon.level-a.mon.level||
  g.rankOf(b.mon)-g.rankOf(a.mon)||dex(a.mon)-dex(b.mon));
 const next=team.slice(),swaps=[];
 for(const index of slots){
  // Native holdsOne counts all Megas as one group. Include slot 1 and earlier picks.
  const rest=next.filter((_,i)=>i!==index);
  const pick=pool.find(({mon})=>!blocked.has(mon.id)&&!g.holdsOne(rest,mon));
  if(!pick)continue;
  const m=pick.mon;
  swaps.push({index,from:next[index],to:m.uid});
  next[index]=m.uid;blocked.add(m.id);
 }
 if(!swaps.length){rotateMessage='暂无符合条件的闪光宝可梦，保留原队员。';return}
 if(next.filter(uid=>g.isMegaMon(g.getMon(uid))).length>1){
  rotateMessage='队伍中已有多只超级进化宝可梦，暂不换队。';return;
 }
 // Like a manual PC swap, leave the live battle and temporary rosters intact.
 const sets=s.teamSets,order=s.pcOrder;
 if(s.pcSort==='custom'&&Array.isArray(order)){
  const replacements=new Map(swaps.map(x=>[x.to,x.from]));
  const returned=new Set(replacements.values());
  s.pcOrder=order.filter(id=>!returned.has(id)).map(id=>replacements.get(id)??id);
  for(const id of returned)if(!s.pcOrder.includes(id))s.pcOrder.push(id);
 }
 s.team=next;
 if(Number.isInteger(sets?.on)&&Array.isArray(sets.list)&&sets.on>=0&&sets.on<sets.list.length)sets.list[sets.on]=next.slice();
 g.save();
 app.App.refresh();
 app.Screens.adventure?.refreshTeam?.();
 rotateMessage=swaps.map(x=>(x.index+1)+' 号位 → ★'+g.DEX[g.getMon(x.to).id].name).join(' · ');
}
let autoRank=false,teamTimer=0,rankMessage='';
const profileOf=t=>t?.since?'fielddial.v1.'+String(t.since)+'.'+String(t.id??t.tag??''):null;
function paintRanks(){
 const button=$('#team-rank');
 if(!button)return;
 button.setAttribute('aria-checked',String(autoRank));
 button.disabled=!profileKey;
 button.querySelector('b').textContent=autoRank?'已开启':'已关闭';
 const message=$('#rank-result');
 message.hidden=!rankMessage;
 if(message.textContent!==rankMessage)message.textContent=rankMessage;
}
function mountRanks(){
 const section=document.createElement('section');
 section.className='rank-options';
 section.innerHTML='<button type="button" id="team-rank" role="switch" aria-label="当前队伍自动升阶" aria-describedby="rank-help"><span>当前队伍自动升阶<small>消耗宝石 · 100 级 → 5 级</small></span><b></b></button><small id="rank-help">只检查出战队员，优先用库存最多的适用宝石，不足时混用。</small><small id="rank-result" role="status"></small>';
 $('main').append(section);
 $('#team-rank').onclick=()=>{
  if(!profileKey)return;
  autoRank=!autoRank;
  rankMessage=autoRank?'等待检查当前队伍…':'';
  remember();paintRanks();scheduleTeamCheck();
 };
 paintRanks();
}
function scheduleTeamCheck(){
 clearTimeout(teamTimer);
 if((autoRank||autoRotate)&&entered&&profileKey&&visible&&!document.hidden)teamTimer=setTimeout(checkTeam,1000);
}
function checkTeam(){
 try{
  if((!autoRank&&!autoRotate)||!entered||!profileKey||!visible||document.hidden||!localMode()||running)return;
  const {Game:g,Underground:u,CONFIG:cfg}=app;
  if(g.inSandbox()||profileOf(g.S?.trainer)!==profileKey||u.busy()||
     document.querySelector('.rk-modal,.rk-fx,#evt-pick.open'))return;
  if(autoRotate){
   try{rotateTeam(g,cfg)}
   catch(error){
    autoRotate=false;rotateMessage='换队已停止，请检查常规队伍。';
    remember();console.warn('FieldDial team rotation',error);
   }
   paintRotation();
  }
  if(!autoRank)return;
  const results=[];
  let short=false;
  for(const mon of g.teamMons()){
   if(!mon||borrowed(mon)||mon.level<cfg.MAX_LEVEL||(mon.rank||0)>=cfg.UNDERGROUND.RANK_MAX)continue;
   if(!g.S.mons.includes(mon)||g.getMon(mon.uid)!==mon)continue;
   const info=u.rankOf(mon);
   if(info.why){if(info.have<info.need)short=true;continue}
   const payment=u.rankSplit(mon);
   if(!payment)continue;
   const result=u.rankUp(mon.uid,payment);
   if(!result)continue;
   const cost=Object.entries(result.pay).map(([key,n])=>u.gemName(key)+' ×'+n).join('、');
   results.push((g.DEX[mon.id]?.name||'队员')+' → '+result.rank+' 阶 · '+cost);
  }
  if(results.length){
   rankMessage=results.join('\n');
   app.App.refresh();
   app.Screens.adventure?.refreshTeam?.();
  }else if(short)rankMessage='可用宝石不足，等待补充。';
  else if(!rankMessage||rankMessage.startsWith('等待')||rankMessage.startsWith('可用宝石'))rankMessage='正在检测，暂无可升阶队员。';
  paintRanks();
 }catch(error){
  autoRank=false;rankMessage='自动升阶已暂停，请检查队伍和宝石库存。';
  remember();paintRanks();console.warn('FieldDial team rank',error);
 }finally{scheduleTeamCheck()}
}
document.addEventListener('visibilitychange',scheduleTeamCheck);
window.addEventListener('pageshow',scheduleTeamCheck);
window.addEventListener('pagehide',()=>clearTimeout(teamTimer));
function cancelTimer(){clearTimeout(cycleTimer);cycleTimer=0}
function stopLoop(msg){
 cancelTimer();runToken++;
 const wasOn=!!autoDay;autoDay='';
 if(wasOn)remember();
 report=msg;paintTrips();
}
function nextTripDelay(){
 // Wake near the first return. The game still decides when each party is eligible.
 const game=app?.Game;
 if((tripFactor<10000&&conf.tripPace!==AUTO)||!game||!localMode()||game.inSandbox())return 1200;
 advanceTrips();
 let delay=1200;
 for(const slot of game.S?.under?.slots||[]){
  if(!slot||hasLoan(slot)||slot.recalled!=null||!Number.isFinite(slot.end)||!Number.isFinite(slot.start))continue;
  const left=Math.ceil((slot.end-stamp)/tripFactor);
  // Leave one frame for touch timer jitter. Recheck progress before collecting.
  delay=Math.min(delay,Math.max(1,left-15));
 }
 return delay;
}
function scheduleTrips(backoff=false){
 cancelTimer();
 if(entered&&autoDay&&visible&&!running)cycleTimer=setTimeout(()=>runTrips(true),backoff===true?1200:nextTripDelay());
}
function readyTrips(){
 let why='';
 if(!entered||!bays||!profileKey)why='请先进入游戏。';
 else if(!app.CONFIG.SOLO||app.Cloud?.eggServer)why='仅支持本地结算的地下通道。';
 else if(app.TabLock?.mine()===false)why='请在当前游戏的主标签页操作。';
 else if(!app.Underground.unlocked())why='请先取得森林徽章，解锁地下通道。';
 if(why)stopLoop(why);
 return !why;
}
stats.tripBays=api=>{bays=api};
stats.tripMount=mountTrips;
stats.tripReady=()=>{entered=true;paintTrips();scheduleTrips();scheduleTeamCheck();scheduleBreed()};
document.addEventListener('visibilitychange',scheduleTrips);
window.addEventListener('pageshow',scheduleTrips);
window.addEventListener('pagehide',cancelTimer);
// Same level-100 counter score and team restrictions as the game's Optimise action.
function pickTeam(bay){
 const {Game:g,Underground:u,Adventure:adv,CONFIG:cfg}=app;
 const count=cfg.UNDERGROUND.TEAM,foes=u.guardsOf(u.theme(bay).key);
 if(!foes.length)return [];
 const blocked=new Set([...g.S.team,...(g.S.road||[]),...g.plannedTeam(),...g.activeTeam()]);
 for(let j=0;j<u.slotsMax();j++)if(j!==bay&&!bays.slot(j))for(const id of bays.team(j))blocked.add(id);
 const scores=new Map(),rows=[];
 for(const m of g.allMons()){
  if(borrowed(m)||blocked.has(m.uid)||u.why(m))continue;
  const key=[m.id,Math.min(100,m.level),!!m.shiny,m.rank??0,m.statMult??1,m.hpMult??1].join('/');
  if(!scores.has(key))scores.set(key,foes.reduce((v,id)=>v+adv.counterParts(m,{id,level:100,boss:false}).value,0)/foes.length);
  const value=scores.get(key);
  if(Number.isFinite(value))rows.push({uid:m.uid,value,dot:0,para:0,legend:g.isLegend(m.id),mon:m});
 }
 rows.sort((a,b)=>b.value-a.value);
 const seen=new Set(),pool=rows.filter(({mon})=>{
  const id=g.beingOf(mon);if(id&&seen.has(id))return false;
  seen.add(id);return true;
 });
 while(pool.length>=count){
  const ids=adv.counterTeam(pool,count),team=ids.map(id=>g.getMon(id));
  const clash=team.find((m,i)=>team.slice(0,i).some(other=>g.teamApart(m,other)));
  if(!clash)return ids;
  pool.splice(pool.findIndex(m=>m.uid===clash.uid),1);
 }
 return [];
}
async function runTrips(loop){
 if(running||!visible||document.hidden||loop&&!autoDay||!readyTrips())return;
 const {Underground:u,Game:g}=app,day=u.dayKey(),state=g.S;
 if(loop&&day!==autoDay){stopLoop('已跨日，持续出发已关闭。');return}
 if(u.busy()||g.inSandbox()||document.querySelector('#evt-pick.open')){
  if(loop)scheduleTrips(true);else{report='队伍准备中，请稍后再试。';paintTrips()}return;
 }
 const token=++runToken;
 running=true;cancelTimer();paintTrips();
 const valid=()=>token===runToken&&visible&&!document.hidden&&state===g.S&&day===u.dayKey()&&localMode()&&!u.busy()&&!g.inSandbox();
 let reason='',short=false,taken=0,sent=0,shards=0;
 const lines=[],evolves=[];
 try{
  for(const slot of [...u.slots()]){
   if(!valid()||hasLoan(slot)||!u.progress(slot).done)continue;
   const reward=u.collect(slot.id);
   if(!reward){reason='领取未完成，请在地下通道检查队伍。';break}
   taken++;shards+=reward.loot?.shards||0;
   for(const xp of reward.xp||[])if(xp.evolve)evolves.push(xp.evolve);
  }
  for(let bay=0;!reason&&valid()&&bay<u.slotsMax()&&u.left()>0;bay++){
   if(bays.slot(bay))continue;
   const team=pickTeam(bay);
   if(team.length!==app.CONFIG.UNDERGROUND.TEAM){short=true;continue}
   // Recheck the deployed party immediately before dispatch. Never auto-confirm removal.
   if(team.some(uid=>g.S.road?.includes(uid))){reason='战斗队伍已变更，请重新配队。';break}
   const error=u.canSend(team);
   if(error){reason=error;break}
   report='正在为第 '+(bay+1)+' 队准备探险…';paintTrips();
   const floor=bays.from(bay),result=await u.send(team,bay,floor);
   if(!result?.id){reason=result?.error||'队伍未能出发。';break}
   if(state!==g.S)return;
   bays.team(bay).length=0;sent++;
   lines.push((bay+1)+' 队 · '+floor+' 层 · '+result.mons.map(m=>(m.shiny?'★':'')+bays.name(m.id)).join('、'));
  }
  if(token!==runToken||state!==g.S)return;
  const left=u.left();
  if(!left)reason='今日次数已用完。';
  else if(short&&!sent&&!reason&&!(loop&&autoReset&&u.slots().some(slot=>!hasLoan(slot))))reason='可派遣的宝可梦不足，已保留主队。';
  const summary=[taken?'领取 '+taken+' 队'+(shards?'（碎片 +'+shards+'）':''):'',sent?'出发 '+sent+' 队':'','剩余 '+left+' 次'].filter(Boolean).join(' · ');
  if(taken||sent||!loop||reason||!report)report=[summary,...lines].join('\n');
  if(reason)stopLoop(report+'\n'+reason+(loop?'循环已停止。':''));
  else if(!taken&&!sent&&!loop)report='队伍仍在探险，暂无可领取奖励或空位。';
  else if(!taken&&!sent&&loop&&!report.includes('等待')&&!report.includes('出发 '))report='等待队伍返程 · 剩余 '+left+' 次';
 }catch(err){
  console.warn('FieldDial expeditions',err);stopLoop('操作中断，已停止循环。请检查地下通道当前进度。');
 }finally{
  running=false;
  if(state===g.S&&(taken||sent)){
   app.App?.refreshHeader?.();bays.refresh();
   for(const evolution of evolves)app.UI.proposeEvolution(evolution);
  }
  paintTrips();scheduleTrips();
 }
}

function advanceTrips(next=tripFactor,changing=false){
 if(tripFactor===1&&next===1)return;
 const game=app?.Game;
 if(!game||game.inSandbox())return;
 const state=game.S,now=game.time();
 if(visible&&tripFactor>1&&state&&state===tripState&&now>stamp&&app.CONFIG.SOLO&&!app.Cloud?.eggServer&&app.TabLock?.mine()!==false){
  for(const slot of Array.isArray(state.under?.slots)?state.under.slots:[]){
   if(!slot||hasLoan(slot)||slot.recalled!=null||!Number.isFinite(slot.start)||!Number.isFinite(slot.end)||slot.end<=now)continue;
   const elapsed=now-Math.max(stamp,slot.start);
   if(elapsed<=0)continue;
   const credit=Math.min(slot.end-now,Math.floor(elapsed*(tripFactor-1)));
   slot.start-=credit;
   slot.end-=credit;
   const c=controlsBySpeed.tripPace;
   if(!changing&&c.on&&conf.tripPace===AUTO&&elapsed<=4000){
    c.work+=elapsed+credit;c.elapsed+=elapsed;
    if(slot.end<=now)c.count++;
   }
  }
 }
 const c=controlsBySpeed.tripPace;
 if(!changing&&c.on&&conf.tripPace===AUTO&&c.count){
  const rate=c.work/c.elapsed;
  if(c.count>=3){
   adapt('tripPace',rate);next=c.target;
   c.work=c.elapsed=c.count=c.reported=0;
  }else if(c.reported!==c.count){c.reported=c.count;c.rate=Math.round(rate);showRate('tripPace')}
 }
 stamp=now;tripFactor=next;tripState=next>1?state:null;
}
stats.tickTrips=()=>advanceTrips();
document.addEventListener('visibilitychange',()=>{advanceTrips();visible=!document.hidden},true);
window.addEventListener('pagehide',()=>{advanceTrips();visible=false},true);
window.addEventListener('pageshow',()=>{advanceTrips();visible=!document.hidden},true);
function remember(){
 if(!profileKey)return;
 const settings=Object.fromEntries(spec.filter(([k])=>conf[k]!==null).map(([k])=>[k,conf[k]]));
 if(breedOn)settings.autoBreed=true;
 if(autoRotate)settings.autoRotate=true;
 if(autoRank)settings.autoRank=true;
 if(autoDay)settings.autoDay=autoDay;
 if(autoReset)settings.autoReset=true;
 const data=JSON.stringify(settings);
 if(data===stored)return;
 try{
  if(data==='{}')localStorage.removeItem(profileKey);
  else localStorage.setItem(profileKey,data);
  stored=data;status(summary,true);
 }catch{status('浏览器存储不可用，当前更改仅本次有效。')}
}
function selectProfile(t){
 const next=profileOf(t);
 if(next===profileKey)return;

 cancelTimer();runToken++;autoDay=report="";
 controlsBySpeed.pace.on=controlsBySpeed.tripPace.on=false;
 profileKey=next;stats.hasProfile=!!next;stored='{}';let prefs={},failed=false;
 try{if(next){stored=localStorage.getItem(next)||'{}';prefs=JSON.parse(stored)||{}}}catch{failed=true}
 for(const [k,,,opts,min=0,max=100] of spec){
  const v=k==='dailyTrips'&&Number.isFinite(prefs[k])?Math.trunc(prefs[k]):prefs[k];
  // Accept retired presets only when restoring an existing character.
  const legacy=k==='pace'?[1000,1500,2000,3000,5000]:k==='tripPace'?[1000,2000,5000,10000,25000]:[];
  conf[k]=isSpeed(k)&&v===AUTO?AUTO:(!isSpeed(k)||opts.includes(v)||legacy.includes(v))&&Number.isFinite(v)&&v>=min&&v<=max?v:null;
 }
 resetBreed(prefs.autoBreed===true);
 autoRotate=prefs.autoRotate===true;rotateMessage='';
 autoRank=prefs.autoRank===true;rankMessage='';
 autoReset=prefs.autoReset===true;
 if(typeof prefs.autoDay==="string"&&prefs.autoDay===app?.Underground?.dayKey())autoDay=prefs.autoDay;
 sync(false);render();scheduleTrips();scheduleTeamCheck();
 status(failed?'设置读取失败，本次使用原版参数。':next?summary:'请先进入角色，设置才会保存。',!!next&&!failed);
}
stats.profile=selectProfile;

function sync(persist=true){
 const factor=selectedSpeed('tripPace')??1;
 if(factor!==tripFactor){advanceTrips(factor,true);scheduleTrips()}
 if(persist)remember();
 for(const [k,,unit] of spec)stats[k]=isSpeed(k)?selectedSpeed(k):conf[k]===null?null:conf[k]/(unit==='%'?100:1);
 for(const button of view.querySelectorAll('[data-factor]'))button.classList.toggle('on',+button.dataset.factor===conf.pace);
 if(stats.pace!==stats.lastFactor||conf.pace!==stats.lastMode){
  stats.lastMode=conf.pace;
  $('#rate').hidden=$('#progress').hidden=$('#measured').hidden=true;
  $('#rate').textContent='';stats.lastFactor=stats.pace;
  if(stats.pace>=1000&&conf.pace!==AUTO){$('#measured').hidden=false;$('#measured').textContent='野外目标 '+stats.pace+'×  ·  等待前台结算'}
 }
 
 const n=Object.values(conf).filter(x=>x!==null).length;
 $('#mini span').textContent=conf.pace?'调节 · '+speedText(conf.pace):'调节'+(n?' · '+n:'');$('#quick').hidden=!conf.pace;
 $('#quick').textContent=conf.tripPace?'停冒险':'停止';
 if(conf.tripPace)$('#mini span').textContent=(conf.pace?speedText(conf.pace)+' · ':'调节 · ')+'地下 '+speedText(conf.tripPace);

}
sync();

let active=0;
function render(){
 const g=groups[active];$('#help').textContent=g[1];
 $('.tabs').innerHTML=groups.map(([name],i)=>'<button aria-selected="'+(i===active)+'">'+name+'</button>').join('');
 [...$('.tabs').children].forEach((el,i)=>el.onclick=()=>{active=i;render()});
 $('main').replaceChildren();
 for(const [k,title,unit,opts,min=0,max=100] of g[2]){
  const row=document.createElement('div'),v=conf[k];
  const choices=isSpeed(k)?[null,...opts,AUTO]:[null,...opts];
  row.innerHTML='<label>'+title+'<span><input type="number" inputmode="decimal" aria-label="'+title+'" placeholder="原版" min="'+min+'" max="'+max+'" step="any" value="'+(v===AUTO?stats[k]:v??'')+'">'+unit+'</span></label><div class="presets"></div>';
  const box=row.querySelector('input');if(isSpeed(k)){row.lastChild.classList.add('speeds');box.readOnly=true;box.max=autoLimit;box.style.width='85px'}
  function set(num){conf[k]=num;sync();if(isSpeed(k)){render();return}box.value=num??'';[...row.querySelectorAll('button')].forEach((b,i)=>b.classList.toggle('on',num===choices[i]))}
  if(k==='dailyTrips'){row.lastChild.classList.add('quota');box.step='1';box.inputMode='numeric'}
  box.onchange=()=>{const q=k==='dailyTrips'?Math.trunc(box.valueAsNumber):box.valueAsNumber;set(Number.isFinite(q)?Math.min(max,Math.max(min,q)):null)};
  for(const x of choices){const b=document.createElement('button');b.textContent=x===null?'原版':x===AUTO?'自动最高':x+unit;b.classList.toggle('on',v===x);b.onclick=()=>set(x);row.lastChild.appendChild(b)}
  $('main').append(row);
  if(v===AUTO){
   const meter=document.createElement('small');meter.dataset.meter=k;
   row.append(meter);showRate(k);
  }
 }
 if(g[0]==='野外'){mountRanks();mountRotation()}
 if(g[0]==='孵蛋')mountBreed();
 if(g[0]==='地下')mountTrips($('main'));
}
render();
function pace(x){conf.pace=x;sync();render()}
for(const button of view.querySelectorAll('[data-factor]'))button.onclick=()=>pace(conf.pace===+button.dataset.factor?null:+button.dataset.factor);
// A game transition ends only the current batch. Native UI handles the returned
// events once, then the next eligible frame uses the same character preference.
const boundaries=new Set(['gift','waiting','noTeam','raidDone','raidOver','zoneDone','zoneOver','zoneShut','eliteDone','leagueEliteDone','towerEnd','legendFled','megaRaidGone','eventWon','eventClosed']);
const readyForBatch=state=>!state.paused&&!state.pending&&(state.battle||state.nodes?.[state.node]?.type!=='gift');
let retryAt=0;
function pauseBatch(){last=budget=0;$('#rate').hidden=$('#progress').hidden=$('#measured').hidden=true}
stats.canBatch=state=>{
 if(!stats.local.pace||!readyForBatch(state)||performance.now()<retryAt){
  if(last)pauseBatch();
  return false;
 }
 if(retryAt){retryAt=0;status(summary,true)}
 return true;
};
let since=0,last=0,budget=0,refresh=0,steps=0,prev=0,startWins=0,startCaught=0;
// High-speed batches still yield to the browser. Use a task instead of a
// clamped timer only while more complete steps are due.
let resume,channel,stepCost=Infinity;
stats.yieldField=()=>{
 if(budget<stepCost||resume||!window.MessageChannel)return null;
 if(!channel){
  channel=new MessageChannel();
  channel.port1.onmessage=()=>{const resolve=resume;resume=null;resolve()};
 }
 return new Promise(resolve=>{resume=resolve;channel.port2.postMessage(0)});
};
function batch(game,adv,run,ms){
 stepCost=ms;
 const now=performance.now(),target=stats.pace;
 if(!last||prev!==target||now-last>400){since=last=now;steps=budget=refresh=0;prev=target;startWins=game.S.stats.wins;startCaught=game.S.stats.caught}
 // Limit backlog after a long frame. Yield between short bursts so the stop button stays usable.
 const high=target>=1000;
 budget=Math.min(budget+(now-last)*target,ms*(target>=2000?110:55));last=now;
 const slice=target>=7000?12:high?8:(target===500?12:7);
 let count=0;
 while(budget>=ms&&performance.now()-now<slice&&count<(target>=2000?80:36)){
  const state=game.S.adv;
  if(!state||!readyForBatch(state)){pauseBatch();return}
  const events=run();
  if(!events.length){budget=0;break}
  adv.addTime(ms);
  steps++;count++;budget-=ms;
  if(game.S.adv?.pending||events.some(x=>boundaries.has(x.type))){pauseBatch();return events}
 }
 if(now-since>=(target===10?2800:1200)){
  $('#rate').textContent=Math.round(steps*ms/(now-since))+'×';
  $('#rate').hidden=false;
  $('#measured').textContent='野外目标 '+target+'×  ·  近期实测 '+$('#rate').textContent;
  $('#measured').hidden=target<1000;
  if(conf.pace===AUTO){
   adapt('pace',steps*ms/(now-since));
   prev=stats.lastFactor=stats.pace;
   $('#measured').hidden=true;
  }
  since=now;steps=0;
 }
 if(now-refresh>450){
  refresh=now;
  const session=game.S.stats;
  $('#progress').textContent='前台结算中 · 战斗画面暂停\n胜利 +'+(session.wins-startWins)+'  ·  捕获 +'+(session.caught-startCaught)+'  ·  '+Math.floor(game.S.money).toLocaleString()+' ₽';
  $('#progress').hidden=false;
 }
}
// The outer game loop has already initialized the chapter. Within this
// synchronous burst only, reuse it for ordinary field steps and time reads.
let field=null,chapter=-1;
stats.fieldReady=s=>s===field&&s!=null&&s.chapter===chapter&&s.nodes?.length&&!s.event&&!s.zone&&!s.tower&&!s.league&&!s.pending;
stats.batch=(game,adv,run,ms)=>{
 if(stats.pace>=1000){field=game.S.adv;chapter=field?.chapter}
 try{return batch(game,adv,run,ms)}finally{field=null;chapter=-1}
};
stats.halt=()=>{
 pauseBatch();retryAt=performance.now()+5000;
 status('高速结算暂时中断，保留档位，5 秒后重试。');
};
function toggle(){const panel=$('#panel');panel.hidden=!panel.hidden;if(!panel.hidden)panel.scrollTop=0;$('#mini').setAttribute('aria-expanded',String(!panel.hidden))}
$('#quick').onclick=()=>pace(null);
$('#mini').onclick=$('#close').onclick=toggle;
toggle();
$('#reset').onclick=()=>{resetBreed(false);autoRotate=false;rotateMessage='';autoRank=false;rankMessage='';scheduleTeamCheck();autoReset=false;stopLoop('');for(const [k] of spec)if(!isSpeed(k))conf[k]=null;sync();render()};
view.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'&&!$('#panel').hidden)toggle()});
view.addEventListener('click',e=>e.stopPropagation());
function status(msg,ok=false){$('#status').textContent=msg;$('#dot').style.background=$('#status').style.color=ok?'#7ce6be':'#ffca82'}
return {stats,host,status};
}
function edit(src,from,to,n=1){
 const a=src.split(from);
 if(a.length!==n+1)throw Error('不兼容的游戏版本');
 return a.join(to);
}
function tune(src){
 const d='window.__fieldDial.';
 const sub=(s,t,n)=>{src=edit(src,s,t.replaceAll('@',d),n)};
// Use the game's normal step, save and rendering functions. The selected multiplier
// is saved in the panel profile, independently of the game's own speed.
 sub('$.load(),a.UI.syncCalm()','$.load(),@profile($.S.trainer),a.UI.syncCalm()');
 sub('try{a.Adventure.ensure()}catch(Qn)','@profile($.S.trainer);try{a.Adventure.ensure()}catch(Qn)');
 sub('SPEEDS:[1,4],SPEED_PACE:', 'SPEEDS:[1,4,'+factors.join(',')+'],SPEED_PACE:');
 sub('!se&&!Fe.paused&&!Fe.pending&&(ie()||!kt(Fe))&&zt.addTime','!@canBatch(Fe)&&!se&&!Fe.paused&&!Fe.pending&&(ie()||!kt(Fe))&&zt.addTime');
 sub('function Rr(){const E=nt();','function Rr(){const E=@fieldReady(R.S.adv)?R.S.adv:nt();');
 sub('function Ti(E){const j=nt();','function Ti(E){const j=@fieldReady(R.S.adv)?R.S.adv:nt();');
 sub('let Pe;try{Pe=zt.step()',`let Pe;if(@canBatch(Fe)&&P.teamMons().length){
  try{
   Uo=!0;
   Pe=@batch(P,zt,()=>zt.step(),nt.ACTION_MS);
   P.S.lastTick=P.time();
   if(Date.now()-ke>3000){P.save();ke=Date.now()}
  }catch(problem){console.error(problem);@halt()}
  if(!Pe){await ((@local.pace>=7000?@yieldField():null)??$r(@local.pace>=1000?1:@local.pace===500?5:28));continue}
 }if(Uo&&ie()){Uo=!1;Is();a.App.refreshHeader()}try{Pe??=zt.step()`);
 sub('Math.min(1,R.shinyRate(S.regionOf(E.chapter).key)*R.buffMult("shiny"))','(@local.shine??Math.min(1,R.shinyRate(S.regionOf(E.chapter).key)*R.buffMult("shiny")))');
 sub('return Math.min(n.CAPTURE_MAX*Lt,Ut*Lt)','const scene=$(),fight=scene.battle;return (fight?.raid?@local.raid:!fight?.roam&&!fight?.elite&&(j.legendary||j.mythical)&&(fight?.zone||fight?.event||scene.event)?@local.legend:!scene.event&&!scene.zone&&!fight?.roam&&!fight?.event&&fight?.kind==="wild"&&dt==null?@local.catch:null)??Math.min(n.CAPTURE_MAX*Lt,Ut*Lt)');
 sub('prob:j?1:n.ROAMING.CATCH*R.buffMult("capture")','prob:j?1:(@local.roam??n.ROAMING.CATCH*R.buffMult("capture"))');
 sub('Ul().length?sr.EGG_MIN*6e4:0','Ul().length?(@local.lay==null?sr.EGG_MIN*6e4:@local.lay*1000):0');
 sub('Gi=()=>Math.min(Il("hatch")??sr.HATCH_MIN,sr.HATCH_MIN)*6e4','Gi=()=>@local.hatch==null?Math.min(Il("hatch")??sr.HATCH_MIN,sr.HATCH_MIN)*6e4:@local.hatch*1000');
 sub('return(I?Math.max(I,y):y)*(s.bx?sr.SHINY_BERRY_MULT:1)*(s.sd||1)','return @local.egg??((I?Math.max(I,y):y)*(s.bx?sr.SHINY_BERRY_MULT:1)*(s.sd||1))');
 sub('hpPower:S.BOSS.HP*fn','hpPower:(@local.hp??1)*S.BOSS.HP*fn');
 sub('power:S.BOSS.POWER*fn','power:(@local.power??1)*S.BOSS.POWER*fn');
 sub('prob:a.LegendZones.get(E.zone)?.mega?a.MegaRaid.odds(E.zone,!0):n.ELITE.CHROMA.CATCH','prob:@local.elite??(a.LegendZones.get(E.zone)?.mega?a.MegaRaid.odds(E.zone,!0):n.ELITE.CHROMA.CATCH)');
 sub('prob:a.MegaRaid.odds(E.zone),ball:', 'prob:@local.elite??a.MegaRaid.odds(E.zone),ball:');
 sub('Math.round(nt.RAID.CATCH*100)','Math.round((@local.raid??nt.RAID.CATCH)*100)');
 sub('Math.round(de.RAID.CATCH*100)','Math.round((@local.raid??de.RAID.CATCH)*100)');
 sub('pe=st=>he(st,0)<R().SHINY','pe=st=>he(st,0)<(@local.mega??R().SHINY)');
 sub('function ie(st,tt){const ne=ze(st),$e=ne.gem','function ie(st,tt){if(@local.gem!=null)return @local.gem;const ne=ze(st),$e=ne.gem');
 // Keep wild eligibility, colour selection, and the game's miss counter intact.
 sub('Qe=ot=>Math.min(1,ot.rate+Math.max(0,B(ot)+2-ie(ot))*wt.STEP)','Qe=ot=>@local.wildGem??Math.min(1,ot.rate+Math.max(0,B(ot)+2-ie(ot))*wt.STEP)');
 // Clear only successfully returned party members, after rewards and before persistence.
 sub('a.FriendLend?.under(Va);return n.save(),{floor:bt,from:yt.from','a.FriendLend?.under(Va);@onTripReturn(Da,yt.mons);return n.save(),{floor:bt,from:yt.from');
 // The local daily limit does not change the number of trips already sent.
 sub('ze=()=>S().PER_BOUGHT.reduce((ta,Da,yt)=>ta+(yt<la()?Da:0),S().PER_DAY),qe=()=>S().PER_BOUGHT[la()]??0',
     'fieldDaily=()=>@local.dailyTrips,ze=()=>fieldDaily()??S().PER_BOUGHT.reduce((ta,Da,yt)=>ta+(yt<la()?Da:0),S().PER_DAY),qe=()=>fieldDaily()!=null?0:S().PER_BOUGHT[la()]??0');
 sub('cs.Underground=function(){const n=a.Game,','cs.Underground=function(){@bindTrips(a);const n=a.Game,');
 sub('function at(ta,Da=n.time()){const yt=ta.recalled??Da','function at(ta,Da=n.time()){@tickTrips();const yt=ta.recalled??Da');
 sub('a.TabLock?.mine()===!1||(kt(),a.FriendLend?.keep(),a.Cloud?.touch(s?.idle===!0)','a.TabLock?.mine()===!1||(@tickTrips(),kt(),a.FriendLend?.keep(),a.Cloud?.touch(s?.idle===!0)');
 sub('a.Screens.underground={render:ma','@tripBays({slot:O,team:St,from:ht,name:id=>oe.DEX[id]?.name||String(id),refresh:()=>{if(qe())ma()}});a.Screens.underground={render:ma');
 sub('Dt.querySelector(".ug").dataset.tab=d','@tripMount(Dt.querySelector(".ug-pg-exp")),Dt.querySelector(".ug").dataset.tab=d');
 sub('for(const Qn of Object.values(a.Screens))Qn.init?.();','for(const Qn of Object.values(a.Screens))Qn.init?.();@tripReady();');
 return src;
}
// Only the exact release named above is supported. Unknown builds load unchanged.
const proto=Node.prototype, saved=Object.getOwnPropertyDescriptor(proto,'appendChild');
if(!saved?.writable||document.querySelector('script[src*="/bundle/app."]')){
 note('调节未启动。请检查油猴是否在页面加载前运行，然后刷新。');return;
}
const append=saved.value;
function restore(){
 if(proto.appendChild===insert)Object.defineProperty(proto,'appendChild',saved);
 clearTimeout(timer);
}
async function load(parent,tag){
 let ui,el;
 const failed=msg=>{
  el?.remove?.();
  ui?.host.remove();
  if(ui&&page.__fieldDial===ui.stats)delete page.__fieldDial;
  note('调节未启动，沿用官网版本。'+msg);
  append.call(parent,tag);
 };
 try{
  if(typeof GM_addElement!=='function')return failed('请使用 Tampermonkey 并允许 GM_addElement。');
  const response=await fetch(srcURL,{cache:'force-cache',redirect:'error',signal:AbortSignal.timeout(18000)});
  if(!response.ok)throw Error('游戏主文件暂时不可用');
  const bytes=await response.arrayBuffer();
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(digest!==build)throw Error('游戏版本发生变化');
  const body=tune(new TextDecoder().decode(bytes));
  ui=makePanel();
  Object.defineProperty(page,'__fieldDial',{value:ui.stats,configurable:true});
  // Only this exact, locally verified release can reach the manager. No remote entry point.
  const textContent="if(window.__fieldDial?.pending){window.__fieldDial.pending=false;\n"+body+"\nwindow.__fieldDial.loaded=true;\n}";
  ui.stats.pending=true;
  el=await GM_addElement(parent,'script',{textContent});
  if(ui.stats.pending&&el)await new Promise(resolve=>setTimeout(resolve,150));
 }catch(err){
  if(!ui||ui.stats.pending!==false)return failed(err.message);
 }
 if(ui.stats.pending){
  ui.stats.pending=false;
  return failed('Tampermonkey 未能启动脚本，请检查扩展权限。');
 }
 el?.remove?.();
 if(!ui.stats.loaded){
  note('调节器初始化失败，请停用脚本并刷新。');
  tag.dispatchEvent(new Event('error'));return;
 }
 if(!ui.stats.hasProfile)ui.status('请先进入角色，设置才会保存。');
 tag.dispatchEvent(new Event('load'));
}
function insert(node){
 if(this===document.head&&node instanceof HTMLScriptElement&&node.src.startsWith(location.origin+'/bundle/app.')){
  restore();
  if(node.src===srcURL&&document.body&&!node.integrity){
   void load(this,node);return node;
  }
  note('当前游戏文件与调节器不匹配。仅适配 v0.6.41（'+build.slice(0,10)+'），本次运行官网原版。请检查脚本更新。');
 }
 return append.call(this,node);
}
const timer=setTimeout(restore,30000);
proto.appendChild=insert;
})();
