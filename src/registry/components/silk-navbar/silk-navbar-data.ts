/**
 * Editorial Product Mega-Menu Data, Bespoke Monochrome Product Icons & 2x HiDPI Painter
 * Paints the 2-column SilkNavbar dropdown with product-accurate line icons, strict text
 * clamping (zero overflow), and tightly inset studio product photography.
 */

export type NavIconKind =
  | "sneaker"
  | "court"
  | "trail"
  | "backpack"
  | "duffel"
  | "sling"
  | "headphones"
  | "flask"
  | "care";

export interface SilkNavLink {
  id: string;
  title: string;
  description: string;
  icon: NavIconKind;
  href?: string;
}

export interface SilkNavFeatured {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  href?: string;
}

export interface SilkNavSection {
  id: string;
  label: string;
  links: SilkNavLink[];
  featured: SilkNavFeatured;
}

export const DEFAULT_SILK_NAV_SECTIONS: SilkNavSection[] = [
  {
    id: "footwear",
    label: "Footwear",
    links: [
      {
        id: "cloud-runner",
        title: "Aero Runner 01",
        description: "Bone mesh & sculpted foam",
        icon: "sneaker",
      },
      {
        id: "court-low",
        title: "Studio Court Low",
        description: "Italian suede daily trainer",
        icon: "court",
      },
      {
        id: "trail-knit",
        title: "All-Weather Trail",
        description: "Waterproof knit & grip lug",
        icon: "trail",
      },
    ],
    featured: {
      id: "featured-footwear",
      eyebrow: "New Drop",
      title: "Aero Runner Bone",
      subtitle: "Ultralight everyday silhouette · $185",
      image: "/images/navbar/footwear.jpg",
    },
  },
  {
    id: "bags",
    label: "Bags",
    links: [
      {
        id: "commuter-pack",
        title: "Transit Pack 22L",
        description: "Ballistic nylon & 16\" sleeve",
        icon: "backpack",
      },
      {
        id: "weekender-duffel",
        title: "Studio Weekender",
        description: "Carry-on cabin duffel tote",
        icon: "duffel",
      },
      {
        id: "crossbody-sling",
        title: "Everyday Sling",
        description: "Magnetic titanium clasp",
        icon: "sling",
      },
    ],
    featured: {
      id: "featured-bags",
      eyebrow: "Bestseller",
      title: "Obsidian Transit Pack",
      subtitle: "Ballistic nylon & titanium · $240",
      image: "/images/navbar/bags.jpg",
    },
  },
  {
    id: "objects",
    label: "Objects",
    links: [
      {
        id: "titanium-audio",
        title: "Acoustic Over-Ear",
        description: "Natural titanium spatial ANC",
        icon: "headphones",
      },
      {
        id: "ceramic-vessel",
        title: "Stone Travel Flask",
        description: "Ceramic-lined 500ml vessel",
        icon: "flask",
      },
      {
        id: "care-kit",
        title: "Garment & Shoe Care",
        description: "Cedar brush & mist kit",
        icon: "care",
      },
    ],
    featured: {
      id: "featured-objects",
      eyebrow: "Edition 04",
      title: "Titanium Carry Set",
      subtitle: "Precision audio & ceramic · $390",
      image: "/images/navbar/objects.jpg",
    },
  },
];

// Tight concentric edge spacing (8px inset, 10px card radius vs 14px silk outer radius)
export const MEGA_W = 568;
export const MEGA_H = 232;
export const MEGA_PAD = 8;
export const MEGA_LEFT_W = 294;
export const MEGA_ROW_H = 72;
export const MEGA_CARD_X = MEGA_PAD + MEGA_LEFT_W + 10;
export const MEGA_CARD_Y = 8;
export const MEGA_CARD_W = MEGA_W - MEGA_CARD_X - 8;
export const MEGA_CARD_H = MEGA_H - 16;

