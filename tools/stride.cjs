// Bake three amplitudes of each of the 24 poses at half resolution, preserving the pixel clusters in Vale's
// original clothing. The runtime samples one 176-pixel cycle by distance.
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const sharp=require('sharp'),path=require('node:path');
const asset=name=>path.join(__dirname,'..','assets',name+'.webp');
const sheet=createCanvas(6*128,12*128),c=sheet.getContext('2d');
const ink='#070711',steel='#282b39',rust='#a55050',blue='#405869';
function poly(col,...p){
  c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();c.fillStyle=col;c.fill()
}
function place(x,y,a,fn){c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
function source(im,...p){
  c.save();c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.clip();c.drawImage(im,0,0);c.restore()
}
function leg(near,phase,bob,weight){
  const u=(phase+(near?0:1))%2,v=Math.max(0,u-1);
  // One planted sole travels back at the same rate the body advances.
  // The passing foot folds behind the knee and extends ahead for heel strike.
  const hipOffset=(near?-1:1)*(10-6*weight);
  const x=126+hipOffset+weight*(u<=1?44-u*88:-44+88*v-15*Math.sin(2*Math.PI*v));
  const lift=weight*24*Math.sin(v*Math.PI)*(1.12-.43*v);
  const tilt=weight*(.46*Math.sin(v*2*Math.PI)+.3*Math.max(0,v-.6));
  const y=232-lift,hip=126+hipOffset,belt=119+bob;
  const dx=x-hip,dy=y-belt,dist=Math.hypot(dx,dy);
  const bend=Math.sqrt(Math.max(0,(56.5+3.2*weight)**2-(dist/2)**2));
  const kx=(hip+x)*.5+bend*dy/dist,ky=(belt+y)*.5-bend*dx/dist;
  const lit=near?steel:'#171721',shade=near?'#151521':'#0e0e17';
  function segment(a,b,d,e,thigh){
    place(a,b,-Math.atan2(d-a,e-b),()=>{
      const L=Math.hypot(d-a,e-b);
      c.scale(1,L/60);
      poly(ink,-15,-9,14,-9,15,29,12,46,15,54,10,68,-11,68,-14,57,-12,49);
      poly(shade,-11,-5,11,-4,10,37,8,50,12,57,9,62,-8,64,-10,57,-7,51,-11,43);
      poly(lit,-9,2,6,3,7,30,-5,43,9,38,8,43,-6,51,3,54,-8,60,-10,56,-8,46);
      poly(ink,-9,41,9,32,1,39,9,39,-7,45);
      if(!thigh){
        poly('#181823',-10,32,9,30,10,40,-9,43);
        poly(ink,-12,35,11,32,12,37,-12,40);
        poly(lit,-9,36,6,34,6,36,-9,38);
        poly(near?rust:blue,-10,36,-6,35,-6,39,-10,40);
      }
      if(near)poly('#854451',-12,9,-10,8,-9,35,-10,49,-12,54,-11,38)
    })
  }
  segment(hip,belt,kx,ky,true);segment(kx,ky,x,y,false);
  place(x,y,tilt,()=>{
    poly(ink,-11,-18,9,-18,10,-8,17,-2,24,0,27,6,27,15,-11,15,-12,5);
    poly(lit,-8,-14,7,-15,6,-6,15,0,22,2,24,7,5,7,-1,3,-8,2);
    poly('#12131e',-5,-14,7,-12,8,-6,17,1,7,2,3,-2,-6,-2);
    poly('#353647',-8,5,0,6,8,9,24,9,24,11,8,11,-1,8,-8,9);
    poly(near?'#566979':'#33424d',11,3,22,3,23,5,8,5);
    if(near)poly(rust,-9,-11,-6,-13,-7,2,-6,9,-9,9)
  })
}
function draw(im,i){
  const weight=[1,.66,.29][Math.floor(i/24)];
  const phase=i%24/12,cos=weight*Math.cos(phase*Math.PI),sin=weight*Math.sin(phase*Math.PI);
  const bob=weight*2.3*Math.cos(phase*2*Math.PI-.58);
  c.save();c.translate(i%6*128,Math.floor(i/6)*128);c.scale(.5,.5);
  c.beginPath();c.rect(0,0,256,256);c.clip();c.imageSmoothingEnabled=false;
  const tail=97-21*weight+8*sin+4*cos;
  // Back panel and opposite arm behind the legs.
  poly(ink,109,91,144,99,150,129,140+13*cos,179,98,174,tail-5,181);
  poly('#17222d',135,106,144,118,139+13*cos,172,124,165);
  poly('#3b6674',143,117,146,118,141+13*cos,171,139+13*cos,168);
  function arm(near){
    const sign=near?1:-1;
    place(near?114:138,55+bob,sign*.49*cos+.065,()=>{
      if(!near){
        poly(ink,-9,-3,8,-6,12,43,6,47,-11,43);
        poly('#202a37',0,1,6,4,9,41,-2,39);
        poly(blue,5,2,8,3,11,34,9,32)
      }
      place(2,32,-.27+.11*sign*cos,()=>{
        if(near){
          c.translate(-116,-87);
          source(im,103,84,119,84,123,91,128,116,132,123,129,144,119,145,112,139,112,125,108,124,109,115,98,91)
        }else{
          poly(ink,-10,-1,10,-3,10,34,12,48,5,55,-5,55,-9,50,-8,35);
          poly('#171f2a',-7,1,7,1,7,30,-6,32);
          poly(blue,7,0,9,6,8,31,6,28);
          poly('#82514a',-5,36,6,35,9,45,5,51,-3,50,-5,46);
          poly('#c98a67',1,37,6,36,7,45,4,44)
        }
      })
    })
  }
  arm(false);leg(false,phase,bob,weight);leg(true,phase,bob,weight);
  c.save();c.translate(0,bob);
  // Split overcoat, with delayed motion in the weighted lower edge.
  const hem=137-9*weight+10*cos-5*sin;
  poly(ink,103,86,149,88,147,118,hem,198,tail+7,189,tail-8,181,89,145,99,111);
  poly('#171b29',105,99,146,100,142,120,hem-3,194,tail+4,184,tail-3,180,94,141);
  poly('#292f40',118,103,138,104,121,136,tail+9,185,tail+1,181,96,152);
  poly('#303747',142,106,143,122,hem-4,193,hem-23,189,122,147);
  poly('#111420',127,131,hem-23,190,hem-35,186);
  poly('#b35654',104,103,107,105,98,142,tail+2,180,tail-4,178,94,140);
  poly('#e89175',104,112,103,124,94,149,97,135);
  poly('#476372',146,109,147,111,hem-2,182,hem-4,182);
  source(im,96,0,159,0,157,110,141,108,137,104,106,104,109,62,97,53);
  c.restore();
  place(114,55+bob,.49*cos+.065,()=>{
    c.translate(-114,-55);source(im,96,59,105,49,114,45,122,53,124,77,122,89,110,96,99,87,97,68)
  });
  arm(true);c.restore()
}
(async()=>{
  const im=await loadImage(asset('vale'));
  for(let i=0;i<72;i++)draw(im,i);
  const raw=c.getImageData(0,0,sheet.width,sheet.height);
  for(let i=3;i<raw.data.length;i+=4)raw.data[i]=raw.data[i]<120?0:255;
  c.putImageData(raw,0,0);
  await sharp(sheet.toBuffer('image/png')).webp({lossless:true,effort:6}).toFile(asset('stride'))
})();
