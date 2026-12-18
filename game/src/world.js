// Pure rules for Starfall Duel: decks, hands, lanes, combat, and the AI that
// plays both the rivals and the screenshot autopilot. No rendering here; every
// action appends events the renderer animates (play, attack, damage, death...).

import { CARDS, PLAYER_DECK, RIVALS, HERO_HP, OPENING_HAND, MAX_HAND, MAX_MANA } from './config.js';

let nextId = 1;

function shuffled(deck, rng) {
  const d = deck.slice();
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

function makeSide(name, hp, deckIds, rng) {
  return {
    name, hp, maxHp: hp,
    deck: shuffled(deckIds, rng),
    hand: [],           // card ids
    lanes: [null, null, null], // creature instances
    mana: 0, maxMana: 0,
    fatigue: 0,
  };
}

export function newCampaign(rng) {
  return {
    rng,
    duelIndex: 0,
    phase: 'title',     // title | play | rival | duelwon | victory | defeat
    round: 0,
    player: null,
    rival: null,
    log: [],
    events: [],
    stats: { played: 0, slain: 0, lost: 0, damage: 0, rounds: 0 },
    message: '',
  };
}

export function startDuel(state, duelIndex) {
  const rivalDef = RIVALS[duelIndex];
  state.duelIndex = duelIndex;
  state.player = makeSide('You', HERO_HP, PLAYER_DECK, state.rng);
  state.rival = makeSide(rivalDef.name, rivalDef.hp, rivalDef.deck, state.rng);
  state.round = 0;
  state.events = [];
  state.log = [`Duel ${duelIndex + 1}: ${rivalDef.name}`];
  for (let i = 0; i < OPENING_HAND; i++) { drawCard(state, state.player, true); drawCard(state, state.rival, true); }
  beginRound(state, state.player);
  state.phase = 'play';
  state.message = `Duel ${duelIndex + 1} — ${rivalDef.name}`;
}

function drawCard(state, side, silent) {
  if (side.deck.length === 0) {
    side.fatigue += 1;
    damageHero(state, side, side.fatigue, 'fatigue');
    if (!silent) pushLog(state, `${side.name} is out of cards! (-${side.fatigue})`);
    return null;
  }
  const id = side.deck.pop();
  if (side.hand.length < MAX_HAND) side.hand.push(id);
  else if (!silent) pushLog(state, `${side.name}'s hand is full`);
  return id;
}

function pushLog(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}

export function beginRound(state, side) {
  if (side === state.player) {
    state.round += 1;
    state.stats.rounds += 1;
  }
  side.maxMana = Math.min(MAX_MANA, state.round);
  side.mana = side.maxMana;
  for (const c of side.lanes) {
    if (!c) continue;
    c.ready = true;
    // Kindling: a creature that survives a full round burns brighter (+1 attack),
    // so stalled lanes always break open eventually.
    if (!c.justPlayed) c.atk += 1;
    c.justPlayed = false;
  }
  if (state.round > 1 || side === state.rival) drawCard(state, side);
}

function foe(state, side) { return side === state.player ? state.rival : state.player; }

function damageHero(state, side, amount, why) {
  side.hp -= amount;
  state.events.push({ type: 'heroHit', side: side === state.player ? 'player' : 'rival', amount, why });
  if (side === state.rival) state.stats.damage += amount;
}

function damageCreature(state, owner, lane, amount) {
  const c = owner.lanes[lane];
  if (!c) return;
  c.hp -= amount;
  state.events.push({ type: 'creatureHit', side: owner === state.player ? 'player' : 'rival', lane, amount });
  if (c.hp <= 0) {
    owner.lanes[lane] = null;
    state.events.push({ type: 'death', side: owner === state.player ? 'player' : 'rival', lane, name: c.name });
    pushLog(state, `${c.name} falls`);
    if (owner === state.rival) state.stats.slain += 1; else state.stats.lost += 1;
  }
}

export function guardsOf(side) {
  const out = [];
  side.lanes.forEach((c, lane) => { if (c && c.abilities.includes('guard')) out.push(lane); });
  return out;
}

// Where a creature in `lane` may strike: the opposing creature in its lane, a
// guard (forced before hero damage), or the hero. Returns a list of targets
// {kind:'creature',lane} | {kind:'hero'} the UI/AI may choose from.
export function attackTargets(state, side, lane) {
  const enemy = foe(state, side);
  if (enemy.lanes[lane]) return [{ kind: 'creature', lane }];
  const guards = guardsOf(enemy);
  if (guards.length) return guards.map((g) => ({ kind: 'creature', lane: g }));
  return [{ kind: 'hero' }];
}

export function playCreature(state, side, handIndex, lane) {
  const id = side.hand[handIndex];
  const def = CARDS[id];
  if (!def || def.kind !== 'creature' || side.lanes[lane] || side.mana < def.cost) return false;
  side.mana -= def.cost;
  side.hand.splice(handIndex, 1);
  const creature = {
    uid: nextId++, id, name: def.name, art: def.art, rarity: def.rarity,
    atk: def.atk, hp: def.hp, maxHp: def.hp, abilities: def.abilities.slice(),
    ready: def.abilities.includes('swift'), justPlayed: true,
  };
  side.lanes[lane] = creature;
  if (side === state.player) state.stats.played += 1;
  state.events.push({ type: 'play', side: side === state.player ? 'player' : 'rival', lane, name: def.name });
  pushLog(state, `${side.name} plays ${def.name}`);
  for (const ab of def.abilities) {
    if (ab.startsWith('blast')) {
      const n = Number(ab.slice(5));
      const enemy = foe(state, side);
      if (enemy.lanes[lane]) damageCreature(state, enemy, lane, n);
      else damageHero(state, enemy, n, 'blast');
      pushLog(state, `${def.name} blasts for ${n}`);
    } else if (ab.startsWith('draw')) {
      const n = Number(ab.slice(4));
      for (let i = 0; i < n; i++) drawCard(state, side);
    }
  }
  checkEnd(state);
  return true;
}

// target: {kind:'creature', side:'player'|'rival', lane} | {kind:'hero', side} | null
export function playSpell(state, side, handIndex, target) {
  const id = side.hand[handIndex];
  const def = CARDS[id];
  if (!def || def.kind !== 'spell' || side.mana < def.cost) return false;
  if ((def.spell === 'bolt' || def.spell === 'surge') && !target) return false;
  side.mana -= def.cost;
  side.hand.splice(handIndex, 1);
  if (side === state.player) state.stats.played += 1;
  state.events.push({ type: 'spell', side: side === state.player ? 'player' : 'rival', name: def.name, target });
  pushLog(state, `${side.name} casts ${def.name}`);
  if (def.spell === 'bolt') {
    const owner = target.side === 'player' ? state.player : state.rival;
    if (target.kind === 'hero') damageHero(state, owner, def.amount, 'bolt');
    else damageCreature(state, owner, target.lane, def.amount);
  } else if (def.spell === 'mend') {
    side.hp = Math.min(side.maxHp, side.hp + def.amount);
    state.events.push({ type: 'heal', side: side === state.player ? 'player' : 'rival', amount: def.amount });
  } else if (def.spell === 'insight') {
    for (let i = 0; i < def.amount; i++) drawCard(state, side);
  } else if (def.spell === 'surge') {
    const owner = target.side === 'player' ? state.player : state.rival;
    const c = owner.lanes[target.lane];
    if (c) { c.atk += def.amount; c.hp += def.amount; c.maxHp += def.amount; }
  }
  checkEnd(state);
  return true;
}

export function attack(state, side, lane, target) {
  const c = side.lanes[lane];
  if (!c || !c.ready) return false;
  const legal = attackTargets(state, side, lane);
  const ok = legal.some((t) => t.kind === target.kind && (t.kind === 'hero' || t.lane === target.lane));
  if (!ok) return false;
  c.ready = false;
  const enemy = foe(state, side);
  state.events.push({
    type: 'attack', side: side === state.player ? 'player' : 'rival', lane,
    targetKind: target.kind, targetLane: target.lane ?? lane, amount: c.atk,
  });
  if (target.kind === 'hero') {
    damageHero(state, enemy, c.atk, 'attack');
    pushLog(state, `${c.name} hits ${enemy.name} for ${c.atk}`);
  } else {
    const defender = enemy.lanes[target.lane];
    const back = defender ? defender.atk : 0;
    damageCreature(state, enemy, target.lane, c.atk);
    if (back > 0 && side.lanes[lane]) damageCreature(state, side, lane, back);
    pushLog(state, `${c.name} strikes ${defender ? defender.name : 'a guard'}`);
  }
  checkEnd(state);
  return true;
}

export function checkEnd(state) {
  if (state.phase !== 'play' && state.phase !== 'rival') return;
  if (state.rival.hp <= 0) {
    state.phase = state.duelIndex >= RIVALS.length - 1 ? 'victory' : 'duelwon';
    state.message = state.phase === 'victory' ? 'The banner of stars is yours!' : `${state.rival.name} is defeated!`;
    state.events.push({ type: 'duelEnd', won: true });
  } else if (state.player.hp <= 0) {
    state.phase = 'defeat';
    state.message = `${state.rival.name} wins this duel.`;
    state.events.push({ type: 'duelEnd', won: false });
  }
}

// ---- AI: plays a full turn for `side`, one action at a time so the renderer
// can animate between steps. Returns true while actions remain.
export function aiStep(state, side) {
  if (state.phase !== 'play' && state.phase !== 'rival') return false;
  const enemy = foe(state, side);

  // 1) Insight first (more options), mend when hurt.
  let idx = side.hand.findIndex((id) => CARDS[id].spell === 'insight' && side.mana >= CARDS[id].cost);
  if (idx >= 0) { playSpell(state, side, idx, null); return true; }
  idx = side.hand.findIndex((id) => CARDS[id].spell === 'mend' && side.mana >= CARDS[id].cost);
  if (idx >= 0 && side.hp <= side.maxHp - 6) { playSpell(state, side, idx, null); return true; }

  // 2) Bolt: lethal on hero, else remove a big threat.
  idx = side.hand.findIndex((id) => CARDS[id].spell === 'bolt' && side.mana >= CARDS[id].cost);
  if (idx >= 0) {
    if (enemy.hp <= CARDS.bolt.amount) {
      playSpell(state, side, idx, { kind: 'hero', side: enemy === state.player ? 'player' : 'rival' });
      return true;
    }
    let bestLane = -1, bestScore = 4;
    enemy.lanes.forEach((c, lane) => {
      if (c && c.hp <= CARDS.bolt.amount && c.atk + c.hp > bestScore) { bestScore = c.atk + c.hp; bestLane = lane; }
    });
    if (bestLane >= 0) {
      playSpell(state, side, idx, { kind: 'creature', side: enemy === state.player ? 'player' : 'rival', lane: bestLane });
      return true;
    }
  }

  // 3) Play the most expensive affordable creature into the best empty lane:
  //    block the lane whose enemy creature threatens the hero most, else any.
  const empty = [0, 1, 2].filter((l) => !side.lanes[l]);
  if (empty.length) {
    let bestIdx = -1, bestCost = -1;
    side.hand.forEach((id, i) => {
      const def = CARDS[id];
      if (def.kind === 'creature' && def.cost <= side.mana && def.cost > bestCost) { bestCost = def.cost; bestIdx = i; }
    });
    if (bestIdx >= 0) {
      let lane = empty[0], threat = -1;
      for (const l of empty) {
        const e = enemy.lanes[l];
        const t = e ? e.atk : 0;
        if (t > threat) { threat = t; lane = l; }
      }
      playCreature(state, side, bestIdx, lane);
      return true;
    }
  }

  // 4) Surge the biggest ready creature.
  idx = side.hand.findIndex((id) => CARDS[id].spell === 'surge' && side.mana >= CARDS[id].cost);
  if (idx >= 0) {
    let bestLane = -1, bestAtk = -1;
    side.lanes.forEach((c, lane) => { if (c && c.atk > bestAtk) { bestAtk = c.atk; bestLane = lane; } });
    if (bestLane >= 0) {
      playSpell(state, side, idx, { kind: 'creature', side: side === state.player ? 'player' : 'rival', lane: bestLane });
      return true;
    }
  }

  // 5) Attacks: face when open (or lethal), trade when it kills and survives
  //    or removes a guard, otherwise face through the weakest guard.
  for (let lane = 0; lane < 3; lane++) {
    const c = side.lanes[lane];
    if (!c || !c.ready) continue;
    const targets = attackTargets(state, side, lane);
    if (targets[0].kind === 'hero') { attack(state, side, lane, { kind: 'hero' }); return true; }
    const t = targets[0];
    const defender = enemy.lanes[t.lane];
    if (!defender) continue;
    const kills = c.atk >= defender.hp;
    const survives = c.hp > defender.atk;
    const inLane = t.lane === lane;
    if ((kills && survives) || defender.abilities.includes('guard') || (inLane && kills) || c.atk >= enemy.hp) {
      attack(state, side, lane, t);
      return true;
    }
    // Holding back only helps if the creature is worth more alive; small
    // creatures still chip in so games end.
    if (c.atk <= 2) { attack(state, side, lane, t); return true; }
    c.ready = false; // hold this one; try the next
  }
  return false;
}

export function aiTurn(state, side) {
  let guard = 0;
  while (aiStep(state, side) && guard++ < 60) { /* drain */ }
}