/** Draws crisp bespoke monochrome product silhouettes in a 16x16 coordinate box */
function drawProductIcon(
  ctx: CanvasRenderingContext2D,
  kind: NavIconKind,
  x: number,
  y: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.55;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.fillStyle = "none";

  ctx.beginPath();
  if (kind === "sneaker") {
    // Minimalist running shoe side profile
    ctx.moveTo(1.5, 11.5);
    ctx.lineTo(14.5, 11.5);
    ctx.quadraticCurveTo(15, 9.2, 12.6, 8.6);
    ctx.lineTo(9.4, 7.2);
    ctx.lineTo(6.6, 4.5);
    ctx.quadraticCurveTo(5.6, 5.8, 3.8, 5.8);
    ctx.lineTo(2.4, 4.8);
    ctx.quadraticCurveTo(1.5, 7.6, 1.5, 11.5);
    ctx.moveTo(2.2, 13);
    ctx.lineTo(14.2, 13);
  } else if (kind === "court") {
    // Clean low-top court trainer profile
    ctx.moveTo(1.8, 12);
    ctx.lineTo(14.4, 12);
    ctx.quadraticCurveTo(14.6, 9.8, 12.4, 9.2);
    ctx.lineTo(8.5, 8);
    ctx.lineTo(6.2, 5.4);
    ctx.lineTo(2.4, 5.8);
    ctx.lineTo(1.8, 12);
    ctx.moveTo(7.4, 7.4);
    ctx.lineTo(8.4, 6.6);
    ctx.moveTo(9, 8.3);
    ctx.lineTo(10, 7.6);
  } else if (kind === "trail") {
    // Mountain ridge & trail tread icon
    ctx.moveTo(1.5, 12.5);
    ctx.lineTo(6.2, 4.5);
    ctx.lineTo(9.4, 9.6);
    ctx.lineTo(11.4, 6.8);
    ctx.lineTo(14.6, 12.5);
    ctx.closePath();
  } else if (kind === "backpack") {
    // Minimal commuter backpack
    ctx.roundRect(3.2, 4.2, 9.6, 10.2, 2.6);
    ctx.moveTo(5.8, 4.2);
    ctx.quadraticCurveTo(8, 1.6, 10.2, 4.2);
    ctx.moveTo(3.6, 9.6);
    ctx.lineTo(12.4, 9.6);
    ctx.moveTo(6.8, 11.4);
    ctx.lineTo(9.2, 11.4);
  } else if (kind === "duffel") {
    // Carry-on weekender tote / duffel
    ctx.roundRect(2, 5.8, 12, 8, 2.2);
    ctx.moveTo(5.4, 5.8);
    ctx.quadraticCurveTo(8, 2.2, 10.6, 5.8);
    ctx.moveTo(5.4, 5.8);
    ctx.lineTo(5.4, 13.8);
    ctx.moveTo(10.6, 5.8);
    ctx.lineTo(10.6, 13.8);
  } else if (kind === "sling") {
    // Crossbody everyday sling bag
    ctx.moveTo(2.4, 3.2);
    ctx.lineTo(13.6, 12.8);
    ctx.roundRect(4.4, 6.4, 7.6, 5.4, 2);
  } else if (kind === "headphones") {
    // Minimal over-ear headphones
    ctx.arc(8, 8.2, 5.4, Math.PI, 0, false);
    ctx.roundRect(2.2, 8.2, 2.6, 4.8, 1.2);
    ctx.roundRect(11.2, 8.2, 2.6, 4.8, 1.2);
  } else if (kind === "flask") {
    // Minimal thermal travel flask
    ctx.roundRect(5, 4.6, 6, 9.8, 1.8);
    ctx.roundRect(6.2, 2, 3.6, 2.6, 0.8);
    ctx.moveTo(5.2, 8.2);
    ctx.lineTo(10.8, 8.2);
  } else {
    // Botanical droplet / garment care
    ctx.moveTo(8, 2.2);
    ctx.bezierCurveTo(11.6, 6.4, 12.4, 8.8, 12.4, 10.2);
    ctx.arc(8, 10.2, 4.4, 0, Math.PI, false);
    ctx.bezierCurveTo(3.6, 8.8, 4.4, 6.4, 8, 2.2);
    ctx.closePath();
  }
  ctx.stroke();
  ctx.restore();
}

function drawTruncatedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number
) {
  if (ctx.measureText(text).width <= maxWidth) {
    ctx.fillText(text, x, y);
    return;
  }
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  ctx.fillText(`${out}…`, x, y);
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = x + (w - dw) * 0.5;
  const dy = y + (h - dh) * 0.5;
  ctx.drawImage(img, dx, dy, dw, dh);
}

export function paintMegaMenuTexture(
  texCanvas: HTMLCanvasElement,
  section: SilkNavSection,
  hoveredTarget: { type: "link"; index: number } | { type: "featured" } | null,
  loadedImages: Map<string, HTMLImageElement>,
  isDark: boolean
): void {
  const scale = 2;
  const pxW = Math.round(MEGA_W * scale);
  const pxH = Math.round(MEGA_H * scale);
  if (texCanvas.width !== pxW || texCanvas.height !== pxH) {
    texCanvas.width = pxW;
    texCanvas.height = pxH;
  }

  const ctx = texCanvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, MEGA_W, MEGA_H);

  // Borderless frosted dock-silk base matching the navbar trigger
  const bg = ctx.createLinearGradient(0, 0, 0, MEGA_H);
  if (isDark) {
    bg.addColorStop(0, "rgba(25, 25, 32, 0.96)");
    bg.addColorStop(1, "rgba(19, 19, 25, 0.97)");
  } else {
    bg.addColorStop(0, "rgba(235, 237, 243, 0.93)");
    bg.addColorStop(0.55, "rgba(231, 233, 240, 0.95)");
    bg.addColorStop(1, "rgba(226, 229, 236, 0.96)");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, MEGA_W, MEGA_H);

  const fontBase =
    'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

  // 1. Left Column: Navigation Links (strict width clamp -> zero text leak!)
  for (let i = 0; i < section.links.length; i++) {
    const link = section.links[i];
    const rowY = MEGA_PAD + i * MEGA_ROW_H;
    const isHov = hoveredTarget?.type === "link" && hoveredTarget.index === i;

    const pillX = MEGA_PAD;
    const pillW = MEGA_LEFT_W;

    if (isHov) {
      ctx.beginPath();
      ctx.roundRect(pillX, rowY + 3, pillW, MEGA_ROW_H - 6, 10);
      ctx.fillStyle = isDark
        ? "rgba(255, 255, 255, 0.085)"
        : "rgba(255, 255, 255, 0.78)";
      ctx.fill();
    }

    // Quiet monochrome matte icon tile
    const tileX = pillX + 10;
    const tileY = rowY + 18;
    ctx.beginPath();
    ctx.roundRect(tileX, tileY, 34, 34, 9);
    ctx.fillStyle = isDark
      ? isHov
        ? "rgba(255,255,255,0.10)"
        : "rgba(255,255,255,0.055)"
      : isHov
        ? "rgba(226,228,234,0.65)"
        : "rgba(255,255,255,0.62)";
    ctx.fill();

    const iconInk = isDark
      ? isHov
        ? "#fafafa"
        : "#c4c4cc"
      : isHov
        ? "#09090b"
        : "#27272a";
    drawProductIcon(ctx, link.icon, tileX + 9, tileY + 9, iconInk);

    // Title + Description strictly clamped inside pill width before the hover arrow
    const tx = tileX + 45;
    const maxTextW = pillX + pillW - tx - (isHov ? 28 : 14);
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `500 13px ${fontBase}`;
    ctx.fillStyle = isDark ? "#f4f4f6" : "#111114";
    drawTruncatedText(ctx, link.title, tx, rowY + 27, maxTextW);

    ctx.font = `400 11.5px ${fontBase}`;
    ctx.fillStyle = isDark ? "#838392" : "#646975";
    drawTruncatedText(ctx, link.description, tx, rowY + 45, maxTextW);

    if (isHov) {
      const ax = pillX + pillW - 14;
      const ay = rowY + 35;
      ctx.save();
      ctx.strokeStyle = isDark ? "#d4d4d8" : "#27272a";
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(ax - 5, ay);
      ctx.lineTo(ax + 2, ay);
      ctx.moveTo(ax - 1, ay - 3.5);
      ctx.lineTo(ax + 2.5, ay);
      ctx.lineTo(ax - 1, ay + 3.5);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 2. Right Column: Concentric Tightly-Inset Studio Product Photo Card (8px edge gap, 10px radius)
  const feat = section.featured;
  const isFeatHov = hoveredTarget?.type === "featured";
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(MEGA_CARD_X, MEGA_CARD_Y, MEGA_CARD_W, MEGA_CARD_H, 10);
  ctx.clip();

  const img = loadedImages.get(feat.image);
  if (img && img.complete && img.naturalWidth > 0) {
    const zoom = isFeatHov ? 1.045 : 1.0;
    const zw = MEGA_CARD_W * zoom;
    const zh = MEGA_CARD_H * zoom;
    const zx = MEGA_CARD_X - (zw - MEGA_CARD_W) * 0.5;
    const zy = MEGA_CARD_Y - (zh - MEGA_CARD_H) * 0.5;
    drawCoverImage(ctx, img, zx, zy, zw, zh);
  } else {
    const fallbackGrad = ctx.createLinearGradient(
      MEGA_CARD_X,
      MEGA_CARD_Y,
      MEGA_CARD_X + MEGA_CARD_W,
      MEGA_CARD_Y + MEGA_CARD_H
    );
    fallbackGrad.addColorStop(0, "#d8d6d0");
    fallbackGrad.addColorStop(1, "#c2bfb7");
    ctx.fillStyle = fallbackGrad;
    ctx.fillRect(MEGA_CARD_X, MEGA_CARD_Y, MEGA_CARD_W, MEGA_CARD_H);
  }

  const scrim = ctx.createLinearGradient(
    0,
    MEGA_CARD_Y + MEGA_CARD_H * 0.44,
    0,
    MEGA_CARD_Y + MEGA_CARD_H
  );
  scrim.addColorStop(0, "rgba(12,13,18,0.0)");
  scrim.addColorStop(0.62, "rgba(12,13,18,0.44)");
  scrim.addColorStop(1, "rgba(12,13,18,0.82)");
  ctx.fillStyle = scrim;
  ctx.fillRect(MEGA_CARD_X, MEGA_CARD_Y, MEGA_CARD_W, MEGA_CARD_H);

  ctx.font = `500 10px ${fontBase}`;
  const pillW = ctx.measureText(feat.eyebrow).width + 16;
  ctx.beginPath();
  ctx.roundRect(MEGA_CARD_X + 12, MEGA_CARD_Y + 12, pillW, 20, 10);
  ctx.fillStyle = "rgba(15, 17, 24, 0.44)";
  ctx.fill();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.fillText(feat.eyebrow, MEGA_CARD_X + 20, MEGA_CARD_Y + 22);

  const cardTextMax = MEGA_CARD_W - 26;
  ctx.font = `600 13.5px ${fontBase}`;
  ctx.fillStyle = "#ffffff";
  drawTruncatedText(
    ctx,
    feat.title,
    MEGA_CARD_X + 13,
    MEGA_CARD_Y + MEGA_CARD_H - 33,
    cardTextMax
  );

  ctx.font = `400 11px ${fontBase}`;
  ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
  drawTruncatedText(
    ctx,
    feat.subtitle,
    MEGA_CARD_X + 13,
    MEGA_CARD_Y + MEGA_CARD_H - 16,
    cardTextMax
  );

  if (isFeatHov) {
    ctx.beginPath();
    ctx.roundRect(
      MEGA_CARD_X + 0.75,
      MEGA_CARD_Y + 0.75,
      MEGA_CARD_W - 1.5,
      MEGA_CARD_H - 1.5,
      9.5
    );
    ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}
