// Run real input through Chrome, independently of the direct game-state tests.
const { chromium }=require('playwright-core');
const { execFileSync }=require('node:child_process');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const { pathToFileURL }=require('node:url');
const assert=require('node:assert/strict');
const shots=process.env.GAME_SHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'alibi-browser-'));
const offline=path.join(temp,'play.html');
execFileSync(process.execPath,[path.join(__dirname,'..','portable.cjs'),offline]);
async function test(browser,phone){
  const viewport=phone?{width:844,height:390}:{width:1366,height:768};
  const page=await browser.newPage({viewport,hasTouch:phone,isMobile:phone});
  page.setDefaultTimeout(12000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const target=a=>a==='map'?page.locator('#spots .exitSpot'):a==='inside'?page.locator('#spots .insideSpot'):page.locator('button[data-a="'+a+'"]:visible:not([inert] *)');
  async function press(a){
    const t=a==='close'?target(a).first():target(a);
    if(phone)await t.tap();else await t.click();
    if(a==='map')await page.locator('.atlas').waitFor();
    if(a.startsWith('go:'))await page.locator('.atlas').waitFor({state:'detached'});
  }
  async function shot(name){
    if(!shots)return;
    await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))));
    await page.screenshot({path:path.join(shots,(phone?'phone-':'desktop-')+name+'.jpg'),quality:83});
  }
  async function skip(){
    await page.locator('.chat').waitFor();
    let n=0;
    while(await target('advance').count()){
      if(++n>15)throw Error('Dialogue stuck');
      if(phone)await press('advance');else await page.keyboard.press('Space')
    }
  }
  try{
    await page.goto(pathToFileURL(offline).href);
    await shot('menu');
    await press('credits');await press('gallery');
    for(let i=0;i<4;i++){
      const art=page.locator('.gallery img');
      await art.evaluate(el=>el.decode());
      assert.ok(await art.evaluate(el=>el.naturalWidth>=1500));
      if(i===1)await shot('gallery');
      if(phone)await press('print:next');else await page.keyboard.press('ArrowRight')
    }
    await press('close');await press('close');
    await press('mute');await page.reload();await press('settings');
    assert.ok(await page.locator('[data-setting=muted]').isChecked());await press('close');await press('mute');
    await press('settings');
    const rain=page.locator('[data-setting=rain]');
    await rain.uncheck();await press('close');await page.reload();await press('settings');
    assert.equal(await rain.isChecked(),false);await rain.check();await press('close');
    await press('new');await shot('voices');await press('voicemode:cast');await page.locator('.chat').waitFor();await shot('intro');await skip();await press('map');
    assert.equal(await page.locator('.pin').count(),1);await press('close');
    await press('scan');await shot('office');
    await press('spot:phone');await skip();await shot('call');
    if(!phone){
      const pose=()=>page.evaluate(()=>[px,dir,attention]);
      const before=await pose();await page.reload();await press('resume');
      assert.deepEqual(await pose(),before);
    }
    await press('answer:hired');await skip();
    await press('spot:pc');await skip();await press('map');await shot('map');assert.equal(await page.locator('.pin').count(),2);
    await press('go:1');
    assert.equal(await page.locator('#spots .insideSpot').count(),0);
    assert.equal(await target('map').getAttribute('data-a'),'spot:out1');
    await shot('market-street');await press('spot:walk');await skip();await press('scan');await shot('market');await press('spot:len');
    await press('advance');await press('advance');
    await page.locator('.storyArt.ready').waitFor();await shot('counter');await skip();
    await press('answer:close');await press('spot:locker');await target('play:0').waitFor();
    if(phone)for(const digit of ['0','0','1','7','OK'])await press('play:'+digit);
    else for(const key of ['0','0','3','Backspace','1','7','9','Enter'])await page.keyboard.press(key);
    await skip();await press('book');await shot('leads');await press('tab:jobs');await shot('jobs');
    await press('close');await press('bag');await shot('bag');
    const label=()=>page.locator('.findings h3').textContent();
    await press('inspect:stub');assert.equal(await label(),'Rail stub');
    await press('zoom');assert.equal(await target('zoom').getAttribute('aria-pressed'),'true');
    await press('notes');assert.match(await page.locator('.findings p').textContent(),/punched ticket/);
    await shot('inspect');await press('inspect:wafer');
    assert.equal(await target('zoom').getAttribute('aria-pressed'),'false');
    await press('hold:wafer');await press('inspect:wafer');await press('inspect:stub');
    assert.equal(await label(),'Rail stub');
    const controls=await page.locator('.examination .actions').boundingBox();
    assert.ok(controls.y+controls.height<=viewport.height&&controls.x+controls.width<=viewport.width);
    await press('close');assert.equal(await page.locator('.slot.chosen').count(),1);
    if(!phone){
      await target('item:wafer').hover();
      assert.equal(await page.locator('#focus').textContent(),'Put away Glass wafer');
      await target('item:stub').hover();
      assert.equal(await page.locator('#focus').textContent(),'Combine Glass wafer with Rail stub')
    }
    await press('item:wafer');assert.equal(await page.locator('.slot.chosen').count(),0);
    if(!phone){
      await target('item:wafer').click({button:'right'});assert.equal(await label(),'Glass wafer');
      await page.keyboard.press('ArrowDown');assert.equal(await label(),'Rail stub');
      await page.keyboard.press('Escape');await page.keyboard.press('i');
      assert.equal(await label(),'Glass wafer');await page.keyboard.press('i')
    }
    await press('pause');await press('slots');await press('save:1');await press('close');await press('title');await shot('saved-menu');
    await press('load');await press('load:1');await target('item:wafer').waitFor();
    {
      // Everything in this route is a user input. Do not write to game state.
      const checked=new Set(),targets=new Set();
      const inspect=async()=>{
        await page.locator('#spots .spot').first().waitFor({state:'attached'});
        const name=await page.locator('.location strong').textContent();
        if(checked.has(name))return;
        const checks=await page.locator('#spots button').evaluateAll(nodes=>nodes.map(el=>{
          const r=el.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
          return [el.dataset.a,at?.closest('button')?.dataset.a]
        }));
        for(const [id,hit] of checks)assert.equal(hit,id,'Hit area at '+name+' for '+id+' hits '+hit);
        await press('scan');
        const problems=await page.locator('#spots .tag').evaluateAll(nodes=>{
          const box=el=>el.getBoundingClientRect(),stage=box(document.querySelector('#stage'));
          const blocked=[...document.querySelectorAll('#hud .top button, .location, .bottom')];
          const collision=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
          const errors=[];
          for(const [i,n] of nodes.entries()){
            const r=box(n);
            if(!r.width||r.left<stage.left-1||r.right>stage.right+1||r.top<stage.top||r.bottom>stage.bottom)errors.push(n.textContent+' off stage');
            for(const other of [...blocked,...nodes.slice(i+1)])if(collision(r,box(other)))errors.push(n.textContent+' overlaps '+(other.textContent||other.className))
          }
          return errors
        });
        if(problems.length||name==='Signal Tower')await shot('labels-'+checked.size);
        assert.deepEqual(problems,[],'Scan label layout at '+name+' · '+problems.join(', '));
        await press('scan');

        assert.equal(await page.locator('#spots .exitSpot').count(),1);
        assert.equal(await page.locator('#hud [data-a="map"], #hud [data-a="inside"]').count(),0);
        checked.add(name);checks.forEach(([id])=>targets.add(id));
      };
      const go=async n=>{await press('map');await press('go:'+n);await inspect()};
      const talk=async(...answers)=>{
        await skip();
        for(const a of answers){
          await press('answer:'+a);
          if(a.startsWith('go:')||a==='close')return;
          if(await page.locator('.chat').count())await skip()
        }
      };
      const spot=async(id,...picks)=>{
        await press('spot:'+id);
        await talk(...picks);
        if(['kit','sui','ruth','pax','voss'].includes(id))await shot('after-'+id)
      };
      const item=async k=>press('item:'+k);
      const use=async(k,id,...picks)=>{await item(k);await spot(id,...picks)};
      const mix=async(a,b)=>{await item(a);await item(b);await skip()};
      const puzzle=async(id,seq)=>{
        await press('spot:'+id);
        for(const key of seq)await press('play:'+key);
        await skip()
      };
      const deduce=async(i,a,b)=>{
        await press('book');await press('tab:deduce');await press('link:'+i);
        if(i===2){
          await press('pair:death');await press('pair:oath');await press('match');
          assert.ok(await page.locator('.feedback').textContent());
        }
        await press('pair:'+a);await press('pair:'+b);
        if(i===2){
          await press('unpin:'+a);await press('pair:'+a);await shot('deduction');
          assert.equal(await page.locator('.compare .pinned').count(),2)
        }
        await press('match');await skip()
      };
      await inspect();
      await go(0);await spot('wall');
      // Stop an in-flight click by opening a menu. Wait past the original arrival.
      await press('spot:exit');await press('pause');await page.waitForTimeout(2200);
      assert.equal(await page.locator('h2').textContent(),'Investigation paused');
      await press('settings');await page.locator('[data-setting=reduced]').check();
      await press('close');await press('close');
      await go(18);assert.equal(await target('map').getAttribute('data-a'),'spot:door');
      await shot('spin-cycle');await spot('prints');await spot('wash');await go(1);await spot('len');
      await go(2);await spot('doctor','close');await spot('vial');
      await item('wafer');await press('spot:chair');await press('play:up0');await press('close');
      await page.reload();await press('resume');await item('wafer');await press('spot:chair');
      assert.equal(await page.locator('.display').first().textContent(),'2');
      for(const k of ['up0','up0','down1','OK'])await press('play:'+k);await skip();
      await deduce(0,'death','pulse');
      await press('pause');await press('settings');
      if(!phone){await page.locator('[data-setting=reduced]').uncheck();await page.locator('[data-setting=instant]').check()}
      else await page.locator('[data-setting=large]').check();
      await press('close');await press('close');
      await go(4);await spot('inez','close');await puzzle('jukebox',[2,4,1,3,'OK']);
      await go(5);await use('ampoule','bloom');await spot('desk');await spot('pump','close');
      await go(2);await spot('doctor');
      await go(3);await spot('bag');await spot('ticket','use:ticket','go:20');await inspect();
      await spot('seat');await spot('hatch');await go(16);await shot('pax-repairs');await spot('cell');await spot('pax','close');
      await mix('battery','coil');await go(22);await shot('tower-off');await use('relay','grid');await puzzle('lever',[0,3,1,2,'OK']);
      await shot('tower-on');await spot('radio');await deduce(1,'cab','oath');
      await go(12);await shot('booth');await spot('kit','close');await spot('reel');await mix('spool','ribbon');
      await go(4);await spot('inez');await go(5);await spot('desk');await go(0);await spot('file');
      await go(8);await spot('coat');await use('key','box');
      await go(17);await spot('sui');await go(9);await spot('craneB');await spot('payphone');
      await go(10);await spot('ruth');await spot('ruth','go:21');await inspect();
      await spot('craneC');await spot('lesson');await spot('medkit');await spot('cots');
      await go(19);await spot('priest');await spot('tape');
      await go(11);await use('fuse','breaker');
      await puzzle('sluice',['up0','up0','up0','up1','down2','down2','OK']);
      await deduce(2,'voice','order');
      await go(6);await spot('oren');await spot('drawers');await use('plate','film');await spot('oren');
      await go(23);await shot('press');await use('plate','press','openPress');
      await go(15);await use('writ','rin','cycle');
      await go(14);await shot('office-link');await spot('voss','body','accept');await spot('lap');
      await go(13);await puzzle('stand',[7,6,7,1]);await go(6);await use('root','vault','halo');await inspect();
      await press('book');await press('tab:deduce');await shot('board');
      assert.equal(await page.locator('.question .pinned').count(),6);
      await press('tab:evidence');await shot('photos');
      assert.equal(await page.locator('.exhibit canvas').count(),17);await press('close');
      await press('map');await shot('full-map');await press('close');await press('book');await press('tab:jobs');await shot('closed');await press('close');
      for(const [id,bad,good] of [['doctor','oath','pulse'],['kit','song','cab'],['rin','order','original']]){
        await press('book');await press('tab:interviews');await press('probe:'+id);
        await press('present:'+id+':'+bad);
        if(id==='doctor')await shot('interview');
        await press('present:'+id+':'+good);await skip()
      }
      await press('book');await press('tab:interviews');await shot('statements');
      await press('probe:pc');await press('play:3');await press('fieldnotes');await press('probe:pc');
      await target('play:1').waitFor();await shot('recording');
      await press('play:1');await press('play:2');await press('play:OK');await talk('trustRin');
      const enter=async parent=>{await go(parent);targets.add(await target('inside').getAttribute('data-a'));await press('inside');await inspect()};
      for(const [parent,n,i] of [[0,24,3],[1,25,3],[2,26,1],[3,27,2],[4,28,0],[10,29,3],[21,30,3]]){
        await enter(parent);await shot('interior-'+n);await spot('detail'+n+'_'+i);
        if(n===25){await press('book');await press('tab:night');await shot('notes');await press('close')}
        const out=target('map');if(phone)await out.tap();else await out.click()
      }
      await enter(0);await puzzle('detail24_0',['02','10','21','OK']);
      if(phone)await target('map').tap();else await target('map').click();
      await enter(6);await shot('interior-31');await puzzle('detail31_1',['01','12','20','OK']);
      await spot('detail31_2','sealCalls');
      if(phone)await target('map').tap();else await target('map').click();
      await go(7);

      for(const ending of ['air','dark','pact','chorus']){
        await press('spot:core');await press('confirm:'+ending);await press('end:'+ending);
        assert.match(await page.locator('.end .micro').textContent(),/32 \/ 32 sites.*17 clues.*5 \/ 5 side cases/);
        assert.match(await page.locator('.end').innerText(),/Rin knocks|Rin brings/);
        if(ending==='chorus')await shot('outcome');
        const fits=await target('revisit').evaluate(el=>{
          const r=el.getBoundingClientRect(),stage=document.querySelector('#stage').getBoundingClientRect();
          return r.top>stage.top && r.bottom<=stage.bottom&&r.right<=stage.right
        });
        assert.ok(fits,'Ending controls cut off on '+ending);
        await press('revisit')
      }
      assert.equal(checked.size,32);assert.equal(targets.size,218);
      console.log('PASS Chrome',phone?'touch,':'desktop,',checked.size,'locations,',targets.size,'hit targets, interrupted walk, restored puzzle, full campaign, four endings.')
    }

    assert.deepEqual(errors,[]);
    console.log('PASS',phone?'mobile touch':'desktop pointer and keyboard','including walking, dialogue, scan, map, locker, casebook and slots');
  }catch(e){console.error(errors);await shot('failure').catch(()=>{});throw e}
  finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'}),headless:true});
  try{await Promise.all([test(browser,false),test(browser,true)])}
  finally{await browser.close();fs.rmSync(temp,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exitCode=1});

