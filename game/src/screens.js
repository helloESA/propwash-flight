// Season map (scale proof), cockpit view, debrief with 24 feats.
import { SORTIES, BIPLANES, REFIT_SLOTS, FEATS, FEAT_ICONS } from "./data.js?v=17";
import { rr, txt, txtFit, woodPanel, keycap } from "./hud.js?v=17";
import { drawBiplane } from "./plane.js?v=17";
import { VALLEY } from "./world.js?v=17";

export function drawSeasonMap(x, st, t) {
  // valley from above: patchwork, river, locust shadow in the west
  const sky = x.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, "#8fd2ef"); sky.addColorStop(1, "#fdf0c0");
  x.fillStyle = sky; x.fillRect(0, 0, 1280, 800);
  const cols = ["#8fce62", "#e8c85a", "#5fae4e", "#a8d86e", "#d9b84a", "#7cc24f"];
  for (let i = 0; i < 10; i++) for (let j = 0; j < 7; j++) {
    x.fillStyle = cols[(i * 2 + j) % 6];
    x.fillRect(24 + i * 74, 128 + j * 56, 74, 56);
    x.strokeStyle = "rgba(50,95,42,.5)"; x.lineWidth = 2;
    x.strokeRect(24 + i * 74, 128 + j * 56, 74, 56);
  }
  // valley slopes west+east framing the patchwork, as in flight
  for (const side of [-1, 1]) for (let band = 0; band < 3; band++) {
    x.fillStyle = ["#6fae5e","#58954e","#437c3e"][band];
    const bx = side < 0 ? 24 : 764 - (band + 1) * 22;
    x.beginPath(); x.moveTo(bx, 128);
    for (let yy = 128; yy <= 520; yy += 44)
      x.lineTo(bx + (side < 0 ? 1 : -1) * ((band + 1) * 22 + Math.sin(yy * 0.02 + band * 2) * 9), yy);
    x.lineTo(bx, 520); x.closePath(); x.fill();
    x.fillStyle = "#2f6e3d";
    for (let i = 0; i < 14; i++) {
      const ty = 150 + ((i * 67 + band * 31) % 350);
      const tx = bx + (side < 0 ? 1 : -1) * (8 + (i * 29) % ((band + 1) * 19));
      x.beginPath(); x.moveTo(tx, ty - 13); x.lineTo(tx - 7, ty + 5);
      x.lineTo(tx + 7, ty + 5); x.closePath(); x.fill();
    }
  }
  // river: same winding course as terrain + minimap (VALLEY.river)
  x.lineCap = "round";
  for (const [w2, col] of [[34, "#e3cf9a"], [26, "#2f8fc4"], [18, "#4fb6d9"], [8, "#a8e4f7"]]) {
    x.strokeStyle = col; x.lineWidth = w2; x.beginPath();
    const pts = VALLEY.river.map(([u, v]) => [24 + u * 740, 128 + v * 392]);
    x.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mxp = (pts[i][0] + pts[i + 1][0]) / 2, myp = (pts[i][1] + pts[i + 1][1]) / 2;
      x.quadraticCurveTo(pts[i][0], pts[i][1], mxp, myp);
    }
    x.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    x.stroke();
  }
  x.strokeStyle = "#d8b25e"; x.lineWidth = 5;
  x.beginPath(); x.roundRect(24, 128, 740, 392, 18); x.stroke();
  for (const lm of VALLEY.landmarks) {
    const lx = 24 + lm.u * 740, ly = 128 + lm.v * 392, lab = lm.name;
    x.font = "700 13px Fredoka, Arial, sans-serif"; x.textAlign = "center";
    x.fillStyle = "rgba(10,32,44,.6)";
    const w3 = x.measureText(lab).width + 16;
    x.beginPath(); x.roundRect(lx - w3 / 2, ly - 13, w3, 21, 10); x.fill();
    x.fillStyle = "#fff6dc"; x.fillText(lab, lx, ly + 2);
    x.fillStyle = "#ffd76e"; x.beginPath(); x.arc(lx, ly + 14, 3, 0, 7); x.fill();
    x.textAlign = "left";
  }
  txt(x, "N ↑", 724, 152, 17, "#123028", "center");
  x.fillStyle = "rgba(58,44,24,.5)";
  x.beginPath(); x.ellipse(60, 310, 130, 230, 0, 0, 7); x.fill();
  x.fillStyle = "#241a08";
  for (let i = 0; i < 70; i++) {
    x.beginPath();
    x.ellipse(10 + ((i * 61 + t * 30) % 190), 130 + ((i * 47) % 380), 4, 2.4, 0, 0, 7);
    x.fill();
  }
  txt(x, "LOCUST FRONT →", 34, 560, 19, "#3a2a10");
  woodPanel(x, 24, 16, 760, 92);
  txtFit(x, "PROPWASH: LAST SEASON", 52, 58, 36, "#fff3d6", "left", 700, 18);
  txtFit(x, "10 harvest sorties · 3 biplanes · 18 refits · 24 feats", 54, 88, 20, "#ffcd6e", "left", 700, 12);
  rr(x, 812, 16, 444, 92, 16, "rgba(10,32,44,.94)", "#d8b25e");
  txt(x, "SEASON", 836, 48, 16, "#ffcd6e");
  txtFit(x, `Score ${st.totalScore} · Feats ${st.feats.size}/24`, 836, 80, 24, "#ffffff", "left", 396, 13);
  // sortie route
  const nodes = SORTIES.map((s, i) => [104 + i * 74, 322 + Math.sin(i * 1.15) * 104]);
  x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 5; x.setLineDash([14, 10]);
  x.beginPath();
  nodes.forEach(([nx, ny], i) => i ? x.lineTo(nx, ny) : x.moveTo(nx, ny));
  x.stroke(); x.setLineDash([]);
  SORTIES.forEach((s, i) => {
    const [nx, ny] = nodes[i];
    const done = st.grades[i], cur = i === st.sortieIndex;
    x.fillStyle = done ? "#268034" : cur ? "#ffb020" : "#5a6a72";
    x.beginPath(); x.arc(nx, ny, cur ? 30 : 24, 0, 7); x.fill();
    x.strokeStyle = "#ffffff"; x.lineWidth = 4; x.stroke();
    txt(x, done || String(i + 1), nx, ny + 9, 24, "#ffffff", "center");
    txtFit(x, s.name, nx, ny + 50, 13.5, "#123028", "center", 72, 9);
    txtFit(x, s.verb, nx, ny + 72, 13, "#0a6b3a", "center", 72, 9);
  });
  // biplane cards
  BIPLANES.forEach((p, i) => {
    const a = 24 + i * 252, sel = i === st.planeIndex;
    rr(x, a, 540, 240, 150, 16, sel ? "#fff6dc" : "rgba(255,246,220,.82)",
      sel ? "#c0392b" : "#96703c");
    drawBiplane(x, a + 112, 596, 0.30, 0, 0, p, false);
    txtFit(x, `${p.code} ${p.name}`, a + 18, 662, 22, "#342412", "left", 204, 12);
    txtFit(x, p.role, a + 18, 684, 14, "#6e5028", "left", 204, 9);
  });
  // refit grid 6x3
  rr(x, 788, 540, 468, 150, 16, "rgba(10,32,44,.94)", "#d8b25e");
  txt(x, "REFITS 18 · 6 SLOTS × 3 TIERS", 812, 570, 18, "#ffcd6e");
  REFIT_SLOTS.forEach((slot, i) => {
    const a = 812 + (i % 3) * 150, b = 584 + Math.floor(i / 3) * 52;
    txtFit(x, slot.slot, a, b + 16, 15, "#ffffff", "left", 140, 10);
    for (let tier = 0; tier < 3; tier++) {
      const owned = st.refits[i] > tier;
      rr(x, a + tier * 34, b + 24, 28, 18, 6, owned ? "#8dff9a" : "rgba(255,255,255,.18)",
        "#d8b25e");
    }
  });
  txtFit(x, "← → choose sortie · ↑ ↓ choose biplane · ENTER fly · H controls",
    640, 742, 21, "#123028", "center", 1220, 12);
  txtFit(x, st.sortie.brief, 640, 772, 19, "#0a4628", "center", 1220, 11);
}

