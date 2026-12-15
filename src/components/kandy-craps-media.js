import {resolveCraps} from './penny-craps-engine.js';

// With no active wagers, react to the table's Pass Line outcome.
// Wagered rolls retain net-settlement reactions, excluding held and refunded stakes.
export function kandyReaction(result,priorPoint=null) {
  if(result.bets.length===0&&Number.isInteger(result.total)){
    const {outcome}=resolveCraps('pass',priorPoint,result.total);
    return outcome==='win'?'win':outcome==='loss'?'lose':'idle';
  }
  const net = result.bets.reduce((sum, bet) =>
    sum + (bet.outcome === 'win' || bet.outcome === 'loss' ? bet.payout - bet.stake : 0), 0);
  return net > 0 ? 'win' : net < 0 ? 'lose' : 'idle';
}
