import {useEffect,useState} from 'react'
import {castRunes,interpretRune,RUNE_SPREADS,synthesizeRunes} from './runeEngine.js'
export default function RuneReading(){
 const [spread,setSpread]=useState('three'),[question,setQuestion]=useState(''),[reading,setReading]=useState([]),[revealed,setRevealed]=useState([])
 const canSpeak=typeof window!=='undefined'&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window
 const stop=()=>{if(canSpeak)window.speechSynthesis.cancel()}
 useEffect(()=>()=>{if(typeof window!=='undefined'&&'speechSynthesis' in window)window.speechSynthesis.cancel()},[])
 const reset=()=>{stop();setReading([]);setRevealed([])}
 const complete=reading.length>0&&revealed.length===reading.length
 const spoken=reading.filter((_,i)=>revealed.includes(i)).map(e=>e.position.label+'. '+e.rune.name+'. '+interpretRune(e)).join(' ')+(complete?' '+synthesizeRunes(reading):'')
 return <div className="wc-tarot__body wc-runes">
  <label>Choose your rune spread<select value={spread} onChange={e=>{setSpread(e.target.value);reset()}}>{Object.entries(RUNE_SPREADS).map(([key,value])=><option key={key} value={key}>{value.label}</option>)}</select></label>
  <label>Question or intention (optional)<textarea value={question} maxLength={300} onChange={e=>setQuestion(e.target.value)} placeholder="What would you like to reflect on?"/></label>
  <div className="wc-tarot__actions"><button type="button" className="wc-tarot__primary" onClick={()=>{stop();setReading(castRunes(spread));setRevealed([])}}>{reading.length?'Cast runestones again':'Cast runestones'}</button>{reading.length>0&&<button type="button" disabled={complete} onClick={()=>setRevealed(reading.map((_,i)=>i))}>Reveal all</button>}</div>
  {reading.length>0&&<><div className={'wc-runes__stones wc-runes__stones--'+spread}>{reading.map((entry,i)=>{const shown=revealed.includes(i);return <div className="wc-tarot__slot" key={entry.rune.id}><span className="wc-tarot__position">{i+1}. {entry.position.label}</span><button className={'wc-runes__stone'+(shown?' is-revealed':'')} aria-label={shown?entry.rune.name:'Reveal '+entry.position.label+' rune'} disabled={shown} type="button" onClick={()=>setRevealed(prev=>prev.includes(i)?prev:[...prev,i])}>{shown?<><svg viewBox="0 0 50 50" aria-hidden="true"><path d={entry.rune.path} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg><strong>{entry.rune.name}</strong></>:<span>Reveal</span>}</button></div>})}</div>
  <div className="wc-tarot__results" aria-live="polite">{reading.map((entry,i)=>revealed.includes(i)&&<article key={entry.rune.id}><h3>{entry.position.label} - {entry.rune.name} <span aria-hidden="true">{entry.rune.glyph}</span></h3><p>{interpretRune(entry)}</p></article>)}{complete&&<article className="wc-tarot__summary"><h3>Threads through the runes</h3>{question.trim()&&<p>Your intention: {question.trim()}</p>}<p>{synthesizeRunes(reading)}</p></article>}</div>
  {canSpeak&&revealed.length>0&&<div className="wc-tarot__actions"><button type="button" onClick={()=>{stop();window.speechSynthesis.speak(new SpeechSynthesisUtterance(spoken))}}>Read aloud</button><button type="button" onClick={stop}>Stop voice</button></div>}</>}
  <small className="wc-tarot__note">24 Elder Futhark runes. Modern symbolic reflections, not guaranteed predictions or historical claims. No AI. Your question stays on this device.</small>
 </div>
}