export function drawCockpit(x, st, t) {
  // panel across the lower half, valley through the windscreen
  const g = x.createLinearGradient(0, 430, 0, 712);
  g.addColorStop(0, "#6b4423"); g.addColorStop(1, "#33200f");
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(0, 800); x.lineTo(0, 500);
  x.quadraticCurveTo(640, 408, 1280, 500);
  x.lineTo(1280, 800); x.closePath(); x.fill();
  x.strokeStyle = "#d8b25e"; x.lineWidth = 6;
  x.beginPath(); x.moveTo(0, 500); x.quadraticCurveTo(640, 408, 1280, 500); x.stroke();
  // windscreen frame + pillars
  x.strokeStyle = "#432812"; x.lineWidth = 26;
  x.beginPath(); x.moveTo(60, 520); x.lineTo(210, 90); x.stroke();
  x.beginPath(); x.moveTo(1220, 520); x.lineTo(1070, 90); x.stroke();
  x.beginPath(); x.moveTo(210, 90); x.quadraticCurveTo(640, 30, 1070, 90); x.stroke();
  // nose + prop blur low centre
  x.fillStyle = "#a8321f";
  x.beginPath(); x.ellipse(640, 486, 150, 62, 0, Math.PI, 0); x.fill();
  x.save(); x.globalAlpha = 0.22; x.fillStyle = "#4a3a28";
  x.beginPath(); x.ellipse(640, 452, 210, 210, 0, 0, 7); x.fill(); x.restore();
  x.strokeStyle = "rgba(70,55,35,.5)"; x.lineWidth = 5;
  x.beginPath(); x.ellipse(640, 452, 210, 210, 0, 0, 7); x.stroke();
  // six big gauges
  const gauges = [
    ["AIRSPEED", Math.round(st.speed) + " KT", (st.speed - 40) / 110],
    ["ATTITUDE", "", 0.5],
    ["ALTIMETER", Math.round(st.alt) + " FT", st.alt / 900],
    ["HEADING", Math.round(st.heading) + "°", st.heading / 360],
    ["VERT SPD", Math.round(st.vs) + " FPM", 0.5 + st.vs / 1600],
    ["ENGINE", st.deadstick ? "DEAD" : "2,400", st.deadstick ? 0 : 0.72],
  ];
  gauges.forEach(([label, val, frac], i) => {
    const gx = 238 + i * 162, gy = 592;
    const gg = x.createRadialGradient(gx - 18, gy - 22, 8, gx, gy, 74);
    gg.addColorStop(0, "#2a5674"); gg.addColorStop(1, "#081826");
    x.fillStyle = gg; x.beginPath(); x.arc(gx, gy, 72, 0, 7); x.fill();
    x.strokeStyle = "#d8b25e"; x.lineWidth = 7; x.stroke();
    if (label === "ATTITUDE") {
      // artificial horizon that banks and pitches with the plane
      x.save();
      x.beginPath(); x.arc(gx, gy, 64, 0, 7); x.clip();
      x.translate(gx, gy); x.rotate(-st.bank * 0.55);
      x.fillStyle = "#5fc6e8"; x.fillRect(-90, -90 + st.pitch * 44, 180, 90);
      x.fillStyle = "#8a6a3a"; x.fillRect(-90, st.pitch * 44, 180, 90);
      x.strokeStyle = "#ffffff"; x.lineWidth = 3;
      x.beginPath(); x.moveTo(-90, st.pitch * 44); x.lineTo(90, st.pitch * 44); x.stroke();
      x.restore();
      x.strokeStyle = "#ffd76e"; x.lineWidth = 6; x.lineCap = "round";
      x.beginPath();
      x.moveTo(gx - 34, gy); x.lineTo(gx - 10, gy); x.lineTo(gx, gy + 9);
      x.lineTo(gx + 10, gy); x.lineTo(gx + 34, gy);
      x.stroke();
    } else {
      for (let a = -210; a <= 30; a += 30) {
        const r = a * Math.PI / 180;
        x.strokeStyle = "#fff3d6"; x.lineWidth = 3;
        x.beginPath();
        x.moveTo(gx + 52 * Math.cos(r), gy + 52 * Math.sin(r));
        x.lineTo(gx + 61 * Math.cos(r), gy + 61 * Math.sin(r));
        x.stroke();
      }
      const r = (-210 + 240 * Math.max(0, Math.min(1, frac))) * Math.PI / 180;
      x.strokeStyle = "#ff5a3c"; x.lineWidth = 7; x.lineCap = "round";
      x.beginPath(); x.moveTo(gx, gy);
      x.lineTo(gx + 56 * Math.cos(r), gy + 56 * Math.sin(r)); x.stroke();
      x.fillStyle = "#ffcd6e"; x.beginPath(); x.arc(gx, gy, 8, 0, 7); x.fill();
      txtFit(x, val, gx, gy + 42, 19, "#ffffff", "center", 104, 11);
    }
    txtFit(x, label, gx, gy + 92, 15, "#ffcd6e", "center", 150, 10);
  });
  // yoke
  x.strokeStyle = "#26313a"; x.lineWidth = 17; x.lineCap = "round";
  x.beginPath(); x.moveTo(640, 712); x.lineTo(640, 668); x.stroke();
  x.save(); x.translate(640, 662); x.rotate(st.bank * 0.5);
  x.beginPath(); x.moveTo(-86, -26); x.quadraticCurveTo(0, 22, 86, -26); x.stroke();
  x.restore();
  // PAPI glide lights + landing card
  rr(x, 952, 252, 300, 196, 16, "rgba(10,32,44,.94)", "#d8b25e");
  txt(x, "LANDING RWY 27", 976, 288, 21, "#fff3d6");
  for (let i = 0; i < 4; i++) {
    const on = i < st.papi;
    x.fillStyle = on ? "#ff5a3c" : "#ffffff";
    x.beginPath(); x.arc(1000 + i * 56, 322, 17, 0, 7); x.fill();
    x.strokeStyle = "#d8b25e"; x.lineWidth = 3; x.stroke();
  }
  txtFit(x, `Sink ${Math.round(-st.vs)} FPM · Centre ${st.centreErr} M`, 976, 368, 18, "#ffffff", "left", 254, 10);
  txtFit(x, `Speed ${Math.round(st.speed)} KT · Wind ${Math.round(st.windKt)} KT`, 976, 396, 18, "#ffffff", "left", 254, 10);
  txtFit(x, st.decision ? `1 ${st.decision.options[0].label}   2 ${st.decision.options[1].label}` : "Grade preview: " + st.gradePreview,
    976, 428, 19, "#8dff9a", "left", 254, 11);
  txt(x, "C = chase view", 1180, 700, 16, "#ffcd6e", "center");
}

