import ViewportVideo from './ViewportVideo.jsx'
import { PENNY_CONTACT_HREF } from './penny-contact-email.js'

function pennySmsHref() {
  const appleMobile = typeof navigator !== 'undefined' && (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
  const body = encodeURIComponent('Hi Penny! I found you through Penny After Hours and wanted to say hello.')
  return 'sms:+14029150789' + (appleMobile ? '&' : '?') + 'body=' + body
}

const paths = {
  birthday: <><path d="M4 20h16v-8H4zM4 16c2 2 4 2 8 0 4 2 6 2 8 0M12 12V8"/><path className="penny-contact-flame" d="M12 2c-4 4-2 6 0 6s4-2 0-6Z"/></>,
  phone: <><path d="m7 3 3 5-3 2c2 4 3 5 7 7l2-3 5 3-1 4C11 23 1 13 3 4Z"/><path d="M15 3a7 7 0 0 1 6 6M15 7a3 3 0 0 1 2 2"/></>,
  email: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/></>,
  web: <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/></>,
  party: <><path d="M3 21 8 5l11 11-16 5ZM6 12l6 6M14 4l2-2M19 8l3-1M20 12l2 1M12 2l-1 3"/><path d="M14 7c4 1 3-3 6-3"/></>,
}
function ContactIcon({ kind }) {
  return <svg className={'penny-contact-icon penny-contact-icon--'+kind} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>
}
function ContactLabel({ kind, label, detail }) {
  return <><ContactIcon kind={kind}/><span className="penny-contact-label"><strong>{label}</strong><small>{detail}</small></span></>
}
export default function PennyContactCard({ emailHref = PENNY_CONTACT_HREF, partyNewTab = false }) {
  return <section className="penny-contact-card" aria-label="Penny's contact information">
    <p className="penny-fans__eyebrow">CONTACT INFORMATION</p>
    <div className="penny-contact-layout">
      <div className="penny-contact-controls">
        <div className="penny-contact-control"><ContactLabel kind="birthday" label="Birthday" detail={<time dateTime="--10-31">October 31</time>}/></div>
        <details className="penny-contact-phone">
          <summary className="penny-contact-control" aria-label="Call or text Penny at (402) 915-0789"><ContactLabel kind="phone" label="Phone" detail="Call / Text"/></summary>
          <div className="penny-contact-phone-links"><a href="tel:+14029150789">Call Penny</a><a href={pennySmsHref()}>Text Penny</a><small>(402) 915-0789</small></div>
        </details>
        <a className="penny-contact-control" href={emailHref} aria-label="Email Penny@WildCardDEV.com" title="Penny@WildCardDEV.com"><ContactLabel kind="email" label="Email" detail="You've got mail"/></a>
        <a className="penny-contact-control" href="https://www.wildcarddev.com/" aria-label="Visit www.wildcarddev.com"><ContactLabel kind="web" label="WWW" detail="WildCard DEV"/></a>
      </div>
      <ViewportVideo className="penny-contact-video" src="/static/Penny-Contact.mp4" poster="/static/Penny-Contact.webp" loop budgeted respectReducedMotion aria-hidden="true" />
    </div>
    <a className="penny-contact-party" href="https://party.wildcarddev.com/" target={partyNewTab ? "_blank" : undefined} rel={partyNewTab ? "noopener noreferrer" : undefined}><ContactIcon kind="party"/><span className="penny-contact-label"><strong>WILDCARD PARTY</strong><small>Welcome to Penny's House</small></span><span aria-hidden="true" className="penny-contact-arrow">{'\u00bb'}</span></a>
  </section>
}
