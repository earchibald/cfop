// Draw a scene: the cube, a layer part way through a turn, two hands. Pure: returns SVG text.
'use strict';
function camOf(view){const a=view.yaw*Math.PI/180,b=view.pitch*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  return p=>{const x1=p[0]*ca+p[2]*sa,z1=-p[0]*sa+p[2]*ca;return [x1,p[1]*cb-z1*sb,p[1]*sb+z1*cb];};}
// The cube as boxes (center, axes, half sizes): the still part in runs of layers, the turning slab.
function sceneBoxes(turn){const all={c:[0,0,0],ax:[[1,0,0],[0,1,0],[0,0,1]],h:[1.5,1.5,1.5]};if(!turn||!turn.rad)return [all];
  const mi=turn.mi,k=mi.ax.findIndex(v=>v!==0),sgn=mi.ax[k],R=matAxis(mi.ax,turn.rad),out=[];
  const moving=c=>mi.layers.includes(c*sgn);let run=[];
  const flush=(mov)=>{if(!run.length)return;const lo=run[0]-0.5,hi=run[run.length-1]+0.5,c=[0,0,0],h=[1.5,1.5,1.5];c[k]=(lo+hi)/2;h[k]=(hi-lo)/2;
    let b={c,ax:[[1,0,0],[0,1,0],[0,0,1]],h};if(mov)b={c:mv(R,c),ax:b.ax.map(a=>mv(R,a)),h};out.push(b);run=[];};
  let cur=null;for(const c of [-1,0,1]){const m=moving(c);if(cur!==null&&m!==cur)flush(cur);cur=m;run.push(c);}flush(cur);return out;}
// A point is in front of a convex box when it lies beyond one of the box's faces that look at the
// camera: the ray to the camera then never enters the box. Otherwise the box can hide it.
function inFront(p,boxes,cam,pad){for(const b of boxes){let ok=false;
  for(let i=0;i<3&&!ok;i++)for(const s of [1,-1]){const n=V.mul(b.ax[i],s);if(cam(n)[2]<=0)continue;if(V.dot(V.sub(p,b.c),n)>b.h[i]-pad){ok=true;break;}}
  if(!ok)return false;}return true;}
