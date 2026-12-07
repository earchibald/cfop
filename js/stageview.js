// ===== Stage view: the cube is the page =====
// Option C of the standard-view design (docs/stage-view.md). On a desktop in CFOP the cube fills the
// page as a stage. The sections are a glass rail at its top left. The panels of the section in view
// are sheets in a column over the right third: each one folds, or drags off the column to float
// (drop it on the column, or press its ×, to put it back). A sheet never goes away: a float leaves a
// slim stand-in where it was, and while the cube is maximized it keeps its tab. Your moves and the timer are sheets for every
// section, under them, with the CFOP plan. On the stage: a step badge with Scramble Info
// (js/scrinfo.js), Scan or paint and Undo (js/undo.js) over the hold at the top right, an action
// bar (its Fullscreen chip, js/app.js, puts body.fullcube on: the cube alone on the screen), and the cube question when no cube is picked yet. Maximize cube (a button in the top bar,
// cw:svMax) gives the cube the page: the rail is a column of color chips, the sheets are vertical
// tabs at the right edge, and a click on a tab or a drag off it floats its sheet. A timed solve fades the rest (focus) and ends on a Solved! card.
// The module writes no section. It moves the cube slot, the sections and a few player parts with a
// placeholder for each, so the page goes back as it was for the beginner method, a phone, ?classic
// and Settings > Layout. cw:stageView (on by default) and cw:svSheets (fold, float by section
// and sheet; a closed from before 1.66 is dropped) keep the choices. Every text put in markup here goes through svEsc.
const SV={on:false,marks:new Map(),fmarks:new Map(),phase:'',obs:null,raf:0,drag:null,ate:false};
const SV_TITLES={planFold:'CFOP plan',f2lGuide:'Guide',f2lLive:'Live pairs',f2lCases:'Train cases',f2lCaseOut:'This case',
  f2lCaseList:'Cases',ftTricks:'Tricks',ftDrill:'Drill',labOut:'What it moves',labWhy:'Why it works',weakSpots:'Weak spots',cubeWin:'Smart cube'};
