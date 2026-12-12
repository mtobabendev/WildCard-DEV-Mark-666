import {useEffect,useRef,useState} from 'react';
import {drawReading,interpret,SPREADS,synthesize} from './tarotEngine.js';
import ViewportVideo from './ViewportVideo.jsx';
import RuneReading from './RuneReading.jsx';
import {usePerformance} from './use-performance.js';
import './TarotChamber.css';

function CardFace({entry,index,revealed,onReveal,animatedBack=false,budgetedBacks=false,kandyBack=false}){
 const {card,position,reversed}=entry;
 return <div className="wc-tarot__slot" data-position={index+1}>
  <span className="wc-tarot__position">{index+1}. {position.label}</span>
  <button type="button" className={'wc-tarot__card'+(revealed?' is-revealed':'')} aria-label={revealed?card.name+', '+(reversed?'reversed':'upright'):'Reveal '+position.label+' card'} disabled={revealed} onClick={onReveal}>
   {!revealed&&animatedBack&&(budgetedBacks?<ViewportVideo className="wc-tarot__video-back" src="/static/penny-back.webm" poster="/static/penny-back.webp" loop budgeted respectReducedMotion aria-hidden="true" tabIndex={-1}/>:<ViewportVideo className="wc-tarot__video-back" src="/static/penny-back.webm" poster="/static/penny-back.webp" loop respectReducedMotion aria-hidden="true" tabIndex={-1}/>)}
   {!revealed&&kandyBack&&<ViewportVideo className="wc-tarot__video-back" src="/static/Kandy_Tarot_Back_Loop.mp4" poster="/static/Kandy_Tarot_Back_Poster.webp" loop budgeted respectReducedMotion aria-hidden="true" tabIndex={-1}/>}
   <span className="wc-tarot__frame" aria-hidden="true">
    {revealed?<><span className="wc-tarot__number">{card.group} · {card.number}</span><span className={'wc-tarot__glyph'+(reversed?' is-reversed':'')}>{card.glyph}</span><strong>{card.name}</strong><small>{reversed?'Reversed':'Upright'}</small></>:<><span className="wc-tarot__number">✦</span><span className="wc-tarot__glyph">☽</span><strong>WildCard Tarot</strong><small>Tap to reveal</small></>}
   </span>
  </button>
 </div>
}
const KANDY_IDLE='/static/KandyTarotIdle';
const KANDY_ACTIVE='https://party.wildcarddev.com/api/afterhours/media?area=kandy&name=KandyTarotActive-silent.mp4';

function KandyWallpaper({active}){
 const profile=usePerformance();
 return <div className="wc-tarot__wallpaper wc-tarot__wallpaper--kandy" aria-hidden="true" data-wallpaper-state={active?'active':'idle'} style={{backgroundImage:'url('+KANDY_IDLE+'.webp)'}}>
  <ViewportVideo key={active?'active':'idle'} className="wc-tarot__wallpaper-video" src={active?KANDY_ACTIVE:KANDY_IDLE+'.mp4'} fallbackSrc={active?KANDY_IDLE+'.mp4':KANDY_IDLE+'.webm'} lightweightSrc={active?undefined:KANDY_IDLE+'.webm'} poster={KANDY_IDLE+'.webp'} active={profile.name!=='lightweight'} loop budgeted respectReducedMotion disablePictureInPicture />
 </div>
}

