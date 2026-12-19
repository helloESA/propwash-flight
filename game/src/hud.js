// HUD: cockpit-material panels (wood, brass, paper), instrument cards,
// functional minimap, quest checklist, decision card, radio, keycap guide.
import { VIEW, VALLEY } from "./world.js?v=17";

export function rr(x, a, b, w, h, r, fill, stroke) {
  x.beginPath(); x.roundRect(a, b, w, h, r);
  if (fill) { x.fillStyle = fill; x.fill(); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = 3; x.stroke(); }
}
export function txt(x, s, a, b, size, col, align = "left", weight = 700) {
  x.font = `${weight} ${size}px Fredoka, Arial, sans-serif`;
  x.fillStyle = col; x.textAlign = align; x.fillText(s, a, b); x.textAlign = "left";
}
// Measured text width at a size (real font metrics, not char-count guesses).
export function textW(x, s, size, weight = 700) {
  x.font = `${weight} ${size}px Fredoka, Arial, sans-serif`;
  return x.measureText(s).width;
}
// Largest size <= size at which s fits maxW (floor minSize).
export function fitSize(x, s, size, maxW, minSize = 10) {
  let sz = size;
  while (sz > minSize && textW(x, s, sz) > maxW) sz -= 0.5;
  return sz;
}
// txt() that shrinks to fit maxW instead of spilling out of its box.
export function txtFit(x, s, a, b, size, col, align, maxW, minSize = 10) {
  txt(x, s, a, b, fitSize(x, s, size, maxW, minSize), col, align);
}
export function woodPanel(x, a, b, w, h) {
  const g = x.createLinearGradient(a, b, a, b + h);
  g.addColorStop(0, "#6b4423"); g.addColorStop(1, "#432812");
  rr(x, a, b, w, h, 16, g, "#d8b25e");
  x.strokeStyle = "rgba(255,220,150,.14)"; x.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    x.beginPath(); x.moveTo(a + 10, b + h * i / 4);
    x.bezierCurveTo(a + w * 0.3, b + h * i / 4 - 5, a + w * 0.7, b + h * i / 4 + 5, a + w - 10, b + h * i / 4);
    x.stroke();
  }
  x.fillStyle = "#d8b25e";
  for (const [dx, dy] of [[15, 15], [w - 15, 15], [15, h - 15], [w - 15, h - 15]]) {
    x.beginPath(); x.arc(a + dx, b + dy, 5, 0, 7); x.fill();
  }
}

// One physical-looking keycap: bevelled top, dark skirt, centred legend.
export function keycap(x, cx, cy, label, w = 46) {
  const h = 40;
  rr(x, cx - w / 2, cy - h / 2 + 5, w, h, 9, "#2c1a0c");
  const g = x.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
  g.addColorStop(0, "#fff6dc"); g.addColorStop(1, "#e8d5a8");
  rr(x, cx - w / 2, cy - h / 2, w, h - 4, 9, g, "#96703c");
  txtFit(x, label, cx, cy + 7, label.length > 3 ? 15 : 19, "#342412", "center", w - 10, 9);
}

// Full control guide: shown at sortie start, reopened with H or ?.
export function drawControlGuide(x, title) {
  rr(x, 120, 64, 1040, 628, 24, "rgba(10,32,44,.97)", "#d8b25e");
  txtFit(x, title, 640, 122, 36, "#fff3d6", "center", 960, 18);
  txtFit(x, "Fly the valley. Spray upwind. Land before the locusts do.", 640, 156, 20, "#ffcd6e", "center", 960, 12);
  const rows = [
    [["W", "A", "S", "D"], "or arrow keys - pitch and bank"],
    [["MOUSE"], "steer by pointing - plane follows"],
    [["SPACE"], "hold to spray / seed / drop"],
    [["SHIFT"], "throttle up · CTRL throttle down"],
    [["F"], "flaps - slow orchard flight"],
    [["C"], "camera: chase / cockpit view"],
    [["M"], "season map · P pause · H guide"],
    [["1", "2"], "choose on a decision card"],
  ];
  rows.forEach(([keys, label], i) => {
    const y = 212 + i * 52;
    let kx = 210;
    for (const k of keys) {
      const w = k.length > 3 ? 92 : 46;
      keycap(x, kx + w / 2, y, k, w);
      kx += w + 10;
    }
    txtFit(x, label, 620, y + 8, 23, "#ffffff", "left", 500, 14);
  });
  txtFit(x, "Press ENTER or click to fly", 640, 664, 24, "#8dff9a", "center", 960, 14);
}

