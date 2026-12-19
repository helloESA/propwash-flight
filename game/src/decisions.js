// Dynamic decision cards. Every number printed on a card is computed
// from the live sortie state at the moment the card is offered, and the
// same numbers ride along in option.effect — chooseDecision applies
// exactly what the card promised. No fixed +900, no memorised answer:
// rows left, combo at stake, tank/fuel, wind, drift and the locust
// clock all move the trade-off, and which card appears (and when)
// depends on the sortie's real conditions.

export function rowsLeft(st) {
  return Math.max(0, st.sortie.gates - st.gatesDone);
}
export function etaText(st) {
  const s = Math.max(0, Math.round(st.locustEta));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}
const good = t => ({ t, tone: "good" });
const bad = t => ({ t, tone: "bad" });
const mid = t => ({ t, tone: "mid" });

// TANK BINGO: push-on bonus scales with rows left, combo at stake and
// how dry the tank is; refill costs locust time, fuel and half the
// combo, and the strip distance follows where you actually are.
export function tankDecision(st) {
  const rows = rowsLeft(st), tank = Math.round(st.tank);
  const stripNM = Math.round((0.3 + Math.abs(st.lane) * 0.45 + (st.hull < 50 ? 0.2 : 0)) * 10) / 10;
  const etaCost = Math.round(8 + stripNM * 16);
  const fuelCost = Math.round(2 + stripNM * 4);
  const comboAfter = Math.floor(st.combo / 2);
  const bonus = 90 * rows + 55 * st.combo + Math.round(Math.max(0, 30 - tank) * 6);
  const cover = Math.floor(tank / 9);
  return {
    kind: "tank",
    title: `TANK BINGO ${tank}%`,
    sub: `${rows} rows left · combo ×${st.combo} · locust ${etaText(st)}`,
    options: [
      { label: "REFILL", color: "#268034",
        lines: [
          mid(`strip ${stripNM.toFixed(1)} NM · tank back to full`),
          bad(`locust −${etaCost}s · fuel −${fuelCost}%`),
          st.combo > 1 ? bad(`combo ×${st.combo} → ×${comboAfter}`)
            : mid("combo too small to lose"),
        ],
        effect: { tankSet: 100 * st.plane.tank, eta: -etaCost, fuel: -fuelCost,
          comboSet: comboAfter, feat: 6, radio: "refill",
          banner: `REFILLED · LOCUST −${etaCost}S` } },
      { label: "PUSH ON", color: "#c0392b",
        lines: [
          good(`+${bonus} pts, paid now`),
          mid(`tank ${tank}% covers ~${cover} of ${rows} rows`),
          bad(cover >= rows ? "dry rows still break the combo"
            : "last rows spray dry — combo at risk"),
        ],
        effect: { score: bonus, feat: 7, radio: "push",
          banner: `PUSH ON +${bonus} — MAKE IT COUNT` } },
    ],
  };
}

// WIND RISING: narrow rows pay per clean row at today's drift; the
// wide line buys combo insurance with locust time instead.
export function windDecision(st) {
  const rows = rowsLeft(st);
  const n = Math.min(3, rows);
  const per = 40 + Math.round(st.windKt) * 6;
  const etaCost = Math.round(4 + st.windKt * 0.5);
  return {
    kind: "wind",
    title: `WIND UP ${Math.round(st.windKt)} KT`,
    sub: `drift ${st.driftM} M · ${rows} rows left · combo ×${st.combo}`,
    options: [
      { label: "NARROW ROWS", color: "#c0392b",
        lines: [
          good(`next ${n} clean rows +${per} pts each`),
          mid(`aim ${st.driftM} M upwind, no slack`),
          bad(`a miss breaks combo ×${st.combo}`),
        ],
        effect: { narrow: n, narrowBonus: per,
          banner: `NARROW ROWS · +${per} PER CLEAN ROW` } },
      { label: "WIDE LINE", color: "#268034",
        lines: [
          good("combo shield: 2 misses forgiven"),
          bad(`locust −${etaCost}s on the detour`),
          mid("no bonus — the safe line home"),
        ],
        effect: { shield: 2, eta: -etaCost,
          banner: "WIDE LINE · COMBO SHIELDED ×2" } },
    ],
  };
}

// HIVES IN THE DRIFT: spray through now for a bonus priced by drift
// and combo, or hold and shift for a hive guard at locust-time cost.
export function hiveDecision(st) {
  const bonus = 150 + st.driftM * 10 + st.combo * 30;
  const etaCost = Math.round(6 + st.driftM * 0.4);
  return {
    kind: "hive",
    title: "HIVES IN THE DRIFT",
    sub: `plume bends ${st.driftM} M · combo ×${st.combo} · locust ${etaText(st)}`,
    options: [
      { label: "SPRAY NOW", color: "#c0392b",
        lines: [
          good(`+${bonus} pts, paid now`),
          bad("plume still drifts onto the hives"),
          bad("a hive hit still costs −400"),
        ],
        effect: { score: bonus, banner: `SPRAY NOW +${bonus} — MIND THE HIVES` } },
      { label: "HOLD & SHIFT", color: "#268034",
        lines: [
          good("hive guard: next 2 rows can't hit"),
          bad(`locust −${etaCost}s · no bonus`),
          mid(`combo ×${st.combo} stays alive`),
        ],
        effect: { hiveGuard: 2, eta: -etaCost,
          banner: "HOLD & SHIFT · HIVES GUARDED ×2" } },
    ],
  };
}

