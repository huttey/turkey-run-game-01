// Turkey Run: Thanksgiving Breakout — the loop and the screens. The game runs
// on a fixed step (1/60 s) so a run, a replay and a screenshot all play the
// same way. Title -> play -> caught or escaped, then restart.
import { STEP, VIEW } from './config.js';
import { attachInput, createInput, takePresses } from './input.js';
import {
  createAudio, playCaught, playCorn, playDash, playEscaped, playFeather,
  playFlap, playHit, playJump, playPie, playStage,
} from './audio.js';
import { createWorld, drawWorld, worldReset, worldStep } from './world.js';
import { drawHud, drawOver, drawTitle } from './hud.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 1) || 1;

const input = createInput();
attachInput(input, window);
const audio = createAudio();
const world = createWorld(seed);

let screen = 'title';
let paused = false;
let best = 0;
let pendingJump = false;
let pendingDash = false;
let accumulator = 0;
let lastTime = 0;

function setStatus(text) {
  if (statusLine) statusLine.textContent = text;
}

function startRun() {
  worldReset(world, (Math.random() * 2147483647) | 0);
  world.best = best;
  screen = 'play';
  setStatus('Running! Dodge the oven and the knives, grab the corn, outrun the farmer.');
}

function backToTitle() {
  worldReset(world, seed);
  world.best = best;
  screen = 'title';
  setStatus('Turkey Run. Press space or click to run.');
}

function handlePresses() {
  for (const press of takePresses(input)) {
    if (press.name === 'mute') {
      audio.muted = !audio.muted;
      continue;
    }
    if (press.name === 'pause' && screen === 'play') {
      paused = !paused;
      continue;
    }
    if (press.name === 'jump') {
      pendingJump = true;
      if (screen === 'title' || screen === 'over') startRun();
    }
    if (press.name === 'dash') pendingDash = true;
    if (press.name === 'start' || press.name === 'restart') {
      if (screen === 'title' || screen === 'over') startRun();
    }
  }
}

function stepOnce() {
  const stepInput = {
    left: input.left, right: input.right, up: input.up, down: input.down,
    jump: pendingJump, dash: pendingDash,
  };
  pendingJump = false;
  pendingDash = false;
  const events = worldStep(world, stepInput, STEP);
  if (events.jumped) playJump(audio);
  if (events.flapped) playFlap(audio);
  if (events.dashed) playDash(audio);
  if (events.corn) playCorn(audio);
  if (events.feather) playFeather(audio);
  if (events.pie) playPie(audio);
  if (events.hit) playHit(audio);
  if (events.stage) playStage(audio);
  if (events.caught) {
    playCaught(audio);
    screen = 'over';
    best = Math.max(best, world.score);
    setStatus(`Caught! Score ${world.score}. Press R or click to run again.`);
  }
  if (events.escaped) {
    playEscaped(audio);
    screen = 'over';
    best = Math.max(best, world.score);
    setStatus(`Escaped! Score ${world.score}. Press R or click to run again.`);
  }
}

function draw() {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 8 * world.shake, (Math.random() - 0.5) * 8 * world.shake);
  }
  drawWorld(ctx, world);
  if (screen === 'play') drawHud(ctx, world);
  else if (screen === 'title') drawTitle(ctx, world);
  else if (screen === 'over') drawOver(ctx, world);
  if (paused && screen === 'play') {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED — PRESS P TO RUN ON', VIEW.width / 2, VIEW.height / 2);
  }
  ctx.restore();
}

function frame(now) {
  requestAnimationFrame(frame);
  handlePresses();
  if (screen === 'play' && !paused) {
    if (!lastTime) lastTime = now;
    accumulator += Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    let guard = 0;
    while (accumulator >= STEP && guard < 5) {
      stepOnce();
      accumulator -= STEP;
      guard += 1;
      if (screen !== 'play') { accumulator = 0; break; }
    }
  } else {
    lastTime = now;
    // The title screen's world keeps ambling so it never looks dead.
    if (screen === 'title') world.time += 1 / 60;
  }
  draw();
}

if (shotName) {
  // Screenshot mode: stage the named scene once and draw one frame. The
  // frame is a real render of the game's own code in that state.
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  best = staged.best;
  world.best = best;
  draw();
  document.title = `Turkey Run — ${shotName}`;
} else {
  setStatus('Turkey Run. Press space or click to run.');
  requestAnimationFrame(frame);
}
