// Shared face and marking colors for the CSS cube and canvas polyhedra.
export const DICE_COLORS = Object.freeze({
  white: { label: 'White', faces: [[255, 255, 255], [235, 235, 235], [190, 190, 190]], marking: '#111111', shadow: '#ffffff' },
  obsidian: { label: 'Obsidian', faces: [[52, 52, 52], [22, 22, 22], [5, 5, 5]], marking: '#ffffff', shadow: '#000000' },
  acid: { label: 'Acid green', faces: [[204, 255, 86], [147, 245, 28], [103, 201, 0]], marking: '#111111', shadow: '#d3ff9b' },
  'penny-pink': { label: 'Penny Pink', faces: [[242, 101, 185], [200, 37, 130], [106, 12, 68]], marking: '#ffffff', shadow: '#56082e' },
  'wildcard-purple': { label: 'WildCard Purple', faces: [[160, 107, 255], [102, 46, 198], [42, 13, 97]], marking: '#ffffff', shadow: '#21084a' },
});
export const DEFAULT_DICE_COLOR = 'wildcard-purple';
export function dicePalette(color) {
  return Object.hasOwn(DICE_COLORS, color) ? DICE_COLORS[color] : DICE_COLORS[DEFAULT_DICE_COLOR];
}
export function diceColorStyle(color) {
  const {faces, marking, shadow} = dicePalette(color);
  return {
    '--dice-face-light': 'rgb(' + faces[0].join(',') + ')',
    '--dice-face-mid': 'rgb(' + faces[1].join(',') + ')',
    '--dice-face-dark': 'rgb(' + faces[2].join(',') + ')',
    '--dice-marking': marking,
    '--dice-marking-shadow': shadow,
  };
}
