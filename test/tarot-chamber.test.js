import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DECK,SPREADS,drawReading,shuffleDeck,interpret,synthesize} from '../src/components/tarotEngine.js';
test('78 unique cards with full upright and reversed meanings',()=>{
 assert.equal(DECK.length,78);assert.equal(new Set(DECK.map(c=>c.id)).size,78);
 assert.equal(DECK.filter(c=>c.group==='Major Arcana').length,22);
 for(const suit of ['Wands','Cups','Swords','Pentacles'])assert.equal(DECK.filter(c=>c.group===suit).length,14);
 assert.ok(DECK.every(c=>c.upright&&c.reversed&&c.name&&c.glyph));
});
test('all spreads deal unique cards without mutating deck',()=>{
 const before=DECK.map(c=>c.id);
 for(const [id,count] of [['daily',1],['three',3],['relationship',3],['cross',10]]){
  assert.equal(SPREADS[id].positions.length,count);
  for(let i=0;i<20;i++){
   const reading=drawReading(id);assert.equal(reading.length,count);assert.equal(new Set(reading.map(x=>x.card.id)).size,count);
   assert.ok(reading.every(x=>interpret(x).includes(x.reversed?x.card.reversed:x.card.upright)));
   assert.ok(synthesize(reading).includes('practical step'));
  }
  assert.ok(drawReading(id,false,()=>0).every(x=>!x.reversed));
  assert.ok(drawReading(id,true,()=>0).every(x=>x.reversed));
 }
 assert.deepEqual(DECK.map(c=>c.id),before);assert.equal(shuffleDeck().length,78);assert.throws(()=>drawReading('bad'),RangeError);
});
test('same component mounted for Kandy and both Penny layouts',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 assert.match(read('src/components/CreatorPublicFeatures.jsx'),/<TarotChamber host="kandy"/);
 for(const p of ['src/PennyAfterHours.jsx','src/components/AfterHoursDesktop.jsx'])assert.match(read(p),/<TarotChamber host="penny"/);
 assert.doesNotMatch(read('src/components/tarotEngine.js'),/\bfetch\s*\(|localStorage|XMLHttpRequest/);
});

test('Celtic Cross maps all ten cards to traditional positions and retains independent reveal buttons',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const jsx=read('src/components/TarotChamber.jsx'),css=read('src/components/TarotChamber.css');
 assert.ok(jsx.includes('[0,1].map(renderCard)'));
 assert.ok(jsx.includes('reading.slice(2).map((_,i)=>renderCard(i+2))'));
 assert.ok(jsx.includes('data-position={index+1}'));
 assert.ok(jsx.includes('onReveal={()=>reveal(i)}'));
 assert.ok(jsx.includes('onClick={onReveal}'));
 assert.ok(css.includes('grid-template-areas:". aim . outcome" "past center future hopes" "past center future environment" ". foundation . approach"'));
 for(const [n,area] of [[3,'foundation'],[4,'past'],[5,'aim'],[6,'future'],[7,'approach'],[8,'environment'],[9,'hopes'],[10,'outcome']])assert.ok(css.includes('>[data-position="'+n+'"]{grid-area:'+area+'}'));
 assert.ok(css.includes('[data-position="2"]>.wc-tarot__card{grid-row:4;width:min(100%,max(44px,66%));rotate:90deg;z-index:1}'));
});

test('Penny swaps existing idle and active animations in the same introduction box',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const jsx=read('src/components/TarotChamber.jsx'),css=read('src/components/TarotChamber.css');
 assert.ok(jsx.includes("key={open?'active':'idle'}"));
 for(const ext of ['mp4','webm','webp']) assert.ok(jsx.includes("penny-tarot-'+(open?'active':'idle')+'."+ext+"'"));
 assert.ok(css.includes('aspect-ratio:2/3'));
 assert.ok(css.includes('.wc-tarot--penny .wc-tarot__intro{display:grid;grid-template-columns:minmax(0,1fr)'));
 assert.ok(css.includes('.wc-tarot--penny .wc-tarot__intro-art{'));
 assert.equal(readFileSync(new URL('../public/static/penny-back.webp',import.meta.url)).toString('ascii',0,4),'RIFF');
});

test('Kandy invitation uses her existing animated back on the right',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const jsx=read('src/components/TarotChamber.jsx'),css=read('src/components/TarotChamber.css');
 assert.ok(jsx.includes("{host==='kandy'&&<ViewportVideo className="));
 assert.ok(jsx.includes('src="/static/Kandy_Tarot_Back_Loop.mp4" poster="/static/Kandy_Tarot_Back_Poster.webp" width={224} height={320} loop budgeted respectReducedMotion'));
 assert.ok(css.includes('.wc-tarot--kandy .wc-tarot__intro{display:grid;grid-template-columns:minmax(0,1fr)'));
});

test('Penny retains her muted inline looping video backs until reveal',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const jsx=read('src/components/TarotChamber.jsx'),css=read('src/components/TarotChamber.css');
 assert.ok(jsx.includes('!revealed&&animatedBack&&(budgetedBacks?<ViewportVideo'));
 assert.ok(jsx.includes('loop budgeted respectReducedMotion aria-hidden'));
 assert.ok(jsx.includes('>:<ViewportVideo className='));
 assert.ok(jsx.includes('src="/static/penny-back.webm" poster="/static/penny-back.webp" loop respectReducedMotion'));
 assert.ok(jsx.includes('animatedBack={penny}'));
 assert.ok(css.includes('pointer-events:none'));
});

