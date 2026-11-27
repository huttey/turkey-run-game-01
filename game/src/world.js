// The world: the run's state, the stage director, the spawner, and the rules.
// One fixed step moves everything; the loop, the autopilot and the screenshot
// scenes all drive the same step, so a frame is always what a real game looks
// like. Events come back for sound and feedback.
import {
  ESCAPE_DISTANCE, GROUND_Y, HIDE_RADIUS, INVULN_SECONDS, LIVES_START,
  PX_PER_METRE, SCORE, STAGES, STEP,
} from './config.js';
import { createTurkey, turkeyReset, turkeyStep, turkeyHurt } from './turkey.js';
import { createFarmer, farmerReset, farmerStep, farmerHitLunge, farmerDashPush, farmerCornCalm } from './farmer.js';
import {
  KIND_BALE, KIND_FENCE, KIND_KNIFE, KIND_OVEN, boxesOverlap, drawHazard,
  hazardHitBox, hazardStep, makeBale, makeFence, makeKnife, makeOven, turkeyHitBox,
} from './hazards.js';
import {
  KIND_CORN, KIND_FEATHER, KIND_PIE, drawPickup, makeCorn, makeFeather,
  makePie, pickupStep,
} from './pickups.js';
import { makeRandom } from './random.js';
import { drawFarmer } from './farmer.js';
import { drawTurkey } from './turkey.js';
import { drawBackground } from './render.js';

export const EVENT_OVER = 1;
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export function createWorld(seed) {
  const world = {
    seed, random: makeRandom(seed), time: 0,
    distance: 0, score: 0, bonus: 0, lives: LIVES_START, best: 0,
    stageIndex: 0, stageName: STAGES[0].name, stageBanner: '', bannerUntil: 0,
    turkey: createTurkey(), farmer: createFarmer(),
    hazards: [], pickups: [], spawnTimer: 2.0,
    over: false, escaped: false, cause: '', screen: SCREEN_TITLE,
    hidingBale: null, shake: 0,
  };
  return world;
}

export function worldReset(world, seed) {
  const keepBest = world.best;
  Object.assign(world, createWorld(seed));
  world.best = keepBest;
}

function stageFor(distance) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (distance >= STAGES[i].from) return i;
  }
  return 0;
}

function spawnPattern(world) {
  const stage = STAGES[world.stageIndex];
  const r = world.random;
  const roll = r();
  const x = 1320 + r() * 240;
  if (roll < stage.knife) {
    world.hazards.push(makeKnife(420 + r() * 560, r));
  } else if (roll < stage.knife + stage.oven) {
    world.hazards.push(makeOven(x));
  } else if (roll < stage.knife + stage.oven + stage.fence) {
    world.hazards.push(makeFence(x));
    // Corn arcing over the fence, so a jump pays.
    for (let i = 0; i < 3; i += 1) world.pickups.push(makeCorn(x + 6 + i * 22, GROUND_Y - 150 - Math.abs(i - 1) * -22));
  } else if (roll < stage.knife + stage.oven + stage.fence + stage.bale) {
    world.hazards.push(makeBale(x));
  } else {
    for (let i = 0; i < 3; i += 1) world.pickups.push(makeCorn(x + i * 40, GROUND_Y - 90 - r() * 90));
  }
  if (r() < 0.03) world.pickups.push(makeFeather(1300 + r() * 200, GROUND_Y - 220 - r() * 120));
  if (r() < 0.05 && world.lives < LIVES_START) world.pickups.push(makePie(1300 + r() * 200, GROUND_Y - 120));
}

