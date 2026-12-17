import { useState, useCallback } from 'react'
import { managedAsset } from './ManagedCreatorContent.jsx'
import ViewportVideo from './ViewportVideo.jsx'
import { staffVideos } from './office-staff-media.js'

const PHONE = 'tel:+14029150789'
const staff = [
  { name: 'Beth', role: 'Intern', email: 'beth@wildcarddev.com', description: "Penny's Intern and WildCard DEV Girl!", filename: 'wc-vault__Beth__Beth-Intern-profile.mp4' },
  { name: 'Jenna', role: 'Administrative Assistant', email: 'jenna@wildcarddev.com', description: 'Administrative Assistant and WildCard DEV Girl!', filename: 'wc-vault__Jenna__Jenna-Administrative-Assistant-intro.mp4', fallback: 'wc-vault__Jenna__Jenna-Administrative-Assistant.webp' },
]

export default function PennyOfficeStaff({ data }) {
  const teamItem = data.media.find(asset => asset.name === 'wc-vault__Office Team__PennyTeam.webp' && asset.type === 'image/webp')
  const teamPhoto = managedAsset({ ...data, content: { teamMediaId: teamItem?.id } }, 'teamMediaId')
  return <section aria-label="Penny's office team" style={{ borderTop: '1px solid rgba(250, 180, 237, .26)', paddingTop: '1rem', marginTop: '1.25rem' }}>
    <h2>Meet Penny's Office Team</h2>
    {teamPhoto && <figure style={{ margin: '0 auto 1.25rem', maxWidth: 560 }}>
      <TeamMediaSwitcher data={data} teamPhoto={teamPhoto} />
    </figure>}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
      {staff.map(member => <article key={member.name} aria-label={member.name + ' - ' + member.role} style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <h3>{member.name} ♠</h3>
          <p>{member.description}</p>
          <StaffVideoSwitcher data={data} member={member} />
          <p><a href={'mailto:' + member.email}>{member.email}</a></p>
          <p><a href={PHONE} aria-label={'Call ' + member.name + ' at the WildCard DEV company number'}>Call {member.name} · (402) 915-0789</a></p>
        </article>)}
    </div>
  </section>
}

function TeamMediaSwitcher({ data, teamPhoto }) {
  const item = data.media.find(asset => asset.name === 'wc-vault__Office Team__PennyTeam-video.mp4' && asset.type === 'video/mp4')
  const teamVideo = managedAsset({ ...data, content: { teamVideoId: item?.id } }, 'teamVideoId')
  const [selected, setSelected] = useState(null)
  const [failed, setFailed] = useState(false)
  const playing = Boolean(teamVideo && selected === teamVideo.id && !failed)
  const markFailed = useCallback(() => { setSelected(null); setFailed(true) }, [])
  const photo = <img src={teamPhoto.src} alt="Penny, Beth and Jenna together in the WildCard DEV office" width={960} height={1200} loading="lazy" decoding="async" className="wcd-fluid-media" style={{ width: '100%', height: 'auto', borderRadius: 12 }} />
  return <>
    {teamVideo ? <button type="button"
      aria-label={playing ? 'Switch to Penny, Beth and Jenna photo' : 'Switch to Penny, Beth and Jenna video'}
      title="Tap to switch" onClick={() => {
        setFailed(false)
        setSelected(playing ? null : teamVideo.id)
      }} style={{display:'block',width:'100%',minHeight:44,padding:0,border:0,background:'transparent',color:'inherit'}}>
      {playing ? <ViewportVideo key={teamVideo.id} src={teamVideo.src} poster={teamPhoto.src}
        loop budgeted respectReducedMotion disablePictureInPicture
        onPlaybackFailure={markFailed} className="wcd-fluid-media" aria-label="Penny, Beth and Jenna office team video"
        style={{borderRadius:12,width:'100%',height:'auto',pointerEvents:'none'}} /> : photo}
    </button> : photo}
    <figcaption style={{ textAlign: 'center', marginTop: '.5rem' }}>
      Penny, Beth and Jenna
      {teamVideo && <span aria-live="polite" style={{display:'block',fontSize:'.8rem',marginTop:'.4rem'}}>
        {failed ? 'Video unavailable · Tap to retry' : (playing ? 'Video' : 'Photo') + ' · Tap to switch'}
      </span>}
    </figcaption>
  </>
}

function StaffVideoSwitcher({ data, member }) {
  const clips = staffVideos(data.media, member)
  const [selected, setSelected] = useState(null)
  const [failed, setFailed] = useState(null)
  const index = Math.max(0, clips.findIndex(item => item && item.id === selected))
  const asset = managedAsset({ ...data, content: { staffMediaId: clips[index]?.id } }, 'staffMediaId')
  const portrait = data.media.find(item => item.name === member.fallback && item.type === 'image/webp')
  const photo = managedAsset({ ...data, content: { staffMediaId: portrait?.id } }, 'staffMediaId')
  const markFailed = useCallback(() => setFailed(asset?.id), [asset?.id])
  const media = asset && failed !== asset.id
    ? <ViewportVideo key={asset.id} src={asset.src} poster={index === 0 ? photo?.src : undefined}
        loop budgeted respectReducedMotion disablePictureInPicture
        onPlaybackFailure={markFailed} className="wcd-fluid-media" aria-label={member.name + ' video'}
        style={{borderRadius:12}} />
    : photo ? <img src={photo.src} alt={member.name + ' office portrait'} loading="lazy" decoding="async"
        className="wcd-fluid-media" style={{borderRadius:12,width:'100%',height:'auto'}} />
      : <p role="status">Video unavailable.</p>
  if (clips.length <= 1) return <div style={{margin:'1rem 0'}}>{media}</div>
  return <div style={{margin:'1rem 0'}}>
    <button type="button" aria-label={'Switch ' + member.name + ' video'}
      title="Tap to switch videos" onClick={() => {
        setFailed(null)
        setSelected(clips[(index+1)%clips.length]?.id ?? null)
      }} style={{display:'block',width:'100%',minHeight:44,padding:0,border:0,background:'transparent',color:'inherit'}}>
      {media}
    </button>
    <p aria-live="polite" style={{textAlign:'center',fontSize:'.8rem',margin:'.4rem 0'}}>
      {index === 0 ? 'Introduction' : 'Private video ' + index + ' of ' + (clips.length-1)} · Tap to switch
    </p>
  </div>
}
