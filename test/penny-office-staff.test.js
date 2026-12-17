import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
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
  assert.doesNotMatch(source.slice(source.indexOf('function StaffVideoSwitcher')), /\/static\//)
  for(const name of ['Beth-Intern-profile.mp4','Jenna-Administrative-Assistant.webp','Jenna-Administrative-Assistant-intro.mp4'])
    assert.equal(existsSync(new URL('../public/static/'+name,import.meta.url)),false)
})

test('team portrait is private, responsive and placed before the staff cards', () => {
  const source=read('src/components/PennyOfficeStaff.jsx')
  assert.match(source,/wc-vault__Office Team__PennyTeam.webp/)
  assert.match(source,/teamPhoto = managedAsset\(/)
  assert.ok(source.includes('<TeamMediaSwitcher teamPhoto={teamPhoto} />'))
  assert.match(source,/src=\{teamPhoto.src\}/)
  assert.match(source,/width=\{960\} height=\{1200\} loading="lazy"/)
  assert.ok(source.indexOf('<figure') < source.indexOf('staff.map('))
  assert.equal(existsSync(new URL('../public/static/PennyTeam.webp',import.meta.url)),false)
})

test('team switcher uses a direct production video, not the private catalog or decorative budget', () => {
  const source=read('src/components/PennyOfficeStaff.jsx')
  const team=source.slice(source.indexOf('function TeamMediaSwitcher'),source.indexOf('function StaffVideoSwitcher'))
  assert.ok(source.includes('<TeamMediaSwitcher teamPhoto={teamPhoto} />'))
  assert.match(team,/useState\(false\)/)
  assert.match(team,/setPlaying\(value => !value\)/)
  assert.match(team,/playing \? <ViewportVideo src="\/static\/PennyTeam-video.mp4"/)
  assert.match(team,/loop disablePictureInPicture/)
  assert.match(team,/onPlaybackFailure=\{markFailed\}/)
  assert.ok(team.includes('Video unavailable · Tap to retry'))
  assert.ok(team.includes('Tap to see the girls hard at work'))
  assert.ok(team.includes('Tap to return to the photo'))
  assert.doesNotMatch(team,/data\.media|managedAsset|officeTeamVideo|budgeted|respectReducedMotion/)
  const bytes=readFileSync(new URL('../public/static/PennyTeam-video.mp4',import.meta.url))
  assert.equal(bytes.length,7491356)
  assert.equal(createHash('sha256').update(bytes).digest('hex'),'dc7c83be3e52011fa52034ee55fc1513bbfb2ad8566479bc9e184b595b34a6f2')
})
