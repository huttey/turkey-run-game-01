// Pickups: corn for score, a golden feather for a big bonus, and a rare slice
// of pumpkin pie that gives a life back. They bob in the air so they read as
// worth grabbing, and they drift with the world like everything else.
import { GROUND_Y } from './config.js';

export const KIND_CORN = 'corn';
export const KIND_FEATHER = 'feather';
export const KIND_PIE = 'pie';

export function makeCorn(x, y) {
  return { kind: KIND_CORN, x, y, width: 34, height: 40, active: true, bob: 0 };
}
export function makeFeather(x, y) {
  return { kind: KIND_FEATHER, x, y, width: 30, height: 40, active: true, bob: 0 };
}
export function makePie(x, y) {
  return { kind: KIND_PIE, x, y, width: 40, height: 30, active: true, bob: 0 };
}

export function pickupStep(pickup, scroll, dt, time) {
  pickup.x -= scroll * dt;
  pickup.bob = Math.sin(time * 4 + pickup.x * 0.02) * 5;
  return pickup.x + pickup.width > -40;
}

export function drawPickup(ctx, pickup) {
  const x = pickup.x + pickup.width / 2;
  const y = pickup.y + pickup.bob;
  if (pickup.kind === KIND_CORN) {
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.ellipse(x, y, 12, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c98a1d';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x - 8, y + i * 8);
      ctx.lineTo(x + 8, y + i * 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#5d8a3c';
    ctx.beginPath();
    ctx.moveTo(x, y + 16);
    ctx.lineTo(x - 8, y + 26);
    ctx.lineTo(x + 8, y + 26);
    ctx.closePath();
    ctx.fill();
  } else if (pickup.kind === KIND_FEATHER) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.5);
    ctx.fillStyle = '#f7c948';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c98a1d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 18);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#7a4a21';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+150', x, y - 26);
  } else {
    // Pumpkin pie slice on a plate.
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.ellipse(x, y + 12, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e07b2e';
    ctx.beginPath();
    ctx.moveTo(x - 16, y + 10);
    ctx.lineTo(x + 16, y + 10);
    ctx.lineTo(x, y - 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7c948';
    ctx.beginPath();
    ctx.arc(x, y - 12, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9382b';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+1 LIFE', x, y - 22);
  }
}
