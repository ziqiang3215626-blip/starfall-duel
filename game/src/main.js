// Starfall Duel — boot, game loop, click state machine and animation queue.
// Play cards from your hand onto the three lanes, click a glowing creature to
// strike across its lane, and end your turn to let the rival answer.

import { FIELD, LAYOUT, CARDS, RIVALS } from './config.js';
import { createRandom } from './random.js';
import {
  newCampaign, startDuel, beginRound, playCreature, playSpell, attack,
  attackTargets, aiStep,
} from './world.js';
import { draw, handCardPos } from './render.js';
import { attachInput } from './input.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 11);
const shot = params.get('shot');

const canvas = document.querySelector('#game');
canvas.width = FIELD.w;
canvas.height = FIELD.h;
const ctx = canvas.getContext('2d');

const state = newCampaign(createRandom(seed));
const ui = {
  ctx,
  hoverCard: -1,
  selectedCard: -1,
  selectedCreature: -1,
  laneHighlights: [],
  anims: [],
  floaters: [],
  heroFlash: { player: 0, rival: 0 },
  hint: '',
};

let rivalTimer = 0;
let bestDuels = 0;
try { bestDuels = Number(localStorage.getItem('starfall-duel.best') || 0) || 0; } catch { /* private mode */ }

function saveBest() {
  const cleared = state.phase === 'victory' ? 3 : state.duelIndex;
  if (cleared > bestDuels) {
    bestDuels = cleared;
    try { localStorage.setItem('starfall-duel.best', String(bestDuels)); } catch { /* ignore */ }
  }
}

function laneCenter(side, lane) {
  return {
    x: LAYOUT.laneX[lane] + LAYOUT.laneW / 2,
    y: (side === 'player' ? LAYOUT.playerSlotY : LAYOUT.enemySlotY) + LAYOUT.slotH / 2,
  };
}

function heroCenter(side) {
  const box = side === 'player' ? LAYOUT.playerHero : LAYOUT.rivalHero;
  return { x: box.x + box.w / 2, y: box.y + 56 };
}

// Turn world events into floaters, lunges, flashes and sounds.
function drainEvents() {
  for (const e of state.events) {
    if (e.type === 'play') {
      ui.anims.push({ kind: 'play', side: e.side, lane: e.lane, progress: 0 });
      sfx.play();
    } else if (e.type === 'spell') {
      sfx.spell();
    } else if (e.type === 'attack') {
      ui.anims.push({ kind: 'lunge', side: e.side, lane: e.lane, progress: 0 });
      sfx.attack();
    } else if (e.type === 'creatureHit') {
      const c = laneCenter(e.side, e.lane);
      ui.floaters.push({ text: `-${e.amount}`, x: c.x, y: c.y - 30, color: '#e63946', age: 0 });
      sfx.hit();
    } else if (e.type === 'heroHit') {
      const c = heroCenter(e.side);
      ui.floaters.push({ text: `-${e.amount}`, x: c.x, y: c.y - 30, color: '#e63946', age: 0 });
      ui.heroFlash[e.side] = 1;
      sfx.hit();
    } else if (e.type === 'heal') {
      const c = heroCenter(e.side);
      ui.floaters.push({ text: `+${e.amount}`, x: c.x, y: c.y - 30, color: '#2a9d8f', age: 0 });
      sfx.heal();
    } else if (e.type === 'death') {
      const c = laneCenter(e.side, e.lane);
      ui.floaters.push({ text: '✦', x: c.x, y: c.y, color: '#e9b44c', age: 0 });
      sfx.death();
    } else if (e.type === 'duelEnd') {
      if (e.won) sfx.win(); else sfx.lose();
      saveBest();
    }
  }
  state.events = [];
}

function clearSelection() {
  ui.selectedCard = -1;
  ui.selectedCreature = -1;
  ui.laneHighlights = [];
}

function defaultHint() {
  if (state.phase === 'play') return 'Click a glowing card to play it · click a glowing creature to strike · E ends turn · M mute';
  if (state.phase === 'rival') return `${RIVALS[state.duelIndex].name} is thinking…`;
  return '';
}

