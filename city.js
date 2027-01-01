'use strict';
// Living City. Coordinates below are on the 832 × 466 plates. Everything
// here is behind the cast, the player's coat, foreground props and the UI.
const livingCity=(()=>{
  const tau=Math.PI*2, sin=Math.sin, cos=Math.cos, round=Math.round;
  const unit=x=>Math.min(1,Math.max(0,x));
  const ease=x=>{x=unit(x);return x*x*(3-2*x)};
  let inspected=-30,sent=-30;
  function reset(){inspected=sent=-30}
  function polygon(...p){
    ctx.beginPath();ctx.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
    ctx.closePath()
  }
  function box(x,y,w,h){ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()}
  function glow(x,y,color,radius,alpha,ratio=1){
    ctx.save();ctx.globalCompositeOperation='lighter';halo(x,y,color,radius,alpha,ratio);ctx.restore()
  }
  // Sample the original plate, never the frame we are drawing, so water
  // cannot accumulate blur or pull scenery out past the clipping boundary.
  function water(bg,x,y,w,h,t,scale,opacity){
    ctx.save();ctx.globalAlpha=opacity;
    for(let j=0;j<h;j++){
      const depth=.35+.65*j/h;
      const dx=round(scale*depth*(2.5*sin(j*.47+t*2.35)+1.4*sin(j*.79-t*3.1)+sin(j*2.23+t)));
      const dy=round(scale*.81*sin(j*.19-t*2.75));
      ctx.drawImage(bg,x+dx,y+j+dy,w,1,x,y+j,w,1)
    }
    ctx.restore()
  }
  function reflection(x,y,h,width,t,col,alpha){
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='#'+col;
    for(let i=0;i<h;i+=2){
      const k=i/h,u=t*2.2+i*.69+x,shine=sin(u)+sin(i*4.73-t*3.9);
      const w=round(width*(.15+.92*k)*(.68+.3*shine));
      ctx.globalAlpha=unit((1-k*.63)*(.55+.21*shine)*alpha);
      ctx.fillRect(round(x+sin(i*4.3+t*2)*w*.45-w/2),y+i,w,1)
    }
    ctx.restore()
  }
  function beam(x,y,tx,ty,spread,color,level){
    const len=Math.hypot(tx-x,ty-y),g=ctx.createLinearGradient(0,-spread,0,spread);
    for(const [p,a] of [[0,'00'],[.25,'4b'],[.5,'bf'],[.75,'4b'],[1,'00']])g.addColorStop(p,'#'+color+a);
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(ty-y,tx-x));ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=level;ctx.fillStyle=g;
    polygon(0,-2,len,-spread,len,spread,0,2);ctx.fill();ctx.restore()
  }
  // Preserve the silhouette and windows of the tower. Remove only the
  // fixed craft and old beam cores, once per plate, before flying traffic.
  let bridge,pilotGlass;
  function backing(bg){
    const sheet=document.createElement('canvas');sheet.width=832;sheet.height=466;
    const c=sheet.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(bg,0,0);return c
  }
  function bridgePlate(bg){
    if(bridge)return bridge;
    const c=backing(bg);
    c.drawImage(bg,366,131,51,21,366,156,51,21);
    // The light shafts painted into the original plate meet near the
    // tower. Interpolate the sky from either side of the combined span.
    function clearSpan(x,y,right){
      const l=round(x),r=round(right);
      c.globalAlpha=1;
      for(let i=l;i<=r;i++){
        const d=(i-l)/Math.max(1,r-l),off=(i*17+y*31)%5;
        c.drawImage(bg,l-2-off,y,1,1,i,y,1,1);
        c.globalAlpha=ease(d);
        c.drawImage(bg,Math.min(r+2+off,599),y,1,1,i,y,1,1);
        c.globalAlpha=1
      }
    }
    for(let y=0;y<226;y++){
      if(y<=187){
        const x=265+.515*(187-y),r=6+.062*(187-y);
        clearSpan(x-r,y,x+r)
      }
      const a=474+.765*(225-y),b=602-.515*(156-y);
      const ra=6+.058*(225-y),rb=7+.063*(156-y);
      if(y<34)continue;
      if(y<105)clearSpan(b-rb,y,b+rb);
      else if(y<148&&a+ra+5>b-rb)clearSpan(a-ra,y,Math.min(599,b+rb));
      else{
        clearSpan(a-ra,y,a+ra);
        if(y<157)clearSpan(b-rb,y,Math.min(599,b+rb))
      }
    }
    return bridge=c.canvas
  }
  function pilotPlate(bg){
    if(pilotGlass)return pilotGlass;
    const c=backing(bg);
    for(let x=451;x<533;x++){
      const centre=151-(x-451)*.1,r=round(11-(x-451)*.071);
      for(let j=-r;j<=r;j++){
        const y=round(centre)+j;
        c.globalAlpha=1;
        c.drawImage(bg,x,round(centre)-r-1-(j&3),1,1,x,y,1,1);
        c.globalAlpha=ease(.5+.5*j/r);
        c.drawImage(bg,x,round(centre)+r+1+(j&3),1,1,x,y,1,1)
      }
    }
    return pilotGlass=c.canvas
  }
  function skybridge(t,bg){
    ctx.save();weather.clip(ctx,weather.fields[15],false);
    ctx.drawImage(bridgePlate(bg),0,0);
    // Each searchlight stays on its own side of the central spire.
    beam(265,186,321+57*sin(t*.4),-12,16,'abdfff',.74);
    beam(474,222,424+23*cos(t*.32),-12,17,'aad9ff',.63);
    beam(598,155,586+13*sin(t*.49),-15,12,'9fcfff',.58);
    glow(265,186,'a5deff',16,.67);glow(474,222,'c5e1ff',13,.55);
    for(let k=0;k<3;k++){
      const u=(t/[9.8,14.4,16.9][k]+[.26,.04,.62][k])%1,dir=k===1?-1:1;
      const x=round(427+dir*(u-.5)*586),depth=[.78,.49,.3][k];
      const y=round([168,107,208][k]+[.063,-.075,-.036][k]*(427-x)+2*sin(t*1.6+k));
      if(k===1&&x>408&&x<591){
        ctx.save();ctx.beginPath();ctx.rect(209,0,430,245);
        ctx.moveTo(441,84);ctx.lineTo(558,84);ctx.lineTo(549,113);ctx.lineTo(525,131);
        ctx.lineTo(519,205);ctx.lineTo(464,206);ctx.lineTo(460,124);ctx.lineTo(442,109);
        ctx.closePath();ctx.clip('evenodd')
      }else ctx.save();
      ctx.translate(x,y);ctx.scale(-dir*depth,depth);ctx.globalAlpha=.96-.13*k;
      ctx.drawImage(hovercraft(k===1),-32,-11);
      glow(-29,2,'a4eaff',18,.58,.44);glow(32,2,k===1?'ffa74e':'5ad5ff',26,.73,.32);
      for(let i=0;i<6;i++){
        ctx.fillStyle=k===1?'#ff8b38':'#4de2ff';ctx.globalAlpha=.78-i*.12;
        ctx.fillRect(30+4*i,2,4,2)
      }
      ctx.restore()
    }
    ctx.restore()
  }
  function pilot(t,bg){
    const phase=t*tau/12,dir=sin(phase),near=cos(phase);
    const flash=Math.pow(Math.max(0,near),34),light=.15+.85*flash;
    ctx.save();weather.clip(ctx,weather.fields[29],false);
    // Suppress the old fixed streak, retaining the lighthouse itself.
    ctx.drawImage(pilotPlate(bg),451,125,82,44,451,125,82,44);
    water(bg,451,240,153,25,t,1.3,.8);
    reflection(547,240,25,29,t,'ff423b',light);
    if(Math.abs(dir)>.035)beam(546,142,546+dir*470,142+near*41,11+Math.abs(dir)*15,'ff4c53',.68+.21*near);
    glow(546,142,'ff2627',35+flash*77,.38+flash*.59);ctx.restore();
    // The sweep reaches the console, wheel and floor in that order.
    glow(714,242,'ff381b',188,.38*Math.pow(Math.max(0,cos(phase+.17)),35));
    glow(108,235,'ff381b',200,.45*Math.pow(Math.max(0,cos(phase-.17)),35));
    glow(422,235,'ff1e18',570,.34*flash);
    reflection(540,390,56,95,t,'ff322c',flash*.51)
  }
  function sluice(t,bg){
    ctx.save();polygon(177,148,658,148,658,218,626,272,583,275,582,321,183,321,182,302,177,302);
    ctx.clip();ctx.beginPath();
    for(const [x,w] of [[177,20],[205,81],[294,77],[380,157],[545,120]])ctx.rect(x,148,w,174);
    ctx.clip();
    water(bg,177,258,481,64,t,1.72,.88);
    // Foam travels at a different speed to the undercurrent. It breaks
    // into spray where jets from the gates meet the lower pool.
    for(const [x,y,w] of [[180,235,65],[295,229,111],[400,212,59],[549,223,56]]){
      for(let i=0;i<36;i++){
        const u=(i*.618+t*(.81+.24*sin(i)))%1;
        const px=x+(i*29%w)+u*u*(8+10*sin(i*41)),py=y+(276-y)*u*u;
        ctx.globalAlpha=.18*sin(Math.PI*u);
        ctx.fillStyle=i%3?'#8ff5ff':'#06667d';
        ctx.fillRect(round(px),round(py),i%4+1,round(3+u*13))
      }
    }
    ctx.globalAlpha=1;
    for(let i=0;i<47;i++){
      const x=184+(t*22+i*73)%440,y=274+(i*19%45)+2*sin(t*3+i);
      ctx.fillStyle=i%2?'#b3fffd87':'#14608a95';
      ctx.fillRect(round(x),round(y),i%8+3,1)
    }
    ctx.restore();
    // The torn fabric alternately snags and slips loose, as Vale describes.
    const u=(t%6.7)/6.7,p=ease((u-.61)/.34),x=397+p*39,y=218+p*p*62;
    ctx.save();ctx.globalAlpha=unit(Math.min(u*16,(1-u)*19))*.88;
    for(let i=0;i<15;i++){
      ctx.fillStyle=['#a77423','#f3be3e','#ffe074','#c3892f'][i%4];
      ctx.fillRect(round(x+i*.61+sin(t*8-i*.44)*i*.25),round(y+i),i>11?3:5,2)
    }
    ctx.restore()
  }
  function pool(t,bg){
    // Narrow surface bands leave ladder rails, ironwork and wall tiles fixed.
    ctx.save();ctx.beginPath();
    for(const [x,w] of [[153,46],[247,151],[405,161],[575,88]])ctx.rect(x,302,w,61);
    ctx.clip();
    water(bg,154,302,510,61,t,.87,.27);
    for(const x of [302,485,641]){
      glow(x,323,'61ffe5',68,.19+.065*sin(t*2+x),.55);
      reflection(x,321,42,45,t,'77fff4',.43)
    }
    for(let i=0;i<27;i++){
      const u=(t*.21+i*.618)%1,x=150+i*79%492,y=311+i*41%47;
      ctx.globalAlpha=.24*sin(u*Math.PI);ctx.fillStyle='#afffeb';
      ctx.fillRect(round(x+29*u),round(y+sin(t+i)*1.4),round(4+15*sin(u*Math.PI)),1)
    }
    ctx.restore();
    for(const x of [305,483])reflection(x,385,55,42,t,'7cf8ee',.23)
  }
  function moth(t){
    const u=t%9.4;
    if(u>7.95)return; // A brief rest behind the shade.
    const a=u*tau/7.95;
    const x=740+sin(a*2)*(24+5*cos(a*3)),y=76-26*cos(a*3)+8*sin(5*a);
    const wing=1.5+1.5*sin(t*34);
    ctx.save();ctx.translate(round(x),round(y));ctx.rotate(.55*sin(a*5));
    oval(ctx,-2,-1,wing,1.35,'#f8dd93');oval(ctx,2,-1,wing,1.35,'#ffeabc');
    ctx.fillStyle='#775442';ctx.fillRect(-1,-1,2,3);ctx.restore()
  }
  function lava(t){
    ctx.save();polygon(87,190,99,190,106,228,104,235,79,235,79,228);ctx.clip();
    ctx.fillStyle='#670e55be';ctx.fillRect(79,190,28,47);
    for(let i=0;i<3;i++){
      const a=t*(.87+.09*i)+i*2.1,h=cos(a),y=213+19*h,x=93+sin(a*1.72+i)*3.1;
      const r=4+i*.7;
      oval(ctx,x,y,r,r*(1.55-.62*Math.abs(h)),'#fd366e');
      oval(ctx,x-1,y-1,r*.69,r*.67,'#ff8480');
      glow(x,y,'ff3354',13,.58)
    }
    ctx.restore();glow(93,214+13*cos(t*.87),'ee2170',27,.28)
  }
  function clock(t,bg){
    // Use the original brass bob. The dial above it keeps its story time.
    ctx.save();box(236,186,38,116);
    ctx.drawImage(bg,237,192,6,104,246,192,17,104);
    const a=sin(t*Math.PI)*.084;
    pivot(ctx,255,190,a);stroke(ctx,255,190,255,271,'#c38c38',1.5);
    ctx.drawImage(bg,246,267,19,23,246,267,19,23);
    ctx.restore()
  }
  function fan(t){
    ctx.save();ctx.translate(131,85);ctx.transform(.74,.32,0,1,0,0);
    ctx.beginPath();ctx.arc(0,0,22,0,tau);ctx.clip();
    ctx.fillStyle='#0c1521';ctx.fillRect(-23,-23,46,46);
    ctx.save();ctx.rotate(t*3.82);
    for(let i=0;i<5;i++){
      ctx.rotate(tau/5);ctx.fillStyle='#284255';polygon(0,-2,7,-18,18,-15,20,-7,4,1);ctx.fill();
      stroke(ctx,7,-18,18,-15,'#618798',1)
    }
    ctx.restore();
    for(let i=-16;i<=16;i+=8)stroke(ctx,i,-23,i,23,'#0e191fe0',1.5);
    oval(ctx,0,0,4,4,'#748996');oval(ctx,1,1,3,3,'#334353');ctx.restore()
  }
  function press(t,bg){
    const u=(t-printAt)/3;if(u<0||u>=1)return;
    const v=ease(u),k=round(v*128);
    // Feed the inked stock through two fixed apertures. The individual
    // columns follow the slope of the paper, clear of the brass rollers.
    ctx.save();polygon(0,131,82,131,15,250,0,250);ctx.clip();
    for(let j=0;j<120;j++){
      const s=(j-round(v*120)+120)%40;
      ctx.drawImage(bg,0,130+s,round(85-s*.56),1,0,130+j,round(85-j*.56),1)
    }
    ctx.restore();
    ctx.save();polygon(300,229,363,229,383,246,392,289,327,301,318,252);ctx.clip();
    for(let j=0;j<64;j++){
      const s=(j+64-k%64)%64;
      const off=y=>round(Math.min(y,19)*1.17+Math.max(0,y-19)*.18);
      ctx.drawImage(bg,299+off(s),229+s,70,1,299+off(j),229+j,70,1)
    }
    ctx.restore()
  }
  function dispatch(t){
    const age=t-sent;
    if(age<0||age>2.45)return;
    const lift=unit((age-.37)/1.23),y=276-274*lift*lift;
    ctx.save();ctx.beginPath();ctx.rect(424,14,54,93);ctx.rect(425,175,48,110);ctx.clip();
    ctx.fillStyle='#2e3031';ctx.fillRect(432,y-48,32,49);
    ctx.fillStyle='#cf8d33';ctx.fillRect(436,y-44,23,40);
    ctx.fillStyle='#ffe78d';ctx.fillRect(441,y-44,4,40);
    for(const dy of [-48,-10]){
      ctx.fillStyle='#705022';ctx.fillRect(431,y+dy,34,8);
      ctx.fillStyle='#f8c962';ctx.fillRect(431,y+dy,34,2)
    }
    glow(448,y-10,'ffe36c',58,.68);ctx.restore();
    glow(450,277,'ffb730',65,.53*(1-unit(age/2.45)))
  }
  function train(t,n){
    const tower=n===22;if(tower&&!f('points'))return;
    const distance=((t/(tower?15:19)+.13)%1)*670;
    if(distance>600)return;
    ctx.save();weather.clip(ctx,weather.fields[n],false);
    // Each car takes its own tangent along the bend.
    for(let i=0;i<8;i++){
      const x=(tower?377:254)+distance-23*i;
      if(x<(tower?409:259)||x>(tower?691:616))continue;
      const q=(x-476)/182,y=tower?145+24*q*q:170-(x-426)*.23;
      ctx.save();ctx.translate(round(x),round(y));ctx.rotate(tower?Math.atan(.264*q):-.235);
      ctx.fillStyle=tower?'#202038':'#162235';ctx.fillRect(-12,-5,23,10);
      ctx.fillStyle='#657280';ctx.fillRect(-12,-5,23,1);
      ctx.fillStyle=tower?'#ff8e69':'#fcc559';
      for(let j=-10;j<9;j+=5)ctx.fillRect(j,-2,3,3);
      if(!i){ctx.fillStyle='#fff9da';ctx.fillRect(9,0,3,2);glow(10,1,'ffcd88',17,.87)}
      if(i===7)glow(-10,1,'ff3723',13,.86);
      ctx.restore()
    }
    ctx.restore()
  }
  function mirror(t){
    if(attention!=='detail28_1'||!state.chat)return;
    const age=t-inspected;
    const fade=ease(age/.27)*(1-ease((age-1.6)/.73));if(!fade)return;
    ctx.save();ctx.beginPath();ctx.ellipse(467,148,60,78,0,0,tau);ctx.clip();
    // Reflect the same Vale sprite as the scene. The player stands just
    // left or right of the mirror, so his reflected profile faces inward.
    const side=px<467?1:-1;
    ctx.translate(467-side*12,113+sin(t*1.82));ctx.scale(side,1);
    ctx.globalAlpha=.62*fade;
    ctx.drawImage(bitmap('vale'),71,0,112,119,-77,-20,154,164);
    ctx.restore();glow(465,135,'ffae46',139,.23*fade)
  }
  function tray(t,bg){
    if(attention!=='detail26_2'||!state.chat)return;
    const age=t-inspected;
    if(age>1.8)return;
    ctx.save();box(405,270,77,13);water(bg,405,270,77,13,t*2,1.2,.73*(1-age/1.8));
    ctx.strokeStyle='#ff958670';ctx.beginPath();
    ctx.ellipse(444,276,4+age*38,1+age*6,0,0,tau);ctx.stroke();ctx.restore()
  }
  function umbrellas(t){
    const i=Math.floor(t/3.9),u=t%3.9;
    if(u>1.14)return;
    const x=641+[45,67,90,110,134][i*3%5],y=329;
    if(u<.61){
      const p=u/.61;ctx.fillStyle='#b8e4fa';ctx.fillRect(x,round(y+p*p*64),1,p>.4?5:2)
    }else{
      const k=(u-.61)/.53;
      ctx.globalAlpha=.76*(1-k);ctx.strokeStyle='#b1def5';ctx.beginPath();
      ctx.ellipse(x,y+68,1+16*k,1+k*2.2,0,0,tau);ctx.stroke()
    }
  }
  function orrery(t){
    for(const [w,h,s,c] of [[31,10,.64,'e59657'],[23,8,-.81,'ffe097'],[14,6,1.31,'e8ac48']]){
      const a=t*s+w;
      if(sin(a)<0&&Math.abs(cos(a))<.24)continue;
      const x=48+w*cos(a),y=126+h*sin(a)-6*cos(a),r=2.3+sin(a)*.67;
      oval(ctx,x,y,r,r,'#522808');oval(ctx,x-.5,y-.5,r*.84,r*.84,'#'+c);
      ctx.fillStyle='#fff4c2';ctx.fillRect(round(x)-1,round(y)-1,1,1)
    }
  }
  function memorial(t,bg){
    ctx.save();box(309,245,222,55);water(bg,310,246,222,53,t,.84,.59);ctx.restore();
    // Keep the new flames on their wicks, including the small far row.
    for(const [x,y] of [[94,395],[108,393],[136,373],[151,358],[163,381],[174,368],[185,378],
        [219,362],[229,353],[239,370],[250,360],[283,353],[292,343],[301,355],[308,358]]){
      const s=.45+(310-x)*.00165;
      flicker(x,y,s,t+x);
      reflection(x,round(437-x*.225),24,9,t,'ff9c40',s*(.47+.16*sin(t*7+x)))
    }
  }
  function pier(t,bg){
    ctx.save();box(600,280,63,52);water(bg,600,281,62,50,t,1.18,.74);
    reflection(633,290,38,19,t,'a0eaff',.48);ctx.restore();
    for(const x of [348,476,533])reflection(x,353,66,21,t,'ffbf60',.27);
  }
  function carriage(t){
    const x=round((t*136)%1110)-120;
    ctx.save();weather.clip(ctx,weather.fields[20],false);
    glow(x,207,'79cfff',46,.72,1.5);ctx.restore();
    if((x>120&&x<286)||(x>555&&x<719))glow(x,296,'83bbff',70,.26,.45)
  }
  function steam(t,bg){
    ctx.save();polygon(106,202,124,170,165,146,209,171,182,208,109,209);ctx.clip();
    for(let i=0;i<65;i+=2){
      const x=round((2+6*i/65)*sin(i*.1-t*2)),y=round(4*sin(i*.06+t*2.8));
      ctx.drawImage(bg,103+x,208-i+y,101,2,103,208-i,101,2)
    }
    ctx.restore()
  }
  function respond(t){
    const call=returnCalls[attention],age=t-inspected;
    if(!state.chat||!call||age<0||age>2.3)return;
    for(const start of call.starts){
      const dt=age-start;
      if(dt<0||dt>call.decay+.4)continue;
      const a=(1-Math.exp(-dt*47))*Math.exp(-dt*3/call.decay);
      if(attention==='detail28_0'){
        // Reflected stage light travels across the chrome grille.
        glow(166,169,'ffe8b9',43,.59*a);
        glow(805,69,'ff2740',76,.76*a);
        glow(803,413,'ff293b',58,.4*a,.22)
      }else if(attention==='detail29_3'){
        // A damped VU needle, two deflections a second apart.
        const angle=(1.34+.3*Math.sin(dt*48))*a-.61;
        glow(682,228,'ffbe29',37,.64*a);
        stroke(ctx,682,236,682+15*sin(angle),236-15*cos(angle),'#622413',1.55);
        glow(720,231,'ffa724',14,.9*a)
      }else{
        // Three echoes on the water just below the tiled lip.
        ctx.save();box(579,331,81,31);ctx.globalAlpha=.78*(1-dt/.67);
        ctx.strokeStyle='#93fffa';ctx.beginPath();
        ctx.ellipse(619,343,2+dt*56,.6+dt*12,0,0,tau);ctx.stroke();ctx.restore()
      }
    }
  }
  function draw(n,t,bg){
    ctx.save();
    switch(n){
      case 0:{
        const u=(t/7.3)%1;
        glow(365+154*u,153,'67d5ff',46,.21*sin(u*Math.PI),.17);break
      }
      case 1:
        if(showWeather()){
          // Strands of runoff follow the paving towards the grate.
          for(let i=0;i<18;i++){
            const p=(t*.69+i*.31)%1,x=511+26*p+(i%3)*10,y=376+39*p;
            ctx.fillStyle=i%2?'#a2edff':'#ff9ee5';ctx.globalAlpha=.55*sin(p*Math.PI);
            ctx.fillRect(round(x+sin(i+t*4)*4),round(y),5,1)
          }
        }break;
      case 3:{
        const p=f('ride')?1:ease((t-enteredAt+.26)/2.7),scale=.37+.63*p;
        for(const x of [582,642]){
          const u=round(316+(x-316)*scale);
          glow(u,312+41*p,'ffb54b',12+41*p,.26,1.52);
          reflection(u,round(300+13*p),98,56*scale,t,'ffb54b',.18+p*.24)
        }break
      }
      case 4:{
        const u=((t/9+.2)%1);
        ctx.save();box(168,217,96,11);
        glow(159+138*u,219,'fa47bb',29,.58*sin(Math.PI*u),.3);ctx.restore();break
      }
      case 5:
        moth(t);
        if(knows('witness'))for(let i=0;i<3;i++){
          const a=t*3+i*2.094;glow(738+21*cos(a),259+23*sin(a),'72ffdb',11,.6)
        }
        break;
      case 6:
        if(ripples.length&&showWeather()){
          for(const d of ripples){
            const age=t-d.start;if(age<0||age>.48)continue;
            ctx.save();box(d.x-40,d.y-9,80,17);water(bg,120,366,439,60,t*2,.87,.58*(1-age/.48));ctx.restore()
          }
        }
        break;
      case 7:
        for(const x of [319,513])reflection(x,295,91,36,t*.49,'ff3236',.22+.13*sin(t*2.7));break;
      case 9:memorial(t,bg);break;
      case 10:pier(t,bg);break;
      case 11:sluice(t,bg);break;
      case 12:lava(t);break;
      case 13:glow(746,286,'5cd5fe',54,.31+.14*sin(t*1.72),.21);break;
      case 14:orrery(t);break;
      case 15:skybridge(t,bg);break;
      case 16:
        if(!state.chat&&t%3.8<.74)glow(580,279,'ffc381',54,.31+.17*sin(29*t),.17);break;
      case 17:clock(t,bg);break;
      case 18:fan(t);break;
      case 19:
        for(let i=0;i<29;i++){
          const u=(i*.618+t*.048)%1,x=round((i%2?213:612)+(i%2?-1:1)*56*u+sin(i*25+t*.8)*24);
          ctx.fillStyle='#ffe2ff';ctx.globalAlpha=(.28+.17*sin(i+t*2))*sin(u*Math.PI);
          ctx.fillRect(x,round(38+253*u),1,2)
        }break;
      case 20:carriage(t);break;
      case 22:train(t,n);break;
      case 23:press(t,bg);break;
      case 24:
        train(t,n);
        if(attention==='detail24_3'&&state.chat){
          for(const x of [702,758])rotor(bg,x,227,21,22,(t-inspected)*2.1);
          glow(700,266,'ff4814',13,.62)
        }
        break;
      case 25:steam(t,bg);break;
      case 26:tray(t,bg);break;
      case 27:if(showWeather())umbrellas(t);break;
      case 28:mirror(t);break;
      case 29:pilot(t,bg);break;
      case 30:pool(t,bg);break;
      case 31:dispatch(t);break
    }
    if(n>=28&&n<=30)respond(t);
    ctx.restore()
  }
  return {draw,reset,inspect:t=>{inspected=t},launch:t=>{sent=t}}
})();
