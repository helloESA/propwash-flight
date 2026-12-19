// PROPWASH data: sorties, biplanes, refits, feats. All counts in the
// entry title are read from these tables, so the claim stays honest.
export const SORTIES = [
  { name: "First Swath", goal: "Spray rows 1-5 through every gate", verb: "SPRAY",
    gates: 6, wind: 6, tank: 100, fuel: 100, light: "day",
    brief: "Learn the drift. Aim upwind of the rows, spray through the gates, land on RWY 27." },
  { name: "Seed Rows", goal: "Seed 8 straight rows, no gaps", verb: "SEED",
    gates: 8, wind: 9, tank: 90, fuel: 95, light: "day",
    brief: "Precision seeding. A broken row is a bare row in spring." },
  { name: "Orchard Low", goal: "Pollinate low and slow, never stall", verb: "POLLINATE",
    gates: 8, wind: 7, tank: 85, fuel: 90, light: "day", low: true,
    brief: "Blossom height, stall speed at your elbow. Flaps down, throttle honest." },
  { name: "Hive Drift", goal: "Spray rows 6-8, spare the hives", verb: "SPRAY",
    gates: 8, wind: 12, tank: 62, fuel: 84, light: "day", hives: true,
    brief: "The wind pushes your plume toward the hives. Aim left, or pay for it." },
  { name: "Firebreak Water", goal: "Scoop the lake, drop on the fire line", verb: "DROP WATER",
    gates: 7, wind: 10, tank: 40, fuel: 88, light: "day", fire: true,
    brief: "Skim the lake to fill, then lay a wet line ahead of the flames." },
  { name: "Crosswind Strip", goal: "Work the rows, land in a crosswind", verb: "SPRAY",
    gates: 8, wind: 17, tank: 80, fuel: 86, light: "day",
    brief: "Wind 250 at 17 knots across RWY 27. Crab in, kick straight, touch down." },
  { name: "Dawn Patrol", goal: "First light rows on instruments", verb: "SEED",
    gates: 9, wind: 8, tank: 85, fuel: 92, light: "dawn",
    brief: "The valley is still blue. Your gauges are the brightest things awake." },
  { name: "Dead-Stick", goal: "Engine out: glide the last rows home", verb: "GLIDE",
    gates: 6, wind: 9, tank: 50, fuel: 30, light: "day", deadstick: true,
    brief: "The engine quits over the far field. Height is money. Spend it slowly." },
  { name: "Refill Race", goal: "Two loads, one clock, no wasted turns", verb: "SPRAY",
    gates: 10, wind: 11, tank: 55, fuel: 78, light: "day",
    brief: "Tank bingo comes early. Refill fast or push on and pray." },
  { name: "Locust Front", goal: "Save the valley before the front lands", verb: "SPRAY",
    gates: 12, wind: 14, tank: 95, fuel: 100, light: "dusk", hives: true, fire: true,
    brief: "Everything at once, and the sky is already moving. Last season, last sortie." },
];

export const BIPLANES = [
  { code: "PW-7", name: "Moth", role: "Balanced valley workhorse",
    speed: 1.0, turn: 1.0, tank: 1.0, hull: 100, wing: "#f7c948", body: "#c0392b" },
  { code: "PW-9", name: "Kite", role: "Light, fast, nervous in wind",
    speed: 1.18, turn: 1.25, tank: 0.78, hull: 82, wing: "#7fd2a8", body: "#1d6e8c" },
  { code: "PW-12", name: "Ox", role: "Huge tank, slow, shrugs off hits",
    speed: 0.86, turn: 0.8, tank: 1.45, hull: 130, wing: "#f2a65a", body: "#6e4a8c" },
];

// 6 slots x 3 tiers = 18 refits. Each tier changes a real number.
export const REFIT_SLOTS = [
  { slot: "Nozzles", tiers: ["Wide bar", "Drift-cut tips", "Pulse nozzles"],
    effect: ["+10% swath width", "-25% drift", "+20% clean-swath points"] },
  { slot: "Tank", tiers: ["Extra drum", "Baffled tank", "Slip tank"],
    effect: ["+15% capacity", "+30% capacity", "+50% capacity, -5% drag"] },
  { slot: "Engine", tiers: ["Tuned mags", "High-compression", "Valley special"],
    effect: ["+6% power", "+12% power", "+18% power, stall -4 kt"] },
  { slot: "Wings", tiers: ["Vortex strips", "Long tips", "STOL kit"],
    effect: ["stall -3 kt", "+10% turn", "stall -7 kt, +12% turn"] },
  { slot: "Hull", tiers: ["Patch kit", "Armoured belly", "Bird-proof glass"],
    effect: ["+15 hull", "+30 hull", "bird strikes halved"] },
  { slot: "Radio", tiers: ["Clear channel", "Mabel's map", "Front tracker"],
    effect: ["drift readout", "+gate guide line", "locust ETA exact"] },
];

export const FEATS = [
  "First Clean Swath", "Combo x4", "Combo x8", "Combo x12",
  "Centre Gate x10", "No Hive Drift", "Tank Bingo Survivor", "Push-On Payoff",
  "Refill Under 20s", "Stall Recovery", "Never Stalled", "Bird Strike Survivor",
  "Wire Cutter", "Dead-Stick Landing", "Crosswind Greaser", "Dawn Finisher",
  "Firebreak Hero", "Seed Perfectionist", "Pollen Angel", "Locust Outrunner",
  "Full Tank Finish", "Hull 100 Finish", "Season S Grade", "Valley Saved",
];

// Icon glyphs drawn with code paths (no emoji): index into featIcon().
export const FEAT_ICONS = [
  "swath", "combo", "combo", "combo", "gate", "hive", "tank", "push",
  "clock", "stall", "wing", "bird", "wire", "glide", "wind", "dawn",
  "fire", "seed", "flower", "locust", "tank", "shield", "star", "valley",
];

export const RADIO_LINES = {
  start: "Valley 7, Mabel here. Wind is honest today. Aim upwind, kid.",
  drift: "Drift is eating your swath - aim left of the rows!",
  bingo: "Tank bingo. Strip is close, rows are closer. Your call.",
  push: "Pushing on? Brave. The hives send their regards.",
  refill: "Coming home to refill. Kettle is on, drum is ready.",
  stall: "Speed! You are mushing. Nose down, throttle up!",
  bird: "Bird strike! Check your hull, keep her flying.",
  hive: "That plume touched a hive. The bees are filing a complaint.",
  clean: "Clean swath! The valley smells like money.",
  gate: "Gate centred. Textbook, almost showing off.",
  land: "Strip ahead. Sink rate honest, centreline yours.",
  locust: "Front is closer. Whatever you are saving, save it faster.",
};
