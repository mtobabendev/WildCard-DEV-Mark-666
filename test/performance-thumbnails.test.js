import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync,readdirSync} from 'node:fs';
const root=new URL('../',import.meta.url);
test('constrained homepage thumbnails preserve original artwork and meet size budget',()=>{
 const folder=new URL('public/static/performance-v3/thumbs/',root);
 const files=readdirSync(folder);
 assert.equal(files.length,12);
 const app=readFileSync(new URL('src/App.jsx',root),'utf8');
 let bytes=0;
 for(const file of files){
  assert.ok(file.endsWith('.webp'));
  const base=file.slice(0,-5);
  const original=new URL('public/static/'+base+(base==='KandyOnlyFans2'?'.jpg':'.png'),root);
  const size=statSync(new URL(file,folder)).size;
  assert.ok(size<statSync(original).size, file);
  assert.ok(app.includes('srcSet="/static/performance-v3/thumbs/'+file+'"'),file);
  bytes+=size;
 }
 assert.ok(bytes<=230000);
});
