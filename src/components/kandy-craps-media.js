// React only to realized gains or losses, not held bets or returned stakes.
export function kandyReaction(result) {
  const net = result.bets.reduce((sum, bet) =>
    sum + (bet.outcome === 'win' || bet.outcome === 'loss' ? bet.payout - bet.stake : 0), 0);
  return net > 0 ? 'win' : net < 0 ? 'lose' : 'idle';
}
