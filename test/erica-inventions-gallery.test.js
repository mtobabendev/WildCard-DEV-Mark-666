import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';

const read = path => readFileSync(new URL('../'+path, import.meta.url));

test('Erica inventions panel displays both optimized lab images responsively',()=>{
 const source=read('src/components/CreatorPublicFeatures.jsx').toString('utf8');
 const css=read('src/components/CreatorPublicFeatures.css').toString('utf8');
 assert.match(source,/aria-label="Erica's lab gallery"/);
 assert.match(source,/src="\/static\/EricaInventionsLab\.webp"[\s\S]*?width=\{1536\} height=\{1051\} loading="lazy" decoding="async"/);
 assert.match(source,/src="\/static\/EricaInventionsControlRoom\.webp"[\s\S]*?width=\{1536\} height=\{1051\} loading="lazy" decoding="async"/);
 assert.match(css,/\.creator-features__gallery \{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(css,/@media\(max-width:700px\)\{[^}]*[\s\S]*?\.creator-features__gallery\{grid-template-columns:1fr\}/);
 for(const file of ['public/static/EricaInventionsLab.webp','public/static/EricaInventionsControlRoom.webp']){
  const data=read(file);
  assert.equal(data.subarray(0,4).toString('ascii'),'RIFF');
  assert.equal(data.subarray(8,12).toString('ascii'),'WEBP');
  assert.ok(statSync(new URL('../'+file,import.meta.url)).size<100_000);
 }
});

