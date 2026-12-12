import {useEffect,useId,useState} from 'react'
import {castRunes,interpretRune,RUNE_SPREADS,synthesizeRunes} from './runeEngine.js'
// Lightweight, faceted icosahedron-inspired art. The actual rune is still the engine's SVG path.
function RuneDie({rune,shown}){
 const id=useId()
 return <span className="wc-runes__die" aria-hidden="true">
  <svg className="wc-runes__facets" viewBox="0 0 100 100" focusable="false">
   <defs>
    <linearGradient id={id+'-face'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e578df"/><stop offset=".38" stopColor="#8c36c4"/><stop offset="1" stopColor="#3b145e"/></linearGradient>
    <linearGradient id={id+'-edge'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffd1f4"/><stop offset=".5" stopColor="#cf77ed"/><stop offset="1" stopColor="#6f40bc"/></linearGradient>
   </defs>
   <g stroke={'url(#'+id+'-edge)'} strokeWidth=".9" strokeLinejoin="round">
    <path fill="#f394e4" d="M50 3 9 26 50 16Z"/>
    <path fill="#ab50dd" d="M50 3 91 26 50 16Z"/>
    <path fill="#c557d2" d="M9 26 17 71 50 16Z"/>
    <path fill="#6931b2" d="M91 26 83 71 50 16Z"/>
    <path fill="#7828ad" d="M9 26 9 74 17 71Z"/>
    <path fill="#442077" d="M91 26 91 74 83 71Z"/>
    <path fill={'url(#'+id+'-face)'} d="M50 16 17 71 83 71Z"/>
    <path fill="#a348d3" d="M9 74 50 97 17 71Z"/>
    <path fill="#61268e" d="M91 74 50 97 83 71Z"/>
    <path fill="#8e37bb" d="M17 71 50 97 83 71Z"/>
    <path fill="none" strokeWidth="1.5" d="M50 3 91 26 91 74 50 97 9 74 9 26Z"/>
   </g>
   <path d="M14 28 48 7 40 15 18 33Z" fill="#fff0fb" opacity=".55"/>
   <path d="M75 29v12m-6-6h12" stroke="#ffd9fa" strokeWidth="1.4" strokeLinecap="round" opacity=".75"/>
   {shown?<svg className="wc-runes__glyph" x="33" y="33" width="34" height="34" viewBox="0 0 50 50"><path d={rune.path} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/></svg>:<path className="wc-runes__mark" d="M50 36 53 47 64 50 53 53 50 64 47 53 36 50 47 47Z" fill="#ffe0f9"/>}
  </svg>
 </span>
}
export default function RuneReading(){
 const [spread,setSpread]=useState('three'),[question,setQuestion]=useState(''),[reading,setReading]=useState([]),[revealed,setRevealed]=useState([])
 const [castVersion,setCastVersion]=useState(0)
 const canSpeak=typeof window!=='undefined'&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window
 const stop=()=>{if(canSpeak)window.speechSynthesis.cancel()}
 useEffect(()=>()=>{if(typeof window!=='undefined'&&'speechSynthesis' in window)window.speechSynthesis.cancel()},[])
 const reset=()=>{stop();setReading([]);setRevealed([])}
 const complete=reading.length>0&&revealed.length===reading.length
 const spoken=reading.filter((_,i)=>revealed.includes(i)).map(e=>e.position.label+'. '+e.rune.name+'. '+interpretRune(e)).join(' ')+(complete?' '+synthesizeRunes(reading):'')
 return <div className="wc-tarot__body wc-runes">
  <label>Choose your rune spread<select value={spread} onChange={e=>{setSpread(e.target.value);reset()}}>{Object.entries(RUNE_SPREADS).map(([key,value])=><option key={key} value={key}>{value.label}</option>)}</select></label>
  <label>Question or intention (optional)<textarea value={question} maxLength={300} onChange={e=>setQuestion(e.target.value)} placeholder="What would you like to reflect on?"/></label>
  <div className="wc-tarot__actions"><button type="button" className="wc-tarot__primary" onClick={()=>{stop();setReading(castRunes(spread));setRevealed([]);setCastVersion(v=>v+1)}}>{reading.length?'Cast runestones again':'Cast runestones'}</button>{reading.length>0&&<button type="button" disabled={complete} onClick={()=>setRevealed(reading.map((_,i)=>i))}>Reveal all</button>}</div>
  {reading.length>0&&<><div className={'wc-runes__stones wc-runes__stones--'+spread}>{reading.map((entry,i)=>{const shown=revealed.includes(i);return <div className="wc-tarot__slot" key={castVersion+':'+entry.rune.id}><span className="wc-tarot__position">{i+1}. {entry.position.label}</span><button className={'wc-runes__stone'+(shown?' is-revealed':'')} aria-label={shown?entry.rune.name:'Reveal '+entry.position.label+' rune'} disabled={shown} type="button" onClick={()=>setRevealed(prev=>prev.includes(i)?prev:[...prev,i])}><RuneDie rune={entry.rune} shown={shown}/>{shown?<strong>{entry.rune.name}</strong>:<span>Reveal</span>}</button></div>})}</div>
  <div className="wc-tarot__results" aria-live="polite">{reading.map((entry,i)=>revealed.includes(i)&&<article key={entry.rune.id}><h3>{entry.position.label} - {entry.rune.name} <span aria-hidden="true">{entry.rune.glyph}</span></h3><p>{interpretRune(entry)}</p></article>)}{complete&&<article className="wc-tarot__summary"><h3>Threads through the runes</h3>{question.trim()&&<p>Your intention: {question.trim()}</p>}<p>{synthesizeRunes(reading)}</p></article>}</div>
  {canSpeak&&revealed.length>0&&<div className="wc-tarot__actions"><button type="button" onClick={()=>{stop();window.speechSynthesis.speak(new SpeechSynthesisUtterance(spoken))}}>Read aloud</button><button type="button" onClick={stop}>Stop voice</button></div>}</>}
  <small className="wc-tarot__note">24 Elder Futhark runes. Modern symbolic reflections, not guaranteed predictions or historical claims. No AI. Your question stays on this device.</small>
 </div>
}
