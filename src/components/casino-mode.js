export function casinoMode(search) {
 const mode=new URLSearchParams(search).get('mode');
 return mode==='slots'||mode==='craps'||mode==='tarot'?mode:'dice';
}
