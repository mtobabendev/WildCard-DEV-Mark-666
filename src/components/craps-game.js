export function newCrapsGame() {
  return { point: null, wins: 0, losses: 0, message: 'Come-out roll. Roll 7 or 11 to win.' };
}

export function resolveCrapsRoll(game, total) {
  if (!Number.isInteger(total) || total < 2 || total > 12) return game;
  if (game.point === null) {
    if (total === 7 || total === 11) return { ...game, wins: game.wins + 1, message: total + ' on the come-out. You win!' };
    if (total === 2 || total === 3 || total === 12) return { ...game, losses: game.losses + 1, message: total + ' — craps. Round lost.' };
    return { ...game, point: total, message: 'Point is ' + total + '. Roll it again before a 7.' };
  }
  if (total === game.point) return { ...game, point: null, wins: game.wins + 1, message: 'Made the point! You win.' };
  if (total === 7) return { ...game, point: null, losses: game.losses + 1, message: 'Seven-out. Round lost.' };
  return { ...game, message: 'Rolled ' + total + '. Point remains ' + game.point + '.' };
}
