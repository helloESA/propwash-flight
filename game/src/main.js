// PROPWASH: Last Season - crop-duster flight over a patchwork valley.
// Spray, seed and pollinate through gates, aim upwind of the drift,
// mind tank, fuel and hull, and land before the locust front does.
import { SORTIES, BIPLANES, RADIO_LINES } from "./data.js?v=17";
import { makeWorld, stepWorld, drawWorld, project, VIEW } from "./world.js?v=17";
import { drawBiplane } from "./plane.js?v=17";
import {
  drawTopHud, drawMinimap, drawQuestPanel, drawDecisionCard, drawRadio,
  drawBanner, drawDashboard, drawControlGuide, rr, txt, txtFit, textW,
} from "./hud.js?v=17";
import { drawSeasonMap, drawCockpit, drawDebrief, drawTitle, drawHangar, drawFeatsScreen, drawSettings, MENU_ITEMS, menuRect } from "./screens.js?v=17";
import { nextDecision, tankDecision, windDecision, hiveDecision, fuelDecision, landingDecision } from "./decisions.js?v=17";

const cv = document.getElementById("game");
const x = cv.getContext("2d");
const keys = {};
let mouseX = null, mouseY = null, mouseDown = false;

const st = {
  screen: "title", menuIndex: 0, settingIndex: 0, sound: true, mouseSteer: true, fade: 0, fadeTo: null,
  sortieIndex: 3, planeIndex: 0,
  refits: [1, 1, 0, 1, 0, 1], feats: new Set([0, 1, 4, 5, 9, 15]),
  grades: ["A", "B", "A"], totalScore: 18450,
  t: 0, paused: false, camera: "chase", showGuide: false,
};
let world = null;

function resetSortie(shotMode) {
  const sortie = SORTIES[st.sortieIndex];
  const plane = BIPLANES[st.planeIndex];
  Object.assign(st, {
    sortie, plane,
    lane: 0, camX: 0, bank: 0, pitch: 0,
    speed: 93 * plane.speed, alt: 312, vs: 0, heading: 277,
    throttle: 0.62, flaps: false, stalled: false, deadstick: !!sortie.deadstick,
    windKt: sortie.wind, driftM: Math.round(sortie.wind * 1.5),
    fuel: sortie.fuel, tank: sortie.tank * plane.tank, hull: plane.hull,
    gate: 1, gateZ: 0.86, gateLane: sortie.route[0][0], gateAlt: sortie.route[0][1], centreGates: 0, gatesDone: 0,
    combo: 0, bestCombo: 0, score: 0, cleanRows: 0, driftBonus: 0,
    // One points ledger: every award lands in a bucket and in score,
    // so the clipboard HUD and the debrief always agree.
    ledger: { spray: 0, gates: 0, swath: 0, drift: 0, bonus: 0, penalty: 0 },
    popups: [], bursts: [], shockwaves: [], scorePulse: 0, penaltyFlash: 0,
    displayScore: 0, sprayTickAcc: 0, sprayPopupAcc: 0, sprayPopupPts: 0,
    hiveHits: 0, spraying: false, sprayTime: 0, parts: [], trail: [],
    worldX: 0, worldY: 0, locustEta: 234, decision: null, decisionAt: 0,
    bonusPts: 0, decisionsShown: new Set(), lastDecisionGate: -1,
    goArounds: 0, divert: false, baseWind: sortie.wind,
    mod: { narrow: 0, narrowBonus: 0, shield: 0, hiveGuard: 0 },
    radio: RADIO_LINES.start, mood: "calm", banner: "", bannerAt: -9, bannerBad: false,
    papi: 2, centreErr: 4, gradePreview: "A", landed: false, crashed: false,
    phase: "work", // work | land
    checklist: [
      { label: sortie.goal.split(",")[0], done: false },
      { label: `Centre gates 0/${sortie.gates}`, done: false },
      { label: sortie.hives ? "No spray on the hives" : "Clean swath combo x4", done: false },
      { label: "Land RWY 27", done: false },
    ],
  });
  world = makeWorld(sortie);
  if (shotMode === "cover" || shotMode === "cockpit") {
    // mid-sortie moment for the cover: gate ahead, plume drifting,
    // checklist partly ticked, tank bingo decision on screen
    Object.assign(st, {
      gate: 6, gatesDone: 5, gateZ: 0.42, gateLane: sortie.route[5][0], gateAlt: sortie.route[5][1], combo: 8, bestCombo: 8,
      score: 6450, tank: 18, fuel: 62, hull: 84, centreGates: 4,
      ledger: { spray: 1450, gates: 600, swath: 2700, drift: 300, bonus: 1400, penalty: 0 },
      bonusPts: 1400, displayScore: 6450,
      cleanRows: 5, driftBonus: 3, spraying: true,
      banner: "CLEAN SWATH ×8  +600", bannerAt: 0,
      radio: RADIO_LINES.drift, mood: "worried",
    });
    st.decision = tankDecision(st);
    if (shotMode === "cover") {
      // juice frozen mid-burst: popup, ring, particles, score pulse
      st.displayScore = 6170; st.scorePulse = 1;
      st.popups.push({ x: 640, y: 372, text: "+600", col: "#ffe89a", at: -0.15, big: true });
      spawnBurst(490, 420, 38, ["#ffe89a", "#8dff9a", "#ffffff"], 250);
      for (const b of st.bursts) b.at = -0.22;
      st.shockwaves.push({ x: 490, y: 420, at: -0.18, col: "#ffcd6e", w: 7 });
    }
    st.checklist[0].done = true;
    st.checklist[1] = { label: `Centre gates 4/${sortie.gates}`, done: true };
    st.checklist[2].label = "Rows 6-8 · clean ×8";
    for (let i = 0; i < 70; i++) spawnSpray(true);
  }
  if (shotMode === "debrief") {
    Object.assign(st, {
      grade: "S", cleanPct: 94, centreGates: 7, driftBonus: 5,
      hiveHits: 0, fuel: 41, tank: 12, hull: 92, landingGrade: "Greaser",
      score: 9940, bonusPts: 900,
      pts: { spray: 1900, swath: 3000, gates: 1200, drift: 600, hive: 0, fuel: 600, hull: 460, landing: 1280, bonus: 900 },
      radio: "That is how a valley gets saved, kid.",
    });
    st.feats = new Set([0, 1, 2, 4, 5, 6, 7, 9, 10, 13, 15, 17, 18, 20, 21, 22]);
  }
}

