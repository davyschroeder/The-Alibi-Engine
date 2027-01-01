'use strict';
// Procedural score and close effects, stereo field recordings and dialogue.
const sound = (() => {
  let ac, music, fx, rain, wind, talking=false, feedback, delay, next=0, step=0, mood=0, place=-1;
  const ambienceGain=.25; // About −12 dB on continuous rain and wind only.
  const hz=n=>440*2**((n-69)/12);
  function nodeGain(value,to) {
    const n=ac.createGain(); n.gain.value=value; n.connect(to); return n;
  }
  function tone(n,t,d,amp,type='sine',bus=fx,attack=.012,glide=0) {
    if(!ac)return;
    const osc=ac.createOscillator(), vol=nodeGain(0,bus);
    osc.type=type;osc.frequency.value=hz(n);
    if(glide)osc.frequency.exponentialRampToValueAtTime(hz(n+glide),t+d);
    vol.gain.setValueAtTime(0,t);
    vol.gain.linearRampToValueAtTime(amp,t+attack);
    vol.gain.exponentialRampToValueAtTime(.0001,t+d);
    osc.connect(vol);osc.start(t);osc.stop(t+d+.03);
  }
  // Room-specific stereo beds crossfade independently of the displays.
  const quay=[9,10,11,21,29,30],underground=[6,7,11,20,27,31],machines=[2,6,7,12,16,18,22,23,24,26,31];
  let bed,bedNodes=[],nextWeather=0,nextRoom=0,nextDetail=0,lastStorm=-Infinity;
  function pan(bus,x){
    if(!ac.createStereoPanner)return bus;
    const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,x));p.connect(bus);return p
  }
  function noise(type,frequency,q,bus){
    const src=ac.createBufferSource(),filter=ac.createBiquadFilter();
    src.buffer=wind;src.loop=true;filter.type=type;
    filter.frequency.value=frequency;filter.Q.value=q;
    src.connect(filter);filter.connect(bus);return src
  }
  function layer(freq,type,level,x=0){
    const src=noise(type,freq,.55,nodeGain(level,pan(bed,x)));
    src.playbackRate.value=.91+Math.random()*.17;
    src.start(ac.currentTime,Math.random()*4.7);bedNodes.push(src)
  }
  const samples=new Map();
  function decode(bytes){
    if(!ac)throw Error('Audio unavailable');
    return ac.decodeAudioData(bytes)
  }
  async function recorded(name,volume,loop=true,cutoff=0){
    const target=bed;
    try{
      if(!samples.has(name))samples.set(name,soundBytes(name+'.mp3').then(decode));
      const data=await samples.get(name);
      if(target!==bed||!ac)return;
      const src=ac.createBufferSource(),gain=nodeGain(0,target);
      src.buffer=data;src.loop=loop;
      if(cutoff){
        const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=cutoff;
        src.connect(filter);filter.connect(gain)
      }else src.connect(gain);
      gain.gain.setTargetAtTime(volume,ac.currentTime,.25);
      src.start(ac.currentTime,loop?Math.random()*data.duration:0);
      bedNodes.push(src);
      src.onended=()=>{bedNodes=bedNodes.filter(node=>node!==src)}
    }catch{
      samples.delete(name);
      if(name==='rail'&&target===bed)passing(target,ac.currentTime)
    }
  }
  function atmosphere(){
    if(!ac)return;
    const now=ac.currentTime;
    if(bed){
      bed.gain.setTargetAtTime(0,now,.19);
      for(const src of bedNodes)src.stop(now+1.3)
    }
    bedNodes=[];bed=nodeGain(0,rain);bed.gain.setTargetAtTime(1,now,.32);
    const field=weather.fields[place],exposed=place<0||field?.near;
    if(quay.includes(place))recorded('harbor',.80);
    if(underground.includes(place))recorded('reactor',place===7? .95:.50);
    if(field||place<0||[24,25,28,29,30].includes(place)){
      recorded('canopy',exposed? .92:.39,true,exposed?0:1450);
      for(const x of [-.68,.68]){
        layer(exposed?690:360,'lowpass',exposed? .12:.049,x);
        layer(exposed?3400:1500,'bandpass',exposed? .035:.011,x)
      }
    }
    if(quay.includes(place))layer(180,'lowpass',.23);
    if(machines.includes(place))layer(255,'bandpass',.064);
    if(place===15||place===22)layer(390,'lowpass',.13);
    if(place===4||place===19||place===14)layer(145,'lowpass',.038);
    nextWeather=now+.2;nextRoom=now+.8;nextDetail=now+3
  }
  function env(bus,t,a,attack,decay){
    const gain=nodeGain(0,bus),p=gain.gain;
    p.setValueAtTime(0,t);p.linearRampToValueAtTime(a,t+attack);
    p.exponentialRampToValueAtTime(.00001,t+attack+decay);return gain
  }
  function air(bus,t,f,a,len,attack=.006,q=.85){
    const s=noise('bandpass',f,q,env(bus,t,a,attack,len));
    s.start(t,Math.random()*4);s.stop(t+attack+len+.02)
  }
  function partial(bus,t,f,a,len,end=f,attack=.003){
    const osc=ac.createOscillator();osc.frequency.setValueAtTime(f,t);
    osc.frequency.exponentialRampToValueAtTime(end,t+len+attack);
    osc.connect(env(bus,t,a,attack,len));osc.start(t);osc.stop(t+len+attack+.015)
  }
  function metal(bus,t,pitch,v,decay){
    air(bus,t,1670,v*2.7,.068,.002);
    [1,2.38,4.14,6.52].forEach((ratio,i)=>{
      partial(bus,t,pitch*ratio,v/(1+i*1.35),decay/(1+i*.7))
    })
  }
  function water(bus,t,scale=1){
    const f=540+Math.random()*880;
    air(bus,t,f*2.2,.047*scale,.078,.002);
    partial(bus,t+.008,f*.66,.014*scale,.075,f*1.44,.004)
  }
  function tick(bus,t,pitch,volume){
    metal(bus,t,pitch,volume,.075);air(bus,t,4500,volume,.04,.002)
  }
  function passing(bus,t){
    const p=pan(bus,-.86);
    if(p!==bus){p.pan.setValueAtTime(-.86,t);p.pan.linearRampToValueAtTime(.86,t+3.1)}
    air(p,t,245,.16,3.8,1.52);air(p,t,1300,.036,2.75,1.24);
    partial(p,t,193,.027,3.6,119,1.38);
    for(let i=0;i<6;i++)for(const d of [0,.088])
      metal(p,t+.69+i*.36+d,99,.012*Math.sin((i+1)*Math.PI/7),.23)
  }
  function city(){
    if(!bed||document.hidden||settings.muted||!settings.ambience)return;
    const t=ac.currentTime,field=weather.fields[place];
    if(t>=nextWeather&&(place<0||field)){
      const near=place<0||field.near;
      water(pan(bed,Math.random()*1.8-.9),t+Math.random()*.07,near? .68:.22);
      nextWeather=t+(near? .18:.92)+Math.random()*(near? .6:2.9)
    }
    if(t>=nextRoom){
      nextRoom=t+3.8+Math.random()*3;
      if(quay.includes(place)){
        const b=pan(bed,Math.random()-.5);
        air(b,t,375,.29,4.3,.96);air(b,t+.48,1680,.049,2.6,.6)
      }else if(place===1){
        air(pan(bed,-.71),t,2930,.075,1.74,.19)
      }else if(place===17){
        tick(pan(bed,.32),t,1410,.035);tick(pan(bed,.32),t+.48,1160,.03);
        nextRoom=t+1
      }else if(place===18){
        air(pan(bed,-.44),t,195,.21,3.35,.76);
        partial(bed,t,81,.024,3.4,116,.87)
      }else if(place===14||place===19){
        for(let i=0;i<4;i++)air(pan(bed,.41),t+Math.random()*1.5,1600,.049,.12,.001)
      }else if(underground.includes(place)){
        partial(bed,t,62,.026,4.4,59,.76);partial(bed,t,124.5,.015,3,121,.73)
      }else if(place===5||place===16)water(pan(bed,-.44),t,.7)
    }
    if(t>=nextDetail){
      nextDetail=t+14+Math.random()*15;
      if([3,15,20,22].includes(place))recorded('rail',.74,false);
      else if([0,8,12,23].includes(place))air(pan(bed,.51),t,460,.108,3.1,1.12);
      else if(place===10||place===9)partial(pan(bed,-.6),t,134,.03,3.75,131,.73)
    }
  }
  function storm(time){
    if(!ac||!bed||place!==22||time-lastStorm<3||document.hidden||settings.muted)return;
    lastStorm=time;
    const t=ac.currentTime+.94;
    air(pan(bed,.22),t,145,.76,4.7,.12);
    air(bed,t+.31,63,.85,6.1,.38);
    air(pan(bed,-.48),t+.95,230,.34,3.8,.33)
  }
  function cue(kind,x=0){
    if(!ac||document.hidden||settings.muted||!settings.fx)return;
    const b=pan(fx,x),t=ac.currentTime+.004;
    // The Night Line uses the same timings for sound and the physical prop.
    const call=returnCalls[kind];
    if(call){
      for(const dt of call.starts){
        metal(b,t+dt,832,.024,call.decay);
        partial(b,t+dt,839,.014,call.decay*.91)
      }
      if(kind==='detail29_3')water(b,t+1.49,.62);
      return
    }
    switch(kind){
      case 'scan':partial(b,t,340,.019,.43,2880,.038);air(b,t,2600,.032,.29,.12);break;
      case 'sample':metal(b,t,1323,.041,.65);metal(b,t+.087,1848,.018,.39);break;
      case 'pulse':
        for(const d of [0,.52]){
          partial(b,t+d,105,.074,.21,51);partial(b,t+d+.146,86,.049,.23,46);
          air(b,t+d,255,.086,.2,.03)
        }break;
      case 'airwaves':
        air(b,t,1210,.09,.43,.015,1.1);air(b,t+.11,2840,.052,.25);
        partial(b,t+.05,1720,.016,.28,485,.012);break;
      case 'watch':
        for(const d of [0,.19,.95,1.14])tick(b,t+d,d===0||d===.95?1590:1160,.047);break;
      case 'circuit':
        for(const d of [0,.044,.127])air(b,t+d,3200,.12,.07,.001);
        partial(b,t+.04,59,.064,.7,121,.06);break;
      case 'hydraulic':
        air(b,t,365,.31,1.83,.08);air(b,t+.11,2250,.08,1.13,.14);
        partial(b,t,76,.061,1.36,44,.064);metal(b,t+.7,117,.05,.73);break;
      case 'press':
        for(const d of [0,.44,.88]){
          metal(b,t+d,122,.056,.32);air(b,t+d+.063,483,.16,.3,.03);
          tick(b,t+d+.238,446,.034)
        }break;
      case 'switch':metal(b,t,281,.042,.32);metal(b,t+.073,160,.037,.24);break;
      case 'dial':tick(b,t,768+Math.random()*67,.027);break;
      case 'stamp':partial(b,t,172,.09,.17,64);air(b,t,640,.22,.21,.002);tick(b,t+.14,282,.022);break;
      case 'console':partial(b,t,935,.021,.095,1090);air(b,t,1850,.027,.063);break;
      case 'motor':
        partial(b,t,72,.084,2.2,155,.34);partial(b,t+.01,143,.033,2,280,.38);
        air(b,t,670,.12,1.61,.21);break;
      case 'bow':water(b,t,.92);air(b,t,550,.12,.51,.018);break;
      case 'spring':partial(b,t,720,.04,.23,1640,.021);partial(b,t+.13,1120,.023,.24,690);break;
      case 'warning':
        for(const dt of [0,.83,1.66]){
          metal(b,t+dt,554,.027,1.43);partial(b,t+dt,559,.018,1.17)
        }break;
    }
  }
  let dialogueBus;
  function speak(buffer,ended){
    const src=ac.createBufferSource(),gain=nodeGain(0,dialogueBus);
    src.buffer=buffer;src.connect(gain);src.onended=ended;
    const start=ac.currentTime;
    gain.gain.setTargetAtTime(1,start,.004);
    src.start(start);
    const data=buffer.getChannelData(0);
    return {
      close(){
        src.onended=null;
        gain.gain.setTargetAtTime(0,ac.currentTime,.004);src.stop(ac.currentTime+.025)
      },
      mouth(){
        const pos=Math.floor((ac.currentTime-start)*buffer.sampleRate);
        let sum=0,count=0;
        for(let i=Math.max(0,pos-250);i<Math.min(pos+680,data.length);i+=4){sum+=data[i]*data[i];count++}
        const level=Math.sqrt(sum/(count||1));
        return level<.009?0:level<.036?1:level<.076?2:level<.128?3:4
      }
    }
  }
  function boot(){
    if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
    if(!window.AudioContext)return;
    try{ac=new AudioContext()}catch{return}
    const master=ac.createDynamicsCompressor();master.connect(ac.destination);
    master.threshold.value=-10;master.knee.value=9;master.ratio.value=5;
    dialogueBus=nodeGain(settings.muted?0:settings.voice/100,master);
    music=nodeGain(0,master);fx=nodeGain(0,master);rain=nodeGain(0,master);
    delay=ac.createDelay(1);delay.delayTime.value=.48;
    feedback=nodeGain(.29,delay);delay.connect(feedback);delay.connect(music);
    wind=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate);
    const data=wind.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    atmosphere();
    mix();setInterval(score,120);score();
  }
  function mix(){
    if(!ac)return;
    const t=ac.currentTime,quiet=settings.muted||document.hidden;
    const focus=talking? .32:1;
    for(const [bus,v] of [[dialogueBus,settings.voice/100],[music,settings.music/100*focus],[fx,settings.fx/100*(talking? .53:1)],[rain,ambienceGain*settings.ambience/100*focus]]){
      bus.gain.setTargetAtTime(quiet?0:v,t,quiet? .012:talking? .047:.24)
    }
  }
  function scene(n){
    if(place!==n){place=n;atmosphere()}
    mood= n===4?1:[6,7,11,14,19,21].includes(n)?2:[5,9,10,13,17].includes(n)?3:0;mix()
  }
  function score(){
    if(!ac || ac.state!=='running')return;
    city();
    if(next<ac.currentTime)next=ac.currentTime+.05;
    while(next<ac.currentTime+.42){
      const base=[[38,34,41,36],[41,38,34,33],[33,34,29,28],[41,36,38,34]][mood][Math.floor(step/16)%4];
      const minor=[38,33,29,28].includes(base), chord=[0,7,minor?15:16,minor?22:23,26],s=step%16;
      const beat=[.262,.222,.31,.294][mood];
      if(!s){
        for(let i=0;i<5;i++){
          tone(base+chord[i],next,beat*29,.075/(1+i*.36),'sine',music,beat*2.7);
          tone(base+chord[i]-.07,next+.03,beat*25,.032/(1+i*.45),'triangle',music,beat*3.3);
        }
      }
      if([0,6,10,12].includes(s))tone(base-12+(s===10?7:0),next,beat*4,.09,'sine',music,.048);
      if([2,5,9,14].includes(s)||mood===1&&s%2===0){
        const note=base+12+chord[[2,4,3,1,2,1,3,4][(Math.floor(step/3)+Math.floor(step/64))%8]];
        tone(note,next,beat*9,.075,'sine',feedback,.015);
        tone(note+12,next,beat*1.6,.02,'triangle',feedback,.012);
      }
      if(mood===2&&s%4===0)tone(43,next,.38,.085,'sine',music,.01,-23);
      if(mood===1&&s%4===2)tone(90,next,.07,.009,'square',music,.01,-10);
      next+=beat;step++;
    }
  }
  function play(kind,num){
    if(!ac)return;
    const t=ac.currentTime;
    switch(kind){
      case 'note':{
        const b=pan(fx,(num-63)*.043),f=hz(num);
        air(b,t,1280,.046,.048,.002);
        partial(b,t,f,.118,1.52,f,.005);partial(b,t,f*1.003,.045,1.24);
        partial(b,t,f*2.008,.052,.73);partial(b,t,f*3.014,.016,.43);
        partial(b,t,f*5.25,.019,.18);break
      }
      case 'clue':[62,69,76].forEach((n,i)=>tone(n,t+i*.085,.92,.11));break;
      case 'fail':tone(44,t,.35,.048,'triangle',fx,.012,-5);break;
      case 'move':tone(41,t,.88,.15,'sine',fx,.11,-16);tone(70,t,.6,.03,'triangle',fx,.15,-13);break;
      case 'step':{
        // Soft heel contact followed by the sole, with no heavy bass thump.
        tone(num==='metal'?48:41,t,.10,.03,'triangle',fx,.014,-4);
        if(num==='metal')tone(73,t+.036,.09,.009,'sine',fx,.01,-3);
        if(num==='wet'){
          const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),v=nodeGain(.012,fx);
          src.buffer=wind;filter.type='highpass';filter.frequency.value=1300;
          src.connect(filter);filter.connect(v);
          v.gain.exponentialRampToValueAtTime(.0001,t+.14);src.start(t,t%4,.15)
        }
        break
      }
      case 'ring':for(let i=0;i<4;i++)tone(81,t+i*.08,.084,.025,'square');break;
      default:tone(76,t,.061,.041,'triangle',fx,.005,-6);tone(60,t+.011,.08,.026);
    }
  }
  document.addEventListener('visibilitychange',mix);
  function focus(active){if(active!==talking){talking=active;mix()}}
  return {boot,mix,scene,play,cue,focus,storm,decode,speak,needsGesture:()=>ac?.state==='suspended'};
})();
