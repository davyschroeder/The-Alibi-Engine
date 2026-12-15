'use strict';
// A small Web Audio score. Every note and effect is synthesized locally.
const sound = (() => {
  let ac, music, fx, rain, wind, feedback, delay, next=0, step=0, mood=0, place=-1;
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
  function layer(freq,type,level) {
    let n=ac.createBufferSource(),f=ac.createBiquadFilter();n.buffer=wind;n.loop=true;
    f.type=type;f.frequency.value=freq;f.Q.value=.3;n.connect(f);f.connect(nodeGain(level,rain));n.start();
  }
  function boot(){
    if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
    if(!window.AudioContext)return;
    try{ac=new AudioContext()}catch{return}
    const master=ac.createDynamicsCompressor();master.connect(ac.destination);
    music=nodeGain(0,master);fx=nodeGain(0,master);rain=nodeGain(0,master);
    delay=ac.createDelay(1);delay.delayTime.value=.48;
    feedback=nodeGain(.29,delay);delay.connect(feedback);delay.connect(music);
    wind=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate);
    const data=wind.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    layer(430,'lowpass',.72);layer(3900,'bandpass',.12);
    mix();setInterval(score,120);score();
  }
  function mix(){
    if(!ac)return;
    const t=ac.currentTime,quiet=settings.muted||document.hidden;
    const field=weather.fields[place],level=place<0||field?.near ? .42 : field ? .11 : .025;
    for(const [bus,v] of [[music,settings.music/100],[fx,settings.fx/100],[rain,level*ambienceGain*settings.fx/100]]){
      bus.gain.setTargetAtTime(quiet?0:v,t,.12)
    }
  }
  function scene(n){
    place=n;mood= n===4?1:[6,7,11,14,19,21].includes(n)?2:[5,9,10,13,17].includes(n)?3:0;mix()
  }
  function score(){
    if(!ac || ac.state!=='running')return;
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
      case 'note':tone(num,t,1.3,.19);tone(num+12,t,.52,.044);break;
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
  return {boot,mix,scene,play};
})();
