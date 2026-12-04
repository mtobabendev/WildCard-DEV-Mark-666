import { useCallback, useState } from 'react'
import ViewportVideo from './ViewportVideo.jsx'
import { pennyPrivateMedia } from './privateMediaUrl.js'
import './NursePennyEasterEgg.css'

const PHOTO = '/static/NursePennyPortrait.jpg'
const PRIMARY = pennyPrivateMedia('NursePenny.mp4')
const ALTERNATE = '/static/SpermBankPennyLoop.webm'

export default function NursePennyEasterEgg({ className = '' }) {
  const [alternate, setAlternate] = useState(false)
  const [failed, setFailed] = useState(false)
  const onFailure = useCallback(() => setFailed(true), [])
  const source = alternate ? ALTERNATE : PRIMARY

  return <button
    type="button"
    className={'nurse-penny-easter-egg ' + className}
    aria-label={alternate ? 'Return to Nurse Morningstar video' : 'Switch to Nurse Morningstar alternate video'}
    aria-pressed={alternate}
    title="Tap to switch videos"
    onClick={() => { setFailed(false); setAlternate(previous => !previous) }}
  >
    {failed ? <img
      className="nurse-penny-easter-egg__photo"
      src={PHOTO}
      width="1496"
      height="1023"
      alt=""
      loading="lazy"
      decoding="async"
    /> : <ViewportVideo
      key={source}
      className="nurse-penny-easter-egg__video"
      src={source}
      poster={PHOTO}
      budgeted respectReducedMotion
      loop
      disablePictureInPicture
      controlsList="nodownload nofullscreen noremoteplayback"
      onPlaybackFailure={onFailure}
      aria-hidden="true"
    />}
  </button>
}