export function drawTopHud(x, st) {
  // One compact wind card top-centre. No logo nameplate in flight: the
  // scene (plane + ring + terrain) is the focus, HUD just frames it.
  woodPanel(x, 452, 14, 376, 98);
  const cx = 510, cy = 63;
  const cg = x.createRadialGradient(cx - 10, cy - 12, 6, cx, cy, 38);
  cg.addColorStop(0, "#27536e"); cg.addColorStop(1, "#081826");
  x.fillStyle = cg; x.beginPath(); x.arc(cx, cy, 37, 0, 7); x.fill();
  x.strokeStyle = "#d8b25e"; x.lineWidth = 5; x.stroke();
  for (let a = 0; a < 360; a += 30) {
    const r = a * Math.PI / 180, major = a % 90 === 0;
    x.strokeStyle = major ? "#fff3d6" : "rgba(255,243,214,.45)";
    x.lineWidth = major ? 3 : 2;
    x.beginPath();
    x.moveTo(cx + (major ? 27 : 30) * Math.cos(r), cy + (major ? 27 : 30) * Math.sin(r));
    x.lineTo(cx + 34 * Math.cos(r), cy + 34 * Math.sin(r));
    x.stroke();
  }
  for (const [lab, a] of [["N", -90], ["E", 0], ["S", 90], ["W", 180]]) {
    const r = a * Math.PI / 180;
    txt(x, lab, cx + 20 * Math.cos(r), cy + 20 * Math.sin(r) + 4, 11, "#ffcd6e", "center");
  }
  // wind arrow (cyan): blows FROM 250 deg, arrow points where it pushes spray
  const wr = (250 + 180 - 90) * Math.PI / 180;
  x.strokeStyle = "#5ad2f0"; x.fillStyle = "#5ad2f0"; x.lineWidth = 3.5; x.lineCap = "round";
  x.beginPath();
  x.moveTo(cx - 23 * Math.cos(wr), cy - 23 * Math.sin(wr));
  x.lineTo(cx + 16 * Math.cos(wr), cy + 16 * Math.sin(wr));
  x.stroke();
  x.beginPath();
  x.moveTo(cx + 25 * Math.cos(wr), cy + 25 * Math.sin(wr));
  x.lineTo(cx + 15 * Math.cos(wr - 0.42), cy + 15 * Math.sin(wr - 0.42));
  x.lineTo(cx + 15 * Math.cos(wr + 0.42), cy + 15 * Math.sin(wr + 0.42));
  x.closePath(); x.fill();
  // heading needle (slim, red tip + cream tail)
  const nr = (st.heading - 90) * Math.PI / 180;
  x.fillStyle = "#ff5a3c";
  x.beginPath();
  x.moveTo(cx + 31 * Math.cos(nr), cy + 31 * Math.sin(nr));
  x.lineTo(cx + 6 * Math.cos(nr - 0.30), cy + 6 * Math.sin(nr - 0.30));
  x.lineTo(cx + 6 * Math.cos(nr + 0.30), cy + 6 * Math.sin(nr + 0.30));
  x.closePath(); x.fill();
  x.fillStyle = "#fff3d6";
  x.beginPath();
  x.moveTo(cx - 18 * Math.cos(nr), cy - 18 * Math.sin(nr));
  x.lineTo(cx + 6 * Math.cos(nr - 0.30), cy + 6 * Math.sin(nr - 0.30));
  x.lineTo(cx + 6 * Math.cos(nr + 0.30), cy + 6 * Math.sin(nr + 0.30));
  x.closePath(); x.fill();
  x.fillStyle = "#d8b25e"; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill();
  x.strokeStyle = "#785828"; x.lineWidth = 2; x.stroke();
  // DRIFT hero + aim arrow; wind / heading / flaps share one quiet row
  const rx = 562;
  txt(x, "DRIFT", rx, 38, 13, "#ffcd6e");
  txtFit(x, `+${st.driftM} M`, rx, 72, 36, "#8dff9a", "left", 128, 18);
  txtFit(x, "AIM UPWIND", 798, 38, 14, "#8dff9a", "right", 130, 10);
  x.strokeStyle = "#8dff9a"; x.fillStyle = "#8dff9a"; x.lineWidth = 6; x.lineCap = "round";
  x.beginPath(); x.moveTo(800, 58); x.lineTo(748, 58); x.stroke();
  x.beginPath();
  x.moveTo(734, 58); x.lineTo(754, 46); x.lineTo(754, 70);
  x.closePath(); x.fill();
  txtFit(x, `WIND 250° ${Math.round(st.windKt)}KT`, rx, 98, 14, "#bfe9f7", "left", 118, 10);
  rr(x, 688, 82, 58, 24, 12, "rgba(8,24,38,.92)", "#d8b25e");
  txtFit(x, "HDG " + Math.round(st.heading) + "°", 717, 99, 14, "#ffffff", "center", 52, 10);
  rr(x, 752, 82, 60, 24, 12, st.flaps ? "#ffb020" : "rgba(8,24,38,.92)",
    st.flaps ? "#fff3d6" : "#8a97a2");
  txtFit(x, st.flaps ? "FLAPS DN" : "FLAPS UP", 782, 99, 12,
    st.flaps ? "#342412" : "#c8b490", "center", 54, 10);
}

