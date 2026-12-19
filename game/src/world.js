// Pseudo-3D valley: patchwork ground plane plus props that spawn at
// the horizon, grow as they approach, sweep past the camera and are
// recycled. Nothing in the world stands still while you fly.
import { shadeColor } from "./plane.js?v=14";

export const VIEW = { w: 1280, h: 800, horizon: 372 };

const FIELD = ["#8fce62", "#e8c85a", "#5fae4e", "#a8d86e", "#d9b84a", "#7cc24f",
  "#6fbf57", "#cfe06a", "#4f9e46", "#f0d06e"];
// One valley, drawn the same in flight, on the minimap and on the
// Season Map: slopes west+east, river down the middle, landmarks fixed.
export const VALLEY = {
  river: [[0.54,0],[0.47,0.22],[0.58,0.45],[0.46,0.68],[0.55,1]],
  landmarks: [
    { name:"RED BARN", u:0.28, v:0.24 }, { name:"SILO TOWER", u:0.82, v:0.30 },
    { name:"HIVES", u:0.66, v:0.78 }, { name:"RWY 27", u:0.20, v:0.82 },
  ],
};
const PROP_TYPES = ["tree", "tree", "barn", "silo", "windmill", "tree",
  "haystack", "house", "tree", "hive", "pole", "tree", "farmer", "crew"];

export function makeWorld(sortie) {
  const props = [];
  for (let i = 0; i < 58; i++) props.push(spawnProp(sortie, Math.random()));
  // fixed landmarks on the approach: runway left, lake right
  props.push({ type: "runway", lane: -0.55, z: 0.62, seed: 3 });
  props.push({ type: "lake", lane: 0.85, z: 0.8, seed: 5 });
  return { props, birds: [], scroll: 0, distance: 0 };
}

function spawnProp(sortie, z) {
  let type = PROP_TYPES[(Math.random() * PROP_TYPES.length) | 0];
  if (sortie.fire && Math.random() < 0.16) type = "fire";
  if (!sortie.hives && type === "hive") type = "tree";
  const side = Math.random() < 0.5 ? -1 : 1;
  return {
    type,
    lane: side * (0.35 + Math.random() * 1.5),
    z: z === undefined ? 1 : z,
    seed: Math.random() * 100,
    hit: false,
  };
}

// Advance the world toward the camera. Returns events (bird strike,
// obstacle clip) for the game to price into hull and banners.
export function stepWorld(world, dt, speedKt, camX, planeLane, planeAlt, sortie) {
  const events = [];
  const vz = dt * (speedKt / 2600);
  world.scroll = (world.scroll + dt * speedKt / 46) % 1;
  world.distance += speedKt * dt;
  for (const p of world.props) {
    p.z -= vz * (0.55 + (1 - p.z) * 1.5);
    if (p.z < -0.04) Object.assign(p, spawnProp(sortie, 1));
    // obstacle clip: a tall prop crossing the plane's lane, low
    if (!p.hit && p.z > 0.015 && p.z < 0.05 && planeAlt < 190 &&
        Math.abs(p.lane - planeLane) < 0.16 &&
        ["barn", "silo", "windmill", "pole", "house"].includes(p.type)) {
      p.hit = true;
      events.push({ kind: "obstacle", type: p.type });
    }
    if (p.type === "hive" && !p.hit && p.z > 0.02 && p.z < 0.06 &&
        Math.abs(p.lane - planeLane) < 0.3) {
      p.hit = true;
      events.push({ kind: "hiveNear" });
    }
  }
  // birds cross the flight path at random
  if (Math.random() < dt * 0.22) {
    world.birds.push({ x: Math.random() < 0.5 ? -60 : VIEW.w + 60,
      y: 240 + Math.random() * 260, vx: 0, flap: Math.random() * 9 });
    const b = world.birds[world.birds.length - 1];
    b.vx = b.x < 0 ? 190 + Math.random() * 90 : -(190 + Math.random() * 90);
  }
  for (const b of world.birds) { b.x += b.vx * dt; b.flap += dt * 14; }
  world.birds = world.birds.filter(b => b.x > -120 && b.x < VIEW.w + 120);
  return events;
}

