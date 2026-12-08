// The Fingers tab of CFOP (1.88, docs/finger-tricks.md): finger tricks shown by two hands on the
// page's cube, and turning drills. Loads after js/fingering.js.
//
// The hands (#ftHandsBtn, on by default; cw:ftHands keeps hands, clear, view, speed, sound, bpm):
// while the tab is in view, drawMain asks ftWanted and ftScene, and puts the hands' two layers under
// and over the cube picture. The hands follow the player: whatever moves are on it are planned
// (FINGERING.plan; ftProg, kept until the moves change), a step shows the move by its trick, and the
// move takes the time its trick takes (ftAnimMs). The picture stays square to the hold (no tilt); with
// a hold on the hold row the moves are read as the picture shows them (ftHeldMove). See-through
// (#ftClearBtn, T) shows the cube through the hands in front of it. The View chips (#ftView, V) set
// the camera: Front, Above, Isometric, Back, Under; a drag still looks around.
//
// Tricks (#ftTricks): the tricks in the order to learn them (FT_GROUPS), each with its status
// (ft-<id> in llState.status) and its fingering letters. A pick loads the trick on the player as a
// drill of its own (setSequence with a name, so the scramble is kept) and plays it. The box on top
// (#ftNow) shows what is on the player: a tile per move with its fingering, the start grip, the
// regrips, the trick in words, Back, Play (P: again and again), Next, Speed. Check any algorithm
// plans typed moves or a case's algorithm.
//
// Drill (#ftDrill): FT_DRILLS, each through five states (FT.run.state: idle, showing, countin,
// running, result). Start drill (G) shows the hands once, counts in and runs the clock: 10 seconds
// for a count drill (you type your count), a clock you stop (Space) for a timed one, beats for the
// metronome (+5 BPM after each full minute). A virtual cube shows the hands but runs no drill. No
// drill grades which finger made a turn. Results in cw:ftDrills, the last 30 of each.
const FT={hands:true,clear:false,view:'front',speed:1,sound:true,bpm:60,
  idx:0,dir:0,step:-1,ms:0,key:'',prog:null,cur:null,start:null,drillName:'',playing:false,once:null,timer:0,say:'',tile:-2,tagsDone:false,
  drill:'one',variant:0,run:{state:'idle',t0:0,raf:0,timer:0,bpm:60,beat:-1,held:0,value:null,saved:null,then:false}};
const FT_VIEWS={front:{yaw:-12,pitch:20},above:{yaw:0,pitch:45},iso:{yaw:-32,pitch:28},back:{yaw:-150,pitch:22},under:{yaw:-20,pitch:-38}};
const FT_BOX='-150 -80 700 520',FT_SCALE=50,FT_UNIT=640; // the picture's box with the hands; the cube's scale; ms for one unit of a trick's time
const FT_HOME='Put both thumbs on the front, about halfway up. Put your middle fingers behind the middle layer and your ring fingers behind the bottom layer. Rest your pinkies under the cube. Keep your index fingers free behind the top layer.';
const FT_GROUPS=[
  ['Grips',[{id:'home',name:'Home grip',alg:'',say:FT_HOME},
    {id:'td',name:'Thumb on the bottom',alg:'',start:{R:1,L:0},say:'Put your right thumb under the cube and your right fingers on top. An R from here ends in home grip.'},
    {id:'regrip',name:'Regrip',alg:'R R R',start:{R:0,L:0},say:'A hand that cannot turn farther lets go and goes back to home grip. A regrip costs more time than a turn. Good fingering keeps regrips rare.'}]],
  ['Wrist turns: R and L',[{id:'R',alg:'R'},{id:'Rp',alg:"R'"},{id:'R2',alg:'R2'},{id:'L',alg:'L'},{id:'Lp',alg:"L'"},{id:'L2',alg:'L2'}]],
  ["Top flicks: U, U' and U2",[{id:'U',alg:'U'},{id:'Up',alg:"U'"},{id:'U2',alg:'U2'}]],
  ['Front, bottom and back: F, D and B',[{id:'F',alg:'F'},{id:'Fp',alg:"F'"},{id:'F2',alg:'F2'},{id:'D',alg:'D'},{id:'Dp',alg:"D'"},{id:'D2',alg:'D2'},{id:'B',alg:'B'},{id:'Bp',alg:"B'"},{id:'B2',alg:'B2'}]],
  ['Triggers',[{id:'sexy',name:'Sexy move',alg:"R U R' U'"},{id:'lsexy',name:'Left sexy move',alg:"L' U' L U"},{id:'sledge',name:'Sledgehammer',alg:"R' F R F'"},{id:'lsledge',name:'Left sledgehammer',alg:"L F' L' F"},
    {id:'sune',name:'Sune',alg:"R U R' U R U2 R'"},{id:'lsune',name:'Left Sune',alg:"L' U' L U' L' U2 L"},{id:'antisune',name:'Antisune',alg:"R U2 R' U' R U' R'"},{id:'lantisune',name:'Left Antisune',alg:"L' U2 L U L' U L"}]],
  ["The middle slice: M, M' and M2",[{id:'M',alg:'M'},{id:'Mp',alg:"M'"},{id:'M2',alg:'M2'}]]];
const FT_TRICKS=FT_GROUPS.flatMap(g=>g[1]);for(const t of FT_TRICKS)if(!t.name)t.name=t.alg;
// The drills. kind: 'count' (secs seconds, you count), 'time' (a clock you stop), 'beat' (the metronome).
// vars: [label, the moves the hands show]. unit: what a count is.
const FT_DRILLS=[
  {id:'one',name:'One trick',kind:'count',secs:10,unit:'reps',say:'Do the moves on the tiles again and again for 10 seconds. Count each time you finish them. Turn slowly at first, and think of the finger.',
    vars:[['U ×4','U U U U'],['R ×4','R R R R'],['L ×4','L L L L'],['F ×4','F F F F'],['D ×4','D D D D'],["U U'","U U'"],["R R'","R R'"],["D D'","D D'"],["F F'","F F'"],["M' ×4","M' M' M' M'"]]},
  {id:'trig6',name:'Trigger ×6',kind:'time',say:'Start from a solved cube. Do the trigger six times: the cube is solved again. Press Stop then.',
    vars:[['Sexy move',"R U R' U'"],['Sledgehammer',"R' F R F'"],['Sune',"R U R' U R U2 R'"],['Antisune',"R U2 R' U' R U' R'"]]},
  {id:'dbl',name:'Double flicks',kind:'count',secs:10,unit:'double flicks',say:'Flick U2 as one motion: the index, then the middle finger. Count your half turns in 10 seconds.',vars:[['U2','U2 U2']]},
  {id:'metro',name:'Metronome',kind:'beat',say:'Make one turn on each beat. After each full minute the beat goes up by 5. Do not stop. Press Stop when you miss a beat.',vars:[['Any moves','']]},
  {id:'weak',name:'Weak hand',kind:'time',say:'Start from a solved cube. Do the left-hand trigger six times: the cube is solved again. Press Stop then.',
    vars:[['Left sexy move',"L' U' L U"],['Left Sune',"L' U' L U' L' U2 L"],['Left sledgehammer',"L F' L' F"],['Left Antisune',"L' U2 L U L' U L"]]},
  {id:'tps',name:'Speed test',kind:'count',secs:10,unit:'groups',say:"Do R U R' U' as fast as you can for 10 seconds. Count each group of four moves.",vars:[['Sexy move',"R U R' U'"]]}];
