/**
 * Siri Message Card – Authentic Apple Intelligence Messages Search Experience (Screenshots 1, 2, 3)
 * 
 * Features:
 * - Seamless morph from Dynamic Island squircle into compact floating glass card
 * - Upper section: Deep obsidian blackout with Siri response heading ("Here, I found the...")
 * - Lower section: Bounce morphing Messages bubble with:
 *     • Circular sender avatar (e.g. "AR" / "MT")
 *     • Authentic green iOS Messages app badge on avatar corner
 *     • Sender name + right-aligned timestamp (e.g. "Alex Rivera", "Thursday")
 *     • Formatted message text ("There's the 3D liquid glass project file for 60frames Studio...")
 * - Spring bounce morphing animation as card reveals
 * - Full Snell's law liquid glass refraction on perimeter and bottom lip
 */

import { getLiquidGlassRenderer } from './liquidGlassRenderer';

export interface SiriMessageCardParams {
  ctx: CanvasRenderingContext2D;
  screenX: number;
  screenY: number;
  screenW: number;
  screenH: number;
  cardProgress: number; // 0.0 -> 1.0 expansion
  textReveal: number;   // 0.0 -> 1.0 text fade
  time?: number;
  headingText?: string;
  senderName?: string;
  senderInitials?: string;
  timestamp?: string;
  messageBody?: string;
  bgImg?: HTMLImageElement | HTMLCanvasElement | null;
  blurRatio?: number;
}

export const DEFAULT_MESSAGES_HEADING =
  "Here, I found the 60frames project file in your messages from Vikas.";

export const DEFAULT_MESSAGES_SENDER = "VIKAS YADAV";
export const DEFAULT_MESSAGES_INITIALS = "VY";
export const DEFAULT_MESSAGES_TIME = "Thursday";
export const DEFAULT_MESSAGES_BODY =
  "Here's the 3D liquid glass project file for 60frames Studio! The passcode is #2027";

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
 * Draws the authentic Apple Messages green app badge with speech bubble
 */
