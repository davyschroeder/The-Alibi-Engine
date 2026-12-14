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
  const preload=['rain','cast','vale','portraits',...Array.from({length:24},(_,i)=>i)].map(n=>bitmap(n));
  for(const image of preload){image.hidden=true;document.body.appendChild(image)}
  const check=()=>{
    try{
      const dims=document.querySelector('#stage').getBoundingClientRect();
      if(dims.width<800||dims.height<400)throw Error('Stage geometry '+dims.width+'x'+dims.height);
      requireVisible('.logo');
      if(preload.some(image=>!image.complete||!image.naturalWidth))throw Error('Missing artwork');
      click('settings');document.querySelector('[data-setting="instant"]').click();click('close');
      click('new');requireVisible('.portrait');click('advance');click('advance');
      click('scan');requireVisible('.tag');click('spot:phone');
      for(let i=0;i<3;i++)click('advance');
      click('answer:hired');click('advance');click('advance');
      click('spot:pc');for(let i=0;i<4;i++)click('advance');
      click('map');requireVisible('.place .thumb');click('go:1');
      click('spot:len');for(let i=0;i<3;i++)click('advance');click('answer:close');
      click('spot:locker');for(const v of [0,0,1,7,'OK'])click('play:'+v);
      click('advance');click('advance');click('map');click('go:2');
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
  ],{encoding:'utf8',timeout:45000,maxBuffer:16000000,stdio:['ignore','pipe','pipe']});
  if(!/<body[^>]*>\s*BROWSER_PASS/.test(out))throw Error(out.match(/<body[^>]*>\s*BROWSER_FAILURE[^<]*/)?.[0]||'Incomplete run. '+out.slice(out.indexOf('<body'),out.indexOf('<body')+410)+' … '+out.slice(-300));
  console.log('PASS offline Chrome, all assets, first case, map, inventory, two puzzles, deduction, save and resume.');
}finally{
  fs.rmSync(dir,{recursive:true,force:true,maxRetries:3});
}