function banner(text, bad = false) {
  st.banner = text; st.bannerAt = st.t; st.bannerBad = bad;
}
// Award points into a ledger bucket + live score, with a floating
// popup so the player sees the score move. Penalties pass pts < 0
// with bucket "penalty" (stored positive, subtracted from score).
function award(bucket, pts, px, py, label, col, big = false) {
  if (!pts) return;
  if (bucket === "penalty") st.ledger.penalty += -pts;
  else st.ledger[bucket] += pts;
  st.score += pts;
  st.bonusPts = st.ledger.bonus;
  st.scorePulse = 1;
  if (pts < 0) st.penaltyFlash = 1;
  if (label) st.popups.push({ x: px, y: py, text: label,
    col: col || (pts > 0 ? "#8dff9a" : "#ff8a6e"), at: st.t, big });
}
// Particle burst at the point of the event; combo size scales it.
function spawnBurst(px, py, n, cols, speed = 190) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.85);
    st.bursts.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      at: st.t, life: 0.7 + Math.random() * 0.55,
      col: cols[i % cols.length], r: 3 + Math.random() * 5 });
  }
}
function say(line, mood) {
  st.radio = line;
  st.mood = mood || (line === RADIO_LINES.clean || line === RADIO_LINES.gate ? "happy"
    : line === RADIO_LINES.bingo || line === RADIO_LINES.stall ? "worried"
    : line === RADIO_LINES.locust ? "stern" : "calm");
}

function spawnSpray(seed = false) {
  st.parts.push({
    x: 640 + (Math.random() - 0.5) * 430,
    y: 560 + Math.random() * (seed ? 130 : 26),
    vx: -30 - Math.random() * 30, vy: 46 + Math.random() * 40,
    r: 12 + Math.random() * 22, life: seed ? Math.random() : 1,
  });
}

function unlockFeat(i) {
  if (!st.feats.has(i)) { st.feats.add(i); banner("FEAT: " + "unlocked"); }
}

function finishSortie(crashed) {
  const cleanPct = Math.round(100 * st.cleanRows / Math.max(1, st.sortie.gates));
  st.cleanPct = cleanPct;
  st.pts = {
    spray: st.ledger.spray, gates: st.ledger.gates, swath: st.ledger.swath,
    drift: st.ledger.drift, hive: st.ledger.penalty, bonus: st.ledger.bonus,
    fuel: Math.round(st.fuel * 8 + st.tank * 6),
    hull: Math.round(st.hull * 5),
    landing: crashed ? 0 : st.landingGrade === "Greaser" ? 1280 : 700,
  };
  // live score already holds spray+gates+swath+drift+bonus-penalty;
  // the debrief adds only the end-of-sortie buckets on top.
  st.score = st.pts.spray + st.pts.gates + st.pts.swath + st.pts.drift
    + st.pts.bonus - st.pts.hive + st.pts.fuel + st.pts.hull + st.pts.landing;
  st.grade = crashed ? "F" : st.score > 9000 ? "S" : st.score > 7200 ? "A"
    : st.score > 5200 ? "B" : st.score > 3200 ? "C" : "D";
  st.grades[st.sortieIndex] = st.grade;
  st.totalScore += st.score;
  if (st.bestCombo >= 4) unlockFeat(1);
  if (st.bestCombo >= 8) unlockFeat(2);
  if (st.bestCombo >= 12) unlockFeat(3);
  if (!st.hiveHits && st.sortie.hives) unlockFeat(5);
  if (st.grade === "S") unlockFeat(22);
  if (st.sortieIndex === 9 && !crashed) unlockFeat(23);
  st.screen = "debrief";
}

