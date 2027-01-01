'use strict';
// THE NIGHT LINE. Entries are [label, centre x, centre y, width, height, ...spoken lines].
// The appended targets keep the old IDs and order intact.
// Bell strikes measured in seconds from a successful inspection.
const returnCalls={
  detail28_0:{starts:[.08],decay:1.55,pan:-.45},
  detail29_3:{starts:[.08,1.08],decay:.35,pan:.54},
  detail30_3:{starts:[.08,.38,.68],decay:.27,pan:.63}
};
const fieldwork=[
 [
 ['Desk lamp',57,45,11,14,'Three tenants in this building know how to fix that lamp. All three send me a bill.'],
 ['Palm',78,31,9,21,'Juno watered it on Sundays. For the first year I kept forgetting which day it was.']],
 [
 ['Stock pot',20,58,10,10,'Len lets the broth simmer overnight. He says the city tastes different after the last train.'],
 ['Drain',67,87,14,10,'A little river of pink and blue. There’s a wedding ring caught in the grate.']],
 [
 ['Orchids',72,40,9,15,'Real orchids. The card says thanks for helping me forget who sent these.'],
 ['Cross',94,21,9,10,'The red cross runs on a separate circuit. It stayed lit through the flood.']],
 [
 ['Strip light',50,14,15,10,'The ballast hums a half step below the rails. Dad used to tune his guitar down here.'],
 ['Signal post',6,52,7,17,'A hundred layers of yellow paint. You can still feel the old flood line with your thumb.']],
 [
 ['Neon moon',26,24,10,12,'On my first date here I promised her the moon. The owner wanted eighty for it.'],
 ['Curtain',5,17,10,10,'Behind the velvet there’s a little brass hook for the singer’s coat. Still warm.']],
 [
 ['Fern',32,51,10,14,'There’s a wedding photograph in the soil. Somebody was expecting a family tree.'],
 ['Lantern',89,16,10,14,'A moth has been circling that lamp for as long as I’ve been here. We both need a better plan.']],
 [
 ['Ladder',28,48,10,39,'Bottom rung polished bright. Nobody ever asks for the high shelves.'],
 ['Reading stool',73,78,9,15,'One short leg, propped up with a folded copy of the city charter.']],
 [
 ['Catwalk',50,71,16,17,'The metal under my feet is warm. All those summers people paid to live twice.'],
 ['Suspension cables',67,23,9,14,'A cable as thick as my wrist. Somebody tied a tiny pink ribbon around it.']],
 [
 ['Suitcase',10,83,10,9,'She packed for two nights. I’ve had seven years to get used to that.'],
 ['Framed photo',88,54,8.5,11,'That blur with his eyes shut is me. She kept the one where I was laughing.']],
 [
 ['Bridge',49,24,17,10,'I used to take that bridge to school. On the way home we always walked the long way.'],
 ['Candles',35,76,11,11,'The wax has set around a set of keys. Someone came home with nowhere to use them.']],
 [
 ['Mooring rope',10,85,18,14,'My sister could tie a bowline one handed. I still have to say the bit about the rabbit.'],
 ['Dock crane',77,18,17,21,'They left the hook hanging above the old ferry berth. When the tide turns it rings against the mast.']],
 [
 ['Warning lamp',18,23,9,11,'There’s a dead fly inside the warning light. It casts a very convincing shadow.'],
 ['Floor grate',38,90,24,12,'Dry as a bone. The pumps on this side had a maintenance budget.']],
 [
 ['Lava lamp',11,46,8,18,'A tiny red planet goes up and comes down. The only thing in here that keeps a schedule.'],
 ['Coffee mug',63,72,8,11,'The coffee has a skin. Kit’s been on the air longer than he thinks.']],
 [
 ['Light columns',31,31,9,19,'They turn the lights up whenever a witness cries. Helps the cameras.'],
 ['Bench',53,62,18,11,'Somebody under the bench carved the same word a hundred times. Please.']],
 [
 ['Orrery',7,24,9,13,'Solid gold planets. He’s got the whole solar system going around his desk.'],
 ['Bonsai',94,24,11,21,'A tree older than this tower. They took the roof off to bring it in.']],
 [
 ['Searchlights',40,23,16,24,'The beams never cross. Even the sky has property lines.'],
 ['Call button',97,49,6,14,'There’s a thumbprint in red ink. Someone went straight from the press to the lift.']],
 [
 ['Scrap heads',9,66,13,16,'A box of identical faces. I catch myself apologizing when I bump into it.'],
 ['Cable reels',88,49,12,12,'The green cable costs double. Pax says it’s the last spool of municipal copper.']],
 [
 ['Pendulum',31,52,9,22,'That pendulum’s a teaspoon. Somebody had to finish the job before breakfast.'],
 ['Tea service',94,75,10,11,'Two cups and a mountain of sugar. The only thing she measures by eye.']],
 [
 ['Extractor',16,20,8,10,'Somewhere behind that fan is the other half of every sock I own.'],
 ['Bench seats',63,69,11,14,'My mother used to sit here and do the crossword in ink. Never saw her cross a word out.']],
 [
 ['Hanging lamp',25,15,10,12,'The glass is thick enough to stop a stone. They’ve had to replace it twice.'],
 ['Steps',67,74,10,12,'The steps have a shallow groove down the middle. People come here on their knees.']],
 [
 ['Red seats',76.25,68,12,15,'A child’s initials pressed into the vinyl with a thumbnail. My hand fits over both letters.'],
 ['Window',24,37,15,16,'The lights on the other side of the glass line up like passengers waiting to get on.']],
 [
 ['Globe',94,24,8,11,'There’s a pin in every city the class wrote to. A piece of string runs all the way to Lima.'],
 ['Lantern',78,53,9,13,'The teacher put a strip of yellow paper inside the glass. It makes the whole room look warmer.']],
 [
 ['Storm light',12,21,10,11,'A yellow work lamp on a cable. I can make out a handprint in the dust.'],
 ['Service drawer',72,79,11,10,'A pack of cards. All four queens have little moustaches. I know that handwriting.']],
 [
 ['Desk lamp',75,47,10,12,'It’s aimed straight at the ink. Finch checks the first copy while the page is still warm.'],
 ['Paper stack',60,85,24,10,'A city’s worth of clean white paper. I can barely bring myself to put a hand on it.']],
 [
 ['Patch board',17,43,26,43,'Three brass sockets have fresh scratches. Market, clinic, rail. The numbers are missing.'],
 ['Lead glass',48,34,21,36,'From up here the tracks curve back on themselves. You could ride all night and end up at your own front door.'],
 ['Blue phone',71,55,12,17,'No coin slot. Under the receiver somebody painted a little house in blue enamel.'],
 ['Recorder',88,52,12,18,'The spool is still threaded. A woman clears her throat. I know that cough.',
  [6,'Night operator, this is Juno. Thirty-two children on the train. I need thirty-two calls when we get in.'],
  'A hand has written three destinations on the tape box. Market kitchen. Clinic darkroom. Lost property at the station.']],
 [
 ['Copper pans',15,32,25,24,'Len grades his pans by sound. The little one rings like a bicycle bell.'],
 ['Soup kettle',19,60,18,20,'Ginger, spring onions and a ridiculous amount of pepper. My eyes start watering before I get close.'],
 ['Bowls',44,52,18,15,'There’s a blue house on the bottom of every bowl. I saw that little house on the telephone upstairs.'],
 ['Dumbwaiter',89,41,21,43,'There’s a brass telephone tag inside the food lift. Market, socket six.',
  [2,'Those kids got off the train without a penny. We put a phone in every kitchen on the street.'],
  'Did anybody call you?',
  [2,'Tao did. He asked me if I’d remembered to turn the soup off.']]],
 [
 ['Hand plate',15,40,17,33,'A hairline fracture in the little finger. I broke mine in the same place trying to impress a girl at the ice rink.'],
 ['Negatives',50,35,27,17,'One photograph for each temporary telephone. The clinic line went straight to socket two.',
  [3,'I took the pictures myself. In the morning the council sent a man to collect the phones.'],
  [3,'He took every one. He never thought to ask about the negatives.']],
 ['Developer',50,60,25,12,'Three shallow trays. The middle one smells like the cupboard where Dad kept the good film.'],
 ['Enlarger',84,43,12,29,'Somebody cut a little square out of the mask. Just wide enough for a telephone number.']],
 [
 ['Suitcases',15,53,20,37,'A row of luggage with labels tied to the handles. Half the addresses are under water.'],
 ['Station clock',51,21,14,19,'Ten past ten. It’s always ten past ten in a clock advertisement. Looks like a smile.'],
 ['Toy train',56,51,17,13,'A little yellow engine. The conductor put a number under the wheels. Rail, socket eight.',
  [16,'I made you a train, Dad. It’s got a telephone inside. You can talk to me all the way home.'],
  'A small voice in a tin boiler. Len missed a whole conversation.'],
 ['Umbrellas',88,56,14,27,'Five umbrellas. Somebody matched the handles by height, like a school photograph.']],
 [
 ['Microphone',20,49,10,33,'I touch the grille. On the other side of the curtain a glass starts to sing.',
  [4,'I made the first test call from the stage. One long ring. We called that the lighthouse.'],
  'Who was on the other end?',
  [4,'Your sister. She asked me to sing until somebody picked up.']],
 ['Mirror',56,30,19,29,'For a second the bulbs draw a halo around my head. It doesn’t suit me.'],
 ['Lipstick',61,53,8,10,'The same shade as the kiss on the tape. It’s called Last Orders.'],
 ['Feathers',86,60,17,26,'There’s a sewing kit tucked into the lining. Every shade of thread except white.']],
 [
 ['Wheel',14,54,18,29,'A brass peg at the top so you can find your way back to center in the dark.'],
 ['Lighthouse',66,33,12,18,'The lamp is still turning out there. Once every twelve seconds the whole bridge goes red.'],
 ['Charts',88,27,15,17,'Someone has marked the old streets in pencil under the water. My first apartment is a shallow reef.'],
 ['Marine radio',86,53,18,18,'A test transmission. Two short rings, then a splash.',
  [10,'For the pier, punch the wave. Two short rings. Leave a second between them or you’ll wake up the tugs.'],
  'Kit was running a switchboard before he learned to shave.']],
 [
 ['Life ring',12,40,10,20,'The rope ends in a knot small enough for a child to grip.'],
 ['Bench',49,50,21,15,'Thirty-two pairs of shoes would never have fit under there. I count them anyway.'],
 ['Pool lights',47,69,25,10,'The bottom of the pool is tiled with tiny blue fish. Most of them are swimming toward the exit.'],
 ['Yellow coat',94,45,10,26,'In the pocket, a telephone card. Three quick rings. A paper bird punched through one corner.',
  [6,'Three for the school. Stay on the line until you hear a grown-up say their name. It doesn’t matter how long it takes.'],
  'There’s a little bit of chalk dust in the cuff. It sticks to my finger.']],
 [
 ['Dead letters',14,52,19,30,'The envelopes all say return to sender. A few have made the trip so often the paper is wearing through.'],
 ['Dispatch tubes',54,49,18,34,'The empty tube takes a punched card. The slots are marked in order of increasing ring count.'],
 ['Red phone',80,53,12,13,'The dial has a stop just past zero. Turn it a little farther and you get a human being.'],
 ['Postal seal',92,57,9,12,'The seal used to say delivered. They filed the last two letters off. Now it’s an instruction.']]
];
const lineScenes={
  needTape:['The operator left a reel beside the blue telephone. I should listen before I start pulling wires.'],
  wired:['I fit the third plug. All over the district, dead telephones start to ring.',
    [6,'Operator, once they answer, let them talk. For once in your life, leave the meter off.'],
    'The operator laughs. I know that laugh. I was up here the night the river came in.',
    [1,'You put thirty-two calls through, Silas. The city recorded the lot. Now it sells them to people who miss having children.'],
    'Where are the originals?',
    [1,'Pneumatic dispatch, below the Civic Archive. You need the ring codes from the club, the pilot house and the old school pool.']],
  again:['The board is warm. Thirty-two little amber lights. I remember sitting here until my legs went numb.'],
  needWire:['The dispatch slot is dark. A strip of paper says to connect the night exchange above my office.'],
  package:['A little cylinder drops into my hand. Inside, thirty-two paper ribbons. I feed the first one through the reader.',
    [16,'Dad? I got here. Did you turn the soup off?'],
    [2,'I did. Are your feet warm?'],
    [16,'One of them is. Can you come and get me?'],
    'There’s a pause so long I reach for the dial.',
    [2,'I’m putting my shoes on now.'],
    [10,'I can ask them on the air if they want their calls back. Or you can send them home in sealed envelopes. Your line, operator.']],
  sealed:['I address every envelope by hand. I get as far as the second one before I have to sit down.',
    [2,'You even left in the bit where I couldn’t find my shoes. Thank you for that.']],
  radio:['Kit opens the line. He asks one question, then takes his hands off the controls.',
    [16,'I’ll take mine. But I want to record something over the end.'],
    [16,'Dad, you don’t have to come and get me this time. I know the way.']],
  privateEnd:['At dawn the postman brings me thirty-two signed receipts. One has a small blue house drawn on the back.'],
  publicEnd:['At dawn the last caller asks Kit to stay on the line. The shipping forecast starts eleven minutes late.'],
  final:['The dispatch tube is empty. The meter on the wall still reads zero.'],
  pickUp:['The red telephone is ringing. I’ve kept somebody waiting long enough.'],
  closed:['I should check the register before I go out.'],
  afterLamp:['Juno used to read in that circle of green light. I leave it on for her.'],
  afterMarket:['Len has put a second spoon on the counter. He’s going to see his son.'],
  afterRail:['For the first time in seven years I hear the station announcer say my sister’s name.'],
  afterCity:['The first edition is already out. Someone has folded it open to the corrections page.']
};
const lineChoice=[['Send the calls home under seal.','sealCalls'],['Let Kit ask the families on air.','airCalls']];