function startCampaign() {
  state.stats = { played: 0, slain: 0, lost: 0, damage: 0, rounds: 0 };
  startDuel(state, 0);
  clearSelection();
  ui.hint = defaultHint();
  drainEvents();
}

function endPlayerTurn() {
  if (state.phase !== 'play') return;
  clearSelection();
  state.phase = 'rival';
  beginRound(state, state.rival);
  rivalTimer = 650;
  ui.hint = defaultHint();
  sfx.turn();
  drainEvents();
}

function inBox(p, box) {
  return p.x >= box.x && p.x <= box.x + box.w && p.y >= box.y && p.y <= box.y + box.h;
}

function handIndexAt(p) {
  const count = state.player.hand.length;
  for (let i = count - 1; i >= 0; i--) {
    const pos = handCardPos(i, count);
    const lift = ui.selectedCard === i ? 44 : 0;
    if (p.x >= pos.x && p.x <= pos.x + LAYOUT.cardW && p.y >= pos.y - lift && p.y <= pos.y - lift + LAYOUT.cardH) return i;
  }
  return -1;
}

function laneAt(p, side) {
  const y = side === 'player' ? LAYOUT.playerSlotY : LAYOUT.enemySlotY;
  if (p.y < y || p.y > y + LAYOUT.slotH) return -1;
  for (let lane = 0; lane < 3; lane++) {
    if (p.x >= LAYOUT.laneX[lane] && p.x <= LAYOUT.laneX[lane] + LAYOUT.laneW) return lane;
  }
  return -1;
}

function onClick(p) {
  if (state.phase === 'title') { startCampaign(); return; }
  if (state.phase === 'duelwon') {
    startDuel(state, state.duelIndex + 1);
    clearSelection();
    ui.hint = defaultHint();
    drainEvents();
    return;
  }
  if (state.phase === 'victory') { startCampaign(); return; }
  if (state.phase === 'defeat') {
    startDuel(state, state.duelIndex);
    clearSelection();
    ui.hint = defaultHint();
    drainEvents();
    return;
  }
  if (state.phase !== 'play') return;

  if (inBox(p, LAYOUT.endTurn)) { endPlayerTurn(); return; }

  const P = state.player;

  // A card is selected: this click chooses its lane / target.
  if (ui.selectedCard >= 0) {
    const def = CARDS[P.hand[ui.selectedCard]];
    if (def.kind === 'creature') {
      const lane = laneAt(p, 'player');
      if (lane >= 0 && !P.lanes[lane]) {
        playCreature(state, P, ui.selectedCard, lane);
        clearSelection();
        ui.hint = defaultHint();
        drainEvents();
        return;
      }
    } else if (def.spell === 'bolt' || def.spell === 'surge') {
      const sides = def.spell === 'bolt' ? ['rival', 'player'] : ['player'];
      for (const side of sides) {
        const lane = laneAt(p, side);
        const owner = side === 'player' ? P : state.rival;
        if (lane >= 0 && owner.lanes[lane]) {
          playSpell(state, P, ui.selectedCard, { kind: 'creature', side, lane });
          clearSelection(); ui.hint = defaultHint(); drainEvents();
          return;
        }
      }
      if (def.spell === 'bolt' && inBox(p, LAYOUT.rivalHero)) {
        playSpell(state, P, ui.selectedCard, { kind: 'hero', side: 'rival' });
        clearSelection(); ui.hint = defaultHint(); drainEvents();
        return;
      }
    }
    // Clicking another hand card switches selection; elsewhere cancels.
    const idx = handIndexAt(p);
    if (idx >= 0 && idx !== ui.selectedCard) selectCard(idx);
    else { clearSelection(); ui.hint = defaultHint(); }
    return;
  }

  // A creature is selected and guards force a choice: click the guard.
  if (ui.selectedCreature >= 0) {
    const lane = laneAt(p, 'rival');
    if (lane >= 0) {
      if (attack(state, P, ui.selectedCreature, { kind: 'creature', lane })) {
        clearSelection(); ui.hint = defaultHint(); drainEvents();
        return;
      }
    }
    clearSelection(); ui.hint = defaultHint();
    return;
  }

  // Select a hand card.
  const idx = handIndexAt(p);
  if (idx >= 0) { selectCard(idx); return; }

  // Strike with a ready creature.
  const lane = laneAt(p, 'player');
  if (lane >= 0 && P.lanes[lane] && P.lanes[lane].ready) {
    const targets = attackTargets(state, P, lane);
    if (targets.length === 1) {
      attack(state, P, lane, targets[0]);
      ui.hint = defaultHint();
      drainEvents();
    } else {
      ui.selectedCreature = lane;
      ui.laneHighlights = targets.map((t) => ({ lane: t.lane, side: 'rival' }));
      ui.hint = 'A Guard blocks the way — click the Guard to strike it';
      sfx.select();
    }
  }
}

