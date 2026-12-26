import {createContext,useContext} from 'react'
export const CreatorSubscriptionContext=createContext(null)
export default function CreatorSubscriptionControls(){
 const value=useContext(CreatorSubscriptionContext)
 if(!value?.subscription?.subscribed)return null
 const {subscription,update,pending,feedback}=value
 return <div className="creator-subscription-controls" style={{display:'flex',flexWrap:'wrap',alignItems:'center',gap:'0.65rem',marginBlock:'0.75rem'}}>
   <label><input type="checkbox" checked={subscription.followups} disabled={pending} onChange={e=>update('updates',e.target.checked)}/> Optional automated updates</label>
   <button type="button" disabled={pending} onClick={()=>{if(window.confirm('Unsubscribe and close this creator’s private collections?'))update('unsubscribe',false)}}>Unsubscribe</button>
   {feedback&&<p role="status">{feedback}</p>}
 </div>
}

export function CreatorInboxIndicator(){
 const value=useContext(CreatorSubscriptionContext)
 if(!value?.subscription?.subscribed)return null
 return <span className="creator-inbox-indicator" title="Automated creator messaging; not a live person or live video call"><span aria-hidden="true"/>Automated inbox</span>
}
