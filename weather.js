'use strict';
// Silhouettes in the plates' 832 × 466 coordinate system. Small arrays are
// ellipses, longer ones are polygons. Each room has one continuous rain field
// behind all the panes, so drops keep their speed as they cross glazing bars.
const weather=(()=>{
  const W=832,H=466,rect=(l,t,r,b)=>[l,t,r,t,r,b,l,b],all=rect(0,0,W,H);
  // Frames, mullions and interior props occlude the same exterior for
  // rain, rivulets and passing lights.
  function arch(x,y,r,base){
    const arc=[x-r,base];
    for(let i=0;i<=12;i++)arc.push(x-r*Math.cos(i*Math.PI/12),y-r*.88*Math.sin(i*Math.PI/12));
    return [...arc,x+r,base]
  }
  const fields={
    rain:{sky:[all],wind:.09,rate:.76},
    0:{sky:[rect(244,69,344,217),rect(359,36,539,217),rect(545,64,646,217)],
      cover:[rect(284,68,290,217),rect(243,130,345,136),rect(517,130,646,135),
        rect(302,187,386,218),rect(244,195,275,218),rect(397,207,415,218),
        [451,219,451,177,461,171,514,171,534,190,523,219],
        [544,109,586,117,612,88,646,84,646,217,585,217,593,168,545,137]]},
    // The noodle counter and its stools are under the striped canopy.
    // Follow the opposite eave, the crates and the foot of the lockers.
    1:{sky:[[321,0,618,0,618,65,568,93,522,141,522,158,559,187,559,253,532,257,532,309,584,331,731,389,806,410,832,410,832,466,322,466,322,276,410,262,414,184,321,126]],
      near:[[324,0,572,0,572,89,522,141,522,161,560,190,560,250,532,257,532,309,585,332,735,394,809,411,832,411,832,466,323,466]],
      wind:.145,rate:1.28,brightness:2.12},
    3:{sky:[rect(0,87,20,245),rect(68,138,303,246),[318,61,721,61,721,306,342,306,342,274,318,274],rect(774,52,832,162)],
      cover:[rect(245,136,260,246),rect(88,136,107,246),rect(358,60,452,75),rect(630,60,722,75)],
      near:[[320,56,721,56,721,387,342,387,342,276,320,276]],wind:.06,brightness:1.25},
    4:{sky:[rect(281,77,410,231),rect(415,77,521,231),rect(526,77,598,226)]},
    8:{sky:[[446,166,106,104]]},
    9:{sky:[all],cover:[[548,229,541,219,572,130,591,101,626,98,608,55,641,16,683,16,720,70,711,117,689,232,731,337,545,337],
      [0,0,248,0,328,113,302,223,302,356,0,418],rect(725,165,828,357)],
      near:[all],wind:.085,brightness:1.35},
    10:{sky:[[287,0,752,0,752,94,692,199,656,253,635,331,294,330]],
      near:[[289,0,745,0,680,241,689,362,832,398,832,466,231,466,302,305]],wind:.135,rate:.78,brightness:1.35},
    11:{sky:[[171,225,171,157,184,115,209,82,242,57,286,33,332,18,379,11,458,11,505,18,550,34,595,57,624,87,645,119,656,157,656,221,599,257,174,257]],
      cover:[rect(198,0,204,258),rect(287,0,293,258),rect(372,0,378,258),rect(455,0,460,258),rect(538,0,544,258),rect(629,0,635,258),rect(168,55,661,61)]},
    12:{sky:[rect(260,74,608,275)],cover:[rect(260,74,311,151),[254,272,254,239,281,232,274,183,353,140,362,149,366,275,346,275,345,161,293,191,303,231,319,240,319,263],rect(577,249,609,275)]},
    15:{sky:[[230,135,244,132,244,0,502,0,626,83,626,359,230,359]],
      cover:[rect(232,237,296,360),rect(295,261,570,281),rect(600,0,616,360)],
      near:[[245,0,508,0,626,85,626,357,832,390,832,466,0,466,0,412,230,382,230,140]],wind:.09,brightness:1.25},
    // Pax Repairs. The centre of the glazing is continuous. The top chain,
    // service droid, hanging lamp, suspended tools and sill are in the shop.
    16:{sky:[[230,64,273,61,284,44,310,53,335,57,363,56,397,44,412,45,414,39,475,39,
        475,52,465,75,469,81,500,88,500,209,480,209,480,197,433,197,433,207,396,207,
        396,199,363,199,363,184,341,184,341,173,310,173,310,183,281,183,281,193,271,193,
        271,199,244,199,244,193,217,193,217,168,230,161],
        rect(288,13,397,22),rect(414,13,496,22),[81,14,95,14,95,49,89,50,81,45],
        [104,14,124,14,112,39,104,48],[137,31,151,35,151,82,130,81,130,45]],
      cover:[[223,86,240,78,265,80,280,93,283,117,270,135,259,132,253,144,238,156,221,150],
        rect(230,41,237,200),rect(246,139,260,184),rect(218,40,229,97)],
      wind:.15,rate:1.18,brightness:2.12},
    17:{sky:[[461,151,94,107]],cover:[rect(457,39,465,263),rect(364,158,558,165),rect(365,227,405,264)]},
    18:{sky:[[229,164,293,119,293,85,326,85,326,277,271,277,271,215,229,208],
        rect(335,84,472,127),rect(347,153,460,256),rect(347,264,460,361),
        [480,86,695,86,695,146,654,161,643,219,660,276,480,276]],
      cover:[rect(447,242,461,281)]},
    20:{sky:[rect(0,113,18,250),rect(121,113,286,254),rect(345,111,397,246),rect(443,111,495,246),rect(558,114,721,254)],
      cover:[rect(122,148,286,154),rect(137,113,180,123),rect(200,113,233,123),rect(255,113,287,123),rect(559,114,578,123),rect(607,114,644,123),rect(675,114,712,123)],wind:.26},
    21:{sky:[[0,2,51,24,51,250,0,250],[86,2,157,46,157,250,86,250],[187,61,225,77,225,248,187,248]],
      cover:[rect(17,0,23,250),rect(130,20,136,251),rect(202,60,207,249),
        [0,108,53,123,53,130,0,116],[86,45,158,83,158,91,86,54],
        [0,191,225,212,225,219,0,199],[186,157,224,166,224,172,186,164]],wind:.22},
    24:{sky:[arch(321,49,39,266),arch(435,49,40,266),arch(552,49,41,266)],
      cover:[rect(275,46,600,54),rect(275,136,600,144),rect(524,228,598,270)],rate:1.04,brightness:1.7},
    25:{sky:[[279,131,300,104,611,104,611,205,279,205]],
      cover:[rect(377,98,397,145),rect(487,98,511,145),rect(582,98,605,145),
        rect(355,99,361,206),rect(422,100,429,206),rect(503,100,519,206),rect(584,101,588,206)],
      wind:.145,rate:1.28,brightness:2.05},
    29:{sky:[[80,121,99,96,132,78,185,41,269,29,456,21,572,26,635,39,635,197,625,198,625,267,80,267]],
      cover:[rect(79,35,180,270),rect(208,23,216,269),rect(282,22,302,269),rect(366,18,375,269),
        rect(440,18,450,269),rect(514,18,522,66),rect(580,22,587,66),rect(604,20,623,270),
        rect(78,101,289,111),rect(178,157,285,168),rect(177,211,445,221),rect(302,79,449,88),
        rect(446,60,604,68),rect(622,80,635,90),rect(178,242,208,262)],wind:.17,rate:1.13,brightness:1.8},
    30:{sky:[arch(280,66,47,190),arch(415,66,47,190),arch(550,66,46,190)],
      cover:[rect(228,62,605,70),rect(228,147,605,155),rect(277,23,284,194),
        rect(410,23,418,194),rect(546,23,554,194)],rate:1.06,brightness:1.72},
    22:{sky:[[0,9,47,19,40,77,0,71],[54,21,181,40,173,100,52,84],[187,42,278,55,273,111,179,101],
        [51,91,169,108,167,122,51,115],[178,109,272,119,261,227,245,227,231,127,178,122],
        [294,57,381,55,380,112,289,112],[288,120,380,120,378,228,275,228],
        rect(389,55,559,113),rect(388,120,565,228),
        [574,53,675,31,684,94,580,109],[580,116,686,102,696,212,680,231,586,228],
        [686,29,770,11,784,81,693,94],[696,103,785,90,807,226,703,210],
        [780,9,832,0,832,73,793,80],[796,88,832,79,832,224,818,224]],
      cover:[[70,87,89,29,127,31,162,69,159,83,78,87],rect(96,20,108,37),rect(361,191,378,231),rect(406,191,423,232),rect(456,190,473,232),rect(505,190,524,232),rect(639,211,674,233)],wind:.32}
  };
  function trace(c,regions){
    c.beginPath();
    for(const shape of regions){
      if(shape.length===4){
        c.moveTo(shape[0]+shape[2],shape[1]);c.ellipse(...shape,0,0,2*Math.PI)
      }else{
        c.moveTo(shape[0],shape[1]);
        for(let i=2;i<shape.length;i+=2)c.lineTo(shape[i],shape[i+1])
      }
      c.closePath()
    }
  }
  function clip(c,field,near){
    trace(c,near?field.near:field.sky);c.clip();
    // Intersect cut-outs separately so two crossing bars stay opaque.
    if(!near&&field.cover)for(const shape of field.cover){trace(c,[all,shape]);c.clip('evenodd')}
  }
  // Reject streaks well outside the window before issuing canvas commands.
  // The actual clipping path still handles all edges and occluders.
  const limits=new Map();
  function bounds(shapes){
    if(limits.has(shapes))return limits.get(shapes);
    let l=W,r=0,t=H,b=0;
    for(let points of shapes){
      if(points.length===4){
        const [x,y,rx,ry]=points;points=[x-rx,y-ry,x+rx,y+ry]
      }
      for(let i=0;i<points.length;i+=2){
        l=Math.min(l,points[i]);r=Math.max(r,points[i]);
        t=Math.min(t,points[i+1]);b=Math.max(b,points[i+1])
      }
    }
    const box=[l-3,r+12,t,b];
    limits.set(shapes,box);return box
  }
  const tiles=[0,3,4,8,9,11,15,16,17,18,20,21,22,"rain",24,25,29,30];
  // Composite once at source resolution. The second buffer is reserved for
  // thumbnails, so opening the map never evicts or alters the active view.
  // No readback of local files, so file:// works too.
  let current,preview;
  function layer(){
    const el=document.createElement('canvas');el.width=W;el.height=H;
    const c=el.getContext('2d');c.imageSmoothingEnabled=false;return c
  }
  function separate(id,source,atlas,small=false){
    const i=tiles.indexOf(id);
    if(i<0||!atlas.naturalWidth)return source;
    const base=small?(preview??=layer()):(current??=layer());
    base.drawImage(source,0,0,W,H);
    base.drawImage(atlas,i%4*W,Math.floor(i/4)*H,W,H,0,0,W,H);
    return base.canvas
  }

  // Wet pavement bands, in perspective: [y, left edge, right edge].
  // Impacts are behind Vale and never placed on counters, benches or walls.
  const pavement={
    1:[[246,424,508],[268,414,522],[287,342,524],[311,341,524],[355,341,612],[411,341,739],[453,341,797]],
    3:[[337,350,523],[380,350,691]],
    9:[[365,335,492],[407,274,492],[454,247,775]],
    10:[[364,333,644],[405,312,677],[454,276,729]],
    15:[[318,378,525],[370,316,570],[403,229,702],[454,114,771]]
  };
  // Pixel steps follow the wind, with a brighter leading edge. The speed is
  // in world pixels per second and does not change with the size of a pane.
  let seed=873;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const drops=Array.from({length:600},()=>[W*rand(),rand(),rand(),rand()]);
  // The viewer is out in the rain, in front of both awnings. These drops
  // cross the entire frame and land below it, never on a shelf or a door.
  const frontCount=136;
  const frontDrops=Array.from({length:frontCount},(_,i)=>{
    const depth=rand();
    return {start:(i+rand())*W/frontCount,phase:rand(),speed:735+depth*295,
      length:Math.round(25+depth*16),wide:depth>.24,light:.58+.30*rand()}
  });
  // The same front moves through every district. Keep the integrated motion
  // of each drop continuous as wind and density change. Half the drops
  // form the steady rain and the rest fade in and out with the showers.
  function front(t){
    const gust=Math.sin(t*.107+.74)*.68+Math.sin(t*.315+.7)*.32;
    return {strength:.79+.39*gust,wind:.025*gust+.009*Math.sin(t*.83)}
  }
  function marketForeground(c,t,wind,strength){
    const height=c.canvas.height,width=W+8;
    c.save();
    c.fillStyle='#ddf6ff';
    const step=Math.round(1/wind);
    for(const d of frontDrops){
      // Fall at a fixed velocity, even on a small screen. Wrap offscreen
      // so the start of the next trail is never visible mid-frame.
      const light=Math.min(1,d.light*(.47+.53*strength));
      const span=height+d.length,fall=t*d.speed;
      const y=Math.floor((d.phase*span+fall)%span)-d.length;
      const x=Math.floor(((d.start-fall*fields[1].wind)%width+width)%width);
      for(let j=0;j<d.length;j+=step){
        const k=j/d.length;
        c.globalAlpha=light*(.23+.72*k);
        c.fillRect(x-Math.floor(j/step),y+j,d.wide&&k>.23?2:1,Math.min(step,d.length-j))
      }
      c.globalAlpha=light;
      c.fillRect(x-Math.floor((d.length-1)/step),y+d.length-2,d.wide?2:1,2)
    }
    c.restore()
  }
  function impacts(c,id,t,wind){
    const lane=pavement[id];
    if(!lane)return;
    const start=lane[0][0],span=lane.at(-1)[0]-start;
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<(id===1?46:17);i++){
      const [u,v,phase,d]=drops[i+id*13];
      // Include the last part of the fall in the cycle of its landing.
      const clock=t/(.73+.63*d)+phase,cycle=Math.floor(clock+.09),p=clock-cycle;
      if(p>.48)continue;
      const depth=(v+cycle*.38197)%1,y=Math.round(start+span*depth);
      const j=lane.findIndex(([row],k)=>k>0&&row>=y);
      const [y0,l0,r0]=lane[j-1],[y1,l1,r1]=lane[j],q=(y-y0)/(y1-y0);
      const l=l0+(l1-l0)*q,r=r0+(r1-r0)*q;
      const x=Math.round(l+(r-l)*((u+cycle*.61803)%1));
      const color=id===1&&i%3===0?'#ff9aca':'#a0ddff';
      c.fillStyle=c.strokeStyle=color;
      if(p<0){
        const h=Math.round(-p*510);
        c.globalAlpha=.42;
        c.fillRect(x+Math.round(h*wind),y-h-5,1,6);
        continue
      }
      const spread=p/.48,radius=(1+spread*13)*(.52+depth*.65);
      c.globalAlpha=(1-spread)*(.32+depth*.22);
      c.beginPath();c.ellipse(x,y,radius,.55+radius*.2,0,0,Math.PI*2);c.stroke();
      if(p<.16){
        const a=p/.16,dy=Math.round(4*a*(1-a)*(2+depth*4));
        for(const side of [-1,1])c.fillRect(x+side*Math.round(a*6),y-dy,1,2)
      }
    }
    c.restore()
  }
  // Slow rivulets on the outer face of the glass, in front of the traffic.
  // Each catches the city lights briefly, leaves a thin track and fades.
  function windowBeads(c,t,left=231,top=42,width=265,height=124){
    c.save();
    for(let i=0;i<31;i++){
      const [u,v,phase,d]=drops[81+i];
      const cycle=t/(2.2+3.1*d)+phase,p=cycle%1;
      const x=Math.floor(left+((u/W+.37*Math.floor(cycle))%1)*width);
      const y=Math.floor(top+v*height+(18+d*33)*p*p);
      const light=Math.sin(p*Math.PI)*(.38+d*.4);
      const size=2+Math.floor(p*(5+19*d));
      c.fillStyle=x>330&&x<372?'#ffc2f5':'#b3e4ff';
      c.globalAlpha=light*.31;c.fillRect(x,y-size,1,size);
      c.globalAlpha=light;c.fillRect(x,y,1,2);
      c.globalAlpha=light*.58;c.fillRect(x+1,y+1,1,1);
      c.fillStyle='#061335';c.fillRect(x+1,y-1,1,2)
    }
    c.restore()
  }
  const paneBeads={8:[341,65,215,155],16:[],17:[366,40,190,170],18:[336,87,358,146],
    21:[0,54,221,157],24:[278,31,316,204],25:[278,103,333,70],29:[185,36,420,201],30:[231,42,368,113]};
  function paint(c,id,t,near=false){
    const field=fields[id];
    if(!field||(near&&!field.near))return;
    const height=c.canvas.height;
    c.save();c.scale(1,height/H);
    const air=front(t),town=!!field.near,wind=(field.wind??.085)+air.wind;
    // Clip the last stretch of a drop too, so no distant splash crosses a cabinet.
    clip(c,field,near);
    if(!near)impacts(c,id,t,wind);
    c.scale(1,H/height);
    const market=id===1;
    const density=near?(market?165:78):town?440:505;
    const full=density*(field.rate||1),count=Math.ceil(full*(.65+.35*air.strength));
    const offset=id==='rain'?0:id*71;
    const [left,right,top,bottom]=bounds(near?field.near:field.sky);
    const low=top*height/H-30,high=bottom*height/H+1;
    c.fillStyle=id==='rain'?'#ffc9ce':id===3||id===4?'#eadfff':market&&near?'#e1faff':'#c3eaff';
    const step=Math.round(1/wind);
    for(let i=0;i<count;i++){
      const [x0,phase,depth,s]=drops[(i+offset+(near?472:0))%drops.length];
      const speed=(near?506:town?264:206)+depth*(near?270:214);
      const y=Math.floor(((phase+t*speed/(height+19))%1)*(height+19))-18;
      const x=Math.floor((x0+W-y*wind)%W);
      if(x<left||x>right||y<low||y>high)continue;
      const len=Math.round((near?10:4)+depth*(near?11:7)+(market?(near?6:3):id===16?4:0));
      const fade=Math.min(1,(count-i)/12);
      const alpha=Math.min(1,((near?.14:.09)+s*(near?.27:.2))*(field.brightness||1)*air.strength*fade);
      // Broader tips still read as drops when the canvas is scaled down.
      const wide=(near&&market&&depth>.56)||(id===16&&depth>.81);
      c.globalAlpha=alpha*.64;
      for(let j=0;j<len;j+=step){
        if(wide&&j>=step)c.globalAlpha=alpha*.83;
        c.fillRect(x-Math.floor(j/step),y+j,wide&&j>=step?2:1,Math.min(step,len-j))
      }
      c.globalAlpha=alpha;
      c.fillRect(x-Math.floor((len-1)/step),y+len-1,wide?2:1,1)
    }
    if(paneBeads[id]){
      c.scale(1,height/H);
      windowBeads(c,t,...paneBeads[id])
    }
    c.restore();
    // The street masks end here. The HUD is drawn above the scene canvas.
    if(market&&near)marketForeground(c,t,wind,air.strength)
  }
  return {W,H,fields,clip,tiles,separate,paint}
})();
if(typeof module!=='undefined')module.exports=weather;
