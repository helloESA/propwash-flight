// HUD: cockpit-material panels (wood, brass, paper), instrument cards,
// functional minimap, quest checklist, decision card, radio, keycap guide.
import { VIEW, VALLEY } from "./world.js?v=12";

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
    [["1", "2"], "choose: REFILL / PUSH ON"],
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
  // name plate
  woodPanel(x, 18, 16, 356, 80);
  x.strokeStyle = "#ffcd6e"; x.lineWidth = 5;
  x.beginPath(); x.arc(60, 56, 26, 0, 7); x.stroke();
  // prop + flower ornament beside the wordmark (logo variant A)
  x.strokeStyle = "#ffcd6e"; x.lineWidth = 4; x.lineCap = "round";
  x.beginPath(); x.moveTo(60, 34); x.lineTo(60, 78); x.stroke();
  x.beginPath(); x.moveTo(42, 56); x.lineTo(78, 56); x.stroke();
  x.fillStyle = "#ff8a5a"; x.beginPath(); x.arc(60, 56, 7, 0, 7); x.fill();
  txtFit(x, "PROPWASH", 100, 54, 34, "#fff3d6", "left", 258, 18);
  txtFit(x, "LAST SEASON · VALLEY 7", 102, 80, 15, "#ffcd6e", "left", 256, 10);
  // wind instrument card: one wood/brass panel, drift is the hero number
  woodPanel(x, 424, 12, 432, 124);
  const cx = 492, cy = 74;
  const cg = x.createRadialGradient(cx - 14, cy - 16, 8, cx, cy, 50);
  cg.addColorStop(0, "#27536e"); cg.addColorStop(1, "#081826");
  x.fillStyle = cg; x.beginPath(); x.arc(cx, cy, 48, 0, 7); x.fill();
  x.strokeStyle = "#d8b25e"; x.lineWidth = 6; x.stroke();
  for (let a = 0; a < 360; a += 30) {
    const r = a * Math.PI / 180, major = a % 90 === 0;
    x.strokeStyle = major ? "#fff3d6" : "rgba(255,243,214,.45)";
    x.lineWidth = major ? 3 : 2;
    x.beginPath();
    x.moveTo(cx + (major ? 36 : 40) * Math.cos(r), cy + (major ? 36 : 40) * Math.sin(r));
    x.lineTo(cx + 44 * Math.cos(r), cy + 44 * Math.sin(r));
    x.stroke();
  }
  for (const [lab, a] of [["N", -90], ["E", 0], ["S", 90], ["W", 180]]) {
    const r = a * Math.PI / 180;
    txt(x, lab, cx + 27 * Math.cos(r), cy + 27 * Math.sin(r) + 5, 14, "#ffcd6e", "center");
  }
  // wind arrow (cyan): blows FROM 250 deg, arrow points where it pushes spray
  const wr = (250 + 180 - 90) * Math.PI / 180;
  x.strokeStyle = "#5ad2f0"; x.fillStyle = "#5ad2f0"; x.lineWidth = 4; x.lineCap = "round";
  x.beginPath();
  x.moveTo(cx - 30 * Math.cos(wr), cy - 30 * Math.sin(wr));
  x.lineTo(cx + 22 * Math.cos(wr), cy + 22 * Math.sin(wr));
  x.stroke();
  x.beginPath();
  x.moveTo(cx + 32 * Math.cos(wr), cy + 32 * Math.sin(wr));
  x.lineTo(cx + 20 * Math.cos(wr - 0.42), cy + 20 * Math.sin(wr - 0.42));
  x.lineTo(cx + 20 * Math.cos(wr + 0.42), cy + 20 * Math.sin(wr + 0.42));
  x.closePath(); x.fill();
  // heading needle (slim, red tip + cream tail), labelled HDG in the card
  const nr = (st.heading - 90) * Math.PI / 180;
  x.fillStyle = "#ff5a3c";
  x.beginPath();
  x.moveTo(cx + 40 * Math.cos(nr), cy + 40 * Math.sin(nr));
  x.lineTo(cx + 7 * Math.cos(nr - 0.30), cy + 7 * Math.sin(nr - 0.30));
  x.lineTo(cx + 7 * Math.cos(nr + 0.30), cy + 7 * Math.sin(nr + 0.30));
  x.closePath(); x.fill();
  x.fillStyle = "#fff3d6";
  x.beginPath();
  x.moveTo(cx - 24 * Math.cos(nr), cy - 24 * Math.sin(nr));
  x.lineTo(cx + 7 * Math.cos(nr - 0.30), cy + 7 * Math.sin(nr - 0.30));
  x.lineTo(cx + 7 * Math.cos(nr + 0.30), cy + 7 * Math.sin(nr + 0.30));
  x.closePath(); x.fill();
  x.fillStyle = "#d8b25e"; x.beginPath(); x.arc(cx, cy, 6, 0, 7); x.fill();
  x.strokeStyle = "#785828"; x.lineWidth = 2; x.stroke();
  // right side of the card: DRIFT hero, wind, heading + flaps pills
  const rx = 562;
  txt(x, "DRIFT", rx, 44, 15, "#ffcd6e");
  txtFit(x, `+${st.driftM} M`, rx, 84, 42, "#8dff9a", "left", 150, 20);
  // bold aim-upwind arrow: spray drifts right, so aim left
  x.strokeStyle = "#8dff9a"; x.fillStyle = "#8dff9a"; x.lineWidth = 7; x.lineCap = "round";
  x.beginPath(); x.moveTo(806, 70); x.lineTo(742, 70); x.stroke();
  x.beginPath();
  x.moveTo(726, 70); x.lineTo(748, 56); x.lineTo(748, 84);
  x.closePath(); x.fill();
  txtFit(x, "AIM UPWIND", 838, 48, 16, "#8dff9a", "right", 150, 10);
  txtFit(x, `WIND 250° ${st.windKt}KT`, rx, 108, 16, "#bfe9f7", "left", 132, 10);
  // heading pill (brass on dark, same material as the dial)
  rr(x, 700, 92, 62, 30, 15, "rgba(8,24,38,.92)", "#d8b25e");
  txt(x, "HDG", 731, 104, 11, "#ffcd6e", "center");
  txtFit(x, Math.round(st.heading) + "°", 731, 119, 17, "#ffffff", "center", 54, 10);
  // flaps pill: lit amber when down, dim when up
  rr(x, 770, 92, 68, 30, 15, st.flaps ? "#ffb020" : "rgba(8,24,38,.92)",
    st.flaps ? "#fff3d6" : "#8a97a2");
  txt(x, "FLAPS", 804, 104, 11, st.flaps ? "#5c3a00" : "#c8b490", "center");
  txt(x, st.flaps ? "DOWN" : "UP", 804, 119, 16, st.flaps ? "#342412" : "#ffffff", "center");
}

