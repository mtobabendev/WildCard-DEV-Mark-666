// Discover the provider from the same-origin deployment. Never fail over to a cloud model.
export async function discoverPennyProvider(fetcher=globalThis.fetch,signal){
 const r=await fetcher('/api/penny',{method:'GET',cache:'no-store',signal});
 if(!r.ok)throw Error('Penny provider is unavailable.');
 const data=await r.json();
 if(!['local-pi','gemini'].includes(data?.provider))throw Error('Penny provider is unavailable.');
 return data.provider;
}
export function pennyProviderName(provider){
 return provider==='local-pi'?'PennyzLair / local AI':provider==='gemini'?'Gemini':'Unavailable';
}
export function preparePennyMessages(messages,provider){
 if(provider!=='local-pi')return messages;
 const last=messages.at(-1);
 if(last?.role!=='user'||typeof last.content!=='string'||last.content.length>500)throw Error('PennyzLair accepts messages of up to 500 characters.');
 const result=[last];let chars=last.content.length;
 for(let i=messages.length-2;i>=0&&result.length<4;i--){
  const m=messages[i];
  if(m.content.length>500||chars+m.content.length>1200)break;
  result.unshift(m);chars+=m.content.length;
 }
 return result;
}

 // Release the stream reader on every exit, including a failed read or callback.
export async function consumePennyReply(body,onChunk){
 if(!body)throw Error('The reply stream did not open.');
 const reader=body.getReader();
 const decoder=new TextDecoder();
 let complete=false,hasText=false;
 const emit=chunk=>{
  if(!chunk)return;
  if(!hasText&&chunk.trim())hasText=true;
  onChunk(chunk);
 };
 try{
  while(true){
   const {value,done}=await reader.read();
   if(done){complete=true;break;}
   emit(decoder.decode(value,{stream:true}));
  }
  emit(decoder.decode());
  return hasText;
 }finally{
  try{if(!complete)await reader.cancel();}catch{/* Keep the original stream error. */}
  finally{reader.releaseLock();}
 }
}