export function drawMinimap(x, st, world) {
  // Compact map, top-right. Locust ETA lives in its footer strip;
  // no separate pills hanging off it.
  const mx = 1178, my = 85, W = 172, H = 142, L = mx - W / 2, T = my - H / 2;
  x.save();
  x.beginPath(); x.roundRect(L, T, W, H, 16); x.clip();
  const cols = ["#8fce62", "#e8c85a", "#5fae4e", "#a8d86e"];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
    x.fillStyle = cols[(i * 2 + j) % 4];
    const fx = L - 14 + i * 32 - ((world.distance * 0.14) % 32);
    const fy = T - 14 + j * 32 - ((world.distance * 0.3) % 32);
    x.fillRect(fx, fy, 32, 32);
    x.strokeStyle = "rgba(50,95,42,.5)"; x.lineWidth = 1.5; x.strokeRect(fx, fy, 32, 32);
  }
  // valley slopes west+east, same shoulders as in flight
  for (const side of [-1, 1]) for (let band = 0; band < 3; band++) {
    x.fillStyle = ["#6fae5e","#58954e","#437c3e"][band];
    const bx = side < 0 ? L : L + W - (band + 1) * 11;
    x.beginPath();
    x.moveTo(bx, T);
    for (let yy = 0; yy <= H; yy += 20)
      x.lineTo(bx + (side < 0 ? 1 : -1) * ((band + 1) * 11 + Math.sin(yy * 0.06 + band) * 3), T + yy);
    x.lineTo(bx, T + H); x.closePath(); x.fill();
  }
  // river: the same winding course as the terrain (VALLEY.river)
  x.lineCap = "round";
  for (const [w2, col] of [[13, "#e3cf9a"], [9, "#4fb6d9"], [4, "#a8e4f7"]]) {
    x.strokeStyle = col; x.lineWidth = w2; x.beginPath();
    VALLEY.river.forEach(([u, v], i) => {
      const rx = L + u * W, ry = T + v * H;
      i ? x.lineTo(rx, ry) : x.moveTo(rx, ry);
    });
    x.stroke();
  }
  for (const lm of VALLEY.landmarks) {
    const lx = L + lm.u * W, ly = T + lm.v * H;
    x.fillStyle = "#ffd76e"; x.strokeStyle = "#7c4a00"; x.lineWidth = 1.5;
    x.beginPath(); x.arc(lx, ly, 3, 0, 7); x.fill(); x.stroke();
  }
  // locust front advancing from the west
  const front = 1 - st.locustEta / 240;
  const locX = L + 12 + front * 84;
  x.fillStyle = "rgba(58,44,24,.55)";
  x.beginPath(); x.ellipse(locX, my - 8, 36, 60, 0, 0, 7); x.fill();
  x.fillStyle = "#241a08";
  for (let i = 0; i < 18; i++) {
    x.beginPath();
    x.ellipse(locX - 20 + ((i * 37 + st.t * 20) % 48), my - 48 + ((i * 29) % 96), 2.6, 1.8, 0, 0, 7);
    x.fill();
  }
  // runway marker
  const rwX = mx - 34, rwY = my + 26;
  x.save(); x.translate(rwX, rwY); x.rotate(-0.5);
  x.fillStyle = "#4a4a52"; x.fillRect(-5, -17, 10, 34);
  x.strokeStyle = "#fff"; x.lineWidth = 2; x.setLineDash([5, 4]);
  x.beginPath(); x.moveTo(0, -15); x.lineTo(0, 15); x.stroke(); x.setLineDash([]);
  x.restore();
  txt(x, "RWY", rwX + 9, rwY + 4, 11, "#123028");
  // fixed ring route: line + numbered rings
  const routePt = (gi) => {
    const [lane] = st.sortie.route[gi - 1];
    return [mx + lane * 52, my + 46 - (gi / st.sortie.gates) * 84];
  };
  x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 2.5; x.setLineDash([5, 4]);
  x.beginPath();
  for (let gi = 1; gi <= st.sortie.gates; gi++) {
    const [gx, gy] = routePt(gi);
    gi === 1 ? x.moveTo(gx, gy) : x.lineTo(gx, gy);
  }
  x.stroke(); x.setLineDash([]);
  for (let gi = 1; gi <= st.sortie.gates; gi++) {
    const [gx, gy] = routePt(gi);
    const cur = gi === st.gate, done = gi < st.gate;
    x.strokeStyle = cur ? "#ffb020" : done ? "#268034" : "rgba(255,255,255,.9)";
    x.lineWidth = cur ? 4 : 2.5;
    x.beginPath(); x.arc(gx, gy, cur ? 8 : 5, 0, 7); x.stroke();
    if (cur) txt(x, String(gi), gx, gy + 4, 11, "#7c4a00", "center");
  }
  // spray trail behind the plane
  x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = 3;
  x.beginPath();
  st.trail.forEach((pt, i) => {
    const tx = mx + (pt[0] - st.worldX) * 1.2;
    const ty = my + 32 + (pt[1] - st.worldY) * 1.2;
    i ? x.lineTo(tx, ty) : x.moveTo(tx, ty);
  });
  x.stroke();
  // header + locust footer strips, inside the frame
  rr(x, L, T, W, 24, 12, "rgba(10,32,44,.88)", null);
  txt(x, "VALLEY 7", L + 12, T + 17, 12, "#ffcd6e");
  txt(x, "N", L + W - 34, T + 17, 13, "#ffffff");
  x.fillStyle = "#ffffff"; x.beginPath();
  x.moveTo(L + W - 18, T + 6); x.lineTo(L + W - 12, T + 17); x.lineTo(L + W - 24, T + 17);
  x.closePath(); x.fill();
  const eta = Math.max(0, st.locustEta);
  rr(x, L, T + H - 26, W, 26, 12, "rgba(92,24,14,.92)", null);
  txtFit(x, `LOCUST ${Math.floor(eta / 60)}:${String(Math.floor(eta % 60)).padStart(2, "0")} · M MAP`,
    mx, T + H - 8, 15, "#ffc88c", "center", W - 20, 10);
  x.restore();
  x.strokeStyle = "#d8b25e"; x.lineWidth = 5;
  x.beginPath(); x.roundRect(L, T, W, H, 16); x.stroke();
  // plane arrow: moves and banks with the plane
  const pax = mx + st.lane * 28, pay = my + 10 + (st.alt - 300) * -0.03;
  x.save(); x.translate(pax, pay); x.rotate(st.bank * 0.7);
  x.fillStyle = "#ffffff"; x.strokeStyle = "#c0392b"; x.lineWidth = 2.5;
  x.beginPath();
  x.moveTo(0, -14); x.lineTo(-10, 10); x.lineTo(0, 4); x.lineTo(10, 10);
  x.closePath(); x.fill(); x.stroke();
  x.restore();
}

