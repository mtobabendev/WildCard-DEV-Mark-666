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

test('all magazine pages use the dark print palette regardless of viewport',()=>{
 const css=readFileSync(new URL('../src/components/OctoberMagazine.css',import.meta.url),'utf8');
 assert.doesNotMatch(css,/#f8eedc|#d6c8b6|#30212b|#401a34|#694756|#68234d|#8c2457/i);
 assert.match(css,/\.oct-mag__page\{[^}]*background:#1a1420;color:#f2e8f3/);
 assert.match(css,/\.oct-mag__page:first-child\{background:linear-gradient\(90deg,#1a1420 94%,#100b16\)/);
 assert.match(css,/\.oct-mag__page:last-child\{background:linear-gradient\(90deg,#100b16,#1a1420 6%\)/);
 assert.match(css,/\.oct-mag__page,\.oct-mag__page:first-child,\.oct-mag__page:last-child\{[^}]*background:#1a1420/);
 assert.match(css,/\.oct-mag__dialog \.oct-mag__page p\{[^}]*color:#f2e8f3/);
 assert.match(css,/\.oct-mag__dialog \.oct-mag__page a\{color:#ffc6e8/);
});

test('centerfold guests get a separate blurred preview and the shared reverse without requesting private media',()=>{
 const source=readFileSync(new URL('../src/components/OctoberMagazine.jsx',import.meta.url),'utf8');
 assert.match(source,/function OctoberMagazine\(\{data,member=false\}\)/);
 assert.match(source,/setFoldout\(!member\)/);
 assert.match(source,/if\(!member\)\{close\(\);return;\}/);
 assert.match(source,/dataSide\?\(isErica\?<EricaDataSheet\/>:<img[^>]*PennyCenterfoldDataSheet\.webp/);
 assert.match(source,/member\?\(pageData\(data,8\)\.image/);
 assert.match(source,/PennyCenterfoldGuestPreview\.webp/);
 const guest=readFileSync(new URL('../src/components/AfterHoursPublicProfile.jsx',import.meta.url),'utf8');
 assert.match(guest,/area === 'penny' && <OctoberMagazine \/>/);
 for(const path of ['../src/PennyAfterHours.jsx','../src/components/AfterHoursDesktop.jsx']){
  assert.match(readFileSync(new URL(path,import.meta.url),'utf8'),/<OctoberMagazine data=\{managed\} member \/>/);
 }
});
test('Erica issue uses its own cover, page order and data sheet while sharing the reader and gate',()=>{
 const source=readFileSync(new URL('../src/components/OctoberMagazine.jsx',import.meta.url),'utf8');
 assert.match(source,/const ericaOrder=\[0,1,6,7,9,8,22,11\]/);
 assert.match(source,/Erica-After-Hours-Cover\.webp/);
 assert.match(source,/function EricaMagazine\([\s\S]*?<MagazineReader data=\{data\} member=\{member\} isErica\/>/);
 assert.match(source,/const magazineOrder=isErica\?ericaOrder:pennyOrder/);
 assert.match(source,/!isErica&&<img[^>]*PennyCenterfoldGuestPreview\.webp/);
 const guest=readFileSync(new URL('../src/components/AfterHoursPublicProfile.jsx',import.meta.url),'utf8');
 assert.match(guest,/area === 'erica' && <EricaMagazine \/>/);
 const member=readFileSync(new URL('../src/AfterHoursPrivateArea.jsx',import.meta.url),'utf8');
 assert.match(member,/area === 'erica' && <EricaMagazine data=\{managed\} member \/>/);
 const cover=readFileSync(new URL('../public/static/Erica-After-Hours-Cover.webp',import.meta.url));
 assert.equal(cover.subarray(0,4).toString(),'RIFF');
 assert.equal(cover.subarray(8,12).toString(),'WEBP');
});
