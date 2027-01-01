'use strict';
// A part is [sheet x, sheet y, stage x, stage y, width, height] in 832×466.
// Actors have a body, a head and an independently pivoted arm or hand.
const parts={
  0:[[628,428,532,227,51,39]],
  1:[[888,428,60,181,68,107],[767,428,95,160,34,43],[804,428,60,224,81,31]],
  2:[[118,2,681,158,64,63],[2,2,683,117,49,53],[54,2,687,180,61,45]],
  3:[[682,428,222,299,82,40]],
  4:[[277,2,56,130,97,178],[185,2,97,103,37,44],[225,2,67,144,49,64]],
  6:[[462,2,596,252,82,134],[377,2,638,243,30,45],[410,2,638,292,49,22]],
  10:[[682,2,100,144,129,267],[547,2,117,108,68,57],[618,2,95,204,61,45]],
  12:[[149,272,111,237,123,153],[814,2,156,182,105,92],[2,272,177,331,144,53]],
  15:[[367,272,77,189,57,70],[275,272,75,159,55,47],[333,272,123,251,31,8]],
  16:[[602,272,485,185,122,89],[427,272,531,138,73,79],[503,272,484,243,96,22]],
  17:[[2,428,564,218,139,247],[727,272,605,187,95,81],[825,272,658,262,65,62]],
  19:[[217,428,82,143,103,247],[144,428,120,123,39,45],[186,428,154,233,28,27]],
  23:[[430,428,382,163,195,248],[323,428,475,148,61,64],[387,428,441,282,40,34]]
};
// Neck, working joint, point of support, and resting sway in radians.
const bones={
  1:[104,190,75,242,96,272,.023],   // Len
  2:[707,163,735,207,714,225,.025], // Ada
  4:[120,141,111,153,119,304,.014], // Inez
  6:[648,267,648,302,617,331,.035], // Oren
  10:[151,154,109,218,170,403,.009],
  12:[201,254,207,350,181,383,.021],
  15:[111,200,132,256,108,259,.027],
  16:[556,200,497,255,536,272,.026],
  17:[636,240,672,312,610,389,.012],
  19:[137,155,158,246,132,383,.009],
  23:[487,193,455,291,460,306,.015]
};
function pivot(c,x,y,angle){c.translate(x,y);c.rotate(angle);c.translate(-x,-y)}
function part(c,n,i){
  const [u,v,x,y,w,h]=parts[n][i];
  c.drawImage(bitmap('layers'),u,v,w,h,x,y,w,h)
}
function stroke(c,x,y,u,v,col,size=1){
  c.strokeStyle=col;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function oval(c,x,y,w,h,col){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
}
let engaged=0,emphasis=0,animationTick=0,taken=null,lockerAt=-10;
function resetLayers(){livingCity.reset();emphasis=engaged=0;animationTick=enteredAt=elapsed;taken=null;raisedAt=doorsAt=printAt=lockerAt=-10}
function poseFor(n,t){
  const [,x]=speakers[n],who=state.chat?.lines[state.chat.index]?.[0];
  const talking=speakers[n][0]===who&&mouthAt(t,who)>0;
  // Ease between the work cycle and the conversation, including interruptions.
  const attentive=state.chat?.lines.some(([id])=>id===speakers[n][0])||
    (!state.chat&&Math.abs(x-px)<156&&tracking);
  const dt=Math.max(0,Math.min(.1,t-animationTick));animationTick=t;
  engaged+=(Number(!!attentive)-engaged)*(1-Math.exp(-dt*5));
  const idle=1-engaged,beat=Math.sin(t*2.7+n),slow=Math.sin(t*1.52+n);
  emphasis+=(Number(talking)-emphasis)*(1-Math.exp(-dt*7));
  const nod=emphasis*.042*Math.sin(t*5.2);
  let head=.047*slow+nod,sway=beat*.36+slow*.62,arm=beat*.06,reach=0,lift=0;
  switch(n){
    case 1: // Stir the stock, then raise the chopsticks.
      head+=idle*(.126+.05*beat)-.135*engaged;
      arm=idle*(.054*Math.sin(t*3.9)-.055)-engaged*.165;
      reach=idle*3*Math.cos(t*3.9);break;
    case 2:
      head+=.13*engaged-.095*idle;arm=.14*Math.sin(t*2.1)*idle;
      lift=-Math.max(0,Math.sin(t*7)) * 2;break;
    case 4:
      arm=.19*Math.sin(t*2.3)+.12*Math.sin(t*1.1)+.23*engaged;
      head-=.07*beat+.074*idle;sway=Math.sin(t*2.3)*.65;break;
    case 6:
      head+=.1*beat-.265*engaged;arm=-idle*Math.max(0,Math.sin(t*8))*.138-.07*engaged;break;
    case 10:
      head+=.08*Math.sin(t*.78)+.13*engaged;arm-=.125*engaged;break;
    case 12:
      head+=idle*.097*Math.sin(t*5.1)-.23*engaged;
      sway=.86*Math.sin(t*2.55);arm=-idle*.058*(1+Math.sin(t*5.1))-.034*engaged;
      reach=5*Math.sin(t*1.28);break;
    case 15:
      head+=.18*Math.max(0,Math.sin(t*1.2))*idle-.121*engaged;
      lift=-2*idle*Math.max(0,Math.sin(t*5));break;
    case 16:{
      const weld=t%3.8,rest=Math.sin(Math.PI*Math.max(0,weld-.78)/3.02);
      arm=-.13*rest-.14*engaged;head-=.36*engaged+.065*rest;sway*=.6;break
    }
    case 17:
      head-=.135*engaged;arm=.076*Math.sin(t*4.4)*idle-.138*engaged;
      reach=2*Math.sin(t*4.4);break;
    case 19:
      head+=.143*Math.max(0,Math.sin(t*1.19));arm=-.21*engaged;
      lift=-2*(1+slow);break;
    case 23:
      head-=.32*engaged+.075*Math.cos(t*1.21);
      arm=-.17*Math.sin(t*2.2);reach=4*beat;lift=-2*(1+slow);break
  }
  return {head,arm,sway,reach,lift,who}
}
function company(c,n,t,still=false){
  if(!parts[n]||!bitmap('layers').naturalWidth)return;
  c.save();
  if(n===0){
    const calling=!still&&state.chat&&attention==='phone';
    for(let i=0;i<60;i++){
      const a=i/60*Math.PI;
      const x=570+10*Math.cos(a),y=254+51*Math.sin(a);
      oval(c,x,y,2,2,'#170f11');if(i%2)oval(c,x+1,y,1,.6,'#946744')
    }
    part(c,0,0);
    if(calling)oval(c,555,249,2,1.5,'#b1ffed')
  }else if(n===3){
    oval(c,262,337,47,3,'#20122db8');part(c,3,0);
    if(f('coil')){
      oval(c,267,311,21,5,'#1c1120');
      stroke(c,247,311,285,308,'#c68b52',2)
    }
  }else{
    // The welding tip is fixed on the workpiece. Scale the entire rig,
    // including the face overlays, about that contact in source pixels.
    if(n===16){
      c.translate(584,259);c.scale(.64,.64);c.translate(-584,-259);
      // The short apron cutout ends just above the bench after scaling.
      c.fillStyle='#252535';c.fillRect(512,248,52,36)
    }
    const [nx,ny,ax,ay,bx,by,amount]=bones[n];
    const pose=still?{head:0,arm:0,sway:0,reach:0,lift:0}:poseFor(n,t);
    if(n===2||n===15){c.beginPath();c.rect(0,0,832,n===2?225:259);c.clip()}
    if(n===1){
      // The pot, rim and stacks of bowls must remain in front of the apron.
      c.beginPath();c.moveTo(48,151);c.lineTo(157,151);c.lineTo(157,282);
      c.lineTo(122,285);c.lineTo(103,288);c.lineTo(72,282);c.lineTo(48,278);c.clip()
    }
    if(n===10||n===19)oval(c,bx,by+4,64,6,'#09081585');
    pivot(c,bx,by,amount*pose.sway);
    // Cloth behind a working arm is shaded independently of its cuff.
    if(n===12)oval(c,205,344,32,31,'#643615');
    if(n===17)oval(c,663,318,12,16,'#581f3c');
    part(c,n,0);
    if(n===1){
      for(const [x,y,a,b] of [[85,230,92,279],[115,233,121,281],[90,255,109,254],[92,265,110,263]]){
        stroke(c,x,y,a,b,'#9b664a',1.4);stroke(c,x+1,y+1,a+1,b+1,'#e0ad7b')
      }
      stroke(c,99,263,96,274,'#bc805d',2);
      stroke(c,110,262,113,270,'#b67c5d',1.5)
    }
    c.save();pivot(c,nx,ny,pose.head);part(c,n,1);
    if(!still)onSet(n,t,pose.who);c.restore();
    c.save();c.translate(Math.round(pose.reach),Math.round(pose.lift));pivot(c,ax,ay,pose.arm);
    if(n===1){
      for(const x of [126,133]){
        stroke(c,x,218,x+21,258,'#472316',3);
        stroke(c,x,218,x+21,258,'#ffcb71',1.4)
      }
    }
    if(n===17)stroke(c,697,261,740,282,'#deb67c',1.5);
    part(c,n,2);c.restore()
  }
  c.restore()
}
// Composite a still directly from the same layers for the map and exhibits.
// Never write into the cached weather buffer used by the running scene.
let photoLayer;
function stillScene(n,bg){
  if(!parts[n]&&![20,21].includes(n))return bg;
  if(!photoLayer){
    photoLayer=document.createElement('canvas');photoLayer.width=832;photoLayer.height=466
  }
  const c=photoLayer.getContext('2d');c.imageSmoothingEnabled=false;
  c.drawImage(bg,0,0,832,466);machinery(c,n,0,true);company(c,n,0,true);
  if(n===1)counter(c,bg);
  return photoLayer
}
function stageLayers(n,t,bg){
  ctx.save();ctx.scale(1,468/466);
  if(!settings.reduced)livingCity.draw(n,t,bg);
  machinery(ctx,n,t,settings.reduced);
  if(!settings.reduced)streetLife(n,t,bg);
  company(ctx,n,t,settings.reduced);
  if(n===1){
    counter(ctx,bg);
    if(!settings.reduced)stockpot(t)
  }
  ctx.restore()
}
function counter(c,bg){
  // The counter hides the apron. The stock and front lip occlude the tips.
  c.drawImage(bg,101,267,33,23,101,267,33,23);
  c.drawImage(bg,131,249,68,31,131,249,68,31);
  oval(c,164,246,30,6,'#573023');oval(c,164,246,29,4,'#ffcf74');
  oval(c,164,246,27,3,'#ad491f')
}


// Separate physical evidence. The flags describe removal from the world,
// so handing an item over never respawns it in its original location.
const loose={
  wall:['birdA',110,137,.96],wash:['letter',116,287,1.1],
  bag:['coil',270,313,.95],vial:['vial',390,254,1.1],
  seat:['ribbon',187,331,1.34],bloom:['sample',117,211,1],
  coat:['watch',783,180,1.02],craneB:['birdB',119,355,1.28],
  reel:['spool',740,209,1.06],craneC:['birdC',348,69,1.3],
  medkit:['fuse',757,267,1],drawers:['plate',133,232,1.24]
};
function liftObject(key){
  if(key==='access')raisedAt=elapsed;
  if(key==='ride')doorsAt=elapsed;
  if(key==='printed')printAt=elapsed;
  if(key==='dispatch')livingCity.launch(elapsed);
  if(settings.reduced)return;
  if(key==='locker')lockerAt=elapsed;
  for(const [id] of areas[state.room]){
    const ref=loose[id];
    if(ref?.[0]===key){taken={start:elapsed,ref};return}
  }
}
function takeAnimation(t){
  if(!taken)return;
  const p=(t-taken.start)/.69;
  if(p>=1||settings.reduced){taken=null;return}
  const [key,x,y,size]=taken.ref;
  const q=p*p*(3-2*p),h=heights[state.room],dy=floorAt(state.room,px)-h*.44;
  ctx.save();ctx.globalAlpha=Math.min(1,(1-p)*4);
  prop(key,x+(px+dir*h*.09-x)*q,y+(dy-y)*q-Math.sin(p*Math.PI)*56,size*(1.2-.48*q));
  ctx.restore()
}
// Uncollected evidence never receives a time signal. Only the pickup path
// above can move it. The school mobile is part of the room itself.
function prop(key,x,y,size){
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(size,size);
  const gold='#eca349',cream='#ffebba',shade='#93472a',dark='#190f22',steel='#6686a4',aqua='#8dffef';
  const dot=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
  const plane=(col,...p)=>{
    ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
    ctx.fillStyle=col;ctx.fill()
  };
  if(key.startsWith('bird')){
    const [a,b,fold]=key==='birdC'?['#69ddee','#327fb9',cream]:key==='birdB'?['#e88788','#983552','#efb3a5']:['#caa27f','#835338','#e1b992'];
    plane(dark,-12,-4,-7,-5,-5,-3,-9,-11,0,-3,11,-9,7,0,13,-2,4,6,-5,6,-8,-3);
    plane(b,-5,1,-9,-10,2,-1,3,4);
    plane(a,-4,1,-9,-9,0,-1);
    plane(fold,-2,2,10,-8,6,0,1,4);
    plane(b,-3,5,11,-1,4,5);plane(a,-7,-4,-4,0,6,1,-3,5,-6,3,-8,-3,-11,-4);
    plane(fold,-8,-4,-2,3,-6,2)
  }else if(key==='sample'){
    for(const [x,y] of [[-6,-4],[-3,-7],[0,-3],[3,-5],[6,-8]])dot(x,y,1,2,aqua)
  }else if(key==='letter'||key==='plate'){
    ctx.rotate(key==='letter'?-.26:-.055);
    dot(-11,-7,22,15,dark);dot(-10,-6,20,13,key==='letter'?cream:steel);
    dot(-10,-6,19,1,'#fffada');
    if(key==='letter'){
      for(let i=0;i<9;i++){dot(-10+i,-5+Math.floor(i*.7),2,1,shade);dot(8-i,-5+Math.floor(i*.7),2,1,shade)}
      dot(-2,-1,4,4,'#c42d36')
    }else{
      dot(-8,-4,16,9,dark);dot(-6,-3,4,6,'#49c9cf');
      for(let j=0;j<3;j++)dot(0,j*2-3,6-j,1,'#c9eeeb')
    }
  }else if(key==='vial'||key==='fuse'){
    if(key==='fuse')ctx.rotate(1.3);
    dot(-5,-10,10,20,dark);dot(-4,-9,8,18,steel);dot(-3,-8,6,15,'#174457');
    dot(-3,1,6,7,key==='fuse'?'#ff4924':'#3ddacd');dot(-3,-6,2,13,'#c2fff9');
    dot(-4,-11,8,4,gold);dot(-3,-11,6,1,cream);dot(-4,8,8,1,aqua);
    if(key==='fuse'){dot(-4,6,8,4,gold);dot(-3,6,6,1,cream)}
  }else if(key==='watch'){
    dot(-3,-19,5,18,shade);dot(-2,-19,1,12,gold);dot(-3,-11,6,3,cream);
    for(const [r,col] of [[10,dark],[9,gold],[7,cream],[6,'#273248']])oval(ctx,0,0,r,r,col);
    dot(0,-5,1,6,cream);dot(0,0,4,1,cream);dot(-7,-6,4,1,'white')
  }else if(key==='ribbon'){
    ctx.rotate(.09);dot(-12,-7,24,15,dark);dot(-11,-6,22,12,'#bc405a');
    dot(-10,-5,20,8,'#ffe8c7');dot(-9,-2,18,5,shade);
    for(const x of [-6,6]){oval(ctx,x,0,3,3,dark);dot(x-1,-1,2,2,cream)}
    dot(-5,5,10,1,cream)
  }else{
    const reel=key==='spool';
    for(const [r,col] of [[11,dark],[10,reel?steel:shade],[9,reel?'#dbc6a9':gold],[7,dark],[5,reel?'#80667a':gold],[3,dark]])oval(ctx,0,0,r,r,col);
    for(let i=0;i<(reel?3:12);i++){
      ctx.rotate(Math.PI/(reel?1.5:6));dot(-1,4,2,6,reel?cream:shade);dot(1,6,1,3,reel?steel:cream)
    }
  }
  ctx.restore()
}
function looseObjects(n){
  ctx.save();ctx.globalCompositeOperation='source-over';ctx.scale(1,468/466);
  // Two fading sets of wet soles, one leaving and one returning.
  if(n===18){
    for(const [x,y,d,opacity] of [[375,375,-1,.58],[392,393,-1,.47],[366,411,-1,.33],[422,378,1,.62],[438,396,1,.48],[421,413,1,.36]]){
      ctx.save();ctx.translate(x,y);ctx.scale(d,d);ctx.globalAlpha=opacity;
      ctx.fillStyle='#061226';ctx.fillRect(-5,-6,10,6);ctx.fillRect(-4,2,8,4);
      ctx.fillRect(-3,-7,6,1);ctx.fillStyle='#aef6fe';ctx.fillRect(-4,-7,6,1);
      ctx.fillRect(-3,1,6,1);ctx.fillRect(4,-3,1,2);ctx.restore()
    }
  }
  for(const [id] of areas[n]){
    const ref=loose[id];if(!ref||f(ref[0])||id==='drawers'&&!f('archivist'))continue;
    const [key,x,y,scale]=ref;
    if(id==='craneC')continue;
    if(!['wall','coat','bloom'].includes(id))oval(ctx,x,y+7,12*scale,3,'#140c1cb5');
    prop(key,x,y,scale)
  }
  ctx.restore()
}
function stockpot(t){
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<6;i++){
    const cycle=t*.63+i*.23;
    const x=164+Math.sin(i*84+cycle)*20;
    oval(ctx,x,246+Math.cos(i*34+t*3)*1.5,1.4+Math.sin(cycle*6),.95,'#ffb74c')
  }
  for(let k=0;k<4;k++){
    const p=(t*.55+k/4)%1,x=155+k*5+5*Math.sin(t*1.6+k);
    halo(x+7*Math.sin(p*8),242-p*61,'ffdab9',13+p*19,.34*(1-p),1.25);
    for(let i=0;i<16;i++){
      const z=(t*.61+i/16+k*.18)%1;
      const column=x+Math.sin(z*9+t+k)*(4+z*8)+z*8;
      ctx.globalAlpha=(1-z)*.25;
      ctx.fillStyle='#ffd7ad';ctx.fillRect(Math.round(column),Math.round(243-z*66),2+Math.floor(z*8),4)
    }
  }
  ctx.restore()
}
// Three independent umbrella silhouettes move in perspective. Feet and
// reflections share a phase. The edge fade only happens inside the arcades.
function crowd(t){
  const routes=[[13,2,1,238,'#884e96','#e392e9'],[17,10,-1,259,'#195b76','#6ce8ed'],[11,7,1,230,'#b83c64','#ffb18e']];
  for(const [duration,delay,direction,y,color,edge] of routes){
    const p=((t+delay)%duration)/duration,depth=(y-211)/42;
    // Keep the far walkers in the lane between the arcade and the shop awning.
    const x=477+(p-.5)*(72+depth*47)*direction;
    const step=p*9/depth,phase=Math.sin(step*Math.PI);
    const alpha=Math.min(1,p*9,(1-p)*9);
    ctx.save();ctx.translate(Math.round(x),y);ctx.scale(direction*depth,depth);
    for(const reflection of [false,true]){
      ctx.save();
      if(reflection)ctx.scale(1,-.53);ctx.globalAlpha=alpha*(reflection?.22:.93);
      for(const d of [1,-1]){
        const shoe=Math.round(d*phase*6),heel=Math.max(0,d*Math.cos(step*Math.PI)*4);
        stroke(ctx,0,-20,shoe,-heel,'#111531',4);stroke(ctx,shoe,-heel,shoe+3,-heel,'#16152b',2)
      }
      ctx.translate(0,Math.round(-1.3*Math.abs(phase)));
      ctx.fillStyle='#10152d';ctx.fillRect(-5,-33,10,20);ctx.fillRect(-3,-40,7,8);
      ctx.fillStyle=color;ctx.fillRect(-6,-31,3,17);ctx.fillRect(-6,-19,12,4);
      stroke(ctx,4,-43,6,-23,edge,1);
      stroke(ctx,0,-30,6,-24,'#1c203f',3);
      if(showWeather()){
        for(let i=-16;i<=16;i++){
          const h=3+Math.round(Math.sqrt(256-i*i)*.45);
          ctx.fillStyle=i<-9?'#25204a':color;ctx.fillRect(i,-35-h,1,h);
          ctx.fillStyle=edge;ctx.fillRect(i,-35-h,1,1)
        }
        ctx.fillRect(-1,-47,2,2)
      }
      ctx.restore()
    }
    ctx.restore()
  }
}


