'use strict';
// A single offscreen figure serves both the actor and his reflection.
// Use 248-unit costume coordinates. The two boots follow fixed floor marks.
const gait=(()=>{

const ink='#070711',steel='#282b39',rust='#a55050',blue='#405869';
let canvas,c;
const unit=v=>Math.min(1,Math.max(0,v));
const ease=t=>unit(t)**2*(3-2*unit(t));
function plan(distance,step,at=0,previous=[0]){
  // Keep the current landing when the player clicks farther along the lane.
  const path=previous.filter((x,i)=>i===0||previous[i-1]<at&&x<distance);
  const start=path.at(-1),left=distance-start;
  const count=Math.max(1,Math.round(left/step),Math.ceil(left/(1.10*step)));
  for(let i=1;i<count;i++)path.push(start+left*i/count);
  path.push(distance);
  return path
}
function progress(path,distance){
  const i=path.findIndex(x=>x>distance);
  return i<1?path.length-1:i-1+(distance-path[i-1])/(path[i]-path[i-1])
}
function mark(path,index,near,scale){
  const n=path.length-1;
  return path[Math.max(0,Math.min(index,n))]+(near?-1:1)*scale*(index<=0||index>=n?9:2)
}
function foot(path,s,distance,scale,near){
  // In each two-step cycle the heel lands at 0. The toe stays grounded
  // until 1.15, including a short overlap with the opposite heel.
  const n=path.length-1,u=(s+(near?1.5:.5))%2,j=Math.round(s+.5-u);
  const a=mark(path,j,near,scale),b=mark(path,j+2,near,scale);
  const start=j<0,end=j+2>n;
  const v=unit((u-(start?1.5:1.15))/(start ? .5 : end ? .35 : .85));
  const reach=ease(v+(start||end?0:.24*v*(1-v)));
  const stride=unit((b-a)/(scale*(start||end?88:176)));
  const landing=k=>k>0&&k<=n?unit((path[k]-path[k-1])/(88*scale)):0;
  // Settle onto the sole, then rotate around the ball. Only the free boot
  // clears the pavement. The ankle follows the rotation of its support.
  const heel=-.16*(1-ease(u/.23))*landing(j);
  const push=j<n&&j>=0 ? .48*ease((u-.77)/.43)*(1-ease(v/.62)):0;
  const swing=start ? .15*Math.sin(Math.PI*v):0;
  const tilt=heel+(push+swing)*stride-.16*ease((v-.41)/.36)*landing(j+2);
  const axis=tilt>0?27:-11;
  const lift=(start||end?4.8:6.8)*stride*Math.sin(Math.PI*v)**2;
  const x=126+(a+(b-a)*reach-distance)/scale+axis*(1-Math.cos(tilt))+15*Math.sin(tilt);
  const y=232+15*(1-Math.cos(tilt))-axis*Math.sin(tilt)-lift;
  return {x,y,tilt}
}
function poly(col,...p){
  c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();c.fillStyle=col;c.fill()
}
function place(x,y,a,fn){c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
function source(im,...p){
  c.save();c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.clip();c.drawImage(im,0,0);c.restore()
}
function leg(im,near,boot,bob,weight){
  const {x,y,tilt}=boot,hip=126+(near?-1:1)*(9-6*weight),belt=119+bob;
  const dx=x-hip,dy=y-belt,dist=Math.hypot(dx,dy);
  // Soften the transition to full extension so the knee never snaps straight.
  const slack=(56.5+1.6*weight)**2-(dist/2)**2;
  const bend=Math.sqrt((slack+Math.hypot(slack,88))*.5);
  const kx=(hip+x)*.5+bend*dy/dist,ky=(belt+y)*.5-bend*dx/dist;
  const lit=near?steel:'#171721',shade=near?'#151521':'#0e0e17';
  function segment(a,b,d,e,thigh){
    place(a,b,-Math.atan2(d-a,e-b),()=>{
      const L=Math.hypot(d-a,e-b);
      c.scale(thigh?1:.81,L/60);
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
    // Keep the laces, toe and cuff of the resting sprite on the leading leg.
    if(near){
      c.translate(-113,-232);
      source(im,101,214,121,214,121,229,126,235,137,239,139,248,99,248);
      return
    }
    poly(ink,-11,-18,9,-18,10,-8,17,-2,24,0,27,6,27,15,-11,15,-12,5);
    poly(lit,-8,-14,7,-15,6,-6,15,0,22,2,24,7,5,7,-1,3,-8,2);
    poly('#12131e',-5,-14,7,-12,8,-6,17,1,7,2,3,-2,-6,-2);
    poly('#353647',-8,5,0,6,8,9,24,9,24,11,8,11,-1,8,-8,9);
    poly(near?'#566979':'#33424d',11,3,22,3,23,5,8,5);
    if(near)poly(rust,-9,-11,-6,-13,-7,2,-6,9,-9,9)
  })
}
function draw(im,path,distance,scale){
  if(!canvas){
    canvas=document.createElement('canvas');canvas.width=canvas.height=256;
    c=canvas.getContext('2d');c.imageSmoothingEnabled=false
  }
  c.clearRect(0,0,256,256);
  const s=progress(path,distance),n=path.length-1;
  const weight=ease(Math.min(s,n-s)/.52)*unit(path[n]/(88*scale*n));
  const phase=s+1.5,cos=weight*Math.cos(phase*Math.PI-.14),sin=weight*Math.sin(phase*Math.PI);
  // Lowest just after heel contact, highest as the other leg passes.
  const bob=weight*1.6*Math.cos(phase*2*Math.PI-.72);
  c.save();
  const tail=98-16*weight+4*sin+2*cos;
  // Back panel and opposite arm behind the legs.
  poly(ink,109,91,144,99,150,129,140+13*cos,179,98,174,tail-5,181);
  poly('#17222d',135,106,144,118,139+13*cos,172,124,165);
  poly('#3b6674',143,117,146,118,141+13*cos,171,139+13*cos,168);
  function arm(near){
    const sign=near?1:-1;
    place(near?114:138,55+bob,sign*.305*cos+.046*weight,()=>{
      if(!near){
        poly(ink,-9,-3,8,-6,12,43,6,47,-11,43);
        poly('#202a37',0,1,6,4,9,41,-2,39);
        poly(blue,5,2,8,3,11,34,9,32)
      }
      place(2,32,-.195*weight+.075*sign*cos,()=>{
        if(near){
          c.translate(-116,-87);
          source(im,103,84,119,84,123,91,128,116,132,123,129,144,119,145,112,139,112,125,108,124,109,115,98,91)
        }else{
          poly(ink,-10,-1,10,-3,10,34,12,48,5,55,-5,55,-9,50,-8,35);
          poly('#171f2a',-7,1,7,1,7,30,-6,32);
          poly(blue,7,0,9,6,8,31,6,28);
          poly('#82514a',-5,36,6,35,9,45,5,51,-3,50,-5,46);
          poly('#c98a67',1,37,6,36,7,45,4,44);
          poly(ink,-8,30,9,28,10,35,-7,37);
          poly('#334153',-6,31,6,30,6,33,-5,34);
          for(let x=-3;x<=3;x+=3)poly('#4d3037',x,45,x+1,47,x+1,51,x,50)
        }
      })
    })
  }
  c.save();c.globalAlpha=weight;arm(false);c.restore();
  for(const near of [false,true])leg(im,near,foot(path,s,distance,scale,near),bob,weight);
  c.save();c.translate(0,bob);
  // Split overcoat, with delayed motion in the weighted lower edge.
  const hem=146-16*weight+6*cos-3*sin;
  poly(ink,103,86,149,88,147,118,hem,198,tail+7,189,tail-8,181,89,145,99,111);
  poly('#171b29',105,99,146,100,142,120,hem-3,194,tail+4,184,tail-3,180,94,141);
  poly('#292f40',118,103,138,104,121,136,tail+9,185,tail+1,181,96,152);
  poly('#303747',142,106,143,122,hem-4,193,hem-23,189,122,147);
  poly('#111420',127,131,hem-23,190,hem-35,186);
  poly('#b35654',104,103,107,105,98,142,tail+2,180,tail-4,178,94,140);
  poly('#e89175',104,112,103,124,94,149,97,135);
  poly('#476372',146,109,147,111,hem-2,182,hem-4,182);
  // A small forward weight shift follows acceleration without tilting the feet.
  c.translate(2*weight,0);
  source(im,96,0,159,0,157,110,141,108,137,104,106,104,109,62,97,53);
  c.restore();
  place(114+2*weight,55+bob,.305*cos+.046*weight,()=>{
    c.translate(-114,-55);source(im,96,59,105,49,114,45,122,53,124,77,122,89,110,96,99,87,97,68)
  });
  arm(true);c.restore();
  return canvas
}
return {plan,progress,mark,foot,draw}
})();
