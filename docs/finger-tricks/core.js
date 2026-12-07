// Finger-trick hands: a prototype rig for Twistwright. Pure, no DOM.
// Units: cube units (a 56 mm cube is 3 units, so 1 unit = 18.67 mm). Axes as js/draw.js:
// x right (R), y up (U), z toward the viewer (F). Cubies at -1, 0, 1; the surface at 1.5.
'use strict';
const MM=3/56;
const V={
  add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},
  lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const D2R=Math.PI/180;
// Turn p about the unit axis n by rad radians, right-hand rule.
function rotR(p,n,rad){const c=Math.cos(rad),s=Math.sin(rad),d=V.dot(n,p),x=V.cross(n,p);
  return [p[0]*c+x[0]*s+n[0]*d*(1-c),p[1]*c+x[1]*s+n[1]*d*(1-c),p[2]*c+x[2]*s+n[2]*d*(1-c)];}
function matAxis(n,rad){return [0,1,2].map(i=>rotR([0,1,2].map(j=>+(i===j)),n,rad)).reduce((m,col,j)=>{for(let i=0;i<3;i++)m[i][j]=col[i];return m;},[[0,0,0],[0,0,0],[0,0,0]]);}
const mv=(M,p)=>[M[0][0]*p[0]+M[0][1]*p[1]+M[0][2]*p[2],M[1][0]*p[0]+M[1][1]*p[1]+M[1][2]*p[2],M[2][0]*p[0]+M[2][1]*p[1]+M[2][2]*p[2]];
const mm=(A,B)=>A.map((r,i)=>[0,1,2].map(j=>A[i][0]*B[0][j]+A[i][1]*B[1][j]+A[i][2]*B[2][j]));
const I3=[[1,0,0],[0,1,0],[0,0,1]];
const MIR=p=>[-p[0],p[1],p[2]];                 // the left hand lives in the right hand's mirror
const mirM=M=>M.map((r,i)=>r.map((v,j)=>v*((i===0)!==(j===0)?-1:1)));

// ===== The cube =====
// Each move: the axis it turns about (its face's outward normal), the layers (coordinate along
// that axis), and the angle: a clockwise quarter seen from that face is -90° about the normal.
const MOVE_AX={R:[1,0,0],L:[-1,0,0],U:[0,1,0],D:[0,-1,0],F:[0,0,1],B:[0,0,-1],M:[-1,0,0],E:[0,-1,0],S:[0,0,1],x:[1,0,0],y:[0,1,0],z:[0,0,1]};
function moveInfo(m){const f=m[0],ax=MOVE_AX[f];if(!ax)return null;const q=m.includes('2')?2:1,pr=m.includes("'");
  const layers=/[xyz]/.test(f)?[-1,0,1]:/[MES]/.test(f)?[0]:[1];   // along the normal
  return {face:f,ax,layers,rad:-(pr?-1:1)*q*Math.PI/2,quarters:q,prime:pr};}
const inLayer=(p,mi)=>mi.layers.includes(Math.round(V.dot(p,mi.ax)));
const COLOR_N=[[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]]; // W R G Y O B as U R F D L B
function newCube(){const cs=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
  const p=[x,y,z],st=[];COLOR_N.forEach((n,c)=>{if(V.dot(n,p)===1)st.push({n:n.slice(),c});});cs.push({p,st});}return cs;}
function applyMove(cube,m){const mi=moveInfo(m);if(!mi)return;const R=matAxis(mi.ax,mi.rad);
  for(const c of cube)if(inLayer(c.p,mi)){c.p=mv(R,c.p).map(Math.round);for(const s of c.st)s.n=mv(R,s.n).map(Math.round);}}