// An element: tag, attributes, then children (text or elements). Text goes in as text.
function ftEl(tag,attrs,...kids){const x=document.createElement(tag);for(const [k,v] of Object.entries(attrs||{}))if(v!==false&&v!=null)x.setAttribute(k,v===true?'':v);for(const k of kids)if(k!=null)x.append(k);return x;}
// Markup this page made itself (a status button, a move with its prime), as nodes.
function ftFrag(html){return document.createRange().createContextualFragment(html);}
// The gloves' two colors (Settings > Fingers, cw:ftGlove): the glove, and the pad of each fingertip. A
// color that is no #rrggbb is the default. ftGloveSet draws the hands again.
function ftGlove(){return {...HANDS.gloveSet(store.get('ftGlove',null))};}
function ftGloveSet(o){store.set('ftGlove',{...HANDS.gloveSet(o)});const c=$('#cube');if(c)c.style.setProperty('--ft-tip',HANDS.GLOVE.tip);drawMain();}
function ftSave(){store.set('ftHands',{hands:FT.hands,clear:FT.clear,view:FT.view,speed:FT.speed,sound:FT.sound,bpm:FT.bpm});}
function ftOnTab(){return curTab==='fingers'&&method==='cfop';}

// ===== The hands on the cube =====
function ftWanted(){return ftOnTab()&&FT.hands&&view.mode==='3d';}
// A move named in the cube's own frame, as the picture shows it under the hold's turn M.
function ftHeldMove(m,M){const mi=HANDS.moveInfo(m);if(!mi)return m;const a=mi.ax,b=[0,1,2].map(i=>Math.round(M[i][0]*a[0]+M[i][1]*a[1]+M[i][2]*a[2]));
  const c=m[0],set=/[xyz]/.test(c)?'xyz':/[MES]/.test(c)?'MES':'URFDLB',rest=m.slice(1);
  for(const f of set){const x=HANDS.MOVE_AX[f],d=x[0]*b[0]+x[1]*b[1]+x[2]*b[2];if(d!==1&&!(d===-1&&set!=='URFDLB'))continue;
    const letter=set==='URFDLB'&&/[a-z]/.test(c)?f.toLowerCase():f;
    return letter+(d===1||rest.includes('2')?rest:rest.includes("'")?rest.replace("'",''):rest+"'");}
  return m;}
// The program for the moves on the player. Kept until the moves, the hold or the start grip change.
function ftProg(){const ms=seqState.moves,hold=typeof PLAYER!=='undefined'&&PLAYER.hold?PLAYER.hold.top+''+PLAYER.hold.front:'',mine=!!seqState.drill&&seqState.drill===FT.drillName,st=mine?FT.start:null;
  const key=ms.join(' ')+'|'+hold+'|'+(st?st.R+','+st.L:'')+'|'+(seqState.base&&seqState.base.center?seqState.base.center.join(''):'');
  if(FT.key===key)return FT.prog;FT.key=key;FT.tile=-2;
  if(ms.length>60)return FT.prog=null;
  let held=ms;if(hold){held=[];let c=seqState.base;for(const m of ms){const H=playerHoldView(c);held.push(H?ftHeldMove(m,H.rot):m);try{c=applyAlg(c,[m]);}catch(e){}}}
  try{FT.prog=FINGERING.plan(held,st||undefined);}catch(e){FT.prog=null;}
  return FT.prog;}
// The time a move takes with the hands on: showCubeMoved asks as the step starts. It notes the step
// and its direction for ftScene.
function ftAnimMs(){FT.dir=0;FT.step=-1;FT.ms=0;if(!ftWanted())return 0;const prog=ftProg();if(!prog)return 0;const i=seqState.idx,d=i-FT.idx;if(d!==1&&d!==-1)return 0;
  const s=d>0?i-1:i,st=prog.steps.find(x=>x.kind==='move'&&x.index===s);if(!st)return 0;FT.dir=d;FT.step=s;
  return FT.ms=Math.round((st.t0+st.dur-st.lead)*FT_UNIT/FT.speed);}
// The hands for the picture drawMain is about to draw: {box, defs, back, front, t}. v: the view
// (yaw, pitch, scale); the mirrors go, and the scale is the hands' own. t: how far the layer in a
// part turn has turned, as the trick turns it (a finger gets there before the layer moves).
// The mirrors with the hands on (Hidden faces): each face that looks away, FT_MIR.dist out, on a dark plate
// (in the back layer, over the hands behind it), and over its stickers the fingers on that face, as a
// mirror shows them: the parts within `near` of the face, their height cut to `flat`, inside the plate.
// No mirror on the left or the right: an arm goes through it.
const FT_MIR={dist:4.3,frame:0.7,flat:0.45,near:0.85,min:0.5,strip:0.04}; // strip: how far the stickers of a turning layer come off a plate (the cube's own mirrors: 0.35), so none hangs between the cube and the plate
function ftMirrors(cam){const out=[];if(!hiddenOn())return out;const D=1.5+FT_MIR.dist,H=1.5+FT_MIR.frame,V=HANDS.V;
  for(let i=1;i<3;i++)for(const s of [1,-1]){const m=[0,0,0];m[i]=s;const q=cam(m);if(q[2]>-0.02||Math.hypot(q[0],q[1])<FT_MIR.min)continue;
    const r=[0,0,0],d=[0,0,0];r[(i+1)%3]=1;d[(i+2)%3]=1;const c=V.mul(m,D);
    out.push({m,D,box:{c,ax:[r,d,m],h:[H,H,0.02]},pts:[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>V.add(c,V.add(V.mul(r,a*H),V.mul(d,b*H))))});}
  return out;}
