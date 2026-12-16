// Procedural globe icon: ocean sphere with shaded continents from the map's own country paths.
const fs = require("fs");
const { execSync } = require("child_process");
const D = JSON.parse(fs.readFileSync("v2_rows.json", "utf8"));
const CONT = ["#f2a63a", "#f0606c", "#9d7ff2", "#2cc7a8", "#a2d13f", "#f58d3c", "#e3eefb"];
const SH = [-0.17, -0.08, 0, 0.1, 0.19, 0.28, -0.25, 0.36];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
function svg(size, maskable) {
  const S = 512;
  const R = maskable ? 150 : 196; // globe radius
  const cx = 256, cy = 256;
  // map window: show Africa/Europe/Atlantic nicely; map is 2000x1040
  const scale = (R * 2) / 1180;
  const mx = 1090, my = 470; // map point at globe centre
  let land = "";
  for (const r of D.rows) {
    if (!r.d) continue;
    const s = SH[(r.c8 - 1) % SH.length];
    const col = s < 0 ? mix(CONT[r.cont], "#000000", -s) : mix(CONT[r.cont], "#ffffff", s * 0.85);
    land += `<path d="${r.d}" fill="${col}" stroke="rgba(8,16,30,0.55)" stroke-width="${1.6 / scale}"/>`;
  }
  let grat = "";
  for (let i = -2; i <= 2; i++) {
    grat += `<ellipse cx="${cx}" cy="${cy}" rx="${R * Math.sqrt(Math.max(0.05, 1 - (i / 3) ** 2))}" ry="${R}" /><line x1="${cx - R}" y1="${cy + i * R / 3}" x2="${cx + R}" y2="${cy + i * R / 3}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${S} ${S}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2c4d"/><stop offset="1" stop-color="#020a14"/></linearGradient>
    <radialGradient id="ocean" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#1d6aa3"/><stop offset="55%" stop-color="#0d3f6b"/><stop offset="100" stop-color="#041a30"/></radialGradient>
    <radialGradient id="shine" cx="35%" cy="28%" r="45%"><stop offset="0" stop-color="rgba(255,255,255,0.38)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></radialGradient>
    <radialGradient id="shade" cx="40%" cy="35%" r="70%"><stop offset="60%" stop-color="rgba(0,0,0,0)"/><stop offset="100%" stop-color="rgba(0,0,10,0.55)"/></radialGradient>
    <radialGradient id="halo" cx="50%" cy="50%" r="50%"><stop offset="80%" stop-color="rgba(90,180,255,0)"/><stop offset="92%" stop-color="rgba(110,195,255,0.45)"/><stop offset="100%" stop-color="rgba(110,195,255,0)"/></radialGradient>
    <clipPath id="globe"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>
  </defs>
  <rect width="${S}" height="${S}" fill="url(#bg)"/>
  <circle cx="${cx}" cy="${cy}" r="${R * 1.14}" fill="url(#halo)"/>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#ocean)"/>
  <g clip-path="url(#globe)">
    <g stroke="rgba(170,215,250,0.16)" stroke-width="2" fill="none">${grat}</g>
    <g transform="translate(${cx - mx * scale} ${cy - my * scale}) scale(${scale})">${land}</g>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#shade)"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#shine)"/>
  </g>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(160,215,255,0.55)" stroke-width="4"/>
</svg>`;
}
const out = [["icons/icon-512.png", 512, false], ["icons/icon-192.png", 192, false], ["icons/apple-touch-icon.png", 180, false], ["icons/icon-maskable-512.png", 512, true]];
for (const [f, size, m] of out) {
  fs.writeFileSync("/tmp/wmicon.svg", svg(size, m));
  execSync(`google-chrome --no-sandbox --headless --disable-gpu --hide-scrollbars --default-background-color=00000000 --screenshot=app/${f} --window-size=${size},${size} /tmp/wmicon.svg 2>/dev/null`);
}
