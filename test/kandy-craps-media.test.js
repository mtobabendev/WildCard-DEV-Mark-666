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