const SV_ICON={
  grip:'<svg viewBox="0 0 12 16" aria-hidden="true"><circle cx="4" cy="4" r="1.2"/><circle cx="8" cy="4" r="1.2"/><circle cx="4" cy="8" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="4" cy="12" r="1.2"/><circle cx="8" cy="12" r="1.2"/></svg>',
  fold:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>',
  dock:'<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="2"/><path d="M10 2.5v11"/></svg>',
  close:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>',
  plus:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9"/></svg>',
  check:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>',
  undo:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 3.5 2.5 6.5l3 3"/><path d="M2.5 6.5h7a4 4 0 0 1 0 8H7"/></svg>',
  scan:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 5.5v-3h3M10.5 2.5h3v3M13.5 10.5v3h-3M5.5 13.5h-3v-3"/><path d="M8 4.8 11 6.4v3.3L8 11.2 5 9.7V6.4Z"/></svg>',
  max:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9"/></svg>',
  min:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.5 6.5h-4v-4M9.5 6.5l4-4M2.5 9.5h4v4M6.5 9.5l-4 4"/></svg>',
  caret:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 6.5 8 10l3.5-3.5"/></svg>'};
function svText(el,t){if(el&&el.textContent!==t)el.textContent=t;}
function svEsc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
// Wanted: CFOP, a window wider than a phone, not ?classic, and not off in Settings. The tests stub
// matchMedia with one answer for every query, so the two queries keep the stage off there.
function svWanted(){
  if(/[?&]classic(&|=|$)/.test(location.search))return false;
  if(typeof method==='undefined'||method!=='cfop'||typeof matchMedia!=='function')return false;
  const wide=matchMedia('(min-width: 761px)').matches&&!matchMedia('(max-width: 760px)').matches;
  return wide&&store.get('stageView',true)!==false;}
// A move that can go back: a comment marks where the element was.
function svPut(el,parent,before){if(!el||!parent)return;
  if(!SV.marks.has(el)){const m=document.createComment('stage view');el.before(m);SV.marks.set(el,m);}
  parent.insertBefore(el,before||null);}
function svBack(){for(const [el,m] of SV.marks)m.replaceWith(el);SV.marks.clear();}
function svBuild(){if($('#svCol'))return;const wrap=$('.wrap');
  const col=document.createElement('aside');col.id='svCol';col.className='svcol';col.setAttribute('aria-label','Sheets');
  col.innerHTML=`<div class="svhead"><span class="sveb" id="svSec"></span><span class="svtip">Drag a sheet by its title to float it</span><button type="button" class="svlink" id="svReset" title="Put every sheet of this section back in the column, open">Restore panes</button></div>
    <div class="svmain" id="svMain"></div>
    <div class="svhead svhead2"><span class="sveb">Everywhere</span></div>
    <div class="svevery" id="svEvery"></div>`;
  const tabs=document.createElement('nav');tabs.id='svTabs';tabs.className='svtabs svglass';tabs.setAttribute('aria-label','Sheets');
  const badge=document.createElement('div');badge.id='svBadge';badge.className='svglass svbadge';
  badge.innerHTML=`<i class="sec-sq"></i><b id="svBadgeSec"></b><button type="button" class="svinfo" id="svInfo" title="The scramble: its moves, New scramble, Restore scramble and Speedy Solve">Scramble Info${SV_ICON.caret}</button>`;
  // The top right of the cube: Scan or paint (a regular cube) and Undo. The hold sits under them.
  const tr=document.createElement('div');tr.id='svTR';tr.className='svtr';
  tr.innerHTML=`<div class="svglass svtools" id="svTools"><button type="button" class="svtool" id="svScan" title="Show the page your cube as it is now: scan it or paint its colors">${SV_ICON.scan}Scan or paint</button><button type="button" class="svtool" id="undoBtn" title="Nothing to undo" disabled>${SV_ICON.undo}Undo</button></div>
    <div class="svglass svscanmenu" id="svScanMenu" hidden><button type="button" data-scan="scan" title="Read the cube with the camera">Scan with the camera</button><button type="button" data-scan="paint" title="Click each color onto a map">Paint the colors</button></div>`;
  const acts=document.createElement('div');acts.id='svActs';acts.className='svglass svacts';
  acts.innerHTML='<button type="button" class="svsrc" id="svSrc" title="The cube you use. Click to change it"><i class="cdot" aria-hidden="true"></i><span id="svSrcName"></span></button><span class="svsep" aria-hidden="true"></span>';
  const big=document.createElement('div');big.id='svBig';big.className='svbig';big.hidden=true;big.setAttribute('aria-live','polite');
  const ask=document.createElement('div');ask.id='svAsk';ask.className='svask';ask.hidden=true;ask.innerHTML=svAskHTML();
  // Safari clips a fixed sheet to the scrolling column, so a floating sheet lives in a layer of its own.
  const fl=document.createElement('div');fl.id='svFloats';fl.className='svfloats';
  wrap.append(col,tabs,badge,tr,big,ask,fl);SV.acts=acts;
  tabs.addEventListener('click',svTabClick);tabs.addEventListener('pointerdown',svDown);
  if(typeof siMount==='function')siMount($('#svInfo'));
  $('#undoBtn').onclick=()=>{if(typeof undoRun==='function')undoRun();};if(typeof undoDraw==='function')undoDraw();
  $('#svScan').onclick=e=>{e.stopPropagation();const m=$('#svScanMenu');m.hidden=!m.hidden;};
  $('#svScanMenu').onclick=e=>{const b=e.target.closest('[data-scan]');if(!b)return;$('#svScanMenu').hidden=true;
    if(b.dataset.scan==='scan')$('#camBtn').click();else openPaint();};
  document.addEventListener('click',e=>{const m=$('#svScanMenu');if(m&&!m.hidden&&!e.target.closest('#svScanMenu,#svScan'))m.hidden=true;});
  // Maximize cube, in the top bar after the cube chip.
  const mx=document.createElement('button');mx.type='button';mx.id='svMaxBtn';mx.className='small ghost svmaxbtn';
  const pop=$('#cubePop')||$('#cubeChip');if(pop)pop.after(mx);else $('header.top .spacer').before(mx);
  mx.onclick=()=>svMaxSet(!svMaxOn());svMaxDraw();
  fl.addEventListener('click',svClick);fl.addEventListener('pointerdown',svDown);
  col.addEventListener('click',svClick);col.addEventListener('pointerdown',svDown);
  $('#svReset').onclick=svReset;acts.querySelector('#svSrc').onclick=e=>{e.stopPropagation();const c=$('#cubeChip');if(c)c.click();};
  ask.addEventListener('click',e=>{const b=e.target.closest('[data-src]');if(!b)return;svAskPick(b.dataset.src);});
  big.addEventListener('click',e=>{const b=e.target.closest('[data-sv]');if(!b)return;
    if(b.dataset.sv==='next'){svBigClose();if(typeof liveFreshGo==='function'&&liveFreshGo())return;if(typeof nextForTab==='function')nextForTab();}
    else if(b.dataset.sv==='close')svBigClose();});}
function svAskHTML(){return `<div class="svask-in svglass">
  <svg class="svask-mark" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 2 24 7.5 13 13 2 7.5Z" fill="var(--sticker-W)"/><path d="M2 7.5 13 13v11L2 18.5Z" fill="var(--sticker-G)"/><path d="M24 7.5 13 13v11l11-5.5Z" fill="var(--sticker-R)"/></svg>
  <h2>Which cube do you use?</h2><p class="muted">The cube here follows the cube you pick.</p>
  <div class="svpicks">
   <button type="button" class="svpick" data-src="mine" title="A cube in your hands"><span class="svico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 21 7v10l-9 4.5L3 17V7Z"/><path d="M3 7l9 4.5L21 7M12 11.5v10"/></svg></span><b>Regular cube</b><span class="muted">A cube in your hands. Scan it or paint its colors, then type or say your moves.</span></button>
   <button type="button" class="svpick" data-src="screen" title="A cube on the screen"><span class="svico"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h1M10 10h1M14 10h1M7 14h10"/></svg></span><b>Virtual cube</b><span class="muted">A cube on the screen. Six keys turn it: <span class="mono">A W D X · S E</span>, or the number pad.</span></button>
   <button type="button" class="svpick" data-src="smart" title="A Bluetooth cube"><span class="svico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10-5 5V2l5 5L7 17"/></svg></span><b>Smart cube</b><span class="muted">A Bluetooth cube. Each turn shows here as you make it. Chrome, Edge or the Mac app.</span></button>
  </div><p class="muted svask-foot">You can change it any time from the cube chip in the top bar.</p></div>`;}
function svAskPick(id){if(typeof setCubeSrc==='function')setCubeSrc(id);svAskDraw();
  if(id==='smart'&&typeof smartConnectNow==='function')smartConnectNow();}
function svAskDraw(){const a=$('#svAsk');if(!a)return;
  a.hidden=!(SV.on&&store.get('cubeSrc',null)==null&&document.body.dataset.cube!=='none'&&!document.body.classList.contains('starting'));}
function svApply(){const want=svWanted();
  if(want===SV.on){if(want)svRefresh();return;}
  SV.on=want;document.body.classList.toggle('sv',want);
  if(!want){svBigClose();svFocus('');[...SV.fmarks.keys()].forEach(p=>svFloatSet(p,null));
    $$('.svfold').forEach(p=>p.classList.remove('svfold'));svBack();svAskDraw();svMaxDraw();
    if(typeof siCurDraw==='function')siCurDraw();return;}
  svBuild();const wrap=$('.wrap'),slot=$('#cubeSlot'),box=$('#player .cubebox');
  svPut(slot,wrap,$('#svCol'));
  svPut($('main.main'),$('#svMain'));
  svPut($('#player .seqpanel'),$('#svEvery'));svPut($('#player .timerpanel'),$('#svEvery'));svPut($('#everyMore'),$('#svEvery'));
  svPut(SV.acts,box);['animBtn','hiddenBtn','viewBtn','tiltBtn','vcubeBtn','crossTrainBtn','crossOverGrp','f2lTrainBtn','llTrainBtn','ftHandsBtn','saveImgBtn','fullBtn','f2lTrainer','llTrainer','ftTrainer'].forEach(id=>svPut($('#'+id),SV.acts));
  svRefresh();}
function svRefresh(){if(!SV.on)return;svMaxDraw();svSheets();svBadge();svSrc();svAskDraw();if(typeof siCurDraw==='function')siCurDraw();}
// ---- sheets ----
function svState(){return store.get('svSheets',{})||{};}
function svSave(st){store.set('svSheets',st);}
function svPanels(sec){return [...sec.querySelectorAll('.panel')].filter(p=>!p.parentElement.closest('.panel'));}
function svDetails(p){return p.tagName==='DETAILS'?p:p.querySelector(':scope>details');}
function svHeading(p){return p.querySelector(':scope>h2,:scope>h3,:scope>.row>h2,:scope>.row>h3,:scope>.row>div>h2,:scope>summary>h2,:scope>summary>h3,:scope>details>summary>h2,:scope>details>summary>h3');}
function svTitle(p){if(SV_TITLES[p.id])return SV_TITLES[p.id];
  if(p.classList.contains('seqpanel'))return 'Your moves';if(p.classList.contains('timerpanel'))return 'Timer';
  const h=svHeading(p);if(h)return h.textContent.replace(/\s+/g,' ').trim();
  const sec=p.closest('.tab');return sec?svSecName(sec.id.slice(4)):'Sheet';}
function svSub(p){if(p.classList.contains('seqpanel'))return ($('#seqLabel')||{}).textContent||'';
  if(p.classList.contains('timerpanel')){const n=($('#stN')||{}).textContent;return n&&n!=='0'?n+' times':'';}return '';}
// The sheets for every section: Your moves, the timer, then #everyMore: the smart cube sheet (while a
// smart cube is the cube, js/cubetab.js), the CFOP plan and Weak spots.
function svEveryPanels(){return [$('#player .seqpanel,#svEvery .seqpanel,#svFloats>.seqpanel'),$('#svEvery .timerpanel,#svFloats>.timerpanel'),...$$('#everyMore>.panel,#svFloats>[data-svevery]')].filter(Boolean);}
// A closed details shows its summary alone, so a details sheet keeps its strip in the summary.
function svHost(p){return p.tagName==='DETAILS'?p.querySelector(':scope>summary')||p:p;}
function svStrip(p){const host=svHost(p);let bar=host.querySelector(':scope>.svbar');const t=svTitle(p);
  if(!bar){bar=document.createElement('div');bar.className='svbar';
    bar.innerHTML=`<span class="svgrip" title="Drag to move">${SV_ICON.grip}</span><button type="button" class="svtitle" data-sv="fold"><span class="svname"></span><span class="svsub"></span><span class="svchev">${SV_ICON.fold}</span></button><button type="button" class="svib" data-sv="dock">${SV_ICON.close}</button>`;
    host.prepend(bar);}
  svText(bar.querySelector('.svname'),t);svText(bar.querySelector('.svsub'),svSub(p));
  const back=svMaxOn()?'Put '+t+' back with the tabs':'Put '+t+' back in the column';
  bar.querySelector('.svtitle').title='Fold or open '+t;const dk=bar.querySelector('[data-sv="dock"]');
  if(dk.title!==back){dk.title=back;dk.setAttribute('aria-label',back);}
  // The panel's own heading says the same: it hides while the strip shows it.
  const h=svHeading(p);if(h&&!SV_TITLES[p.id])h.classList.add('svh');
  const d=svDetails(p);if(d)d.dataset.svdet='';}
function svKey(p,i,tab){return tab+':'+(p.id||(p.classList.contains('seqpanel')?'moves':p.classList.contains('timerpanel')?'timer':'p'+i));}
// A sheet keeps the key it got in its place, and the section it came from (it may float out of it).
function svList(){const tab=typeof curTab!=='undefined'?curTab:'cross',sec=$('#tab-'+tab);const out=[];
  if(sec&&document.body.dataset.cube!=='none'){svPanels(sec).forEach((p,i)=>{if(!p.dataset.svkey){p.dataset.svkey=svKey(p,i,tab);p.dataset.svtab=tab;}out.push({p,key:p.dataset.svkey});});
    $$('#svFloats>.svsheet').forEach(p=>{if(p.dataset.svtab===tab)out.push({p,key:p.dataset.svkey});});}
  svEveryPanels().forEach(p=>{p.dataset.svevery='1';out.push({p,key:svKey(p,0,tab),every:true});});
  // In page order, a float at its stand-in: a tab stays where it was while its sheet floats.
  const at=x=>SV.fmarks.get(x.p)||x.p;
  return out.sort((a,b)=>at(a).compareDocumentPosition(at(b))&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);}
function svSheets(){if(!SV.on)return;const st=svState(),list=svList(),seen=new Set(list.map(x=>x.p));
  // Close is gone (1.66): a sheet closed before comes back.
  let old=false;for(const k of Object.keys(st))if(st[k]&&st[k].closed){delete st[k].closed;if(!Object.keys(st[k]).length)delete st[k];old=true;}
  if(old)svSave(st);
  // a sheet of another section that floats: back in its column, so it hides with its section
  [...SV.fmarks.keys()].forEach(p=>{if(!seen.has(p))svFloatSet(p,null);});
  for(const {p,key} of list){p.dataset.svkey=key;p.classList.add('svsheet');svStrip(p);const s=st[key]||{},d=svDetails(p);
    if(d){if('fold' in s&&d.open===!!s.fold)d.open=!s.fold;p.classList.remove('svfold');p.classList.toggle('svfolded',!d.open);}
    else{p.classList.toggle('svfold',!!s.fold);p.classList.toggle('svfolded',!!s.fold);}
    svFloatSet(p,svFloatOf(s));}
  // The stand-in of a float says what it holds, and hides with it.
  for(const [p,g] of SV.fmarks){svText(g.querySelector('.svgt'),svTitle(p));g.hidden=p.classList.contains('hidden');}
  const sec=$('#svSec');if(sec){const tab=typeof curTab!=='undefined'?curTab:'cross';sec.textContent=svSecName(tab);sec.dataset.sec=tab;}
  svTabsDraw(list,st);}
// A float narrower than a sheet came from a drag that lost its box (before 1.63.2): it docks again.
function svFloatOf(s){return s&&s.float&&s.float.w>=120?s.float:null;}
function svFloatSet(p,f){if(SV.drag&&SV.drag.on&&SV.drag.p===p)return; // the sheet under the pointer stays there
  if(f){p.classList.add('svfloat');svOut(p);
    const b=svFloatBox(f);p.style.width=b.w+'px';p.style.left=b.x+'px';p.style.top=b.y+'px';p.style.maxHeight=(innerHeight-b.y-8)+'px';}
  else{const m=SV.fmarks.get(p);if(m){m.replaceWith(p);SV.fmarks.delete(p);}
    if(!p.classList.contains('svdrag')){p.classList.remove('svfloat');p.style.left=p.style.top=p.style.width=p.style.maxHeight='';}}}
// A sheet out of its place leaves a stand-in there: its title, and a click puts it back.
function svOut(p){if(SV.fmarks.has(p))return;const g=document.createElement('button');g.type='button';g.className='svghost';
  g.title='It floats on the cube. Click to put it back here';g.innerHTML=`${SV_ICON.dock}<span class="svgt"></span><span class="svgs">Floating · put back</span>`;
  g.querySelector('.svgt').textContent=svTitle(p);p.before(g);SV.fmarks.set(p,g);$('#svFloats').append(p);}
// A float stays on the stage: under the top bar, where its strip can be grabbed, and on the screen.
function svFloatBox(f){const W=innerWidth,H=innerHeight,w=Math.min(f.w||360,W-24),h=$('header.top');
  const top=(h?Math.max(0,h.getBoundingClientRect().bottom):0)+8;
  return {w,x:Math.round(Math.max(8,Math.min(f.x,W-w-8))),y:Math.round(Math.max(top,Math.min(f.y,H-48)))};}
function svSet(key,patch){const st=svState();const s=Object.assign({},st[key]||{},patch);
  for(const k of Object.keys(s))if(s[k]==null||s[k]===false)delete s[k];
  if(Object.keys(s).length)st[key]=s;else delete st[key];svSave(st);svSheets();}
function svClick(e){if(SV.ate){SV.ate=false;e.stopPropagation();e.preventDefault();return;}
  const gh=e.target.closest('.svghost');if(gh){const hit=[...SV.fmarks].find(([,g])=>g===gh);if(hit)svSet(hit[0].dataset.svkey,{float:null});return;}
  const b=e.target.closest('.svbar [data-sv]');if(!b)return;const p=b.closest('.svsheet'),key=p&&p.dataset.svkey;if(!key)return;
  const act=b.dataset.sv;
  if(act==='fold'){const d=svDetails(p);if(d){e.preventDefault();d.open=!d.open;svSet(key,{fold:!d.open});}else svSet(key,{fold:!p.classList.contains('svfold')});}
  else if(act==='dock')svSet(key,{float:null});}
function svReset(){const tab=typeof curTab!=='undefined'?curTab:'cross',st=svState();
  for(const k of Object.keys(st))if(k.startsWith(tab+':'))delete st[k];svSave(st);
  $$('.svsheet').forEach(p=>{const d=svDetails(p);if(d&&p.id!=='planFold')d.open=true;});svSheets();}
// Drag a sheet by its strip. Off the column it floats where it is let go; on the column it docks.
function svDown(e){if(e.button!==0)return;const tab=e.target.closest('.svtab');let p=null;
  if(tab)p=svSheetByKey(tab.dataset.svkey);
  else{const bar=e.target.closest('.svbar');if(!bar||e.target.closest('[data-sv="dock"]'))return;p=bar.closest('.svsheet');}
  if(!p||!p.dataset.svkey)return;
  // The float taken by its strip comes to the front.
  const fl=$('#svFloats');if(p.parentElement===fl&&fl.lastElementChild!==p&&!e.target.closest('button'))fl.append(p);
  SV.drag={p,x0:e.clientX,y0:e.clientY,on:false,id:e.pointerId};
  addEventListener('pointermove',svMove);addEventListener('pointerup',svUp,{once:true});addEventListener('pointercancel',svUp,{once:true});}
function svMove(e){const d=SV.drag;if(!d)return;const dx=e.clientX-d.x0,dy=e.clientY-d.y0;
  if(!d.on){if(Math.hypot(dx,dy)<6)return;d.on=true;const r=d.p.getBoundingClientRect();
    // A sheet behind a tab has no box yet: it comes out under the pointer.
    d.r0=r.width?{x:r.left,y:r.top,w:r.width}:{x:d.x0-40,y:d.y0-16,w:380};
    d.p.classList.add('svfloat','svdrag');d.p.style.width=d.r0.w+'px';document.body.classList.add('svdragging');
    svOut(d.p);}
  d.p.style.left=(d.r0.x+dx)+'px';d.p.style.top=(d.r0.y+dy)+'px';
  const z=svDockRect();svDockEl().classList.toggle('svdrop',e.clientX>=z.left);}
function svUp(e){removeEventListener('pointermove',svMove);const d=SV.drag;SV.drag=null;if(!d||!d.on)return;
  SV.ate=true;setTimeout(()=>{SV.ate=false;},0);
  d.p.classList.remove('svdrag');document.body.classList.remove('svdragging');$('#svCol').classList.remove('svdrop');$('#svTabs').classList.remove('svdrop');
  const col=svDockRect(),key=d.p.dataset.svkey;
  if(e.clientX>=col.left&&e.clientX<=col.right)svSet(key,{float:null});
  else{const r=d.p.getBoundingClientRect();svSet(key,{float:{x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width)}});}}
