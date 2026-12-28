// Filter only the already-authorized inventory; never fetch private media for guests.
export const CREATOR_FEED_FILTERS=['all','photos','videos','saved']
export const postMediaKind=(data,id)=>{
 const media=data.media.find(item=>item.id===id)
 return media?.type?.startsWith('image/')?'photos':media?.type?.startsWith('video/')?'videos':null
}
export function matchesCreatorPost(post,kind,filter,saved,query=''){
 const search=query.trim().toLowerCase()
 if(search&&![post.title,post.body].some(value=>typeof value==='string'&&value.toLowerCase().includes(search)))return false
 if(filter==='saved')return saved.includes(post.id)
 if(filter==='photos'||filter==='videos')return kind===filter
 return true
}
export const filterCreatorPosts=(data,filter,saved,query)=>data.content.posts.filter(post=>matchesCreatorPost(post,postMediaKind(data,post.mediaId),filter,saved,query))
export function readSavedCreatorPosts(storage,area){
 try{const value=JSON.parse(storage.getItem('wildcard:creator-saved:'+area)||'[]');return Array.isArray(value)?value.filter(id=>typeof id==='string').slice(0,500):[]}
 catch{return []}
}
export function writeSavedCreatorPosts(storage,area,ids){
 try{storage.setItem('wildcard:creator-saved:'+area,JSON.stringify(ids.slice(0,500)));return true}catch{return false}
}
