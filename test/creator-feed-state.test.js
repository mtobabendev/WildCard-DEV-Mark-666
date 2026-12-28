import test from 'node:test'
import assert from 'node:assert/strict'
import {filterCreatorPosts,matchesCreatorPost,readSavedCreatorPosts,writeSavedCreatorPosts,matchesBuiltinCreatorPost} from '../src/creator-feed-state.js'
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

test('Penny legacy post bookmarks migrate without importing unrelated gallery favorites',()=>{
 const entries=new Map([['wildcard:afterhours:desktop-saves:v1',JSON.stringify(['post:nurse-post','media:cover','post:seat-post'])]])
 const storage={getItem:key=>entries.get(key),setItem:(key,value)=>entries.set(key,value)}
 assert.deepEqual(readSavedCreatorPosts(storage,'penny'),['builtin:nurse','builtin:throne'])
 writeSavedCreatorPosts(storage,'penny',[])
 assert.deepEqual(readSavedCreatorPosts(storage,'penny'),[])
 assert.deepEqual(readSavedCreatorPosts(storage,'ashley'),[])
})
test('built-in filtering follows owner media replacement and visibility settings',()=>{
 const overridden={...data,content:{...data.content,postOverrides:{cover:{mediaMode:'replace',mediaId:'v',title:'Updated'},hidden:{hidden:true},text:{mediaMode:'none'}}}}
 const check=(id,filter,saved=[],query='')=>matchesBuiltinCreatorPost(overridden,id,{title:'Default',copy:'Example'},'photos',filter,saved,query)
 assert.equal(check('cover','videos',[],'updated'),true)
 assert.equal(check('cover','photos'),false)
 assert.equal(check('hidden','all'),false)
 assert.equal(check('text','photos'),false)
 assert.equal(check('text','saved',['builtin:text']),true)
})