function step(dt) {
  if (st.shotFreeze) return;
  st.t += dt;
  if (st.fadeTo) {
    st.fade = Math.min(1, st.fade + dt * 2.4);
    if (st.fade >= 1) { st.screen = st.fadeTo; st.fadeTo = null; }
  } else if (st.fade > 0) st.fade = Math.max(0, st.fade - dt * 2.4);
  if (st.screen === "title" && world) {
    stepWorld(world, dt, 96, Math.sin(st.t * 0.24) * 0.35, 0, 400, SORTIES[st.sortieIndex]);
  }
  if (st.screen !== "fly" || st.paused || st.showGuide) return;
  const plane = st.plane, sortie = st.sortie;
  // --- controls: keyboard or mouse steer ---
  let ax = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  let ay = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  const planePx = 640 + st.lane * 300, planePy = 520 - (st.alt - 300) * 0.22;
  if (st.mouseSteer && mouseX !== null && ax === 0) ax = clamp((mouseX - planePx) / 200, -1, 1);
  if (st.mouseSteer && mouseY !== null && ay === 0) ay = clamp((mouseY - planePy) / 180, -1, 1);
  st.bank += (ax - st.bank) * Math.min(1, dt * 5);
  st.pitch += (ay - st.pitch) * Math.min(1, dt * 5);
  st.lane = clamp(st.lane + st.bank * dt * 0.85 * plane.turn, -1.15, 1.15);
  st.camX += (st.lane * 0.72 - st.camX) * Math.min(1, dt * 3.2);
  st.heading = (277 + st.bank * 42 + 360) % 360;
  // --- throttle, speed, stall discipline ---
  if (keys.ShiftLeft || keys.ShiftRight) st.throttle = clamp(st.throttle + dt * 0.5, 0, 1);
  if (keys.ControlLeft || keys.ControlRight) st.throttle = clamp(st.throttle - dt * 0.5, 0, 1);
  const stallKt = (st.flaps ? 46 : 58) / plane.speed;
  const target = st.deadstick ? 62 : (48 + st.throttle * 92) * plane.speed;
  st.speed += (target - st.speed) * Math.min(1, dt * 0.7);
  st.stalled = st.speed < stallKt;
  if (st.stalled) {
    st.vs = -640; st.alt -= dt * 46;
    if (st.t % 3 < dt) { banner("⚠ STALL - NOSE DOWN", true); say(RADIO_LINES.stall); }
  } else {
    st.vs = -st.pitch * 520 + (st.speed - 84) * 2.4;
    st.alt = clamp(st.alt + st.vs * dt / 9, 40, 920);
  }
  if (sortie.low && st.alt > 260) st.alt = Math.max(240, st.alt - dt * 30);
  // --- wind gusts: drift breathes, decision cards price today's wind ---
  st.windKt = Math.max(2, st.baseWind + Math.sin(st.t * 0.11 + st.sortieIndex * 1.7) * 2.2);
  st.driftM = Math.round(st.windKt * 1.5);
  // --- fuel, tank, locust clock ---
  st.fuel = Math.max(0, st.fuel - dt * (0.16 + st.throttle * 0.22));
  st.locustEta = Math.max(0, st.locustEta - dt);
  if (st.locustEta < 60 && st.t % 20 < dt) say(RADIO_LINES.locust);
  st.spraying = ((!!keys.Space || mouseDown) || st.shotFreeze) && st.tank > 0 && st.phase === "work";
  st.scorePulse = Math.max(0, st.scorePulse - dt * 2.2);
  st.penaltyFlash = Math.max(0, st.penaltyFlash - dt * 2.6);
  const diff = st.score - st.displayScore;
  if (diff !== 0) {
    const stepPts = Math.max(260, Math.abs(diff) * 5) * dt;
    st.displayScore += Math.abs(diff) <= stepPts ? diff : Math.sign(diff) * stepPts;
  }
  st.popups = st.popups.filter(p => st.t - p.at < 1.5);
  st.bursts = st.bursts.filter(b => st.t - b.at < b.life);
  st.shockwaves = st.shockwaves.filter(w => st.t - w.at < 0.65);
  if (st.spraying) {
    st.tank = Math.max(0, st.tank - dt * 3.4);
    st.sprayTime += dt;
    for (let i = 0; i < 6; i++) spawnSpray();
    // Spray on the target row pays a steady trickle: the ghost swath
    // (plane lane + drift offset) is judged against the gate's row,
    // so aiming upwind is what earns. Off-target still pays a token.
    st.sprayTickAcc += dt;
    while (st.sprayTickAcc >= 0.25) {
      st.sprayTickAcc -= 0.25;
      const ghostLane = st.lane + st.driftM * 4.4 / 300;
      const rowErr = Math.abs(ghostLane - st.gateLane);
      const altErr = Math.abs(st.alt - st.gateAlt);
      let tick = rowErr < 0.15 ? 8 : rowErr < 0.3 ? 5 : rowErr < 0.5 ? 3 : 1;
      if (altErr > 180) tick = Math.max(1, Math.round(tick / 4));
      else if (altErr > 90) tick = Math.max(1, Math.round(tick / 2));
      award("spray", tick);
      st.sprayPopupPts += tick;
    }
    st.sprayPopupAcc += dt;
    if (st.sprayPopupAcc >= 1 && st.sprayPopupPts > 0) {
      st.popups.push({ x: 860 + st.lane * 300 + st.driftM * 4.4, y: 600,
        text: "+" + st.sprayPopupPts, col: "#8dff9a", at: st.t, big: true });
      spawnBurst(640 + st.lane * 300 + st.driftM * 4.4, 648, 5,
        ["#8dff9a", "#ffffff"], 90);
      st.sprayPopupAcc = 0; st.sprayPopupPts = 0;
    }
  } else { st.sprayTickAcc = 0; st.sprayPopupAcc = 0; st.sprayPopupPts = 0; }
  // plume drifts downwind: particles bend right, ghost swath offset
  st.parts = st.parts.filter(p => p.life > 0);
  for (const p of st.parts) {
    p.x += (p.vx + st.windKt * 7.5) * dt;
    p.y += p.vy * dt; p.r += dt * 26; p.life -= dt * 0.85;
  }
  st.worldX += st.bank * st.speed * dt * 0.012;
  st.worldY -= st.speed * dt * 0.02;
  if ((st.t * 60 | 0) % 6 === 0) {
    st.trail.push([st.worldX, st.worldY]);
    if (st.trail.length > 90) st.trail.shift();
  }
  // --- world props rushing past; obstacle and hive events ---
  const events = stepWorld(world, dt, st.speed, st.camX, st.lane, st.alt, sortie);
  for (const e of events) {
    if (e.kind === "obstacle") {
      st.hull = Math.max(0, st.hull - 14);
      st.combo = 0;
      banner("CLIPPED THE " + e.type.toUpperCase() + " - HULL " + Math.round(st.hull) + "%", true);
      say(RADIO_LINES.bird);
      if (st.hull <= 0) { st.crashed = true; finishSortie(true); return; }
    }
    if (e.kind === "hiveNear" && st.spraying) {
      if (st.mod.hiveGuard > 0) {
        st.mod.hiveGuard--;
        banner("HIVES SPARED - GUARD HELD");
      } else {
        st.hiveHits++;
        award("penalty", -400, 640 + st.lane * 300, 430, "-400", "#ff8a6e", true);
        spawnBurst(640 + st.lane * 300, 470, 14, ["#ff5a3c", "#ffb48c"], 170);
        banner("SPRAY ON THE HIVES -400", true);
        say(RADIO_LINES.hive);
      }
    }
  }
  // birds near the plane can strike
  for (const b of world.birds) {
    if (!b.hit && Math.abs(b.x - planePx) < 90 && Math.abs(b.y - planePy) < 60) {
      b.hit = true;
      st.hull = Math.max(0, st.hull - 8);
      banner("BIRD STRIKE - HULL " + Math.round(st.hull) + "%", true);
      say(RADIO_LINES.bird);
      unlockFeat(11);
    }
  }
  // --- gate approach: the ring grows, then judges the swath ---
  if (st.phase === "work") {
    st.gateZ -= dt * st.speed / 1500;
    if (st.gateZ <= 0.02) {
      const laneErr = Math.abs(st.lane - st.gateLane);
      const altErr = Math.abs(st.alt - st.gateAlt);
      const centre = laneErr < 0.22 && altErr < 75;
      const through = laneErr < 0.45 && altErr < 140;
      const grazed = laneErr < 0.7 || altErr < 200;
      const aimedUpwind = st.lane < st.gateLane - 0.05;
      const gatePx = 640 + st.lane * 300;
      if (centre && (st.spraying || st.tank <= 0)) {
        // Clean swath is the big money: gate + combo swath + drift.
        st.centreGates++; st.cleanRows++;
        st.combo++; st.bestCombo = Math.max(st.bestCombo, st.combo);
        let pts = 150 + 75 * st.combo;
        award("gates", 150);
        award("swath", 75 * st.combo);
        if (aimedUpwind && st.spraying) {
          st.driftBonus++;
          award("drift", 100);
          pts += 100;
        }
        if (st.mod.narrow > 0) {
          st.mod.narrow--;
          award("bonus", st.mod.narrowBonus);
          pts += st.mod.narrowBonus;
        }
        st.popups.push({ x: gatePx + 150, y: 372, text: "+" + pts,
          col: "#ffe89a", at: st.t, big: true });
        spawnBurst(gatePx, 420, Math.min(46, 14 + st.combo * 4),
          ["#ffe89a", "#8dff9a", "#ffffff"], 170 + st.combo * 14);
        if (st.combo >= 4)
          st.shockwaves.push({ x: gatePx, y: 420, at: st.t,
            col: "#ffcd6e", w: 3 + Math.min(6, st.combo) });
        banner(`CLEAN SWATH ×${st.combo}  +${pts}`);
        say(st.combo >= 4 ? RADIO_LINES.clean : RADIO_LINES.gate);
        if (st.combo === 1) unlockFeat(0);
      } else if (centre) {
        // Centred but dry: partial gate points, no clean swath.
        award("gates", 75, gatePx, 400, "+75", "#ffcd6e", true);
        banner("GATE DRY +75 - SPRAY THROUGH IT", true);
        say(RADIO_LINES.drift);
      } else if (through) {
        // Through the ring off-centre: partial points, combo held.
        award("gates", 60, gatePx + 120, 392, "+60", "#ffcd6e", true);
        spawnBurst(gatePx, 420, 10, ["#ffcd6e", "#ffffff"], 130);
        banner(laneErr >= 0.22 && altErr >= 75
          ? "RING CLIPPED +60 - CENTRE IT"
          : altErr >= 75 ? "RING CLIPPED +60 - MATCH ITS HEIGHT"
          : "RING CLIPPED +60 - CENTRE IT");
        say(RADIO_LINES.drift);
      } else if (st.mod.shield > 0 && st.combo > 0) {
        st.mod.shield--;
        if (grazed) award("gates", 20, gatePx, 400, "+20", "#ffcd6e");
        banner(`MISS FORGIVEN - COMBO ×${st.combo} HELD (${st.mod.shield} LEFT)`);
        say(RADIO_LINES.drift);
      } else {
        if (grazed) award("gates", 20, gatePx, 400, "+20", "#ffcd6e");
        if (st.combo >= 4) banner("SWATH BROKEN - COMBO LOST", true);
        else banner(grazed ? "RING GRAZED +20"
          : laneErr < 0.22 && altErr >= 75 ? "RING HIGH/LOW - MATCH ITS HEIGHT"
          : "RING MISSED", true);
        st.combo = 0;
        say(RADIO_LINES.drift);
      }
      st.gatesDone++;
      st.checklist[1].label = `Centre gates ${st.centreGates}/${sortie.gates}`;
      st.checklist[1].done = st.centreGates >= sortie.gates - 1;
      if (st.cleanRows >= Math.ceil(sortie.gates * 0.6)) st.checklist[0].done = true;
      if (st.combo >= 4) st.checklist[2].done = true;
      st.gate++;
      st.gateZ = 0.92;
      if (st.gate <= sortie.gates) {
        st.gateLane = sortie.route[st.gate - 1][0];
        st.gateAlt = sortie.route[st.gate - 1][1];
      }
      if (st.gate > sortie.gates) {
        st.phase = "land";
        banner("ROWS DONE - LAND RWY 27");
        say(RADIO_LINES.land);
        st.centreErr = Math.round(Math.abs(st.lane) * 26);
        st.decision = landingDecision(st);
        st.decisionsShown.add("landing");
        st.lastDecisionGate = st.gatesDone;
      }
    }
  }
  // --- dynamic decision: whichever card live conditions call for ---
  const card = nextDecision(st);
  if (card) {
    st.decision = card;
    st.decisionsShown.add(card.kind);
    st.lastDecisionGate = st.gatesDone;
    say(card.kind === "tank" ? RADIO_LINES.bingo
      : card.kind === "hive" ? RADIO_LINES.hive : RADIO_LINES.drift,
      card.kind === "tank" || card.kind === "fuel" ? "worried" : "calm");
    beep(880);
  }
  // --- landing phase: descend to the strip, grade the touchdown ---
  if (st.phase === "land") {
    st.papi = st.alt > 420 ? 1 : st.alt > 300 ? 2 : st.alt > 190 ? 3 : 4;
    st.centreErr = Math.round(Math.abs(st.lane) * 26);
    const errLimit = st.divert ? 1.8 : 1;
    st.gradePreview = st.centreErr < 6 * errLimit && st.speed < 86 + (st.divert ? 8 : 0) ? "Greaser"
      : st.centreErr < 14 * errLimit ? "Firm" : "Rough";
    if (st.alt <= 46) {
      st.landingGrade = st.gradePreview;
      st.checklist[3].done = true;
      if (st.deadstick) unlockFeat(13);
      finishSortie(false);
    }
  }
  if (st.fuel <= 0 && !st.deadstick) {
    st.deadstick = true;
    banner("FUEL EMPTY - DEAD-STICK", true);
  }
}

