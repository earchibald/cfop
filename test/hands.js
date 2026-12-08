// The hands of the Fingers tab (js/hands.js, js/fingering.js): the move table, the fitted home grip
// (every fingertip on the cube's surface, none in it), the mirror of a move, the fingering of the
// triggers (the sexy move from home grip with no regrip, Sune from the thumb on the bottom), a
// driving fingertip within 12 mm of its place through every trigger and the 21 PLLs, a plan from a
// list of moves that keeps one step per move, a start grip named by the caller, the two layers of
// the picture.
const assert=require('assert');
const run=require('./vm-load')('js/engine.js','js/algs.js','js/hands.js','js/fingering.js');
const j=code=>JSON.parse(run(`JSON.stringify(${code})`));
// ---- moves ----
const mi=j(`['R',"U'",'r','M2','x','Q'].map(m=>HANDS.moveInfo(m))`);
assert.strictEqual(mi[0].face,'R');assert.ok(mi[1].prime&&mi[1].face==='U');assert.ok(mi[2].wide,'r is wide');assert.strictEqual(mi[3].quarters,2);assert.ok(mi[4]&&!mi[5],'x is a move, Q is none');
assert.deepStrictEqual(j(`["R","R'","U","U'","L2","M","x","F'"].map(FINGERING.mirrorMove)`),["L'","L","U'","U","R2","M","x","F"],'the mirror of each move');
// ---- the home grip ----
const home=j(`(function(){var R=HANDS.rig(),h=HANDS.buildHand('R',R.FH,R.home,null,R.elbow,R.press),o={};for(const n of Object.keys(h.digits)){var d=h.digits[n],p=d.pts[d.pts.length-1];o[n]={err:d.err/HANDS.MM,tip:p};}return o;})()`);
assert.deepStrictEqual(Object.keys(home).sort(),['index','middle','pinky','ring','thumb'],'five digits');
for(const [n,d] of Object.entries(home)){assert.ok(d.err<4,`${n} reaches its place in home grip (${d.err.toFixed(1)} mm)`);
  const out=Math.max(...d.tip.map(Math.abs));assert.ok(out>1.5-0.02,`${n}'s tip is not in the cube (${out.toFixed(2)})`);}
assert.ok(home.thumb.tip[2]>1.4,'the thumb on the front');assert.ok(home.middle.tip[2]<-1.4&&home.ring.tip[2]<-1.4,'middle and ring behind');assert.ok(home.pinky.tip[1]<-1.4,'the pinky under');
// ---- fingering ----
const fg=alg=>j(`(function(){var p=FINGERING.plan(${JSON.stringify(alg)});return {start:p.start,regrips:p.regrips,l:FINGERING.fingering(p).map(f=>f.letters)};})()`);
const sexy=fg("R U R' U'");assert.deepStrictEqual(sexy.start,{R:0,L:0},'the sexy move starts in home grip');assert.strictEqual(sexy.regrips,0,'with no regrip');assert.deepStrictEqual(sexy.l,['W','i','W','i'],'wrist, left index, wrist, left index');
const lsexy=fg("L' U' L U");assert.strictEqual(lsexy.regrips,0);assert.deepStrictEqual(lsexy.l,['w','I','w','I'],'the left sexy move is its mirror');
const sune=fg("R U R' U R U2 R'");assert.strictEqual(sune.start.R,1,'Sune starts with the right thumb on the bottom');assert.strictEqual(sune.regrips,0);
assert.deepStrictEqual(fg("R' F R F'").l,['W','I','W','T'],'the sledgehammer');
// ---- reach ----
const reach=j(`(function(){var algs=["R U R' U'","L' U' L U","R' F R F'","L F' L' F","R U R' U R U2 R'","L' U' L U' L' U2 L","R U2 R' U' R U' R'","L' U2 L U L' U L","D D'","U2 U2","M' M'","M2 M2","F F'"].concat(PLL_FULL.map(p=>p.alg)),out=[];
  for(const alg of algs){var prog=FINGERING.plan(alg),worst=0,none=[];for(const st of prog.steps){if(st.kind!=='move')continue;if(!st.trick){none.push(st.move);continue;}
    for(let f=0.05;f<1;f+=0.1){var fr=FINGERING.frameAt(prog,st.t0+st.dur*f);fr.hands.forEach(function(h){for(const n of HANDS.FINGERS)if(String(h.active||'').split(',').includes(n)&&h.err[n]>worst)worst=h.err[n];});}}
    out.push({alg:alg,mm:worst/HANDS.MM,regrips:prog.regrips,none:none});}return out;})()`);
