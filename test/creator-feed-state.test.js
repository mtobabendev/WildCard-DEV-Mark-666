import test from 'node:test'
import assert from 'node:assert/strict'
import {filterCreatorPosts,matchesCreatorPost,readSavedCreatorPosts,writeSavedCreatorPosts} from '../src/creator-feed-state.js'
const data={content:{posts:[{id:'a',title:'Cosplay',body:'Creator spotlight',mediaId:'i'},{id:'b',title:'Reel',body:'Video',mediaId:'v'},{id:'c',title:'Hello',body:'Text only'}]},media:[{id:'i',type:'image/webp'},{id:'v',type:'video/webm'}]}
test('filters use actual media type and query without changing original inventory',()=>{
 assert.deepEqual(filterCreatorPosts(data,'photos',[],'').map(p=>p.id),['a'])
 assert.deepEqual(filterCreatorPosts(data,'videos',[],'').map(p=>p.id),['b'])
 assert.deepEqual(filterCreatorPosts(data,'saved',['c','missing'],'hello').map(p=>p.id),['c'])
 assert.deepEqual(filterCreatorPosts(data,'all',[],'COSPLAY').map(p=>p.id),['a'])
 assert.equal(data.content.posts.length,3)
 assert.equal(matchesCreatorPost({id:'builtin',title:'Spotlight'},'photos','saved',['builtin']),true)
})
test('saved post IDs are creator-scoped, recover from broken storage, and store no media',()=>{
 const entries=new Map(),storage={getItem:key=>entries.get(key),setItem:(key,value)=>entries.set(key,value)}
 assert.equal(writeSavedCreatorPosts(storage,'erica',['a']),true)
 assert.deepEqual(readSavedCreatorPosts(storage,'erica'),['a'])
 assert.deepEqual(readSavedCreatorPosts(storage,'lucy'),[])
 entries.set('wildcard:creator-saved:erica','bad json')
 assert.deepEqual(readSavedCreatorPosts(storage,'erica'),[])
 assert.equal(writeSavedCreatorPosts({setItem(){throw Error('blocked')}},'erica',['a']),false)
})
