import {useEffect} from 'react'
import {CREATOR_IDS} from './creator-profile-routes.js'
import {LABEL} from './components/AfterHoursPublicProfile.jsx'
import './components/AfterHoursPublicProfile.css'
import './components/CreatorPublicFeatures.css'
export default function CreatorDirectory(){
 useEffect(()=>{document.title='Creators | WildCard DEV'},[])
 return <main className="afterhours-public"><header className="afterhours-public__top"><a href="/">WildCard DEV</a><span>CREATOR DIRECTORY</span></header><div className="afterhours-public__shell"><section className="afterhours-public__feature"><h2>Meet the creators</h2><div className="creator-features__links">{CREATOR_IDS.map(area=><a key={area} href={'/'+area+'/after-hours'}><strong>{LABEL[area].short}</strong><small>{LABEL[area].headline}</small></a>)}</div></section></div></main>
}
