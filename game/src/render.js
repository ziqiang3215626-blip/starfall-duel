// Rendering for Starfall Duel: a bright parchment table, jewel-framed cards with
// procedural creature portraits, hero medallions, lane slots and a battle log.
// Pure 2D canvas, no assets.

import { FIELD, LAYOUT, PALETTE, CARDS, RARITY_COLORS, RIVALS } from './config.js';

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

// ---- procedural creature portraits, drawn in a w×h box at (x,y) ----
function portrait(ctx, art, x, y, w, h, t) {
  const cx = x + w / 2, cy = y + h / 2, s = Math.min(w, h) / 100;
  const bob = Math.sin(t / 480 + cx) * 2 * s;
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(s, s);
  const eye = (ex, ey, r = 4) => { circle(ctx, ex, ey, r + 2, '#fff'); circle(ctx, ex, ey, r, '#2b2b2b'); };
  switch (art) {
    case 'sprite': {
      ctx.fillStyle = 'rgba(255,214,165,0.85)';
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 26, -14, 24, 10, d * -0.6, 0, Math.PI * 2); ctx.fill(); }
      circle(ctx, 0, 0, 30, '#f4845f');
      circle(ctx, 0, -34, 7, '#ffd166');
      eye(-11, -4); eye(11, -4);
      ctx.strokeStyle = '#7f4f24'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 8, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      break;
    }
    case 'slime': {
      ctx.fillStyle = '#90e0a8';
      ctx.beginPath(); ctx.moveTo(-34, 30); ctx.quadraticCurveTo(-36, -26, 0, -30);
      ctx.quadraticCurveTo(36, -26, 34, 30); ctx.closePath(); ctx.fill();
      circle(ctx, -14, -12, 8, 'rgba(255,255,255,0.55)');
      eye(-12, 2); eye(12, 2);
      ctx.strokeStyle = '#2d6a4f'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 12, 8, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      break;
    }
    case 'owl': {
      ctx.fillStyle = '#8d6e63';
      ctx.beginPath(); ctx.ellipse(0, 2, 30, 36, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d7ccc8';
      ctx.beginPath(); ctx.ellipse(0, 14, 19, 22, 0, 0, Math.PI * 2); ctx.fill();
      for (const d of [-1, 1]) {
        ctx.fillStyle = '#6d4c41';
        ctx.beginPath(); ctx.moveTo(d * 16, -30); ctx.lineTo(d * 30, -46); ctx.lineTo(d * 30, -22); ctx.closePath(); ctx.fill();
        circle(ctx, d * 13, -12, 11, '#fff3e0'); circle(ctx, d * 13, -12, 6, '#ffb703'); circle(ctx, d * 13, -12, 3, '#2b2b2b');
      }
      ctx.fillStyle = '#fb8500';
      ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(6, -2); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill();
      break;
    }
    case 'fox': {
      for (const d of [-1, 1]) {
        ctx.fillStyle = '#e76f51';
        ctx.beginPath(); ctx.moveTo(d * 12, -22); ctx.lineTo(d * 34, -48); ctx.lineTo(d * 36, -12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f4a261';
        ctx.beginPath(); ctx.moveTo(d * 18, -24); ctx.lineTo(d * 30, -40); ctx.lineTo(d * 31, -16); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#f4a261';
      ctx.beginPath(); ctx.ellipse(0, 0, 32, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff8e7';
      ctx.beginPath(); ctx.ellipse(0, 16, 18, 15, 0, 0, Math.PI * 2); ctx.fill();
      eye(-13, -6); eye(13, -6);
      circle(ctx, 0, 10, 5, '#2b2b2b');
      break;
    }
    case 'turtle': {
      ctx.fillStyle = '#588157';
      ctx.beginPath(); ctx.ellipse(0, 8, 38, 28, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(-38, 8, 76, 8);
      ctx.strokeStyle = '#3a5a40'; ctx.lineWidth = 3;
      for (const dx of [-20, 0, 20]) { ctx.beginPath(); ctx.moveTo(dx, -18); ctx.lineTo(dx, 8); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 8, 24, Math.PI, Math.PI * 2); ctx.stroke();
      circle(ctx, 0, -26, 13, '#a3b18a');
      eye(-5, -28, 3); eye(5, -28, 3);
      break;
    }
    case 'imp': {
      for (const d of [-1, 1]) {
        ctx.fillStyle = '#6a040f';
        ctx.beginPath(); ctx.moveTo(d * 18, -24); ctx.lineTo(d * 40, -44); ctx.lineTo(d * 34, -12); ctx.closePath(); ctx.fill();
      }
      circle(ctx, 0, 0, 30, '#d00000');
      ctx.fillStyle = '#ffba08';
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 18, -8); ctx.lineTo(d * 6, -14); ctx.lineTo(d * 8, -2); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = '#370617'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 16, 14, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
      for (const d of [-1, 1]) {
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.moveTo(d * 10, 8); ctx.lineTo(d * 14, 8); ctx.lineTo(d * 12, 16); ctx.closePath(); ctx.fill();
      }
      break;
    }
    case 'crab': {
      ctx.strokeStyle = '#e63946'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (const d of [-1, 1]) for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(d * 26, 12 + i * 6); ctx.lineTo(d * (42 + i * 3), 26 + i * 7); ctx.stroke();
      }
      ctx.fillStyle = '#e63946';
      ctx.beginPath(); ctx.ellipse(0, 6, 34, 24, 0, 0, Math.PI * 2); ctx.fill();
      for (const d of [-1, 1]) {
        circle(ctx, d * 40, -16, 14, '#e63946');
        ctx.fillStyle = '#f3e5c3';
        ctx.beginPath(); ctx.moveTo(d * 40, -30); ctx.lineTo(d * 52, -14); ctx.lineTo(d * 40, -8); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#e63946'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(d * 10, -14); ctx.lineTo(d * 12, -28); ctx.stroke();
        circle(ctx, d * 12, -30, 6, '#fff'); circle(ctx, d * 12, -30, 3, '#2b2b2b');
      }
      break;
    }
    case 'stag': {
      ctx.strokeStyle = '#7f4f24'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (const d of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(d * 12, -26); ctx.quadraticCurveTo(d * 30, -44, d * 40, -52); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(d * 24, -38); ctx.lineTo(d * 26, -54); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(d * 34, -46); ctx.lineTo(d * 44, -58); ctx.stroke();
      }
      ctx.fillStyle = '#b08968';
      ctx.beginPath(); ctx.ellipse(0, 2, 26, 34, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ddb892';
      ctx.beginPath(); ctx.ellipse(0, 20, 15, 17, 0, 0, Math.PI * 2); ctx.fill();
      eye(-11, -8); eye(11, -8);
      circle(ctx, 0, 16, 5, '#5e503f');
      break;
    }
    case 'moth': {
      for (const d of [-1, 1]) {
        ctx.fillStyle = '#b8c0ff';
        ctx.beginPath(); ctx.ellipse(d * 30, -12, 26, 15, d * 0.7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e0c3fc';
        ctx.beginPath(); ctx.ellipse(d * 26, 16, 20, 12, d * -0.5, 0, Math.PI * 2); ctx.fill();
        circle(ctx, d * 34, -16, 6, '#5a189a');
      }
      ctx.fillStyle = '#5a189a';
      ctx.beginPath(); ctx.ellipse(0, 2, 13, 32, 0, 0, Math.PI * 2); ctx.fill();
      eye(-6, -16, 3); eye(6, -16, 3);
      ctx.strokeStyle = '#5a189a'; ctx.lineWidth = 3;
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 5, -26); ctx.quadraticCurveTo(d * 18, -42, d * 26, -40); ctx.stroke(); }
      break;
    }
    case 'knight': {
      ctx.fillStyle = '#adb5bd';
      ctx.beginPath(); ctx.moveTo(-26, 36); ctx.lineTo(-26, -6); ctx.quadraticCurveTo(0, -44, 26, -6);
      ctx.lineTo(26, 36); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e63946';
      ctx.beginPath(); ctx.moveTo(0, -44); ctx.quadraticCurveTo(26, -52, 30, -30); ctx.quadraticCurveTo(14, -36, 0, -30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#343a40';
      ctx.fillRect(-18, -8, 36, 7);
      for (let i = -2; i <= 2; i++) ctx.fillRect(i * 8 - 2, 8, 4, 16);
      ctx.fillStyle = '#4361ee';
      ctx.beginPath(); ctx.moveTo(30, 2); ctx.lineTo(48, 8); ctx.lineTo(48, 30); ctx.quadraticCurveTo(39, 42, 30, 44); ctx.closePath(); ctx.fill();
      text(ctx, '★', 39, 22, 18, '#ffd166', 'center');
      break;
    }
    case 'golem': {
      ctx.fillStyle = '#6c757d';
      const rock = (x0, y0, w0, h0, c) => { ctx.fillStyle = c; rr(ctx, x0, y0, w0, h0, 8); ctx.fill(); };
      rock(-36, -6, 22, 40, '#868e96'); rock(14, -6, 22, 40, '#868e96');
      rock(-26, -34, 52, 66, '#6c757d');
      rock(-16, -48, 32, 24, '#868e96');
      circle(ctx, -8, -36, 4, '#ffd166'); circle(ctx, 8, -36, 4, '#ffd166');
      ctx.fillStyle = '#495057'; ctx.fillRect(-10, -26, 20, 4);
      circle(ctx, 0, 2, 9, '#4cc9f0');
      circle(ctx, 0, 2, 5, '#caf0f8');
      break;
    }
    case 'wyrm': {
      ctx.fillStyle = '#e9b44c';
      ctx.beginPath(); ctx.ellipse(0, 6, 28, 32, 0, 0, Math.PI * 2); ctx.fill();
      for (const d of [-1, 1]) {
        ctx.fillStyle = '#c98f2d';
        ctx.beginPath(); ctx.moveTo(d * 20, -18); ctx.lineTo(d * 46, -40); ctx.lineTo(d * 40, -4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff3d6';
        ctx.beginPath(); ctx.moveTo(d * 14, -30); ctx.lineTo(d * 26, -52); ctx.lineTo(d * 30, -26); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#f6d186';
      ctx.beginPath(); ctx.ellipse(0, 20, 17, 15, 0, 0, Math.PI * 2); ctx.fill();
      for (const d of [-1, 1]) {
        circle(ctx, d * 12, -8, 8, '#fff'); circle(ctx, d * 12, -8, 4, '#7b2cbf');
        circle(ctx, d * 6, 16, 3, '#9c6644');
      }
      ctx.strokeStyle = '#9c6644'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 24, 9, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      break;
    }
    case 'bolt': {
      ctx.fillStyle = '#ffd60a';
      ctx.beginPath();
      ctx.moveTo(8, -46); ctx.lineTo(-20, 6); ctx.lineTo(-2, 6); ctx.lineTo(-10, 46);
      ctx.lineTo(22, -8); ctx.lineTo(2, -8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e09f3e'; ctx.lineWidth = 3; ctx.stroke();
      break;
    }
    case 'mend': {
      ctx.fillStyle = '#2a9d8f';
      rr(ctx, -10, -38, 20, 76, 6); ctx.fill();
      rr(ctx, -38, -10, 76, 20, 6); ctx.fill();
      circle(ctx, 0, 0, 12, '#b7e4c7');
      break;
    }
    case 'insight': {
      ctx.fillStyle = '#4361ee';
      ctx.beginPath(); ctx.ellipse(0, 0, 42, 24, 0, 0, Math.PI * 2); ctx.fill();
      circle(ctx, 0, 0, 17, '#fff'); circle(ctx, 0, 0, 10, '#3a0ca3'); circle(ctx, 3, -4, 4, '#fff');
      break;
    }
    case 'surge': {
      ctx.fillStyle = '#e63946';
      ctx.beginPath();
      ctx.moveTo(0, -46); ctx.lineTo(14, -14); ctx.lineTo(40, -14); ctx.lineTo(19, 4);
      ctx.lineTo(26, 38); ctx.lineTo(0, 18); ctx.lineTo(-26, 38); ctx.lineTo(-19, 4);
      ctx.lineTo(-40, -14); ctx.lineTo(-14, -14); ctx.closePath(); ctx.fill();
      circle(ctx, 0, -2, 10, '#ffd166');
      break;
    }
    default:
      circle(ctx, 0, 0, 28, '#adb5bd');
  }
  ctx.restore();
}

const ART_BG = {
  sprite: '#ffe5d9', slime: '#d8f3dc', owl: '#efebe9', fox: '#ffe8d6', turtle: '#d8f3dc',
  imp: '#ffe0e0', crab: '#ffe5ec', stag: '#f1e3d3', moth: '#e0c3fc', knight: '#e2eafc',
  golem: '#e9ecef', wyrm: '#fff3d6', bolt: '#fff9db', mend: '#d8f3dc', insight: '#e2eafc', surge: '#ffe0e0',
};

export function drawCard(ctx, def, x, y, w, h, opts = {}) {
  const { dim = false, glow = false, selected = false, t = 0 } = opts;
  ctx.save();
  if (glow || selected) {
    ctx.shadowColor = selected ? '#ffd166' : 'rgba(67,97,238,0.9)';
    ctx.shadowBlur = selected ? 26 : 16;
  }
  ctx.fillStyle = RARITY_COLORS[def.rarity];
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.parchment;
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 9); ctx.fill();
  // portrait window
  ctx.fillStyle = ART_BG[def.art] || '#eee';
  rr(ctx, x + 9, y + 30, w - 18, h * 0.44, 7); ctx.fill();
  portrait(ctx, def.art, x + 9, y + 30, w - 18, h * 0.44, t);
  // name (nudged right so the cost orb never clips the first letter)
  text(ctx, def.name, x + w / 2 + 8, y + 17, Math.max(10.5, w * 0.096), PALETTE.ink, 'center');
  // cost orb
  circle(ctx, x + 15, y + 15, 13, PALETTE.mana);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + 15, y + 15, 13, 0, Math.PI * 2); ctx.stroke();
  text(ctx, String(def.cost), x + 15, y + 16, 15, '#fff', 'center');
  // text line
  if (def.text) text(ctx, def.text, x + w / 2, y + 38 + h * 0.44, Math.max(10, w * 0.09), '#5e503f', 'center', 'normal');
  if (def.kind === 'creature') {
    const atk = opts.atk ?? def.atk, hp = opts.hp ?? def.hp;
    // attack badge
    ctx.fillStyle = '#e09f3e';
    ctx.beginPath();
    ctx.moveTo(x + 6, y + h - 34); ctx.lineTo(x + 34, y + h - 34); ctx.lineTo(x + 34, y + h - 6); ctx.lineTo(x + 6, y + h - 6);
    ctx.closePath(); ctx.fill();
    text(ctx, '⚔' + atk, x + 20, y + h - 19, 15, '#fff', 'center');
    // health badge
    circle(ctx, x + w - 19, y + h - 20, 15, PALETTE.hp);
    text(ctx, '♥' + hp, x + w - 19, y + h - 19, 13, '#fff', 'center');
  } else {
    text(ctx, 'SPELL', x + w / 2, y + h - 20, 11, RARITY_COLORS[def.rarity], 'center');
  }
  if (dim) {
    ctx.fillStyle = 'rgba(59,47,47,0.45)';
    rr(ctx, x, y, w, h, 12); ctx.fill();
  }
  ctx.restore();
}

function drawCardBack(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 6); ctx.stroke();
  text(ctx, '★', x + w / 2, y + h / 2, w * 0.42, '#ffd166', 'center');
}

function drawHero(ctx, box, name, title, art, color, hp, maxHp, mana, maxMana, deckCount, handCount, t, flash) {
  ctx.save();
  ctx.fillStyle = flash > 0 ? '#ffe0e0' : PALETTE.parchment;
  rr(ctx, box.x, box.y, box.w, box.h, 14); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 4;
  rr(ctx, box.x, box.y, box.w, box.h, 14); ctx.stroke();
  ctx.fillStyle = ART_BG[art] || '#eee';
  rr(ctx, box.x + 10, box.y + 10, box.w - 20, 92, 10); ctx.fill();
  portrait(ctx, art, box.x + 10, box.y + 10, box.w - 20, 92, t);
  text(ctx, name, box.x + box.w / 2, box.y + 118, 16, PALETTE.ink, 'center');
  text(ctx, title, box.x + box.w / 2, box.y + 136, 10.5, '#7f6a55', 'center', 'normal');
  // HP bar
  const bw = box.w - 24;
  ctx.fillStyle = '#e9dcc3';
  rr(ctx, box.x + 12, box.y + 148, bw, 18, 9); ctx.fill();
  ctx.fillStyle = hp > maxHp * 0.3 ? PALETTE.hp : '#9d0208';
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) { rr(ctx, box.x + 12, box.y + 148, Math.max(18, bw * frac), 18, 9); ctx.fill(); }
  text(ctx, `♥ ${Math.max(0, hp)} / ${maxHp}`, box.x + box.w / 2, box.y + 157, 13, '#fff', 'center');
  // mana crystals + deck
  for (let i = 0; i < maxMana; i++) {
    circle(ctx, box.x + 18 + i * 15, box.y + 180, 6, i < mana ? PALETTE.mana : '#cfd8dc');
  }
  text(ctx, `🂠 ${deckCount}`, box.x + box.w - 14, box.y + 180, 13, '#5e503f', 'right');
  ctx.restore();
}

export function handCardPos(i, count) {
  const { cardW, handY } = LAYOUT;
  const spread = Math.min(108, 560 / Math.max(1, count));
  const totalW = spread * (count - 1) + cardW;
  const startX = 640 - totalW / 2;
  return { x: startX + i * spread, y: handY };
}

export function draw(state, ui, t) {
  const ctx = ui.ctx;
  // table
  ctx.fillStyle = PALETTE.table;
  ctx.fillRect(0, 0, FIELD.w, FIELD.h);
  ctx.fillStyle = PALETTE.felt;
  rr(ctx, 222, 40, 806, 470, 26); ctx.fill();
  ctx.strokeStyle = PALETTE.feltDark; ctx.lineWidth = 5;
  rr(ctx, 222, 40, 806, 470, 26); ctx.stroke();
  // felt pattern dots
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let gx = 252; gx < 1010; gx += 44)
    for (let gy = 66; gy < 500; gy += 44) circle(ctx, gx, gy, 3, 'rgba(255,255,255,0.10)');

  const rivalDef = RIVALS[state.duelIndex];
  const P = state.player, R = state.rival;

  // lane slots
  for (let lane = 0; lane < 3; lane++) {
    const x = LAYOUT.laneX[lane];
    for (const [y, side] of [[LAYOUT.enemySlotY, 'rival'], [LAYOUT.playerSlotY, 'player']]) {
      const highlight = ui.laneHighlights && ui.laneHighlights.some((h) => h.lane === lane && h.side === side);
      ctx.fillStyle = highlight ? 'rgba(255,209,102,0.55)' : 'rgba(255,248,231,0.20)';
      rr(ctx, x, y, LAYOUT.laneW, LAYOUT.slotH, 14); ctx.fill();
      ctx.strokeStyle = highlight ? '#ffd166' : 'rgba(255,248,231,0.55)';
      ctx.lineWidth = highlight ? 4 : 2;
      if (ctx.setLineDash) ctx.setLineDash(highlight ? [] : [7, 6]);
      rr(ctx, x, y, LAYOUT.laneW, LAYOUT.slotH, 14); ctx.stroke();
      if (ctx.setLineDash) ctx.setLineDash([]);
    }
    text(ctx, ['◀ WEST LANE', '★ STAR LANE', 'EAST LANE ▶'][lane], x + LAYOUT.laneW / 2, 268, 13, 'rgba(255,248,231,0.85)', 'center');
  }
  // versus divider
  ctx.strokeStyle = 'rgba(255,248,231,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(246, 274); ctx.lineTo(1004, 274); ctx.stroke();

  // creatures on lanes
  const drawLaneCreature = (side, lane) => {
    const c = side.lanes[lane];
    if (!c) return;
    const isPlayer = side === P;
    const x = LAYOUT.laneX[lane] + (LAYOUT.laneW - 128) / 2;
    let y = isPlayer ? LAYOUT.playerSlotY + 2 : LAYOUT.enemySlotY + 2;
    const anim = ui.anims.find((a) => a.side === (isPlayer ? 'player' : 'rival') && a.lane === lane);
    let dx = 0, dy = 0;
    if (anim) {
      const p = anim.progress;
      if (anim.kind === 'lunge') dy = (isPlayer ? -1 : 1) * Math.sin(p * Math.PI) * 46;
      if (anim.kind === 'play') dy = (isPlayer ? 1 : -1) * (1 - p) * 60;
    }
    const def = CARDS[c.id];
    const ready = isPlayer && c.ready && state.phase === 'play';
    drawCard(ctx, def, x + dx, y + dy, 128, 164, {
      atk: c.atk, hp: c.hp, t,
      glow: ready || (ui.selectedCreature === lane && isPlayer),
      selected: ui.selectedCreature === lane && isPlayer,
      dim: isPlayer && !c.ready && state.phase === 'play',
    });
    if (c.abilities.includes('guard')) {
      text(ctx, '🛡 GUARD', x + 64, y - 2, 12, '#fff', 'center');
    }
  };
  for (let lane = 0; lane < 3; lane++) { drawLaneCreature(R, lane); drawLaneCreature(P, lane); }

  // heroes
  drawHero(ctx, LAYOUT.rivalHero, rivalDef.name, rivalDef.title, rivalDef.art, PALETTE.rival,
    R.hp, R.maxHp, R.mana, R.maxMana, R.deck.length, R.hand.length, t, ui.heroFlash.rival);
  drawHero(ctx, LAYOUT.playerHero, 'You', 'Starfall Duelist', 'knight', PALETTE.player,
    P.hp, P.maxHp, P.mana, P.maxMana, P.deck.length, P.hand.length, t, ui.heroFlash.player);

  // duel banner (left rail middle)
  ctx.fillStyle = PALETTE.parchment;
  rr(ctx, 36, 244, 168, 232, 14); ctx.fill();
  ctx.strokeStyle = PALETTE.goldDark; ctx.lineWidth = 3;
  rr(ctx, 36, 244, 168, 232, 14); ctx.stroke();
  text(ctx, `DUEL ${state.duelIndex + 1} / 3`, 120, 272, 19, PALETTE.ink, 'center');
  text(ctx, `Round ${state.round}`, 120, 300, 15, '#5e503f', 'center');
  for (let i = 0; i < 3; i++) {
    const won = i < state.duelIndex || state.phase === 'victory';
    circle(ctx, 84 + i * 36, 334, 13, won ? PALETTE.gold : '#e9dcc3');
    text(ctx, won ? '★' : String(i + 1), 84 + i * 36, 335, 14, won ? '#fff' : '#a08c6a', 'center');
  }
  text(ctx, 'Kindling: survivors', 120, 372, 12, '#5e503f', 'center', 'normal');
  text(ctx, 'gain +1 ⚔ each round', 120, 390, 12, '#5e503f', 'center', 'normal');
  text(ctx, 'Guard must be struck', 120, 418, 12, '#5e503f', 'center', 'normal');
  text(ctx, 'before the hero', 120, 436, 12, '#5e503f', 'center', 'normal');

  // rival hand (face down)
  text(ctx, `${rivalDef.name}'s hand`, LAYOUT.rivalHand.x + 92, 16, 12, '#7f6a55', 'center');
  R.hand.forEach((_, i) => {
    drawCardBack(ctx, LAYOUT.rivalHand.x + i * 26, LAYOUT.rivalHand.y, 56, 78, PALETTE.rivalDark);
  });

  // battle log
  ctx.fillStyle = 'rgba(255,248,231,0.92)';
  rr(ctx, LAYOUT.log.x, LAYOUT.log.y, LAYOUT.log.w, LAYOUT.log.h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.tableEdge; ctx.lineWidth = 2;
  rr(ctx, LAYOUT.log.x, LAYOUT.log.y, LAYOUT.log.w, LAYOUT.log.h, 12); ctx.stroke();
  text(ctx, 'BATTLE LOG', LAYOUT.log.x + LAYOUT.log.w / 2, LAYOUT.log.y + 18, 12, '#a08c6a', 'center');
  const lines = state.log.slice(-13);
  lines.forEach((line, i) => {
    const s = line.length > 30 ? line.slice(0, 29) + '…' : line;
    text(ctx, s, LAYOUT.log.x + 12, LAYOUT.log.y + 44 + i * 19, 12.5,
      i === lines.length - 1 ? PALETTE.ink : '#7f6a55', 'left', i === lines.length - 1 ? 'bold' : 'normal');
  });

  // player hand
  P.hand.forEach((id, i) => {
    const def = CARDS[id];
    const pos = handCardPos(i, P.hand.length);
    const lift = ui.selectedCard === i ? 44 : (ui.hoverCard === i ? 22 : 0);
    const playable = state.phase === 'play' && def.cost <= P.mana;
    drawCard(ctx, def, pos.x, pos.y - lift, LAYOUT.cardW, LAYOUT.cardH, {
      t, glow: playable && ui.selectedCard !== i, selected: ui.selectedCard === i,
      dim: state.phase === 'play' && !playable,
    });
  });

  // end turn button
  const b = LAYOUT.endTurn;
  const canEnd = state.phase === 'play';
  ctx.fillStyle = canEnd ? PALETTE.gold : '#d8c9a3';
  rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
  ctx.strokeStyle = PALETTE.goldDark; ctx.lineWidth = 3;
  rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.stroke();
  text(ctx, state.phase === 'rival' ? 'RIVAL TURN…' : 'END TURN ▸', b.x + b.w / 2, b.y + b.h / 2, 20, '#5e503f', 'center');
  text(ctx, `Mana ${P.mana}/${P.maxMana}`, b.x + b.w / 2, b.y - 18, 15, PALETTE.mana, 'center');

  // floaters
  for (const f of ui.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1100);
    text(ctx, f.text, f.x, f.y - f.age / 22, 24, f.color, 'center');
    ctx.globalAlpha = 1;
  }

  // hint strip
  text(ctx, ui.hint, 640, 708, 13.5, '#7f6a55', 'center', 'normal');

  if (state.phase === 'title') drawTitle(ctx, t);
  if (state.phase === 'duelwon' || state.phase === 'victory' || state.phase === 'defeat') drawEndPanel(ctx, state, t);
}

