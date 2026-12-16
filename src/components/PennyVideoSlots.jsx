import {useEffect,useRef,useState} from 'react';
import {SYMBOLS,TOTAL_WEIGHT,STARTING_BALANCE,WALLET_KEY,makeGrid,settleSpin,readWallet,applySpin,PAYLINES} from './penny-slots-engine.js';
import ViewportVideo from './ViewportVideo.jsx';
import {winCelebration} from './penny-slots-celebrations.js';
import {usePerformance} from './use-performance.js';
import './PennyVideoSlots.css';
const byId=Object.fromEntries(SYMBOLS.map(s=>[s.id,s]));
const initial=[['heart','black-cat','dice'],['kiss','lucky-seven','trident'],['tarot-moon','pny-coin','heart'],['dice','crowned-skull','kiss'],['black-cat','wild-penny','tarot-scatter']];
function SymbolArt({id}){
 const [failed,setFailed]=useState(false);
 const s=byId[id];
 return failed?<span className="pvs__mark" aria-label={s.label}>{s.mark}</span>:<img src={'/static/dice/lucky-666-transparent/'+id+'.webp'} alt={s.label} width="256" height="256" loading="lazy" decoding="async" onError={()=>setFailed(true)} draggable="false"/>;
}
export default function PennyVideoSlots({account=null,compact=false}={}){
 const [localWallet,setWallet]=useState(readWallet),[bet,setBet]=useState(10),[lines,setLines]=useState(1);
 const [practice,setPractice]=useState(false),[grid,setGrid]=useState(initial),[result,setResult]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [lowFx,setLowFx]=useState(()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false);
 const [requesting,setRequesting]=useState(false);
 const [coinBurst,setCoinBurst]=useState(false),coinTimer=useRef(null);
 const [celebration,setCelebration]=useState(null),celebrationTimer=useRef(null),spinButton=useRef(null);
 const profile=usePerformance();
 const clearCelebration=()=>{clearTimeout(celebrationTimer.current);setCelebration(null);};
 // A new win can repeat the same clip without remounting the video or button.
 useEffect(()=>{if(celebration){const video=spinButton.current?.querySelector('video');if(video?.getAttribute('src')===celebration.src)video.currentTime=0;}},[celebration]);
 useEffect(()=>{if(lowFx||profile.name==='lightweight')clearCelebration();},[lowFx,profile.name]);
 const alive=useRef(true),frozen=useRef(null);
 const wallet=account?(busy||requesting?frozen.current:account.snapshot?.wallet)??{balance:0,history:[]}:localWallet;
 const lock=useRef(false),timer=useRef(null),pending=useRef(null),stoppingRef=useRef(false);
 const [stopped,setStopped]=useState(5),[stopping,setStopping]=useState(false);
 useEffect(()=>{
  alive.current=true;
  const update=e=>{if(e.key===WALLET_KEY||e.key===null)setWallet(readWallet());};
  window.addEventListener('storage',update);
  return()=>{alive.current=false;window.removeEventListener('storage',update);clearTimeout(timer.current);clearTimeout(coinTimer.current);clearTimeout(celebrationTimer.current);};
 },[]);
 const stop=()=>{
  if(!pending.current||stoppingRef.current)return;
  stoppingRef.current=true;clearTimeout(timer.current);setStopping(true);
  const {next,r,practice:wasPractice}=pending.current;
  setGrid(next);
  const finish=()=>{
   setStopped(5);setResult(r);setBusy(false);setStopping(false);
   // Celebrate a genuine net gain, not a partial return on a losing wager.
   if(r.payout>r.wager&&!lowFx&&!document.hidden&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    clearTimeout(coinTimer.current);setCoinBurst(true);
    coinTimer.current=setTimeout(()=>setCoinBurst(false),500);
    const tier=winCelebration(r);
    if(tier&&profile.name!=='lightweight'&&!window.matchMedia('(max-width: 480px) and (max-height: 480px)').matches){
     clearTimeout(celebrationTimer.current);setCelebration({src:tier});
     celebrationTimer.current=setTimeout(()=>setCelebration(null),6000);
    }
   }
   if(!wasPractice&&!account)setWallet(readWallet());
   pending.current=null;stoppingRef.current=false;lock.current=false;
  };
  if(lowFx){finish();return;}
  const reveal=count=>{
   if(count===5){finish();return;}
   setStopped(count);
   timer.current=setTimeout(()=>reveal(count+1),95);
  };
  reveal(1);
 };
 const spin=async()=>{
  if(lock.current)return;
  lock.current=true;setError('');clearTimeout(coinTimer.current);setCoinBurst(false);
  frozen.current=account?.snapshot?.wallet;
  let next,r;
  try {
   if(account&&!practice){
    setRequesting(true);
    const response=await account.play({game:'slots',bet,lines});
    if(!alive.current)return;
    next=response.result.grid;r=response.result;
   }else{
    next=makeGrid();r=settleSpin(next,bet,lines);
    if(!practice){
     const updated=applySpin(readWallet(),r);
     localStorage.setItem(WALLET_KEY,JSON.stringify(updated));
    }
   }
  }catch(e){
   if(alive.current){setError(e.message||'Wallet unavailable. Free practice is always available.');setRequesting(false)}
   lock.current=false;return;
  }
  if(!alive.current)return;
  pending.current={next,r,practice};
  setResult(null);setStopped(0);setBusy(true);setRequesting(false);
  timer.current=setTimeout(stop,5000);
 };
 const spinVideoActive=!lowFx&&(Boolean(celebration)||(!busy&&!requesting));
 const profitable=!busy&&!requesting&&!error&&result?.payout>result?.wager;
 const winning=new Set(result?.wins.flatMap(w=>PAYLINES[w.line-1].slice(0,w.count).map((r,c)=>c+':'+r))??[]);
 return <section className={compact?"pvs pvs--compact":"pvs"} aria-label="Penny Video Slots">
  <header className="pvs__header"><div><p>PENNY VIDEO SLOTS</p><h2>LUCKY <span>666</span></h2><p>Fictional credits. No cash value.</p></div><div className="pvs__wallet"><small>{account?"ACCOUNT WALLET":"LOCAL WALLET"}</small><strong>{account&&!account.snapshot?"—":wallet.balance.toLocaleString()+" PNY"}</strong><small>Starting grant: {STARTING_BALANCE.toLocaleString()} PNY</small></div>{compact && <div className="pvs__host" aria-hidden="true"><ViewportVideo src="/static/dice/PennyCasinoHost.mp4" poster="/static/dice/PennyCasinoHost.webp" loop budgeted respectReducedMotion active={!lowFx&&!celebration} /></div>}</header>
  <div className="pvs__machine">
   {coinBurst&&!lowFx&&<div className="pvs__coin-burst" aria-hidden="true">
    {Array.from({length:8},(_,i)=><span key={i}/>)}
   </div>}
   <div className="pvs__wallpaper" aria-hidden="true"><ViewportVideo src="/static/dice/penny-bunny-wallpaper.mp4" poster="/static/dice/penny-bunny-poster.webp" loop budgeted respectReducedMotion disablePictureInPicture fallbackSrc="/static/dice/penny-bunny-wallpaper.webm" active={!lowFx} /></div>
  <div className={'pvs__reels'+(busy?' pvs__reels--spinning':'')} aria-label="Five reels, three rows" aria-busy={busy}>
   {grid.map((col,c)=>{
    const moving=busy&&c>=stopped&&!lowFx;
    return <div className="pvs__reel" key={c} data-spinning={moving}>
     {moving?<div className="pvs__strip" aria-hidden="true" style={{animationDuration:(450+c*30)+'ms'}}>
      {Array.from({length:12},(_,i)=>{
       const id=SYMBOLS[(c*2+i%6)%SYMBOLS.length].id;
       return <div className="pvs__cell" key={i}><SymbolArt id={id}/></div>;
      })}
     </div>:col.map((id,row)=><div key={row} className={'pvs__cell'+(winning.has(c+':'+row)?' pvs__cell--win':'')}><SymbolArt key={id} id={id}/></div>)}
    </div>;
   })}
  </div>
  <div className="pvs__controls">
   <label>PNY per line<select value={bet} onChange={e=>setBet(Number(e.target.value))} disabled={busy||requesting}>{[10,25,50,100].map(n=><option key={n}>{n}</option>)}</select></label>
   <label>Paylines<select value={lines} onChange={e=>setLines(Number(e.target.value))} disabled={busy||requesting}>{[1,5,10].map(n=><option key={n}>{n}</option>)}</select></label>
   <div className="pvs__total">Total wager<strong>{practice?'FREE':bet*lines+' PNY'}</strong></div>
   <button type="button" ref={spinButton} className={'pvs__spin'+(busy?' pvs__spin--stop':'')} onClick={busy?stop:spin} disabled={requesting||stopping||(!busy&&!practice&&(wallet.balance<bet*lines||(account&&account.status!=="ready")))}><ViewportVideo className={'pvs__spin-video'+(celebration?' pvs__spin-video--win':'')+(!spinVideoActive?' pvs__spin-video--inactive':'')} src={celebration?.src||"/static/Penny-Slots-Button.mp4"} poster="/static/Penny-Slots-Button.webp" loop={!celebration} budgeted respectReducedMotion active={spinVideoActive} aria-hidden="true" /><span className="pvs__spin-label">{requesting?'CONNECTING…':stopping?'STOPPING…':busy?'STOP':'SPIN'}</span></button>
  </div>
  </div>
  <div className="pvs__options"><label><input type="checkbox" checked={practice} onChange={e=>{setPractice(e.target.checked);setResult(null);clearCelebration();}} disabled={busy||requesting}/> Free practice</label><label><input type="checkbox" checked={lowFx} onChange={e=>setLowFx(e.target.checked)} disabled={busy||requesting}/> Reduced motion</label></div>
  <p className={'pvs__status'+(profitable?' pvs__status--profit'+(lowFx?'':' pvs__status--glow'):'')} role="status">{requesting?"Waiting for account result…":error||(result?(result.payout?('Payout: '+result.payout+' PNY · '+(result.payout-result.wager>=0?'+':'')+(result.payout-result.wager)+' net'+(result.bonus?' · Tarot scatter bonus '+result.bonus:'')+(practice?' · practice only':'')):'No payout.'):busy?(stopping?'Reels stopping…':'Press STOP to reveal your result, or wait for automatic stop.'):wallet.balance<bet*lines&&!practice?'Free practice is available without PNY.':'Penny welcomes you to Lucky 666.')}</p>
  <details><summary>Rules, symbols and odds</summary><p>The mathematical average return, including the scatter payout, is approximately 148.47% of fictional credits wagered over many spins. Individual results vary. Each reel cell is independently drawn from the weights below. Two matching ordinary symbols (including Wild Penny) pay 2× the per-line stake; three or more matching symbols pay the best combination per active line. Hellfire requires at least three actual jackpot symbols. The single-line win frequency is approximately 33.4%, before scatter bonuses. STOP only reveals the preselected random outcome; it does not change the odds. Wild Penny substitutes except for jackpot or scatter. Three or more Tarot scatters anywhere pay twice the total wager in addition to line wins. No real money, redemption, or automatic spins.</p><div className="pvs__paytable"><table><thead><tr><th>Symbol</th><th>Weight</th><th>2</th><th>3</th><th>4</th><th>5</th></tr></thead><tbody>{SYMBOLS.map(s=><tr key={s.id}><td>{s.label}</td><td>{s.weight}/{TOTAL_WEIGHT}</td>{s.pays?<><td>{s.id === 'hellfire-jackpot' ? '—' : '2×'}</td>{s.pays.map((p,i)=><td key={i}>{p}×</td>)}</>:<td colSpan="4">Scatter</td>}</tr>)}</tbody></table></div><p>Line paths (top=1, middle=2, bottom=3): {PAYLINES.map((p,i)=>(i+1)+': '+p.map(n=>n+1).join('')).join(' · ')}</p></details>
  <details><summary>{account?"Account":"Local"} transactions ({wallet.history.length})</summary>{wallet.history.length?<ol>{wallet.history.map((h,i)=><li key={h.time+':'+i}>{h.game||'Lucky 666'} · {h.wager} wager / {h.payout} paid / {h.balance} PNY balance</li>)}</ol>:<p>No transactions yet.</p>}{!account&&<button onClick={()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(readWallet(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='pennycoin-wallet.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}}>Export wallet history</button>}<p>{account?"Full account ledger export is above.":"Local to this browser; separate from account credits."}</p></details>
  {compact && <a className="pvs__casino-link" href="/dice?mode=slots">Open Penny's full casino →</a>}
 </section>;
}