// FUEL THIN: divert to the near strip (fuel + lenient landing, locust
// time) or press home for a bonus priced by how thin the margin is.
export function fuelDecision(st) {
  const rows = rowsLeft(st), fuel = Math.round(st.fuel);
  const need = rows * 6 + 18;
  const etaCost = Math.round(9 + Math.abs(st.lane) * 6);
  const bonus = Math.max(0, need - fuel) * 12 + rows * 40;
  return {
    kind: "fuel",
    title: `FUEL THIN ${fuel}%`,
    sub: `${rows} rows + landing want ~${need}% · locust ${etaText(st)}`,
    options: [
      { label: "DIVERT STRIP", color: "#268034",
        lines: [
          good("fuel +18% at the near strip"),
          bad(`locust −${etaCost}s`),
          mid("landing graded lenient there"),
        ],
        effect: { fuel: 18, eta: -etaCost, divert: true,
          banner: "DIVERTING · FUEL +18%" } },
      { label: "PRESS HOME", color: "#c0392b",
        lines: [
          good(`+${bonus} pts, paid now`),
          bad(`${fuel}% for ${rows} rows and the landing`),
          bad("empty tank means dead-stick"),
        ],
        effect: { score: bonus, banner: `PRESS HOME +${bonus} — THIN MARGIN` } },
    ],
  };
}

// ON FINAL: rebuilt after every go-around with the new fuel, centre
// error and circuit count, so the loop never repeats the same card.
export function landingDecision(st) {
  const fuel = Math.round(st.fuel);
  const circuit = (st.goArounds || 0) + 1;
  const fuelCost = Math.round(5 + st.windKt * 0.35 + st.speed / 25) + (circuit - 1) * 4;
  const etaCost = Math.round(10 + st.windKt) + (circuit - 1) * 5;
  const newErr = Math.round(st.centreErr * 0.3);
  return {
    kind: "landing",
    title: st.divert ? "ON FINAL · NEAR STRIP" : "ON FINAL RWY 27",
    sub: `wind ${Math.round(st.windKt)} KT · fuel ${fuel}% · locust ${etaText(st)}`,
    options: [
      { label: "LAND", color: "#268034",
        lines: [
          mid(`grade preview: ${st.gradePreview}`),
          mid(`centre err ${st.centreErr} M · ${Math.round(st.speed)} KT`),
          st.divert ? good("divert strip: lenient grading")
            : mid("sink + centreline graded"),
        ],
        effect: { committed: true, radio: "land",
          banner: "COMMITTED — GREASE IT IN" } },
      { label: "GO AROUND", color: "#c0392b",
        lines: [
          bad(`fuel −${fuelCost}% · locust −${etaCost}s`),
          good(`realign: centre err → ${newErr} M`),
          mid(`circuit #${circuit} — costs grow each lap`),
        ],
        effect: { goAround: true, fuel: -fuelCost, eta: -etaCost,
          banner: `GO AROUND #${circuit} · FUEL −${fuelCost}%`, bannerBad: true } },
    ],
  };
}

// Which card, if any, the sortie's real conditions call for right now.
// Tank-critical first; the situational cards rotate order by sortie so
// two sorties rarely ask the same question at the same gate.
export function nextDecision(st) {
  if (st.decision || st.phase !== "work") return null;
  if (st.gatesDone === st.lastDecisionGate) return null;
  const rows = rowsLeft(st);
  if (rows <= 0) return null;
  const shown = st.decisionsShown;
  // tank threshold grows with rows left: bingo is called when the tank
  // plainly cannot cover the rows remaining, not at a fixed 20%.
  if (!shown.has("tank") && st.tank > 0 && st.tank < Math.min(34, Math.max(14, rows * 7)))
    return tankDecision(st);
  const situational = [
    ["hive", () => st.sortie.hives && st.gatesDone >= 1 && st.driftM >= 12
      && hiveDecision(st)],
    ["wind", () => st.windKt >= 10 && st.gatesDone >= 2 + (st.sortieIndex * 7) % 3
      && rows >= 3 && windDecision(st)],
    ["fuel", () => !st.deadstick && st.gatesDone >= 2 && st.fuel > 8
      && st.fuel < rows * 6 + 18 && fuelDecision(st)],
  ];
  const rot = st.sortieIndex % situational.length;
  for (let i = 0; i < situational.length; i++) {
    const [kind, make] = situational[(i + rot) % situational.length];
    if (shown.has(kind)) continue;
    const card = make();
    if (card) return card;
  }
  return null;
}
