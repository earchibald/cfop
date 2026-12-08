// Load the prototype's scripts into one shared scope, as the page does.
const fs=require('fs'),vm=require('vm'),path=require('path');
const ctx={console,Math,JSON,Date};vm.createContext(ctx);
for(const f of ['core.js','render.js','hand.js','anim.js']){const p=path.join(__dirname,f);if(!fs.existsSync(p))continue;
  // top-level const/function in a script are shared within the context; drop the node export line
  vm.runInContext(fs.readFileSync(p,'utf8').replace(/^if\(typeof module.*$/mg,''),ctx,{filename:f});}
const STYLE='<style>.cb{fill:#141416;stroke:#141416;stroke-width:1}.s0{fill:#f3f2ec}.s1{fill:#d8283b}.s2{fill:#14a85f}.s3{fill:#ffd21e}.s4{fill:#ff6a1c}.s5{fill:#2c6fdc}'+
  '.hf{stroke:#c9ccd6;stroke-linecap:round;stroke-linejoin:round;fill:#c9ccd6}.ha{stroke:#ffd21e;stroke-linecap:round}.hl{stroke:#3a3d47;stroke-linecap:round;stroke-linejoin:round;fill:#3a3d47}'+
  '.hw{stroke:#e8d9a0;stroke-linecap:round;stroke-linejoin:round;fill:#e8d9a0}.front{opacity:.6}.arr line{stroke:#ff6a1c;stroke-width:4}.arr polygon{fill:#ff6a1c}</style>';
function sheet(file,cells){// cells: [{svg,label}] in a 2-wide grid of 600x460
  const rows=Math.ceil(cells.length/2),W=1200,H=rows*460;
  const body=cells.map((c,i)=>`<g transform="translate(${(i%2)*600},${Math.floor(i/2)*460})">${c.svg}<text x="10" y="22" font-size="15" font-family="Helvetica">${c.label}</text></g>`).join('');
  fs.writeFileSync(file,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#e2e3e8"/>${STYLE}${body}</svg>`);}
module.exports={ctx,run:code=>vm.runInContext(code,ctx),sheet};
