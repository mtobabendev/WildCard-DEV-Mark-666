import test from 'node:test'
import assert from 'node:assert/strict'
import {staffVideos, officeTeamVideo} from '../src/components/office-staff-media.js'
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0')
const video=(n,name,collection=null,type='video/mp4')=>({id:id(n),name,collection,type})
const beth={name:'Beth',filename:'wc-vault__Beth__Beth-Intern-profile.mp4'}
const jenna={name:'Jenna',filename:'wc-vault__Jenna__Jenna-Administrative-Assistant-intro.mp4'}
test('staff collections stay isolated, intro first, only supported videos, stable order',()=>{
 const items=[video(1,beth.filename),video(2,jenna.filename),video(3,'wc-vault__Beth__Z.mp4'),video(4,'A.webm','Beth','video/webm'),video(5,'wc-vault__Beth__photo.webp',null,'image/webp'),video(6,'wc-vault__Beth__moved.mp4','Jenna'),video(7,'wc-vault__Other__private.mp4'),video(8,'wc-vault__Bethany__clip.mp4'),video(9,'wc-vault__Beth__audio.mp3',null,'audio/mpeg'),video(10,'wc-vault__Beth'),{...video(11,'wc-vault__Beth__bad.mp4'),id:'invalid'}]
 assert.deepEqual(staffVideos(items,beth).map(x=>x?.id),[id(1),id(4),id(3)])
 assert.deepEqual(staffVideos(items,jenna).map(x=>x?.id),[id(2),id(6)])
 assert.deepEqual(staffVideos([],beth),[null])
 assert.deepEqual(staffVideos([items[2],items[2]],beth).map(x=>x?.id),[undefined,id(3)])
})

test('office team video resolves the exact plain upload name or its tagged equivalent',()=>{
 const plain=video(20,'PennyTeam-video.mp4'), tagged=video(21,'wc-vault__Office Team__PennyTeam-video.mp4')
 assert.equal(officeTeamVideo([plain]),plain)
 assert.equal(officeTeamVideo([tagged]),tagged)
 assert.equal(officeTeamVideo([tagged,plain]),plain)
 assert.equal(officeTeamVideo([video(22,'wc-vault__Beth__PennyTeam-video.mp4'),video(23,plain.name,null,'image/webp'),{...plain,id:'invalid'}]),null)
 assert.equal(officeTeamVideo([]),null)
})
