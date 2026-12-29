import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = path => readFileSync(new URL('../'+path, import.meta.url),'utf8');
test('Erica uses her existing managed cover and avatar without exposing private assets',()=>{
 const friends=read('src/components/PennyFriends.jsx');
 assert.match(friends,/name: 'Erica', initial: 'E', url: '\/erica\/after-hours'/);
 assert.match(friends,/export const FRIENDS = \[[\s\S]*?ERICA_CREATOR_FRIEND,/);
 assert.match(friends,/useManagedContent\('erica'\)/);
 assert.match(friends,/managedAsset\(data, 'coverVideoId'\)/);
 assert.match(friends,/managedAsset\(data, 'avatarId'\)/);
 assert.match(friends,/\['video\/mp4', 'video\/webm'\]\.includes\(item\?\.type\)/);
 assert.match(friends,/image: '\/static\/EricaDirectorIT\.webp'/);
 assert.match(read('src/components/ManagedCreatorContent.jsx'),/credentials:'include'/);
});
test('other creator profiles include Erica without adding a self link',()=>{
 const page=read('src/AfterHoursPrivateArea.jsx');
 assert.match(page,/const CREATORS = \['penny', 'kandy', 'ashley', 'erica', 'lucy', 'beth', 'jenna', 'annie', 'ling', 'jenn'\]/);
 assert.match(page,/CREATORS\.filter\(id => id !== area\)/);
 assert.match(page,/if \(id === 'erica'\) return <PennyFriendCard key=\{id\} friend=\{ERICA_CREATOR_FRIEND\}/);
 for(const path of ['src/PennyAfterHours.jsx','src/components/AfterHoursDesktop.jsx'])assert.match(read(path),/FRIENDS\.map\(/);
});
