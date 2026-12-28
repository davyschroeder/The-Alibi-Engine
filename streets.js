'use strict';
// A street address is visible only once the case has supplied a reason to go.
// Side rooms have an entrance in the parent scene, never a separate city pin.
const sideDoors=[
  [0,()=>knows('death')],[1,()=>f('len')],[2,()=>knows('pulse')],[3,()=>f('ride')],
  [4,()=>f('music')],[10,()=>f('passage')],[21,()=>knows('roll')],[6,()=>knows('original')]
];
const parentRoom=n=>sideDoors[n-24]?.[0]??n;
function sideRoom(n){
  const i=sideDoors.findIndex(d=>d[0]===n);
  return i>=0&&state.opened.includes(i+24)?i+24:null
}
function syncRooms(){
  sideDoors.forEach(([n,ready],i)=>{
    if(ready()&&state.opened.includes(n)&&!state.opened.includes(i+24))unlock(i+24)
  })
}
function signX(inside){
  const options=inside?[90,87,84,81,77,73]:(state.room>=24?[13,16,19,23,27]:[8,11,15,19,23,27]);
  return options.find(x=>!areas[state.room].some(([,name,c,y,w,h])=>Math.abs(x-c)<w/2+7&&y+h/2>77))??options.find(x=>!areas[state.room].some(([,name,c,y])=>Math.abs(x-c)<8&&Math.abs(y-83)<6))??options[0]
}
function streetSigns(){
  const n=state.room,dest=sideRoom(n);
  const marker=(key,label,right,unread)=>btn(key,(right?'':'‹ ')+label+(right?' ›':''),'streetSign'+(right?' sideSign':'')+(unread?' unread':''),
    'style="left:'+signX(right)+'%" aria-label="'+label+'"');
  return marker('map',n>=24?places[parentRoom(n)]:'Street',false,n<24&&state.newMap)+
    (dest!==null?marker('inside',places[dest],true,!state.visited.includes(dest)):'')
}
function enterSide(){
  const dest=sideRoom(state.room);
  if(dest===null||modal||titleMode)return;
  approach(signX(true)*8.32,()=>{travel(dest);refresh()},'inside')
}
function walkOut(dest,after){
  if(titleMode||state.chat||state.end)return;
  if(modal){modal=back='';ui.innerHTML='';hud.inert=spots.inert=false}
  const n=state.room;
  const exit=()=>approach(signX(false)*8.32,()=>{
    if(n>=24&&state.room===n){
      travel(parentRoom(n));refresh();
      if(dest===undefined)return;
      if(dest===state.room){after?.();return}
      exit();return
    }
    checkpoint();showCity();
    if(dest!==undefined)rideTo(dest,after)
  },'street');
  exit()
}
// Map coordinates in percent, anchored to painted streets, bridges and piers.
// A small fixed road network lets routes bend around water and follow bridges.
const cityPins=[
 [12,22],[19,41],[30,28],[40,68],[10,56],[39,16],[65,24],[65,14],
 [40,40],[70,55],[85,62],[61,82],[47,51],[86,15],[87,29],[57,38],
 [29,78],[53,63],[27,55],[50,24],[45,82],[86,79],[12,73],[76,42]
];
const pinLabels=['Vale Investigations','Night Market','Glass Clinic','Ninth Street','Blue Hour','Glasshouse','Civic Archive','The Engine','Juno’s Flat','Tide Memorial','Salt Pier','Sluice Nine','Radio Free Nine','High Tribunal','Voss Residence','Skybridge','Pax Repairs','Second Hand','Spin Cycle','Votive Chapel','Carriage 09','Schoolhouse','Signal Tower','Free Press'];
const lanes=[
  [0,1],[1,2],[2,5],[2,8],[1,4],[1,18],[18,3],[18,16],[16,22],[3,20],[3,17],[8,12],[12,17],[12,15],
  [5,19],[15,6],[6,7],[6,13],[15,23],[23,14],[14,13],[23,9],[9,10],[10,21],[21,11],[11,17],[3,12],[4,22],[8,5],[9,15],[6,19]
];
function road(from,to){
  const best=cityPins.map(()=>Infinity),prev=[],open=new Set(cityPins.keys());
  best[from]=0;
  while(open.size){
    const u=[...open].reduce((a,b)=>best[a]<best[b]?a:b);
    if(u===to)break;
    open.delete(u);
    for(const [a,b] of lanes){
      const v=a===u?b:b===u?a:-1;
      if(v<0||!open.has(v))continue;
      const d=best[u]+Math.hypot(cityPins[u][0]-cityPins[v][0],(cityPins[u][1]-cityPins[v][1])*.5625);
      if(d<best[v]){best[v]=d;prev[v]=u}
    }
  }
  const route=[to];
  while(route[0]!==from&&prev[route[0]]!==undefined)route.unshift(prev[route[0]]);
  return route.map(i=>cityPins[i])
}
function traceRoad(from,to){
  const line=road(from,to);
  return line.map(([x,y],j)=>{
    if(!j)return 'M'+(x*10)+' '+(y*5.625);
    const [a,b]=line[j-1];
    return ' Q'+((a+x)*5+Math.sign(y-b)*16)+' '+((b+y)*2.8125-13)+' '+(x*10)+' '+(y*5.625)
  }).join('')
}
let journey=0;
function cancelTrip(){journey++}
function showCity(){
  state.newMap=false;checkpoint();cancelTrip();modal='map';back='';hud.inert=spots.inert=true;
  const here=state.room,rooms=state.opened.filter(n=>n<24);
  const leads=settings.markers?steps().map(s=>spotIndex[s[0]]?.[0]):[];
  const network=lanes.filter(([a,b])=>rooms.includes(a)&&rooms.includes(b)).map(([a,b])=>traceRoad(a,b)).join(' ');
  const pins=rooms.map(n=>{
    const [x,y]=cityPins[n],flag=n===here?'here':leads.includes(n)?'lead':!state.visited.includes(n)?'fresh':'';
    return btn('go:'+n,'<i></i>'+pinLabels[n]+(sideRoom(n)!==null?'<b>+</b>':''),'pin '+flag,
      'style="left:'+x+'%;top:'+y+'%" aria-label="'+places[n]+(n===here?' · current location':'')+'"')
  }).join('');
  ui.innerHTML='<section class="atlas" role="dialog" aria-label="Vesper City streets">'+
    '<img class="cityArt" alt="" src="'+src('vesper')+'"><div class="cityShade"></div>'+
    '<header><div><div class="kicker">VESPER CITY &nbsp; / &nbsp; NIGHT TRANSIT</div><strong>'+places[here]+'</strong></div>'+
    '<span class="atlasCount">'+rooms.length+' '+(rooms.length===1?'address':'addresses')+' traced</span>'+sym('close','x','Return')+'</header>'+
    '<svg class="roads" viewBox="0 0 1000 562.5"><path d="'+network+'"/><path id="pathLight"/><path id="pathTrace"/><circle id="traveller" r="6" visibility="hidden"/></svg>'+
    '<div class="mapgrid">'+pins+'</div>'+
    '<footer><strong id="routeName"></strong><span>◆ Here &nbsp; <em>◆ New</em> &nbsp; + Interior</span></footer></section>';
  const grid=$('.mapgrid');
  const preview=n=>{
    if(modal!=='map'||grid.inert)return;
    const d=traceRoad(here,n);
    for(const name of ['#pathLight','#pathTrace'])$(name).setAttribute?.('d',d);
    const side=sideRoom(n);
    $('#routeName').textContent=rooms.length===1?'Follow the office lead to find your next address.':
      (n===here?'Return to ':'Travel to ')+places[n]+(side!==null?'  /  '+places[side]:'')
  };
  preview(here);
  for(const node of grid.querySelectorAll('button')){
    const target=+node.dataset.a.slice(3);
    node.onfocus=()=>preview(target);
    node.onpointerenter=()=>{if(!stage.classList.contains('gamepad'))preview(target)}
  }
}
function rideTo(n,after){
  if(modal!=='map'||n>=24||!state.opened.includes(n)||$('.mapgrid').inert)return;
  const done=()=>{travel(n);refresh();after?.()};
  if(n===state.room||settings.reduced||settings.instant){done();return}
  const grid=$('.mapgrid'),token=++journey;
  grid.inert=true;
  const d=traceRoad(state.room,n),path=$('#pathTrace'),dot=$('#traveller');
  path.setAttribute('d',d);$('#pathLight').setAttribute('d',d);
  $('#routeName').textContent='En route  /  '+places[n];
  const distance=path.getTotalLength(),duration=Math.min(1700,440+distance*1.25);
  const start=performance.now();
  function frame(t){
    if(journey!==token||modal!=='map')return;
    const f=Math.min(1,Math.max(0,(t-start)/duration));
    const point=path.getPointAtLength(distance*(f*f*(3-2*f)));
    dot.setAttribute('cx',point.x);dot.setAttribute('cy',point.y);dot.setAttribute('visibility','visible');
    if(f<1)requestAnimationFrame(frame);else done()
  }
  requestAnimationFrame(frame)
}
// Lay out extra labels against the actual rendered text, including large type.
function arrangeLabels(){
  const tags=[...spots.querySelectorAll('.tag')];if(!tags.length)return;
  const occupied=[...hud.querySelectorAll('.location, .top button, .streetSign, .bottom')].map(b=>b.getBoundingClientRect());
  const bounds=stage.getBoundingClientRect();
  for(const el of tags){
    const rect=el.getBoundingClientRect();
    const x=Math.min(bounds.right-rect.width-3,Math.max(bounds.left+3,rect.left));
    let y=rect.top;
    for(const k of [0,-1,1,-2,2,-3,3,-4,4]){
      const top=rect.top+k*(rect.height+3);
      if(top>bounds.top+1&&top+rect.height<bounds.bottom&&occupied.every(o=>x>=o.right+1||x+rect.width<=o.left-1||top>=o.bottom+1||top+rect.height<=o.top-1)){y=top;break}
    }
    el.style.transform+=' translate('+(x-rect.left)+'px,'+(y-rect.top)+'px)';
    occupied.push({left:x,right:x+rect.width,top:y,bottom:y+rect.height})
  }
}

