/**
 * Siri Weather Card – Authentic Apple Intelligence Weather Experience
 * Matching the exact geometry, padding, and layout of the Siri Messages Card:
 * 
 * Design details:
 * - Exact same compact card height and outer geometry as "message" (targetH = 228, targetMarginX = 12, targetR = 56)
 * - Heading: 450 23px SF Pro ("It'll be fantastic weather for your upcoming tennis lesson this Sunday.")
 * - Weather Capsule:
 *     • Same padding and margins as message bubble (margin 16px, width curW - 32, height 100px, radius 28px)
 *     • Rich Apple Weather sky-blue from the top (#006ee6 -> #007aff)
 *     • Dark navy-blue on the right side (#004088 / #004b99) so "Sunny", "H:63° L:52°", and ☀️ are vividly clear!
 *     • Left: "San Francisco ↗" + huge 52px clean "63°"
 *     • Right: Golden sun ☀️ + "Sunny" (semibold) + "H:63° L:52°" with subtle text shadow for maximum contrast
 * - Authentic WebGL liquid glass Snell's law refraction at the bottom lip (blackoutRatio = 0.92)
 */

import { getLiquidGlassRenderer } from './liquidGlassRenderer';

export interface SiriWeatherCardParams {
  ctx: CanvasRenderingContext2D;
  screenX: number;
  screenY: number;
  screenW: number;
  screenH: number;
  cardProgress: number; // 0.0 -> 1.0 expansion
  textReveal: number;   // 0.0 -> 1.0 text fade
  time?: number;
  headingText?: string;
  cityName?: string;
  temperature?: string;
  condition?: string;
  highLow?: string;
  bgImg?: HTMLImageElement | HTMLCanvasElement | null;
  blurRatio?: number;
}

export const DEFAULT_WEATHER_HEADING =
  "It'll be fantastic weather in Varanasi this weekend.";

export const DEFAULT_WEATHER_CITY = "Varanasi, Uttar Pradesh";
export const DEFAULT_WEATHER_TEMP = "29°";
export const DEFAULT_WEATHER_CONDITION = "Sunny";
export const DEFAULT_WEATHER_HIGHLOW = "H:33° L:21°";

const SF_FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, sans-serif';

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
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

/**
 * Draws an authentic Apple-style navigation arrowhead pointing northeast
 */
function drawLocationArrow(ctx: CanvasRenderingContext2D, x: number, y: number, size = 11) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((45 * Math.PI) / 180);

  ctx.beginPath();
  ctx.moveTo(0, -size * 0.72);
  ctx.lineTo(size * 0.44, size * 0.54);
  ctx.lineTo(0, size * 0.26);
  ctx.lineTo(-size * 0.44, size * 0.54);
  ctx.closePath();
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  ctx.restore();
}

/**
 * Draws a radiant golden Apple Weather sun icon
 */
function drawSunIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius = 7.5) {
  ctx.save();

  // Central glowing golden disc
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd60a";
  ctx.fill();

  // 8 radiating sun rays with rounded tips
  const rayLen = 3.6;
  const rayDist = radius + 2.6;
  ctx.lineWidth = 1.9;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#ffd60a";

  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const x1 = cx + Math.cos(angle) * rayDist;
    const y1 = cy + Math.sin(angle) * rayDist;
    const x2 = cx + Math.cos(angle) * (rayDist + rayLen);
    const y2 = cy + Math.sin(angle) * (rayDist + rayLen);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Text wrapping helper that splits lines cleanly
 */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";

  for (let i = 0; i < words.length; i++) {
    const candidate = cur ? `${cur} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width > maxWidth && cur) {
      if (lines.length === maxLines - 1) {
        let lastLine = cur;
        let allFit = true;
        for (let j = i; j < words.length; j++) {
          const testCand = `${lastLine} ${words[j]}`;
          if (ctx.measureText(testCand).width <= maxWidth) {
            lastLine = testCand;
          } else {
            allFit = false;
            break;
          }
        }
        if (allFit) {
          lines.push(lastLine.trimEnd());
        } else {
          lines.push(cur.trimEnd());
        }
        return lines;
      }
      lines.push(cur);
      cur = words[i];
    } else {
      cur = candidate;
    }
  }
  if (cur && lines.length < maxLines) {
    lines.push(cur);
  }
  return lines;
}

export function drawSiriWeatherCard(params: SiriWeatherCardParams) {
  const {
    ctx,
    screenX,
    screenY,
    screenW,
    screenH,
    cardProgress,
    textReveal,
    time = 5.6,
    headingText = DEFAULT_WEATHER_HEADING,
    cityName = DEFAULT_WEATHER_CITY,
    temperature = DEFAULT_WEATHER_TEMP,
    condition = DEFAULT_WEATHER_CONDITION,
    highLow = DEFAULT_WEATHER_HIGHLOW,
    bgImg,
  } = params;

  if (cardProgress <= 0.001) return;

  const scaleX = screenW / 275.0;
  const scaleY = screenH / 567.0;

  // 1. Dynamic Island Source Geometry (Starts seamlessly from Dynamic Island pill):
  const islandW = 80.0 * scaleX;
  const islandH = 23.0 * scaleY;
  const islandX = screenX + (screenW - islandW) / 2;
  const islandY = screenY + (19.5 - 11.5) * scaleY;
  const islandR = islandH / 2;

  // 2. Match the normal answer-card footprint. The previous fixed 228px card
  // was too small for the high-resolution phone texture and compressed Weather.
  const targetMarginX = Math.round(screenW * 0.042);
  const targetW = screenW - targetMarginX * 2;
  const targetH = Math.max(430, Math.min(520, Math.round(screenH * 0.24)));
  const targetX = screenX + targetMarginX;
  const targetY = screenY + (19.5 - 11.5) * scaleY;
  const targetR = 82;
  const contentScale = Math.max(1.15, Math.min(1.3, targetH / 360));

  // Interpolated bounds:
  const curX = islandX + (targetX - islandX) * cardProgress;
  const curY = islandY + (targetY - islandY) * cardProgress;
  const curW = islandW + (targetW - islandW) * cardProgress;
  const curH = islandH + (targetH - islandH) * cardProgress;
  const curR = islandR + (targetR - islandR) * cardProgress;

  // Solid black covers heading & weather capsule; bottom lip is transparent crystal liquid glass
  const blackoutRatio = 0.86;

  ctx.save();
  // Smoothly blend in card container opacity to eliminate abrupt layer popping
  ctx.globalAlpha = Math.min(1.0, cardProgress * 2.5);

  // 3. Ambient Soft Drop Shadow underneath the Card:
  ctx.save();
  ctx.shadowColor = `rgba(0, 0, 0, ${0.55 * cardProgress})`;
  ctx.shadowBlur = 30 * cardProgress;
  ctx.shadowOffsetY = 16 * cardProgress;
  drawRoundedRect(ctx, curX, curY, curW, curH, curR);
  ctx.fillStyle = `rgba(0, 0, 0, ${0.95 * cardProgress})`;
  ctx.fill();
  ctx.restore();

  // 4. True WebGL Liquid Glass / Snell's Law Refraction (same as message card):
  if (bgImg && (bgImg as HTMLImageElement).complete) {
    try {
      const glassRenderer = getLiquidGlassRenderer();
      const glassCanvas = glassRenderer.render(
        bgImg,
        curX - screenX,
        curY - screenY,
        curW,
        curH,
        curR,
        cardProgress,
        screenW,
        screenH,
        blackoutRatio,
        typeof params.blurRatio === 'number' ? params.blurRatio : 0.35
      );
      ctx.save();
      drawRoundedRect(ctx, curX, curY, curW, curH, curR);
      ctx.clip();
      ctx.drawImage(glassCanvas, curX, curY, curW, curH);
      ctx.restore();
    } catch {
      // Fallback below
    }
  } else {
    ctx.save();
    drawRoundedRect(ctx, curX, curY, curW, curH, curR);
    ctx.clip();
    const fallbackGrad = ctx.createLinearGradient(curX, curY, curX, curY + curH);
    fallbackGrad.addColorStop(0.00, `rgba(0, 0, 0, ${1.0 * cardProgress})`);
    fallbackGrad.addColorStop(0.85, `rgba(0, 0, 0, ${1.0 * cardProgress})`);
    fallbackGrad.addColorStop(0.92, `rgba(20, 24, 30, ${0.75 * cardProgress})`);
    fallbackGrad.addColorStop(0.97, `rgba(60, 70, 85, ${0.28 * cardProgress})`);
    fallbackGrad.addColorStop(1.00, `rgba(180, 195, 215, ${0.08 * cardProgress})`);
    ctx.fillStyle = fallbackGrad;
    ctx.fillRect(curX, curY, curW, curH);
    ctx.restore();
  }

  // 5. Specular Rim Sheen on lower edge (silky smooth, zero top line):
  ctx.save();
  drawRoundedRect(ctx, curX, curY, curW, curH, curR);
  const rimGrad = ctx.createLinearGradient(curX, curY, curX, curY + curH);
  rimGrad.addColorStop(0.00, `rgba(255, 255, 255, 0.0)`);
  rimGrad.addColorStop(0.88, `rgba(255, 255, 255, 0.0)`);
  rimGrad.addColorStop(0.94, `rgba(255, 255, 255, ${0.20 * cardProgress})`);
  rimGrad.addColorStop(1.00, `rgba(255, 255, 255, ${0.55 * cardProgress})`);
  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // 6. Siri Heading Block (Same as message card: calm natural arrival):
  if (cardProgress > 0.20) {
    const headT = Math.max(0, Math.min(1.0, (cardProgress - 0.20) / 0.50));
    const easeOut = 1.0 - Math.pow(1.0 - headT, 3);
    const headSlideY = (1.0 - easeOut) * -10;
    const headOpacity = headT;

    ctx.save();
    ctx.translate(0, headSlideY);
    ctx.globalAlpha = headOpacity;

    const headingX = curX + 22;
    const headingMaxW = curW - 44;
    const headingY = curY + 52 * contentScale;

    ctx.font = `450 ${23 * contentScale}px ${SF_FONT}`;
    ctx.fillStyle = `rgba(255, 255, 255, 0.98)`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    const headingLines = wrapText(ctx, headingText, headingMaxW, 2);
    headingLines.forEach((hl, i) => {
      ctx.fillText(hl, headingX, headingY + i * 31 * contentScale);
    });

    ctx.restore();
  }

  // 7. Weather Capsule Widget (Same as message bubble layout: curY + 100):
  if (cardProgress > 0.20) {
    let animT = 0;
    if (typeof time === "number" && time >= 5.1) {
      animT = Math.max(0, Math.min(1.0, (time - 5.14) / 0.52));
    } else {
      animT = Math.max(0, Math.min(1.0, (cardProgress - 0.20) / 0.80));
    }

    // Subtle Apple fluid entry
    const easeOut = 1 - Math.pow(1 - animT, 3.2);
    const bubbleOpacity = Math.max(0, Math.min(1.0, animT * 3.0));
    const bubbleMarginX = 16 * contentScale;
    const bubbleW = curW - bubbleMarginX * 2;
    const bubbleH = 120 * contentScale;
    const bubbleR = 28 * contentScale;

    const restBubbleX = curX + bubbleMarginX;
    const restBubbleY = curY + 128 * contentScale;

    // Organic 10px subtle slide-up morph
    const bubbleY = restBubbleY + (1 - easeOut) * 10;
    const bubbleX = restBubbleX;

    ctx.save();
    ctx.globalAlpha = bubbleOpacity;

    // Drop shadow under the weather capsule
    ctx.save();
    ctx.shadowColor = "rgba(0, 45, 120, 0.35)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    drawRoundedRect(ctx, bubbleX, bubbleY, bubbleW, bubbleH, bubbleR);
    ctx.fillStyle = "rgba(0, 95, 205, 0.95)";
    ctx.fill();
    ctx.restore();

    // Weather Capsule Gradient Fill
    ctx.save();
    drawRoundedRect(ctx, bubbleX, bubbleY, bubbleW, bubbleH, bubbleR);
    ctx.clip();

    // Rich sky blue from the top-left, becoming a deeper dark midnight-blue on the right side
    const skyGrad = ctx.createLinearGradient(
      bubbleX,
      bubbleY,
      bubbleX + bubbleW,
      bubbleY + bubbleH * 0.45
    );
    skyGrad.addColorStop(0.00, "#005ec4"); // Rich deep Apple blue from the top
    skyGrad.addColorStop(0.32, "#0072e5"); // Pure vibrant system blue
    skyGrad.addColorStop(0.64, "#004fa8"); // Rich darker blue
    skyGrad.addColorStop(1.00, "#00326e"); // Deep dark midnight-blue on the right
    ctx.fillStyle = skyGrad;
    ctx.fillRect(bubbleX, bubbleY, bubbleW, bubbleH);

    ctx.restore();

    // Crisp glass perimeter stroke
    ctx.save();
    drawRoundedRect(ctx, bubbleX, bubbleY, bubbleW, bubbleH, bubbleR);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
    ctx.stroke();
    ctx.restore();

    // ─── Capsule Content (Zero text shadow — pure crisp vector typography) ─────
    ctx.save();
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // LEFT SIDE: City + Location Arrow
    const cityX = bubbleX + 18 * contentScale;
    const cityY = bubbleY + 31 * contentScale;
    ctx.font = `420 ${15.5 * contentScale}px ${SF_FONT}`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(cityName, cityX, cityY);

    const cityMetrics = ctx.measureText(cityName);
    drawLocationArrow(ctx, cityX + cityMetrics.width + 9 * contentScale, cityY - 5 * contentScale, 10.5 * contentScale);

    // LEFT SIDE: Giant Temperature (e.g. 29°)
    const tempX = bubbleX + 17 * contentScale;
    const tempY = bubbleY + 91 * contentScale;
    ctx.font = `260 ${52 * contentScale}px ${SF_FONT}`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(temperature, tempX, tempY);

    // RIGHT SIDE: Golden Sun Icon
    const sunX = bubbleX + bubbleW - 38 * contentScale;
    const sunY = bubbleY + 24 * contentScale;
    drawSunIcon(ctx, sunX, sunY, 7.5 * contentScale);

    // RIGHT SIDE: Condition Title (e.g. Sunny) - lighter, thinner, elegant
    const rightEdgeX = bubbleX + bubbleW - 18 * contentScale;
    const condY = bubbleY + 60 * contentScale;
    ctx.font = `420 ${14.5 * contentScale}px ${SF_FONT}`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(condition, rightEdgeX, condY);

    // RIGHT SIDE: High / Low Temperatures (e.g. H:33° L:21°) - thin, crisp
    const hlY = bubbleY + 85 * contentScale;
    ctx.font = `380 ${13 * contentScale}px ${SF_FONT}`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(highLow, rightEdgeX, hlY);

    ctx.restore();
    ctx.restore();
  }

  ctx.restore();
}