export function drawQuestPanel(x, st) {
  // Compact clipboard top-left: sortie, checklist, score in one panel.
  // (The locust ETA lives on the minimap now, not a second bar here.)
  const g = x.createLinearGradient(18, 18, 18, 196);
  g.addColorStop(0, "#fff6dc"); g.addColorStop(1, "#ecd9ae");
  rr(x, 18, 18, 258, 178, 14, g, "#96703c");
  rr(x, 107, 8, 80, 22, 9, "#d8b25e", "#785828");
  txt(x, `SORTIE ${st.sortieIndex + 1}/10`, 36, 48, 13, "#965a1e");
  const pulse = st.scorePulse || 0;
  const shown = Math.round(st.displayScore ?? st.score);
  if (pulse > 0.2) {
    rr(x, 138, 24, 126, 32, 16,
      (st.penaltyFlash || 0) > 0.2 ? "rgba(192,57,43,.20)" : "rgba(38,128,52,.20)",
      (st.penaltyFlash || 0) > 0.2 ? "#c0392b" : "#268034");
  }
  txtFit(x, "SCORE " + shown.toLocaleString("en-US"), 258, 48,
    14 + pulse * 7,
    (st.penaltyFlash || 0) > 0.2 ? "#c0392b" : pulse > 0.25 ? "#1d8a3a" : "#965a1e",
    "right", 124, 10);
  txtFit(x, st.sortie.name.toUpperCase(), 36, 76, 24, "#342412", "left", 222, 13);
  x.strokeStyle = "#c9973f"; x.lineWidth = 3;
  x.beginPath(); x.moveTo(36, 86); x.lineTo(258, 86); x.stroke();
  st.checklist.forEach((item, i) => {
    const y = 112 + i * 26;
    txt(x, item.done ? "✓" : "○", 36, y, 18, item.done ? "#268034" : "#6e5028");
    txtFit(x, item.label, 64, y, 16.5, item.done ? "#268034" : "#342412", "left", 196, 10);
  });
}