// ===== The hand =====
// Bone lengths: Buryanov & Kotiuk 2010 (X-ray means, mm), the fingertip's soft tissue added to the
// distal bone. Radii from DIP widths (Shirato 2017), tapering to the tip. Bases in the hand frame
// (a: wrist to knuckles, b: toward the thumb, n: out of the palm), mm from the wrist center.
const DIGITS={
  thumb: {base:[26,22,12],L:[46.2,31.6,27.4],r:[12.5,10.5,9.5],k:1.15,phi:[-15,50],th:[0,62],abd:38},
  index: {base:[92,26,0], L:[39.8,22.4,19.6],r:[9.4,8.2,7.4],k:2/3,phi:[-25,90],th:[0,105],abd:22,splay:9},
  middle:{base:[95,7,-2], L:[44.6,26.3,21.4],r:[9.6,8.4,7.6],k:2/3,phi:[-25,90],th:[0,107],abd:18,splay:0},
  ring:  {base:[89,-12,-2],L:[41.4,25.7,21.3],r:[9.0,8.0,7.3],k:2/3,phi:[-25,90],th:[0,107],abd:20,splay:-8},
  pinky: {base:[79,-29,0],L:[32.7,18.1,19.7],r:[8.0,7.2,6.6],k:2/3,phi:[-25,90],th:[0,104],abd:19,splay:-17}};
const FINGERS=['thumb','index','middle','ring','pinky'];
// The direction a digit points at rest, and the way it curls, in the hand frame.
function digitDirs(name,F){const g=DIGITS[name];
  if(name==='thumb'){const d=V.norm(V.add(V.add(V.mul(F.a,0.5),V.mul(F.b,0.72)),V.mul(F.n,0.48)));
    let f=V.add(V.mul(F.b,-0.55),V.mul(F.n,0.82));f=V.norm(V.sub(f,V.mul(d,V.dot(f,d))));return {d,f};}
  // spread toward the thumb is a turn about -n (a x n = b for a right hand)
  return {d:rotR(F.a,V.mul(F.n,-1),g.splay*D2R),f:F.n};}
function digitBase(name,F){const b=DIGITS[name].base;return V.add(F.w,V.add(V.mul(F.a,b[0]*MM),V.add(V.mul(F.b,b[1]*MM),V.mul(F.n,b[2]*MM))));}
// Planar chain: three links, the last joint tied to the middle one (k), solved for a point (x,y).
function planar(L,k,phiL,thL,x,y){const e=a=>[Math.cos(a),Math.sin(a)];
  const tip=th=>{const a=e(th),b=e(th*(1+k));return [L[0]+L[1]*a[0]+L[2]*b[0],L[1]*a[1]+L[2]*b[1]];};
  const chord=th=>Math.hypot(...tip(th));const t0=thL[0]*D2R,t1=thL[1]*D2R;
  const r=Math.min(chord(t0),Math.max(chord(t1),Math.hypot(x,y)));let lo=t0,hi=t1;
  for(let i=0;i<32;i++){const m=(lo+hi)/2;if(chord(m)>r)lo=m;else hi=m;}
  const th=(lo+hi)/2,q=tip(th);let phi=Math.atan2(y,x)-Math.atan2(q[1],q[0]);
  phi=Math.max(phiL[0]*D2R,Math.min(phiL[1]*D2R,phi));
  const p1=e(phi).map(v=>v*L[0]),a2=e(phi+th),p2=[p1[0]+L[1]*a2[0],p1[1]+L[1]*a2[1]],a3=e(phi+th*(1+k)),p3=[p2[0]+L[2]*a3[0],p2[1]+L[2]*a3[1]];
  return {pts:[[0,0],p1,p2,p3],phi:phi/D2R,th:th/D2R};}
// One digit to a target point (world, the right hand's space). Returns its four joints.
function solveDigit(name,F,T){const g=DIGITS[name],base=digitBase(name,F),{d:d0,f}=digitDirs(name,F);
  const L=g.L.map(v=>v*MM);const v=V.sub(T,base),vp=V.sub(v,V.mul(f,V.dot(v,f)));
  let ab=Math.atan2(V.dot(V.cross(d0,vp),f),V.dot(d0,vp));const lim=g.abd*D2R;ab=Math.max(-lim,Math.min(lim,ab));
  const d=rotR(d0,f,ab),s=planar(L,g.k,g.phi,g.th,V.dot(v,d),V.dot(v,f));
  const pts=s.pts.map(p=>V.add(base,V.add(V.mul(d,p[0]),V.mul(f,p[1]))));
  return {pts,err:V.len(V.sub(pts[3],T)),phi:s.phi,th:s.th,ab:ab/D2R};}
