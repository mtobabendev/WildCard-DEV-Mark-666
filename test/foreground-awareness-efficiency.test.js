import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bindAwarenessPolling, mergeAwarenessCards, createAwarenessRequestPool } from '../src/components/penny-awareness-client.js';

function fixture(hidden=false) {
 const page=Object.assign(new EventTarget(),{hidden});
 const active=new Map(),calls=[];let serial=0,aborts=0;
 const stop=bindAwarenessPolling(kind=>calls.push(kind),()=>aborts++,{
  page,
  schedule(fn,ms){const id=++serial;active.set(id,{fn,ms});return id},
  cancel(id){active.delete(id)}
 });
 return {page,active,calls,stop,aborts:()=>aborts,
  visible(hidden){page.hidden=hidden;page.dispatchEvent(new Event('visibilitychange'))}
 };
}

test('awareness timers fully stop while hidden, refresh on return and clean up',()=>{
 const x=fixture();
 assert.deepEqual(x.calls,['weather','alerts','news']);
 assert.deepEqual([...x.active.values()].map(t=>t.ms),[900000,300000,900000]);
 const stale=[...x.active.values()];
 x.visible(true);assert.equal(x.active.size,0);assert.equal(x.aborts(),1);
 stale.forEach(t=>t.fn());assert.equal(x.calls.length,3);
 x.visible(false);assert.equal(x.active.size,3);assert.equal(x.calls.length,6);
 x.visible(false);assert.equal(x.active.size,3);assert.equal(x.calls.length,9);
 const current=[...x.active.values()];x.stop();assert.equal(x.active.size,0);
 current.forEach(t=>t.fn());x.visible(false);assert.equal(x.calls.length,9);
});
test('initially hidden awareness schedules no timers or requests',()=>{
 const x=fixture(true);assert.equal(x.active.size,0);assert.deepEqual(x.calls,[]);
 x.visible(false);assert.equal(x.active.size,3);assert.equal(x.calls.length,3);x.stop();
});
test('cached awareness cards and empty results retain React state identity',()=>{
 const cards=[{text:'Weather'}];const old={weather:cards,alerts:[],news:[]};
 assert.equal(mergeAwarenessCards(old,'weather',cards),old);
 assert.equal(mergeAwarenessCards(old,'alerts',[]),old);
 const next=mergeAwarenessCards(old,'weather',[]);
 assert.notEqual(next,old);assert.deepEqual(next.weather,[]);assert.equal(next.alerts,old.alerts);
});
test('awareness request cleanup cannot delete a newer request after an abort',()=>{
 const src=readFileSync(new URL('../src/components/penny-awareness-client.js',import.meta.url),'utf8');
 assert.ok(src.includes('if(controllers.get(kind)===controller)controllers.delete(kind)'));
 assert.ok(src.includes('for(const c of controllers.values())c.abort();controllers.clear()'));
 assert.ok(src.includes('!disposed&&!controller.signal.aborted'));
});
test('thought clock stops while hidden and restores time on return',()=>{
 const src=readFileSync(new URL('../src/components/PennyThoughtBubble.jsx',import.meta.url),'utf8');
 assert.ok(src.includes('if (document.hidden) stop()'));
 assert.ok(src.includes('else { setClock(new Date()); start() }'));
 assert.ok(src.includes('if (document.hidden) return'));
 assert.ok(src.includes("return () => { stop(); document.removeEventListener('visibilitychange', onVisible) }"));
});

test('concurrent identical awareness reads share one fetch; keys remain separate',async()=>{
 const request=createAwarenessRequestPool();let calls=0;
 const load=async()=>{calls++;return ['cards']};
 const [a,b,c]=await Promise.all([request('weather:omaha',load),request('weather:omaha',load),request('weather:other',load)]);
 assert.equal(calls,2);assert.equal(a,b);assert.notEqual(a,c);
});
test('one cancelled consumer cannot abort a shared request',async()=>{
 const request=createAwarenessRequestPool(),a=new AbortController(),b=new AbortController();
 let resolve,sharedSignal,calls=0;
 const load=signal=>{calls++;sharedSignal=signal;return new Promise(r=>resolve=r)};
 const first=request('news',load,a.signal),second=request('news',load,b.signal);
 await Promise.resolve();a.abort();assert.equal(sharedSignal.aborted,false);
 resolve(['news']);assert.deepEqual(await second,['news']);await first;assert.equal(calls,1);
});
test('last cancellation aborts shared work and old completion cannot remove replacement',async()=>{
 const request=createAwarenessRequestPool(),a=new AbortController();
 let resolveOld,resolveNew,oldSignal,calls=0;
 const old=request('alerts',signal=>{calls++;oldSignal=signal;return new Promise(r=>resolveOld=r)},a.signal);
 await Promise.resolve();a.abort();assert.equal(oldSignal.aborted,true);
 const replacement=request('alerts',()=>{calls++;return new Promise(r=>resolveNew=r)});
 await Promise.resolve();resolveOld([]);await old;
 const joined=request('alerts',()=>{throw Error('unexpected duplicate')});
 resolveNew(['fresh']);assert.deepEqual(await replacement,['fresh']);assert.deepEqual(await joined,['fresh']);assert.equal(calls,2);
});
test('failed shared requests can retry; already cancelled consumer starts nothing',async()=>{
 const request=createAwarenessRequestPool(),a=new AbortController();a.abort();let calls=0;
 await assert.rejects(request('news',()=>{calls++},a.signal));assert.equal(calls,0);
 await assert.rejects(request('news',async()=>{calls++;throw Error('offline')}),/offline/);
 assert.deepEqual(await request('news',async()=>{calls++;return []}),[]);assert.equal(calls,2);
});
