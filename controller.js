'use strict';
// Browser standard mapping. Positions stay the same on different face layouts.
function controllerGuide(){
  const rows=[
    ['Left stick','Walk left or right. Tilt gently to slow down.'],
    ['D-pad','Choose a target or menu option. Left and right adjust sliders.'],
    ['A  /  ×','Investigate, select or continue.'],
    ['B  /  ○','Stop, put away an item, go back or pause.'],
    ['X  /  □','Scan the room, replay dialogue or use the inspected item.'],
    ['Y  /  △','Open or close inventory.'],
    ['LB RB  /  L1 R1','Cycle through targets or controls in order.'],
    ['LT RT  /  L2 R2','Walk out or open casebook. Cycle tabs or items inside.'],
    ['Press left stick','Enter the side room marked by a cyan sign.'],
    ['Right stick','Scroll long pages or move the inspection lens.'],
    ['Start  /  Options','Pause or resume exploration.'],
    ['View  /  Create','Show this guide at the title or in a room.']
  ];
  panel('padguide','Controller','Field manual   /   Gamepad',
    msg('Press any controller button to start. With Reduce motion on, the left stick selects targets.','note')+
    '<div class="bindings">'+rows.map(([key,label])=>'<b>'+key+'</b><span>'+label+'</span>').join('')+'</div>',
    'wide',modal)
}