// Spin only the internal disc in its own local plane. Axles, housings and
// rims remain still. The narrow ring excludes the antialiased edge.
function rotor(bg,x,y,rx,ry,angle){
  ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
  ctx.beginPath();ctx.arc(0,0,1,0,2*Math.PI);ctx.clip();ctx.rotate(angle);
  ctx.drawImage(bg,x-rx-1,y-ry-1,2*rx+2,2*ry+2,-1-1/rx,-1-1/ry,2+2/rx,2+2/ry);
  ctx.restore()
}
const flightLanes={
  0:[361,516,95,118],8:[363,532,152,164],
  14:[168,487,185,155],
  17:[382,536,132,110],18:[489,650,123,136],20:[137,278,186,165]
};
function airTraffic(n,t){
  const [left,right,y0,y1]=flightLanes[n];
  ctx.save();ctx.beginPath();ctx.rect(left,0,right-left,466);ctx.clip();
  if(weather.fields[n])weather.clip(ctx,weather.fields[n],false);
  for(let i=0;i<2;i++){
    const u=(t/(7.3+4*i)+.43*i+n*.064)%1,v=i?1-u:u;
    const x=Math.round(left-18+(right-left+36)*v),y=Math.round(y0+(y1-y0)*v+i*24+2*Math.sin(t*2+i));
    const col=i?'fa5781':'73dcff';
    ctx.save();ctx.translate(x,y);ctx.scale(i?-1:1,1);
    ctx.fillStyle='#11132b';ctx.fillRect(-10,-2,18,4);ctx.fillRect(-6,-4,9,3);
    ctx.fillStyle='#3c4464';ctx.fillRect(-4,-4,7,1);
    ctx.fillStyle='#67b3da';ctx.fillRect(1,-3,4,1);
    ctx.fillStyle='#ff6761';ctx.fillRect(-10,0,3,1);
    ctx.globalCompositeOperation='lighter';ctx.fillStyle='#'+col;ctx.fillRect(6,-1,3,1);
    halo(8,-1,col,15,.53,.42);halo(-10,0,'fa2145',10,.41,.42);ctx.restore()
  }
  ctx.restore()
}
function flicker(x,y,scale,t){
  const pulse=Math.sin(t*7+x),h=(6+Math.sin(t*13+x)*2+1.6*pulse)*scale;
  ctx.save();ctx.globalCompositeOperation='lighter';
  halo(x,y-2,'ff541b',14*scale,.24+.06*pulse);
  for(let i=0;i<h;i++){
    ctx.fillStyle=i<h*.5?'#ffcd57':'#ef541d';
    ctx.fillRect(x+Math.round(i/h*pulse*scale*2)-Math.floor((h-i)*.14),y-i,1+2*Math.floor((h-i)*.14),1)
  }
  ctx.restore()
}
// Traffic behind the repair-shop window. Both near vehicles point left in
// local coordinates. Their lights, engine wakes and fuselages bank together.
const paxHull=new Map();
function hovercraft(taxi){
  if(paxHull.has(taxi))return paxHull.get(taxi);
  const el=document.createElement('canvas');el.width=64;el.height=22;
  const g=el.getContext('2d');
  const paint=(color,...rects)=>{
    g.fillStyle='#'+color;
    for(const r of rects)g.fillRect(...r)
  };
  const dark='100f21',steel='374467',light=taxi?'ffcc78':'92e9ff';
  // Stepped silhouette, shaded belly, recessed lift fans.
  paint(dark,[0,11,63,4],[4,9,56,8],[10,8,48,10],[13,16,13,4],[44,16,13,4]);
  paint('1b1d37',[5,12,54,4],[12,16,45,1],[14,17,11,2],[45,17,11,2]);
  paint(steel,[7,15,12,1],[28,15,13,1],[14,18,8,1],[46,18,8,1]);
  if(taxi){
    paint(dark,[11,7,48,3],[16,5,39,4],[20,3,33,3],[27,0,9,3]);
    paint('a14b32',[5,10,53,4],[13,8,46,3],[20,4,34,6],[24,3,27,1]);
    paint('ed9233',[9,9,45,3],[21,4,30,1],[52,6,3,4],[15,11,6,3]);
    paint('fff5be',[28,1,7,2],[14,8,5,1],[24,3,21,1]);
    paint('14192c',[15,8,37,1],[18,6,34,3],[21,5,30,2]);
    paint('387589',[20,6,7,2],[18,7,8,1],[30,6,8,2],[41,6,7,2]);
    paint('7adada',[21,6,5,1],[19,7,3,1],[31,6,4,1]);
    for(let i=0;i<10;i++)paint('2c1f2c',[22+2*i,10+i%2,2,1])
  }else{
    paint(dark,[14,7,37,2],[19,5,26,3],[23,3,16,2],[52,4,6,6],[56,2,3,5]);
    paint('293759',[7,10,51,3],[13,8,36,3],[17,7,30,3],[20,5,24,3],[24,4,15,1],[53,6,4,4]);
    paint('64699b',[9,9,28,1],[18,7,6,1],[22,5,14,1],[41,8,11,1],[55,5,2,1]);
    paint('102243',[22,6,19,3],[19,8,8,1],[25,4,12,2]);
    paint('2d86ac',[21,7,8,1],[23,6,8,1],[26,5,5,1],[34,6,5,1],[35,7,5,1]);
    paint('84cde5',[24,6,4,1],[26,5,8,1],[11,9,6,1],[36,9,7,1]);
    paint('a44987',[1,11,16,1],[4,10,6,1],[8,13,15,1],[15,8,6,1])
  }
  paint(dark,[42,11,21,5],[48,9,12,2],[10,13,9,3],[25,13,3,3]);
  paint(steel,[43,12,15,2],[48,10,11,2],[12,13,7,2],[28,12,11,1]);
  paint('cc314d',[53,9,6,1],[56,10,5,2],[24,14,2,1]);
  paint('ff9d87',[57,10,3,1]);
  paint(light,[0,12,6,2],[7,12,2,1],[59,13,4,2],[47,16,8,1],[13,17,7,1]);
  paint('f0ffff',[1,12,4,1],[61,13,2,1]);
  paxHull.set(taxi,el);return el
}
function paxTraffic(c,t){
  c.save();
  weather.clip(c,weather.fields[16],false);
  // A pair of distant commuter lanes. Reuse the Radio Free Nine silhouettes.
  for(const [key,period,start,y,dir] of [['farCar',9.7,.08,75,1],['skiff',13.9,.61,154,-1]]){
    const u=(t/period+start)%1;
    const [sx,sy,,,w,h]=equipment[key];
    const x=dir>0?186+375*u:542-375*u;
    const altitude=y+(dir>0?.033:-.16)*(x-365);
    c.save();c.translate(Math.round(x),Math.round(altitude));c.scale(-dir*.7,.7);
    c.globalAlpha=.82;c.drawImage(bitmap('machinery'),sx,sy,w,h,-w/2,-h/2,w,h);
    c.fillStyle='#deedff';c.fillRect(-w/2,0,3,1.5);
    c.globalCompositeOperation='lighter';
    halo(w/2-2,1,'ff695e',7,.64);halo(-w/2,0,'adcaff',10,.49);c.restore()
  }
  // Opposing near lanes. Wrap only once the entire vehicle and wake have
  // cleared the window. Perspective, light and speed follow the same path.
  for(const taxi of [false,true]){
    const u=((t+(taxi?6.58:1.55))%10.8)/(taxi?5.7:4.85);
    if(u>=1)continue;
    const x=taxi?122+476*u:606-476*u;
    const y=taxi?154-47*u+7*Math.sin(Math.PI*u):94+27*u+3*Math.sin(Math.PI*u);
    const scale=taxi?.9-.16*u:.85+.24*u;
    c.save();c.translate(Math.round(x),Math.round(y));
    c.rotate(taxi?-.095+.04*Math.cos(Math.PI*u):-.056-.018*Math.cos(Math.PI*u));
    c.scale(taxi?-scale:scale,scale);
    const color=taxi?'ff8252':'17cbff';
    const thrust=.8+.1*Math.sin(t*9)+.07*Math.sin(t*18.7);
    c.drawImage(hovercraft(taxi),-32,-11);
    c.globalCompositeOperation='lighter';
    halo(-30,2,'caedff',14,.43,.48);
    halo(29,3,color,22,.58*thrust,.51);
    halo(4,9,color,24,.24,.14);
    c.fillStyle='#'+color;
    for(let i=0;i<8;i++){
      c.globalAlpha=thrust*(1-i/8)*.72;
      c.fillRect(30+3*i,2,3,i<3?3:i<5?2:1)
    }
    c.globalAlpha=.95;c.fillStyle=taxi?'#ffe9b9':'#bcfaff';c.fillRect(29,2,6,1);
    c.restore()
  }
  c.restore()
}