// The hand frame from a wrist point and two directions; b = a x n for a right hand.
function frame(w,a,n){a=V.norm(a);n=V.norm(V.sub(n,V.mul(a,V.dot(n,a))));return {w,a,n,b:V.cross(a,n)};}
function frameMul(M,F){return {w:mv(M,F.w),a:mv(M,F.a),n:mv(M,F.n),b:mv(M,F.b)};}

// ===== Contacts =====
// A contact is a point on the cube's surface: a face and two numbers across it, -1.5 to 1.5.
// The fingertip's end sits off the surface by most of its radius.
const FACE_N={U:[0,1,0],D:[0,-1,0],R:[1,0,0],L:[-1,0,0],F:[0,0,1],B:[0,0,-1]};
function contactPt(c){if(c.p)return {p:c.p,n:c.n};const n=FACE_N[c.f];return {p:[c.x??n[0]*1.5,c.y??n[1]*1.5,c.z??n[2]*1.5].map((v,i)=>n[i]?n[i]*1.5:v),n};}
const tipOff=name=>DIGITS[name].r[2]*MM*0.85;
// Home grip, right hand (the left mirrors it): thumb on the front, low on the right column; index on
// top near the back; middle and ring on the back; pinky under the cube. The onboarding's hold page
// puts its pads in the same places (ST_FINGERS in js/start.js).
const HOME={thumb:{f:'F',x:0.95,y:-0.55},index:{f:'U',x:0.85,z:-0.9},middle:{f:'B',x:0.75,y:0.35},
  ring:{f:'B',x:0.8,y:-0.6},pinky:{f:'D',x:0.85,z:-0.55}};
function contactTarget(name,c){const {p,n}=contactPt(c);return V.add(p,V.mul(n,tipOff(name)));}

// ===== Grip fitter =====
// Find the wrist (place and turn) that lets every fingertip reach its contact with joints in
// comfortable ranges and nothing inside the cube. Coordinate descent from a guess; run once.
function boxPen(p,r){const q=p.map(v=>Math.abs(v)-1.5-r);const out=Math.max(...q);return out<0?-out:0;}
function handCost(F,targets){let c=0;
  for(const name of FINGERS){const s=solveDigit(name,F,targets[name]);c+=40*s.err*s.err;
    const g=DIGITS[name];c+=0.0004*Math.pow(s.phi-(name==='thumb'?15:35),2)+0.0003*Math.pow(s.th-(name==='thumb'?25:45),2)+0.0006*s.ab*s.ab;
    for(let i=0;i<3;i++)for(const t of [0.25,0.5,0.75]){const p=V.lerp(s.pts[i],s.pts[i+1],t);c+=60*Math.pow(boxPen(p,g.r[i]*MM*0.9),2);}}
  for(const name of FINGERS)c+=80*Math.pow(boxPen(digitBase(name,F),0.55),2);
  c+=80*Math.pow(boxPen(F.w,1.2),2);
  return c;}
function fitGrip(guess,targets,iters=900){let p=[...guess.w,0,0,0];const base=frame(guess.w,guess.a,guess.n);
  const build=q=>{const om=[q[3],q[4],q[5]],ang=V.len(om),R=ang>1e-9?matAxis(V.mul(om,1/ang),ang):I3;
    const F=frameMul(R,{w:[0,0,0],a:base.a,n:base.n,b:base.b});F.w=[q[0],q[1],q[2]];return F;};
  let best=handCost(build(p),targets),step=[0.4,0.4,0.4,0.15,0.15,0.15];
  for(let it=0;it<iters;it++){let moved=false;
    for(let i=0;i<6;i++)for(const s of [1,-1]){const q=p.slice();q[i]+=s*step[i];const c=handCost(build(q),targets);if(c<best){best=c;p=q;moved=true;}}
    if(!moved){step=step.map(v=>v*0.6);if(step[0]<1e-3)break;}}
  return {F:build(p),cost:best};}