// The stickers the fingertips touch (1.92): a Map from a sticker's index to 'ftt' (a finger holds it) or 'ftd' (the
// finger that drives pushes it). A fingertip touches when it is within FT_TOUCH of a face (a cubie is 1 wide), so one lifted
// clear of a turning layer touches none. In a part turn (mv, t: the picture's move and how far) a fingertip on the turning
// layer is turned back with it, as the picture's stickers are numbered where they started.
const FT_TOUCH=0.14,FT_ALONG=8;
function ftTouch(fr,mv,t){const g=mv&&t?moveGeom(mv,3):null,out=new Map(),dot=(u,w)=>u[0]*w[0]+u[1]*w[1]+u[2]*w[2];
  const cell=(q,r)=>{let a=0;for(let i=1;i<3;i++)if(Math.abs(q[i])>Math.abs(q[a]))a=i;
    if(Math.abs(q[a])-1.5>r+FT_TOUCH)return null;for(let i=0;i<3;i++)if(i!==a&&Math.abs(q[i])>1.5+r*0.5)return null;
    const c=q.map((x,i)=>i===a?Math.sign(x):Math.max(-1,Math.min(1,Math.round(x)))),f=FACE_GEOM.findIndex(G=>G.n[a]===c[a]),G=FACE_GEOM[f];
    return {idx:9*f+3*(dot(c,G.d)+1)+dot(c,G.r)+1,c};};
  const turns=c=>{if(!g)return false;const k=Math.round(dot(c,g.n.map(Math.abs))+1);return g.depths.includes(g.n[0]+g.n[1]+g.n[2]>0?2-k:k);};
  for(const h of fr.hands){const act=String(h.active||'').split(',');
    // 1.92.2: not the fingertip alone. Points along the last two bones, so a thumb that lies across two stickers to hold the cube marks both; the fingertip itself last, and only it pushes
    for(const n of HANDS.FINGERS){const d=h.digits[n];
      for(let s=0;s<=FT_ALONG;s++){const u=1+2*s/FT_ALONG,i=Math.min(2,Math.floor(u)),w=u-i,p=d.pts[i].map((x,a)=>x+(d.pts[i+1][a]-x)*w),r=d.r[i]+(d.r[i+1]-d.r[i])*w;let hit=null;
        if(g){const x=cell(rotAxis(p,g.n,-g.deg*t),r);if(x&&turns(x.c))hit=x;}
        if(!hit){const x=cell(p,r);if(x&&!turns(x.c))hit=x;}
        if(hit){const k=s===FT_ALONG&&act.includes(n)?'ftd':'ftt';if(k==='ftd'||!out.has(hit.idx))out.set(hit.idx,k);}}}}
  return out;}
function ftScene(v){delete v.hidden;v.scale=FT_SCALE;const prog=ftProg();if(!prog)return null;
  const moving=anim.move&&anim.t<1&&FT.dir&&FT.step>=0;let time,t=null;
  if(moving){const x=Math.acos(1-2*Math.min(1,Math.max(0,anim.t)))/Math.PI;time=FINGERING.timeOf(prog,FT.step,FT.dir>0?x:1-x);}
  else time=FINGERING.timeOf(prog,seqState.idx,0);
  const fr=FINGERING.frameAt(prog,time),cam=p=>rot3(p,v.yaw,v.pitch),cx=200,cy=185;
  if(moving){const f=fr.step.kind==='move'&&fr.step.index===FT.step&&fr.turn&&fr.turn.mi.rad?fr.turn.rad/fr.turn.mi.rad:0;t=FT.dir>0?f:1-f;}
  const mirs=ftMirrors(cam),f1=n=>n.toFixed(1),P=p=>{const q=cam(p);return [cx+q[0]*v.scale,cy-q[1]*v.scale];};
  if(mirs.length){v.hidden=true;v.hiddenDist=FT_MIR.dist;v.hiddenMin=FT_MIR.min;v.hiddenAx=[1,2];v.hiddenFlat=FT_MIR.strip;}
  const hs=HANDS.handsSVG(fr.hands,{cam,scale:v.scale,cx,cy,turn:fr.turn,lw:1.3,id:'fth',boxes:mirs.map(m=>m.box)});
  let arrows='',plates='',mid='',defs=hs.defs;
  if(mirs.length){const V=HANDS.V,k=FT_MIR.flat,pl=h=>h.map(p=>f1(p[0])+','+f1(p[1])).join(' ');
    // not over the cube: one cut per outline of the cube
    hs.hulls.forEach((h,j)=>{defs+=`<clipPath id="ftx${j}"><path clip-rule="evenodd" d="M-3000,-3000H5000V5000H-3000ZM${h.map(p=>f1(p[0])+','+f1(p[1])).join('L')}Z"/></clipPath>`;});
    mirs.forEach((M,i)=>{const m=M.m,pts=pl(M.pts.map(P));plates+=`<polygon class="hmir" points="${pts}"/>`;defs+=`<clipPath id="ftp${i}"><polygon points="${pts}"/></clipPath>`;
      const camM=p=>{const w=V.dot(p,m);return cam(V.add(p,V.mul(m,M.D-k*(w-1.5)-w)));},camDir=d=>cam(V.sub(d,V.mul(m,(1+k)*V.dot(d,m))));
      const g=HANDS.handsSVG(fr.hands,{cam:camM,camDir,scale:v.scale,cx,cy,lw:1.1,id:'ftm'+i,all:true,keep:p=>{const w=V.dot(p,m);return w>1.4&&w<1.5+FT_MIR.near;}});
      const cut=s=>{hs.hulls.forEach((h,j)=>{s=`<g clip-path="url(#ftx${j})">${s}</g>`;});return s;};
      if(g.front){defs+=g.defs;mid+=`<g class="hmirh" clip-path="url(#ftp${i})">${cut(g.front)}</g>`;}
      if(hs.fronts[i])mid+=cut(hs.fronts[i]);});} // then the hands in front of the plate
  for(const a of fr.arrows){const A=P(a.p),B=P(HANDS.V.add(a.p,HANDS.V.mul(a.dir,0.95))),dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;
    arrows+=`<g class="harr"><line x1="${f1(A[0])}" y1="${f1(A[1])}" x2="${f1(B[0]-ux*6)}" y2="${f1(B[1]-uy*6)}"/><polygon points="${f1(B[0])},${f1(B[1])} ${f1(B[0]-ux*11-uy*6)},${f1(B[1]-uy*11+ux*6)} ${f1(B[0]-ux*11+uy*6)},${f1(B[1]-uy*11-ux*6)}"/></g>`;}
  if(moving&&fr.say&&fr.say!==FT.say)ftSay(fr.say);
  const touch=ftTouch(fr,moving?anim.move:null,t);
  return {box:FT_BOX,defs,back:hs.back+plates,mid,front:hs.front+arrows,t,cls:touch.size?i=>touch.get(i):null};}
