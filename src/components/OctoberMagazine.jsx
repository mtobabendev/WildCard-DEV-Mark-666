import {useRef,useState,useSyncExternalStore} from 'react';
import {magazineOrder as pennyOrder,magazineTitles,magazineStaff,magazineHref,extraImageLimit,magazineLinkLimit} from './magazineLayout.js';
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
const ericaOrder=[0,1,6,7,9,8,22,11];
const ericaContents=[['Hot tub pictorial',6],['Behind the scenes',7],['Centerfold',8],['Portrait gallery',22],['Back cover',11]];
const ericaPages={
 0:{title:'From the editor',subtitle:'Volume 01 · Issue 02 · December 2026',body:'Welcome to the Erica Edition of WildCard DEV After Hours.'},
 1:{title:'Contents',subtitle:'In this issue'},
 6:{title:'Hot tub pictorial',subtitle:'Photography',body:'Photography coming soon.'},
 7:{title:'Behind the scenes',subtitle:'Studio notes',body:'Photography coming soon.'},
 9:{title:'Erica',subtitle:'Director of IT',body:'Executive by day. After Hours by night.'},
 8:{title:'Erica’s centerfold',subtitle:'Special feature'},
 22:{title:'Portrait gallery',subtitle:'Photography',body:'Photography coming soon.'},
 11:{title:'WildCard DEV',subtitle:'Back cover',body:'Nobody gets caught, everybody gets paid.'}
};
const ericaCover='/static/Erica-After-Hours-Cover.webp';
function EricaDataSheet(){return <article className="oct-mag__page oct-mag__sheet" aria-label="Erica data sheet"><p className="oct-mag__kicker">After Hours · Volume 01, Issue 02</p><h3>Erica</h3><EditorialImage src="/static/EricaDirectorIT.webp" alt="Erica, Director of IT"/><p><strong>Role:</strong> Director of IT · WildCard DEV</p><p><strong>Hair:</strong> Dark brunette</p><p><strong>Featured issue:</strong> December 2026</p></article>}
const narrow=()=>typeof window!=='undefined'&&window.matchMedia('(max-width: 760px)').matches;
function subscribeNarrow(callback){
 const mq=window.matchMedia('(max-width: 760px)');
 mq.addEventListener('change',callback);
 return ()=>mq.removeEventListener('change',callback);
}
function imageUrl(data,id){
 if(!id||!Array.isArray(data?.media)||!data.media.some(m=>m.id===id&&m.type?.startsWith('image/')))return null;
 return 'https://party.wildcarddev.com/api/afterhours/media?id='+encodeURIComponent(id);
}
function readPageData(data,id,isErica){
 const edit=data?.content?.magazine?.published===true?data.content.magazine.pages?.[id]:null;
 const base=isErica?ericaPages[id]:{title:magazineTitles[id],subtitle:'Pictorial',...defaults[id]};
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
export default function OctoberMagazine({data,member=false}){
 return <MagazineReader data={data} member={member}/>;
}
export function EricaMagazine({data,member=false}){
 return <MagazineReader data={data} member={member} isErica/>;
}
function MagazineReader({data,member,isErica=false}){
 const magazineOrder=isErica?ericaOrder:pennyOrder;
 const issueContents=isErica?ericaContents:contents;
 const destination=id=>magazineOrder.indexOf(id);
 const pageData=(data,id)=>readPageData(data,id,isErica);
 const issueName=isErica?'The Erica Edition':'October';
 const dialog=useRef(null),trigger=useRef(null),touchStart=useRef(null),foldButton=useRef(null);
 const [page,setPage]=useState(0),[foldout,setFoldout]=useState(false),[opened,setOpened]=useState(false),[dataSide,setDataSide]=useState(false);
 const mobile=useSyncExternalStore(subscribeNarrow,narrow,()=>false);
 const step=mobile?1:2;
 const start=mobile?page:Math.floor(page/2)*2;
 const last=magazineOrder.length-step;
 const issue=data?.content?.magazine?.published===true?data.content.magazine:null;
 function go(next){
  const target=Math.max(0,Math.min(magazineOrder.length-1,next));
  if(target===page)return;
  setFoldout(false);setPage(target);if(dialog.current)dialog.current.scrollTop=0;
 }
 function open(){setPage(0);setDataSide(false);setFoldout(!member);setOpened(true);dialog.current?.showModal();}
 function close(){dialog.current?.close();}
 function unfold(){setDataSide(false);setFoldout(true);if(dialog.current)dialog.current.scrollTop=0;}
 function fold(){if(!member){close();return;}setDataSide(false);setFoldout(false);requestAnimationFrame(()=>foldButton.current?.focus());}
 function onKey(event){
  if(foldout)return;
  if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();go(start+(event.key==='ArrowRight'?step:-step));}
 }
 return <section className="oct-mag" aria-label={isErica?'Erica After Hours magazine':'October magazine'}>
  <button type="button" ref={trigger} className="oct-mag__cover" onClick={open} aria-haspopup="dialog" aria-label={isErica?'Open Erica After Hours magazine':'Open October After Hours magazine'}>
   <img className="oct-mag__cover-art" src={isErica?ericaCover:"/static/October-After-Hours-Cover.webp"} alt={isErica?"WildCard DEV After Hours, Volume 01 Issue 02 featuring Erica":"WildCard DEV After Hours, October issue featuring Penny"} width={isErica?1186:959} height={isErica?1536:1240} decoding="async" loading="lazy"/>
  </button>
  <dialog ref={dialog} className={'oct-mag__dialog'+(foldout?' oct-mag__dialog--unfolded':'')} aria-label={isErica?"After Hours Erica magazine":"After Hours October magazine"} onKeyDown={onKey}
   onClose={()=>{setOpened(false);setFoldout(false);setDataSide(false);trigger.current?.focus()}} onClick={event=>{if(event.target===event.currentTarget)close()}}>
   {opened&&(foldout?<div className="oct-mag__full-feature">
    <header className="oct-mag__fold-toolbar">
     <button type="button" autoFocus onClick={fold}>{member?'Fold back':'Back'}</button>
     <button type="button" aria-pressed={dataSide} onClick={()=>{setDataSide(side=>!side);if(dialog.current)dialog.current.scrollTop=0;}}>{dataSide?'Centerfold':'Data sheet'}</button>
     <button type="button" onClick={close} aria-label="Close magazine">Close</button>
    </header>
    {dataSide?(isErica?<EricaDataSheet/>:<img className="oct-mag__sheet" src="/static/PennyCenterfoldDataSheet.webp" alt="Penny Bella Morningstar data sheet. Birthplace Salem, Massachusetts. Birthday October 31 to November 1. Height 5 feet 7 inches. Weight 125 pounds. Measurements 36DD-24-36. Blonde hair with flame-red streak. Glowing purple eyes. Scorpio." decoding="async"/>):
     member?(pageData(data,8).image?<img className="oct-mag__full-image" src={pageData(data,8).image} alt={pageData(data,8).title} decoding="async"/>:<div className="oct-mag__full-placeholder">{isErica?"Centerfold photography coming soon.":"Fold-out feature"}</div>):
     <div className="oct-mag__guest">
      {!isErica&&<img className="oct-mag__guest-image" src="/static/PennyCenterfoldGuestPreview.webp" alt="" decoding="async"/>}
      <div className="oct-mag__guest-access">
       <p>{isErica?"Erica’s centerfold photography is coming soon. Sign in for approved member access.":"Sign in to view the complete centerfold."}</p>
       <a href="https://party.wildcarddev.com/?app=messenger" target="_blank" rel="noopener noreferrer">Sign in / register</a>
       <button type="button" onClick={()=>setDataSide(true)}>{isErica?"Read Erica’s data sheet":"Read Penny's data sheet"}</button>
      </div>
     </div>}
   </div>:<div className="oct-mag__reader">
    <header className="oct-mag__toolbar"><h2>After Hours · {issueName}</h2><button type="button" onClick={close} aria-label="Close magazine">✕</button></header>
    <div className="oct-mag__spread" key={start+":"+step}
     onTouchStart={e=>{touchStart.current=[e.touches[0].clientX,e.touches[0].clientY]}}
     onTouchEnd={e=>{if(!touchStart.current)return;const [x,y]=touchStart.current;touchStart.current=null;const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)go(start+(dx<0?step:-step))}}
     onTouchCancel={()=>{touchStart.current=null}}>
     {magazineOrder.slice(start,start+step).map((id,index)=>{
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
        <nav aria-label="Magazine contents">{issueContents.map(([name,key])=><button type="button" key={key} onClick={()=>go(destination(key))}>{name}<span>{magazineOrder.indexOf(key)+1} →</span></button>)}</nav>
        {!isErica&&<><h4>Editorial staff</h4><div className="oct-mag__staff">{magazineStaff.map((name,i)=><figure key={name}><EditorialImage src={imageUrl(data,issue?.staff?.avatars?.[i])} alt={name} className="oct-mag__staff-avatar"/><figcaption>{name}</figcaption></figure>)}</div>
        <div className="oct-mag__image-grid">{(issue?.staff?.photos??[]).slice(0,4).map((id,i)=><EditorialImage key={i} src={imageUrl(data,id)} alt={'Editorial staff photo '+(i+1)}/>)}</div></>}
       </>}
       {id===5&&<nav className="oct-mag__directory" aria-label="Web directory">{(issue?.links??[]).slice(0,magazineLinkLimit).map((link,i)=>link&&<EditorialLink key={i} href={link.url}>{link.label||link.url}</EditorialLink>)}</nav>}
       {id===8?<button type="button" ref={foldButton} className="oct-mag__foldout" aria-expanded={false} onClick={unfold}><span className="oct-mag__fold-panel" aria-hidden="true">♠</span><span>Unfold feature ↓</span></button>:<EditorialImage src={p.image} alt={p.title}/>}
       {p.images?.length>0&&<div className="oct-mag__image-grid">{p.images.map((src,i)=><EditorialImage key={i} src={src} alt={p.title+' · '+(i+2)}/>)}</div>}
       {p.link&&<p><EditorialLink href={p.link}>Open related page</EditorialLink></p>}
       <small className="oct-mag__number">{start+index+1}</small>
      </article>
     })}
    </div>
    <footer className="oct-mag__toolbar oct-mag__navigation"><button type="button" onClick={()=>go(start-step)} disabled={start===0}>← Previous</button><span aria-live="polite">{mobile?"Page "+(start+1)+" of "+magazineOrder.length:"Spread "+(start/2+1)+" of "+Math.ceil(magazineOrder.length/2)}</span><button type="button" onClick={()=>go(start+step)} disabled={start>=last}>Next →</button></footer>
   </div>)}
  </dialog>
 </section>;
}
