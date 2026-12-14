'use strict';
const $=q=>document.querySelector(q);
const stage=$('#stage'), world=$('#world'), ctx=world.getContext('2d',{alpha:false});
ctx.imageSmoothingEnabled=false;
const assets={};
function src(id){return 'assets/'+id+'.webp'}
function bitmap(id){
  if(!assets[id]){const im=new Image();im.src=src(id);assets[id]=im}
  return assets[id]
}
for(const id of ['rain',0,'portraits','cast','vale'])bitmap(id);
const alphabet={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',
 H:'1111111f111111',I:'1f04040404041f',J:'0101010111110e',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',
 O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',
 V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',' ':'00000000000000'
};
function pixelWord(c,str,x,y,space=7){
  [...str.toUpperCase()].forEach((ch,k)=>{
    for(let i=0;i<7;i++){
      const mask=parseInt(alphabet[ch].slice(i*2,i*2+2),16);
      for(let j=0;j<5;j++)if(mask&(16>>j))c.fillRect(x+k*space+j,y+i,1,1);
    }
  });
}
function menuWords(active){
  for(const [i,b] of [...document.querySelectorAll('.options button')].entries()){
    b.classList.toggle('sel',i===active);
    const el=b.querySelector('canvas'),s=b.getAttribute('aria-label');
    el.width=s.length*7-2;el.height=7;const c=el.getContext('2d');
    c.fillStyle=i===active?'#fff5d8':'#bcb6ba';pixelWord(c,s,0,0)
  }
}
function drawLogo(){
  const c=$('.logo').getContext('2d');
  c.fillStyle='#ff5344'; c.fillRect(1,5,74,1);c.fillRect(137,5,74,1);
  c.fillRect(70,4,8,3);c.fillRect(134,4,8,3);
  c.fillStyle='#ffe9cb';c.save();c.translate(86,0);c.scale(1.7,1.7);pixelWord(c,'THE',0,0,9);c.restore();
  // Custom stepped glyph silhouettes. Crossbars share a broken scanline.
  function glyph(ch,x,y,w,h,t){
    const R=(a,b,u,v)=>c.fillRect(x+a,y+b,u,v);
    const end=h-t;const m=Math.floor((h-t)/2);
    if(ch==='A'||ch==='B'){
      R(0,0,t,h);R(0,0,w,t);R(w-t,0,t,h);R(0,m,w,t);
      if(ch==='B'){R(0,end,w,t);for(let i=0;i<4;i++)c.clearRect(x+w-4+i,y+m+Math.floor(t/2)-i,1,i*2+1)}
    }
    if(ch==='L'){R(0,0,t,h);R(0,end,w,t)}
    if(ch==='I'){R(0,0,w,t);R(0,end,w,t);R(Math.floor((w-t)/2),0,t,h)}
    if(ch==='E'||ch==='G'){
      R(0,0,t,h);R(0,0,w,t);R(0,end,w,t);
      if(ch==='E')R(0,m,w-3,t-1);
      else{R(w-t,m,t,h-m);R(w-t-6,m,7,t-1)}
    }
    if(ch==='N'){
      R(0,0,t-1,h);R(w-t+1,0,t-1,h);
      for(let i=0;i<h;i++)R(Math.floor((w-t-2)*i/h),i,t+2,1)
    }
    for(let i=0;i<6;i++){
      if('AG'.includes(ch))c.clearRect(x,y+i,6-i,1);
      if('AB'.includes(ch))c.clearRect(x+w-6+i,y+i,6-i,1);
      if(ch==='G')c.clearRect(x,y+h-1-i,6-i,1);
      if('BGL'.includes(ch))c.clearRect(x+w-6+i,y+h-1-i,6-i,1);
    }
  }
  for(const [s,y,sizes,h,t,from,to] of [['ALIBI',18,[44,36,32,46,32],41,11,'#fffae5','#ffd9b6'],['ENGINE',64,[30,33,33,22,33,30],35,9,'#ff6149','#ff3028']]){
    const grad=c.createLinearGradient(0,y,0,y+h);grad.addColorStop(0,from);grad.addColorStop(1,to);c.fillStyle=grad;
    let x=1;for(let i=0;i<s.length;i++){glyph(s[i],Math.round(x),y,sizes[i],h,t);x+=sizes[i]+(210-sizes.reduce((a,b)=>a+b))/(s.length-1)}
    for(let k=0;k<23;k++)c.clearRect((k*53+y*8)%211,y+(k*23+4)%h,1+k%3,1);
  }
  c.clearRect(0,87,212,1);c.clearRect(0,45,212,1);
  c.fillStyle='#ff4837';for(const [x,y,w] of [[0,102,18],[21,102,6],[62,102,14],[172,102,23],[188,105,19],[38,100,36],[160,104,4],[114,101,17]])c.fillRect(x,y,w,1);
}
// Normalized light positions, color, radius, and pulse rate for each room.
const lightRig=[
 [[16,11,'ff9c27',96],[42,46,'ff9721',72],[60,39,'b7f034',61],[94,12,'ff2926',98],[52,20,'20caff',139]],
 [[7,24,'ff4012',94],[34,37,'ff4f19',90],[56,36,'46bfff',161],[80,25,'ffae22',80],[93,41,'3ecaff',46]],
 [[26,31,'2affeb',81],[52,29,'2aff83',160],[93,17,'ff2336',83],[72,56,'4effbb',122]],
 [[21,20,'ff8c17',104],[69,55,'ffa522',118],[89,13,'ff7e2a',79],[93,44,'248aff',64]],
 [[27,20,'ff1ba6',126],[15,64,'d92862',88],[93,45,'ff1395',114],[56,33,'4d9aff',100]],
 [[15,48,'12caff',146],[27,16,'ff9425',97],[77,49,'ffb022',117],[89,16,'ff9923',90]],
 [[5,20,'ff9023',102],[52,43,'ff7817',104],[44,6,'60bfff',119],[88,57,'32ffff',93]],
 [[50,18,'ff2213',218],[50,49,'ff2419',85],[30,70,'ff1927',132],[70,71,'ff1927',132]],
 [[53,30,'00cbee',119],[84,44,'ff9d27',99]],[[17,77,'ff8329',157],[51,43,'42ccff',93],[93,32,'ff9a25',82]],
 [[11,25,'ff9922',70],[57,46,'ff9c21',116],[32,50,'ff3435',61]],[[14,21,'ff3015',80],[45,62,'00f3f5',169],[85,36,'2dffa4',60]],
 [[16,43,'fc16b5',107],[41,66,'ff8216',80],[89,17,'ff262f',111]],[[51,25,'ffb236',144],[91,56,'34beff',85]],
 [[10,62,'ff6720',135],[53,39,'ff2b56',125],[84,53,'ff8b1e',74]],[[10,26,'ffe681',76],[31,55,'ff2625',60],[84,27,'ffc856',80]],
 [[29,15,'ffab35',94],[68,55,'ff8324',95],[90,24,'099bff',97]],[[13,58,'ff9121',78],[52,37,'1cd4aa',119],[90,48,'ffa218',83]],
 [[36,9,'25ffff',136],[80,10,'ff2f99',136],[92,47,'ff2f89',95]],[[49,17,'bb4cff',182],[51,55,'765aff',110],[91,63,'ff7412',121]],
 [[10,36,'ff3118',68],[49,8,'ff9f36',133],[91,69,'4aff9a',42]],[[17,40,'08ffdb',123],[80,55,'ff9427',123]],
 [[17,44,'24ff4c',137],[70,12,'5eaaff',144],[84,51,'ffad26',83]],[[22,45,'ff9523',88],[71,57,'ffac29',113]]
];
// Separate panes, leaving mullions, walls, equipment and interior floors dry.
const rains={
  0:[[.29,.17,.12,.27],[.43,.08,.19,.28],[.64,.15,.087,.17]],
  1:[[.335,.14,.338,.58],[.28,.6,.48,.4]],
  3:[[.29,0,.60,.59],[0,.59,1,.41]],
  4:[[.343,.176,.395,.30]],8:[[.427,.16,.215,.30]],
  12:[[.328,.197,.384,.18],[.461,.377,.235,.21]],
  15:[[.276,0,.44,.49],[.276,.49,.5,.5]],
  17:[[.44,.125,.23,.33]],
  18:[[.37,.157,.194,.44],[.586,.095,.229,.29]],
  22:[[.267,.101,.485,.26],[.758,.108,.223,.181]]
};
const lights=new Map();
function halo(x,y,col,r,a,ratio=1){
  if(!lights.has(col)){
    let b=document.createElement('canvas');b.width=b.height=128;
    const c=b.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
    for(const [p,v] of [[0,'ff'],[.2,'ad'],[.52,'32'],[1,'00']])g.addColorStop(p,'#'+col+v);
    c.fillStyle=g;c.fillRect(0,0,128,128);lights.set(col,b)
  }
  ctx.globalAlpha=Math.min(1,Math.max(0,a));ctx.drawImage(lights.get(col),x-r,y-r*ratio,2*r,2*r*ratio);ctx.globalAlpha=1;
}
// Walkable floor segments in canvas pixels. Each node is [x, ground].
// The safe lane goes around furniture. Actor height follows the stage perspective.
const stages=[
  [214,[[78,409],[307,418],[456,424],[709,402]]],
  [394,[[336,395],[478,412],[680,417]]],
  [468,[[184,409],[380,393],[640,397]]],
  [464,[[166,414],[366,412],[656,400]]],
  [386,[[221,379],[361,391],[711,397]]],
  [386,[[245,407],[402,383],[655,407]]],
  [300,[[132,399],[409,393],[557,410]]],
  [344,[[276,407],[410,420],[561,407]]],
  [405,[[269,409],[412,395],[506,411]]],
  [393,[[328,397],[521,419],[717,417]]],
  [431,[[355,409],[517,392],[690,405]]],
  [321,[[182,392],[421,404],[562,391]]],
  [515,[[415,422],[486,426],[593,418]]],
  [308,[[201,409],[482,392],[660,401]]],
  [307,[[203,385],[413,401],[689,394]]],
  [488,[[263,402],[402,410],[691,397]]],
  [332,[[244,414],[491,421],[707,419]]],
  [381,[[288,409],[390,394],[481,404]]],
  [302,[[184,412],[394,400],[681,418]]],
  [320,[[244,414],[423,405],[657,410]]],
  [340,[[154,406],[383,411],[664,397]]],
  [414,[[292,403],[438,399],[688,418]]],
  [475,[[308,436],[422,442],[571,432]]],
  [315,[[248,445],[470,436],[710,417]]]
];
const heights=[274,245,248,223,248,218,237,196,251,217,313,232,299,213,218,243,263,280,245,282,236,227,283,278];
// Foreground silhouettes are cut from the same plate, in the same coordinate
// system. No duplicate art, no second scaling pass. Draw over shadow and coat.
const foreground={

  4:[[0,352,55,352,59,338,83,338,86,355,166,355,188,365,204,367,211,362,260,362,267,387,249,468,0,468]],
  8:[[0,299,166,296,216,306,237,380,220,413,0,435]],

  12:[[0,279,485,279,480,321,498,321,498,335,512,335,512,327,552,327,552,310,618,310,618,361,659,363,659,468,0,468]],
  14:[[0,328,21,328,38,355,38,376,230,376,248,394,248,468,0,468]],
  16:[[0,353,101,365,154,337,191,362,229,356,239,411,0,445],[687,367,753,367,753,294,832,293,832,468,690,468]],
  17:[[0,321,277,317,277,376,250,378,250,423,0,468],[505,257,532,257,553,302,575,398,575,468,528,468]],
  18:[[0,323,80,337,80,438,0,465]],
  20:[[619,402,676,398,727,302,832,302,832,468,786,450]],
  21:[[0,321,175,320,198,337,276,330,297,344,310,380,310,468,0,468]],
  22:[[0,309,274,309,281,320,281,364,214,363,213,468,0,468],[199,381,215,366,275,366,293,379,292,391,278,395,294,468,203,468],[536,319,604,314,606,280,685,280,685,233,832,233,832,468,535,468]],
  23:[[0,259,124,259,169,327,165,435,118,468,0,468],[351,425,390,410,392,389,461,389,488,377,533,356,604,356,647,361,647,468,351,468],[780,343,832,340,832,468,780,468]]
};
function drawForeground(room,bg){
  const layers=foreground[room];if(!layers)return;
  ctx.save();ctx.beginPath();
  for(const p of layers){
    ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath()
  }
  ctx.clip();ctx.drawImage(bg,0,0,832,468);ctx.restore()
}
function floorAt(room,x){
  const lane=stages[room][1];
  for(let i=1;i<lane.length;i++){
    const [a,y]=lane[i-1],[b,z]=lane[i];
    if(x<=b)return y+(z-y)*(Math.max(x,a)-a)/(b-a)
  }
  return lane.at(-1)[1]
}
function reachable(room,x){
  const lane=stages[room][1];return Math.min(lane.at(-1)[0],Math.max(lane[0][0],x))
}
// Give each speaker room, including desks shared with someone else's hotspot.
const marks={
  phone:635,pc:263,len:347,crate:336,locker:566,soda:666,doctor:568,inez:230,piano:275,ash:253,
  oren:522,film:554,ruth:369,bollard:356,kit:438,mixer:490,reel:579,
  stand:211,voss:318,lap:553,rin:275,pax:430,sui:462,priest:266,
  finch:612,press:296,posterWall:677,safe:710,grid:319,radio:558
};
let px=280,goal=280,dir=1,walk=0,arrive=null,hover='',lastTick=0,elapsed=0;
let tracking='',attention='',lastRing=-8;
function resetActor(){
  stopWalk();ripples.length=0;px=goal=stages[state.room][0];dir=px>415?-1:1;
  hover=attention='';lastRing=elapsed-5
}
function standBy(id,target){
  const n=state.room,space=Math.round(heights[n]*.3);
  if(id in marks)return marks[id];
  const left=target-space,right=target+space;
  if(left<reachable(n,left))return reachable(n,right);
  if(right>reachable(n,right))return reachable(n,left);
  return Math.abs(px-target)>=space*.78&&Math.abs(px-target)<space*1.25?px:px<target?left:right
}
function land(){
  px=goal;walk=pace=0;
  const cb=arrive;arrive=null;tracking='';cb?.()
}
function approach(x,doNext=null,target=''){
  // The press operator and the mechanic stand behind narrow workbenches.
  // Cross in front of them, but don't park directly over their faces.
  if(!target&&(state.room===16||state.room===23)){
    const face=speakers[state.room][1];
    if(Math.abs(x-face)<80)x=face+(x<face?-88:88)
  }
  const dest=reachable(state.room,x),direction=Math.sign(dest-px);
  if(dir!==direction)walk=pace=0;
  if(direction)dir=direction;
  goal=dest;arrive=doNext;tracking=target;attention='';
  if(settings.instant||settings.reduced||Math.abs(px-goal)<3)land()
}
function stopWalk(){goal=px;arrive=null;walk=pace=0;tracking=''}
const wetStreets=new Set([1,3,6,9,10,11,15]);
const metalFloor=new Set([7,10,11,15,20,22]);
const ripples=[];
let pace=0;
function footfall(x,room){
  const wet=wetStreets.has(room);
  sound.play('step',wet?'wet':metalFloor.has(room)?'metal':'dry');
  if(wet&&!settings.reduced){
    ripples.push({x,y:floorAt(room,x),start:elapsed});
    if(ripples.length>4)ripples.shift()
  }
}
function footWater(t){
  ctx.save();
  for(const {x,y,start} of ripples){
    const age=t-start;if(age<0||age>.48)continue;
    ctx.globalAlpha=.54*(1-age/.48);
    ctx.strokeStyle='#8cddff';ctx.beginPath();
    ctx.ellipse(x,y+1,7+age*61,1+age*8,0,0,Math.PI*2);ctx.stroke();
    if(age<.27)for(let i=0;i<6;i++){
      const dy=age*(550*age-95-i*11);
      if(dy<0){
        ctx.fillStyle=i%2?'#c3f6ff':'#8baada';
        ctx.fillRect(Math.floor(x+age*(i%2?1:-1)*(45+i*13)),Math.floor(y+dy),2,2)
      }
    }
  }
  ctx.restore()
}
function moveActor(dt){
  if(px===goal)return;
  const h=heights[state.room],stride=.48*h,remaining=Math.abs(goal-px);
  // Brake into a mark. Use distance for animation and sound so a slow frame
  // never skips a whole boot plant or moves through the destination.
  const limit=Math.min(370,h*1.26+15);
  pace=Math.min(limit,pace+dt*2400,Math.sqrt(2*2300*remaining));
  const travel=Math.min(remaining,dt*pace);
  const contact=Math.floor((walk+stride*.22)/stride);
  px+=Math.sign(goal-px)*travel;walk+=travel;
  if(Math.floor((walk+stride*.22)/stride)!==contact)footfall(px-dir*.24*h,state.room);
  if(Math.abs(goal-px)<.5)land()
}
const handHeld=new Set(['chart','grid','radio','pc','chair','lap','mixer','sluice','film','core','tape','hatch']);
function actor(t,room){
  const sheet=bitmap('vale');
  if(!sheet.naturalWidth)return;
  const x=Math.round(px),y=Math.round(floorAt(room,x));
  const h=Math.round(heights[room]*(1+(y-405)*.0015));
  const phase=walk?Math.floor(walk/(heights[room]*.24)+.44)%4:0;
  const person=speakers[room];
  const inPerson=state.chat&&person&&state.chat.lines.some(([id])=>id===person[0]);
  const facing=inPerson?(person[1]>x?1:-1):dir;
  const checking=state.chat?!inPerson&&handHeld.has(attention):showScan||selected;
  const frame=walk?(pace<140&&Math.abs(goal-px)<18?2:phase+1):checking?5:0;
  const sx=frame%3*256,sy=Math.floor(frame/3)*256;
  const bob=walk?(phase%2?-1:1):Math.round(Math.sin(t*1.82)*.85);
  const w=Math.round(h*256/249),ox=-Math.round(w*[128,131,131,134,131,129][frame]/256);
  let nearest=0,color='ff9766',strength=0;
  for(const [a,b,col,r] of lightRig[room]){
    const v=r/(100+Math.abs(a*8.32-x)+Math.abs(b*4.68-y+h*.55)*.32);
    if(v>strength){strength=v;nearest=a*8.32;color=col}
  }
  ctx.save();ctx.translate(x,y);
  const sprite=()=>ctx.drawImage(sheet,sx,sy,256,frame<3?248:249,ox,-h+bob,w,h-bob);
  ctx.fillStyle='#070311a8';ctx.beginPath();ctx.ellipse(0,0,w*(walk?.29:.18),5,0,0,7);ctx.fill();
  // Reflections fall straight down on polished surfaces. Dry rooms get contact shadows only.
  if([1,2,3,4,6,7,9,10,11,13,14,15,18,19,20].includes(room)){
    ctx.save();ctx.transform(facing,0,(nearest-x)*.00022,-.56,0,0);
    ctx.globalAlpha=.23;sprite();ctx.restore()
  }
  ctx.scale(facing,1);sprite();
  ctx.globalCompositeOperation='lighter';
  halo(3,-h*.916+bob,'ffa62c',10,.48+.16*Math.sin(t*3));
  halo((nearest-x)*facing>0?h*.12:-h*.12,-h*.59,color,h*.31,.11*Math.min(1,strength));
  if(frame===5)halo(h*.16,-h*.76,'1fe9ff',h*.23,.49+.10*Math.sin(t*4));
  ctx.restore()
}
// Stage-specific animation is anchored to the painted prop, behind live actors.
const speakers={1:[2,112,178],2:[3,701,146],4:[4,124,122],6:[5,646,259],
  10:[9,161,155],12:[10,218,230],15:[11,101,179],16:[12,562,174],
  17:[13,666,231],19:[14,142,146],23:[15,495,180]};
