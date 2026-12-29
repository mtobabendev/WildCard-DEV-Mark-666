import './CreatorVipLink.css'
const AREAS=['penny','kandy','ashley','lucy','erica','beth','jenna','annie','ling','jenn']
export const vipHref=area=>'https://party.wildcarddev.com/?app=messenger&view=vip&area='+encodeURIComponent(area)
export default function CreatorVipLink({area,name}){
 if(!AREAS.includes(area))return null
 return <a className="creator-vip-link" href={vipHref(area)} aria-label={'Open '+(name||area)+' VIP channel'}><span aria-hidden="true">♠</span> {name?name+' VIP':'My VIP channel'}</a>
}
