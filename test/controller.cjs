// Run with the Chrome and playwright-core setup used by browser.cjs.
// Only the Gamepad API is emulated. No command calls, game state mutations,
// pointer clicks or key events are used to play the investigation.
const {chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'alibi-controller-'));
const file=path.join(dir,'play.html');
execFileSync(process.execPath,[path.join(__dirname,'..','portable.cjs'),file]);

async function play(){
  const p=window.pad,frame=()=>new Promise(requestAnimationFrame);
  const el=q=>document.querySelector(q);
  const focused=()=>el('.padFocus');
  const id=b=>b?.dataset.a||b?.dataset.setting;
  const assert=(ok,text)=>{if(!ok)throw Error(text+' / '+id(focused())+' in '+(el('h2,.location strong,.chat .kicker')?.textContent||'title'))};
  const tap=async n=>{
    p.buttons[n].pressed=true;await frame();
    p.buttons[n].pressed=false;await frame()
  };
  const wait=async q=>{
    for(let i=0;i<350;i++){if(el(q))return;await frame()}
    assert(false,'Missing '+q)
  };
  const select=async key=>{
    const candidates=[...document.querySelectorAll('button:not(:disabled),input')].filter(b=>!b.closest('[inert],.head')&&b.getClientRects().length);
    const spot=key.startsWith('spot:');
    const order=spot?[...document.querySelectorAll('.spot')].sort((a,b)=>a.offsetLeft+a.offsetWidth/2-b.offsetLeft-b.offsetWidth/2):candidates;
    assert(order.some(b=>id(b)===key),'Unavailable '+key);
    for(let i=0;i<=order.length;i++){
      if(id(focused())===key)return;
      const diff=order.findIndex(b=>id(b)===key)-order.indexOf(focused());
      await tap(diff<0?4:5)
    }
    assert(false,'Unreachable '+key)
  };
  const press=async key=>{await select(key);await tap(0)};
  const shot=async label=>{if(window.capture){await new Promise(r=>setTimeout(r,270));await window.capture(label)}};
  const skip=async(...answers)=>{
    let n=0;
    while(el('.chat')){
      assert(++n<24,'Stuck dialogue');
      if(el('.advance'))await tap(0);
      else await press('answer:'+(answers.shift()||'close'))
    }
    assert(!answers.length,'Unused reply '+answers)
  };
  const seen=new Set(),rooms=new Set();
  const inspect=async()=>{
    const r=el('.location strong').textContent;
    if(rooms.has(r))return;
    rooms.add(r);
    const count=document.querySelectorAll('.spot').length;
    for(let i=0;i<count;i++){
      await tap(5);
      const b=focused();
      assert(b?.matches('.spot'),'Shoulder navigation');
      seen.add(id(b))
    }
  };
  const go=async n=>{
    if([0,1,18].includes(state.room))await press(id(el('.exitSpot')));
    else await tap(6);
    await press('go:'+n);await inspect()
  };
  const spot=async(k,...answers)=>{await press('spot:'+k);await skip(...answers)};
  const take=async k=>{await tap(3);await press('inspect:'+k);await tap(2)};
  const use=async(k,v,...answers)=>{await take(k);await spot(v,...answers)};
  const mix=async(a,b)=>{await take(a);await take(b);await skip()};
  const inputs=async(...seq)=>{for(const n of seq)await press('play:'+n);await skip()};
  const puzzle=async(k,...seq)=>{await press('spot:'+k);await inputs(...seq)};
  const link=async(i,a,b)=>{
    await tap(7);await tap(7);await tap(7);await press('link:'+i);
    await press('pair:'+a);await press('pair:'+b);
    if(i===2)await shot('records');
    await press('match');await skip()
  };
  await frame();
  p.axes[0]=.14;await frame();assert(!focused(),'Drift');
  p.axes[0]=0;await tap(8);await shot('guide');
  assert(el('.bindings')&&el('.body').scrollTop===0,'Guide must open at the first row');
  await tap(1);
  assert(id(focused())==='new','Title');
  await shot('title');
  await tap(13);assert(id(focused())==='settings','D-pad down');
  await tap(0);await select('voice');
  const v=+focused().value;await tap(14);assert(+focused().value===v-5,'Slider');
  await tap(15);await tap(1);await press('new');await wait('.castModes');
  await press('voicemode:off');await wait('.chat');
  p.buttons[0].pressed=true;
  for(let i=0;i<16;i++)await frame();
  assert(el('.chat'),'Held confirm skipped two lines');
  p.buttons[0].pressed=false;await frame();await skip();
  await inspect();await shot('office');
  const x=px;
  p.axes[0]=1;for(let i=0;i<12;i++)await frame();
  p.axes[0]=0;for(let i=0;i<13;i++)await frame();
  assert(px>x&&px===goal,'Manual walk and braking');
  p.axes[0]=-.8;await frame();await frame();
  p.connected=false;await frame();await frame();
  assert(!focused()&&!drive,'Disconnect during walking');
  p.axes[0]=0;p.connected=true;p.id='Sony DualSense';await tap(2);
  assert(el('.reveal')&&el('#stage').dataset.accept==='×','Reconnect and PlayStation labels');
  await tap(2);
  // Select a target while the stick is still held. Its automatic approach
  // should take priority until the stick passes back through neutral.
  p.axes[0]=-.8;await frame();await frame();await tap(0);
  const to=id(focused());
  for(let i=0;i<6;i++)await frame();
  assert(el('.chat')||tracking===to.slice(5),'Stick interrupted approach');
  p.axes[0]=0;await frame();
  if(!el('.chat'))await tap(1);else await skip();
  await tap(9);await press('settings');await press('instant');
  await tap(1);await tap(9);
  await press('spot:phone');await tap(0);await tap(0);await tap(0);
  await shot('phone');await skip('hired');await spot('pc');
  await tap(9);await press('slots');await press('save:1');await tap(1);await press('title');
  await press('load');await press('load:1');
  await spot('wall');await go(1);await spot('len');
  await go(18);await spot('wash');await go(1);await spot('len');
  await select('spot:locker');await shot('market');await tap(0);await shot('pin');
  // Move around the numerical keypad with the D-pad and enter two zeros.
  for(const key of [15,13,13,13])await tap(key);
  assert(id(focused())==='play:0','Spatial keypad');
  await tap(0);await tap(0);await inputs(1,7,'OK');
  await tap(3);await tap(7);await press('zoom');
  const lens=el('.lightbox canvas'),origin=lens.style.transformOrigin;
  p.axes[2]=.8;await frame();await frame();p.axes[2]=0;
  assert(origin!==lens.style.transformOrigin,'Pan zoomed item');
  await tap(1);await press('notes');await shot('bag');await tap(3);
  await go(2);await spot('doctor');await spot('vial');
  await use('wafer','chair');await inputs('up0','up0','up0','down1','OK');await link(0,'death','pulse');
  await go(4);await spot('inez');await puzzle('jukebox',2,4,1,3,'OK');
  await go(5);await use('ampoule','bloom');await spot('desk');await spot('pump');await go(2);await spot('doctor');
  await go(3);await spot('bag');await spot('ticket','use:ticket','go:20');await inspect();await spot('seat');await spot('hatch');
  await go(16);await spot('pax');await mix('battery','coil');
  await go(22);await use('relay','grid');await puzzle('lever',0,3,1,2,'OK');await spot('radio');await link(1,'cab','oath');
  await go(12);await spot('kit');await spot('reel');await mix('spool','ribbon');await go(4);await spot('inez');
  await go(5);await spot('desk');await go(0);await spot('file');await go(8);await spot('coat');await use('key','box');
  await go(17);await spot('sui');await go(9);await spot('craneB');await spot('payphone');
  await go(10);await spot('ruth');await spot('ruth','go:21');await inspect();
  await spot('craneC');await spot('lesson');await spot('medkit');await spot('cots');
  await go(19);await spot('priest');await spot('tape');await go(11);await use('fuse','breaker');
  await puzzle('sluice','up0','up0','up0','up1','down2','down2','OK');await link(2,'voice','order');
  await go(6);await spot('oren');await spot('drawers');await use('plate','film');await spot('oren');
  await go(23);await use('plate','press','openPress');await go(15);await use('writ','rin','cycle');
  await go(14);await spot('voss','body','accept');await spot('lap');
  await go(13);await puzzle('stand',7,6,7,1);await go(6);await use('root','vault','halo');await inspect();
  await tap(7);await press('tab:evidence');
  p.axes[3]=1;await frame();await frame();p.axes[3]=0;assert(el('.body').scrollTop>0,'Scroll evidence');await tap(1);
  for(const [id,key] of [['doctor','pulse'],['kit','cab'],['rin','original']]){
    await tap(7);await press('tab:interviews');await press('probe:'+id);
    await press('present:'+id+':'+key);await skip()
  }
  await tap(7);await press('tab:interviews');await press('probe:pc');
  for(const k of [3,1,2,'OK'])await press('play:'+k);
  await skip('trustRin');await go(7);
  const inside=async(parent,id)=>{
    await go(parent);await select('spot:in'+id);seen.add(focused().dataset.a);
    await tap(id===25?0:10);assert(state.room===id,'Entering '+id);await inspect()
  };
  const search=async locations=>{
    for(const [parent,id,i] of locations){
      await inside(parent,id);await spot('detail'+id+'_'+i);await tap(6);
      assert(state.room===parent,'Returning from '+id)
    }
  };
  await search([[0,24,3],[1,25,3],[2,26,1],[3,27,2]]);
  await inside(0,24);await puzzle('detail24_0','02','10','21','OK');await tap(6);
  await search([[4,28,0],[10,29,3],[21,30,3]]);
  await inside(6,31);await puzzle('detail31_1','01','12','20','OK');
  await spot('detail31_2','airCalls');assert(f('airCalls'),'Radio outcome');
  await tap(6);await go(7);
  assert(rooms.size===32&&seen.size===218,'Rooms '+rooms.size+' targets '+seen.size);
  for(const end of ['air','dark','pact','chorus']){
    await press('spot:core');await press('confirm:'+end);await press('end:'+end);
    assert(/32 \/ 32 sites.*17 clues.*5 \/ 5 side cases/.test(el('.end .micro').textContent),'Ending '+end);
    await press('revisit')
  }
  assert(read('endings').length===4,'All endings')
}
(async()=>{
  const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'});
  const page=await browser.newPage({viewport:{width:1024,height:576}});
  const errors=[];
  page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
  const shots=process.env.GAME_SHOTS;
  if(shots){
    fs.mkdirSync(shots,{recursive:true});
    await page.exposeFunction('capture',name=>page.screenshot({path:path.join(shots,'pad-'+name+'.jpg')}).then(()=>null))
  }
  try{
    await page.addInitScript(()=>{
      window.pad={connected:true,index:0,id:'Xbox Wireless Controller',mapping:'standard',axes:[0,0,0,0],
        buttons:Array.from({length:17},()=>({value:0,pressed:false}))};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[pad.connected?pad:null]})
    });
    await page.goto(pathToFileURL(file).href);
    await page.evaluate(play);
    if(errors.length)throw Error(errors.join('\n'));
    console.log('PASS simulated controller only, 32 rooms, 218 targets, nine puzzles, four endings, walking, disconnect, save/load, inventory and casebook.')
  }catch(err){
    if(shots)await page.screenshot({path:path.join(shots,'pad-error.jpg')});
    throw err
  }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exitCode=1});
