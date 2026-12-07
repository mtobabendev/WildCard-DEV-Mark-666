import {useState} from 'react';
import DiceTray from './DiceTray.jsx';
import PennyVideoSlots from './PennyVideoSlots.jsx';
import PennyCraps from './PennyCraps.jsx';
import {useAccountWallet,PennyWalletPanel} from './PennyAccountWallet.jsx';

// One casino shell, one selected game, one account context on either entry point.
export default function DiceCasino({compact=false,initialMode='dice',onRoll}){
 const [mode,setMode]=useState(initialMode);
 const account=useAccountWallet();
 const walletKey=account.selected?(account.snapshot?.account.id??'account-loading'):'local';
 const wallet=account.selected?account:null;
 return <div className="dice-casino">
  <nav className="dice-lab__modes" aria-label="Penny Casino games">
   <button type="button" aria-pressed={mode==='dice'} onClick={()=>setMode('dice')}>Dice Tray</button>
   <button type="button" aria-pressed={mode==='slots'} onClick={()=>setMode('slots')}>Penny Video Slots</button>
   <button type="button" aria-pressed={mode==='craps'} onClick={()=>setMode('craps')}>Kandy's Craps Table</button>
  </nav>
  {mode!=='dice'&&!compact&&<PennyWalletPanel account={account} compact />}
  {mode==='slots'?<PennyVideoSlots compact={compact} key={walletKey} account={wallet} />:mode==='craps'?<PennyCraps key={walletKey} account={wallet} />:<DiceTray compact={compact} onRoll={onRoll} onOpenCraps={()=>setMode('craps')} />}
 </div>;
}