export function project(lane, z, camX) {
  const t = 1 - z;                              // 0 horizon, 1 camera
  const scale = 0.06 + Math.pow(t, 2.1) * 2.5;
  const y = VIEW.horizon + Math.pow(t, 1.9) * (VIEW.h - VIEW.horizon + 160);
  const x = VIEW.w / 2 + (lane - camX * (0.25 + t)) * 330 * scale;
  return { x, y, scale };
}

export function drawWorld(x, world, state, t) {
  const { horizon } = VIEW;
  const dawn = state.sortie.light === "dawn";
  const dusk = state.sortie.light === "dusk";
  // sky
  const sky = x.createLinearGradient(0, 0, 0, horizon + 60);
  if (dawn) { sky.addColorStop(0, "#3a4a8c"); sky.addColorStop(0.6, "#e88a6e"); sky.addColorStop(1, "#f7d9a0"); }
  else if (dusk) { sky.addColorStop(0, "#5a6ea8"); sky.addColorStop(0.6, "#e8a06e"); sky.addColorStop(1, "#f2c98a"); }
  else { sky.addColorStop(0, "#3f9fd8"); sky.addColorStop(0.55, "#8fd2ef"); sky.addColorStop(1, "#fdf0c0"); }
  x.fillStyle = sky; x.fillRect(0, 0, VIEW.w, horizon + 70);
  // sun with glow
  const sunX = dawn ? 240 : 1060, sunY = dawn ? 300 : 92;
  const sun = x.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  sun.addColorStop(0, "rgba(255,250,200,.95)");
  sun.addColorStop(0.35, "rgba(255,240,170,.5)");
  sun.addColorStop(1, "rgba(255,240,170,0)");
  x.fillStyle = sun; x.fillRect(sunX - 170, sunY - 170, 340, 340);
  // clouds parallax by camera
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 - t * (6 + i * 2) - state.camX * 90) % 1500 + 1500) % 1500 - 110;
    cloud(x, cx, 62 + (i % 3) * 52, 0.62 + (i % 3) * 0.24, dawn || dusk ? 0.75 : 0.92);
  }
  // locust front: a living wall on the west horizon, closer as ETA falls
  const front = 1 - state.locustEta / 240;
  for (let i = 0; i < 64; i++) {
    const lx = -40 + front * 300 + ((i * 137) % 380) + Math.sin(t * 1.4 + i) * 9;
    const ly = 120 + ((i * 53) % 150);
    x.fillStyle = `rgba(58,44,24,${0.13 + (i % 5) * 0.05 + front * 0.1})`;
    x.beginPath(); x.ellipse(lx, ly, 40 + (i % 4) * 17, 17 + (i % 3) * 7, 0, 0, 7); x.fill();
  }
  x.fillStyle = "#241a08";
  for (let i = 0; i < 90; i++) {
    const lx = ((i * 89 + t * 44) % (460 + front * 320)) - 30;
    const ly = 118 + ((i * 41) % 160) + Math.sin(t * 3 + i) * 5;
    x.beginPath(); x.ellipse(lx, ly, 4, 2.4, 0, 0, 7); x.fill();
  }
  // mountain layers, parallax opposite the bank
  mountainLayer(x, horizon + 6, 128, dawn ? "#5a6e8c" : "#7fae7a", state.camX * 26, 0);
  mountainLayer(x, horizon + 22, 88, dawn ? "#44586e" : "#5d9455", state.camX * 52, 2.1);
  const haze = x.createLinearGradient(0, horizon - 70, 0, horizon + 46);
  haze.addColorStop(0, "rgba(240,248,240,0)"); haze.addColorStop(1, "rgba(240,248,240,.5)");
  x.fillStyle = haze; x.fillRect(0, horizon - 70, VIEW.w, 116);
  // patchwork ground plane
  const rows = 9;
  for (let row = 0; row < rows; row++) {
    const r = row + world.scroll;
    const y0 = horizon + Math.pow(r / rows, 1.72) * (VIEW.h - horizon + 190);
    const y1 = horizon + Math.pow((r + 1) / rows, 1.72) * (VIEW.h - horizon + 190);
    if (y0 > VIEW.h + 40) break;
    for (let c = 0; c < 7; c++) {
      const X = (cc, yy) => VIEW.w / 2 - state.camX * ((yy - horizon) / 520 * 240)
        + (cc / 7 - 0.5) * VIEW.w * (0.5 + (yy - horizon) / 520 * 1.35);
      x.fillStyle = FIELD[(row * 3 + c * 2 + Math.floor(world.distance / 46)) % 10];
      if (dawn) x.fillStyle = shadeColor("#7a9a5e", 0.75 + (c % 3) * 0.14);
      x.beginPath();
      x.moveTo(X(c, y0), y0); x.lineTo(X(c + 1, y0), y0);
      x.lineTo(X(c + 1, y1), y1); x.lineTo(X(c, y1), y1);
      x.closePath(); x.fill();
      // crop rows inside the plot, converging to the horizon and
      // flowing past with speed; alternate plots run crosswise
      x.save(); x.clip();
      const depth = (y1 - horizon) / 520;
      x.strokeStyle = (row + c) % 2 ? "rgba(38,92,36,.34)" : "rgba(255,250,210,.30)";
      x.lineWidth = Math.max(1, depth * 5);
      const nRows = 7;
      for (let k = 1; k < nRows; k++) {
        const f = k / nRows;
        x.beginPath();
        if ((row * 7 + c) % 3 === 0) { // crosswise rows
          const yy = y0 + (y1 - y0) * f;
          x.moveTo(X(c, yy), yy); x.lineTo(X(c + 1, yy), yy);
        } else { // lengthwise rows toward horizon
          x.moveTo(X(c + f, y0), y0); x.lineTo(X(c + f, y1), y1);
        }
        x.stroke();
      }
      x.restore();
      x.strokeStyle = "rgba(50,95,42,.55)"; x.lineWidth = 2;
      x.beginPath();
      x.moveTo(X(c, y0), y0); x.lineTo(X(c + 1, y0), y0);
      x.lineTo(X(c + 1, y1), y1); x.lineTo(X(c, y1), y1);
      x.closePath(); x.stroke();
    }
  }
  // winding river splitting the valley toward the horizon
  const riverX = (yy) => {
    const d = (yy - horizon) / 520;
    return VIEW.w / 2 + 150 - state.camX * d * 260
      + Math.sin(d * 5.2 - world.distance * 0.004) * 130 * d;
  };
  x.lineCap = "round";
  for (const [wMul, col] of [[1.34, "#e3cf9a"], [1.12, "#7fae5e"], [1, "#2f8fc4"], [0.72, "#4fb6d9"], [0.34, "#a8e4f7"]]) {
    x.strokeStyle = col;
    x.beginPath();
    for (let yy = horizon + 4; yy <= VIEW.h + 30; yy += 22) {
      const d = (yy - horizon) / 520;
      x.lineWidth = (4 + d * d * 92) * wMul;
      const rx = riverX(yy);
      yy === horizon + 4 ? x.moveTo(rx, yy) : x.lineTo(rx, yy);
      x.stroke(); x.beginPath(); x.moveTo(rx, yy);
    }
    x.stroke();
  }
  // valley slopes framing the flight path: terraced green shoulders
  // left and right, parallax with the camera, pines on the benches
  for (const side of [-1, 1]) {
    for (let band = 0; band < 3; band++) {
      const inset = band * 92;
      const topY = horizon - 26 - band * 34;
      const edge = (yy) => {
        const d = (yy - horizon) / 520;
        return VIEW.w / 2 + side * (235 + d * 520 - inset * (0.35 + d))
          - state.camX * d * 200;
      };
      const g2 = x.createLinearGradient(0, topY, 0, VIEW.h);
      g2.addColorStop(0, ["#6fae5e","#58954e","#437c3e"][band]);
      g2.addColorStop(1, ["#4c8a44","#3c7438","#2f6030"][band]);
      x.fillStyle = g2;
      x.beginPath();
      x.moveTo(side < 0 ? -80 : VIEW.w + 80, topY + 60);
      for (let yy = horizon; yy <= VIEW.h + 40; yy += 46) {
        const wob = Math.sin(yy * 0.012 + band * 2 + world.distance * 0.002) * 26;
        x.lineTo(edge(yy) + side * wob, yy);
      }
      x.lineTo(side < 0 ? -80 : VIEW.w + 80, VIEW.h + 40);
      x.closePath(); x.fill();
      // terrace lines flowing down the slope
      x.strokeStyle = "rgba(30,70,32,.35)"; x.lineWidth = 2;
      for (let k = 0; k < 5; k++) {
        const off = ((k / 5 + world.scroll * 0.22 + band * 0.13) % 1);
        const yy = horizon + Math.pow(off, 1.6) * (VIEW.h - horizon + 60);
        x.beginPath(); x.moveTo(edge(yy), yy);
        x.lineTo(side < 0 ? -80 : VIEW.w + 80, yy + 26); x.stroke();
      }
      // pines dotted on this bench
      for (let i = 0; i < 16; i++) {
        const zz = ((i * 0.618 + band * 0.37 + world.scroll * 0.16) % 1);
        const yy = horizon + Math.pow(zz, 1.7) * (VIEW.h - horizon + 40);
        const px3 = edge(yy) + side * (24 + (i * 53) % 130) * (0.3 + zz);
        if (px3 < -24 || px3 > VIEW.w + 24) continue;
        const u2 = 4 + zz * zz * 34;
        x.fillStyle = band === 2 ? "#24582e" : "#2f6e3d";
        x.beginPath();
        x.moveTo(px3, yy - u2 * 2); x.lineTo(px3 - u2 * 0.6, yy);
        x.lineTo(px3 + u2 * 0.6, yy); x.closePath(); x.fill();
      }
    }
  }
  // cloud shadows drifting across the fields
  for (let i = 0; i < 4; i++) {
    const sx = ((i * 431 + t * 26 - state.camX * 160) % 1600 + 1600) % 1600 - 180;
    const sy = horizon + 90 + (i % 3) * 130;
    const sg = x.createRadialGradient(sx, sy, 10, sx, sy, 190);
    sg.addColorStop(0, "rgba(28,58,40,.20)"); sg.addColorStop(1, "rgba(28,58,40,0)");
    x.fillStyle = sg;
    x.beginPath(); x.ellipse(sx, sy, 210, 52, -0.08, 0, 7); x.fill();
  }
  // distant pine clusters scattered by depth along the valley
  for (let i = 0; i < 42; i++) {
    const zz = ((i * 0.618 + world.scroll * 0.14) % 1);
    const pr = project(Math.sin(i * 12.9) * 1.7, 1 - zz * 0.55, state.camX);
    if (pr.x < -30 || pr.x > VIEW.w + 30) continue;
    const u = 15 * pr.scale;
    x.fillStyle = "#2f6e3d";
    x.beginPath();
    x.moveTo(pr.x, pr.y - u * 2.1); x.lineTo(pr.x - u * 0.62, pr.y);
    x.lineTo(pr.x + u * 0.62, pr.y); x.closePath(); x.fill();
    x.fillStyle = "#4cab55";
    x.beginPath();
    x.moveTo(pr.x, pr.y - u * 2.1); x.lineTo(pr.x - u * 0.3, pr.y - u * 0.7);
    x.lineTo(pr.x + u * 0.3, pr.y - u * 0.7); x.closePath(); x.fill();
  }
  // crop-row texture rushing under the plane
  x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = 3;
  for (let i = -8; i <= 8; i++) {
    x.beginPath();
    x.moveTo(VIEW.w / 2 + i * 34 - state.camX * 30, horizon + 8);
    x.lineTo(VIEW.w / 2 + i * 175 - state.camX * 300, VIEW.h);
    x.stroke();
  }
  // props, far to near so near ones overlap correctly
  const sorted = [...world.props].sort((a, b) => b.z - a.z);
  for (const p of sorted) {
    const pr = project(p.lane, p.z, state.camX);
    if (pr.x < -320 || pr.x > VIEW.w + 320) continue;
    drawProp(x, p, pr.x, pr.y, pr.scale, t, state);
  }
  // birds
  for (const b of world.birds) {
    const f = Math.sin(b.flap) * 13;
    x.strokeStyle = "#26313a"; x.lineWidth = 4; x.lineCap = "round";
    x.beginPath();
    x.moveTo(b.x - 20, b.y + f); x.quadraticCurveTo(b.x - 6, b.y - 6, b.x, b.y);
    x.quadraticCurveTo(b.x + 6, b.y - 6, b.x + 20, b.y + f);
    x.stroke();
    x.fillStyle = "#26313a";
    x.beginPath(); x.ellipse(b.x, b.y + 2, 9, 5, 0, 0, 7); x.fill();
  }
}

