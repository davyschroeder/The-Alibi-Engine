// Developer-only analysis of rain strokes in the original plates. Rebuild the
// alpha atlas with node tools/weather.cjs after changing the room artwork.
// Requires sharp and @napi-rs/canvas. The shipped game needs neither.
const path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const sharp=require('sharp');
const {W,H,clip,fields,tiles}=require('../weather.js');
const root=path.join(__dirname,'..','assets');
const area=W*H;

// A highlight on a vertical mullion is a poor rain candidate. Look for an
// isolated peak against *both* neighbours along several rows of a fall line.
// Colour and slope gates keep the analysis off signs, lamp posts and wires.
function sample(data,coverage,room){
  const light=new Float32Array(area),ridge=new Float32Array(area),weight=new Uint8Array(area);
  const title=room==='rain',angled=[20,21,22].includes(room);
  const threshold=title?6:room===1?10:room===3?9:7;
  for(let i=0;i<area;i++){
    const [r,g,b]=[data[i*4],data[i*4+1],data[i*4+2]];
    light[i]=.25*r+.45*g+.30*b
  }
  for(let i=2;i<area-2;i++){
    if(!coverage[4*i+3])continue;
    const r=data[4*i],g=data[4*i+1],b=data[4*i+2];
    const x=i%W,y=Math.floor(i/W);
    if(x<2||x>=W-2)continue;
    if(title){
      if(!((x>300&&x<375&&y<55)||(x>445&&x<496&&y<47)||
        (x>594&&x<811&&y<101)||(x>606&&x<806&&y>195)))continue;
      if(r>b+4||g>b)continue
    }else if(r>b+22||g>b+32||r>g+(room===3?57:38))continue;
    if(room===15&&x<166&&y>128&&y<267)continue;
    if(room===1&&x<150&&y>152&&y<270)continue;
    if(room===3&&x<327&&y>279&&y<349)continue;
    if(room===9&&((x-645)**2/86**2+(y-134)**2/115**2)<1)continue;
    const a=Math.min(light[i-2],light[i-1]),z=Math.min(light[i+2],light[i+1]);
    const peak=light[i]-.72*Math.max(a,z)-.14*(a+z);
    if(peak<=threshold*.42)continue;
    ridge[i]=Math.min(1.6,peak/(threshold*1.6))
  }
  const slopes=angled?[.15,.25,.35]:[0];
  const fall=slopes.map(s=>Array.from({length:11},(_,k)=>(k-5)*W-Math.round((k-5)*s)));
  for(let i=4;i<area-4;i++){
    const v=ridge[i];if(!v)continue;
    let support=0;
    for(const offsets of fall){
      let score=0;
      for(const d of offsets){
        const j=i+d;
        if(j>0&&j<area-1)score+=Math.min(1,Math.max(ridge[j],.78*ridge[j-1],.78*ridge[j+1]))
      }
      support=Math.max(support,score)
    }
    const a=Math.min(1,Math.max(0,(support-(title?6:3.75))/2.4))*Math.min(1,v*1.4);
    const l=light[i-1],r=light[i+1],u=light[i-2],w=light[i+2];
    const left=Math.min(l,u),right=Math.min(r,w);
    const base=.62*Math.max(left,right)+.19*(left+right);
    const bg=Math.min(light[i],base+Math.min((Math.max(l-left,0)+Math.max(r-right,0))*.15,4));
    const opacity=a*Math.max(0,1-(bg+1)/light[i]);
    weight[i]=Math.round(opacity*15)*17
  }
  if(room===22){
    // Isolate the original flash between the two transmission pylons.
    for(let y=53;y<114;y++)for(let x=416;x<514;x++){
      const i=y*W+x;
      const limit=70+29*Math.exp(-((x-478)**2+(y-81)**2)/1500);
      if(light[i]>limit)weight[i]=Math.max(weight[i],Math.round((1-limit/light[i])*255))
    }
  }
  return weight
}
(async()=>{
  const atlas=Buffer.alloc(area*4*4*4);
  for(const [index,n] of tiles.entries()){
    const source=await loadImage(path.join(root,n+'.webp'));
    const c=createCanvas(W,H).getContext('2d');
    c.imageSmoothingEnabled=false;c.drawImage(source,0,0,W,H);
    const rgb=c.getImageData(0,0,W,H).data;
    c.clearRect(0,0,W,H);
    // Streaks in the original outdoor plates can reach under roofs. The
    // animated pass observes the stricter silhouettes in weather.js.
    if(!fields[n].near)clip(c,fields[n],false);
    c.fillRect(0,0,W,H);
    const coverage=c.getImageData(0,0,W,H).data;
    const alpha=sample(rgb,coverage,n);
    let sum=0;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const a=alpha[y*W+x];
      const p=((Math.floor(index/4)*H+y)*W*4+index%4*W+x)*4;
      // Tint the intense white core of the bolt to match the surrounding
      // clouds when its emissive layer is off.
      if(n===22&&x>=416&&x<514&&y>=53&&y<114&&a>0){
        const q=(y*W+x)*4;
        const t=Math.max(0,Math.min(1,(rgb[q]-55)/32));
        const d=Math.round(11*Math.exp(-((x-478)**2+(y-81)**2)/1050))+(x*y%5);
        atlas[p]=47+d;atlas[p+1]=65+d;atlas[p+2]=120+d;
        atlas[p+3]=Math.round(255*t)
      }else atlas[p+3]=a;
      sum+=a/255
    }
    console.log(n,Math.round(sum)+' pixels')
  }
  const out=await sharp(atlas,{raw:{width:W*4,height:H*4,channels:4}}).webp({lossless:true,effort:5}).toFile(path.join(root,'weather.webp'));
  console.log(out.size+' bytes')
})();
