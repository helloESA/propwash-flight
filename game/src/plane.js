// Biplane sprite, chase from behind-above (pattern Esa pointed at
// 19/12): the fuselage runs VERTICALLY down the centre of frame —
// nose and prop at the top, tail nearest the viewer at the bottom —
// the wings spread horizontally with a slight sweep, cockpit oval
// mid-body, small tailplane at the bottom. Our version stays a
// harvest biplane: stacked gold wings with struts, barn-red body,
// cyan cockpit with helmeted pilot seen from behind, spray bar
// under the lower wing. Bank rolls the aircraft; pitch is gentle.
export function drawBiplane(x, cx, cy, s, bank, pitch, plane, sprayOn) {
  x.save();
  x.translate(cx, cy);
  x.rotate(bank * 0.38);
  x.scale(s * (1 + pitch * 0.02), s * (1 - pitch * 0.06));

  const wing = plane.wing, body = plane.body;
  const shade = (c, f) => shadeColor(c, f);
  const flutter = Math.sin(performance.now() / 90) * 6;

  // ground shadow centred below, sliding with bank
  x.fillStyle = "rgba(20,40,20,.26)";
  x.beginPath(); x.ellipse(bank * 80, 205, 230, 18, 0, 0, 7); x.fill();

  // ---- prop: disc + blades locked on the nose axis ----
  // Hub sits exactly on the cowling centreline; the disc is a thin
  // horizontal ellipse at the nose tip and the blades rotate around
  // that hub, never drifting off the fuselage in bank/pitch/animation.
  x.save(); x.translate(0, -176);
  x.fillStyle = "rgba(74,58,40,.16)";
  x.beginPath(); x.ellipse(0, 0, 112, 17, 0, 0, 7); x.fill();
  x.strokeStyle = "rgba(70,55,35,.35)"; x.lineWidth = 3;
  x.beginPath(); x.ellipse(0, 0, 112, 17, 0, 0, 7); x.stroke();
  const pa = Math.sin(performance.now() / 55) * 0.10;
  x.rotate(pa);
  x.strokeStyle = "rgba(52,38,22,.88)"; x.lineWidth = 11; x.lineCap = "round";
  x.beginPath(); x.moveTo(-104, 0); x.lineTo(104, 0); x.stroke();
  x.strokeStyle = "rgba(52,38,22,.30)"; x.lineWidth = 7;
  x.beginPath(); x.moveTo(-92, 7); x.lineTo(92, 7); x.stroke();
  x.restore();

  // ---- upper wing: wide, slight sweep down toward the tips ----
  wingHalf(x, -1, -58, 292, 21, shade(wing, 1.14), shade(wing, 0.7));
  wingHalf(x, 1, -58, 292, 21, shade(wing, 1.14), shade(wing, 0.7));

  // ---- fuselage: long vertical body, nose top to tail bottom ----
  const fg = x.createLinearGradient(-46, 0, 46, 0);
  fg.addColorStop(0, shade(body, 0.52));
  fg.addColorStop(0.36, body);
  fg.addColorStop(0.5, shade(body, 1.32));
  fg.addColorStop(0.64, body);
  fg.addColorStop(1, shade(body, 0.52));
  x.fillStyle = fg;
  x.beginPath();
  x.moveTo(-24, -168);                                   // cowling
  x.bezierCurveTo(-44, -120, -47, -40, -42, 40);         // left flank
  x.bezierCurveTo(-38, 110, -24, 158, 0, 172);           // to tail tip
  x.bezierCurveTo(24, 158, 38, 110, 42, 40);
  x.bezierCurveTo(47, -40, 44, -120, 24, -168);
  x.bezierCurveTo(10, -182, -10, -182, -24, -168);
  x.closePath(); x.fill();
  x.strokeStyle = "rgba(70,25,15,.5)"; x.lineWidth = 3; x.stroke();
  // spine highlight + cheatlines for volume
  x.fillStyle = "rgba(255,255,255,.24)";
  x.beginPath(); x.ellipse(0, -10, 11, 140, 0, 0, 7); x.fill();
  x.strokeStyle = "#ffd76e"; x.lineWidth = 6; x.lineCap = "round";
  for (const sd of [-1, 1]) {
    x.beginPath(); x.moveTo(sd * 33, 130);
    x.quadraticCurveTo(sd * 41, 0, sd * 24, -140); x.stroke();
  }
  // spinner at the very top
  x.fillStyle = "#3c2819"; x.beginPath(); x.arc(0, -176, 13, 0, 7); x.fill();
  x.fillStyle = "#d8b25e"; x.beginPath(); x.arc(0, -176, 6, 0, 7); x.fill();

  // ---- cockpit oval mid-body + pilot from behind ----
  const cg = x.createLinearGradient(0, -78, 0, 6);
  cg.addColorStop(0, "#eafbff"); cg.addColorStop(0.55, "#9fd8ef"); cg.addColorStop(1, "#4d8fb5");
  x.fillStyle = cg;
  x.beginPath(); x.ellipse(0, -36, 30, 46, 0, 0, 7); x.fill();
  x.strokeStyle = "#5a4632"; x.lineWidth = 6; x.stroke();
  const hx = bank * 11, hy = -44;
  // scarf streaming down toward the viewer
  x.strokeStyle = "#e8eef2"; x.lineWidth = 10; x.lineCap = "round";
  x.beginPath(); x.moveTo(hx - 7, hy + 15);
  x.quadraticCurveTo(hx - 30, hy + 46 + flutter, hx - 18, hy + 86 - flutter);
  x.stroke();
  x.strokeStyle = "#c0392b"; x.lineWidth = 4;
  x.beginPath(); x.moveTo(hx - 4, hy + 17);
  x.quadraticCurveTo(hx - 25, hy + 48 + flutter, hx - 14, hy + 84 - flutter);
  x.stroke();
  // shoulders + leather helmet, back of head
  x.fillStyle = "#6e4a2f";
  x.beginPath(); x.ellipse(hx, hy + 30, 25, 16, 0, 0, 7); x.fill();
  x.fillStyle = "#7a4a2b"; x.beginPath(); x.arc(hx, hy, 18, 0, 7); x.fill();
  x.fillStyle = shade("#7a4a2b", 0.78);
  x.fillRect(hx - 19, hy - 6, 8, 23); x.fillRect(hx + 11, hy - 6, 8, 23);
  x.strokeStyle = "#342412"; x.lineWidth = 5;
  x.beginPath(); x.moveTo(hx - 17, hy - 4); x.lineTo(hx + 17, hy - 4); x.stroke();
  x.fillStyle = "rgba(255,255,255,.35)";
  x.beginPath(); x.ellipse(hx - 6, hy - 11, 8, 5, -0.5, 0, 7); x.fill();
  x.fillStyle = "rgba(255,255,255,.30)";
  x.beginPath(); x.ellipse(-12, -62, 9, 20, -0.3, 0, 7); x.fill();

  // ---- struts between the wings, symmetric ----
  x.strokeStyle = "#6b4a1e"; x.lineWidth = 8; x.lineCap = "round";
  for (const dx of [-205, -105, 105, 205]) {
    x.beginPath(); x.moveTo(dx, -44); x.lineTo(dx * 0.92, 52); x.stroke();
  }
  x.strokeStyle = "rgba(60,45,25,.38)"; x.lineWidth = 2.5;
  for (const sd of [-1, 1]) {
    x.beginPath(); x.moveTo(sd * 105, -42); x.lineTo(sd * 190, 50); x.stroke();
    x.beginPath(); x.moveTo(sd * 205, -42); x.lineTo(sd * 98, 50); x.stroke();
  }

  // ---- lower wing: shorter, below the cockpit ----
  wingHalf(x, -1, 62, 252, 23, shade(wing, 1.08), shade(wing, 0.64));
  wingHalf(x, 1, 62, 252, 23, shade(wing, 1.08), shade(wing, 0.64));
  x.fillStyle = "rgba(124,36,24,.92)";
  x.font = "700 26px Fredoka, Arial, sans-serif";
  x.textAlign = "center";
  x.fillText(plane.code, -150, 72);
  x.fillText(plane.code, 150, 72);
  x.textAlign = "left";

  // ---- wheels: symmetric, under the lower wing ----
  x.strokeStyle = "#46321f"; x.lineWidth = 9;
  x.beginPath(); x.moveTo(-30, 84); x.lineTo(-88, 128); x.stroke();
  x.beginPath(); x.moveTo(30, 84); x.lineTo(88, 128); x.stroke();
  for (const wx of [-92, 92]) {
    const wg = x.createRadialGradient(wx - 7, 124, 4, wx, 136, 27);
    wg.addColorStop(0, "#8a8a8a"); wg.addColorStop(0.55, "#333"); wg.addColorStop(1, "#101010");
    x.fillStyle = wg; x.beginPath(); x.ellipse(wx, 136, 20, 28, 0, 0, 7); x.fill();
    x.fillStyle = "#c9973f"; x.beginPath(); x.arc(wx, 136, 8, 0, 7); x.fill();
  }

  // ---- tailplane + fin at the bottom, nearest the viewer ----
  wingShape(x, 0, 152, 118, 15, 0, shade(wing, 1.06), shade(wing, 0.76));
  x.fillStyle = grad(x, -14, 84, 14, 172, shade(body, 1.25), shade(body, 0.6));
  x.beginPath();
  x.moveTo(-13, 168); x.lineTo(-11, 92);
  x.quadraticCurveTo(0, 76, 11, 92);
  x.lineTo(13, 168);
  x.quadraticCurveTo(0, 178, -13, 168);
  x.closePath(); x.fill();
  x.strokeStyle = "rgba(70,25,15,.55)"; x.lineWidth = 3; x.stroke();
  x.fillStyle = "#fff3d6";
  x.beginPath(); x.moveTo(-5, 166); x.lineTo(-4, 100); x.lineTo(4, 100); x.lineTo(5, 166);
  x.closePath(); x.fill();
  x.strokeStyle = "#46321f"; x.lineWidth = 7;
  x.beginPath(); x.moveTo(0, 172); x.lineTo(0, 192); x.stroke();

  // ---- spray bar under the lower wing ----
  x.strokeStyle = "#5a4632"; x.lineWidth = 7;
  x.beginPath(); x.moveTo(-228, 100); x.lineTo(228, 100); x.stroke();
  for (let i = 0; i <= 10; i++) {
    const nx = -210 + i * 42;
    x.fillStyle = sprayOn ? "#b8ffd0" : "#5a4632";
    x.beginPath(); x.arc(nx, 104, sprayOn ? 7 : 5.5, 0, 7); x.fill();
  }
  x.restore();
}

