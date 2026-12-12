import QRCode from "qrcode";

export type FrameStyle = "dark" | "minimal";

export interface QrRenderOptions {
  url: string;
  logoDataUrl: string | null;
  /** Ratio of logo box relative to QR matrix area (0.14 - 0.26). Default 0.21 */
  logoSizeRatio: number;
  /** Adds a crisp white rounded backdrop behind the logo for reliable scanning */
  logoPadding: boolean;
  /** Enables the simple "SCAN ME" frame */
  frameEnabled: boolean;
  /** Visual variant of the "SCAN ME" frame */
  frameStyle: FrameStyle;
}

export interface QrGeometry {
  totalWidth: number;
  totalHeight: number;
  qrOuterX: number;
  qrOuterY: number;
  qrOuterSize: number;
  matrixOriginX: number;
  matrixOriginY: number;
  matrixDrawSize: number;
  moduleCount: number;
  moduleSize: number;
  version: number;
  frameRadius: number;
  innerCardRadius: number;
  footerY: number;
  footerHeight: number;
  logoBoxSize: number;
  logoBoxX: number;
  logoBoxY: number;
  logoPadPx: number;
}

export interface QrSvgResult {
  svg: string;
  geometry: QrGeometry;
}

const INK_COLOR = "#231710";
const WHITE_COLOR = "#FFFFFF";
const QUIET_ZONE_MODULES = 4;
const BASE_QR_OUTER_SIZE = 440;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function createQrMatrix(url: string) {
  return QRCode.create(url, { errorCorrectionLevel: "H" });
}

export function computeQrGeometry(
  moduleCount: number,
  version: number,
  options: Pick<QrRenderOptions, "frameEnabled" | "logoSizeRatio">
): QrGeometry {
  const qrOuterSize = BASE_QR_OUTER_SIZE;
  const totalModulesWithQuietZone = moduleCount + QUIET_ZONE_MODULES * 2;
  const moduleSize = qrOuterSize / totalModulesWithQuietZone;
  const matrixDrawSize = moduleCount * moduleSize;

  const framePadding = options.frameEnabled ? 24 : 0;
  const footerHeight = options.frameEnabled ? 72 : 0;

  const totalWidth = qrOuterSize + framePadding * 2;
  const totalHeight = qrOuterSize + framePadding * 2 + footerHeight;

  const qrOuterX = framePadding;
  const qrOuterY = framePadding;
  const matrixOriginX = qrOuterX + QUIET_ZONE_MODULES * moduleSize;
  const matrixOriginY = qrOuterY + QUIET_ZONE_MODULES * moduleSize;

  const clampedRatio = clamp(options.logoSizeRatio, 0.14, 0.26);
  const logoBoxSize = matrixDrawSize * clampedRatio;
  const logoBoxX = matrixOriginX + (matrixDrawSize - logoBoxSize) / 2;
  const logoBoxY = matrixOriginY + (matrixDrawSize - logoBoxSize) / 2;
  const logoPadPx = Math.max(6, logoBoxSize * 0.12);

  return {
    totalWidth,
    totalHeight,
    qrOuterX,
    qrOuterY,
    qrOuterSize,
    matrixOriginX,
    matrixOriginY,
    matrixDrawSize,
    moduleCount,
    moduleSize,
    version,
    frameRadius: 28,
    innerCardRadius: 16,
    footerY: qrOuterY + qrOuterSize + (options.frameEnabled ? 12 : 0),
    footerHeight,
    logoBoxSize,
    logoBoxX,
    logoBoxY,
    logoPadPx,
  };
}

/**
 * Generates an exact vector SVG of the static QR code, including optional
 * centered logo and "SCAN ME" frame.
 */