// Measured glass interiors on the 832 x 466 plate. Only the charge and
// suspended particles move. Reflections stay fixed to the glass and metal.
const paxCells=[[748,104,17,33],[777,100,16,33],[799,95,17,34],[642,205,26,39]];
function powerCells(c,t){
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<paxCells.length;i++){
    const [x,y,w,h]=paxCells[i],cx=x+w/2,base=y+h;
    const phase=t*(1.55+i*.16)+2.3*i,level=.5+.5*Math.sin(phase);
    halo(cx,base+2,'41c7fa',w*1.25,.12,.19);
    halo(cx,y+h*.54,'0081ce',w*1.6,.15,1.35);
    c.save();
    c.beginPath();c.rect(x,y,w,h);c.clip();
    // Keep contrast in the already-bright liquid. The ion filament winds
    // around a fixed electrode, tapering to the two contact points.
    c.globalCompositeOperation='source-over';
    c.fillStyle='#031951';c.globalAlpha=i===3?.19:.42-.09*level;
    c.fillRect(x+1,y+1,w-2,h-2);
    c.globalCompositeOperation='lighter';
    const center=base-4-(h-8)*(.5+.5*Math.sin(phase*.76));
    halo(cx,center,'1283ed',w*.62,.32+level*.24,1.2);
    for(let k=1;k<h-1;k++){
      const u=k/h,bend=Math.sin(phase*1.65+u*7.5)+.37*Math.sin(phase*2.7-u*14);
      const bx=Math.floor(cx+Math.sin(u*Math.PI)*bend*w*.14);
      c.fillStyle='#28d8ff';c.globalAlpha=.32;c.fillRect(bx-1,y+k,3,1);
      c.fillStyle='#cdffff';c.globalAlpha=.44+.26*Math.cos(u*11+phase*2);
      c.fillRect(bx,y+k,1,1)
    }
    c.fillStyle='#93eeff';c.globalAlpha=.16+.18*level;
    c.fillRect(x+2,y+3,1,h-7);c.fillRect(x+w-2,y+6,1,h-10);
    for(let j=0;j<8;j++){
      const p=(j*.38197+i*.26+t*(.24+.065*(j%4)))%1;
      const dx=(j%2?1:-1)*w*(.2+.085*Math.sin(phase+j*7+6*p));
      const xx=Math.round(cx+dx),yy=Math.round(base-2-(h-3)*p);
      c.globalAlpha=.82*Math.sin(Math.PI*p);
      c.fillStyle=j%3?'#a1faff':'#f2ffff';c.fillRect(xx,yy,1,j%3?1:2);
      c.globalAlpha*=.35;c.fillRect(xx-1,yy+1,3,1)
    }
    c.restore()
  }
  c.restore()
}