assert.strictEqual(reach.length,13+21,'the triggers and the 21 PLLs');
for(const r of reach){assert.ok(r.mm<12,`${r.alg}: a driving fingertip is ${r.mm.toFixed(1)} mm off`);assert.ok(r.regrips<=5,`${r.alg}: ${r.regrips} regrips`);assert.ok(r.none.every(m=>/^[yz]/.test(m)),`${r.alg}: no trick for ${r.none}`);}
// ---- a list of moves, a start grip ----
const list=j(`(function(){var p=FINGERING.plan(['R','Q','U']);return p.steps.filter(s=>s.kind==='move').map(s=>[s.index,s.move,!!s.trick]);})()`);
assert.deepStrictEqual(list,[[0,'R',true],[1,'Q',false],[2,'U',true]],'one step per move of a list; a move the hands do not know has no trick');
assert.strictEqual(j(`FINGERING.frameAt(FINGERING.plan(['R','Q','U']),FINGERING.timeOf(FINGERING.plan(['R','Q','U']),1,0.5)).hands.length`),2,'and a frame in it has both hands');
assert.deepStrictEqual(j(`FINGERING.plan('',{R:1,L:0}).start`),{R:1,L:0},'a start grip named by the caller');
const t=j(`(function(){var p=FINGERING.plan("R U R' U'");return [FINGERING.timeOf(p,0,0),FINGERING.timeOf(p,1,0),FINGERING.timeOf(p,3,1),p.total];})()`);
assert.ok(t[0]<t[1]&&t[1]<t[2]&&t[2]<=t[3],'time runs with the moves');
// ---- the picture ----
const svg=j(`(function(){var p=FINGERING.plan("R U R' U'"),fr=FINGERING.frameAt(p,FINGERING.timeOf(p,0,0.5)),a=-32*Math.PI/180,b=28*Math.PI/180;
  var cam=function(q){var x=q[0]*Math.cos(a)+q[2]*Math.sin(a),z=-q[0]*Math.sin(a)+q[2]*Math.cos(a);return [x,q[1]*Math.cos(b)-z*Math.sin(b),q[1]*Math.sin(b)+z*Math.cos(b)];};
  return HANDS.handsSVG(fr.hands,{cam:cam,scale:50,cx:200,cy:185,turn:fr.turn,lw:1.3,id:'t'});})()`);
assert.ok(/class="hand handR"/.test(svg.back+svg.front)&&/class="hand handL"/.test(svg.back+svg.front),'both hands drawn');
assert.ok(svg.back.length>200&&svg.front.length>200,'a part behind the cube and a part in front');assert.ok(!/NaN|undefined/.test(svg.defs+svg.back+svg.front),'no bad numbers');
// ---- the gloves ----
assert.ok(!/hnail/.test(svg.back+svg.front),'no nails');
const gl=j(`(function(){var d={...HANDS.GLOVE},bad={...HANDS.gloveSet({glove:'red',tip:7})},set={...HANDS.gloveSet({glove:'#808080',tip:'#FF00FF'})};
  var p=FINGERING.plan("R U R' U'"),fr=FINGERING.frameAt(p,0),cam=function(q){return [q[0],q[1]*0.9-q[2]*-0.44,q[1]*-0.44+q[2]*0.9];};
  var s=HANDS.handsSVG(fr.hands,{cam:cam,scale:50,cx:200,cy:185,turn:fr.turn,id:'g'});HANDS.gloveSet(null);return {d:d,bad:bad,set:set,pic:s.back+s.front,back:{...HANDS.GLOVE}};})()`);
