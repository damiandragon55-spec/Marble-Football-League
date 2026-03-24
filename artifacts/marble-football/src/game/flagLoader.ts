const flagCache = new Map<string, HTMLImageElement>();
const loadingFlags = new Map<string, Promise<HTMLImageElement>>();

function getFlagUrl(countryCode: string): string {
  return `https://flagcdn.com/w80/${countryCode}.png`;
}

export function preloadFlags(countryCodes: string[], onLoaded?: () => void): void {
  const toLoad: Promise<HTMLImageElement>[] = [];

  for (const code of countryCodes) {
    if (flagCache.has(code)) continue;
    toLoad.push(loadFlag(code));
  }

  if (toLoad.length > 0 && onLoaded) {
    Promise.all(toLoad).then(onLoaded);
  }
}

function loadFlag(countryCode: string): Promise<HTMLImageElement> {
  const existing = loadingFlags.get(countryCode);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      flagCache.set(countryCode, img);
      loadingFlags.delete(countryCode);
      resolve(img);
    };
    img.onerror = () => {
      loadingFlags.delete(countryCode);
      resolve(img);
    };
    img.src = getFlagUrl(countryCode);
  });

  loadingFlags.set(countryCode, promise);
  return promise;
}

export function getFlagImage(countryCode: string): HTMLImageElement | null {
  return flagCache.get(countryCode) ?? null;
}

export function drawCircularFlag(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  radius: number,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  const imgAspect = img.naturalWidth / img.naturalHeight;
  let drawW: number;
  let drawH: number;

  if (imgAspect > 1) {
    drawH = radius * 2;
    drawW = drawH * imgAspect;
  } else {
    drawW = radius * 2;
    drawH = drawW / imgAspect;
  }

  ctx.drawImage(img, x - drawW / 2, y - drawH / 2, drawW, drawH);
  ctx.restore();

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(0,0,0,0.3)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
