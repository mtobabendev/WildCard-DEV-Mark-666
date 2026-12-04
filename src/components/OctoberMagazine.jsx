import { useRef, useState } from 'react';
import './OctoberMagazine.css';

const pages = [
  { title: 'From the editor', subtitle: 'October edition', body: 'Welcome to WildCard DEV After Hours. A little art, a little mystery, and a celebration of creative independence.' },
  { title: 'Contents', subtitle: 'In this issue', contents: [ ['Letters', 1], ['Editor’s favorites', 2], ['Pictorial', 3], ['Fold-out', 4], ['Back cover', 5] ] },
  { title: 'Letters After Dark', subtitle: 'Correspondence', body: 'Editorial preview. This spread is reserved for correspondence.' },
  { title: 'The mailbag', subtitle: 'Letters continued', body: 'A second page for reader correspondence.' },
  { title: 'Correspondence III', subtitle: 'Letters continued', body: 'Another page for reader correspondence.' },
  { title: 'Favorites', subtitle: 'Editor picks', body: 'Independent art, music and creative projects.' },
  { title: 'October pictorial', subtitle: 'Photography', body: 'Photo essay preview.' },
  { title: 'Behind the scenes', subtitle: 'Photography', body: 'Full-page editorial artwork belongs here.' },
  { title: 'October fold-out', subtitle: 'Special feature', foldout: true },
  { title: 'The Queen of Spades', subtitle: 'October special', body: 'A fold-out format inspired by classic print magazines.' },
  { title: 'Until next time', subtitle: 'From WildCard DEV', body: 'Local-first. Creative always.' },
  { title: 'WildCard DEV', subtitle: 'Back cover', body: 'Nobody gets caught, everybody gets paid.' },
];

function editorialPage(page, index, data) {
  const issue = data?.content?.magazine;
  const edit = issue?.published === true ? issue.pages?.[index] : null;
  if (!edit || index === 1) return page;
  const image = Array.isArray(data?.media) && data.media.find(item => item.id === edit.imageId && item.type?.startsWith('image/'));
  return {...page, title: edit.title || page.title, author: edit.author, body: edit.body,
    image: image ? 'https://party.wildcarddev.com/api/afterhours/media?id=' + encodeURIComponent(image.id) : null,
    link: typeof edit.link === 'string' && /^\/(?!\/)[a-zA-Z0-9/_-]+$/.test(edit.link) ? edit.link : null};
}

export default function OctoberMagazine({ data }) {
  const dialog = useRef(null);
  const trigger = useRef(null);
  const touchStart = useRef(null);
  const [spread, setSpread] = useState(0);
  const [foldout, setFoldout] = useState(false);
  const last = Math.ceil(pages.length / 2) - 1;
  function go(next) {
    const target = Math.max(0, Math.min(last, next));
    if (target === spread) return;
    setFoldout(false);
    setSpread(target);
  }
  function open() {
    setSpread(0);
    setFoldout(false);
    dialog.current?.showModal();
  }
  function onKey(event) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      go(spread + (event.key === 'ArrowRight' ? 1 : -1));
    }
  }
  return <section className="oct-mag" aria-label="October magazine">
    <button type="button" ref={trigger} className="oct-mag__cover" onClick={open} aria-haspopup="dialog" aria-label="Open October After Hours magazine">
      <img className="oct-mag__cover-art" src="/static/October-After-Hours-Cover.webp"
        alt="WildCard DEV After Hours, October issue featuring Penny" width={959} height={1240} decoding="async" />
    </button>
    <dialog ref={dialog} className="oct-mag__dialog" aria-labelledby="oct-mag-title" onKeyDown={onKey}
      onClose={() => trigger.current?.focus()} onClick={event => { if (event.target === event.currentTarget) dialog.current.close(); }}>
      <div className="oct-mag__reader">
        <header className="oct-mag__toolbar">
          <h2 id="oct-mag-title">After Hours · October</h2>
          <button type="button" onClick={() => dialog.current.close()} aria-label="Close magazine">✕</button>
        </header>
        <div className="oct-mag__spread" key={spread}
          onTouchStart={event => { touchStart.current = [event.touches[0].clientX, event.touches[0].clientY]; }}
          onTouchEnd={event => {
            if (!touchStart.current) return;
            const [x,y] = touchStart.current;
            touchStart.current = null;
            const dx = event.changedTouches[0].clientX - x;
            const dy = event.changedTouches[0].clientY - y;
            if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) go(spread + (dx < 0 ? 1 : -1));
          }} onTouchCancel={() => { touchStart.current = null; }}>
          {pages.slice(spread * 2, spread * 2 + 2).map((page, index) => editorialPage(page, spread * 2 + index, data)).map((page, index) => <article className="oct-mag__page" key={spread * 2 + index}>
            <p className="oct-mag__kicker">{page.subtitle}</p>
            <h3>{page.title}</h3>
            {page.author && <p className="oct-mag__byline">{page.author}</p>}
            {page.body && <p className="oct-mag__body">{page.body}</p>}
            {page.image && !page.foldout && <img className="oct-mag__editorial-image" src={page.image} alt={page.title} loading="lazy" decoding="async" />}
            {page.link && <p><a href={page.link}>Open related page</a></p>}
            {page.contents && <nav aria-label="Magazine contents">{page.contents.map(([name, destination]) => <button type="button" key={name} onClick={() => go(destination)}>{name} <span>→</span></button>)}</nav>}
            {page.foldout && <button type="button" className={'oct-mag__foldout' + (foldout ? ' is-open' : '')} aria-expanded={foldout} onClick={() => setFoldout(value => !value)}>
              <span className="oct-mag__fold-panel">{page.image ? (foldout ? <img className="oct-mag__editorial-image" src={page.image} alt={page.title} decoding="async" /> : <span aria-hidden="true">♠</span>) : <span aria-hidden="true">♠</span>}</span>
              <span>{foldout ? 'Fold back' : 'Unfold feature'}</span>
            </button>}
            <small className="oct-mag__number">{spread * 2 + index + 1}</small>
          </article>)}
        </div>
        <footer className="oct-mag__toolbar oct-mag__navigation">
          <button type="button" onClick={() => go(spread - 1)} disabled={spread === 0}>← Previous</button>
          <span aria-live="polite">Spread {spread + 1} of {last + 1}</span>
          <button type="button" onClick={() => go(spread + 1)} disabled={spread === last}>Next →</button>
        </footer>
      </div>
    </dialog>
  </section>;
}
