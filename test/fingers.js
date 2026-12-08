// The Fingers tab (js/fingers.js): the tab at key 4 with Lab at 5 and Reference at 6; the Hands
// button and its View chips on the cube on this tab only; the hands in the picture, under and over
// the cube, and gone with Hands off or on another tab; See-through; a trick picked goes on the
// player as a drill of its own with its fingering tiles, and the scramble comes back; a step
// lights its tile and says the trick; the status of a trick; Check any algorithm and its errors;
// the drills: the list, a count drill through its states with a result kept, a timed drill stopped
// by Space, Cancel, Discard, a virtual cube that runs none; the keys.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const path=require('path');const assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace(/<link[^>]*fonts[^>]*>/g,'');
function fakeStorage(seed){const m=new Map(Object.entries(seed||{}));return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear(),map:m};}
function boot(seed){
  const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>{if(!/CSS|Not implemented/.test(e.message))errs.push(e.message);});
  const dom=new JSDOM(html,{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,url:'file://'+path.join(__dirname,'..','index.html'),virtualConsole:vc,
    beforeParse(w){w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});w.scrollTo=()=>{};w.console.info=()=>{};Object.defineProperty(w,'localStorage',{value:fakeStorage(seed)});}});
  const w=dom.window;w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=function(){};
  return new Promise(res=>w.addEventListener('load',()=>setTimeout(()=>res({w,d:w.document,errs}),400)));
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{try{
  const {w,d,errs}=await boot({'cw:method':'"cfop"','cw:cubeSrc':'"mine"','cw:tab':'"cross"','cw:stageView':'false'});
  const $=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
  const run=s=>w.Function('return ('+s+')')();
  const press=(key,o)=>d.dispatchEvent(new w.KeyboardEvent('keydown',{key,code:o&&o.code||('Key'+key.toUpperCase()),bubbles:true}));
  assert.deepStrictEqual(errs,[],'no script errors');
  // ---- the rail ----
  const rail=$$('#rail button[data-tab]').map(b=>[b.dataset.tab,b.querySelector('.k').textContent]);
  assert.deepStrictEqual(rail,[['cross','1'],['f2l','2'],['ll','3'],['fingers','4'],['lab','5'],['ref','6']],'Fingers at 4, Lab 5, Reference 6');
  const scr=run('seqState.moves.join(" ")');assert.ok(scr.length>20,'a scramble on the player');
  assert.ok(!/class="hand /.test($('#cube').innerHTML),'no hands on the Cross tab');
  press('4',{code:'Digit4'});assert.strictEqual(d.body.dataset.tab,'fingers','4 opens Fingers');assert.ok($('#tab-fingers').classList.contains('on'));
  await sleep(50);
  // ---- the hands ----
  const hb=$('#ftHandsBtn');assert.strictEqual(hb.getAttribute('aria-pressed'),'true','Hands on at the start');assert.ok(!$('#ftTrainer').hidden,'the View chips show');
  const pic=()=>$('#cube').innerHTML;
  assert.ok(/<g class="hback">/.test(pic())&&/<g class="hfront">/.test(pic()),'the hands under and over the cube');
  assert.ok(/class="hand handR"/.test(pic())&&/class="hand handL"/.test(pic()),'two hands');
  // the stickers the fingertips touch: in the home grip most fingers hold one, none pushes; the picture marks them; half way through a flick one is pushed
  {const home=JSON.parse(run("JSON.stringify([...ftTouch(FINGERING.frameAt(ftProg(),0),null,null).values()])"));
    assert.ok(home.length>=6,'the home grip touches stickers: '+home.length);assert.ok(home.every(k=>k==='ftt'),'held, none pushed');
    assert.ok(/class="ftt"/.test(pic()),'the picture marks a sticker a finger holds');assert.equal((pic().match(/class="ftt"/g)||[]).length,(pic().match(/class="fttw"/g)||[]).length,'each with a wash over the whole sticker');assert.ok(!/class="ftd"/.test(pic()),'and none as pushed');
    const flick=JSON.parse(run("(function(){var p=FINGERING.plan('U'),best=[];for(var u=0.3;u<0.8;u+=0.05){var fr=FINGERING.frameAt(p,FINGERING.timeOf(p,0,u)),t=fr.turn&&fr.turn.mi.rad?fr.turn.rad/fr.turn.mi.rad:0,m=ftTouch(fr,'U',t);for(var e of m)if(e[1]==='ftd')best.push(e[0]);}return JSON.stringify(best);})()"));
    assert.ok(flick.length>0,'the finger that drives U pushes a sticker');assert.ok(flick.every(i=>{const f=Math.floor(i/9),p=i%9;return f===0||(f!==3&&p<3);}),'a sticker of the top layer, numbered where it started: '+flick);
    // every sticker a finger lies on: half way through R2 the thumb that holds lies across the front, on two stickers or more of the still layers
    const hold=JSON.parse(run("(function(){var p=FINGERING.plan('R2',{R:0,L:0}),fr=FINGERING.frameAt(p,FINGERING.timeOf(p,0,0.5)),t=fr.turn.rad/fr.turn.mi.rad,m=ftTouch(fr,'R2',t);return JSON.stringify([...m].filter(function(e){return e[0]>=18&&e[0]<27;}).map(function(e){return e[0];}));})()"));
    assert.ok(hold.filter(i=>i%3<2).length>=2,'the thumb that holds through R2 marks the front stickers it covers: '+hold);}
  {const b=pic().slice(pic().indexOf('</defs>'));assert.ok(b.indexOf('hback')<b.indexOf('<polygon')&&b.lastIndexOf('hfront')>b.indexOf('<polygon'),'the cube between them');}
  assert.ok(!/class="hmir"/.test(pic()),'no mirrors with Hidden faces off');run("ftSetView('iso')");run('setHidden(true)');assert.ok(/class="hmir"/.test(pic())&&/class="hmirh"/.test(pic()),'Hidden faces: the mirrors on plates, the fingers in them');
  {const n0=(pic().match(/class="ftt"/g)||[]).length;run('setHidden(false)');const n1=(pic().match(/class="ftt"/g)||[]).length;run('setHidden(true)');assert.ok(n0>n1,'the mirrors mark the stickers held on the hidden faces: '+n0+' and '+n1);}run('setHidden(false)');run("ftSetView('front')");
  assert.notStrictEqual($('#cube').getAttribute('viewBox'),'0 0 400 360','a wider box for the hands');
  assert.strictEqual($('#ftView button[aria-pressed="true"]').dataset.view,'front','the Front view');assert.strictEqual(run('view.yaw'),-12);
  $('#ftView [data-view="back"]').click();assert.strictEqual(run('view.yaw'),-150,'Back turns the camera');assert.strictEqual(JSON.parse(w.localStorage.getItem('cw:ftHands')).view,'back','kept');
  press('v');assert.strictEqual($('#ftView button[aria-pressed="true"]').dataset.view,'under','V goes to the next view');$('#ftView [data-view="front"]').click();
  press('t');assert.ok($('#cube').classList.contains('ftclear')&&$('#ftClearBtn').getAttribute('aria-pressed')==='true','T: see-through');press('t');assert.ok(!$('#cube').classList.contains('ftclear'),'and solid again');
  hb.click();assert.ok(!/class="hand /.test(pic())&&$('#ftTrainer').hidden,'Hands off: the cube alone');assert.strictEqual($('#cube').getAttribute('viewBox'),'0 0 400 360');hb.click();assert.ok(/class="hand /.test(pic()),'on again');
  // ---- the tricks ----
  assert.strictEqual(run('FT_TRICKS.length'),32,'32 tricks');assert.strictEqual($$('#ftList .ft-grp').length,6,'in six groups');assert.strictEqual($$('#ftList .ft-row').length,32);
  assert.ok(/0 of 32 learned/.test($('#ftCount').textContent));assert.ok(/Next in order: Home grip/.test($('#ftNextUp').textContent));
  assert.strictEqual($('#ftName').textContent,'Home grip','the tab opens on Home grip');assert.ok(/thumbs on the front/.test($('#ftSay').textContent),'with its words');
  assert.strictEqual(run('seqState.moves.length'),0);assert.ok(/^Fingers: /.test(run('seqState.drill')),'as a drill of its own');
  const pick=id=>$(`#ftList .ft-row[data-ft="${id}"] .ft-pick`).click();
  pick('sexy');run('ftPlay(false)');
  assert.strictEqual($('#ftName').textContent,'Sexy move');assert.strictEqual(run('seqState.moves.join(" ")'),"R U R' U'");assert.strictEqual(run('seqState.idx'),0,'at its start');
  assert.deepStrictEqual($$('#ftMoves .ft-tile').map(t=>t.textContent),['RW','Ui',"R'W","U'i"],'a tile per move with its fingering');
  assert.ok(/right hand in home grip, left hand in home grip\. Regrips: 0\./.test($('#ftGrip').textContent),'the start grip and the regrips');
  assert.ok($('#ftList .ft-row[data-ft="sexy"]').classList.contains('on'),'its row marked');assert.strictEqual(w.localStorage.getItem('cw:ftTrick'),'"sexy"');
  run('seqGo(1)');await sleep(30);assert.ok($('#ftMoves .ft-tile[data-i="0"]').classList.contains('cur'),'a step lights its tile');assert.ok($('#ftSay').textContent.length>10&&!/Press Play/.test($('#ftSay').textContent),'and says the trick');
  assert.ok(run('ftAnimMs')&&run('FT.idx')===1,'the step is noted');
  $('#ftNext').click();await sleep(30);assert.strictEqual(run('seqState.idx'),2);$('#ftPrev').click();await sleep(30);assert.strictEqual(run('seqState.idx'),1);
  $('#ftMoves .ft-tile[data-i="2"]').click();await sleep(30);assert.strictEqual(run('seqState.idx'),3,'a tile shows its move');
  press('p');assert.ok(run('FT.playing')&&$('#ftPlay').textContent.startsWith('Pause'),'P plays');press('p');assert.ok(!run('FT.playing')&&$('#ftPlay').textContent.startsWith('Play'),'and pauses');
  pick('td');assert.deepStrictEqual(run('JSON.stringify(ftProg().start)'),'{"R":1,"L":0}','Thumb on the bottom starts in that grip');assert.ok(/thumb on the bottom|thumb under/i.test($('#ftGrip').textContent+$('#ftSay').textContent));
  pick('regrip');run('ftPlay(false)');assert.ok($('#ftMoves .ft-tile.rg'),'the regrip trick shows a regrip');
  // status
  pick('R');run('ftPlay(false)');$('#ftStatus .stbtn').click();assert.strictEqual(run('llState.status["ft-R"]'),'learning','the status of a trick');
  $('#ftStatus .stbtn').click();assert.ok(/1 of 32 learned/.test($('#ftCount').textContent),'counted when learned');assert.ok(/1 of 6/.test($$('#ftList .ft-grp summary')[1].textContent));
  // the scramble is kept
  press('1',{code:'Digit1'});await sleep(30);assert.strictEqual(d.body.dataset.tab,'cross');assert.strictEqual(run('seqState.moves.join(" ")').slice(0,scr.length),scr,'the scramble comes back on another tab');
  assert.ok(!/class="hand /.test(pic()),'and the hands go');assert.strictEqual(run('view.yaw'),run('VIEW_CAMS[store.get("cubeView","iso")]?VIEW_CAMS[store.get("cubeView","iso")].yaw:-32'),'the camera goes home');
  press('4',{code:'Digit4'});await sleep(50);assert.strictEqual($('#ftName').textContent,'R','back on Fingers: the trick picked last');run('showScr()');await sleep(30);assert.ok(/class="hand /.test(pic()),'Back to scramble: the hands on the scramble');assert.ok(run('seqState.moves.length')>=15&&$$('#ftMoves .ft-tile[data-i]').length===run('seqState.moves.length'),'a tile for every move of the scramble');
  // ---- Check any algorithm ----
  $('#ftAlg').value='R U Q';$('#ftAlgGo').click();assert.ok(/Not a move: Q/.test($('#ftErr').textContent),'a move that is none is named');
  $('#ftAlg').value='';$('#ftAlgGo').click();assert.ok(/Type one move/.test($('#ftErr').textContent));
  $('#ftAlg').value="R' F R F'";$('#ftAlgGo').click();run('ftPlay(false)');assert.strictEqual($('#ftErr').textContent,'');assert.strictEqual($('#ftName').textContent,'Your algorithm');
  assert.deepStrictEqual($$('#ftMoves .ft-tile').map(t=>t.textContent),["R'W",'FI','RW',"F'T"],'the sledgehammer typed');
  assert.ok($$('#ftAlgPick option').length>30,'the cases to pick');
  // ---- the drills ----
  assert.strictEqual($$('#ftDrillPick option').length,6,'six drills');assert.strictEqual($('#ftRun').dataset.state,'idle');assert.ok(/Regular cube/.test($('#ftSrcNote').textContent));
  pick('sexy');run('ftPlay(false)');assert.ok(!$('#ftDrillThis').hidden);$('#ftDrillThis').click();assert.strictEqual($('#ftDrillPick').value,'trig6','Drill this opens the drill of the trick');assert.strictEqual($('#ftVariant').selectedOptions[0].textContent.slice(0,9),'Sexy move');
  // a timed drill: no animation in this test, so Start goes to the count
  run('anim.on=false');
  press('g');assert.strictEqual($('#ftRun').dataset.state,'countin','G starts the count');assert.ok($('#ftStart').hidden&&!$('#ftCancel').hidden);
  press('Escape',{code:'Escape'});assert.strictEqual($('#ftRun').dataset.state,'idle','Esc cancels');
  run('ftStart()');run('ftRun()');assert.strictEqual($('#ftRun').dataset.state,'running');assert.ok(!$('#ftStop').hidden,'Stop shows');await sleep(120);
  press(' ',{code:'Space'});assert.strictEqual($('#ftRun').dataset.state,'result','Space stops the clock');
  let runs=JSON.parse(w.localStorage.getItem('cw:ftDrills'))['trig6:Sexy move'];assert.strictEqual(runs.length,1,'the time is kept');assert.ok(runs[0].v>0.05&&runs[0].v<5);
  assert.ok(/A new best/.test($('#ftRunSay').textContent));assert.ok(/Best/.test($('#ftResults').textContent)&&!$('#ftDiscard').hidden);
  assert.strictEqual($('#ftStart').textContent.slice(0,5),'Again');
  $('#ftDiscard').click();assert.ok(!JSON.parse(w.localStorage.getItem('cw:ftDrills'))['trig6:Sexy move'],'Discard takes it off');assert.strictEqual($('#ftRun').dataset.state,'idle');
  // a count drill
  $('#ftDrillPick').value='one';$('#ftDrillPick').dispatchEvent(new w.Event('change',{bubbles:true}));assert.strictEqual(run('FT.drill'),'one');assert.strictEqual($$('#ftVariant option').length,10);
  assert.ok($$('#ftDrillMoves .ft-tile').length===4,'the moves of the drill with their fingering');
  run('ftStart()');run('ftRun()');run('ftRunTick(FT.run.t0+10001)');assert.strictEqual($('#ftRun').dataset.state,'result','10 seconds end it');assert.ok(!$('#ftCountRow').hidden,'the count is asked for');
  $('#ftReps').value='abc';$('#ftSave').click();assert.ok(/as a number/.test($('#ftRunSay').textContent));
  $('#ftReps').value='7';$('#ftSave').click();runs=JSON.parse(w.localStorage.getItem('cw:ftDrills'))['one:U ×4'];assert.deepStrictEqual(runs.map(r=>r.v),[7],'the count is kept');assert.ok(/7 reps in 10 seconds/.test($('#ftRunSay').textContent));
  // the metronome
  press('n');assert.strictEqual(run('FT.drill'),'trig6','N: the next drill');run('ftSetDrill("metro",0)');assert.ok(!$('#ftBpmRow').hidden&&$('#ftVariant').hidden);$('#ftBpmUp').click();assert.strictEqual($('#ftBpm').textContent,'65');
  press('m');assert.strictEqual($('#ftSound').getAttribute('aria-pressed'),'false','M: the sound');
  run('ftStart()');run('ftRun()');run('ftRunTick(FT.run.t0+61000)');assert.ok(/A full minute at 65 BPM\. Now 70 BPM/.test($('#ftRunSay').textContent),'a full minute raises the beat');
  run('ftStopRun()');assert.deepStrictEqual(JSON.parse(w.localStorage.getItem('cw:ftDrills'))['metro:Any moves'].map(r=>r.v),[65],'the tempo held is kept');
  // a virtual cube runs no drill
  run('setCubeSrc("screen")');assert.ok($('#ftStart').disabled&&/Virtual cube/.test($('#ftSrcNote').textContent),'a virtual cube: Start is off');run('ftStart()');assert.notStrictEqual($('#ftRun').dataset.state,'countin');
  $('#ftSrcNote [data-ftsrc]').click();assert.strictEqual(run('cubeSrc()'),'mine');assert.ok(!$('#ftStart').disabled);
  // ---- the gloves' colors in Settings ----
  const tipIn=()=>/fill="#([0-9a-f]{2})00\1"/.test(pic());assert.ok(!tipIn(),'teal pads at the start');
  $('#settingsBtn').click();assert.strictEqual($('#setGlove').value,'#7a8094');assert.strictEqual($('#setTip').value,'#40d6ce');for(const el of $$('#setGlove,#setTip,#setGloveReset'))assert.ok(el.title||el.closest('label[title]'),'titled: '+el.id);
  $('#setTip').value='#ff00ff';$('#setTip').dispatchEvent(new w.Event('input',{bubbles:true}));assert.ok(tipIn(),'the hands show the pick at once');
  $('#setCancel').click();assert.ok(!tipIn(),'Cancel puts the color back');assert.strictEqual(JSON.parse(w.localStorage.getItem('cw:ftGlove')).tip,'#40d6ce');
  $('#settingsBtn').click();$('#setTip').value='#ff00ff';$('#setGlove').value='#404040';$('#setTip').dispatchEvent(new w.Event('input',{bubbles:true}));$('#setSave').click();
  assert.deepStrictEqual(JSON.parse(w.localStorage.getItem('cw:ftGlove')),{glove:'#404040',tip:'#ff00ff'},'Save keeps the two colors');assert.ok(tipIn());
  $('#settingsBtn').click();$('#setGloveReset').click();assert.strictEqual($('#setTip').value,'#40d6ce','Reset colors');$('#setSave').click();assert.ok(!tipIn(),'the colors of the start again');
  // every control titled
  for(const el of $$('#tab-fingers button,#tab-fingers select,#tab-fingers input,#ftTrainer button,#ftHandsBtn'))assert.ok(el.title||el.closest('label[title]'),'titled: '+(el.id||el.textContent));
  assert.deepStrictEqual(errs,[],'no script errors at the end');
  console.log('fingers: the rail, the hands on the cube, the stickers they touch, the views, See-through, the tricks and their fingering, the steps, the status, the scramble kept, Check any algorithm, the drills, a virtual cube, the colors of the gloves, the keys ok');
  w.close();process.exit(0);
}catch(e){console.error('fingers: FAIL',e.message,'\n',e.stack.split('\n').slice(1,4).join('\n'));process.exit(1);}})();