function cloud(x, cx, cy, s, a) {
  x.save(); x.globalAlpha = a;
  for (const [dx, dy, r] of [[-70, 12, 46], [0, -16, 64], [76, 14, 50], [30, 22, 54]]) {
    const g = x.createRadialGradient(cx + dx * s, cy + (dy - 18) * s, 8, cx + dx * s, cy + dy * s, r * s);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.72, "#eef7ff"); g.addColorStop(1, "rgba(210,230,245,0)");
    x.fillStyle = g;
    x.beginPath(); x.ellipse(cx + dx * s, cy + dy * s, r * s, r * 0.58 * s, 0, 0, 7); x.fill();
  }
  x.restore();
}

function mountainLayer(x, base, amp, col, shift, phase) {
  const g = x.createLinearGradient(0, base - amp, 0, base);
  g.addColorStop(0, col); g.addColorStop(1, shadeColor("#2f6038", 0.9));
  x.fillStyle = g;
  x.beginPath(); x.moveTo(-60, base);
  for (let i = 0; i <= 9; i++) {
    x.lineTo(i * 160 - 60 - shift, base - amp * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.7 + phase))));
  }
  x.lineTo(VIEW.w + 60, base); x.closePath(); x.fill();
  // pale caps on the tallest peaks
  x.fillStyle = "rgba(250,252,248,.92)";
  for (let i = 0; i <= 9; i++) {
    const hgt = amp * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.7 + phase)));
    if (hgt < amp * 0.78) continue;
    const px2 = i * 160 - 60 - shift, py2 = base - hgt;
    x.beginPath();
    x.moveTo(px2 - 26, py2 + 30); x.lineTo(px2, py2); x.lineTo(px2 + 26, py2 + 30);
    x.lineTo(px2 + 9, py2 + 21); x.lineTo(px2, py2 + 30); x.lineTo(px2 - 10, py2 + 20);
    x.closePath(); x.fill();
  }
}

