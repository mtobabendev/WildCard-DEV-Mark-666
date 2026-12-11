import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SYMBOLS,TOTAL_WEIGHT,drawSymbol,lineWin,makeGrid,settleSpin,readWallet,applySpin,WALLET_KEY} from '../src/components/penny-slots-engine.js';
test('weights and grid',()=>{assert.equal(TOTAL_WEIGHT,100);assert.equal(drawSymbol(()=>0),'black-cat');assert.equal(drawSymbol(()=>99),'tarot-scatter');assert.deepEqual(makeGrid(()=>0),Array.from({length:5},()=>Array(3).fill('black-cat')));});
test('wild substitution and jackpot exclusion',()=>{assert.equal(lineWin(['wild-penny','heart','heart','heart','heart']).multiplier,40);assert.equal(lineWin(['hellfire-jackpot','wild-penny','hellfire-jackpot','hellfire-jackpot','hellfire-jackpot']),null);assert.equal(lineWin(Array(5).fill('hellfire-jackpot')).multiplier,500);});
test('line and scatter payout, wager and wallet settlement',()=>{const grid=makeGrid(()=>0);const result=settleSpin(grid,10,10);assert.equal(result.wager,100);assert.equal(result.payout,2500);const updated=applySpin({balance:6666,history:[]},result);assert.equal(updated.balance,9066);assert.throws(()=>applySpin({balance:0,history:[]},result));assert.equal(settleSpin(makeGrid(()=>99),10,5).payout,100);});
test('wallet defaults and persistence',()=>{assert.equal(readWallet({getItem:()=>null}).balance,6666);assert.equal(readWallet({getItem:k=>k===WALLET_KEY?'{"balance":123,"history":[]}':null}).balance,123);});

test('ordinary pairs award two times the line stake without changing jackpot rules',()=>{
 assert.deepEqual(lineWin(['heart','heart','kiss','dice','black-cat']),{symbol:'heart',count:2,multiplier:2});
 assert.equal(lineWin(['wild-penny','heart','kiss','dice','black-cat']).multiplier,2);
 assert.equal(lineWin(['hellfire-jackpot','hellfire-jackpot','kiss','dice','black-cat']),null);
 assert.equal(lineWin(['heart','heart','heart','dice','black-cat']).multiplier,5);
 assert.equal(lineWin(['tarot-scatter','tarot-scatter','kiss','dice','black-cat']),null);
});
test('published single-line hit rate and average return match exact reel weights',()=>{
 let hit=0,expected=0;
 function visit(ids,p){
  if(ids.length===5){const win=lineWin(ids);if(win){hit+=p;expected+=p*win.multiplier;}return;}
  for(const s of SYMBOLS)visit([...ids,s.id],p*s.weight/TOTAL_WEIGHT);
 }
 visit([],1);
 const scatter=1-.98**15-15*.02*.98**14-105*.02**2*.98**13;
 assert.ok(Math.abs(hit-.333701)<1e-9);
 assert.ok(Math.abs(expected+2*scatter-1.484742966126382)<1e-9);
});

