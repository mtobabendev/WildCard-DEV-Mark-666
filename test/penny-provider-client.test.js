import test from 'node:test';
import assert from 'node:assert/strict';
import {discoverPennyProvider,preparePennyMessages,pennyProviderName} from '../src/components/penny-provider-client.js';
import relay from '../api/penny.js';

test('same-origin discovery selects only the advertised provider and never falls back',async()=>{
 for(const provider of ['local-pi','gemini']){
  assert.equal(await discoverPennyProvider(async(url,options)=>{assert.equal(url,'/api/penny');assert.equal(options.method,'GET');assert.equal(options.cache,'no-store');return Response.json({provider})}),provider);
 }
 for(const response of [new Response('offline',{status:503}),Response.json({provider:'openai'}),new Response('<html>')]){
  await assert.rejects(discoverPennyProvider(async()=>response));
 }
 assert.equal(pennyProviderName('local-pi'),'PennyzLair / local AI');
});
test('Pi conversation limits preserve the latest user message and cloud history is unchanged',()=>{
 const messages=Array.from({length:8},(_,i)=>({role:i%2?'user':'assistant',content:'x'.repeat(400)}));
 const local=preparePennyMessages(messages,'local-pi');
 assert.deepEqual(local,messages.slice(-3));
 assert.equal(preparePennyMessages(messages,'gemini'),messages);
 assert.throws(()=>preparePennyMessages([{role:'user',content:'x'.repeat(501)}],'local-pi'));
});
test('cloud discovery reports Gemini without an upstream request',async()=>{
 const reply={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v;return this}};
 await relay({method:'GET',headers:{}},reply);
 assert.equal(reply.code,200);assert.deepEqual(reply.body,{provider:'gemini'});assert.equal(reply.headers['Cache-Control'],'no-store');
});
