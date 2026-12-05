import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {magazineOrder,magazineSlots,magazineStaff,extraImageLimit,magazineHref,magazineLinkLimit} from '../src/components/magazineLayout.js';
test('expanded reader retains all legacy IDs and provides requested page capacities',()=>{
 assert.equal(magazineOrder.length,26);
 assert.equal(new Set(magazineOrder).size,26);
 for(let id=0;id<12;id++)assert.ok(magazineOrder.includes(id));
 assert.equal(magazineSlots.length,25);
 assert.equal(magazineLinkLimit,40);
 assert.deepEqual(magazineStaff,['Penny','Erica','Lucy']);
 for(const id of [2,3,4,12,13,14])assert.equal(extraImageLimit(id),2);
 for(const id of [22,23,24])assert.equal(extraImageLimit(id)+1,8);
 assert.equal(extraImageLimit(25)+1,20);
 assert.equal(magazineOrder[magazineOrder.indexOf(8)+1],15);
});
test('reader links permit safe external HTTPS without credentials or active schemes',()=>{
 assert.equal(magazineHref('https://example.com/path?x=1#art'),'https://example.com/path?x=1#art');
 assert.equal(magazineHref('/creators'),'/creators');
 for(const href of ['//example.com','http://example.com','javascript:alert(1)','data:text/html,test','https://a:b@example.com','https://'])assert.equal(magazineHref(href),null);
});

test('closing editorial renders only its fixed heading and protected viewport video',()=>{
 const source=readFileSync(new URL('../src/components/OctoberMagazine.jsx',import.meta.url),'utf8');
 const special=source.match(/if\(id===10\)return <article[\s\S]*?<\/article>;/)?.[0];
 assert.ok(special);
 assert.match(special,/<h3>Until next time<\/h3>/);
 assert.match(special,/src=\{pennyPrivateMedia\('PennyAnimeFinal\.mp4'\)\}/);
 assert.match(special,/loop budgeted respectReducedMotion/);
 assert.doesNotMatch(special,/pageData|<p\b|<small|EditorialImage|EditorialLink|controls/);
 assert.ok(source.indexOf(special)<source.indexOf('const p=pageData(data,id);'));
 const css=readFileSync(new URL('../src/components/OctoberMagazine.css',import.meta.url),'utf8');
 assert.match(css,/\.oct-mag__farewell-video\s*\{[^}]*width: 100%;[^}]*height: auto;[^}]*aspect-ratio: 3\/2;[^}]*object-fit: cover;/s);
});

test('Erica editorial avatar has independent top-centered portrait framing',()=>{
 const css=readFileSync(new URL('../src/components/OctoberMagazine.css',import.meta.url),'utf8');
 assert.match(css,/\.oct-mag__staff-avatar\[alt="Erica"\]\{object-position:center top\}/);
 const source=readFileSync(new URL('../src/components/OctoberMagazine.jsx',import.meta.url),'utf8');
 assert.match(source,/magazineStaff\.map\(\(name,i\)=>[\s\S]*?alt=\{name\}[\s\S]*?className="oct-mag__staff-avatar"/);
});

test('October pictorial has six slots and responsive reader preserves page order',()=>{
 assert.equal(extraImageLimit(6),5);
 const source=readFileSync(new URL('../src/components/OctoberMagazine.jsx',import.meta.url),'utf8');
 assert.match(source,/const step=mobile\?1:2/);
 assert.match(source,/magazineOrder.slice\(start,start\+step\)/);
 assert.match(source,/go\(destination\(key\)\)/);
 assert.match(source,/slice\(0,extraImageLimit\(id\)\)/);
 const css=readFileSync(new URL('../src/components/OctoberMagazine.css',import.meta.url),'utf8');
 assert.match(css,/grid-template-rows:auto minmax\(0,1fr\) auto/);
});

test('Behind the scenes has nine images without changing other page capacities',()=>{
 assert.equal(extraImageLimit(7)+1,9);
 assert.equal(extraImageLimit('7'),8);
 assert.equal(extraImageLimit(6)+1,6);
 for(const id of [0,8,9,15])assert.equal(extraImageLimit(id),0);
});
