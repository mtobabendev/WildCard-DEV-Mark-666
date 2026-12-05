import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const cover=readFileSync(new URL('../src/components/ManagedCreatorContent.jsx',import.meta.url),'utf8')
const penny=readFileSync(new URL('../src/PennyAfterHours.jsx',import.meta.url),'utf8').replace(/\r\n/g,'\n')
test('assigned cover is isolated by media ID and uses a visibility-controlled loop',()=>{
 assert.ok(cover.includes('<ManagedCoverVideo key={video.id}'))
 assert.match(cover, /<ViewportVideo[^>]*src=\{video.src\}[^>]*loop respectReducedMotion active=\{!paused\}/)
 assert.ok(cover.includes('setRetry(value=>value+1)'))
 assert.ok(cover.includes('onPlaying='))
})
test('changing the avatar resets pause state and failed playback can be retried',()=>{
 assert.ok(penny.includes('setProfilePaused(false);\n  }, [avatarAsset?.id])'))
 assert.ok(penny.includes("key={(avatarAsset?.id || 'legacy') + ':' + profileRetry}"))
 assert.ok(penny.includes('onPlaybackFailure={profileFailed}'))
 assert.ok(penny.includes('if (profilePaused) setProfileRetry(value => value + 1)'))
})
