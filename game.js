'use strict';
const ui=$('#overlay'),hud=$('#hud'),spots=$('#spots');
const prefix='alibi-engine.1.';
const session={},sessionOnly=new Set();
function read(key,fallback=null){
  if(sessionOnly.has(key))return JSON.parse(JSON.stringify(session[key]));
  try{return JSON.parse(localStorage.getItem(prefix+key))??session[key]??fallback}
  catch{return session[key]??fallback}
}
function saveAs(key,value){
  session[key]=JSON.parse(JSON.stringify(value));
  // Don't silently download a second copy next visit when storage was refused.
  if(key==='settings'&&value.voiceMode==='cast'&&voicePack.sessionOnly)value={...value,voiceMode:''};
  try{localStorage.setItem(prefix+key,JSON.stringify(value));sessionOnly.delete(key);return true}
  catch{sessionOnly.add(key);return false}
}
const settings={music:48,fx:55,voice:86,onlineVoices:false,autoVoice:false,rain:true,instant:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,large:false,markers:true,muted:false,...read('settings',{})};
settings.ambience??=Math.min(35,settings.fx);
voices.refreshCast();
function fresh(){return {flags:{},seen:{},drafts:{},proof:[],bag:[],room:0,opened:[0],visited:[0],chat:null,newMap:false,newProof:false,history:[],end:''}}
let state=fresh(),titleMode=true,showScan=false,selected='',modal='',menuIndex=0,announce=[],timer,bookTab='leads',deduction=-1,pair=[],minigame=null,back='',canStore=true;
const icons={
  map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17',
  file:'M3 4h7l3 3h8v13H3z M7 11h9 M7 15h6',
  bag:'M3 7h18v13H3z M8 7V4h8v3 M3 12h18 M10 12v2h4v-2',
  scan:'M3 8V3h5 M16 3h5v5 M3 16v5h5 M21 16v5h-5 M2 12h20 M12 7l4 5-4 5-4-5z',
  lens:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  gear:'M9 5l1-3h4l1 3 3 1 3 0 1 4-2 2 2 3-2 4-4-1-2 4h-4l-2-4-4 1-2-4 2-3-2-3 2-4 3 1z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  menu:'M3 5h18 M3 12h18 M3 19h18',x:'M5 5l14 14 M19 5L5 19',arrow:'M4 12h15 M13 5l7 7-7 7',
  full:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
  pad:'M7 5h10q3 0 4 5l1 7q0 4-4 1l-3-3H9l-3 3Q2 21 2 17l1-7q1-5 4-5z M6 10h4 M8 8v4 M15 11h.2 M18 9h.2',
  sound:'M3 9h4l6-5v16l-6-5H3z M16 8q4 4 0 8 M19 5q6 7 0 14',
  muted:'M3 9h4l6-5v16l-6-5H3z M16 10l5 5 M21 10l-5 5',
  hint:'M9 18v-2c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7v2z M10 22h4',
  lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  tick:'M4 13l5 5L20 6',play:'M6 4l13 8-13 8z'
};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const btn=(a,t,cl='action',extra='')=>`<button class="${cl}" data-a="${a}" ${extra}>${t}</button>`;
const sym=(a,i,n,cl='square')=>btn(a,icon(i),cl,`aria-label="${n}" title="${n}"`);
const row=content=>`<div class="row">${content}</div>`;
const actions=content=>`<div class="actions">${content}</div>`;
// Put name tags above the head rather than across the eyes.
const nameTops={len:22,doctor:18,inez:15,oren:43,ruth:15,kit:31,rin:23,pax:32,sui:28,priest:18,finch:23,voss:25};
const pic=i=>`<canvas class="portrait" data-face="${i}" width="145" height="145"></canvas>`;
const itemPic=id=>`<canvas data-item="${id}" width="20" height="20"></canvas>`;
const choice=(s,k,i)=>btn(k,`<b>0${i+1}</b> ${s}`,'choice');
const msg=(s,c='')=>`<p class="${c}">${s}</p>`;
const tip=s=>`<div class="tip">${s}</div>`;
function paintArt(){
  paintPhotos();
  for(const canvas of stage.querySelectorAll('[data-face]')){
    const i=+canvas.dataset.face,b=bitmap(i>8?'cast':'portraits');
    const draw=()=>startPortrait(canvas,i,b);
    if(b.naturalWidth)draw();else b.addEventListener('load',draw,{once:true})
  }
  for(const canvas of stage.querySelectorAll('[data-item]')){
    const [,color,,shape]=items[canvas.dataset.item],c=canvas.getContext('2d');
    const a=({ice:'#6effe2',pink:'#ff667e',gold:'#ffc664',blue:'#4eb5ff'})[color],h='#ffefd7',b='#493752',d='#121326';
    function r(x,y,w,t,k=a){c.fillStyle=k;c.fillRect(x,y,w,t)}
    function circle(x,y,n,k){
      for(let j=-n;j<=n;j++){const v=Math.round(Math.sqrt(n*n-j*j));r(x-v,y+j,2*v+1,1,k)}
    }
    switch(shape){
      case 'chip':for(let j=4;j<=15;j+=3){r(j,2,1,16,h);r(2,j,16,1,h)}r(4,4,12,12);r(5,5,10,10,b);r(7,7,6,6);r(8,8,2,2,h);break;
      case 'letter':case 'ticket':
        r(2,5,16,11);r(2,5,16,1,h);
        if(shape==='letter'){for(let i=0;i<7;i++){r(i+3,6+Math.floor(i*.7),2,1,b);r(15-i,6+Math.floor(i*.7),2,1,b)}r(8,9,4,3,'#ec563d')}
        else{r(4,8,6,2,b);r(4,12,4,1,b);for(let i=0;i<5;i++)r(13,i*2+5,1,1,b)}break;
      case 'jar':case 'cell':r(7,2,6,2,h);r(6,4,8,12,b);r(5,6,10,10);r(6,7,8,7,d);r(7,shape==='jar'?11:8,6,5);r(6,6,2,6,h);r(7,16,6,1,h);break;
      case 'watch':case 'coil':r(8,1,4,18,b);circle(10,10,7,a);circle(10,10,5,b);if(shape==='watch'){r(10,6,1,5,h);r(11,10,3,1,h)}
        else{circle(10,10,3,a);circle(10,10,1,d);r(15,13,3,3)}break;
      case 'tape':r(2,5,16,11);r(3,6,14,7,b);for(const x of [6,13]){circle(x,9,2,h);r(x,9,1,1,d)}r(6,14,8,2,d);break;
      case 'key':circle(6,6,4,a);circle(6,6,2,d);for(let i=0;i<10;i++)r(7+i,7+i,3,2);r(11,15,3,2,h);break;
      case 'bird':for(let i=0;i<9;i++){r(2+i,4+i,1,3+i%3);r(17-i,4+i,1,3,h)}r(5,12,8,3);r(7,15,4,1);r(4,9,2,4,h);r(2,9,3,1,h);break
    }
  }
}
function message(s){
  const t=$('#toast');clearTimeout(timer);t.textContent=s;
  if(s)timer=setTimeout(()=>t.textContent='',3600)
}
function checkpoint(){
  if(!titleMode){
    state.pose={x:px,dir,attention};canStore=saveAs('auto',state)
  }
}
function refresh(){
  if(!titleMode)syncRooms();
  checkpoint();
  if(!titleMode){
    if(state.end){endScreen();return}
    displayHUD();if(state.chat)dialogue();
  }
  if(!state.chat&&announce.length){
    sound.play('clue');
    if(!modal)message(announce.length<4?'+ '+announce.join('   /   '):'Casebook and map updated  ·  '+announce.length+' new entries');
    announce=[]
  }
  paintArt()
}
function applySettings(){
  stage.classList.toggle('still',settings.reduced);stage.classList.toggle('large',settings.large);sound.mix()
}
function fade(){const v=$('#veil');v.classList.remove('go');void v.offsetWidth;v.classList.add('go')}
function title(){
  voices.stop();
  stopWalk();stage.classList.remove('lowFloor','playing');minigame=null;announce=[];back='';titleMode=true;modal='';selected='';showScan=false;menuIndex=0;message('');
  sound.scene(-1);spots.innerHTML=hud.innerHTML='';const commands=[];
  if(read('auto'))commands.push(['resume','Continue']);
  commands.push(['new','New Game']);
  if([1,2,3].some(i=>read('slot'+i)))commands.push(['load','Load Game']);
  commands.push(['settings','Settings'],['credits','Credits']);
  if(window.vesperPC)commands.push(['quit','Quit']);
  ui.innerHTML=`<section class="absolute menu" aria-label="The Alibi Engine">
    <canvas class="logo" width="212" height="107" role="img" aria-label="The Alibi Engine"></canvas>
    <div class="options" style="${commands.length>4?'top:52.5%':''}">${commands.map(([a,t])=>btn(a,'<canvas></canvas>','',`aria-label="${t}"`)).join('')}</div>
    <div class="date"><i></i> Vesper City &nbsp; / &nbsp; 2187</div>
    <div class="controls">${sym('padguide','pad','Controller layout')}${sym('mute',settings.muted?'muted':'sound','Toggle sound')}${sym('full','full','Fullscreen')}</div>
    </section>`;
  drawLogo();menuWords(0);
  document.querySelectorAll('.options button').forEach((el,k)=>{
    el.onmouseenter=()=>{if(!stage.classList.contains('gamepad')){menuIndex=k;menuWords(k)}};
    el.onfocus=()=>{menuIndex=k;menuWords(k)}
  })
}
function begin(data){
  if(voicePack.ask(data))return;
  voices.stop();
  stage.classList.add('playing');state=data||fresh();state.drafts??={};minigame=null;back='';announce=[];titleMode=false;modal='';ui.innerHTML='';showScan=false;selected='';message('');pair=[];deduction=-1;
  // The old inspection on the glass door now belongs to the wet floor.
  if(state.seen?.door)state.seen.prints=true;
  syncRooms();
  resetActor();
  if(Number.isFinite(state.pose?.x)){
    px=goal=reachable(state.room,state.pose.x);dir=state.pose.dir===-1?-1:1;
    attention=state.pose.attention||''
  }
  fade();sound.scene(state.room);if(!data)act('intro');refresh();
}
function travel(n){
  if(!state.opened.includes(n))return;
  if(n===state.room){back=modal='';ui.innerHTML='';return}
  voices.stop();state.room=n;if(!state.visited.includes(n))state.visited.push(n);
  modal='';ui.innerHTML='';selected='';showScan=false;resetActor();sound.scene(n);sound.play('move');fade();message('')
}
let sceneTargets=[];
function displayHUD(){
  const n=state.room,chapter=actNo(),hasHud=!state.chat&&!state.end;
  stage.classList.toggle('lowFloor',n===11||n===22||n===23);
  if(!hasHud){sceneTargets=[];hud.innerHTML=spots.innerHTML='';return}
  leadKeys=new Set(settings.markers?steps().map(s=>s[0]):[]);
  const oldScroll=$('.bag')?.scrollLeft||0;
  hud.innerHTML=`<div class="top"><div class="location"><div class="micro">${clocks[chapter]} &nbsp; / &nbsp; ACT 0${chapter}</div><strong>${places[n]}</strong></div>
    ${optionalAction()}${row(btn('book',icon('file')+'Casebook','tool'+(state.newProof?' badge':''))+sym('pause','menu','Pause menu'))}</div>
    <div id="focus"></div>
    <div class="bottom">${sym('bag','bag','Inspect inventory')}
    <div class="bag">${state.bag.map(k=>btn('item:'+k,itemPic(k),'slot'+(selected===k?' chosen':''),`aria-label="${items[k][0]}" data-tip="${items[k][0]}"`)).join('')}${'<div class="slot empty"></div>'.repeat(Math.max(0,7-state.bag.length))}</div>
    ${selected?btn('inspect:'+selected,icon('lens')+'Inspect','tool inspectHeld'):''}
    ${btn('scan',icon('scan')+'Scan','tool'+(showScan?' active':''),'aria-pressed="'+showScan+'"')}${sym('hint','hint','Show a hint')}</div>`;
  $('.bag').scrollLeft=oldScroll;
  spots.className=showScan?'reveal':'';
  const inside=entrance(n);
  sceneTargets=[...areas[n],exits[n]];
  if(inside)sceneTargets.push(inside);
  spots.innerHTML=sceneTargets.map(([id,label,x,y,w,h])=>{
    const out=id===exits[n][0],route=out||id===inside?.[0],city=out&&n<24;
    const hint=route?(city?label+' · City map':(out?'Return to ':'Enter ')+label):label;
    const kind=route?(out?'exitSpot':'insideSpot')+(city?' cityExit':''):'';
    const symbol=route?icon(city?'map':'arrow'):'';
    const edge=route?(x<12?' westEdge':x>88?' eastEdge':''):'';
    // The grate at Sluice Nine is visible because this room uses lowFloor.
    const floor=n===11?96:n===1||n===10?92:90;
    const lead=isLead(id),sx=Math.min(100-w,Math.max(0,x-w/2)),sy=Math.min(floor-h,Math.max(0,y-h/2));
    const lift=nameTops[id]===undefined?'':('top:'+((nameTops[id]-sy)*100/h)+'%;');
    return btn('spot:'+id,`<span class="dot"></span><span class="tag" style="${lift}transform:translateX(${edge?0:x<10?2:x>90?-2:0}cqw)">${symbol}${label}</span>`,'spot '+(kind+edge||(lead?'lead':state.seen[id]?'done':'look')),`style="left:${sx}%;top:${sy}%;width:${w}%;height:${h}%" aria-label="${hint}" data-tip="${hint}"`)
  }).join('');
  hud.inert=spots.inert=!!modal;
  if(showScan)arrangeLabels();
  focusText()
}
function focusText(name='',slot=''){
  const box=$('#focus');if(!box)return;
  if(hover&&(hover===exits[state.room][0]||hover===entrance(state.room)?.[0])){box.textContent='';return}
  if(slot&&selected){
    box.textContent=slot===selected?'Put away '+name:'Combine '+items[selected][0]+' with '+name;
    return
  }
  box.textContent=selected?'Use '+items[selected][0]+(name?' on '+name:'  ·  Choose a target'):name
}
// A spoken choice precedes the reply without changing story or save state.
let spokenChoice='',epilogueLines=[];
function replayButton(action,label){
  return voices.enabled()?sym(action,'sound',label,'listen'):''
}
function dialogue(){
  modal='dialog';const q=state.chat,[i,line]=q.lines[q.index],last=q.index===q.lines.length-1,opts=last?q.choices:[];
  const counter=q.lines.length>1?'<span class="micro">'+(q.index+1)+' / '+q.lines.length+'</span>':'';
  const print=q.index===q.illustratedLine&&storyPrints[state.room];
  const still=print?`<img class="storyArt" alt="${artwork[print][2]}">`:'';
  ui.innerHTML=`${still}<div class="chat" ${opts.length?'':'data-next="1"'}><div class="box">${pic(i)}
    <div class="speech" aria-live="polite"><div class="kicker talker">${names[i]}<span id="voiceStatus" aria-hidden="true"></span></div>${line}
    ${opts.length?'<div class="choices">'+opts.map(([s,k],j)=>choice(s,'answer:'+k,j)).join('')+'</div>':row(counter+btn('advance',(last?'Close':'Next')+icon('arrow'),'advance'))}</div></div></div>`
  const step=q.index;
  voices.readLines(spokenChoice?[[0,spokenChoice],[i,line]]:[[i,line]],()=>{
    if(!last&&modal==='dialog'&&state.chat===q&&step===q.index)advance()
  });
  spokenChoice='';
  if(print){
    const img=$('.storyArt');
    img.onload=()=>img.classList.add('ready');
    img.src=src(printId(print))
  }
}
let printIndex=0;
function gallery(index){
  printIndex=(index+artwork.length)%artwork.length;
  const [,title,alt]=artwork[printIndex];
  modal='gallery';back='credits';
  ui.innerHTML=`<section class="gallery" role="dialog" aria-modal="true" aria-label="Artwork">
    <img alt="${alt}">
    <div class="printBar">
      ${btn('print:prev','←','square','aria-label="Previous illustration"')}
      <div aria-live="polite"><span>0${printIndex+1} / 0${artwork.length}</span> ${title}</div>
      ${btn('print:next','→','square','aria-label="Next illustration"')}
      ${sym('close','x','Close')}
    </div></section>`;
  $('.gallery img').src=src(printId(printIndex));
  // Only warm the other prints once the player has opted into the gallery.
  for(let i=1;i<artwork.length;i++)bitmap(printId((printIndex+i)%artwork.length))
}
function advance(pick){
  const q=state.chat;if(!q)return;
  if(q.index===q.lines.length-1&&q.choices.length&&!pick)return;
  voices.stop();
  const [i,s]=q.lines[q.index];state.history.push([i,s]);if(state.history.length>250)state.history.shift();
  if(++q.index===q.lines.length){
    if(pick){
      const reply=q.choices.find(e=>e[1]===pick)[0];
      state.history.push([0,reply]);
      if(/\?$|^(I’ll|Thanks,|Tell me|Let me|Name Mira|Keep the witnesses|Send the calls|Let Kit)/.test(reply))spokenChoice=reply
    }
    state.chat=null;modal='';ui.innerHTML='';if(pick||q.after)act(pick||q.after);
    if(spokenChoice&&!state.chat){voices.readLines([[0,spokenChoice]]);spokenChoice=''}
  }
  refresh()
}
// Mobile browsers can hide native scrollbars. This small, non-interactive
// indicator follows the page and leaves the full pane available for swipes.
let measuring=null;
function watchScroll(){
  measuring?.disconnect();
  if(typeof ResizeObserver==='undefined'||!matchMedia('(hover: none)').matches)return;
  const pane=$('.records')||$('.passage')||$('.panel .body');
  if(!pane)return;
  const host=pane.closest('.panel')||pane.parentElement;
  const rail=document.createElement('span');
  rail.className='pageRail';rail.ariaHidden='true';host.append(rail);
  function paint(){
    const total=pane.scrollHeight,visible=pane.clientHeight;
    rail.hidden=total<=visible+2;
    if(rail.hidden)return;
    const h=Math.max(14,visible**2/total);
    rail.style.height=h+'px';
    rail.style.top=(pane.offsetTop+(visible-h)*Math.max(0,Math.min(1,pane.scrollTop/(total-visible))))+'px'
  }
  pane.addEventListener('scroll',paint,{passive:true});
  measuring=new ResizeObserver(paint);measuring.observe(pane);paint()
}
function panel(key,titleText,sub,content,size='',backTo=''){
  if(key!==modal)message('');stopWalk();hover='';modal=key;back=backTo;
  hud.inert=spots.inert=true;
  ui.innerHTML=`<div class="shade"><section class="panel ${size}" role="dialog" aria-modal="true" aria-label="${titleText}">
    <div class="head"><div><div class="kicker">${sub}</div><h2>${titleText}</h2></div>${sym('close','x','Close')}</div>
    <div class="body">${content}</div></section></div>`;
  paintArt();watchScroll()
}
function dismiss(){
  if(modal==='map')cancelTrip();
  if(modal==='voicepack')voicePack.cancel();
  if(modal!=='dialog')voices.stop();
  if(modal==='dialog'){advance();return}
  if(modal==='epilogue'){title();return}
  message('');const dest=back;back='';modal='';ui.innerHTML='';minigame=null;
  if(dest){openPanel(dest);return}
  if(titleMode)title();else refresh()
}
function info(k){
  const n=spotIndex[k];return n?places[n[0]]:'Casebook'
}
function openPanel(key){
  const parent=titleMode?'':'pause';
  switch(key){
  case 'pause':
    panel(key,'Investigation paused','ACT 0'+actNo()+' / '+chapters[actNo()],
      tip(steps()[0][1])+`<div class="split">${[['close','Resume'],['slots','Save & load'],['settings','Settings'],['help','How to play'],['full','Fullscreen'],['title','Main menu'],...(window.vesperPC?[['quit','Quit to desktop']]:[])].map(([k,t],i)=>btn(k,t,'action'+(i?'':' primary'))).join('')}</div><div class="line"></div>${msg(canStore?'Progress saved automatically on this device.':'Storage unavailable. Saves last only in this tab.','note')}`,'small');break;
  case 'settings':
    panel(key,'Settings','The Alibi Engine',
      actions(btn('voicepack','English voices · '+({cast:'Cast',device:'Device',off:'Off'}[settings.voiceMode]||'Choose'),'action primary')+btn('cast','Voice cast')+btn('padguide','Controller'))+
      [['voice','Voices'],['music','Music'],['fx','Sound effects'],['ambience','Rain & ambience'],['muted','Mute all audio'],['autoVoice','Auto-advance spoken lines'],['onlineVoices','Allow online system voices'],['markers','Highlight active leads'],['instant','Instant interaction'],['rain','Rain & lightning visuals'],['reduced','Reduce motion'],['large','Larger dialogue']].map(([k,t],i)=>`<label class="setting">${t}<input aria-label="${t}" data-setting="${k}" ${i<4?'type="range" min="0" max="100" value="'+settings[k]+'"':'type="checkbox" '+(settings[k]?'checked':'')}></label>`).join('')+msg('Online voices may send game lines to your device’s speech provider.','note')+actions(btn('full','Fullscreen')+btn('help','How to play')+btn('close','Done','action primary')),'small',parent);break;
  case 'voicepack':voicePack.display();break;
  case 'cast':voices.menu();break;
  case 'padguide':controllerGuide();break;
  case 'credits':
    panel(key,'The Alibi Engine','Credits',
    msg('An original detective adventure for Davy.')+msg('Story, code, interface, environmental sound and procedural score by ChatGPT. English voices are AI-generated using Supertonic 2 by Supertone and Piper with CSTR VCTK 0.92 by the University of Edinburgh (CC BY 4.0), edited and mixed for this game. Stereo ambiences generated with OpenAI Sound. Environments, sprite art and portraits created with OpenAI image generation. The detective uses a six-frame sprite sheet. Lettering and lighting are drawn in code.')+
    '<div class="line"></div>'+msg('Endings discovered · '+read('endings',[]).length+' / 4','aqua')+
    actions(btn('gallery','Artwork')+btn('help','How to play')+btn('close','Back','action primary')),'small');break;
  case 'help':
    panel(key,'How to play','Field manual',
      msg('Click or tap to walk and investigate. A pulsing gold diamond marks an active lead. Scan reveals every target in the room.')+
      msg('Open the bag with I or right-click an item to inspect it. Tap the picture to zoom. On the bottom bar, select an item and then a target or a second item. Select it again to put it away.')+
      msg('Use a door or an open path to leave. Scan shows a gold map icon at the way out and cyan arrows for side rooms. Leave a side room to return to the main scene. New addresses appear as you investigate. In the casebook, follow leads, review conversations and link pairs of evidence. Interviews let you present a record to a witness. Time moves with the story. You can always return.')+
      '<div class="line"></div>'+msg('M  Walk out  ·  C  Casebook  ·  I  Bag  ·  S  Scan  ·  H  Hint  ·  Esc  Back / pause','note')+
      msg('Tab through targets. Enter selects. Space advances dialogue. R replays the line. Choose voices under Settings → Voice cast. Number keys select replies. F toggles fullscreen.','note')+actions(btn('padguide','Controller')+btn('close','Understood','action primary')),'',modal==='settings'||modal==='credits'?modal:parent);break;
  case 'new':
    panel(key,'Start a new case?','New game',msg('Your autosave will be replaced. Manual saves and discovered endings stay on this device.')+actions(btn('start','Start over','action primary')+btn('close','Cancel')),'small');break;
  case 'load':case 'slots':{
    const rows=[1,2,3].map(i=>{
      const s=read('slot'+i);
      return `<div class="card row between"><div><div class="micro">Slot 0${i}</div>${s?places[s.room]+' · '+s.proof.length+' clues':'Empty'}</div>${row((titleMode?'':btn('save:'+i,'Save'))+(s?btn('load:'+i,'Load','action primary'):''))}</div>`
    }).join('<div style="height:.5cqw"></div>');
    panel(key,titleMode?'Load game':'Save & load','Local records',rows,'small',parent);break}
  case 'map':showCity();break;
  case 'bag':
    openInventory(selected||state.bag[0]);break;
  case 'hint':
    panel(key,'Next lead','Field notes',steps().map(([k,t,h])=>`<div class="card"><div class="kicker">${info(k)}</div><h3>${t}</h3>${msg(h)}</div>`).join('')+actions(btn('book','Casebook')+btn('map','Walk out')),'small');break;
  case 'book':state.newProof=false;checkpoint();book();break;
  case 'ending':endingOptions();break
  }
}
function chooseItem(k){
  if(!got(k))return;
  modal='';ui.innerHTML='';back='';
  if(selected===k)selected='';
  else if(selected){combine(selected,k);selected=''}
  else selected=k;
  refresh()
}
function caseNote(){
  if(!f('hired'))return 'Juno’s appeal goes back to court at dawn. The phone won’t stop ringing.';
  if(!knows('death'))return 'Mira Sen claims the city has certified her death. I need to check the register.';
  if(!f('locker'))return 'Mira called me after her own death was registered. Len is holding a delivery for her.';
  if(!f('truth'))return 'Two leads from the same locker. One traces a living woman. The other goes back seven years to Ward Nine.';
  if(!knows('original'))return 'My name appears below Juno’s in the donor ledger. I need to find out what I gave away.';
  if(!f('verdict'))return 'The uncut record implicates Mira and me. It might be enough to clear Juno.';
  return 'The tribunal has lifted Juno’s sentence. What happens to the city’s memories is up to me.'
}
function leadAction(id,label){
  const n=spotIndex[id]?.[0];
  if(n===undefined)return btn('link:'+id.slice(4),'Link clues');
  return n===state.room?btn('locate:'+id,label||'Locate'):btn('go:'+n,label||'Travel')
}
function sideStep(k){
  switch(k){
    case 'len':return got('letter')?['len','Give Len the sealed letter.']:['wash','Check the red apron at Spin Cycle.'];
    case 'doctor':return got('pollen')?['doctor','Bring the glowing sample to Kade.']:got('ampoule')?['bloom','Use the sterile vial on the blue lilies.']:['vial','Collect a sterile vial from the clinic trolley.'];
    case 'inez':return got('master')?['inez','Return the restored recording to Inez.']:!got('ribbon')?['seat','Look for the lost tape on the train.']:!got('spool')?['reel','Collect a spare reel at Radio Free Nine.']:['bagMenu','Combine the tape with the empty reel.'];
    case 'ruth':return got('fixed')?['ruth','Return the repaired watch to Ruth.']:got('watch')?['sui','Take the stopped watch to Madam Sui.']:['coat','Look in Juno’s yellow oilskin.'];
    case 'priest':{
      const birds=[['birdA','wall','the office wall'],['birdB','craneB','the memorial flowers'],['birdC','craneC','the Schoolhouse rafters']];
      const missing=birds.filter(([item])=>!got(item));
      return missing.length?[missing[0][1],(3-missing.length)+'/3 birds · Search '+missing[0][2]+'.']:['priest','Return the three birds to Brother Ash.']
    }
  }
}
function jobs(){
  let closed=[],open=[],available=[];
  for(const [flag,k,title,,done] of side){
    if(f(flag)){
      closed.push('<div class="card"><div class="kicker">✓ Closed</div><h3>'+title+'</h3>'+msg(done,'note')+'</div>');
      continue
    }
    const known=state.seen[k]||k==='ruth'&&f('watch')||k==='len'&&got('letter');
    if(!known){if(state.opened.includes(spotIndex[k][0]))available.push(leadAction(k,tag(k)+' · '+(state.room===spotIndex[k][0]?'Here':info(k))));continue}
    const [target,detail]=sideStep(k),bag=target==='bagMenu';
    const unlocked=bag||state.opened.includes(spotIndex[target][0]);
    const link=bag?btn('bag','Inventory'):unlocked?leadAction(target):'';
    const dest=bag?'Inventory':unlocked?info(target):'Follow the main case to unlock this area';
    open.push('<div class="card"><div class="kicker">'+tag(k)+'</div><h3>'+title+'</h3>'+msg(detail)+row(msg(dest,'note')+link)+'</div>')
  }
  return '<div class="split">'+[...open,...closed].join('')+'</div>'+
    (available.length?'<div class="line"></div>'+msg('People to talk to','kicker')+actions(available.join('')):'')+
    (!open.length&&!closed.length&&!available.length?msg('Talk to people as the city opens up. Any favors they ask will appear here.','note'):'')
}
function fieldNotes(){
  const ready=Object.entries(interviews).filter(([,v])=>v.ready());
  if(!ready.length)return msg('New lines of questioning appear here as you collect evidence. Speak to witnesses during the investigation to learn more.');
  const top=tip('The fourth visit  ·  '+statements()+' / 3 statements  ·  Optional');
  const records=ready.map(([id,v])=>{
    const done=interviewed(id),here=spotIndex[id][0]===state.room;
    return '<article class="card witness">'+pic(v.face)+'<div><div class="kicker">'+info(id)+'</div><h3>'+names[v.face]+'</h3>'+
      msg(done?v.note:v.question,'note')+'</div>'+(done?'<span class="aqua">'+icon('tick')+'</span>':btn('probe:'+id,here?'Question':'Go & question'))+'</article>'
  }).join('');
  const missing=ready.length<3?msg('Follow the main case and speak to people in new districts to uncover other witnesses.','note'):'';
  const extra=recordingReady()?actions(btn('probe:pc','Play the recording · Vale Investigations','action primary')):f('recording')?tip(f('trustRin')?'Filed · Rin keeps the only paper copy.':'Filed · I hid the only copy in Juno’s coat.'):'';
  return top+extra+records+missing
}
function leadInterview(id){
  const desk=id==='pc';
  if(desk&&!recordingReady())return;
  if(!desk&&(!interviews[id]?.ready()||interviewed(id)))return;
  const n=spotIndex[id][0];
  if(!state.opened.includes(n))return;
  modal=back=selected='';ui.innerHTML='';
  if(state.room!==n){walkOut(n,()=>leadInterview(id));return}
  refresh();
  if(desk){command('spot:pc');return}
  const x=areas[n].find(q=>q[0]===id)[2]*8.32;
  markTarget(id);
  approach(standBy(id,x),()=>{
    dir=x>px?1:-1;hover='';attention=id;checkpoint();
    const who=interviews[id];
    voices.readLines([[0,who.question]]);
    panel('interview','Present a record','Optional interview  /  '+places[n],
      '<div class="witness">'+pic(who.face)+'<div><div class="kicker">'+names[who.face]+'</div><h3>'+who.question+'</h3></div></div>'+
      '<div class="response" role="status">Pick a record from your casebook. You can try another if the witness disagrees.</div>'+
      who.options.map(k=>btn('present:'+id+':'+k,'<h3>'+evidence[k][0]+'</h3>'+msg(evidence[k][1],'note'),'card pick')).join(''),'interview')
  },id)
}
function optionalAction(){
  const id=witnessHere();
  if(id)return btn('probe:'+id,icon('file')+'Question '+tag(id),'tool prompt');
  if(state.room===0&&recordingReady())return btn('probe:pc',icon('play')+'Recording','tool prompt');
  return ''
}
function book(){
  let body=`<nav class="tabs">${Object.entries({leads:'Leads',evidence:'Evidence '+state.proof.length,deduce:'Deduce',interviews:'Interviews',jobs:'Side cases '+countSide()+'/5',log:'Dialogue',...(knows('death')?{night:'Night Line'}:{})}).map(([k,t])=>btn('tab:'+k,t,'tab'+(bookTab===k?' on':''))).join('')}</nav>`;
  if(bookTab==='night'){body+=nightNotes()}else if(bookTab==='leads'){
    body+=steps().map(([k,t])=>`<div class="card row between"><div><div class="kicker">${info(k)}</div><h3>${t}</h3></div>${leadAction(k)}</div>`).join('')+
      actions(btn('hint',icon('hint')+' Show hint')+btn('map','Walk out'))+'<div class="line"></div>'+msg('Case 09 · '+caseNote(),'note')
  }else if(bookTab==='interviews'){body+=fieldNotes()
  }else if(bookTab==='jobs'){
    body+=jobs();
  }else if(bookTab==='log'){
    body+=state.history.length?state.history.slice().reverse().map(([i,s],j)=>`<div class="card"><span class="kicker">${names[i]}</span>${replayButton('listen:'+(state.history.length-1-j),'Replay '+names[i])} ${s}</div>`).join(''):msg('No conversations yet.')
  }else if(bookTab==='evidence'){
    body+=state.proof.length?`<div class="split">${state.proof.slice().reverse().map(k=>card(k)).join('')}</div>`:msg('Investigate the room to collect evidence.')
  }else{
    body+=evidenceBoard()
  }
  panel('book','Casebook','Act 0'+actNo()+' / '+chapters[actNo()],body,'wide')
}
// Scene, crop centre, width. Capture detail from unlocked rooms and avoid
// showing the upper city before the player reaches it.
const exhibits={
  death:[0,351,213,181],oath:[0,124,145,202],pulse:[2,428,151,233],
  song:[2,179,174,268],register:[5,606,245,206],cab:[22,727,253,176],
  witness:[5,742,252,159],call:[9,771,230,123],map:[21,466,180,287],
  roll:[21,256,316,236],order:[11,697,223,248],voice:[19,415,238,167],
  original:[6,740,240,186],price:[6,641,278,172],sig:[14,472,250,184],
  city:[12,263,225,249],consent:[13,415,160,287]
};
const snapshot=k=>'<canvas data-exhibit="'+k+'" width="144" height="96" aria-hidden="true"></canvas>';
const mapPhotos=new Map();
function paintPhotos(){
  const mask=bitmap('weather'),layers=bitmap('layers'),rig=bitmap('machinery');
  for(const canvas of stage.querySelectorAll('canvas[data-room],[data-exhibit]')){
    const exhibit=exhibits[canvas.dataset.exhibit];
    const n=exhibit?exhibit[0]:Number(canvas.dataset.room),im=bitmap(n);
    const draw=()=>{
      if(!canvas.isConnected||!im.complete||!im.naturalWidth||!mask.complete||!layers.complete||!rig.complete)return;
      const c=canvas.getContext('2d');
      if(!exhibit&&mapPhotos.has(n)){c.drawImage(mapPhotos.get(n),0,0);return}
      const scene=stillScene(n,weather.separate(n,im,mask,true));
      if(!exhibit){
        c.drawImage(scene,0,0,canvas.width,canvas.height);
        const copy=document.createElement('canvas');
        copy.width=canvas.width;copy.height=canvas.height;
        copy.getContext('2d').drawImage(canvas,0,0);mapPhotos.set(n,copy);return
      }
      const [,x,y,w]=exhibit;
      c.imageSmoothingEnabled=false;
      c.drawImage(scene,Math.max(0,Math.min(im.naturalWidth-w,x-w/2)),y-w/3,w,w*2/3,0,0,144,96)
    };
    if(!rig.complete)rig.addEventListener('load',draw,{once:true});
    if(!layers.complete)layers.addEventListener('load',draw,{once:true});
    if(!im.complete)im.addEventListener('load',draw,{once:true});
    if(!mask.complete){
      mask.addEventListener('load',draw,{once:true});
      mask.addEventListener('error',draw,{once:true})
    }
    draw()
  }
}
function stringPair(keys,removable=false){
  return '<div class="stringPair">'+[0,1].map(i=>{
    const k=keys[i];
    if(!k)return '<div class="emptyClip">Record 0'+(i+1)+'</div>';
    const photo=snapshot(k)+'<span>'+evidence[k][0]+'</span>';
    return removable?btn('unpin:'+k,photo+icon('x'),'pinned','aria-label="Remove '+evidence[k][0]+'"'):'<div class="pinned">'+photo+'</div>'
  }).join('')+'</div>'
}
function evidenceBoard(){
  if(deduction===-1){
    return links.map(([q,a,b,t,s],i)=>{
      const done=f('link'+i),ready=knows(a)&&knows(b);
      return '<div class="card question"><div><div class="kicker">'+(done?'✓ '+t:'Question 0'+(i+1))+'</div><h3>'+
        (knows(a)||knows(b)||done?q:'Awaiting evidence')+'</h3>'+(done?msg(s):'')+'</div>'+
        (done?stringPair([a,b]):btn('link:'+i,'Compare','action primary',ready?'':'disabled'))+'</div>'
    }).join('')+msg('Compare becomes available when both records have been collected.','note')
  }
  return '<div class="compare"><div class="boardTop"><h3>'+links[deduction][0]+'</h3>'+btn('tab:deduce','Questions')+'</div>'+
    '<div class="boardLink">'+stringPair(pair,true)+btn('match','Link evidence','action primary',pair.length===2?'':'disabled')+'</div>'+
    '<div class="feedback" role="status">'+(pair.length<2?'Select '+(2-pair.length)+' more record'+(pair.length?'':'s')+'.':'Remove a pin to change a record.')+'</div></div>'+
    '<div class="split records">'+state.proof.map(k=>card(k,true)).join('')+'</div>'
}
function card(k,select=false){
  const n=exhibits[k][0],active=pair.includes(k);
  const v='<span class="print">'+snapshot(k)+'</span><span class="description"><span class="kicker">'+places[n]+'</span><strong>'+evidence[k][0]+'</strong><span>'+evidence[k][1]+'</span></span>';
  return select?btn('pair:'+k,v,'card pick exhibit'+(active?' on':''),'aria-pressed="'+active+'"'):'<div class="card exhibit">'+v+'</div>'
}
function match(){
  const [,a,b,t,s]=links[deduction];
  if(pair.includes(a)&&pair.includes(b)){
    set('link'+deduction);if(deduction===2)unlock(6);pair=[];deduction=-1;modal='';ui.innerHTML='';say(0,s);announce.push(t);refresh()
  }else{
    $('.feedback').textContent=['Compare two times from the same night.','Which two accounts mention a gull?','Compare the recorded voice with the physical gate log.'][deduction];
    sound.play('fail');voices.readLines([[0,$('.feedback').textContent]])
  }
}
const puzzleData={
  memory:['The fourth visit','Use the three words left with the witnesses. Start with the oldest visit.','312','recordingDone'],
  pin:['Locker 09','Enter the time on the certificate. Hours, then minutes.','0017','openLocker'],
  wave:['Neural alignment','Match the amber trace to the cyan reference using both controls.','42','scanDone'],
  melody:['The interval','Play the four keys in the order marked on the piano.','2413','musicDone'],
  points:['Signal interlock','Each lever flips its own signal and the ones next to it. Clear all four.','1111','pointsDone'],
  dials:['Emergency bypass','Reproduce the inland, midpoint and seaward settings from the school.','314','dialsDone'],
  trial:['Sworn testimony','Choose the name supported by the evidence.','671','trialDone']
};
const questions=[['Who drove the last train?',[7,6,0]],['Who closed the floodgate?',[6,1,7]],['Who certified the edited evidence?',[1,3,5]]];
function puzzle(k){
  minigame={id:k,value:state.drafts[k]||({wave:'13',points:'1001',dials:'000',exchange:'---',post:'---'})[k]||'',hint:false};drawPuzzle();
  if(k==='trial')voices.readLines([[17,questions[minigame.value.length][0]]])
}
function drawPuzzle(){
  if(isNightPuzzle())return nightPuzzle();
  const m=minigame,k=m.id,v=m.value,[name,desc,answer]=puzzleData[k];
  let board='',extra='';
  const screen=s=>`<div class="display">${s}</div>`;
  if(k==='memory'){
    const words=['Glass','Wool','Salt'];
    board='<div class="slots">'+[0,1,2].map(i=>'<b>'+(words[v[i]-1]||'—')+'</b>').join('')+'</div>'+
      row(words.map((s,i)=>btn('play:'+(i+1),s,'action',v.includes(String(i+1))?'disabled':'')).join(''));
    extra=btn('play:DEL','Undo')+btn('play:OK','Listen','action primary',v.length===3?'':'disabled')
  }else if(k==='pin'){
    board=screen(v.padEnd(4,'_'))+'<div class="keys">'+[1,2,3,4,5,6,7,8,9,'DEL',0,'OK'].map(i=>btn('play:'+i,i,'action'+(i==='OK'?' primary':''))).join('')+'</div>';
  }else if(k==='wave'||k==='dials'){
    const labels=k==='wave'?['Frequency','Phase']:['Inland','Midpoint','Seaward'];
    if(k==='wave')board='<canvas class="wave" width="480" height="90"></canvas>';
    board+=`<div class="row" style="margin-top:1cqw">${labels.map((s,i)=>`<div class="card" style="flex:1;text-align:center"><div class="kicker">${s}</div>${screen(v[i])}${row(btn('play:down'+i,'−','action','style="flex:1" aria-label="Decrease '+s+'"')+btn('play:up'+i,'+','action','style="flex:1" aria-label="Increase '+s+'"'))}</div>`).join('')}</div>`;
    extra=btn('play:OK',k==='wave'?'Read signal':'Recover log','action primary')
  }else if(k==='melody'){
    board=screen(v.padEnd(4,'·'))+row(['#ff7363','#f7be61','#68e6d4','#ab93f8'].map((col,i)=>btn('play:'+(i+1),'0'+(i+1),'action tone','style="--bg:'+col+'"')).join(''));
    extra=btn('play:DEL','Reset')+btn('play:OK','Play back','action primary')
  }else if(k==='points'){
    board=`<div class="row" style="margin-top:1cqw">${[...v].map((s,i)=>btn('play:'+i,(s==='1'?icon('tick'):icon('x'))+' 0'+(i+1),'action tone','style="--bg:'+(s==='1'?'#69ecc0':'#ff7164')+'"')).join('')}</div>`;
    extra=btn('play:DEL','Reset')+btn('play:OK','Connect','action primary')
  }else{
    const [q,opts]=questions[v.length];
    board=`<div class="line"></div><div class="kicker">Question ${v.length+1} of 3</div><h3>${q}</h3><div class="choices">${opts.map((who,j)=>choice(names[who],'play:'+who,j)).join('')}</div>`
  }
  const hints={memory:'The oldest note mentions salt. Glass was six months ago. Wool was last week.',pin:'The civil register lists 00:17.',wave:'Four cycles with a phase offset of two.',points:'From reset, pull the first and last levers, then the two in the middle.',melody:'Second, fourth, first, third.',dials:'Inland 3 · Midpoint 1 · Seaward 4.',trial:['Check the sealed cab log.','O.V. is the council seal.','The editor signed the negative.'][v.length]};
  panel('puzzle',name,'Case 09 / '+places[state.room],msg(m.error||(k==='wave'&&v===answer?'Signals aligned. Read the signal to continue.':desc),m.error?'red':'')+board+actions(extra+btn('play:hint','Hint')+(k==='memory'?btn('fieldnotes','Read statements'):''))+(m.hint?'<div class="line"></div>'+tip(hints[k]):''),'small');
  if(k==='wave'){
    const c=$('.wave').getContext('2d');c.fillStyle='#153341';
    for(let i=0;i<480;i+=20)c.fillRect(i,0,1,90);
    for(let i=4;i<90;i+=20)c.fillRect(0,i,480,1);
    for(const [a,fg] of [[answer,'#5bffed'],[v,'#ff9348']]){
      c.fillStyle=v===answer?'#85ffb6':fg;for(let i=0;i<480;i++)c.fillRect(i,Math.round(45+30*Math.sin(i/480*2*Math.PI*Number(a[0])+Number(a[1])*.64)),2,3)
    }
  }
}
function playPuzzle(input){
  if(isNightPuzzle())return playNight(input);
  const m=minigame,k=m.id,[,,target,next]=puzzleData[k];let v=m.value;
  const fail=()=>{
    sound.play('fail');
    m.error=k==='trial'?'That conflicts with the record. Try again.':'No match. Check the pattern and try again.'
  };
  m.error='';
  if(input!=='hint'&&input!=='OK'&&k!=='melody')
    sound.cue(({points:'switch',dials:'dial',wave:'dial',trial:'stamp'})[k]||'console')
  const solved=()=>{delete state.drafts[k];modal='';ui.innerHTML='';minigame=null;sound.play('clue');act(next);refresh()};
  if(input==='hint')m.hint=!m.hint;
  else if(input==='OK'){
    if(k==='memory'&&v.length<3)return;
    if(v===target){if(k==='melody')[1,3,0,2].forEach((n,j)=>setTimeout(()=>sound.play('note',[57,60,64,69][n]),j*200));solved();return}
    fail();if(['pin','melody'].includes(k))v='';
    if(k==='memory')m.error='Wrong order. Read the dates in the interview notes, then use Undo to change the order.'
  }else if(input==='DEL')v=k==='points'?'1001':k==='pin'||k==='memory'?v.slice(0,-1):'';
  else if(k==='memory'){
    if(/^[123]$/.test(input)&&!v.includes(input))v+=input
  }else if(k==='trial'){
    if(input!==target[v.length]){fail();drawPuzzle();voices.readLines([[0,names[+input]],[17,m.error]]);return}
    v+=input;m.hint=false;if(v===target){spokenChoice=names[+input];solved();return}
    voices.readLines([[0,names[+input]],[17,questions[v.length][0]]])
  }else if(k==='pin'||k==='melody'){
    if(k==='melody')sound.play('note',[57,60,64,69][+input-1]);
    if(v.length===4)m.error=k==='melody'?'Four notes entered. Play back or reset.':'Four digits entered. Confirm or clear the entry.';else v+=input
  }else if(k==='points')v=[...v].map((s,i)=>Math.abs(+input-i)<2?(s==='1'?'0':'1'):s).join('');
  else{
    const j=Number(input.at(-1)),a=v.split('');
    a[j]=(Number(a[j])+(input.startsWith('up')?1:5))%6;v=a.join('')
  }
  m.value=v;state.drafts[k]=v;checkpoint();
  const focus=document.activeElement?.dataset?.a,scroll=$('.body').scrollTop;
  drawPuzzle();
  if(scroll)$('.body').scrollTop=scroll;
  if(focus?.startsWith('play:')&&k!=='trial')$('[data-a="'+focus+'"]')?.focus?.({preventScroll:true})
}
const ends={
  air:['Open frequency','Broadcast the complete archive. No one can suppress the truth. No one can keep a secret.',
    'At six, the city hears a gull. Then a child asking to be picked up. Then four million private things that were never meant to share a room.',
    'The council resigns by breakfast. Juno’s name goes back on the wall. A woman outside my office asks how to put a memory back inside a marriage. I have no answer.',
    'I take down the sign that says confidential. I leave the light on.'],
  dark:['A clean cut','Shut the Engine down permanently. The copies, including Juno’s, will disappear.',
    'For eight seconds the ring is white. The room becomes just a room. In the silence I finally hear the river moving under the floor.',
    'The court keeps its paper verdict. Nobody can sell another childhood. Across town, old people wake up with rooms inside them that have no doors.',
    'I buy milk. On the way home I realize I have bought it twice. I make pancakes for the neighbors.'],
  pact:['Breakfast for two','Keep the leases running. Take the private reconstruction Voss promised.',
    'At six I open the office door to find Juno asleep with her boots on my desk. She knows which mug is hers. She asks if we have enough milk.',
    'The ledger adds a line each time she smiles. Somewhere a stranger forgets what it felt like to come home. On the fourth morning I stop checking.',
    'The phone rings. A woman wants me to investigate her death. Juno leans over and unplugs it.'],
  chorus:['The right to refuse','Let witnesses speak live. Return each memory only if its owner consents.',
    'Kit cuts the shipping forecast. One by one the witnesses give their own names. Three independent voices are enough. The court has to ask the city a question it has never asked before.',
    'Would you like to remember? Some say yes. Some ask for a week. Mira says no to keeping her own edit, then gives evidence from paper. The first public hearing lasts nineteen days.',
    'I let Juno’s last ordinary message finish. There’s the scrape of a chair, a laugh, then a soft click. I leave the rest of the morning blank.']
};
function endingOptions(){
  const choose=(k,enabled=true,why='')=>btn('confirm:'+k,`<div><h3>${ends[k][0]}</h3>${msg(enabled?ends[k][1]:why,'note')}</div>`,'card pick',enabled?'':'disabled');
  panel('ending','One intervention','Custodian / Silas Vale',
    '<div class="split">'+choose('air',knows('city'),'Requires Kit’s radio channel.')+choose('dark')+
    choose('pact',f('bargain'),'Requires accepting the private offer from Voss.')+
    choose('chorus',knows('city')&&countSide()>=3,'Requires Kit and three completed side cases. You have '+countSide()+' of 5.')+'</div>'+
    actions(btn('close','Keep investigating'))+msg('You can return to this decision after the ending.','note'))
}
function endingPrompt(k){
  panel('confirm',ends[k][0],'Final decision',msg(ends[k][1])+actions(btn('end:'+k,'Commit decision','action primary')+btn('ending','Go back')),'small','ending')
}
function finish(k){
  const unlocked=read('endings',[]);if(!unlocked.includes(k))saveAs('endings',[...unlocked,k]);
  state.end=k;checkpoint();fade();sound.play('move');endScreen()
}
function endScreen(){
  modal='epilogue';hud.innerHTML=spots.innerHTML='';
  const [name,,...paras]=ends[state.end];
  const news=f('public')?'Finch prints my name beside Mira’s. We both face a hearing.':'Finch leaves two blank spaces in the morning edition. The city fills them with rumors.';
  epilogueLines=[...paras,news,...codaLines().flatMap(line=>recordings.index[takeKey(0,line)]?[line]:line.split(/(?<=\.) +/))].filter(Boolean).map(s=>[0,s]);
  voices.readLines(epilogueLines);
  ui.innerHTML=`<section class="end"><div><div class="kicker">Dawn / ${read('endings',[]).length} of 4 endings</div><h1>${name}</h1>
   <div class="passage" tabindex="0">${paras.map(p=>msg(p)).join('')}${msg(news,'note')}${codaLines().map(s=>msg(s,'note')).join('')}</div><div class="line"></div>
   <div class="micro">${state.visited.length} / ${places.length} sites &nbsp; · &nbsp; ${state.proof.length} clues &nbsp; · &nbsp; ${countSide()} / 5 side cases</div>
    ${actions(replayButton('repeat','Replay ending')+(voices.enabled()?btn('silence','Stop voice'):'')+btn('revisit','Return to the Engine','action primary')+btn('title','Main menu'))}</div></section>`
  watchScroll()
}
async function fullscreen(){
  if(window.vesperPC){window.vesperPC.fullscreen();return}
  try{if(document.fullscreenElement)await document.exitFullscreen();else await stage.requestFullscreen()}
  catch{message('Fullscreen is unavailable in this browser.')}
}
function markTarget(id){
  $('[data-a="spot:'+id+'"]')?.classList.add('enroute')
}
function command(a){
  const [k,v]=a.split(':');sound.boot();
  if(k==='quit'&&window.vesperPC){window.vesperPC.quit();return}
  if(k==='silence'){voices.stop();return}
  if(k==='repeat'){
    if(modal==='dialog')voices.readLines([state.chat.lines[state.chat.index]]);
    if(modal==='epilogue')voices.readLines(epilogueLines);
    return
  }
  if(k==='listen'){if(state.history[+v])voices.readLines([state.history[+v]]);return}
  if(k==='audition'){voices.sample(+v);return}
  if(!['dialog','epilogue'].includes(modal)&&k!=='full')voices.stop();
  if(k!=='play'&&k!=='advance'&&k!=='answer'&&k!=='scan')sound.play('click');
  if(k==='advance'){advance();return}
  if(k==='answer'){advance(a.slice(7));return}
  if(k==='play'){playPuzzle(v);return}
  message('');
  if(k==='map'){walkOut();return}
  if(k==='inside'){enterSide();return}
  if(k==='spot'){
    const n=state.room;
    if(v===exits[n][0]){walkOut();return}
    if(v===entrance(n)?.[0]){enterSide();return}
    const target=areas[n].find(q=>q[0]===v);
    if(!target)return;
    const x=target[2]*8.32;
    const dest=standBy(v,x);
    spots.querySelector?.('.enroute')?.classList.remove('enroute');
    markTarget(v);
    approach(dest,()=>{
      dir=x>px?1:-1;hover='';attention=v;
      interact(v,selected);refresh()
    },v);return
  }
  stopWalk();
  switch(k){
    case 'voicemode':voicePack.action(v);return;
    case 'mute':
      settings.muted=!settings.muted;saveAs('settings',settings);sound.mix();if(titleMode)title();return;
    case 'full':fullscreen();return;
    case 'close':dismiss();return;
    case 'title':title();return;
    case 'gallery':gallery(0);return;
    case 'print':gallery(printIndex+(v==='prev'?-1:1));return;
    case 'new':if(read('auto'))openPanel('new');else begin();return;
    case 'start':begin();return;
    case 'resume':begin(read('auto'));return;
    case 'revisit':state.end='';begin(state);return;
    case 'load':if(v)begin(read('slot'+v));else openPanel('load');return;
    case 'save':if(read('slot'+v))panel('overwrite','Overwrite slot 0'+v+'?','Manual save',actions(btn('write:'+v,'Overwrite','action primary')+btn('close','Cancel')),'small','slots');else command('write:'+v);return;
    case 'write':{
      checkpoint();
      const saved=saveAs('slot'+v,state);openPanel('slots');
      $('.panel .kicker').textContent=saved?'Saved in slot 0'+v:'Saved for this tab only.';return}
    case 'inspect':if(got(v))openInventory(v);return;
    case 'zoom':toggleLens();return;
    case 'notes':toggleNotes();return;
    case 'hold':if(got(v)){selected='';chooseItem(v)}return;
    case 'item':chooseItem(v);return;
    case 'probe':leadInterview(v);return;
    case 'present':witnessReply(v,a.split(':')[2]);return;
    case 'fieldnotes':
      minigame=null;bookTab='interviews';openPanel('book');return;
    case 'locate':
      modal=back='';ui.innerHTML='';showScan=true;selected='';refresh();
      hover=v;markTarget(v);$('[data-a="spot:'+v+'"]')?.focus?.({preventScroll:true});return;
    case 'go':if(modal==='map')rideTo(+v);else walkOut(+v);return;
    case 'scan':showScan=!showScan;if(showScan)sound.cue('scan');refresh();return;
    case 'book':bookTab='leads';deduction=-1;pair=[];openPanel('book');return;
    case 'tab':bookTab=v;deduction=-1;pair=[];book();return;
    case 'link':deduction=+v;pair=[];book();return;
    case 'unpin':case 'pair':{
      const scroll=$('.records').scrollTop;
      if(pair.includes(v))pair=pair.filter(k=>k!==v);else pair=[...pair.slice(-1),v];book();
      $('.records').scrollTop=scroll;
      if(k==='pair')$('[data-a="pair:'+v+'"]')?.focus?.({preventScroll:true});
      return}
    case 'match':match();return;
    case 'end':case 'confirm':act(a);return;
    default:openPanel(k)
  }
}
stage.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b&&!b.disabled){command(b.dataset.a);return}
  if(e.target.closest('[data-next]'))command('advance');
  else if(e.target.id==='touch'&&!titleMode&&!modal){
    const r=stage.getBoundingClientRect();selected='';focusText();approach((e.clientX-r.left)/r.width*832,checkpoint);displayHUD();paintArt()
  }
});
stage.addEventListener('pointerover',e=>{
  if(stage.classList.contains('gamepad'))return;
  const b=e.target.closest('[data-tip]');if(!b)return;
  if(b.classList.contains('spot'))hover=b.dataset.a.slice(5);
  focusText(hover&&!selected?'':b.dataset.tip,b.classList.contains('slot')?b.dataset.a.slice(5):'')
});
stage.addEventListener('pointerout',e=>{if(!stage.classList.contains('gamepad')&&e.target.closest('[data-tip]')){hover='';focusText()}});
stage.addEventListener('input',e=>{
  const k=e.target.dataset.setting;if(!k)return;
  settings[k]=e.target.type==='checkbox'?e.target.checked:+e.target.value;
  if(['voice','onlineVoices','muted'].includes(k))voices.stop();
  if(k==='onlineVoices')voices.refreshCast();
  applySettings();saveAs('settings',settings)
});
stage.addEventListener('contextmenu',e=>{
  e.preventDefault();
  if(titleMode||modal)return;
  const slot=e.target.closest('.bag button.slot');
  if(slot){command('inspect:'+slot.dataset.a.split(':')[1]);return}
  selected='';stopWalk();refresh()
});
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
  const k=e.key.toLowerCase();
  if(e.target.closest?.('select'))return;
  if(k==='r'&&(modal==='dialog'||modal==='epilogue')){e.preventDefault();command('repeat');return}
  if(k==='f'){e.preventDefault();fullscreen();return}
  if(k==='escape'){
    if(modal)dismiss();
    else if(!titleMode){if(tracking||px!==goal){stopWalk();refresh()}else if(selected||showScan){selected='';showScan=false;refresh()}else openPanel('pause')}
    return
  }
  if(modal==='bag'&&state.bag.length&&['arrowleft','arrowup','arrowright','arrowdown'].includes(k)){
    e.preventDefault();
    const dir=k==='arrowleft'||k==='arrowup'?-1:1;
    command('inspect:'+state.bag[(state.bag.indexOf(inspected)+dir+state.bag.length)%state.bag.length]);
    return
  }
  if(modal==='gallery'&&(k==='arrowleft'||k==='arrowright')){
    e.preventDefault();command(k==='arrowleft'?'print:prev':'print:next');return
  }
  if(modal==='dialog'){
    if(/^[1-9]$/.test(k))document.querySelectorAll('.choice')[+k-1]?.click();
    if((k===' '||k==='enter')&&!e.target.closest('button')){e.preventDefault();command('advance')}
    return
  }
  if(titleMode&&!modal){
    const list=document.querySelectorAll('.options button');
    if(k==='arrowup'||k==='arrowdown'){e.preventDefault();menuIndex=(menuIndex+(k==='arrowup'?-1:1)+list.length)%list.length;list[menuIndex].focus()}
    if(k==='enter'&&!e.target.closest('button'))list[menuIndex].click();
    return
  }
  if(modal==='puzzle'){
    const id=minigame.id;
    let input='';
    if(id==='pin'&&/^[0-9]$/.test(k))input=k;
    if(id==='memory'&&/^[1-3]$/.test(k))input=k;
    if(id==='melody'&&/^[1-4]$/.test(k))input=k;
    if(id==='points'&&/^[1-4]$/.test(k))input=String(+k-1);
    if(id==='trial'&&/^[1-3]$/.test(k))input=String(questions[minigame.value.length][1][+k-1]);
    if(k==='backspace'&&['pin','melody','points','memory'].includes(id))input='DEL';
    if(k==='enter'&&id!=='trial'&&!e.target.closest('button'))input='OK';
    if(input){e.preventDefault();command('play:'+input)}
    return
  }
  const a={m:'map',c:'book',s:'scan',h:'hint',i:'bag'}[k];
  if(a&&!titleMode){if(!modal)command(a);else if(modal===a)dismiss()}
});
applySettings();title();requestAnimationFrame(drawFrame);
