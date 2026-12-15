'use strict';
// Close-ups and observations belong to the item, never to the room where
// the inventory happens to be opened. Keep the practical notes in case.js.
const observations={
  wafer:'There’s a little crescent missing from the glass. It fits the dent in the ticket it was wrapped in.',
  stub:'Somebody folded this along the dotted line three times. The fourth fold goes straight through the fare.',
  letter:'Len’s name, a bowl of noodles and three curls of steam. I can feel the drawing through the paper. The flap stays shut.',
  ampoule:'There’s a thin strip of foil across the cap. Even the dust in my pocket could ruin a sample.',
  pollen:'The grains light up the inside of the cap. If I hold my thumb over the glass, I can see the bones in it.',
  coil:'The enamel has worn off the last two turns. Someone scraped the ends clean with a thumbnail.',
  battery:'One end is warm. The other has a pair of empty contacts and a little streak of copper between them.',
  relay:'The winding sits tight against both contacts. I can feel the hum all the way up to my elbow.',
  ribbon:'Inez Blue, in ink. A lipstick kiss on the red leader. The tape still curls around a reel that isn’t there.',
  spool:'A strip of old adhesive clings to the hub. Kit must have peeled the last recording off in a hurry.',
  master:'The red leader peeks out from under the last turn. I left the first breath in, just as Kit asked.',
  key:'There’s a patch of old glue on the brass. Juno taped this down so well the paper came away with it.',
  watch:'Ruth’s name is cut deep into the case. A crust of salt has crept under the glass. The second hand is stuck.',
  fixed:'Sui got the salt out. Two ticks close together, then a pause. I keep waiting for a third.',
  fuse:'The ceramic is still bone dry. Under the brass cap I can just make out a single unbroken wire.',
  birdA:'The fold cuts right through a column of missing names. The pin left a tiny hole in the wing.',
  birdB:'The letters run backwards. Someone pressed the paper against a name on the memorial and rubbed it in brass.',
  birdC:'A child drew two shoes on the wing. One of the laces has come undone.',
  plate:'The grooves are so fine I can only see them when the light catches the edge. Three little frames, side by side.',
  writ:'The seal has pressed the paper thin. I can trace every ridge on the back with my finger.',
  root:'A single red ring under the glass. The court gave me one intervention. I can see why they counted it out loud.'
};