assert.deepStrictEqual(gl.d,{glove:'#7a8094',tip:'#40d6ce'},'the gloves\' two colors at the start');assert.deepStrictEqual(gl.bad,gl.d,'a color that is no #rrggbb is the default');
assert.deepStrictEqual(gl.set,{glove:'#808080',tip:'#ff00ff'},'two colors set');assert.deepStrictEqual(gl.back,gl.d,'and put back');
assert.ok(/fill="#([0-9a-f]{2})00\1"/.test(gl.pic),'the fingertips\' pads in their color');assert.ok(/fill="#([0-9a-f]{2})\1\1"/.test(gl.pic),'the glove in its color');
assert.ok(!/<path[^>]*fill="#[0-9a-f]{6}"[^>]*opacity/.test(gl.pic),'no see-through fill on a hand');
// ---- the forearm ----
// At home it points at the elbow. In a wrist turn it goes with the hand (it did not: the hand folded off it), it is
// one tube of ovals, and the knuckles draw no line of their own inside the hand.
const arm=j(`(function(){var R=HANDS.rig(),V=HANDS.V,dir=function(h){return V.norm(V.sub(h.armAx[1],h.armAx[0]));},h0=HANDS.buildHand('R',R.FH,R.home,null,R.elbow,R.press);
  var p=FINGERING.plan("R U R' U'"),far=0,jump=0,last=null;
  for(var i=0;i<=40;i++){var h=FINGERING.frameAt(p,FINGERING.timeOf(p,0,i/40)).hands[0],d=dir(h),a=Math.acos(Math.min(1,V.dot(d,dir(h0))))*180/Math.PI;if(a>far)far=a;
    if(last){var s=Math.acos(Math.min(1,V.dot(d,last)))*180/Math.PI;if(s>jump)jump=s;}last=d;}
  return {home:V.dot(dir(h0),V.norm(V.sub(R.elbow,h0.armAx[0]))),far:far,jump:jump,n:h0.arm.length,rim:h0.arm[0].rim.length,side:FINGERING.frameAt(p,0).hands[0].side,
    inner:h0.palm.filter(function(s){return s.inner;}).length};})()`);
assert.strictEqual(arm.side,'R');assert.ok(arm.home>0.999,'in the home grip the forearm points at the elbow');
assert.ok(arm.far>35,'in a wrist turn the forearm goes with the hand: '+arm.far.toFixed(0)+' degrees');assert.ok(arm.jump<12,'and it does not jump: '+arm.jump.toFixed(1)+' degrees in a step');
assert.strictEqual(arm.n,6,'the forearm is six stations');assert.strictEqual(arm.rim,24,'each an oval');
assert.strictEqual(arm.inner,8,'four knuckles, three webs and the thumb\'s knuckle draw no line inside the hand');
// ---- a layer part way through its turn hides only what it covers (1.92.1) ----
// The left hand never comes over the right layer in the front view: through R2 its parts over the cube are the same as with the layer at rest.
{const same=j(`(function(){var c=Math.cos,s=Math.sin,ya=-12*Math.PI/180,pi=20*Math.PI/180,cam=function(p){var x=p[0]*c(ya)+p[2]*s(ya),z=-p[0]*s(ya)+p[2]*c(ya);return [x,p[1]*c(pi)-z*s(pi),p[1]*s(pi)+z*c(pi)];};
  var p=FINGERING.plan('R2',{R:0,L:0}),bad=[];for(var u=0.02;u<1;u+=0.01){var fr=FINGERING.frameAt(p,FINGERING.timeOf(p,0,u)),L=fr.hands.filter(function(h){return h.side==='L';});
    var o={cam:cam,scale:50,cx:200,cy:185,lw:1.3,id:'t'},a=HANDS.handsSVG(L,Object.assign({turn:fr.turn},o)).front,b=HANDS.handsSVG(L,o).front;if(a!==b)bad.push(+u.toFixed(2));}
  return bad;})()`);
  assert.deepStrictEqual(same,[],'the hand that holds keeps every part over the cube through R2: '+same);}
// ---- wide turns (1.92.2): r, r', l, l' are wrist turns of two layers, and no fingertip of the hand that holds is on a layer that turns ----
{const wide=j(`['r',"r'",'l',"l'"].map(function(m){var p=FINGERING.plan(m,{R:0,L:0}),st=p.steps.find(function(s){return s.kind==='move';}),bad=[];
  for(var u=0.1;u<0.95;u+=0.05){var fr=FINGERING.frameAt(p,FINGERING.timeOf(p,0,u)),o=fr.hands.find(function(h){return h.side!==st.trick.hand;});
    HANDS.FINGERS.forEach(function(n){var x=o.digits[n].pts[3][0];if(st.trick.hand==='R'?x>-0.5:x<0.5)bad.push(n+'@'+u.toFixed(2));});}
  return {m:m,kind:st.trick&&st.trick.kind,hand:st.trick&&st.trick.hand,layers:st.mi.layers.length,bad:bad};})`);
  for(const w of wide){assert.strictEqual(w.kind,'wrist',w.m+' is a wrist turn');assert.strictEqual(w.hand,w.m[0]==='r'?'R':'L',w.m+' by its own hand');assert.strictEqual(w.layers,2,w.m+' turns two layers');
    assert.deepStrictEqual(w.bad,[],w.m+': the hand that holds keeps its fingertips off the layers that turn: '+w.bad);}}
console.log('hands: the moves, the home grip, the mirror, the fingering of the triggers, reach under 12 mm on '+reach.length+' algorithms, a list of moves, a start grip, the picture, the gloves, the forearm ok');