function chooseDecision(i) {
  if (!st.decision) return;
  const e = st.decision.options[i].effect || {};
  st.decision = null;
  // Apply exactly the numbers the card printed.
  if (e.score) {
    award("bonus", e.score, 640, 380, "+" + e.score, "#ffe89a", true);
    spawnBurst(640, 420, 18, ["#ffe89a", "#8dff9a", "#ffffff"], 200);
  }
  if (e.tankSet !== undefined) st.tank = e.tankSet;
  if (e.fuel) st.fuel = Math.max(0, Math.min(100, st.fuel + e.fuel));
  if (e.eta) st.locustEta = Math.max(15, st.locustEta + e.eta);
  if (e.comboSet !== undefined) st.combo = e.comboSet;
  if (e.narrow) { st.mod.narrow = e.narrow; st.mod.narrowBonus = e.narrowBonus; }
  if (e.shield) st.mod.shield += e.shield;
  if (e.hiveGuard) st.mod.hiveGuard += e.hiveGuard;
  if (e.divert) st.divert = true;
  if (e.feat !== undefined) unlockFeat(e.feat);
  if (e.goAround) {
    st.goArounds++;
    st.alt = 420;
    st.lane *= 0.3;
    st.throttle = 0.55;
    st.centreErr = Math.round(Math.abs(st.lane) * 26);
    st.gradePreview = st.centreErr < 6 && st.speed < 86 ? "Greaser"
      : st.centreErr < 14 ? "Firm" : "Rough";
    // Rebuilt from the new state: fuel, centre err and circuit moved.
    st.decision = landingDecision(st);
  }
  if (e.banner) banner(e.banner, !!e.bannerBad);
  if (e.radio) say(RADIO_LINES[e.radio]);
  beep(760);
}

