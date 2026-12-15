import test from 'node:test';
import assert from 'node:assert/strict';
import {kandyReaction} from '../src/components/kandy-craps-media.js';
const bet=(outcome,stake,payout)=>({outcome,stake,payout});
test('Kandy reacts to net settled results, not gross returns or pending bets',()=>{
  assert.equal(kandyReaction({bets:[bet('win',10,20),bet('loss',5,0)]}),'win');
  assert.equal(kandyReaction({bets:[bet('win',10,20),bet('loss',20,0)]}),'lose');
  assert.equal(kandyReaction({bets:[bet('win',10,20),bet('loss',10,0)]}),'idle');
  assert.equal(kandyReaction({bets:[bet('pending',10,0),bet('push',20,20)],refund:100}),'idle');
  assert.equal(kandyReaction({bets:[]}),'idle');
});

import {applyTableRoll} from '../src/components/penny-table-engine.js';
test('zero-stake Pass Line reactions follow the prior point, with no PNY payout',()=>{
  const wallet={balance:1000,history:[]},action={game:'craps-table',add:[],remove:[]};
  for(const [dice,expected] of [[[3,4],'win'],[[5,6],'win'],[[1,1],'lose'],[[1,2],'lose'],[[6,6],'lose'],[[2,3],'idle']]){
    const {wallet:next,result}=applyTableRoll(wallet,action,dice);
    assert.equal(kandyReaction(result,null),expected);
    assert.equal(next.balance,wallet.balance);assert.equal(result.payout,0);assert.equal(result.bets.length,0);
  }
  const {wallet:pointWallet}=applyTableRoll(wallet,action,[2,3]);
  for(const [dice,expected] of [[[2,3],'win'],[[3,4],'lose'],[[3,3],'idle'],[[5,6],'idle'],[[1,1],'idle']]){
    const {wallet:next,result}=applyTableRoll(pointWallet,action,dice);
    assert.equal(kandyReaction(result,5),expected);assert.equal(next.balance,wallet.balance);assert.equal(result.payout,0);
  }
  assert.equal(kandyReaction({total:7,bets:[bet('loss',10,0)]},null),'lose');
  assert.equal(kandyReaction({total:7,bets:[bet('pending',10,0)]},null),'idle');
});
