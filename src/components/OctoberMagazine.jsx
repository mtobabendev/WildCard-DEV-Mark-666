import {useRef,useState} from 'react';
import {magazineOrder,magazineTitles,magazineStaff,magazineHref,extraImageLimit,magazineLinkLimit} from './magazineLayout.js';
import ViewportVideo from './ViewportVideo.jsx';
import {pennyPrivateMedia} from './privateMediaUrl.js';
import './OctoberMagazine.css';

const defaults={
 0:{subtitle:'October edition',body:'Welcome to WildCard DEV After Hours. A little art, a little mystery, and a celebration of creative independence.'},
 1:{subtitle:'In this issue'},
 2:{subtitle:'Correspondence'},3:{subtitle:'Correspondence'},4:{subtitle:'Correspondence'},12:{subtitle:'Correspondence'},13:{subtitle:'Correspondence'},14:{subtitle:'Correspondence'},
 5:{subtitle:'Editor picks',body:'Independent art, music and creative projects.'},
 6:{subtitle:'Photography'},7:{subtitle:'Photography'},8:{subtitle:'Special feature'},9:{subtitle:'October special',body:'A fold-out format inspired by classic print magazines.'},
 11:{subtitle:'Back cover',body:'Nobody gets caught, everybody gets paid.'},
 25:{subtitle:'Illustration special'}
};
const contents=[['Reader letters',2],['Web directory',5],['October pictorial',6],['Centerfold',8],['Companion pictorials',15],['Pictorial I',22],['Pictorial II',23],['Pictorial III',24],['Anime Penny',25],['Closing editorial',10]];
const destination=id=>Math.floor(magazineOrder.indexOf(id)/2);
function imageUrl(data,id){
 if(!id||!Array.isArray(data?.media)||!data.media.some(m=>m.id===id&&m.type?.startsWith('image/')))return null;
 return 'https://party.wildcarddev.com/api/afterhours/media?id='+encodeURIComponent(id);
}
function pageData(data,id){
 const edit=data?.content?.magazine?.published===true?data.content.magazine.pages?.[id]:null;
 const base={title:magazineTitles[id],subtitle:'Pictorial',...defaults[id]};
 return {...base,...(edit?{title:edit.title||base.title,author:edit.author,body:edit.body,link:magazineHref(edit.link),image:imageUrl(data,edit.imageId),
 images:(edit.images??[]).slice(0,extraImageLimit(id)).map(x=>imageUrl(data,x)).filter(Boolean)}:{})};
}
function EditorialImage({src,alt,className='oct-mag__editorial-image'}){
 return src?<img className={className} src={src} alt={alt} loading="lazy" decoding="async"/>:null;
}
function EditorialLink({href,children}){
 const safe=magazineHref(href);
 return safe?<a href={safe} {...(safe.startsWith('https:')?{target:'_blank',rel:'noopener noreferrer'}:{})}>{children}</a>:null;
}
export default function OctoberMagazine({data}){
 const dialog=useRef(null),trigger=useRef(null),touchStart=useRef(null),foldButton=useRef(null);
 const [spread,setSpread]=useState(0),[foldout,setFoldout]=useState(false),[opened,setOpened]=useState(false);
 const last=Math.ceil(magazineOrder.length/2)-1;
 const issue=data?.content?.magazine?.published===true?data.content.magazine:null;
 function go(next){
  const target=Math.max(0,Math.min(last,next));
  if(target===spread)return;
  setFoldout(false);setSpread(target);if(dialog.current)dialog.current.scrollTop=0;
 }
 function open(){setSpread(0);setFoldout(false);setOpened(true);dialog.current?.showModal();}
 function close(){dialog.current?.close();}
 function unfold(){setFoldout(true);if(dialog.current)dialog.current.scrollTop=0;}
 function fold(){setFoldout(false);requestAnimationFrame(()=>foldButton.current?.focus());}
 function onKey(event){
  if(foldout)return;
  if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();go(spread+(event.key==='ArrowRight'?1:-1));}
 }
 return <section className="oct-mag" aria-label="October magazine">
  <button type="button" ref={trigger} className="oct-mag__cover" onClick={open} aria-haspopup="dialog" aria-label="Open October After Hours magazine">
   <img className="oct-mag__cover-art" src="/static/October-After-Hours-Cover.webp" alt="WildCard DEV After Hours, October issue featuring Penny" width={959} height={1240} decoding="async" loading="lazy"/>
  </button>
  <dialog ref={dialog} className={'oct-mag__dialog'+(foldout?' oct-mag__dialog--unfolded':'')} aria-label="After Hours October magazine" onKeyDown={onKey}
   onClose={()=>{setOpened(false);setFoldout(false);trigger.current?.focus()}} onClick={event=>{if(event.target===event.currentTarget)close()}}>
   {opened&&(foldout?<div className="oct-mag__full-feature">
    <header className="oct-mag__fold-toolbar"><button type="button" autoFocus onClick={fold}>↑ Fold back</button><button type="button" onClick={close} aria-label="Close magazine">✕</button></header>
    {pageData(data,8).image?<img className="oct-mag__full-image" src={pageData(data,8).image} alt={pageData(data,8).title} decoding="async"/>:<div className="oct-mag__full-placeholder">Fold-out feature</div>}
   </div>:<div className="oct-mag__reader">
    <header className="oct-mag__toolbar"><h2>After Hours · October</h2><button type="button" onClick={close} aria-label="Close magazine">✕</button></header>
    <div className="oct-mag__spread" key={spread}
     onTouchStart={e=>{touchStart.current=[e.touches[0].clientX,e.touches[0].clientY]}}
     onTouchEnd={e=>{if(!touchStart.current)return;const [x,y]=touchStart.current;touchStart.current=null;const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)go(spread+(dx<0?1:-1))}}
     onTouchCancel={()=>{touchStart.current=null}}>
     {magazineOrder.slice(spread*2,spread*2+2).map((id,index)=>{
      if(id===10)return <article className="oct-mag__page oct-mag__page--farewell" key={id}>
       <h3>Until next time</h3>
       <ViewportVideo className="oct-mag__farewell-video" src={pennyPrivateMedia('PennyAnimeFinal.mp4')}
        width={672} height={448} loop budgeted respectReducedMotion aria-label="Until next time" />
      </article>;
      const p=pageData(data,id);
      return <article className="oct-mag__page" key={id}>
       <p className="oct-mag__kicker">{p.subtitle}</p><h3>{p.title}</h3>
       {p.author&&<p className="oct-mag__byline">{p.author}</p>}
       {p.body&&<p className="oct-mag__body">{p.body}</p>}
       {id===1&&<>
        <nav aria-label="Magazine contents">{contents.map(([name,key])=><button type="button" key={key} onClick={()=>go(destination(key))}>{name}<span>{magazineOrder.indexOf(key)+1} →</span></button>)}</nav>
        <h4>Editorial staff</h4><div className="oct-mag__staff">{magazineStaff.map((name,i)=><figure key={name}><EditorialImage src={imageUrl(data,issue?.staff?.avatars?.[i])} alt={name} className="oct-mag__staff-avatar"/><figcaption>{name}</figcaption></figure>)}</div>
        <div className="oct-mag__image-grid">{(issue?.staff?.photos??[]).slice(0,4).map((id,i)=><EditorialImage key={i} src={imageUrl(data,id)} alt={'Editorial staff photo '+(i+1)}/>)}</div>
       </>}
       {id===5&&<nav className="oct-mag__directory" aria-label="Web directory">{(issue?.links??[]).slice(0,magazineLinkLimit).map((link,i)=>link&&<EditorialLink key={i} href={link.url}>{link.label||link.url}</EditorialLink>)}</nav>}
       {id===8?<button type="button" ref={foldButton} className="oct-mag__foldout" aria-expanded={false} onClick={unfold}><span className="oct-mag__fold-panel" aria-hidden="true">♠</span><span>Unfold feature ↓</span></button>:<EditorialImage src={p.image} alt={p.title}/>}
       {p.images?.length>0&&<div className="oct-mag__image-grid">{p.images.map((src,i)=><EditorialImage key={i} src={src} alt={p.title+' · '+(i+2)}/>)}</div>}
       {p.link&&<p><EditorialLink href={p.link}>Open related page</EditorialLink></p>}
       <small className="oct-mag__number">{spread*2+index+1}</small>
      </article>
     })}
    </div>
    <footer className="oct-mag__toolbar oct-mag__navigation"><button type="button" onClick={()=>go(spread-1)} disabled={spread===0}>← Previous</button><span aria-live="polite">Spread {spread+1} of {last+1}</span><button type="button" onClick={()=>go(spread+1)} disabled={spread===last}>Next →</button></footer>
   </div>)}
  </dialog>
 </section>;
}
