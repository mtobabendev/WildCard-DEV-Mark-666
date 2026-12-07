import { useEffect, useRef, useState } from 'react';
import './DiceTray.css';
import PolyDie from './PolyDie.jsx';
import CommanderLife from './CommanderLife.jsx';
import { newCrapsGame, resolveCrapsRoll } from './craps-game.js';
import ViewportVideo from './ViewportVideo.jsx';
import { usePerformance } from './use-performance.js';
import { DICE_COLORS, DEFAULT_DICE_COLOR, diceColorStyle } from './dice-colors.js';

const PATTERNS = {
  1: [4], 2: [0, 8], 3: [0, 4, 8],
  4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};
const FACES = [
  ['front', 1], ['back', 6], ['right', 3],
  ['left', 4], ['top', 2], ['bottom', 5],
];
export const ORIENT = {
  1: [0, 0], 2: [90, 0], 3: [0, -90],
  4: [0, 90], 5: [-90, 0], 6: [0, 180],
};
const TYPES = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'];

function randomDie(sides) {
  const limit = Math.floor(4294967296 / sides) * sides;
  if (globalThis.crypto?.getRandomValues) {
    const random = new Uint32Array(1);
    do { globalThis.crypto.getRandomValues(random); } while (random[0] >= limit);
    return (random[0] % sides) + 1;
  }
  return Math.floor(Math.random() * sides) + 1;
}

function initialDice(count) {
  return Array.from({ length: count }, (_, id) => ({
    id, value: 1, rx: 0, ry: 0, rollKey: 0,
  }));
}

