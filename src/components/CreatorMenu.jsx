import {useEffect,useRef,useState} from 'react'
import {fetchAccountWallet} from './pny-account-client.js'
import './CreatorMenu.css'
import CreatorDiscover from './CreatorDiscover.jsx'
import CreatorActivity, {CreatorMessages} from './CreatorActivity.jsx'

const PARTY='https://party.wildcarddev.com'
const MESSENGER=PARTY+'/?app=messenger'
const COLLECTION=PARTY+'/?app=pny-collection'
const PNY='/pennycoin'
const ICONS={
 home:'M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3Z',
 discover:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm4 5-2.5 5.5L8 16l2.5-5.5L16 8Z',
 media:'M3 6h18v14H3zM8 6l3-4m4 4 3-4m-8 8 5 3-5 3z',
 message:'M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-6 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm3 6h10',
 menu:'M4 6h16M4 12h16M4 18h16',
 profile:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21v-2a8 8 0 0 1 16 0v2Z',
 wallet:'M4 5h16v15H4zM4 5l12-3v3m4 6h-5v4h5',
 lock:'M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3',
 collection:'M3 5h18v15H3zM6 16l4-5 3 3 2-2 3 4',
 link:'M9 15l6-6M8 17l-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m4 6a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2',
 star:'m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
}
function Icon({name}){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name]||ICONS.star}/></svg>}
function openMessenger(){
 const event=new CustomEvent('wildcard:contact-route',{cancelable:true,detail:{href:MESSENGER}})
 if(window.dispatchEvent(event))window.location.assign(MESSENGER)
}
export default function CreatorMenu({area,name,desktop=false,tab,onHome,onProfile,onVault,onReels,extras=[]}){
 const dialog=useRef(null)
 const trigger=useRef(null)
 const [open,setOpen]=useState(false),[wallet,setWallet]=useState(null),[walletState,setWalletState]=useState('idle'),[feedback,setFeedback]=useState('')
 const publicUrl='https://www.wildcarddev.com/'+area+'/after-hours'
 const reels=PARTY+'/stripagram/?profile='+encodeURIComponent(area)
 const vault=PARTY+'/afterhours-members.html?area='+encodeURIComponent(area)
 const hasVault=area!=='jenn'
 useEffect(()=>{
  if(!open)return
  let active=true
  setWallet(null);setWalletState('loading');setFeedback('')
  fetchAccountWallet().then(data=>{if(active){setWallet(data);setWalletState('ready')}}).catch(error=>{if(active)setWalletState(error.status===401?'login':'unavailable')})
  return()=>{active=false}
 },[open])
 function show(){
  const el=dialog.current
  if(el&&!el.open){el.showModal();setOpen(true)}
 }
 function close(){dialog.current?.close();setOpen(false)}
 function perform(action){close();action()}
 function goHome(){onHome?onHome():window.scrollTo({top:0,behavior:'auto'})}
 function goProfile(){onProfile?onProfile():window.scrollTo({top:0,behavior:'auto'})}
 function goVault(){onVault?onVault():window.location.assign(vault)}
 async function copy(){
  try {if(!navigator.clipboard?.writeText)throw new Error();await navigator.clipboard.writeText(publicUrl);setFeedback('Profile link copied.')}
  catch{setFeedback(publicUrl)}
 }
 const triggerContent=<><Icon name="menu"/><span>Menu</span></>
 return <>
  {desktop?<button className="creator-menu__desktop-trigger" type="button" ref={trigger} onClick={show} aria-haspopup="dialog" aria-expanded={open}>{triggerContent}</button>:
  <nav className="penny-fans__bottom-nav creator-menu__nav" aria-label={name+' navigation'}>
    <button type="button" aria-current={tab==='posts'?'page':undefined} onClick={goHome}><Icon name="home"/><span>Home</span></button>
    <CreatorDiscover area={area}/>
    {area==='erica'?<CreatorActivity/>:hasVault?(onReels?<button type="button" aria-current={tab==='videos'?'page':undefined} onClick={onReels}><Icon name="media"/><span>Reels</span></button>:<a href={reels}><Icon name="media"/><span>Reels</span></a>):<button type="button" onClick={goProfile}><Icon name="profile"/><span>Profile</span></button>}
    {area==='erica'?<CreatorMessages/>:<a href={MESSENGER}><Icon name="message"/><span>Messages</span></a>}
    <button type="button" ref={trigger} onClick={show} aria-haspopup="dialog" aria-expanded={open}>{triggerContent}</button>
  </nav>}
  <dialog ref={dialog} className="creator-menu__drawer" aria-labelledby={'creator-menu-title-'+area} onClose={()=>{setOpen(false);trigger.current?.focus()}} onClick={e=>{if(e.target===dialog.current)close()}}>
    <div className="creator-menu__panel">
      <header><div><small>♠ WILDCARD DEV</small><h2 id={'creator-menu-title-'+area}>{name}</h2></div><button className="creator-menu__close" type="button" aria-label="Close menu" onClick={close}>×</button></header>
      <section className="creator-menu__wallet" aria-label="Penny Coin wallet">
        <span><Icon name="wallet"/> Penny Coin</span>
        {walletState==='ready'?<><strong>{wallet.wallet.balance.toLocaleString()} PNY</strong><small>@{wallet.account.handle} · Free game currency</small></>:walletState==='loading'?<small role="status">Checking wallet…</small>:walletState==='login'?<small>Sign in to access your shared wallet.</small>:<small>Wallet unavailable.</small>}
        <div><a href={PNY}>Earn PNY</a>{walletState==='login'&&<button type="button" onClick={()=>perform(openMessenger)}>Sign in</button>}</div>
      </section>
      <nav className="creator-menu__links" aria-label="Creator and account actions">
        <button type="button" onClick={()=>perform(goProfile)}><Icon name="profile"/> Profile</button>
        <button type="button" onClick={()=>perform(openMessenger)}><Icon name="message"/> Messages</button>
        {onHome&&<button type="button" onClick={()=>perform(goHome)}><Icon name="home"/> Latest posts</button>}
        {hasVault&&<button type="button" onClick={()=>perform(goVault)}><Icon name="lock"/> Private vault</button>}
        {onReels&&<button type="button" onClick={()=>perform(onReels)}><Icon name="media"/> {area==='erica'?'Reels & videos':'Video collections'}</button>}
        <a href={COLLECTION}><Icon name="collection"/> My Collection</a>
        {hasVault&&<a href={reels}><Icon name="media"/> Strip-A-Gram</a>}
        <a href="/creators"><Icon name="discover"/> Discover creators</a>
        {extras.map(extra=><button key={extra.label} type="button" onClick={()=>perform(extra.action)}><Icon name="star"/> {extra.label}</button>)}
        <button type="button" onClick={copy}><Icon name="link"/> Copy profile link</button>
      </nav>
      {feedback&&<p role="status" className="creator-menu__feedback">{feedback}</p>}
      <a className="creator-menu__home" href="/">WildCard DEV home</a>
    </div>
  </dialog>
 </>
}