export function drawDebrief(x, st) {
  const sky = x.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, "#8fd2ef"); sky.addColorStop(1, "#fdf0c0");
  x.fillStyle = sky; x.fillRect(0, 0, 1280, 800);
  const cols = ["#8fce62", "#e8c85a", "#5fae4e", "#a8d86e"];
  for (let i = 0; i < 12; i++) {
    x.fillStyle = cols[i % 4];
    x.fillRect(i * 112, 660 + (i % 3) * 34, 112, 140);
  }
  woodPanel(x, 24, 16, 700, 92);
  txtFit(x, `DEBRIEF · ${st.sortie.name.toUpperCase()}`, 52, 58, 34, "#fff3d6", "left", 644, 17);
  txtFit(x, st.sortie.goal, 54, 88, 19, "#ffcd6e", "left", 644, 11);
  // big grade stamp
  x.save(); x.translate(1130, 62); x.rotate(-0.14);
  x.strokeStyle = st.grade === "S" || st.grade === "A" ? "#268034" : "#c0392b";
  x.lineWidth = 8;
  x.beginPath(); x.arc(0, 0, 46, 0, 7); x.stroke();
  txt(x, st.grade, 0, 21, 58, x.strokeStyle, "center");
  x.restore();
  txt(x, "GRADE", 1130, 124, 13, "#123028", "center");
  // results table
  rr(x, 24, 128, 560, 330, 18, "rgba(255,246,220,.96)", "#96703c");
  const rows = [
    ["Spray on target", "row trickle", "+" + (st.pts.spray || 0)],
    ["Clean swath", st.cleanPct + "%", "+" + st.pts.swath],
    ["Centre gates", st.centreGates + " / " + st.sortie.gates, "+" + st.pts.gates],
    ["Drift bonus (aimed upwind)", st.driftBonus + " rows", "+" + st.pts.drift],
    ["Hive penalty", st.hiveHits ? st.hiveHits + " hits" : "none", "-" + st.pts.hive],
    ["Fuel / tank left", Math.round(st.fuel) + "% / " + Math.round(st.tank) + "%", "+" + st.pts.fuel],
    ["Hull", Math.round(st.hull) + "%", "+" + st.pts.hull],
    ["Landing", st.landingGrade, "+" + st.pts.landing],
    ["Decision calls", st.bonusPts ? "bonus banked" : "none", "+" + (st.pts.bonus || 0)],
    ["Sortie score", "", String(st.score)],
  ];
  rows.forEach(([a, b, c], i) => {
    const y = 162 + i * 30;
    txtFit(x, a, 52, y, 19, i === rows.length - 1 ? "#342412" : "#4a3a22", "left", 316, 12);
    txtFit(x, b, 380, y, 20, "#0a4628", "left", 96, 12);
    txtFit(x, c, 556, y, 20, c.startsWith("-") && c !== "-0" ? "#c0392b" : "#268034", "right", 72, 12);
    if (i < rows.length - 1) {
      x.strokeStyle = "rgba(150,112,60,.4)"; x.lineWidth = 2;
      x.beginPath(); x.moveTo(52, y + 10); x.lineTo(556, y + 10); x.stroke();
    }
  });
  txtFit(x, "“" + st.radio + "” - Mabel, silo tower", 52, 494, 19, "#6e5028", "left", 532, 11);
  // pilot and Mabel react to the grade, side by side
  drawBiplane(x, 210, 600, 0.34, st.grade === "F" ? 0.4 : -0.15, 0, BIPLANES[st.planeIndex], false);
  const mood = st.grade === "S" || st.grade === "A" ? "happy" : st.grade === "F" ? "worried" : "calm";
  drawMabelPortrait(x, 470, 584, 1.15, mood);
  txt(x, mood === "happy" ? "Mabel is beaming" : mood === "worried" ? "Mabel is worried" : "Mabel approves",
    470, 660, 17, "#123028", "center");
  // 24 feats grid, icons drawn with code
  rr(x, 612, 128, 644, 410, 18, "rgba(10,32,44,.96)", "#d8b25e");
  txt(x, `FEATS ${st.feats.size} / 24`, 640, 166, 26, "#fff3d6");
  FEATS.forEach((name, i) => {
    const a = 640 + (i % 4) * 156, b = 186 + Math.floor(i / 4) * 58;
    const got = st.feats.has(i);
    rr(x, a, b, 144, 50, 12, got ? "#fff6dc" : "rgba(255,255,255,.10)",
      got ? "#ffb020" : "rgba(216,178,94,.4)");
    featIcon(x, FEAT_ICONS[i], a + 26, b + 25, got);
    txtFit(x, name, a + 48, b + 21, 11, got ? "#342412" : "#8a97a2", "left", 90, 8);
    txt(x, got ? "UNLOCKED" : "locked", a + 48, b + 39, 11, got ? "#268034" : "#5a6a72");
  });
  // season log strip
  rr(x, 612, 540, 644, 128, 16, "rgba(10,32,44,.94)", "#d8b25e");
  txt(x, "SEASON LOG", 640, 568, 17, "#ffcd6e");
  SORTIES.forEach((s, i) => {
    const a = 640 + (i % 5) * 124, rowY = i < 5 ? 592 : 640;
    txtFit(x, `${i + 1}. ${s.name}`, a, rowY, 12, "#ffffff", "left", 118, 8);
    txtFit(x, st.grades[i] ? "Grade " + st.grades[i] : i === st.sortieIndex ? "just flown" : "ahead",
      a, rowY + 17, 11.5, st.grades[i] ? "#8dff9a" : "#c8b490", "left", 118, 8);
  });
  keycap(x, 470, 712, "ENTER", 92);
  txt(x, "next sortie", 540, 720, 22, "#123028");
  keycap(x, 760, 712, "M", 46);
  txt(x, "season map", 800, 720, 22, "#123028");
}

