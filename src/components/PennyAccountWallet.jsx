import {useState,useRef,useEffect} from 'react';
import {readWallet,WALLET_KEY} from './penny-slots-engine.js';
import {readTable,heldTotal} from './penny-table-engine.js';
import {fetchAccountWallet,playAccount,exportAccount} from './pny-account-client.js';
import './PennyAccountWallet.css';
const MODE='wildcard-pny-account-mode-v1';
function preferred(){try{return sessionStorage.getItem(MODE)==='account'}catch{return false}}
function saveMode(value){try{sessionStorage.setItem(MODE,value?'account':'local')}catch{}}

export function useAccountWallet(){
 const [selected,setSelected]=useState(preferred),[snapshot,setSnapshot]=useState(null),[status,setStatus]=useState('idle'),[error,setError]=useState('');
 const current=useRef(null),lock=useRef(false),alive=useRef(true);
 const publish=data=>{current.current=data;if(alive.current)setSnapshot(data)};
 async function refresh(){
  if(lock.current)return;
  lock.current=true;setSelected(true);saveMode(true);setStatus('loading');setError('');publish(null);
  try{const data=await fetchAccountWallet();publish(data);if(alive.current)setStatus('ready')}
  catch(e){if(alive.current){setStatus('error');setError(e.message||'Account wallet unavailable.')}}
  finally{lock.current=false}
 }
 useEffect(()=>{alive.current=true;if(preferred())void refresh();return()=>{alive.current=false}},[]);
 function local(){
  if(lock.current)return;
  setSelected(false);saveMode(false);publish(null);setStatus('idle');setError('');
 }
 async function play(action){
  if(lock.current||!current.current||status!=='ready')throw new Error('Refresh your account wallet before playing.');
  lock.current=true;setStatus('playing');setError('');
  try{
   const data=await playAccount(current.current,action);publish(data);if(alive.current)setStatus('ready');return data;
  }catch(e){
   if(e.status===401)publish(null);
   if(alive.current){setStatus('error');setError((e.message||'Wallet unavailable.')+' Refresh to verify the balance before another wager.')}
   throw e;
  }finally{lock.current=false}
 }
 return {selected,snapshot,status,error,refresh,local,play};
}

export function downloadWallet(data,name){
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function PennyWalletPanel({account,compact=false}){
 const [localBalance,setLocalBalance]=useState(()=>readWallet().balance),[exporting,setExporting]=useState(false),[error,setError]=useState('');
 useEffect(()=>{
  const update=()=>setLocalBalance(readWallet().balance);
  update();window.addEventListener('storage',update);window.addEventListener('focus',update);
  return()=>{window.removeEventListener('storage',update);window.removeEventListener('focus',update)};
 },[account.selected,account.snapshot,account.status]);
 const busy=account.status==='loading'||account.status==='playing'||exporting;
 async function exportAll(){
  if(busy||!account.snapshot)return;
  setExporting(true);setError('');
  try{downloadWallet(await exportAccount(account.snapshot),'pennycoin-account.json')}
  catch(e){setError(e.message||'Export failed.')}
  finally{setExporting(false)}
 }
 return <section className="pny-wallet" aria-label="PennyCoin wallet">
  <div className="pny-wallet__top"><div><small>PENNYCOIN · FICTIONAL CREDITS</small><h3>{account.selected?'Account wallet':'Browser-local wallet'}</h3></div>{!compact&&<strong>{account.selected?(account.snapshot?account.snapshot.wallet.balance.toLocaleString()+' PNY':'—'):(localBalance.toLocaleString()+' PNY')}</strong>}</div>
  {account.selected&&account.snapshot&&<p>{account.status==="error"?"Last connected as @":"Signed in as @"}{account.snapshot.account.handle}{!compact&&heldTotal(readTable(account.snapshot.wallet))>0?' - '+heldTotal(readTable(account.snapshot.wallet))+' PNY held on craps table':''}</p>}
  <p>{account.selected?'Account play synchronizes through WildCard Party. Your separate local wallet is untouched.':'Guest play stays in this browser. Connect your existing WildCard account for a separate 6,666 PNY starting grant and cross-device balance.'}</p>
  <div className="pny-wallet__actions">
   <button type="button" disabled={busy} onClick={()=>{setError('');void account.refresh()}}>{account.selected?'Refresh account':'Connect account'}</button>
   {account.selected&&<button type="button" disabled={busy} onClick={()=>{setError('');account.local()}}>Use local wallet</button>}
   <a href="https://party.wildcarddev.com/?app=messenger" target="_blank" rel="noopener noreferrer">Sign in / register</a>
   {account.selected&&account.snapshot&&<button type="button" disabled={busy||account.status!=='ready'} onClick={exportAll}>{exporting?'Exporting…':'Export account ledger'}</button>}
   <button type="button" disabled={busy} onClick={()=>downloadWallet(readWallet(),'pennycoin-local-wallet.json')}>Export local wallet</button>
  </div>
  {account.selected&&account.status==='loading'&&<p role="status">Connecting account wallet…</p>}
  {(account.error||error)&&<p role="alert">{account.error||error}</p>}
  {!compact&&account.selected&&account.snapshot?.wallet.history.length>0&&<details><summary>Recent account transactions</summary><ol>{account.snapshot.wallet.history.map((h,i)=><li key={i}>{h.game} · {h.wager} wager / {h.payout} paid / {h.balance} PNY balance</li>)}</ol></details>}
 </section>;
}
export default function PennyAccountWallet(){const account=useAccountWallet();return <PennyWalletPanel account={account}/>;}
