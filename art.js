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
const rains={0:[.29,.04,.47,.44],4:[.345,.19,.37,.31],8:[.43,.13,.21,.34],12:[.34,.16,.38,.4],18:[.39,.18,.4,.43],22:[.31,.1,.61,.3]};
const bases=[85,86,86,87,83,84,86,88,84,85,87,86,86,84,84,85,89,87,89,87,86,87,85,85];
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
let px=280,goal=280,dir=1,walk=0,arrive=null,hover='',lastTick=0,elapsed=0;
function resetActor(){
  px=goal=[215,385,490,505,409,393,263,280,269,391,489,321,462,293,302,505,422,419,314,265,321,453,540,545][state.room];
  dir=px>415?-1:1;walk=0;arrive=null;hover=''
}
function approach(x,doNext=null){
  goal=Math.max(59,Math.min(769,x));dir=goal>px?1:-1;arrive=doNext;
  if(settings.instant||settings.reduced){px=goal;walk=0;const cb=arrive;arrive=null;cb?.()}
}
function stopWalk(){goal=px;arrive=null;walk=0}
const heights=[280,254,253,216,240,217,244,172,225,204,316,208,269,199,215,228,267,302,238,272,236,206,242,276];
function actor(t,room){
  const sheet=bitmap('vale');
  if(!sheet.naturalWidth)return;
  const x=Math.round(px),y=Math.round(bases[room]*4.68),h=heights[room];
  const phase=walk?Math.floor(walk/(h*.21))%4:0;
  const frame=walk?[1,2,3,4][phase]:(showScan||selected||state.chat?5:0);
  const sx=frame%3*256,sy=Math.floor(frame/3)*256;
  const bob=walk?(phase%2?-2:1):Math.round(Math.sin(t*1.82)*.95);
  const w=Math.round(h*1.045),ox=-Math.floor(w/2);
  let nearest=0,color='ff9766',strength=0;
  for(const [a,b,col,r] of lightRig[room]){
    const v=r/(100+Math.abs(a*8.32-x)+Math.abs(b*4.68-y+h*.55)*.32);
    if(v>strength){strength=v;nearest=a*8.32;color=col}
  }
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#070311ab';ctx.beginPath();ctx.ellipse(0,0,w*.24,6,0,0,7);ctx.fill();
  const sprite=()=>ctx.drawImage(sheet,sx,sy,256,249,ox,-h+bob,w,h-bob);
  ctx.save();ctx.transform(dir,0,(nearest-x)*.002,-.25,0,0);
  ctx.globalAlpha=.42;sprite();ctx.restore();
  ctx.scale(dir,1);sprite();
  ctx.globalCompositeOperation='lighter';
  halo(5,-h*.923+bob,'ffa62c',11,.62+.19*Math.sin(t*3));
  halo(-h*.12,-h*.57,color,h*.38,.10*Math.min(1,strength));
  if(frame===5)halo(h*.16,-h*.76,'1fe9ff',h*.23,.49+.10*Math.sin(t*4));
  ctx.restore()
}
// Heat rises over the counter. Distant lamps move behind the window frames.
function detailsInMotion(room,t){
  if(room===1||room===11||room===14){
    const [x,y]=room===1?[170,234]:room===11?[402,302]:[86,289];
    for(let i=0;i<15;i++){
      const p=(t*.33+i*.129)%1;
      halo(x+Math.sin(i*37+p*4)*17,y-p*69,'ede1cf',14+p*22,.055*(1-p),1.5)
    }
  }
  if([0,4,8,12,17,18].includes(room)){
    const [x1,x2,y]=({0:[254,517,118],4:[294,590,158],8:[393,529,152],12:[302,572,177],17:[339,482,131],18:[419,633,172]})[room];
    for(let i=0;i<2;i++){
      const p=(t*.067+i*.51)%1,x=x1+(x2-x1)*(i?p:1-p),v=y+i*19-Math.round(15*p);
      halo(x,v,i?'ff3066':'56baff',13,.17,0.5);
      ctx.fillStyle=i?'#ff8b89':'#94cbfc';ctx.fillRect(Math.floor(x),Math.floor(v),4,1)
    }
  }
}
const pickups={wall:'birdA',wash:'letter',bag:'coil',vial:'vial',seat:'ribbon',bloom:'sample',coat:'watch',craneB:'birdB',reel:'spool',craneC:'birdC',medkit:'fuse',drawers:'plate'};
const motes=Array.from({length:400},(_,i)=>[Math.random(),Math.random(),(i%8+3)/10]);
function rain(t,box,amount){
  const [x,y,w,h]=box;
  ctx.save();ctx.beginPath();ctx.rect(x*832,y*468,w*832,h*468);ctx.clip();
  ctx.fillStyle='#b8d2ff';
  for(let i=0;i<amount;i++){
    const [a,b,d]=motes[i],yy=((b+t*d*1.1)%1),xx=(a-yy*.077+1)%1;
    ctx.globalAlpha=.07+d*.24;ctx.fillRect(Math.floor((x+w*xx)*832),Math.floor((y+h*yy)*468),1,Math.floor(10*d));
  }
  ctx.restore()
}
function drawFrame(ms){
  requestAnimationFrame(drawFrame);
  if(ms-lastTick<1000/48)return;
  const dt=Math.min(.09,(ms-lastTick)/1000);lastTick=ms;
  if(!settings.reduced)elapsed+=dt;
  const t=elapsed,room=titleMode?-1:state.room;
  let bg=bitmap(titleMode?'rain':room);
  if(!bg.naturalWidth)return;
  ctx.drawImage(bg,0,0,832,468);
  if(room<0){
    ctx.globalCompositeOperation='lighter';
    halo(555,132,'ff291e',180,.17+Math.sin(t*1.8)*.055);
    halo(676,120,'2fb3ff',10,.49+.22*Math.sin(t*2.9));
    halo(415,112,'ff3123',51,.15+.09*Math.sin(t*2));ctx.globalCompositeOperation='source-over';
    if(!settings.reduced)rain(t,[0,0,1,1],220);
    return
  }
  if(Math.abs(goal-px)>1){
    const d=Math.min(Math.abs(goal-px),dt*331);
    px+=Math.sign(goal-px)*d;
    if(Math.floor((walk+d)/46)!==Math.floor(walk/46))sound.play('step');
    walk+=d;
  }else{
    walk=0;
    if(arrive){const cb=arrive;arrive=null;cb()}
  }
  const outside=[1,3,9,10,15].includes(room);
  if(!settings.reduced&&(outside||rains[room]))rain(t,rains[room]||[0,0,1,1],outside?300:110);
  ctx.globalCompositeOperation='lighter';
  for(const [i,[x,y,col,r]] of lightRig[room].entries()){
    const flicker= Math.sin((i+1)*1.61*t+room)*.064 + Math.sin(6.7*t+i)*.026;
    const flash=(i===0&&Math.sin(t*2.1)>.978&&Math.sin(39*t)>0);
    const level=(.24+flicker)*(flash?.3:1);
    halo(x*8.32,y*4.68,col,r,level);
    halo(x*8.32,390,col,r*.61,level*.48,.29);
    if(outside||room===6||room===11){
      for(let j=0;j<21;j++){
        const w=Math.sin(j*827+t*2)*17+23;
        ctx.fillStyle='#'+col;ctx.globalAlpha=.055+.052*Math.sin(j+t*3);
        ctx.fillRect(Math.round(x*8.32+Math.sin(j*94+t)*26-w/2),Math.floor(345+j*4.4),w,1);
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
  for(const [id,,x,y] of areas[room]){
    if(pickups[id]&&!f(pickups[id])){
      const p=.25+.18*Math.sin(t*3.4+x);halo(x*8.32,y*4.68,'63eedb',23,p);
      ctx.fillStyle='#b8fff6';ctx.fillRect(Math.round(x*8.32),Math.round(y*4.68),2,2)
    }
    if(hover===id||isLead(id)||showScan){
      const hot=hover===id;
      halo(x*8.32,y*4.68,hot?'73eeff':'ffab42',hot?65:41,(hot?.41:.21)+.085*Math.sin(4*t))
    }
  }
  ctx.globalCompositeOperation='source-over';actor(t,room)
}
