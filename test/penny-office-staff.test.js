import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')

test('office staff appear in both protected profile tabs without replacing Penny’s video', () => {
  for (const path of ['src/PennyAfterHours.jsx','src/components/AfterHoursDesktop.jsx']) {
    const source=read(path)
    assert.match(source,/import PennyOfficeStaff from /)
    assert.match(source,/<ManagedProfileVideo data=\{managed\} \/>/)
    assert.equal(source.split('<PennyOfficeStaff data={managed} />').length,2)
    assert.match(source,/<ManagedProfileVideo data=\{managed\} \/>\s*<PennyOfficeStaff data=\{managed\} \/>/)
  }
  assert.doesNotMatch(read('src/components/AfterHoursPublicProfile.jsx'), /PennyOfficeStaff/)
})

test('staff roles, contact links, and private media names are exact', () => {
  const source=read('src/components/PennyOfficeStaff.jsx')
  assert.match(source,/name: 'Beth', role: 'Intern', email: 'beth@wildcarddev.com'/)
  assert.match(source,/name: 'Jenna', role: 'Administrative Assistant', email: 'jenna@wildcarddev.com'/)
  assert.ok(source.includes("Penny's Intern and WildCard DEV Girl!"))
  assert.ok(source.includes("Administrative Assistant and WildCard DEV Girl!"))
  assert.ok(source.includes("<p>{member.description}</p>"))
  assert.match(source,/tel:\+14029150789/)
  assert.match(source,/href=\{'mailto:' \+ member.email\}/)
  assert.match(source,/staffVideos\(data.media, member\)/)
  assert.match(source,/managedAsset\(/)
  assert.match(source,/<ViewportVideo key=\{asset.id\}/)
  assert.match(source,/wc-vault__Beth__Beth-Intern-profile.mp4/)
  assert.match(source,/wc-vault__Jenna__Jenna-Administrative-Assistant.webp/)
  assert.doesNotMatch(source,/\/static\//)
  for(const name of ['Beth-Intern-profile.mp4','Jenna-Administrative-Assistant.webp','Jenna-Administrative-Assistant-intro.mp4'])
    assert.equal(existsSync(new URL('../public/static/'+name,import.meta.url)),false)
})

test('team portrait is private, responsive and placed before the staff cards', () => {
  const source=read('src/components/PennyOfficeStaff.jsx')
  assert.match(source,/wc-vault__Office Team__PennyTeam.webp/)
  assert.match(source,/teamPhoto = managedAsset\(/)
  assert.match(source,/\{teamPhoto && <figure/)
  assert.match(source,/src=\{teamPhoto.src\}/)
  assert.match(source,/width=\{960\} height=\{1200\} loading="lazy"/)
  assert.ok(source.indexOf('<figure') < source.indexOf('staff.map('))
  assert.equal(existsSync(new URL('../public/static/PennyTeam.webp',import.meta.url)),false)
})

test('team photo switches to the exact private team video and back without mounting it in advance', () => {
  const source=read('src/components/PennyOfficeStaff.jsx')
  const team=source.slice(source.indexOf('function TeamMediaSwitcher'), source.indexOf('function StaffVideoSwitcher'))
  assert.ok(source.includes('<TeamMediaSwitcher data={data} teamPhoto={teamPhoto} />'))
  assert.match(team,/wc-vault__Office Team__PennyTeam-video\.mp4/)
  assert.match(team,/teamVideo = managedAsset\(/)
  assert.match(team,/useState\(null\)/)
  assert.match(team,/setSelected\(playing \? null : teamVideo.id\)/)
  assert.match(team,/playing \? <ViewportVideo key=\{teamVideo.id\}/)
  assert.match(team,/loop budgeted respectReducedMotion disablePictureInPicture/)
  assert.match(team,/onPlaybackFailure=\{markFailed\}/)
  assert.ok(team.includes('Video unavailable · Tap to retry'))
  assert.doesNotMatch(team,/\/static\//)
  assert.equal(existsSync(new URL('../public/static/PennyTeam-video.mp4',import.meta.url)),false)
})