// One fixed step. `input` is { left, right, up, down, jump, dash } for this
// step. Returns an object of events for sound and feedback.
export function worldStep(world, input, dt) {
  const events = {
    jumped: false, flapped: false, dashed: false, hit: false,
    corn: false, feather: false, pie: false, stage: false,
    caught: false, escaped: false,
  };
  if (world.over) return events;
  world.time += dt;
  const stage = STAGES[world.stageIndex];
  const scroll = stage.speed;

  // The turkey moves, then the farmer gains on it.
  const turkeyEvents = turkeyStep(world.turkey, input, dt);
  events.jumped = turkeyEvents.jumped;
  events.flapped = turkeyEvents.flapped;
  events.dashed = turkeyEvents.dashed;
  if (events.dashed) farmerDashPush(world.farmer);

  // Hiding: the turkey ducks behind the nearest hay bale.
  world.hidingBale = null;
  if (world.turkey.hiding) {
    for (const hazard of world.hazards) {
      if (hazard.kind === KIND_BALE && hazard.active
        && Math.abs(hazard.x + hazard.width / 2 - (world.turkey.x + world.turkey.width / 2)) < HIDE_RADIUS) {
        world.hidingBale = hazard;
        world.turkey.hidden = true;
        break;
      }
    }
  }
  if (!world.hidingBale) world.turkey.hidden = false;

  if (farmerStep(world.farmer, world.turkey, dt, Boolean(world.hidingBale))) {
    world.over = true;
    world.escaped = false;
    world.cause = 'caught';
    world.screen = SCREEN_OVER;
    events.caught = true;
    return events;
  }

  // Distance and score tick with the scroll.
  world.distance += (scroll * dt) / PX_PER_METRE;
  world.score = Math.floor(world.distance) * SCORE.metre
    + world.bonus;
  const nextStage = stageFor(world.distance);
  if (nextStage !== world.stageIndex) {
    world.stageIndex = nextStage;
    world.stageName = STAGES[nextStage].name;
    world.stageBanner = STAGES[nextStage].name;
    world.bannerUntil = world.time + 2.2;
    events.stage = true;
  }

  // Spawn director.
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawnPattern(world);
    world.spawnTimer = STAGES[world.stageIndex].spawnGap * (0.8 + world.random() * 0.5);
  }

  // Hazards scroll, fall, and hit.
  const hitBox = turkeyHitBox(world.turkey);
  world.hazards = world.hazards.filter((hazard) => {
    const alive = hazardStep(hazard, scroll, dt, world.time);
    if (!alive || !hazard.active) return alive;
    if (hazard.kind === KIND_BALE) return true;
    if (world.turkey.invuln <= 0 && boxesOverlap(hitBox, hazardHitBox(hazard))) {
      world.lives -= 1;
      turkeyHurt(world.turkey);
      farmerHitLunge(world.farmer);
      world.shake = 0.35;
      events.hit = true;
      if (hazard.kind === KIND_KNIFE) hazard.active = false;
      if (world.lives <= 0) {
        world.over = true;
        world.escaped = false;
        world.cause = 'caught';
        world.screen = SCREEN_OVER;
        events.caught = true;
      }
      return hazard.kind !== KIND_KNIFE;
    }
    return true;
  });

  // Pickups drift and pay.
  world.pickups = world.pickups.filter((pickup) => {
    const alive = pickupStep(pickup, scroll, dt, world.time);
    if (!alive || !pickup.active) return alive;
    if (boxesOverlap(hitBox, pickup)) {
      pickup.active = false;
      if (pickup.kind === KIND_CORN) { world.bonus += SCORE.corn; farmerCornCalm(world.farmer); events.corn = true; }
      if (pickup.kind === KIND_FEATHER) { world.bonus += SCORE.feather; events.feather = true; }
      if (pickup.kind === KIND_PIE) {
        world.lives = Math.min(LIVES_START, world.lives + 1);
        events.pie = true;
      }
      return false;
    }
    return true;
  });

  if (world.shake > 0) world.shake -= dt;

  // Escape: the woods at 1000 m.
  if (world.distance >= ESCAPE_DISTANCE) {
    world.over = true;
    world.escaped = true;
    world.cause = 'escaped';
    world.screen = SCREEN_OVER;
    events.escaped = true;
    if (world.score > world.best) world.best = world.score;
  }
  if (world.over && world.score > world.best) world.best = world.score;
  return events;
}

// The world's bonus score, kept apart from distance so the HUD can show both.
export function worldBonus(world) {
  return world.bonus || 0;
}

export function drawWorld(ctx, world) {
  drawBackground(ctx, world);
  for (const hazard of world.hazards) {
    if (hazard === world.hidingBale) continue;
    drawHazard(ctx, hazard, world.time);
  }
  for (const pickup of world.pickups) drawPickup(ctx, pickup);
  drawTurkey(ctx, world.turkey, world.time);
  if (world.hidingBale) drawHazard(ctx, world.hidingBale, world.time);
  drawFarmer(ctx, world.farmer);
}
