// Pure local tarot engine: no network, API keys, or persisted questions.
const major = [
['The Fool','☀','Beginnings, curiosity, freedom','Recklessness, hesitation, overlooking risk'],
['The Magician','∞','Skill, initiative, resourcefulness','Scattered effort, manipulation, unused ability'],
['The High Priestess','☾','Intuition, mystery, inner knowledge','Ignoring intuition, secrecy, confusion'],
['The Empress','❀','Creativity, nurture, abundance','Creative block, overgiving, neglecting yourself'],
['The Emperor','♜','Structure, boundaries, leadership','Rigidity, control, unstable authority'],
['The Hierophant','⚿','Tradition, learning, shared values','Questioning convention, restrictive beliefs'],
['The Lovers','♡','Connection, alignment, meaningful choices','Disharmony, conflicting values, indecision'],
['The Chariot','✦','Direction, determination, discipline','Loss of direction, pressure, competing impulses'],
['Strength','♌','Courage, compassion, patient resolve','Self-doubt, impatience, depleted energy'],
['The Hermit','✧','Solitude, contemplation, guidance','Isolation, avoidance, withdrawing too far'],
['Wheel of Fortune','☸','Cycles, change, opportunity','Resistance to change, setbacks, uncertainty'],
['Justice','⚖','Fairness, accountability, clear judgment','Bias, imbalance, avoiding responsibility'],
['The Hanged Man','◇','Pause, surrender, fresh perspective','Stalling, resistance, unnecessary sacrifice'],
['Death','✿','Transformation, closure, transition','Clinging to the past, resisting endings'],
['Temperance','♒','Balance, moderation, integration','Excess, impatience, competing priorities'],
['The Devil','⛓','Attachment, temptation, confronting patterns','Releasing bonds, reclaiming autonomy'],
['The Tower','ϟ','Disruption, revelation, rebuilding','Avoiding change, fear of disruption'],
['The Star','☆','Hope, renewal, inspiration','Discouragement, disconnection, fading confidence'],
['The Moon','☽','Uncertainty, dreams, subconscious feelings','Emerging clarity, unresolved fear'],
['The Sun','☀','Joy, clarity, vitality','Clouded optimism, delayed enjoyment'],
['Judgement','♬','Reflection, awakening, renewal','Harsh self-judgment, resisting a calling'],
['The World','◎','Completion, integration, accomplishment','Unfinished business, seeking closure']
];
const suits=[
{ name:'Wands',glyph:'⚚',theme:'energy and creative action', meanings:[
['Inspiration, a new creative spark','False starts, low energy'],['Planning, considering possibilities','Fear of change, limited planning'],['Expansion, looking ahead','Delays, narrow horizons'],['Celebration, community, stability','Unsettled foundations, private celebration'],['Competition, differing viewpoints','Avoiding conflict, inner tension'],['Recognition, progress, confidence','Self-doubt, seeking approval'],['Defending your position, perseverance','Overwhelm, defensiveness'],['Momentum, swift communication','Delays, rushed decisions'],['Resilience, protecting boundaries','Exhaustion, guardedness'],['Responsibility, carrying a burden','Delegating, releasing overload'],['Exploration, enthusiasm, discovery','Restlessness, lack of direction'],['Adventure, passion, bold movement','Impulsiveness, inconsistency'],['Confidence, warmth, independence','Insecurity, jealousy, depleted confidence'],['Vision, leadership, enterprise','Impulsive leadership, unrealistic expectations']]},
{ name:'Cups',glyph:'♜',theme:'emotions and relationships',meanings:[
['Emotional openness, compassion','Blocked feelings, emotional depletion'],['Mutual connection, partnership','Misalignment, communication gaps'],['Friendship, celebration, support','Isolation, social excess'],['Contemplation, reevaluation','Renewed interest, restlessness'],['Grief, disappointment, processing loss','Acceptance, recovery'],['Nostalgia, kindness, memories','Living in the past, outgrowing old patterns'],['Imagination, many choices','Clarity, overwhelm, narrowing options'],['Leaving what no longer serves you','Fear of moving on, uncertainty'],['Satisfaction, gratitude, wishes','Superficial satisfaction, unmet expectations'],['Harmony, belonging, emotional fulfillment','Family tension, misaligned ideals'],['Sensitivity, creative messages','Emotional immaturity, creative doubt'],['Romance, imagination, following the heart','Idealization, inconsistent feelings'],['Empathy, intuition, emotional care','Overgiving, emotional dependence'],['Emotional maturity, diplomacy','Emotional volatility, suppression']]},
{ name:'Swords',glyph:'⚔',theme:'thoughts and communication',meanings:[
['Clarity, truth, a breakthrough','Confusion, unclear communication'],['Stalemate, difficult choices','Indecision, information overload'],['Heartache, difficult truth','Healing, releasing pain'],['Rest, recovery, contemplation','Burnout, restlessness'],['Conflict, competing interests','Reconciliation, lingering resentment'],['Transition, moving toward calmer waters','Resistance to transition, unresolved issues'],['Strategy, discretion, independence','Confession, self-deception'],['Feeling constrained, limiting beliefs','Releasing limitations, new perspective'],['Anxiety, worry, mental strain','Seeking support, easing worry'],['Painful ending, accepting closure','Recovery, resistance to an ending'],['Curiosity, vigilance, new ideas','Scattered thoughts, hasty words'],['Determination, direct action','Recklessness, haste'],['Discernment, honesty, boundaries','Harsh judgment, excessive detachment'],['Reason, ethics, intellectual authority','Rigid thinking, misuse of authority']]},
{ name:'Pentacles',glyph:'⛤',theme:'resources and everyday life',meanings:[
['Practical opportunity, new resources','Missed opportunity, shaky planning'],['Adaptability, balancing priorities','Overcommitment, imbalance'],['Teamwork, craftsmanship, learning','Poor coordination, uneven effort'],['Security, conserving resources','Clinging, fear of scarcity'],['Hardship, seeking support','Recovery, accepting help'],['Generosity, fair exchange','Unequal exchange, strings attached'],['Patience, assessing progress','Impatience, unrewarding effort'],['Practice, skill, dedication','Perfectionism, lack of focus'],['Independence, earned comfort','Overwork, depending on appearances'],['Legacy, stability, long-term support','Unstable foundations, conflicting priorities'],['Study, practical ambition','Procrastination, lack of follow-through'],['Reliability, steady progress','Stagnation, stubborn routine'],['Practical care, grounded abundance','Neglecting needs, overextension'],['Stewardship, stability, responsibility','Material fixation, inflexibility']]}
];
const ranks=['Ace','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Page','Knight','Queen','King'];
export const DECK=Object.freeze([
 ...major.map(([name,glyph,upright,reversed],i)=>({id:'major-'+i,name,glyph,upright,reversed,group:'Major Arcana',number:i,theme:'life lessons and transitions'})),
 ...suits.flatMap(s=>s.meanings.map(([upright,reversed],i)=>({id:s.name.toLowerCase()+'-'+i,name:ranks[i]+' of '+s.name,glyph:s.glyph,upright,reversed,group:s.name,number:i+1,theme:s.theme})))
].map(Object.freeze));
const position=(label,prompt)=>Object.freeze({label,prompt});
export const SPREADS=Object.freeze({
 daily:{label:'Daily guidance',positions:[position('Today','Consider how this theme might inform your choices today.')]},
 three:{label:'Past · Present · Future',positions:[position('Past','Reflect on how this theme may have shaped the situation.'),position('Present','Notice where this theme appears in your current circumstances.'),position('Possible direction','Consider this as a possible direction, not a fixed outcome.')]},
 relationship:{label:'Relationship reflection',positions:[position('Your perspective','Consider your own needs and reactions.'),position('Connection','Reflect on your interactions without assuming another person’s thoughts.'),position('Next step','Consider a constructive action or conversation.')]},
 cross:{label:'Celtic Cross',positions:[position('Current situation','Explore the central issue.'),position('Challenge','Consider what complicates the issue.'),position('Foundation','Reflect on underlying influences.'),position('Recent past','Consider influences from the recent past.'),position('Conscious aim','Explore your hopes or intentions.'),position('Near future','Consider a possible development.'),position('Your approach','Notice your current attitude or behavior.'),position('Environment','Reflect on external influences.'),position('Hopes and fears','Explore what you desire or worry about.'),position('Possible outcome','Consider a potential outcome, not a prediction.')]}
});
export function shuffleDeck(random=Math.random){
 const deck=[...DECK];
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 return deck;
}
export function drawReading(spread='three',allowReversed=true,random=Math.random){
 const layout=SPREADS[spread];if(!layout)throw new RangeError('Unknown spread');
 return shuffleDeck(random).slice(0,layout.positions.length).map((card,i)=>({card,position:layout.positions[i],reversed:allowReversed&&random()<0.5}));
}
export function interpret(entry){return entry.position.prompt+' '+(entry.reversed?entry.card.reversed:entry.card.upright)+'.'}
export function synthesize(reading){
 if(!reading.length)return '';
 const groups=new Map();for(const {card} of reading)groups.set(card.group,(groups.get(card.group)||0)+1);
 const top=[...groups].sort((a,b)=>b[1]-a[1])[0];
 const recurring=top[1]>1&&[...groups].filter(([,n])=>n===top[1]).length===1?'A recurring theme is '+reading.find(x=>x.card.group===top[0]).card.theme+'. ':'';
 const reversed=reading.filter(x=>x.reversed).length;
 const orientation=reversed===0?'The upright cards invite direct exploration. ':reversed===reading.length?'The reversed cards invite an inward look at obstacles or changing patterns. ': 'The mixed orientations invite a balance of outward action and inner reflection. ';
 return recurring+orientation+'Consider the connection between '+reading[0].card.name+(reading.length>1?' and '+reading.at(-1).card.name:' and your question')+'. What small, practical step can you take?';
}
