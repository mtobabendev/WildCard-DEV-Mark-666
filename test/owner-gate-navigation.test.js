import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('Owner Gate landing navigation targets existing authenticated manager',()=>{
 const s=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
 const links=s.slice(s.indexOf('<div className="owner-project-pills">'),s.indexOf('className="identity-link-deck owner-link-deck'));
 assert.ok(links.includes('href="https://party.wildcarddev.com/?app=afterhours-admin"'));
 assert.ok(links.includes('aria-label="Owner Gate — manage members and access"'));
 assert.ok(links.includes('<ProjectButtonArt destination="owner-gate" active={open && pageVisible} />'));
});
