import test from 'node:test';
import assert from 'node:assert/strict';
import { newCrapsGame, resolveCrapsRoll } from '../src/components/craps-game.js';

test('come-out rules cover all eleven possible totals', () => {
  for (let total = 2; total <= 12; total++) {
    const result = resolveCrapsRoll(newCrapsGame(), total);
    assert.equal(result.wins, Number([7, 11].includes(total)));
    assert.equal(result.losses, Number([2, 3, 12].includes(total)));
    assert.equal(result.point, [4, 5, 6, 8, 9, 10].includes(total) ? total : null);
  }
});
test('all point states resolve only on the point or seven', () => {
  for (const point of [4, 5, 6, 8, 9, 10]) {
    for (let total = 2; total <= 12; total++) {
      const initial = { ...newCrapsGame(), point, wins: 2, losses: 3 };
      const result = resolveCrapsRoll(initial, total);
      assert.equal(result.wins, 2 + Number(total === point));
      assert.equal(result.losses, 3 + Number(total === 7));
      assert.equal(result.point, total === point || total === 7 ? null : point);
      assert.equal(initial.point, point);
    }
  }
});
test('invalid totals do not alter the state, reset starts clean', () => {
  const game = resolveCrapsRoll(newCrapsGame(), 6);
  for (const total of [1, 13, NaN, 2.5]) assert.equal(resolveCrapsRoll(game, total), game);
  assert.deepEqual(newCrapsGame(), { point: null, wins: 0, losses: 0, message: 'Come-out roll. Roll 7 or 11 to win.' });
});