// Facial details are keyed to the original stage pixels. The rest of the
// speaker stays on its own side of the counter, even when Vale walks past.
const expressionsOnSet={
  1:[[118,182,126,183],[118,193,5],'cf7849'],
  2:[[691,149,703,148],[698,159,5],'d29379'],
  4:[[],[130,128,4],'ff9e95'],
  6:[[],[664,270,3],'725555'],
  10:[[161,133,170,134],[171,148,6],'734130'],
  12:[[237,238],[238,261,5],'804136'],
  15:[[113,189],[117,201,4],'b77348'],
  16:[[569,196,582,199],[571,209,5],'b16b43'],
  17:[[],[665,261,4],'ce8150'],
  19:[[150,143],[154,155,5],'be837f'],
  23:[[506,192,517,196],[504,206,5],'974332']
};
function onSet(n,t,who){
  if(settings.reduced||!speakers[n])return;
  const [eyes,[mx,my,w],lid]=expressionsOnSet[n];
  const talking=speakers[n][0]===who&&speakerFrame&&t-speakerFrame.start<speakerFrame.duration;
  ctx.save();ctx.globalCompositeOperation='source-over';
  if((t+n*1.39)%(3.8+(n%4)*.43)<.12){
    for(let i=0;i<eyes.length;i+=2){
      ctx.fillStyle='#'+lid;ctx.fillRect(eyes[i]-2,eyes[i+1]-1,5,3);
      ctx.fillStyle='#3d2226';ctx.fillRect(eyes[i]-2,eyes[i+1]+1,5,1)
    }
  }
  if(talking||n===4&&!state.chat&&f('songDone')){
    const phase=talking?t-speakerFrame.start:t;
    const h=[0,1,2,0,2,1,0,0,1,2,0,1,0,0][Math.floor(phase*9)%14];
    if(h){
      ctx.fillStyle='#301426';ctx.fillRect(mx-Math.floor(w/2),my,w,h);
      if(h===2){ctx.fillStyle='#ae5d58';ctx.fillRect(mx-1,my+2,3,1)}
    }
  }
  ctx.restore()
}
// Lighting responds to changes in the room. Keep these pixels on the set,
// before the player, or an active panel will shine through the coat.
function devices(n,t){
  ctx.save();ctx.globalCompositeOperation='source-over';
  const bulb=(x,y,color,r=12,size=3)=>{
    ctx.save();ctx.globalCompositeOperation='lighter';
    halo(x,y,color,r,.44+.1*Math.sin(t*3));
    ctx.fillStyle='#'+color;ctx.fillRect(x-1,y-1,size,2);ctx.restore()
  };
  const aqua='45ffd1',amber='ffa338';
  if(n===0&&knows('death')){
    ctx.fillStyle='#703213';ctx.fillRect(336,203,33,23);
    for(let i=0;i<4;i++){ctx.fillStyle=i===2?'#fff5b0':'#ed9826';ctx.fillRect(338,206+i*4,[22,15,28,21][i],2)}
    if(t%1.4<.9)bulb(363,219,amber,9)
  }else if(n===1&&f('locker')){
    // The ninth shutter has rolled up into the housing.
    ctx.fillStyle='#251419';ctx.fillRect(633,196,23,46);
    ctx.fillStyle='#412131';ctx.fillRect(635,201,19,39);
    ctx.fillStyle='#120f1b';ctx.fillRect(636,202,18,33);
    ctx.fillStyle='#a36125';ctx.fillRect(634,197,21,3);ctx.fillRect(634,238,21,2);
    ctx.fillStyle='#39d0c0';ctx.fillRect(636,201,17,1);
    bulb(643,202,aqua,26,6)
  }else if(n===2&&knows('pulse')){
    // A live trace on the clinic monitor.
    const tip=Math.floor(t*33)%45;
    ctx.fillStyle='#053930';ctx.fillRect(350,158,46,16);
    for(let x=0;x<45;x++){
      const d=(tip-x+45)%45;
      const y=166+({9:-1,10:-1,16:2,17:-7,18:5,19:1,26:-1,27:-2,28:-1}[x]||0);
      ctx.fillStyle=d<12?'#b8ffff':'#55b491';ctx.fillRect(350+x,y,1,2);
      if(!d)bulb(350+x,y,aqua,10)
    }
  }else if(n===3&&f('ride')){
    ctx.fillStyle='#063c37';ctx.fillRect(758,188,28,11);
    ctx.fillStyle='#98ffd7';ctx.fillRect(763,193,10,2);ctx.fillRect(773,191,2,6);ctx.fillRect(775,193,2,2);
    bulb(743,264,aqua,23,7)
  }else if(n===4&&f('music')){
    const notes=[1,3,0,2];
    for(let i=0;i<4;i++){
      const height=i===notes[Math.floor(t*2)%4]?10:3;
      ctx.fillStyle=['#ff7363','#f7be61','#68e6d4','#ab93f8'][i];
      ctx.fillRect(762+i*5,233-height,3,height)
    }
  }else if(n===5&&knows('witness')){
    bulb(740,258,aqua,26);
    for(let i=0;i<6;i++)bulb(737+Math.round(Math.cos(i*1.047)*25),259+Math.round(Math.sin(i*1.047)*27),aqua,6,2)
  }else if(n===6&&f('gateOpen')){
    for(let i=0;i<28;i++){
      const a=i/28*2*Math.PI;
      bulb(439+Math.round(Math.cos(a)*69),221+Math.round(Math.sin(a)*69),aqua,11)
    }
  }else if(n===7){
    const glow=Math.floor(t*25)%15;
    for(let i=0;i<8;i++){
      ctx.fillStyle='#ff9584';ctx.fillRect(388+i*8,232+(i+glow)%8,4,1)
    }
  }else if(n===8&&f('openedBox')){
    ctx.fillStyle='#361a20';ctx.fillRect(585,251,73,4);
    ctx.fillStyle='#ed7932';ctx.fillRect(584,249,74,1);
    ctx.fillStyle='#c9ac73';ctx.fillRect(618,245,7,5)
  }else if(n===10&&f('passage')){
    ctx.fillStyle='#043928';ctx.fillRect(259,224,31,24);
    for(let i=0;i<3;i++)bulb(263,228+i*6,aqua,14,22)
  }else if(n===11){
    const x=705,y=173,a=t*1.7;
    ctx.save();ctx.beginPath();ctx.ellipse(x,y,25,26,0,0,Math.PI*2);ctx.clip();
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<7;i++){
      ctx.strokeStyle='rgba(90,255,177,'+(.34-i*.045)+')';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a-.035*i)*27,y+Math.sin(a-.035*i)*27);ctx.stroke()
    }
    ctx.restore();if(knows('order'))bulb(797,231,aqua,19)
  }else if(n===12){
    for(const [x,y] of [[704,154],[777,146]]){
      const a=t*(knows('city')?2.15:1.04);
      for(let i=0;i<3;i++){
        const angle=a+i*Math.PI*2/3;
        ctx.fillStyle='#ffccbd';ctx.fillRect(Math.round(x+Math.cos(angle)*28),Math.round(y+Math.sin(angle)*28),2,2)
      }
    }
  }else if(n===15&&f('access')){
    ctx.fillStyle='#05453c';ctx.fillRect(245,258,33,23);
    for(let i=0;i<3;i++)bulb(250,263+i*6,aqua,16,24);
    ctx.fillStyle='#06322d';ctx.fillRect(328,209,13,16);bulb(333,214,aqua,23,6);bulb(333,216,aqua,18,6)
  }else if(n===18&&!f('letter')){
    const a=t*2.7;
    ctx.fillStyle='#ffa092';ctx.fillRect(116+Math.round(19*Math.cos(a)),281+Math.round(35*Math.sin(a)),3,3)
  }else if(n===19&&knows('voice')){
    bulb(432,242,amber,13);
    for(const x of [404,418]){
      ctx.fillStyle='#95bbb7';ctx.fillRect(x+Math.round(2*Math.cos(t*6)),247+Math.round(2*Math.sin(t*6)),1,2)
    }
  }else if(n===20&&f('tower'))bulb(786,312,aqua,11);
  else if(n===23&&f('printed')){
    ctx.fillStyle='#672d20';ctx.fillRect(445,311,55,18);
    ctx.fillStyle='#dec698';ctx.beginPath();
    ctx.moveTo(449,308);ctx.lineTo(500,308);ctx.lineTo(498,326);ctx.lineTo(444,326);ctx.fill()
    ctx.fillStyle='#382333';ctx.fillRect(450,312,43,3);
    for(let i=0;i<3;i++){
      ctx.fillRect(450,317+i*3,20,1);ctx.fillRect(475,317+i*3,21,1)
    }
    if(!f('public'))ctx.fillRect(449,317,44,4)
  }
  ctx.restore()
}
function practicals(n,t){
  const who=state.chat?.lines[state.chat.index]?.[0],voice=speakers[n];
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  onSet(n,t,who);
  if(voice&&voice[0]===who){
    const [,x,y]=voice;
    halo(x,y,'ffa751',74,.13+.035*Math.sin(t*5))
  }
  if(n===0&&attention==='phone'&&state.chat){
    halo(554,248,'82ffff',29,.22+.13*Math.sin(17*t))
  }else if(n===0&&!f('hired')&&!state.seen.phone){
    const ring=t-lastRing;
    if(!settings.reduced&&ring>6.5&&!(typeof modal!=='undefined'&&modal&&!state.chat)){lastRing=t;sound.play('ring')}
    halo(554,248,'ffaf33',32,settings.reduced?.34:ring<.76?.46+.22*Math.sin(32*t):.07)
  }
  if(n===14){ // Voss is present via secure videolink over his empty chair
    const atlas=bitmap('portraits');
    if(atlas.naturalWidth){
      const size=atlas.naturalWidth/3;
      const a=who===7?.89:.62;
      halo(399,203,'3acaff',101,.28);
      ctx.globalCompositeOperation='source-over';ctx.fillStyle='#072438';ctx.globalAlpha=.94;ctx.fillRect(357,151,84,86);
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;
      if(who===7&&speakerFrame?.i===7)ctx.drawImage(speakerFrame.canvas,358,152,82,82);
      else ctx.drawImage(atlas,size+4,size*2+4,size-8,size-8,358,152,82,82);
      ctx.globalCompositeOperation='source-over';ctx.fillStyle='#042134';ctx.globalAlpha=.34;
      for(let y=152;y<235;y+=3)ctx.fillRect(358,y,82,1);
      ctx.globalAlpha=1;ctx.fillStyle='#7fffe8';ctx.fillRect(357,151,83,1);
      ctx.fillRect(357,234,84,1);
      if(!settings.reduced){ctx.globalAlpha=.32;ctx.fillRect(358,Math.floor(153+t*26%80),82,1);ctx.globalAlpha=1}
      ctx.globalCompositeOperation='lighter'
    }
    halo(90,287,'ff620d',117,.21+.06*Math.sin(12*t)+.07*Math.sin(17*t))
  }
  if(n===16&&!settings.reduced&&!state.chat){
    const p=t%3.8;
    if(p<.74){
      halo(584,259,'ffeaba',49,.54+.29*Math.sin(t*29));
      for(let i=0;i<8;i++){
        const s=(p+i*.04)% .31;
        ctx.fillStyle='#ffce5f';ctx.fillRect(Math.floor(584+Math.sin(i*24)*s*119),Math.floor(256-156*s+510*s*s),2,2)
      }
    }
  }
  if(n===22){
    if(!settings.reduced){
      const pulse=t%4.36;
      if(pulse<.36)halo(518,80,'ff221e',26,.66*Math.sin(Math.PI*pulse/.36));
      else{ctx.globalCompositeOperation='source-over';ctx.fillStyle='#242344';ctx.fillRect(516,79,4,4)}
    }
    if(!f('powered')){
      ctx.globalCompositeOperation='source-over';ctx.fillStyle='rgba(4,15,20,.89)';
      ctx.beginPath();ctx.moveTo(64,133);ctx.lineTo(220,142);ctx.lineTo(227,247);ctx.lineTo(70,254);ctx.fill();
      ctx.fillStyle='#c35329';ctx.fillRect(82,234,7,3)
    }
    for(let i=0;i<4;i++){
      const on=f('powered')&&(f('points')||(state.drafts?.points||'1001')[i]==='1');
      const x=[369,417,467,518][i],light=on?'52ff98':'ff382d';
      ctx.globalCompositeOperation='lighter';halo(x,219,light,17,.51);
      ctx.fillStyle='#'+light;ctx.fillRect(x-2,217,5,4)
    }
  }
  if(n===11&&f('fused'))halo(102,253,'3effad',46,.48);
  if(n===7)halo(417,123,'fd1911',174,.16+.072*Math.sin(t*2.7));
  ctx.restore()
}
function deskLights(n,t){
  if(n!==12)return;
  ctx.save();ctx.globalCompositeOperation='lighter';
  const live=state.chat?.lines[state.chat.index]?.[0]===10;
  for(let i=0;i<8;i++){
    const height=2+Math.floor((live?10:4)*(1+Math.sin(i*68+t*13)));
    ctx.fillStyle=i>5?'#ff8b38':'#9bffbe';ctx.fillRect(272+i*8,314-height,3,height)
  }
  if(live)halo(278,254,'ff2e51',28,.49);
  ctx.restore()
}
// Heat rises over the counter. Distant lamps move behind the window frames.
function detailsInMotion(room,t){
  if(room===1||room===14){
    const [x,y]=room===1?[170,234]:[86,289];
    for(let i=0;i<15;i++){
      const p=(t*.33+i*.129)%1;
      halo(x+Math.sin(i*37+p*4)*17,y-p*69,'ede1cf',14+p*22,.055*(1-p),1.5)
    }
  }
  if([0,4,8,12,17,18].includes(room)){
    const [x1,x2,y]=({0:[357,501,118],4:[294,590,158],8:[393,529,152],12:[390,562,147],17:[360,539,126],18:[311,452,172]})[room];
    for(let i=0;i<2;i++){
      const p=(t*.067+i*.51)%1,x=x1+(x2-x1)*(i?p:1-p),v=y+i*19-Math.round(15*p);
      halo(x,v,i?'ff3066':'56baff',13,.17,0.5);
      ctx.fillStyle=i?'#ff8b89':'#94cbfc';ctx.fillRect(Math.floor(x),Math.floor(v),4,1)
    }
  }
}
const pickups={wall:'birdA',wash:'letter',bag:'coil',vial:'vial',seat:'ribbon',bloom:'sample',coat:'watch',craneB:'birdB',reel:'spool',craneC:'birdC',medkit:'fuse',drawers:'plate'};
const motes=Array.from({length:400},(_,i)=>[Math.random(),Math.random(),(i%8+3)/10]);
function rain(t,box,amount,first=0){
  const [x,y,w,h]=box;
  ctx.save();ctx.beginPath();ctx.rect(x*832,y*468,w*832,h*468);ctx.clip();
  ctx.fillStyle='#b8d2ff';
  for(let i=0;i<amount;i++){
    const [a,b,d]=motes[(first+i)%motes.length],yy=((b+t*d*1.1)%1),xx=(a-yy*.077+1)%1;
    ctx.globalAlpha=.07+d*.24;ctx.fillRect(Math.floor((x+w*xx)*832),Math.floor((y+h*yy)*468),1,Math.floor(10*d));
  }
  ctx.restore()
}
// Eyelid and lip coordinates in the 145px dialogue portraits. Len is smiling
// with his eyes shut already. The Engine and the clerk have no organic face.
const expression=[
  [[56,54,8],[87,49,9],[77,87,14],'8e4a39'],
  [[72,49,8],[103,54,8],[85,81,10],'af6a50'],
  [null,null,[77,64,16],'b26a4f'],
  [[61,44,7],[90,41,7],[75,74,11],'ab7060'],
  [[56,45,7],[88,37,8],[79,66,11],'894933'],
  [[69,50,7],[96,54,6],[76,85,11],'a16853'],
  [[60,52,7],[96,46,8],[82,81,11],'aa614a'],
  [[55,44,8],[90,42,8],[78,76,11],'ad7567'],
  null,
  [[65,45,7],[100,45,7],[85,76,13],'884132'],
  [[63,40,8],[95,44,7],[76,66,11],'7f3529'],
  [[66,56,7],[100,57,7],[84,90,10],'b97165'],
  [[60,54,7],[92,47,7],[79,71,10],'7b4236'],
  [[61,34,8],[94,32,8],[80,63,12],'b07051'],
  [[62,29,8],[98,29,8],[81,56,11],'955a48'],
  [[58,41,7],[89,32,7],[79,62,11],'a45a43'],
  [[63,44,8],[98,45,8],[81,73,9],'bd8269'],
  null
];
let speakerFrame=null;
function animateFace(time){
  const face=speakerFrame;
  if(!state.chat||!face||!face.canvas.isConnected||settings.reduced)return;
  const {canvas,i,start,base,duration}=face,dt=time-start;
  const frame=Math.floor(dt*9);
  if(face.frame===frame)return;
  face.frame=frame;
  const c=canvas.getContext('2d');
  c.drawImage(base,0,0);
  const pose=expression[i];
  if(!pose){
    c.globalCompositeOperation='lighter';
    c.fillStyle='rgba(255,58,27,'+(.11+.09*Math.sin(time*5))+')';
    if(i===8){
      c.beginPath();c.arc(73,55,23,0,2*Math.PI);c.lineWidth=4;c.strokeStyle=c.fillStyle;c.stroke()
    }else c.fillRect(96,36,8,4);
    c.globalCompositeOperation='source-over';return
  }
  if((frame+i*7+18)%39===0){
    for(const eye of pose.slice(0,2)){
      if(!eye)continue;
      const [x,y,w]=eye;
      c.fillStyle='#'+pose[3];c.fillRect(x-w-1,y-3,w*2+2,7);
      c.fillStyle='#351a22';c.fillRect(x-w+1,y+2,w*2-2,2);
      c.fillRect(x-w,y,3,2);c.fillRect(x+w-3,y,3,2)
    }
  }
  if(dt>=duration)return;
  const open=[0,2,4,0,2,0,3,1,0,0,4,1,2,0,0,0,2,4,1,0][(frame+i)%20];
  if(!open)return;
  const [x,y,w]=pose[2];
  c.fillStyle='#321423';c.fillRect(x-w+3,y,w*2-6,open);
  c.fillRect(x-w+5,y+open,w*2-10,1);
  if(open===4){c.fillStyle='#b87369';c.fillRect(x-4,y+3,8,1)}
}
function startPortrait(canvas,i,atlas){
  const w=atlas.naturalWidth/3;
  const base=document.createElement('canvas');base.width=base.height=145;
  base.getContext('2d').drawImage(atlas,(i%3)*w+2,Math.floor(i%9/3)*w+2,w-4,w-4,0,0,145,145);
  canvas.getContext('2d').drawImage(base,0,0);
  if(canvas.isConnected&&state.chat){
    const words=state.chat.lines[state.chat.index][1];
    speakerFrame={canvas,i,base,start:elapsed,duration:Math.min(5.1,words.length*.047)}
  }
}
function drawFrame(ms){
  requestAnimationFrame(drawFrame);
  if(ms-lastTick<1000/48)return;
  const dt=Math.min(.09,(ms-lastTick)/1000);lastTick=ms;
  const paused=!titleMode&&typeof modal!=='undefined'&&['pause','settings','help','slots','overwrite','load'].includes(modal);
  if(!settings.reduced&&!paused)elapsed+=dt;
  // Arrival can change the room. Finish it before sampling any scene data.
  if(!titleMode&&!paused){moveActor(dt);animateFace(elapsed)}
  const t=elapsed,room=titleMode?-1:state.room;
  if(!titleMode&&state.end){
    const place=({air:12,dark:7,pact:0,chorus:9})[state.end],finale=bitmap(place);
    if(!finale.naturalWidth)return;
    ctx.save();ctx.filter=state.end==='dark'?'grayscale(100%) brightness(54%)':'none';
    ctx.drawImage(finale,0,0,832,468);ctx.filter='none';
    ctx.globalCompositeOperation='lighter';
    if(state.end==='dark')halo(432,124,'5b8caf',185,.17);
    else halo(646,91,state.end==='air'?'ab66fa':'ff9856',305,.21+.035*Math.sin(t*.85));
    ctx.restore();if(place===9&&!settings.reduced)rain(t,[0,0,1,1],92);
    return
  }
  let bg=bitmap(titleMode?'rain':room);
  if(!bg.naturalWidth){ctx.fillStyle='#080916';ctx.fillRect(0,0,832,468);return}
  ctx.drawImage(bg,0,0,832,468);
  if(room<0){
    ctx.globalCompositeOperation='lighter';
    halo(555,132,'ff291e',180,.17+Math.sin(t*1.8)*.055);
    halo(676,120,'2fb3ff',10,.49+.22*Math.sin(t*2.9));
    halo(415,112,'ff3123',51,.15+.09*Math.sin(t*2));ctx.globalCompositeOperation='source-over';
    if(!settings.reduced)rain(t,[0,0,1,1],220);
    return
  }
  const outside=[1,3,9,10,15].includes(room);
  if(!settings.reduced){
    if(rains[room])rains[room].forEach((box,i)=>rain(t,box,Math.ceil(box[2]*box[3]*390),i*125));
    else if(outside)rain(t,[0,0,1,1],262)
  }
  ctx.globalCompositeOperation='lighter';
  for(const [i,[x,y,col,r]] of lightRig[room].entries()){
    if(room===22&&i===0&&!f('powered'))continue;
    const flicker= Math.sin((i+1)*1.61*t+room)*.064 + Math.sin(6.7*t+i)*.026;
    const flash=(i===0&&Math.sin(t*2.1)>.978&&Math.sin(39*t)>0);
    const level=(.24+flicker)*(flash?.3:1);
    halo(x*8.32,y*4.68,col,r,level);
    if(![12,17,22,23].includes(room))halo(x*8.32,409,col,r*.61,level*.36,.22);
    if(outside||room===6||room===11){
      if(x*8.32<stages[room][1][0][0]-30||x*8.32>stages[room][1].at(-1)[0]+30)continue;
      for(let j=0;j<21;j++){
        const w=Math.sin(j*827+t*2)*17+23;
        ctx.fillStyle='#'+col;ctx.globalAlpha=.055+.052*Math.sin(j+t*3);
        ctx.fillRect(Math.round(x*8.32+Math.sin(j*94+t)*26-w/2),Math.floor(400+j*3.1),w,1);
      }ctx.globalAlpha=1;
    }
  }
  if(!settings.reduced){
    detailsInMotion(room,t);
    for(let i=0;i<48;i++){
      const [x,y,d]=motes[i];
      ctx.globalAlpha=.18+.17*Math.sin(t*2+i);
      ctx.fillStyle=room===7?'#ff7b32':'#ffeebd';
      ctx.fillRect(Math.floor(x*832+6*Math.sin(t+i)),Math.floor(((y+1-t*d*.029%1)%1)*406),d>1?2:1,1);
    }
    ctx.globalAlpha=1;
    if(room===1||room===10||room===22||room===3||room===0){
      const storm=t%19;
      if(storm>15&&storm<15.39)halo(436,58,'88baff',470,Math.sin((storm-15)*8)*.25);
    }
  }
  devices(room,t);practicals(room,t);
  for(const [id,,x,y] of areas[room]){
    if(pickups[id]&&!f(pickups[id])){
      const p=.25+.18*Math.sin(t*3.4+x);halo(x*8.32,y*4.68,'63eedb',23,p);
      ctx.fillStyle='#b8fff6';ctx.fillRect(Math.round(x*8.32),Math.round(y*4.68),2,2)
    }
    if(!state.chat&&(hover===id||tracking===id||isLead(id)||showScan)){
      const hot=hover===id||tracking===id;
      const person=speakers[room]&&Math.abs(speakers[room][1]-x*8.32)<39||id==='voss';
      halo(x*8.32,y*4.68+(person?33:0),hot?'73eeff':'ffab42',person?31:hot?65:41,
        (person?.14:hot?.41:.21)+.065*Math.sin(4*t))
    }
  }
  ctx.globalCompositeOperation='source-over';actor(t,room);
  if(!settings.reduced&&ripples.length)footWater(t);
  drawForeground(room,bg);deskLights(room,t);
  if(!settings.reduced&&outside)rain(t,[0,0,1,1],56,300)
}
