import {useEffect,useRef,useState} from 'react'
import './CreatorActivity.css'
const MESSENGER='https://party.wildcarddev.com/?app=messenger'
// Read only status published by the existing origin/source-validated inbox bridge.
function useInboxSummary(){
 const [summary,setSummary]=useState({state:'unavailable',count:0})
 useEffect(()=>{
  let observer
  const connect=()=>{
   observer?.disconnect()
   const host=document.querySelector('wildcard-messenger')
   if(!host)return
   const read=()=>{
    const state=host.dataset.inboxState||'unavailable',count=Number(host.dataset.unreadCount)
    setSummary({state,count:state==='signed-in'&&Number.isSafeInteger(count)&&count>0?count:0})
   }
   observer=new MutationObserver(read)
   observer.observe(host,{attributes:true,attributeFilter:['data-inbox-state','data-unread-count']})
   read()
  }
  connect();window.addEventListener('wildcard:messenger:ready',connect)
  return()=>{observer?.disconnect();window.removeEventListener('wildcard:messenger:ready',connect)}
 },[])
 return summary
}
function openInbox(){
 const event=new CustomEvent('wildcard:contact-route',{cancelable:true,detail:{href:MESSENGER}})
 if(window.dispatchEvent(event))window.location.assign(MESSENGER)
}
function Bell(){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"/></svg>}
function Bubble(){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-6 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm3 6h10"/></svg>}
function Badge({count}){return count>0?<span className="creator-activity__badge" aria-hidden="true">{count>99?'99+':count}</span>:null}
export function CreatorMessages(){
 const {count}=useInboxSummary()
 return <a href={MESSENGER} className="creator-activity__nav" aria-label={count?'Messages, '+count+' unread':'Messages'}><span className="creator-activity__icon"><Bubble/><Badge count={count}/></span><span>Messages</span></a>
}
export default function CreatorActivity(){
 const summary=useInboxSummary(),dialog=useRef(null),button=useRef(null)
 const [open,setOpen]=useState(false)
 const close=()=>dialog.current?.close()
 const show=()=>{dialog.current?.showModal();setOpen(true)}
 const inboxText=summary.state==='signed-in'?(summary.count?summary.count+' unread '+(summary.count===1?'message':'messages'):'No unread messages'):summary.state==='signed-out'?'Sign in to check your inbox.':summary.state==='deferred'?'Open Messages to check your inbox.':'Inbox status is not available yet.'
 return <>
  <button ref={button} type="button" className="creator-activity__nav" aria-label="Activity" aria-haspopup="dialog" aria-expanded={open} onClick={show}><Bell/><span>Activity</span></button>
  <dialog ref={dialog} className="creator-activity" aria-label="Activity" onClose={()=>{setOpen(false);button.current?.focus()}} onClick={e=>{if(e.target===dialog.current)close()}}>
   <section className="creator-activity__panel">
    <header><h2>Activity</h2><button type="button" aria-label="Close Activity" onClick={close}>×</button></header>
    <button type="button" className="creator-activity__inbox" onClick={()=>{close();openInbox()}}>
     <span className="creator-activity__icon"><Bubble/><Badge count={summary.count}/></span><span><strong>WildCard Messenger</strong><small role="status">{inboxText}</small></span><span aria-hidden="true">›</span>
    </button>
    <p>Message activity is shared across your WildCard account.</p>
   </section>
  </dialog>
 </>
}