export function drawMinimap(x, st, world) {
  const mx = 1152, my = 102, R = 84;
  x.save();
  x.beginPath(); x.roundRect(mx - 100, my - 84, 200, 168, 18); x.clip();
  const cols = ["#8fce62", "#e8c85a", "#5fae4e", "#a8d86e"];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    x.fillStyle = cols[(i * 2 + j) % 4];
    const fx = mx - R + i * 32 - ((world.distance * 0.14) % 32);
    const fy = my - R + j * 32 - ((world.distance * 0.3) % 32);
    x.fillRect(fx, fy, 32, 32);
    x.strokeStyle = "rgba(50,95,42,.5)"; x.lineWidth = 1.5; x.strokeRect(fx, fy, 32, 32);
  }
  // valley slopes west+east, same shoulders as in flight
  for (const side of [-1, 1]) for (let band = 0; band < 3; band++) {
    x.fillStyle = ["#6fae5e","#58954e","#437c3e"][band];
    const bx = side < 0 ? mx - 100 : mx + 100 - (band + 1) * 13;
    x.beginPath();
    x.moveTo(bx, my - 84);
    for (let yy = -84; yy <= 84; yy += 24)
      x.lineTo(bx + (side < 0 ? 1 : -1) * ((band + 1) * 13 + Math.sin(yy * 0.05 + band) * 4), my + yy);
    x.lineTo(bx, my + 84); x.closePath(); x.fill();
  }
  // river: the same winding course as the terrain (VALLEY.river)
  x.lineCap = "round";
  for (const [w2, col] of [[15, "#e3cf9a"], [11, "#4fb6d9"], [5, "#a8e4f7"]]) {
    x.strokeStyle = col; x.lineWidth = w2; x.beginPath();
    VALLEY.river.forEach(([u, v], i) => {
      const rx = mx - 100 + u * 200, ry = my - 84 + v * 168;
      i ? x.lineTo(rx, ry) : x.moveTo(rx, ry);
    });
    x.stroke();
  }
  // landmarks at their fixed valley spots
  for (const lm of VALLEY.landmarks) {
    const lx = mx - 100 + lm.u * 200, ly = my - 84 + lm.v * 168;
    x.fillStyle = "#ffd76e"; x.strokeStyle = "#7c4a00"; x.lineWidth = 1.5;
    x.beginPath(); x.arc(lx, ly, 3.4, 0, 7); x.fill(); x.stroke();
  }
  // locust front advancing from the west
  const front = 1 - st.locustEta / 240;
  const locX = mx - R + front * 110;
  x.fillStyle = "rgba(58,44,24,.55)";
  x.beginPath(); x.ellipse(locX, my - 14, 44, 74, 0, 0, 7); x.fill();
  x.fillStyle = "#241a08";
  for (let i = 0; i < 22; i++) {
    x.beginPath();
    x.ellipse(locX - 24 + ((i * 37 + st.t * 20) % 58), my - 58 + ((i * 29) % 116), 3, 2, 0, 0, 7);
    x.fill();
  }
  // runway marker
  const rwX = mx - 40, rwY = my + 34;
  x.save(); x.translate(rwX, rwY); x.rotate(-0.5);
  x.fillStyle = "#4a4a52"; x.fillRect(-6, -21, 12, 42);
  x.strokeStyle = "#fff"; x.lineWidth = 2; x.setLineDash([6, 5]);
  x.beginPath(); x.moveTo(0, -19); x.lineTo(0, 19); x.stroke(); x.setLineDash([]);
  x.restore();
  txt(x, "RWY", rwX + 11, rwY + 4, 12, "#123028");
  // fixed ring route on the minimap: line + numbered rings
  const routePt = (gi) => {
    const [lane] = st.sortie.route[gi - 1];
    return [mx + lane * 62, my + 58 - (gi / st.sortie.gates) * 104];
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
    x.lineWidth = cur ? 4.5 : 2.5;
    x.beginPath(); x.arc(gx, gy, cur ? 9 : 5.5, 0, 7); x.stroke();
    if (cur) txt(x, String(gi), gx, gy + 4.5, 12, "#7c4a00", "center");
  }
  // spray trail behind the plane
  x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = 3;
  x.beginPath();
  st.trail.forEach((pt, i) => {
    const tx = mx + (pt[0] - st.worldX) * 1.2;
    const ty = my + 40 + (pt[1] - st.worldY) * 1.2;
    i ? x.lineTo(tx, ty) : x.moveTo(tx, ty);
  });
  x.stroke();
  x.restore();
  x.strokeStyle = "#d8b25e"; x.lineWidth = 6;
  x.beginPath(); x.roundRect(mx - 100, my - 84, 200, 168, 18); x.stroke();
  rr(x, mx - 100, my - 84, 200, 30, 15, "rgba(10,32,44,.88)", null);
  txt(x, "VALLEY 7", mx - 84, my - 63, 14, "#ffcd6e");
  txt(x, "N ↑", mx + 66, my - 63, 15, "#ffffff");
  // plane arrow: moves with the plane, banks with the plane
  const pax = mx + st.lane * 34, pay = my + 16 + (st.alt - 300) * -0.03;
  x.save(); x.translate(pax, pay); x.rotate(st.bank * 0.7);
  x.fillStyle = "#ffffff"; x.strokeStyle = "#c0392b"; x.lineWidth = 2.5;
  x.beginPath();
  x.moveTo(0, -16); x.lineTo(-11, 11); x.lineTo(0, 5); x.lineTo(11, 11);
  x.closePath(); x.fill(); x.stroke();
  x.restore();
  const eta = Math.max(0, st.locustEta);
  rr(x, mx - 82, my + 66, 164, 44, 13, "#5c180e", "#ff9a6e");
  txtFit(x, `LOCUST ${Math.floor(eta / 60)}:${String(Math.floor(eta % 60)).padStart(2, "0")}`,
    mx, my + 95, 21, "#ffc88c", "center", 148, 12);
  rr(x, mx - 52, my + 116, 104, 28, 14, "rgba(10,32,44,.9)", "#d8b25e");
  txt(x, "M = MAP", mx, my + 135, 14, "#ffcd6e", "center");
}

