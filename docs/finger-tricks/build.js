// Build the proposal page: the engine inlined, the validation table filled from a live run.
const fs=require('fs'),path=require('path');const {run}=require('./load.js');
const dir=__dirname,read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const engine=['core.js','hand.js','render.js','anim.js','ui.js'].map(read).join('\n');
const ALGS=[['Sexy move',"R U R' U'"],['Sledgehammer',"R' F R F'"],['Sune',"R U R' U R U2 R'"],['Antisune',"R U2 R' U' R U' R'"],
  ['F sexy F\'',"F R U R' U' F'"],['T perm',"R U R' U' R' F R2 U' R' U' R U R' F'"],['D D\'',"D D'"]];
const rows=run(`(function(){var rig=makeRig();var out=[];
  var name=(s,w)=>w===0?'home':(s==='R'?(w>0?'thumb bottom':'thumb top'):(w>0?'thumb top':'thumb bottom'));
  for(const [label,alg] of ${JSON.stringify(ALGS)}){var prog=chooseStart(rig,alg);var worst=0,where='';
    for(const st of prog.steps){if(st.kind!=='move')continue;for(let f=0.05;f<1;f+=0.05){var fr=frameAt(rig,prog,st.t0+st.dur*f);
      fr.hands.forEach(function(h,i){for(const n of FINGERS){var act=String(h.active||'').split(',').includes(n);if(act&&h.digits[n].err>worst){worst=h.digits[n].err;where=st.move+', '+(i?'left ':'right ')+n;}}});}}
    out.push([label,alg,'right '+name('R',prog.start.R)+', left '+name('L',prog.start.L),prog.regrips,Math.round(worst*56/3),where]);}
  var F=rig.FH,home=0;for(const n of FINGERS)home=Math.max(home,solveDigit(n,F,rig.home[n]).err);
  return {rows:out,home:Math.round(home*56/3)};})()`);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const html=rows.rows.map(r=>`<tr><td><b>${esc(r[0])}</b><br><span class="mono small muted">${esc(r[1])}</span></td><td>${esc(r[2])}</td><td class="num">${r[3]}</td><td class="num">${r[4]} mm</td><td class="small">${esc(r[5])}</td></tr>`).join('\n      ');
const filled=read('page.html').replace('<!--VALROWS-->',html);
let page=filled.replace('/*ENGINE*/',()=>engine);
// node build.js [single.html]: index.html always; one self-contained page too when a path is given.
const out=process.argv[2];if(out)fs.writeFileSync(out,page);
// The repo's copy (docs/finger-tricks/index.html): a whole document that loads the same scripts.
const tags=['core.js','hand.js','render.js','anim.js','ui.js'].map(f=>`<script src="${f}"></script>`).join('\n');
fs.writeFileSync(path.join(dir,'index.html'),'<!doctype html>\n<html lang="en"><head><meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
  +'<!-- Built by build.js from page.html: run node docs/finger-tricks/build.js after a change. -->\n'
  +filled.replace(/<div class="wrap">/,'</head><body>\n<div class="wrap">').replace('<script>\n/*ENGINE*/\n</script>',tags)+'\n</body></html>\n');
console.log('wrote index.html'+(out?' and '+out:''),'home grip max miss',rows.home,'mm');
for(const r of rows.rows)console.log(r.join(' | '));
