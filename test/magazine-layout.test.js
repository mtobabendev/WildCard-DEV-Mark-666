import test from 'node:test';
import assert from 'node:assert/strict';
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
