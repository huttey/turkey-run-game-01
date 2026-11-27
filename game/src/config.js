// Tuning for Turkey Run: Thanksgiving Breakout. Every number that shapes how the
// game feels lives here, so the run can be re-tuned without touching the rules.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 620;
export const STEP = 1 / 60;

// The run: distance is in metres, 50 pixels to a metre. Escape at 1000 m.
export const ESCAPE_DISTANCE = 1000;
export const PX_PER_METRE = 50;

// Stages, by distance. Each one changes the backdrop, the hazards and the pace.
export const STAGES = [
  { name: 'THE FARMYARD', from: 0, to: 300, speed: 250, spawnGap: 1.45, knife: 0.18, oven: 0.10, fence: 0.34, bale: 0.16, corn: 0.42 },
  { name: 'THE BARN', from: 300, to: 600, speed: 300, spawnGap: 1.15, knife: 0.26, oven: 0.12, fence: 0.30, bale: 0.14, corn: 0.40 },
  { name: 'THE KITCHEN', from: 600, to: 900, speed: 350, spawnGap: 0.95, knife: 0.38, oven: 0.26, fence: 0.22, bale: 0.12, corn: 0.38 },
  { name: 'THE WOODS', from: 900, to: 1000, speed: 380, spawnGap: 0.95, knife: 0.28, oven: 0.08, fence: 0.26, bale: 0.18, corn: 0.44 },
];

export const TURKEY = {
  x: 280, width: 64, height: 58,
  runSpeed: 210, // how fast the turkey moves left/right on its own feet
  jumpSpeed: 900, flapSpeed: 640, gravity: 2000, flaps: 2,
  maxFall: 900, dashSpeed: 640, dashTime: 0.22, dashCooldown: 2.6,
};

export const FARMER = {
  width: 58, height: 96, catchGap: 46,
  baseAdvance: 26, // px per second he gains when the turkey dawdles
  hitLunge: 64, // how far he jumps forward when the turkey is hit
  dashPushback: 150, // how far a dash shoves him back
  hidePause: 2.2, // seconds he stops while the turkey hides in hay
};

export const SCORE = { corn: 50, feather: 150, metre: 1 };
export const LIVES_START = 4;
export const INVULN_SECONDS = 2.0;
export const HIDE_RADIUS = 90;
