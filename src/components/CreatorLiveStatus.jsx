import {useEffect,useState} from 'react'
import './CreatorLiveStatus.css'
const AREAS=['penny','kandy','ashley','lucy','erica','beth','jenna','annie','ling','jenn']
const PARTY='https://party.wildcarddev.com'
export const liveHref=area=>PARTY+'/?app=live&area='+encodeURIComponent(area)
export function useLiveRooms(enabled=true){
 const [rooms,setRooms]=useState([])
 useEffect(()=>{
  if(!enabled){setRooms([]);return}
  let active=true,timer,controller
  async function refresh(){
   if(!active||document.hidden)return
   const request=new AbortController()
   controller=request
   try{
    const response=await fetch(PARTY+'/api/afterhours/live',{credentials:'omit',cache:'no-store',signal:request.signal})
    if(!response.ok)throw Error('Live status unavailable')
    const data=await response.json()
    if(active&&controller===request&&!request.signal.aborted)setRooms(Array.isArray(data.rooms)?data.rooms.filter(room=>AREAS.includes(room.area)&&room.live===true):[])
   }catch{if(active&&!controller.signal.aborted)setRooms([])}
   finally{if(active&&controller===request){controller=null;if(!document.hidden)timer=setTimeout(refresh,15000)}}
  }
  const visibility=()=>{clearTimeout(timer);controller?.abort();controller=null;setRooms([]);if(!document.hidden)refresh()}
  document.addEventListener('visibilitychange',visibility)
  refresh()
  return()=>{active=false;clearTimeout(timer);controller?.abort();document.removeEventListener('visibilitychange',visibility)}
 },[enabled])
 return rooms
}
export function CreatorLiveLink({area}){
 const rooms=useLiveRooms(AREAS.includes(area))
 if(!rooms.some(room=>room.area===area))return null
 return <a href={liveHref(area)} className="creator-live-link"><span aria-hidden="true"/>Watch Live</a>
}