// ===== Tricks =====
// A trick says which hand and digit turns a move, and where the digit meets the cube at the start
// (in the right hand's space; a left-hand trick is written as its mirror). 'wrist': the whole hand
// turns with the layer it holds. 'flick'/'push': one digit drives the layer, then lets go.
// Where a digit meets a layer: often on an edge of the cube, the pad's normal between two faces.
const EDGE=(p,n)=>({p,n:V.norm(n)});
const TRICKS={
  R:  {hand:'R',kind:'wrist',say:'Right wrist turns the right layer up.'},
  "R'":{hand:'R',kind:'wrist',say:'Right wrist turns the right layer down.'},
  R2: {hand:'R',kind:'wrist',say:'Right wrist, a half turn.'},
  L:  {hand:'L',kind:'wrist',say:'Left wrist turns the left layer down.'},
  "L'":{hand:'L',kind:'wrist',say:'Left wrist turns the left layer up.'},
  L2: {hand:'L',kind:'wrist',say:'Left wrist, a half turn.'},
  // U: the right index's pad on the back of the top-right-back corner pushes it toward you. From
  // the thumb-down grip the index lies on the top front instead: it pushes the front-right corner
  // to the left, which is a U too.
  U:  [{hand:'R',kind:'flick',digit:'index',at:EDGE([0.8,1.5,-1.5],[0,0.55,-1]),follow:0.55,say:'Right index pushes the back-right corner of the top layer toward you.'},
       {hand:'R',kind:'push',digit:'index',at:EDGE([1.5,1.5,1.0],[1,0.6,0.25]),follow:0.5,cost:0.3,say:'Right index pushes the front-right corner of the top layer to the left.'}],
  "U'":{hand:'L',kind:'flick',digit:'index',at:EDGE([0.8,1.5,-1.5],[0,0.55,-1]),follow:0.55,say:'Left index pushes the back-left corner of the top layer toward you.'},
  U2: {hand:'R',kind:'double',digits:['index','middle'],at:EDGE([0.8,1.5,-1.5],[0,0.55,-1]),at2:EDGE([0.75,1.2,-1.5],[0,0.2,-1]),follow:0.5,follow2:0.28,say:'Double flick: right index, then right middle, from the same corner.'},
  "U2'":{hand:'L',kind:'double',digits:['index','middle'],at:EDGE([0.8,1.5,-1.5],[0,0.55,-1]),at2:EDGE([0.75,1.2,-1.5],[0,0.2,-1]),follow:0.5,follow2:0.28,say:'Left double flick: index, then middle.'},
  "D'":{hand:'R',kind:'flick',digit:'ring',at:EDGE([0.75,-1.2,-1.5],[0,-0.2,-1]),follow:0.35,say:'Right ring pushes the back-right of the bottom layer toward you.'},
  D:  {hand:'L',kind:'flick',digit:'ring',at:EDGE([0.75,-1.2,-1.5],[0,-0.2,-1]),follow:0.35,say:'Left ring pushes the back-left of the bottom layer toward you.'},
  // F: from the thumb-down grip (after R'), the right index lies on the top front; it pushes down.
  F:  {hand:'R',kind:'push',digit:'index',at:EDGE([1.05,1.5,1.5],[0,1,0.6]),follow:0.5,say:'Right index pushes down on the top-front-right corner.'},
  "F'":{hand:'R',kind:'push',digit:'thumb',at:EDGE([1.05,-1.0,1.5],[0,-0.2,1]),follow:0.5,say:'Right thumb pushes the front layer up at its bottom right.'},
};
// Every trick that can turn a move (a list: the compiler picks by the grip the hand is in).
function tricksFor(m){const t=TRICKS[m];return !t?[]:Array.isArray(t)?t:[t];}