function panel(ctx, w, h) {
  ctx.fillStyle = 'rgba(59,47,47,0.45)';
  ctx.fillRect(0, 0, FIELD.w, FIELD.h);
  const x = (FIELD.w - w) / 2, y = (FIELD.h - h) / 2;
  ctx.fillStyle = PALETTE.parchment;
  rr(ctx, x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 5;
  rr(ctx, x, y, w, h, 22); ctx.stroke();
  return { x, y };
}

function drawTitle(ctx, t) {
  const { x, y } = panel(ctx, 760, 520);
  text(ctx, '★ STARFALL DUEL ★', 640, y + 74, 54, PALETTE.ink, 'center');
  text(ctx, 'A lane card battler in three duels', 640, y + 122, 20, '#7f6a55', 'center', 'normal');
  // fanned showcase cards
  const showcase = ['wyrm', 'knight', 'moth', 'turtle', 'sprite'];
  showcase.forEach((id, i) => {
    ctx.save();
    ctx.translate(640 + (i - 2) * 118, y + 268);
    ctx.rotate((i - 2) * 0.09);
    drawCard(ctx, CARDS[id], -62, -86, 124, 172, { t });
    ctx.restore();
  });
  text(ctx, 'Play creatures to hold the three lanes. Strike across them,', 640, y + 392, 17, PALETTE.ink, 'center', 'normal');
  text(ctx, 'break the rival hero — and mind the Guards.', 640, y + 418, 17, PALETTE.ink, 'center', 'normal');
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, 640 - 130, y + 442, 260, 54, 14); ctx.fill();
  text(ctx, '▶  START DUEL 1', 640, y + 470, 21, '#5e503f', 'center');
}

