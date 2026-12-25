import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fetchAccountWallet,playAccount,exportAccount,unlockAccountPost} from '../src/components/pny-account-client.js';
const snapshot={account:{id:'a',handle:'guest'},version:0,wallet:{balance:6666,history:[]}};
const response=data=>({ok:true,json:async()=>data});
test('uses Party credentials, never sends local balances or outcomes',async()=>{
 const fetcher=async(url,opts)=>{assert.equal(url,'https://party.wildcarddev.com/api/pennycoin');assert.equal(opts.credentials,'include');assert.equal(opts.cache,'no-store');return response(snapshot)};
 assert.deepEqual(await fetchAccountWallet(fetcher),snapshot);
 const action={game:'slots',bet:10,lines:1};
 await playAccount(snapshot,action,'request',async(url,opts)=>{
  assert.deepEqual(JSON.parse(opts.body),{accountId:'a',version:0,requestId:'request',action});
  return response({...snapshot,version:1,result:{grid:[]}});
 });
});
test('rejects session changes and stale or failed responses',async()=>{
 await assert.rejects(playAccount(snapshot,{game:'craps',bet:10,side:'pass'},'request',async()=>response({...snapshot,account:{id:'b',handle:'other'},version:1,result:{}})));
 await assert.rejects(fetchAccountWallet(async()=>({ok:false,status:401,json:async()=>({error:'Sign in required'})})),/Sign in required/);
});
test('exports complete ordered ledger through selected revision',async()=>{
 const selected={...snapshot,version:3};
 let calls=0;
 const data=await exportAccount(selected,async(url)=>{calls++;assert.match(url,/through=3/);return response({rows:calls===1?[{version:1},{version:2}]:[{version:3}]})});
 assert.equal(data.actions.length,3);assert.equal(data.startingBalance,6666);
 await assert.rejects(exportAccount(selected,async()=>response({rows:[{version:2}]})),/Incomplete/);
});

test('unlock submits only the quoted price and post identity and requires matching account receipt',async()=>{
 const post={surface:'afterhours',area:'erica',postId:'test-post',price:250}
 const unlocked={...snapshot,version:1,wallet:{...snapshot.wallet,balance:6416,unlocks:{'afterhours/erica/test-post':true}}}
 const result=await unlockAccountPost(snapshot,post,'unlock-request',async(url,opts)=>{
  assert.equal(opts.credentials,'include');assert.deepEqual(JSON.parse(opts.body),{accountId:'a',version:0,requestId:'unlock-request',action:{game:'unlock-post',...post}})
  return response(unlocked)
 })
 assert.deepEqual(result,unlocked)
 await assert.rejects(unlockAccountPost(snapshot,post,'x',async()=>response(snapshot)),/could not be verified/)
 await assert.rejects(unlockAccountPost(snapshot,post,'x',async()=>response({...unlocked,account:{id:'b',handle:'other'}})),/could not be verified/)
})
