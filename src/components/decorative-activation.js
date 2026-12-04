export function createDecorativeActivation(win=globalThis.window) {
 let active=false, listening=false;
 const listeners=new Set();
 const snapshot=()=>active||Boolean(win?.navigator?.userActivation?.hasBeenActive);
 const stop=()=>{
  if(!listening)return;
  listening=false;
  win.removeEventListener('pointerdown',activate);
  win.removeEventListener('keydown',activate);
 };
 function activate(){
  active=true;stop();
  listeners.forEach(listener=>listener());
 }
 return {snapshot,subscribe(listener){
  listeners.add(listener);
  if(win&&!snapshot()&&!listening){
   listening=true;
   win.addEventListener('pointerdown',activate,{passive:true});
   win.addEventListener('keydown',activate);
  }
  return ()=>{listeners.delete(listener);if(!listeners.size)stop();};
 }};
}
export const decorativeActivation=createDecorativeActivation();