// One swept half-wing: root at centre, tip dropped slightly.
function wingHalf(x, sd, cy, half, thick, top, bottom) {
  x.save(); x.translate(0, cy); x.scale(sd, 1);
  const g = x.createLinearGradient(0, -thick, 0, thick + 16);
  g.addColorStop(0, top); g.addColorStop(0.55, bottom); g.addColorStop(1, shadeColor(bottom, 0.7));
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(0, -thick);
  x.quadraticCurveTo(half * 0.55, -thick + 4, half - 26, 2);
  x.quadraticCurveTo(half + 16, 12, half - 34, thick + 8);
  x.quadraticCurveTo(half * 0.5, thick + 14, 0, thick + 6);
  x.closePath(); x.fill();
  x.strokeStyle = "rgba(122,74,20,.6)"; x.lineWidth = 3; x.stroke();
  x.fillStyle = "rgba(255,255,255,.32)";
  x.beginPath(); x.ellipse(half * 0.48, -thick * 0.42, half * 0.42, 5, 0.03, 0, 7); x.fill();
  x.restore();
}

// One tapered wing: rounded tips, thin section, lit top surface.
function wingShape(x, cx, cy, half, thick, tilt, top, bottom) {
  x.save(); x.translate(cx, cy); x.rotate(tilt);
  const g = x.createLinearGradient(0, -thick, 0, thick);
  g.addColorStop(0, top); g.addColorStop(0.55, bottom); g.addColorStop(1, shadeColor(bottom, 0.7));
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(-half, 0);
  x.quadraticCurveTo(-half * 0.4, -thick - 9, 0, -thick);
  x.quadraticCurveTo(half * 0.4, -thick - 9, half, -4);
  x.quadraticCurveTo(half + 20, thick * 0.4, half - 30, thick);
  x.quadraticCurveTo(0, thick + 10, -half + 30, thick);
  x.quadraticCurveTo(-half - 20, thick * 0.4, -half, 0);
  x.fill();
  x.strokeStyle = "rgba(122,74,20,.6)"; x.lineWidth = 3; x.stroke();
  x.fillStyle = "rgba(255,255,255,.34)";
  x.beginPath(); x.ellipse(0, -thick * 0.48, half * 0.8, 6, 0, 0, 7); x.fill();
  x.strokeStyle = "rgba(122,74,20,.45)"; x.lineWidth = 3;
  for (const sd of [-1, 1]) {
    x.beginPath(); x.moveTo(sd * half * 0.58, -thick * 0.55);
    x.lineTo(sd * half * 0.58, thick * 0.72); x.stroke();
  }
  x.restore();
}

function grad(x, x0, y0, x1, y1, a, b) {
  const g = x.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, a); g.addColorStop(1, b);
  return g;
}

export function shadeColor(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * f));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * f));
  const b = Math.min(255, Math.round((n & 255) * f));
  return `rgb(${r},${g},${b})`;
}
