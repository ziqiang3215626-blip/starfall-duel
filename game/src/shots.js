// Screenshot staging: the same AI that plays the rivals drives both sides, so
// every shot is a real game state reached by playing, never a mocked-up board.

import { CARDS } from './config.js';
import { startDuel, beginRound, aiTurn, playCreature, playSpell } from './world.js';

// A defensive turn: play every affordable card but hold all attacks, so the
// lanes fill up the way they do when both duelists build a wall first.
function playOnlyTurn(state, side) {
  let guard = 0;
  while (guard++ < 20) {
    const insight = side.hand.findIndex((id) => CARDS[id].spell === 'insight' && CARDS[id].cost <= side.mana);
    if (insight >= 0) { playSpell(state, side, insight, null); continue; }
    const empty = [0, 1, 2].filter((l) => !side.lanes[l]);
    if (!empty.length) break;
    let bestIdx = -1, bestCost = -1;
    side.hand.forEach((id, i) => {
      const def = CARDS[id];
      if (def.kind === 'creature' && def.cost <= side.mana && def.cost > bestCost) { bestCost = def.cost; bestIdx = i; }
    });
    if (bestIdx < 0) break;
    playCreature(state, side, bestIdx, empty[0]);
  }
}

function playRound(state) {
  aiTurn(state, state.player);
  if (state.phase !== 'play') return;
  state.phase = 'rival';
  beginRound(state, state.rival);
  aiTurn(state, state.rival);
  if (state.phase !== 'rival') return;
  state.phase = 'play';
  beginRound(state, state.player);
}

function playDuel(state, duelIndex) {
  startDuel(state, duelIndex);
  let guard = 0;
  while (state.phase === 'play' && guard++ < 80) playRound(state);
  return state.phase;
}

export function stageShot(state, ui, shot) {
  state.events = [];
  if (shot === 'start') {
    startDuel(state, 0);
    state.phase = 'title';
    ui.hint = 'Click START to begin the first duel';
    return;
  }
  if (shot === 'play') {
    // Win duel 1 for real, then build full lanes in duel 2 (both sides play
    // cards and hold attacks) and freeze on the player's turn.
    playDuel(state, 0);
    startDuel(state, 1);
    for (let r = 0; r < 4 && state.phase === 'play'; r++) {
      playOnlyTurn(state, state.player);
      state.phase = 'rival';
      beginRound(state, state.rival);
      playOnlyTurn(state, state.rival);
      state.phase = 'play';
      beginRound(state, state.player);
    }
    const playable = state.player.hand.findIndex(
      (id) => CARDS[id].cost <= state.player.mana && CARDS[id].kind === 'creature');
    if (playable >= 0) ui.selectedCard = playable;
    ui.laneHighlights = [0, 1, 2]
      .filter((lane) => !state.player.lanes[lane])
      .map((lane) => ({ lane, side: 'player' }));
    ui.hint = 'Choose a lane for your creature — Guards must be struck first';
    state.events = [];
    return;
  }
  if (shot === 'end') {
    // Full campaign, AI on both sides; retry lost campaigns like a player would.
    for (let attempt = 0; attempt < 12; attempt++) {
      state.stats = { played: 0, slain: 0, lost: 0, damage: 0, rounds: 0 };
      let phase = playDuel(state, 0);
      if (phase === 'duelwon') phase = playDuel(state, 1);
      if (phase === 'duelwon') phase = playDuel(state, 2);
      if (phase === 'victory') break;
    }
    state.events = [];
    ui.hint = 'Three rivals beaten — the banner of stars is yours';
    return;
  }
  if (shot === 'lose') {
    // The player never plays a card; the Gilded Wyrm does the rest.
    startDuel(state, 2);
    let guard = 0;
    while (state.phase === 'play' && guard++ < 60) {
      state.phase = 'rival';
      beginRound(state, state.rival);
      aiTurn(state, state.rival);
      if (state.phase !== 'rival') break;
      state.phase = 'play';
      beginRound(state, state.player);
    }
    state.events = [];
    ui.hint = 'Every duelist falls sometimes — retry the duel';
    return;
  }
}
