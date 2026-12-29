import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = path => readFileSync(new URL('../'+path, import.meta.url),'utf8');
test('Erica uses her existing managed cover and avatar without exposing private assets',()=>{
 const friends=read('src/components/PennyFriends.jsx');
 assert.match(friends,/name: 'Erica', initial: 'E', url: '\/erica\/after-hours'/);
 assert.match(friends,/export const FRIENDS = \[[\s\S]*?ERICA_CREATOR_FRIEND,/);
 assert.match(friends,/useManagedContent\(friend\.managedArea, 0, visible\)/);
 assert.match(friends,/if \(entry\.isIntersecting\)/);
 assert.match(friends,/managedAsset\(data, 'coverVideoId'\)/);
 assert.match(friends,/managedAsset\(data, 'avatarId'\)/);
 assert.match(friends,/\['video\/mp4', 'video\/webm'\]\.includes\(item\?\.type\)/);
 assert.match(friends,/image: '\/static\/EricaDirectorIT\.webp'/);
 assert.match(read('src/components/ManagedCreatorContent.jsx'),/credentials:'include'/);
});
test('the canonical member carousel includes Erica and shows the current profile without a self link',()=>{
 const row=read('src/components/CreatorCarousel.jsx');
 const friends=read('src/components/PennyFriends.jsx');
 assert.match(row,/const cards = CREATOR_IDS/);
 assert.match(row,/current: id === area/);
 assert.match(row,/original\?\.managedArea/);
 assert.match(friends,/const Card = friend\.current \? 'div' : 'a'/);
 assert.match(friends,/href=\{friend\.current \? undefined : friend\.url\}/);
 assert.match(read('src/AfterHoursPrivateArea.jsx'),/<CreatorCarousel area=\{area\} member \/>/);
 for(const path of ['src/PennyAfterHours.jsx','src/components/AfterHoursDesktop.jsx']){
  assert.match(read(path),/<CreatorCarousel area="penny" member \/>/);
  assert.match(read(path),/EXTERNAL_FRIENDS\.map\(/);
 }
});
