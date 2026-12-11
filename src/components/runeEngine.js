// Modern symbolic reflections using the 24 Elder Futhark letters, not historical predictions.
const rows=[
 ['Fehu','ᚠ','Resources, stewardship, earned abundance','M16 44V6 M16 15L36 5 M16 27L36 17'],
 ['Uruz','ᚢ','Strength, vitality, resilience','M12 44V6L36 23V44'],
 ['Thurisaz','ᚦ','Boundaries, discernment, protective caution','M16 5V45 M16 14L36 25L16 36'],
 ['Ansuz','ᚨ','Communication, listening, insight','M16 5V45 M16 7L36 19 M16 20L36 32'],
 ['Raidho','ᚱ','Movement, rhythm, considered direction','M14 45V6L35 17L14 27L36 44'],
 ['Kenaz','ᚲ','Clarity, learning, creative spark','M36 8L14 25L36 42'],
 ['Gebo','ᚷ','Generosity, reciprocity, partnership','M11 8L39 42 M39 8L11 42'],
 ['Wunjo','ᚹ','Joy, harmony, belonging','M15 45V6L36 18L15 30'],
 ['Hagalaz','ᚺ','Disruption, adaptation, renewal','M12 5V45 M38 5V45 M12 12L38 38'],
 ['Nauthiz','ᚾ','Necessity, patience, meeting constraints','M25 5V45 M9 15L41 35'],
 ['Isa','ᛁ','Stillness, focus, deliberate pause','M25 5V45'],
 ['Jera','ᛃ','Cycles, harvest, gradual progress','M24 5L10 19L24 33 M26 17L40 31L26 45'],
 ['Eihwaz','ᛇ','Endurance, transition, inner steadiness','M25 5V45 M25 5L38 13 M25 45L12 37'],
 ['Perthro','ᛈ','Uncertainty, discovery, possibilities','M15 45V5 M15 5L25 15L36 5 M15 45L25 35L36 45'],
 ['Algiz','ᛉ','Protection, awareness, support','M25 45V6 M10 9L25 25L40 9'],
 ['Sowilo','ᛊ','Illumination, purpose, confidence','M37 5L13 19L37 31L13 45'],
 ['Tiwaz','ᛏ','Integrity, courage, fair action','M25 45V6 M9 22L25 6L41 22'],
 ['Berkano','ᛒ','Growth, care, new beginnings','M13 45V5L35 16L13 25L35 35L13 45'],
 ['Ehwaz','ᛖ','Trust, cooperation, progress together','M11 45V6L25 22L39 6V45'],
 ['Mannaz','ᛗ','Self-awareness, community, shared humanity','M11 45V6L39 33V6L11 33 M39 33V45'],
 ['Laguz','ᛚ','Intuition, adaptability, emotional flow','M18 45V6L36 22'],
 ['Ingwaz','ᛜ','Potential, gestation, completion','M25 7L41 25L25 43L9 25Z'],
 ['Dagaz','ᛞ','Breakthrough, perspective, transformation','M10 6V44L40 6V44Z'],
 ['Othala','ᛟ','Roots, belonging, legacy','M25 5L40 21L25 36L10 21Z M25 36L12 46 M25 36L38 46']
]
export const RUNES=Object.freeze(rows.map(([name,glyph,meaning,path])=>Object.freeze({name,glyph,meaning,path,id:name.toLowerCase()})))
const position=(label,prompt)=>Object.freeze({label,prompt})
export const RUNE_SPREADS=Object.freeze({
 daily:{label:'Single rune - Daily guidance',positions:[position('Today','Consider this theme as a focus for today.')]},
 three:{label:'Past - Present - Future',positions:[position('Past','Reflect on earlier influences.'),position('Present','Notice how this theme appears now.'),position('Possible direction','Consider a possible direction, not a fixed outcome.')]},
 five:{label:'Five runes - Guidance',positions:[position('Situation','Explore the current situation.'),position('Challenge','Consider what complicates the situation.'),position('Guidance','Reflect on what could support you.'),position('Action','Consider one constructive action.'),position('Potential outcome','Reflect on a possibility, not a prediction.')]}
})
export function castRunes(spread='three',random=Math.random){
 const layout=RUNE_SPREADS[spread];if(!layout)throw new RangeError('Unknown rune spread')
 const pool=[...RUNES];for(let i=pool.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 return layout.positions.map((position,i)=>({position,rune:pool[i]}))
}
export const interpretRune=({position,rune})=>position.prompt+' '+rune.meaning+'.'
export function synthesizeRunes(reading){if(!reading.length)return '';return 'Reflect on '+reading[0].rune.name+(reading.length>1?' alongside '+reading.at(-1).rune.name:' and your intention')+'. Which theme feels useful, and what small practical step could you take?'}