function drawMessagesAppBadge(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius = 9) {
  ctx.save();
  // Green circle
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#34c759';
  ctx.fill();

  // Dark border matching #31312F box for seamless Apple badge cutout
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#31312F';
  ctx.stroke();

  // White Speech Bubble inside
  const bw = radius * 1.05;
  const bh = radius * 0.78;
  const bx = cx - bw / 2;
  const by = cy - bh / 2 - 0.5;
  const br = bh * 0.45;

  ctx.beginPath();
  ctx.fillStyle = '#ffffff';
  // Small rounded oval
  ctx.moveTo(bx + br, by);
  ctx.lineTo(bx + bw - br, by);
  ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + br);
  ctx.lineTo(bx + bw, by + bh - br);
  ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - br, by + bh);
  // Pointer tail at bottom left
  ctx.lineTo(bx + br * 1.1, by + bh);
  ctx.lineTo(bx + br * 0.2, by + bh + radius * 0.32);
  ctx.lineTo(bx + br * 0.65, by + bh - br * 0.2);
  ctx.lineTo(bx + br, by + bh);
  ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - br);
  ctx.lineTo(bx, by + br);
  ctx.quadraticCurveTo(bx, by, bx + br, by);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Wraps text into lines based on maximum width, filling lines completely and appending '...' if overflowing maxLines
 */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';

  for (let i = 0; i < words.length; i++) {
    const candidate = cur ? `${cur} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width > maxWidth && cur) {
      if (lines.length === maxLines - 1) {
        // Last line: test if all remaining words fit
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
          let fitWithEllipsis = cur;
          for (let j = i; j < words.length; j++) {
            const testCand = `${fitWithEllipsis} ${words[j]}`;
            if (ctx.measureText(testCand + '...').width <= maxWidth) {
              fitWithEllipsis = testCand;
            } else {
              break;
            }
          }
          lines.push(fitWithEllipsis.trimEnd() + '...');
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

export function drawSiriMessageCard(params: SiriMessageCardParams) {
  const {
    ctx,
    screenX,
    screenY,
    screenW,
    screenH,
    cardProgress,
    textReveal,
    time = 5.6,
    headingText = DEFAULT_MESSAGES_HEADING,
    senderName = DEFAULT_MESSAGES_SENDER,
    senderInitials = DEFAULT_MESSAGES_INITIALS,
    timestamp = DEFAULT_MESSAGES_TIME,
    messageBody = DEFAULT_MESSAGES_BODY,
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

  // 2. Match the normal answer-card footprint. The screen texture is 2048px
  // high, so the former fixed 228px card compressed Messages into a thin strip.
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

  // Solid black covers heading & message bubble; bottom lip is transparent crystal liquid glass
  const blackoutRatio = 0.86;

  ctx.save();
  // Smoothly blend in card container opacity to eliminate abrupt layer popping
  ctx.globalAlpha = Math.min(1.0, cardProgress * 2.5);

  // 3. Ambient Drop Shadow underneath the Card:
  ctx.save();
  ctx.shadowColor = `rgba(0, 0, 0, ${0.55 * cardProgress})`;
  ctx.shadowBlur = 30 * cardProgress;
  ctx.shadowOffsetY = 16 * cardProgress;
  drawRoundedRect(ctx, curX, curY, curW, curH, curR);
  ctx.fillStyle = `rgba(0, 0, 0, ${0.95 * cardProgress})`;
  ctx.fill();
  ctx.restore();

  // 4. True WebGL Liquid Glass / Snell's Law Refraction:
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

  // 6. Siri Heading Block — arrives normally (smooth fade and gentle slide into place, NO spring bounce):
  if (cardProgress > 0.20) {
    const headT = Math.max(0, Math.min(1.0, (cardProgress - 0.20) / 0.50));
    // Standard cubic ease out for calm, natural arrival:
    const easeOut = 1.0 - Math.pow(1.0 - headT, 3);
    const headSlideY = (1.0 - easeOut) * -10;
    const headOpacity = headT;

    ctx.save();
    ctx.translate(0, headSlideY);
    ctx.globalAlpha = headOpacity;

    const headingX = curX + 22;
    const headingMaxW = curW - 44;
    const headingY = curY + 52 * contentScale; // Baseline of line 1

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

  // 7. Message Capsule — emerges from bottom of answer box and bounces up & down noticeably like morphing (Images 3, 4, 5):
  if (cardProgress > 0.22) {
    // Animation progress: begins as card expands (~5.28s), lasting ~0.88s for rich, visible bounces
    let animT = 0;
    if (typeof time === 'number' && time >= 5.10) {
      animT = Math.max(0, Math.min(1.0, (time - 5.16) / 0.72));
    } else {
      animT = Math.max(0, Math.min(1.0, (cardProgress - 0.20) / 0.80));
    }

    // High-amplitude damped spring physics (2-3 noticeable bounces up & down)
    let currentOffsetY = 0;
    let scaleX = 1.0;
    let scaleY = 1.0;
    const bubbleOpacity = Math.min(1.0, Math.max(0, animT * 6.0));

    if (animT < 1.0) {
      const w = 13.5;
      const decay = 4.8;
      const springT = 1.0 - Math.exp(-decay * animT) * Math.cos(w * animT);

      // Starting offset: starts 65px below rest position (emerging from bottom of outer card)
      const startOffsetY = 65;
      currentOffsetY = (1.0 - springT) * startOffsetY;

      // Elastic squash & stretch morphing during bounce:
      const morphWave = Math.sin(animT * 13.5) * Math.exp(-4.2 * animT);
      const squashFactor = 1.0 - morphWave * 0.12;
      scaleY = squashFactor;
      scaleX = squashFactor < 1.0 ? 2.0 - squashFactor : 1.0 / squashFactor;
    } else {
      currentOffsetY = 0;
      scaleX = 1.0;
      scaleY = 1.0;
    }

    // Gentle hover breathing once settled
    const hoverY = animT >= 1.0 && cardProgress >= 0.98 ? Math.sin((time || 0) * 2.2) * 1.0 : 0;

    // Resting geometry: generous 27px gap below heading, compact 100px height with balanced padding (NO bottom void!)
    const restBubbleY = curY + 130 * contentScale;
    const bMarginX = 16 * contentScale;
    const bW = curW - bMarginX * 2;
    const bH = 112 * contentScale;
    const bX = curX + bMarginX;
    const bY = restBubbleY + currentOffsetY + hoverY;
    const bR = 36 * contentScale; // Smooth Apple pill squircle

    // Outer Card Clipping: ensures capsule emerges strictly from inside the answer box (matching Image 3)
    ctx.save();
    drawRoundedRect(ctx, curX, curY, curW, curH, curR);
    ctx.clip();

    ctx.save();
    // Center-scale for squash/stretch morph
    const bCenterX = bX + bW / 2;
    const bCenterY = bY + bH / 2;
    ctx.translate(bCenterX, bCenterY);
    ctx.scale(scaleX, scaleY);
    ctx.translate(-bCenterX, -bCenterY);

    // Capsule Soft Drop Shadow
    ctx.shadowColor = `rgba(0, 0, 0, ${0.40 * bubbleOpacity})`;
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;

    // Capsule Background: Translucent frosted glassmorphism matching Image 3 (NOT opaque!)
    drawRoundedRect(ctx, bX, bY, bW, bH, bR);
    const bubbleGrad = ctx.createLinearGradient(bX, bY, bX, bY + bH);
    bubbleGrad.addColorStop(0.00, `rgba(88, 88, 85, ${0.46 * bubbleOpacity})`);
    bubbleGrad.addColorStop(0.40, `rgba(62, 62, 60, ${0.38 * bubbleOpacity})`);
    bubbleGrad.addColorStop(1.00, `rgba(45, 45, 43, ${0.32 * bubbleOpacity})`);
    ctx.fillStyle = bubbleGrad;
    ctx.fill();

    // Specular Frosted Glass Perimeter Rim
    const innerGlow = ctx.createLinearGradient(bX, bY, bX, bY + bH);
    innerGlow.addColorStop(0.00, `rgba(255, 255, 255, ${0.24 * bubbleOpacity})`);
    innerGlow.addColorStop(0.35, `rgba(255, 255, 255, ${0.08 * bubbleOpacity})`);
    innerGlow.addColorStop(1.00, `rgba(255, 255, 255, ${0.03 * bubbleOpacity})`);
    ctx.strokeStyle = innerGlow;
    ctx.lineWidth = 1.0;
    ctx.stroke();

    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Inner Content Clip
    drawRoundedRect(ctx, bX, bY, bW, bH, bR);
    ctx.clip();

    // A. Profile Icon (Avatar Circle) — 50px diameter & vertically centered
    const avR = 25 * contentScale; // Clean, elegant avatar matching Image 3
    const avX = bX + 16 * contentScale + avR;
    const avY = bY + bH / 2; // bY + 50

    const avGrad = ctx.createLinearGradient(avX, avY - avR, avX, avY + avR);
    avGrad.addColorStop(0.0, `rgba(138, 142, 154, ${0.90 * bubbleOpacity})`);
    avGrad.addColorStop(1.0, `rgba(98, 102, 114, ${0.90 * bubbleOpacity})`);
    ctx.fillStyle = avGrad;
    ctx.beginPath();
    ctx.arc(avX, avY, avR, 0, Math.PI * 2);
    ctx.fill();

    // Avatar Initials Text
    ctx.font = `600 ${18.5 * contentScale}px ${SF_FONT}`;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.98 * bubbleOpacity})`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((senderInitials || 'VY').toUpperCase(), avX, avY + 1);

    // B. Messages App Icon Badge — overlapping bottom-right corner of avatar
    const badgeCx = avX + avR * 0.70;
    const badgeCy = avY + avR * 0.70;
    drawMessagesAppBadge(ctx, badgeCx, badgeCy, 9.8 * contentScale);

    // C. Sender Name (white, 17.5px bold) — airy breathing room from avatar
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const textStartX = avX + avR + 15 * contentScale;
    const nameY = bY + 32 * contentScale;

    ctx.font = `650 ${17.5 * contentScale}px ${SF_FONT}`;
    ctx.fillStyle = `rgba(255, 255, 255, 0.98)`;
    ctx.fillText(senderName, textStartX, nameY);

    // D. Timestamp — clean, modern, slightly thinner
    const timeX = bX + bW - 18 * contentScale;
    ctx.font = `400 ${15 * contentScale}px ${SF_FONT}`;
    ctx.fillStyle = `rgba(235, 235, 245, ${0.65 * bubbleOpacity})`;
    ctx.textAlign = 'right';
    ctx.fillText(timestamp, timeX, nameY);

    // E. Message Body Text — enlarged font (17.5px) with comfortable 22.5px line-height
    const bodyY = nameY + 23 * contentScale;
    ctx.textAlign = 'left';
    ctx.font = `400 ${17.5 * contentScale}px ${SF_FONT}`;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.92 * bubbleOpacity})`;

    const msgMaxW = bW - (textStartX - bX) - 16 * contentScale;
    const msgLines = wrapText(ctx, messageBody, msgMaxW, 2);
    msgLines.forEach((line, li) => {
      ctx.fillText(line, textStartX, bodyY + li * 22.5 * contentScale);
    });

    ctx.restore(); // restore bubble transform
    ctx.restore(); // restore outer card clip
  }

  ctx.restore();
}