function drawFly() {
  drawWorld(x, world, st, st.t);
  // fixed ring route: active ring lit and numbered, the next rings
  // visible ahead smaller and dimmer, forming the line to fly
  if (st.phase === "work") {
    const ringAt = (gi) => {
      const [lane, alt] = st.sortie.route[gi - 1];
      const z = st.gateZ + (gi - st.gate) * 0.36;
      if (z > 1.25) return null;
      const pr = project(lane, Math.min(z, 1), st.camX);
      const gy = pr.y - 300 * pr.scale + 6 - (alt - 312) * 0.55 * pr.scale;
      const gr = Math.max(13, 30 + (1 - Math.min(z, 1)) * 128);
      return { pr, gy, gr, z };
    };
    // dashed route line through the upcoming rings
    x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 3; x.setLineDash([8, 10]);
    x.beginPath();
    x.moveTo(640 + st.lane * 300, 430);
    for (let gi = st.gate; gi <= Math.min(st.sortie.gates, st.gate + 3); gi++) {
      const r = ringAt(gi); if (r) x.lineTo(r.pr.x, r.gy);
    }
    x.stroke(); x.setLineDash([]);
    for (let gi = Math.min(st.sortie.gates, st.gate + 3); gi >= st.gate; gi--) {
      const r = ringAt(gi); if (!r) continue;
      const active = gi === st.gate;
      x.globalAlpha = active ? 1 : 0.55;
      if (active) {
        const glow = x.createRadialGradient(r.pr.x, r.gy, r.gr * 0.55, r.pr.x, r.gy, r.gr * 1.3);
        glow.addColorStop(0, "rgba(255,220,120,0)");
        glow.addColorStop(0.78, "rgba(255,205,90,.30)");
        glow.addColorStop(1, "rgba(255,205,90,0)");
        x.fillStyle = glow;
        x.beginPath(); x.arc(r.pr.x, r.gy, r.gr * 1.3, 0, 7); x.fill();
        x.strokeStyle = "#ffffff"; x.lineWidth = 6;
        x.beginPath(); x.arc(r.pr.x, r.gy, r.gr + 12, 0, 7); x.stroke();
      }
      const rg = x.createLinearGradient(r.pr.x - r.gr, r.gy - r.gr, r.pr.x + r.gr, r.gy + r.gr);
      rg.addColorStop(0, active ? "#ffe89a" : "#d8e6ea");
      rg.addColorStop(0.55, active ? "#f5b93e" : "#9fc4d4");
      rg.addColorStop(1, active ? "#b97a14" : "#5a8a9c");
      x.strokeStyle = rg; x.lineWidth = active ? 19 : 10;
      x.beginPath(); x.arc(r.pr.x, r.gy, r.gr, 0, 7); x.stroke();
      txt(x, String(gi), r.pr.x, r.gy - r.gr - 14, active ? 22 : 16,
        active ? "#7c4a00" : "#d8eef5", "center");
      x.globalAlpha = 1;
      if (active) {
        const lab = `RING ${gi}/${st.sortie.gates} · ${Math.round(st.gateZ * 480)} M · ${st.gateAlt} FT`;
        const pw = textW(x, lab, 19) + 40;
        const px = Math.max(12, Math.min(1280 - 12 - pw, r.pr.x - pw / 2));
        rr(x, px, r.gy - r.gr - 74, pw, 40, 20, "rgba(10,40,50,.9)", "#ffcd6e");
        txt(x, lab, px + pw / 2, r.gy - r.gr - 47, 19, "#fff3d6", "center");
      }
    }
  }
  // ghost swath: where the plume will land, offset by drift
  const planePx = 640 + st.lane * 300;
  const planePy = 520 - (st.alt - 300) * 0.22;
  x.strokeStyle = "rgba(255,255,255,.92)"; x.lineWidth = 4; x.setLineDash([15, 11]);
  x.beginPath();
  x.ellipse(planePx + st.driftM * 4.4, 668, 190, 34, 0, 0, 7);
  x.stroke(); x.setLineDash([]);
  rr(x, planePx + st.driftM * 4.4 - 128, 690, 256, 0.1, 1, null, null);
  // spray plume particles, bending downwind
  for (const p of st.parts) {
    const pg = x.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r);
    pg.addColorStop(0, `rgba(245,255,248,${0.5 * p.life})`);
    pg.addColorStop(1, "rgba(220,255,235,0)");
    x.fillStyle = pg;
    x.beginPath(); x.ellipse(p.x, p.y, p.r * 1.7, p.r * 0.55, 0, 0, 7); x.fill();
  }
  if (st.camera === "cockpit") {
    drawCockpit(x, st, st.t);
  } else {
    drawBiplane(x, planePx, planePy + 26, 0.80, st.bank, st.pitch, st.plane, st.spraying);
    // speed streaks: forward motion you can feel
    x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 4; x.lineCap = "round";
    for (let i = 0; i < 22; i++) {
      const sx = ((i * 173 + st.t * st.speed * 7) % 1450) - 80;
      const sy = 150 + ((i * 97) % 520);
      const len = 26 + st.speed * 0.5;
      x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx - len, sy + len * 0.18); x.stroke();
    }
  }
  // ghost-swath label pill, clear of the banner
  if (st.camera !== "cockpit") {
    const ghost = `GHOST SWATH +${st.driftM} M →`;
    const gw = Math.max(220, textW(x, ghost, 15) + 36);
    rr(x, 1262 - gw, 698, gw, 30, 15, "rgba(255,246,220,.94)", "#268034");
    txt(x, ghost, 1262 - gw / 2, 718, 15, "#0a4628", "center");
  }
  // juice: shockwave rings + particle bursts at the event point,
  // then floating +points that pop, rise and fade clear of the plane
  for (const w of st.shockwaves) {
    const age = st.t - w.at;
    x.globalAlpha = Math.max(0, 0.75 * (1 - age / 0.65));
    x.strokeStyle = w.col; x.lineWidth = w.w;
    x.beginPath(); x.arc(w.x, w.y, 24 + age * 300, 0, 7); x.stroke();
    x.globalAlpha = 1;
  }
  for (const b of st.bursts) {
    const age = st.t - b.at, k = age / b.life;
    x.globalAlpha = Math.max(0, 1 - k);
    x.fillStyle = b.col;
    x.beginPath();
    x.arc(b.x + b.vx * age, b.y + b.vy * age + 190 * age * age,
      Math.max(0.6, b.r * (1 - k * 0.7)), 0, 7);
    x.fill();
    x.globalAlpha = 1;
  }
  for (const p of st.popups) {
    const age = st.t - p.at;
    x.globalAlpha = Math.max(0, 1 - age / 1.5);
    const size = (p.big ? 36 : 25) * (1 + 0.38 * Math.exp(-age * 7));
    x.font = `700 ${size}px Fredoka, Arial, sans-serif`;
    x.textAlign = "center";
    const py = p.y - age * 68;
    const pw = x.measureText(p.text).width + 28;
    rr(x, p.x - pw / 2, py - size - 7, pw, size + 17, (size + 17) / 2,
      "rgba(10,40,24,.85)", p.col);
    x.lineWidth = 6; x.strokeStyle = "rgba(10,40,24,.85)";
    x.strokeText(p.text, p.x, py);
    x.fillStyle = p.col;
    x.fillText(p.text, p.x, py);
    x.textAlign = "left";
    x.globalAlpha = 1;
  }
  if (st.penaltyFlash > 0) {
    const vg = x.createRadialGradient(640, 400, 330, 640, 400, 760);
    vg.addColorStop(0, "rgba(192,57,43,0)");
    vg.addColorStop(1, `rgba(192,57,43,${0.42 * st.penaltyFlash})`);
    x.fillStyle = vg;
    x.fillRect(0, 0, VIEW.w, VIEW.h);
  }
  drawTopHud(x, st);
  drawMinimap(x, st, world);
  if (st.camera !== "cockpit") {
    drawQuestPanel(x, st);
    drawDecisionCard(x, st);
    drawRadio(x, st);
  }
  drawBanner(x, st);
  if (st.stalled) {
    rr(x, 520, 158, 240, 58, 16, "rgba(92,24,14,.94)", "#ff9a6e");
    txtFit(x, "⚠ STALL", 640, 198, 40, "#ffffff", "center", 216, 20);
  }
  drawDashboard(x, st);
  if (st.paused) {
    rr(x, 440, 300, 400, 130, 20, "rgba(10,32,44,.96)", "#d8b25e");
    txt(x, "PAUSED", 640, 356, 40, "#fff3d6", "center");
    txtFit(x, "P resume · H controls · M map", 640, 396, 20, "#ffcd6e", "center", 364, 12);
  }
  if (st.showGuide) drawControlGuide(x, "CONTROLS");
}

