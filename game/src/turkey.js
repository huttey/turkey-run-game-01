// The turkey: the player. Runs on its own feet, jumps, flaps once mid-air, dashes
// in a burst, and ducks into hay. Drawn as one plump bird, all canvas shapes.
import { GROUND_Y, INVULN_SECONDS, TURKEY } from './config.js';

export function createTurkey() {
  return {
    x: TURKEY.x, y: GROUND_Y - TURKEY.height,
    width: TURKEY.width, height: TURKEY.height,
    vx: 0, vy: 0, onGround: true, flapsLeft: TURKEY.flaps,
    dashTime: 0, dashCooldown: 0, dashing: false,
    hiding: false, hidden: false, invuln: 0, runPhase: 0, facing: 1,
  };
}

export function turkeyReset(turkey) {
  Object.assign(turkey, createTurkey());
}

// One physics step. `input` is { left, right, jump, dash, down } for this step.
// Returns events: { jumped, flapped, dashed, hidden } for sound and feedback.
export function turkeyStep(turkey, input, dt) {
  const events = { jumped: false, flapped: false, dashed: false, hidden: false };
  const speed = TURKEY.runSpeed;
  turkey.vx = 0;
  if (input.left) { turkey.vx -= speed; turkey.facing = -1; }
  if (input.right) { turkey.vx += speed; turkey.facing = 1; }
  turkey.x += turkey.vx * dt;
  if (turkey.x < 110) turkey.x = 110;
  if (turkey.x > 540) turkey.x = 540;

  if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;
  if (input.dash && turkey.dashCooldown <= 0 && !turkey.dashing) {
    turkey.dashing = true;
    turkey.dashTime = TURKEY.dashTime;
    turkey.dashCooldown = TURKEY.dashCooldown;
    events.dashed = true;
  }
  if (turkey.dashing) {
    turkey.dashTime -= dt;
    turkey.x += TURKEY.dashSpeed * turkey.facing * dt;
    if (turkey.x < 110) turkey.x = 110;
    if (turkey.x > 540) turkey.x = 540;
    if (turkey.dashTime <= 0) turkey.dashing = false;
  }

  if (input.jump) {
    if (turkey.onGround) {
      turkey.vy = -TURKEY.jumpSpeed;
      turkey.onGround = false;
      turkey.flapsLeft = TURKEY.flaps;
      events.jumped = true;
    } else if (turkey.flapsLeft > 0) {
      turkey.vy = -TURKEY.flapSpeed;
      turkey.flapsLeft -= 1;
      events.flapped = true;
    }
  }
  turkey.vy += TURKEY.gravity * dt;
  if (turkey.vy > TURKEY.maxFall) turkey.vy = TURKEY.maxFall;
  turkey.y += turkey.vy * dt;
  if (turkey.y >= GROUND_Y - turkey.height) {
    turkey.y = GROUND_Y - turkey.height;
    turkey.vy = 0;
    turkey.onGround = true;
    turkey.flapsLeft = TURKEY.flaps;
  } else {
    turkey.onGround = false;
  }

  turkey.hiding = Boolean(input.down) && turkey.onGround;
  if (turkey.invuln > 0) turkey.invuln -= dt;
  turkey.runPhase += dt * (turkey.onGround ? 11 : 4);
  return events;
}

export function turkeyHurt(turkey) {
  turkey.invuln = INVULN_SECONDS;
}

export function drawTurkey(ctx, turkey, time) {
  const blink = turkey.invuln > 0 && Math.floor(time * 14) % 2 === 0;
  if (blink) return; // flash while invulnerable, so a hit reads at once
  const x = turkey.x;
  const y = turkey.y;
  const w = turkey.width;
  const h = turkey.height;
  const bob = turkey.onGround ? Math.sin(turkey.runPhase) * 2 : 0;
  const dash = turkey.dashing;

  ctx.save();
  ctx.translate(x + w / 2, y + h / 2 + bob);
  if (turkey.facing < 0) ctx.scale(-1, 1);
  if (dash) ctx.rotate(-0.12);

  // Fanned tail feathers.
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.34);
    ctx.beginPath();
    ctx.ellipse(-w * 0.42, -h * 0.1, 7, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c98a3d';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.34);
    ctx.beginPath();
    ctx.ellipse(-w * 0.42, -h * 0.22, 3.5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(0, 4, w * 0.42, h * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9c6228';
  ctx.beginPath();
  ctx.ellipse(2, 8, w * 0.3, h * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  const wingFlap = turkey.onGround ? Math.sin(turkey.runPhase) * 0.25 : -0.9;
  ctx.save();
  ctx.translate(-4, -2);
  ctx.rotate(wingFlap);
  ctx.fillStyle = '#5d3a17';
  ctx.beginPath();
  ctx.ellipse(-6, 4, 16, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Head, beak, wattle, eye.
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.arc(w * 0.34, -h * 0.34, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(w * 0.34 + 10, -h * 0.36);
  ctx.lineTo(w * 0.34 + 26, -h * 0.30);
  ctx.lineTo(w * 0.34 + 10, -h * 0.26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9382b';
  ctx.beginPath();
  ctx.ellipse(w * 0.34 + 12, -h * 0.22, 4, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(w * 0.34 + 5, -h * 0.38, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 4;
  const legSwing = turkey.onGround ? Math.sin(turkey.runPhase) * 8 : 4;
  ctx.beginPath();
  ctx.moveTo(-8, h * 0.38);
  ctx.lineTo(-8 + legSwing, h * 0.5 + 2);
  ctx.moveTo(8, h * 0.38);
  ctx.lineTo(8 - legSwing, h * 0.5 + 2);
  ctx.stroke();
  ctx.restore();
}