function drawEndPanel(ctx, state, t) {
  const won = state.phase !== 'defeat';
  const { x, y } = panel(ctx, 680, 460);
  text(ctx, state.phase === 'victory' ? '★ CHAMPION OF STARFALL ★' : won ? 'DUEL WON!' : 'DEFEAT',
    640, y + 70, 40, won ? PALETTE.goldDark : PALETTE.hp, 'center');
  text(ctx, state.message, 640, y + 116, 18, PALETTE.ink, 'center', 'normal');
  const rivalDef = RIVALS[state.duelIndex];
  portrait(ctx, won ? 'wyrm' : rivalDef.art, 640 - 70, y + 140, 140, 110, t);
  const s = state.stats;
  const rows = [
    ['Cards played', s.played],
    ['Creatures slain', s.slain],
    ['Creatures lost', s.lost],
    ['Damage to rivals', s.damage],
    ['Rounds fought', s.rounds],
  ];
  rows.forEach(([label, value], i) => {
    text(ctx, label, 640 - 150, y + 282 + i * 26, 16, '#5e503f', 'left', 'normal');
    text(ctx, String(value), 640 + 150, y + 282 + i * 26, 16, PALETTE.ink, 'right');
  });
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, 640 - 150, y + 398, 300, 46, 12); ctx.fill();
  const label = state.phase === 'victory' ? '▶  PLAY AGAIN'
    : state.phase === 'duelwon' ? `▶  DUEL ${state.duelIndex + 2}: ${RIVALS[state.duelIndex + 1].name.toUpperCase()}`
    : '↻  RETRY DUEL';
  text(ctx, label, 640, y + 422, 17, '#5e503f', 'center');
}