function placeLabel(x, px, py, s, text) {
  if (s < 0.34 || s > 1.15) return;
  x.font = "700 13px Fredoka, Arial, sans-serif";
  x.textAlign = "center";
  x.fillStyle = "rgba(10,32,44,.55)";
  const w = x.measureText(text).width + 16;
  x.beginPath(); x.roundRect(px - w / 2, py - 13, w, 21, 10); x.fill();
  x.fillStyle = "#fff6dc"; x.fillText(text, px, py + 2);
  x.fillStyle = "#ffd76e";
  x.beginPath(); x.arc(px, py + 14, 3, 0, 7); x.fill();
  x.textAlign = "left";
}

function drawProp(x, p, px, py, s, t, state) {
  const u = 46 * Math.min(s, 1.35); // one prop unit, capped near camera
  x.fillStyle = "rgba(0,0,0,.20)";
  x.beginPath(); x.ellipse(px + u * 0.35, py + 4, u * 1.15, u * 0.2, 0, 0, 7); x.fill();
  switch (p.type) {
    case "tree": {
      x.fillStyle = "#6b4a2f"; x.fillRect(px - u * 0.09, py - u * 0.8, u * 0.18, u * 0.85);
      for (const [dx, dy, r, c] of [[-0.5, -1.05, 0.72, "#2f7a3d"], [0.5, -1.2, 0.8, "#3c9448"],
                                    [0, -1.75, 0.95, "#4cab55"], [-0.15, -1.35, 0.66, "#63c46a"]]) {
        const g = x.createRadialGradient(px + (dx - 0.25) * u, py + (dy - 0.3) * u, 4,
          px + dx * u, py + dy * u, r * u);
        g.addColorStop(0, "#8fdc7e"); g.addColorStop(0.55, c); g.addColorStop(1, "#1f5c2c");
        x.fillStyle = g;
        x.beginPath(); x.arc(px + dx * u, py + dy * u, r * u, 0, 7); x.fill();
      }
      break;
    }
    case "barn": case "house": {
      const wall = p.type === "barn" ? "#c94a36" : "#f2e3c2";
      const roof = p.type === "barn" ? "#6e1c10" : "#8c5a3a";
      x.fillStyle = wall; x.fillRect(px - u * 1.05, py - u * 1.35, u * 2.1, u * 1.35);
      x.fillStyle = shadeColor(wall, 0.72);
      x.beginPath(); x.moveTo(px + u * 1.05, py - u * 1.35); x.lineTo(px + u * 1.5, py - u * 1.05);
      x.lineTo(px + u * 1.5, py); x.lineTo(px + u * 1.05, py); x.closePath(); x.fill();
      x.fillStyle = roof;
      x.beginPath(); x.moveTo(px - u * 1.3, py - u * 1.35); x.lineTo(px, py - u * 2.25);
      x.lineTo(px + u * 1.55, py - u * 1.05); x.lineTo(px + u * 1.05, py - u * 1.35);
      x.closePath(); x.fill();
      x.strokeStyle = "rgba(255,255,255,.8)"; x.lineWidth = Math.max(2, u * 0.07);
      x.strokeRect(px - u * 0.38, py - u * 0.85, u * 0.76, u * 0.85);
      x.beginPath();
      x.moveTo(px - u * 0.38, py - u * 0.85); x.lineTo(px + u * 0.38, py);
      x.moveTo(px + u * 0.38, py - u * 0.85); x.lineTo(px - u * 0.38, py);
      x.stroke();
      if (p.type === "barn") placeLabel(x, px, py - u * 2.62, s, "RED BARN");
      break;
    }
    case "silo": {
      const g = x.createLinearGradient(px - u * 0.5, 0, px + u * 0.5, 0);
      g.addColorStop(0, "#eef3f5"); g.addColorStop(1, "#93a8b2");
      x.fillStyle = g; x.fillRect(px - u * 0.5, py - u * 2.9, u, u * 2.9);
      x.fillStyle = "#8fa5ae";
      x.beginPath(); x.ellipse(px, py - u * 2.9, u * 0.5, u * 0.38, 0, Math.PI, 0); x.fill();
      x.strokeStyle = "rgba(90,110,120,.6)"; x.lineWidth = Math.max(1.5, u * 0.05);
      for (let i = 1; i < 5; i++) {
        x.beginPath(); x.moveTo(px - u * 0.5, py - u * 2.9 + i * u * 0.58);
        x.lineTo(px + u * 0.5, py - u * 2.9 + i * u * 0.58); x.stroke();
      }
      placeLabel(x, px, py - u * 3.62, s, "SILO TOWER");
      break;
    }
    case "windmill": {
      x.strokeStyle = "#6b5638"; x.lineWidth = Math.max(2, u * 0.13); x.lineCap = "round";
      x.beginPath();
      x.moveTo(px - u * 0.55, py); x.lineTo(px, py - u * 2.5);
      x.moveTo(px + u * 0.55, py); x.lineTo(px, py - u * 2.5);
      x.moveTo(px - u * 0.36, py - u * 0.9); x.lineTo(px + u * 0.36, py - u * 0.9);
      x.stroke();
      x.save(); x.translate(px, py - u * 2.62); x.rotate(t * 0.9 + p.seed);
      x.strokeStyle = "#f4ecd8"; x.lineWidth = Math.max(2, u * 0.16);
      for (let a = 0; a < 6; a++) {
        x.beginPath(); x.moveTo(0, 0);
        x.lineTo(u * 1.25 * Math.cos(a * Math.PI / 3), u * 1.25 * Math.sin(a * Math.PI / 3));
        x.stroke();
      }
      x.restore();
      x.fillStyle = "#8c5a3a"; x.beginPath(); x.arc(px, py - u * 2.62, u * 0.16, 0, 7); x.fill();
      break;
    }
    case "haystack": {
      const g = x.createRadialGradient(px - u * 0.4, py - u * 1.1, 4, px, py - u * 0.5, u * 1.3);
      g.addColorStop(0, "#f7e08a"); g.addColorStop(1, "#b98a2e");
      x.fillStyle = g;
      x.beginPath(); x.ellipse(px, py - u * 0.45, u * 1.05, u * 0.78, 0, Math.PI, 0); x.fill();
      x.strokeStyle = "rgba(140,100,30,.55)"; x.lineWidth = Math.max(1.5, u * 0.05);
      for (let i = -2; i <= 2; i++) {
        x.beginPath(); x.moveTo(px + i * u * 0.34, py - u * 1.15);
        x.quadraticCurveTo(px + i * u * 0.5, py - u * 0.6, px + i * u * 0.44, py); x.stroke();
      }
      break;
    }
    case "hive": {
      for (let i = 0; i < 3; i++) {
        const hx = px + (i - 1) * u * 0.85;
        x.fillStyle = i % 2 ? "#f7c948" : "#fff3d6";
        x.fillRect(hx - u * 0.34, py - u * 0.95, u * 0.68, u * 0.95);
        x.fillStyle = "#8c5a3a";
        x.beginPath(); x.moveTo(hx - u * 0.44, py - u * 0.95); x.lineTo(hx, py - u * 1.3);
        x.lineTo(hx + u * 0.44, py - u * 0.95); x.closePath(); x.fill();
        x.fillStyle = "#342412"; x.fillRect(hx - u * 0.12, py - u * 0.3, u * 0.24, u * 0.14);
      }
      // bees orbiting the hives, wings a blur
      for (let i = 0; i < 8; i++) {
        const ba = t * 3.4 + i * 0.9 + p.seed;
        const bx = px + Math.cos(ba) * u * 1.15, by = py - u * 1.15 + Math.sin(ba * 1.7) * u * 0.4;
        x.fillStyle = "#f7c948";
        x.beginPath(); x.ellipse(bx, by, u * 0.13, u * 0.1, ba, 0, 7); x.fill();
        x.fillStyle = "#342412"; x.fillRect(bx - u * 0.03, by - u * 0.1, u * 0.06, u * 0.2);
        x.fillStyle = "rgba(255,255,255,.75)";
        x.beginPath(); x.ellipse(bx, by - u * 0.14, u * 0.13, u * 0.06, -0.5, 0, 7); x.fill();
      }
      if (s > 0.5 && s < 1.05) {
        x.fillStyle = "#342412"; x.font = `700 ${Math.min(19, Math.max(11, u * 0.34))}px Fredoka, Arial`;
        x.textAlign = "center"; x.fillText("HIVES · KEEP SPRAY OFF", px, py - u * 1.55); x.textAlign = "left";
      }
      break;
    }
    case "pole": {
      x.strokeStyle = "#5a4632"; x.lineWidth = Math.max(2, u * 0.11); x.lineCap = "round";
      x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - u * 2.6); x.stroke();
      x.beginPath(); x.moveTo(px - u * 0.7, py - u * 2.42); x.lineTo(px + u * 0.7, py - u * 2.42); x.stroke();
      x.strokeStyle = "rgba(40,40,48,.65)"; x.lineWidth = Math.max(1, u * 0.035);
      x.beginPath(); x.moveTo(px - u * 2.6, py - u * 2.2);
      x.quadraticCurveTo(px, py - u * 1.9, px + u * 2.6, py - u * 2.2); x.stroke();
      break;
    }
    case "fire": {
      for (let i = 0; i < 7; i++) {
        const fx = px + (i - 3) * u * 0.5;
        const fh = u * (1.1 + 0.5 * Math.sin(t * 9 + i * 2 + p.seed));
        const g = x.createLinearGradient(0, py, 0, py - fh);
        g.addColorStop(0, "#c0392b"); g.addColorStop(0.55, "#f2762e"); g.addColorStop(1, "#ffd76e");
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(fx - u * 0.3, py);
        x.quadraticCurveTo(fx, py - fh * 1.25, fx + u * 0.3, py);
        x.closePath(); x.fill();
      }
      x.fillStyle = "rgba(60,50,46,.4)";
      x.beginPath(); x.ellipse(px + u * 0.6, py - u * 2.1, u * 1.1, u * 0.5, 0.4, 0, 7); x.fill();
      break;
    }
    case "runway": {
      x.fillStyle = "#4a4a52";
      x.beginPath();
      x.moveTo(px - u * 0.55, py - u * 3.4); x.lineTo(px + u * 0.55, py - u * 3.4);
      x.lineTo(px + u * 1.7, py + u * 0.6); x.lineTo(px - u * 1.7, py + u * 0.6);
      x.closePath(); x.fill();
      x.strokeStyle = "#fff"; x.lineWidth = Math.max(2, u * 0.12);
      x.setLineDash([u * 0.5, u * 0.42]);
      x.beginPath(); x.moveTo(px, py - u * 3.3); x.lineTo(px, py + u * 0.5); x.stroke();
      x.setLineDash([]);
      x.fillStyle = "#fff"; x.font = `700 ${Math.max(12, u * 0.62)}px Fredoka, Arial`;
      x.textAlign = "center"; x.fillText("27", px, py - u * 2.5); x.textAlign = "left";
      break;
    }
    case "farmer": case "crew": {
      // supporting characters, drawn in code: hat, body, waving arm
      const wave = Math.sin(t * 7 + p.seed) * 0.55;
      const shirt = p.type === "crew" ? "#e8762e" : "#3c7a9c";
      x.strokeStyle = "#4a3a28"; x.lineWidth = Math.max(2, u * 0.16); x.lineCap = "round";
      x.beginPath(); x.moveTo(px, py - u * 0.85); x.lineTo(px - u * 0.34, py); x.stroke();
      x.beginPath(); x.moveTo(px, py - u * 0.85); x.lineTo(px + u * 0.34, py); x.stroke();
      x.fillStyle = shirt;
      x.beginPath(); x.ellipse(px, py - u * 1.25, u * 0.42, u * 0.55, 0, 0, 7); x.fill();
      x.strokeStyle = shirt; x.lineWidth = Math.max(2, u * 0.17);
      x.beginPath(); x.moveTo(px - u * 0.3, py - u * 1.5); x.lineTo(px - u * 0.78, py - u * 0.95); x.stroke();
      // waving arm (crew greets refill/landing, farmer waves at the plane)
      const hx2 = px + u * 0.3 + Math.sin(wave) * u * 0.5;
      const hy2 = py - u * 2.15 + Math.cos(wave) * u * 0.22;
      x.beginPath(); x.moveTo(px + u * 0.3, py - u * 1.5); x.lineTo(hx2, hy2); x.stroke();
      x.fillStyle = "#ffd6aa"; x.beginPath(); x.arc(hx2, hy2, u * 0.17, 0, 7); x.fill();
      x.beginPath(); x.arc(px, py - u * 2.0, u * 0.34, 0, 7); x.fill();
      x.fillStyle = p.type === "crew" ? "#ffd76e" : "#e8c85a";
      x.beginPath(); x.ellipse(px, py - u * 2.28, u * 0.55, u * 0.16, 0, 0, 7); x.fill();
      x.beginPath(); x.ellipse(px, py - u * 2.38, u * 0.32, u * 0.24, 0, Math.PI, 0); x.fill();
      if (p.type === "crew" && s > 0.45 && s < 1.05) {
        x.fillStyle = "#342412"; x.font = `700 ${Math.max(11, u * 0.32)}px Fredoka, Arial`;
        x.textAlign = "center"; x.fillText("GROUND CREW", px, py - u * 2.75); x.textAlign = "left";
      }
      break;
    }
    case "lake": {
      const g = x.createRadialGradient(px - u, py - u * 0.6, 6, px, py, u * 2.6);
      g.addColorStop(0, "#a8e4f7"); g.addColorStop(1, "#2f8fc4");
      x.fillStyle = g;
      x.beginPath(); x.ellipse(px, py - u * 0.3, u * 2.5, u * 0.85, 0, 0, 7); x.fill();
      x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = Math.max(1.5, u * 0.06);
      x.beginPath(); x.ellipse(px - u * 0.5, py - u * 0.42, u * 1.3, u * 0.34, 0, 0.2, 2.6); x.stroke();
      break;
    }
  }
}
