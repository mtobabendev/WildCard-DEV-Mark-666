import {useRef} from 'react';

// A deliberate touch swipe over the dice rolls once; vertical scrolling stays native.
export function useDiceSwipe(roll,locked=false){
 const start=useRef(null);
 function onPointerDown(e){
  if(locked||e.pointerType==='mouse'||!e.isPrimary)return;
  start.current={id:e.pointerId,x:e.clientX,y:e.clientY};
 }
 function onPointerUp(e){
  const p=start.current;
  if(!p||p.id!==e.pointerId)return;
  start.current=null;
  if(!locked&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>45)roll();
 }
 function onPointerCancel(e){
  if(start.current?.id===e.pointerId)start.current=null;
 }
 return {onPointerDown,onPointerUp,onPointerCancel};
}
