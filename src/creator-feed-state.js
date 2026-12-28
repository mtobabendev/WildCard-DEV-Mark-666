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
 try{
  const raw=storage.getItem('wildcard:creator-saved:'+area)
  if(raw==null&&area==='penny'){
   // Preserve the previous desktop post favorites without moving media favorites.
   const legacy=JSON.parse(storage.getItem('wildcard:afterhours:desktop-saves:v1')||'[]')
   const migration={'post:nurse-post':'builtin:nurse','post:velvet-post':'builtin:velvet','post:cover-post':'builtin:cover','post:seat-post':'builtin:throne','post:vault-post':'builtin:vault','post:letter-post':'builtin:letter'}
   return Array.isArray(legacy)?legacy.filter(id=>Object.hasOwn(migration,id)).map(id=>migration[id]):[]
  }
  const value=JSON.parse(raw||'[]')
  return Array.isArray(value)?value.filter(id=>typeof id==='string').slice(0,500):[]
 }catch{return []}
}
// Owner overrides determine whether the existing built-in post has attached media.
export function matchesBuiltinCreatorPost(data,id,defaults,kind,filter,saved,query){
 const override=data.content?.postOverrides?.[id]??{}
 if(override.hidden===true)return false
 const mediaKind=override.mediaMode==='none'?null:override.mediaMode==='replace'?postMediaKind(data,override.mediaId):kind
 return matchesCreatorPost({id:'builtin:'+id,title:override.title??defaults.title,body:override.body??defaults.copy},mediaKind,filter,saved,query)
}
export function writeSavedCreatorPosts(storage,area,ids){
 try{storage.setItem('wildcard:creator-saved:'+area,JSON.stringify(ids.slice(0,500)));return true}catch{return false}
}