export function buildQrSvg(options: QrRenderOptions): QrSvgResult {
  const qr = createQrMatrix(options.url);
  const moduleCount = qr.modules.size;
  const geo = computeQrGeometry(moduleCount, qr.version, options);

  // Build a single crisp SVG path for all dark modules
  // Slight 0.02 overlap avoids anti-aliasing hairline seams between adjacent modules
  const mSize = geo.moduleSize;
  const drawSize = mSize + 0.02;
  const pathCommands: string[] = [];

  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (qr.modules.get(row, col)) {
        const x = (geo.matrixOriginX + col * mSize).toFixed(2);
        const y = (geo.matrixOriginY + row * mSize).toFixed(2);
        const s = drawSize.toFixed(2);
        pathCommands.push(`M${x} ${y}h${s}v${s}h-${s}Z`);
      }
    }
  }

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${geo.totalWidth} ${geo.totalHeight}" width="${geo.totalWidth}" height="${geo.totalHeight}" shape-rendering="geometricPrecision">`
  );

  if (options.frameEnabled) {
    if (options.frameStyle === "dark") {
      // Classic dark outer frame + crisp white inner QR card
      parts.push(
        `<rect x="0" y="0" width="${geo.totalWidth}" height="${geo.totalHeight}" rx="${geo.frameRadius}" fill="${INK_COLOR}" />`
      );
      parts.push(
        `<rect x="${geo.qrOuterX}" y="${geo.qrOuterY}" width="${geo.qrOuterSize}" height="${geo.qrOuterSize}" rx="${geo.innerCardRadius}" fill="${WHITE_COLOR}" />`
      );
    } else {
      // Minimal outline frame
      parts.push(
        `<rect x="2" y="2" width="${geo.totalWidth - 4}" height="${geo.totalHeight - 4}" rx="${geo.frameRadius}" fill="${WHITE_COLOR}" stroke="${INK_COLOR}" stroke-width="4" />`
      );
      parts.push(
        `<line x1="${geo.qrOuterX}" y1="${geo.qrOuterY + geo.qrOuterSize + 10}" x2="${geo.qrOuterX + geo.qrOuterSize}" y2="${geo.qrOuterY + geo.qrOuterSize + 10}" stroke="#E3DBD0" stroke-width="2" />`
      );
    }
  } else {
    // Plain white background with ISO quiet zone
    parts.push(
      `<rect x="0" y="0" width="${geo.totalWidth}" height="${geo.totalHeight}" fill="${WHITE_COLOR}" />`
    );
  }

  // QR Modules path
  parts.push(`<path d="${pathCommands.join("")}" fill="${INK_COLOR}" />`);

  // Optional centered logo
  if (options.logoDataUrl) {
    const bgX = geo.logoBoxX - geo.logoPadPx;
    const bgY = geo.logoBoxY - geo.logoPadPx;
    const bgSize = geo.logoBoxSize + geo.logoPadPx * 2;
    const bgRadius = Math.max(8, bgSize * 0.16);

    if (options.logoPadding) {
      parts.push(
        `<rect x="${bgX.toFixed(2)}" y="${bgY.toFixed(2)}" width="${bgSize.toFixed(2)}" height="${bgSize.toFixed(2)}" rx="${bgRadius.toFixed(2)}" fill="${WHITE_COLOR}" />`
      );
    }

    const clipId = "qr-logo-clip";
    const imgRadius = Math.max(4, geo.logoBoxSize * 0.12);
    parts.push(
      `<defs><clipPath id="${clipId}"><rect x="${geo.logoBoxX.toFixed(2)}" y="${geo.logoBoxY.toFixed(2)}" width="${geo.logoBoxSize.toFixed(2)}" height="${geo.logoBoxSize.toFixed(2)}" rx="${imgRadius.toFixed(2)}" /></clipPath></defs>`
    );
    parts.push(
      `<image href="${escapeXml(options.logoDataUrl)}" x="${geo.logoBoxX.toFixed(2)}" y="${geo.logoBoxY.toFixed(2)}" width="${geo.logoBoxSize.toFixed(2)}" height="${geo.logoBoxSize.toFixed(2)}" preserveAspectRatio="xMidYMid meet" clip-path="url(#${clipId})" />`
    );
  }

  // Optional "SCAN ME" label in frame footer
  if (options.frameEnabled) {
    const textColor = options.frameStyle === "dark" ? WHITE_COLOR : INK_COLOR;
    const textX = geo.totalWidth / 2;
    const textY = geo.qrOuterY + geo.qrOuterSize + geo.footerHeight / 2 + 13;

    parts.push(
      `<text x="${textX}" y="${textY}" text-anchor="middle" fill="${textColor}" font-family="Plus Jakarta Sans, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="30" font-weight="800" letter-spacing="5">SCAN ME</text>`
    );
  }

  parts.push("</svg>");

  return {
    svg: parts.join(""),
    geometry: geo,
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Gagal memuat gambar logo."));
    img.src = src;
  });
}

/**
 * Renders the exact same QR geometry directly onto an HTML5 Canvas at high
 * resolution and returns a PNG Blob suitable for download or clipboard copy.
 */
