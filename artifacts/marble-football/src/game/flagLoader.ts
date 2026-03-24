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
