// Fingering (docs/finger-tricks.md): which hand and finger turns each move of an algorithm, where
// the hands regrip, and the two hands at any moment of it. Pure, no DOM; draws nothing (js/hands.js
// does). One name, FINGERING, for the page. Loads after js/hands.js.
//   plan(alg, start)   the program: steps (a move by a trick, or a regrip), the start grip, the regrips.
//                      alg: text, or a list of moves kept one step each (a move the hands do not know
//                      is a step with no trick). start: a grip to start from, else the best is found
//   frameAt(prog, t)   the scene at time t: both hands as shapes, the layer part way through its turn
//   timeOf(prog, i, u) the time of move i at the share u of it (a regrip before the move is its start)
//   letters(step)      the fingering as letters: W the wrist, I M R P T the digits; small, the left hand
const FINGERING=(function(){
'use strict';
const H=HANDS,{V,matAxis,mv,mm,I3,MIR,mirM,axisAngle,moveInfo,FINGERS,solveDigit,frameMul,contactPt,tipOff,buildHand}=H;
const ease=x=>x<=0?0:x>=1?1:x<0.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
const easeOut=x=>x<=0?0:x>=1?1:1-Math.pow(1-x,3);
const seg=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
const sideM=(side,p)=>side==='L'?MIR(p):p;
const other=side=>side==='R'?'L':'R';

// ===== Tricks =====
// A trick says which digit turns a move, and where the digit meets the cube at the start. Written
// for the right hand; the left hand does the mirror move with the mirror trick (U' for U, L' for R).
// 'wrist': the whole hand turns with the layer it holds. 'flick' and 'push': one digit drives the
// layer part of the way (follow) and lets go. 'double': two digits, one quarter each. at: a point of
// the cube and the pad's normal there, often on an edge. cost: how much less a cuber likes it.
const EDGE=(p,n)=>({p,n:V.norm(n)});
const RIGHT={
  R:  [{kind:'wrist',say:'Right wrist turns the right layer up.'}],
  "R'":[{kind:'wrist',say:'Right wrist turns the right layer down.'}],
  R2: [{kind:'wrist',say:'Right wrist, a half turn.'}],
  // U: the index, from behind the top layer, flicks its back right corner toward you. With the thumb
  // on the bottom the index lies on the top's front: it pushes the front right corner to the left.
  U:  [{kind:'flick',digit:'index',at:EDGE([0.85,1.5,-1.5],[0,0.55,-1]),follow:0.55,say:'Right index flicks the back right corner of the top layer toward you.'},
       {kind:'push',digit:'index',at:EDGE([1.5,1.5,1.0],[1,0.6,0.25]),follow:0.5,cost:0.3,say:'Right index pushes the front right corner of the top layer to the left.'}],
  // U' with the right hand, kept in home grip: the index pushes the back right corner to the left.
  // Its mirror is the left index's push for U, after an R: no regrip.
  "U'":[{kind:'push',digit:'index',at:EDGE([1.5,1.2,-1.0],[1,0.15,-0.5]),follow:0.45,cost:0.15,say:'Right index pushes the back right corner of the top layer to the left.'}],
  U2: [{kind:'double',digits:['index','middle'],at:EDGE([0.85,1.5,-1.5],[0,0.55,-1]),at2:EDGE([0.8,1.2,-1.5],[0,0.2,-1]),follow:0.5,follow2:0.28,say:'Double flick: right index, then right middle finger.'}],
  "D'":[{kind:'flick',digit:'ring',at:EDGE([0.8,-1.2,-1.5],[0,-0.2,-1]),follow:0.35,say:'Right ring finger flicks the back right of the bottom layer toward you.'}],
  D2: [{kind:'double',digits:['ring','pinky'],at:EDGE([0.8,-1.2,-1.5],[0,-0.2,-1]),at2:EDGE([1.0,-1.5,-1.2],[0.2,-1,-0.5]),follow:0.4,follow2:0.25,say:'Right ring finger, then the right pinky.'}],
  // F: with the thumb on the bottom the index lies on the top's front; it pushes down.
  F:  [{kind:'push',digit:'index',at:EDGE([1.05,1.5,1.5],[0,1,0.6]),follow:0.5,say:'Right index pushes the top right of the front layer down.'}],
  F2: [{kind:'double',digits:['index','middle'],at:EDGE([1.05,1.5,1.5],[0,1,0.6]),at2:EDGE([1.5,1.0,1.3],[1,0.5,0.4]),follow:0.5,follow2:0.28,say:'Right index pushes the top right of the front layer down, then the right middle finger pushes it on.'}],
  "F'":[{kind:'push',digit:'thumb',at:EDGE([1.05,-1.0,1.5],[0,-0.2,1]),follow:0.5,cost:0.2,say:'Right thumb pushes the bottom right of the front layer up.'}],
  // B: the index, on the right side of the back layer's top corner, pushes it over to the left. B' with the
  // right hand: the ring finger does the same at the bottom corner. The left hand's mirror: its index for B'.
  B:  [{kind:'push',digit:'index',at:EDGE([1.5,1.0,-1.3],[1,0.3,-0.2]),follow:0.45,say:'Right index pushes the top right of the back layer to the left.'}],
  "B'":[{kind:'push',digit:'ring',at:EDGE([1.5,-1.0,-1.3],[1,-0.3,-0.2]),follow:0.4,cost:0.3,say:'Right ring finger pushes the bottom right of the back layer to the left.'}],
  B2: [{kind:'double',digits:['index','middle'],at:EDGE([1.5,1.0,-1.3],[1,0.3,-0.2]),at2:EDGE([1.5,0.5,-1.3],[1,0.1,-0.2]),follow:0.45,follow2:0.28,say:'Right index pushes the top right of the back layer to the left, then the right middle finger pushes it on.'}],
  // M': the ring finger pulls the bottom of the middle slice toward you. M2: the ring, then the middle finger.
  "M'":[{kind:'flick',digit:'ring',at:EDGE([0.5,-1.15,-1.5],[0,-0.35,-1]),follow:0.25,say:'Right ring finger pushes the back of the middle slice down.'}],
  M2: [{kind:'double',digits:['ring','middle'],at:EDGE([0.5,-1.15,-1.5],[0,-0.35,-1]),at2:EDGE([0.5,-0.3,-1.5],[0,0,-1]),follow:0.4,follow2:0.3,say:'Right ring finger, then the right middle finger, on the middle slice.'}],
  M:  [{kind:'push',digit:'index',at:EDGE([0.4,1.5,-1.3],[0,1,-0.5]),follow:0.4,cost:0.2,say:'Right index pushes the top of the middle slice toward you.'}],
};
// The mirror of a move: the other hand's move. R is L', U is U'. M and x stay as they are.
const MIRF={R:'L',L:'R',r:'l',l:'r'};
function mirrorMove(m){const f=MIRF[m[0]]||m[0],rest=m.slice(1);if(rest.includes('2')||/[Mx]/.test(f))return f+rest.replace("'",'');return f+(rest.includes("'")?rest.replace("'",''):rest+"'");}
const swapSides=s=>s.replace(/\b(R|r)ight\b|\b(L|l)eft\b/g,(w,R,r,L)=>R!==undefined?(R==='R'?'Left':'left'):(L==='L'?'Right':'right'));
// Every trick that can turn a move: the right hand's, and the left hand's from the mirror move. A
// wide move takes its face's tricks.
function tricksFor(m){const mi=moveInfo(m);if(!mi)return [];
  if(mi.face==='x')return [{hand:'B',kind:'both',say:'Both wrists tip the whole cube.'}];
  const key=mi.face+(mi.quarters===2?'2':mi.prime?"'":''),out=[];
  for(const t of RIGHT[key]||[])out.push({...t,hand:'R',say:mi.wide?t.say.replace(/\.$/,', two layers.'):t.say});
  for(const t of RIGHT[mirrorMove(key)]||[])out.push({...t,hand:'L',say:swapSides(mi.wide?t.say.replace(/\.$/,', two layers.'):t.say)});
  return out;}

// ===== The program =====
const parse=s=>String(s).replace(/[()\[\]]/g,' ').replace(/[’`]/g,"'").trim().split(/\s+/).filter(Boolean);
const algMoves=s=>Array.isArray(s)?s.map(m=>String(m).replace(/2'/,'2')):parse(s).filter(m=>moveInfo(m)).map(m=>m.replace(/2'/,'2'));
const WRIST_AX={R:[1,0,0],L:[-1,0,0]};
const followOf=(tr,i)=>i&&tr.follow2?tr.follow2:tr.follow||0.55;
const W_LIMIT=mi=>mi.quarters===2?2:1;
const quarters=rad=>Math.round(rad/(Math.PI/2));
// A fingertip's rest target in the world for a hand turned by Q (world).
const restWorld=(rig,side,name,Q)=>mv(Q,sideM(side,rig.home[name]));
// The frame of a hand turned by Q (world), in the right hand's space, and what its thumb presses.
const frameOf=(rig,side,Q)=>frameMul(side==='L'?mirM(Q):Q,rig.FH);
const pressOf=(side,Q,n)=>({thumb:mv(side==='L'?mirM(Q):Q,n||rig0().press.thumb)});
const rig0=()=>H.rig();
// How hard a trick is from a hand turned by Q: the digits' reach error at the start of the drive and
// where they let go, plus the trick's own cost. 0 is easy; past 1 the hand cannot do it.
function reachCost(rig,tr,Q,mi){if(tr.kind==='wrist'||tr.kind==='both')return tr.cost||0;const side=tr.hand,F=frameOf(rig,side,Q);
  const digits=tr.kind==='double'?tr.digits:[tr.digit],q=tr.kind==='double'?mi.rad/2:mi.rad;let c=tr.cost||0;
  digits.forEach((name,i)=>{const ct=contactPt(i&&tr.at2?tr.at2:tr.at),s=sideM(side,V.add(ct.p,V.mul(ct.n,tipOff(name)))),pr=name==='thumb'?V.mul(ct.n,-1):null;
    const e=mv(matAxis(mi.ax,q*followOf(tr,i)),s);c+=solveDigit(name,F,sideM(side,s),pr).err+solveDigit(name,F,sideM(side,e),pr).err;});
  return c;}
// A hand turned from home can roll part of the way back for a finger trick, the thumb kept where it
// is: after R the thumb is on top, and the index still gets behind the top layer. The roll with the
// least cost: {c, lean} (lean in radians about the hand's own axis).
function leanFor(rig,tr,h,mi){if(tr.kind==='wrist'||tr.kind==='both')return {c:tr.cost||0,lean:0};let best=null;const side=tr.hand,sg=Math.sign(h.w);
  for(const th of sg?[0,0.3,0.6,0.9,1.2]:[0]){const Q=mm(matAxis(WRIST_AX[side],-sg*th),h.Q);let c=reachCost(rig,tr,Q,mi)+th*0.12;
    if(th){const F=frameOf(rig,side,Q);c+=solveDigit('thumb',F,sideM(side,restWorld(rig,side,'thumb',h.Q)),pressOf(side,h.Q).thumb).err;}
    if(!best||c<best.c)best={c,lean:-sg*th};}
  return best;}
// The steps of an algorithm from a start grip. start: each hand's grip as quarters from home about
// its own face (for the right hand +1 is the home grip turned by R': the thumb on the bottom).
function compile(rig,alg,start={R:0,L:0}){const moves=algMoves(alg),steps=[];let t=0;
  const hands={R:{Q:matAxis(WRIST_AX.R,start.R*Math.PI/2),w:start.R},L:{Q:matAxis(WRIST_AX.L,start.L*Math.PI/2),w:start.L}};
  const snap=()=>({Q:{R:hands.R.Q,L:hands.L.Q},w:{R:hands.R.w,L:hands.L.w}});
  const regrip=side=>{steps.push({kind:'regrip',hand:side,t0:t,dur:0.8,...snap(),say:`Regrip: the ${side==='R'?'right':'left'} hand goes back to home grip.`});t+=0.8;hands[side].Q=I3;hands[side].w=0;};
  // the quarters a wrist turn adds to a hand: the left hand counts about its own face
  const dw=(side,mi)=>quarters(mi.rad)*(V.dot(mi.ax,WRIST_AX[side])>0?1:-1);
  const wristOver=(side,mi,w)=>Math.abs(w+dw(side,mi))>W_LIMIT(mi);
  const costNow=(tr,mi)=>tr.kind==='wrist'?(wristOver(tr.hand,mi,hands[tr.hand].w)?Infinity:0):leanFor(rig,tr,hands[tr.hand],mi).c;
  moves.forEach((m,index)=>{const mi=moveInfo(m),alts=tricksFor(m);let tr=null;const lead=t;
    if(!mi){steps.push({kind:'move',index,move:m,mi:null,trick:null,lean:0,lead,t0:t,dur:1,...snap()});t+=1;return;}
    if(alts.length&&alts[0].kind==='both'){tr=alts[0];for(const side of ['R','L'])if(wristOver(side,mi,hands[side].w))regrip(side);}
    else if(alts.length){let best=null;for(const a of alts){const c=costNow(a,mi);if(!best||c<best.c)best={a,c};}
      // nothing in reach from this grip: the hand of the easiest trick goes home first
      if(best.c>0.7){let home=null;for(const a of alts){const c=a.kind==='wrist'?(wristOver(a.hand,mi,0)?Infinity:0):reachCost(rig,a,I3,mi);if(!home||c<home.c)home={a,c};}
        if(home&&home.c+0.6<best.c){regrip(home.a.hand);best=home;}}
      tr=best.a;}
    const dur=!tr?1:tr.kind==='double'?1.35:tr.kind==='wrist'||tr.kind==='both'?(mi.quarters===2?1.15:0.9):1;
    steps.push({kind:'move',index,move:m,mi,trick:tr,lean:tr&&tr.hand!=='B'?leanFor(rig,tr,hands[tr.hand],mi).lean:0,lead,t0:t,dur,...snap()});t+=dur;
    if(tr&&(tr.kind==='wrist'||tr.kind==='both'))for(const side of tr.hand==='B'?['R','L']:[tr.hand]){const h=hands[side];h.Q=mm(matAxis(mi.ax,mi.rad),h.Q);h.w+=dw(side,mi);}});
  steps.push({kind:'end',t0:t,dur:0.6,...snap()});
  return {steps,total:t+0.6,moves,start,regrips:steps.filter(s=>s.kind==='regrip').length};}
// Fingering, in a small way: try each hand's start grip (home, or a quarter either way) and keep
// the one with the fewest regrips and the digits that reach their contacts best.
function chooseStart(rig,alg){let best=null;
  for(const r of [0,1,-1])for(const l of [0,1,-1]){const prog=compile(rig,alg,{R:r,L:l});let cost=prog.regrips*3+(Math.abs(r)+Math.abs(l))*0.6;
    for(const st of prog.steps)if(st.kind==='move'&&st.trick&&st.trick.digit||st.trick&&st.trick.digits)for(const f of [0.3,0.45,0.6]){
      const fr=frameAt(prog,st.t0+st.dur*f,rig);for(const h of fr.hands)for(const n of FINGERS)cost+=Math.max(0,h.err[n]-0.3);}
    if(!best||cost<best.cost)best={prog,cost};}
  return best.prog;}
const PLANS=new Map();
// The program of an algorithm, with the start grip chosen. Kept: an algorithm is planned once.
function plan(alg,start){const ms=algMoves(alg),key=ms.join(' ')+(start?'|'+start.R+','+start.L:'');let p=PLANS.get(key);
  if(!p){p=start?compile(rig0(),ms,start):chooseStart(rig0(),ms);if(PLANS.size>200)PLANS.clear();PLANS.set(key,p);}return p;}

// ===== The scene =====
// At time t (in move units): turn ({mi, rad}, the layer part way), hands (shapes, js/hands.js),
// arrows (where a digit drives), say (the trick in words) and step.
function frameAt(prog,t,rig){rig=rig||rig0();const st=prog.steps.find(s=>t>=s.t0&&t<s.t0+s.dur)||prog.steps[prog.steps.length-1];
  const u=Math.min(1,Math.max(0,(t-st.t0)/st.dur)),Q={R:st.Q.R,L:st.Q.L},QL={},tg={R:{},L:{}},active={R:null,L:null},pressN={R:null,L:null},arrows=[];let turn=null,say='';
  for(const side of ['R','L'])for(const n of FINGERS)tg[side][n]=restWorld(rig,side,n,Q[side]);
  if(st.kind==='regrip'){const e=ease(u),side=st.hand;// the hand eases from its turn back to home, off the cube
    const ax=axisAngle(st.Q[side]);Q[side]=ax.ang>1e-6?matAxis(ax.n,ax.ang*(1-e)):I3;
    for(const n of FINGERS){const r=restWorld(rig,side,n,Q[side]);tg[side][n]=V.add(r,V.mul(V.norm(r),0.7*Math.sin(Math.PI*e)));}
    say=st.say;active[side]='all';}
  if(st.kind==='move'&&st.mi){const tr=st.trick,mi=st.mi;say=tr?tr.say:'';
    const onLayer=p=>{const d=V.dot(p,mi.ax);return mi.layers.includes(d>0.5?1:d<-0.5?-1:0);};
    let rad=0;const turning=[];
    if(!tr)rad=mi.rad*ease(seg(u,0.15,0.85));
    else if(tr.kind==='wrist'||tr.kind==='both'){const e=ease(seg(u,0.08,0.92));rad=mi.rad*e;const R=matAxis(mi.ax,rad);
      for(const side of tr.hand==='B'?['R','L']:[tr.hand]){turning.push(side);Q[side]=mm(R,st.Q[side]);for(const n of FINGERS)tg[side][n]=restWorld(rig,side,n,Q[side]);active[side]='all';}
      // the other hand braces: its thumb moves over the front's center while the layer turns. Not in a wide turn (1.92.2): the
      // middle layer turns too, so the thumb stays on its own column
      if(tr.kind==='wrist'&&!mi.wide){const o=other(tr.hand),k=ease(seg(u,0,0.22))*(1-ease(seg(u,0.8,1)));
        if(k>0&&st.w[o]===0)tg[o].thumb=V.lerp(tg[o].thumb,mv(Q[o],sideM(o,rig.brace.thumb)),k);}}
    else{const side=tr.hand,digits=tr.kind==='double'?tr.digits:[tr.digit];
      if(st.lean)QL[side]=mm(matAxis(WRIST_AX[side],st.lean*ease(seg(u,0.02,0.28))*(1-ease(seg(u,0.84,1)))),Q[side]);
      if(QL[side])for(const n of FINGERS)if(n!=='thumb')tg[side][n]=restWorld(rig,side,n,QL[side]);// the fingers go with the hand; the thumb stays
      const quarter=tr.kind==='double'?mi.rad/2:mi.rad,win=tr.kind==='double'?[[0.28,0.55],[0.55,0.82]]:[[0.36,0.76]];
      win.forEach(w=>{rad+=quarter*easeOut(seg(u,w[0],w[1]));});
      digits.forEach((name,i)=>{const [a,b]=win[i],c=contactPt(i&&tr.at2?tr.at2:tr.at),follow=followOf(tr,i),start=sideM(side,V.add(c.p,V.mul(c.n,tipOff(name)))),nW=sideM(side,c.n);
        const lifted=V.add(start,V.mul(nW,0.55)),rest=tg[side][name];
        // The digit reaches round and comes in, drives the layer part of the way, lets go (the layer
        // runs on by itself, as a flick does), lifts off and goes home.
        const ur=a+(b-a)*(1-Math.pow(1-follow,1/3)),prepA=Math.max(0,a-0.3),back=Math.min(1,ur+0.1);let p;
        if(u<prepA)p=rest;
        else if(u<a-0.06)p=V.lerp(rest,lifted,ease(seg(u,prepA,a-0.06)));
        else if(u<a)p=V.lerp(lifted,start,ease(seg(u,a-0.06,a)));
        else if(u<ur){const R=matAxis(mi.ax,quarter*easeOut(seg(u,a,b)));p=mv(R,start);
          arrows.push({p:V.add(p,V.mul(mv(R,nW),0.1)),dir:V.mul(V.norm(V.cross(mi.ax,mv(R,start))),Math.sign(mi.rad))});}
        else{const R=matAxis(mi.ax,quarter*follow),end=mv(R,start),off=V.add(end,V.mul(mv(R,nW),0.5));
          p=u<back?V.lerp(end,off,ease(seg(u,ur,back))):V.lerp(off,rest,ease(seg(u,back,1)));}
        tg[side][name]=p;if(name==='thumb'&&u>=prepA&&u<back)pressN[side]=V.mul(nW,-1);
        if(u>=prepA&&u<back)active[side]=active[side]?active[side]+','+name:name;});}
    // every other fingertip resting on the turning layer lifts clear while it turns
    for(const side of ['R','L']){if(turning.includes(side))continue;for(const n of FINGERS){
      if(tr&&tr.hand===side&&(tr.digit===n||(tr.digits||[]).includes(n)))continue;
      const r=tg[side][n];if(!onLayer(r))continue;const k=Math.sin(Math.PI*seg(u,0.1,0.95));
      tg[side][n]=V.add(r,V.mul(V.norm(r),0.45*k));}}
    turn={mi,rad};}
  const hands=['R','L'].map(side=>{const Q1=QL[side]||Q[side],F=frameOf(rig,side,Q1),T={};
    for(const n of FINGERS)T[n]=sideM(side,tg[side][n]);
    const press=pressN[side]?{thumb:sideM(side,pressN[side])}:pressOf(side,Q[side]);
    return buildHand(side,F,T,active[side],rig.elbow,press);});
  return {turn,hands,arrows,say,step:st};}
// The time of move i at the share u (0 to 1) of it. A regrip before the move belongs to it: at 0
// the hands are as the move before left them.
function timeOf(prog,i,u){const st=prog.steps.find(s=>s.kind==='move'&&s.index===i);if(!st)return prog.total-0.6;
  const a=st.lead,b=st.t0+st.dur;return a+(b-a)*Math.max(0,Math.min(0.9999,u));}
const ABBR={thumb:'T',index:'I',middle:'M',ring:'R',pinky:'P'};
// The fingering of a step in letters: W the wrist, I M R P T the digits; small letters, the left hand.
function letters(st){if(st.kind==='regrip')return 'regrip';const tr=st.trick;if(!tr)return '·';if(tr.kind==='both')return 'Ww';
  const f=tr.kind==='wrist'?'W':(tr.kind==='double'?tr.digits:[tr.digit]).map(d=>ABBR[d]).join('');return tr.hand==='L'?f.toLowerCase():f;}
// A grip's name: where the thumb is, from the hand's turn from home in quarters.
function gripName(side,w){return w===0?'thumb on the front':(side==='R'?w>0:w<0)?'thumb on the bottom':'thumb on top';}
// The moves of a program with their fingering: [{move, letters, say, regrip (a regrip comes first)}].
function fingering(prog){const out=[];let rg=false;for(const st of prog.steps){if(st.kind==='regrip')rg=true;else if(st.kind==='move'){out.push({move:st.move,letters:letters(st),say:st.trick?st.trick.say:'',regrip:rg,hand:st.trick?st.trick.hand:''});rg=false;}}return out;}

return {tricksFor,mirrorMove,algMoves,compile,chooseStart,plan,frameAt,timeOf,letters,gripName,fingering,reachCost};
})();
if(typeof module!=='undefined')module.exports=FINGERING;
