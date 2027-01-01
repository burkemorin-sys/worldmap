// High-craft illustrated wildlife sprite renderer (v43).
// Pre-renders each of the 62 native species once onto a 128x128 (2x) offscreen canvas
// with directional gradients, markings, eyes, rim light, and subtle warm-dark ink outline.

const SZ = 128;
const SPR_SCALE = 2; // 256x256 backing resolution for crisp Retina rendering at deep zoom
const CX = 64;
const BY = 108; // ground/baseline y
const U = 36;   // pixels per animal unit

const DAY_CACHE = new Map<string, HTMLCanvasElement>();
const NIGHT_CACHE = new Map<string, HTMLCanvasElement>();

function makeCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = SZ * SPR_SCALE;
  c.height = SZ * SPR_SCALE;
  return c;
}

function lgrad(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

function ell(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

function pill(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, r0: number, r1: number) {
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1e-4;
  const nx = -dy / len, ny = dx / len;
  const ang = Math.atan2(dy, dx);
  ctx.beginPath();
  ctx.moveTo(x0 + nx * r0, y0 + ny * r0);
  ctx.lineTo(x1 + nx * r1, y1 + ny * r1);
  ctx.arc(x1, y1, r1, ang + Math.PI / 2, ang - Math.PI / 2, true);
  ctx.lineTo(x0 - nx * r0, y0 - ny * r0);
  ctx.arc(x0, y0, r0, ang - Math.PI / 2, ang + Math.PI / 2, true);
  ctx.closePath();
}

function fillStroke(ctx: CanvasRenderingContext2D, fill: string | CanvasGradient, stroke = "rgba(24,16,10,0.48)", lw = 1.6) {
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
  }
}

function eye(ctx: CanvasRenderingContext2D, x: number, y: number, r = 2.6, ring?: string) {
  if (ring) {
    ell(ctx, x, y, r * 1.45, r * 1.45);
    ctx.fillStyle = ring;
    ctx.fill();
  }
  ell(ctx, x, y, r, r);
  ctx.fillStyle = "#16120e";
  ctx.fill();
  ell(ctx, x + r * 0.32, y - r * 0.32, r * 0.36, r * 0.36);
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.fill();
}

function leg(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, r0: number, r1: number, col: string, hoof?: string) {
  pill(ctx, x0, y0, x1, y1, r0, r1);
  fillStroke(ctx, col, "rgba(24,16,10,0.42)", 1.3);
  if (hoof) {
    ell(ctx, x1 + 0.6, y1, r1 * 1.15, r1 * 0.72);
    ctx.fillStyle = hoof;
    ctx.fill();
  }
}

function rim(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0, alpha = 0.32) {
  ctx.save();
  ell(ctx, x, y, rx, ry, rot);
  ctx.fillStyle = `rgba(255,250,234,${alpha})`;
  ctx.fill();
  ctx.restore();
}

function renderSpecies(ctx: CanvasRenderingContext2D, shape: string) {
  // Coordinate system: origin at (CX, BY), +x right (facing), -y up, 1 unit = U px.
  // We draw directly in pixel space relative to (CX, BY) for crispness.
  ctx.save();
  ctx.translate(CX, BY);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  switch (shape) {
    case "elephant":
    case "asianelephant": {
      const asian = shape === "asianelephant";
      const bodyG = lgrad(ctx, 0, -68, 0, -14, asian
        ? [[0, "#8d8278"], [0.55, "#6f665e"], [1, "#4e4741"]]
        : [[0, "#979590"], [0.55, "#75736e"], [1, "#52504c"]]);
      const dark = asian ? "#4c453e" : "#514f4b";
      // Far legs
      leg(ctx, -20, -24, -22, -3, 7.5, 6.2, dark, "#36332f");
      leg(ctx, 13, -24, 15, -3, 7.5, 6.2, dark, "#36332f");
      // Tail
      ctx.beginPath();
      ctx.moveTo(-32, -38);
      ctx.quadraticCurveTo(-42, -30, -39, -15);
      ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.stroke();
      ell(ctx, -39, -14, 3, 4.5, 0.2); ctx.fillStyle = "#2b2724"; ctx.fill();
      // Body
      ell(ctx, -5, -40, 31, 22, -0.05);
      fillStroke(ctx, bodyG);
      rim(ctx, -8, -56, 20, 4.5, -0.08, 0.28);
      // Near legs
      leg(ctx, -12, -26, -13, -2, 8.2, 6.8, asian ? "#6c635b" : "#74726d", "#3a3632");
      leg(ctx, 20, -26, 21, -2, 8.2, 6.8, asian ? "#6c635b" : "#74726d", "#3a3632");
      // Head
      if (asian) {
        ell(ctx, 27, -51, 14.5, 14, -0.1);
        fillStroke(ctx, bodyG);
        ell(ctx, 25, -62, 6.5, 5); fillStroke(ctx, bodyG, "rgba(24,16,10,0.3)", 1);
      } else {
        ell(ctx, 27, -49, 15, 13.5, -0.1);
        fillStroke(ctx, bodyG);
      }
      // Trunk
      ctx.beginPath();
      ctx.moveTo(39, -46);
      ctx.bezierCurveTo(49, -34, 48, -14, 40, -10);
      ctx.bezierCurveTo(35, -8, 33, -12, 36, -15);
      ctx.bezierCurveTo(40, -17, 40, -28, 33, -36);
      ctx.closePath();
      fillStroke(ctx, bodyG);
      // Tusk
      ctx.beginPath();
      ctx.moveTo(34, -39);
      ctx.quadraticCurveTo(48, -32, asian ? 48 : 54, asian ? -38 : -44);
      ctx.quadraticCurveTo(44, -37, 34, -43);
      ctx.closePath();
      fillStroke(ctx, "#f7f1dd", "rgba(60,48,30,0.45)", 1.2);
      // Ear (huge for African, smaller for Asian)
      if (asian) {
        ell(ctx, 16, -47, 9.5, 11, 0.2);
      } else {
        ctx.beginPath();
        ctx.moveTo(22, -62);
        ctx.bezierCurveTo(4, -64, 0, -45, 7, -32);
        ctx.bezierCurveTo(14, -28, 24, -36, 23, -52);
        ctx.closePath();
      }
      fillStroke(ctx, asian ? "#7c7268" : "#86847f");
      eye(ctx, 32, -52, 2.3);
      break;
    }

    case "giraffe": {
      const coat = lgrad(ctx, -10, -92, 10, -20, [[0, "#f2c66d"], [0.6, "#dfa343"], [1, "#bd7c24"]]);
      const dark = "#b37422";
      // Far legs
      leg(ctx, -17, -34, -19, -2, 3.8, 2.6, dark, "#322214");
      leg(ctx, 7, -34, 8, -2, 3.8, 2.6, dark, "#322214");
      // Tail
      ctx.beginPath(); ctx.moveTo(-24, -44); ctx.quadraticCurveTo(-32, -32, -28, -18);
      ctx.strokeStyle = "#b57a28"; ctx.lineWidth = 2.4; ctx.stroke();
      ell(ctx, -28, -16, 2.6, 4.5); ctx.fillStyle = "#3a2210"; ctx.fill();
      // Body (sloped back)
      ell(ctx, -6, -44, 21, 13, -0.22);
      fillStroke(ctx, coat);
      // Long neck
      pill(ctx, 8, -50, 22, -88, 8.5, 4.8);
      fillStroke(ctx, coat);
      // Mane along back of neck
      ctx.beginPath(); ctx.moveTo(2, -54); ctx.lineTo(17, -89);
      ctx.strokeStyle = "#5c3314"; ctx.lineWidth = 3.2; ctx.setLineDash([3, 2]); ctx.stroke(); ctx.setLineDash([]);
      // Near legs
      leg(ctx, -11, -34, -12, -2, 4.2, 2.8, "#d99c3c", "#322214");
      leg(ctx, 13, -34, 15, -2, 4.2, 2.8, "#d99c3c", "#322214");
      // Patches
      ctx.fillStyle = "#7a4016";
      for (const [px, py, rx, ry] of [
        [-15, -43, 4.5, 3.8], [-5, -48, 5, 4], [4, -43, 4.5, 4], [-9, -37, 4, 3.2],
        [10, -56, 3.5, 3.2], [13, -66, 3.2, 3], [16, -75, 2.8, 2.6], [19, -82, 2.3, 2.2]
      ]) { ell(ctx, px, py, rx, ry, 0.2); ctx.fill(); }
      // Head & ossicones
      pill(ctx, 21, -89, 34, -84, 5.2, 3.4);
      fillStroke(ctx, coat);
      pill(ctx, 20, -93, 18, -100, 1.5, 1.8); fillStroke(ctx, "#6b3812", "rgba(24,16,10,0.4)", 1);
      pill(ctx, 24, -93, 24, -100, 1.5, 1.8); fillStroke(ctx, "#6b3812", "rgba(24,16,10,0.4)", 1);
      ell(ctx, 16, -91, 4.5, 2.2, -0.5); fillStroke(ctx, "#d99c3c", "rgba(24,16,10,0.4)", 1);
      eye(ctx, 26, -89, 2.1);
      break;
    }

    case "lion": {
      const coat = lgrad(ctx, 0, -54, 0, -14, [[0, "#ebbc68"], [0.6, "#d49a42"], [1, "#a67024"]]);
      const maneG = lgrad(ctx, 10, -64, 30, -24, [[0, "#8f4a1c"], [0.55, "#612c0e"], [1, "#3b1806"]]);
      leg(ctx, -20, -22, -23, -2, 5, 3.6, "#a46d22");
      leg(ctx, 14, -22, 16, -2, 5, 3.6, "#a46d22");
      // Tail
      ctx.beginPath(); ctx.moveTo(-26, -34); ctx.bezierCurveTo(-40, -32, -42, -16, -36, -12);
      ctx.strokeStyle = "#c48a34"; ctx.lineWidth = 3.2; ctx.stroke();
      ell(ctx, -35, -11, 4.5, 3.2, 0.4); fillStroke(ctx, "#4b220c", "rgba(20,10,4,0.45)", 1);
      // Body
      ell(ctx, -5, -33, 24, 13.5, -0.04);
      fillStroke(ctx, coat);
      rim(ctx, -7, -43, 15, 3.2, 0, 0.3);
      leg(ctx, -13, -22, -14, -2, 5.4, 4, "#cf953d");
      leg(ctx, 19, -22, 22, -2, 5.4, 4, "#cf953d");
      // Shaggy mane
      ctx.beginPath();
      for (let a = 0; a < 14; a++) {
        const th = (a / 14) * Math.PI * 2;
        const r = a % 2 === 0 ? 18.5 : 15;
        const px = 21 + Math.cos(th) * r * 0.95;
        const py = -42 + Math.sin(th) * r * 1.08;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      fillStroke(ctx, maneG);
      // Face
      ell(ctx, 27, -43, 10.5, 9.5);
      fillStroke(ctx, coat);
      ell(ctx, 35, -40, 5, 4); fillStroke(ctx, "#f4d799", "rgba(30,20,10,0.3)", 1);
      ell(ctx, 38, -42, 2.4, 1.8); ctx.fillStyle = "#2b1a12"; ctx.fill();
      ell(ctx, 22, -52, 3.5, 3.5); fillStroke(ctx, "#c88d36", "rgba(24,16,10,0.4)", 1);
      eye(ctx, 30, -46, 2.2);
      break;
    }

    case "zebra": {
      const coat = lgrad(ctx, 0, -56, 0, -16, [[0, "#ffffff"], [0.7, "#ebe7de"], [1, "#cac5ba"]]);
      leg(ctx, -18, -24, -20, -2, 4.2, 2.8, "#c8c3b8", "#1e1e20");
      leg(ctx, 13, -24, 15, -2, 4.2, 2.8, "#c8c3b8", "#1e1e20");
      ctx.beginPath(); ctx.moveTo(-25, -36); ctx.quadraticCurveTo(-34, -26, -31, -14);
      ctx.strokeStyle = "#232326"; ctx.lineWidth = 3; ctx.stroke();
      // Body & neck
      ell(ctx, -4, -36, 23, 13.5, -0.05);
      fillStroke(ctx, coat);
      pill(ctx, 12, -40, 23, -58, 9, 6);
      fillStroke(ctx, coat);
      // Upright mane
      ctx.beginPath(); ctx.moveTo(6, -48); ctx.lineTo(19, -65); ctx.lineTo(23, -61); ctx.lineTo(12, -44); ctx.closePath();
      ctx.fillStyle = "#202024"; ctx.fill();
      // Stripes clipped to body+neck
      ctx.save();
      ctx.beginPath(); ctx.ellipse(-4, -36, 22.5, 13, -0.05, 0, Math.PI * 2); ctx.clip();
      ctx.strokeStyle = "#1c1c20"; ctx.lineWidth = 3.2;
      for (const sx of [-20, -13, -6, 1, 8, 15]) {
        ctx.beginPath(); ctx.moveTo(sx, -50); ctx.quadraticCurveTo(sx - 3, -36, sx + 1, -22); ctx.stroke();
      }
      ctx.restore();
      // Neck stripes
      ctx.strokeStyle = "#1c1c20"; ctx.lineWidth = 2.6;
      for (let k = 0; k < 4; k++) {
        const t = k / 3;
        ctx.beginPath(); ctx.moveTo(10 + t * 10, -45 - t * 13); ctx.lineTo(18 + t * 9, -41 - t * 13); ctx.stroke();
      }
      // Near legs
      leg(ctx, -12, -24, -13, -2, 4.5, 3, "#f2efe8", "#1e1e20");
      leg(ctx, 18, -24, 20, -2, 4.5, 3, "#f2efe8", "#1e1e20");
      // Head
      pill(ctx, 22, -59, 36, -51, 6.2, 4);
      fillStroke(ctx, coat);
      ell(ctx, 37, -50, 3.8, 3.5); ctx.fillStyle = "#26262a"; ctx.fill();
      ell(ctx, 21, -67, 2.8, 5, -0.2); fillStroke(ctx, "#f0ede6", "rgba(24,16,10,0.45)", 1.2);
      eye(ctx, 27, -58, 2.1);
      break;
    }

    case "flamingo": {
      const pink = lgrad(ctx, -10, -60, 20, -28, [[0, "#ff9eb5"], [0.5, "#f56b8e"], [1, "#d4446b"]]);
      // Standing leg & bent leg
      ctx.strokeStyle = "#e06c86"; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(-2, -32); ctx.lineTo(-2, -2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, -32); ctx.lineTo(11, -18); ctx.lineTo(-1, -15); ctx.stroke();
      // Body
      ell(ctx, -2, -40, 17, 11.5, -0.15);
      fillStroke(ctx, pink);
      ell(ctx, -5, -40, 12, 6.5, -0.1);
      ctx.fillStyle = "#ffadc2"; ctx.fill();
      // S-curved neck
      ctx.beginPath();
      ctx.moveTo(12, -42);
      ctx.bezierCurveTo(24, -44, 16, -68, 24, -76);
      ctx.strokeStyle = "#f26b8c"; ctx.lineWidth = 6.2; ctx.stroke();
      ctx.strokeStyle = "rgba(30,14,18,0.4)"; ctx.lineWidth = 1.2; ctx.stroke();
      // Head & hooked black-tipped beak
      ell(ctx, 26, -77, 6.2, 5.2);
      fillStroke(ctx, "#ff8da8");
      ctx.beginPath(); ctx.moveTo(31, -78); ctx.quadraticCurveTo(40, -77, 39, -68); ctx.lineTo(34, -71); ctx.closePath();
      fillStroke(ctx, "#f7e5d0", "rgba(24,16,10,0.4)", 1);
      ctx.beginPath(); ctx.moveTo(36, -73); ctx.quadraticCurveTo(40, -72, 39, -68); ctx.lineTo(35, -70); ctx.closePath();
      ctx.fillStyle = "#1c1c20"; ctx.fill();
      eye(ctx, 28, -78, 1.8);
      break;
    }

    case "gorilla": {
      const fur = lgrad(ctx, 0, -64, 0, -6, [[0, "#46484e"], [0.5, "#2b2d32"], [1, "#18191c"]]);
      // Back arm/leg
      pill(ctx, -16, -24, -20, -4, 7, 5.5); fillStroke(ctx, "#1b1c20");
      pill(ctx, 14, -36, 20, -4, 7.5, 5.5); fillStroke(ctx, "#1b1c20");
      // Broad hunched torso
      ell(ctx, -2, -32, 22, 20, -0.35);
      fillStroke(ctx, fur);
      // Silverback saddle!
      ell(ctx, -10, -39, 14, 9, -0.45);
      fillStroke(ctx, lgrad(ctx, -22, -46, 2, -32, [[0, "#c8ccd4"], [1, "#828894"]]), "rgba(20,20,24,0.25)", 1);
      // Near arm (knuckle-walking)
      pill(ctx, 8, -36, 15, -4, 8, 5.8); fillStroke(ctx, fur);
      // Head with sagittal crest
      ell(ctx, 18, -50, 11.5, 12.5, -0.15);
      fillStroke(ctx, fur);
      ell(ctx, 24, -47, 6.5, 7); ctx.fillStyle = "#3a383c"; ctx.fill();
      eye(ctx, 25, -50, 2);
      break;
    }

    case "hippo": {
      const skin = lgrad(ctx, 0, -56, 0, -10, [[0, "#9b8c96"], [0.55, "#746470"], [1, "#4e414b"]]);
      leg(ctx, -20, -18, -21, -2, 6.5, 5.5, "#4c4048");
      leg(ctx, 11, -18, 12, -2, 6.5, 5.5, "#4c4048");
      // Barrel body
      ell(ctx, -6, -30, 29, 18, -0.03);
      fillStroke(ctx, skin);
      rim(ctx, -8, -44, 18, 3.8, 0, 0.28);
      leg(ctx, -12, -18, -13, -2, 7.2, 6, "#6d5d68");
      leg(ctx, 17, -18, 18, -2, 7.2, 6, "#6d5d68");
      // Huge head & broad snout
      ell(ctx, 24, -34, 14, 12.5);
      fillStroke(ctx, skin);
      ell(ctx, 35, -30, 10, 9.5);
      fillStroke(ctx, lgrad(ctx, 28, -38, 42, -22, [[0, "#9e8894"], [1, "#7d6472"]]));
      // Pink under-lip & nostrils
      ell(ctx, 36, -24, 7, 3); ctx.fillStyle = "#c98b96"; ctx.fill();
      ell(ctx, 40, -34, 1.8, 1.4); ctx.fillStyle = "#2b2026"; ctx.fill();
      ell(ctx, 21, -46, 3.2, 3.8, -0.2); fillStroke(ctx, skin, "rgba(24,16,10,0.4)", 1.2);
      eye(ctx, 28, -38, 2.2);
      break;
    }

    case "rhino": {
      const armor = lgrad(ctx, 0, -56, 0, -10, [[0, "#8d8a86"], [0.55, "#686663"], [1, "#454442"]]);
      leg(ctx, -20, -20, -22, -2, 6.2, 5, "#464442");
      leg(ctx, 12, -20, 14, -2, 6.2, 5, "#464442");
      ell(ctx, -6, -33, 27, 17, -0.05);
      fillStroke(ctx, armor);
      // Armor fold lines
      ctx.strokeStyle = "rgba(32,30,28,0.42)"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(4, -33, 15, -1.1, 1.1); ctx.stroke();
      ctx.beginPath(); ctx.arc(-14, -33, 14, -1.0, 1.0); ctx.stroke();
      leg(ctx, -12, -20, -13, -2, 6.8, 5.5, "#656360");
      leg(ctx, 18, -20, 19, -2, 6.8, 5.5, "#656360");
      // Head
      pill(ctx, 18, -38, 36, -31, 11.5, 7.5);
      fillStroke(ctx, armor);
      // Two horns!
      ctx.beginPath(); ctx.moveTo(35, -37); ctx.quadraticCurveTo(44, -52, 41, -59); ctx.quadraticCurveTo(36, -49, 29, -39); ctx.closePath();
      fillStroke(ctx, "#d8d0be", "rgba(32,26,18,0.5)", 1.3);
      ctx.beginPath(); ctx.moveTo(29, -40); ctx.lineTo(31, -49); ctx.lineTo(25, -42); ctx.closePath();
      fillStroke(ctx, "#c6beac", "rgba(32,26,18,0.45)", 1.1);
      ell(ctx, 18, -49, 3, 4.5, -0.2); fillStroke(ctx, armor, "rgba(24,16,10,0.4)", 1.1);
      eye(ctx, 27, -37, 2.1);
      break;
    }

    case "cheetah": {
      const coat = lgrad(ctx, 0, -52, 0, -12, [[0, "#f5cc74"], [0.6, "#dfa646"], [1, "#bd8428"]]);
      leg(ctx, -18, -22, -24, -2, 3.8, 2.4, "#b57d24");
      leg(ctx, 12, -22, 18, -2, 3.8, 2.4, "#b57d24");
      // Long curved tail
      ctx.beginPath(); ctx.moveTo(-24, -34); ctx.bezierCurveTo(-40, -34, -44, -18, -38, -10);
      ctx.strokeStyle = "#d99e3e"; ctx.lineWidth = 3.5; ctx.stroke();
      // Sleek tucked-waist body
      ell(ctx, -3, -34, 23, 10.5, -0.08);
      fillStroke(ctx, coat);
      leg(ctx, -12, -23, -15, -2, 4.2, 2.6, "#d99e3e");
      leg(ctx, 17, -23, 22, -2, 4.2, 2.6, "#d99e3e");
      // Small spots
      ctx.fillStyle = "#26180c";
      for (const [sx, sy] of [[-18,-35],[-12,-38],[-6,-34],[0,-37],[6,-33],[12,-36],[-14,-30],[-4,-29],[4,-28],[-20,-29]]) {
        ell(ctx, sx, sy, 1.9, 1.7); ctx.fill();
      }
      // Small sleek head + tear stripe
      pill(ctx, 15, -38, 26, -48, 6.5, 5.5); fillStroke(ctx, coat);
      ell(ctx, 29, -49, 8.5, 7); fillStroke(ctx, coat);
      ctx.beginPath(); ctx.moveTo(31, -49); ctx.lineTo(35, -43); ctx.strokeStyle = "#1e1208"; ctx.lineWidth = 1.6; ctx.stroke();
      ell(ctx, 24, -56, 2.6, 2.8); fillStroke(ctx, coat, "rgba(24,16,10,0.4)", 1);
      eye(ctx, 31, -50, 2);
      break;
    }

    case "meerkat": {
      const coat = lgrad(ctx, -8, -72, 10, -4, [[0, "#e2c396"], [0.6, "#c29c6a"], [1, "#947044"]]);
      // Tail prop
      pill(ctx, -6, -16, -24, -3, 3.8, 2); fillStroke(ctx, "#a37e50");
      // Upright body
      ell(ctx, 0, -28, 11.5, 22, 0.08);
      fillStroke(ctx, coat);
      // Cream belly
      ell(ctx, 4, -27, 6.5, 16, 0.08); ctx.fillStyle = "#f2dec0"; ctx.fill();
      // Back stripes
      ctx.strokeStyle = "#6e4d28"; ctx.lineWidth = 2.2;
      for (const sy of [-38, -32, -26, -20]) {
        ctx.beginPath(); ctx.moveTo(-10, sy); ctx.lineTo(-2, sy + 1); ctx.stroke();
      }
      // Feet & tucked paws
      ell(ctx, 2, -4, 7, 3.2); fillStroke(ctx, "#9c7648");
      pill(ctx, 6, -34, 14, -28, 3.2, 2.4); fillStroke(ctx, "#b89060");
      // Head & dark eye mask
      ell(ctx, 4, -54, 9.5, 8.2);
      fillStroke(ctx, "#ebd2aa");
      ell(ctx, 13, -52, 4.5, 3.2); ctx.fillStyle = "#362618"; ctx.fill();
      ell(ctx, -2, -56, 3, 2.8); ctx.fillStyle = "#362618"; ctx.fill();
      eye(ctx, 8, -55, 2.2, "#322216");
      break;
    }

    case "ostrich": {
      const plum = lgrad(ctx, -18, -58, 12, -24, [[0, "#3a3a40"], [0.7, "#1e1e24"], [1, "#121216"]]);
      // Tall pink-tan legs
      leg(ctx, -6, -30, -10, -2, 3.5, 2.2, "#d8a694", "#3a2c24");
      leg(ctx, 4, -30, 8, -2, 3.8, 2.4, "#e6b6a4", "#3a2c24");
      // Fluffy black body + white tail plumes
      ell(ctx, -4, -44, 20, 14.5, -0.1);
      fillStroke(ctx, plum);
      ell(ctx, -20, -45, 9, 8.5, -0.2); fillStroke(ctx, "#f4f2ec", "rgba(24,16,10,0.35)", 1.2);
      // Long neck
      pill(ctx, 12, -46, 20, -82, 4.2, 3.2);
      fillStroke(ctx, "#e8baaa");
      // Head & beak
      ell(ctx, 22, -84, 6.2, 4.8); fillStroke(ctx, "#e8baaa");
      ctx.beginPath(); ctx.moveTo(27, -85); ctx.lineTo(36, -83); ctx.lineTo(27, -81); ctx.closePath();
      fillStroke(ctx, "#d98d5c", "rgba(24,16,10,0.4)", 1);
      eye(ctx, 24, -85, 2);
      break;
    }

    case "lemur": {
      const gray = lgrad(ctx, 0, -54, 0, -10, [[0, "#b8bcc4"], [0.6, "#8c9098"], [1, "#62666e"]]);
      // Dramatic arched ringed tail!
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-12, -16);
      ctx.bezierCurveTo(-34, -22, -38, -62, -18, -74);
      ctx.strokeStyle = "#f4f4f2"; ctx.lineWidth = 7.5; ctx.stroke();
      ctx.strokeStyle = "#1c1c20"; ctx.lineWidth = 7.5; ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(20,16,12,0.4)"; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
      // Seated body
      ell(ctx, 0, -24, 14, 18, 0.15);
      fillStroke(ctx, gray);
      ell(ctx, 5, -24, 8, 13, 0.15); ctx.fillStyle = "#f0f0ec"; ctx.fill();
      pill(ctx, 6, -12, 16, -5, 5, 3.5); fillStroke(ctx, gray);
      // Head with white face & black eye patches
      ell(ctx, 10, -45, 9.5, 8.5);
      fillStroke(ctx, "#f4f4f0");
      ell(ctx, 7, -52, 4, 4.5, -0.3); fillStroke(ctx, "#f0f0ec", "rgba(24,16,10,0.4)", 1);
      ell(ctx, 19, -43, 4.2, 3); ctx.fillStyle = "#1e1e22"; ctx.fill();
      eye(ctx, 13, -46, 2.2, "#1c1c20");
      break;
    }

    case "camel":
    case "bactriancamel": {
      const two = shape === "bactriancamel";
      const coat = lgrad(ctx, 0, -68, 0, -14, two
        ? [[0, "#b87e44"], [0.55, "#8f5b2a"], [1, "#623b18"]]
        : [[0, "#e6c080"], [0.55, "#c99b56"], [1, "#9a7034"]]);
      const dark = two ? "#6b421c" : "#9c7336";
      leg(ctx, -18, -24, -20, -2, 4.2, 3, dark, "#46321e");
      leg(ctx, 12, -24, 14, -2, 4.2, 3, dark, "#46321e");
      // Body + Hump(s)
      ell(ctx, -4, -36, 24, 14, -0.04);
      fillStroke(ctx, coat);
      if (two) {
        ell(ctx, -13, -51, 9.5, 11.5); fillStroke(ctx, coat);
        ell(ctx, 5, -52, 9.5, 12); fillStroke(ctx, coat);
      } else {
        ell(ctx, -4, -52, 14, 13); fillStroke(ctx, coat);
      }
      // U-curved neck
      ctx.beginPath();
      ctx.moveTo(14, -36);
      ctx.bezierCurveTo(24, -32, 26, -54, 30, -62);
      ctx.strokeStyle = two ? "#8f5b2a" : "#c99b56"; ctx.lineWidth = 10; ctx.stroke();
      ctx.strokeStyle = "rgba(24,16,10,0.4)"; ctx.lineWidth = 1.4; ctx.stroke();
      leg(ctx, -11, -24, -12, -2, 4.5, 3.2, two ? "#8c5928" : "#c89a54", "#46321e");
      leg(ctx, 17, -24, 19, -2, 4.5, 3.2, two ? "#8c5928" : "#c89a54", "#46321e");
      // Head
      pill(ctx, 27, -64, 40, -60, 6.2, 4.2);
      fillStroke(ctx, coat);
      eye(ctx, 32, -65, 2.1);
      break;
    }

    case "panda": {
      const white = lgrad(ctx, 0, -62, 0, -10, [[0, "#ffffff"], [0.7, "#f0eee8"], [1, "#d4d0c8"]]);
      // Sitting chunky body
      ell(ctx, -2, -24, 21, 19);
      fillStroke(ctx, white);
      // Black shoulder band & legs
      ell(ctx, -12, -10, 9.5, 7.5, -0.2); fillStroke(ctx, "#1c1c20");
      ell(ctx, 12, -10, 9.5, 7.5, 0.2); fillStroke(ctx, "#1c1c20");
      ell(ctx, 2, -32, 20, 8, -0.15); fillStroke(ctx, "#1c1c20");
      // Bamboo stalk!
      ctx.beginPath(); ctx.moveTo(22, -4); ctx.lineTo(28, -50);
      ctx.strokeStyle = "#4d9a3e"; ctx.lineWidth = 3.2; ctx.stroke();
      ell(ctx, 31, -44, 5, 2.2, -0.5); ctx.fillStyle = "#5eb34c"; ctx.fill();
      // Holding paw
      pill(ctx, 10, -28, 24, -25, 5.5, 4.5); fillStroke(ctx, "#1c1c20");
      // Big round white head
      ell(ctx, 6, -48, 14.5, 13.5);
      fillStroke(ctx, white);
      // Black ears
      ell(ctx, -5, -59, 5, 5); fillStroke(ctx, "#1c1c20");
      ell(ctx, 17, -59, 5, 5); fillStroke(ctx, "#1c1c20");
      // Black eye patches + eyes + nose
      ell(ctx, 3, -49, 4.5, 3.6, -0.3); ctx.fillStyle = "#1c1c20"; ctx.fill();
      ell(ctx, 14, -49, 4.2, 3.5, 0.3); ctx.fillStyle = "#1c1c20"; ctx.fill();
      eye(ctx, 4, -49, 1.8);
      eye(ctx, 14, -49, 1.8);
      ell(ctx, 10, -43, 3.2, 2.2); ctx.fillStyle = "#1c1c20"; ctx.fill();
      break;
    }

    case "redpanda": {
      const rust = lgrad(ctx, 0, -54, 0, -14, [[0, "#e26828"], [0.6, "#be4714"], [1, "#8c2c0a"]]);
      // Fluffy ringed tail!
      ctx.save();
      ctx.beginPath(); ctx.moveTo(-14, -18); ctx.bezierCurveTo(-38, -14, -44, -30, -34, -40);
      ctx.strokeStyle = "#cf521a"; ctx.lineWidth = 10; ctx.stroke();
      ctx.strokeStyle = "#5c1f08"; ctx.lineWidth = 10; ctx.setLineDash([5, 6]); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(24,14,8,0.4)"; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
      // Body + dark legs
      ell(ctx, -2, -24, 18, 12.5, -0.05);
      fillStroke(ctx, rust);
      leg(ctx, -12, -16, -13, -3, 4.8, 3.6, "#2c1610");
      leg(ctx, 10, -16, 12, -3, 4.8, 3.6, "#2c1610");
      // Head with white mask
      ell(ctx, 16, -38, 11.5, 10);
      fillStroke(ctx, rust);
      ell(ctx, 21, -36, 7, 5.5); ctx.fillStyle = "#faf4ea"; ctx.fill();
      ell(ctx, 10, -47, 4.2, 4.5, -0.3); fillStroke(ctx, "#faf4ea", "rgba(24,16,10,0.4)", 1.2);
      ell(ctx, 22, -46, 3.8, 4.2, 0.3); fillStroke(ctx, "#faf4ea", "rgba(24,16,10,0.4)", 1.2);
      ell(ctx, 26, -35, 2.4, 1.8); ctx.fillStyle = "#1c120e"; ctx.fill();
      eye(ctx, 20, -39, 2.1);
      break;
    }

    case "yak": {
      const coat = lgrad(ctx, 0, -60, 0, -10, [[0, "#4a3d38"], [0.5, "#2b221e"], [1, "#16110e"]]);
      leg(ctx, -18, -18, -20, -2, 5, 3.5, "#1a1412");
      leg(ctx, 14, -18, 16, -2, 5, 3.5, "#1a1412");
      // Massive humped body + shaggy hanging skirt
      ell(ctx, -4, -36, 26, 17, -0.1);
      fillStroke(ctx, coat);
      // Shaggy skirt fringe
      ctx.beginPath();
      ctx.moveTo(-28, -28);
      for (let x = -28; x <= 20; x += 6) ctx.lineTo(x + 3, -12 - (x % 12 === 0 ? 4 : 0));
      ctx.lineTo(22, -28); ctx.closePath();
      fillStroke(ctx, "#231b18", "rgba(10,8,6,0.45)", 1.2);
      // Head + sweeping white curved horns
      ell(ctx, 24, -38, 12, 11.5);
      fillStroke(ctx, coat);
      ctx.beginPath(); ctx.moveTo(26, -46); ctx.bezierCurveTo(38, -50, 44, -64, 34, -68);
      ctx.strokeStyle = "#ede6d6"; ctx.lineWidth = 4.2; ctx.stroke();
      ctx.strokeStyle = "rgba(24,18,12,0.5)"; ctx.lineWidth = 1.2; ctx.stroke();
      eye(ctx, 29, -39, 2);
      break;
    }

    case "snowleopard": {
      const coat = lgrad(ctx, 0, -52, 0, -12, [[0, "#eae8e2"], [0.6, "#c6c4bc"], [1, "#96948c"]]);
      leg(ctx, -18, -20, -22, -2, 4.5, 3.2, "#9a9890");
      leg(ctx, 13, -20, 17, -2, 4.5, 3.2, "#9a9890");
      // Extra-long fluffy tail
      ctx.beginPath(); ctx.moveTo(-24, -30); ctx.bezierCurveTo(-46, -24, -50, -8, -36, -6);
      ctx.strokeStyle = "#d2d0c8"; ctx.lineWidth = 7.5; ctx.stroke();
      ctx.strokeStyle = "rgba(28,28,30,0.4)"; ctx.lineWidth = 1.3; ctx.stroke();
      // Body
      ell(ctx, -3, -30, 23, 12, -0.05);
      fillStroke(ctx, coat);
      leg(ctx, -11, -20, -13, -2, 4.8, 3.6, "#d2d0c8");
      leg(ctx, 18, -20, 21, -2, 4.8, 3.6, "#d2d0c8");
      // Charcoal rosettes
      ctx.strokeStyle = "#424246"; ctx.lineWidth = 1.8;
      for (const [rx, ry] of [[-16,-31],[-8,-35],[0,-30],[8,-34],[-10,-26],[2,-25],[12,-28]]) {
        ell(ctx, rx, ry, 3.2, 2.6); ctx.stroke();
      }
      // Head
      ell(ctx, 25, -39, 10, 8.8);
      fillStroke(ctx, coat);
      ell(ctx, 20, -47, 3, 3); fillStroke(ctx, coat, "rgba(24,16,10,0.4)", 1);
      eye(ctx, 29, -40, 2.1);
      break;
    }

    case "tiger": {
      const coat = lgrad(ctx, 0, -52, 0, -12, [[0, "#f59234"], [0.6, "#da6d18"], [1, "#a84c0c"]]);
      leg(ctx, -18, -21, -22, -2, 5, 3.6, "#a64c0e");
      leg(ctx, 14, -21, 17, -2, 5, 3.6, "#a64c0e");
      // Striped tail
      ctx.beginPath(); ctx.moveTo(-26, -32); ctx.bezierCurveTo(-42, -30, -44, -14, -36, -10);
      ctx.strokeStyle = "#de721c"; ctx.lineWidth = 4.2; ctx.stroke();
      // Body + white belly
      ell(ctx, -3, -32, 25, 13.5, -0.04);
      fillStroke(ctx, coat);
      ell(ctx, -2, -23, 18, 5); ctx.fillStyle = "#faf3e6"; ctx.fill();
      // Bold black stripes clipped to body
      ctx.save();
      ctx.beginPath(); ctx.ellipse(-3, -32, 24.5, 13, -0.04, 0, Math.PI * 2); ctx.clip();
      ctx.strokeStyle = "#1c140e"; ctx.lineWidth = 3;
      for (const sx of [-19, -12, -5, 2, 9, 16]) {
        ctx.beginPath(); ctx.moveTo(sx, -46); ctx.quadraticCurveTo(sx - 2, -33, sx + 2, -22); ctx.stroke();
      }
      ctx.restore();
      leg(ctx, -11, -21, -13, -2, 5.4, 4, "#e0761e");
      leg(ctx, 19, -21, 22, -2, 5.4, 4, "#e0761e");
      // Head with white cheek ruff
      ell(ctx, 26, -40, 11, 10);
      fillStroke(ctx, coat);
      ell(ctx, 29, -36, 7.5, 5.5); ctx.fillStyle = "#faf3e6"; ctx.fill();
      ell(ctx, 20, -49, 3.2, 3.2); fillStroke(ctx, "#e0761e", "rgba(24,16,10,0.45)", 1);
      eye(ctx, 30, -42, 2.2);
      break;
    }

    case "orangutan": {
      const rust = lgrad(ctx, 0, -64, 0, -8, [[0, "#d96422"], [0.6, "#ad4412"], [1, "#782a08"]]);
      // Seated shaggy body + long sweeping arms
      pill(ctx, -14, -18, -22, -4, 6, 4.8); fillStroke(ctx, "#782a08");
      ell(ctx, -2, -26, 17, 19, 0.1);
      fillStroke(ctx, rust);
      // Very long arm reaching down
      pill(ctx, 8, -36, 22, -4, 6.2, 4.8); fillStroke(ctx, rust);
      pill(ctx, -10, -34, -18, -5, 5.8, 4.5); fillStroke(ctx, rust);
      // Broad cheek-flanged head
      ell(ctx, 8, -50, 12.5, 11.5);
      fillStroke(ctx, rust);
      ell(ctx, 11, -49, 8.5, 7.5); ctx.fillStyle = "#4c2a1a"; ctx.fill();
      eye(ctx, 14, -51, 2);
      break;
    }

    case "komodo": {
      const scale = lgrad(ctx, 0, -32, 0, -4, [[0, "#7d8262"], [0.6, "#585d44"], [1, "#3a3e2c"]]);
      // Long thick muscular tail
      ctx.beginPath(); ctx.moveTo(-14, -16); ctx.quadraticCurveTo(-34, -14, -48, -6); ctx.quadraticCurveTo(-34, -4, -14, -8); ctx.closePath();
      fillStroke(ctx, scale);
      // Sprawled legs
      leg(ctx, -12, -12, -16, -2, 4.2, 3.2, "#464a36");
      leg(ctx, 14, -12, 18, -2, 4.2, 3.2, "#464a36");
      // Low heavy body
      ell(ctx, 0, -15, 22, 9.5, -0.05);
      fillStroke(ctx, scale);
      // Neck & armored head
      pill(ctx, 16, -17, 34, -22, 7.2, 5);
      fillStroke(ctx, scale);
      // Forked pink tongue!
      ctx.strokeStyle = "#e05868"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(39, -21); ctx.lineTo(46, -20); ctx.lineTo(49, -22);
      ctx.moveTo(46, -20); ctx.lineTo(49, -18); ctx.stroke();
      eye(ctx, 31, -24, 1.9);
      break;
    }

    case "macaque": {
      const fur = lgrad(ctx, 0, -56, 0, -8, [[0, "#e6dfd4"], [0.6, "#c2b6a4"], [1, "#948876"]]);
      // Fluffy seated snow monkey
      ell(ctx, -2, -22, 16, 17, 0.12);
      fillStroke(ctx, fur);
      pill(ctx, 6, -10, 17, -4, 5, 3.5); fillStroke(ctx, fur);
      pill(ctx, 8, -28, 16, -14, 4.5, 3.4); fillStroke(ctx, fur);
      // Head + iconic bright coral-red face!
      ell(ctx, 6, -44, 11.5, 11);
      fillStroke(ctx, fur);
      ell(ctx, 11, -43, 7, 6.2); fillStroke(ctx, "#e85d54", "rgba(90,24,20,0.35)", 1);
      eye(ctx, 13, -45, 2);
      break;
    }

    case "bear":
    case "grizzly":
    case "polarbear": {
      const polar = shape === "polarbear";
      const griz = shape === "grizzly";
      const coat = lgrad(ctx, 0, -58, 0, -8, polar
        ? [[0, "#ffffff"], [0.65, "#ebf2f7"], [1, "#c4d4e0"]]
        : griz
          ? [[0, "#b08256"], [0.55, "#7e5230"], [1, "#4e3018"]]
          : [[0, "#8f623c"], [0.55, "#664022"], [1, "#402612"]]);
      const dark = polar ? "#b8cad8" : griz ? "#56351c" : "#462a14";
      leg(ctx, -20, -20, -22, -2, 6.8, 5.2, dark);
      leg(ctx, 12, -20, 14, -2, 6.8, 5.2, dark);
      // Body
      ell(ctx, -4, -32, 26, 17, -0.05);
      fillStroke(ctx, coat, polar ? "rgba(42,64,88,0.48)" : "rgba(24,16,10,0.5)", 1.7);
      if (griz) {
        // Grizzly shoulder hump with silver-tipped sheen
        ell(ctx, 10, -45, 11, 8, -0.2);
        fillStroke(ctx, lgrad(ctx, 4, -52, 16, -38, [[0, "#d4c2ad"], [1, "#7e5230"]]), "rgba(24,16,10,0.35)", 1.1);
      }
      rim(ctx, -6, -45, 16, 3.5, 0, polar ? 0.45 : 0.25);
      leg(ctx, -12, -20, -13, -2, 7.2, 5.6, polar ? "#eef4f8" : griz ? "#7a502e" : "#623e20");
      leg(ctx, 18, -20, 20, -2, 7.2, 5.6, polar ? "#eef4f8" : griz ? "#7a502e" : "#623e20");
      // Head
      if (polar) {
        pill(ctx, 18, -42, 36, -37, 10, 6.5);
        fillStroke(ctx, coat, "rgba(42,64,88,0.48)", 1.6);
      } else {
        ell(ctx, 24, -40, 11.5, 10.5);
        fillStroke(ctx, coat);
        ell(ctx, 34, -38, 6, 4.8); fillStroke(ctx, griz ? "#b88e64" : "#9c7048", "rgba(24,16,10,0.35)", 1);
      }
      ell(ctx, 39, -39, 2.6, 2); ctx.fillStyle = "#181616"; ctx.fill();
      ell(ctx, 19, -50, 3.5, 3.5); fillStroke(ctx, coat, "rgba(24,16,10,0.4)", 1.2);
      eye(ctx, 29, -43, 2.1);
      break;
    }

    case "reindeer":
    case "reddeer": {
      const red = shape === "reddeer";
      const coat = lgrad(ctx, 0, -60, 0, -14, red
        ? [[0, "#c8733c"], [0.6, "#9e5122"], [1, "#703614"]]
        : [[0, "#b8a898"], [0.6, "#8c7c6e"], [1, "#62554a"]]);
      const dark = red ? "#723816" : "#64564a";
      leg(ctx, -17, -22, -20, -2, 3.6, 2.4, dark, "#241e1a");
      leg(ctx, 12, -22, 14, -2, 3.6, 2.4, dark, "#241e1a");
      ell(ctx, -4, -33, 21, 12, -0.05);
      fillStroke(ctx, coat);
      // Neck (white ruff for reindeer)
      pill(ctx, 11, -36, 21, -55, 8, 5.2);
      fillStroke(ctx, red ? coat : "#e8e2d6");
      leg(ctx, -11, -22, -12, -2, 4, 2.6, red ? "#9c5022" : "#8c7c6e", "#241e1a");
      leg(ctx, 16, -22, 18, -2, 4, 2.6, red ? "#9c5022" : "#8c7c6e", "#241e1a");
      // Head
      pill(ctx, 20, -56, 33, -51, 5.5, 3.5);
      fillStroke(ctx, coat);
      // Branching antlers!
      ctx.strokeStyle = "#dfd2b8"; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(20, -60); ctx.quadraticCurveTo(10, -76, 18, -88);
      ctx.moveTo(15, -72); ctx.lineTo(25, -78);
      ctx.moveTo(14, -79); ctx.lineTo(6, -84);
      ctx.moveTo(23, -60); ctx.quadraticCurveTo(28, -74, 34, -84);
      ctx.moveTo(28, -72); ctx.lineTo(36, -72);
      ctx.stroke();
      eye(ctx, 25, -56, 2);
      break;
    }

    case "lynx": {
      const coat = lgrad(ctx, 0, -52, 0, -12, [[0, "#e6b87c"], [0.6, "#c28e50"], [1, "#946632"]]);
      leg(ctx, -16, -20, -19, -2, 4.4, 3.2, "#926430");
      leg(ctx, 12, -20, 14, -2, 4.4, 3.2, "#926430");
      // Short bobtail with black tip
      pill(ctx, -20, -30, -28, -24, 3.5, 3); fillStroke(ctx, "#221a14");
      ell(ctx, -3, -30, 19, 11.5, -0.06);
      fillStroke(ctx, coat);
      leg(ctx, -10, -20, -11, -2, 4.8, 3.5, "#c49052");
      leg(ctx, 16, -20, 18, -2, 4.8, 3.5, "#c49052");
      // Spots
      ctx.fillStyle = "#4c3218";
      for (const [sx, sy] of [[-12,-32],[-4,-34],[4,-30],[10,-33],[-8,-25],[2,-24]]) { ell(ctx, sx, sy, 1.8, 1.5); ctx.fill(); }
      // Head with bearded cheek ruff & black ear tufts
      ell(ctx, 21, -41, 10, 9); fillStroke(ctx, coat);
      ell(ctx, 22, -35, 8.5, 4.5); fillStroke(ctx, "#f4e6d0", "rgba(24,16,10,0.35)", 1);
      // Tufted pointed ears
      ctx.beginPath(); ctx.moveTo(15, -48); ctx.lineTo(14, -59); ctx.lineTo(20, -50); ctx.closePath(); fillStroke(ctx, "#261c14");
      ctx.beginPath(); ctx.moveTo(23, -48); ctx.lineTo(26, -58); ctx.lineTo(28, -48); ctx.closePath(); fillStroke(ctx, "#261c14");
      eye(ctx, 25, -42, 2.1);
      break;
    }

    case "puffin": {
      // Orange webbed feet
      ell(ctx, -4, -3, 6.5, 2.6); fillStroke(ctx, "#f26a26", "rgba(60,20,6,0.4)", 1);
      ell(ctx, 6, -3, 6.5, 2.6); fillStroke(ctx, "#f26a26", "rgba(60,20,6,0.4)", 1);
      // Stout tuxedo body
      ell(ctx, -2, -24, 15, 19, 0.12);
      fillStroke(ctx, "#1e2028");
      ell(ctx, 4, -22, 10, 15.5, 0.12); ctx.fillStyle = "#ffffff"; ctx.fill();
      // Wing
      ell(ctx, -7, -25, 8, 13, 0.25); fillStroke(ctx, "#2b2e38", "rgba(10,10,14,0.4)", 1.1);
      // Head + pale cheek + bright striped triangular beak!
      ell(ctx, 5, -46, 11, 10.5); fillStroke(ctx, "#1e2028");
      ell(ctx, 9, -45, 7, 6.5); ctx.fillStyle = "#eceae6"; ctx.fill();
      ctx.beginPath(); ctx.moveTo(15, -51); ctx.lineTo(31, -45); ctx.lineTo(15, -39); ctx.closePath();
      fillStroke(ctx, lgrad(ctx, 15, -45, 31, -45, [[0, "#f5d43d"], [0.45, "#f26b26"], [1, "#d93224"]]));
      eye(ctx, 11, -47, 2.1);
      break;
    }

    case "wolf": {
      const coat = lgrad(ctx, 0, -54, 0, -12, [[0, "#c8ccd0"], [0.55, "#8d9298"], [1, "#5c6068"]]);
      leg(ctx, -18, -20, -21, -2, 4, 2.6, "#5e626a");
      leg(ctx, 12, -20, 15, -2, 4, 2.6, "#5e626a");
      // Bushy tail
      pill(ctx, -22, -30, -38, -16, 4.5, 5.2); fillStroke(ctx, "#72767e");
      ell(ctx, -3, -31, 22, 11.5, -0.06);
      fillStroke(ctx, coat);
      ell(ctx, -2, -23, 15, 4.5); ctx.fillStyle = "#e8eae6"; ctx.fill();
      leg(ctx, -11, -20, -12, -2, 4.2, 2.8, "#94989e");
      leg(ctx, 17, -20, 19, -2, 4.2, 2.8, "#94989e");
      // Pointed head & muzzle
      pill(ctx, 15, -36, 24, -48, 8, 6.5); fillStroke(ctx, coat);
      pill(ctx, 22, -48, 37, -45, 6, 3.2); fillStroke(ctx, "#cfd2d6");
      ctx.beginPath(); ctx.moveTo(19, -52); ctx.lineTo(20, -62); ctx.lineTo(25, -53); ctx.closePath(); fillStroke(ctx, "#7a7e86");
      ell(ctx, 38, -45, 2.2, 1.8); ctx.fillStyle = "#18181c"; ctx.fill();
      eye(ctx, 27, -49, 2);
      break;
    }

    case "bison": {
      const hump = lgrad(ctx, 0, -62, 0, -14, [[0, "#684226"], [0.5, "#462916"], [1, "#2a160a"]]);
      const rear = lgrad(ctx, -24, -44, 0, -18, [[0, "#8f623c"], [1, "#5c3b20"]]);
      leg(ctx, -18, -20, -20, -2, 4.2, 2.8, "#3e2616", "#1a1410");
      leg(ctx, 12, -20, 14, -2, 5.2, 3.4, "#3e2616", "#1a1410");
      // Sleeker hindquarters
      ell(ctx, -12, -31, 18, 12.5);
      fillStroke(ctx, rear);
      // Massive shaggy front hump!
      ell(ctx, 9, -39, 19, 19.5, -0.15);
      fillStroke(ctx, hump);
      leg(ctx, -12, -20, -13, -2, 4.5, 3, "#6b4628", "#1a1410");
      leg(ctx, 17, -20, 18, -2, 5.5, 3.5, "#4a2c18", "#1a1410");
      // Low bearded head + short curved black horns
      ell(ctx, 28, -33, 10.5, 11.5);
      fillStroke(ctx, "#321c0e");
      ctx.beginPath(); ctx.moveTo(28, -42); ctx.quadraticCurveTo(36, -46, 33, -53);
      ctx.strokeStyle = "#d8ccb8"; ctx.lineWidth = 3.2; ctx.stroke();
      eye(ctx, 32, -35, 2);
      break;
    }

    case "eagle":
    case "condor": {
      const condor = shape === "condor";
      const wingG = lgrad(ctx, -36, -64, 36, -24, condor
        ? [[0, "#2c2e34"], [0.6, "#1a1c20"], [1, "#101216"]]
        : [[0, "#68482e"], [0.6, "#462e1c"], [1, "#2a1a0e"]]);
      // Spread soaring wings (drawn centered higher)
      ctx.beginPath();
      ctx.moveTo(0, -40);
      ctx.bezierCurveTo(-18, -68, -42, -70, -48, -50);
      ctx.bezierCurveTo(-36, -42, -20, -34, 0, -30);
      ctx.bezierCurveTo(18, -34, 36, -42, 46, -54);
      ctx.bezierCurveTo(38, -70, 18, -66, 0, -40);
      ctx.closePath();
      fillStroke(ctx, wingG);
      if (condor) {
        // White upper wing panels!
        ell(ctx, -22, -52, 13, 4.5, 0.25); ctx.fillStyle = "#f2f0ea"; ctx.fill();
        ell(ctx, 22, -54, 13, 4.5, -0.25); ctx.fillStyle = "#f2f0ea"; ctx.fill();
      }
      // Tail fan
      ctx.beginPath(); ctx.moveTo(-12, -32); ctx.lineTo(-26, -18); ctx.lineTo(-10, -22); ctx.closePath();
      fillStroke(ctx, condor ? "#1c1e24" : "#f7f5f0");
      // Body
      ell(ctx, 2, -37, 15, 7.5, -0.15);
      fillStroke(ctx, wingG);
      // Head
      if (condor) {
        ell(ctx, 14, -40, 5.5, 5.5); fillStroke(ctx, "#f5f4f0"); // white neck ruff
        ell(ctx, 22, -41, 6, 4.8); fillStroke(ctx, "#785a58");
      } else {
        ell(ctx, 19, -42, 8.2, 6.8); fillStroke(ctx, "#faf8f2");
      }
      // Hooked beak
      ctx.beginPath(); ctx.moveTo(26, -43); ctx.quadraticCurveTo(34, -42, 32, -36); ctx.lineTo(25, -39); ctx.closePath();
      fillStroke(ctx, condor ? "#c8b8a8" : "#f2c12e");
      eye(ctx, 21, -43, 1.9);
      break;
    }

    case "moose": {
      const coat = lgrad(ctx, 0, -64, 0, -14, [[0, "#664832"], [0.6, "#463020"], [1, "#2a1c12"]]);
      leg(ctx, -18, -28, -20, -2, 3.8, 2.5, "#3a281c", "#1a1410");
      leg(ctx, 12, -28, 14, -2, 3.8, 2.5, "#3a281c", "#1a1410");
      // Tall humped body
      ell(ctx, -3, -42, 23, 14, -0.14);
      fillStroke(ctx, coat);
      leg(ctx, -11, -28, -12, -2, 4.2, 2.8, "#5c4230", "#1a1410");
      leg(ctx, 17, -28, 19, -2, 4.2, 2.8, "#5c4230", "#1a1410");
      // Neck, bell & long overhanging snout
      pill(ctx, 14, -45, 34, -52, 9.5, 6.5);
      fillStroke(ctx, coat);
      ell(ctx, 20, -40, 3.5, 5.5); ctx.fillStyle = "#3a2618"; ctx.fill();
      // Massive palmate (shovel) antlers!
      ctx.beginPath();
      ctx.moveTo(19, -56);
      ctx.bezierCurveTo(6, -64, 2, -80, 12, -86);
      ctx.lineTo(15, -78); ctx.lineTo(20, -86); ctx.lineTo(22, -77); ctx.lineTo(27, -83);
      ctx.bezierCurveTo(30, -72, 26, -62, 22, -56);
      ctx.closePath();
      fillStroke(ctx, "#dfd2b6", "rgba(40,28,16,0.5)", 1.3);
      eye(ctx, 26, -54, 2);
      break;
    }

    case "arcticfox": {
      const snow = lgrad(ctx, 0, -48, 0, -8, [[0, "#ffffff"], [0.65, "#ecf2f8"], [1, "#c8d8e6"]]);
      leg(ctx, -14, -16, -16, -2, 3.5, 2.4, "#c4d4e2");
      leg(ctx, 10, -16, 12, -2, 3.5, 2.4, "#c4d4e2");
      // Huge fluffy tail
      ell(ctx, -26, -20, 14, 7.5, -0.35);
      fillStroke(ctx, snow, "rgba(46,72,100,0.45)", 1.4);
      ell(ctx, -2, -24, 18, 10.5, -0.05);
      fillStroke(ctx, snow, "rgba(46,72,100,0.45)", 1.5);
      leg(ctx, -8, -16, -9, -2, 3.8, 2.6, "#eef4fa");
      leg(ctx, 14, -16, 16, -2, 3.8, 2.6, "#eef4fa");
      // Fox head & pointed muzzle
      ell(ctx, 19, -35, 9.5, 8.2);
      fillStroke(ctx, snow, "rgba(46,72,100,0.45)", 1.4);
      pill(ctx, 22, -34, 34, -32, 4.5, 2.4); fillStroke(ctx, snow, "rgba(46,72,100,0.4)", 1.2);
      ell(ctx, 16, -44, 3.2, 4.2, -0.2); fillStroke(ctx, snow, "rgba(46,72,100,0.4)", 1.1);
      ell(ctx, 35, -32, 2.2, 1.8); ctx.fillStyle = "#181c22"; ctx.fill();
      eye(ctx, 23, -36, 2);
      break;
    }

    case "alligator": {
      const green = lgrad(ctx, 0, -28, 0, -4, [[0, "#637c46"], [0.55, "#42562c"], [1, "#2a381b"]]);
      // Serrated tail
      ctx.beginPath(); ctx.moveTo(-14, -16); ctx.lineTo(-48, -10); ctx.lineTo(-14, -6); ctx.closePath();
      fillStroke(ctx, green);
      leg(ctx, -10, -10, -13, -2, 4, 3, "#364624");
      leg(ctx, 12, -10, 15, -2, 4, 3, "#364624");
      // Armored ridged back
      ell(ctx, 0, -14, 22, 8.5);
      fillStroke(ctx, green);
      // Dorsal scutes
      ctx.fillStyle = "#2d3b1e";
      for (let x = -28; x <= 14; x += 6) {
        ctx.beginPath(); ctx.moveTo(x, -18); ctx.lineTo(x + 3, -23); ctx.lineTo(x + 6, -18); ctx.closePath(); ctx.fill();
      }
      // Broad snout + peeking white teeth
      pill(ctx, 18, -15, 42, -13, 6.8, 4.5);
      fillStroke(ctx, green);
      ctx.fillStyle = "#f4f2e8";
      for (const tx of [27, 32, 37]) {
        ctx.beginPath(); ctx.moveTo(tx, -11); ctx.lineTo(tx + 1.5, -7.5); ctx.lineTo(tx + 3, -11); ctx.fill();
      }
      eye(ctx, 22, -20, 2.2, "#4d6436");
      break;
    }

    case "manatee": {
      const gray = lgrad(ctx, 0, -40, 0, -8, [[0, "#9aa2a8"], [0.6, "#727b82"], [1, "#4c545a"]]);
      // Paddle tail
      ell(ctx, -32, -22, 11, 8.5, -0.1); fillStroke(ctx, gray);
      // Plump gentle body
      ell(ctx, -2, -24, 27, 14.5, -0.04);
      fillStroke(ctx, gray);
      rim(ctx, -4, -35, 17, 3.5, 0, 0.28);
      // Flipper
      ell(ctx, 10, -13, 7.5, 4.2, 0.65); fillStroke(ctx, "#666f76");
      // Whiskered rounded snout
      ell(ctx, 26, -22, 10, 9); fillStroke(ctx, gray);
      eye(ctx, 26, -25, 1.9);
      break;
    }

    case "monarch": {
      // Vivid tangerine-orange butterfly wings with black vein lattice & white dots!
      const orange = lgrad(ctx, -34, -64, 34, -18, [[0, "#ffaa22"], [0.5, "#ff7812"], [1, "#d94808"]]);
      // Upper left & right wings
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.bezierCurveTo(-18, -68, -44, -64, -38, -38);
      ctx.bezierCurveTo(-34, -26, -16, -24, 0, -28);
      ctx.bezierCurveTo(16, -24, 34, -26, 38, -38);
      ctx.bezierCurveTo(44, -64, 18, -68, 0, -34);
      ctx.closePath();
      fillStroke(ctx, orange, "#161210", 3.6);
      // Lower wings
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.bezierCurveTo(-24, -26, -32, -8, -14, -8);
      ctx.bezierCurveTo(-4, -8, -2, -16, 0, -22);
      ctx.bezierCurveTo(2, -16, 4, -8, 14, -8);
      ctx.bezierCurveTo(32, -8, 24, -26, 0, -28);
      ctx.closePath();
      fillStroke(ctx, orange, "#161210", 3.2);
      // Veins
      ctx.strokeStyle = "#181412"; ctx.lineWidth = 1.6;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, -32); ctx.lineTo(s * 30, -48);
        ctx.moveTo(0, -30); ctx.lineTo(s * 32, -36);
        ctx.moveTo(0, -26); ctx.lineTo(s * 18, -14);
        ctx.stroke();
      }
      // White marginal dots
      ctx.fillStyle = "#ffffff";
      for (const [dx, dy] of [[-35,-46],[-33,-36],[35,-46],[33,-36],[-22,-13],[22,-13]]) {
        ell(ctx, dx, dy, 1.7, 1.7); ctx.fill();
      }
      // Black body & antennae
      pill(ctx, 0, -42, 0, -18, 3.2, 2.2); ctx.fillStyle = "#161210"; ctx.fill();
      ctx.strokeStyle = "#161210"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-1, -42); ctx.quadraticCurveTo(-8, -54, -12, -55);
      ctx.moveTo(1, -42); ctx.quadraticCurveTo(8, -54, 12, -55); ctx.stroke();
      break;
    }

    case "sloth": {
      const fur = lgrad(ctx, 0, -56, 0, -14, [[0, "#a89882"], [0.6, "#80725e"], [1, "#584e3e"]]);
      // Branch
      ctx.beginPath(); ctx.moveTo(-36, -50); ctx.lineTo(36, -44);
      ctx.strokeStyle = "#6e4c2e"; ctx.lineWidth = 6.5; ctx.stroke();
      ctx.strokeStyle = "rgba(24,16,10,0.45)"; ctx.lineWidth = 1.2; ctx.stroke();
      // Hanging arms & legs gripping branch
      pill(ctx, -14, -28, -18, -48, 5, 4); fillStroke(ctx, fur);
      pill(ctx, 12, -28, 16, -46, 5, 4); fillStroke(ctx, fur);
      // Hanging body
      ell(ctx, -2, -26, 18, 13, 0.08);
      fillStroke(ctx, fur);
      // Subtle mossy-green algae tint on belly!
      ell(ctx, -2, -20, 12, 5); ctx.fillStyle = "rgba(116,154,84,0.38)"; ctx.fill();
      // Smiling cream face with dark eye bands
      ell(ctx, 16, -30, 9.5, 8.8);
      fillStroke(ctx, "#efe3cc");
      ell(ctx, 19, -31, 4, 2.2, 0.2); ctx.fillStyle = "#4c3c2e"; ctx.fill();
      eye(ctx, 19, -31, 1.9);
      break;
    }

    case "anaconda": {
      const olive = lgrad(ctx, 0, -34, 0, -4, [[0, "#7c8c42"], [0.55, "#526228"], [1, "#323d16"]]);
      // Sinuous S-coiled thick snake body
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-34, -8);
      ctx.bezierCurveTo(-18, -28, -4, -4, 12, -24);
      ctx.bezierCurveTo(22, -34, 30, -26, 36, -24);
      ctx.strokeStyle = "#1c220c"; ctx.lineWidth = 14.5; ctx.stroke();
      ctx.strokeStyle = olive; ctx.lineWidth = 11.5; ctx.stroke();
      ctx.restore();
      // Dark oval dorsal blotches
      ctx.fillStyle = "#222910";
      for (const [bx, by] of [[-24,-14],[-12,-18],[0,-14],[12,-23],[22,-27]]) {
        ell(ctx, bx, by, 3.6, 2.5, 0.2); ctx.fill();
      }
      // Head + tongue
      ell(ctx, 36, -24, 7.5, 5.2, 0.1); fillStroke(ctx, olive);
      ctx.strokeStyle = "#d94652"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(43, -23); ctx.lineTo(49, -22); ctx.stroke();
      eye(ctx, 38, -26, 1.8);
      break;
    }

    case "tortoise": {
      const shell = lgrad(ctx, 0, -48, 0, -12, [[0, "#7c7252"], [0.6, "#544c36"], [1, "#342e20"]]);
      leg(ctx, -16, -16, -18, -2, 5.2, 4.5, "#5e5846");
      leg(ctx, 10, -16, 12, -2, 5.2, 4.5, "#5e5846");
      // High domed shell
      ctx.beginPath();
      ctx.arc(-3, -15, 23, Math.PI, 0, false);
      ctx.closePath();
      fillStroke(ctx, shell);
      // Scute dome lines
      ctx.strokeStyle = "rgba(28,24,16,0.45)"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(-3, -15, 16, Math.PI + 0.3, -0.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-3, -38); ctx.lineTo(-3, -15); ctx.moveTo(-14, -33); ctx.lineTo(-10, -15); ctx.moveTo(8, -33); ctx.lineTo(4, -15); ctx.stroke();
      // Wrinkled neck & head
      pill(ctx, 18, -20, 32, -28, 5, 4.5); fillStroke(ctx, "#726c56");
      ell(ctx, 34, -29, 6.2, 5); fillStroke(ctx, "#726c56");
      eye(ctx, 36, -30, 1.8);
      break;
    }

    case "riverdolphin": {
      const pink = lgrad(ctx, 0, -46, 0, -10, [[0, "#ffbfd0"], [0.55, "#f08ea8"], [1, "#c9627e"]]);
      // Arched graceful pink body
      ctx.beginPath();
      ctx.moveTo(-36, -18);
      ctx.bezierCurveTo(-22, -44, 14, -46, 30, -24);
      ctx.bezierCurveTo(18, -14, -16, -12, -36, -18);
      ctx.closePath();
      fillStroke(ctx, pink);
      // Tail flukes
      ell(ctx, -38, -20, 7, 4, -0.6); fillStroke(ctx, pink);
      ell(ctx, -36, -14, 7, 4, 0.5); fillStroke(ctx, pink);
      // Flipper & long slender beak
      ell(ctx, 6, -16, 9, 4.2, 0.55); fillStroke(ctx, "#e27d98");
      pill(ctx, 27, -25, 44, -20, 4.2, 2.2); fillStroke(ctx, pink);
      eye(ctx, 25, -28, 1.8);
      break;
    }

    case "jaguar": {
      const coat = lgrad(ctx, 0, -52, 0, -12, [[0, "#f2b84c"], [0.6, "#d49228"], [1, "#9e6614"]]);
      leg(ctx, -17, -20, -20, -2, 5, 3.6, "#9a6416");
      leg(ctx, 13, -20, 16, -2, 5, 3.6, "#9a6416");
      ctx.beginPath(); ctx.moveTo(-24, -31); ctx.bezierCurveTo(-38, -28, -40, -12, -32, -9);
      ctx.strokeStyle = "#cf8d26"; ctx.lineWidth = 4.2; ctx.stroke();
      ell(ctx, -3, -31, 23, 13, -0.04);
      fillStroke(ctx, coat);
      leg(ctx, -10, -20, -12, -2, 5.4, 4, "#d49228");
      leg(ctx, 18, -20, 20, -2, 5.4, 4, "#d49228");
      // Bold black rosettes with center dots
      ctx.strokeStyle = "#1c1208"; ctx.lineWidth = 1.9; ctx.fillStyle = "#1c1208";
      for (const [rx, ry] of [[-15,-33],[-6,-36],[3,-32],[11,-35],[-10,-26],[0,-25],[9,-27]]) {
        ell(ctx, rx, ry, 3.4, 2.8); ctx.stroke();
        ell(ctx, rx, ry, 1.1, 1.1); ctx.fill();
      }
      ell(ctx, 24, -39, 10.8, 9.5); fillStroke(ctx, coat);
      ell(ctx, 19, -48, 3, 3); fillStroke(ctx, coat, "rgba(24,16,10,0.4)", 1);
      eye(ctx, 28, -41, 2.1);
      break;
    }

    case "toucan": {
      // Glossy black body + bright white/yellow throat + HUGE vibrant orange beak!
      ell(ctx, -6, -24, 15, 17, 0.25);
      fillStroke(ctx, "#1c1e24");
      // Tail
      pill(ctx, -16, -16, -28, -4, 4.5, 3); fillStroke(ctx, "#181a20");
      // White-yellow throat bib
      ell(ctx, 3, -32, 8.5, 11, 0.15); ctx.fillStyle = "#fff4c2"; ctx.fill();
      // Head
      ell(ctx, 3, -44, 9.5, 9); fillStroke(ctx, "#1c1e24");
      // Giant iconic Toco toucan beak!
      ctx.beginPath();
      ctx.moveTo(11, -50);
      ctx.bezierCurveTo(28, -54, 42, -48, 43, -38);
      ctx.bezierCurveTo(32, -37, 20, -37, 11, -39);
      ctx.closePath();
      fillStroke(ctx, lgrad(ctx, 11, -44, 43, -44, [[0, "#ffd428"], [0.65, "#ff8818"], [1, "#e84a14"]]));
      // Black beak tip
      ell(ctx, 40, -40, 3.8, 3.2); ctx.fillStyle = "#18181c"; ctx.fill();
      eye(ctx, 7, -45, 2.1, "#4aa4e8");
      break;
    }

    case "macaw": {
      // Dazzling scarlet macaw soaring/perched with long streaming tail & yellow/blue wing bars
      ctx.beginPath(); ctx.moveTo(-12, -22); ctx.lineTo(-44, -4); ctx.lineTo(-36, -14); ctx.lineTo(-10, -28); ctx.closePath();
      fillStroke(ctx, "#d92228");
      // Crimson body & wings
      ell(ctx, 0, -34, 17, 12, -0.35);
      fillStroke(ctx, lgrad(ctx, -12, -46, 12, -22, [[0, "#ff3b30"], [1, "#c4181e"]]));
      // Yellow & royal-blue wing bars!
      ell(ctx, -4, -34, 10, 4.5, -0.35); ctx.fillStyle = "#ffd628"; ctx.fill();
      ell(ctx, -10, -29, 9, 4, -0.35); ctx.fillStyle = "#1e68e0"; ctx.fill();
      // Head, white cheek & hooked ivory beak
      ell(ctx, 16, -45, 9, 8.5); fillStroke(ctx, "#ef2c26");
      ell(ctx, 19, -45, 5, 4.2); ctx.fillStyle = "#faf6ee"; ctx.fill();
      ctx.beginPath(); ctx.moveTo(23, -49); ctx.quadraticCurveTo(34, -47, 30, -37); ctx.lineTo(22, -41); ctx.closePath();
      fillStroke(ctx, "#f5eedc");
      eye(ctx, 20, -46, 1.9);
      break;
    }

    case "llama": {
      const wool = lgrad(ctx, 0, -68, 0, -14, [[0, "#f5e6cc"], [0.6, "#d9be94"], [1, "#b09266"]]);
      leg(ctx, -15, -22, -17, -2, 3.8, 2.5, "#a6885c", "#3a2e22");
      leg(ctx, 10, -22, 12, -2, 3.8, 2.5, "#a6885c", "#3a2e22");
      ell(ctx, -3, -34, 20, 12.5, -0.05);
      fillStroke(ctx, wool);
      pill(ctx, 12, -38, 17, -68, 7.5, 5.2);
      fillStroke(ctx, wool);
      leg(ctx, -9, -22, -10, -2, 4.2, 2.8, "#d4b88c", "#3a2e22");
      leg(ctx, 14, -22, 16, -2, 4.2, 2.8, "#d4b88c", "#3a2e22");
      // Head + iconic banana ears!
      pill(ctx, 16, -69, 30, -65, 5.5, 3.6); fillStroke(ctx, wool);
      ctx.beginPath(); ctx.moveTo(15, -73); ctx.quadraticCurveTo(10, -86, 17, -85); ctx.quadraticCurveTo(18, -79, 19, -73); ctx.closePath();
      fillStroke(ctx, wool, "rgba(24,16,10,0.45)", 1.2);
      eye(ctx, 22, -69, 2);
      break;
    }

    case "capybara": {
      const coat = lgrad(ctx, 0, -44, 0, -8, [[0, "#bd8a5c"], [0.6, "#8f6038"], [1, "#623e20"]]);
      leg(ctx, -16, -14, -17, -2, 4.8, 3.5, "#5e3c20");
      leg(ctx, 12, -14, 13, -2, 4.8, 3.5, "#5e3c20");
      // Charming chunky barrel body
      ell(ctx, -3, -24, 23, 14.5, -0.04);
      fillStroke(ctx, coat);
      leg(ctx, -10, -14, -11, -2, 5.2, 3.8, "#885a34");
      leg(ctx, 17, -14, 18, -2, 5.2, 3.8, "#885a34");
      // Iconic squared flat-topped head!
      ctx.beginPath();
      ctx.roundRect(14, -40, 22, 16, [6, 5, 6, 6]);
      fillStroke(ctx, coat);
      ell(ctx, 18, -41, 2.8, 2.6); fillStroke(ctx, "#784e2c", "rgba(24,16,10,0.4)", 1);
      eye(ctx, 24, -35, 2);
      break;
    }

    case "kangaroo": {
      // High-contrast rich russet-red with crisp cream chest/belly so it pops brilliantly on the red Outback!
      const rust = lgrad(ctx, -10, -76, 16, -12, [[0, "#e68846"], [0.55, "#bf5b24"], [1, "#823812"]]);
      // Thick long balancing tail
      pill(ctx, -8, -18, -42, -5, 7, 3); fillStroke(ctx, rust);
      // Huge hind foot & haunch
      ell(ctx, -4, -22, 15, 16, 0.25); fillStroke(ctx, rust);
      pill(ctx, -2, -10, 14, -3, 4.5, 3); fillStroke(ctx, "#9c481c");
      // Upright torso + bright cream chest/belly!
      ell(ctx, 4, -38, 13.5, 20, 0.28);
      fillStroke(ctx, rust);
      ell(ctx, 10, -35, 7.5, 14, 0.25); ctx.fillStyle = "#faf0dc"; ctx.fill();
      // Small tucked forepaws
      pill(ctx, 12, -42, 22, -36, 3.2, 2.4); fillStroke(ctx, "#c86830");
      // Alert head + tall rabbit-like ears!
      pill(ctx, 12, -58, 27, -54, 6.2, 3.8); fillStroke(ctx, rust);
      ell(ctx, 11, -71, 3.2, 8.5, -0.2); fillStroke(ctx, rust, "rgba(24,16,10,0.5)", 1.3);
      ell(ctx, 16, -71, 3, 8, 0.12); fillStroke(ctx, "#f4d8bc", "rgba(24,16,10,0.45)", 1.2);
      eye(ctx, 19, -59, 2.1);
      break;
    }

    case "koala": {
      const gray = lgrad(ctx, 0, -56, 0, -8, [[0, "#c2c6cc"], [0.6, "#969aa2"], [1, "#6c7078"]]);
      // Eucalyptus branch
      ctx.beginPath(); ctx.moveTo(-26, -4); ctx.lineTo(14, -64);
      ctx.strokeStyle = "#7a5e44"; ctx.lineWidth = 6; ctx.stroke();
      // Plump seated body
      ell(ctx, 6, -24, 15, 17, -0.15);
      fillStroke(ctx, gray);
      ell(ctx, 11, -24, 8, 12, -0.15); ctx.fillStyle = "#f2f2ee"; ctx.fill();
      // Hugging arms
      pill(ctx, 4, -30, -8, -36, 5, 4); fillStroke(ctx, gray);
      // Big round head + huge fluffy white-tufted ears!
      ell(ctx, 2, -47, 7.5, 8); fillStroke(ctx, "#e8eaec");
      ell(ctx, 22, -45, 7.5, 8); fillStroke(ctx, "#e8eaec");
      ell(ctx, 12, -44, 11.5, 10.5); fillStroke(ctx, gray);
      // Iconic big black oval nose!
      ell(ctx, 16, -42, 3.6, 5); ctx.fillStyle = "#1c1c20"; ctx.fill();
      eye(ctx, 10, -46, 1.9);
      break;
    }

    case "platypus": {
      const fur = lgrad(ctx, 0, -30, 0, -4, [[0, "#7c563a"], [0.6, "#543620"], [1, "#362012"]]);
      // Flat beaver tail
      ell(ctx, -28, -12, 13, 5.5, -0.05); fillStroke(ctx, "#462c1a");
      // Streamlined body + webbed feet
      ell(ctx, -2, -14, 21, 9.5);
      fillStroke(ctx, fur);
      ell(ctx, -10, -4, 6, 2.8); fillStroke(ctx, "#4c545c");
      ell(ctx, 12, -4, 6, 2.8); fillStroke(ctx, "#4c545c");
      // Head + iconic wide slate-gray duck bill!
      ell(ctx, 18, -16, 9, 7.5); fillStroke(ctx, fur);
      ell(ctx, 32, -14, 10.5, 4.8, 0.05); fillStroke(ctx, "#6c7682");
      eye(ctx, 21, -18, 1.9);
      break;
    }

    case "wombat": {
      const fur = lgrad(ctx, 0, -38, 0, -6, [[0, "#b89c7c"], [0.6, "#8c7254"], [1, "#624e38"]]);
      leg(ctx, -15, -12, -16, -2, 5.2, 4.2, "#5e4c36");
      leg(ctx, 11, -12, 12, -2, 5.2, 4.2, "#5e4c36");
      // Round chunky burrower body
      ell(ctx, -3, -20, 22, 14.5);
      fillStroke(ctx, fur);
      leg(ctx, -9, -12, -10, -2, 5.5, 4.4, "#866c50");
      leg(ctx, 16, -12, 17, -2, 5.5, 4.4, "#866c50");
      // Broad head & dark nose
      ell(ctx, 20, -22, 11.5, 10); fillStroke(ctx, fur);
      ell(ctx, 29, -20, 3.6, 3); ctx.fillStyle = "#241c16"; ctx.fill();
      ell(ctx, 15, -32, 3, 3.5, -0.2); fillStroke(ctx, fur, "rgba(24,16,10,0.4)", 1);
      eye(ctx, 23, -24, 2);
      break;
    }

    case "tasmaniandevil": {
      const black = lgrad(ctx, 0, -38, 0, -6, [[0, "#3c3c42"], [0.6, "#1e1e24"], [1, "#121216"]]);
      leg(ctx, -15, -14, -17, -2, 4.2, 3.2, "#16161a");
      leg(ctx, 11, -14, 13, -2, 4.2, 3.2, "#16161a");
      pill(ctx, -20, -18, -34, -10, 3.5, 2.2); fillStroke(ctx, "#222228");
      ell(ctx, -3, -21, 20, 12);
      fillStroke(ctx, black);
      // Iconic white chest crescent!
      ell(ctx, 12, -18, 6.5, 3.5, 0.3); ctx.fillStyle = "#f4f4f0"; ctx.fill();
      leg(ctx, -9, -14, -10, -2, 4.5, 3.4, "#24242a");
      leg(ctx, 16, -14, 17, -2, 4.5, 3.4, "#24242a");
      // Sturdy head + pink-lined ears
      ell(ctx, 20, -26, 11, 9.2); fillStroke(ctx, black);
      ell(ctx, 15, -35, 3.5, 4, -0.2); fillStroke(ctx, "#d88a92", "#1e1e24", 1.6);
      eye(ctx, 24, -27, 2);
      break;
    }

    case "emu": {
      const plum = lgrad(ctx, 0, -56, 0, -22, [[0, "#9a8a78"], [0.6, "#6e6052"], [1, "#4a4036"]]);
      leg(ctx, -5, -28, -8, -2, 3.2, 2.2, "#62584c");
      leg(ctx, 4, -28, 8, -2, 3.5, 2.4, "#74685c");
      ell(ctx, -4, -40, 19, 13.5, -0.1);
      fillStroke(ctx, plum);
      pill(ctx, 11, -44, 18, -76, 4.5, 3.4); fillStroke(ctx, "#787e86");
      ell(ctx, 20, -78, 6, 4.8); fillStroke(ctx, "#525860");
      ctx.beginPath(); ctx.moveTo(25, -79); ctx.lineTo(34, -77); ctx.lineTo(25, -75); ctx.closePath();
      fillStroke(ctx, "#32302e");
      eye(ctx, 22, -79, 1.9);
      break;
    }

    case "kiwi": {
      const brown = lgrad(ctx, 0, -42, 0, -8, [[0, "#9e7450"], [0.6, "#725032"], [1, "#4c341e"]]);
      leg(ctx, -3, -12, -5, -2, 3, 2, "#8c6848");
      leg(ctx, 4, -12, 6, -2, 3, 2, "#8c6848");
      // Round pear-shaped flightless body
      ell(ctx, -4, -22, 16, 13.5, -0.2);
      fillStroke(ctx, brown);
      ell(ctx, 11, -28, 8.5, 7.5); fillStroke(ctx, brown);
      // Long slender downward-curved ivory beak!
      ctx.beginPath(); ctx.moveTo(18, -29); ctx.quadraticCurveTo(32, -26, 38, -14); ctx.quadraticCurveTo(30, -21, 17, -25); ctx.closePath();
      fillStroke(ctx, "#f0e4cc", "rgba(40,28,16,0.45)", 1.1);
      eye(ctx, 14, -30, 1.9);
      break;
    }

    case "kea": {
      const olive = lgrad(ctx, 0, -52, 0, -10, [[0, "#889a48"], [0.6, "#5e6e2c"], [1, "#3c481a"]]);
      leg(ctx, -2, -10, -2, -2, 2.5, 2, "#5a564c");
      leg(ctx, 5, -10, 5, -2, 2.5, 2, "#5a564c");
      pill(ctx, -10, -16, -24, -4, 4.5, 3); fillStroke(ctx, "#4c5c22");
      ell(ctx, -1, -24, 15, 13, -0.3);
      fillStroke(ctx, olive);
      // Flash of scarlet-orange underwing!
      ell(ctx, -6, -23, 8, 4.5, -0.35); ctx.fillStyle = "#ef5b2a"; ctx.fill();
      ell(ctx, 11, -38, 8.5, 8); fillStroke(ctx, olive);
      // Long curved dark alpine parrot beak
      ctx.beginPath(); ctx.moveTo(18, -41); ctx.quadraticCurveTo(28, -39, 25, -30); ctx.lineTo(17, -34); ctx.closePath();
      fillStroke(ctx, "#323438");
      eye(ctx, 14, -39, 1.9);
      break;
    }

    case "penguin": {
      // Emperor penguin with golden-orange ear/neck gradient!
      ell(ctx, -4, -3, 6.5, 2.8); fillStroke(ctx, "#22242a");
      ell(ctx, 6, -3, 6.5, 2.8); fillStroke(ctx, "#22242a");
      ell(ctx, 0, -28, 15, 24, 0.06);
      fillStroke(ctx, "#1c1e26");
      // Gleaming white belly + golden upper chest
      ell(ctx, 5, -26, 10, 19.5, 0.06);
      ctx.fillStyle = lgrad(ctx, 5, -46, 5, -24, [[0, "#ffaa24"], [0.35, "#ffe48c"], [0.7, "#ffffff"], [1, "#f2f4f8"]]);
      ctx.fill();
      // Flipper
      ell(ctx, -6, -26, 6, 16, 0.25); fillStroke(ctx, "#2a2e3a", "rgba(10,12,16,0.45)", 1.1);
      // Head + gold ear patch + sharp beak
      ell(ctx, 4, -54, 9.5, 9); fillStroke(ctx, "#1c1e26");
      ell(ctx, 5, -51, 4.5, 3.5); ctx.fillStyle = "#ffaa24"; ctx.fill();
      ctx.beginPath(); ctx.moveTo(12, -55); ctx.lineTo(24, -52); ctx.lineTo(12, -50); ctx.closePath();
      fillStroke(ctx, "#e87828", "rgba(24,16,10,0.4)", 1);
      eye(ctx, 8, -56, 1.9);
      break;
    }

    case "seaturtle": {
      const shell = lgrad(ctx, -10, -40, 10, -10, [[0, "#9ab054"], [0.55, "#5c7a36"], [1, "#344a1c"]]);
      // Long sweeping flippers
      ell(ctx, 10, -34, 15, 5.5, -0.75); fillStroke(ctx, "#6c8c42");
      ell(ctx, 8, -10, 15, 5.5, 0.75); fillStroke(ctx, "#6c8c42");
      ell(ctx, -20, -28, 7, 3.5, 0.5); fillStroke(ctx, "#526e32");
      ell(ctx, -20, -16, 7, 3.5, -0.5); fillStroke(ctx, "#526e32");
      // Teardrop carapace
      ell(ctx, -4, -22, 20, 14);
      fillStroke(ctx, shell);
      // Hexagonal shell markings
      ctx.strokeStyle = "rgba(232,216,148,0.55)"; ctx.lineWidth = 1.5;
      ell(ctx, -4, -22, 12, 8); ctx.stroke();
      // Head
      ell(ctx, 22, -22, 8, 6); fillStroke(ctx, "#729248");
      eye(ctx, 25, -24, 1.9);
      break;
    }

    case "orca": {
      // Sleek jet-black dolphin body + tall dorsal fin + crisp white eye patch & belly!
      // Tall dorsal fin
      ctx.beginPath(); ctx.moveTo(-4, -36); ctx.quadraticCurveTo(-8, -62, -16, -64); ctx.quadraticCurveTo(-12, -46, -14, -34); ctx.closePath();
      fillStroke(ctx, "#161820");
      // Body
      ctx.beginPath();
      ctx.moveTo(-40, -20);
      ctx.bezierCurveTo(-24, -42, 18, -44, 38, -24);
      ctx.bezierCurveTo(22, -10, -18, -10, -40, -20);
      ctx.closePath();
      fillStroke(ctx, lgrad(ctx, 0, -42, 0, -12, [[0, "#2e323e"], [0.55, "#161820"], [1, "#0d0e14"]]));
      // White belly & flank patch
      ctx.beginPath(); ctx.moveTo(28, -18); ctx.bezierCurveTo(10, -12, -8, -14, -18, -24); ctx.bezierCurveTo(-6, -24, 12, -20, 28, -18); ctx.closePath();
      ctx.fillStyle = "#ffffff"; ctx.fill();
      // Iconic white eye patch!
      ell(ctx, 22, -29, 6, 3.2, -0.15); ctx.fillStyle = "#ffffff"; ctx.fill();
      // Tail flukes & pectoral fin
      ell(ctx, -42, -24, 8, 4, -0.5); fillStroke(ctx, "#161820");
      ell(ctx, -40, -16, 8, 4, 0.5); fillStroke(ctx, "#161820");
      ell(ctx, 10, -14, 9, 4.5, 0.55); fillStroke(ctx, "#1c1e28");
      eye(ctx, 26, -25, 1.8);
      break;
    }

    case "walrus": {
      const skin = lgrad(ctx, 0, -44, 0, -6, [[0, "#c28660"], [0.6, "#965e3c"], [1, "#663c22"]]);
      // Tail & plump body
      ell(ctx, -30, -10, 10, 5.5, -0.2); fillStroke(ctx, "#78482c");
      ell(ctx, -4, -20, 25, 15, -0.06);
      fillStroke(ctx, skin);
      ell(ctx, 8, -8, 9.5, 4.5, 0.35); fillStroke(ctx, "#7d4c30");
      // Head, bristly muzzle & TWO gleaming long ivory tusks!
      ell(ctx, 22, -28, 11.5, 10.5); fillStroke(ctx, skin);
      ell(ctx, 30, -24, 7.5, 5.5); fillStroke(ctx, "#d4a07a", "rgba(40,22,12,0.4)", 1.1);
      // Tusks
      pill(ctx, 28, -20, 26, -5, 2.4, 1); fillStroke(ctx, "#faf4e2", "rgba(60,46,28,0.45)", 1);
      pill(ctx, 33, -20, 32, -5, 2.4, 1); fillStroke(ctx, "#faf4e2", "rgba(60,46,28,0.45)", 1);
      eye(ctx, 26, -31, 1.9);
      break;
    }

    case "harpseal": {
      const coat = lgrad(ctx, 0, -36, 0, -6, [[0, "#ffffff"], [0.65, "#e6ecf0"], [1, "#c2ccd4"]]);
      ell(ctx, -30, -12, 9, 4.5, -0.35); fillStroke(ctx, "#32363e");
      ell(ctx, -2, -18, 25, 11.5, -0.06);
      fillStroke(ctx, coat, "rgba(38,52,68,0.45)", 1.5);
      // Signature dark horseshoe "harp" saddle on back!
      ctx.beginPath(); ctx.arc(-4, -18, 14, Math.PI * 1.15, Math.PI * 1.85);
      ctx.strokeStyle = "#262a32"; ctx.lineWidth = 6.5; ctx.stroke();
      ell(ctx, 8, -9, 8.5, 4, 0.4); fillStroke(ctx, "#32363e");
      // Dark face
      ell(ctx, 24, -22, 9, 7.5); fillStroke(ctx, "#2c3038");
      eye(ctx, 27, -23, 2);
      break;
    }

    case "narwhal": {
      const bodyG = lgrad(ctx, 0, -40, 0, -10, [[0, "#8ea4b8"], [0.55, "#5c748c"], [1, "#e2eaf0"]]);
      // Iconic long spiraling ivory tusk!
      ctx.beginPath(); ctx.moveTo(26, -24); ctx.lineTo(58, -32); ctx.lineTo(26, -20); ctx.closePath();
      fillStroke(ctx, "#faf4de", "rgba(60,52,36,0.5)", 1.1);
      // Body
      ell(ctx, -4, -22, 27, 12.5, -0.04);
      fillStroke(ctx, bodyG);
      // Mottled Arctic spots
      ctx.fillStyle = "rgba(32,48,66,0.45)";
      for (const [mx, my] of [[-16,-26],[-6,-28],[4,-25],[12,-27],[-10,-21],[2,-20]]) { ell(ctx, mx, my, 2.5, 1.8); ctx.fill(); }
      // Tail flukes & flipper
      ell(ctx, -33, -25, 7.5, 4, -0.5); fillStroke(ctx, "#526a82");
      ell(ctx, -31, -18, 7.5, 4, 0.5); fillStroke(ctx, "#526a82");
      ell(ctx, 6, -13, 7.5, 3.8, 0.5); fillStroke(ctx, "#526a82");
      eye(ctx, 20, -24, 1.8);
      break;
    }

    default: {
      ell(ctx, 0, -24, 18, 12);
      fillStroke(ctx, "#c89658");
      eye(ctx, 10, -26, 2);
      break;
    }
  }

  ctx.restore();
}

export function getWildlifeSprite(shape: string, night = false): HTMLCanvasElement {
  let day = DAY_CACHE.get(shape);
  if (!day) {
    day = makeCanvas();
    const ctx = day.getContext("2d");
    if (ctx) { ctx.scale(SPR_SCALE, SPR_SCALE); renderSpecies(ctx, shape); }
    DAY_CACHE.set(shape, day);
  }
  if (!night) return day;
  let nk = NIGHT_CACHE.get(shape);
  if (!nk) {
    nk = makeCanvas();
    const ctx = nk.getContext("2d");
    if (ctx) {
      ctx.drawImage(day, 0, 0);
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "rgba(10, 18, 40, 0.62)";
      ctx.fillRect(0, 0, SZ * SPR_SCALE, SZ * SPR_SCALE);
    }
    NIGHT_CACHE.set(shape, nk);
  }
  return nk;
}

export const WILDLIFE_SPRITE_SZ = SZ * SPR_SCALE;
export const WILDLIFE_SPRITE_CX = CX * SPR_SCALE;
export const WILDLIFE_SPRITE_BY = BY * SPR_SCALE;
export const WILDLIFE_SPRITE_U = U * SPR_SCALE;