(()=>{
  if(typeof navigator==='undefined'||!navigator.getGamepads)return;
  const faces=['A','B','X','Y','LB','RB','LT','RT','View','Start','LS'];
  const sony=['×','○','□','△','L1','R1','L2','R2','Create','Options','L3'];
  let keys=faces,active=false,current=null,scene='',walking=false,previous=0;
  let index=-1,repeat='',next=0,blocked=false,neutral=false;
  const states=new Map();
  const field=()=>!titleMode&&!modal;
  const screen=()=>modal==='puzzle'?'puzzle:'+minigame.id:modal||(titleMode?'title':'room:'+state.room);
  const action=b=>b?.dataset.a||b?.dataset.setting||b?.id;
  const list=(root,sel)=>Array.from(root.querySelectorAll(sel)).filter(b=>!b.disabled&&!b.closest('[inert]')&&b.getClientRects().length);
  function targets(){
    return list(spots,'.spot').sort((a,b)=>a.offsetLeft+a.offsetWidth/2-b.offsetLeft-b.offsetWidth/2)
  }
  function controls(){
    if(field())return [...targets(),...list(hud,'button')];
    if(modal==='dialog')return list(ui,'.choice,.advance');
    const choices=list(ui,'button,input,select');
    // B always reaches the header close button.
    const options=choices.filter(b=>!b.closest('.head'));
    return options.length?options:choices
  }
  function adjacent(items,from,step){
    const i=items.indexOf(from);
    return items[i<0?(step>0?0:items.length-1):(i+step+items.length)%items.length]
  }
  function nearby(){
    let best,distance=Infinity;
    for(const [id,,x] of areas[state.room]){
      const delta=Math.abs(px-x*8.32);
      if(delta<distance){best=id;distance=delta}
    }
    return spots.querySelector('[data-a="spot:'+best+'"]')
  }
  function clear(){
    if(!current)return;
    current.classList.remove('padFocus');
    if(current===document.activeElement)current.blur();
    current=null;hover='';
    if(field())focusText()
  }
  function select(b){
    if(!b||current===b)return;
    clear();current=b;b.classList.add('padFocus');
    b.focus({preventScroll:true});
    if(field()){
      hover=b.classList.contains('spot')?b.dataset.a.slice(5):'';
      focusText(hover&&!selected?'':b.dataset.tip||'',b.classList.contains('slot')?b.dataset.a.slice(5):'')
    }
    if(!field()||b.classList.contains('slot'))b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
  }
  function decorate(){
    const mark=(where,n)=>{const b=stage.querySelector(where);if(b)b.dataset.pad=keys[n]};
    if(field()){
      for(const [id,n] of [['scan',2],['bag',3],['map',6],['inside',10],['book',7]])mark('#hud [data-a="'+id+'"]',n);
      const bag=$('.bottom .bag');
      if(bag&&!bag.querySelector('.padTips')){
        const hints=document.createElement('span');hints.className='padTips';
        hints.textContent=keys[4]+' / '+keys[5]+'  Target     '+keys[8]+'  Controls';
        bag.append(hints)
      }
    }else if(!modal){
      const menu=$('.menu');
      if(menu)menu.dataset.controls=keys[0]+'  Select     '+keys[8]+'  Controls'
    }else if(modal==='dialog')mark('.chat .listen',2);
    stage.dataset.accept=keys[0]
  }
  // The game rebuilds buttons after a puzzle entry, a move or a dialogue line.
  // Restore by action, never by stale element position in the old panel.
  let lastSpot='';
  function sync(force=false){
    const screenId=screen(),same=scene===screenId;
    if(!force&&same&&current?.isConnected&&!current.disabled&&!current.closest('[inert]'))return;
    const former=same?action(current):null;
    if(current?.matches('.spot'))lastSpot=action(current);
    clear();scene=screenId;decorate();
    const items=controls(),find=k=>items.find(b=>action(b)===k);
    let b;
    if(field()){
      const located=items.find(el=>el===document.activeElement&&el.matches('.spot'));
      b=located||find('spot:'+tracking)||find(lastSpot)||find('spot:'+attention)||nearby();
      if(former&&former.startsWith('item:')&&!selected)b=find(former)||b
    }else if(!modal)b=find(former)||items[menuIndex];
    else if(modal==='dialog')b=items[0];
    else if(['new','overwrite'].includes(modal))b=find('close');
    else if(modal==='map')b=find('go:'+state.room);
    else if(modal==='bag')b=find('inspect:'+inspected);
    else if(modal==='epilogue')b=find('revisit');
    else if(modal==='book')b=find(former)||find('tab:'+bookTab);
    else if(modal==='gallery')b=find('print:next');
    else if(modal==='puzzle'&&minigame.id==='trial')b=items[0];
    else if(former)b=find(former);
    select(b||items[0])
  }
  function release(){
    if(!active)return;
    if(walking)steer(0);
    walking=active=neutral=false;index=-1;repeat='';scene=lastSpot='';
    clear();stage.classList.remove('gamepad')
  }
  function engage(pad){
    if(!active||pad.index!==index){
      keys=/sony|playstation|dualshock|dualsense|054c|wireless controller.*ps[45]/i.test(pad.id)?sony:faces;
      active=true;index=pad.index;stage.classList.add('gamepad');
      sync(true)
    }
  }
  // D-pad geometry uses real screen sizes, including responsive map columns.
  // Shoulders remain a complete linear path for staggered or overlapping rows.
  function move(dx,dy){
    if(!current)return;
    if(dx&&current.type==='range'){
      current.value=String(+current.value+5*dx);
      current.dispatchEvent(new Event('input',{bubbles:true}));return
    }
    if(dx&&current.tagName==='SELECT'){
      current.selectedIndex=(current.selectedIndex+dx+current.length)%current.length;
      current.dispatchEvent(new Event('change',{bubbles:true}));return
    }
    if(modal==='gallery'&&dx){command(dx>0?'print:next':'print:prev');return}
    const items=controls();
    if(modal==='dialog'){select(adjacent(items,current,dx||dy));return}
    const a=current.getBoundingClientRect();
    let best,score=Infinity;
    for(const b of items){
      if(b===current)continue;
      const r=b.getBoundingClientRect();
      const x=r.left-a.left+(r.width-a.width)/2,y=r.top-a.top+(r.height-a.height)/2;
      const forward=x*dx+y*dy,across=Math.abs(x*dy-y*dx);
      if(forward<2)continue;
      const gap=Math.max(0,across-(dx?a.height+r.height:a.width+r.width)/2);
      let cost=forward+across*.56+gap*2.9;
      if(field()&&current.matches('.spot')&&!b.matches('.spot'))cost+=stage.clientWidth*.1;
      if(cost<score){best=b;score=cost}
    }
    if(best)select(best)
  }
  function step(side){
    const items=field()?targets():controls();
    select(adjacent(items,current,side))
  }
  function trigger(side){
    if(field()){command(side<0?'map':'book');return}
    if(modal==='map'){command('close');return}
    if(modal==='book'){
      const tabs=list(ui,'.tabs button');
      adjacent(tabs,ui.querySelector('.tab.on'),side)?.click();return
    }
    if(modal==='bag'&&state.bag.length)command('inspect:'+adjacent(state.bag,inspected,side))
  }
  function backOut(){
    if(modal==='dialog'){
      if(ui.querySelector('.advance'))command('advance');
      else if(ui.querySelector('[data-a="answer:close"]'))command('answer:close');
      else voices.stop();
      return
    }
    if(modal==='bag'&&ui.querySelector('.lightbox[aria-pressed=true]')){command('zoom');return}
    if(modal==='book'&&bookTab==='deduce'&&deduction!==-1){command('tab:deduce');return}
    if(modal){command('close');return}
    if(titleMode)return;
    if(tracking||px!==goal||selected){
      if(tracking||px!==goal)stopWalk();else selected='';
      refresh()
    }else command('pause')
  }
  function actOn(n){
    if(n===0){
      if(current?.tagName==='SELECT'){move(1,0);return}
      if(current?.type==='range'){move(0,1);return}
      current?.click()
    }else if(n===1)backOut();
    else if(n===2){
      if(field())command('scan');
      else if(modal==='dialog'||modal==='epilogue')command('repeat');
      else if(modal==='bag'&&got(inspected))command((selected?'item:':'hold:')+inspected);
      else if(modal==='puzzle'&&ui.querySelector('[data-a="play:DEL"]'))command('play:DEL')
    }else if(n===3){
      if(field())command('bag');else if(modal==='bag')command('close')
    }else if(n===4||n===5)step(n===4?-1:1);
    else if(n===6||n===7)trigger(n===6?-1:1);
    else if(n===8){
      if(modal==='padguide')command('close');
      else if(!modal||modal==='pause')command('padguide')
    }else if(n===10&&field()&&$('#hud [data-a=inside]'))command('inside');
    else if(n===9){
      if(field())command('pause');else if(modal==='pause')command('close')
    }
  }
  function scroll(x,y,dt){
    const lens=ui.querySelector('.lightbox[aria-pressed=true] canvas');
    if(lens){
      const pos=lens.style.transformOrigin.split(' ').map(parseFloat);
      const shift=(v,delta)=>Math.max(0,Math.min(100,v+delta*dt*105))+'%';
      lens.style.transformOrigin=shift(pos[0],x)+' '+shift(pos[1],y);
      return
    }
    const pane=ui.querySelector('.records,.passage,.findings')||ui.querySelector('.body');
    if(pane&&y)pane.scrollTop+=y*stage.clientHeight*dt*1.1
  }
  function update(pad,now,dt){
    const down=pad.buttons.map(b=>b.pressed||b.value>.55);
    const old=states.get(pad.index)||[];
    states.set(pad.index,down);
    const axis=i=>Math.abs(pad.axes[i]||0)>.24?pad.axes[i]:0;
    let x=axis(0),y=axis(1);
    const rx=axis(2),ry=axis(3);
    const press=down.findIndex((v,i)=>i<11&&v&&!old[i]);
    let dx=Number(!!down[15])-Number(!!down[14]),dy=Number(!!down[13])-Number(!!down[12]);
    if(blocked){
      if(!down.some(Boolean)&&!x&&!y&&!rx&&!ry)blocked=false;
      return
    }
    if(neutral&&index===pad.index){
      if(!x&&!y)neutral=false;
      else x=y=0
    }
    const manual=field()&&!settings.reduced;
    if(!dx&&!dy&&!manual&&Math.max(Math.abs(x),Math.abs(y))>.48){
      if(Math.abs(x)>Math.abs(y))dx=Math.sign(x);else dy=Math.sign(y)
    }
    if(dx&&dy)dy=0;
    const walkNow=manual&&x&&!dx&&!dy&&press<0;
    if(press>=0||dx||dy||walkNow||rx||ry)engage(pad);
    if(!active||pad.index!==index)return;
    sync();
    if(walking&&!walkNow){steer(0);walking=false}
    const held=dx||dy?'d'+dx+','+dy:down[4]?'lb':down[5]?'rb':'';
    if(press>=0){
      actOn(press);
      repeat=held;next=now+350;
      // Confirm while walking should still finish the approach. Ignore the
      // deflected stick until released, without swallowing a second button.
      if((x||y)&&(screen()!==scene||tracking||press===1))neutral=true
    }else if(held){
      if(held!==repeat||now>=next){
        if(dx||dy)move(dx,dy);else step(down[4]?-1:1);
        next=now+(held===repeat?120:340);repeat=held
      }
    }else{
      repeat='';
      if(walkNow){
        walking=true;steer(x);select(nearby())
      }
    }
    if(modal&&(rx||ry))scroll(rx,ry,dt);
    sync()
  }
  // Some browsers require one trusted gesture before Web Audio can start.
  // Leave gameplay available even if the player elects to stay silent.
  const unlock=document.createElement('button');
  unlock.id='padAudio';unlock.textContent='Tap here to enable audio';
  unlock.onclick=e=>{e.stopPropagation();sound.boot()};
  function poll(now){
    requestAnimationFrame(poll);
    const dt=Math.min(.09,(now-previous)/1000);previous=now;
    if(document.hidden||!document.hasFocus())return;
    if((active||unlock.isConnected)&&sound.needsGesture()&&!settings.muted&&(!modal||modal==='dialog'||modal==='voicepack')){
      if(!unlock.isConnected)stage.append(unlock)
    }else if(unlock.isConnected)unlock.remove();
    let pads;
    try{pads=navigator.getGamepads()}catch{release();return}
    if(active&&!pads[index]?.connected)release();
    for(const key of states.keys())if(!pads[key]?.connected)states.delete(key);
    for(const pad of pads)if(pad?.connected)update(pad,now,dt)
  }
  function suspend(){blocked=active;release()}
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  window.addEventListener('gamepaddisconnected',e=>{
    states.delete(e.gamepad.index);
    if(index===e.gamepad.index)release()
  });
  for(const name of ['pointerdown','pointermove','keydown','wheel']){
    window.addEventListener(name,e=>{
      if(e.target===unlock)return;
      if(e.isTrusted&&(name==='keydown'||name==='pointerdown')&&sound.needsGesture())sound.boot();
      if(!active||name==='pointermove'&&!e.movementX&&!e.movementY)return;
      release()
    },true)
  }
  requestAnimationFrame(poll)
})();