export function featIcon(x, kind, cx, cy, got) {
  const col = got ? "#c97a14" : "#5a6a72";
  x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 3.4; x.lineCap = "round";
  x.save(); x.translate(cx, cy);
  switch (kind) {
    case "gate": x.beginPath(); x.arc(0, 0, 13, 0, 7); x.stroke(); break;
    case "combo": txt(x, "x8", 0, 7, 19, col, "center"); break;
    case "hive":
      x.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        i ? x.lineTo(13 * Math.cos(a), 13 * Math.sin(a)) : x.moveTo(13, 0);
      }
      x.closePath(); x.stroke(); break;
    case "tank": x.strokeRect(-9, -14, 18, 28); x.fillRect(-9, 2, 18, 12); break;
    case "clock":
      x.beginPath(); x.arc(0, 0, 13, 0, 7); x.stroke();
      x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -9); x.moveTo(0, 0); x.lineTo(7, 3); x.stroke();
      break;
    case "bird":
      x.beginPath(); x.moveTo(-15, 4); x.quadraticCurveTo(-5, -8, 0, 0);
      x.quadraticCurveTo(5, -8, 15, 4); x.stroke(); break;
    case "fire":
      x.beginPath(); x.moveTo(-9, 13); x.quadraticCurveTo(0, -18, 9, 13);
      x.quadraticCurveTo(0, 6, -9, 13); x.fill(); break;
    case "flower":
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5;
        x.beginPath(); x.arc(8 * Math.cos(a), 8 * Math.sin(a), 6, 0, 7); x.stroke();
      }
      x.beginPath(); x.arc(0, 0, 4, 0, 7); x.fill(); break;
    case "star":
      x.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 6 : 14;
        i ? x.lineTo(r * Math.cos(a), r * Math.sin(a)) : x.moveTo(r * Math.cos(a), r * Math.sin(a));
      }
      x.closePath(); x.fill(); break;
    case "shield":
      x.beginPath(); x.moveTo(0, -14); x.lineTo(12, -8); x.lineTo(12, 4);
      x.quadraticCurveTo(12, 12, 0, 15); x.quadraticCurveTo(-12, 12, -12, 4);
      x.lineTo(-12, -8); x.closePath(); x.stroke(); break;
    case "wind":
      x.beginPath(); x.moveTo(-14, -6); x.lineTo(8, -6);
      x.moveTo(-14, 2); x.lineTo(13, 2); x.moveTo(-14, 10); x.lineTo(4, 10); x.stroke();
      break;
    case "seed":
      x.beginPath(); x.ellipse(0, 2, 7, 11, 0.4, 0, 7); x.stroke();
      x.beginPath(); x.moveTo(3, -8); x.quadraticCurveTo(10, -15, 14, -12); x.stroke();
      break;
    default: // swath, wing, glide, dawn, locust, push, wire, valley
      x.beginPath(); x.moveTo(-15, 8); x.quadraticCurveTo(0, -14, 15, 8); x.stroke();
      x.beginPath(); x.moveTo(-15, 13); x.lineTo(15, 13); x.stroke();
  }
  x.restore();
}