export default function TarotChamber({host='kandy',openRequest=0,budgetedBacks=false,casino=false,divinationTable=false,member=false}){
 const penny=host==='penny',name=penny?'Penny':'Kandy';
 const [open,setOpen]=useState(casino),[spread,setSpread]=useState('three'),[reversals,setReversals]=useState(true),[question,setQuestion]=useState(''),[reading,setReading]=useState([]),[revealed,setRevealed]=useState([]);
 const divination=(casino||divinationTable)&&penny;
 const [mode,setMode]=useState('tarot');
 const runeMode=divination&&open&&mode==='runes';
 const wallpaper='/static/dice/penny-divination-'+(runeMode?'runes':'tarot');
 const chamberRef=useRef(null);
 const lastOpenRequest=useRef(0);
 useEffect(()=>{
  if(!openRequest||lastOpenRequest.current===openRequest)return;
  lastOpenRequest.current=openRequest;
  setOpen(true);
  chamberRef.current?.scrollIntoView({block:'start',behavior:'auto'});
 },[openRequest]);
 useEffect(()=>()=>{if((casino||divinationTable)&&typeof window!=='undefined'&&'speechSynthesis' in window)window.speechSynthesis.cancel()},[casino,divinationTable]);
 const complete=reading.length>0&&revealed.length===reading.length;
 const reset=()=>{setReading([]);setRevealed([])};
 const deal=()=>{setReading(drawReading(spread,reversals));setRevealed([])};
 const reveal=i=>setRevealed(previous=>previous.includes(i)?previous:[...previous,i]);
 const renderCard=i=><CardFace key={reading[i].card.id} entry={reading[i]} index={i} revealed={revealed.includes(i)} onReveal={()=>reveal(i)} animatedBack={penny} budgetedBacks={budgetedBacks} kandyBack={host==='kandy'}/>;
 const spoken=reading.filter((_,i)=>revealed.includes(i)).map(x=>x.position.label+'. '+x.card.name+', '+(x.reversed?'reversed':'upright')+'. '+interpret(x)).join(' ') +(complete?' '+synthesize(reading):'');
 const canSpeak=typeof window!=='undefined'&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
 return <section ref={chamberRef} className={'wc-tarot wc-tarot--'+host+(divination?' wc-tarot--casino':'')} id={casino?'casino-tarot-chamber':host+'-tarot-chamber'} aria-label={name+"'s Tarot Chamber"}>
  {divination&&open&&<div className="wc-tarot__wallpaper" aria-hidden="true" style={{backgroundImage:'url('+wallpaper+'.webp)'}}><ViewportVideo key={wallpaper} src={wallpaper+'.mp4'} fallbackSrc={wallpaper+'.webm'} poster={wallpaper+'.webp'} loop budgeted respectReducedMotion disablePictureInPicture /></div>}
  {host==='kandy'&&open&&<KandyWallpaper active={member&&reading.length>0}/>}
  <div className="wc-tarot__intro"><div className="wc-tarot__intro-copy">
  <header><span className="wc-tarot__eyebrow">{penny?'♠':'♦'} WILDCARD DEV / THE CARDS</span><h2>{runeMode?name+"'s Runestone Table":name+"'s Tarot "+(casino?'Table':'Chamber')}</h2><p>{runeMode?'The runes await your question.':penny?'Behind the velvet curtain, the cards await.':'A little intuition, a little mystery, and a moment for yourself.'}</p></header>
  {!casino&&<button type="button" className="wc-tarot__primary" aria-expanded={open} onClick={()=>{setOpen(!open);if(open&&canSpeak)window.speechSynthesis.cancel()}}>{open?'Close tarot chamber':'Enter the tarot chamber ✦'}</button>}
  </div>{penny?<ViewportVideo key={open?'active':'idle'} className="wc-tarot__intro-art" src={'/static/dice/casino-icons/penny-tarot-'+(open?'active':'idle')+'.mp4'} fallbackSrc={'/static/dice/casino-icons/penny-tarot-'+(open?'active':'idle')+'.webm'} poster={'/static/dice/casino-icons/penny-tarot-'+(open?'active':'idle')+'.webp'} width={320} height={480} loop budgeted respectReducedMotion aria-hidden="true" tabIndex={-1}/>:<>{host==='kandy'&&<ViewportVideo className="wc-tarot__intro-art" src="/static/Kandy_Tarot_Back_Loop.mp4" poster="/static/Kandy_Tarot_Back_Poster.webp" width={224} height={320} loop budgeted respectReducedMotion aria-hidden="true" tabIndex={-1}/>}</>}</div>
    {divination&&open&&<div className="wc-tarot__mode" role="group" aria-label="Divination method">{[['tarot','Tarot'],['runes','Runestones']].map(([id,label])=><button key={id} type="button" aria-pressed={mode===id} onClick={()=>{if(mode!==id){if(canSpeak)window.speechSynthesis.cancel();setMode(id)}}}>{label}</button>)}</div>}
  {runeMode?<RuneReading/>:open&&<div className="wc-tarot__body">
   <label>Choose your spread<select value={spread} onChange={e=>{setSpread(e.target.value);reset()}}>{Object.entries(SPREADS).map(([key,value])=><option key={key} value={key}>{value.label}</option>)}</select></label>
   <label>Question or intention (optional)<textarea value={question} maxLength={300} onChange={e=>setQuestion(e.target.value)} placeholder="What would you like to reflect on?"/></label>
   <label className="wc-tarot__check"><input type="checkbox" checked={reversals} onChange={e=>{setReversals(e.target.checked);reset()}}/> Include reversed cards</label>
   <div className="wc-tarot__actions"><button type="button" className="wc-tarot__primary" onClick={deal}>{reading.length?'Shuffle and deal again':'Shuffle and deal'}</button>{reading.length>0&&<button type="button" onClick={()=>setRevealed(reading.map((_,i)=>i))} disabled={complete}>Reveal all</button>}</div>
   {reading.length>0&&<><div className={'wc-tarot__cards wc-tarot__cards--'+spread}>{spread==='cross'?<><div className="wc-tarot__cross-center">{[0,1].map(renderCard)}</div>{reading.slice(2).map((_,i)=>renderCard(i+2))}</>:reading.map((_,i)=>renderCard(i))}</div>
    <div className="wc-tarot__results" aria-live="polite">{reading.map((entry,i)=>revealed.includes(i)&&<article key={entry.card.id}><h3>{entry.position.label} · {entry.card.name}</h3><small>{entry.reversed?'Reversed':'Upright'}</small><p>{interpret(entry)}</p></article>)}
    {complete&&<article className="wc-tarot__summary"><h3>Threads through the reading</h3>{question.trim()&&<p>Your intention: {question.trim()}</p>}<p>{synthesize(reading)}</p></article>}</div>
    {canSpeak&&revealed.length>0&&<div className="wc-tarot__actions"><button type="button" onClick={()=>{window.speechSynthesis.cancel();window.speechSynthesis.speak(new SpeechSynthesisUtterance(spoken))}}>Read aloud</button><button type="button" onClick={()=>window.speechSynthesis.cancel()}>Stop voice</button></div>}
   </>}
   <small className="wc-tarot__note">78 cards · No AI · Your question stays on this device. Readings are symbolic reflection, not guaranteed predictions. Voice availability depends on your device.</small>
  </div>}
 </section>
}
