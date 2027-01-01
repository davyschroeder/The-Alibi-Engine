'use strict';
// Same indices as names[] in case.js. Locale, register, pace and a sample
// line for the player's casting screen. Never wait for speech to play the game.
const voices=(()=>{
  const roles=[
    ['m','US',.86,.94,'Vale Investigations. You’re on speaker.'],
    ['f','US',1.03,.96,'I can keep the line open a little longer.'],
    ['m','HK',.97,.87,'I’m closing early. Two stops.'],
    ['f','GB',.91,.97,'Here. Watch the sample under the black light.'],
    ['f','US',.93,.89,'I saved you a seat.'],
    ['m','GB',.81,.87,'I filed a thousand endings for your sister.'],
    ['f','GB',1.12,1.01,'If you brought milk, I bought milk too.'],
    ['m','GB',.92,.91,'Silas. Sorry about the video link.'],
    ['m','US',.67,.82,'Good morning, Silas.'],
    ['f','AU',.95,.99,'Right on time, Vale. The ferry’s ready.'],
    ['m','US',1.03,1.04,'I keep everything. Listen.'],
    ['f','CA',.98,1.03,'The seal is enough for me.'],
    ['f','US',1.09,1.08,'Copper round the cell. Don’t leave the relay wet.'],
    ['f','GB',.96,.81,'Salt in the movement.'],
    ['m','IE',.76,.83,'Three more candles burn tonight.'],
    ['m','AU',1.05,1.09,'Ink takes longer to edit than a person.'],
    ['m','CA',1.16,.96,'I’d like you to come over instead.'],
    ['f','GB',1.18,.92,'The order has been served.']
  ];
  let engine,playing;
  try{engine=window.speechSynthesis}catch{}
  const Utterance=window.SpeechSynthesisUtterance;
  const supported=!!(engine&&Utterance);
  // Device voices do not expose gender. Names are only hints.
  const low=/\b(male|daniel|alex|fred|oliver|arthur|david|mark|guy|james|tom|rishi|aaron|gordon|evan|lee|christopher|ryan|brian|george|ralph|bruce|sean|liam|roger|andrew|reed|eddy|nathan|rocko|jordan|grandpa|steve|jamie|tommy)\b/i;
  const high=/\b(female|samantha|moira|ava|karen|serena|zira|susan|victoria|aria|jenny|libby|sonia|hazel|sarah|sandy|allison|shelley|emily|sara|natasha|fiona|kate|grandma|tessa|martha|nicky|stephanie|kathy|flo|emma|michelle|salli|joanna)\b/i;
  const key=v=>v.voiceURI||v.name+'@'+v.lang;
  let bank=[],cast=[],job=0,live=null,pose=null,watchdog,waiting=null,advanceTimer;
  function refreshCast(){
    if(!supported)return;
    let list;
    try{list=engine.getVoices()}catch{return}
    bank=Array.from(new Map(list.filter(v=>/^en([-_]|$)/i.test(v.lang)&&
      (v.localService!==false||settings.onlineVoices)).map(v=>[key(v),v])).values())
      .sort((a,b)=>key(a).localeCompare(key(b)));
    const taken=new Map();
    cast=roles.map((_,i)=>bank.find(v=>key(v)===settings.cast?.[i]));
    function reserve(v){if(v)taken.set(key(v),(taken.get(key(v))||0)+1)}
    cast.forEach(reserve);
    for(const i of [0,1,6,7,3,2,4,5,9,10,11,12,13,14,15,16,8,17]){
      if(cast[i])continue;
      const [gender,accent]=roles[i];
      let best=-Infinity;
      for(const v of bank){
        const type=low.test(v.name)?'m':high.test(v.name)?'f':'';
        // Favour the local English voices for Len when available. A manual
        // assignment still wins. Never opt a player into online voices.
        const locale=v.lang.toUpperCase().replace('_','-');
        const fit=i===2&&/^EN-(HK|SG|PH)$/.test(locale)&&type!=='f'&&
          !/\b(Yan|Luna|Rosa)\b/i.test(v.name)?(/\b(Wayne|Mitchell)\b/i.test(v.name)?19:11):0;
        const score=(type===gender?8:type?-9:0)+(locale.endsWith(accent)?4:0)+fit
          +(/natural|enhanced|premium|neural/i.test(v.name)?6:0)
          -(/whisper|novelty|bells|bad news|good news|jester|hysterical|boing|wobble|organ|zarvox|trinoids/i.test(v.name)?45:0)
          -(taken.get(key(v))||0)*30;
        if(score>best){best=score;cast[i]=v}
      }
      reserve(cast[i])
    }
  }
  function words(s){
    return s.replace(/00:17/g,'seventeen minutes past midnight').replace(/00:31/g,'thirty-one minutes past midnight')
      .replace(/21:04/g,'twenty one oh four').replace(/21:06/g,'twenty one oh six')
      .replace(/\b09\b/g,'oh nine').replace(/\b([OJ])\.V\./g,'$1 V.').replace(/\bPI\b/g,'P I')
      .replace(/\bSi\b/g,'Sigh').replace(/\bMr Vale/g,'Mister Vale').replace(/’/g,"'")
  }
  function direction(i,line){
    let [gender,,pitch,rate]=roles[i];
    const name=cast[i]?.name||'';
    if(gender==='m'&&high.test(name))pitch*=.86;
    if(gender==='f'&&low.test(name))pitch*=1.13;
    if(i===8||i===17)return {pitch,rate};
    if(/Send the train|still time|shut\. It’s only|sole operator|we have children/i.test(line)){
      rate*=1.1;pitch+=.065
    }else if(/my death|my sister|my father|i remember|permission to grieve|it was the last|tomorrow|breakfast|please\.|already paid/i.test(line)){
      rate*=.93;pitch-=.038
    }else if(line.endsWith('?')){pitch+=.04;rate*=1.02}
    if(i===0&&line.length>112)rate*=1.025;
    return {pitch,rate}
  }
  function stop(){
    ++job;clearTimeout(advanceTimer);clearTimeout(watchdog);waiting=null;
    playing?.close();playing=null;
    const speaking=live;live=null;pose=null;
    if(speaking)try{engine.cancel()}catch{}
    sound.focus(false);stage.classList.remove('voicing');
    const status=$('#voiceStatus');if(status)status.textContent=''
  }
  function enabled(){
    return (settings.voiceMode==='cast'||(settings.voiceMode!=='off'&&supported))&&!settings.muted&&settings.voice>0&&!document.hidden
  }
  function readLines(lines,after){
    stop();
    if(!enabled())return;
    if(settings.voiceMode==='cast'){
      const id=job;
      const queue=lines.slice();
      async function next(){
        if(id!==job)return;
        if(!queue.length){finish(after);return}
        const [i,s]=queue.shift();
        try{
          const data=await voicePack.clip(i,s);
          if(id!==job||!enabled())return;
          pose={i};sound.focus(true);stage.classList.add('voicing');
          const status=$('#voiceStatus');
          if(status)status.textContent=state.chat?.lines[state.chat.index]?.[0]===i?'Playing':names[i];
          playing=sound.speak(data,()=>{
            if(id!==job)return;
            playing=null;pose=null;next()
          })
        }catch{
          if(id!==job)return;
          stop();
          const status=$('#voiceStatus');
          if(status)status.textContent='Audio unavailable'
        }
      }
      next();return
    }
    const id=job,parts=[];
    for(const [i,s] of lines){
      if(!roles[i]||!s)continue;
      let part='';
      for(const sentence of words(s).split(/(?<=[.!?])\s+/)){
        if(part&&part.length+sentence.length>125){parts.push([i,part]);part=''}
        part+=(part?' ':'')+sentence
      }
      if(part)parts.push([i,part])
    }
    function play(){
      if(job!==id)return;
      if(!enabled()){stop();return}
      if(!parts.length){finish(after);return}
      if(!bank.length){
        refreshCast();
        if(!bank.length&&!settings.onlineVoices){
          waiting=play;watchdog=setTimeout(()=>{if(job===id)stop()},2200);return
        }
      }
      const [i,s]=parts.shift(),v=cast[i];
      if(!v&&!settings.onlineVoices){stop();return}
      const u=new Utterance(s),{pitch,rate}=direction(i,s);
      live=u;u.lang=v?.lang||'en-'+roles[i][1];if(v)u.voice=v;u.volume=settings.voice/100;u.pitch=pitch;u.rate=rate;
      const current=()=>job===id&&live===u;
      const started=()=>{
        if(!current())return;
        pose={i,at:elapsed,beats:speechBeats(s),rate};
        sound.focus(true);stage.classList.add('voicing');
        const status=$('#voiceStatus');
        if(status)status.textContent=state.chat?.lines[state.chat.index]?.[0]===i?'Playing':names[i]
      };
      u.onstart=started;
      u.onboundary=e=>{
        if(!current()||e.name!=='word')return;
        if(!pose)started();
        const token=s.slice(e.charIndex).split(/\s/)[0];
        pose={i,at:elapsed,beats:speechBeats(token),rate}
      };
      u.onend=()=>{if(current()){clearTimeout(watchdog);live=null;pose=null;play()}};
      u.onerror=()=>{if(current())stop()};
      watchdog=setTimeout(()=>{if(current())stop()},7000+s.length*150);
      try{engine.speak(u)}catch{stop()}
    }
    play()
  }
  function finish(after){
    stop();
    const finished=job;
    if(after&&settings.autoVoice)advanceTimer=window.setTimeout(()=>{if(finished===job&&enabled())after()},540)
  }
  function mouth(who,time){
    if(settings.voiceMode==='cast'&&enabled())return pose?.i===who&&playing?playing.mouth():0;
    if(!enabled()||(!bank.length&&!settings.onlineVoices))return null;
    if(!pose||pose.i!==who)return 0;
    return pose.beats[Math.floor((time-pose.at)*12*pose.rate)]||0
  }
  function notice(){
    if(!supported)return 'Speech playback is unavailable in this browser. All text stays on screen.';
    if(!bank.length&&settings.onlineVoices)return 'The browser does not list English voices. Playback will request English from its default speech service.';
    if(!bank.length)return 'No English voice detected. Install an English system voice or allow online voices in Settings.';
    const distinct=new Set(cast.map(key)).size;
    return distinct+' English voice'+(distinct===1?'':'s')+' for '+roles.length+' roles. Each role has its own pitch and pace.'
  }
  function menu(){
    refreshCast();
    if(settings.voiceMode==='off'){voicePack.display();return}
    if(settings.voiceMode==='cast'){
      panel('cast','Voice cast','English dialogue',
        msg('18 AI-generated performances · Supertonic 2 and Piper VCTK'+(settings.muted||!settings.voice?' · Turn on audio and raise Voices to listen.':''),'note')+
        names.map((name,i)=>'<div class="roleSample">'+pic(i)+'<strong>'+name+'</strong>'+
          btn('audition:'+i,'Listen','tool',enabled()?'':'disabled')+'</div>').join('')+
        actions(btn('close','Done','action primary')),'','settings');return
    }
    panel('cast','Voice cast','English dialogue',
      msg(notice()+(settings.muted||!settings.voice?' Turn on audio and raise Voices to listen.':''),'note')+'<div id="voiceRoster"></div>'+actions(btn('close','Done','action primary')),'','settings');
    const roster=$('#voiceRoster');
    if(!roster||!bank.length)return;
    names.forEach((name,i)=>{
      const row=document.createElement('div');row.className='castRow';
      const label=document.createElement('label');label.htmlFor='role'+i;label.textContent=name;
      const select=document.createElement('select');select.id=label.htmlFor;
      select.add(new Option('Auto · '+cast[i].name,''));
      bank.forEach(v=>select.add(new Option(v.name+' · '+v.lang,key(v))));
      select.value=bank.some(v=>key(v)===settings.cast?.[i])?settings.cast[i]:'';
      select.onchange=()=>{
        settings.cast={...settings.cast,[i]:select.value};saveAs('settings',settings);
        const y=$('.body').scrollTop;menu();$('.body').scrollTop=y;
        $('#role'+i)?.focus({preventScroll:true});sample(i)
      };
      const b=document.createElement('button');b.className='tool';b.dataset.a='audition:'+i;
      b.setAttribute('aria-label','Listen to '+name);b.textContent='Listen';b.disabled=!enabled();
      row.append(label,select,b);roster.append(row)
    });
    watchScroll()
  }
  function sample(i){if(roles[i])readLines([[i,settings.voiceMode==='cast'?voicePack.previews[i]:roles[i][4]]])}
  if(supported)engine.addEventListener?.('voiceschanged',()=>{
    if(typeof modal==='undefined')return; // Browser event can precede game.js.
    refreshCast();
    if(waiting&&bank.length){const resume=waiting;waiting=null;clearTimeout(watchdog);resume()}
    if(modal==='cast'&&settings.voiceMode!=='cast'&&!document.activeElement?.matches?.('select'))menu()
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&typeof modal!=='undefined')stop()});
  return {readLines,stop,mouth,sample,menu,refreshCast,enabled,notice}
})();