export function drawDecisionCard(x, st) {
  if (!st.decision) return;
  // Card sizes itself to its content: measured title/sub/labels/lines,
  // generous padding, right-aligned under the minimap so the ring and
  // plane at centre frame stay clear. Consequences are one line each,
  // coloured by tone (gain green, cost red, context brown).
  const d = st.decision;
  const tones = { good: "#1d6e34", bad: "#b03a2a", mid: "#6e5028" };
  const PAD = 18, KEYW = 52;
  let contentW = Math.max(textW(x, d.title, 24), textW(x, d.sub || "", 14.5),
    textW(x, "⚠ DECISION · PRESS 1 OR 2", 13));
  for (const o of d.options) {
    contentW = Math.max(contentW, KEYW + textW(x, o.label, 20));
    for (const ln of o.lines) contentW = Math.max(contentW, KEYW + textW(x, ln.t, 15));
  }
  const W = Math.max(308, Math.min(380, Math.ceil(contentW) + PAD * 2));
  const optH = o => 34 + o.lines.length * 21 + 10;
  const H = 92 + d.options.reduce((s, o) => s + optH(o) + 10, 0);
  const X = 1262 - W, Y = 168;
  x.fillStyle = "rgba(20,12,4,.35)";
  x.beginPath(); x.roundRect(X + 5, Y + 7, W, H, 16); x.fill();
  woodPanel(x, X, Y, W, H);
  txt(x, "⚠ DECISION · PRESS 1 OR 2", X + PAD, Y + 26, 13, "#ffb48c");
  txtFit(x, d.title, X + PAD, Y + 54, 24, "#ffffff", "left", W - PAD * 2, 13);
  if (d.sub) txtFit(x, d.sub, X + PAD, Y + 72, 14.5, "#ffcd6e", "left", W - PAD * 2, 10);
  let y = Y + 84;
  d.options.forEach((o, i) => {
    const h = optH(o);
    rr(x, X + PAD, y, W - PAD * 2, h, 12, "#f7e7c4", "#d8b25e");
    x.fillStyle = o.color;
    x.beginPath(); x.roundRect(X + PAD, y, 7, h, 3); x.fill();
    x.beginPath(); x.arc(X + PAD + 30, y + 24, 16, 0, 7); x.fill();
    txt(x, String(i + 1), X + PAD + 30, y + 31, 19, "#ffffff", "center");
    txtFit(x, o.label, X + PAD + KEYW, y + 30, 20, "#342412", "left",
      W - PAD * 2 - KEYW - 10, 12);
    o.lines.forEach((ln, j) => {
      txtFit(x, ln.t, X + PAD + KEYW, y + 54 + j * 21, 15, tones[ln.tone] || tones.mid,
        "left", W - PAD * 2 - KEYW - 10, 10);
    });
    y += h + 10;
  });
}