// ---- Opening screen + interactive menu (not the cover screenshot) ----
export const MENU_ITEMS = [
  { id: "start", label: "START SORTIE", detail: "fly the next rows" },
  { id: "map", label: "SEASON MAP", detail: "10 sorties over Valley 7" },
  { id: "hangar", label: "HANGAR", detail: "3 biplanes · 18 refits" },
  { id: "feats", label: "FEATS", detail: "24 valley honours" },
  { id: "guide", label: "HOW TO FLY", detail: "controls and drift" },
  { id: "settings", label: "SETTINGS", detail: "sound and camera" },
];
export function menuRect(i) { return { x: 430, y: 356 + i * 62, w: 420, h: 52 }; }

export function drawTitle(x, st, t, drawWorldFn, world) {
  drawWorldFn(x, world, { ...st, sortie: SORTIES[st.sortieIndex], camX: Math.sin(t * 0.24) * 0.35, locustEta: 200 }, t);
  // hero biplane sweeping across the valley, banking gently
  const hx = 640 + Math.sin(t * 0.42) * 300;
  const hy = 292 + Math.sin(t * 0.9) * 18;
  drawBiplane(x, hx, hy, 0.62, Math.cos(t * 0.42) * 0.55, 0, BIPLANES[st.planeIndex], true);
  // logo plate: ornament beside wordmark
  woodPanel(x, 290, 54, 700, 150);
  x.strokeStyle = "#ffcd6e"; x.lineWidth = 7;
  x.beginPath(); x.arc(392, 129, 46, 0, 7); x.stroke();
  x.lineWidth = 6; x.lineCap = "round";
  x.beginPath(); x.moveTo(392, 90); x.lineTo(392, 168); x.stroke();
  x.beginPath(); x.moveTo(360, 129); x.lineTo(424, 129); x.stroke();
  x.fillStyle = "#ff8a5a"; x.beginPath(); x.arc(392, 129, 11, 0, 7); x.fill();
  txtFit(x, "PROPWASH", 462, 122, 72, "#fff3d6", "left", 500, 30);
  txtFit(x, "LAST SEASON · before the locust front", 464, 164, 21, "#ffcd6e", "left", 500, 12);
  rr(x, 330, 216, 620, 64, 18, "rgba(255,246,220,.94)", "#96703c");
  txtFit(x, "10 harvest sorties · 3 biplanes · 18 refits · 24 feats", 640, 243, 21, "#123028", "center", 580, 12);
  txtFit(x, `Sortie ${st.sortieIndex + 1}: ${SORTIES[st.sortieIndex].name} — ${SORTIES[st.sortieIndex].goal}`,
    640, 269, 18, "#0a4628", "center", 580, 11);
  MENU_ITEMS.forEach((item, i) => {
    const r = menuRect(i);
    const sel = i === st.menuIndex;
    const lift = sel ? Math.sin(t * 6) * 2 : 0;
    rr(x, r.x, r.y + lift, r.w, r.h, 16,
      sel ? "#fff6dc" : "rgba(10,32,44,.88)", sel ? "#c0392b" : "#d8b25e");
    if (sel) {
      x.fillStyle = "#c0392b";
      x.beginPath();
      x.moveTo(r.x + 22, r.y + 16 + lift); x.lineTo(r.x + 40, r.y + 26 + lift);
      x.lineTo(r.x + 22, r.y + 36 + lift); x.closePath(); x.fill();
    }
    txtFit(x, item.label, r.x + 56, r.y + 34 + lift, 25, sel ? "#342412" : "#fff3d6", "left", 196, 14);
    txtFit(x, item.detail, r.x + r.w - 18, r.y + 33 + lift, 15,
      sel ? "#6e5028" : "#ffcd6e", "right", 156, 9);
  });
  drawMabelPortrait(x, 1128, 640, 1.25, "happy");
  rr(x, 1032, 700, 192, 56, 14, "rgba(255,246,220,.92)", "#96703c");
  txt(x, "Mabel · silo tower", 1128, 722, 16, "#123028", "center");
  txt(x, "“Aim upwind, kid.”", 1128, 746, 16, "#0a4628", "center");
  txt(x, "↑ ↓ choose · ENTER select · click a menu item", 560, 762, 19, "#123028", "center");
  if (st.fade > 0) {
    x.fillStyle = `rgba(10,24,38,${st.fade})`;
    x.fillRect(0, 0, 1280, 800);
  }
}