function ftSay(text){FT.say=text;const el=$('#ftSay');if(el&&el.textContent!==text)el.textContent=text;}
function ftHandsDraw(){const b=$('#ftHandsBtn'),g=$('#ftView'),c=$('#ftClearBtn'),box=$('#ftTrainer'),svg=$('#cube');if(!b)return;
  b.setAttribute('aria-pressed',String(FT.hands));b.title=FT.hands?'Show two gloved hands on the cube, and the stickers they touch. Press to hide them':'Show two gloved hands on the cube';
  box.hidden=!FT.hands;for(const x of g.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x.dataset.view===FT.view));
  c.setAttribute('aria-pressed',String(FT.clear));c.title=FT.clear?'The hands are see-through. Press to make them solid again (T)':'Show the cube through the hands in front of it (T)';
  svg.classList.toggle('ftclear',FT.clear&&ftOnTab());svg.style.setProperty('--ft-tip',HANDS.GLOVE.tip);document.body.classList.toggle('fthands',FT.hands&&ftOnTab());} // body.fthands: the hands' own views stand in for the View and Tilt chips; Hidden faces stays, for the mirrors
function ftSetView(id){if(!FT_VIEWS[id])return;FT.view=id;ftSave();if(ftOnTab()){view.yaw=FT_VIEWS[id].yaw;view.pitch=FT_VIEWS[id].pitch;}ftHandsDraw();drawMain();}
function ftNextView(){const ks=Object.keys(FT_VIEWS);ftSetView(ks[(ks.indexOf(FT.view)+1)%ks.length]);}
function ftSetHands(on){FT.hands=!!on;ftSave();ftHandsDraw();drawMain();}
function ftSetClear(on){FT.clear=!!on;ftSave();ftHandsDraw();}

// ===== Tricks =====
function ftTrick(id){return FT_TRICKS.find(t=>t.id===id);}
// The solved cube as the picture holds it, so the moves of a trick read as the hands make them.
function ftBase(){const S=new Cube(),H=typeof playerHoldView==='function'?playerHoldView(S):null;return H?applyAlg(S,H.moves):S;}
// Put moves on the player as a drill of their own, at their start. cur: {name, id (a trick), say}.
function ftLoad(cur,alg,start){ftPlay(false);FT.cur=cur;FT.start=start||null;FT.drillName='Fingers: '+cur.name;FT.key='';
  setSequence(alg?parseAlg(alg):[],FT.drillName,ftBase(),FT.drillName);seqState.idx=0;seqState.shown=-1;applySequence();}
function ftShow(id,play){const t=ftTrick(id)||FT_TRICKS[0];store.set('ftTrick',t.id);ftLoad({name:t.name,id:t.id,say:t.say||''},t.alg,t.start);ftListMark();
  if(play&&t.alg&&animOn()&&!reducedMotion())ftPlay(true);}
// Play: the hands go through the moves again and again. once: a function to call after one pass.
function ftPlay(on,once){clearTimeout(FT.timer);FT.playing=!!on;FT.once=on?once||null:null;ftPlayDraw();if(on)FT.timer=setTimeout(ftPlayStep,60);}
function ftPlayStep(){if(!FT.playing)return;const n=seqState.moves.length;if(!n||!ftOnTab()){const f=FT.once;ftPlay(false);if(f)f();return;}
  let wait;
  if(seqState.idx>=n){if(FT.once){const f=FT.once;ftPlay(false);f();return;}seqState.idx=0;seqState.shown=-1;applySequence();wait=500;}
  else{FT.ms=0;seqState.idx++;applySequence();wait=(FT.ms||500/FT.speed)+(seqState.idx>=n?700:90);}
  FT.timer=setTimeout(ftPlayStep,wait);}
function ftPlayDraw(){const b=$('#ftPlay');if(!b)return;b.setAttribute('aria-pressed',String(FT.playing));b.firstChild.textContent=FT.playing?'Pause':'Play';
  b.title=FT.playing?'Stop the hands on this move (P)':'Play the hands through these moves, again and again (P)';}
// The box on top: what is on the player, with its fingering.
function ftNowDraw(){if(!ftOnTab())return;const mine=!!seqState.drill&&seqState.drill===FT.drillName&&FT.cur,prog=ftProg(),box=$('#ftMoves');
  $('#ftName').textContent=mine?FT.cur.name:seqState.drill||'Your scramble';
  $('#ftStatus').replaceChildren(mine&&FT.cur.id?ftFrag(stBtn('ft-'+FT.cur.id)):'');
  $('#ftDrillThis').hidden=!(mine&&FT.cur.id&&ftDrillFor(FT.cur.id));
  if(!prog){box.replaceChildren(ftEl('span',{class:'muted small'},'Too many moves to plan. The hands show up to 60 moves.'));$('#ftGrip').textContent='';return;}
  const fg=FINGERING.fingering(prog);
  if(!fg.length)box.replaceChildren(ftEl('span',{class:'muted small'},'No moves. The hands hold the cube.'));
  else box.replaceChildren(...fg.flatMap((f,i)=>[f.regrip?ftEl('span',{class:'ft-tile rg',title:'A regrip comes before this move'},ftEl('b',{},'↺'),ftEl('span',{},'regrip')):null,
    ftEl('button',{type:'button',class:'ft-tile'+(f.move.includes("'")?' mod':''),'data-i':String(i),title:'Show '+f.move+(f.say?': '+f.say:'')},ftEl('b',{},f.move),ftEl('span',{},f.letters))]).filter(Boolean));
  const s=prog.start,g=(side,w)=>w===0?'home grip':FINGERING.gripName(side,w);
  $('#ftGrip').textContent=`Start: right hand in ${g('R',s.R)}, left hand in ${g('L',s.L)}. Regrips: ${prog.regrips}.`;
  FT.tile=-2;ftStepDraw();}
