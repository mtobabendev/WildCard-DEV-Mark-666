// One canonical profile URL per creator. Old public URLs keep their query parameters.
export const CREATOR_IDS = ['penny','kandy','lucy','erica','ashley','beth','jenna','annie','ling','jenn']
const legacy = {
  '/kandy/showcase': ['kandy','music'],
  '/lucy/showcase': ['lucy','profile'],
  '/erica/showcase': ['erica','profile'],
  '/ashley/memorial': ['ashley','memorial'],
  '/ashley/what-if': ['ashley','time-capsule'],
  '/jenn/art': ['jenn','art'],
}
export function creatorRedirect(path,search='',hash=''){
  const route=legacy[path.replace(/\/+$/,'')]
  if(!route)return null
  const [area,tab]=route
  const params=new URLSearchParams(search)
  if(!params.has('tab'))params.set('tab',tab)
  if(area==='kandy'&&params.get('tab')==='about')params.set('tab','profile')
  const anchor=['#kandy-creative','#kandy-exhibits','#jenn-exhibits'].includes(hash)?'#creator-features':hash
  return '/'+area+'/after-hours?'+params.toString()+anchor
}
export function creatorTabs(area){
  const tabs=['posts','photos','videos']
  if(area==='kandy')tabs.push('music','art','tarot')
  if(area==='jenn')tabs.push('art')
  if(area==='ashley')tabs.push('memorial','time-capsule')
  return [...tabs,'profile']
}
export function creatorPublicTabs(area){
  return area==='kandy'?['music','art','tarot','profile']:area==='ashley'?['memorial','time-capsule']:area==='jenn'?['art']:['profile']
}
export const creatorTabLabel=id=>id==='time-capsule'?'Time Capsule':id==='profile'?'Profile':id[0].toUpperCase()+id.slice(1)
