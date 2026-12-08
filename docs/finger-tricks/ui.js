// The prototype's stage: presets, play, step, speed, view, see-through hands, drag to look around.
'use strict';
(function(){
const $=s=>document.querySelector(s);
// A small element builder: text goes in as text, never as markup.
function el(tag,attrs={},...kids){const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
  for(const k of kids)e.append(k);return e;}
const PRESETS=[
  {id:'home',name:'Home grip',alg:''},
  {id:'R',name:'R',alg:'R'},{id:'Rp',name:"R'",alg:"R'"},{id:'U',name:'U',alg:'U'},{id:'Up',name:"U'",alg:"U'"},
  {id:'U2',name:'U2',alg:'U2'},{id:'D',name:'D',alg:'D'},{id:'F',name:'F',alg:"R' F R"},{id:'Fp',name:"F'",alg:"F'"},
  {id:'sexy',name:'Sexy move',alg:"R U R' U'"},{id:'sledge',name:'Sledgehammer',alg:"R' F R F'"},
  {id:'sune',name:'Sune',alg:"R U R' U R U2 R'"},{id:'anti',name:'Antisune',alg:"R U2 R' U' R U' R'"},
  {id:'tperm',name:'T perm',alg:"R U R' U' R' F R2 U' R' U' R U R' F'"}];
const VIEWS={front:{yaw:-12,pitch:20},above:{yaw:0,pitch:45},iso:{yaw:-32,pitch:28},back:{yaw:-150,pitch:22},under:{yaw:-20,pitch:-38}};
const FINGER_ABBR={thumb:'T',index:'I',middle:'M',ring:'R',pinky:'P'};
const S={rig:null,prog:null,t:0,playing:true,speed:1,view:{...VIEWS.front},clear:false,last:0,preset:'sexy',alg:"R U R' U'"};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const parser=new DOMParser();
// A grip's name: the hand's turn from home, in quarters about its own face.
function gripName(side,w){const thumb=w===0?'on the front':(side==='R'?(w>0?'on the bottom':'on top'):(w>0?'on top':'on the bottom'));return `thumb ${thumb}`;}
// The fingering of a move, in the wiki's letters: W the wrist, I M R P T the digits; small for the left hand.
function fingering(st){if(st.kind==='regrip')return 'regrip';const tr=st.trick;if(!tr)return '·';
  const f=tr.kind==='wrist'?'W':(tr.kind==='double'?tr.digits:[tr.digit]).map(d=>FINGER_ABBR[d]).join('');return tr.hand==='L'?f.toLowerCase():f;}
function load(alg){S.alg=alg;S.prog=chooseStart(S.rig,alg);S.t=0;S.playing=!reduce&&S.prog.steps.length>1;drawTiles();draw();syncPlay();}
function drawTiles(){const box=$('#ftMoves');const steps=S.prog.steps.filter(s=>s.kind!=='end');
  if(!steps.length)box.replaceChildren(el('span',{class:'muted small'},'No moves. Both hands rest in home grip.'));
  else box.replaceChildren(...steps.map(st=>{const rg=st.kind==='regrip',pr=!rg&&st.move.includes("'");
    return el('button',{class:'mtile'+(pr?' prime':'')+(rg?' rg':''),'data-i':String(S.prog.steps.indexOf(st)),title:rg?'Show the regrip':'Show '+st.move},
      el('b',{},rg?'↺':st.move),el('span',{},fingering(st)));}));
  const s=S.prog.start;$('#ftGrip').textContent=`Start: right ${gripName('R',s.R)}, left ${gripName('L',s.L)}. Regrips: ${S.prog.regrips}.`;}
function draw(){const fr=frameAt(S.rig,S.prog,S.t),svg=$('#ftSvg');
  // the scene is made here from numbers and class names alone
  const doc=parser.parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${renderScene(fr,S.view,{scale:50,cx:300,cy:236})}</svg>`,'image/svg+xml');
  svg.replaceChildren(...doc.documentElement.childNodes);
  svg.classList.toggle('clear',S.clear);
  $('#ftSay').textContent=fr.say||(S.prog.steps.length>1?' ':'Home grip: thumbs on the front, index fingers on top, middle and ring fingers on the back, pinkies under the cube.');
  const cur=S.prog.steps.indexOf(fr.step);document.querySelectorAll('#ftMoves .mtile').forEach(b=>b.classList.toggle('on',+b.dataset.i===cur&&fr.step.kind!=='end'));}
function syncPlay(){const b=$('#ftPlay');b.textContent=S.playing?'Pause':'Play';b.setAttribute('aria-pressed',String(S.playing));}
function tick(now){const dt=Math.min(0.1,(now-(S.last||now))/1000);S.last=now;
  if(S.playing&&S.prog){S.t+=dt*S.speed*1.45;if(S.t>=S.prog.total)S.t=0;draw();}
  requestAnimationFrame(tick);}
function stepTo(dir){S.playing=false;syncPlay();const st=S.prog.steps;let i=st.findIndex(s=>S.t>=s.t0&&S.t<s.t0+s.dur);if(i<0)i=st.length-1;
  i=Math.max(0,Math.min(st.length-1,i+dir));S.t=st[i].t0+st[i].dur*(st[i].kind==='end'?0:0.55);draw();}
function init(){S.rig=makeRig();
  $('#ftPresets').replaceChildren(...PRESETS.map(p=>el('button',{class:'chip','data-p':p.id,'aria-pressed':String(p.id===S.preset),title:'Show '+p.name+(p.alg?': '+p.alg:'')},p.name)));
  $('#ftPresets').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const p=PRESETS.find(x=>x.id===b.dataset.p);S.preset=p.id;
    document.querySelectorAll('#ftPresets .chip').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#ftAlg').value=p.alg;$('#ftErr').textContent='';load(p.alg);});
  $('#ftAlgForm').addEventListener('submit',e=>{e.preventDefault();const v=$('#ftAlg').value;const bad=parseAlg(v).filter(m=>!MOVE_RE.test(m));
    $('#ftErr').textContent=bad.length?`Not a move: ${bad.join(' ')}. Use U D R L F B with ' or 2.`:'';
    document.querySelectorAll('#ftPresets .chip').forEach(x=>x.setAttribute('aria-pressed','false'));load(v);});
  $('#ftPlay').onclick=()=>{S.playing=!S.playing;syncPlay();};
  $('#ftPrev').onclick=()=>stepTo(-1);$('#ftNext').onclick=()=>stepTo(1);
  $('#ftMoves').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;const st=S.prog.steps[+b.dataset.i];S.playing=false;syncPlay();S.t=st.t0+st.dur*0.55;draw();});
  $('#ftSpeed').addEventListener('change',e=>{S.speed=+e.target.value;});
  $('#ftView').addEventListener('change',e=>{S.view={...VIEWS[e.target.value]};draw();});
  $('#ftClear').addEventListener('change',e=>{S.clear=e.target.checked;draw();});
  // drag to look around; a double click puts the view back
  const svg=$('#ftSvg');let drag=null;
  svg.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,v:{...S.view}};svg.setPointerCapture(e.pointerId);});
  svg.addEventListener('pointermove',e=>{if(!drag)return;S.view={yaw:drag.v.yaw+(e.clientX-drag.x)*0.5,pitch:Math.max(-85,Math.min(85,drag.v.pitch+(e.clientY-drag.y)*0.5))};draw();});
  svg.addEventListener('pointerup',()=>{drag=null;});svg.addEventListener('pointercancel',()=>{drag=null;});
  svg.addEventListener('dblclick',()=>{S.view={...VIEWS[$('#ftView').value]};draw();});
  $('#ftAlg').value=S.alg;load(S.alg);
  if(reduce){S.t=S.prog.steps[0].t0+S.prog.steps[0].dur*0.55;draw();}
  requestAnimationFrame(tick);}
init();
})();