// After a step: the tile of the move just made, and the trick in words.
function ftStepDraw(){if(!ftOnTab())return;const i=seqState.idx-1;if(FT.tile!==i){FT.tile=i;for(const b of document.querySelectorAll('#ftMoves .ft-tile[data-i]'))b.classList.toggle('cur',+b.dataset.i===i);}
  const prog=FT.prog,mine=!!seqState.drill&&seqState.drill===FT.drillName&&FT.cur;let say='';
  if(prog&&i>=0){const f=FINGERING.fingering(prog)[i];if(f)say=(f.regrip?'Regrip first. ':'')+(f.say||'The hands hold still for this move.');}
  else if(mine&&FT.cur.say)say=FT.cur.say;else if(prog&&seqState.moves.length)say='Press Play, or step with the arrow keys.';
  ftSay(say);}
function ftListDraw(){const list=$('#ftList');if(!list)return;const st=id=>llState.status['ft-'+id]||'',firstOpen=FT_GROUPS.findIndex(g=>g[1].some(t=>st(t.id)!=='finished'));
  list.replaceChildren(...FT_GROUPS.map(([name,ts],gi)=>ftEl('details',{class:'ft-grp',open:gi===Math.max(0,firstOpen)},
    ftEl('summary',{title:'Open or close '+name},(gi+1)+' · '+name,ftEl('span',{class:'muted small'},' '+ts.filter(t=>st(t.id)==='finished').length+' of '+ts.length)),
    ...ts.map(t=>ftEl('div',{class:'ft-row','data-ft':t.id},ftEl('button',{type:'button',class:'ft-pick',title:'Show '+t.name+' on the cube'+(t.alg&&t.alg!==t.name?': '+t.alg:'')},t.name),
      ftEl('code',{class:'ft-tag','data-tag':t.id},t.tag||''),ftFrag(stBtn('ft-'+t.id)))))));
  const done=FT_TRICKS.filter(t=>st(t.id)==='finished').length,next=FT_TRICKS.find(t=>st(t.id)!=='finished');
  $('#ftCount').textContent=done+' of '+FT_TRICKS.length+' learned';
  $('#ftNextUp').replaceChildren(...(next?[ftEl('span',{},'Next in order: '+next.name+'. '),ftEl('button',{type:'button',class:'small','data-ftnext':next.id,title:'Put the next trick of the order on the cube'},'Show')]
    :[ftEl('span',{},'You learned every trick. Use them in the drills.')]));
  ftListMark();}
function ftListMark(){const id=FT.cur&&seqState.drill===FT.drillName?FT.cur.id:null;for(const r of document.querySelectorAll('#ftList .ft-row'))r.classList.toggle('on',r.dataset.ft===id);}
// The fingering letters of each trick in the list, one trick per turn of the event loop.
function ftTagsFill(){if(FT.tagsDone)return;FT.tagsDone=true;let i=0;const step=()=>{const t=FT_TRICKS[i++];if(!t)return;
  try{const p=FINGERING.plan(t.alg,t.start),fg=FINGERING.fingering(p);t.tag=fg.length?fg.map(f=>(f.regrip?'↺ ':'')+f.letters).join(' '):'';}catch(e){t.tag='';}
  const el=document.querySelector(`#ftList [data-tag="${t.id}"]`);if(el)el.textContent=t.tag;setTimeout(step,20);};setTimeout(step,200);}
