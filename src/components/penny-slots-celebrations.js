// Decoration only: the settled result remains the sole authority for payout.
export function winCelebration(result) {
 const net=result.payout-result.wager;
 if(net>=300)return '/static/Penny-Win-Birthday.mp4';
 if(net>=200)return '/static/Penny-Win-Briefcase.mp4';
 if(net>=100)return '/static/Penny-Win-Moneybags.mp4';
 return null;
}
