import {useCallback,useEffect,useRef,useState} from 'react';
import ViewportVideo from './ViewportVideo.jsx';
import KandyButtonMedia from './KandyButtonMedia.jsx';
import {useDiceSwipe} from './dice-swipe.js';
import {kandyReaction} from './kandy-craps-media.js';
import {Die,ORIENT} from './DiceTray.jsx';
import {DICE_COLORS,diceColorStyle,DEFAULT_DICE_COLOR} from './dice-colors.js';
import {readWallet,WALLET_KEY,STARTING_BALANCE} from './penny-slots-engine.js';
import {rollPair} from './penny-craps-engine.js';
import {TABLE_POINTS,CHIPS,SPOT_GROUPS,spotLabel,betKey,removable,readTable,heldTotal,availableSpots,applyTableRoll} from './penny-table-engine.js';
import './PennyCraps.css';

const initialDice=[0,1].map(id=>({id,value:1,rx:0,ry:0,rollKey:0}));
const practiceStart=()=>({balance:STARTING_BALANCE,history:[]});
export default function PennyCraps({account=null}){
 const [localWallet,setWallet]=useState(readWallet),[chip,setChip]=useState(10);
 const [practice,setPractice]=useState(false),[practiceWallet,setPracticeWallet]=useState(practiceStart);
 const [draft,setDraft]=useState({}),[removals,setRemovals]=useState([]);
 const [dice,setDice]=useState(initialDice),[result,setResult]=useState(null),[rolling,setRolling]=useState(false),[requesting,setRequesting]=useState(false),[error,setError]=useState('');
 const [color,setColor]=useState(DEFAULT_DICE_COLOR);
 const [host,setHost]=useState({clip:'idle',id:0});
 const finishHost=useCallback(()=>setHost(h=>h.id===host.id&&h.clip!=='idle'?{clip:'idle',id:h.id+1}:h),[host.id]);
 useEffect(()=>{if(host.clip==='idle')return;const timeout=setTimeout(finishHost,8500);return()=>clearTimeout(timeout)},[host.clip,finishHost]);
 const [lowFx,setLowFx]=useState(()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false);
 const alive=useRef(true),frozen=useRef(null),busy=useRef(false),timer=useRef(null),turns=useRef(0);
 const wallet=practice?practiceWallet:account?((rolling||requesting?frozen.current:account.snapshot?.wallet)??{balance:0,history:[]}):localWallet;
 const table=readTable(wallet),held=heldTotal(table);
 const afterRemove={...table,bets:table.bets.filter(b=>!removals.includes(b.spot))};
 const allowed=new Set(availableSpots(afterRemove));
 const pending=Object.entries(draft).filter(([,stake])=>stake>0).map(([spot,stake])=>({spot,stake}));
 const wager=pending.reduce((n,b)=>n+b.stake,0),refund=held-heldTotal(afterRemove);
 const locked=rolling||requesting||(!practice&&!!account&&account.status!=='ready');
 useEffect(()=>{
  alive.current=true;
  const update=e=>{if(!e||e.type==='focus'||e.key===WALLET_KEY||e.key===null)setWallet(readWallet());};
  window.addEventListener('storage',update);window.addEventListener('focus',update);
  return()=>{alive.current=false;window.removeEventListener('storage',update);window.removeEventListener('focus',update);clearTimeout(timer.current)};
 },[]);
 function add(spot){
  const amount=spot==='horn'?chip*4:chip;
  if(locked||!allowed.has(spot)||(draft[spot]||0)+amount>1000||wager+amount>wallet.balance+refund)return;
  setDraft(v=>({...v,[spot]:(v[spot]||0)+amount}));setError('');
  if(!lowFx&&wager===0)setHost(h=>h.clip==='idle'?{clip:'roll',id:h.id+1}:h);
 }
 function takeDown(spot){
  if(locked)return;
  setRemovals(v=>v.includes(spot)?v.filter(x=>x!==spot):[...v,spot]);
 }
 async function roll(){
  if(busy.current||locked||wager>wallet.balance+refund)return;
  busy.current=true;setError('');frozen.current=wallet;
  const action={game:'craps-table',add:pending,remove:removals};
  const priorPoint=table.point;
  let next,settled,values;
  try{
   if(!practice&&account){
    setRequesting(true);
    const updated=await account.play(action);next=updated.wallet;settled=updated.result;values=settled.dice;
   }else{
    values=rollPair();
    const updated=applyTableRoll(practice?practiceWallet:readWallet(),action,values);
    next=updated.wallet;settled=updated.result;
    if(!practice)localStorage.setItem(WALLET_KEY,JSON.stringify(next));
   }
  }catch(e){if(alive.current){setError(e.message||'Wallet unavailable');setRequesting(false)}busy.current=false;return}
  if(!alive.current)return;
  setDraft({});setRemovals([]);setResult(null);setRolling(true);setRequesting(false);
  if(!lowFx)setHost(h=>({clip:'roll',id:h.id+1}));
  const spin=++turns.current;
  setDice(values.map((value,id)=>{const [x,y]=ORIENT[value];return {id,value,rx:spin*1080+id*360+x,ry:spin*720+id*360+y,rollKey:spin}}));
  function finish(){
   if(practice)setPracticeWallet(next);else if(!account)setWallet(readWallet());
   setResult(settled);setRolling(false);busy.current=false;
   const reaction=lowFx?'idle':kandyReaction(settled,priorPoint);
   if(lowFx||reaction!=='idle')setHost(h=>({clip:reaction,id:h.id+1}));
  }
  if(lowFx)finish();else timer.current=setTimeout(finish,1150);
 }
 const swipe=useDiceSwipe(roll,locked);
 return <section className="pcr" aria-label="Kandy's Craps Table">
  <header className="pcr__header"><div><p>PENNY'S CASINO</p><h2>KANDY'S <span>CRAPS</span></h2><p>Fictional PNY only. No cash value or redemption.</p></div><div className="pcr__wallet"><small>{practice?'PRACTICE BALANCE':account?'SHARED ACCOUNT WALLET':'SHARED LOCAL WALLET'}</small><strong>{!practice&&account&&!account.snapshot?'—':wallet.balance.toLocaleString()+' PNY'}</strong><small>{held.toLocaleString()} PNY held</small></div></header>
  <div className="pcr__felt">
   <div className="pcr__wallpaper" aria-hidden="true"><ViewportVideo key={host.id} src={'/static/dice/kandy-craps/kandy-'+host.clip+'.mp4'} poster="/static/dice/kandy-craps/kandy-poster.webp" loop={host.clip==='idle'} active={!lowFx} budgeted respectReducedMotion disablePictureInPicture onEnded={finishHost} onPlaybackFailure={finishHost}/></div>
   <div className="pcr__points" aria-label="Point numbers">{TABLE_POINTS.map(n=><div key={n} className={'pcr__number'+(table.point===n?' pcr__number--active':'')}><strong>{n}</strong>{table.point===n&&<span>ON</span>}</div>)}</div>
   <div className="pcr__table-content">
   <div className="pcr__shoot" style={diceColorStyle(color)} data-reduced={lowFx} {...swipe}>
    <div className="pcr__puck" data-on={table.point!==null}>{table.point!==null?'POINT '+table.point:'OFF · COME OUT'}</div>
    <div className="pcr__dice">{dice.map(d=><Die key={d.id} die={d} dieType="d6" rolling={rolling} hasRolled={!!result} color={color}/>)}</div>
    <div className="pcr__roll-total">{rolling?'Rolling…':result?'TOTAL '+result.total:'ROLL TWO DICE'}</div>
    <small className="pcr__swipe-note">Swipe the dice or press Roll</small>
   </div>
  <div className="pcr__controls">
   <div className="pcr__stake"><small>QUEUED / HELD</small><strong>{wager} / {held} PNY</strong>{refund>0&&<small>{refund} to return</small>}</div>
   <label>Dice color<select value={color} disabled={locked} onChange={e=>setColor(e.target.value)}>{Object.entries(DICE_COLORS).map(([id,palette])=><option key={id} value={id}>{palette.label}</option>)}</select></label>
  </div>
   <div className="pcr__rollbar">
   <button type="button" className="pcr__roll" disabled={locked||wager>wallet.balance+refund} onClick={roll}><KandyButtonMedia kind="roll" label="ROLL DICE" busyLabel={requesting?'CONNECTING…':rolling?'ROLLING…':undefined} active={!lowFx&&!locked&&wager<=wallet.balance+refund}/></button>
   </div>
  <div className="pcr__options"><label><input type="checkbox" checked={practice} disabled={rolling||requesting} onChange={e=>{setPractice(e.target.checked);setPracticeWallet(practiceStart());setDraft({});setRemovals([]);setResult(null);setError('');setHost(h=>({clip:'idle',id:h.id+1}))}}/> Free practice</label><label><input type="checkbox" checked={lowFx} disabled={rolling||requesting} onChange={e=>{setLowFx(e.target.checked);setHost(h=>({clip:'idle',id:h.id+1}))}}/> Reduced motion</label></div>
  <p className="pcr__status" role="status">{error||(requesting?'Waiting for account result…':rolling?'Dice are rolling…':result?'Total '+result.total+' · '+result.payout+' returned/paid · '+result.held+' held'+(practice?' · practice only':''):'Select chips and table areas, then roll.')}</p>
   <div className="pcr__chip-row" role="group" aria-label="Select fictional chip">{CHIPS.map(n=><button type="button" className="pcr__chip" key={n} aria-pressed={chip===n} disabled={locked} onClick={()=>setChip(n)}>{n}<small>PNY</small></button>)}</div>
   {SPOT_GROUPS.map(([label,spots])=><section className="pcr__bet-group" key={label} aria-label={label}>
     <h3>{label}</h3><div className="pcr__bet-grid">{spots.filter(([spot])=>label!=='Odds'||allowed.has(spot)||table.bets.some(b=>b.spot===spot)).map(([spot,title])=>{
      const active=table.bets.filter(b=>b.spot===spot).reduce((n,b)=>n+b.stake,0);
      return <button type="button" key={spot} className="pcr__spot" data-held={active>0} disabled={locked||!allowed.has(spot)||wager+(spot==='horn'?4*chip:chip)>wallet.balance+refund||(draft[spot]||0)+(spot==='horn'?4*chip:chip)>1000} onClick={()=>add(spot)}>
       <strong>{title}</strong>{active>0&&<small>{active} held</small>}{draft[spot]>0&&<small>+{draft[spot]} queued</small>}</button>
     })}</div>{label==='Odds'&&!spots.some(([spot])=>allowed.has(spot)||table.bets.some(b=>b.spot===spot))&&<p>Available behind established line and come wagers.</p>}</section>)}
   </div>
  </div>
  {(pending.length>0||removals.length>0)&&<section className="pcr__ledger"><h3>Queued for next roll</h3>{pending.map(b=><div key={b.spot}><span>{spotLabel(b.spot)} · {b.stake} PNY</span><button type="button" disabled={locked} onClick={()=>setDraft(v=>{const n={...v};delete n[b.spot];return n})}>Remove</button></div>)}<button type="button" disabled={locked} onClick={()=>{setDraft({});setRemovals([])}}>Clear queued changes</button></section>}
  {table.bets.length>0&&<section className="pcr__ledger"><h3>On the table</h3>{table.bets.map(b=><div key={betKey(b)}><span>{spotLabel(b.spot)}{b.point?' · '+b.point:''} · {b.stake} PNY{removals.includes(b.spot)?' · return queued':''}</span>{removable(b)?<button type="button" disabled={locked} onClick={()=>takeDown(b.spot)}>{removals.includes(b.spot)?'Keep':'Take down'}</button>:<small>Contract</small>}</div>)}</section>}
  {result&&<details open><summary>Last roll settlement</summary><ul>{result.bets.map((b,i)=><li key={i}>{spotLabel(b.spot)}{b.point?' · '+b.point:''}: {b.outcome} · {b.payout} PNY paid</li>)}</ul></details>}
  <details><summary>Table rules and payout conventions</summary><p>Pass and Don't Pass open only on come-out. Come and Don't Come open when a point is on. Flat contracts stay until resolved. Odds can be added behind established contracts up to three times the flat stake. Place, Buy, Hardways and Come odds are off on come-out; other wagers work. Inactive Come odds return if their flat contract resolves. Winning wagers are paid and removed, not automatically repeated. Take-downs return on the next roll.</p><p>Place profits: 9:5 on 4/10, 7:5 on 5/9, 7:6 on 6/8. True odds: 2:1, 3:2, 6:5 respectively; lay/don't odds reverse these. Buy commission on wins is 5% of stake; Lay commission on wins is 5% of potential profit. Whole PNY profits round down and commissions round up. Field pays even money except 2/12 pay 2:1. Big 6/8 pay even money. Hard 4/10 pay 7:1, hard 6/8 pay 9:1. Any Seven pays 4:1, Any Craps 7:1. Horn splits the stake into four equal bets on 2, 3, 11, 12; 2/12 pay 30:1 and 3/11 pay 15:1 on the winning portion. Contract stakes and other held wagers persist across reloads and game switches. Practice is separate and resets on entering it.</p></details>
  <details><summary>Recent transactions ({wallet.history.length})</summary>{wallet.history.length?<ol>{wallet.history.map((h,i)=><li key={h.time+':'+i}>{h.game||'Lucky 666'} · {h.wager} wager / {h.payout} paid / {h.balance} PNY balance</li>)}</ol>:<p>No transactions yet.</p>}</details>
 </section>;
}
