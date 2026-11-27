// The scenery: a parallax autumn farm that changes with the stage — farmyard,
// barn, kitchen, then the woods. Everything is drawn shapes, no images, so
// the game loads offline and the palette stays one autumn story.
import { GROUND_Y, VIEW } from './config.js';

const SKIES = [
  { top: '#f7b733', mid: '#fbe3a1', ground: '#c98a3d' }, // farmyard: golden morning
  { top: '#e88f3a', mid: '#f6cf8f', ground: '#a8763e' }, // barn: late afternoon
  { top: '#7a3b2e', mid: '#c96a3f', ground: '#6b4a2f' }, // kitchen: warm, fire-lit
  { top: '#2f5d3a', mid: '#7fae72', ground: '#4a7a3f' }, // woods: green freedom
];

function sky(ctx, stage) {
  const colours = SKIES[stage];
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, colours.top);
  grad.addColorStop(0.55, colours.mid);
  grad.addColorStop(1, colours.ground);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function sun(ctx, time) {
  const x = 1080 + Math.sin(time * 0.05) * 20;
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ctx.beginPath();
  ctx.arc(x, 110, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(x, 110, 46, 0, Math.PI * 2);
  ctx.fill();
}

function clouds(ctx, distance) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    const x = ((i * 340 - distance * 12) % 1400 + 1400) % 1400 - 60;
    const y = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(x, y, 70, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 44, y + 6, 50, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function barn(ctx, distance, stage) {
  if (stage > 1) return;
  const x = 900 - ((distance * 30) % 1600);
  ctx.fillStyle = '#a8342a';
  ctx.fillRect(x, 380, 220, 240);
  ctx.fillStyle = '#7d241d';
  ctx.beginPath();
  ctx.moveTo(x - 12, 382);
  ctx.lineTo(x + 110, 300);
  ctx.lineTo(x + 232, 382);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e3c6';
  ctx.fillRect(x + 80, 480, 60, 140);
  ctx.strokeStyle = '#7d241d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 80, 480); ctx.lineTo(x + 140, 620);
  ctx.moveTo(x + 140, 480); ctx.lineTo(x + 80, 620);
  ctx.stroke();
}

function trees(ctx, distance, stage) {
  const count = stage === 3 ? 9 : 5;
  for (let i = 0; i < count; i += 1) {
    const x = ((i * 260 + 120 - distance * 55) % 1500 + 1500) % 1500 - 100;
    const green = stage === 3 ? '#2f5d3a' : '#7a8a3c';
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(x + 18, 520, 14, 100);
    ctx.fillStyle = green;
    ctx.beginPath();
    ctx.arc(x + 25, 480, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 15, 510, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 62, 510, 34, 0, Math.PI * 2);
    ctx.fill();
    if (stage !== 3) {
      ctx.fillStyle = '#e07b2e';
      ctx.beginPath();
      ctx.arc(x + 10, 460, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 44, 500, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - 8, 500, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function fences(ctx, distance) {
  ctx.fillStyle = '#8a5a2b';
  for (let x = -((distance * 50) % 90); x < VIEW.width; x += 90) {
    ctx.fillRect(x, 580, 6, 40);
    ctx.fillRect(x + 45, 580, 6, 40);
  }
  ctx.fillRect(0, 588, VIEW.width, 6);
  ctx.fillRect(0, 606, VIEW.width, 6);
}

function ground(ctx, stage) {
  const colours = SKIES[stage];
  ctx.fillStyle = colours.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 6);
  // Scattered autumn leaves.
  ctx.fillStyle = '#e07b2e';
  for (let i = 0; i < 12; i += 1) {
    const x = (i * 113 + 40) % VIEW.width;
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 24 + (i % 3) * 22, 8, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function kitchenWall(ctx, stage) {
  if (stage !== 2) return;
  // The kitchen stage: a warm wall with a window and hanging pans behind the run.
  ctx.fillStyle = 'rgba(122, 59, 46, 0.35)';
  ctx.fillRect(0, 0, VIEW.width, 300);
  ctx.fillStyle = '#f2e3c6';
  ctx.fillRect(90, 90, 150, 130);
  ctx.fillStyle = '#a8c8e0';
  ctx.fillRect(100, 100, 130, 110);
  ctx.strokeStyle = '#7a3b2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(165, 100); ctx.lineTo(165, 210);
  ctx.moveTo(100, 155); ctx.lineTo(230, 155);
  ctx.stroke();
  ctx.fillStyle = '#3a3a46';
  for (let i = 0; i < 3; i += 1) {
    const x = 980 + i * 70;
    ctx.beginPath();
    ctx.arc(x, 130, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 2, 108, 4, 24);
  }
}

export function drawBackground(ctx, world) {
  const stage = world.stageIndex;
  sky(ctx, stage);
  sun(ctx, world.time);
  clouds(ctx, world.distance);
  barn(ctx, world.distance, stage);
  trees(ctx, world.distance, stage);
  kitchenWall(ctx, stage);
  fences(ctx, world.distance);
  ground(ctx, stage);
}