test('homepage and dice route use one shared casino shell',async()=>{
 const {readFileSync}=await import('node:fs');
 const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
 const slots=readFileSync(new URL('../src/components/PennyVideoSlots.jsx',import.meta.url),'utf8');
 const lab=readFileSync(new URL('../src/DiceLab.jsx',import.meta.url),'utf8');
 assert.match(app,/<DiceCasino compact initialMode="slots" \/>/);
 const hub=readFileSync(new URL('../src/components/DiceCasino.jsx',import.meta.url),'utf8');
 assert.match(hub,/<PennyVideoSlots compact=\{compact\}/);
 assert.match(hub,/<DiceTray compact=\{compact\}/);
 assert.match(slots,/ViewportVideo src="\/static\/dice\/penny-bunny-wallpaper.mp4" poster="\/static\/dice\/penny-bunny-poster.webp" loop budgeted respectReducedMotion/);
 assert.match(slots,/className="pvs__wallpaper"/);
 assert.match(slots,/\{compact && <div className="pvs__host" aria-hidden="true"><ViewportVideo src="\/static\/dice\/PennyCasinoHost.mp4" poster="\/static\/dice\/PennyCasinoHost.webp" loop budgeted respectReducedMotion/);
 assert.ok(slots.indexOf('className="pvs__host"')<slots.indexOf('</header>'));
 assert.match(slots,/lucky-666-transparent/);
 assert.match(slots,/href="\/dice\?mode=slots"/);
 assert.match(lab,/casinoMode\(window.location.search\)/);
});

test('payout coin flourish is bounded and does not celebrate net losses',async()=>{
 const {readFileSync}=await import('node:fs');
 const slots=readFileSync(new URL('../src/components/PennyVideoSlots.jsx',import.meta.url),'utf8');
 const css=readFileSync(new URL('../src/components/PennyVideoSlots.css',import.meta.url),'utf8');
 assert.match(slots,/r\.payout>r\.wager&&!lowFx&&!document\.hidden/);
 assert.match(slots,/setTimeout\(\(\)=>setCoinBurst\(false\),500\)/);
 assert.match(slots,/Array\.from\(\{length:8\}/);
 assert.match(slots,/clearTimeout\(timer\.current\);clearTimeout\(coinTimer\.current\)/);
 assert.match(css,/pvs-coin-splash 500ms/);
 assert.match(css,/\.pvs__coin-burst\{[^}]*pointer-events:none/);
 assert.match(css,/prefers-reduced-motion:reduce\)\{\.pvs__coin-burst\{display:none\}/);
});

test('settled net-positive payout alone gets the motion-aware WildCard glow',async()=>{
 const {readFileSync}=await import('node:fs');
 const slots=readFileSync(new URL('../src/components/PennyVideoSlots.jsx',import.meta.url),'utf8');
 const css=readFileSync(new URL('../src/components/PennyVideoSlots.css',import.meta.url),'utf8');
 assert.ok(slots.includes('const profitable=!busy&&!requesting&&!error&&result?.payout>result?.wager'));
 assert.ok(slots.includes("profitable?' pvs__status--profit'+(lowFx?'':' pvs__status--glow')"));
 assert.match(css,/prefers-reduced-motion:no-preference/);
 assert.ok(css.includes('pvs-payout-glow 3s linear infinite'));
 assert.ok(css.includes('[data-performance="balanced"],[data-performance="lightweight"]'));
 for(const color of ['#ff83d4','#bcff65','#bca1ff'])assert.ok(css.includes(color));
})

test('Spin and Stop share a decorative viewport video and native button state',async()=>{
 const {readFileSync}=await import('node:fs')
 const s=readFileSync(new URL('../src/components/PennyVideoSlots.jsx',import.meta.url),'utf8')
 const css=readFileSync(new URL('../src/components/PennyVideoSlots.css',import.meta.url),'utf8')
 assert.ok(s.includes('onClick={busy?stop:spin}'))
 assert.ok(s.includes('src={celebration?.src||"/static/Penny-Slots-Button.mp4"} poster="/static/Penny-Slots-Button.webp" loop={!celebration} budgeted respectReducedMotion active={spinVideoActive}'))
 assert.ok(s.includes('className="pvs__spin-label"'))
 assert.ok(css.includes('aspect-ratio:3/1'))
})

test('Win videos are selected exclusively by net gain at exact boundaries',async()=>{
 const {winCelebration}=await import('../src/components/penny-slots-celebrations.js');
 for(const [net,tier] of [[-100,null],[-1,null],[0,null],[99,null],[100,'Moneybags'],[199,'Moneybags'],[200,'Briefcase'],[299,'Briefcase'],[300,'Birthday'],[10000,'Birthday']]){
  assert.equal(winCelebration({wager:100,payout:100+net}),tier?'/static/Penny-Win-'+tier+'.mp4':null);
 }
});
test('Win celebration lasts six seconds, survives next spin, and suspends the host video',async()=>{
 const {readFileSync,existsSync}=await import('node:fs');
 const s=readFileSync(new URL('../src/components/PennyVideoSlots.jsx',import.meta.url),'utf8');
 assert.ok(s.includes('const tier=winCelebration(r)'));
 assert.ok(s.includes('setTimeout(()=>setCelebration(null),6000)'));
 assert.ok(s.includes('setCelebration({src:tier})'));
 assert.ok(s.includes('video.currentTime=0'));
 assert.ok(s.includes('Boolean(celebration)||(!busy&&!requesting)'));
 assert.doesNotMatch(s.slice(s.indexOf('const spin=async'),s.indexOf('const spinVideoActive')), /clearCelebration/);
 assert.match(s,/pvs__host[^\r\n]*active=\{!lowFx&&!celebration\}/);
 assert.match(s,/pvs__wallpaper[^\r\n]*active=\{!lowFx\}/);
 for(const tier of ['Moneybags','Briefcase','Birthday'])assert.ok(existsSync(new URL('../public/static/Penny-Win-'+tier+'.mp4',import.meta.url)));
});

test('Win artwork uses the persistent spin button and inserts no separate row',async()=>{
 const {readFileSync}=await import('node:fs');
 const s=readFileSync(new URL('../src/components/PennyVideoSlots.jsx',import.meta.url),'utf8');
 const machine=s.indexOf('<div className="pvs__machine">');
 const controls=s.indexOf('<div className="pvs__controls">');
 const status=s.indexOf('role="status"');
 const video=s.indexOf('src={celebration?.src');
 const details=s.indexOf('<details><summary>Rules, symbols and odds');
 assert.ok(machine>=0&&machine<controls&&controls<video&&video<status&&status<details);
 assert.doesNotMatch(s,/className="pvs__celebration"/);
 assert.ok(s.includes('ref={spinButton}'));
});