// The place a sheet docks: the column, or the tabs while the cube is maximized.
function svDockEl(){return svMaxOn()?$('#svTabs'):$('#svCol');}
function svDockRect(){return svDockEl().getBoundingClientRect();}
function svSheetByKey(k){return $$('.svsheet').find(x=>x.dataset.svkey===k)||null;}
// ---- Maximize cube: the rail as chips, the sheets as vertical tabs ----
function svMaxOn(){return !!store.get('svMax',false);}
function svMaxSet(on){store.set('svMax',!!on);svMaxDraw();svSheets();}
function svMaxDraw(){const on=SV.on&&svMaxOn();document.body.classList.toggle('svmax',on);
  const b=$('#svMaxBtn');if(b){b.innerHTML=(on?SV_ICON.min+'Minimize Cube':SV_ICON.max+'Maximize Cube');b.setAttribute('aria-pressed',String(on));
    b.title=on?'Give the sheets their column again':'Give the cube the page: the sections as chips, the sheets as tabs at the right';}
  // On a chip, a hover names the section.
  $$('nav#rail button').forEach(r=>{if(on){if(r.dataset.svtitle==null)r.dataset.svtitle=r.title;r.title=svSecName(r.dataset.tab);}
    else if(r.dataset.svtitle!=null){r.title=r.dataset.svtitle;delete r.dataset.svtitle;}});}