export function drawQuestPanel(x, st) {
  rr(x, 18, 196, 300, 44, 12, "rgba(36,26,8,.9)", "#ffcd6e");
  txtFit(x, "LOCUST FRONT →", 36, 225, 20, "#ffcd6e", "left", 264, 12);
  const g = x.createLinearGradient(18, 252, 18, 452);
  g.addColorStop(0, "#fff6dc"); g.addColorStop(1, "#ecd9ae");
  rr(x, 18, 252, 300, 212, 14, g, "#96703c");
  rr(x, 128, 238, 80, 28, 10, "#d8b25e", "#785828");
  txt(x, `SORTIE ${st.sortieIndex + 1} / 10`, 38, 286, 16, "#965a1e");
  txtFit(x, st.sortie.name.toUpperCase(), 38, 318, 27, "#342412", "left", 262, 14);
  x.strokeStyle = "#c9973f"; x.lineWidth = 3;
  x.beginPath(); x.moveTo(38, 330); x.lineTo(298, 330); x.stroke();
  st.checklist.forEach((item, i) => {
    const y = 360 + i * 31;
    txt(x, item.done ? "✓" : "○", 38, y, 21, item.done ? "#268034" : "#6e5028");
    txtFit(x, item.label, 70, y, 19, item.done ? "#268034" : "#342412", "left", 230, 11);
  });
}

