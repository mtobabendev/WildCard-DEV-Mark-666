const URL='https://party.wildcarddev.com/api/pennycoin';
export async function accountRequest({method='GET',body,query,fetcher=globalThis.fetch}={}){
 const url=URL+(query?'?'+new URLSearchParams(query):'');
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),12000);
 try {
  const response=await fetcher(url,{method,credentials:'include',cache:'no-store',redirect:'error',signal:controller.signal,...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw Object.assign(new Error(data.error||'Account wallet unavailable.'),{status:response.status});
  return data;
 }finally{clearTimeout(timer)}
}
export function validSnapshot(data){
 return !!data&&typeof data.account?.id==='string'&&typeof data.account?.handle==='string'&&Number.isInteger(data.version)&&data.version>=0&&Number.isSafeInteger(data.wallet?.balance)&&data.wallet.balance>=0&&Array.isArray(data.wallet.history);
}
export async function fetchAccountWallet(fetcher){
 const data=await accountRequest({fetcher});
 if(!validSnapshot(data))throw new Error('Invalid account wallet response.');
 return data;
}
export async function playAccount(snapshot,action,requestId=globalThis.crypto.randomUUID(),fetcher){
 const data=await accountRequest({method:'POST',body:{accountId:snapshot.account.id,version:snapshot.version,requestId,action},fetcher});
 if(!validSnapshot(data)||data.account.id!==snapshot.account.id||!data.result||data.version<=snapshot.version)throw new Error('Unexpected account wallet response. Refresh before playing again.');
 return data;
}
export async function exportAccount(snapshot,fetcher){
 const rows=[];
 let after=0;
 while(after<snapshot.version){
  const page=await accountRequest({query:{export:'1',accountId:snapshot.account.id,after:String(after),through:String(snapshot.version)},fetcher});
  if(!Array.isArray(page.rows)||page.rows.length===0)throw new Error('Incomplete account export.');
  for(const row of page.rows){
   if(row.version!==after+1||row.version>snapshot.version)throw new Error('Incomplete account export.');
   rows.push(row);after=row.version;
  }
 }
 return {currency:'PNY',startingBalance:6666,account:snapshot.account.handle,version:snapshot.version,wallet:snapshot.wallet,actions:rows};
}

export async function unlockAccountPost(snapshot,{surface,area,postId,price},requestId=globalThis.crypto.randomUUID(),fetcher){
 const action={game:'unlock-post',surface,area,postId,price};
 const data=await accountRequest({method:'POST',body:{accountId:snapshot.account.id,version:snapshot.version,requestId,action},fetcher});
 const key=surface+'/'+area+'/'+postId;
 if(!validSnapshot(data)||data.account.id!==snapshot.account.id||data.version<snapshot.version||data.wallet.unlocks?.[key]!==true)throw Error('Unlock could not be verified. Reload the post.');
 return data;
}