function selectCard(idx) {
  const def = CARDS[state.player.hand[idx]];
  if (def.cost > state.player.mana) {
    ui.hint = `Not enough mana for ${def.name} (cost ${def.cost})`;
    return;
  }
  if (def.kind === 'spell' && (def.spell === 'mend' || def.spell === 'insight')) {
    playSpell(state, state.player, idx, null);
    clearSelection();
    ui.hint = defaultHint();
    drainEvents();
    return;
  }
  ui.selectedCard = idx;
  ui.selectedCreature = -1;
  sfx.select();
  if (def.kind === 'creature') {
    ui.laneHighlights = [0, 1, 2]
      .filter((lane) => !state.player.lanes[lane])
      .map((lane) => ({ lane, side: 'player' }));
    ui.hint = `Choose a lane for ${def.name}`;
  } else if (def.spell === 'bolt') {
    ui.laneHighlights = [0, 1, 2]
      .filter((lane) => state.rival.lanes[lane])
      .map((lane) => ({ lane, side: 'rival' }));
    ui.hint = 'Starbolt: click a creature, or the rival hero';
  } else if (def.spell === 'surge') {
    ui.laneHighlights = [0, 1, 2]
      .filter((lane) => state.player.lanes[lane])
      .map((lane) => ({ lane, side: 'player' }));
    ui.hint = 'Surge: click one of your creatures (+2/+2)';
  }
}

attachInput(canvas, FIELD, {
  onMove(p) {
    ui.hoverCard = state.phase === 'play' ? handIndexAt(p) : -1;
  },
  onClick,
  onCancel() { clearSelection(); ui.hint = defaultHint(); },
  onKey(key) {
    if (key === 'e' || key === 'E' || key === 'Enter') {
      if (state.phase === 'play') endPlayerTurn();
      else onClick({ x: 640, y: 360 });
    } else if (key === 'Escape') { clearSelection(); ui.hint = defaultHint(); }
    else if (key === 'm' || key === 'M') {
      ui.hint = sfx.toggleMute() ? 'Sound off' : 'Sound on';
    } else if (key === 'r' || key === 'R') startCampaign();
  },
});

if (shot) {
  stageShot(state, ui, shot);
  draw(state, ui, 1200);
  draw(state, ui, 1200);
  window.__shotReady = true;
} else {
  startDuel(state, 0);
  state.phase = 'title';
  ui.hint = bestDuels > 0 ? `Best so far: ${bestDuels} of 3 duels cleared` : 'Click START to begin the first duel';
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(50, now - last);
    last = now;
    // rival turn, one action at a time
    if (state.phase === 'rival') {
      rivalTimer -= dt;
      if (rivalTimer <= 0) {
        const acted = aiStep(state, state.rival);
        drainEvents();
        if (state.phase === 'rival' && !acted) {
          state.phase = 'play';
          beginRound(state, state.player);
          ui.hint = defaultHint();
          sfx.turn();
          drainEvents();
        }
        rivalTimer = 620;
      }
    }
    for (const a of ui.anims) a.progress += dt / 420;
    ui.anims = ui.anims.filter((a) => a.progress < 1);
    for (const f of ui.floaters) f.age += dt;
    ui.floaters = ui.floaters.filter((f) => f.age < 1100);
    ui.heroFlash.player = Math.max(0, ui.heroFlash.player - dt / 400);
    ui.heroFlash.rival = Math.max(0, ui.heroFlash.rival - dt / 400);
    draw(state, ui, now);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
