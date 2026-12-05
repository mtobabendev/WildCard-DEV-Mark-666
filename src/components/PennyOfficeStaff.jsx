import { ManagedProfileVideo, managedAsset } from './ManagedCreatorContent.jsx'

const PHONE = 'tel:+14029150789'
const staff = [
  { name: 'Beth', role: 'Intern', email: 'beth@wildcarddev.com', type: 'video/mp4', filename: 'wc-vault__Beth__Beth-Intern-profile.mp4' },
  { name: 'Jenna', role: 'Administrative Assistant', email: 'jenna@wildcarddev.com', type: 'image/webp', filename: 'wc-vault__Jenna__Jenna-Administrative-Assistant.webp' },
]

export default function PennyOfficeStaff({ data }) {
  const teamItem = data.media.find(asset => asset.name === 'wc-vault__Office Team__PennyTeam.webp' && asset.type === 'image/webp')
  const teamPhoto = managedAsset({ ...data, content: { teamMediaId: teamItem?.id } }, 'teamMediaId')
  return <section aria-label="Penny's office team" style={{ borderTop: '1px solid rgba(250, 180, 237, .26)', paddingTop: '1rem', marginTop: '1.25rem' }}>
    <h2>Meet Penny's Office Team</h2>
    {teamPhoto && <figure style={{ margin: '0 auto 1.25rem', maxWidth: 560 }}>
      <img src={teamPhoto.src} alt="Penny, Beth and Jenna together in the WildCard DEV office" width={960} height={1200} loading="lazy" decoding="async" className="wcd-fluid-media" style={{ width: '100%', height: 'auto', borderRadius: 12 }} />
      <figcaption style={{ textAlign: 'center', marginTop: '.5rem' }}>Penny, Beth and Jenna</figcaption>
    </figure>}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
      {staff.map(member => {
        const item = data.media.find(asset => asset.name === member.filename && asset.type === member.type)
        const asset = managedAsset({ ...data, content: { staffMediaId: item?.id } }, 'staffMediaId')
        return <article key={member.name} aria-label={member.name + ' - ' + member.role} style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <h3>{member.name} ♠</h3>
          <p>{member.role}</p>
          {asset && (member.type === 'video/mp4'
            ? <ManagedProfileVideo data={{ ...data, content: { ...data.content, profileVideoId: asset.id } }} />
            : <img src={asset.src} alt={member.name + ' office portrait'} loading="lazy" decoding="async" className="wcd-fluid-media" style={{ borderRadius: 12, width: '100%', height: 'auto' }} />)}
          <p><a href={'mailto:' + member.email}>{member.email}</a></p>
          <p><a href={PHONE} aria-label={'Call ' + member.name + ' at the WildCard DEV company number'}>Call {member.name} · (402) 915-0789</a></p>
        </article>
      })}
    </div>
  </section>
}
