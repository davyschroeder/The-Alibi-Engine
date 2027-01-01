// Hosted mode. Run with the same Playwright dependency as test/browser.cjs.
const {chromium}=require('playwright-core'),http=require('node:http'),path=require('node:path');
const fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
let count=0,broken=true,stall=false;
const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+(req.url==='/'?'/index.html':req.url));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return}
  if(file.endsWith('.bin')){
    count++;
    if(stall)return; // Simulate a connection waiting for the first byte.
    if(broken){res.end('bad data');return}
  }
  const types={'.html':'text/html','.css':'text/css','.js':'application/javascript','.mp3':'audio/mpeg','.webp':'image/webp'};
  res.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');
  fs.createReadStream(file).on('error',()=>res.end()).pipe(res)
});
async function check(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'});
  try{
    const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const press=key=>p.locator('[data-a="'+key+'"]').first().tap();
    const shot=async n=>{if(process.env.GAME_SHOTS)await p.screenshot({path:process.env.GAME_SHOTS+'/audio-'+n+'.jpg'})};
    await p.goto('http://127.0.0.1:'+server.address().port);
    await press('new');assert.equal(count,0);
    await shot('prompt');await press('voicemode:cast');
    await p.getByText('Download incomplete.',{exact:false}).waitFor();
    broken=false;
    await press('voicemode:cast');
    await p.locator('.voicing .chat').waitFor();
    const downloads=count;
    assert.ok(count>=recordCount());
    assert.equal(await p.locator('.chat .listen').count(),0);
    assert.equal(await p.locator('.speech .micro').textContent(),'1 / 2');
    await p.keyboard.press('r');await press('advance');
    await p.locator('.voicing .chat').waitFor();
    await press('advance');
    await press('pause');await press('settings');await press('cast');
    await p.locator('.roleSample').first().waitFor();
    assert.equal(await p.locator('.roleSample').count(),18);
    await shot('cast');
    // The sample, game and casebook must use the same Len treatment.
    await press('audition:2');await p.locator('#stage.voicing').waitFor();
    const reviewed=await p.evaluate(async lines=>{
      let checked=0;
      for(const [,i,line] of lines){
        const key=takeKey(i,line),[n,start,len]=recordings.index[key];
        const bank=await (await caches.open('alibi-voices-v1')).match('sound/'+recordings.files[n][0]);
        const original=await sound.decode((await bank.arrayBuffer()).slice(start,start+len));
        const played=await voicePack.clip(i,line),track=played.getChannelData(0);
        if(played.length===original.length||!track.every(Number.isFinite)||
           !track.some(x=>Math.abs(x)>.08)||track.some(x=>Math.abs(x)>1))throw Error('Len voice edit '+key);
        const delta=({'1eixz6z':.144,'jtqano':-.356})[key];
        if(delta&&Math.abs(played.duration-original.duration-delta)>.003)throw Error('Missing pickup '+key);
        checked++
      }
      return checked
    },require('../tools/cues.json').filter(row=>row[1]===2));
    assert.equal(reviewed,16);
    await press('audition:8');await p.locator('#stage.voicing').waitFor();
    await press('close');await p.locator('#stage.voicing').waitFor({state:'detached'});
    await p.reload();await press('resume');await press('pause');await press('settings');await press('cast');
    await press('audition:0');await p.locator('#stage.voicing').waitFor();
    await press('close');
    const summary=await p.evaluate(async()=>{
      let decoded=0,duration=0;
      for(const [name,bytes] of recordings.files){
        const hit=await (await caches.open('alibi-voices-v1')).match('sound/'+name);
        const data=await hit.arrayBuffer();
        if(data.byteLength!==bytes)throw Error('Missing bytes: '+name);
        for(const [i,start,length] of Object.values(recordings.index)){
          if(recordings.files[i][0]!==name)continue;
          const clip=await sound.decode(data.slice(start,start+length));
          if(clip.duration<.25||!clip.getChannelData(0).some(v=>Math.abs(v)>.04))throw Error('Silent clip '+start);
          decoded++;duration+=clip.duration
        }
      }
      return [decoded,Math.round(duration)]
    });
    assert.equal(count,downloads);assert.equal(summary[0],622);
    await press('voicepack');await press('voicemode:remove');
    await p.getByText('Downloaded voices removed.').waitFor();
    assert.equal(await p.evaluate(()=>caches.has('alibi-voices-v1')),false);
    // A privacy setting may throw on access, rather than returning undefined.
    await p.evaluate(()=>Object.defineProperty(window,'caches',{get(){throw Error('Storage disabled')}}));
    stall=true;
    await press('voicemode:cast');
    await press('voicemode:cancel');
    stall=false;
    await p.locator('[data-a="voicemode:cast"]').waitFor();
    await press('voicemode:cast');
    await p.locator('[data-a="cast"]').waitFor();
    assert.equal(await p.evaluate(()=>settings.voiceMode),'cast');
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem(prefix+'settings')).voiceMode),'');
    await press('cast');await press('audition:1');
    await p.locator('#stage.voicing').waitFor();
    const beforeReload=count;
    await p.reload();await press('resume');
    await p.locator('[data-a="voicemode:off"]').waitFor();
    assert.equal(count,beforeReload);
    assert.deepEqual(errors,[]);
    console.log('PASS all 16 Len Wu lines, consent, bad data, retry, cache, 18 previews available, replay, stop, removal, cancellation and session-only storage.',summary[0],'decoded clips,',summary[1],'seconds.')
  }finally{await browser.close()}
}
function recordCount(){return fs.readdirSync(path.join(root,'sound')).filter(n=>n.endsWith('.bin')).length}
check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
