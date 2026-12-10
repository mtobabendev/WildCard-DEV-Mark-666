import {useEffect,useState} from 'react';
import {discoverPennyProvider} from './penny-provider-client.js';
export function usePennyProvider(open){
 const [provider,setProvider]=useState(null);
 const [providerError,setProviderError]=useState('');
 useEffect(()=>{
  if(!open)return;
  const controller=new AbortController();
  setProvider(null);setProviderError('');
  discoverPennyProvider(globalThis.fetch,controller.signal).then(p=>{if(!controller.signal.aborted)setProvider(p);}).catch(e=>{if(!controller.signal.aborted)setProviderError(e.message||'Penny provider is unavailable.');});
  return ()=>controller.abort();
 },[open]);
 return {provider,providerError};
}