function ftAlgGo(){const v=$('#ftAlg').value.trim(),toks=v.replace(/[()\[\]]/g,' ').replace(/[’`]/g,"'").split(/\s+/).filter(Boolean),bad=toks.filter(m=>!HANDS.moveInfo(m));
  if(!toks.length){$('#ftErr').textContent='Type one move or more.';return;}
  if(bad.length){$('#ftErr').textContent='Not a move: '+bad.join(' ')+". Use U, D, R, L, F, B or M, with ' or 2.";return;}
  let ms;try{ms=parseAlg(toks.map(m=>m.replace("2'",'2')).join(' '));}catch(e){$('#ftErr').textContent='Not a move: '+v;return;}
  $('#ftErr').textContent='';ftLoad({name:'Your algorithm',say:''},ms.join(' '));ftListMark();if(animOn()&&!reducedMotion())ftPlay(true);}

// ===== Drills =====
function ftDrill(){return FT_DRILLS.find(d=>d.id===FT.drill)||FT_DRILLS[0];}
function ftVar(){const d=ftDrill();return d.vars[Math.min(FT.variant,d.vars.length-1)];}
function ftRunKey(){return ftDrill().id+':'+ftVar()[0];}
function ftRuns(){const all=store.get('ftDrills',{});return Array.isArray(all[ftRunKey()])?all[ftRunKey()]:[];}
function ftRunsSet(list){const all=store.get('ftDrills',{});if(list.length)all[ftRunKey()]=list.slice(-30);else delete all[ftRunKey()];store.set('ftDrills',all);}
// The drill a trick is practiced in: [drill id, variant].
function ftDrillFor(id){const t=ftTrick(id);if(!t)return null;
  for(const d of FT_DRILLS){if(d.id==='tps'||d.id==='metro')continue;const i=d.vars.findIndex(v=>v[1]===t.alg||(t.alg&&!t.alg.includes(' ')&&v[1].split(' ').every(m=>m===t.alg)));if(i>=0)return [d.id,i];}
  return null;}
function ftFmt(d,v){return d.kind==='time'?v.toFixed(2)+' s':d.kind==='beat'?v+' BPM':d.id==='tps'?(v*4/10).toFixed(1)+' TPS':String(v);}
function ftBetter(d,a,b){return d.kind==='time'?a<b:a>b;}
function ftSetDrill(id,variant){ftCancel();FT.drill=id;FT.variant=variant||0;store.set('ftDrill',[FT.drill,FT.variant]);ftDrillDraw();}
function ftDrillDraw(){const pick=$('#ftDrillPick');if(!pick)return;const d=ftDrill(),v=ftVar(),vs=$('#ftVariant');
  if(!pick.options.length)pick.replaceChildren(...FT_DRILLS.map((x,i)=>ftEl('option',{value:x.id},(i+1)+' · '+x.name)));pick.value=d.id;
  vs.replaceChildren(...d.vars.map((x,i)=>ftEl('option',{value:String(i)},x[0]+(x[1]&&x[1]!==x[0]&&d.kind!=='count'?' ('+x[1]+')':''))));vs.value=String(Math.min(FT.variant,d.vars.length-1));vs.hidden=d.vars.length<2;
  $('#ftBpmRow').hidden=d.kind!=='beat';$('#ftBpm').textContent=String(FT.bpm);$('#ftSound').setAttribute('aria-pressed',String(FT.sound));
  $('#ftDrillSay').textContent=d.say;
  const box=$('#ftDrillMoves');
  if(v[1]&&ftOnTab()){let fg=[];try{fg=FINGERING.fingering(FINGERING.plan(v[1]));}catch(e){}
    box.replaceChildren(...fg.flatMap(f=>[f.regrip?ftEl('span',{class:'ft-tile rg',title:'A regrip comes before this move'},ftEl('b',{},'↺'),ftEl('span',{},'regrip')):null,
      ftEl('span',{class:'ft-tile'+(f.move.includes("'")?' mod':''),title:f.say||f.move},ftEl('b',{},f.move),ftEl('span',{},f.letters))]).filter(Boolean));}
  else box.replaceChildren();
  ftSrcDraw();ftRunDraw();ftResultsDraw();}
function ftSrcDraw(){const n=$('#ftSrcNote');if(!n)return;const src=typeof cubeSrc==='function'?cubeSrc():'mine';
  if(src==='screen')n.replaceChildren('Virtual cube: it shows the hands for a drill, but keys cannot train your fingers. ',
    ftEl('button',{type:'button',class:'small','data-ftsrc':'mine',title:'Change to a regular cube to run drills'},'Use a regular cube'));
  else n.replaceChildren(src==='smart'?'Smart cube: the drill runs on the clock, and you count. The cube does not grade these drills yet. No drill can tell which finger you used.'
    :'Regular cube: follow the clock or the beat, then type your count. No drill can tell which finger you used.');}
function ftRunDraw(){const r=FT.run,d=ftDrill(),box=$('#ftRun');if(!box)return;const s=r.state,virt=typeof cubeSrc==='function'&&cubeSrc()==='screen',show=(id,on)=>{$('#'+id).hidden=!on;};
  box.dataset.state=s;const st=$('#ftStart');st.firstChild.textContent=s==='result'?'Again':'Start drill';st.disabled=virt;
  st.title=virt?'A virtual cube cannot train fingers. Change to a regular cube or a smart cube to run a drill':s==='result'?'Run this drill again (G)':'Show the hands once, count in, and start this drill (G)';
  show('ftStart',s==='idle'||s==='result');show('ftDemo',s==='idle'&&!!ftVar()[1]);show('ftSkip',s==='showing'&&r.then);show('ftStop',s==='running'&&d.kind!=='count');show('ftCancel',s==='showing'||s==='countin'||s==='running');
  show('ftCountRow',s==='result'&&r.value==null&&d.kind==='count');show('ftDiscard',s==='result'&&r.saved!=null);show('ftBeats',d.kind==='beat'&&(s==='countin'||s==='running'));
  for(const x of [$('#ftDrillPick'),$('#ftVariant'),$('#ftNextDrill')])x.disabled=s==='showing'||s==='countin'||s==='running';
  if(s==='idle'){$('#ftClock').textContent='';$('#ftRunSay').textContent='';}}
function ftResultsDraw(){const box=$('#ftResults');if(!box)return;const d=ftDrill(),rs=ftRuns();$('#ftClearRuns').hidden=!rs.length;
  if(!rs.length){box.replaceChildren(ftEl('p',{class:'muted small'},'No results yet for this drill.'));return;}
  const vals=rs.map(r=>r.v),best=vals.reduce((a,b)=>ftBetter(d,b,a)?b:a),last5=vals.slice(-5),mean=last5.reduce((a,b)=>a+b,0)/last5.length;
  box.replaceChildren(ftEl('div',{class:'ft-stats'},ftEl('div',{},ftEl('b',{},ftFmt(d,best)),'Best'),ftEl('div',{},ftEl('b',{},ftFmt(d,d.kind==='time'||d.id==='tps'?+mean.toFixed(2):Math.round(mean))),'Mean of the last '+last5.length),ftEl('div',{},ftEl('b',{},String(rs.length)),'Runs')),
    ftEl('div',{class:'ft-times'},...rs.slice(-10).reverse().map(r=>ftEl('span',{class:r.v===best?'best':'',title:new Date(r.t).toLocaleString()},ftFmt(d,r.v)))));}
function ftClick(strong){if(!FT.sound)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ac=FT.ac||(FT.ac=new AC()),o=ac.createOscillator(),g=ac.createGain();
  o.frequency.value=strong?1320:880;g.gain.setValueAtTime(0.18,ac.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+0.06);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+0.07);}catch(e){}}
function ftBeatDot(n){const dots=[...document.querySelectorAll('#ftBeats i')];dots.forEach((x,i)=>x.classList.toggle('on',i===n%4));}
function ftRunStop(){const r=FT.run;clearTimeout(r.timer);if(r.raf&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(r.raf);r.raf=0;r.timer=0;}
function ftCancel(){const r=FT.run;if(r.state==='idle')return;ftRunStop();if(r.state==='showing')ftPlay(false);r.state='idle';r.value=null;r.saved=null;ftRunDraw();}
// Start drill: the hands once (unless nothing moves), the count, the clock.
function ftStart(){const r=FT.run,v=ftVar();if(typeof cubeSrc==='function'&&cubeSrc()==='screen')return;if(r.state!=='idle'&&r.state!=='result')return;
  ftRunStop();r.value=null;r.saved=null;
  if(v[1]&&ftWanted()&&animOn()&&!reducedMotion())ftDemo(true);else{if(v[1])ftLoad({name:ftDrill().name+', '+v[0],say:''},v[1]);ftCountIn();}}
function ftDemo(then){const r=FT.run,v=ftVar();if(!v[1])return;ftRunStop();r.state='showing';r.then=!!then;$('#ftClock').textContent='';$('#ftRunSay').textContent='Watch the hands first.';ftRunDraw();
  ftLoad({name:ftDrill().name+', '+v[0],say:''},v[1]);
  if(animOn()&&!reducedMotion())ftPlay(true,()=>{if(r.state!=='showing')return;if(r.then)ftCountIn();else{r.state='idle';ftRunDraw();}});
  else if(then)ftCountIn();else{r.state='idle';ftRunDraw();}}
function ftCountIn(){const r=FT.run,d=ftDrill(),beat=d.kind==='beat';ftPlay(false);ftRunStop();r.state='countin';r.bpm=FT.bpm;ftRunDraw();
  const gap=beat?60000/r.bpm:1000,n0=beat?4:3;let n=0;$('#ftRunSay').textContent=beat?'Match the beat.':'Get ready.';
  const tick=()=>{if(r.state!=='countin')return;if(n>=n0){ftRun();return;}$('#ftClock').textContent=String(beat?n+1:n0-n);ftClick(n===0);if(beat)ftBeatDot(n);n++;r.timer=setTimeout(tick,gap);};tick();}
function ftRun(){const r=FT.run,d=ftDrill();r.state='running';r.t0=performance.now();r.beat=-1;r.held=0;r.min=0;ftRunDraw();
  $('#ftRunSay').textContent=d.kind==='count'?'Go. Count each time you finish the moves.':d.kind==='time'?'Go. Press Stop when the cube is solved.':'One turn on each beat. Press Stop when you miss one.';
  ftClick(true);const step=()=>{if(r.state!=='running')return;ftRunTick();if(r.state==='running')r.raf=requestAnimationFrame(step);};step();}
function ftRunTick(now){const r=FT.run,d=ftDrill(),e=(now??performance.now())-r.t0;
  if(d.kind==='count'){const left=d.secs*1000-e;$('#ftClock').textContent=Math.max(0,left/1000).toFixed(2);if(left<=0){ftClick(true);ftResult(null);}}
  else if(d.kind==='time')$('#ftClock').textContent=(e/1000).toFixed(2);
  else{// each minute of the metronome has its own tempo; a full minute held raises it by 5
    const m=Math.floor(e/60000);if(m>r.min){r.held=r.bpm;r.bpm=Math.min(240,r.bpm+5*(m-r.min));r.min=m;$('#ftRunSay').textContent=`A full minute at ${r.held} BPM. Now ${r.bpm} BPM.`;}
    const inMin=e-m*60000,b=Math.floor(inMin/(60000/r.bpm))+m*1000;if(b!==r.beat){r.beat=b;ftClick(b%4===0);ftBeatDot(b);}
    const s=Math.floor(inMin/1000);$('#ftClock').textContent=r.bpm+' BPM · '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}}
// The end of a run. value: the result, or null where you type it (a count drill).
function ftResult(value){const r=FT.run,d=ftDrill();ftRunStop();r.state='result';r.value=value;r.saved=null;
  if(d.kind==='count'){$('#ftClock').textContent='0.00';$('#ftRunSay').textContent=d.id==='tps'?'Time. How many groups of four did you finish?':'Time. How many times did you finish the moves?';$('#ftReps').value='';ftRunDraw();const i=$('#ftReps');if(i&&i.focus)i.focus();return;}
  if(d.kind==='beat'&&!value){$('#ftRunSay').textContent='You stopped before a full minute. Nothing is saved.';ftRunDraw();return;}
  ftKeep(value);}
function ftKeep(value){const r=FT.run,d=ftDrill(),rs=ftRuns(),best=rs.length?rs.map(x=>x.v).reduce((a,b)=>ftBetter(d,b,a)?b:a):null,rec={t:Date.now(),v:value};
  ftRunsSet(rs.concat(rec));r.value=value;r.saved=rec.t;{const i=$('#ftReps');if(i&&i.blur)i.blur();} // the keys work again after a typed count
  $('#ftClock').textContent=ftFmt(d,value);
  $('#ftRunSay').textContent=(d.kind==='time'?value.toFixed(2)+' s for six.':d.kind==='beat'?'You held '+value+' BPM.':d.id==='tps'?(value*4/10).toFixed(1)+' turns per second: '+value+' groups in 10 seconds.':value+' '+d.unit+' in 10 seconds.')
    +(best==null||ftBetter(d,value,best)?' A new best.':'');
  ftRunDraw();ftResultsDraw();}
function ftStopRun(){const r=FT.run,d=ftDrill();if(r.state!=='running'||d.kind==='count')return;const e=performance.now()-r.t0;ftResult(d.kind==='time'?+(e/1000).toFixed(2):r.held);}
function ftSaveCount(){const r=FT.run,i=$('#ftReps'),n=Math.round(+i.value);if(r.state!=='result'||r.value!=null)return;if(i.value===''||!(n>=0)||n>400){$('#ftRunSay').textContent='Type your count as a number, 0 to 400.';return;}ftKeep(n);}
function ftDiscard(){const r=FT.run;if(r.saved==null)return;ftRunsSet(ftRuns().filter(x=>x.t!==r.saved));r.saved=null;r.state='idle';ftRunDraw();ftResultsDraw();}

// ===== Keys =====
// The Fingers tab's keys; true when the key is taken. P plays the hands, V goes to the next view,
// T See-through, G Start drill or Again, M the metronome's sound, Enter and Esc in a drill.
function ftKey(e){if(!ftOnTab())return false;const k=e.key.length===1?e.key.toLowerCase():e.key,s=FT.run.state;
  if(k==='p'){ftPlay(!FT.playing);return true;}
  if(k==='v'&&view.mode==='3d'&&FT.hands){ftNextView();return true;}
  if(k==='t'){ftSetClear(!FT.clear);return true;}
  if(k==='g'){if(s==='idle'||s==='result')ftStart();return true;}
  if(k==='m'){FT.sound=!FT.sound;ftSave();$('#ftSound').setAttribute('aria-pressed',String(FT.sound));return true;}
  if(k==='Enter'&&s==='showing'&&FT.run.then){ftCountIn();return true;}
  if(k==='Enter'&&s==='result'&&FT.run.value==null){ftSaveCount();return true;}
  if(k==='Escape'&&s!=='idle'){ftCancel();return true;}
  if(/^Arrow|^Home$|^End$/.test(k)&&FT.playing)ftPlay(false);
  return false;}
// Space in a drill: stop the clock; in the count, nothing. True when the timer must not take it.
function ftSpace(){if(!ftOnTab())return false;const s=FT.run.state;if(s==='running'){ftStopRun();return true;}return s==='showing'||s==='countin';}

// ===== Wiring =====
// The tab opens on the trick picked last (Home grip at first), a drill of its own: Back to scramble
// shows the hands on the scramble. Another tab gets the scramble back.
function ftEnter(){view.yaw=FT_VIEWS[FT.view].yaw;view.pitch=FT_VIEWS[FT.view].pitch;ftHandsDraw();ftListDraw();ftDrillDraw();ftShow(store.get('ftTrick','home'),false);ftTagsFill();drawMain();}
function ftLeave(){document.body.classList.remove('fthands');ftPlay(false);ftCancel();if(seqState.drill&&seqState.drill===FT.drillName)showScr();viewHome();$('#cube').classList.remove('ftclear');drawMain();}
(()=>{if(!$('#ftTricks'))return;
  ftGlove();const o=store.get('ftHands',{})||{};FT.hands=o.hands!==false;FT.clear=!!o.clear;FT.view=FT_VIEWS[o.view]?o.view:'front';FT.speed=[0.5,1,2].includes(o.speed)?o.speed:1;FT.sound=o.sound!==false;FT.bpm=o.bpm>=40&&o.bpm<=240?o.bpm:60;
  const sd=store.get('ftDrill',null);if(Array.isArray(sd)&&FT_DRILLS.some(d=>d.id===sd[0])){FT.drill=sd[0];FT.variant=+sd[1]||0;}
  $('#ftSpeed').value=String(FT.speed);
  $('#ftHandsBtn').onclick=()=>ftSetHands(!FT.hands);$('#ftClearBtn').onclick=()=>ftSetClear(!FT.clear);
  $('#ftView').onclick=e=>{const b=e.target.closest('button[data-view]');if(b)ftSetView(b.dataset.view);};
  $('#ftPrev').onclick=()=>{ftPlay(false);seqGo(seqState.idx-1);};$('#ftNext').onclick=()=>{ftPlay(false);seqGo(seqState.idx+1);};$('#ftPlay').onclick=()=>ftPlay(!FT.playing);
  $('#ftSpeed').onchange=e=>{FT.speed=+e.target.value||1;ftSave();};
  $('#ftMoves').onclick=e=>{const b=e.target.closest('button[data-i]');if(!b)return;ftPlay(false);const i=+b.dataset.i;seqState.idx=i;seqState.shown=-1;applySequence();seqGo(i+1);};
  $('#ftList').onclick=e=>{const b=e.target.closest('.ft-pick');if(b)ftShow(b.closest('.ft-row').dataset.ft,true);};
  $('#ftNextUp').onclick=e=>{const b=e.target.closest('[data-ftnext]');if(b)ftShow(b.dataset.ftnext,true);};
  $('#ftDrillThis').onclick=()=>{const x=FT.cur&&FT.cur.id&&ftDrillFor(FT.cur.id);if(!x)return;ftSetDrill(x[0],x[1]);ftSheet('drill');const p=$('#ftDrill');if(p.scrollIntoView)p.scrollIntoView({block:'nearest',behavior:'smooth'});};
  $('#ftAlgForm').onsubmit=e=>{e.preventDefault();ftAlgGo();};
  const pick=$('#ftAlgPick');if(typeof ALG_DB!=='undefined'){const grp=(label,list,nm)=>ftEl('optgroup',{label},...list.map(a=>ftEl('option',{value:a.alg},nm(a))));
    pick.append(grp('Two-look OLL',[...ALG_DB.eo,...ALG_DB.co],a=>a.name),grp('Two-look PLL',[...ALG_DB.cp,...ALG_DB.ep],a=>a.name),grp('Full PLL',PLL_FULL,a=>a.name+' perm'));}
  pick.onchange=()=>{if(!pick.value)return;$('#ftAlg').value=pick.value;pick.value='';ftAlgGo();};
  $('#ftDrillPick').onchange=e=>ftSetDrill(e.target.value,0);$('#ftVariant').onchange=e=>ftSetDrill(FT.drill,+e.target.value);
  $('#ftNextDrill').onclick=()=>{const i=FT_DRILLS.findIndex(d=>d.id===FT.drill);ftSetDrill(FT_DRILLS[(i+1)%FT_DRILLS.length].id,0);};
  const bpm=d=>{FT.bpm=Math.max(40,Math.min(240,FT.bpm+d));ftSave();$('#ftBpm').textContent=String(FT.bpm);};$('#ftBpmDown').onclick=()=>bpm(-5);$('#ftBpmUp').onclick=()=>bpm(5);
  $('#ftSound').onclick=()=>{FT.sound=!FT.sound;ftSave();$('#ftSound').setAttribute('aria-pressed',String(FT.sound));};
  $('#ftStart').onclick=ftStart;$('#ftDemo').onclick=()=>ftDemo(false);$('#ftSkip').onclick=ftCountIn;$('#ftStop').onclick=ftStopRun;$('#ftCancel').onclick=ftCancel;$('#ftSave').onclick=ftSaveCount;$('#ftDiscard').onclick=ftDiscard;
  $('#ftReps').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ftSaveCount();}});
  $('#ftClearRuns').onclick=()=>askConfirm('Clear the results of this drill?','This deletes the saved results of '+ftDrill().name+', '+ftVar()[0]+'. The other drills keep theirs.','Clear',()=>{ftRunsSet([]);ftResultsDraw();});
  $('#ftSrcNote').onclick=e=>{const b=e.target.closest('[data-ftsrc]');if(b&&typeof setCubeSrc==='function')setCubeSrc(b.dataset.ftsrc);};
  $('#ftPhoneSeg').onclick=e=>{const b=e.target.closest('button[data-ftsheet]');if(b)ftSheet(b.dataset.ftsheet);};
  document.addEventListener('cw:step',e=>{FT.idx=e.detail.idx;ftStepDraw();});
  document.addEventListener('cw:sequence',()=>{FT.key='';if(ftOnTab()){ftNowDraw();ftListMark();}});
  document.addEventListener('cw:status',()=>{if(ftOnTab()){ftListDraw();ftNowDraw();}});
  document.addEventListener('cw:cubesrc',()=>{if(ftOnTab()){ftCancel();ftSrcDraw();ftRunDraw();}});
  let was=ftOnTab();const tab=()=>{const on=ftOnTab();if(on)ftEnter();else if(was)ftLeave();was=on;};
  document.addEventListener('cw:tab',tab);document.addEventListener('cw:method',tab);
  ftSheet('tricks');ftHandsDraw();if(was)setTimeout(ftEnter,0);
})();
// On a phone the section shows one of its two panels.
function ftSheet(id){const sec=$('#tab-fingers');if(!sec)return;sec.dataset.ftsheet=id;for(const b of document.querySelectorAll('#ftPhoneSeg button'))b.setAttribute('aria-pressed',String(b.dataset.ftsheet===id));}
