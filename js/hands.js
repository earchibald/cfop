// Hands on the cube (docs/finger-tricks.md): the hand as bones and flesh, a fingertip put on a point
// of the cube, the grip fitted to the cube once, and the two hands drawn as SVG in two layers, the
// parts the cube hides and the parts in front of it. Pure, no DOM. One name, HANDS, for the page.
// Units are cube units (a 56 mm cube is 3 units; HANDS.MM is one millimeter). Axes as js/draw.js:
// x to the right (R), y up (U), z toward the viewer (F); the cube's surface is at 1.5.
// The right hand is the model. The left hand is its mirror: its points are mirrored at the end.
const HANDS=(function(){
'use strict';
const MM=3/56,D2R=Math.PI/180;
const V={
  add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},
  lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
// Turn p about the unit axis n by rad radians, right-hand rule.
function rotR(p,n,rad){const c=Math.cos(rad),s=Math.sin(rad),d=V.dot(n,p),x=V.cross(n,p);
  return [p[0]*c+x[0]*s+n[0]*d*(1-c),p[1]*c+x[1]*s+n[1]*d*(1-c),p[2]*c+x[2]*s+n[2]*d*(1-c)];}
function matAxis(n,rad){const m=[[0,0,0],[0,0,0],[0,0,0]];for(let j=0;j<3;j++){const col=rotR([0,1,2].map(i=>+(i===j)),n,rad);for(let i=0;i<3;i++)m[i][j]=col[i];}return m;}
const mv=(M,p)=>[M[0][0]*p[0]+M[0][1]*p[1]+M[0][2]*p[2],M[1][0]*p[0]+M[1][1]*p[1]+M[1][2]*p[2],M[2][0]*p[0]+M[2][1]*p[1]+M[2][2]*p[2]];
const mm=(A,B)=>A.map((r,i)=>[0,1,2].map(j=>A[i][0]*B[0][j]+A[i][1]*B[1][j]+A[i][2]*B[2][j]));
const I3=[[1,0,0],[0,1,0],[0,0,1]];
const MIR=p=>[-p[0],p[1],p[2]];
const mirM=M=>M.map((r,i)=>r.map((v,j)=>v*((i===0)!==(j===0)?-1:1)));
// The axis and angle of a turn matrix.
function axisAngle(M){const c=Math.max(-1,Math.min(1,(M[0][0]+M[1][1]+M[2][2]-1)/2)),ang=Math.acos(c);
  if(ang<1e-6)return {n:[1,0,0],ang:0};let n=[M[2][1]-M[1][2],M[0][2]-M[2][0],M[1][0]-M[0][1]];
  if(V.len(n)<1e-6){const A=[0,1,2].map(j=>[M[0][j]+(j===0),M[1][j]+(j===1),M[2][j]+(j===2)]);n=A.sort((p,q)=>V.len(q)-V.len(p))[0];}
  return {n:V.norm(n),ang};}

// ===== Moves =====
// A move as the hands see it: the axis (a face's outward normal), the layers along it (1 the face's
// own layer, 0 the middle, -1 the far one) and the angle: a clockwise quarter seen from that face is
// -90° about the normal. A small letter, or a w after the letter, is the wide move.
const MOVE_AX={R:[1,0,0],L:[-1,0,0],U:[0,1,0],D:[0,-1,0],F:[0,0,1],B:[0,0,-1],M:[-1,0,0],E:[0,-1,0],S:[0,0,1],x:[1,0,0],y:[0,1,0],z:[0,0,1]};
const MOVE_RE=/^([URFDLB]w?|[urfdlb]|[MESxyz])(2'?|')?$/;
function moveInfo(m){if(!MOVE_RE.test(m))return null;const c=m[0],wide=/[urfdlb]/.test(c)||m[1]==='w',f=/[xyz]/.test(c)?c:c.toUpperCase(),ax=MOVE_AX[f];
  const q=m.includes('2')?2:1,pr=m.includes("'");
  return {face:f,wide,ax,layers:/[xyz]/.test(f)?[-1,0,1]:/[MES]/.test(f)?[0]:wide?[1,0]:[1],rad:-(pr?-1:1)*q*Math.PI/2,quarters:q,prime:pr};}

// ===== The hand =====
// Bone lengths: Buryanov and Kotiuk 2010 (X-ray means, mm), the fingertip's soft tissue added to the
// last bone. r: the half width at each joint and at the tip (from joint breadths; Shirato 2017 for the
// last joint). base: the first joint in the hand frame, mm from the wrist's center: a from the wrist
// to the knuckles, b toward the thumb, n out of the palm. phi, th: the limits of the first joint's
// bend and the middle joint's, degrees; the last joint bends k times the middle one. abd: how far
// the digit swings to a side. The thumb's first bone lies in the palm: its base is at the wrist end.
const DIGITS={
  thumb: {base:[18,25,9], L:[46.2,31.6,27.4],r:[14.5,11.6,10.4,8.9],k:0.85,phi:[-30,50],th:[0,58],abd:48},
  index: {base:[92,26,0], L:[39.8,22.4,19.6],r:[10.2,9.3,8.3,7.2],k:2/3,phi:[-25,90],th:[0,105],abd:22,splay:9},
  middle:{base:[95,7,-2], L:[44.6,26.3,21.4],r:[10.4,9.5,8.5,7.4],k:2/3,phi:[-25,90],th:[0,107],abd:18,splay:0},
  ring:  {base:[89,-12,-2],L:[41.4,25.7,21.3],r:[9.8,9.0,8.1,7.1],k:2/3,phi:[-25,90],th:[0,107],abd:20,splay:-8},
  pinky: {base:[79,-29,0],L:[32.7,18.1,19.7],r:[8.8,8.0,7.2,6.4],k:2/3,phi:[-25,90],th:[0,104],abd:19,splay:-17}};
const FINGERS=['thumb','index','middle','ring','pinky'];
// The direction a digit points at rest and the way it curls, in the hand frame. The thumb's first
// joint turns two ways, so its curl leans toward the surface it presses (press, a unit vector).
function digitDirs(name,F,press){const g=DIGITS[name];
  if(name==='thumb'){let d=V.norm(V.add(V.add(V.mul(F.a,0.5),V.mul(F.b,0.55)),V.mul(F.n,0.67)));
    let f=V.add(V.mul(F.b,-0.6),V.add(V.mul(F.n,0.7),V.mul(F.a,0.4)));if(press)f=V.add(V.mul(V.norm(f),0.45),V.mul(press,0.55));
    f=V.norm(f);d=V.norm(V.sub(d,V.mul(f,V.dot(d,f))));return {d,f};}
  return {d:rotR(F.a,V.mul(F.n,-1),g.splay*D2R),f:F.n};}  // a spread toward the thumb is a turn about -n
function digitBase(name,F){const b=DIGITS[name].base;return V.add(F.w,V.add(V.mul(F.a,b[0]*MM),V.add(V.mul(F.b,b[1]*MM),V.mul(F.n,b[2]*MM))));}
// A chain of three links in a plane, the last joint tied to the middle one, solved for a point.
function planar(L,k,phiL,thL,x,y){const e=a=>[Math.cos(a),Math.sin(a)];
  const tip=th=>{const a=e(th),b=e(th*(1+k));return [L[0]+L[1]*a[0]+L[2]*b[0],L[1]*a[1]+L[2]*b[1]];};
  const chord=th=>Math.hypot(...tip(th));const t0=thL[0]*D2R,t1=thL[1]*D2R;
  const r=Math.min(chord(t0),Math.max(chord(t1),Math.hypot(x,y)));let lo=t0,hi=t1;
  for(let i=0;i<32;i++){const m=(lo+hi)/2;if(chord(m)>r)lo=m;else hi=m;}
  const th=(lo+hi)/2,q=tip(th);let phi=Math.atan2(y,x)-Math.atan2(q[1],q[0]);
  phi=Math.max(phiL[0]*D2R,Math.min(phiL[1]*D2R,phi));
  const p1=e(phi).map(v=>v*L[0]),a2=e(phi+th),p2=[p1[0]+L[1]*a2[0],p1[1]+L[1]*a2[1]],a3=e(phi+th*(1+k)),p3=[p2[0]+L[2]*a3[0],p2[1]+L[2]*a3[1]];
  return {pts:[[0,0],p1,p2,p3],phi:phi/D2R,th:th/D2R};}
// One digit to a target point (the right hand's space): its four joints, how far the tip misses
// (err), the angles, and the axis its joints bend about.
function solveDigit(name,F,T,press){const g=DIGITS[name],base=digitBase(name,F),{d:d0,f}=digitDirs(name,F,press);
  const L=g.L.map(v=>v*MM),v=V.sub(T,base),vp=V.sub(v,V.mul(f,V.dot(v,f)));
  let ab=Math.atan2(V.dot(V.cross(d0,vp),f),V.dot(d0,vp));const lim=g.abd*D2R;ab=Math.max(-lim,Math.min(lim,ab));
  const d=rotR(d0,f,ab),s=planar(L,g.k,g.phi,g.th,V.dot(v,d),V.dot(v,f));
  const pts=s.pts.map(p=>V.add(base,V.add(V.mul(d,p[0]),V.mul(f,p[1]))));
  return {pts,err:V.len(V.sub(pts[3],T)),phi:s.phi,th:s.th,ab:ab/D2R,ax:V.cross(d,f)};}
// The hand frame from a wrist point and two directions; b = a x n for a right hand.
function frame(w,a,n){a=V.norm(a);n=V.norm(V.sub(n,V.mul(a,V.dot(n,a))));return {w,a,n,b:V.cross(a,n)};}
function frameMul(M,F){return {w:mv(M,F.w),a:mv(M,F.a),n:mv(M,F.n),b:mv(M,F.b)};}

// ===== Contacts =====
// A contact is a point on the cube's surface: a face and two numbers across it (-1.5 to 1.5), or a
// point p with the pad's normal n. off lifts the fingertip from the surface: a finger held ready.
const FACE_N={U:[0,1,0],D:[0,-1,0],R:[1,0,0],L:[-1,0,0],F:[0,0,1],B:[0,0,-1]};
function contactPt(c){if(c.p)return {p:c.p,n:c.n};const n=FACE_N[c.f];return {p:[c.x??0,c.y??0,c.z??0].map((v,i)=>n[i]?n[i]*1.5:v),n};}
const tipOff=name=>DIGITS[name].r[3]*MM*0.9;
function contactTarget(name,c){const {p,n}=contactPt(c);return V.add(p,V.mul(n,tipOff(name)+(c.off||0)));}
// Home grip, right hand, as the reference videos say it: the thumb on the front, about halfway up,
// holding the right column and the middle one; the middle finger behind the middle layer and the
// ring finger behind the bottom layer; the pinky under the cube; the index free, behind the top layer.
// The thumb and the back fingers hold the middle layer, so R turns the right layer alone.
const HOME={thumb:{f:'F',x:0.72,y:-0.42},index:{f:'B',x:0.9,y:1.02,off:0.32},middle:{f:'B',x:0.82,y:0.05},
  ring:{f:'B',x:0.8,y:-0.92},pinky:{f:'D',x:0.98,z:-0.8}};
// While the other hand turns its layer, this hand's thumb moves over the front's center to hold the
// middle layer: the brace.
const BRACE={thumb:{f:'F',x:0.22,y:-0.4}};

// ===== Grip fitter =====
// Find the wrist (place and turn) that lets every fingertip reach its contact, with the joints in
// easy ranges, nothing inside the cube, the palm off the cube, the wrist low and outside the cube
// and the hand in line with the forearm. Coordinate descent from a guess; it runs once.
const ELBOW=[8.6,-9.5,8.2],WRIST0=[3.9,-2.7,2.7];
function boxPen(p,r){const q=p.map(v=>Math.abs(v)-1.5-r);const out=Math.max(...q);return out<0?-out:0;}
function handCost(F,targets,press){let c=0;
  for(const name of FINGERS){const s=solveDigit(name,F,targets[name],press&&press[name]),g=DIGITS[name],th=name==='thumb';c+=40*s.err*s.err;
    c+=0.0004*Math.pow(s.phi-(th?10:35),2)+(th?0.0012:0.0003)*Math.pow(s.th-(th?16:45),2)+0.0006*s.ab*s.ab;
    for(let i=th?1:0;i<3;i++)for(const t of [0.25,0.5,0.75]){const p=V.lerp(s.pts[i],s.pts[i+1],t);c+=60*Math.pow(boxPen(p,g.r[i+1]*MM*0.9),2);}
    if(th)c+=80*Math.pow(boxPen(s.pts[1],0.7),2);}
  for(const name of FINGERS)if(name!=='thumb')c+=80*Math.pow(boxPen(digitBase(name,F),0.85),2);
  c+=80*Math.pow(boxPen(F.w,1.6),2);
  const dw=V.sub(F.w,WRIST0);c+=0.02*V.dot(dw,dw);
  const bend=Math.acos(Math.max(-1,Math.min(1,V.dot(F.a,V.norm(V.sub(F.w,ELBOW))))))/D2R;c+=0.0006*Math.pow(Math.max(0,bend-25),2);
  return c;}
function fitGrip(guess,targets,press,iters=900){let p=[...guess.w,0,0,0];const base=frame(guess.w,guess.a,guess.n);
  const build=q=>{const om=[q[3],q[4],q[5]],ang=V.len(om),R=ang>1e-9?matAxis(V.mul(om,1/ang),ang):I3;
    const F=frameMul(R,{w:[0,0,0],a:base.a,n:base.n,b:base.b});F.w=[q[0],q[1],q[2]];return F;};
  let best=handCost(build(p),targets,press),step=[0.4,0.4,0.4,0.15,0.15,0.15];
  for(let it=0;it<iters;it++){let moved=false;
    for(let i=0;i<6;i++)for(const s of [1,-1]){const q=p.slice();q[i]+=s*step[i];const c=handCost(build(q),targets,press);if(c<best){best=c;p=q;moved=true;}}
    if(!moved){step=step.map(v=>v*0.6);if(step[0]<1e-3)break;}}
  return {F:build(p),cost:best};}
// The rig: the fitted home grip of the right hand, each fingertip's home target and the elbow, which
// stays put: the forearm points from the wrist to it, so a wrist turn reads as the forearm rolling.
let RIG=null;
function rig(){if(RIG)return RIG;const home={},press={thumb:[0,0,-1]};for(const n of FINGERS)home[n]=contactTarget(n,HOME[n]);
  const fit=fitGrip({w:WRIST0,a:[-0.2,0.42,-0.88],n:[-0.95,0.05,-0.3]},home,press);
  return RIG={FH:fit.F,home,press,brace:{thumb:contactTarget('thumb',BRACE.thumb)},cost:fit.cost,elbow:ELBOW};}
// The way to the elbow from the wrist in the home grip, in the hand's own frame (along a, b, n): the forearm's
// direction while the wrist is straight. ARM_BEND: the most the wrist bends off it, in degrees.
// ARM0.u: the way across the forearm in the home grip, which the elbow end keeps. ARM_TWIST: the most the forearm
// twists between its ends, in degrees; ARM_SHOWN: the share of that twist in the part of the forearm in the picture.
const ARM_BEND=45,ARM_TWIST=90,ARM_SHOWN=0.6,ARM_T=[-0.05,0.2,0.4,0.6,0.8,1];let ARM0=null;
function armHome(){if(ARM0)return ARM0;const F=rig().FH,w=V.add(F.w,V.mul(F.b,-MM)),d=V.norm(V.sub(ELBOW,w));ARM0=[V.dot(d,F.a),V.dot(d,F.b),V.dot(d,F.n)];ARM0.u=V.norm(V.cross(d,F.n));return ARM0;}

// ===== The hand as shapes =====
// A hand to draw: each digit solved to its target, then the flesh as round shapes in space: balls
// {c,r} and cones {a,ra,b,rb} (a tube that tapers), in groups: the palm (with the thumb's first bone,
// the pad at the thumb's base, the pad on the pinky side, the web and the wrist), each digit, the
// forearm. side 'R' or 'L'; F the right-hand frame; T the targets and press in the right hand's
// space; active: the digits that drive ('index', 'index,middle'), or 'all' for a wrist turn.
function buildHand(side,F,T,active,elbow,press){const M=side==='L'?MIR:p=>p,sol={},out={side,active,digits:{},err:{}};
  for(const name of FINGERS){const s=solveDigit(name,F,T[name],press&&press[name]);sol[name]=s;out.err[name]=s.err;
    out.digits[name]={pts:s.pts.map(M),r:DIGITS[name].r.map(v=>v*MM),ax:V.mul(M(s.ax),side==='L'?-1:1),err:s.err,phi:s.phi,th:s.th,ab:s.ab};}
  const at=(da,db,dn)=>V.add(F.w,V.add(V.mul(F.a,da*MM),V.add(V.mul(F.b,db*MM),V.mul(F.n,dn*MM))));
  const kn=n=>digitBase(n,F),th=sol.thumb,r=mm=>mm*MM;
  const carp={index:at(16,15,0),middle:at(13,4,-1),ring:at(13,-7,-1),pinky:at(15,-17,0)};
  const palm=[];let soft=false,inner=false;const ball=(c,rr)=>palm.push({c:M(c),r:r(rr),soft,inner}),cone=(a,ra,b,rb)=>palm.push({a:M(a),ra:r(ra),b:M(b),rb:r(rb),soft,inner});
  for(const n of ['index','middle','ring','pinky']){const g=DIGITS[n];cone(carp[n],13,kn(n),g.r[0]*1.04);inner=true;ball(kn(n),g.r[0]*1.04);inner=false;}   // the knuckle: no line of its own where the finger leaves it
  // between the knuckles, so the row is one edge
  for(const [p,q] of [['index','middle'],['middle','ring'],['ring','pinky']])cone(kn(p),DIGITS[p].r[0]*0.95,kn(q),DIGITS[q].r[0]*0.95);
  // the web between each two fingers: skin a little way up from the knuckles, so the fingers do not part in a sharp notch
  inner=true;for(const [p,q] of [['index','middle'],['middle','ring'],['ring','pinky']]){const m=V.lerp(kn(p),kn(q),0.5),up=V.norm(V.add(V.sub(sol[p].pts[1],kn(p)),V.sub(sol[q].pts[1],kn(q))));
    ball(V.add(m,V.mul(up,r(5))),(DIGITS[p].r[0]+DIGITS[q].r[0])*0.4);}inner=false;
  cone(at(18,-22,5),14.5,at(64,-31,3),11.5);ball(at(18,-22,5),14.5);            // the pad on the pinky side
  cone(th.pts[0],17,th.pts[1],13);ball(th.pts[0],17);inner=true;ball(th.pts[1],13);inner=false;       // the thumb's first bone, in its pad
  ball(V.add(V.lerp(th.pts[0],th.pts[1],0.4),V.mul(F.n,r(4))),16.5);
  cone(V.lerp(th.pts[0],th.pts[1],0.45),13.5,V.lerp(carp.index,kn('index'),0.42),12);   // the thick of the pad, toward the palm
  // the web: skin from the thumb's knuckle to the index's, pulled in at its middle
  const webMid=V.lerp(V.lerp(th.pts[1],kn('index'),0.5),V.lerp(carp.index,kn('index'),0.35),0.55);
  cone(th.pts[1],8,webMid,6.5);cone(webMid,6.5,kn('index'),8);
  cone(V.lerp(th.pts[0],th.pts[1],0.7),10,V.lerp(carp.index,kn('index'),0.7),9.5);
  const wP=at(4,-17,0),wT=at(4,15,2);cone(wP,15.5,carp.pinky,13);cone(wT,15.5,carp.index,13);cone(wT,15.5,th.pts[0],15);
  soft=true;ball(wP,15.5);ball(wT,15.5);cone(wP,15.5,wT,15.5);soft=false;  // the wrist runs into the forearm with no line
  // the middle of the palm, filled
  cone(at(40,-12,2),16,at(40,10,2),16);cone(at(66,-14,0),13,at(66,12,0),13);
  out.palm=palm;out.palmC=M(at(50,0,0));out.n=M(F.n);
    // Its direction: as in the home grip, in the hand's frame, then turned toward the elbow, which stays put,
  // by no more than ARM_BEND: a wrist bends that far and no farther, so in a wrist turn the forearm goes with the hand.
  const w0=at(0,-1,0);let toE=V.mul(F.a,-1);
  if(elbow){const k=armHome(),dH=V.norm(V.add(V.mul(F.a,k[0]),V.add(V.mul(F.b,k[1]),V.mul(F.n,k[2])))),dE=V.norm(V.sub(elbow,w0)),ang=Math.acos(Math.max(-1,Math.min(1,V.dot(dH,dE))));
    if(ang<1e-4)toE=dE;else{const lim=ARM_BEND*D2R,t=lim*Math.tanh(ang/lim)/ang,sn=Math.sin(ang);toE=V.norm(V.add(V.mul(dH,Math.sin((1-t)*ang)/sn),V.mul(dE,Math.sin(t*ang)/sn)));}}
  const side2=V.norm(V.cross(toE,F.n)),e=V.add(w0,V.mul(toE,r(120)));
  // The forearm: one tube, an oval at each station (c its center, rim its edge, top the middle of its two flat
  // sides, r its half thickness). The wrist end lies as the hand does; toward the elbow it twists back to the way the
  // forearm lies in the home grip, as the two bones of a forearm cross when the hand turns over.
  let uE=side2;if(elbow){const u0=armHome().u,p=V.sub(u0,V.mul(toE,V.dot(u0,toE)));if(V.len(p)>0.2)uE=V.norm(p);}
  const lim=ARM_TWIST*D2R,tw=Math.max(-lim,Math.min(lim,Math.atan2(V.dot(V.cross(side2,uE),toE),V.dot(side2,uE))))*ARM_SHOWN,v0=V.cross(toE,side2);
  out.arm=ARM_T.map(t=>{const a=tw*Math.max(0,t),u=V.add(V.mul(side2,Math.cos(a)),V.mul(v0,Math.sin(a))),v=V.cross(toE,u),c=V.add(w0,V.mul(toE,r(120)*t)),A=r(30+6*t),B=r(19+5*t),rim=[];
    for(let k=0;k<24;k++){const q=k/24*2*Math.PI;rim.push(M(V.add(c,V.add(V.mul(u,A*Math.cos(q)),V.mul(v,B*Math.sin(q))))));}
    return {c:M(c),rim,top:[M(V.add(c,V.mul(v,B))),M(V.sub(c,V.mul(v,B)))],r:B,R:A};});
  out.armAx=[M(w0),M(e)];
  return out;}

// ===== Drawing =====
// The cube as boxes (center, axes, half sizes): the still part in runs of layers, the turning slab.
// turn: {mi, rad}, a move part way through.
function sceneBoxes(turn){const all={c:[0,0,0],ax:[[1,0,0],[0,1,0],[0,0,1]],h:[1.5,1.5,1.5]};if(!turn||!turn.rad)return [all];
  const mi=turn.mi,k=mi.ax.findIndex(v=>v!==0),sgn=mi.ax[k],R=matAxis(mi.ax,turn.rad),out=[];let run=[],cur=null;
  const flush=mov=>{if(!run.length)return;const lo=run[0]-0.5,hi=run[run.length-1]+0.5,c=[0,0,0],h=[1.5,1.5,1.5];c[k]=(lo+hi)/2;h[k]=(hi-lo)/2;
    let b={c,ax:[[1,0,0],[0,1,0],[0,0,1]],h};if(mov)b={c:mv(R,c),ax:b.ax.map(a=>mv(R,a)),h};out.push(b);run=[];};
  for(const c of [-1,0,1]){const m=mi.layers.includes(c*sgn);if(cur!==null&&m!==cur)flush(cur);cur=m;run.push(c);}flush(cur);return out;}
// A point is in front of a convex box when it lies beyond one of the box's faces that look at the
// camera: the line to the camera then never enters the box. Otherwise the box can hide it, and if it
// does not, the two do not overlap on the screen. So the hands split exactly into a layer behind
// the cube and a layer in front of it.
function inFront(p,boxes,cam,pad){for(const b of boxes){let ok=false;
  for(let i=0;i<3&&!ok;i++)for(const s of [1,-1]){const n=V.mul(b.ax[i],s);if(cam(n)[2]<=0)continue;if(V.dot(V.sub(p,b.c),n)>b.h[i]-pad){ok=true;break;}}
  if(!ok)return false;}return true;}
const f1=v=>v.toFixed(1);
// which way round a screen outline runs: 1 or -1
const H_SIGN=h=>{let a=0;for(let i=0;i<h.length;i++){const p=h[i],q=h[(i+1)%h.length];a+=p[0]*q[1]-q[0]*p[1];}return a>0?1:-1;};
// The hands' grays, far to near, as r g b: plain, the finger that drives, a hand that turns its wrist.
const TONES={hf:[[150,153,163],[201,204,213]],ha:[[226,170,16],[255,212,46]],hw:[[160,157,146],[212,208,190]]},LINE='#22232a';
const toneOf=(k,z)=>{const [lo,hi]=TONES[k],t=Math.max(0,Math.min(1,(z+5)/9));return '#'+lo.map((v,i)=>Math.round(v+(hi[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const shade=hex=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*0.8).toString(16).padStart(2,'0')).join('');
// The gloves (1.90): the back of the hand and of each finger in the glove's color, the palm side a
// lighter one, dark pads on the knuckles, a seam at each joint, and the fingertip's color on the pad of
// each fingertip: the palm side of the last bone, a little less than half way round, and over the tip.
// GLOVE holds the two colors; the page sets them (Settings > Fingers) through gloveSet.
const GLOVE_DEF={glove:'#7a8094',tip:'#40d6ce'},GLOVE={...GLOVE_DEF},CAP={from:0.38,span:78,over:0.85},BACK_SPAN=84;
function gloveSet(o){for(const k of ['glove','tip'])GLOVE[k]=o&&/^#[0-9a-f]{6}$/i.test(o[k]||'')?o[k].toLowerCase():GLOVE_DEF[k];return GLOVE;}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mixc=(c,d,k)=>c.map((v,i)=>v+(d[i]-v)*k),ramp=(pair,z)=>{const t=Math.max(0,Math.min(1,(z+5)/9));return pair[0].map((v,i)=>v+(pair[1][i]-v)*t);};
// each tone far and near, as toneOf has them
function gloveTones(){const g=rgb(GLOVE.glove),far=c=>[c.map(v=>v*0.69),c];
  return {back:far(g),palm:far(mixc(g,[255,255,255],0.5)),pad:far(g.map(v=>v*0.46)),tip:far(rgb(GLOVE.tip)),seam:hex(g.map(v=>v*0.2))};}
// state: plain (hf), the finger that drives (ha: amber, the pad keeps its color), a hand that turns its wrist (hw: a little lighter and warmer)
const glTone=(pair,state,z,kind)=>{let c=ramp(pair,z);if(kind!=='tip'){if(state==='ha')c=kind==='palm'?ramp(TONES.ha,z):mixc(ramp(TONES.ha,z),[150,84,0],0.42);
  else if(state==='hw')c=mixc(mixc(c,[255,255,255],kind==='back'?0.06:0.14),[255,214,120],0.09);}return hex(c);};
// the convex outline of screen points, as a path
function hullPath(pts){if(pts.length<3)return '';pts=pts.slice().sort((p,q)=>p[0]-q[0]||p[1]-q[1]);const cr=(o,a,c)=>(a[0]-o[0])*(c[1]-o[1])-(a[1]-o[1])*(c[0]-o[0]),lo=[],up=[];
  for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}
  for(const p of pts.slice().reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}
  const h=lo.slice(0,-1).concat(up.slice(0,-1));return h.length<3?'':'M'+h.map(p=>f1(p[0])+','+f1(p[1])).join('L')+'Z';}
// A circle and a tapered piece between two circles, as closed paths that all run the same way round,
// so that the pieces of a group fill as one shape.
const circ=(c,r)=>`M${f1(c[0]-r)},${f1(c[1])}a${f1(r)},${f1(r)} 0 1,1 ${f1(2*r)},0a${f1(r)},${f1(r)} 0 1,1 ${f1(-2*r)},0Z`;
function taper(A,ra,B,rb){const dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);if(L<=Math.abs(ra-rb)+0.01)return '';
  const ux=dx/L,uy=dy/L,sn=(ra-rb)/L,cs=Math.sqrt(1-sn*sn),n=s=>[ux*sn-s*uy*cs,uy*sn+s*ux*cs],p=n(1),q=n(-1);
  // in screen space (y down) this order runs clockwise, as circ does
  return `M${f1(A[0]+ra*q[0])},${f1(A[1]+ra*q[1])}L${f1(B[0]+rb*q[0])},${f1(B[1]+rb*q[1])}L${f1(B[0]+rb*p[0])},${f1(B[1]+rb*p[1])}L${f1(A[0]+ra*p[0])},${f1(A[1]+ra*p[1])}Z`;}
// The two hands as SVG text. hands: buildHand results. o: cam (a point to camera space, z toward
// the viewer), scale, cx, cy, turn ({mi, rad}) for the cube's boxes, lw the outline's width.
// Returns {defs, back, front, hulls}: hulls are the cube's outlines on the screen; back goes under the cube's picture and front over it.
// o.boxes: more boxes that hide a hand (a mirror's plate); `fronts` has, for each, the parts in front of it, to draw over it. For a mirror's picture of the hands: o.all (one
// layer, in front, every piece with round ends), o.keep (a test on a part's middle), o.camDir (cam for a direction).
function handsSVG(hands,o){const cam=o.cam,S=o.scale,cx=o.cx,cy=o.cy,lw=o.lw??1.5,ALL=!!o.all,keep=o.keep,camD=o.camDir||cam,scene=sceneBoxes(o.turn),more=o.boxes||[],boxes=scene.concat(more),fronts=more.map(()=>[]);
  const P=p=>{const q=cam(p);return [cx+q[0]*S,cy-q[1]*S];};
  const defs=[],layers={back:[],front:[]},CID=(o.id||'hm')+'k';
  // the cube's outline on the screen, one convex shape per box
  const hulls=boxes.map(b=>{const pts=[];for(const i of [1,-1])for(const j of [1,-1])for(const k of [1,-1])pts.push(P(V.add(b.c,V.add(V.mul(b.ax[0],i*b.h[0]),V.add(V.mul(b.ax[1],j*b.h[1]),V.mul(b.ax[2],k*b.h[2]))))));
    pts.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);const cr=(o,a,c)=>(a[0]-o[0])*(c[1]-o[1])-(a[1]-o[1])*(c[0]-o[0]),lo=[],up=[];
    for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}
    for(const p of pts.slice().reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}
    return lo.slice(0,-1).concat(up.slice(0,-1));});
  // how far a screen point is outside one outline (negative: inside it), and outside every outline of the cube
  const outH=(h,q)=>{let m=-1e9;const sg=H_SIGN(h);for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length],ex=b[0]-a[0],ey=b[1]-a[1],l=Math.hypot(ex,ey)||1;m=Math.max(m,((q[0]-a[0])*ey-(q[1]-a[1])*ex)/l*sg);}return m;},outside=q=>Math.min(...hulls.slice(0,scene.length).map(h=>outH(h,q)));
  // A part goes over the cube when it is on the cube's picture and no box hides it. A box it is not in front of hides it only
  // where the two overlap on the screen (1.92.1): a thumb on the front face is not "in front" of a layer part way through its
  // turn beside it, and that layer never covers it.
  const isFront=(mid,m)=>{const q=P(mid);return outside(q)<=m&&scene.every((b,j)=>outH(hulls[j],q)>m||inFront(mid,[b],cam,-0.02));};
  hands.forEach((h,hi)=>{const act=String(h.active||'').split(','),all=h.active==='all',base=all?'hw':'hf';
    // each group: {z, tone, parts:[{front, d, edge}]}; edge false: the part fills but draws no outline of its own
    const groups=[];
    const part=(mid,d,edge=true,rad=0,lit='',soft=false)=>({front:ALL||isFront(mid,rad*S+lw+2),fx:more.map((b,j)=>inFront(mid,[b],cam,-0.02)||outH(hulls[scene.length+j],P(mid))>0),d:keep&&!keep(mid)?'':d,edge,lit,soft});
    // the lit side of a shape: a little smaller, moved up and to the left, so the far edge stays in shade
    const LK=0.17,lp=(q,rr)=>[q[0]-rr*LK*0.75,q[1]-rr*LK*0.75];
    const shape=(s,edge=true,cut=1)=>{if(s.soft||s.inner)edge=false;if(s.c){const q=P(s.c),rr=s.r*S;return [part(s.c,circ(q,rr),edge,s.r,circ(lp(q,rr),rr*(1-LK)),!!s.soft)];}
      // a cone in pieces along its length, so the cube's edge can come between them
      const out=[];for(let i=0;i<cut;i++){const t0=i/cut,t1=(i+1)/cut,a=V.lerp(s.a,s.b,t0),b=V.lerp(s.a,s.b,t1),ra=s.ra+(s.rb-s.ra)*t0,rb=s.ra+(s.rb-s.ra)*t1;
        const A=P(a),B=P(b),RA=ra*S,RB=rb*S;out.push(part(V.lerp(a,b,0.5),taper(A,RA,B,RB)+(i||ALL?circ(A,RA):'')+(ALL?circ(B,RB):''),edge,V.len(V.sub(b,a))/2+Math.max(ra,rb),
          taper(lp(A,RA),RA*(1-LK),lp(B,RB),RB*(1-LK))+(i?circ(lp(A,RA),RA*(1-LK)):''),!!s.soft));}return out;};
    const pz=cam(h.palmC)[2],faces=camD(h.n)[2]>0;
    // The glove over a group's fill, inside its shape: {sh, lit, ln}, the colors in shade, lit, and the lines.
    const GT=gloveTones(),nrm=V.norm,mixn=(a,b,k)=>nrm(V.add(V.mul(a,1-k),V.mul(b,k)));
    const mk=()=>({sh:'',lit:'',ln:''}),put=(D,d,col)=>{if(!d)return;D.sh+=`<path d="${d}" fill="${shade(col)}"/>`;D.lit+=`<path d="${d}" fill="${col}"/>`;};
    // the points of an arc of a round surface that look at the camera: center c, radius r, the normals from dk round toward ax, span degrees each way
    const arc=(c,r,dk,ax,span,out)=>{const zd=camD(dk)[2],za=camD(ax)[2],th=[];for(let t=-span;t<=span+0.01;t+=10)th.push(t*D2R);
      const s=Math.atan2(-zd,za);for(const t of [s,s+Math.PI,s-Math.PI])if(Math.abs(t)<=span*D2R)th.push(t);th.sort((a,b)=>a-b);
      for(const t of th){const n=V.add(V.mul(dk,Math.cos(t)),V.mul(ax,Math.sin(t)));if(camD(n)[2]>=-1e-6)out.push(P(V.add(c,V.mul(n,r))));}return out;};
    const seam=(D,pts,op)=>{if(pts.length>1)D.ln+=`<polyline points="${pts.map(p=>f1(p[0])+','+f1(p[1])).join(' ')}" fill="none" stroke="${GT.seam}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;};
    // the back of the hand: the side of every piece of the palm that looks away from the palm, as one shape; a pad on each knuckle
    const back=V.mul(h.n,-1),PD=mk();
    {const pts=[],mc=[0,2,4,6].map(i=>h.palm[i]),a1=nrm(V.sub(mc[1].b,mc[1].a)),a2=nrm(V.sub(a1,V.mul(back,V.dot(a1,back)))),b2=V.cross(back,a2);
      for(const s of h.palm){if(s.c){arc(s.c,s.r,back,a2,90,pts);arc(s.c,s.r,back,b2,90,pts);}
        else{const sd=V.cross(nrm(V.sub(s.b,s.a)),back);if(V.len(sd)<0.2)continue;const sn=nrm(sd);arc(s.a,s.ra,back,sn,90,pts);arc(s.b,s.rb,back,sn,90,pts);}}
      put(PD,hullPath(pts),glTone(GT.back,base,pz,'back'));
      if(!ALL&&camD(back)[2]>0.05)for(const s of mc){const q=[],r=s.rb*0.62,c=V.add(V.lerp(s.a,s.b,0.97),V.mul(back,s.rb));for(let k=0;k<14;k++){const a=k/14*2*Math.PI;q.push(P(V.add(c,V.add(V.mul(a2,r*1.15*Math.cos(a)),V.mul(b2,r*Math.sin(a))))));}put(PD,hullPath(q),glTone(GT.pad,base,pz,'pad'));}}
    groups.push({z:pz+(faces?-0.6:0.6),tone:glTone(GT.palm,base,pz,'palm'),parts:h.palm.flatMap(s=>shape(s,true,s.c?1:3)),deco:PD});
    for(const name of FINGERS){const d=h.digits[name],on=act.includes(name),parts=[];
      const z=(cam(d.pts[1])[2]+cam(d.pts[2])[2]+cam(d.pts[3])[2])/3;
      for(let i=name==='thumb'?1:0;i<3;i++){const s={a:d.pts[i],ra:d.r[i],b:d.pts[i+1],rb:d.r[i+1]};
        if(i===0){// a finger's first bone: no outline where it leaves the palm
          const m=V.lerp(s.a,s.b,0.4),rm=s.ra+(s.rb-s.ra)*0.4;parts.push(...shape({a:s.a,ra:s.ra,b:m,rb:rm},false,2),...shape({a:m,ra:rm,b:s.b,rb:s.rb},true,2));}
        else parts.push(...shape(s,true,3));
        parts.push(...shape({c:d.pts[i+1],r:d.r[i+1]}));}
      if(name==='thumb')parts.push(...shape({c:d.pts[1],r:d.r[1]},false));
      // the glove: the back of each bone, of each joint between two bones, of the knuckle and of the tip
      const D=mk(),st=on?'ha':base,zt=on?z:pz,i0=name==='thumb'?1:0,ax=d.ax,sd=[],dr=[];
      for(let i=0;i<3;i++){sd[i]=nrm(V.sub(d.pts[i+1],d.pts[i]));dr[i]=nrm(V.cross(sd[i],ax));}
      const bc=glTone(GT.back,st,zt,'back');
      for(let i=i0;i<3;i++){const q=[];arc(d.pts[i],d.r[i],dr[i],ax,BACK_SPAN,q);arc(d.pts[i+1],d.r[i+1],dr[i],ax,BACK_SPAN,q);put(D,hullPath(q),bc);}
      // beside the fingertip's pad the back comes round to the pad's edge, so no sliver of the palm's color lies between the two
      const TS=ALL?BACK_SPAN:180-CAP.span;
      if(!ALL){const q=[],A=V.lerp(d.pts[2],d.pts[3],CAP.from),ra=d.r[2]+(d.r[3]-d.r[2])*CAP.from;arc(A,ra,dr[2],ax,TS,q);arc(d.pts[3],d.r[3],dr[2],ax,TS,q);put(D,hullPath(q),bc);}
      for(let i=i0;i<=3;i++){const q=[],p0=i===0?back:i===i0?dr[i]:dr[i-1],p1=i===3?sd[2]:dr[i];for(let k=0;k<=4;k++)arc(d.pts[i],d.r[i],mixn(p0,p1,k/4*(i===3?0.8:1)),ax,i===3?TS:BACK_SPAN,q);
        if(name==='thumb'&&i===i0)for(let k=1;k<=4;k++)arc(d.pts[i],d.r[i],mixn(dr[i],V.mul(sd[i],-1),k/4),ax,BACK_SPAN,q);put(D,hullPath(q),bc);}
      // a seam across the back at each joint
      if(!ALL)for(let i=Math.max(1,i0);i<3;i++){if(i===i0&&name!=='thumb')continue;const dk=mixn(dr[i-1],dr[i],0.5);if(camD(dk)[2]>=-0.3)seam(D,arc(d.pts[i],d.r[i],dk,ax,BACK_SPAN-6,[]),0.75);}
      // the pad of the fingertip: the palm side of the last bone from CAP.from to the tip, and over the tip's end
      if(!ALL){const q=[],pal=V.mul(dr[2],-1),A=V.lerp(d.pts[2],d.pts[3],CAP.from),ra=d.r[2]+(d.r[3]-d.r[2])*CAP.from;arc(A,ra,pal,ax,CAP.span,q);
        for(let k=0;k<=4;k++)arc(d.pts[3],d.r[3],mixn(pal,sd[2],k/4*CAP.over),ax,CAP.span,q);
        const pd=hullPath(q),tc=glTone(GT.tip,st,zt,'tip');put(D,pd,tc);if(pd)D.ln+=`<path d="${pd}" fill="none" stroke="${shade(shade(tc))}" stroke-width="0.8" stroke-linejoin="round"/>`;}
      groups.push({z,tone:glTone(GT.palm,st,zt,'palm'),parts,deco:D,on,back:bc});}
    // In a mirror a hand is one plain shape in the glove's color, so no line or pad comes and goes inside it as
    // the hand turns; the finger that drives keeps a shape of its own, in its color.
    if(ALL){const rest=groups.filter(g=>!g.on),act=groups.filter(g=>g.on).map(g=>({z:g.z,tone:g.back,parts:g.parts}));
      groups.length=0;groups.push({z:Math.min(...rest.map(g=>g.z)),tone:glTone(GT.back,base,pz,'back'),parts:rest.flatMap(g=>g.parts)},...act);}
    // the forearm fades out toward the elbow: one group under the hand, through a mask
    const A=P(h.armAx[0]),B=P(h.armAx[1]),id=(o.id||'hm')+hi,arm=[];
    for(let i=0;i+1<h.arm.length;i++){const s=h.arm[i],e=h.arm[i+1],q=[],ql=[];
      for(const x of [s,e]){const c=P(x.c),rr=x.r*S;for(const p of x.rim){const w=P(p);q.push(w);ql.push([c[0]+(w[0]-c[0])*(1-LK)-rr*LK*0.75,c[1]+(w[1]-c[1])*(1-LK)-rr*LK*0.75]);}}
      arm.push(part(V.lerp(s.c,e.c,0.5),hullPath(q),false,V.len(V.sub(e.c,s.c))/2+e.R,hullPath(ql)));}
    defs.push(`<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${f1(A[0])}" y1="${f1(A[1])}" x2="${f1(B[0])}" y2="${f1(B[1])}"><stop offset="0.3" stop-color="#fff"/><stop offset="0.95" stop-color="#000"/></linearGradient>`
      +`<mask id="${id}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><rect x="-4000" y="-4000" width="8000" height="8000" fill="url(#${id}g)"/></mask>`);
    groups.sort((a,b)=>a.z-b.z);
    // One layer: the arm, the whole hand's outline (so a digit runs into the palm with no line between
    // them), then each group far to near: its outline, its fill in shade, and the same shape in the lit
    // tone moved up and to the left inside it, so the shade is one band on the far edge of the group.
    const KS=S*0.085;let uid=0;
    // g.pid: the whole group's shape, from the back layer: the front layer takes its lit side from it, so a cut makes no band of shade
    // the glove goes over the fill, inside the shape drawn: in shade, then lit inside the shape moved up and to the left, then its lines
    const fills=(ps,tone,g,whole)=>{const n=id+'s'+(uid++),full=!whole&&g.pid?g.pid:n,D=g.deco;
      return fills0(ps,tone,g,whole,n)+(D&&D.sh?`<g clip-path="url(#${n}c)">${D.sh}<g transform="translate(${f1(-KS)},${f1(-KS)})"><g clip-path="url(#${full}c)"><g transform="translate(${f1(KS)},${f1(KS)})">${D.lit}</g></g></g>${D.ln}</g>`:'');};
    const fills0=(ps,tone,g,whole,n)=>{if(whole)g.pid=n;
      if(!whole&&g.pid)return `<clipPath id="${n}c"><path d="${ps.map(p=>p.d).join('')}"/></clipPath><g clip-path="url(#${n}c)"><use href="#${g.pid}" class="hfill" fill="${shade(tone)}"/><g clip-path="url(#${g.pid}c)"><use href="#${g.pid}" class="hfill" fill="${tone}" transform="translate(${f1(-KS)},${f1(-KS)})"/></g></g>`;
      return `<clipPath id="${n}c"><path id="${n}" d="${ps.map(p=>p.d).join('')}"/></clipPath><use href="#${n}" class="hfill" fill="${shade(tone)}"/><g clip-path="url(#${n}c)"><use href="#${n}" class="hfill" fill="${tone}" transform="translate(${f1(-KS)},${f1(-KS)})"/></g>`;};
    // the cuff: a band in the fingertips' color round the forearm at the wrist
    const cuff=d=>{const n=id+'q'+(uid++),c=glTone(GT.tip,base,pz,'tip'),q=[];
      for(const s of h.arm.slice(0,2))for(const p of s.rim)q.push(P(p));
      const bd=hullPath(q);if(!bd)return '';
      // a line along each flat side of the sleeve that looks at the camera: it shows the twist
      let ln='';if(!ALL)for(const k of [0,1]){const pts=h.arm.slice(1).filter(s=>cam(s.top[k])[2]>cam(s.c)[2]+s.r*0.35).map(s=>P(s.top[k]));
        if(pts.length>1)ln+=`<polyline points="${pts.map(p=>f1(p[0])+','+f1(p[1])).join(' ')}" fill="none" stroke="${LINE}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity="0.3"/>`;}
      return `<clipPath id="${n}"><path d="${d}"/></clipPath><g clip-path="url(#${n})"><path d="${bd}" fill="${shade(c)}"/><path d="${bd}" fill="${c}" transform="translate(${f1(-KS)},${f1(-KS)})"/>${ln}</g>`;};
    const layer=(ok,whole,cl)=>{const HL=`class="hl"${cl?` clip-path="url(#${cl})"`:''}`;const sel=g=>g.parts.filter(p=>p.d&&ok(p)),buf=[];
      {const ps=arm.filter(p=>p.d&&ok(p)),d=ps.map(p=>p.d).join(''),t=toneOf('hf',pz);
        if(ps.length)buf.push(`<g mask="url(#${id})"><path ${HL} d="${d}" fill="${LINE}" stroke="${LINE}" stroke-width="${f1(2*lw)}"/><path class="hfill" d="${d}" fill="${shade(t)}"/><path class="hfill" d="${ps.map(p=>p.lit).join('')}" fill="${t}"/>${cuff(d)}</g>`);}
      for(const g of groups){const ps=sel(g).filter(p=>!p.soft);if(ps.length)buf.push(`<path ${HL} d="${ps.map(p=>p.d).join('')}" fill="${LINE}" stroke="${LINE}" stroke-width="${f1(2*lw)}"/>`);}
      for(const g of groups){const ps=sel(g);if(!ps.length)continue;const ed=ps.filter(p=>p.edge);
        if(ed.length)buf.push(`<path ${HL} d="${ed.map(p=>p.d).join('')}" fill="${LINE}" stroke="${LINE}" stroke-width="${f1(2*lw)}"/>`);
        buf.push(fills(ps,g.tone,g,whole));}
      return buf.length?`<g class="hand hand${h.side}">${buf.join('')}</g>`:'';};
    // back: the whole hand, the cube is drawn over it. front: the parts in front of a box, cut to the
    // boxes' outlines below, so no part ends in a line of its own where the hand goes behind the cube.
    if(!ALL){const b=layer(()=>true,true);if(b)layers.back.push(b);}
    const f=layer(p=>p.front,false,CID+'x');if(f)layers.front.push(f);more.forEach((b,j)=>{const x=layer(p=>p.fx[j],null,CID+j+'x');if(x)fronts[j].push(x);});});
  // each outline a little larger (every edge out by 3), so no line of the cube shows at its edge
  const grow=h=>{const c=h.reduce((a,p)=>[a[0]+p[0]/h.length,a[1]+p[1]/h.length],[0,0]);let rin=1e9;for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length],ex=b[0]-a[0],ey=b[1]-a[1];rin=Math.min(rin,Math.abs((c[0]-a[0])*ey-(c[1]-a[1])*ex)/(Math.hypot(ex,ey)||1));}
    const k=1+3/Math.max(rin,1);return h.map(p=>f1(c[0]+(p[0]-c[0])*k)+','+f1(c[1]+(p[1]-c[1])*k)).join(' ');};
  // the parts in front of each of o.boxes, cut to that box's outline
  // An outline is cut at the box's own outline, and a fill a little past it: a dark line under a fill
  // would show as a hair at a shared cut.
  const exact=h=>h.map(p=>f1(p[0])+','+f1(p[1])).join(' ');
  const cid=CID,fr=fronts.map((f,j)=>{if(!f.length)return '';const h=hulls[scene.length+j];defs.push(`<clipPath id="${cid}${j}"><polygon points="${grow(h)}"/></clipPath><clipPath id="${cid}${j}x"><polygon points="${exact(h)}"/></clipPath>`);return `<g clip-path="url(#${cid}${j})">${f.join('')}</g>`;});
  if(!ALL&&layers.front.length){
    defs.push(`<clipPath id="${cid}">${hulls.slice(0,scene.length).map(h=>`<polygon points="${grow(h)}"/>`).join('')}</clipPath><clipPath id="${cid}x">${hulls.slice(0,scene.length).map(h=>`<polygon points="${exact(h)}"/>`).join('')}</clipPath>`);
    layers.front=[`<g clip-path="url(#${cid})">${layers.front.join('')}</g>`];}
  return {defs:defs.join(''),back:layers.back.join(''),front:layers.front.join(''),fronts:fr,hulls:hulls.slice(0,scene.length)};}

return {MM,V,rotR,matAxis,mv,mm,I3,MIR,mirM,axisAngle,MOVE_AX,MOVE_RE,moveInfo,DIGITS,FINGERS,digitBase,solveDigit,frame,frameMul,
  FACE_N,contactPt,contactTarget,tipOff,HOME,BRACE,boxPen,fitGrip,rig,buildHand,sceneBoxes,inFront,handsSVG,TONES,LINE,GLOVE,GLOVE_DEF,gloveSet};
})();
if(typeof module!=='undefined')module.exports=HANDS;