export function drawDecisionCard(x, st) {
  if (!st.decision) return;
  woodPanel(x, 962, 252, 300, 200);
  txt(x, "⚠ DECISION", 984, 284, 16, "#ffb48c");
  txtFit(x, st.decision.title, 984, 314, 25, "#ffffff", "left", 256, 13);
  st.decision.options.forEach((o, i) => {
    const y = 328 + i * 60;
    rr(x, 984, y, 256, 52, 12, "#f7e7c4", "#d8b25e");
    x.fillStyle = o.color;
    x.beginPath(); x.arc(1014, y + 26, 19, 0, 7); x.fill();
    txt(x, String(i + 1), 1014, y + 34, 22, "#ffffff", "center");
    txtFit(x, o.label, 1044, y + 24, 21, "#342412", "left", 184, 12);
    txtFit(x, o.detail, 1044, y + 45, 15, "#6e5028", "left", 184, 9);
  });
}

export function drawRadio(x, st) {
  rr(x, 18, 540, 300, 108, 18, "rgba(14,32,48,.94)", "#d8b25e");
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
  txtFit(x, "MABEL · SILO TOWER", 124, 568, 15, "#ffcd6e", "left", 180, 10);
  wrapText(x, "“" + st.radio + "”", 124, 594, 178, 19, "#ffffff");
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
  const cx = 640, top = 650, bot = 698, mid = (top + bot) / 2, notch = 24;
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
  txt(x, st.banner, cx, 686, size, "#ffffff", "center");
}