function streetLife(n,t,bg){
  if(flightLanes[n])airTraffic(n,t);
  const sine=Math.sin(t*1.72);
  ctx.save();
  switch(n){
    case 0:{
      const line=Math.floor(t*13)%28;
      ctx.fillStyle='#ffba5d49';ctx.fillRect(338,204+line,33,1);
      ctx.fillStyle='#ffe190';if(t%.9<.59)ctx.fillRect(339,225,4,2);break
    }
    case 1:{
      // Unsynchronised CRT sweeps stay inside the three small screens.
      for(const [x,y,w,h,rate,col] of [[304,216,16,16,12,'#8effff'],[332,217,14,14,9,'#fd90ff'],[392,222,10,10,8,'#75eaff']]){
        ctx.globalAlpha=.13+.07*Math.sin(t*rate+x);
        ctx.fillStyle=col;ctx.fillRect(x,y+Math.floor(t*rate)%h,w,2);
        halo(x+w/2,y+h/2,col.slice(1),19,.09+.025*Math.sin(t*rate))
      }
      ctx.globalAlpha=1;crowd(t);break
    }
    case 2:{
      const y=162+Math.round(30*(1+sine));
      ctx.beginPath();ctx.moveTo(143,162);ctx.lineTo(220,162);ctx.lineTo(248,225);ctx.lineTo(172,225);ctx.clip();
      ctx.globalCompositeOperation='lighter';halo(201,y,'42fdf6',57,.32,.11);
      ctx.fillStyle='#90fffe84';ctx.fillRect(140,y,110,1);
      break
    }
    case 3:{
      ctx.globalCompositeOperation='lighter';
      for(let j=0;j<4;j++)for(let i=0;i<8;i++){
        ctx.fillStyle='#ffa514';ctx.globalAlpha=(i+Math.floor(t*4)+3*j)%7?.07:.54;
        ctx.fillRect(97+j*44+i*4,87+j%2*13,3,3)
      }break
    }
    case 4:
      flicker(239,208,.61,t);flicker(80,344,1.1,t);break;
    case 6:
      if(attention==='film'&&state.chat&&knows('original')){
        for(const x of [692,767])rotor(bg,x,x===692?252:273,16,19,t*2)
      }break;
    case 7:
      ctx.globalCompositeOperation='lighter';
      for(let i=0;i<5;i++){
        const a=t*(.44+i*.1)+i*1.257;
        halo(416+Math.cos(a)*73,88+Math.sin(a)*74,'ff492a',19,.76);
        ctx.fillStyle='#ffc49a';ctx.fillRect(Math.round(415+Math.cos(a)*73),Math.round(87+Math.sin(a)*74),2,3)
      }break;
    case 10:
      ctx.globalCompositeOperation='lighter';
      halo(500,167,'ff3b15',17,.45+.25*sine);break;
    case 11:
      ctx.globalCompositeOperation='lighter';
      for(let i=0;i<84;i++){
        const h=(t*.94+i*.073)%1,x=181+i*127%390,y=269+(i*11%21);
        if(x>532&&x<551||x>273&&x<286||x>190&&x<202)continue;
        ctx.fillStyle='#73fff5';ctx.globalAlpha=(1-h)*.51;
        ctx.fillRect(Math.round(x+h*12),Math.round(y-115*h*(1-h)*(i%5*.22)),1+i%3,2)
      }break;
    case 12:
      for(const [x,y] of [[705,149],[775,145],[708,273],[776,271]])rotor(bg,x,y,29,32,t*(knows('city')?2.16:1.04));
      break;
    case 13:{
      const y=228+Math.round(21*sine);
      ctx.globalCompositeOperation='lighter';
      halo(755,y,'62eaff',42,.66,.17);ctx.fillStyle='#67e4ffc1';ctx.fillRect(726,y,64,1);break
    }
    case 14:
      for(let i=0;i<12;i++)flicker(57+i*5,298,1.76+(i%3)*.65,t+i);break;
    case 16:
      powerCells(ctx,t);
      break;
    case 17:{
      ctx.save();ctx.beginPath();ctx.rect(0,0,220,146);ctx.clip();
      rotor(bg,76,51,26,38,t*.19);ctx.restore();
      const a=Math.floor(t)*Math.PI/30;
      stroke(ctx,166,81,166+29*Math.sin(a),81-44*Math.cos(a),'#8f2211',1.5);
      oval(ctx,166,81,3,3,'#efaf40');break
    }
    case 18:{
      for(const [x,y,w,h] of [[34,281,24,39],[116,283,21,41],[180,284,17,37],[227,281,14,34]]){
        if(x===116&&!f('letter'))continue;
        rotor(bg,x,y,w,h,t*.73+x);
        ctx.save();ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,7);ctx.clip();
        stroke(ctx,x-10,y+11,x+4,y-22,'#acfbff42',2);ctx.restore()
      }break
    }
    case 19:
      for(const [x,y] of [[624,279],[645,271],[655,270],[669,262],[684,258],[703,239],[718,253],[728,240],[751,226],[769,211],[722,293],[773,288],[798,282]])flicker(x,y,.9,t);
      break;
    case 22:
      if(f('powered')){
        ctx.globalCompositeOperation='lighter';
        const u=(t*.175)%1;
        halo(78+134*u,191+Math.sin(u*6)*14,'55ee94',12,.72)
      }break;
    case 23:{
      const p=(t-printAt)/3;
      if(p>=0&&p<1){
        const angle=p*p*(3-2*p)*2*Math.PI;
        rotor(bg,223,220,19,37,-angle);
        rotor(bg,108,352,29,68,angle)
      }break
    }
  }
  ctx.restore()
}


