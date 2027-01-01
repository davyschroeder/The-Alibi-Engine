'use strict';
// The same binary assets are embedded in portable.cjs. Hosted builds request
// voice data only after the player selects the cast.
async function soundBytes(name,signal){
  if(typeof bundledSounds!=='undefined'){
    const s=atob(bundledSounds[name]);
    const bytes=new Uint8Array(s.length);
    for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i);
    return bytes.buffer
  }
  const response=await fetch('sound/'+name,{cache:'no-store',signal});
  if(!response.ok)throw Error('Missing audio');
  return response.arrayBuffer()
}
const voicePack=(()=>{
  const {files,index,previews}=recordings,portable=typeof bundledSounds!=='undefined';
  const rawFolder=!portable&&window.location?.protocol==='file:';
  const cacheName='alibi-voices-v1',memory=new Map(),length=files.reduce((s,f)=>s+f[1],0);
  const size=(length/1e6).toFixed(1)+' MB';
  let pending=null,controller=null,cachePromise,sessionOnly=false;
  async function cache(){
    if(portable)return null;
    try{return cachePromise??=window.caches?.open(cacheName).catch(()=>null)}
    catch{return null}
  }
  async function valid(data,n){
    if(!data||data.byteLength!==files[n][1])return false;
    if(!window.crypto?.subtle)return true;
    const digest=await window.crypto.subtle.digest('SHA-256',data);
    return Array.from(new Uint8Array(digest),c=>c.toString(16).padStart(2,'0')).join('')===files[n][2]
  }
  async function block(n,signal){
    if(memory.has(n))return memory.get(n);
    const name=files[n][0],url='sound/'+name;
    const c=await cache();
    let data;
    if(c){
      try{data=await (await c.match(url))?.arrayBuffer()}catch{}
    }
    if(!await valid(data,n)){
      if(signal?.aborted)throw Error('Cancelled');
      data=await soundBytes(name,signal);
      if(!await valid(data,n))throw Error('Damaged voice pack');
      if(signal?.aborted)throw Error('Cancelled');
      if(c){
        try{await c.put(url,new Response(data.slice(0)))}catch{sessionOnly=true}
      }else if(!portable)sessionOnly=true
    }
    if(signal?.aborted)throw Error('Cancelled');
    // Keep at most three banks in RAM if a persistent copy exists.
    if(!sessionOnly&&memory.size>=3)memory.delete(memory.keys().next().value);
    memory.set(n,data);
    return data
  }
  async function recorded(key){
    const range=index[key];
    if(!range)throw Error('Unrecorded line');
    const [n,offset,len]=range;
    const b=await block(n);
    return sound.decode(b.slice(offset,offset+len))
  }
  async function clip(i,line){
    const key=takeKey(i,line),dry=await recorded(key);
    if(i!==2||typeof lenWu==='undefined'||typeof AudioBuffer==='undefined')return dry;
    const voice=lenWu.edit(dry,key);
    const patch=lenWu.patches[key];
    if(voice===dry||!patch)return voice;
    // Both pickups are in the installed cast. Never lose the main line
    // because an optional bank has been evicted or is unavailable offline.
    try{
      const original=await recorded(patch.key);
      const word=lenWu.edit(original,patch.key);
      if(word!==original)return lenWu.join(voice,word,patch)
    }catch{}
    return voice
  }
  function cancel(){
    controller?.abort();controller=null;pending=null
  }
  function ask(data){
    if(settings.voiceMode||!window.AudioContext||settings.muted||!settings.voice)return false;
    pending=()=>begin(data);
    display();
    return true
  }
  function display(error=''){
    const first=!!pending,active=settings.voiceMode;
    const button=(mode,text)=>btn('voicemode:'+mode,text+(active===mode?' · ON':''),'action'+(mode==='cast'?' primary':''));
    panel('voicepack','English voices','Vesper City   /   18 characters',
      '<div class="castIntro">'+[0,1,6,7,9,10,8].map(pic).join('')+'</div>'+
      msg('Hear the full case with a distinct AI-generated voice for each character. Subtitles stay on.')+
      msg(error||(rawFolder?'For the full cast, play on the website or open the portable edition.':portable?'The voices are included in this edition.':'The download stays in this browser when storage is available.'),'note')+
      '<div class="castModes">'+(rawFolder?'':button('cast',portable?'Use included voices':(active==='cast'?'Check download':'Download voices')+' · '+size))+
      (window.speechSynthesis?button('device','Device voices'):'')+button('off','Text only')+'</div>'+
      (!first&&!portable&&!rawFolder?actions(btn('voicemode:remove','Remove downloaded voices')):'')+
      msg(first?'Change this later in Settings → English voices.':'Device voice selection is available under Voice cast.','note'),
      'small',first?'':'settings')
  }
  function choose(mode){
    const launch=pending;cancel();
    settings.voiceMode=mode;saveAs('settings',settings);
    if(launch)launch();else openPanel('settings')
  }
  async function install(){
    if(controller)return;
    const job=controller=new AbortController();
    panel('voicepack','Preparing voices','Vesper City   /   Audio',
      '<progress class="download" aria-label="Voice download" value="0" max="100"></progress><p id="downloadInfo" role="status">Checking local files…</p>'+
      actions(btn('voicemode:cancel','Cancel')),'small',pending?'':'settings');
    let next=0,done=0;
    async function worker(){
      while(next<files.length&&!job.signal.aborted){
        const n=next++;
        const bytes=await block(n,job.signal);
        if(job.signal.aborted)return;
        done+=bytes.byteLength;
        const percent=Math.floor(100*done/length);
        $('.download').value=percent;
        $('#downloadInfo').textContent=percent+'%   ·   '+(done/1e6).toFixed(1)+' / '+size
      }
    }
    try{
      if(!portable)await Promise.all([worker(),worker(),worker()]);
      if(job.signal.aborted)return;
      await clip(0,previews[0]);
      if(job.signal.aborted)return;
      choose('cast');
      if(sessionOnly)message('Storage unavailable. Voices are ready for this session.')
    }catch{
      if(job.signal.aborted)return;
      job.abort();controller=null;
      display('Download incomplete. Retry to resume, or play without the download.')
    }
  }
  async function action(v){
    if(v==='cancel'){
      controller?.abort();controller=null;display();return
    }
    if(v==='remove'){
      cancel();memory.clear();cachePromise=null;sessionOnly=false;
      if(settings.voiceMode==='cast'){settings.voiceMode='off';saveAs('settings',settings)}
      try{await window.caches?.delete(cacheName)}catch{if(modal==='voicepack')display('Browser storage is unavailable.');return}
      if(modal==='voicepack')display('Downloaded voices removed.');
      return
    }
    if(v==='cast'){await install();return}
    if(v==='device'||v==='off')choose(v)
  }
  return {ask,display,action,cancel,clip,previews,get sessionOnly(){return sessionOnly}}
})();