export function drawHangar(x, st, t) {
  const sky = x.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, "#5a4632"); sky.addColorStop(1, "#2c1a0c");
  x.fillStyle = sky; x.fillRect(0, 0, 1280, 800);
  x.strokeStyle = "rgba(255,220,150,.16)"; x.lineWidth = 8;
  for (let i = 0; i < 7; i++) {
    x.beginPath(); x.moveTo(i * 210, 800); x.lineTo(640 + (i - 3) * 90, 120); x.stroke();
  }
  woodPanel(x, 24, 16, 700, 92);
  txt(x, "HANGAR", 52, 58, 38, "#fff3d6");
  txtFit(x, "3 biplanes · 18 refits (6 slots × 3 tiers) · ← → plane · ESC back", 54, 88, 19, "#ffcd6e", "left", 644, 11);
  BIPLANES.forEach((p, i) => {
    const a = 40 + i * 408, sel = i === st.planeIndex;
    rr(x, a, 140, 384, 300, 18, sel ? "#fff6dc" : "rgba(255,246,220,.78)",
      sel ? "#c0392b" : "#96703c");
    drawBiplane(x, a + 192, 262 + (sel ? Math.sin(t * 3) * 5 : 0), 0.52, 0, 0, p, sel);
    txtFit(x, `${p.code} ${p.name}`, a + 28, 372, 30, "#342412", "left", 328, 16);
    txtFit(x, p.role, a + 28, 400, 18, "#6e5028", "left", 328, 11);
    const bars = [["SPEED", p.speed / 1.3], ["TURN", p.turn / 1.4],
                  ["TANK", p.tank / 1.6], ["HULL", p.hull / 140]];
    bars.forEach(([lab, v], j) => {
      const y = 414 + j * 0; // compact single row handled below
    });
    bars.forEach(([lab, v], j) => {
      const bx = a + 28 + (j % 2) * 178, by = 412 + Math.floor(j / 2) * 0;
    });
    txtFit(x, `Speed ${p.speed.toFixed(2)} · Turn ${p.turn.toFixed(2)} · Tank ${p.tank.toFixed(2)} · Hull ${p.hull}`,
      a + 28, 428, 16, "#0a4628", "left", 328, 10);
  });
  rr(x, 40, 472, 1200, 252, 18, "rgba(10,32,44,.96)", "#d8b25e");
  txt(x, "REFITS — every tier changes a real number in flight", 68, 510, 24, "#fff3d6");
  REFIT_SLOTS.forEach((slot, i) => {
    const a = 68 + (i % 3) * 392, b = 532 + Math.floor(i / 3) * 96;
    txtFit(x, slot.slot.toUpperCase(), a, b + 20, 19, "#ffcd6e", "left", 376, 11);
    slot.tiers.forEach((tier, j) => {
      const owned = st.refits[i] > j;
      rr(x, a + j * 128, b + 30, 120, 44, 10,
        owned ? "#8dff9a" : "rgba(255,255,255,.12)", "#d8b25e");
      txtFit(x, tier, a + j * 128 + 60, b + 50, 13, owned ? "#145a2a" : "#c8d4dc", "center", 112, 8);
      txtFit(x, slot.effect[j], a + j * 128 + 60, b + 68, 10.5,
        owned ? "#145a2a" : "#8a97a2", "center", 112, 7.5);
    });
  });
  txt(x, "ENTER fly this biplane · ESC menu", 640, 762, 20, "#ffcd6e", "center");
}