// Independent machinery and suspension points. Preserve the same rest pose
// for reduced motion, photos and the first frame after a load.
const equipment={
  lamp:[2,2,456,172,75,30],
  lantern0:[81,2,24,66,61,124],
  lantern1:[146,2,222,123,40,81],
  lantern2:[190,2,283,143,36,77],
  train:[230,2,316,164,341,129],
  jet:[575,2,367,121,44,16],
  glider:[623,2,462,182,34,15],
  ferry:[661,2,308,115,323,222],
  pier:[2,228,298,283,331,64],
  skiff:[337,228,438,133,44,15],
  farCar:[385,228,463,162,25,11],
  camera:[414,228,173,19,53,34],
  arm:[471,228,293,262,272,17],
  head:[747,228,225,81,56,70],
  claw:[807,228,69,164,75,139],
  grip94:[886,228,77,54,34,69],
  grip176:[924,228,159,54,34,69],
  grip248:[962,228,231,54,34,69],
  grip289:[2,371,272,54,34,69],
  grip548:[40,371,531,54,34,69],
  grip591:[78,371,574,54,34,69],
  grip666:[116,371,649,54,34,69],
  grip746:[154,371,729,54,34,69],
  bird0:[192,371,148,27,38,32],
  bird1:[234,371,192,46,49,38],
  bird2:[287,371,256,18,43,32],
  bird3:[334,371,245,119,27,17],
  bird4:[365,371,273,91,26,17],
  bird5:[395,371,302,66,30,21],
  bird6:[429,371,329,58,40,24],
  bird7:[473,371,334,109,25,17],
  bird8:[502,371,385,89,28,20],
  bird9:[534,371,385,34,43,25]
};
let enteredAt=0,raisedAt=-10,doorsAt=-10,printAt=-10;
function machinery(c,n,t,still){
  const sheet=bitmap('machinery');if(!sheet.naturalWidth)return;
  const wave=(rate,delay=0)=>still?0:Math.sin(rate*t+delay);
  function draw(key){
    const [u,v,x,y,w,h]=equipment[key];
    c.drawImage(sheet,u,v,w,h,x,y,w,h)
  }
  function hinged(key,x,y,a){c.save();pivot(c,x,y,a);draw(key);c.restore()}
  function ease(start,len){
    const p=Math.min(1,Math.max(0,(t-start)/len));
    return still?1:p*p*(3-2*p)
  }
  function car(key,l,r,period,phase,dir){
    const [,,x,y,w]=equipment[key],u=still?0:((t/period+phase)%1-.5)*dir;
    c.save();c.beginPath();c.rect(l,0,r-l,466);c.clip();
    if(weather.fields[n])weather.clip(c,weather.fields[n],false);
    c.translate(still?0:Math.round((l+r-w)/2-x+(r-l+w*1.1)*u),Math.round(3*wave(1.7,y)));
    if(dir>0){c.translate(x*2+w,0);c.scale(-1,1)}
    draw(key);
    if(!still){
      c.globalCompositeOperation='lighter';
      halo(x+w*.5,y+7,n===4?'ff3baa':'76caff',21,.52,.52)
    }
    c.restore()
  }
  c.save();
  switch(n){
    case 0:
      draw('lamp');
      break;
    case 1:
      for(const [j,x,y] of [[0,54,67],[1,241,123],[2,301,143]]){
        const motion=(.004+.005*j)*wave(1.57+j*.12,j);
        hinged('lantern'+j,x,y,motion)
      }break;
    case 3:{
      // The arriving train brakes at the platform. The vanishing point
      // remains fixed and both headlamps follow the carriage.
      const k=still||f('ride')?1:1-.63*(1-ease(enteredAt-.26,2.7));
      c.translate(316,241);c.scale(k,k);c.translate(-316,-241);draw('train');
      if(f('ride')){
        const opening=9*ease(doorsAt,.67);
        c.fillStyle='#160f20';c.fillRect(552-opening,193,2*opening,68);
        c.fillStyle='#ffae52';c.fillRect(552-opening,193,2*opening,3);
        c.fillRect(552-opening,257,2*opening,2)
      }
      if(!still){
        c.globalCompositeOperation='lighter';
        for(const x of [582,642])halo(x,254,'ff8c35',37,.46+.11*wave(3.6))
      }
      break
    }
    case 4:car('jet',282,595,9,.2,1);car('glider',287,582,13,.63,-1);break;
    case 10:
      c.save();c.translate(0,Math.round(1.65*wave(1.47)));
      pivot(c,427,120,.009*wave(1.27));draw('ferry');c.restore();draw('pier');break;
    case 12:car('skiff',260,608,10,.4,1);car('farCar',260,608,14,.62,-1);break;
    case 15:{
      const tilt=still?0:.19*wave(.84)+.12;
      c.save();pivot(c,186,46,tilt);draw('camera');
      if(!still){c.globalCompositeOperation='lighter';halo(215,39,'ff2524',14,.42+.14*wave(4))}
      c.restore();
      hinged('arm',294,270,f('access')?-1.26*ease(raisedAt,1.15):0);break
    }
    case 16:{
      if(!still)paxTraffic(c,t-enteredAt);
      const awake=!still&&attention==='bot'&&state.chat;
      const tilt=awake?-.07+.05*wave(1.8):0;
      draw('claw');
      c.save();pivot(c,237,110,tilt);draw('head');
      if(awake){c.globalCompositeOperation='lighter';halo(257,116,'67f4ff',14,.53+.11*wave(4))}c.restore();break
    }
    case 20:
      for(const x of [94,176,248,289,548,591,666,746])draw('grip'+x);
      break;
    case 21:
      for(let j=0;j<10;j++){
        // The child's orange origami is itself the collectible.
        if(j===6&&f('birdC'))continue;
        const key='bird'+j,[,,x,y,w,h]=equipment[key],u=x+w/2,v=y+h*.5;
        c.save();pivot(c,u,0,.018*wave(1.34+.012*j,x*.04));
        stroke(c,u,0,u,v,'#a78e7bb3',.9);
        hinged(key,u,v,.045*wave(2.6,j*4));c.restore()
      }break
  }
  c.restore()
}