function svTabsDraw(list,st){const box=$('#svTabs');if(!box)return;
  if(!svMaxOn()){if(box.childElementCount){box.replaceChildren();box.dataset.html='';}return;}
  // A panel its section hides (an F2L mode not in use) has no tab. A floating sheet keeps its tab,
  // lit: a click puts it back.
  const show=list.filter(x=>!x.p.classList.contains('hidden'));
  const html=show.map(x=>{const t=svTitle(x.p),out=!!svFloatOf(st[x.key]);
    return `<button type="button" class="svtab${out?' svout':''}" aria-pressed="${out}" data-svkey="${svEsc(x.key)}" title="${svEsc(t)}: ${out?'it floats on the cube. Click to put it back':'click, or drag it off, to float it on the cube'}"><span class="svgrip">${SV_ICON.grip}</span><span class="svtabt">${svEsc(t)}</span></button>`;}).join('');
  if(box.dataset.html!==html){box.dataset.html=html;box.innerHTML=html;}}
// A click on a tab tears its sheet off. It floats left of the tabs, under Undo and the hold, at the
// tab's height (a click on the tab of a float puts it back); where a float is in the way it goes left of it, and with no room, a step down from it.
function svTabClick(e){if(SV.ate){SV.ate=false;e.stopPropagation();return;}const t=e.target.closest('.svtab');if(!t)return;
  if(t.classList.contains('svout')){svSet(t.dataset.svkey,{float:null});return;}
  const w=380,h=320,tabs=$('#svTabs').getBoundingClientRect();
  const top=Math.max(0,...['#svTR','.cubebox .viewbtns'].map(s=>{const el=$(s);return el?el.getBoundingClientRect().bottom:0;}));
  const taken=$$('#svFloats>.svsheet').map(s=>s.getBoundingClientRect()).filter(r=>r.width);
  const y=Math.max(top+8,Math.min(t.getBoundingClientRect().top,innerHeight-h-16));
  const hit=(x,y)=>taken.some(r=>x<r.right&&x+w>r.left&&y<r.bottom&&y+h>r.top);
  let at=null;for(let x=tabs.left-w-12;x>=8&&!at;x-=w+12)if(!hit(x,y))at={x,y};
  if(!at){at={x:tabs.left-w-12,y};for(let i=0;i<12&&taken.some(r=>Math.abs(r.left-at.x)<20&&Math.abs(r.top-at.y)<20);i++){at.x-=28;at.y+=28;}}
  svSet(t.dataset.svkey,{float:{x:Math.round(at.x),y:Math.round(at.y),w}});}