export function drawRadio(x, st) {
  rr(x, 18, 210, 258, 96, 16, "rgba(14,32,48,.94)", "#d8b25e");
  x.save(); x.translate(56, 254); x.scale(0.74, 0.74); x.translate(-72, -594);
  x.fillStyle = "#ffd6aa";
  x.beginPath(); x.arc(72, 594, 38, 0, 7); x.fill();
  x.strokeStyle = "#d8b25e"; x.lineWidth = 5; x.stroke();
  x.fillStyle = "#7a4a2b";
  x.beginPath(); x.arc(72, 584, 38, Math.PI, 0); x.fill();
  // Mabel's expression follows the sortie: happy / worried / stern
  const mood = st.mood || "calm";
  x.fillStyle = "#342412";
  x.beginPath(); x.arc(59, 596, 4.5, 0, 7); x.arc(85, 596, 4.5, 0, 7); x.fill();
  x.strokeStyle = "#5a3a22"; x.lineWidth = 4; x.lineCap = "round";
  if (mood === "worried") {
    x.beginPath(); x.moveTo(50, 584); x.lineTo(66, 590); x.stroke();
    x.beginPath(); x.moveTo(94, 584); x.lineTo(78, 590); x.stroke();
  } else if (mood === "stern") {
    x.beginPath(); x.moveTo(50, 588); x.lineTo(66, 588); x.stroke();
    x.beginPath(); x.moveTo(78, 588); x.lineTo(94, 588); x.stroke();
  } else {
    x.beginPath(); x.arc(59, 588, 8, Math.PI * 1.15, Math.PI * 1.85); x.stroke();
    x.beginPath(); x.arc(85, 588, 8, Math.PI * 1.15, Math.PI * 1.85); x.stroke();
  }
  x.strokeStyle = "#a03c28"; x.lineWidth = 4;
  if (mood === "happy") {
    x.fillStyle = "#7c2418";
    x.beginPath(); x.arc(72, 606, 15, 0.15, Math.PI - 0.15); x.closePath(); x.fill();
    x.fillStyle = "rgba(255,140,120,.55)";
    x.beginPath(); x.arc(48, 608, 8, 0, 7); x.arc(96, 608, 8, 0, 7); x.fill();
  } else if (mood === "worried") {
    x.beginPath(); x.arc(72, 620, 11, Math.PI * 1.2, Math.PI * 1.8); x.stroke();
  } else if (mood === "stern") {
    x.beginPath(); x.moveTo(58, 614); x.lineTo(86, 614); x.stroke();
  } else {
    x.beginPath(); x.arc(72, 603, 16, 0.25, Math.PI - 0.25); x.stroke();
  }
  // headset
  x.strokeStyle = "#26313a"; x.lineWidth = 6;
  x.beginPath(); x.arc(72, 590, 42, Math.PI * 1.05, Math.PI * 1.95); x.stroke();
  x.fillStyle = "#26313a"; x.fillRect(26, 584, 12, 22);
  x.restore();
  txtFit(x, "MABEL · SILO TOWER", 98, 236, 12.5, "#ffcd6e", "left", 164, 9);
  wrapText(x, "“" + st.radio + "”", 98, 256, 164, 15, "#ffffff");
}

