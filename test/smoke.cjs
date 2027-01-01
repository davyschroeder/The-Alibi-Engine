// Exercise a temporary offline build with the installed Chrome binary.
// No web server or browser automation packages are needed.
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');
const {tmpdir}=require('node:os');
const dir=fs.mkdtempSync(join(tmpdir(),'alibi-check-'));
const file=join(dir,'check.html');
function exercisePage(){
  const click=a=>{
    const button=document.querySelector('[data-a="'+a+'"]');
    if(!button||button.disabled||button.closest('[inert]'))throw Error('Unavailable control '+a);
    button.click()
  };
  const requireVisible=sel=>{
    const el=document.querySelector(sel);
    if(!el||el.clientWidth<1||el.clientHeight<1)throw Error('Not visible '+sel)
  };
  function checkWeather(){
    const el=document.createElement('canvas');el.width=832;el.height=468;
    const c=el.getContext('2d',{willReadFrequently:true});
    const dry={
      0:[452,179,68,39],3:[85,284,239,60],4:[34,83,123,238],
      8:[333,63,29,39],10:[81,103,143,297],11:[588,280,230,121],12:[255,244,56,16],
      15:[62,157,86,101],16:[229,90,38,33],17:[458,59,6,198],18:[331,133,13,210],
      20:[400,114,42,131],21:[238,93,260,164],22:[61,133,160,103],
      24:[548,231,96,47],25:[377,105,19,37],29:[366,43,9,219],30:[410,33,8,157]
    };
    for(let n=0;n<32;n++){
      const frame=t=>{
        c.clearRect(0,0,832,468);
        weather.paint(c,n,t);weather.paint(c,n,t,true);
        return new Uint32Array(c.getImageData(0,0,832,468).data.buffer)
      };
      const a=frame(.7),b=frame(1.02);
      if(!!weather.fields[n]!==a.some((pixel,i)=>pixel!==b[i]))throw Error('Rain motion '+n);
      if(n===1){
        // A faint handful of streaks disappears in the neon. Check bright
        // moving pixels in the open lane, separately for both depth passes.
        for(const near of [false,true]){
          c.clearRect(0,0,832,468);weather.paint(c,n,1.02,near);
          const lane=c.getImageData(333,66,188,336).data;
          let visible=0;
          for(let i=3;i<lane.length;i+=4)if(lane[i]>=85)visible++;
          if(visible<(near?180:240))throw Error('Market rain too faint '+near+' '+visible)
        }
        // Only foreground drops cross the stall and lockers. Street
        // splashes and distant rain must still respect the awnings.
        c.clearRect(0,0,832,468);
        for(let i=0;i<48;i++)weather.paint(c,n,i*.104);
        if(c.getImageData(0,0,320,468).data.some(Boolean)||
           c.getImageData(595,154,215,164).data.some(Boolean)||
           c.getImageData(325,191,75,64).data.some(Boolean))throw Error('Rain behind market props');
        for(const [label,x,y,w,h] of [['stall',18,116,280,198],['lockers',593,163,108,149],['vending unit',741,152,76,166]]){
          const sample=t=>{
            c.clearRect(0,0,832,468);weather.paint(c,n,t,true);
            return c.getImageData(x,y,w,h).data
          };
          const first=sample(.7),second=sample(.82);
          let moving=0;
          for(let i=3;i<first.length;i+=4)if(Math.abs(first[i]-second[i])>=85)moving++;
          if(moving<w*h*.004||moving>w*h*.08)throw Error('Foreground rain at '+label+' '+moving)
        }
        continue
      }
      // Accumulate more than one complete fall, including drops at the
      // intersection of two masks. Keep both layers in the same frame.
      for(let i=0;i<48;i++){
        weather.paint(c,n,i*.104);weather.paint(c,n,i*.104,true)
      }
      if(n===16){
        const sky=c.getImageData(365,96,84,24).data;
        if(!sky.some(Boolean))throw Error('Dry patch at the former painted vehicle');
        for(const box of [[472,65,58,14],[274,197,86,40],[500,147,332,184],[709,73,123,78]]){
          if(c.getImageData(...box).data.some(Boolean))throw Error('Indoor rain in Pax Repairs at '+box)
        }
      }
      if(!weather.fields[n]?.near&&c.getImageData(0,380,832,88).data.some(Boolean))throw Error('Indoor rain '+n);
      if(dry[n]&&c.getImageData(...dry[n]).data.some(Boolean))throw Error('Rain on prop '+n)
    }
    const mask=bitmap('weather');
    if(mask.naturalWidth!==4*weather.W||mask.naturalHeight!==Math.ceil(weather.tiles.length/4)*weather.H)throw Error('Weather mask dimensions');
    // Known rain streak in the office and a bolt in the tower.
    for(const [n,x,y] of [[0,367,52],[22,503,63]]){
      const image=bitmap(n);
      c.drawImage(image,0,0);
      const before=c.getImageData(x,y,1,1).data[1];
      c.drawImage(plate(n),0,0);
      if(before-c.getImageData(x,y,1,1).data[1]<40)throw Error('Baked weather '+n)
    }
  }
  function checkPax(){
    const {rain,reduced}=settings,bg=plate(16);
    const sample=(t,still=false)=>{
      settings.rain=false;settings.reduced=still;
      ctx.drawImage(bg,0,0,832,468);stageLayers(16,t,bg);
      return new Uint32Array(ctx.getImageData(0,0,832,468).data.buffer)
    };
    const changes=(a,b,x,y,w,h)=>{
      let sum=0;
      for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(a[832*j+i]!==b[832*j+i])sum++;
      return sum
    };
    const start=sample(.46),next=sample(1.41),taxi=sample(7.5);
    if(changes(start,next,366,91,78,32)<250||changes(taxi,next,370,119,74,26)<180)throw Error('Missing repair-shop traffic');
    for(const [x,y,w,h] of [[748,105,17,32],[777,101,16,32],[799,96,17,33],[642,206,26,38]]){
      if(changes(start,next,x,y,w,h)<45)throw Error('Unlit power cell at '+x)
    }
    for(const region of [[693,149,139,92],[700,95,40,52],[635,174,42,27],[468,48,90,35],[278,183,80,43]]){
      if(changes(start,next,...region)||changes(next,taxi,...region))throw Error('Moving light outside glass at '+region)
    }
    if(changes(sample(.46,true),sample(7.5,true),0,0,832,468))throw Error('Pax reduced motion');
    settings.rain=rain;settings.reduced=reduced
  }
  function checkOffice(){
    const bg=plate(0),{reduced,rain}=settings;
    settings.reduced=false;
    const snapshot=t=>{
      ctx.drawImage(bg,0,0,832,468);
      stageLayers(0,t,bg);looseObjects(0);
      return [[85,112,50,50],[456,172,75,32]].map(rect=>ctx.getImageData(...rect).data)
    };
    const base=snapshot(0);
    for(let i=1;i<=16;i++){
      const current=snapshot(i*.25);
      for(const [k,name] of ['Pinned clue','Desk lamp'].entries()){
        if(current[k].some((v,j)=>v!==base[k][j]))throw Error(name+' moved or flashed')
      }
    }
    for(const [enabled,reduce,expected] of [[true,false,true],[false,false,false],[true,true,false]]){
      settings.rain=enabled;settings.reduced=reduce;
      if(showWeather()!==expected)throw Error('Weather settings')
    }
    settings.reduced=reduced;settings.rain=rain
  }
  function checkLayers(){
    const el=document.createElement('canvas');el.width=832;el.height=466;
    const c=el.getContext('2d',{willReadFrequently:true});
    const poses=new Set(),path=gait.plan(528,88);
    for(let i=0;i<48;i++){
      c.clearRect(0,0,256,256);
      c.drawImage(gait.draw(bitmap('vale'),path,(2+i/24)*88,1),0,0);
      const data=c.getImageData(0,0,256,256).data;
      if(!data.subarray(245*256*4,248*256*4).some(Boolean))throw Error('No planted boot '+i);
      let value=5381;for(let j=3;j<data.length;j+=4)value=Math.imul(value,33)^data[j];
      poses.add(value)
    }
    if(poses.size!==48)throw Error('Duplicate stride');
    const item=document.createElement('canvas'),pictures=new Set();
    item.width=160;item.height=104;
    for(const id of Object.keys(items)){
      drawInspection(item,id);
      const pixels=new Uint32Array(item.getContext('2d').getImageData(0,0,160,104).data.buffer);
      let hash=5381;
      for(const pixel of pixels)hash=Math.imul(hash,33)^pixel;
      if(!pixels.some(Boolean)||pictures.has(hash))throw Error('Missing or repeated close-up '+id);
      pictures.add(hash)
    }
    const motion=settings.reduced;settings.reduced=false;
    for(const n of Object.keys(bones).map(Number)){
      const sample=(t,still)=>{
        c.clearRect(0,0,832,466);company(c,n,t,still);
        return new Uint32Array(c.getImageData(0,0,832,466).data.buffer)
      };
      const a=sample(.15,false),b=sample(1.55,false),u=sample(1,true),v=sample(6,true);
      if(!a.some((p,i)=>p!==b[i]))throw Error('No performance '+n);
      if(!u.some(Boolean)||u.some((p,i)=>p!==v[i]))throw Error('Still frame '+n)
    }
    settings.reduced=motion;resetLayers();
    for(let n=0;n<24;n++){
      const scene=stillScene(n,plate(n));
      if(!scene.width)throw Error('Missing still '+n)
    }
  }
  const preload=['weather','rain','cast','vale','layers','machinery','portraits',...artwork.map((_,i)=>printId(i)),...Array.from({length:32},(_,i)=>i)].map(n=>bitmap(n));
  for(const image of preload){image.hidden=true;document.body.appendChild(image)}
  const check=()=>{
    try{
      const dims=document.querySelector('#stage').getBoundingClientRect();
      if(dims.width<800||dims.height<400)throw Error('Stage geometry '+dims.width+'x'+dims.height);
      requireVisible('.logo');
      if(preload.some(image=>!image.complete||!image.naturalWidth))throw Error('Missing artwork');
      checkWeather();checkLayers();checkPax();
      click('settings');document.querySelector('[data-setting="instant"]').click();click('close');
      click('new');click('voicemode:off');requireVisible('.portrait');click('advance');click('advance');
      checkOffice();
      click('scan');requireVisible('.tag');click('spot:phone');
      for(let i=0;i<3;i++)click('advance');
      click('answer:hired');click('advance');click('advance');
      click('spot:pc');for(let i=0;i<4;i++)click('advance');
      click('spot:exit');requireVisible('.atlas .pin');click('go:1');
      click('spot:len');for(let i=0;i<3;i++)click('advance');click('answer:close');
      click('spot:locker');for(const v of [0,0,1,7,'OK'])click('play:'+v);
      click('advance');click('advance');click('bag');click('inspect:stub');
      requireVisible('.lightbox canvas');click('zoom');click('notes');
      if(!document.querySelector('.findings p').textContent.includes('punched ticket'))throw Error('Missing note');
      click('close');click('spot:out1');click('go:2');
      click('spot:doctor');for(let i=0;i<3;i++)click('advance');click('answer:close');
      click('item:wafer');click('spot:chair');requireVisible('.wave');
      for(const v of ['up0','up0','up0','down1','OK'])click('play:'+v);
      for(let i=0;i<3;i++)click('advance');
      click('book');click('tab:deduce');click('link:0');click('pair:pulse');click('pair:death');click('match');click('advance');
      click('pause');click('slots');click('save:1');click('close');click('title');click('resume');
      requireVisible('.bottom');
      drawFrame(performance.now()+100);
      if(!f('link0')||state.room!==2||!read('slot1')||window.testError)throw Error(window.testError||'Bad restored state');
      document.body.textContent='BROWSER_PASS';
    }catch(e){document.body.textContent='BROWSER_FAILURE '+e.message+' '+e.stack}
  };
  window.addEventListener('load',check);
}
try{
  execFileSync(process.execPath,[join(__dirname,'..','portable.cjs'),file]);
  const html=fs.readFileSync(file,'utf8').replace('<head>','<head><script>window.onerror=m=>{window.testError=m;document.title=m}</script>')
    .replace('</body>',()=>'<script>('+exercisePage.toString()+')()</script></body>');
  fs.writeFileSync(file,html);
  const out=execFileSync(process.env.CHROME||'google-chrome',[
    '--headless','--disable-gpu','--no-first-run','--disable-background-networking',
    '--window-size=1280,800','--user-data-dir='+join(dir,'profile'),'--virtual-time-budget=12000',
    '--autoplay-policy=no-user-gesture-required','--dump-dom',pathToFileURL(file).href
  ],{encoding:'utf8',timeout:45000,maxBuffer:55000000,stdio:['ignore','pipe','pipe']});
  if(!/<body[^>]*>\s*BROWSER_PASS/.test(out))throw Error(out.match(/<body[^>]*>\s*BROWSER_FAILURE[^<]*/)?.[0]||'Incomplete run. '+out.slice(out.indexOf('<body'),out.indexOf('<body')+410)+' … '+out.slice(-300));
  console.log('PASS offline Chrome, all assets, 48 stride samples, all inspection illustrations, live and still cast, Pax traffic and power cells, rain masks and animation, first case, map, inventory, two puzzles, deduction, save and resume.');
}finally{
  fs.rmSync(dir,{recursive:true,force:true,maxRetries:3});
}
