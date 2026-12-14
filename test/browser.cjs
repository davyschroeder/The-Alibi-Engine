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
  page.setDefaultTimeout(5200);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const target=a=>page.locator('button[data-a="'+a+'"]:visible:not([inert] *)');
  async function press(a){
    const t=target(a);
    if(phone)await t.tap();else await t.click();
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
    await press('new');await shot('intro');await skip();await press('scan');await shot('office');
    await press('spot:phone');await skip();await shot('call');await press('answer:hired');await skip();
    await press('spot:pc');await skip();await press('map');await shot('map');
    await press('go:1');await press('scan');await shot('market');await press('spot:len');await skip();
    await press('answer:close');await press('spot:locker');await target('play:0').waitFor();
    for(const digit of ['0','0','1','7','OK'])await press('play:'+digit);
    await skip();await press('book');await shot('leads');await press('tab:jobs');await shot('jobs');
    await press('close');await press('bag');await shot('bag');await press('close');
    await press('pause');await press('slots');await press('save:1');await press('close');await press('title');
    await press('load');await press('load:1');await target('item:wafer').waitFor();
    assert.deepEqual(errors,[]);
    console.log('PASS',phone?'mobile touch':'desktop pointer and keyboard','including walking, dialogue, scan, map, locker, casebook and slots');
  }catch(e){console.error(errors);await shot('failure');throw e}
  finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{await Promise.all([test(browser,false),test(browser,true)])}
  finally{await browser.close();fs.rmSync(temp,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exitCode=1});