export function drawFeatsScreen(x, st) {
  const sky = x.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, "#8fd2ef"); sky.addColorStop(1, "#fdf0c0");
  x.fillStyle = sky; x.fillRect(0, 0, 1280, 800);
  woodPanel(x, 24, 16, 760, 92);
  txt(x, "VALLEY FEATS", 52, 58, 38, "#fff3d6");
  txtFit(x, `${st.feats.size} / 24 unlocked · icons drawn in code, honours earned in flight`, 54, 88, 19, "#ffcd6e", "left", 700, 11);
  rr(x, 24, 128, 1232, 560, 18, "rgba(10,32,44,.96)", "#d8b25e");
  FEATS.forEach((name, i) => {
    const a = 52 + (i % 4) * 300, b = 156 + Math.floor(i / 4) * 86;
    const got = st.feats.has(i);
    rr(x, a, b, 282, 72, 14, got ? "#fff6dc" : "rgba(255,255,255,.10)",
      got ? "#ffb020" : "rgba(216,178,94,.4)");
    featIcon(x, FEAT_ICONS[i], a + 40, b + 36, got);
    txtFit(x, name, a + 76, b + 32, 19, got ? "#342412" : "#8a97a2", "left", 196, 11);
    txtFit(x, got ? "UNLOCKED" : "still ahead of you", a + 76, b + 56, 15,
      got ? "#268034" : "#5a6a72", "left", 196, 10);
  });
  txt(x, "ESC menu", 640, 742, 20, "#123028", "center");
}

