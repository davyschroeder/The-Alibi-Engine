// Dependency-free regression run for the story, controls and save state.
// Uses the same command paths as the HTML buttons, with a stub DOM.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const gameRoot=path.join(__dirname,'..');
const noop=()=>{};
const context=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(target,k)=>target[k]||noop});
const elements={};
function element(id){
  return elements[id]??={innerHTML:'',addEventListener:noop,classList:{add:noop,remove:noop,toggle:noop},getContext:()=>context,querySelectorAll:()=>[]}
}
const saves=new Map();
const sandbox={console,assert,Image:class {},window:{addEventListener:noop},document:{addEventListener:noop,querySelector:element,querySelectorAll:()=>[]},matchMedia:()=>({matches:false}),requestAnimationFrame:noop,setTimeout:noop,clearTimeout:noop,localStorage:{getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v)}};
const game=vm.createContext(sandbox);
for(const file of ['audio','recordings','len','voicepack','voices','weather','layers','city','gait','art','night','case','inspection','streets','game']) vm.runInContext(fs.readFileSync(path.join(gameRoot,file+'.js'),'utf8'),game,{filename:file+'.js'});
// Validate the real scripts against the published ranges, even on a silent CI host.
const pack=vm.runInContext('recordings',game);
const seen=new Set(),crypto=require('node:crypto');
for(const [n,[file,size,digest]] of pack.files.entries()){
  const data=fs.readFileSync(path.join(gameRoot,'sound',file));
  assert.equal(data.length,size);
  assert.equal(crypto.createHash('sha256').update(data).digest('hex'),digest);
  let next=0;
  for(const [bank,offset,len] of Object.values(pack.index).filter(v=>v[0]===n).sort((a,b)=>a[1]-b[1])){
    assert.equal(offset,next);
    assert.equal(data.toString('ascii',offset,offset+3),'ID3');
    next+=len
  }
  assert.equal(next,size)
}
sandbox.coverage=seen;
vm.runInContext(`
  const originalRead=voices.readLines;
  voices.readLines=(lines,after)=>{
    for(const [who,line] of lines){
      if(!line)continue;
      const key=takeKey(who,line);
      assert.ok(recordings.index[key],names[who]+' has no recording for '+line);
      coverage.add(who)
    }
    originalRead(lines,after)
  }
`,game);
function exercise(){
  settings.instant=true;
  const cmd=a=>{
    if(a==='map'&&!modal)a='spot:'+exits[state.room][0];
    if(a==='inside')a='spot:'+entrance(state.room)[0];
    const rendered=modal||titleMode?ui.innerHTML:hud.innerHTML+spots.innerHTML;
    assert.ok(rendered.includes('data-a="'+a+'"'),a+' missing at '+places[state.room]+' '+modal+' '+rendered.slice(-750));
    command(a);
  };
  function skip(...answers){
    let guard=0;
    while(state.chat){
      assert.ok(++guard<24);
      const q=state.chat;
      assert.equal(typeof q.lines[q.index][1],'string');
      if(q.index===q.lines.length-1&&q.choices.length)cmd('answer:'+(answers.shift()||'close'));else cmd('advance');
    }
    assert.equal(answers.length,0)
  }
  function go(i){
    assert.ok(state.opened.includes(i),'Locked: '+places[i]);cmd('map');cmd('go:'+i);assert.equal(state.room,i)
  }
  function spot(id,...picks){
    assert.equal(state.room,spotIndex[id][0]);cmd('spot:'+id);skip(...picks)
  }
  function use(item,id){cmd('item:'+item);spot(id)}
  function inputs(...seq){for(const i of seq)cmd('play:'+i);skip()}
  function link(i,a,b){
    cmd('book');cmd('tab:deduce');cmd('link:'+i);cmd('pair:'+a);cmd('pair:'+b);cmd('match');skip();
    assert.ok(f('link'+i))
  }
  assert.equal(areas.length,32);assert.equal(places.length,32);assert.equal(lightRig.length,32);
  assert.equal(new Set(areas.flat().map(a=>a[0])).size,areas.flat().length);
  for(const [id,,x,y] of areas.flat()){
    assert.ok(x>0&&x<100&&y>0&&y<91,id)
  }
  cmd('settings');cmd('close');cmd('new');skip();assert.deepEqual(state.opened,[0]);spot('phone','why','signed','hired');spot('pc');
  assert.deepEqual(state.opened.filter(k=>k<24),[0,1]);
  cmd('pause');cmd('slots');cmd('save:1');cmd('close');cmd('title');cmd('load');cmd('load:1');
  assert.ok(knows('death'));
  spot('wall');go(1);spot('len');go(18);spot('wash');go(1);spot('len');
  spot('locker');inputs(1,2,3,4,'OK');assert.ok(!f('locker'));inputs(0,0,1,7,'OK');
  assert.ok(f('locker'));
  function transit(){
    go(3);spot('bag');spot('ticket','use:ticket','go:20');spot('seat');spot('hatch');
    go(16);spot('pax');cmd('item:battery');cmd('item:coil');skip();assert.ok(got('relay'));
    go(22);use('relay','grid');spot('lever');inputs(0,3,1,2,'OK');spot('radio');link(1,'cab','oath');
  }
  function clinic(){
    go(2);use('wafer','chair');assert.ok(got('wafer'));spot('doctor');spot('vial');
    use('wafer','chair');inputs('up0','up0','up0','down1','OK');assert.ok(knows('pulse'));
    link(0,'death','pulse');go(4);spot('inez');spot('jukebox');inputs(2,4,1,3,'OK');
    go(5);use('ampoule','bloom');spot('desk');spot('pump');go(2);spot('doctor');
  }
  const save=read('auto');clinic();transit();assert.ok(knows('witness'));begin(save);
  transit();clinic();
  go(12);spot('kit');spot('reel');cmd('item:spool');cmd('item:ribbon');skip();go(4);spot('inez');
  go(5);spot('desk');assert.ok(f('truth'));go(0);spot('file');
  go(8);spot('coat');use('key','box');go(17);spot('sui');go(9);spot('craneB');spot('payphone');
  go(10);spot('ruth');spot('ruth','go:21');spot('craneC');spot('lesson');spot('medkit');spot('cots');
  go(11);use('fuse','breaker');spot('sluice');inputs('up0','up0','up0','up1','down2','down2','OK');assert.ok(knows('order'));
  go(19);spot('priest');spot('tape');assert.equal(countSide(),5);link(2,'voice','order');
  go(6);spot('oren');spot('drawers');use('plate','film');spot('oren');
  go(23);cmd('item:plate');spot('press','openPress');go(15);cmd('item:writ');spot('rin','cycle');
  go(14);spot('voss','body','accept');spot('lap');
  go(13);spot('stand');inputs(7,6,7,1);go(6);cmd('item:root');spot('vault','halo');
  assert.equal(state.visited.length,24);assert.equal(state.opened.length,32);
  assert.equal(state.proof.length,Object.keys(evidence).length);
  for(const tab of ['leads','evidence','deduce','jobs','log']){cmd('book');cmd('tab:'+tab);cmd('close')}
  for(const end of ['dark','chorus','pact','air']){
    spot('core');cmd('confirm:'+end);cmd('end:'+end);
    assert.equal(read('auto').end,end);cmd('revisit')
  }
  assert.equal(read('endings').length,4);
  console.log('PASS',state.visited.length,'locations,',areas.flat().length,'hotspots,',countSide(),'side cases,',state.proof.length,'evidence records, both lead orders, 4 endings and save/load.');
  // Probe every hotspot on an otherwise untouched set, using actual movement.
  const finalState=read('auto');
  // Three optional interviews, abandon/reload and two versions of the coda.
  for(const order of [['rin','kit','doctor'],['doctor','rin','kit']]){
    begin(JSON.parse(JSON.stringify(finalState)));
    for(const id of order){
      const witness=interviews[id];
      cmd('book');cmd('tab:interviews');cmd('probe:'+id);
      assert.equal(state.room,spotIndex[id][0]);assert.equal(modal,'interview');
      for(const key of witness.options.filter(k=>k!==witness.answer)){
        cmd('present:'+id+':'+key);
        assert.equal($('.response').textContent,witness.feedback[key]);
        assert.ok(!interviewed(id))
      }
      cmd('present:'+id+':'+witness.answer);skip();assert.ok(interviewed(id))
    }
    assert.ok(recordingReady());cmd('book');cmd('tab:interviews');cmd('probe:pc');
    inputs(1,2,3,'OK');assert.ok(!f('recording'));inputs('DEL','DEL','DEL',3);
    cmd('fieldnotes');cmd('probe:pc');assert.equal(minigame.value,'3');
    cmd('close');begin(read('auto'));spot('pc');assert.equal(minigame.value,'3');
    cmd('play:1');cmd('play:2');cmd('play:OK');
    begin(read('auto'));const trust=order[0]==='rin';skip(trust?'trustRin':'keepCoat');
    assert.equal(f('trustRin'),trust);assert.equal(f('keepCoat'),!trust);
    assert.ok(!recordingReady());go(7);spot('core');cmd('confirm:chorus');cmd('end:chorus');
    assert.ok(ui.innerHTML.includes(trust?'Rin knocks':'a needle in the lining'));
    assert.ok(ui.innerHTML.includes('Brother Ash unfolds'));cmd('revisit')
  }
  console.log('PASS three interviews in two orders, six objections, the recording, reload, two personal outcomes and witness epilogue.');

  begin(JSON.parse(JSON.stringify(finalState)));
  const enter=parent=>{go(parent);cmd('inside')};
  for(const [parent,n,i] of [[0,24,3],[1,25,3],[2,26,1],[3,27,2],[4,28,0],[10,29,3],[21,30,3]]){
    enter(parent);assert.equal(state.room,n);spot('detail'+n+'_'+i);
    cmd('map');assert.equal(state.room,parent)
  }
  enter(0);spot('detail24_0');inputs('02','OK');assert.ok(!f('wired'));
  cmd('close');begin(read('auto'));spot('detail24_0');assert.equal(minigame.value,'2--');
  inputs('10','21','OK');assert.ok(f('wired'));cmd('map');
  enter(6);spot('detail31_1');inputs('01','12','20','OK');assert.ok(f('dispatch'));
  const ready=read('auto');
  for(const choice of ['airCalls','sealCalls']){
    begin(JSON.parse(JSON.stringify(ready)));spot('detail31_2',choice);
    assert.ok(f(choice));cmd('map');go(7);spot('core');cmd('confirm:air');cmd('end:air');
    assert.ok(ui.innerHTML.includes(lineScenes[choice==='airCalls'?'publicEnd':'privateEnd'][0]));
    cmd('revisit')
  }
  console.log('PASS Night Line entrances, exits, incomplete circuit, reload, two puzzles and both epilogues.');
  assert.equal(stages.length,places.length);
  let probes=0;
  settings.instant=false;
  for(let n=0;n<areas.length;n++){
    for(const [id,,x] of areas[n]){
      const seed=fresh();seed.room=n;seed.opened=[n];seed.visited=[n];begin(seed);
      const [spawn,path]=stages[n];
      assert.equal(px,spawn);assert.equal(reachable(n,px),px);
      const finishX=standBy(id,x*8.32);
      assert.equal(finishX,reachable(n,finishX),id+' destination outside the lane');
      cmd('spot:'+id);
      let tick=0;
      while(arrive){
        assert.ok(++tick<220,id+' never arrived');
        moveActor(1/60);
        assert.ok(px>=path[0][0]&&px<=path.at(-1)[0],id+' outside lane');
        assert.ok(floorAt(n,px)>heights[n]&&floorAt(n,px)<468,id+' missing floor')
      }
      assert.equal(px,finishX,id);
      assert.equal(dir,x*8.32>px?1:-1,id+' facing the wrong direction');
      assert.ok(state.seen[id]&&modal,id+' did not respond');
      assert.ok(!JSON.stringify(state.chat).includes('There’s no fresh lead here.'),id+' unhandled');
      probes++
    }
  }
  assert.equal(probes,178);
  const oldLaundry=fresh();oldLaundry.room=18;oldLaundry.opened.push(18);oldLaundry.seen.door=true;
  begin(oldLaundry);assert.ok(state.seen.prints);
  const routes=new Set();
  for(let n=0;n<places.length;n++){
    const seed=fresh();seed.room=n;seed.opened=[...places.keys()];begin(seed);
    const stepTo=([id,,x])=>{
      routes.add(id);
      cmd('spot:'+id);
      let tick=0;
      while(arrive){assert.ok(++tick<245,id+' never arrived');moveActor(1/60)}
      assert.equal(state.chat,null);
      if(modal==='map')assert.equal(px,reachable(n,x*8.32))
    };
    if(entrance(n)){
      const dest=sideRoom(n);
      stepTo(entrance(n));assert.equal(state.room,dest);
      stepTo(exits[dest]);assert.equal(state.room,n)
    }
    stepTo(exits[n]);
    if(n>=24)assert.equal(state.room,parentRoom(n));
    else assert.equal(modal,'map')
  }
  assert.equal(routes.size,40);
  console.log('PASS 32 scene exits and 8 story-gated side passages.');
  begin(fresh());const frames=new Set();
  approach(635);let duration=0;
  while(px!==goal){
    moveActor(1/60);assert.ok(++duration<180);
    if(walk)frames.add(Math.floor(gait.progress(route,walk)*24)%48)
  }
  assert.equal(frames.size,48);assert.ok(duration>=125&&duration<=165,'office walk speed');
  // At least one boot is grounded even on a short approach. During stance
  // the heel or toe pivot must not slide as the actor passes over it.
  for(const distance of [4,35,76,88,103,178,333,421,580]){
    const path=gait.plan(distance,88),n=path.length-1;
    assert.equal(path[n],distance);
    const previous=[];
    for(let i=0;i<=n*120;i++){
      const s=i/120,x=s*distance/n;
      assert.ok(Math.abs(gait.progress(path,x)-s)<1e-8);
      let planted=0;
      for(const near of [false,true]){
        const boot=gait.foot(path,s,x,1,near),angle=boot.tilt;
        const edge=angle>0?27:-11;
        const gap=247-(boot.y+edge*Math.sin(angle)+15*Math.cos(angle));
        assert.ok(gap>=-1e-6&&gap<7,'clearance '+gap);
        if(gap<1e-6)planted++;
        const u=(s+(near?1.5:.5))%2;
        if(u<=1.15){
          const j=Math.round(s+.5-u);
          const pivot=x+boot.x-126+edge*Math.cos(angle)-15*Math.sin(angle);
          assert.ok(Math.abs(pivot-(gait.mark(path,j,near,1)+edge))<1e-6,'boot slides')
        }
        const last=previous[+near];
        if(last)assert.ok(Math.abs(last.y-boot.y)<2&&Math.abs(last.x-boot.x)<4,'abrupt ankle jump');
        previous[+near]=boot
      }
      assert.ok(planted,'airborne at '+x);
      if(!i||i===n*120)assert.equal(planted,2)
    }
  }
  for(const fps of [15,30,60,120]){
    begin(fresh());approach(680);
    for(let i=0;i<fps*.6;i++)moveActor(1/fps);
    const halfway=px;approach(600);
    assert.equal(px,halfway);
    for(let i=0;i<4*fps;i++)moveActor(1/fps);
    assert.equal(px,600);assert.equal(pace,0);
    approach(410);moveActor(1/fps);approach(650);
    for(let i=0;i<2*fps;i++)moveActor(1/fps);
    assert.equal(px,650);assert.equal(dir,1)
  }
  console.log('PASS foot placement, clearance, redirection and braking at 15–120 fps.');
  assert.equal(Object.keys(loose).length,12);
  for(const [id,[flag,x,y]] of Object.entries(loose)){
    const [n]=spotIndex[id];
    const [,,cx,cy,w,h]=areas[n].find(a=>a[0]===id);
    assert.ok(Math.abs(cx-x/8.32)<=w/2&&Math.abs(cy-y/4.66)<=h/2,id+' art outside target');
    assert.ok(!f(flag))
  }
  // Interrupt a walk with a new destination. A cancelled action cannot fire on arrival.
  begin(fresh());cmd('spot:exit');moveActor(.08);cmd('spot:wall');
  for(let i=0;i<200;i++)moveActor(1/60);
  assert.ok(f('birdA')&&!state.seen.exit);
  settings.instant=true;
  // A new game must not reveal the caller before Silas answers.
  begin(fresh());cmd('book');assert.doesNotMatch(ui.innerHTML,/Mira|dead engineer/);cmd('close');
  spot('phone','signed','why','hired');spot('pc');go(1);spot('len');go(18);spot('wash');go(1);
  cmd('item:letter');spot('len');assert.ok(f('letterDone')&&!got('letter'));
  // Old saves had no puzzle drafts. Reopen a lock, reload and verify that
  // an extra key cannot erase its four digits.
  const legacy=read('auto');delete legacy.pose;delete legacy.drafts;begin(legacy);
  spot('locker');inputs(0,0);cmd('close');begin(read('auto'));spot('locker');inputs(1,7,9);
  assert.equal(minigame.value,'0017');inputs('OK');assert.ok(!state.drafts.pin);
  begin(finalState);
  go(10);cmd('spot:ruth');assert.doesNotMatch(ui.innerHTML,/missing a watch|find it in her things/);skip();
  go(5);cmd('spot:bloom');assert.doesNotMatch(ui.innerHTML,/need sterile glass/);skip();
  go(23);cmd('spot:finch');assert.doesNotMatch(ui.innerHTML,/Bring a plate/);skip();
  console.log('PASS',probes,'interactions with frame-by-frame movement, destination bounds, redirection, early items, legacy saves and repeat visits.');

  // A second playthrough avoids favors and the optional broadcast, declines the
  // bargain, and takes the anonymous print route. A conclusion must still exist.
  begin(fresh());spot('phone','hired');spot('pc');go(1);spot('len');spot('locker');inputs(0,0,1,7,'OK');
  go(16);spot('pax');go(3);spot('bag');cmd('item:coil');cmd('item:battery');skip();
  spot('ticket','use:ticket','go:20');spot('hatch');go(22);use('relay','grid');spot('lever');inputs(0,3,1,2,'OK');
  spot('radio');link(1,'cab','oath');
  go(2);spot('doctor');use('wafer','chair');inputs('up0','up0','up0','down1','OK');
  go(4);spot('inez');spot('jukebox');inputs(2,4,1,3,'OK');
  go(5);spot('desk');spot('pump');assert.ok(!knows('witness'));
  link(0,'death','pulse');spot('pump');spot('desk');
  go(19);spot('tape');go(0);spot('file');go(8);use('key','box');
  go(9);spot('payphone');go(10);spot('ruth','go:21');spot('medkit');spot('lesson');
  go(11);use('fuse','breaker');spot('sluice');inputs('up0','up0','up0','up1','down2','down2','OK');
  link(2,'voice','order');go(6);spot('oren');spot('drawers');use('plate','film');
  go(23);cmd('item:plate');spot('press','quietPress');go(15);cmd('item:writ');spot('rin','go:14');
  spot('voss','refuse');spot('lap');go(13);spot('stand');inputs(6);cmd('close');
  begin(read('auto'));spot('stand');assert.equal(minigame.value,'6');inputs(7,1);
  go(6);cmd('item:root');spot('vault','close');
  assert.equal(countSide(),0);assert.ok(!knows('city')&&!f('public')&&!f('bargain'));
  assert.ok(steps().some(([id])=>id==='kit'));
  spot('core');assert.equal(ui.innerHTML.match(/ disabled/g).length,3);cmd('confirm:dark');cmd('end:dark');
  assert.ok(ui.innerHTML.includes('blank spaces'));
  cmd('revisit');go(12);spot('kit');go(7);spot('core');
  assert.equal(ui.innerHTML.match(/ disabled/g).length,2);
  console.log('PASS anonymous route with no side cases, refused offer, partial trial, late recruitment and ending locks.');

  begin(fresh());cmd('bag');assert.ok(ui.innerHTML.includes('pockets are empty'));cmd('close');
  const ids=Object.keys(items);
  assert.deepEqual(Object.keys(observations).sort(),[...ids].sort());
  award(...ids);refresh();cmd('item:coil');
  const snapshot=JSON.stringify(state);
  cmd('bag');
  for(const id of ids){
    cmd('inspect:'+id);assert.equal(modal,'bag');assert.equal(inspected,id);
    assert.ok(ui.innerHTML.includes(observations[id]));
    assert.ok(ui.innerHTML.includes('data-a="hold:'+id+'"'));
    assert.equal(selected,'coil');assert.equal(JSON.stringify(state),snapshot)
  }
  cmd('close');assert.equal(selected,'coil');
  begin(fresh());award('coil','battery');refresh();cmd('bag');
  cmd('inspect:coil');cmd('hold:coil');assert.equal(selected,'coil');
  cmd('inspect:coil');cmd('inspect:battery');cmd('item:battery');skip();
  assert.deepEqual(state.bag,['relay']);cmd('bag');assert.equal(inspected,'relay');
  cmd('hold:relay');cmd('inspect:relay');cmd('item:relay');assert.equal(selected,'');
  console.log('PASS all '+ids.length+' inspections without side effects, use, combine and put away.');
  title();cmd('credits');cmd('gallery');
  for(let i=0;i<4;i++){
    assert.equal(printIndex,i);assert.equal($('.gallery img').src,src(printId(i)));cmd('print:next')
  }
  assert.equal(printIndex,0);cmd('print:prev');assert.equal(printIndex,3);
  cmd('close');assert.equal(modal,'credits');cmd('close');
  settings.reduced=false;
  for(const [room,key,line] of [[1,'len',2],[9,'craneB',0],[6,'vault',0]]){
    const data=fresh();data.room=room;begin(data);
    if(key==='vault')award('root');
    act(key,key==='vault'?'root':'');refresh();
    for(let i=0;i<line;i++){
      assert.ok(!ui.innerHTML.includes('storyArt'));cmd('advance')
    }
    assert.ok(ui.innerHTML.includes('storyArt'));
    assert.equal($('.storyArt').src,src(printId(storyPrints[state.room])));
    begin(read('auto'));assert.ok(ui.innerHTML.includes('storyArt'));
    cmd('advance');assert.ok(!ui.innerHTML.includes('storyArt'))
  }
  const data=fresh();data.room=1;begin(data);
  px=goal=566;attention='locker';dir=1;act('openLocker');
  assert.equal(lockerMotion(elapsed).opening,0);
  assert.ok(lockerMotion(elapsed+.4).opening>0&&lockerMotion(elapsed+.4).opening<1);
  assert.equal(lockerMotion(elapsed+1.02).reach,1);
  assert.ok(lockerMotion(elapsed+1.22).carrying);
  assert.equal(lockerMotion(elapsed+2).reach,0);
  settings.reduced=true;
  assert.deepEqual(lockerMotion(elapsed+.4),{opening:1,reach:0,carrying:false});
  settings.reduced=false;resetLayers();
  assert.equal(lockerMotion(elapsed).opening,1);
  assert.notDeepEqual(speechBeats('Hello.'),speechBeats('Yes.'));
  assert.deepEqual(speechBeats('No.').slice(-4),[0,0,0,0]);
  console.log('PASS artwork gallery, illustrated dialogue saves, shutter timing, reduced motion and speech pauses.');
  settings.instant=false;
  let at60;
  for(const fps of [60,4,6,10,15,30,120]){
    const visit=fresh();visit.room=1;begin(visit);
    px=goal=347;let arrivals=0;
    approach(566,()=>arrivals++,'locker');
    for(let i=0;i<fps;i++)advanceScene(1/fps);
    if(fps===60)at60=px;
    assert.ok(px>347&&px<566&&Math.abs(at60-px)<.25,'timing at '+fps+' fps, x='+px);
    for(let i=0;i<fps;i++)advanceScene(1/fps);
    assert.equal(px,566);assert.equal(arrivals,1)
  }
  console.log('PASS market walking speed and single arrival at 4–120 fps.');
}
vm.runInContext('('+exercise.toString()+')()',game,{filename:'exercise.js'});
assert.equal(seen.size,18);
vm.runInContext('recordings.previews.forEach((s,i)=>assert.ok(recordings.index[takeKey(i,s)]))',game);
console.log('PASS',Object.keys(pack.index).length,'indexed clips,',seen.size,'speakers, all visited dialogue paths and 18 previews.');
