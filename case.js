'use strict';
// A location is a painted stage. Coordinates and target sizes are percentages.
const names=['Silas Vale','Mira Sen','Len Wu','Dr Ada Kade','Inez Blue','Oren Bell','Juno Vale','Orin Voss','The Engine','Captain Ruth','Kit Dial','Officer Rin','Pax','Madam Sui','Brother Ash','Finch','Tao Wu','Court clerk'];
const places=['Vale Investigations','Night Market','Glass Clinic','Ninth Street','Blue Hour','Glasshouse','Civic Archive','The Engine','Juno’s Flat','Tide Memorial','Salt Pier','Sluice Nine','Radio Free Nine','High Tribunal','Voss Residence','Skybridge','Pax Repairs','Second Hand','Spin Cycle','Votive Chapel','Carriage 09','Schoolhouse','Signal Tower','Free Press'];
const areas=[
 [['wall','Case wall',14,30,23,29],['file','File drawers',13,65,16,24],['pc','Terminal',42,47,14,20],['phone','Telephone',67,53,11,14],['exit','Street door',94,41,10,53],['window','Rain',44,21,24,17]],
 [['len','Len Wu',13,45,16,31],['crate','Bottle crate',14,84,13,12],['walk','Arcade',52,48,34,41],['locker','Locker 09',78,48,16,38],['soda','Vending unit',93,51,11,37]],
 [['chair','Scanner',24,52,25,48],['chart','Patient file',54,31,24,29],['vial','Specimens',47,56,14,16],['doctor','Dr Kade',85,39,19,29]],
 [['sign','Departures',21,20,25,14],['bag','Satchel',32,69,16,17],['train','Last train',63,54,30,21],['ticket','Validator',93,52,12,30]],
 [['inez','Inez Blue',14,43,13,41],['piano','Piano',27,48,13,18],['ash','Corner table',10,76,15,13],['bottles','Bar',72,41,24,28],['jukebox','Jukebox',93,55,12,40]],
 [['bloom','Blue lilies',14,46,22,32],['moon','City view',50,29,25,35],['desk','Workbench',74,57,17,22],['pump','Irrigation',90,56,11,33]],
 [['drawers','Index',14,49,14,50],['vault','Seal',53,48,27,42],['oren','Oren Bell',76,63,12,24],['film','Microfilm',90,51,13,30]],
 [['leftbank','Donors',12,48,20,39],['halo','Red ring',50,22,21,27],['core','Control desk',50,53,23,17],['rightbank','Recipients',90,48,18,39]],
 [['poster','Rail poster',16,24,20,28],['bed','Bunk',22,67,26,26],['port','Porthole',54,34,23,34],['box','Toolbox',74,54,13,16],['coat','Oilskin',94,34,10,31]],
 [['names','Names',17,39,25,29],['craneB','Flowers',15,75,18,20],['statue','Bronze',76,42,18,39],['payphone','Payphone',94,51,10,26]],
 [['ruth','Captain Ruth',18,48,14,45],['bollard','Ticket post',32,54,10,21],['ferry','Night ferry',56,48,29,33],['freight','Freight',91,53,14,34]],
 [['breaker','Breakers',9,52,16,34],['gate','Gate Nine',46,46,43,38],['pressure','Pressure log',84,34,11,21],['sluice','Manual desk',92,57,14,20]],
 [['kit','Kit Dial',23,58,18,37],['mixer','Mixing desk',47,67,23,17],['sky','Air lanes',55,31,23,26],['reel','Tape reels',89,45,16,41]],
 [['stand','Witness box',13,68,15,23],['scales','Tribunal',50,37,29,40],['docket','Docket',90,59,15,32]],
 [['fire','Fireplace',10,61,17,21],['voss','Voss · video link',48,44,15,21],['lap','Laptop',56,55,9,10],['sun','Painted sun',82,40,18,29]],
 [['rin','Officer Rin',13,44,14,24],['barrier','Barrier',39,57,22,18],['lift','Private lift',87,49,15,38]],
 [['bot','Yellow droid',18,32,21,36],['parts','Red drawers',40,62,18,23],['pax','Pax',67,46,17,30],['cell','Power cells',91,28,12,19]],
 [['clock','Master clock',20,20,15,18],['spring','Glass dome',12,56,16,26],['green','Window',55,33,23,29],['sui','Madam Sui',78,54,21,30]],
 [['wash','Washer 02',14,60,15,26],['door','Glass doors',48,60,17,27],['basket','Basket',76,68,13,18],['soap','Soap dispenser',92,46,10,28]],
 [['priest','Brother Ash',17,49,15,41],['rose','Rose window',49,24,25,23],['tape','Tape player',50,54,18,14],['votive','Votives',86,60,20,26]],
 [['intercom','Intercom',10,35,11,21],['seat','Seat 4B',23,66,21,18],['railDoor','Bulkhead',50,45,20,39],['hatch','Service hatch',90,75,15,22]],
 [['craneC','Paper birds',41,16,27,16],['cots','Roll book',22,72,29,21],['lesson','Chalkboard',57,43,27,30],['medkit','First aid',91,57,14,16]],
 [['grid','Track panel',17,44,20,25],['lever','Point levers',52,59,25,26],['aerial','Antennas',62,20,31,15],['radio','Cab radio',86,53,16,23]],
 [['press','Printing press',19,50,33,45],['finch','Finch',59,51,14,34],['posterWall','Posters',74,24,21,24],['safe','Safe',93,55,11,32]]
];
places.push('Night Exchange','Len’s Kitchen','Darkroom','Lost Property','Dressing Room','Pilot House','Bathing Hall','Dispatch Vault');
for(const [n,list] of fieldwork.entries()){
  areas[n]??=[];
  list.forEach(([label,x,y,w,h],j)=>areas[n].push(['detail'+n+'_'+j,label,x,y,w,h]))
}
const spotIndex=Object.fromEntries(areas.flatMap((list,i)=>list.map(s=>[s[0],[i,s[1]]])));
const items={
  wafer:['Glass wafer','ice','A write-once memory. The Glass Clinic scanner can expose its hidden layer.','chip'],
  stub:['Rail stub','gold','A punched ticket for the last train at Ninth Street.','ticket'],
  letter:['Dry letter','gold','A drawing of a noodle bowl. Len’s name on the envelope.','letter'],
  ampoule:['Empty vial','ice','Sterile glass for collecting a luminous blue sample.','jar'],
  pollen:['Star pollen','blue','Kade will need this before it fades.','jar'],
  coil:['Copper coil','gold','An intact coil salvaged from a maintenance kit. Fit it to a power cell.','coil'],
  battery:['Power cell','ice','Needs a coil from the transit service kit. Select one part, then the other.','cell'],
  relay:['Live relay','ice','Enough charge to wake the track panel in the Signal Tower.','cell'],
  ribbon:['Master tape','pink','Inez’s original performance. Needs an empty audio reel.','tape'],
  spool:['Empty reel','gold','Studio reel. Fit the loose master tape onto it.','coil'],
  master:['Blue Hour master','pink','An uncut song for Inez.','tape'],
  key:['Flat key','gold','My sister’s brass key. I still know the lock by touch.','key'],
  watch:['Stopped watch','gold','Captain Ruth’s initials on the case. A clockmaker might save it.','watch'],
  fixed:['Tide watch','ice','Repaired. Return it to Captain Ruth.','watch'],
  fuse:['Ceramic fuse','pink','Dry inside a sealed first aid kit. For the breakers at Sluice Nine.','cell'],
  birdA:['Newsprint bird','gold','A crane folded from a list of the missing. One of three.','bird'],
  birdB:['Funeral bird','pink','A paper crane carrying a name from the memorial.','bird'],
  birdC:['School bird','ice','One of the cranes made in the shelter.','bird'],
  plate:['Proof plate','gold','The press can make a physical copy of this negative.','chip'],
  writ:['Court writ','ice','Embossed on real paper. Officer Rin can verify the seal.','letter'],
  root:['Root cylinder','pink','Contains the court order. Use it on the seal inside the Civic Archive.','cell']
};
const evidence={
  death:['Death certificate','Mira Sen. Civil death at 00:17 tonight. Pulse field left blank.'],
  oath:['Voss under oath','Voss remembers driving the last train at 21:06 seven years ago. He hears a gull inside the sealed cab.'],
  pulse:['Living pulse','A fresh retinal reflex and a pulse of 81. Mira Sen signed in at 00:31 tonight.'],
  song:['Four notes','The signal beneath Mira’s scan is the Blue Hour interval. Piano keys 2 · 4 · 1 · 3.'],
  register:['Donor ledger','Account 09 holds eight minutes for the exclusive use of Councilor Voss. Its donor is recorded only as J.V.'],
  cab:['Sealed cab log','Juno Vale was the sole person in the sealed train cab at 21:06. Behind her voice is the same gull.'],
  witness:['Mira’s confession','She struck her name from the civil register to release an escrow. The Engine copies a memory into another person, then cuts it out of the donor.'],
  call:['Ward Nine call','Gate Nine shut at 21:04 while the shelter was still occupied. The caller asks for a train at the school.'],
  map:['Shelter plan','The emergency opening sequence is written under the river in chalk. Inland 3, midpoint 1, seaward 4.'],
  roll:['The roll book','Thirty-two children were on board the last train. A teacher counted them on the platform. One adult stayed behind.'],
  order:['Executive override','At 21:04 the command CLOSE came from the council suite, credential O.V. It kept the Engine dry.'],
  voice:['My deposition','I identified my sister’s voice giving the order. I made the recording three days before the flood for an insurance test. Someone passed it off as sworn testimony.'],
  original:['Uncut negative','An edit instruction splices Juno’s routine safety drill into my statement. Mira approved the edit. I signed the settlement.'],
  price:['Eight minutes','My payout paid for Mother’s care. Her memories are part of the same ledger.'],
  sig:['Private signet','The council seal binds O.V. to Orin Voss. He kept a handwritten list of the other recipients.'],
  city:['Living witnesses','The public frequency can carry independent voices without carrying the memories themselves.'],
  consent:['Consent key','The court authorizes one intervention. Either return the records or impose a single account of the night.']
};
const links=[
 ['Can the dead sign a contract?','death','pulse','A civil death','Somebody ended a legal identity while the body was alive. The escrow pays out when the register, and only the register, says dead.'],
 ['Who drove the last train?','oath','cab','A borrowed rescue','Two people remember the same impossible sound. The sealed cab only held Juno. The councilor has her eight minutes.'],
 ['Who issued the order?','voice','order','A manufactured witness','My testimony put the order in Juno’s mouth. The gate logged an executive credential. Someone needed a brother to make a lie sound like family.']
];
const side=[
 ['letterDone','len','Letters home','Find a letter in a red wash at Spin Cycle and bring it to Len.','Len heard his son’s own account of the evacuation.'],
 ['doctorDone','doctor','Light in a bottle','Pick up a vial in the Glass Clinic, collect blue pollen in the Glasshouse and take it to Kade.','Kade has a test for an involuntary edit.'],
 ['songDone','inez','The missing verse','Find the tape on Carriage 09 and a reel at Radio Free Nine. Combine them in your bag and return the master to Inez.','Inez can sing her own version again.'],
 ['watchDone','ruth','A little more time','Look in Juno’s coat. Take the watch to Madam Sui at Second Hand, then return it to Captain Ruth.','Ruth can put a time to the last crossing.'],
 ['birdsDone','priest','Paper wings','Collect paper cranes from the office wall, the memorial flowers and the school rafters. Visit Brother Ash.','Three families have their names back.']
];
const f=k=>!!state.flags[k],got=k=>state.bag.includes(k),knows=k=>state.proof.includes(k);
const countSide=()=>side.filter(q=>f(q[0])).length;
const actNo=()=>f('verdict')?5:knows('original')?4:f('truth')?3:f('locker')?2:1;
const chapters=['','Death on paper','The borrowed night','Below the tide','A better witness','The red ring'];
const clocks=['','00:43','01:16','02:37','04:05','05:52'];
function set(...keys){
  for(const key of keys){
    if(!state.flags[key])liftObject(key);
    state.flags[key]=true
  }
}
function award(...keys){for(const k of keys)if(!got(k)){state.bag.push(k);announce.push(items[k][0])}}
function drop(...keys){state.bag=state.bag.filter(k=>!keys.includes(k));selected=''}
function find(...keys){for(const k of keys)if(!knows(k)){state.proof.push(k);announce.push(evidence[k][0]);state.newProof=true}}
function unlock(...ids){for(const n of ids)if(!state.opened.includes(n)){state.opened.push(n);state.newMap=true;announce.push(places[n]);bitmap(n)}}
function steps(){
  const todo=[];
  const need=(id,title,hint)=>todo.push([id,title,hint]);
  if(!f('hired'))need('phone','Answer the late call','The black telephone is to the right of the green lamp.');
  else if(!knows('death'))need('pc','Check the civil register','Use the amber computer on your desk.');
  else if(!f('len'))need('len','Trace Mira’s delivery','Walk to the street exit, then follow the route to the Night Market.');
  else if(!f('locker'))need('locker','Open locker 09','Read the time on Mira’s death certificate as four digits.');
  else if(!f('truth')){
    if(!f('patient'))need('doctor','Interview Dr Kade','Ask about the dead engineer in the Glass Clinic.');
    else if(!knows('pulse'))need('chair','Read the wafer','Select the glass wafer and use the scanner. Match the two waves.');
    else if(!f('link0'))need('link0','Test the time of death','In Casebook → Deduce, link the death certificate to the living pulse.');
    else if(!f('inez'))need('inez','Follow the melody','Ask Inez at Blue Hour about the interval under the scan.');
    else if(!f('music'))need('jukebox','Play the interval','The piano and the Four notes entry give the sequence. Use the jukebox.');
    else if(!knows('register'))need('desk','Find the donor ledger','Examine the workbench inside the Glasshouse.');
    else if(!knows('witness'))need('pump','Contact your client','Use the wheel on the irrigation pump to call Mira.');
    if(!f('ride'))need('ticket','Track the last train','Use the rail stub on the blue validator at Ninth Street.');
    else if(!f('tower'))need('hatch','Find the rail recorder','Look inside the open hatch in Carriage 09.');
    else if(!f('powered')){
      if(!got('coil')&&!got('relay'))need('bag','Salvage a copper coil','The service bag on the bench at Ninth Street holds spare parts.');
      if(!got('battery')&&!got('relay'))need('pax','Source a new power cell','Ask Pax in the repair shop for a power cell.');
      if(got('relay')||(got('coil')&&got('battery')))need('grid','Wake the signal panel',got('relay')?'Use the live relay on the track panel at the Signal Tower.':'Select the coil and then the cell in your bag. Use the live relay at the track panel.');
    }else if(!f('points'))need('lever','Reconnect the line','Switch the point levers until all four circuits are green.');
    else if(!knows('cab'))need('radio','Play the cab recorder','Use the radio to the right of the levers.');
    else if(!f('link1'))need('link1','Verify the councilor’s alibi','In Casebook → Deduce, pair the sealed cab log and the oath.');
    if(knows('witness')&&f('link1'))need('desk','Trace Juno’s route','Return to the Glasshouse workbench with both deductions.');
  }else if(!knows('original')){
    if(!got('key')&&!f('openedBox'))need('file','Recover Juno’s key','Open your old filing drawers back at Vale Investigations.');
    else if(!f('openedBox'))need('box','Search your sister’s room','Use the brass key on the red toolbox in Juno’s Flat.');
    else if(!knows('call'))need('payphone','Call the flood line','Use the phone at the Tide Memorial.');
    else if(!f('passage'))need('ruth','Get across the flood line','Ask the captain at Salt Pier for passage.');
    else{
      if(!knows('map'))need('lesson','Trace the bypass','Examine the Schoolhouse chalkboard.');
      if(!got('fuse')&&!f('fused'))need('medkit','Find a dry fuse','Check the first aid kit at the school.');
      else if(!f('fused'))need('breaker','Restore the emergency circuit','Use the ceramic fuse on the orange breakers at Sluice Nine.');
      else if(!knows('order'))need('sluice','Recover the flood order','Set the manual desk to the three values on the school diagram.');
      if(!knows('voice'))need('tape','Listen to your statement','Visit Votive Chapel and play the cassette on the altar.');
      if(knows('voice')&&knows('order')){
        if(!f('link2'))need('link2','Challenge your testimony','Link your deposition with the executive override in Casebook → Deduce.');
        else if(!f('archivist'))need('oren','Request the raw record','Ask Oren Bell in the Civic Archive for the uncut film.');
        else if(!got('plate'))need('drawers','Retrieve the plate','Search the red index drawers in the Civic Archive.');
        else need('film','Develop the negative','Use the proof plate on the microfilm reader.');
      }
    }
  }else if(!f('verdict')){
    if(!got('writ')&&!f('access'))need('press','Print a hearing writ','Take the developed plate to the printing press at Free Press.');
    else if(!f('access'))need('rin','Enter the upper city','Show the writ to Officer Rin on the Skybridge.');
    else if(!f('offer'))need('voss','Get Voss on record','Use the video link above the empty chair at Voss Residence.');
    else if(!knows('sig'))need('lap','Tie the seal to its owner','Read the laptop on the executive desk.');
    else need('stand','Take the witness stand','Give the High Tribunal the cab driver, the executive and the editor.');
  }else if(!f('gateOpen'))need('vault','Open the lower vault','Use the root cylinder at the great door in the Civic Archive.');
  else need('core','Decide whose night survives','Approach the control desk inside the Engine. Side cases can still change your options.');
  if(knows('original')&&!knows('city'))need('kit','Secure an independent channel','Ask Kit at Radio Free Nine about a live channel. This is optional.');
  return todo
}
let leadKeys=new Set();
function isLead(id){return leadKeys.has(id)}
function talk(lines,choices=[],after='',illustratedLine){
  state.chat={lines:lines.map(v=>typeof v==='string'?[0,v]:v),choices,after,index:0,illustratedLine}
}
function say(who,...lines){talk(lines.map(l=>[who,l]))}
function ask(who,line,...opts){talk([[who,line]],opts)}
function tag(id){return spotIndex[id]?.[1]||id}
function combine(a,b){
  const pair=(x,y)=>(a===x&&b===y)||(a===y&&b===x);
  if(pair('coil','battery')){drop(a,b);award('relay');say(0,'The coil clicks home. The relay hums in my palm like a small, angry insect.')}
  else if(pair('ribbon','spool')){drop(a,b);award('master');say(0,'Red leader first. Wind until the splice disappears. Inez takes a breath I’ve never heard on the public recording.')}
  else say(0,'These two don’t fit together. I’ll keep them separate.')
}
const uses={chair:'wafer',ticket:'stub',grid:'relay',bloom:'ampoule',box:'key',breaker:'fuse',film:'plate',press:'plate',rin:'writ',vault:'root',len:'letter',doctor:'pollen',inez:'master',ruth:'fixed',sui:'watch'};
function interact(id,using=''){
  if(using&&uses[id]!==using&&!(id==='priest'&&using.startsWith('bird'))){
    selected='';say(0,'I can’t use the '+items[using][0].toLowerCase()+' here. '+items[using][2]);return
  }
  selected='';state.seen[id]=true;
  if(!using&&got(uses[id])&&!['len','doctor','inez','ruth','sui'].includes(id)){
    ask(0,items[uses[id]][2],['Use '+items[uses[id]][0],'use:'+id],['Look closer','look:'+id],['Step away','close']);return
  }
  act(id,using)
}
// Optional investigation. A witness only sees a record Silas has collected.
// These are separate field notes, never replacements for evidence or favors.
const interviews={
  doctor:{
    face:3,ready:()=>knows('pulse'),
    question:'Which record lets Kade identify the second person on the scan?',
    options:['death','pulse','oath'],answer:'pulse',
    feedback:{death:'The certificate has an empty pulse field. I need a live trace.',oath:'Voss described a noise. I need a medical reading.'},
    note:'Six months ago · GLASS. My own pulse was stored as a reference. I asked Kade to keep the slide.',
    lines:['There’s a second line under Mira’s heartbeat. Whose is it?',
      [3,'Yours. Six months ago you came in with a strip of glass wrapped in a bus ticket. You wanted me to keep your pulse outside the network.'],
      'Why would I need an alibi for being alive?',
      [3,'You said the next man through my door would have your face and a very good reason to doubt he was you. You made me write down one word. Glass.']]
  },
  kit:{
    face:10,ready:()=>knows('city')&&knows('cab')&&knows('song'),
    question:'Which recording contains the mechanical sound Kit used to identify a caller?',
    options:['song','oath','cab'],answer:'cab',
    feedback:{song:'The four notes were played deliberately. Kit needs an accidental sound.',oath:'Voss remembers a sound. Kit needs the actual recording.'},
    note:'Two years ago · SALT. A caller with my voice left a message on a shipping frequency.',
    lines:['Can you isolate the sound behind Juno’s voice?',
      [10,'A seat spring. Two years ago a man called during the salt report and played me that very squeak. He wanted his voice on tape.'],
      'You kept it?',
      [10,'I keep everything. Listen.'],
      'My voice comes through the static. If I ask for this again, give me the word salt. Don’t let me hear the rest.',
      [10,'You sounded so tired I nearly broke my promise.']]
  },
  rin:{
    face:11,ready:()=>f('access'),
    question:'Which record carries both my signature and the editor’s approval?',
    options:['original','order','voice'],answer:'original',
    feedback:{order:'There’s a council seal on that order. My name isn’t on it.',voice:'That is my voice. Rin needs the paperwork behind the edit.'},
    note:'Last week · WOOL. I wore two coats through the checkpoint. The second belonged to Juno.',
    lines:['Here’s my signature. Did I show you this before?',
      [11,'Last week. You wore two coats. One was small enough to split down the back when you reached for your pass.'],
      'There’s a photograph in my office. I thought I was carrying it for her.',
      [11,'You were checking the lining. You found a wool thread that matched a stitch in your cuff. You made me promise to say wool if you came back.'],
      [11,'Vale, you’ve made this crossing three times already. I’d like you to come back once and remember my name.']]
  }
};
const interviewed=id=>f('statement_'+id);
const statements=()=>Object.keys(interviews).filter(interviewed).length;
const recordingReady=()=>statements()===3&&!f('recording');
function witnessHere(){
  return Object.keys(interviews).find(id=>spotIndex[id][0]===state.room&&interviews[id].ready()&&!interviewed(id))
}
function witnessReply(id,proof){
  const interview=interviews[id];
  if(!interview||witnessHere()!==id||!knows(proof)||!interview.options.includes(proof))return;
  if(proof!==interview.answer){
    sound.play('fail');$('.response').textContent=interview.feedback[proof];voices.readLines([[0,interview.feedback[proof]]]);return
  }
  set('statement_'+id);state.newProof=true;
  const lines=interview.lines.slice();
  if(recordingReady())lines.push('Three words from three visits. I remember a locked recording on my office terminal. I should try them in date order.');
  announce.push('Interview filed  ·  '+statements()+' / 3');
  talk(lines);refresh()
}
function recording(){
  set('recording');sound.cue('airwaves');
  talk(['A recording of me at this very desk. I’m stitching the lining of a small blue coat.',
    'Si, you’ve been asking the wrong question. Voss never had to force us to forget. Each time he let us have breakfast with her first.',
    'For eight minutes she was cross with me for buying the wrong milk. Then he asked what I’d trade for tomorrow.',
    'On the tape I push a needle through the cloth. I’m leaving this where a machine can’t follow it. In three people who could have said no.',
    'The screen goes dark. A paper copy slides out. Only one person can keep it.'],
    [['Leave it with Rin. Let someone else remember.','trustRin'],['Seal it inside Juno’s coat.','keepCoat']])
}
function codaLines(){
  const notes=[];
  if(state.end==='chorus'){
    const voices={letterDone:'Len reads the address on the back of a drawing.',doctorDone:'Kade puts a glass slide against the studio light.',songDone:'Inez lets her mother laugh over the closing chord.',watchDone:'Ruth holds her father’s watch to the microphone.',birdsDone:'Brother Ash unfolds three birds and reads the names on their wings.'};
    notes.push(Object.entries(voices).filter(([id])=>f(id)).map(([,s])=>s).join(' '))
  }
  if(f('trustRin'))notes.push(state.end==='pact'?'On the fifth morning Rin brings a recording to breakfast. Juno asks her to stay.':'Rin knocks at noon, paper in hand. I say her name before she has a chance to introduce herself.');
  if(f('keepCoat'))notes.push(state.end==='dark'?'There is one recording left. It rustles in the lining of a blue coat.':'A week later I prick my thumb on a needle in the lining. This time I know who put it there.');
  if(f('sealCalls')||f('airCalls'))notes.push(lineScenes[f('sealCalls')?'privateEnd':'publicEnd'][0]);
  return notes
}
function act(id,using=''){
  if(nightAction(id))return;
  if(id.startsWith('use:')){let k=id.slice(4);act(k,uses[k]);return}
  if(id.startsWith('look:')){act(id.slice(5));return}
  if(id.startsWith('go:')){travel(+id.slice(3));return}
  if(id.startsWith('end:')){finish(id.slice(4));return}
  if(id.startsWith('confirm:')){endingPrompt(id.slice(8));return}
  switch(id){
    case 'close':return;
    case 'intro':
      talk(['The phone has been ringing for eleven minutes. I know because my landlord has called twice to complain.',
        'I’m Silas Vale. Private investigator, license suspended. My sister’s case goes back to court at dawn. The phone rings again.']);break;
    case 'phone':
      if(f('hired'))say(1,'This is an escrow message. If I have a pulse, I still need you. If I don’t, you’re already paid.');
      else {talk(['Vale Investigations. You’re on speaker. If you’re selling an alibi, I can’t afford one.',
        [1,'Mr Vale. I need you to investigate my death. My name is Mira Sen.'],
        'People usually give me a little more notice.',
        [1,'My death certificate went through at seventeen minutes past midnight. My body is still warm. I’m drinking tea.']],
        [['Who signed the certificate?','signed'],['Why call a suspended PI?','why'],['I’ll take it. Where do I start?','hired']])}break;
    case 'signed':set('askedSigned');talk([[1,'I can’t tell you yet. Your temple relay copies every word it thinks you’ll want to remember.'],
      [1,'There’s a red ring in the corner of your eye when it does that. You’ve learned to ignore it. Try looking.']],
      [['Take the case','hired'],...f('askedWhy')?[]:[['Why me?','why']]]);break;
    case 'why':set('askedWhy');talk([[1,'Seven years ago you told the tribunal your sister shut the gates on Ward Nine. I heard you say it.'],
      'I testified behind closed doors.',[1,'I was the one who closed them.']],
      [['Take the case','hired'],...f('askedSigned')?[]:[['Ask about the certificate','signed']]]);break;
    case 'hired':set('hired');talk([[1,'Check the register on your computer. Read the small print. Then go to Len’s noodle stall. He kept something dry for me.'],
      'She hangs up. The escrow clears. Enough to pay my rent for the year, down to the last late fee.']);break;
    case 'recordingDone':recording();break;
    case 'trustRin':
      set('trustRin');say(0,'The courier slot accepts Rin’s badge number. A minute later the receipt comes back, signed in green. She’s drawn a cup of coffee beside her name.');break;
    case 'keepCoat':
      set('keepCoat');say(0,'The coat is still on my rack. Three uneven stitches close the lining. I leave the end of the thread sticking out.');break;
    case 'pc':sound.cue('console',.2);
      if(recordingReady())puzzle('memory');
      else if(f('recording'))say(0,f('trustRin')?'Rin’s receipt is the only thing in the tray.':'A scrap of blue wool is caught in the keys.');
      else if(!f('hired'))say(0,'Three overdue invoices. One appeal hearing before six. I’ll take my chances with the phone.');
      else if(knows('death'))say(0,'Mira Sen. Deceased at 00:17. The last line has space for a pulse. Nobody put one in.');
      else{find('death','oath');unlock(1);
        talk(['Mira Sen. Civil death at 00:17. A line below it flashes in amber. Body not required.',
        'Her last job was certifying the statement of Orin Voss, the councilor who says he drove the final train out of Ward Nine.',
        [7,'I remember every child, every face. I remember a gull crying in that sealed cab at 21:06.'],
        'The city gave him a statue. They put my sister’s name on the gate that killed a hundred and sixteen people. Len still works the Night Market.'])}break;
    case 'wall':if(!f('birdA')){set('birdA');award('birdA');say(0,'Something pinned to Juno’s picture. A newsprint crane. My sister taught the children in the shelter to make them.')}
      else say(0,'The red thread ends at a photo of me leaving the tribunal. Someone circled my hands. I was carrying two coats.');break;
    case 'file':if(f('truth')&&!f('key')){set('key');award('key');say(0,'Juno’s spare toolbox key. It was taped inside a folder marked Personal Effects. I can still read her handwriting through the glue.')}
      else say(0,f('key')?'The back of the drawer is bare.':'These are Juno’s things. I need a reason to go through them.');break;
    case 'exit':if(knows('death'))openPanel('map');else say(0,'One loose end in the office first.');break;
    case 'len':
      if(!f('len')){set('len');unlock(18);talk([[2,'Vale. I’ve kept your sister’s tab open. If I close it I have to tell the tax office she’s gone.'],
        'Mira said you kept something dry.',
        [2,'Ninth locker. She said to punch in the time the city stopped caring whether she breathed. Four digits.'],
        [2,got('letter')?'That envelope. Is that my kid’s drawing? I left it in the wash.': 'One favor. My kid mailed a letter. I left it in a red apron at Spin Cycle. Don’t open it. Please.']],
        got('letter')?[]:[['What was Mira doing here?','noodles'],['I’ll look for the letter.','close']],got('letter')?'deliverLetter':'',2)}
      else if(got('letter'))act('deliverLetter');
      else ask(2,f('letterDone')?'I’m closing early. Two stops.':f('locker')?'I’m still missing that letter. Red apron, Spin Cycle.':'Locker 09. The hour and minute, just like the register.', ['Ask about Mira','noodles'],['Leave','close']);break;
    case 'deliverLetter':
      drop('letter');set('letterDone');talk(['I hand him the sealed envelope. Len dries his hands twice before he opens it.',
        [2,'It’s an address. He’s living just two stops away. There’s a drawing on the back.'],
        [16,'Dad, I remember you putting me on that train. You can stop sending me recordings of it. I’d like you to come over instead.'],
        [2,'I kept buying him better copies. Never occurred to me to take a train. You need a witness, call.']]);break;
    case 'noodles':say(2,'She ordered two bowls. One for herself. One for the girl at the end of the counter. There was no girl.','I used to set a place for my wife. People do what they have to do to get through dinner.');break;
    case 'locker':if(!f('len'))say(0,'A row of locked boxes. I need a number.');else if(f('locker'))say(0,'Just the warm spot where the wafer sat.');else puzzle('pin');break;
    case 'openLocker':set('locker');award('wafer','stub');unlock(2,3,16);
      talk(['Inside, a glass wafer wrapped in an old train ticket. One side smells of disinfectant. The other smells of the river.',
        [1,'Two records, Mr Vale. Follow the living one to the Glass Clinic. Follow the dead one to Ninth Street. When they disagree, put them side by side.']]);break;
    case 'wash':if(!f('letter')){set('letter');award('letter');say(0,'The red apron is soaked. Inside a sealed pocket, a perfectly dry letter to Len. I leave the flap alone.')}
      else say(0,'My reflection goes around with a red apron.');break;
    case 'doctor':
      if(f('patient')&&got('pollen')){drop('pollen');set('doctorDone');say(3,'Here. Watch the sample under the black light. See how the cells part like a seam?','I can prove a memory was cut, even after it heals. I’ll demonstrate under oath.')}
      else if(!f('patient')){set('patient');talk([[3,'Registry inquiries are upstairs. The living queue here.'],
        'I’m pursuing a woman who seems to be in both lines.',
        [3,'Mira left a slot open for you. Put her wafer in the chair and line up the two signals. Keep your head well away from the crown.'],
        [3,got('ampoule')?'Keep that vial sealed until you find the blue lilies in her garden. I need their pollen.':'And if you get into her garden, I could use pollen from a blue lily. Take a sterile vial from the trolley.']],
        [['What happened to the last patient?','lastpatient'],['Step back','close']])}
      else ask(3,f('doctorDone')?'The cells remember the scissors.':got('ampoule')?'The glass is sterile. Take it to the blue lilies.':'I need a blue lily sample. Take a vial before you go.',['Ask about the chair','lastpatient'],['Leave','close']);break;
    case 'lastpatient':say(3,'He came in to have his wedding removed. He came back every Thursday with flowers for the receptionist.','She was his wife. I transferred them both.');break;
    case 'vial':if(!f('vial')){set('vial');sound.cue('sample',.3);award('ampoule');say(0,'A sterile vial. The cap fluoresces when it’s full.')}else say(0,'Empty glass. The rack is sticky.');break;
    case 'chair':if(knows('pulse'))say(0,'Two signals, perfectly aligned. No trace of death.');
      else if(!f('patient'))say(3,'Talk to me before putting something in that machine.');
      else if(!using)say(0,'A slot shaped like Mira’s wafer.');else puzzle('wave');break;
    case 'scanDone':sound.cue('pulse');drop('wafer');find('pulse','song');unlock(4);
      talk([[3,'A live retinal reflex. Pulse eighty-one at 00:31. Fourteen minutes after her civil death.'],
        'The scanner sings four notes. My hand reaches for a glass that isn’t there.',
        [3,'Most people remember the Blue Hour by the drinks. Ask the singer about that little tune. And compare those times in your casebook.']]);break;
    case 'chart':say(0,knows('pulse')?'Every file carries a tiny red ring. The scar left by a cut.':'The patients are listed by the number of minutes they can afford to lose.');break;
    case 'inez':
      if(got('master')){drop('master');set('songDone');say(4,'That last verse is my mother laughing. The label said it broke the mood.','Tonight I’m going to let her laugh across the city. If you need the whole room to listen, give me a sign.')}
      else if(!f('inez')){set('inez');unlock(12);talk([[4,'You’re standing where Mira stood last night.'],
        'She sent me here. Four notes in a clinic. Yours?',
        [4,'Mine. The piano keeps the score. Play it on the jukebox. Mira bought every copy on the one condition that I never perform it.'],
        [4,got('ribbon')?'That tape in your pocket is my only master. Kit at Radio Free Nine has a spare reel. Will you wind it for me?':'I lost the original tape on a train. Kit at Radio Free Nine has a spare reel. Put them together if you find it?']],
        [['Why did you sell?','sold'],['Leave the stage','close']])}
      else ask(4,f('songDone')?'I saved you a seat.':'The piano knows the order. The jukebox listens.',['Why sell a song?','sold'],['Leave','close']);break;
    case 'sold':say(4,'My mother needed a place where the windows opened. Up here that costs about as much as a lifetime’s work.');break;
    case 'piano':say(0,'Someone numbered the keys from left to right. In pencil above the score, 2 · 4 · 1 · 3.');break;
    case 'jukebox':if(!f('inez'))say(0,'There’s a lock on the request queue. Perhaps the singer has a key.');else if(f('music'))say(0,'The last selection is still spinning.');else puzzle('melody');break;
    case 'musicDone':set('music');unlock(5);
      talk([[4,'That was the interval between a person sitting down in the chair and being someone else.'],
        'The glass fogs up. A rooftop address appears in the condensation. The Glasshouse. Three floors above the clinic.']);break;
    case 'bloom':if(!f('sample')&&using){drop('ampoule');award('pollen');set('sample');sound.cue('bow');say(0,'The vial glows cold in my pocket. Kade will want to see this.')}
      else say(0,f('sample')?'A blue streak on one petal marks the place I took the sample.':'Star lilies. The pollen shines under my fingernails. I’d need sterile glass to carry a sample.');break;
    case 'desk':
      if(!knows('register')){find('register');say(0,'In the ledger, Voss has a standing lease on eight minutes of someone else’s life. Donor 09. Initials J.V.','A pencilled instruction in the margin. For a private line, turn the water on.')}
      else if(f('truth'))say(0,'Voss bought eight minutes. There are thousands more contracts here.');
      else if(!knows('witness'))say(0,'I need Mira’s side of this. The margin mentions the water valve.');
      else if(!f('link1'))say(0,knows('cab')?'I should compare the cab log to the councilor’s oath.':'I still need to know who drove the train.');
      else{set('truth');unlock(8,19);talk(['I trace the ink with my thumb. The ledger reads the coil in my temple. A second name appears under Juno’s. Silas Vale.',
        [1,'Your sister left you something in her flat. Take the spare key from your office files.'],
        'You have me down for eight minutes too.',
        [1,'You sold yours. Go to Votive Chapel. They keep the voices people can no longer bear to hear.']])}break;
    case 'pump':sound.cue('bow',.33);if(!knows('register'))say(0,'A brass wheel. Almost no resistance.');else if(!f('link0'))say(0,'The voice on the line wants to know how a dead woman could call. I need to link two records in my casebook.');
      else if(knows('witness'))ask(1,'I can keep the line open a little longer.',['Why the song?','songwhy'],['What did you take from me?','mycut'],['Disconnect','close']);
      else{sound.cue('airwaves');find('witness');talk([[1,'I killed Mira Sen on paper. Civil death breaks a witness contract and releases the evidence in escrow. I put your name on it before I filed.'],
        'Why erase yourself? You could have gone to the papers.',
        [1,'Every time I tried to testify, I woke up with an appointment to have my teeth cleaned. The contract edited the intention out of me.'],
        [1,'The Engine gives a customer someone else’s past. A rescue. A grieving wife. A perfect alibi. It cuts the original out of the donor.'],
        [1,f('link1')?'You’ve matched the voice in the cab to his oath. Now touch the ledger again.':knows('cab')?'Compare the cab log with his oath. Then touch my ledger again.':'Find out who was in that train cab. Match the log to the oath. Then touch my ledger again.']],
        [['Why the song?','songwhy'],['Did you cut me?','mycut'],['Disconnect','close']])}break;
    case 'songwhy':say(1,'Repetition makes a seam easy to find. I put that tune in every operation. A stitch I could pull later.');break;
    case 'mycut':say(1,'I can show you the invoice. I can’t give you back the man who signed it.');break;
    case 'bag':if(!f('coil')){award('coil');set('coil');say(0,'Transit service kit. Dry socks, copper winding and a yellowing picture of the entire night shift. I take the winding.')}
      else say(0,'The night shift picnic. Juno is standing on a chair to fit the whole crew under her umbrella.');break;
    case 'ticket':if(f('ride'))travel(20);
      else if(using){drop('stub');set('ride');sound.cue('stamp');unlock(20);talk(['The validator stamps yesterday’s date. Seven years of yesterdays. The doors of Carriage 09 breathe apart.'],[['Board the train','go:20'],['Stay on the platform','close']])}
      else say(0,'The old validator only takes a paper ticket.');break;
    case 'train':if(f('ride'))travel(20);else say(0,'The cab has no driver. The validator is still running.');break;
    case 'seat':if(!f('ribbon')){set('ribbon');award('ribbon');say(0,'Between the seats, a nest of recording tape. The paper leader has a lipstick kiss and a name. Inez Blue.')}
      else say(0,'My thumbnail fits into a crescent cut in the yellow plastic.');break;
    case 'hatch':if(!f('tower')){set('tower');unlock(22);say(0,'Someone removed the recorder. A maintenance tag points to the Signal Tower. A note in grease pencil says the relay died.',got('relay')?'Good thing I brought a working relay.':got('coil')?'I have a coil. Pax Repairs can supply the cell.':got('battery')?'Pax gave me a cell. I need the coil from the platform service bag.':'A spare coil from the platform service bag, a power cell from Pax Repairs. I can put them together.')}
      else say(0,'A label for every wire. In Juno’s neat, square capitals.');break;
    case 'pax':
      if(!f('battery')){set('battery');award('battery');talk([[12,'Vale. I kept one of these charged for you. Your sister paid in advance.'],
        'She knew I’d come?',
        [12,got('coil')?'She knew you’d come late. That coil you brought wraps around the cell.':'She knew you’d come late. There’s a coil in the service bag at Ninth Street. Wind it around the cell.']],
        [['Was she afraid?','afraid'],['Thanks, Pax.','close']])}
      else ask(12,'Copper round the cell. Don’t leave the relay wet.',['Was Juno afraid?','afraid'],['Head out','close']);break;
    case 'afraid':say(12,'She kept asking if a train could float. I thought she was being funny. I showed her where we keep the life jackets.');break;
    case 'grid':if(f('powered'))say(0,'Four interlocking signals. The brass levers set the route.');
      else if(using){drop('relay');set('powered');sound.cue('circuit');say(0,'The whole wall lights up. Two signals are red. The levers switch adjacent points together.')}
      else say(0,got('coil')&&got('battery')?'The relay is missing. Combine the two parts in your inventory.':'A ring of copper around a power cell. The missing relay has left a perfect outline in the dust.');break;
    case 'lever':if(!f('powered'))say(0,'Nothing. The track panel needs power first.');else if(f('points'))say(0,'A clear route all the way down to the sea.');else puzzle('points');break;
    case 'pointsDone':set('points');sound.cue('airwaves');say(0,'Four greens. The radio crackles. I remember a voice I have spent seven years trying to forget.');break;
    case 'radio':if(f('link1'))sound.cue('spring');else sound.cue('airwaves');
      if(f('link1'))say(0,'I play the squeak once more. Just a spring under a seat. The only part of her rescue Voss couldn’t explain.');else if(!f('points'))say(0,'Static. The track has to be clear for playback.');
      else{find('cab');sound.cue('airwaves');talk([[6,'This is Juno Vale, sole operator, cab sealed. Twenty-one oh six. I’m taking the school siding. There’s still time.'],
        'A gull shrieks inside the cab. Then she laughs.',
        [6,'Silas, if you hear this, I finally fixed the squeak in Dad’s seat. It’s a whole bloody bird now.'],
        'That private joke. In someone else’s testimony. I can compare the two accounts in the casebook.'])}break;
    case 'kit':find('city');ask(10,'I can give you eight minutes of airtime at dawn. People trust that forecast with their lives. Give me witnesses and I’ll put them on live.',
      ['How many voices?','voices'],['What about the court?','broadcast'],['Leave','close']);break;
    case 'voices':say(10,'Three independent callers can force a public consent hearing. People here have their own reasons to stay quiet. Give them a reason to speak.');break;
    case 'broadcast':say(10,'A court accepts a certified memory. A listener can hear someone change their mind halfway through a sentence. I’ll take the listener.');break;
    case 'reel':if(!f('spool')){award('spool');set('spool');say(10,'Take the empty reel. Whatever you put on it, keep the first breath. That’s how you know it’s live.')}
      else say(0,'The take-up reel turns under the red light.');break;
    case 'box':if(f('openedBox'))say(0,'Chips in the red enamel. Juno took this box on every train she drove.');
      else if(using){drop('key');set('openedBox');unlock(9);talk(['My key fits. Under the tools is a paper strip from a flood-line phone. Tide Memorial, final unanswered call.',
        [6,'You once told me rain sounds different over the telephone. Go and listen, Si. You need to know where I was going.']])}
      else say(0,'Dad gave us each a key to her toolbox. My copy is in my office drawers.');break;
    case 'coat':if(!f('watch')){set('watch');unlock(17);award('watch');say(0,'A stopped watch in the pocket. The engraving reads Captain Ruth. There’s a clockmaker called Second Hand under the tracks.')}
      else say(0,'The sleeve is stiff with salt.');break;
    case 'payphone':if(f('passage'))say(0,'I keep the receiver to my ear for a few seconds after the recording ends. The line hums in the same key as the ferry.');else if(!f('openedBox'))say(0,'The receiver is warm. It needs a call slip for playback.');
      else{find('call');unlock(10);sound.cue('warning',.43);talk([[9,'This is Ruth at Salt Pier. Nine is shut. It’s only 21:04. We have children on the school side. Send the train. Please.'],
        'Behind her, a bell keeps sounding. A hand covers the mouthpiece.',
        [9,'No, sweetheart, the river doesn’t know our names. Go on back inside.'],
        'I write down the number of the pier.'])}break;
    case 'craneB':if(!f('birdB')){set('birdB');award('birdB');talk(['A paper bird with a brass name rubbed into one wing. I tuck it inside my coat.'],[],'',0)}
      else say(0,'Fresh carnations. Someone comes down here every day.');break;
    case 'names':say(0,'One hundred and sixteen names cast in bronze. Where Juno’s should be, four small holes and a clean rectangle.');break;
    case 'ruth':
      if(got('fixed')){drop('fixed');set('watchDone');sound.cue('watch',-.23);say(9,'Hear it? Two ticks close together and then a pause. My father made it that way.','I’ll swear to the time. Tell Kit he can put me on the air.')}
      else if(knows('call')&&!f('passage')){set('passage');unlock(21,11);
        talk([[9,'I remember the click at the end of that call. That click meant absolutely nobody was coming. Then the tracks started to hum.'],
          'My sister.',
          [9,f('watchDone')?'She borrowed this watch to time the crossing. Listen. I still count the seconds in pairs.':got('watch')?'I lent her that watch in your pocket. Sui at Second Hand can get it ticking again.':'I lent her my watch to time the crossing. Look in her oilskin. If you find it, Sui at Second Hand can fix it.'],
          [9,'Come on. I’ll run you over to the old Schoolhouse. The path to Sluice Nine starts there.']],
          [['Cross to the shelter','go:21'],['Ask about the children','children'],['Stay on the pier','close']])}
      else ask(9,f('passage')?(f('watchDone')?'Right on time, Vale. The ferry’s ready.':'Still running the crossing. Still missing a watch.'):'I only cross for someone with a call slip. Check the phone by the memorial.',['Tell me about the children.','children'],['Step away','close']);break;
    case 'children':say(9,'The city calls them the rescued. They’re adults now. You should hear the things they call the city.');break;
    case 'ferry':if(f('passage'))travel(21);else say(0,'A night ferry. I need the captain’s say-so.');break;
    case 'sui':if(got('watch')){drop('watch');award('fixed');talk([[13,'Ruth’s little tide watch. Salt in the movement. Looks like it stopped the night the river came up.'],
        'Can it be made to run again?',
        [13,'Of course. But first we write down the time it stopped. That part matters too. Take it back to her.']])}
      else say(13,'I fix clocks. If you want time back they do that upstairs. I wouldn’t go.');break;
    case 'craneC':if(!f('birdC')){set('birdC');award('birdC');say(0,'A child drew a little pair of shoes on this paper bird. In case it had to walk home.')}
      else say(0,'The rest of the flock sways in a draught.');break;
    case 'cots':find('roll');talk(['Thirty-two small ticks in the roll book. A teacher’s note at the bottom.',
      [6,'All aboard. Tell my brother the cab is too small for two. Tell him I found another way out.'],
      'Nobody ever saw her come out. I have read this line four times.']);break;
    case 'lesson':find('map');say(0,'A drawing of the sluice controls in chalk. Inland 3. Midpoint 1. Seaward 4.','The teacher put it low enough for a child to reach. Someone underlined the final number twice.');break;
    case 'medkit':if(!f('fuse')){award('fuse');set('fuse');say(0,'A ceramic fuse in a waterproof pouch, labeled emergency gate supply.')}
      else say(0,'A box full of tiny bandages and a sugar tablet.');break;
    case 'breaker':if(f('fused'))say(0,'The indicator holds steady.');else if(using){drop('fuse');set('fused');sound.cue('circuit');say(0,'The old supply takes the load. Three dials spring back to zero.')}
      else say(0,'The empty socket calls for a ceramic emergency fuse.');break;
    case 'pressure':say(0,'Water on one side. A dry cable duct on the other. The duct leads straight to the city archive.');break;
    case 'sluice':if(!f('fused'))say(0,'Power lost. Check the breakers.');else if(!knows('map'))say(0,'Three weathered dials. Someone copied the settings onto the Schoolhouse board.');
      else if(!knows('order'))puzzle('dials');else say(0,'Executive override. O.V. Still lit after seven years.');break;
    case 'dialsDone':sound.cue('hydraulic');find('order');talk(['At 21:04 the city chose between a street full of water and a room full of machines.',
      [7,'Executive override. Close Nine. There are four million insured memories downstream of that door.'],
      knows('voice')?'O.V. on the override. Juno on my tape. I need to compare those two records.':'The original credential still reads O.V. The voice in court was my sister’s. I should listen to the tape at the chapel.']);break;
    case 'priest':
      if(['birdA','birdB','birdC'].every(got)){drop('birdA','birdB','birdC');set('birdsDone');say(14,'Three voices folded into paper. We can put their names back in the register.','You thought you were bringing me birds. You’ve given three families permission to grieve. I’ll be there at dawn.')}
      else say(14,f('birdsDone')?'Three more candles burn tonight.':'Juno made paper birds with the children. One went to your office. One to the memorial. One is still at school. Bring all three and I can restore the names.');break;
    case 'tape':if(knows('original')){say(0,'Now I can hear the splice. The little click between my breath and the first word.');break}find('voice');talk([[14,'A confession belongs to the confessor. You paid us to keep this one for seven years. You brought it in three days before the flood.'],
      'I hear my own voice. Younger. Someone is feeding me lines.',
      'Yes. That’s my sister saying close the gate. I’d know her anywhere.',
      [14,'You told me it was an insurance voice test. After the flood they played it at the inquiry.'],
      'The court put my voice back into my head. It even gave me the memory of walking to the stand.']);break;
    case 'oren':
      if(!f('archivist')){set('archivist');talk([[5,'I filed a thousand endings for your sister. All under the same name. The oldest one is the only one with sprocket holes.'],
        'You have film?',
        [5,'In the red drawers. Get the plate. Read it on my machine. Then we can talk about the price.']])}
      else if(knows('original')){find('price');say(5,'Your payout bought your mother six months in care. Voss bought those months from her again after she died. Look at the ledger.','I did the indexing. I told myself a file was a very small part of a crime.')}
      else say(5,'The red drawers, Vale. Then the reader here.');break;
    case 'drawers':
      if(!f('archivist'))say(0,'A million files. One exasperated archivist. I should start with him.');
      else if(!f('plate')){set('plate');award('plate');say(0,'A negative etched into metal, tucked inside a child’s report card. It weighs more than I expect.')}
      else say(0,'The drawer is lined with old eviction notices.');break;
    case 'film':
      if(knows('original'))say(0,'The splice still makes my stomach turn.');
      else if(using){find('original');unlock(23,15,12);talk(['Frame one. Juno says close the gate during a safety drill. Frame two. I identify the voice for an insurance form. Frame three. Two cuts.',
        [1,'Edit approved. Mira Sen.'],
        'There’s another page. My signature. I sold eight minutes of context to pay a hospital bill. I let someone else decide what the words meant.',
        [1,'I know what I did. Put my name on the record. Take that plate to Free Press. They can print a writ the court has to honor.']])}
      else say(0,'A dry negative goes under the lens.');break;
    case 'finch':ask(15,f('printed')?(f('public')?'Your names are in type. No taking it back now.':'I’ve locked the original away. Nobody gets those names from me.'):'Bring a plate to the press and you can print a writ. Ink takes longer to edit than a person.',['Why help us?','finchWhy'],['Leave','close']);break;
    case 'finchWhy':say(15,'My dad bought the memory of putting me on the train. He was at work that night. I’d rather have the hour he spent earning it.');break;
    case 'press':
      if(f('printed'))say(0,'The copy is already drying in the window.');
      else if(using){drop('plate');award('writ');set('printed');sound.cue('press',.27);talk([[15,'One writ for the Skybridge guard. One facsimile for my files. I have a question for the front page. Who do we name?']],
        [['Name Mira and me. Print the whole edit.','openPress'],['Keep the witnesses anonymous.','quietPress']])}
      else say(0,'The press accepts a steel proof plate.');break;
    case 'openPress':set('public');say(15,'Vale and Sen. Top of the page. I’ll make the type big enough for a tribunal to read.');break;
    case 'quietPress':say(15,'Names withheld. They’ll call it a rumor. At least the two of you will live to argue about it.');break;
    case 'rin':
      if(f('access'))say(11,'I left the elevator on manual. Go up.');
      else if(using){set('access');drop('writ');unlock(14);
        talk([[11,f('public')?'I saw your name coming off the press. You know they can charge you too?':'No names. Fine. The seal is enough for me.'],
          [11,'Voss is waiting upstairs. Don’t let him make you feel special. He’s had this conversation with you before.']],
          [['How many times?','cycle'],['Take the lift','go:14'],['Stay here','close']])}
      else say(11,'Bring a writ with a physical seal. The last three digital ones disappeared while I was reading them.');break;
    case 'cycle':say(11,'This is the fourth time you’ve shown me your face. The first time you gave me a picture of your sister. The second time you asked who she was.');break;
    case 'lift':if(f('access'))travel(14);else say(0,'The lift is controlled from the booth.');break;
    case 'voss':
      if(!f('offer'))talk([[7,'Silas. Sorry about the video link. How’s the rent?'],
        'You’re paying my escrow.',
        [7,'Mira used my account. I could stop it. But every time you come this far, you choose to forget. I’m curious whether you’ll choose differently.'],
        [7,'The gate saved four million lives as they remembered them. Now I can give you Juno. Every last minute we kept. Alive enough to argue over breakfast.']],
        [['Ask what happened to her body.','body'],['Accept the private offer.','accept'],['Refuse the offer.','refuse']]);
      else say(7,f('bargain')?'The private branch is waiting for you beneath the court.':'Do you really think a city can wake up from the same dream gracefully?');break;
    case 'body':talk([[7,'She took the remaining carriage over the gate to draw the water away from the school. They never recovered that carriage.'],
      [7,'When I remember her hands on the controls I feel brave. Is that such a terrible thing?']],
      [['Take his private offer.','accept'],['Turn him down.','refuse']]);break;
    case 'accept':set('offer','bargain');say(7,'A private line, then. My laptop holds the signatures. Leave the red ring running and you can take her home.');break;
    case 'refuse':set('offer');say(7,'You said that the first time, too. The signet is on my laptop. You’ll need it at the tribunal.');break;
    case 'lap':if(f('verdict'))say(0,'The executive seal on the laptop is grey. The court has suspended it.');else if(!f('offer'))say(0,'The screen is locked. Voss is waiting on the video link above the chair.');else{find('sig');unlock(13);say(0,'Orin Voss. O.V. The seal matches. His list includes the judge, the clerk and the person who sold him the memory of his first kiss.','A summons flashes on the screen. The High Tribunal has moved the hearing forward. I’m due now.')}break;
    case 'stand':if(f('verdict'))say(17,'The order has been served. The vault is under the archive.');else puzzle('trial');break;
    case 'trialDone':sound.cue('stamp');set('verdict');award('root');find('consent');
      talk([[17,'The original verdict against Juno Vale is vacated. All executive seals are suspended pending review.'],
        [1,'I enter a plea of guilty. Please keep the recording running this time.'],
        [17,'Mr Vale, by escrow designation you are the remaining custodian. One root cylinder. One intervention. Use it at the sealed door of the Civic Archive.'],
        'The clock says eight minutes to six. For once the court has finished early.']);break;
    case 'vault':
      if(f('gateOpen'))travel(7);
      else if(using){drop('root');set('gateOpen');unlock(7);travel(7);sound.cue('motor');talk([[8,'Good morning, Silas. You have visited three times. Would you like the usual ending?'],
        'The ring expands across my vision. All these years I thought it was the scar. It was the recording light.'],
        [['Let me hear her first.','halo'],['Let me look around.','close']],'',0)}
      else say(0,'A socket for something cylindrical. The inscription reads custodians only.');break;
    case 'halo':
      talk([[6,'If you brought milk, I bought milk too. We’ll have to make pancakes.'],
        'That’s the last message you ever left me.',
        [6,'It was the last ordinary one. You always play it first.'],
        [8,'I can predict the rest of this conversation with ninety-seven percent confidence.'],
        'I find myself hoping for the other three percent.']);break;
    case 'leftbank':say(8,'Donors retain physical habits. A pilot may forget the sky and still reach for a throttle. A brother may forget his sister and set two places.');break;
    case 'rightbank':say(8,'The most popular licensed memory is a father saying he is proud. We sell it in sixteen languages.');break;
    case 'core':openPanel('ending');break;
    default:say(0,details[id]||'There’s no fresh lead here.');break;
  }
}
const details={
  window:'From this high up, rain looks like an error in the picture. Downstairs it comes in through the ceiling.',
  crate:'Len stacks the empty bottles nine to a crate. City law requires ten. His small revolution.',
  walk:'Every stall sells an hour you could have spent somewhere else. Weekends in cities that no longer exist.',
  soda:'A can of summer rain costs twice as much as the real thing.',
  sign:'The only departure is seven years late. The only arrival has been crossed out.',
  ash:'Two glasses. One lipstick mark. The second glass is full of rainwater.',
  bottles:'Every bottle has a little brass tag. Someone’s last good evening.',
  moon:'The moon rises above a neighborhood that no longer has a surface.',
  poster:'Juno drew a carriage onto the end of this train. A place to put the people who missed it.',
  bed:'She always slept against the wall. The other half was for maps.',
  port:'There’s a line of salt just below the window. It’s higher than my shoulder.',
  statue:'The face is a composite of seven mothers. The donor plaque names only the man who paid for it.',
  bollard:'A passage costs one memory of dry land. A very old joke, scratched into the brass.',
  freight:'School uniforms in sealed containers. Ordered before the flood. Still waiting for someone to sign.',
  gate:'Beyond the glass a piece of yellow cloth keeps catching on a bolt, then slipping free.',
  mixer:'A fader labeled Silence has been taped down. Kit doesn’t trust it.',
  sky:'Traffic marshals sell the best approach to the sunrise by the second.',
  scales:'The scales are decorative. The real weights are on the far side of the glass.',
  docket:'The docket requires three names in order. The driver. The person who closed Nine. The person who approved the splice.',
  fire:'A real fire burning real wood. A whole district could heat itself on the price of that log.',
  sun:'On the back of the screen someone practiced a signature a hundred times. Never the same twice.',
  barrier:'A strip of paint and a polite red light. The higher you go, the thinner the borders get.',
  bot:'A platform porter. Still asking an empty room if anyone needs a hand.',
  parts:'Pax stores her screws by the machine they came from. Each drawer has a date of death.',
  cell:'Enough little blue hearts to get the whole block moving.',
  clock:'Every clock here is set to the last minute its owner remembers. None agree.',
  spring:'A clock with no hands, made for a client who only missed the sound.',
  green:'From this angle the towers look like the teeth of a clock.',
  door:'Wet footprints go in two directions. One set of shoes. Someone changed their mind.',
  basket:'An inventory of single socks. Signed and witnessed twice.',
  soap:'Soap, bleach, a sachet for getting unpleasant associations out of wool.',
  rose:'From the aisle it looks like a flower. From here I can see the individual thumbprints.',
  votive:'One flame per name, renewed at midnight. A tiny municipal budget nobody has dared cut.',
  intercom:'An old message from Juno asking passengers to let people off before getting on. She sounds tired and ordinary.',
  railDoor:'Salt has sealed the sliding doors together. The evacuation arrows point down.',
  aerial:'A flash of red. Four seconds of dark. Another flash. A city feeling for its own pulse.',
  posterWall:'A fist on an orange sun. Under it a line in tiny letters. Paid for by the people who stayed.',
  safe:'The safe is unlocked. Finch uses it to keep the flour for his bread dry.'
};
