// Biplane sprite, CHASE view from directly behind: the aircraft sits
// centred in frame flying away from the viewer toward the gate/runway
// ahead. Two stacked wings spread symmetrically left-right with
// struts, the fuselage narrows forward to the cowling and prop disc
// at centre-front, cockpit + pilot seen from behind, tailplane and
// fin nearest the viewer at the bottom, fixed gear and a spray bar
// under the lower wing. Bank rolls the whole aircraft; pitch
// foreshortens it gently. Silhouette must read as a biplane at a
// glance, even shrunk to the judge's 768x480 sheet.
export function drawBiplane(x, cx, cy, s, bank, pitch, plane, sprayOn) {
  x.save();
  x.translate(cx, cy);
  x.rotate(bank * 0.35);
  // pitch: nose-up stretches the body away, nose-down foreshortens
  x.scale(s * (1 + pitch * 0.03), s * (1 - pitch * 0.07));

  const wing = plane.wing, body = plane.body;
  const shade = (c, f) => shadeColor(c, f);
  const flutter = Math.sin(performance.now() / 90) * 7;

  // ground shadow centred under the aircraft, sliding with bank
  x.fillStyle = "rgba(20,40,20,.28)";
  x.beginPath(); x.ellipse(bank * 70, 172, 250, 20, 0, 0, 7); x.fill();

  // ---- prop disc at centre-front, behind everything else ----
  x.save();
  x.translate(0, -148);
  x.fillStyle = "rgba(74,58,40,.20)";
  x.beginPath(); x.ellipse(0, 0, 98, 108, 0, 0, 7); x.fill();
  x.strokeStyle = "rgba(70,55,35,.5)"; x.lineWidth = 4;
  x.beginPath(); x.ellipse(0, 0, 98, 108, 0, 0, 7); x.stroke();
  // two blurred blades, spinning
  const pa = performance.now() / 28;
  x.strokeStyle = "rgba(60,44,26,.65)"; x.lineWidth = 11; x.lineCap = "round";
  for (const off of [0, Math.PI]) {
    x.beginPath();
    x.moveTo(Math.cos(pa + off) * 18, Math.sin(pa + off) * 20);
    x.lineTo(Math.cos(pa + off) * 92, Math.sin(pa + off) * 102);
    x.stroke();
  }
  x.restore();

  // ---- upper wing, spread symmetrically ----
  wingShape(x, 0, -98, 302, 25, 0, shade(wing, 1.12), shade(wing, 0.72));

  // ---- fuselage: narrow at the nose (top), widening to the tail ----
  const fg = x.createLinearGradient(-52, 0, 52, 0);
  fg.addColorStop(0, shade(body, 0.55));
  fg.addColorStop(0.38, body);
  fg.addColorStop(0.5, shade(body, 1.3));
  fg.addColorStop(0.62, body);
  fg.addColorStop(1, shade(body, 0.55));
  x.fillStyle = fg;
  x.beginPath();
  x.moveTo(-30, -138);                                    // cowling left
  x.bezierCurveTo(-46, -70, -50, 10, -44, 78);            // left flank
  x.bezierCurveTo(-40, 112, -20, 128, 0, 130);             // tail underside
  x.bezierCurveTo(20, 128, 40, 112, 44, 78);
  x.bezierCurveTo(50, 10, 46, -70, 30, -138);              // right flank
  x.bezierCurveTo(14, -152, -14, -152, -30, -138);         // cowling top
  x.closePath(); x.fill();
  x.strokeStyle = "rgba(70,25,15,.5)"; x.lineWidth = 3; x.stroke();
  // spine highlight down the centre so the body has volume
  x.fillStyle = "rgba(255,255,255,.26)";
  x.beginPath(); x.ellipse(0, -6, 13, 104, 0, 0, 7); x.fill();
  // cheatline stripes running forward on both flanks
  x.strokeStyle = "#ffd76e"; x.lineWidth = 6; x.lineCap = "round";
  for (const sd of [-1, 1]) {
    x.beginPath(); x.moveTo(sd * 38, 92);
    x.quadraticCurveTo(sd * 44, 0, sd * 27, -116); x.stroke();
  }

  // ---- nose cowling + spinner, dead centre ahead ----
  x.fillStyle = grad(x, -40, -186, 40, -108, shade(body, 1.3), shade(body, 0.55));
  x.beginPath(); x.ellipse(0, -146, 40, 42, 0, 0, 7); x.fill();
  x.strokeStyle = "rgba(70,25,15,.55)"; x.lineWidth = 3; x.stroke();
  x.fillStyle = "rgba(30,20,12,.85)";
  x.beginPath(); x.ellipse(0, -146, 24, 27, 0, 0, 7); x.fill(); // intake ring
  x.fillStyle = "#3c2819"; x.beginPath(); x.arc(0, -146, 13, 0, 7); x.fill();
  x.fillStyle = "#d8b25e"; x.beginPath(); x.arc(0, -146, 6, 0, 7); x.fill();

  // ---- cockpit + pilot from behind, head turns into the bank ----
  const cg = x.createLinearGradient(0, -96, 0, -30);
  cg.addColorStop(0, "#eafbff"); cg.addColorStop(0.55, "#9fd8ef"); cg.addColorStop(1, "#4d8fb5");
  x.fillStyle = cg;
  x.beginPath(); x.ellipse(0, -62, 34, 40, 0, 0, 7); x.fill();
  x.strokeStyle = "#5a4632"; x.lineWidth = 6; x.stroke();
  const hx = bank * 12, hy = -66;
  // scarf streaming back toward the viewer, fluttering
  x.strokeStyle = "#e8eef2"; x.lineWidth = 10; x.lineCap = "round";
  x.beginPath(); x.moveTo(hx - 8, hy + 16);
  x.quadraticCurveTo(hx - 34, hy + 44 + flutter, hx - 22, hy + 82 - flutter);
  x.stroke();
  x.strokeStyle = "#c0392b"; x.lineWidth = 4;
  x.beginPath(); x.moveTo(hx - 5, hy + 18);
  x.quadraticCurveTo(hx - 29, hy + 46 + flutter, hx - 18, hy + 80 - flutter);
  x.stroke();
  // shoulders + leather helmet (back of head, ear flaps, goggle strap)
  x.fillStyle = "#6e4a2f";
  x.beginPath(); x.ellipse(hx, hy + 30, 27, 17, 0, 0, 7); x.fill();
  x.fillStyle = "#7a4a2b"; x.beginPath(); x.arc(hx, hy, 19, 0, 7); x.fill();
  x.fillStyle = shade("#7a4a2b", 0.78);
  x.fillRect(hx - 20, hy - 6, 8, 24); x.fillRect(hx + 12, hy - 6, 8, 24);
  x.strokeStyle = "#342412"; x.lineWidth = 5;
  x.beginPath(); x.moveTo(hx - 18, hy - 4); x.lineTo(hx + 18, hy - 4); x.stroke();
  x.fillStyle = "rgba(255,255,255,.35)";
  x.beginPath(); x.ellipse(hx - 7, hy - 11, 9, 5, -0.5, 0, 7); x.fill();
  // canopy glass shine over the pilot
  x.fillStyle = "rgba(255,255,255,.30)";
  x.beginPath(); x.ellipse(-13, -82, 10, 20, -0.35, 0, 7); x.fill();

  // ---- interplane struts, symmetric pairs ----
  x.strokeStyle = "#6b4a1e"; x.lineWidth = 8; x.lineCap = "round";
  for (const dx of [-212, -112, 112, 212]) {
    x.beginPath(); x.moveTo(dx, -86); x.lineTo(dx * 0.94, 30); x.stroke();
  }
  // cabane struts from fuselage up to the upper wing centre
  x.lineWidth = 7;
  x.beginPath(); x.moveTo(-30, -52); x.lineTo(-52, -92); x.stroke();
  x.beginPath(); x.moveTo(30, -52); x.lineTo(52, -92); x.stroke();
  // rigging wires, faint X between strut pairs
  x.strokeStyle = "rgba(60,45,25,.4)"; x.lineWidth = 2.5;
  for (const sd of [-1, 1]) {
    x.beginPath(); x.moveTo(sd * 112, -84); x.lineTo(sd * 200, 28); x.stroke();
    x.beginPath(); x.moveTo(sd * 212, -84); x.lineTo(sd * 106, 28); x.stroke();
  }

  // ---- lower wing, in front of the fuselage ----
  wingShape(x, 0, 42, 282, 27, 0, shade(wing, 1.08), shade(wing, 0.66));
  x.fillStyle = "rgba(124,36,24,.9)";
  x.font = "700 27px Fredoka, Arial, sans-serif";
  x.textAlign = "center";
  x.fillText(plane.code, -168, 52);
  x.fillText(plane.code, 168, 52);
  x.textAlign = "left";

  // ---- fixed gear: symmetric legs, axle, wheels ----
  x.strokeStyle = "#46321f"; x.lineWidth = 9;
  x.beginPath(); x.moveTo(-34, 66); x.lineTo(-96, 108); x.stroke();
  x.beginPath(); x.moveTo(34, 66); x.lineTo(96, 108); x.stroke();
  x.beginPath(); x.moveTo(-96, 108); x.lineTo(96, 108); x.stroke();
  for (const wx of [-100, 100]) {
    const wg = x.createRadialGradient(wx - 8, 100, 4, wx, 114, 28);
    wg.addColorStop(0, "#8a8a8a"); wg.addColorStop(0.55, "#333"); wg.addColorStop(1, "#101010");
    x.fillStyle = wg; x.beginPath(); x.arc(wx, 114, 27, 0, 7); x.fill();
    x.fillStyle = "#c9973f"; x.beginPath(); x.arc(wx, 114, 9, 0, 7); x.fill();
  }

  // ---- tailplane + fin, nearest the viewer ----
  wingShape(x, 0, 112, 132, 17, 0, shade(wing, 1.05), shade(wing, 0.78));
  x.fillStyle = grad(x, -16, 30, 16, 132, shade(body, 1.25), shade(body, 0.62));
  x.beginPath();
  x.moveTo(-15, 128); x.lineTo(-13, 44);
  x.quadraticCurveTo(0, 26, 13, 44);
  x.lineTo(15, 128);
  x.quadraticCurveTo(0, 138, -15, 128);
  x.closePath(); x.fill();
  x.strokeStyle = "rgba(70,25,15,.55)"; x.lineWidth = 3; x.stroke();
  x.fillStyle = "#fff3d6"; // rudder stripe
  x.beginPath(); x.moveTo(-6, 126); x.lineTo(-5, 52); x.lineTo(5, 52); x.lineTo(6, 126);
  x.closePath(); x.fill();
  // tail skid
  x.strokeStyle = "#46321f"; x.lineWidth = 7;
  x.beginPath(); x.moveTo(0, 130); x.lineTo(0, 152); x.stroke();

  // ---- spray bar under the lower wing, nozzles lit when spraying ----
  x.strokeStyle = "#5a4632"; x.lineWidth = 7;
  x.beginPath(); x.moveTo(-252, 82); x.lineTo(252, 82); x.stroke();
  for (let i = 0; i <= 10; i++) {
    const nx = -230 + i * 46;
    x.fillStyle = sprayOn ? "#b8ffd0" : "#5a4632";
    x.beginPath(); x.arc(nx, 86, sprayOn ? 7 : 5.5, 0, 7); x.fill();
  }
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
