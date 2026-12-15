'use strict';
// Silhouettes in the plates' 832 × 466 coordinate system. Small arrays are
// ellipses, longer ones are polygons. Each room has one continuous rain field
// behind all the panes, so drops keep their speed as they cross glazing bars.
const weather=(()=>{
  const W=832,H=466,rect=(l,t,r,b)=>[l,t,r,t,r,b,l,b],all=rect(0,0,W,H);
  const fields={
    rain:{sky:[all],wind:.09,rate:.76},
    0:{sky:[rect(244,69,344,217),rect(359,36,539,217),rect(545,64,646,217)],
      cover:[rect(284,68,290,217),rect(243,130,345,136),rect(517,130,646,135),
        rect(302,187,386,218),rect(244,195,275,218),rect(397,207,415,218),
        [451,219,451,177,461,171,514,171,534,190,523,219],
        [544,109,586,117,612,88,646,84,646,217,585,217,593,168,545,137]]},
    // The noodle counter and its stools are under the striped canopy.
    1:{sky:[[323,0,635,0,526,137,525,170,563,197,560,253,532,257,535,306,579,325,738,407,832,434,832,466,322,466,322,271,388,237,390,185,323,147]],
      near:[[329,118,523,118,571,239,534,253,535,308,586,329,790,424,832,427,832,466,323,466]],wind:.055},
    3:{sky:[rect(0,87,20,245),rect(68,138,303,246),[318,61,721,61,721,306,342,306,342,274,318,274],rect(774,52,832,162)],
      cover:[rect(245,136,260,246),rect(88,136,107,246),rect(358,60,452,75),rect(630,60,722,75)],
      near:[[320,56,721,56,721,387,342,387,342,276,320,276]],wind:.04},
    4:{sky:[rect(281,77,410,231),rect(415,77,521,231),rect(526,77,598,226)]},
    8:{sky:[[446,166,106,104]]},
    9:{sky:[all],cover:[[548,229,541,219,572,130,591,101,626,98,608,55,641,16,683,16,720,70,711,117,689,232,731,337,545,337],
      [0,0,248,0,328,113,302,223,302,356,0,418],rect(725,165,828,357)],
      near:[all],wind:.055},
    10:{sky:[[287,0,752,0,752,94,692,199,656,253,635,331,294,330]],
      near:[[289,0,745,0,680,241,689,362,832,398,832,466,231,466,302,305]],wind:.135,rate:.56},
    11:{sky:[[171,225,171,157,184,115,209,82,242,57,286,33,332,18,379,11,458,11,505,18,550,34,595,57,624,87,645,119,656,157,656,221,599,257,174,257]],
      cover:[rect(198,0,204,258),rect(287,0,293,258),rect(372,0,378,258),rect(455,0,460,258),rect(538,0,544,258),rect(629,0,635,258),rect(168,55,661,61)]},
    12:{sky:[rect(260,74,608,275)],cover:[rect(260,74,311,151),[254,272,254,239,281,232,274,183,353,140,362,149,366,275,346,275,345,161,293,191,303,231,319,240,319,263],rect(577,249,609,275)]},
    15:{sky:[[230,135,244,132,244,0,502,0,626,83,626,359,230,359]],
      cover:[rect(232,237,296,360),rect(295,261,570,281),rect(600,0,616,360)],
      near:[[245,0,508,0,626,85,626,357,832,390,832,466,0,466,0,412,230,382,230,140]],wind:.09},
    16:{sky:[[283,54,395,54,411,39,475,39,466,77,499,87,499,198,397,198,391,176,278,176]],
      cover:[[364,95,420,93,460,121,404,120,364,108]]},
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
  const tiles=[0,3,4,8,9,11,15,16,17,18,20,21,22,"rain"];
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

  // Pixel steps follow the wind, with a brighter leading edge. The speed is
  // in world pixels per second and does not change with the size of a pane.
  let seed=873;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const drops=Array.from({length:600},()=>[W*rand(),rand(),rand(),rand()]);
  function paint(c,id,t,near=false){
    const field=fields[id];
    if(!field||(near&&!field.near))return;
    const height=c.canvas.height;
    c.save();c.scale(1,height/H);
    clip(c,field,near);c.scale(1,H/height);
    const town=!!field.near,wind=(field.wind??.085)+.022*Math.sin(t*.91);
    const count=Math.floor((near?78:town?440:505)*(field.rate||1));
    const offset=id==='rain'?0:id*71;
    c.fillStyle=id==='rain'?'#ffc9ce':id===3||id===4?'#eadfff':'#c3eaff';
    const step=Math.round(1/wind);
    for(let i=0;i<count;i++){
      const [x0,phase,depth,s]=drops[(i+offset+(near?472:0))%drops.length];
      const speed=(near?506:town?264:206)+depth*(near?270:214);
      const y=Math.floor(((phase+t*speed/(height+19))%1)*(height+19))-18;
      const x=Math.floor((x0+W-y*wind)%W);
      const len=Math.round((near?9:4)+depth*(near?9:7));
      const alpha=(near?.14:.09)+s*(near?.27:.2);
      c.globalAlpha=alpha*.64;
      for(let j=0;j<len;j+=step)c.fillRect(x-Math.floor(j/step),y+j,1,Math.min(step,len-j));
      c.globalAlpha=alpha;
      c.fillRect(x-Math.floor((len-1)/step),y+len-1,1,1)
    }
    c.restore()
  }
  return {W,H,fields,clip,tiles,separate,paint}
})();
if(typeof module!=='undefined')module.exports=weather;