export function drawSettings(x, st) {
  const sky = x.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, "#8fd2ef"); sky.addColorStop(1, "#fdf0c0");
  x.fillStyle = sky; x.fillRect(0, 0, 1280, 800);
  woodPanel(x, 340, 120, 600, 92);
  txt(x, "SETTINGS", 640, 164, 38, "#fff3d6", "center");
  txt(x, "↑ ↓ choose · ← → change · ESC menu", 640, 196, 18, "#ffcd6e", "center");
  const rows = [
    ["Sound", st.sound ? "ON" : "OFF"],
    ["Camera", st.camera === "chase" ? "CHASE" : "COCKPIT"],
    ["Mouse steer", st.mouseSteer ? "ON" : "OFF"],
  ];
  rows.forEach(([lab, val], i) => {
    const sel = i === st.settingIndex;
    rr(x, 390, 260 + i * 92, 500, 72, 16,
      sel ? "#fff6dc" : "rgba(10,32,44,.9)", sel ? "#c0392b" : "#d8b25e");
    txtFit(x, lab, 430, 306 + i * 92, 27, sel ? "#342412" : "#fff3d6", "left", 260, 15);
    txtFit(x, "‹ " + val + " ›", 850, 306 + i * 92, 27, sel ? "#c0392b" : "#ffcd6e", "right", 150, 15);
  });
  txt(x, "Settings apply at once and stay for the season.", 640, 580, 19, "#123028", "center");
}

// Mabel portrait, code-drawn, expression by mood. Shared by title/debrief.
export function drawMabelPortrait(x, cx, cy, s, mood) {
  x.save(); x.translate(cx, cy); x.scale(s, s);
  x.fillStyle = "#1d6e8c";
  x.beginPath(); x.ellipse(0, 58, 46, 34, 0, Math.PI, 0); x.fill(); // shoulders
  x.fillStyle = "#ffd6aa";
  x.beginPath(); x.arc(0, 0, 42, 0, 7); x.fill();
  x.strokeStyle = "#d8b25e"; x.lineWidth = 5; x.stroke();
  x.fillStyle = "#7a4a2b";
  x.beginPath(); x.arc(0, -12, 42, Math.PI, 0); x.fill();
  x.fillRect(-42, -14, 12, 34); x.fillRect(30, -14, 12, 34);
  x.fillStyle = "#342412";
  x.beginPath(); x.arc(-14, 2, 4.5, 0, 7); x.arc(14, 2, 4.5, 0, 7); x.fill();
  x.strokeStyle = "#5a3a22"; x.lineWidth = 4; x.lineCap = "round";
  if (mood === "worried") {
    x.beginPath(); x.moveTo(-24, -10); x.lineTo(-6, -4); x.stroke();
    x.beginPath(); x.moveTo(24, -10); x.lineTo(6, -4); x.stroke();
  } else if (mood === "stern") {
    x.beginPath(); x.moveTo(-24, -6); x.lineTo(-6, -6); x.stroke();
    x.beginPath(); x.moveTo(6, -6); x.lineTo(24, -6); x.stroke();
  } else {
    x.beginPath(); x.arc(-14, -6, 8, Math.PI * 1.15, Math.PI * 1.85); x.stroke();
    x.beginPath(); x.arc(14, -6, 8, Math.PI * 1.15, Math.PI * 1.85); x.stroke();
  }
  x.strokeStyle = "#a03c28"; x.lineWidth = 4;
  if (mood === "happy") {
    x.fillStyle = "#7c2418";
    x.beginPath(); x.arc(0, 14, 16, 0.15, Math.PI - 0.15); x.closePath(); x.fill();
    x.fillStyle = "rgba(255,140,120,.55)";
    x.beginPath(); x.arc(-26, 14, 8, 0, 7); x.arc(26, 14, 8, 0, 7); x.fill();
  } else if (mood === "worried") {
    x.beginPath(); x.arc(0, 30, 11, Math.PI * 1.2, Math.PI * 1.8); x.stroke();
  } else if (mood === "stern") {
    x.beginPath(); x.moveTo(-14, 20); x.lineTo(14, 20); x.stroke();
  } else {
    x.beginPath(); x.arc(0, 10, 16, 0.25, Math.PI - 0.25); x.stroke();
  }
  // headset with boom mic
  x.strokeStyle = "#26313a"; x.lineWidth = 7;
  x.beginPath(); x.arc(0, -4, 46, Math.PI * 1.05, Math.PI * 1.95); x.stroke();
  x.fillStyle = "#26313a"; x.fillRect(-52, -8, 13, 24);
  x.strokeStyle = "#26313a"; x.lineWidth = 5;
  x.beginPath(); x.moveTo(-46, 14); x.quadraticCurveTo(-30, 34, -12, 30); x.stroke();
  x.fillStyle = "#26313a"; x.beginPath(); x.arc(-10, 30, 6, 0, 7); x.fill();
  x.restore();
}