function draw() {
  x.clearRect(0, 0, VIEW.w, VIEW.h);
  if (st.screen === "title") drawTitle(x, st, st.t, drawWorld, world);
  else if (st.screen === "hangar") drawHangar(x, st, st.t);
  else if (st.screen === "feats") drawFeatsScreen(x, st);
  else if (st.screen === "settings") drawSettings(x, st);
  else if (st.screen === "map") drawSeasonMap(x, st, st.t);
  else if (st.screen === "guide") {
    drawWorld(x, world || makeWorld(SORTIES[st.sortieIndex]),
      { ...st, sortie: SORTIES[st.sortieIndex], camX: 0, locustEta: 234 }, st.t);
    drawControlGuide(x, `SORTIE ${st.sortieIndex + 1} · ${SORTIES[st.sortieIndex].name.toUpperCase()}`);
  }
  else if (st.screen === "fly") drawFly();
  else if (st.screen === "debrief") drawDebrief(x, st);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  draw();
  requestAnimationFrame(frame);
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function beep(freq = 660) {
  if (!st.sound) return;
  try {
    const ctx = beep.ctx || (beep.ctx = new AudioContext());
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq; o.type = "triangle";
    g.gain.setValueAtTime(0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.17);
  } catch (err) { /* sound is optional */ }
}
function goTo(screen) { st.fadeTo = screen; beep(520); }
function selectMenu() {
  const id = MENU_ITEMS[st.menuIndex].id;
  beep(760);
  if (id === "start") { resetSortie(); goTo("guide"); }
  else if (id === "map") goTo("map");
  else if (id === "hangar") goTo("hangar");
  else if (id === "feats") goTo("feats");
  else if (id === "guide") { resetSortie(); goTo("guide"); }
  else if (id === "settings") goTo("settings");
}
addEventListener("keydown", e => {
  keys[e.code] = true;
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
  if (st.screen === "title") {
    if (e.code === "ArrowDown" || e.code === "KeyS") { st.menuIndex = (st.menuIndex + 1) % MENU_ITEMS.length; beep(440); }
    if (e.code === "ArrowUp" || e.code === "KeyW") { st.menuIndex = (st.menuIndex + MENU_ITEMS.length - 1) % MENU_ITEMS.length; beep(440); }
    if (e.code === "Enter" || e.code === "Space") selectMenu();
  } else if (st.screen === "hangar") {
    if (e.code === "ArrowRight" || e.code === "KeyD") st.planeIndex = (st.planeIndex + 1) % 3;
    if (e.code === "ArrowLeft" || e.code === "KeyA") st.planeIndex = (st.planeIndex + 2) % 3;
    if (e.code === "Enter") { resetSortie(); goTo("guide"); }
    if (e.code === "Escape") goTo("title");
  } else if (st.screen === "feats") {
    if (e.code === "Escape" || e.code === "Enter") goTo("title");
  } else if (st.screen === "settings") {
    if (e.code === "ArrowDown" || e.code === "KeyS") st.settingIndex = (st.settingIndex + 1) % 3;
    if (e.code === "ArrowUp" || e.code === "KeyW") st.settingIndex = (st.settingIndex + 2) % 3;
    if (["ArrowLeft", "ArrowRight", "KeyA", "KeyD", "Enter"].includes(e.code)) {
      if (st.settingIndex === 0) st.sound = !st.sound;
      if (st.settingIndex === 1) st.camera = st.camera === "chase" ? "cockpit" : "chase";
      if (st.settingIndex === 2) st.mouseSteer = !st.mouseSteer;
      beep(700);
    }
    if (e.code === "Escape") goTo("title");
  } else if (st.screen === "map") {
    if (e.code === "ArrowRight" || e.code === "KeyD")
      st.sortieIndex = Math.min(9, st.sortieIndex + 1);
    if (e.code === "ArrowLeft" || e.code === "KeyA")
      st.sortieIndex = Math.max(0, st.sortieIndex - 1);
    if (e.code === "ArrowDown" || e.code === "KeyS")
      st.planeIndex = (st.planeIndex + 1) % 3;
    if (e.code === "ArrowUp" || e.code === "KeyW")
      st.planeIndex = (st.planeIndex + 2) % 3;
    if (e.code === "Enter") { resetSortie(); st.screen = "guide"; }
    if (e.code === "KeyH") { resetSortie(); st.screen = "guide"; }
    if (e.code === "Escape") goTo("title");
  } else if (st.screen === "guide") {
    if (e.code === "Enter" || e.code === "Space") st.screen = "fly";
  } else if (st.screen === "fly") {
    if (e.code === "KeyC") st.camera = st.camera === "chase" ? "cockpit" : "chase";
    if (e.code === "KeyF") { st.flaps = !st.flaps; banner(st.flaps ? "FLAPS DOWN" : "FLAPS UP"); }
    if (e.code === "KeyP") st.paused = !st.paused;
    if (e.code === "KeyH") st.showGuide = !st.showGuide;
    if (e.code === "KeyM") st.screen = "map";
    if (e.code === "Digit1") chooseDecision(0);
    if (e.code === "Digit2") chooseDecision(1);
    if (st.showGuide && e.code === "Enter") st.showGuide = false;
  } else if (st.screen === "debrief") {
    if (e.code === "Enter") {
      st.sortieIndex = Math.min(9, st.sortieIndex + 1);
      resetSortie(); st.screen = "guide";
    }
    if (e.code === "KeyM") st.screen = "map";
  }
});
addEventListener("keyup", e => { keys[e.code] = false; });
cv.addEventListener("pointermove", e => {
  const r = cv.getBoundingClientRect();
  mouseX = (e.clientX - r.left) / r.width * VIEW.w;
  mouseY = (e.clientY - r.top) / r.height * VIEW.h;
  if (st.screen === "title") {
    MENU_ITEMS.forEach((item, i) => {
      const m = menuRect(i);
      if (mouseX >= m.x && mouseX <= m.x + m.w && mouseY >= m.y && mouseY <= m.y + m.h)
        st.menuIndex = i;
    });
  }
});
cv.addEventListener("pointerdown", () => {
  mouseDown = true; cv.focus();
  if (st.screen === "title") selectMenu();
  else if (st.screen === "guide") st.screen = "fly";
  else if (st.showGuide) st.showGuide = false;
});
addEventListener("pointerup", () => { mouseDown = false; });

// Screenshot staging: ?shot=cover|map|cockpit|debrief renders a real
// mid-game state of the game's own code for the entry screenshots.
const shot = new URLSearchParams(location.search).get("shot");
const SHOT_SORTIE = { "decision-tank": 8, "decision-wind": 5, "decision-hive": 3,
  "decision-fuel": 8, "decision-land": 5 };
if (shot in SHOT_SORTIE) st.sortieIndex = SHOT_SORTIE[shot];
resetSortie(shot);
if (shot && shot.startsWith("decision-")) {
  const kind = shot.slice(9);
  const states = {
    tank: { gate: 7, gatesDone: 6, combo: 5, tank: 14, fuel: 48, hull: 76,
      lane: 0.6, locustEta: 150, score: 5210, spraying: true },
    wind: { gate: 4, gatesDone: 3, combo: 6, tank: 55, fuel: 70, hull: 88,
      lane: -0.3, locustEta: 190, score: 3980, windKt: 17, driftM: 26 },
    hive: { gate: 5, gatesDone: 4, combo: 4, tank: 38, fuel: 66, hull: 91,
      lane: 0.2, locustEta: 120, score: 4420, windKt: 12, driftM: 18, spraying: true },
    fuel: { gate: 8, gatesDone: 7, combo: 3, tank: 44, fuel: 24, hull: 82,
      lane: -0.5, locustEta: 96, score: 6100 },
    land: { phase: "land", gate: 9, gatesDone: 8, combo: 0, tank: 20, fuel: 22,
      hull: 84, lane: 0.5, alt: 260, speed: 88, locustEta: 74, score: 7300,
      windKt: 17, driftM: 26, centreErr: 13, gradePreview: "Firm", goArounds: 1 },
  };
  Object.assign(st, states[kind]);
  st.gateLane = st.sortie.route[Math.min(st.gate, st.sortie.gates) - 1][0];
  st.gateAlt = st.sortie.route[Math.min(st.gate, st.sortie.gates) - 1][1];
  st.gateZ = 0.5;
  st.decision = { tank: tankDecision, wind: windDecision, hive: hiveDecision,
    fuel: fuelDecision, land: landingDecision }[kind](st);
  st.screen = "fly"; st.camera = "chase"; st.shotFreeze = true;
  for (let i = 0; i < 50; i++) spawnSpray(true);
}
if (shot === "juice") {
  Object.assign(st, {
    screen: "fly", camera: "chase", gate: 6, gatesDone: 5, gateZ: 0.42,
    gateLane: st.sortie.route[5][0], gateAlt: st.sortie.route[5][1],
    combo: 6, bestCombo: 6, score: 3840, displayScore: 3560, scorePulse: 1,
    tank: 34, fuel: 62, hull: 84, centreGates: 4, cleanRows: 5,
    ledger: { spray: 940, gates: 600, swath: 1575, drift: 300, bonus: 425, penalty: 0 },
    bonusPts: 425, spraying: true, banner: "CLEAN SWATH ×6  +725", bannerAt: 0,
    radio: RADIO_LINES.clean, mood: "happy",
  });
  st.checklist[0].done = true;
  st.checklist[1] = { label: "Centre gates 4/8", done: true };
  st.checklist[2].label = "Rows 6-8 · clean ×6";
  st.popups.push({ x: 640, y: 372, text: "+725", col: "#ffe89a", at: -0.15, big: true });
  spawnBurst(490, 420, 38, ["#ffe89a", "#8dff9a", "#ffffff"], 250);
  for (const b of st.bursts) b.at = -0.22;
  st.shockwaves.push({ x: 490, y: 420, at: -0.18, col: "#ffcd6e", w: 7 });
  for (let i = 0; i < 60; i++) spawnSpray(true);
  st.shotFreeze = true;
}
else if (shot === "score") {
  st.screen = "fly"; st.camera = "chase"; st.mouseSteer = false;
  st.tank = 100; st.fuel = 100;
  st.lane = st.gateLane - st.driftM * 4.4 / 300;
  st.alt = st.gateAlt;
  keys.Space = true;
  for (let i = 0; i < 466; i++) step(1 / 30);
  keys.Space = false;
  st.decision = null;
  st.shotFreeze = true;
  console.log("score-sim", st.score, JSON.stringify(st.ledger), "t", st.t, "popups", JSON.stringify(st.popups));
}
else if (shot && shot.startsWith("decision-")) { /* staged above */ }
else if (shot === "cover") { st.screen = "fly"; st.camera = "chase"; st.shotFreeze = true; }
else if (shot === "cockpit") { st.screen = "fly"; st.camera = "cockpit"; st.shotFreeze = true; }
else if (shot === "debrief") { st.screen = "debrief"; }
else if (shot === "map") { st.screen = "map"; }
else st.screen = "title";
cv.focus();
requestAnimationFrame(frame);
