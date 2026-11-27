// The farmer: the chaser. He is a pressure meter, not a timer. His `pressure`
// (0 to 1) rises when the turkey dawdles, drifts left or is hit, and falls
// when it dashes, grabs corn or hides in the hay. His screen position follows
// the pressure: far off-screen left when it is low, right behind the turkey
// when it is high. At pressure 1 he catches the turkey and the run is over.
// While the turkey hides he searches — pacing, looking around, losing the
// trail — which is why hiding works.
import { FARMER, GROUND_Y } from './config.js';

export function createFarmer() {
  return {
    x: -160, y: GROUND_Y - FARMER.height,
    width: FARMER.width, height: FARMER.height,
    pressure: 0, searching: 0, searchPhase: 0, runPhase: 0, caught: false,
  };
}

export function farmerReset(farmer) {
  Object.assign(farmer, createFarmer());
}

// One step. `turkey` is the player, `dt` the step, `hiding` whether the
// turkey is ducked behind a hay bale. Returns true when the farmer catches it.
export function farmerStep(farmer, turkey, dt, hiding) {
  farmer.runPhase += dt * 9;
  if (farmer.searching > 0) {
    farmer.searching -= dt;
    farmer.searchPhase += dt * 2;
    farmer.pressure = Math.max(0, farmer.pressure - 0.15 * dt);
  } else if (hiding) {
    farmer.searching = FARMER.hidePause;
  } else {
    // The trail goes cold slowly when the turkey runs well, and hot fast
    // when it dawdles or drifts back toward him.
    farmer.pressure += 0.02 * dt;
    if (turkey.vx < 0) farmer.pressure += 0.10 * dt;
    if (turkey.vx > 0) farmer.pressure -= 0.04 * dt;
  }
  if (farmer.pressure < 0) farmer.pressure = 0;
  if (farmer.pressure > 1) farmer.pressure = 1;
  // Position follows pressure: gap 300 px when calm, 60 px when caught up.
  const gap = 300 - farmer.pressure * 240;
  const targetX = turkey.x - gap - farmer.width;
  farmer.x += (targetX - farmer.x) * Math.min(1, dt * 6);
  if (farmer.searching > 0) farmer.x += Math.sin(farmer.searchPhase) * 14 * dt;
  if (farmer.pressure >= 1) {
    farmer.caught = true;
    return true;
  }
  return false;
}

export function farmerHitLunge(farmer) {
  farmer.pressure = Math.min(1, farmer.pressure + 0.15);
}

export function farmerDashPush(farmer) {
  farmer.pressure = Math.max(0, farmer.pressure - 0.22);
}

export function farmerCornCalm(farmer) {
  farmer.pressure = Math.max(0, farmer.pressure - 0.02);
}

export function drawFarmer(ctx, farmer) {
  const x = farmer.x;
  const y = farmer.y;
  const w = farmer.width;
  const h = farmer.height;
  const legSwing = Math.sin(farmer.runPhase) * 7;
  const searching = farmer.searching > 0;

  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  // Legs: blue overalls.
  ctx.strokeStyle = '#2f4d8f';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-8, 18);
  ctx.lineTo(-8 + legSwing, 46);
  ctx.moveTo(8, 18);
  ctx.lineTo(8 - legSwing, 46);
  ctx.stroke();
  // Body: red plaid shirt.
  ctx.fillStyle = '#b83226';
  ctx.fillRect(-20, -18, 40, 40);
  ctx.strokeStyle = '#7d1f16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, -6); ctx.lineTo(20, -6);
  ctx.moveTo(-20, 8); ctx.lineTo(20, 8);
  ctx.moveTo(-6, -18); ctx.lineTo(-6, 22);
  ctx.moveTo(8, -18); ctx.lineTo(8, 22);
  ctx.stroke();
  // Overalls straps.
  ctx.strokeStyle = '#2f4d8f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-12, -18); ctx.lineTo(-12, 2);
  ctx.moveTo(12, -18); ctx.lineTo(12, 2);
  ctx.stroke();
  // Pitchfork in hand.
  ctx.save();
  ctx.translate(26, -6);
  ctx.rotate(0.35);
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 34); ctx.lineTo(0, -34);
  ctx.stroke();
  ctx.strokeStyle = '#c0c8d0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, -34); ctx.lineTo(-8, -46);
  ctx.moveTo(0, -34); ctx.lineTo(0, -48);
  ctx.moveTo(8, -34); ctx.lineTo(8, -46);
  ctx.stroke();
  ctx.restore();
  // Head and straw hat.
  ctx.fillStyle = '#f0c08a';
  ctx.beginPath();
  ctx.arc(0, -32, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(0, -42, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b64f';
  ctx.beginPath();
  ctx.ellipse(0, -46, 13, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eyes: angry when closing in, puzzled while searching.
  ctx.fillStyle = '#1a1a1a';
  if (searching) {
    ctx.beginPath();
    ctx.arc(-5, -34, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(6, -34, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -24, 5, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-9, -38); ctx.lineTo(-2, -35); ctx.lineTo(-9, -33);
    ctx.moveTo(11, -38); ctx.lineTo(4, -35); ctx.lineTo(11, -33);
    ctx.fill();
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -22); ctx.lineTo(8, -22);
    ctx.stroke();
  }
  ctx.restore();
}
