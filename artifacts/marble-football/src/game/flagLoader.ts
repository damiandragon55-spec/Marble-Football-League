const flagCanvasCache = new Map<string, HTMLCanvasElement>();

const FLAG_SIZE = 64;

type FlagDrawFn = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

function hStripes(colors: string[]): FlagDrawFn {
  return (ctx, w, h) => {
    const sh = h / colors.length;
    colors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(0, i * sh, w, sh);
    });
  };
}

function vStripes(colors: string[]): FlagDrawFn {
  return (ctx, w, h) => {
    const sw = w / colors.length;
    colors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(i * sw, 0, sw, h);
    });
  };
}

function nordicCross(bg: string, cross: string, outline?: string): FlagDrawFn {
  return (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    const cx = w * 0.36;
    const cw = outline ? w * 0.18 : w * 0.12;
    const ch = outline ? h * 0.22 : h * 0.16;
    if (outline) {
      ctx.fillStyle = outline;
      ctx.fillRect(cx - cw / 2 - 2, 0, cw + 4, h);
      ctx.fillRect(0, h / 2 - ch / 2 - 2, w, ch + 4);
    }
    ctx.fillStyle = cross;
    ctx.fillRect(cx - cw / 2 + 1, 0, cw - 2, h);
    ctx.fillRect(0, h / 2 - ch / 2 + 1, w, ch - 2);
  };
}

