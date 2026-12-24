import './CreatorSocialPill.css'

function SocialMark({ kind }) {
  if (kind === 'x') return <span className="creator-social-pill__glyph" aria-hidden="true">𝕏</span>
  return kind === 'stripagram'
    ? <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <path d="M3.5 7.5 6.6 5h10.8l3.1 2.5v10a2.5 2.5 0 0 1-2.5 2.5H6a2.5 2.5 0 0 1-2.5-2.5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M12 8.5c-1.7 2.1-4.3 3.7-4.3 5.5 0 2 2.4 2.7 4.3 1.2 1.9 1.5 4.3.8 4.3-1.2 0-1.8-2.6-3.4-4.3-5.5ZM12 14.4v3.1m-1.6 0h3.2" fill="currentColor" stroke="currentColor" strokeWidth=".9" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M17.3 8.9h.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
      </svg>
    : <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <path d="M4.5 5.5h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="m9.5 8.4 6 3.6-6 3.6z" fill="currentColor" stroke="currentColor" strokeWidth=".7" strokeLinejoin="round"/>
        <path d="M8 21h8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
      </svg>
}

export default function CreatorSocialPill({ link }) {
  return <a className={'creator-social-pill creator-social-pill--' + link.icon} href={link.href}
    target="_blank" rel="noopener noreferrer" aria-label={link.name + ' (opens a new tab)'}>
    <span className="creator-social-pill__icon" aria-hidden="true"><SocialMark kind={link.icon} /></span>
    <span>{link.name}</span>
  </a>
}