export function Die({ die, dieType, rolling, hasRolled, color }) {
  const result = hasRolled && !rolling ? die.value : null;
  return (
    <div
      className={'dice-lab__die' + (dieType === 'd100' ? ' dice-lab__die--percentile' : '')}
      role="group"
      aria-label={'Die ' + (die.id + 1) + ', ' + dieType + ': '
        + (rolling ? 'rolling' : result ?? 'ready')}
    >
      <div className="dice-lab__frostfire-shell">
        {color === 'obsidian' && <span className="dice-lab__shadow-smoke" aria-hidden="true" />}
        {color === 'acid' && rolling && (
          <span key={die.rollKey} className="dice-lab__acid-splash" aria-hidden="true">
            <i /><i /><i />
          </span>
        )}
        {rolling && color === 'penny-pink' && <span key={'glitter-'+die.rollKey} className="dice-lab__pink-glitter" aria-hidden="true" />}
        {rolling && color === 'wildcard-purple' && <span key={'smoke-'+die.rollKey} className="dice-lab__blue-smoke" aria-hidden="true" />}
        {dieType === 'd6' ? (
        <div className="dice-lab__cube-scene" aria-hidden="true">
          <div className="dice-lab__cube" style={{
            transform: 'rotateX(' + die.rx + 'deg) rotateY(' + die.ry + 'deg)',
          }}>
            {FACES.map(([face, number]) => (
              <div className={'dice-lab__face dice-lab__face--' + face} key={face}>
                {Array.from({ length: 9 }, (_, n) => (
                  <span key={n} className={
                    PATTERNS[number].includes(n)
                      ? 'dice-lab__pip' : 'dice-lab__pip dice-lab__pip--blank'
                  } />
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : dieType === 'd100' ? (
        <div className="dice-lab__percentile">
          <div className="dice-lab__percentile-face">
            <PolyDie color={color} sides={10} value={Math.floor((die.value % 100) / 10)}
              rollKey={die.rollKey} tens />
            <span aria-hidden="true">TENS</span>
          </div>
          <div className="dice-lab__percentile-face">
            <PolyDie color={color} sides={10} value={die.value % 10} rollKey={die.rollKey} />
            <span aria-hidden="true">ONES</span>
          </div>
        </div>
      ) : (
        <PolyDie color={color} sides={Number(dieType.slice(1))}
          value={dieType === 'd10' ? die.value % 10 : die.value}
          rollKey={die.rollKey} />
      )}
      </div>
      <span className="dice-lab__die-label">
        {rolling ? 'Rolling…' : result ?? 'Ready'}
      </span>
    </div>
  );
}

export default function DiceTray({ compact = false, onRoll }) {
  const performance = usePerformance();
  const [dice, setDice] = useState(() => initialDice(2));
  const [count, setCount] = useState(2);
  const [dieType, setDieType] = useState('d6');
  const [color, setColor] = useState(DEFAULT_DICE_COLOR);
  const [rolling, setRolling] = useState(false);
  const [last, setLast] = useState(null);
  const [crapsMode, setCrapsMode] = useState(false);
  const [craps, setCraps] = useState(newCrapsGame);
  const regularDice = useRef(null);
  const turns = useRef(0);
  const busy = useRef(false);
  const timer = useRef(null);
  const touch = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const toggleCraps = () => {
    if (busy.current) return;
    if (crapsMode) {
      const saved = regularDice.current;
      if (saved) {
        setCount(saved.count);
        setDieType(saved.dieType);
        setDice(saved.dice);
        setLast(saved.last);
      }
    } else {
      regularDice.current = { count, dieType, dice, last };
      setCount(2);
      setDieType('d6');
      setDice(initialDice(2));
      setLast(null);
    }
    setCrapsMode(!crapsMode);
  };

  const changeCount = (next) => {
    if (busy.current || crapsMode || next < 1 || next > 5) return;
    setCount(next);
    setDice(initialDice(next));
    setLast(null);
  };

  const changeType = (next) => {
    if (busy.current || crapsMode || dieType === next || !TYPES.includes(next)) return;
    setDieType(next);
    setDice(initialDice(count));
    setLast(null);
  };

  const roll = () => {
    if (busy.current) return;
    busy.current = true;
    const sides = Number(dieType.slice(1));
    const numbers = Array.from({ length: count }, () => randomDie(sides));
    const total = numbers.reduce((a, b) => a + b, 0);
    const spin = ++turns.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setRolling(true);
    setLast(null);
    setDice(prev => prev.map((die, index) => {
      const [x, y] = ORIENT[dieType === 'd6' ? numbers[index] : 1];
      return {
        ...die,
        value: numbers[index],
        rollKey: spin,
        rx: (spin * 1080) + (index * 360) + x,
        ry: (spin * 720) + (index * 360) + y,
      };
    }));
    if (navigator.vibrate && !reduced) navigator.vibrate(18);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setRolling(false);
      setLast({ values: numbers, total });
      if (crapsMode) setCraps(previous => resolveCrapsRoll(previous, total));
      else onRoll?.({ values: numbers, total, dieType });
      busy.current = false;
    }, reduced ? 0 : 1150);
  };

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse') return;
    touch.current = [event.clientX, event.clientY];
  };
  const onPointerUp = (event) => {
    if (!touch.current || event.pointerType === 'mouse') return;
    const distance = Math.hypot(event.clientX - touch.current[0], event.clientY - touch.current[1]);
    touch.current = null;
    if (distance > 45) roll();
  };

  return (
    <section className={`dice-lab__panel${compact ? ' dice-lab__panel--compact' : ''}`} style={diceColorStyle(color)} aria-label="Three-dimensional dice tray">
              <div className="dice-lab__panel-top">
                <span>THE ROLLING TABLE</span>
                <span>THE WHOLE DICE SET · PLAY OFFLINE</span>
              </div>
    
              <div className="dice-lab__gamebar">
                <button type="button" aria-pressed={crapsMode} disabled={rolling} onClick={toggleCraps}>
                  {crapsMode ? 'Back to dice roller' : "Play Kandy\'s Craps"}
                </button>
              </div>
              {crapsMode && (
                <section className="dice-lab__craps" aria-label="Craps game">
                  <div className="dice-lab__craps-score">
                    <strong>{craps.point === null ? 'Come-out roll' : 'Point: ' + craps.point}</strong>
                    <span>Wins: {craps.wins} / Losses: {craps.losses}</span>
                  </div>
                  <p aria-live="polite" aria-atomic="true">{rolling ? 'Rolling...' : craps.message}</p>
                  <details><summary>How to play</summary><p>Roll two six-sided dice. On the come-out, 7 or 11 wins; 2, 3 or 12 loses. Otherwise the total becomes your point. Roll the point again before a 7 to win. A new round starts on your next roll after a win or loss. Play only - no money, bets or prizes.</p></details>
                  <button type="button" disabled={rolling} onClick={() => { setCraps(newCrapsGame()); setDice(initialDice(2)); setLast(null); }}>Reset game</button>
                </section>
              )}
              <div className="dice-lab__typebar" role="group" aria-label="Select dice type" hidden={crapsMode}>
                {TYPES.map(type => (
                  <button key={type} type="button" aria-pressed={dieType === type}
                    disabled={rolling || crapsMode} onClick={() => changeType(type)}>
                    {type === 'd100' ? 'd%' : type.toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="dice-lab__tray" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
                <div className="dice-lab__tray-glow" aria-hidden="true" />
                <div className="dice-lab__pliskin dice-lab__tiefling" aria-hidden="true">
                  {performance.name !== 'lightweight' && <ViewportVideo
                    className="dice-lab__pliskin-video"
                    src="/static/dice/PennyTieflingDice.mp4"
                    poster="/static/dice/PennyTieflingDice.webp"
                    active={!rolling} loop budgeted respectReducedMotion
                  />}
                </div>
                <div className="dice-lab__pliskin" aria-hidden="true">
                  {performance.name !== 'lightweight' && <ViewportVideo
                    className="dice-lab__pliskin-video"
                    src="/static/dice/PennyPliskinDice.mp4"
                    poster="/static/dice/PennyPliskinDice.webp"
                    active={!rolling} loop budgeted respectReducedMotion
                  />}
                </div>
                <div className="dice-lab__dice" data-count={count}>
                  {dice.map(die => (
                    <Die key={dieType + '-' + die.id} die={die} dieType={dieType} color={color} rolling={rolling} hasRolled={last !== null} />
                  ))}
                </div>
                <span className="dice-lab__swipe-note">Swipe the tray or press Roll</span>
              </div>
    
              <div className="dice-lab__result" aria-live="polite" aria-atomic="true">
                <div>
                  <small>LAST ROLL · {dieType.toUpperCase()}</small>
                  <strong>{rolling ? 'Rolling…' : last ? last.values.join(' + ') : 'Ready when you are'}</strong>
                </div>
                <div className="dice-lab__total">
                  <small>TOTAL</small>
                  <strong>{rolling ? '· · ·' : last ? last.total : '–'}</strong>
                </div>
              </div>
    
              <div className="dice-lab__controls">
                <div className="dice-lab__quantity" hidden={crapsMode}>
                  <span>{dieType === 'd100' ? 'PERCENTILE PAIRS' : 'NUMBER OF DICE'}</span>
                  <div className="dice-lab__stepper">
                    <button type="button" disabled={rolling || crapsMode || count === 1} onClick={() => changeCount(count - 1)} aria-label="Remove one die">−</button>
                    <output aria-label="Dice count">{count}</output>
                    <button type="button" disabled={rolling || crapsMode || count === 5} onClick={() => changeCount(count + 1)} aria-label="Add one die">+</button>
                  </div>
                </div>
                <label className="dice-lab__color">
                  <span>DICE COLOR</span>
                  <select value={color} disabled={rolling} onChange={event => setColor(event.target.value)}>
                    {Object.entries(DICE_COLORS).map(([id, palette]) => (
                      <option key={id} value={id}>{palette.label}</option>
                    ))}
                  </select>
                </label>
                <button className="dice-lab__roll" type="button" onClick={roll} disabled={rolling}>
                  <span aria-hidden="true">⚄</span> {rolling ? 'ROLLING…' : 'ROLL DICE'}
                </button>
              </div>
              <CommanderLife />
            </section>
  );
}