// The night operator's paper trail can be followed in either investigation order.
const cluesNight=[
 ['detail25_3','Market','Food lift tag  /  socket 6'],
 ['detail26_1','Clinic','Negative  /  socket 2'],
 ['detail27_2','Rail','Toy engine  /  socket 8'],
 ['detail28_0','Lighthouse','One long ring  /  lighthouse'],
 ['detail29_3','Wave','Two short rings  /  wave'],
 ['detail30_3','Bird','Three quick rings  /  bird']
];
const collected=(from)=>cluesNight.slice(from,from+3).every(([k])=>state.seen[k]);
function nightAction(k){
  if(k==='sealCalls'||k==='airCalls'){
    if(f('dispatch')&&!f('sealCalls')&&!f('airCalls')){
      set(k);talk(lineScenes[k==='sealCalls'?'sealed':'radio']);sound.cue('stamp')
    }
    return true
  }
  if(!k.startsWith('detail'))return false;
  const [n,i]=k.slice(6).split('_').map(Number),lines=fieldwork[n][i].slice(5);
  const known=cluesNight.findIndex(([id])=>id===k);
  if(known!==-1){
    const first=!f('noted'+known);
    if(first){set('noted'+known);state.newProof=true;announce.push('Night Line · '+cluesNight[known][1]);sound.cue('console')}
    talk(first?lines:lines.slice(0,1));return true
  }
  if(k==='detail24_0'){
    if(f('wired'))talk(lineScenes.again);
    else if(!state.seen.detail24_3)talk(lineScenes.needTape);
    else if(collected(0))puzzle('exchange');
    else talk(lines);
    return true
  }
  if(k==='detail31_1'){
    if(f('dispatch'))talk(f('sealCalls')||f('airCalls')?lineScenes.final:lineScenes.pickUp);
    else if(!f('wired'))talk(lineScenes.needWire);
    else if(collected(3))puzzle('post');
    else talk(lines);
    return true
  }
  if(k==='detail31_2'&&f('dispatch')){
    if(f('sealCalls')||f('airCalls'))talk(lineScenes.final);
    else talk(lineScenes.package,lineChoice);
    return true
  }
  const changed=({detail0_0:f('truth')&&'afterLamp',detail1_0:f('letterDone')&&'afterMarket',detail3_0:f('verdict')&&'afterRail',detail23_1:f('public')&&'afterCity'})[k];
  talk(changed?lineScenes[changed]:lines);return true
}
function nightNotes(){
  const sealed=f('sealCalls'),done=sealed||f('airCalls');
  const lead=done?sealed?'Closed  /  Thirty-two sealed letters.':'Closed  /  The families take the air.':
    f('dispatch')?'Answer the red telephone in the Dispatch Vault.':
    !state.seen.detail24_3?'Listen to the reel upstairs at Vale Investigations. Look for the cyan entrance in the office.':
    !collected(0)?'Find three socket numbers. Explore the side rooms at the market, clinic and station.':
    !f('wired')?'Return to the Night Exchange and patch the three lines.':
    !collected(3)?'Recover the three ring codes from the club, the pier and the school.':
    'Use the dispatch tubes below the Civic Archive after viewing the uncut film.';
  const digits=cluesNight.filter(([k])=>state.seen[k]).length;
  const details=cluesNight.map(([k,label,reading],j)=>{
    const [n]=spotIndex[k],inside=state.opened.includes(n),found=state.seen[k];
    if(!found&&j>=3&&!f('wired'))return '';
    const location=inside?places[parentRoom(n)]+'  /  '+places[n]:'Awaiting a new lead';
    return '<div class="card"><div class="kicker">'+location+'</div><h3>'+(found?reading:inside?'Search this room':'Follow the main case')+'</h3></div>'
  }).join('');
  return '<div class="kicker">Optional case &nbsp; / &nbsp; '+digits+' of 6 connections</div><h3>The Night Line</h3>'+tip(lead)+
    '<div class="split">'+details+'</div>'+msg('The street sign takes you outside. Cyan signs lead to rooms inside a building.','note')
}
function isNightPuzzle(){return minigame?.id==='exchange'||minigame?.id==='post'}
function nightPuzzle(){
  const {id,value,hint,error}=minigame,patch=id==='exchange';
  const opts=patch?['2','8','6']:['Bird','Lighthouse','Wave'];
  const labels=patch?['Market','Clinic','Rail']:['One ring','Two rings','Three rings'];
  const rows=labels.map((v,j)=>'<div class="patchRow"><span>'+v+'</span>'+
    opts.map((name,i)=>btn('play:'+j+i,name,'patchJack'+(value[j]===String(i)?' linked':''),'aria-pressed="'+(value[j]===String(i))+'"')).join('')+'</div>').join('');
  panel('puzzle',patch?'Night exchange':'Dispatch vault',patch?'Route the calls':'Punch the return card',
    msg(patch?'Assign each line its original socket. Each plug can be used once.':'Match the symbols on the return card to the number of rings.')+
    '<div class="patchBoard">'+rows+'</div>'+msg(error||'Select a contact in each row.','note')+
    actions(btn('play:OK',patch?'Connect':'Send card','action primary')+btn('play:DEL','Reset')+btn('play:hint','Field notes'))+
    (hint?tip(cluesNight.slice(patch?0:3,patch?3:6).map(v=>patch?v[1]+' '+v[2].split(' ').at(-1):v[2]).join('   ·   ')):''),'small')
}
function playNight(input){
  const m=minigame,patch=m.id==='exchange';
  m.error='';
  if(input==='hint')m.hint=!m.hint;
  else if(input==='DEL')m.value='---';
  else if(input==='OK'){
    if(m.value===(patch?'201':'120')){
      delete state.drafts[m.id];minigame=null;ui.innerHTML='';modal='';set(patch?'wired':'dispatch');
      sound.cue(patch?'circuit':'motor');talk(patch?lineScenes.wired:lineScenes.pickUp);refresh();return
    }
    m.error='No connection. Compare the contacts with your field notes.';sound.play('fail')
  }else if(/^[012]{2}$/.test(input)){
    const [j,i]=input,slots=m.value.split('').map(v=>v===i?'-':v);
    slots[j]=i;m.value=slots.join('');sound.cue('switch')
  }
  state.drafts[m.id]=m.value;checkpoint();nightPuzzle()
}
function nightLight(n,t){
  if(settings.reduced)return;
  ctx.save();ctx.globalCompositeOperation='lighter';
  if(n===24&&f('wired'))for(let j=0;j<3;j++)halo(54+j*32,97,'ffb235',19,.27+.16*Math.sin(t*2+j));
  if(n===25){
    halo(151,324,'427cff',64,.24+.06*Math.sin(t*7));
    for(let i=0;i<14;i++){
      const p=(t*.28+i/14)%1;
      halo(151+Math.sin(17*i+t)*23,205-85*p,'eee8cc',14+10*p,.065*(1-p))
    }
  }
  if(n===29)halo(547,142,'ff2214',65,.08+.68*Math.pow(Math.max(0,Math.cos(t*1.6)),9));
  if(n===31&&!f('dispatch'))halo(450,296,'ffca3a',45,.18+.07*Math.sin(t*2));
  ctx.restore()
}
