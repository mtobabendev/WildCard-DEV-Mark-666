import {useCallback,useState} from 'react';
import ViewportVideo from './ViewportVideo.jsx';
import {usePerformance} from './use-performance.js';
import './KandyButtonMedia.css';

// Decorative skin only: the surrounding native button owns the action and disabled state.
export default function KandyButtonMedia({kind,label,busyLabel,active=true}){
 const profile=usePerformance();
 const [failed,setFailed]=useState(false),[posterFailed,setPosterFailed]=useState(false);
 const fail=useCallback(()=>setFailed(true),[]);
 const path='/static/dice/kandy-buttons/kandy-'+kind+'-button';
 return <span className="kandy-button__skin">
  <img className="kandy-button__poster" src={path+'.webp'} alt="" width="960" height="320" onError={()=>setPosterFailed(true)} />
  {active&&!failed&&profile.name!=='lightweight'&&<ViewportVideo className="kandy-button__video" src={path+'.mp4'} poster={path+'.webp'} loop budgeted respectReducedMotion disablePictureInPicture onPlaybackFailure={fail} aria-hidden="true" />}
  <span className="kandy-button__label" data-visible={Boolean(busyLabel||posterFailed)}>{busyLabel||label}</span>
 </span>;
}
