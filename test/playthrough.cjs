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
for(const file of ['audio','art','case','game']) vm.runInContext(fs.readFileSync(path.join(gameRoot,file+'.js'),'utf8'),game,{filename:file+'.js'});
function exercise(){
  settings.instant=true;
  const cmd=a=>{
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
  assert.equal(areas.length,24);assert.equal(places.length,24);assert.equal(lightRig.length,24);
  assert.equal(new Set(areas.flat().map(a=>a[0])).size,areas.flat().length);
  for(const [id,,x,y] of areas.flat()){
    assert.ok(x>0&&x<100&&y>0&&y<91,id)
  }
  cmd('settings');cmd('close');cmd('new');skip();spot('phone','why','signed','hired');spot('pc');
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
  assert.equal(state.visited.length,24);assert.equal(state.opened.length,24);
  assert.equal(state.proof.length,Object.keys(evidence).length);
  for(const tab of ['leads','evidence','deduce','jobs','log']){cmd('book');cmd('tab:'+tab);cmd('close')}
  for(const end of ['dark','chorus','pact','air']){
    spot('core');cmd('confirm:'+end);cmd('end:'+end);
    assert.equal(read('auto').end,end);cmd('revisit')
  }
  assert.equal(read('endings').length,4);
  console.log('PASS',state.visited.length,'locations,',areas.flat().length,'hotspots,',countSide(),'side cases,',state.proof.length,'evidence records, both lead orders, 4 endings and save/load.');
}
vm.runInContext('('+exercise.toString()+')()',game,{filename:'exercise.js'});
