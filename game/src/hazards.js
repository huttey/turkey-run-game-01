// Hazards: the oven, the carving knife and the fence — plus the hay bale, the
// one place the turkey can hide. Each one is a plain object with a kind, a box
// and its own update; the world spawns them and checks the boxes.
import { GROUND_Y } from './config.js';

export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_FENCE = 'fence';
export const KIND_BALE = 'bale';

export function makeOven(x) {
  return { kind: KIND_OVEN, x, y: GROUND_Y - 96, width: 72, height: 96, active: true, flame: 0 };
}
export function makeKnife(x, random) {
  return { kind: KIND_KNIFE, x, y: -90, width: 26, height: 96, active: true, vy: 620 + random() * 260, spin: (random() - 0.5) * 2.4, warn: 0.45 };
}
export function makeFence(x) {
  return { kind: KIND_FENCE, x, y: GROUND_Y - 48, width: 52, height: 48, active: true };
}
export function makeBale(x) {
  return { kind: KIND_BALE, x, y: GROUND_Y - 64, width: 78, height: 64, active: true };
}

// A hazard scrolls left with the world; a knife also falls. Returns false when
// it has left the screen and can be dropped.
export function hazardStep(hazard, scroll, dt, time) {
  hazard.x -= scroll * dt;
  if (hazard.kind === KIND_KNIFE) {
    if (hazard.warn > 0) {
      hazard.warn -= dt;
    } else {
      hazard.y += hazard.vy * dt;
    }
  }
  if (hazard.kind === KIND_OVEN) hazard.flame = time;
  return hazard.x + hazard.width > -40 && hazard.y < 800;
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

// The turkey's hit box is a little smaller than its sprite, so a graze is fair.
export function turkeyHitBox(turkey) {
  return { x: turkey.x + 8, y: turkey.y + 8, width: turkey.width - 16, height: turkey.height - 12 };
}

// A hazard's hit box is inset from its drawing, so a one-pixel graze of a
// fence rail or an oven rim never costs a life: the jump must still clear it.
export function hazardHitBox(hazard) {
  if (hazard.kind === KIND_FENCE) {
    return { x: hazard.x + 6, y: hazard.y + 12, width: hazard.width - 12, height: hazard.height - 12 };
  }
  if (hazard.kind === KIND_OVEN) {
    return { x: hazard.x + 8, y: hazard.y + 14, width: hazard.width - 16, height: hazard.height - 14 };
  }
  if (hazard.kind === KIND_KNIFE) {
    return { x: hazard.x + 4, y: hazard.y + 4, width: hazard.width - 8, height: hazard.height - 4 };
  }
  return { x: hazard.x, y: hazard.y, width: hazard.width, height: hazard.height };
}

export function drawHazard(ctx, hazard, time) {
  const { x, y, width, height } = hazard;
  if (hazard.kind === KIND_OVEN) {
    // A black oven with a glowing door and a chimney: the kitchen's own trap.
    ctx.fillStyle = '#23232b';
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = '#3a3a46';
    ctx.fillRect(x - 4, y - 8, width + 8, 10);
    const flicker = 0.75 + Math.sin(time * 9 + x) * 0.25;
    ctx.fillStyle = `rgba(255, ${Math.floor(120 * flicker)}, 20, 0.95)`;
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height - 26, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height - 22, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0c8d0';
    ctx.fillRect(x + 10, y + 12, width - 20, 6);
    ctx.fillStyle = '#ff5a3c';
    ctx.beginPath();
    ctx.arc(x + width / 2, y + 16, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', x + width / 2, y - 14);
  } else if (hazard.kind === KIND_KNIFE) {
    if (hazard.warn > 0) {
      // A warning shadow and a falling whistle mark where the knife will land.
      ctx.fillStyle = 'rgba(217, 56, 43, 0.25)';
      ctx.beginPath();
      ctx.ellipse(x + width / 2, GROUND_Y + 6, 26, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9382b';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', x + width / 2, y + height + 24);
    }
    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate(hazard.spin * 0.15);
    ctx.fillStyle = '#dfe6ec';
    ctx.beginPath();
    ctx.moveTo(-7, -height / 2 + 14);
    ctx.lineTo(0, -height / 2 - 10);
    ctx.lineTo(7, -height / 2 + 14);
    ctx.lineTo(5, height / 2 - 16);
    ctx.lineTo(-5, height / 2 - 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(-5, height / 2 - 18, 10, 18);
    ctx.restore();
  } else if (hazard.kind === KIND_FENCE) {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x + 4, y + 8, 6, height - 8);
    ctx.fillRect(x + width - 10, y + 8, 6, height - 8);
    ctx.fillRect(x, y + 10, width, 7);
    ctx.fillRect(x, y + 28, width, 7);
    ctx.fillStyle = '#a8763e';
    ctx.fillRect(x + 2, y, width - 4, 6);
  } else if (hazard.kind === KIND_BALE) {
    // A hay bale: round, golden, the turkey's hiding place.
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b07f2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 2 - 8, height / 2 - 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 2 - 18, height / 2 - 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#7a4a21';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE', x + width / 2, y - 10);
  }
}
