import {lazy,Suspense,useState} from 'react';
import ViewportVideo from './ViewportVideo.jsx';
import DiceTray from './DiceTray.jsx';
import PennyVideoSlots from './PennyVideoSlots.jsx';
import PennyCraps from './PennyCraps.jsx';
import {useAccountWallet,PennyWalletPanel} from './PennyAccountWallet.jsx';
import './DiceCasino.css';

const TarotChamber=lazy(()=>import('./TarotChamber.jsx'));
const TAROT_MEDIA='/static/dice/casino-icons/penny-tarot-';
const GAMES=[
 {id:'dice',label:'Dice Tray',image:'dice-tray.webp',width:480,height:360},
 {id:'slots',label:'Penny Video Slots',image:'penny-slots.webp',width:480,height:480},
 {id:'craps',label:"Kandy's Craps Table",image:'kandy-craps.webp',width:480,height:480},
 {id:'tarot',label:"Penny's Tarot Table",image:'penny-tarot-idle.webp',width:320,height:480},
];

// One casino shell, one selected game, one account context on either entry point.
export default function DiceCasino({compact=false,initialMode='dice',onRoll}){
 const [mode,setMode]=useState(initialMode);
 const account=useAccountWallet();
 const walletKey=account.selected?(account.snapshot?.account.id??'account-loading'):'local';
 const wallet=account.selected?account:null;
 return <div className="dice-casino">
  <nav className="dice-lab__modes" aria-label="Penny Casino games">
   {GAMES.map(game=><button key={game.id} type="button" className={'dice-casino__selector'+(game.id==='tarot'?' dice-casino__selector--tarot':'')} aria-pressed={mode===game.id} onClick={()=>setMode(game.id)}>
    <span className="dice-casino__art">{game.id==='tarot'?<ViewportVideo className="dice-casino__tarot-tile" src={TAROT_MEDIA+'idle.mp4'} fallbackSrc={TAROT_MEDIA+'idle.webm'} poster={TAROT_MEDIA+'idle.webp'} width={240} height={360} loop budgeted respectReducedMotion active={mode!=='tarot'} aria-hidden="true" tabIndex={-1}/>:<img src={'/static/dice/casino-icons/'+game.image} alt="" width={game.width} height={game.height} decoding="async" loading="lazy" />}</span>
    <span className="dice-casino__label">{game.label}</span>
    {mode===game.id&&<span className="dice-casino__selected" aria-hidden="true">◆ SELECTED</span>}
   </button>)}
  </nav>
  {(mode==='slots'||mode==='craps')&&!compact&&<PennyWalletPanel account={account} compact />}
  {mode==='slots'?<PennyVideoSlots compact={compact} key={walletKey} account={wallet} />:mode==='craps'?<PennyCraps key={walletKey} account={wallet} />:mode==='tarot'?<Suspense fallback={<p role="status">Opening Penny's Tarot Table...</p>}><TarotChamber host="penny" casino budgetedBacks /></Suspense>:<DiceTray compact={compact} onRoll={onRoll} onOpenCraps={()=>setMode('craps')} />}
 </div>;
}