export function drawDashboard(x, st) {
  const g = x.createLinearGradient(0, 712, 0, VIEW.h);
  g.addColorStop(0, "#5c3a1e"); g.addColorStop(1, "#2c1a0c");
  x.fillStyle = g; x.fillRect(0, 712, VIEW.w, VIEW.h - 712);
  x.fillStyle = "#d8b25e"; x.fillRect(0, 712, VIEW.w, 5);
  gaugeCard(x, 112, "SPEED", Math.round(st.speed), "KT", (st.speed - 40) / 110,
    st.stalled ? "#ff5a3c" : "#ffffff");
  gaugeCard(x, 308, "ALTITUDE", Math.round(st.alt), "FT", st.alt / 900, "#ffffff");
  gaugeCard(x, 504, "ENGINE", st.deadstick ? "0" : "2,400", "RPM",
    st.deadstick ? 0 : 0.72, st.deadstick ? "#ff5a3c" : "#ffffff");
  gaugeCard(x, 700, "VERT SPD", (st.vs > 0 ? "+" : "") + Math.round(st.vs), "FPM",
    0.5 + st.vs / 1600, "#ffffff");
  // throttle + spray status
  rr(x, 806, 724, 132, 66, 14, "rgba(8,24,38,.92)", "#d8b25e");
  txt(x, "THROTTLE", 820, 744, 14, "#ffcd6e");
  rr(x, 820, 751, 104, 12, 6, "rgba(255,255,255,.18)", "#d8b25e");
  rr(x, 820, 751, 104 * st.throttle, 12, 6, "#8dff9a");
  txtFit(x, st.spraying ? st.sortie.verb + " ON" : st.sortie.verb + " OFF", 820, 784, 15,
    st.spraying ? "#8dff9a" : "#c8b490", "left", 108, 9);
  // fuel / tank / hull
  rr(x, 952, 724, 310, 66, 14, "rgba(8,24,38,.92)", "#d8b25e");
  [["FUEL", st.fuel, "#8dff9a"], ["TANK", st.tank, "#ff8a5a"], ["HULL", st.hull, "#ffd76e"]]
    .forEach(([label, v, col], i) => {
      const y = 733 + i * 20;
      txt(x, label, 966, y + 12, 14, "#ffcd6e");
      rr(x, 1024, y + 2, 168, 11, 5, "rgba(255,255,255,.16)", "#d8b25e");
      rr(x, 1024, y + 2, 168 * Math.max(0, Math.min(100, v)) / 100, 11, 5, col);
      txt(x, Math.round(v) + "%", 1200, y + 13, 15, "#ffffff");
    });
}

function gaugeCard(x, cx, label, val, unit, frac, valCol) {
  rr(x, cx - 92, 724, 184, 66, 14, "rgba(8,24,38,.92)", "#d8b25e");
  txt(x, label, cx - 78, 744, 14, "#ffcd6e");
  const vs = fitSize(x, String(val), 33, 92, 16);
  txt(x, String(val), cx - 78, 780, vs, valCol);
  txt(x, unit, cx - 78 + textW(x, String(val), vs) + 7, 780, 15, "#ffcd6e");
  const ax = cx + 54, ay = 757;
  for (let a = -210; a <= 30; a += 40) {
    const r = a * Math.PI / 180;
    x.strokeStyle = "#fff3d6"; x.lineWidth = 3;
    x.beginPath();
    x.moveTo(ax + 23 * Math.cos(r), ay + 23 * Math.sin(r));
    x.lineTo(ax + 29 * Math.cos(r), ay + 29 * Math.sin(r));
    x.stroke();
  }
  const r = (-210 + 240 * Math.max(0, Math.min(1, frac))) * Math.PI / 180;
  x.strokeStyle = "#ff5a3c"; x.lineWidth = 6; x.lineCap = "round";
  x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + 26 * Math.cos(r), ay + 26 * Math.sin(r)); x.stroke();
  x.fillStyle = "#ffcd6e"; x.beginPath(); x.arc(ax, ay, 5.5, 0, 7); x.fill();
}
