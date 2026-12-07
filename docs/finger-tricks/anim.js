// The timeline: an algorithm becomes steps, each a move done by a trick (or a regrip). A frame at
// any time is the cube, the turn in progress, and both hands with their fingertips' targets.
'use strict';
const ease=x=>x<=0?0:x>=1?1:x<0.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
const easeOut=x=>x<=0?0:x>=1?1:1-Math.pow(1-x,3);
const seg=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
function makeRig(){const targets={};for(const n of FINGERS)targets[n]=contactTarget(n,HOME[n]);
  const fit=fitGrip({w:[4.2,-2.6,2.0],a:[-0.15,0.45,-0.88],n:[-1,0.1,0.2]},targets);
  // The elbow stays put (in the right hand's space): the forearm points from the wrist to it as the
  // wrist moves, so a wrist turn reads as the forearm rolling, not the arm swinging.
  const elbow=V.add(fit.F.w,V.add(V.mul(fit.F.a,-12),[0,-3,0]));
  return {FH:fit.F,home:targets,cost:fit.cost,elbow};}
const sideM=(side,p)=>side==='L'?MIR(p):p;
// A fingertip's rest target in the world for a hand turned by Q (world).
function restWorld(rig,side,name,Q){return mv(Q,sideM(side,rig.home[name]));}
// Moves only: a face, a slice or a rotation, then ' or 2 (2' reads as 2). Anything else is not a move.
const MOVE_RE=/^[URFDLBMESxyz](2'?|')?$/;
function parseAlg(s){return String(s).replace(/[()]/g,' ').trim().split(/\s+/).filter(Boolean).map(m=>m.replace(/[’`]/g,"'"));}
const algMoves=s=>parseAlg(s).filter(m=>MOVE_RE.test(m)).map(m=>m.replace(/2'/,'2'));
// Steps with their cube and hand states at the start. A wrist turn past a half turn regrips first.
// start: each hand's grip as quarters from home about its own face (R: +1 is the thumb-down grip,
// the home grip turned by R'). The sexy move starts there: {tF, TD} in the wiki's notation.
const WRIST_AX={R:[1,0,0],L:[-1,0,0]};
// How hard a trick is from a hand turned by Q: the digits' reach error at the start of the drive
// and where they let go, plus the trick's own cost. 0 is easy; past 1 the hand cannot do it.
function reachCost(rig,tr,Q,mi){if(tr.kind==='wrist')return tr.cost||0;const side=tr.hand,F=frameMul(side==='L'?mirM(Q):Q,rig.FH);
  const digits=tr.kind==='double'?tr.digits:[tr.digit],q=tr.kind==='double'?mi.rad/2:mi.rad;let c=tr.cost||0;
  digits.forEach((name,i)=>{const ct=contactPt(i&&tr.at2?tr.at2:tr.at),s=sideM(side,V.add(ct.p,V.mul(ct.n,tipOff(name))));
    const e=mv(matAxis(mi.ax,q*followOf(tr,i)),s);c+=solveDigit(name,F,sideM(side,s)).err+solveDigit(name,F,sideM(side,e)).err;});
  return c;}
// A hand turned from home can roll part of the way back for a finger trick, the thumb kept where it
// is: after R the thumb is on top, and the index still gets behind the top layer (the footage shows
// it). The roll with the least cost: {c, lean} (lean in radians about the hand's own axis).
function leanFor(rig,tr,h,mi){if(tr.kind==='wrist')return {c:tr.cost||0,lean:0};let best=null;const side=tr.hand,sg=Math.sign(h.w);
  for(const th of sg?[0,0.3,0.6,0.9,1.2]:[0]){const Q=mm(matAxis(WRIST_AX[side],-sg*th),h.Q);let c=reachCost(rig,tr,Q,mi)+th*0.12;
    if(th){const F=frameMul(side==='L'?mirM(Q):Q,rig.FH);c+=solveDigit('thumb',F,sideM(side,restWorld(rig,side,'thumb',h.Q))).err;}
    if(!best||c<best.c)best={c,lean:-sg*th};}
  return best;}
// How far round a digit rides the layer before it lets go (a share of its quarter turn).
const followOf=(tr,i)=>i&&tr.follow2?tr.follow2:tr.follow||0.55;
const W_LIMIT=mi=>mi.quarters===2?2:1;
function compile(rig,alg,start={R:0,L:0}){const moves=algMoves(alg),cube=newCube(),steps=[];let t=0;
  const hands={R:{Q:matAxis(WRIST_AX.R,start.R*Math.PI/2),w:start.R},L:{Q:matAxis(WRIST_AX.L,start.L*Math.PI/2),w:start.L}};
  const snap=()=>({cube:cube.map(c=>({p:c.p.slice(),st:c.st.map(s=>({n:s.n.slice(),c:s.c}))})),Q:{R:hands.R.Q,L:hands.L.Q}});
  const regrip=side=>{steps.push({kind:'regrip',hand:side,t0:t,dur:0.8,...snap(),say:`Regrip: the ${side==='R'?'right':'left'} hand goes back to home grip.`});t+=0.8;hands[side].Q=I3;hands[side].w=0;};
  // the cost of each trick as the hands are now; a wrist turn past its limit needs a regrip first
  const costNow=(tr,mi)=>{const h=hands[tr.hand];if(tr.kind==='wrist')return Math.abs(h.w+Math.round(mi.rad/(Math.PI/2)))>W_LIMIT(mi)?Infinity:0;return leanFor(rig,tr,h,mi).c;};
  for(const m of moves){const mi=moveInfo(m);if(!mi)continue;const alts=tricksFor(m);let tr=null;
    if(alts.length){let best=null;for(const a of alts){const c=costNow(a,mi);if(!best||c<best.c)best={a,c};}
      // nothing reachable from this grip: the hand of the easiest trick goes home first
      if(best.c>0.9){let home=null;for(const a of alts){const c=a.kind==='wrist'?(Math.abs(Math.round(mi.rad/(Math.PI/2)))>W_LIMIT(mi)?Infinity:0):reachCost(rig,a,I3,mi);
          if(!home||c<home.c)home={a,c};}
        if(home&&home.c+0.6<best.c){regrip(home.a.hand);best=home;}}
      tr=best.a;}
    const dur=!tr?1:tr.kind==='double'?1.35:tr.kind==='wrist'?(mi.quarters===2?1.15:0.9):1;
    steps.push({kind:'move',move:m,mi,trick:tr,lean:tr?leanFor(rig,tr,hands[tr.hand],mi).lean:0,t0:t,dur,...snap()});t+=dur;
    if(tr&&tr.kind==='wrist'){const h=hands[tr.hand];h.Q=mm(matAxis(mi.ax,mi.rad),h.Q);h.w+=Math.round(mi.rad/(Math.PI/2));}
    applyMove(cube,m);}
  steps.push({kind:'end',t0:t,dur:0.6,...snap()});
  return {steps,total:t+0.6,moves,start,regrips:steps.filter(s=>s.kind==='regrip').length};}
// Fingering, in a small way: try each hand's start grip (home, or a quarter either way) and keep
// the one with the fewest regrips and the digits that reach their contacts best.
function chooseStart(rig,alg){let best=null;
  for(const r of [0,1,-1])for(const l of [0,1,-1]){const prog=compile(rig,alg,{R:r,L:l});let cost=prog.regrips*3+(Math.abs(r)+Math.abs(l))*0.6;
    for(const st of prog.steps)if(st.kind==='move'&&st.trick&&st.trick.kind!=='wrist')for(const f of [0.3,0.45,0.6]){
      const fr=frameAt(rig,prog,st.t0+st.dur*f);for(const h of fr.hands)for(const n of FINGERS)cost+=Math.max(0,h.digits[n].err-0.3);}
    if(!best||cost<best.cost)best={prog,cost};}
  return best.prog;}
// The scene at time t (in move units).
function frameAt(rig,prog,t){const st=prog.steps.find(s=>t>=s.t0&&t<s.t0+s.dur)||prog.steps[prog.steps.length-1];
  const u=Math.min(1,(t-st.t0)/st.dur),Q={R:st.Q.R,L:st.Q.L},QL={},tg={R:{},L:{}},active={R:null,L:null},arrows=[];let turn=null,say='',lift=null;
  for(const side of ['R','L'])for(const n of FINGERS)tg[side][n]=restWorld(rig,side,n,Q[side]);
  if(st.kind==='regrip'){const e=ease(u),side=st.hand;// the hand eases from its turn back to home, off the cube
    const q=st.Q[side];const ax=axisAngle(q);Q[side]=ax.ang>1e-6?matAxis(ax.n,ax.ang*(1-e)):I3;
    for(const n of FINGERS){const r=restWorld(rig,side,n,Q[side]);tg[side][n]=V.add(r,V.mul(V.norm(r),0.7*Math.sin(Math.PI*e)));}
    say=st.say;active[side]='all';}
  if(st.kind==='move'){const tr=st.trick,mi=st.mi;say=tr?`${st.move}: ${tr.say}`:`${st.move}: no finger trick in this prototype.`;
    const onLayer=p=>{const d=V.dot(p,mi.ax);return mi.layers.includes(d>0.5?1:d<-0.5?-1:0);};// a contact on the turning layer
    let rad=0;
    if(!tr){rad=mi.rad*ease(seg(u,0.15,0.85));}
    else if(tr.kind==='wrist'){const e=ease(seg(u,0.08,0.92));rad=mi.rad*e;const R=matAxis(mi.ax,rad);Q[tr.hand]=mm(R,st.Q[tr.hand]);
      for(const n of FINGERS)tg[tr.hand][n]=restWorld(rig,tr.hand,n,Q[tr.hand]);active[tr.hand]='all';}
    else{const side=tr.hand,digits=tr.kind==='double'?tr.digits:[tr.digit];
      if(st.lean)QL[side]=mm(matAxis(WRIST_AX[side],st.lean*ease(seg(u,0.02,0.28))*(1-ease(seg(u,0.84,1)))),Q[side]);
      if(QL[side])for(const n of FINGERS)if(n!=='thumb')tg[side][n]=restWorld(rig,side,n,QL[side]);// the fingers go with the hand; the thumb stays
      const quarter=tr.kind==='double'?mi.rad/2:mi.rad;
      // drive windows: one per digit; the layer turns while a digit drives it
      const win=tr.kind==='double'?[[0.28,0.55],[0.55,0.82]]:[[0.36,0.76]];
      rad=0;win.forEach((w,i)=>{rad+=quarter*easeOut(seg(u,w[0],w[1]));});
      digits.forEach((name,i)=>{const [a,b]=win[i],c=contactPt(i&&tr.at2?tr.at2:tr.at),follow=followOf(tr,i);const start=sideM(side,V.add(c.p,V.mul(c.n,tipOff(name)))),nW=sideM(side,c.n);
        const lifted=V.add(start,V.mul(nW,0.55)),rest=tg[side][name];
        // The digit reaches round and comes in, drives the layer part of the way, lets go (the
        // layer runs on by itself, as a flick does), lifts off and goes home.
        const ur=a+(b-a)*(1-Math.pow(1-follow,1/3)),prepA=Math.max(0,a-0.3),back=Math.min(1,ur+0.1);let p;
        if(u<prepA)p=rest;
        else if(u<a-0.06)p=V.lerp(rest,lifted,ease(seg(u,prepA,a-0.06)));
        else if(u<a)p=V.lerp(lifted,start,ease(seg(u,a-0.06,a)));
        else if(u<ur){const R=matAxis(mi.ax,quarter*easeOut(seg(u,a,b)));p=mv(R,start);
          arrows.push({p:V.add(p,V.mul(mv(R,nW),0.1)),dir:V.mul(V.norm(V.cross(mi.ax,mv(R,start))),Math.sign(mi.rad))});}
        else{const R=matAxis(mi.ax,quarter*follow);const end=mv(R,start),off=V.add(end,V.mul(mv(R,nW),0.5));
          p=u<back?V.lerp(end,off,ease(seg(u,ur,back))):V.lerp(off,rest,ease(seg(u,back,1)));}
        tg[side][name]=p;if(u>=prepA&&u<back)active[side]=active[side]?active[side]+','+name:name;});}
    // every other fingertip resting on the turning layer lifts clear while it turns
    if(!tr||tr.kind!=='wrist')for(const side of ['R','L'])for(const n of FINGERS){
      if(tr&&tr.hand===side&&(tr.digit===n||(tr.digits||[]).includes(n)))continue;
      const r=restWorld(rig,side,n,Q[side]);if(!onLayer(r))continue;const k=Math.sin(Math.PI*seg(u,0.1,0.95));
      tg[side][n]=V.add(r,V.mul(V.norm(r),0.45*k));}
    turn={mi,rad};}
  if(st.kind==='end')say='';
  const hands=['R','L'].map(side=>{const Q1=QL[side]||Q[side],Qh=side==='L'?mirM(Q1):Q1,F=frameMul(Qh,rig.FH),T={};
    for(const n of FINGERS)T[n]=sideM(side,tg[side][n]);return buildHand(side,F,T,active[side],rig.elbow);});
  return {cube:st.cube,turn,hands,arrows,say,step:st};}
// The axis and angle of a turn matrix.
function axisAngle(M){const c=Math.max(-1,Math.min(1,(M[0][0]+M[1][1]+M[2][2]-1)/2)),ang=Math.acos(c);
  if(ang<1e-6)return {n:[1,0,0],ang:0};let n=[M[2][1]-M[1][2],M[0][2]-M[2][0],M[1][0]-M[0][1]];
  if(V.len(n)<1e-6){// a half turn: the axis is the column of M+I with the largest norm
    const A=[0,1,2].map(j=>[M[0][j]+(j===0),M[1][j]+(j===1),M[2][j]+(j===2)]);n=A.sort((p,q)=>V.len(q)-V.len(p))[0];}
  return {n:V.norm(n),ang};}
