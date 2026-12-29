import { useEffect, useRef, useState } from 'react'
import {CreatorSubscriptionContext} from './CreatorSubscriptionControls.jsx'
import AfterHoursPublicProfile from './AfterHoursPublicProfile.jsx'

// Account cookies stay on party.wildcarddev.com. The frame asks Party's server;
// this page never receives a credential, session token, or account ID.
const PARTY = 'https://party.wildcarddev.com'
const AREA_LABELS = { penny: 'Penny', kandy: 'Kandy', ashley: 'Ashley', lucy: 'Lucy', erica: 'Erica', beth: 'Beth', jenna: 'Jenna', annie: 'Annie', ling: 'Ling', jenn: 'Jenn' }

export default function AfterHoursGate({ area, children }) {
  const frameRef = useRef(null)
  const [status, setStatus] = useState('checking')
  const [attempt, setAttempt] = useState(0)
  const [subscription,setSubscription]=useState({subscribed:false,followups:false})
  const [pending,setPending]=useState(false)
  const [feedback,setFeedback]=useState('')
  const actionTimer=useRef(null)
  const activeAction=useRef(false)
  const update=(action,followups)=>{
    if(activeAction.current||!frameRef.current?.contentWindow)return
    activeAction.current=true;setPending(true);setFeedback('')
    frameRef.current.contentWindow.postMessage({type:'wildcard:afterhours:subscription:v1',area,action,followups},PARTY)
    actionTimer.current=window.setTimeout(()=>{activeAction.current=false;setPending(false);setFeedback('Could not confirm the change. Check membership before retrying.')},15000)
  }

  useEffect(() => {
    if (!Object.hasOwn(AREA_LABELS, area)) return undefined
    setStatus('checking')
    // Untrusted preview origins receive no bridge response. Fail closed instead
    // of displaying a permanent loading state if verification cannot respond.
    const timeout = window.setTimeout(() => {
      setStatus(current => current === 'checking' ? 'unavailable' : current)
    }, 10000)
    const receive = event => {
      if (event.origin !== PARTY || event.source !== frameRef.current?.contentWindow) return
      const data = event.data
      if (data?.type !== 'wildcard:afterhours:access:v1' || data.area !== area) return
      if(data.action){
        window.clearTimeout(actionTimer.current);activeAction.current=false;setPending(false)
        if(data.status!==200){setFeedback('Could not change your subscription. Please check membership and try again.');return}
        setFeedback(data.action==='updates'?'Update preference saved.':'')
      }
      setSubscription({subscribed:data.subscribed===true,followups:data.followups===true,creatorAdmin:data.creatorAdmin===true})
      setStatus(data.allowed === true && data.status === 200
        ? 'allowed'
        : data.status === 401 ? 'login' : data.reason === 'subscription-required' ? 'subscribe' : data.status === 403 || data.reason === 'not-approved' ? 'denied' : 'unavailable')
    }
    window.addEventListener('message', receive)
    const timer = window.setInterval(() => {
      frameRef.current?.contentWindow?.postMessage({ type: 'wildcard:afterhours:verify:v1', area }, PARTY)
    }, 20000)
    return () => {
      window.removeEventListener('message', receive)
      window.clearInterval(timer)
      window.clearTimeout(timeout)
      window.clearTimeout(actionTimer.current);activeAction.current=false;setPending(false)
    }
  }, [area, attempt])

  // The universal spade loader follows the real membership-verification state.
  // It closes on success, denial, timeout, retry cancellation, or unmount.
  useEffect(() => {
    if (status !== 'checking' || !Object.hasOwn(AREA_LABELS, area)) return undefined
    const token = window.WildCardLoader?.show({
      label: 'Checking ' + AREA_LABELS[area] + "'s After Hours access…",
    })
    return () => { if (token != null) window.WildCardLoader?.hide(token) }
  }, [status, area])

  const label = AREA_LABELS[area]
  const retry = () => { setStatus('checking'); setAttempt(n => n + 1) }
  return <>
    <iframe
      key={attempt}
      ref={frameRef}
      title="Secure WildCard membership verification"
      src={PARTY + '/afterhours-bridge.html?parent=' + encodeURIComponent(window.location.origin) + '&area=' + encodeURIComponent(area)}
      style={{ position: 'absolute', width: 0, height: 0, border: 0, opacity: 0 }}
      aria-hidden="true"
      tabIndex={-1}
      referrerPolicy="no-referrer"
    />
    {status === 'allowed' ? <CreatorSubscriptionContext.Provider value={{subscription,update,pending,feedback}}>{children}</CreatorSubscriptionContext.Provider> : (
      <AfterHoursPublicProfile area={area} accessStatus={status} onRetry={retry} onSubscription={update} pending={pending} feedback={feedback} />
    )}
  </>
}
