// Run with CHROME and playwright-core as for browser.cjs. Probe the artwork,
// independently of the button centres. All eight optional routes are open.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'living-city-'));
const file=path.join(dir,'copy.html');
const targets=[
 [[489,190],[647,146]],[[164,263],[551,419]],[[596,180],[770,99]],[[409,65],[50,237]],
 [[212,105],[48,86]],[[258,234],[740,74]],[[238,202],[610,356]],[[389,343],[553,123]],
 [[60,402],[740,256]],[[418,123],[289,350]],[[74,414],[664,71]],[[132,112],[294,445]],
 [[94,222],[510,347]],[[221,153],[438,285]],[[50,121],[758,112]],[[318,122],[803,228]],
 [[74,318],[751,214]],[[255,283],[786,374]],[[129,80],[538,326]],[[205,69],[529,344]],
 [[644,317],[213,172]],[[784,96],[657,261]],[[113,72],[600,385]],[[621,231],[460,408]],
 [[132,182],[415,139],[584,262],[730,228]],[[142,135],[155,269],[369,240],[725,214]],
 [[123,181],[418,161],[416,277],[698,193]],[[126,231],[422,83],[458,240],[732,270]],
 [[172,185],[465,152],[502,249],[720,285]],[[109,248],[546,143],[693,163],[720,235]],
 [[100,184],[411,233],[394,318],[782,220]],[[125,222],[448,226],[666,248],[769,265]]
];
async function run(browser,width,height){
 const touch=width<1000,errors=[];
 const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,offline:true});
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>window.requestAnimationFrame=()=>0);
 await page.goto(require('node:url').pathToFileURL(file).href);
 await page.evaluate(async()=>{
  settings.muted=true;settings.voiceMode='off';settings.markers=false;settings.reduced=false;settings.instant=true;
  await Promise.all(['weather','layers','machinery','vale','cast','portraits',...places.keys()].map(k=>bitmap(k).decode()));
  window.openRoom=n=>{
   const s=fresh();s.room=n;s.opened=places.map((_,i)=>i);
   begin(s);drawFrame(lastTick+33);
   for(const a of document.getAnimations())if(a.effect.getTiming().iterations!==Infinity)a.finish()
  }
 });
 const total=await page.evaluate(()=>{
  let count=0;
  for(let n=0;n<32;n++){
   openRoom(n);
   const bounds=[];
   for(const el of document.querySelectorAll('#spots .spot')){
    const box=el.getBoundingClientRect();
    for(const [name,b] of bounds){
     if(Math.min(b.right,box.right)-Math.max(b.left,box.left)>.1 &&
        Math.min(b.bottom,box.bottom)-Math.max(b.top,box.top)>.1)
       throw Error('Overlapping '+name+' and '+el.dataset.a+' in '+places[n]);
    }
    bounds.push([el.dataset.a,box]);
    const hit=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
    if(hit?.closest('button')!==el)throw Error('Centre '+el.dataset.a+' in '+places[n]);
    count++
   }
  }
  return count
 });
 assert.equal(total,218);
 if(!touch)await page.evaluate(()=>{
  // Compare the actual stage at two times. Ignore the UI and player.
  const pixels=(n,t,rect)=>{
   const bg=plate(n);
   ctx.drawImage(bg,0,0,832,468);
   stageLayers(n,t,bg);
   return new Uint32Array(ctx.getImageData(...rect).data.buffer)
  };
  const different=(a,b)=>a.reduce((k,v,i)=>k+Number(b[i]!==v),0);
  for(const [n,rect] of [[11,[215,270,58,40]],[15,[282,18,240,143]],[29,[450,112,151,72]],[30,[260,308,105,46]]]){
   openRoom(n);
   if(different(pixels(n,1,rect),pixels(n,6,rect))<80)throw Error('Missing motion '+places[n]);
   settings.reduced=true;
   if(different(pixels(n,1,rect),pixels(n,6,rect)))throw Error('Reduced motion '+places[n]);
   settings.reduced=false
  }
  for(const [n,trigger,rect] of [[23,'printed',[0,140,38,53]],[31,'dispatch',[430,202,35,70]]]){
   openRoom(n);
   const idle=pixels(n,elapsed+.83,rect);
   set(trigger);
   if(different(idle,pixels(n,elapsed+.83,rect))<80)throw Error('No response to '+trigger);
   if(different(idle,pixels(n,elapsed+4,rect)))throw Error('Did not settle '+trigger)
  }
 });
 let checks=0,singles=0;
 for(const [n,list] of targets.entries()){
  for(const [j,[x,y]] of list.entries()){
   const [u,v]=await page.evaluate(([n,x,y])=>{
    openRoom(n);
    const b=world.getBoundingClientRect();
    return [b.x+x*b.width/832,b.y+y*b.height/468]
   },[n,x,y]);
   if(touch)await page.touchscreen.tap(u,v);else await page.mouse.click(u,v);
   const id='detail'+n+'_'+j;
   const ok=await page.evaluate(id=>state.seen[id]&&state.room===Number(id.slice(6).split('_')[0])&&!!state.chat,id);
   if(!ok)errors.push([width,id,x,y,await page.evaluate(()=>[state.room,attention,modal])]);
   if(await page.evaluate(()=>state.chat?.lines.length===1)){
    assert.equal(await page.locator('.chat .listen, .chat .micro').count(),0);
    singles++
   }
   checks++;
  }
 }
 assert.ok(singles>0);
 await page.close();
 console.log(width,'centres',total,'mouse or tap',checks,'errors',errors);
 return errors
}
(async()=>{
 execFileSync(process.execPath,[path.join(__dirname,'..','portable.cjs'),file]);
 const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'});
 try{
  for(const [w,h] of [[1366,768],[709,1240],[844,390]])if((await run(browser,w,h)).length)process.exitCode=1
 }finally{await browser.close()}
})().finally(()=>fs.rmSync(dir,{recursive:true,force:true})).catch(e=>{console.error(e);process.exitCode=1});
