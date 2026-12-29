const AREAS=new Set(['penny','kandy','ashley','lucy','erica','beth','jenna','annie','ling','jenn'])
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const isLockedMedia=item=>Boolean(item?.pnyPrice>0&&item.unlocked!==true)
export function paidMediaLink(area,item){
 if(!AREAS.has(area)||!UUID.test(item?.id??'')||!isLockedMedia(item))return null
 return 'https://party.wildcarddev.com/afterhours-members.html?area='+encodeURIComponent(area)+'&item='+encodeURIComponent(item.id)
}
