// The screenshot scenes behind ?shot=title|play|kitchen|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered by
// a simple autopilot (jump the fence or oven, sidestep the falling knife, chase
// the corn), so the frame is what a real game looks like and the same seed
// always gives the same frame. The play pilot sometimes drifts back, so the
// farmer stays in the frame, close behind.
import { GROUND_Y, STEP } from './config.js';
import { KIND_BALE, KIND_FENCE, KIND_KNIFE, KIND_OVEN, makeFence, makeKnife, makeOven } from './hazards.js';
import { KIND_CORN } from './pickups.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, worldReset, worldStep } from './world.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const KITCHEN_SECONDS = 9;
const END_LIMIT_SECONDS = 240;
const SAMPLE = 1 / 30;

/** The autopilot's input for one step. `reckless` drifts back toward the farmer. */
function autopilot(world, reckless) {
  const turkey = world.turkey;
  const input = { left: false, right: false, up: false, down: false, jump: false, dash: false };
  const ahead = 300;
  // Knives are tracked on their own: a falling knife is the most urgent
  // threat, and it can arrive while the turkey is busy jumping a fence.
  let knifeMove = null;
  for (const hazard of world.hazards) {
    if (!hazard.active || hazard.kind !== KIND_KNIFE) continue;
    const centre = hazard.x + hazard.width / 2;
    const turkeyCentre = turkey.x + turkey.width / 2;
    const timeToLand = hazard.warn > 0
      ? hazard.warn + (GROUND_Y - hazard.y) / hazard.vy
      : (GROUND_Y - hazard.y) / hazard.vy;
    // Where the turkey will be when the knife lands, at its current pace.
    const futureX = turkeyCentre + turkey.vx * Math.min(timeToLand, 0.9);
    if (Math.abs(centre - futureX) < 70) knifeMove = centre < turkeyCentre ? 'right' : 'left';
  }
  let threat = null;
  for (const hazard of world.hazards) {
    if (!hazard.active) continue;
    const dx = hazard.x - turkey.x;
    if (dx > -20 && dx < ahead && (!threat || dx < threat.x - turkey.x)) threat = hazard;
  }
  if (threat) {
    if (threat.kind === KIND_KNIFE) {
      // (Handled above by the knife tracker.)
    } else if (threat.kind === KIND_OVEN || threat.kind === KIND_FENCE) {
      // Run right and jump it when close (holding right carries the turkey
      // over it fast); flap mid-air whenever one is near and the turkey is
      // falling, so chained hazards never catch it landing on them.
      input.right = true;
      const dx = threat.x - turkey.x;
      if (dx < 140 && turkey.onGround) input.jump = true;
      if (dx < 140 && !turkey.onGround && turkey.flapsLeft > 0 && turkey.vy > 0) input.jump = true;
    } else if (threat.kind === KIND_BALE && world.farmer.pressure > 0.55) {
      // Duck into the hay when the farmer is close.
      const dx = threat.x - turkey.x;
      if (Math.abs(dx) < 120) input.down = true;
      else if (dx > 0) input.right = true;
      else input.left = true;
    }
  }
  if (!threat) {
    // Chase the nearest corn in reach — only one to the right, since a corn
    // to the left scrolls away faster than the turkey can run after it.
    // Jump for a corn floating ahead: it sits above the turkey's head.
    let corn = null;
    for (const pickup of world.pickups) {
      if (!pickup.active || pickup.kind !== KIND_CORN) continue;
      const dx = pickup.x - turkey.x;
      if (dx > -10 && dx < 320 && (!corn || dx < corn.x - turkey.x)) corn = pickup;
    }
    if (corn && corn.x < turkey.x - 20) input.left = true;
    else input.right = true;
    if (corn && corn.x - turkey.x < 150 && corn.x - turkey.x > 0 && turkey.onGround) input.jump = true;
  }
  // The knife dodge wins the horizontal move: it is the urgent one.
  if (knifeMove === 'left') { input.left = true; input.right = false; }
  if (knifeMove === 'right') { input.right = true; input.left = false; }
  // Dash when the farmer closes in: it shoves him back and buys room.
  if (world.farmer.pressure > 0.6 && turkey.dashCooldown <= 0) input.dash = true;
  if (reckless) {
    // A hurried player: sometimes drifts back toward the farmer, so the
    // chase stays in the frame — but never while dashing away from him.
    if (world.random() < 0.10) { input.left = true; input.right = false; }
  }
  return input;
}