// ---- the stage: badge, source, focus ----
function svSecName(tab){const b=document.querySelector(`nav.rail button[data-tab="${tab}"]`);
  return b?[...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim():tab;}
function svBadge(){const b=$('#svBadge');if(!b)return;const tab=typeof curTab!=='undefined'?curTab:'cross';
  b.dataset.sec=tab;svText($('#svBadgeSec'),svSecName(tab));b.classList.toggle('svdrill',!!(typeof seqState!=='undefined'&&seqState.drill));
  $$('.svsheet').forEach(p=>{svText(svHost(p).querySelector(':scope>.svbar .svsub'),svSub(p));});}
function svSrc(){const n=$('#svSrcName');if(!n)return;const id=typeof smartLive==='function'&&smartLive()?'smart':typeof cubeSrc==='function'?cubeSrc():'mine';
  n.textContent=typeof cubeSrcName==='function'?cubeSrcName(id):'Regular cube';$('#svSrc').dataset.src=id;
  // Scan or paint is for a regular cube: the others know their state.
  const sc=$('#svScan');if(sc){sc.hidden=id!=='mine';if(id!=='mine')$('#svScanMenu').hidden=true;}}
// The timer's class tells the phase: insp (inspection), run (the solve); ready is a held Space.
function svTimer(){if(!SV.on)return;const t=$('#timer');if(!t)return;const c=t.className;
  const ph=/\binsp\b/.test(c)?'inspect':/\brun\b/.test(c)?'solve':/\bready\b/.test(c)?SV.phase:'';
  if(SV.phase==='solve'&&ph==='')svSolved(t.textContent.trim());
  else if(ph)svBigDraw(ph,t.textContent.trim());
  if(ph!==SV.phase){SV.phase=ph;svFocus(ph);}}
function svFocus(ph){if(ph)document.body.dataset.svfocus=ph;else delete document.body.dataset.svfocus;
  if(!ph&&!$('#svBig.svsolved'))svBigClose();}
function svBigDraw(ph,text){const g=$('#svBig');if(!g)return;g.hidden=false;g.className='svbig sv'+ph;
  if(ph==='inspect'){const n=parseFloat(text),f=isFinite(n)?Math.max(0,Math.min(1,n/15)):0,C=2*Math.PI*60;
    g.innerHTML=`<div class="svglass svcard svinsp"><div class="sveb">Inspection</div>
      <svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="60" class="svring0"/><circle cx="70" cy="70" r="60" class="svring" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-f)).toFixed(1)}" transform="rotate(-90 70 70)"/><text x="70" y="70" text-anchor="middle" dominant-baseline="central">${svEsc(text)}</text></svg>
      <div class="muted">Hold <span class="kbd">space</span>, then let go to start the timer.</div></div>`;}
  else g.innerHTML=`<div class="svclock"><div class="svtime">${svEsc(text)}</div><div class="muted">Press <span class="kbd">space</span> to stop</div></div>`;}
function svSolved(text){const g=$('#svBig');if(!g)return;const fresh=typeof liveFresh==='function'&&liveFresh();const best=($('#stBest')||{}).textContent,ao5=($('#stAo5')||{}).textContent;
  g.hidden=false;g.className='svbig svsolved';
  g.innerHTML=`<div class="svglass svcard svwin" role="status"><div class="svwin-h">${SV_ICON.check}Solved!</div><div class="svwin-t">${svEsc(text)}</div>
    <div class="row" style="justify-content:center;gap:8px">${best&&best===text?'<span class="svpill good">Your best</span>':''}${ao5&&ao5!=='—'?`<span class="svpill">ao5 ${svEsc(ao5)}</span>`:''}</div>
    <div class="row" style="justify-content:center;gap:8px;margin-top:6px"><button type="button" class="primary" data-sv="next" title="${fresh?svEsc(LIVE_FRESH_TIP):'A new scramble'}">${svEsc(fresh||'Next scramble')}<span class="hk" aria-hidden="true">N</span></button><button type="button" data-sv="close" title="Close this card">Close<span class="hk" aria-hidden="true">Esc</span></button></div></div>`;}
function svBigClose(){const g=$('#svBig');if(g){g.hidden=true;g.innerHTML='';g.className='svbig';}}
// ---- wiring ----
function svInit(){const t=$('#timer');
  if(t&&typeof MutationObserver==='function'){SV.obs=new MutationObserver(svTimer);SV.obs.observe(t,{attributes:true,attributeFilter:['class'],childList:true,characterData:true,subtree:true});}
  // A module may write a panel again: its strip comes back on the next frame.
  if(typeof MutationObserver==='function'){const m=$('main.main'),mo=new MutationObserver(()=>{if(!SV.on||SV.raf)return;
    SV.raf=requestAnimationFrame(()=>{SV.raf=0;svSheets();svBadge();});});if(m)mo.observe(m,{childList:true,subtree:true});const em=$('#everyMore');if(em)mo.observe(em,{childList:true});
    // A sheet its section hides or shows (the F2L modes): its tab goes or comes back.
    const hid=r=>r.target.dataset&&r.target.dataset.svkey&&/(^|\s)hidden(\s|$)/.test(r.oldValue||'')!==r.target.classList.contains('hidden');
    const ho=new MutationObserver(rs=>{if(SV.on&&!SV.raf&&rs.some(hid))SV.raf=requestAnimationFrame(()=>{SV.raf=0;svSheets();svBadge();});});
    const wr=$('.wrap');if(wr)ho.observe(wr,{attributes:true,attributeFilter:['class'],attributeOldValue:true,subtree:true});}
  ['cw:tab','cw:method'].forEach(n=>document.addEventListener(n,()=>{svApply();svBigClose();}));
  ['cw:sequence','cw:scramble'].forEach(n=>document.addEventListener(n,()=>{if(SV.on){svBadge();if(!SV.phase)svBigClose();}}));
  document.addEventListener('cw:cubesrc',()=>{svSrc();svAskDraw();});document.addEventListener('cw:smart',svSrc);
  document.addEventListener('keydown',e=>{if(!SV.on||!$('#svBig.svsolved'))return;
    if(e.key==='Escape'){svBigClose();e.stopPropagation();}else if(e.key===' ')svBigClose();
    // A fresh start on a smart cube: N is the card's button, as it says (New OLL · PLL, not Next case).
    else if((e.key==='n'||e.key==='N')&&typeof liveFresh==='function'&&liveFresh()){const b=$('#svBig [data-sv="next"]');if(b){e.preventDefault();e.stopPropagation();b.click();}}},true);
  if(typeof matchMedia==='function'){const q=matchMedia('(max-width: 760px)');if(q&&q.addEventListener)q.addEventListener('change',svApply);}
  addEventListener('resize',()=>{if(SV.on)svSheets();});
  document.addEventListener('change',e=>{if(e.target&&e.target.id==='setStage'){store.set('stageView',e.target.checked);svApply();}});
  svApply();}
svInit();
