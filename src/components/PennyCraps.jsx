import {useEffect,useRef,useState} from 'react';
import {Die,ORIENT} from './DiceTray.jsx';
import {diceColorStyle,DEFAULT_DICE_COLOR} from './dice-colors.js';
import {readWallet,WALLET_KEY} from './penny-slots-engine.js';
import {POINTS,BETS,sideLabel,readRound,rollPair,resolveCraps,applyCrapsRoll} from './penny-craps-engine.js';
import './PennyCraps.css';

const initialDice=[0,1].map(id=>({id,value:1,rx:0,ry:0,rollKey:0}));
const reasons={
 natural:'Natural',craps:'Craps', 'bar-12':'Twelve', 'point-established':'Point established',
 'point-made':'Point made','seven-out':'Seven out','point-continues':'Point remains',
};
export default function PennyCraps({account=null}){
 const [localWallet,setWallet]=useState(readWallet),[side,setSide]=useState('pass'),[bet,setBet]=useState(10);
 const [practice,setPractice]=useState(false),[practiceRound,setPracticeRound]=useState(null);
 const [dice,setDice]=useState(initialDice),[result,setResult]=useState(null),[rolling,setRolling]=useState(false),[error,setError]=useState('');
 const [lowFx,setLowFx]=useState(()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false);
 const [requesting,setRequesting]=useState(false);
 const alive=useRef(true),frozen=useRef(null);
 const wallet=account?(rolling||requesting?frozen.current:account.snapshot?.wallet)??{balance:0,history:[]}:localWallet;
 const busy=useRef(false),timer=useRef(null),turns=useRef(0);
 const round=practice?practiceRound:readRound(wallet),activeSide=round?.side??side,stake=round?.bet??bet;
 useEffect(()=>{
  alive.current=true;
  const update=e=>{if(e.key===WALLET_KEY||e.key===null)setWallet(readWallet());};
  window.addEventListener('storage',update);
  return()=>{alive.current=false;window.removeEventListener('storage',update);clearTimeout(timer.current);};
 },[]);
 async function roll(){
  if(busy.current)return;
  busy.current=true;setError('');frozen.current=account?.snapshot?.wallet;
  let values=account&&!practice?null:rollPair();
  const total=values?values[0]+values[1]:null;
  let next,settled;
  try{
   if(practice){
    const chosen=practiceRound??{side,bet};
    const r=resolveCraps(chosen.side,practiceRound?.point??null,total);
    settled={...r,side:chosen.side,bet:chosen.bet,total,dice:values,payout:r.outcome==='win'?2*chosen.bet:r.outcome==='push'?chosen.bet:0};
    next=r.outcome==='pending'?{side:chosen.side,bet:chosen.bet,point:r.point}:null;
   }else if(account){
    setRequesting(true);
    const updated=await account.play({game:'craps',side:activeSide,bet:stake});
    if(!alive.current)return;
    next=updated.wallet;settled=updated.result;values=settled.dice;
   }else{
    const updated=applyCrapsRoll(readWallet(),{side,bet},values);
    localStorage.setItem(WALLET_KEY,JSON.stringify(updated.wallet));
    next=updated.wallet;settled=updated.result;
   }
  }catch(e){if(alive.current){setError(e.message||'Wallet unavailable. Free practice is available.');setRequesting(false)}busy.current=false;return;}
  if(!alive.current)return;setResult(null);setRolling(true);setRequesting(false);
  const spin=++turns.current;
  setDice(values.map((value,id)=>{
   const [x,y]=ORIENT[value];
   return {id,value,rx:spin*1080+id*360+x,ry:spin*720+id*360+y,rollKey:spin};
  }));
  function finish(){
   if(practice)setPracticeRound(next);else if(!account)setWallet(readWallet());
   setResult(settled);setRolling(false);busy.current=false;
  }
  if(lowFx)finish();else timer.current=setTimeout(finish,1150);
 }
 const locked=rolling||requesting||!!round;
 const label=result?(result.outcome==='win'?'WIN · +'+result.bet+' PNY':result.outcome==='loss'?'LOSS · -'+result.bet+' PNY':result.outcome==='push'?'PUSH · stake returned':'POINT '+result.point+' · wager held'):'';
 return <section className="pcr" aria-label="Penny's Craps Table">
  <header className="pcr__header"><div><p>PENNY'S CASINO</p><h2>CRAPS <span>TABLE</span></h2><p>Two dice. Standard line bets. Fictional PNY only.</p></div><div className="pcr__wallet"><small>{account?"SHARED ACCOUNT WALLET":"SHARED LOCAL WALLET"}</small><strong>{account&&!account.snapshot?"—":wallet.balance.toLocaleString()+" PNY"}</strong>{!practice&&round&&<small>{round.bet} PNY on the table</small>}</div></header>
  <div className="pcr__felt">
   <div className="pcr__points" aria-label="Point numbers">
    {POINTS.map(n=><div key={n} className={'pcr__number'+(round?.point===n?' pcr__number--active':'')}><strong>{n}</strong>{round?.point===n&&<span>ON</span>}</div>)}
   </div>
   <div className="pcr__shoot" style={diceColorStyle(DEFAULT_DICE_COLOR)} data-reduced={lowFx}>
    <div className="pcr__puck" data-on={!!round}>{round?'POINT '+round.point:'OFF · COME OUT'}</div>
    <div className="pcr__dice">{dice.map(d=><Die key={d.id} die={d} dieType="d6" rolling={rolling} hasRolled={!!result} color={DEFAULT_DICE_COLOR}/>)}</div>
    <div className="pcr__roll-total">{rolling?'Rolling…':result?'TOTAL '+result.total:'ROLL TWO DICE'}</div>
   </div>
   <div className="pcr__lines" role="group" aria-label="Select line bet">
    {['pass','dont-pass'].map(s=><button type="button" key={s} aria-pressed={activeSide===s} disabled={locked} onClick={()=>{setSide(s);setResult(null);}}>{sideLabel(s)}<small>{s==='pass'?'7 / 11 on come-out':'2 / 3 on come-out'}</small>{round?.side===s&&<span>{round.bet} PNY held</span>}</button>)}
   </div>
  </div>
  <div className="pcr__controls">
   <label>Line stake<select value={stake} disabled={locked} onChange={e=>setBet(Number(e.target.value))}>{BETS.map(n=><option key={n} value={n}>{n} PNY</option>)}</select></label>
   <div className="pcr__stake"><small>{practice?'PRACTICE':round?'ALREADY WAGERED':'WAGER'}</small><strong>{practice?'FREE':stake+' PNY'}</strong></div>
   <button type="button" className="pcr__roll" onClick={roll} disabled={rolling||requesting||(!practice&&((account&&account.status!=="ready")||(!round&&wallet.balance<bet)))}>{requesting?'CONNECTING…':rolling?'ROLLING…':round?'ROLL FOR POINT':'ROLL DICE'}</button>
  </div>
  <div className="pcr__options"><label><input type="checkbox" checked={practice} disabled={rolling||requesting} onChange={e=>{setPractice(e.target.checked);setPracticeRound(null);setResult(null);}}/> Free practice</label><label><input type="checkbox" checked={lowFx} disabled={rolling||requesting} onChange={e=>setLowFx(e.target.checked)}/> Reduced motion</label></div>
  <p className="pcr__status" role="status">{requesting?"Waiting for account result…":error||(rolling?'Dice are rolling…':result?reasons[result.reason]+' · '+label+(practice?' · practice only':''):round?'Point '+round.point+' established. Roll to finish your held wager.':wallet.balance<bet&&!practice?'Not enough PNY for this stake. Free practice is available.':'Select your line and roll the come-out.')}</p>
  <details><summary>How to play</summary><p>Pass Line: come-out 7 or 11 wins; 2, 3 or 12 loses. Don't Pass: come-out 2 or 3 wins; 7 or 11 loses; 12 pushes (stake returned). A 4, 5, 6, 8, 9 or 10 establishes the point. Roll the point before 7 to win Pass; roll 7 before the point to win Don't Pass. Other totals leave the point unchanged. Wins pay 1:1 profit plus the returned stake.</p><p>Your stake is deducted on the first roll only. If a point is established, your bet stays locked and persists across tabs, reloads and game switches. Practice uses no wallet credits. No real money or redemption.</p></details>
  <details><summary>Shared {account?"account":"local"} transactions ({wallet.history.length})</summary>{wallet.history.length?<ol>{wallet.history.map((h,i)=><li key={h.time+':'+i}>{h.game||'Lucky 666'} · {h.wager} wager / {h.payout} paid / {h.balance} PNY balance{h.outcome?' · '+h.outcome:''}</li>)}</ol>:<p>No transactions yet.</p>}</details>
 </section>;
}