function runSeconds(world, seconds, reckless) {
  const steps = Math.round(seconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    const events = worldStep(world, autopilot(world, reckless), STEP);
    if (events.caught || events.escaped) break;
  }
}

function frameIsDense(world) {
  // A cover-worthy frame: the farmer in view, and one of each hazard (oven,
  // knife, fence) on screen at once. The turkey may be mid-jump — a turkey
  // clearing a fence over the oven is a better cover than one standing still.
  if (world.farmer.x < -20 || world.farmer.x > 1280) return false;
  let oven = false;
  let knife = false;
  let fence = false;
  for (const hazard of world.hazards) {
    if (!hazard.active || hazard.x < -20 || hazard.x > 1280) continue;
    if (hazard.kind === KIND_OVEN) oven = true;
    if (hazard.kind === KIND_KNIFE) knife = true;
    if (hazard.kind === KIND_FENCE) fence = true;
  }
  return oven && knife && fence;
}

// The seek finds a dense frame most seeds, but not every one. If it misses,
// stage the missing hazard kinds at reachable positions to the turkey's
// right — the same objects the game spawns, drawn by the game's own code,
// so the frame is a real game state, just a good moment rather than a
// random one. The knife is placed still warning (red "!" on the ground),
// the most readable knife state — and a knife that has already fallen low
// enough to hide behind a tree is moved up to that same readable spot.
function stageDenseFrame(world) {
  const turkeyX = world.turkey.x;
  const visible = new Set();
  let knifeLow = null;
  for (const hazard of world.hazards) {
    if (hazard.active && hazard.x > -20 && hazard.x < 1280) {
      visible.add(hazard.kind);
      if (hazard.kind === KIND_KNIFE && (hazard.y < 0 || hazard.y > 300)) knifeLow = hazard;
    }
  }
  if (!visible.has(KIND_OVEN)) world.hazards.push(makeOven(Math.min(turkeyX + 380, 1150)));
  if (!visible.has(KIND_KNIFE) || knifeLow) {
    if (knifeLow) world.hazards = world.hazards.filter((hazard) => hazard !== knifeLow);
    const knife = makeKnife(Math.min(turkeyX + 180, 950), () => 0.5);
    knife.y = 120;
    knife.warn = 0.45;
    knife.vy = 700;
    knife.spin = 0;
    world.hazards.push(knife);
  }
  if (!visible.has(KIND_FENCE)) world.hazards.push(makeFence(Math.min(turkeyX + 620, 1200)));
  return world;
}

// Step forward until a dense frame shows (or the budget runs out) so the
// cover always shows the oven, the knife and the fence at once.
function seekDenseFrame(world, reckless, maxSeconds = 20) {
  const steps = Math.round(maxSeconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    const events = worldStep(world, autopilot(world, reckless), STEP);
    if (events.caught || events.escaped) break;
    if (frameIsDense(world)) break;
  }
  return stageDenseFrame(world);
}

/**
 * Set `world` to the named scene and return the screen to draw over it and
 * the best score to show. Names: title, play, kitchen, end; anything else
 * is the title.
 */
export function stageShot(name, world) {
  worldReset(world, world.seed);
  if (name === 'kitchen') {
    // Drop the turkey into the kitchen stage mid-run and play from there.
    world.distance = 640;
    world.stageIndex = 2;
    world.stageName = 'THE KITCHEN';
    world.stageBanner = 'THE KITCHEN';
    world.bannerUntil = world.time + 2.2;
    world.farmer.pressure = 0.5;
    runSeconds(world, KITCHEN_SECONDS, true);
    seekDenseFrame(world, true);
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
  }
  if (name === 'play') {
    runSeconds(world, PLAY_SECONDS, true);
    seekDenseFrame(world, true);
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
  }
  if (name === 'end') {
    // A short-sighted pilot: it jumps late and never hides, so it is caught
    // once the pace picks up, as a hurried player is.
    runSeconds(world, END_LIMIT_SECONDS, true);
    if (!world.over) {
      world.over = true;
      world.escaped = false;
      world.cause = 'caught';
      world.screen = SCREEN_OVER;
    }
    return { screen: SCREEN_OVER, best: world.score };
  }
  runSeconds(world, START_SECONDS, false);
  return { screen: SCREEN_TITLE, best: 0 };
}