// A dedicated 160 × 104 pixel drawing for the inspection lens. No image
// loading, animation clock or changes to the underlying inventory.
function drawInspection(canvas,id){
  const c=canvas.getContext('2d');
  c.clearRect(0,0,160,104);c.save();c.imageSmoothingEnabled=false;
  const ink='#0b0b1c',navy='#1b2339',blue='#3b5774',steel='#7796aa',silver='#c3d6d6',
    white='#ffefcf',gold='#eba853',brass='#a85428',brown='#562534',red='#f34b4f',
    teal='#53efd8',mint='#c2fff5',cyan='#47bcf4',paper='#e3b784';
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
  const line=(x,y,a,b,col,w=1)=>{
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(a-x),Math.abs(b-y))));
    for(let i=0;i<=steps;i++)rect(x+(a-x)*i/steps,y+(b-y)*i/steps,w,w,col)
  };
  const poly=(col,...xy)=>{
    c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.closePath();c.fillStyle=col;c.fill()
  };
  const oval=(x,y,rx,ry,col)=>{
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()
  };
  const disk=(x,y,r,col)=>oval(x,y,r,r,col);
  const label=(s,x,y,color)=>{c.fillStyle=color;pixelWord(c,s,x,y,6)};
  const metal=(x,y,w,h,colors)=>{
    const g=c.createLinearGradient(x,y,x+w,y);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    rect(x,y,w,h,g)
  };
  const copper=[brown,brass,gold,white,gold,brass,brown,gold,brass];
  const chrome=[ink,blue,steel,mint,silver,blue,navy,steel,blue];
  const tilt=a=>{c.translate(80,52);c.rotate(a);c.translate(-80,-52)};
  const screw=(x,y)=>{disk(x,y,3,ink);disk(x,y-1,2,steel);line(x-1,y,x+1,y-2,navy)};
  const bars=(x,y,n,col)=>{
    for(let i=0;i<n;i++)rect(x+i*3,y,i%3?1:2,5+(i%4===0?2:0),col)
  };
  const stamp=(x,y,r)=>{
    for(let i=0;i<18;i++)disk(x+Math.cos(i*.349)*r*.9,y+Math.sin(i*.349)*r*.9,r*.24,'#842335');
    disk(x,y,r,red);disk(x,y,r-2,'#9b233d');disk(x,y,r-4,'#e53a39');
    line(x-4,y-2,x,y+3,white);line(x,y+3,x+4,y-3,gold)
  };
  switch(id){
    case 'wafer':{
      tilt(-.17);
      const shape=[41,20,109,20,121,32,121,80,113,88,41,88,36,83,36,25];
      c.save();c.translate(0,3);poly('#167988',...shape);c.restore();
      poly(mint,...shape);poly('#246478',38,26,43,22,108,22,119,33,119,78,112,86,42,86,38,82);
      rect(42,26,71,55,'#16354f');rect(45,28,66,51,'#0f253e');
      for(let i=0;i<8;i++){
        const x=52+7*i;
        rect(x,21,4,5,gold);rect(x,82,4,5,gold);
        line(x,27,x,33,cyan);line(x,33,65+i*4,42,teal);
        line(x,80,x,73,teal);line(x,73,65+i*4,63,cyan)
      }
      for(const d of [-1,1])for(let i=0;i<6;i++){
        const x=d<0?43:113,y=35+6*i;
        rect(x-2,y-1,4,3,teal);line(x,y,x-d*8,y,cyan);
        line(x-d*8,y,78+d*15,43+4*i,teal)
      }
      rect(60,37,36,33,ink);rect(62,39,32,29,teal);rect(64,41,28,25,navy);
      disk(78,53,10,'#0b152d');disk(78,53,8,cyan);disk(78,53,6,navy);disk(76,51,2,mint);
      poly('#bbffff44',39,57,65,21,84,21,39,82);poly('#bbffff40',82,86,119,37,119,46,89,86);
      line(42,20,105,20,white);rect(36,29,2,21,mint);
      disk(120,63,5,'#57bfc3');disk(121,63,4,'#101e2d');break
    }
    case 'stub':{
      tilt(-.14);
      rect(17,26,126,56,brown);rect(17,24,126,55,white);rect(18,26,124,52,paper);
      rect(18,26,124,12,red);rect(18,38,124,2,brown);
      label('VESPER RAIL',25,29,ink);label('NINTH ST',25,46,navy);
      rect(25,57,72,1,brass);bars(25,62,18,brown);rect(85,62,12,6,brass);
      for(let y=24;y<78;y+=4)rect(105,y,1,2,brown);
      for(let x=45;x<=78;x+=33){rect(x,40,1,38,'#9c573a88');rect(x+1,40,1,38,'#fffada88')}
      for(const x of [17,143])for(const y of [26,52,79])disk(x,y,4,'#121d2c');
      for(const y of [49,66]){disk(124,y,6,white);disk(124,y-1,5,navy);disk(124,y,4,ink)}
      break
    }
    case 'letter':{
      tilt(.11);rect(22,20,116,69,brown);rect(22,18,116,68,paper);rect(24,18,112,2,white);
      poly('#b77957',23,20,80,67,137,20);poly('#f1cf95',23,20,80,60,137,20);
      poly('#ffdda4',23,84,58,51,80,65,100,51,137,84);
      line(24,84,57,52,white);line(102,52,135,84,white);
      label('LEN',71,29,brown);stamp(80,58,9);
      oval(113,68,10,3,brown);poly(brass,103,68,123,68,117,75,109,75);
      for(let i=0;i<3;i++){line(109+i*4,62,111+i*4,59,brown);line(111+i*4,59,109+i*4,56,brown)}
      break
    }
    case 'writ':{
      c.translate(0,-2);tilt(-.09);rect(41,8,78,92,brass);rect(41,6,78,91,white);
      rect(44,9,72,85,paper);rect(46,11,68,81,'#f1d197');
      label('VESPER',63,18,brown);rect(51,29,58,2,brass);
      for(let j=0;j<3;j++)for(let i=0;i<4;i++)rect(52,37+j*18+i*3,[53,47,51,28][i],1,'#81513a');
      poly(brown,85,72,100,74,103,95,96,90,90,96);stamp(92,70,13);
      poly(white,103,6,119,6,119,22);poly('#b5754c',103,6,103,22,119,22);break
    }
    case 'ampoule':case 'pollen':{
      const full=id==='pollen';tilt(.13);
      rect(62,23,36,65,steel);oval(80,87,18,6,silver);oval(80,85,16,6,navy);
      rect(64,22,32,64,'#152d45');rect(67,30,26,53,'#28435a');
      if(full){
        rect(65,57,30,28,'#176ebc');oval(80,84,15,5,'#1c9de1');oval(80,57,15,5,cyan);
        for(let i=0;i<50;i++)rect(67+(i*17)%26,56+(i*i*3+i*5)%30,i%3?1:2,2,i%2?mint:cyan)
      }
      oval(80,33,16,4,'#67ddea66');rect(66,34,2,43,mint);rect(70,36,3,22,'#fff9ee66');rect(92,36,1,46,teal);
      metal(60,12,40,17,chrome);oval(80,12,20,5,silver);oval(80,12,16,3,navy);
      rect(61,23,38,4,full?teal:gold);rect(77,13,6,19,white);rect(78,14,4,16,full?cyan:steel);
      rect(74,38,15,10,white);rect(80,39,3,8,red);rect(77,42,9,2,red);break
    }
    case 'coil':case 'battery':case 'relay':case 'fuse':case 'root':{
      const wound=id==='relay'||id==='coil',court=id==='root',ceramic=id==='fuse';
      const palette=court||ceramic?copper:chrome;
      tilt(id==='coil'?-.32:.38);
      metal(68,8,24,7,copper);metal(68,89,24,7,copper);
      metal(59,15,42,74,ceramic?[brass,paper,white,'#fffff8',silver,steel]:chrome);
      if(wound){
        for(let i=0;i<11;i++){
          metal(55,30+4*i,50,4,copper);rect(56,33+4*i,48,1,brown);rect(66,30+i*4,10,1,white)
        }
        if(id==='coil'){
          line(100,33,117,21,brass,3);line(100,33,117,21,gold);line(117,21,130,21,white,2);
          line(56,70,41,82,brass,3);line(56,70,41,82,gold);line(41,82,31,82,white,2)
        }else{
          rect(91,24,7,54,ink);rect(93,26,3,49,teal);rect(94,32,1,36,white)
        }
      }else if(ceramic){
        rect(61,34,38,3,red);rect(61,68,38,3,red);
        rect(74,42,12,20,navy);line(80,42,80,61,gold,2);rect(76,43,1,14,silver)
      }else{
        rect(64,26,32,52,ink);rect(66,28,28,48,navy);
        if(court){
          rect(76,29,8,46,brown);disk(80,52,13,'#6b1f37');disk(80,52,11,red);
          disk(80,52,8,ink);rect(69,32,2,36,'#ffefe871')
        }else{
          for(let i=0;i<6;i++){rect(70,33+i*7,20,5,teal);rect(72,33+i*7,5,5,mint)}
          for(const y of [29,71])rect(60,y,6,6,gold)
        }
      }
      for(const y of [14,77]){
        metal(55,y,50,13,palette);rect(56,y,47,1,white);rect(56,y+11,48,2,ink);
        for(let i=0;i<12;i++)rect(58+i*4,y+3,1,6,'#160d2888')
      }
      if(id==='relay'){rect(61,84,38,3,teal);rect(61,17,38,3,teal)}
      break
    }
    case 'ribbon':{
      for(let i=0;i<4;i++){
        const x=58+i*15,y=53+(i%2)*13;
        c.save();c.translate(x,y);c.rotate(.6*i-.9);
        oval(0,0,39,17,brass);oval(0,0,38,16,brown);oval(0,0,33,12,ink);oval(0,0,31,11,navy);c.restore()
      }
      tilt(-.18);rect(24,29,114,23,brown);rect(24,26,114,23,red);rect(27,29,108,17,white);
      label('INEZ BLUE',33,34,brown);
      poly('#ac183e',98,36,105,32,110,34,115,31,124,34,117,39,103,39);
      poly(red,99,37,110,40,124,34,116,42,106,43);
      break
    }
    case 'master':case 'spool':{
      const full=id==='master';tilt(-.12);
      if(full){line(88,85,136,82,brown,6);line(116,83,137,82,red,5)}
      for(const [r,col] of [[43,ink],[41,steel],[40,mint],[39,blue],[37,navy],[35,full?brown:ink]])disk(80,52,r,col);
      if(full)for(let i=0;i<6;i++){c.strokeStyle=i%2?'#9a4041':'#4c2031';c.beginPath();c.arc(80,52,18+i*3,0,Math.PI*2);c.stroke()}
      for(let i=0;i<5;i++){
        c.save();c.translate(80,52);c.rotate(i*2*Math.PI/5);
        poly(steel,-5,-34,5,-34,11,-8,-11,-8);line(-5,-33,-10,-10,silver);
        rect(-3,-31,6,10,blue);rect(-3,-31,1,10,ink);c.restore()
      }
      disk(80,52,18,silver);disk(80,52,16,full?red:blue);disk(80,52,7,brass);disk(80,52,5,ink);
      for(const x of [69,91])screw(x,52);
      if(full){rect(62,20,36,11,white);label('BLUE',69,22,brown)}
      break
    }
    case 'key':{
      tilt(.48);
      metal(55,48,78,10,copper);rect(56,49,76,2,white);rect(59,55,73,2,brass);
      for(const [x,h] of [[105,10],[112,6],[119,13],[128,9]]){metal(x,57,5,h,copper);rect(x,56,1,h,gold)}
      for(const [r,col] of [[23,brown],[22,gold],[20,white],[18,brass],[16,gold],[12,brown],[10,navy]])disk(43,53,r,col);
      metal(67,44,7,17,copper);metal(77,46,5,14,copper);
      poly('#f9d99b',25,34,36,31,44,37,40,42,29,46);break
    }
    case 'watch':case 'fixed':{
      const fixed=id==='fixed';tilt(-.16);
      for(const y of [9,88]){rect(65,y,30,9,brass);rect(70,y,20,7,brown)}
      metal(115,45,9,14,copper);
      for(const [r,col] of [[41,brown],[39,gold],[37,white],[35,brass],[34,ink],[31,navy]])disk(80,52,r,col);
      for(let j=0;j<60;j++){
        const a=j*Math.PI/30,x=Math.cos(a),y=Math.sin(a),l=j%5?29:25;
        line(80+l*x,52+l*y,80+30*x,52+30*y,j%5?steel:white,j%5?1:2)
      }
      label('RUTH',69,65,gold);line(80,52,65,41,gold,3);line(80,52,96,35,white,2);
      line(81,52,fixed?104:62,fixed?55:68,fixed?teal:red);disk(81,53,4,gold);disk(81,53,2,ink);
      if(!fixed)for(let i=0;i<44;i++){
        const a=1+i*.054,r=27+i*3%7;
        rect(80+r*Math.cos(a),52+r*Math.sin(a),2,2,i%2?steel:silver)
      }
      line(56,39,70,25,'#c6fbff88',2);line(58,42,75,25,'#c6fbff66');break
    }
    case 'birdA':case 'birdB':case 'birdC':{
      const [light,mid,shadow,mark]=id==='birdA'?[white,paper,'#b67c56',brown]:
        id==='birdB'?['#ffbca3','#ef6460','#993049','#ffe297']:[mint,'#54cde9','#3767a1',navy];
      poly(shadow,48,64,35,12,86,57,107,74);
      poly(light,35,12,71,54,56,62);
      poly(mid,36,13,65,58,52,63);
      poly(light,74,59,144,36,97,77);poly(shadow,73,70,144,36,99,80);
      poly(mid,41,60,82,49,116,69,76,88,57,79);
      poly(light,42,60,75,73,116,69,76,88);
      poly(shadow,42,60,76,88,57,80);
      poly(light,58,66,128,12,108,61,73,79);
      poly(mid,58,66,128,12,84,64,73,79);poly(shadow,73,79,108,61,81,69);
      poly(shadow,57,80,27,42,37,39,67,70);poly(light,27,42,37,39,57,63);
      poly(mid,12,52,27,41,36,45);poly(shadow,12,52,33,45,29,49);
      c.save();c.translate(96,50);c.rotate(-.63);
      if(id==='birdA'){
        for(let j=0;j<6;j++){rect(-16,j*3-8,11+j%4,1,mark);rect(1,j*3-8,14-j*2,1,mark)}
        disk(10,-2,2,navy)
      }else if(id==='birdB'){
        for(let j=0;j<7;j++){const x=j*4-15;rect(x,0,1,6,mark);rect(x,-1,3,1,mark);rect(x+2,j%2,1,4,brass);rect(x,3,2,1,mark)}
      }else{
        for(const x of [-10,2]){rect(x,-4,5,8,mark);rect(x,1,9,4,mark);rect(x,5,9,1,white);rect(x+2,-2,3,1,light)}
        line(4,0,9,-3,navy);line(9,-3,13,-1,navy)
      }
      c.restore();break
    }
    case 'plate':{
      tilt(-.13);metal(20,21,120,65,chrome);rect(20,21,120,1,white);rect(23,24,114,58,blue);rect(26,27,108,51,navy);
      for(let i=0;i<18;i++){rect(28+i*6,29,3,4,silver);rect(28+i*6,72,3,4,silver)}
      for(let j=0;j<3;j++){
        const x=28+j*35;rect(x,36,32,33,steel);rect(x+1,37,30,31,blue);
        for(let i=0;i<5;i++)rect(x+3+i*5,39,2,25,steel);
        disk(x+12+j*4,48,6,navy);oval(x+11+j*4,61,10,6,navy);
        for(let i=0;i<6;i++)rect(x,39+i*5,31,1,'#b4ffff66')
      }
      for(const x of [24,136])for(const y of [25,81])screw(x,y);
      poly('#afffff44',26,73,75,27,91,27,41,77);break
    }
    default:throw Error('Missing close-up for '+id)
  }
  c.restore()
}

