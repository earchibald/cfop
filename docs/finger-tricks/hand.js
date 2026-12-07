// A hand to draw: digits solved to their targets, the palm outline, the forearm. Built in the
// right hand's space; the left hand's points are mirrored at the end.
'use strict';
function buildHand(side,F,targets,active,elbow){const out={digits:{},active},M=side==='L'?MIR:p=>p;
  const sol={};for(const name of FINGERS){const s=solveDigit(name,F,targets[name]);sol[name]=s;out.digits[name]={pts:s.pts.map(M),r:DIGITS[name].r.map(v=>v*MM),err:s.err};}
  const at=(da,db,dn)=>V.add(F.w,V.add(V.mul(F.a,da*MM),V.add(V.mul(F.b,db*MM),V.mul(F.n,dn*MM))));
  const th=sol.thumb;
  // The palm: the wrist (little-finger side), the knuckles from the little finger to the index,
  // the web of the thumb, the thumb's first joint and its base, the wrist (thumb side). Drawn with
  // a thick round stroke, so it reads as a pad of flesh, not a sheet.
  out.palmR=11*MM;
  out.palm=[at(6,-24,-1),digitBase('pinky',F),digitBase('ring',F),digitBase('middle',F),digitBase('index',F),
    V.lerp(th.pts[1],digitBase('index',F),0.4),th.pts[1],th.pts[0],at(6,18,3)].map(M);
  const w0=at(0,-3,-3),toE=elbow?V.norm(V.sub(elbow,w0)):V.mul(F.a,-1);
  out.arm=[w0,V.add(w0,V.mul(toE,105*MM))].map(M);out.armR=24*MM;
  out.n=M(F.n);
  return out;}
