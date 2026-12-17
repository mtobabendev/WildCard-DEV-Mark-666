import {Suspense,useEffect,useRef,useState} from 'react';

// Mount the real casino once it approaches the screen, never unmount it on scroll.
export default function DeferredHomeCasino({children}){
 const ref=useRef(null);
 const [ready,setReady]=useState(false);
 useEffect(()=>{
  const target=ref.current;
  if(ready||!target)return;
  if(typeof IntersectionObserver==='undefined'){setReady(true);return;}
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){setReady(true);observer.disconnect();}
  },{rootMargin:'160px'});
  observer.observe(target);
  return ()=>observer.disconnect();
 },[ready]);
 if(ready)return <Suspense fallback={<div className="dice-casino" style={{minHeight:320,display:'grid',placeItems:'center'}} role="status">Opening Penny's Casino...</div>}>{children}</Suspense>;
 return <div ref={ref} className="dice-casino" style={{minHeight:320,display:'grid',placeItems:'center'}} aria-label="Penny Casino">
  <button type="button" className="dice-casino__selector" onClick={()=>setReady(true)}>Open Penny's Casino</button>
 </div>;
}