const FLAG_DESIGNS: Record<string, FlagDrawFn> = {
  br: (ctx, w, h) => {
    ctx.fillStyle = "#009739";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#FFDF00";
    ctx.beginPath();
    ctx.moveTo(w * 0.1, h * 0.5);
    ctx.lineTo(w * 0.5, h * 0.1);
    ctx.lineTo(w * 0.9, h * 0.5);
    ctx.lineTo(w * 0.5, h * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#002776";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.22, 0, Math.PI * 2);
    ctx.fill();
  },
  de: hStripes(["#000000", "#DD0000", "#FFCC00"]),
  ar: hStripes(["#74ACDF", "#FFFFFF", "#74ACDF"]),
  fr: vStripes(["#002395", "#FFFFFF", "#ED2939"]),
  es: (ctx, w, h) => {
    ctx.fillStyle = "#AA151B";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#F1BF00";
    ctx.fillRect(0, h * 0.25, w, h * 0.5);
  },
  "gb-eng": (ctx, w, h) => {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#CE1124";
    ctx.fillRect(w * 0.4, 0, w * 0.2, h);
    ctx.fillRect(0, h * 0.35, w, h * 0.3);
  },
  it: vStripes(["#008C45", "#FFFFFF", "#CD212A"]),
  pt: (ctx, w, h) => {
    ctx.fillStyle = "#006600";
    ctx.fillRect(0, 0, w * 0.4, h);
    ctx.fillStyle = "#FF0000";
    ctx.fillRect(w * 0.4, 0, w * 0.6, h);
    ctx.fillStyle = "#FFCC00";
    ctx.beginPath();
    ctx.arc(w * 0.4, h * 0.5, h * 0.22, 0, Math.PI * 2);
    ctx.fill();
  },
  nl: hStripes(["#AE1C28", "#FFFFFF", "#21468B"]),
  be: vStripes(["#000000", "#FAE042", "#ED2939"]),
  hr: (ctx, w, h) => {
    hStripes(["#FF0000", "#FFFFFF", "#171796"])(ctx, w, h);
    ctx.fillStyle = "#FF0000";
    const sx = w * 0.3, sy = h * 0.15, sw = w * 0.4, sh = h * 0.5;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = "#FF0000";
        } else {
          ctx.fillStyle = "#FFFFFF";
        }
        ctx.fillRect(sx + c * sw / 5, sy + r * sh / 4, sw / 5, sh / 4);
      }
    }
  },
  uy: (ctx, w, h) => {
    const stripes = 9;
    const sh = h / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#FFFFFF" : "#0038A8";
      ctx.fillRect(0, i * sh, w, sh);
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w * 0.35, h * 0.56);
    ctx.fillStyle = "#FFD700";
    ctx.beginPath();
    ctx.arc(w * 0.175, h * 0.28, h * 0.13, 0, Math.PI * 2);
    ctx.fill();
  },
  jp: (ctx, w, h) => {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#BC002D";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.28, 0, Math.PI * 2);
    ctx.fill();
  },
  mx: vStripes(["#006341", "#FFFFFF", "#CE1126"]),
  kr: (ctx, w, h) => {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#CD2E3A";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.25, 0, Math.PI, true);
    ctx.fill();
    ctx.fillStyle = "#0047A0";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.25, 0, Math.PI, false);
    ctx.fill();
  },
  ng: vStripes(["#008751", "#FFFFFF", "#008751"]),
  us: (ctx, w, h) => {
    const stripes = 13;
    const sh = h / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#B22234" : "#FFFFFF";
      ctx.fillRect(0, i * sh, w, sh);
    }
    ctx.fillStyle = "#3C3B6E";
    ctx.fillRect(0, 0, w * 0.45, h * 0.54);
  },
  ca: (ctx, w, h) => {
    ctx.fillStyle = "#FF0000";
    ctx.fillRect(0, 0, w * 0.25, h);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(w * 0.25, 0, w * 0.5, h);
    ctx.fillStyle = "#FF0000";
    ctx.fillRect(w * 0.75, 0, w * 0.25, h);
    ctx.fillStyle = "#FF0000";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.18, 0, Math.PI * 2);
    ctx.fill();
  },
  co: (ctx, w, h) => {
    ctx.fillStyle = "#FCD116";
    ctx.fillRect(0, 0, w, h * 0.5);
    ctx.fillStyle = "#003893";
    ctx.fillRect(0, h * 0.5, w, h * 0.25);
    ctx.fillStyle = "#CE1126";
    ctx.fillRect(0, h * 0.75, w, h * 0.25);
  },
  cl: (ctx, w, h) => {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h * 0.5);
    ctx.fillStyle = "#D52B1E";
    ctx.fillRect(0, h * 0.5, w, h * 0.5);
    ctx.fillStyle = "#0039A6";
    ctx.fillRect(0, 0, w * 0.33, h * 0.5);
  },
  pe: (ctx, w, h) => {
    vStripes(["#D91023", "#FFFFFF", "#D91023"])(ctx, w, h);
  },
  ec: (ctx, w, h) => {
    ctx.fillStyle = "#FFD100";
    ctx.fillRect(0, 0, w, h * 0.5);
    ctx.fillStyle = "#0033A0";
    ctx.fillRect(0, h * 0.5, w, h * 0.25);
    ctx.fillStyle = "#CE1126";
    ctx.fillRect(0, h * 0.75, w, h * 0.25);
  },
  pl: hStripes(["#FFFFFF", "#DC143C"]),
  se: nordicCross("#006AA7", "#FECC02"),
  dk: nordicCross("#C8102E", "#FFFFFF"),
  ch: (ctx, w, h) => {
    ctx.fillStyle = "#FF0000";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(w * 0.35, h * 0.2, w * 0.3, h * 0.6);
    ctx.fillRect(w * 0.2, h * 0.35, w * 0.6, h * 0.3);
  },
  tr: (ctx, w, h) => {
    ctx.fillStyle = "#E30A17";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(w * 0.38, h * 0.5, h * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#E30A17";
    ctx.beginPath();
    ctx.arc(w * 0.43, h * 0.5, h * 0.2, 0, Math.PI * 2);
    ctx.fill();
  },
  rs: hStripes(["#C6363C", "#0C4076", "#FFFFFF"]),
  ua: hStripes(["#005BBB", "#FFD500"]),
  ro: vStripes(["#002B7F", "#FCD116", "#CE1126"]),
  no: nordicCross("#EF2B2D", "#FFFFFF", "#002868"),
  at: hStripes(["#ED2939", "#FFFFFF", "#ED2939"]),
  cz: (ctx, w, h) => {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h * 0.5);
    ctx.fillStyle = "#D7141A";
    ctx.fillRect(0, h * 0.5, w, h * 0.5);
    ctx.fillStyle = "#11457E";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.45, h * 0.5);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
  },
  hu: hStripes(["#CE2939", "#FFFFFF", "#436F4D"]),
  ma: (ctx, w, h) => {
    ctx.fillStyle = "#C1272D";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#006233";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const cx = w * 0.5, cy = h * 0.5, r = h * 0.22;
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  },
  sn: vStripes(["#00853F", "#FDEF42", "#E31B23"]),
  gh: (ctx, w, h) => {
    hStripes(["#CE1126", "#FCD116", "#006B3F"])(ctx, w, h);
    ctx.fillStyle = "#000000";
    const cx = w * 0.5, cy = h * 0.5, r = h * 0.12;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
    }
    ctx.closePath();
    ctx.fill();
  },
  cm: vStripes(["#007A5E", "#CE1126", "#FCD116"]),
  eg: hStripes(["#CE1126", "#FFFFFF", "#000000"]),
  za: (ctx, w, h) => {
    ctx.fillStyle = "#DE3831";
    ctx.fillRect(0, 0, w, h * 0.33);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, h * 0.33, w, h * 0.04);
    ctx.fillStyle = "#002395";
    ctx.fillRect(0, h * 0.63, w, h * 0.04);
    ctx.fillStyle = "#007749";
    ctx.fillRect(0, h * 0.37, w, h * 0.26);
    ctx.fillStyle = "#FFB81C";
    ctx.fillRect(0, h * 0.67, w, h * 0.33);
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.4, h * 0.5);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFB81C";
    ctx.beginPath();
    ctx.moveTo(0, h * 0.08);
    ctx.lineTo(w * 0.32, h * 0.5);
    ctx.lineTo(0, h * 0.92);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#007749";
    ctx.beginPath();
    ctx.moveTo(0, h * 0.16);
    ctx.lineTo(w * 0.26, h * 0.5);
    ctx.lineTo(0, h * 0.84);
    ctx.closePath();
    ctx.fill();
  },
  sa: (ctx, w, h) => {
    ctx.fillStyle = "#006C35";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(w * 0.2, h * 0.55, w * 0.6, h * 0.08);
    ctx.font = `bold ${h * 0.2}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("KSA", w * 0.5, h * 0.4);
  },
  ir: (ctx, w, h) => {
    hStripes(["#239F40", "#FFFFFF", "#DA0000"])(ctx, w, h);
  },
  au: (ctx, w, h) => {
    ctx.fillStyle = "#00008B";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(w * 0.7, h * 0.65, h * 0.07, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w * 0.8, h * 0.35, h * 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w * 0.6, h * 0.35, h * 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FF0000";
    ctx.fillRect(0, 0, w * 0.45, h * 0.5);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(w * 0.18, 0, w * 0.08, h * 0.5);
    ctx.fillRect(0, h * 0.18, w * 0.45, h * 0.12);
    ctx.fillStyle = "#FF0000";
    ctx.fillRect(w * 0.2, 0, w * 0.04, h * 0.5);
    ctx.fillRect(0, h * 0.2, w * 0.45, h * 0.08);
  },
  cn: (ctx, w, h) => {
    ctx.fillStyle = "#DE2910";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#FFDE00";
    const starX = w * 0.2, starY = h * 0.3, r = h * 0.18;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
      const x = starX + r * Math.cos(angle);
      const y = starY + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  },
  in: (ctx, w, h) => {
    hStripes(["#FF9933", "#FFFFFF", "#138808"])(ctx, w, h);
    ctx.fillStyle = "#000080";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.12, 0, Math.PI * 2);
    ctx.fill();
  },
  cr: (ctx, w, h) => {
    ctx.fillStyle = "#002B7F";
    ctx.fillRect(0, 0, w, h * 0.17);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, h * 0.17, w, h * 0.17);
    ctx.fillStyle = "#CE1126";
    ctx.fillRect(0, h * 0.33, w, h * 0.33);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, h * 0.67, w, h * 0.17);
    ctx.fillStyle = "#002B7F";
    ctx.fillRect(0, h * 0.83, w, h * 0.17);
  },
  dz: (ctx, w, h) => {
    ctx.fillStyle = "#006233";
    ctx.fillRect(0, 0, w * 0.5, h);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(w * 0.5, 0, w * 0.5, h);
    ctx.fillStyle = "#D21034";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(w * 0.54, h * 0.5, h * 0.18, 0, Math.PI * 2);
    ctx.fill();
  },
  tn: (ctx, w, h) => {
    ctx.fillStyle = "#E70013";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#E70013";
    ctx.beginPath();
    ctx.arc(w * 0.53, h * 0.5, h * 0.2, 0, Math.PI * 2);
    ctx.fill();
  },
};

function createFlagCanvas(countryCode: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = FLAG_SIZE;
  canvas.height = FLAG_SIZE;
  const ctx = canvas.getContext("2d")!;

  ctx.beginPath();
  ctx.arc(FLAG_SIZE / 2, FLAG_SIZE / 2, FLAG_SIZE / 2, 0, Math.PI * 2);
  ctx.clip();

  const drawFn = FLAG_DESIGNS[countryCode];
  if (drawFn) {
    drawFn(ctx, FLAG_SIZE, FLAG_SIZE);
  }

  return canvas;
}

export function getFlagCanvas(countryCode: string): HTMLCanvasElement | null {
  if (!FLAG_DESIGNS[countryCode]) return null;

  let cached = flagCanvasCache.get(countryCode);
  if (!cached) {
    cached = createFlagCanvas(countryCode);
    flagCanvasCache.set(countryCode, cached);
  }
  return cached;
}

const CLASSIC_DESIGNS: Record<string, FlagDrawFn> = {
  blackjack: (ctx, w, h) => {
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.45;
    const s = h * 0.18;
    ctx.fillStyle = "#D4AF37";
    ctx.beginPath();
    ctx.arc(cx - s * 0.55, cy, s * 0.65, Math.PI, 0, true);
    ctx.arc(cx + s * 0.55, cy, s * 0.65, Math.PI, 0, true);
    ctx.lineTo(cx, cy + s * 1.5);
    ctx.lineTo(cx - s * 1.2, cy);
    ctx.closePath();
    ctx.fill();
    ctx.moveTo(cx, cy + s * 0.8);
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.8);
    ctx.lineTo(cx, h * 0.88);
    ctx.lineWidth = s * 0.25;
    ctx.strokeStyle = "#D4AF37";
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.5, h * 0.88);
    ctx.quadraticCurveTo(cx, h * 0.78, cx + s * 0.5, h * 0.88);
    ctx.lineWidth = s * 0.2;
    ctx.stroke();
  },
  bluelegend: (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.3, h * 0.3, 0, w * 0.5, h * 0.5, w * 0.6);
    g.addColorStop(0, "#60A5FA");
    g.addColorStop(0.5, "#1E3A8A");
    g.addColorStop(1, "#0F1D45");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.48;
    const cw = w * 0.5, ch = h * 0.32;
    ctx.fillStyle = "#FFD700";
    ctx.beginPath();
    ctx.moveTo(cx - cw * 0.5, cy + ch * 0.2);
    ctx.lineTo(cx - cw * 0.5, cy - ch * 0.3);
    ctx.lineTo(cx - cw * 0.25, cy);
    ctx.lineTo(cx, cy - ch * 0.6);
    ctx.lineTo(cx + cw * 0.25, cy);
    ctx.lineTo(cx + cw * 0.5, cy - ch * 0.3);
    ctx.lineTo(cx + cw * 0.5, cy + ch * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#B8860B";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#B8860B";
    ctx.fillRect(cx - cw * 0.5, cy + ch * 0.2, cw, ch * 0.15);
    const gems = [cx - cw * 0.25, cx, cx + cw * 0.25];
    const colors = ["#FF0000", "#60A5FA", "#00CC00"];
    gems.forEach((gx, i) => {
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.arc(gx, cy - ch * 0.05, h * 0.03, 0, Math.PI * 2);
      ctx.fill();
    });
  },
  thunderbird: (ctx, w, h) => {
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#7C3AED";
    ctx.beginPath();
    ctx.moveTo(w * 0.55, h * 0.1);
    ctx.lineTo(w * 0.35, h * 0.45);
    ctx.lineTo(w * 0.55, h * 0.4);
    ctx.lineTo(w * 0.4, h * 0.9);
    ctx.lineTo(w * 0.7, h * 0.5);
    ctx.lineTo(w * 0.5, h * 0.55);
    ctx.closePath();
    ctx.fill();
  },
  goldenstar: (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.4, h * 0.4, 0, w * 0.5, h * 0.5, w * 0.5);
    g.addColorStop(0, "#FDE68A");
    g.addColorStop(0.6, "#F59E0B");
    g.addColorStop(1, "#B45309");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#FFFBEB";
    const cx = w * 0.5, cy = h * 0.5, r = h * 0.3;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
      ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    ctx.closePath();
    ctx.fill();
  },
  nacho: (ctx, w, h) => {
    ctx.fillStyle = "#F97316";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#16A34A";
    const zigW = w / 5;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(i * zigW, h * 0.35);
      ctx.lineTo(i * zigW + zigW / 2, h * 0.65);
      ctx.lineTo(i * zigW + zigW, h * 0.35);
      ctx.fill();
    }
    ctx.fillStyle = "#FDE047";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.15, 0, Math.PI * 2);
    ctx.fill();
  },
  redvelvet: (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * 0.6);
    g.addColorStop(0, "#FCA5A5");
    g.addColorStop(0.4, "#991B1B");
    g.addColorStop(1, "#450A0A");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#FEF2F2";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 4; a += 0.1) {
      const r = (a / (Math.PI * 4)) * w * 0.4;
      const x = w * 0.5 + r * Math.cos(a);
      const y = h * 0.5 + r * Math.sin(a);
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  },
  knight: (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#D1D5DB");
    g.addColorStop(0.5, "#9CA3AF");
    g.addColorStop(1, "#6B7280");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1F2937";
    ctx.fillRect(w * 0.42, h * 0.15, w * 0.16, h * 0.7);
    ctx.fillRect(w * 0.22, h * 0.38, w * 0.56, h * 0.16);
    ctx.strokeStyle = "#374151";
    ctx.lineWidth = 2;
    ctx.strokeRect(w * 0.2, h * 0.2, w * 0.6, h * 0.6);
  },
  quicksilver: (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#F3F4F6");
    g.addColorStop(0.3, "#9CA3AF");
    g.addColorStop(0.5, "#E5E7EB");
    g.addColorStop(0.7, "#6B7280");
    g.addColorStop(1, "#D1D5DB");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.beginPath();
    ctx.ellipse(w * 0.35, h * 0.35, w * 0.2, h * 0.12, -0.5, 0, Math.PI * 2);
    ctx.fill();
  },
  galacticos: (ctx, w, h) => {
    ctx.fillStyle = "#F5F5F5";
    ctx.fillRect(0, 0, w, h);
    const stars = [[0.3, 0.25], [0.7, 0.2], [0.5, 0.5], [0.25, 0.7], [0.75, 0.75]];
    ctx.fillStyle = "#D4AF37";
    for (const [sx, sy] of stars) {
      const cx = w * sx, cy = h * sy, r = h * 0.08;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
        ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = "#A78BFA";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, w * 0.38, 0, Math.PI * 2);
    ctx.stroke();
  },
  shark: (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#475569");
    g.addColorStop(0.5, "#64748B");
    g.addColorStop(1, "#334155");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#EF4444";
    ctx.beginPath();
    ctx.moveTo(w * 0.1, h * 0.4);
    ctx.lineTo(w * 0.9, h * 0.45);
    ctx.lineTo(w * 0.9, h * 0.55);
    ctx.lineTo(w * 0.1, h * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.moveTo(w * 0.55, h * 0.1);
    ctx.lineTo(w * 0.65, h * 0.35);
    ctx.lineTo(w * 0.45, h * 0.35);
    ctx.closePath();
    ctx.fill();
  },
  oceanics: (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#67E8F9");
    g.addColorStop(0.5, "#06B6D4");
    g.addColorStop(1, "#0E7490");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const y = h * (0.3 + i * 0.2);
      for (let x = 0; x <= w; x += 2) {
        ctx.lineTo(x, y + Math.sin((x / w) * Math.PI * 3 + i) * h * 0.08);
      }
      ctx.stroke();
    }
  },
  inferno: (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.7, 0, w * 0.5, h * 0.5, w * 0.6);
    g.addColorStop(0, "#FDE047");
    g.addColorStop(0.3, "#F97316");
    g.addColorStop(0.6, "#DC2626");
    g.addColorStop(1, "#7F1D1D");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#FBBF24";
    ctx.beginPath();
    ctx.moveTo(w * 0.3, h * 0.8);
    ctx.quadraticCurveTo(w * 0.2, h * 0.3, w * 0.4, h * 0.15);
    ctx.quadraticCurveTo(w * 0.35, h * 0.4, w * 0.5, h * 0.2);
    ctx.quadraticCurveTo(w * 0.55, h * 0.45, w * 0.65, h * 0.1);
    ctx.quadraticCurveTo(w * 0.8, h * 0.4, w * 0.7, h * 0.8);
    ctx.closePath();
    ctx.fill();
  },
  freezy: (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * 0.6);
    g.addColorStop(0, "#FFFFFF");
    g.addColorStop(0.5, "#BAE6FD");
    g.addColorStop(1, "#7DD3FC");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#DBEAFE";
    ctx.lineWidth = 2;
    const cx = w * 0.5, cy = h * 0.5;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * w * 0.35, cy + Math.sin(a) * h * 0.35);
      ctx.stroke();
      ctx.beginPath();
      const mx = cx + Math.cos(a) * w * 0.2;
      const my = cy + Math.sin(a) * h * 0.2;
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + Math.cos(a + 0.6) * w * 0.1, my + Math.sin(a + 0.6) * h * 0.1);
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + Math.cos(a - 0.6) * w * 0.1, my + Math.sin(a - 0.6) * h * 0.1);
      ctx.stroke();
    }
  },
  canucks: (ctx, w, h) => {
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(w * 0.3, 0, w * 0.4, h);
    ctx.fillStyle = "#DC2626";
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.2);
    ctx.lineTo(w * 0.55, h * 0.35);
    ctx.lineTo(w * 0.7, h * 0.3);
    ctx.lineTo(w * 0.6, h * 0.45);
    ctx.lineTo(w * 0.75, h * 0.55);
    ctx.lineTo(w * 0.58, h * 0.55);
    ctx.lineTo(w * 0.6, h * 0.7);
    ctx.lineTo(w * 0.5, h * 0.6);
    ctx.lineTo(w * 0.4, h * 0.7);
    ctx.lineTo(w * 0.42, h * 0.55);
    ctx.lineTo(w * 0.25, h * 0.55);
    ctx.lineTo(w * 0.4, h * 0.45);
    ctx.lineTo(w * 0.3, h * 0.3);
    ctx.lineTo(w * 0.45, h * 0.35);
    ctx.closePath();
    ctx.fill();
  },
  crypto: (ctx, w, h) => {
    ctx.fillStyle = "#022C22";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#10B981";
    ctx.font = `bold ${h * 0.12}px monospace`;
    ctx.textBaseline = "top";
    const chars = "01";
    for (let y = 0; y < h; y += h * 0.14) {
      for (let x = 0; x < w; x += w * 0.14) {
        ctx.globalAlpha = 0.2 + Math.random() * 0.5;
        ctx.fillText(chars[Math.floor(Math.random() * 2)], x, y);
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#34D399";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#022C22";
    ctx.font = `bold ${h * 0.22}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("₿", w * 0.5, h * 0.5);
  },
  venom: (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#581C87");
    g.addColorStop(0.5, "#3B0764");
    g.addColorStop(1, "#1E0338");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#4ADE80";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.2, h * 0.8);
    ctx.quadraticCurveTo(w * 0.3, h * 0.2, w * 0.5, h * 0.5);
    ctx.quadraticCurveTo(w * 0.7, h * 0.8, w * 0.8, h * 0.2);
    ctx.stroke();
    ctx.fillStyle = "#4ADE80";
    ctx.beginPath();
    ctx.moveTo(w * 0.8, h * 0.2);
    ctx.lineTo(w * 0.9, h * 0.1);
    ctx.lineTo(w * 0.85, h * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w * 0.85, h * 0.15, 2, 0, Math.PI * 2);
    ctx.fillStyle = "#DC2626";
    ctx.fill();
  },
  matador: (ctx, w, h) => {
    ctx.fillStyle = "#B91C1C";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#FBBF24";
    ctx.beginPath();
    ctx.moveTo(w * 0.2, h * 0.8);
    ctx.quadraticCurveTo(w * 0.1, h * 0.3, w * 0.5, h * 0.15);
    ctx.quadraticCurveTo(w * 0.9, h * 0.3, w * 0.8, h * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#B91C1C";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.55, h * 0.12, 0, Math.PI * 2);
    ctx.fill();
  },
  noir: (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * 0.6);
    g.addColorStop(0, "#374151");
    g.addColorStop(0.5, "#1F2937");
    g.addColorStop(1, "#111827");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#6B7280";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      const y = h * (0.15 + i * 0.18);
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + h * 0.05);
      ctx.stroke();
    }
    ctx.fillStyle = "#9CA3AF";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.08, 0, Math.PI * 2);
    ctx.fill();
  },
  rainbow: (ctx, w, h) => {
    const colors = ["#EF4444", "#F97316", "#EAB308", "#22C55E", "#3B82F6", "#8B5CF6", "#EC4899"];
    const stripeH = h / colors.length;
    colors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(0, i * stripeH, w, stripeH);
    });
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.2, 0, Math.PI * 2);
    ctx.fill();
  },
  chocolate: (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.4, h * 0.4, 0, w * 0.5, h * 0.5, w * 0.6);
    g.addColorStop(0, "#A0522D");
    g.addColorStop(0.5, "#78350F");
    g.addColorStop(1, "#451A03");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#D4A574";
    ctx.lineWidth = 2;
    ctx.strokeRect(w * 0.2, h * 0.2, w * 0.6, h * 0.6);
    ctx.beginPath();
    ctx.moveTo(w * 0.2, h * 0.5);
    ctx.lineTo(w * 0.8, h * 0.5);
    ctx.moveTo(w * 0.5, h * 0.2);
    ctx.lineTo(w * 0.5, h * 0.8);
    ctx.stroke();
    ctx.fillStyle = "#FBBF24";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.08, 0, Math.PI * 2);
    ctx.fill();
  },
  radioactive: (ctx, w, h) => {
    ctx.fillStyle = "#3F6212";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#84CC16";
    const cx = w * 0.5, cy = h * 0.5;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, h * 0.35, a + 0.15, a + Math.PI * 2 / 3 - 0.15);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "#3F6212";
    ctx.beginPath();
    ctx.arc(cx, cy, h * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#84CC16";
    ctx.beginPath();
    ctx.arc(cx, cy, h * 0.07, 0, Math.PI * 2);
    ctx.fill();
  },
  clover: (ctx, w, h) => {
    ctx.fillStyle = "#166534";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#22C55E";
    const cx = w * 0.5, cy = h * 0.45;
    const lr = h * 0.13;
    const offsets = [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]];
    for (const [ox, oy] of offsets) {
      ctx.beginPath();
      ctx.arc(cx + w * ox, cy + h * oy, lr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#166534";
    ctx.fillRect(w * 0.47, h * 0.55, w * 0.06, h * 0.25);
  },
  archangel: (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.3, 0, w * 0.5, h * 0.5, w * 0.6);
    g.addColorStop(0, "#FFFBEB");
    g.addColorStop(0.5, "#FBBF24");
    g.addColorStop(1, "#F59E0B");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.2);
    ctx.quadraticCurveTo(w * 0.1, h * 0.3, w * 0.15, h * 0.7);
    ctx.lineTo(w * 0.5, h * 0.5);
    ctx.lineTo(w * 0.85, h * 0.7);
    ctx.quadraticCurveTo(w * 0.9, h * 0.3, w * 0.5, h * 0.2);
    ctx.fill();
    ctx.fillStyle = "#FBBF24";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.25, h * 0.08, 0, Math.PI * 2);
    ctx.fill();
  },
  reddevils: (ctx, w, h) => {
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#450A0A";
    ctx.beginPath();
    ctx.moveTo(w * 0.3, h * 0.15);
    ctx.quadraticCurveTo(w * 0.35, h * 0.3, w * 0.4, h * 0.35);
    ctx.lineTo(w * 0.35, h * 0.3);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.7, h * 0.15);
    ctx.quadraticCurveTo(w * 0.65, h * 0.3, w * 0.6, h * 0.35);
    ctx.lineTo(w * 0.65, h * 0.3);
    ctx.fill();
    ctx.fillStyle = "#FBBF24";
    ctx.beginPath();
    ctx.moveTo(w * 0.35, h * 0.55);
    ctx.lineTo(w * 0.5, h * 0.45);
    ctx.lineTo(w * 0.65, h * 0.55);
    ctx.lineTo(w * 0.5, h * 0.85);
    ctx.closePath();
    ctx.fill();
  },
  scousers: (ctx, w, h) => {
    ctx.fillStyle = "#0C4A6E";
    ctx.fillRect(0, 0, w, h);
    ctx.font = `bold ${h * 0.5}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#38BDF8";
    ctx.fillText("#", w * 0.5, h * 0.45);
    ctx.fillStyle = "#0EA5E9";
    ctx.fillRect(0, h * 0.78, w, h * 0.04);
    ctx.fillRect(0, h * 0.86, w, h * 0.04);
  },
  orangerangers: (ctx, w, h) => {
    ctx.fillStyle = "#EA580C";
    ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.52;
    ctx.fillStyle = "#F97316";
    ctx.beginPath();
    ctx.arc(cx, cy, h * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FB923C";
    ctx.beginPath();
    ctx.arc(cx, cy, h * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FDBA74";
    ctx.beginPath();
    ctx.arc(cx, cy, h * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#16A34A";
    ctx.beginPath();
    ctx.ellipse(cx + w * 0.05, cy - h * 0.32, w * 0.12, h * 0.06, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#15803D";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - h * 0.2);
    ctx.quadraticCurveTo(cx + w * 0.02, cy - h * 0.35, cx, cy - h * 0.38);
    ctx.stroke();
  },
  vampires: (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#1C1917");
    g.addColorStop(0.5, "#7F1D1D");
    g.addColorStop(1, "#1C1917");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#DC2626";
    ctx.beginPath();
    ctx.moveTo(w * 0.35, h * 0.45);
    ctx.lineTo(w * 0.38, h * 0.65);
    ctx.lineTo(w * 0.41, h * 0.45);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.59, h * 0.45);
    ctx.lineTo(w * 0.62, h * 0.65);
    ctx.lineTo(w * 0.65, h * 0.45);
    ctx.fill();
    ctx.strokeStyle = "#EF4444";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.35, h * 0.2, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();
  },
  gemstones: (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#7C3AED");
    g.addColorStop(0.5, "#A78BFA");
    g.addColorStop(1, "#5B21B6");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.5;
    const s = h * 0.3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s);
    ctx.lineTo(cx + s * 0.8, cy - s * 0.3);
    ctx.lineTo(cx + s * 0.5, cy + s);
    ctx.lineTo(cx - s * 0.5, cy + s);
    ctx.lineTo(cx - s * 0.8, cy - s * 0.3);
    ctx.closePath();
    ctx.fillStyle = "#C4B5FD";
    ctx.fill();
    ctx.strokeStyle = "#DDD6FE";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - s);
    ctx.lineTo(cx, cy + s);
    ctx.moveTo(cx - s * 0.8, cy - s * 0.3);
    ctx.lineTo(cx + s * 0.5, cy + s);
    ctx.moveTo(cx + s * 0.8, cy - s * 0.3);
    ctx.lineTo(cx - s * 0.5, cy + s);
    ctx.strokeStyle = "#A78BFA";
    ctx.lineWidth = 1;
    ctx.stroke();
  },
  greenducks: (ctx, w, h) => {
    ctx.fillStyle = "#22C55E";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#15803D";
    ctx.beginPath();
    ctx.arc(w * 0.45, h * 0.35, h * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.6, w * 0.22, h * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F97316";
    ctx.beginPath();
    ctx.moveTo(w * 0.55, h * 0.33);
    ctx.lineTo(w * 0.72, h * 0.35);
    ctx.lineTo(w * 0.55, h * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(w * 0.48, h * 0.3, h * 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.arc(w * 0.49, h * 0.3, h * 0.02, 0, Math.PI * 2);
    ctx.fill();
  },
  finewines: (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#831843");
    g.addColorStop(1, "#500724");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#F9A8D4";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.45, h * 0.2);
    ctx.lineTo(w * 0.55, h * 0.2);
    ctx.lineTo(w * 0.65, h * 0.45);
    ctx.quadraticCurveTo(w * 0.65, h * 0.6, w * 0.55, h * 0.6);
    ctx.lineTo(w * 0.55, h * 0.75);
    ctx.lineTo(w * 0.65, h * 0.75);
    ctx.lineTo(w * 0.65, h * 0.8);
    ctx.lineTo(w * 0.35, h * 0.8);
    ctx.lineTo(w * 0.35, h * 0.75);
    ctx.lineTo(w * 0.45, h * 0.75);
    ctx.lineTo(w * 0.45, h * 0.6);
    ctx.quadraticCurveTo(w * 0.35, h * 0.6, w * 0.35, h * 0.45);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = "rgba(249,168,212,0.3)";
    ctx.fill();
  },
  musician: (ctx, w, h) => {
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(w * 0.42, h * 0.6, h * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(w * 0.50, h * 0.2, w * 0.04, h * 0.42);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(w * 0.54, h * 0.2);
    ctx.lineTo(w * 0.7, h * 0.25);
    ctx.lineTo(w * 0.7, h * 0.32);
    ctx.lineTo(w * 0.54, h * 0.27);
    ctx.closePath();
    ctx.fill();
  },
  redbulls: (ctx, w, h) => {
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#B91C1C";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.55, h * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FDE047";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.25, h * 0.3);
    ctx.quadraticCurveTo(w * 0.3, h * 0.15, w * 0.4, h * 0.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.75, h * 0.3);
    ctx.quadraticCurveTo(w * 0.7, h * 0.15, w * 0.6, h * 0.35);
    ctx.stroke();
    ctx.fillStyle = "#FDE047";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.55, h * 0.08, 0, Math.PI * 2);
    ctx.fill();
  },
};

const designCanvasCache = new Map<string, HTMLCanvasElement>();

function createDesignCanvas(designId: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = FLAG_SIZE;
  canvas.height = FLAG_SIZE;
  const ctx = canvas.getContext("2d")!;

  ctx.beginPath();
  ctx.arc(FLAG_SIZE / 2, FLAG_SIZE / 2, FLAG_SIZE / 2, 0, Math.PI * 2);
  ctx.clip();

  const drawFn = CLASSIC_DESIGNS[designId];
  if (drawFn) {
    drawFn(ctx, FLAG_SIZE, FLAG_SIZE);
  }

  return canvas;
}

export function getDesignCanvas(designId: string): HTMLCanvasElement | null {
  if (!CLASSIC_DESIGNS[designId]) return null;

  let cached = designCanvasCache.get(designId);
  if (!cached) {
    cached = createDesignCanvas(designId);
    designCanvasCache.set(designId, cached);
  }
  return cached;
}

export function drawFootball(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  const bg = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.3, radius * 0.05, x, y, radius);
  bg.addColorStop(0, "#ffffff");
  bg.addColorStop(0.6, "#f0f0f0");
  bg.addColorStop(1, "#cccccc");
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = "#555";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.clip();

  const pentR = radius * 0.28;
  const pentDist = radius * 0.58;

  function drawPentagon(cx: number, cy: number, r: number, filled: boolean) {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      const px = cx + r * Math.cos(a);
      const py = cy + r * Math.sin(a);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (filled) {
      ctx.fillStyle = "#1a1a1a";
      ctx.fill();
    }
    ctx.strokeStyle = "#555";
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  drawPentagon(x, y, pentR, true);

  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const px = x + pentDist * Math.cos(a);
    const py = y + pentDist * Math.sin(a);
    drawPentagon(px, py, pentR * 0.85, false);
  }

  for (let i = 0; i < 5; i++) {
    const a1 = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const cx1 = x + pentR * Math.cos(a1);
    const cy1 = y + pentR * Math.sin(a1);
    const ex = x + pentDist * Math.cos(a1);
    const ey = y + pentDist * Math.sin(a1);
    ctx.beginPath();
    ctx.moveTo(cx1, cy1);
    ctx.lineTo(ex, ey);
    ctx.strokeStyle = "#555";
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  ctx.restore();
}

export function drawCircularFlag(
  ctx: CanvasRenderingContext2D,
  flagCanvas: HTMLCanvasElement,
  x: number,
  y: number,
  radius: number,
): void {
  const d = radius * 2;
  ctx.drawImage(flagCanvas, x - radius, y - radius, d, d);

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
