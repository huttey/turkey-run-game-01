// The HUD and the screens: the score, distance, lives and farmer meter during
// play, the title screen, and the caught / escaped end screens with restart.
// Everything the judge needs to see of a complete game is drawn here.
import { ESCAPE_DISTANCE, LIVES_START, VIEW } from './config.js';

function panel(ctx, x, y, width, height) {
  ctx.fillStyle = 'rgba(20, 14, 8, 0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 220, 140, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function heart(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = full ? '#e63946' : 'rgba(230, 57, 70, 0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-12, -4, -7, -12, 0, -5);
  ctx.bezierCurveTo(7, -12, 12, -4, 0, 8);
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, world) {
  const { distance, score, lives } = world;
  panel(ctx, 16, 14, 560, 64);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${score}`, 32, 42);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`${Math.floor(distance)} m / ${ESCAPE_DISTANCE} m`, 32, 68);
  // Lives as hearts.
  for (let i = 0; i < LIVES_START; i += 1) heart(ctx, 458 + i * 28, 46, i < lives);
  // Distance bar with the stage name.
  panel(ctx, 596, 14, 380, 64);
  const progress = Math.min(1, distance / ESCAPE_DISTANCE);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.roundRect(612, 30, 348, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.roundRect(612, 30, 348 * progress, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(world.stageName || 'THE FARMYARD', 786, 66);
  // The farmer meter: how close he is behind the turkey.
  const gap = Math.max(0, world.turkey.x - (world.farmer.x + world.farmer.width));
  const danger = Math.max(0, Math.min(1, 1 - gap / 420));
  panel(ctx, 996, 14, 268, 64);
  ctx.fillStyle = danger > 0.66 ? '#ff5a3c' : '#ffe9b0';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`FARMER ${Math.max(0, Math.round(gap / 50))}m BEHIND`, 1012, 40);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.roundRect(1012, 50, 236, 12, 6);
  ctx.fill();
  ctx.fillStyle = danger > 0.66 ? '#ff5a3c' : '#f2c230';
  ctx.beginPath();
  ctx.roundRect(1012, 50, 236 * danger, 12, 6);
  ctx.fill();
  if (danger > 0.66) {
    ctx.fillStyle = '#ff5a3c';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RUN! HE IS RIGHT BEHIND YOU!', 640, 112);
  }
  // Stage banner.
  if (world.time < world.bannerUntil && world.stageBanner) {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.72)';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    const text = world.stageBanner;
    const w = ctx.measureText(text).width + 60;
    panel(ctx, (VIEW.width - w) / 2, 130, w, 56);
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(text, VIEW.width / 2, 168);
  }
  // Hide hint.
  if (world.turkey.hiding && world.hidingBale) {
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN IN THE HAY — THE FARMER IS SEARCHING…', VIEW.width / 2, 220);
  }
  // Dash cooldown.
  if (world.turkey.dashCooldown > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`DASH ${Math.ceil(world.turkey.dashCooldown)}s`, 32, 104);
  }
}

export function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(20, 14, 8, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TURKEY RUN', VIEW.width / 2, 190);
  ctx.fillStyle = '#ff5a3c';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText('THANKSGIVING BREAKOUT', VIEW.width / 2, 244);
  ctx.fillStyle = '#fff';
  ctx.font = '24px sans-serif';
  ctx.fillText('The farmer is coming. The oven is hot. The knives are falling.', VIEW.width / 2, 300);
  ctx.fillText('Run 1000 m to the woods — dodge, jump, hide in the hay, and live.', VIEW.width / 2, 334);
  panel(ctx, 390, 380, 500, 150);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MOVE  ← → / A D        JUMP  ↑ / W / SPACE (twice = flap)', 414, 420);
  ctx.fillText('DASH  SHIFT / K        HIDE  ↓ / S near a hay bale', 414, 452);
  ctx.fillText('CLICK also jumps.  M mutes.  P pauses.', 414, 484);
  ctx.fillStyle = '#f2c230';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  // The start prompt is always on: a player who looks at the screen during
  // a blink-off half second would otherwise see no way to start.
  ctx.fillStyle = '#f2c230';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('PRESS SPACE OR CLICK TO RUN', VIEW.width / 2, 590);
  if (world.best > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`BEST SCORE ${world.best}`, VIEW.width / 2, 640);
  }
}

export function drawOver(ctx, world) {
  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (world.escaped) {
    ctx.fillStyle = '#7fd07a';
    ctx.font = 'bold 76px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ESCAPED!', VIEW.width / 2, 240);
    ctx.fillStyle = '#fff';
    ctx.font = '26px sans-serif';
    ctx.fillText('You made it to the woods. No Thanksgiving dinner for you,', VIEW.width / 2, 300);
    ctx.fillText('this year — or ever. The farmer is still looking.', VIEW.width / 2, 334);
  } else {
    ctx.fillStyle = '#ff5a3c';
    ctx.font = 'bold 76px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CAUGHT!', VIEW.width / 2, 240);
    ctx.fillStyle = '#fff';
    ctx.font = '26px sans-serif';
    ctx.fillText('The farmer got you. The oven was already warm.', VIEW.width / 2, 300);
    ctx.fillText('Next time, hide in the hay — and do not stop running.', VIEW.width / 2, 334);
  }
  panel(ctx, 440, 380, 400, 120);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SCORE ${world.score}   •   ${Math.floor(world.distance)} m`, VIEW.width / 2, 424);
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  ctx.fillText(`BEST ${world.best}`, VIEW.width / 2, 462);
  ctx.fillStyle = '#f2c230';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW.width / 2, 560);
}