const f1=v=>v.toFixed(1);
// The hands' grays, far to near, as r g b: plain, the driving finger, a hand that turns its wrist.
const HAND_TONES={hf:[[104,107,118],[190,193,203]],ha:[[214,160,10],[255,214,48]],hw:[[116,114,106],[202,198,180]]},HAND_LINE='#1b1c21';
function renderScene(sc,view,opt={}){const cam=camOf(view),S=opt.scale||46,cx=opt.cx??300,cy=opt.cy??230;
  const P=p=>{const q=cam(p);return [cx+q[0]*S,cy-q[1]*S];};const pt=p=>{const q=P(p);return f1(q[0])+','+f1(q[1]);};
  const turn=sc.turn&&sc.turn.rad?sc.turn:null,R=turn?matAxis(turn.mi.ax,turn.rad):null;
  // cubies, far to near
  const cubies=sc.cube.map(c=>{const mov=turn&&inLayer(c.p,turn.mi),T=v=>mov?mv(R,v):v;return {c,T,ctr:T(c.p)};})
    .sort((a,b)=>cam(a.ctr)[2]-cam(b.ctr)[2]);
  const cubeSvg=[];
  for(const {c,T,ctr} of cubies){for(const n0 of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const n=T(n0);if(cam(n)[2]<=0.001)continue;
    const u0=n0[0]?[0,1,0]:[1,0,0],v0=V.cross(n0,u0),u=T(u0),v=T(v0),fc=V.add(ctr,V.mul(n,0.5));
    const q=(s)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>pt(V.add(fc,V.add(V.mul(u,i*s),V.mul(v,j*s))))).join(' ');
    cubeSvg.push(`<polygon class="cb" points="${q(0.5)}"/>`);
    const st=c.st.find(s=>s.n[0]===n0[0]&&s.n[1]===n0[1]&&s.n[2]===n0[2]);
    if(st)cubeSvg.push(`<polygon class="s${st.c}" points="${q(0.43)}"/>`);}}
  // hands: capsules and palms, each split into front and back of the cube
  const boxes=sceneBoxes(turn),pieces=[];
  // A tone by depth: a part near the camera is lighter. It gives the flat gray hands a shape.
  const tone=(cls,z)=>{const k=cls.includes('ha')?'ha':cls.includes('hw')?'hw':'hf',[lo,hi]=HAND_TONES[k],t=Math.max(0,Math.min(1,(z+4)/7.5));
    return '#'+lo.map((v,i)=>Math.round(v+(hi[i]-v)*t).toString(16).padStart(2,'0')).join('');};
  const defs=[];
  // One capsule: its outline, its fill, and a soft light stripe up and to the left of its middle.
  const cap=(a,b,r,cls,grp,fade)=>{const zm=cam(V.lerp(a,b,0.5))[2],col=tone(cls,zm);let paint=c=>`stroke="${c}"`;
    if(fade){const A=P(a),B=P(b),g=id=>{defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(A[0])}" y1="${f1(A[1])}" x2="${f1(B[0])}" y2="${f1(B[1])}">`
        +`<stop offset="0.25" stop-color="${id.endsWith('o')?HAND_LINE:col}"/><stop offset="1" stop-color="${id.endsWith('o')?HAND_LINE:col}" stop-opacity="0"/></linearGradient>`);return `stroke="url(#${id})"`;};
      const go=g('fg'+grp+'o'),gf=g('fg'+grp+'f');paint=(c,o)=>o?go:gf;}
    const hi=tone(cls,zm+1.6);
    for(const [s,e] of fade?[[0,1]]:[[0,0.5],[0.5,1]]){const p=V.lerp(a,b,s),q=V.lerp(a,b,e),m=fade?a:V.lerp(p,q,0.5);
    pieces.push({grp,front:inFront(m,boxes,cam,-0.02),z:cam(m)[2],svg:o=>{const A=P(p),B=P(q),w=2*r*S;
      if(o==='hi')return fade?'':`<line class="hh" stroke="${hi}" x1="${f1(A[0]-w*0.16)}" y1="${f1(A[1]-w*0.16)}" x2="${f1(B[0]-w*0.16)}" y2="${f1(B[1]-w*0.16)}" stroke-width="${f1(w*0.34)}"/>`;
      return `<line class="${o?'hl':cls}" ${paint(o?HAND_LINE:col,o)} x1="${f1(A[0])}" y1="${f1(A[1])}" x2="${f1(B[0])}" y2="${f1(B[1])}" stroke-width="${f1(w+(o?2.6:0))}"/>`;}});}};
  sc.hands&&sc.hands.forEach((h,hi)=>{
    const act=String(h.active||'').split(','),all=h.active==='all';
    const palm=h.palm;const pc=palm.reduce((s,p)=>V.add(s,V.mul(p,1/palm.length)),[0,0,0]);
    const faces=cam(h.n)[2]>0; // the palm looks at the camera: the fingers curl toward it
    const pcl=all?'hw':'hf',pcol=tone(pcl,cam(pc)[2]-0.6);
    pieces.push({grp:hi+'p',front:inFront(pc,boxes,cam,-0.02),z:cam(pc)[2]+(faces?-0.9:0.9),svg:o=>o==='hi'?'':`<polygon class="${o?'hl':pcl}" fill="${o?HAND_LINE:pcol}" stroke="${o?HAND_LINE:pcol}" points="${palm.map(pt).join(' ')}" stroke-width="${f1(2*h.palmR*S+(o?2.6:0))}"/>`});
    cap(h.arm[0],h.arm[1],h.armR,all?'hw arm':'hf arm',hi+'a',true);
    for(const name of FINGERS){const d=h.digits[name];if(!d)continue;const cls=act.includes(name)?'ha':all?'hw':'hf';
      for(let i=0;i<3;i++)cap(d.pts[i],d.pts[i+1],d.r[i],cls,hi+name);}});
  // A digit (or the palm) is drawn whole: its outline, then its fill, so its joints show no seams.
  // Groups go far to near by their mean depth.
  const draw=list=>{const g=new Map();for(const x of list){if(!g.has(x.grp))g.set(x.grp,[]);g.get(x.grp).push(x);}
    return [...g.values()].map(xs=>({xs,z:xs.reduce((s,x)=>s+x.z,0)/xs.length})).sort((a,b)=>a.z-b.z)
      .map(({xs})=>xs.map(x=>x.svg(true)).join('')+xs.map(x=>x.svg(false)).join('')+xs.map(x=>x.svg('hi')).join('')).join('');};
  const back=draw(pieces.filter(x=>!x.front)),front=draw(pieces.filter(x=>x.front));
  let arrows='';for(const a of sc.arrows||[]){const A=P(a.p),B=P(V.add(a.p,V.mul(a.dir,0.95)));const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;
    arrows+=`<g class="arr"><line x1="${f1(A[0])}" y1="${f1(A[1])}" x2="${f1(B[0]-ux*6)}" y2="${f1(B[1]-uy*6)}"/><polygon points="${f1(B[0])},${f1(B[1])} ${f1(B[0]-ux*11-uy*6)},${f1(B[1]-uy*11+ux*6)} ${f1(B[0]-ux*11+uy*6)},${f1(B[1]-uy*11-ux*6)}"/></g>`;}
  return `<defs>${defs.join('')}</defs><g class="back">${back}</g><g class="cube">${cubeSvg.join('')}</g><g class="front">${front}</g>${arrows}`;}