test('Kandy uses her own budgeted animated back and reduced-motion poster until reveal',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const jsx=read('src/components/TarotChamber.jsx'),css=read('src/components/TarotChamber.css');
 assert.ok(jsx.includes("kandyBack={host==='kandy'}"));
 assert.ok(jsx.includes('!revealed&&kandyBack&&<ViewportVideo'));
 assert.ok(jsx.includes('src="/static/Kandy_Tarot_Back_Loop.mp4" poster="/static/Kandy_Tarot_Back_Poster.webp" loop budgeted respectReducedMotion'));
 assert.ok(css.includes(".wc-tarot--kandy{--tarot-card-back:url('/static/Kandy_Tarot_Back_Poster.webp')}"));
 assert.equal(readFileSync(new URL('../public/static/Kandy_Tarot_Back_Poster.webp',import.meta.url)).toString('ascii',0,4),'RIFF');
 assert.equal(readFileSync(new URL('../public/static/Kandy_Tarot_Back_Loop.mp4',import.meta.url)).toString('ascii',4,8),'ftyp');
});

test('Celtic Cross center cards occupy separate rows so the challenge never covers the current situation',()=>{
 const css=readFileSync(new URL('../src/components/TarotChamber.css',import.meta.url),'utf8');
 assert.ok(css.includes('grid-template-rows:auto auto auto auto;gap:5px;min-width:0;isolation:isolate'));
 assert.ok(css.includes('.wc-tarot__cross-center .wc-tarot__card{grid-row:2;grid-column:1'));
 assert.ok(css.includes('[data-position="2"]>.wc-tarot__position{grid-row:3;grid-column:1}'));
 assert.ok(css.includes('[data-position="2"]>.wc-tarot__card{grid-row:4;'));
});
test('mobile navigation opens reading links and requests the existing tarot chamber',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const page=read('src/PennyAfterHours.jsx'), chamber=read('src/components/TarotChamber.jsx');
 assert.ok(page.includes("label:'Suggested reading',action:()=>selectBottomPage('reading')"));
 assert.ok(page.includes("label:'Tarot',action:()=>selectBottomPage('tarot')"));
 assert.ok(page.includes('className="penny-fans__reading-list"'));
 assert.ok(page.includes('setTarotOpenRequest(previous => previous + 1)'));
 assert.ok(page.includes('<TarotChamber host="penny" openRequest={tarotOpenRequest} divinationTable budgetedBacks />'));
 assert.ok(chamber.includes('setOpen(true)'));
 assert.ok(chamber.includes("scrollIntoView({block:'start',behavior:'auto'})"));
});
test('suggested reading preserves the free classics and includes all eight Greene titles',()=>{
 const page=readFileSync(new URL('../src/PennyAfterHours.jsx',import.meta.url),'utf8');
 for(const id of [43548,84,345])assert.ok(page.includes('https://www.gutenberg.org/ebooks/'+id+'"'));
 const collection=page.split('className="penny-fans__reading-collection"')[1].split('</details>')[0];
 for(const title of ['The 48 Laws of Power','The Art of Seduction','The 33 Strategies of War','The 50th Law','Mastery','The Laws of Human Nature','The Daily Laws','The Law of the Sublime'])assert.ok(collection.includes('>'+title+'</a>'));
 assert.equal((collection.match(/<li>/g)||[]).length,8);
});
test('Gray Man collection lists all novels in publication order and identifies the upcoming title',()=>{
 const page=readFileSync(new URL('../src/PennyAfterHours.jsx',import.meta.url),'utf8');
 const collection=page.split('The Gray Man Series (15 novels + upcoming)')[1].split('</details>')[0];
 const titles=['The Gray Man','On Target','Ballistic','Dead Eye','Back Blast','Gunmetal Gray','Agent in Place','Mission Critical','One Minute Out','Relentless','Sierra Six','Burner','The Chaos Agent','Midnight Black','The Hard Line'];
 assert.deepEqual([...collection.matchAll(/<li>([^<]+)<\/li>/g)].map(m=>m[1]),titles);
 assert.ok(collection.includes('>Dark Union</a><small>Upcoming: February 16, 2027</small>'));
 assert.ok(collection.includes('https://www.penguinrandomhouse.com/series/AYX/gray-man/'));
});
test('Dragonlance Legends features the complete trilogy and wider saga guide',()=>{
 const page=readFileSync(new URL('../src/PennyAfterHours.jsx',import.meta.url),'utf8');
 const collection=page.split('Dragonlance Legends (3 novels)')[1].split('</details>')[0];
 assert.deepEqual([...collection.matchAll(/<li>([^<]+)<\/li>/g)].map(m=>m[1]),['Time of the Twins','War of the Twins','Test of the Twins']);
 assert.ok(collection.includes('Raistlin and Caramon Majere'));
 assert.ok(collection.includes('https://www.penguinrandomhouse.com/books/804621/dragonlance-legends-by-margaret-weis-and-tracy-hickman/'));
 assert.ok(collection.includes('https://dragonlancenexus.com/recommended-dragonlance-reading-list/'));
});
