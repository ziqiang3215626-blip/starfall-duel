// Starfall Duel — a lane card battler. Three lanes, two heroes, a hand of bright
// cards: play creatures to hold the lanes, strike across them, and bring the rival
// hero to zero before yours falls. Three duels make a campaign.

export const FIELD = { w: 1280, h: 720 };

// Layout: heroes on the left rail, three lanes in the middle, the player's hand
// along the bottom, the rival's hand face-down at the top right.
export const LAYOUT = {
  rivalHero: { x: 36, y: 28, w: 168, h: 196 },
  playerHero: { x: 36, y: 496, w: 168, h: 196 },
  laneX: [330, 572, 814],          // left edge of each lane slot
  laneW: 214,
  enemySlotY: 64,
  playerSlotY: 316,
  slotH: 168,
  rivalHand: { x: 1064, y: 30 },
  log: { x: 1052, y: 176, w: 212, h: 300 },
  endTurn: { x: 1052, y: 600, w: 196, h: 62 },
  handY: 528,
  cardW: 124,
  cardH: 172,
};

export const PALETTE = {
  table: '#f3e5c3',
  tableEdge: '#e2c892',
  felt: '#7fb069',
  feltDark: '#679653',
  ink: '#3b2f2f',
  parchment: '#fff8e7',
  gold: '#e9b44c',
  goldDark: '#c98f2d',
  player: '#2a9d8f',
  playerDark: '#1f7a6e',
  rival: '#9d4edd',
  rivalDark: '#7b2cbf',
  hp: '#e63946',
  mana: '#4361ee',
  good: '#2a9d8f',
  bad: '#e63946',
};

// Card definitions. kind: 'creature' | 'spell'. Abilities:
//  swift — may attack the round it is played
//  guard — enemy creatures must attack a guard before they can hit your hero
//  blast N — on play, deal N to the opposing creature in its lane (or the hero)
//  draw N — on play, draw N cards
// Spells: bolt (damage any target), mend (heal your hero), insight (draw), surge (+2/+2).
export const CARDS = {
  sprite:  { name: 'Ember Sprite',  kind: 'creature', cost: 1, atk: 2, hp: 1, art: 'sprite',  rarity: 'common',    abilities: ['swift'],        text: 'Swift' },
  slime:   { name: 'Pebble Slime',  kind: 'creature', cost: 1, atk: 1, hp: 3, art: 'slime',   rarity: 'common',    abilities: [],               text: '' },
  owl:     { name: 'Lantern Owl',   kind: 'creature', cost: 2, atk: 2, hp: 3, art: 'owl',     rarity: 'common',    abilities: ['draw1'],        text: 'Draw a card' },
  fox:     { name: 'Brook Fox',     kind: 'creature', cost: 2, atk: 3, hp: 2, art: 'fox',     rarity: 'common',    abilities: [],               text: '' },
  turtle:  { name: 'Shield Turtle', kind: 'creature', cost: 3, atk: 1, hp: 6, art: 'turtle',  rarity: 'rare',      abilities: ['guard'],        text: 'Guard' },
  imp:     { name: 'Cinder Imp',    kind: 'creature', cost: 3, atk: 4, hp: 2, art: 'imp',     rarity: 'rare',      abilities: ['blast1'],       text: 'Blast 1' },
  crab:    { name: 'Mist Crab',     kind: 'creature', cost: 3, atk: 3, hp: 4, art: 'crab',    rarity: 'common',    abilities: [],               text: '' },
  stag:    { name: 'Grove Stag',    kind: 'creature', cost: 4, atk: 4, hp: 5, art: 'stag',    rarity: 'rare',      abilities: [],               text: '' },
  moth:    { name: 'Storm Moth',    kind: 'creature', cost: 4, atk: 5, hp: 3, art: 'moth',    rarity: 'rare',      abilities: ['swift'],        text: 'Swift' },
  knight:  { name: 'Dawn Knight',   kind: 'creature', cost: 5, atk: 5, hp: 6, art: 'knight',  rarity: 'epic',      abilities: [],               text: '' },
  golem:   { name: 'Iron Golem',    kind: 'creature', cost: 5, atk: 4, hp: 8, art: 'golem',   rarity: 'epic',      abilities: ['guard'],        text: 'Guard' },
  wyrm:    { name: 'Star Wyrm',     kind: 'creature', cost: 7, atk: 8, hp: 7, art: 'wyrm',    rarity: 'legendary', abilities: ['blast3'],       text: 'Blast 3' },
  bolt:    { name: 'Starbolt',      kind: 'spell',    cost: 2, art: 'bolt',    rarity: 'common', spell: 'bolt',    amount: 3, text: 'Deal 3 damage' },
  mend:    { name: 'Mend',          kind: 'spell',    cost: 2, art: 'mend',    rarity: 'common', spell: 'mend',    amount: 6, text: 'Heal your hero 6' },
  insight: { name: 'Insight',       kind: 'spell',    cost: 1, art: 'insight', rarity: 'common', spell: 'insight', amount: 2, text: 'Draw 2 cards' },
  surge:   { name: 'Surge',         kind: 'spell',    cost: 3, art: 'surge',   rarity: 'rare',   spell: 'surge',   amount: 2, text: 'Give a creature +2/+2' },
};

export const RARITY_COLORS = {
  common: '#8d99ae',
  rare: '#4361ee',
  epic: '#9d4edd',
  legendary: '#e9b44c',
};

export const PLAYER_DECK = [
  'sprite', 'sprite', 'slime', 'slime', 'owl', 'owl', 'fox', 'fox',
  'turtle', 'imp', 'imp', 'crab', 'crab', 'stag', 'stag', 'moth',
  'knight', 'knight', 'golem', 'wyrm', 'bolt', 'bolt', 'mend', 'insight',
];

export const RIVALS = [
  {
    name: 'Pip the Sprite', title: 'Keeper of the First Lantern', hp: 24, art: 'sprite',
    color: '#f4845f',
    deck: [
      'sprite', 'sprite', 'slime', 'slime', 'fox', 'fox', 'owl', 'crab',
      'imp', 'turtle', 'stag', 'moth', 'bolt', 'mend', 'insight',
      'sprite', 'slime', 'fox', 'crab', 'stag', 'bolt', 'owl', 'imp', 'crab',
    ],
  },
  {
    name: 'Captain Brine', title: 'Scourge of the Misty Shore', hp: 28, art: 'crab',
    color: '#118ab2',
    deck: [
      'slime', 'fox', 'owl', 'crab', 'crab', 'imp', 'turtle', 'stag',
      'moth', 'knight', 'bolt', 'bolt', 'mend', 'surge', 'insight',
      'fox', 'crab', 'imp', 'stag', 'golem', 'moth', 'bolt', 'turtle', 'knight',
    ],
  },
  {
    name: 'The Gilded Wyrm', title: 'Hoardlord of Starfall Keep', hp: 32, art: 'wyrm',
    color: '#c98f2d',
    deck: [
      'imp', 'crab', 'stag', 'moth', 'knight', 'golem', 'bolt', 'bolt',
      'surge', 'mend', 'insight', 'wyrm', 'stag', 'knight', 'imp',
      'moth', 'golem', 'bolt', 'crab', 'stag', 'fox', 'surge', 'owl', 'owl',
    ],
  },
];

export const HERO_HP = 30;
export const OPENING_HAND = 4;
export const MAX_HAND = 8;
export const MAX_MANA = 10;