// Browsing is independent of the item selected for use. Only the explicit
// action buttons below invoke the game's existing select/combine commands.
let inspected='';
function openInventory(id){
  const count=state.bag.length;
  if(!count){
    panel('bag','Inventory','Personal effects',msg('Your pockets are empty. Evidence is stored separately in your casebook.'),'small');
    return
  }
  if(!got(id))return;
  inspected=id;
  const scroll=$('.pocketList')?.scrollTop||0;
  const [name]=items[id];
  const list=state.bag.map(k=>btn('inspect:'+k,
    '<canvas width="160" height="104" data-detail="'+k+'" aria-hidden="true"></canvas>'+
    '<span>'+items[k][0]+(selected===k?'<small>In hand</small>':'')+'</span>',
    'pocket','aria-label="Inspect '+items[k][0]+'" aria-pressed="'+(k===id)+'"')).join('');
  const picture=btn('zoom','<canvas width="160" height="104" data-detail="'+id+'" aria-hidden="true"></canvas>'+
    '<span class="lensLabel">'+icon('lens')+'<span>Zoom in</span></span>',
    'lightbox','aria-label="Zoom in on '+name+'" aria-pressed="false"');
  const use=btn('hold:'+id,'Use item','action primary');
  const other=!selected?'':btn('item:'+id,selected===id?'Put away':'Combine with '+items[selected][0]);
  const notes=btn('notes','Notes','action','aria-pressed="false"');
  const detail='<div class="examination">'+picture+
    '<div class="findings" aria-live="polite"><h3>'+name+'</h3>'+msg(observations[id])+'</div>'+
    actions(use+other+notes)+'</div>';
  panel('bag','Inventory','Inspect  /  '+count+(count===1?' item':' items'),
    '<nav class="pocketList" aria-label="Carried items">'+list+'</nav>'+detail,'wide inventory');
  for(const canvas of ui.querySelectorAll('[data-detail]'))drawInspection(canvas,canvas.dataset.detail);
  const current=$('.pocket[aria-pressed="true"]');
  $('.pocketList').scrollTop=scroll;
  current.focus?.({preventScroll:true});
  current.scrollIntoView?.({block:'nearest'})
}
function toggleNotes(){
  const b=$('.examination [data-a="notes"]'),open=b.getAttribute('aria-pressed')!=='true';
  b.setAttribute('aria-pressed',String(open));b.textContent=open?'Observation':'Notes';
  const text=$('.findings p');
  text.textContent=open?items[inspected][2]:observations[inspected];
  text.parentElement.scrollTop=0
}
function toggleLens(){
  const box=$('.lightbox'),zoom=box.getAttribute('aria-pressed')!=='true';
  const label=zoom?'Zoom out':'Zoom in';
  box.setAttribute('aria-pressed',String(zoom));
  box.setAttribute('aria-label',label+(zoom?'':' on '+items[inspected][0]));
  box.querySelector('.lensLabel span').textContent=label;
  const canvas=box.querySelector('canvas');
  canvas.style.transformOrigin='50% 50%';
  // A swipe on a zoomed picture pans it. Ignore the click produced by
  // releasing that swipe so it takes a deliberate second tap to zoom out.
  let start;
  box.onpointerdown=zoom?e=>{start=[e.clientX,e.clientY]}:null;
  box.onclick=zoom?e=>{
    if(start&&e.detail&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)e.stopPropagation()
  }:null;
  box.onpointermove=zoom?e=>{
    const r=box.getBoundingClientRect();
    const percent=n=>Math.min(100,Math.max(0,100*n))+'%';
    canvas.style.transformOrigin=percent(.5+(e.clientX-r.left-r.width/2)/canvas.offsetWidth)+' '+
      percent((e.clientY-r.top)/r.height)
  }:null
}
