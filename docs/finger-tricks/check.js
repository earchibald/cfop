// Reach check: for each algorithm, the start grip chosen, regrips, and per step the worst
// fingertip error (cube units; 1 unit = 18.7 mm) of the driving digit while it drives.
const {run}=require('./load.js');
const algs=["R U R' U'","R' F R F'","R U R' U R U2 R'","R U2 R' U' R U' R'","F R U R' U' F'","R U R' U' R' F R2 U' R' U' R U R' F'","U2 U2'","D D'","R U R U R U"];
console.log(run(`(function(){var rig=makeRig();var out=[];
for(const alg of ${JSON.stringify(algs)}){var t0=Date.now();var prog=chooseStart(rig,alg);var ms=Date.now()-t0;var parts=[];
  for(const st of prog.steps){if(st.kind!=='move'&&st.kind!=='regrip')continue;var worst=0,who='';
    for(let f=0.05;f<1;f+=0.05){var fr=frameAt(rig,prog,st.t0+st.dur*f);
      fr.hands.forEach(function(h,i){for(const n of FINGERS){var e=h.digits[n].err;var act=String(h.active||'').split(',').includes(n);if(act&&e>worst){worst=e;who=(i?'L':'R')+n;}}});}
    parts.push((st.move||'regrip')+':'+worst.toFixed(2)+(who?'('+who+')':''));}
  out.push(alg+'  start '+JSON.stringify(prog.start)+' regrips '+prog.regrips+' ['+ms+'ms]\\n   '+parts.join('  '));}
return out.join('\\n');})()`));
