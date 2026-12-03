import {test} from 'node:test';
import assert from 'node:assert/strict';
import {POINTS,resolveCraps,applyCrapsRoll,rollPair,readRound} from '../src/components/penny-craps-engine.js';
import {applySpin,readWallet} from '../src/components/penny-slots-engine.js';
const fresh=()=>({balance:6666,history:[]});
const pass={side:'pass',bet:10},dont={side:'dont-pass',bet:10};
test('come-out rules exhaustively for both line bets',()=>{
 for(const side of ['pass','dont-pass'])for(let total=2;total<=12;total++){
  const expected=POINTS.includes(total)?'pending':side==='pass'?([7,11].includes(total)?'win':'loss'):total===12?'push':[2,3].includes(total)?'win':'loss';
  assert.equal(resolveCraps(side,null,total).outcome,expected);
 }
});
test('every point and dice total resolves correctly',()=>{
 for(const p of POINTS)for(let total=2;total<=12;total++)for(const side of ['pass','dont-pass']){
  const r=resolveCraps(side,p,total);
  const expected=total===p?(side==='pass'?'win':'loss'):total===7?(side==='pass'?'loss':'win'):'pending';
  assert.equal(r.outcome,expected);assert.equal(r.point,expected==='pending'?p:null);
 }
});
test('wins, losses and bar-12 push pay exact balance',()=>{
 assert.equal(applyCrapsRoll(fresh(),pass,[3,4]).wallet.balance,6676);
 assert.equal(applyCrapsRoll(fresh(),pass,[1,1]).wallet.balance,6656);
 assert.equal(applyCrapsRoll(fresh(),dont,[1,2]).wallet.balance,6676);
 const push=applyCrapsRoll(fresh(),dont,[6,6]);
 assert.equal(push.wallet.balance,6666);assert.equal(push.result.payout,10);
});
test('one held stake, survives serialization and slot transactions',()=>{
 let w=applyCrapsRoll(fresh(),pass,[2,2]).wallet;
 assert.equal(w.balance,6656);assert.deepEqual(w.craps,{side:'pass',bet:10,point:4});
 w=readWallet({getItem:()=>JSON.stringify(w)});
 w=applySpin(w,{wager:10,payout:20});
 assert.equal(w.balance,6666);assert.equal(readRound(w).point,4);
 const neutral=applyCrapsRoll(w,dont,[2,3]).wallet;
 assert.deepEqual(neutral,w);
 const settled=applyCrapsRoll(neutral,dont,[1,3]);
 assert.equal(settled.wallet.balance,6686);assert.equal(settled.wallet.craps,null);
 assert.equal(settled.result.side,'pass');assert.equal(settled.wallet.history[0].wager,0);
});
test('seven-out, no extra stake, and zero balance can finish held bet',()=>{
 let w=applyCrapsRoll({balance:10,history:[]},dont,[3,3]).wallet;
 assert.equal(w.balance,0);
 assert.equal(applyCrapsRoll(w,pass,[3,4]).wallet.balance,20);
 w=applyCrapsRoll(fresh(),pass,[3,3]).wallet;
 assert.equal(applyCrapsRoll(w,dont,[3,4]).wallet.balance,6656);
 assert.throws(()=>applyCrapsRoll({balance:0,history:[]},pass,[1,1]));
 assert.throws(()=>applyCrapsRoll(fresh(),pass,[0,7]));
});
test('two independent d6 draws',()=>{let i=0;assert.deepEqual(rollPair(()=>[0,5][i++]),[1,6]);});