function wrapText(x, s, a, b, maxW, size, col) {
  x.font = `700 ${size}px Fredoka, Arial, sans-serif`;
  const words = s.split(" ");
  let line = "", y = b;
  for (const w of words) {
    if (x.measureText(line + w).width > maxW && line) {
      txt(x, line.trim(), a, y, size, col); line = ""; y += size + 5;
    }
    line += w + " ";
  }
  if (line.trim()) txt(x, line.trim(), a, y, size, col);
}

export function drawBanner(x, st) {
  if (st.t - st.bannerAt > 2.6) return;
  // Ribbon grows with the measured text (generous padding past the notches);
  // very long banners shrink the font instead. Always inside the frame.
  const size = fitSize(x, st.banner, 29, 1060, 16);
  const half = Math.min(600, Math.max(200, textW(x, st.banner, size) / 2 + 64));
  const cx = 640, top = st.camera === "cockpit" ? 448 : 644, bot = top + 46, mid = (top + bot) / 2, notch = 24;
  const g = x.createLinearGradient(0, top - 2, 0, bot + 2);
  g.addColorStop(0, st.bannerBad ? "#b03a2a" : "#2c8a4a");
  g.addColorStop(1, st.bannerBad ? "#6e1c10" : "#145a2a");
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(cx - half, top); x.lineTo(cx + half, top);
  x.lineTo(cx + half - notch, mid); x.lineTo(cx + half, bot);
  x.lineTo(cx - half, bot); x.lineTo(cx - half + notch, mid);
  x.closePath(); x.fill();
  x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 3; x.stroke();
  txt(x, st.banner, cx, mid + size * 0.36, size, "#ffffff", "center");
}