export async function renderQrToPngBlob(
  options: QrRenderOptions,
  targetWidth = 1200
): Promise<Blob> {
  const qr = createQrMatrix(options.url);
  const moduleCount = qr.modules.size;
  const geo = computeQrGeometry(moduleCount, qr.version, options);

  const scale = targetWidth / geo.totalWidth;
  const canvasWidth = Math.round(geo.totalWidth * scale);
  const canvasHeight = Math.round(geo.totalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D tidak tersedia di browser ini.");
  }

  ctx.save();
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  if (options.frameEnabled) {
    if (options.frameStyle === "dark") {
      drawRoundedRect(ctx, 0, 0, geo.totalWidth, geo.totalHeight, geo.frameRadius);
      ctx.fillStyle = INK_COLOR;
      ctx.fill();

      drawRoundedRect(
        ctx,
        geo.qrOuterX,
        geo.qrOuterY,
        geo.qrOuterSize,
        geo.qrOuterSize,
        geo.innerCardRadius
      );
      ctx.fillStyle = WHITE_COLOR;
      ctx.fill();
    } else {
      drawRoundedRect(
        ctx,
        2,
        2,
        geo.totalWidth - 4,
        geo.totalHeight - 4,
        geo.frameRadius
      );
      ctx.fillStyle = WHITE_COLOR;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK_COLOR;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(geo.qrOuterX, geo.qrOuterY + geo.qrOuterSize + 10);
      ctx.lineTo(geo.qrOuterX + geo.qrOuterSize, geo.qrOuterY + geo.qrOuterSize + 10);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#E3DBD0";
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = WHITE_COLOR;
    ctx.fillRect(0, 0, geo.totalWidth, geo.totalHeight);
  }

  // Draw QR modules
  ctx.fillStyle = INK_COLOR;
  const mSize = geo.moduleSize;
  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (qr.modules.get(row, col)) {
        const x = geo.matrixOriginX + col * mSize;
        const y = geo.matrixOriginY + row * mSize;
        ctx.fillRect(x, y, mSize + 0.08, mSize + 0.08);
      }
    }
  }

  // Draw optional logo
  if (options.logoDataUrl) {
    const img = await loadImage(options.logoDataUrl);

    if (options.logoPadding) {
      const bgX = geo.logoBoxX - geo.logoPadPx;
      const bgY = geo.logoBoxY - geo.logoPadPx;
      const bgSize = geo.logoBoxSize + geo.logoPadPx * 2;
      const bgRadius = Math.max(8, bgSize * 0.16);
      drawRoundedRect(ctx, bgX, bgY, bgSize, bgSize, bgRadius);
      ctx.fillStyle = WHITE_COLOR;
      ctx.fill();
    }

    // Preserve aspect ratio within logoBoxSize
    const imgRatio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
    let drawW = geo.logoBoxSize;
    let drawH = geo.logoBoxSize;
    if (imgRatio > 1) {
      drawH = geo.logoBoxSize / imgRatio;
    } else if (imgRatio < 1) {
      drawW = geo.logoBoxSize * imgRatio;
    }
    const drawX = geo.logoBoxX + (geo.logoBoxSize - drawW) / 2;
    const drawY = geo.logoBoxY + (geo.logoBoxSize - drawH) / 2;

    const imgRadius = Math.max(4, geo.logoBoxSize * 0.12);
    ctx.save();
    drawRoundedRect(ctx, geo.logoBoxX, geo.logoBoxY, geo.logoBoxSize, geo.logoBoxSize, imgRadius);
    ctx.clip();
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  // Draw optional "SCAN ME" label
  if (options.frameEnabled) {
    ctx.fillStyle = options.frameStyle === "dark" ? WHITE_COLOR : INK_COLOR;
    ctx.font = '800 30px "Plus Jakarta Sans", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Manual letter spacing for universal Canvas support across all browsers
    const label = "SCAN ME";
    const spacing = 5;
    const chars = label.split("");
    const charWidths = chars.map((c) => ctx.measureText(c).width);
    const totalTextWidth =
      charWidths.reduce((sum, w) => sum + w, 0) + spacing * (chars.length - 1);

    let cursorX = geo.totalWidth / 2 - totalTextWidth / 2;
    const textY = geo.qrOuterY + geo.qrOuterSize + geo.footerHeight / 2 + 4;

    chars.forEach((ch, idx) => {
      ctx.fillText(ch, cursorX + charWidths[idx] / 2, textY);
      cursorX += charWidths[idx] + spacing;
    });
  }

  ctx.restore();

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("Gagal menghasilkan file PNG."));
      }
    }, "image/png");
  });
}

export function buildDownloadFilename(url: string, ext: "png" | "svg"): string {
  try {
    const parsed = new URL(url);
    const hostSlug = (parsed.hostname || parsed.protocol.replace(":", ""))
      .replace(/^www\./, "")
      .replace(/[^a-z0-9-]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32);
    return `qr-${hostSlug || "msync"}.${ext}`;
  } catch {
    return `qr-msync.${ext}`;
  }
}
