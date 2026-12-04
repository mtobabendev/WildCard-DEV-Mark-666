import PerformanceStillSource from './PerformanceStillSource.jsx';
﻿import { useEffect, useState } from 'react';

const STORAGE_KEY = 'wildcard.commander.life.v1';
const newGame = () => ({ players: 4, life: [40, 40, 40, 40] });

function loadGame() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if ([2, 3, 4].includes(saved?.players) && Array.isArray(saved.life)
        && saved.life.length === 4 && saved.life.every(Number.isSafeInteger)) return saved;
  } catch { /* Storage may be unavailable; the tracker still works. */ }
  return newGame();
}

export default function CommanderLife() {
  const [game, setGame] = useState(loadGame);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(game)); } catch {}
  }, [game]);

  function adjust(index, amount) {
    setGame(previous => ({
      ...previous,
      life: previous.life.map((life, i) => i === index && Number.isSafeInteger(life + amount) ? life + amount : life),
    }));
  }

  function reset() {
    if (window.confirm('Reset all Commander life totals to 40?')) {
      setGame(previous => ({ ...newGame(), players: previous.players }));
    }
  }

  return (
    <details className="commander-life">
      <summary>Commander life counters</summary>
      <div className="commander-life__settings">
        <label>Players
          <select value={game.players} onChange={event => {
            const players = Number(event.target.value);
            setGame(previous => ({ ...previous, players }));
          }}>
            {[2, 3, 4].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <button type="button" onClick={reset}>New game (40 life)</button>
      </div>
      <div className="commander-life__grid">
        {game.life.slice(0, game.players).map((life, index) => (
          <section className="commander-life__player" key={index} aria-label={'Player ' + (index + 1)}>
            <span className="commander-life__name">Player {index + 1}</span>
            <div className="commander-life__scoreline">
              <picture aria-hidden="true">
                <PerformanceStillSource srcSet="/static/dice/PennySkullCrossbones.webp" />
                <img className="commander-life__icon" src="/static/dice/PennySkullCrossbones.gif" alt="" width="64" height="64" loading="lazy" decoding="async" />
              </picture>
              <output aria-label={'Player ' + (index + 1) + ' life'} aria-live="polite" className="commander-life__total">{life}</output>
            </div>
            {life <= 0 && <span className="commander-life__zero">0 or less</span>}
            <div className="commander-life__buttons">
              {[-5, -1, 1, 5].map(amount => (
                <button type="button" key={amount} onClick={() => adjust(index, amount)}
                  aria-label={'Player ' + (index + 1) + (amount < 0 ? ' lose ' : ' gain ') + Math.abs(amount) + ' life'}>
                  {amount > 0 ? '+' : ''}{amount}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </details>
  );
}