export function drawDashboard(x, st) {
  // Slim strip: SPEED + ALTITUDE stay hero-sized; ENGINE/VERT SPD share
  // one quiet card, throttle+spray merge, fuel/tank/hull bars compact.
  const g = x.createLinearGradient(0, 736, 0, VIEW.h);
  g.addColorStop(0, "#5c3a1e"); g.addColorStop(1, "#2c1a0c");
  x.fillStyle = g; x.fillRect(0, 736, VIEW.w, VIEW.h - 736);
  x.fillStyle = "#d8b25e"; x.fillRect(0, 736, VIEW.w, 4);
  gaugeCard(x, 16, "SPEED", Math.round(st.speed), "KT", (st.speed - 40) / 110,
    st.stalled ? "#ff5a3c" : "#ffffff");
  gaugeCard(x, 224, "ALTITUDE", Math.round(st.alt), "FT", st.alt / 900, "#ffffff");
  // engine + vertical speed, one card, two quiet rows
  rr(x, 432, 744, 196, 48, 12, "rgba(8,24,38,.92)", "#d8b25e");
  txt(x, "ENGINE", 446, 764, 12, "#ffcd6e");
  txtFit(x, st.deadstick ? "0 RPM" : "2,400 RPM", 614, 764, 16,
    st.deadstick ? "#ff5a3c" : "#ffffff", "right", 96, 10);
  txt(x, "VERT SPD", 446, 786, 12, "#ffcd6e");
  txtFit(x, (st.vs > 0 ? "+" : "") + Math.round(st.vs) + " FPM", 614, 786, 16,
    "#ffffff", "right", 96, 10);
  // throttle bar + spray status
  rr(x, 640, 744, 150, 48, 12, "rgba(8,24,38,.92)", "#d8b25e");
  txt(x, "THROTTLE", 652, 762, 12, "#ffcd6e");
  rr(x, 652, 767, 126, 9, 4, "rgba(255,255,255,.18)", "#d8b25e");
  rr(x, 652, 767, 126 * st.throttle, 9, 4, "#8dff9a");
  txtFit(x, st.spraying ? st.sortie.verb + " ON" : st.sortie.verb + " OFF", 652, 790, 13.5,
    st.spraying ? "#8dff9a" : "#c8b490", "left", 126, 9);
  // fuel / tank / hull
  rr(x, 802, 744, 462, 48, 12, "rgba(8,24,38,.92)", "#d8b25e");
  [["FUEL", st.fuel, "#8dff9a"], ["TANK", st.tank, "#ff8a5a"], ["HULL", st.hull, "#ffd76e"]]
    .forEach(([label, v, col], i) => {
      const y = 748 + i * 14;
      txt(x, label, 816, y + 10, 12, "#ffcd6e");
      rr(x, 868, y + 2, 318, 9, 4, "rgba(255,255,255,.16)", "#d8b25e");
      rr(x, 868, y + 2, 318 * Math.max(0, Math.min(100, v)) / 100, 9, 4, col);
      txt(x, Math.round(v) + "%", 1196, y + 10, 13, "#ffffff");
    });
}

function gaugeCard(x, a, label, val, unit, frac, valCol) {
  rr(x, a, 744, 196, 48, 12, "rgba(8,24,38,.92)", "#d8b25e");
  txt(x, label, a + 14, 762, 12, "#ffcd6e");
  const vs = fitSize(x, String(val), 30, 96, 16);
  txt(x, String(val), a + 14, 788, vs, valCol);
  txt(x, unit, a + 14 + textW(x, String(val), vs) + 6, 788, 13, "#ffcd6e");
  const ax = a + 158, ay = 768;
  for (let ang = -210; ang <= 30; ang += 40) {
    const r = ang * Math.PI / 180;
    x.strokeStyle = "#fff3d6"; x.lineWidth = 2.5;
    x.beginPath();
    x.moveTo(ax + 17 * Math.cos(r), ay + 17 * Math.sin(r));
    x.lineTo(ax + 22 * Math.cos(r), ay + 22 * Math.sin(r));
    x.stroke();
  }
  const r = (-210 + 240 * Math.max(0, Math.min(1, frac))) * Math.PI / 180;
  x.strokeStyle = "#ff5a3c"; x.lineWidth = 5; x.lineCap = "round";
  x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + 20 * Math.cos(r), ay + 20 * Math.sin(r)); x.stroke();
  x.fillStyle = "#ffcd6e"; x.beginPath(); x.arc(ax, ay, 4.5, 0, 7); x.fill();
}
