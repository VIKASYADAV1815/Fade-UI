/**
 * Siri Answer Card – Authentic Apple Intelligence Liquid Glass Expansion
 * 
 * Features:
 * - Dynamic Island top alignment with hardware sensor clearance (topPadding ~136px)
 * - Auto-adapting Card Height: tightly wraps around content size with generous liquid glass tail
 * - Authentic Apple Keynote typography, font scaling, and generous side margins
 * - Hanging indents for numbered lists: numbers sit in a subtle translucent gutter,
 *   all lines of the item align cleanly to the text column
 * - Rich Markdown formatting support:
 *     • '**bold text**' anywhere in content
 *     • Automatic bolding for "Title:" colon prefixes in list items
 *     • '# Heading 1' (44px, bold 650)
 *     • '## Heading 2' (40px, bold 650)
 *     • '### Heading 3' (38px, bold 600)
 *     • Body text & list items (37px, regular 400 with 52px line-height)
 * - Auto-adapting Deep Obsidian Blackout: 100% of answer text sits on solid black
 * - Bottom ~14-18% remains crystal-clear transparent liquid glass with Snell's law refraction
 * - Bottom Grabber handle ('—') centered in the transparent liquid glass tail
 * - Persistent view: stays open permanently once answered
 */

import { getLiquidGlassRenderer } from './liquidGlassRenderer';

export interface SiriCardDrawParams {
  ctx: CanvasRenderingContext2D;
  screenX: number;
  screenY: number;
  screenW: number;
  screenH: number;
  cardProgress: number; // 0.0 = compact Dynamic Island, 1.0 = fully expanded
  textReveal: number;   // 0.0 = hidden, 1.0 = fully revealed
  answerText?: string;
  bgImg?: HTMLImageElement | HTMLCanvasElement | null;
  blurRatio?: number;
}

export const DEFAULT_SIRI_ANSWER = `# 60frames Motion Studio

60frames transforms product designs into studio-grade 3D device motion and liquid glass visuals:

1 **Physical Optics:** Real-time Snell's law refraction, chromatic dispersion, and fluid Dynamic Island shaders.

2 **Kinetic Choreography:** Seamless multi-axis 4K camera orbits with HDR studio lighting, liquid glass refractions, and responsive depth...`;

function drawRoundedRectPath(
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

const SF_FONT_FAMILY =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, sans-serif';

function getFont(bold: boolean, size: number): string {
  return `${bold ? 650 : 400} ${size}px ${SF_FONT_FAMILY}`;
}

export interface TextSpan {
  text: string;
  bold: boolean;
  size: number;
}

export interface FormattedLine {
  spans: TextSpan[];
  lineHeight: number;
  badge?: string;
  badgeWidth: number;
  indentWidth: number;
  blockIdx: number;
}

export interface LayoutResult {
  lines: FormattedLine[];
  totalTextHeight: number;
  isTruncated: boolean;
}

/**
 * Parses markdown bold tokens: '**bold words**' or auto-bolds "Title:" prefixes
 */
function parseSpans(text: string, defaultBold: boolean, baseSize: number): TextSpan[] {
  // If text has explicit markdown bold tokens
  if (text.includes('**')) {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    const spans: TextSpan[] = [];
    for (const part of parts) {
      if (!part) continue;
      if (part.startsWith('**') && part.endsWith('**')) {
        spans.push({
          text: part.slice(2, -2),
          bold: true,
          size: baseSize,
        });
      } else {
        spans.push({
          text: part,
          bold: defaultBold,
          size: baseSize,
        });
      }
    }
    return spans;
  }

  // If no markdown stars, check for "Title: " prefix (e.g. "Bryant Park: Start your day...")
  const titleColonMatch = text.match(/^([^:\n]{1,35}:)\s*([\s\S]*)$/);
  if (titleColonMatch) {
    return [
      { text: titleColonMatch[1] + ' ', bold: true, size: baseSize },
      { text: titleColonMatch[2], bold: defaultBold, size: baseSize },
    ];
  }

  return [{ text, bold: defaultBold, size: baseSize }];
}

/**
 * Measures and wraps text with markdown formatting, headers, lists, hanging indents, and graceful truncation
 */
function layoutSiriAnswer(
  ctx: CanvasRenderingContext2D,
  rawText: string,
  contentWidth: number,
  maxAllowedTextH: number
): LayoutResult {
  const blocks = rawText
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  const lines: FormattedLine[] = [];
  let cumulativeH = 0;
  let isTruncated = false;

  for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
    const block = blocks[bIdx];

    // Determine block type and typography
    let baseSize = 42;
    let defaultBold = false;
    let lineHeight = 59 ;
    let badgeText: string | undefined = undefined;
    let textToParse = block;

    if (block.startsWith('# ')) {
      baseSize = 50;
      defaultBold = true;
      lineHeight = 65;
      textToParse = block.slice(2).trim();
    } else if (block.startsWith('## ')) {
      baseSize = 45;
      defaultBold = true;
      lineHeight = 61;
      textToParse = block.slice(3).trim();
    } else if (block.startsWith('### ')) {
      baseSize = 43;
      defaultBold = true;
      lineHeight = 59;
      textToParse = block.slice(4).trim();
    } else {
      // Check for list item / bullet: e.g. "1 ", "1. ", "• ", "- ", "* "
      const listMatch = block.match(/^(\d+[\.\)]?|•|-|\*)\s+([\s\S]+)$/);
      if (listMatch) {
        badgeText = listMatch[1];
        textToParse = listMatch[2].trim();
        baseSize = 42;
        lineHeight = 59;
      } else {
        baseSize = 42;
        lineHeight = 59;
      }
    }

    const badgeWidth = badgeText ? 54 : 0;
    const indentWidth = badgeWidth;
    const availableWidth = contentWidth - indentWidth;

    // Parse bold spans
    const rawSpans = parseSpans(textToParse, defaultBold, baseSize);

    // Flatten into words
    interface WordToken {
      word: string;
      bold: boolean;
      size: number;
    }
    const words: WordToken[] = [];
    rawSpans.forEach((span) => {
      const wordList = span.text.split(/(\s+)/);
      wordList.forEach((w) => {
        if (!w) return;
        words.push({
          word: w,
          bold: span.bold,
          size: span.size,
        });
      });
    });

    // Wrap words into lines
    let curLineSpans: TextSpan[] = [];
    let curLineWidth = 0;
    let isFirstLineOfBlock = true;

    for (let wIdx = 0; wIdx < words.length; wIdx++) {
      const token = words[wIdx];
      // Skip whitespace at start of line
      if (curLineSpans.length === 0 && /^\s+$/.test(token.word)) {
        continue;
      }

      ctx.font = getFont(token.bold, token.size);
      const wWidth = ctx.measureText(token.word).width;

      if (curLineWidth + wWidth > availableWidth && curLineSpans.length > 0) {
        // Line break needed — check if adding another line would exceed max height
        if (cumulativeH + lineHeight * 2 > maxAllowedTextH) {
          const hasMoreAfter = wIdx < words.length - 1;
          if (hasMoreAfter) {
            const lastSpan = curLineSpans[curLineSpans.length - 1];
            if (lastSpan) {
              lastSpan.text = lastSpan.text.trimEnd() + '...';
            }
            lines.push({
              spans: curLineSpans,
              lineHeight,
              badge: isFirstLineOfBlock ? badgeText : undefined,
              badgeWidth,
              indentWidth,
              blockIdx: bIdx,
            });
            cumulativeH += lineHeight;
            isTruncated = true;
            break;
          }
        }

        lines.push({
          spans: curLineSpans,
          lineHeight,
          badge: isFirstLineOfBlock ? badgeText : undefined,
          badgeWidth,
          indentWidth,
          blockIdx: bIdx,
        });
        cumulativeH += lineHeight;
        isFirstLineOfBlock = false;

        curLineSpans = [];
        curLineWidth = 0;

        if (/^\s+$/.test(token.word)) {
          continue;
        }
      }

      // Add word to current line
      const prevSpan = curLineSpans[curLineSpans.length - 1];
      if (prevSpan && prevSpan.bold === token.bold && prevSpan.size === token.size) {
        prevSpan.text += token.word;
      } else {
        curLineSpans.push({
          text: token.word,
          bold: token.bold,
          size: token.size,
        });
      }
      curLineWidth += wWidth;
    }

    if (isTruncated) break;

    // Push trailing line of block
    if (curLineSpans.length > 0) {
      const isLastBlock = bIdx >= blocks.length - 1;
      if (cumulativeH + lineHeight > maxAllowedTextH && !isLastBlock) {
        const lastSpan = curLineSpans[curLineSpans.length - 1];
        if (lastSpan) {
          lastSpan.text = lastSpan.text.trimEnd() + '...';
        }
        lines.push({
          spans: curLineSpans,
          lineHeight,
          badge: isFirstLineOfBlock ? badgeText : undefined,
          badgeWidth,
          indentWidth,
          blockIdx: bIdx,
        });
        cumulativeH += lineHeight;
        isTruncated = true;
        break;
      }

      lines.push({
        spans: curLineSpans,
        lineHeight,
        badge: isFirstLineOfBlock ? badgeText : undefined,
        badgeWidth,
        indentWidth,
        blockIdx: bIdx,
      });
      cumulativeH += lineHeight;
    }

    // Spacing between blocks
    if (bIdx < blocks.length - 1 && !isTruncated) {
      const gap = block.startsWith('# ') ? 20 : 24;
      if (cumulativeH + gap + 40 <= maxAllowedTextH) {
        cumulativeH += gap;
      }
    }
  }

  return {
    lines,
    totalTextHeight: cumulativeH,
    isTruncated,
  };
}

export function drawSiriAnswerCard(params: SiriCardDrawParams) {
  const {
    ctx,
    screenX,
    screenY,
    screenW,
    screenH,
    cardProgress,
    textReveal,
    answerText = DEFAULT_SIRI_ANSWER,
    bgImg,
  } = params;

  if (cardProgress <= 0.001) return;

  const scaleX = screenW / 275.0;
  const scaleY = screenH / 567.0;

  // 1. Calculate Dynamic Geometry & Adaptive Height:
  // Starts seamlessly from the Dynamic Island pill bounds
  const islandW = 80.0 * scaleX;
  const islandH = 23.0 * scaleY;
  const islandX = screenX + (screenW - islandW) / 2;
  const islandY = screenY + (19.5 - 11.5) * scaleY;
  const islandR = islandH / 2;

  // Full-width Apple Answer Card with generous side breathing room matching Keynote
  const targetMarginX = Math.round(screenW * 0.042); // ~40px side margins
  const targetW = screenW - targetMarginX * 2;
  const paddingX = Math.round(screenW * 0.048); // ~46px inner padding
  const contentWidth = targetW - paddingX * 2;

  // Adaptive Card Height: hugs content tightly with generous bottom liquid glass tail
  const topPadding = 104; // Sleek, compact clearance below Dynamic Island
  const bottomTail = 96;  // Generous liquid glass refraction tail with grabber handle
  const minCardH = 340;
  const maxCardH = Math.min(1300, Math.round(screenH * 0.62));

  // Pre-calculate text layout to dynamically size the card
  const layout = layoutSiriAnswer(ctx, answerText, contentWidth, maxCardH - topPadding - bottomTail);

  // Exact target card height computed so text sits on solid black, with glass tail below
  const neededH = topPadding + layout.totalTextHeight + bottomTail;
  const targetH = Math.max(minCardH, Math.min(maxCardH, Math.round(neededH)));

  const targetX = screenX + targetMarginX;
  const targetY = screenY + (19.5 - 11.5) * scaleY; // Aligned flush with Dynamic Island top
  const targetR = 82; // Deep authentic Apple continuous-curvature squircle corner radius

  // Dynamic blackout boundary ratio: all text sits on solid black, bottom tail is crystal liquid glass
  const blackoutRatio = Math.max(0.72, Math.min(0.88, (topPadding + layout.totalTextHeight + 10) / targetH));

  // Smooth interpolated current bounds
  const curX = islandX + (targetX - islandX) * cardProgress;
  const curY = islandY + (targetY - islandY) * cardProgress;
  const curW = islandW + (targetW - islandW) * cardProgress;
  const curH = islandH + (targetH - islandH) * cardProgress;
  const curR = islandR + (targetR - islandR) * cardProgress;

  ctx.save();
  // Smoothly blend in card container opacity to eliminate abrupt layer popping
  ctx.globalAlpha = Math.min(1.0, cardProgress * 2.5);

  // 2. Soft Ambient Drop Shadow underneath the Card
  ctx.save();
  ctx.shadowColor = `rgba(0, 0, 0, ${0.55 * cardProgress})`;
  ctx.shadowBlur = 36 * cardProgress;
  ctx.shadowOffsetY = 18 * cardProgress;
  drawRoundedRectPath(ctx, curX, curY, curW, curH, curR);
  ctx.fillStyle = `rgba(0, 0, 0, ${0.95 * cardProgress})`;
  ctx.fill();
  ctx.restore();

  // 3. True WebGL Liquid Glass Panel with Snell's Law Refraction & Chromatic Dispersion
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
      drawRoundedRectPath(ctx, curX, curY, curW, curH, curR);
      ctx.clip();
      ctx.drawImage(glassCanvas, curX, curY, curW, curH);
      ctx.restore();
    } catch (err) {
      console.warn('LiquidGlass WebGL render error:', err);
    }
  } else {
    ctx.save();
    drawRoundedRectPath(ctx, curX, curY, curW, curH, curR);
    ctx.clip();
    const fallbackGrad = ctx.createLinearGradient(curX, curY, curX, curY + curH);
    fallbackGrad.addColorStop(0.00, `rgba(0, 0, 0, ${1.0 * cardProgress})`);
    fallbackGrad.addColorStop(Math.max(0, blackoutRatio - 0.05), `rgba(0, 0, 0, ${1.0 * cardProgress})`);
    fallbackGrad.addColorStop(Math.min(1.0, blackoutRatio + 0.03), `rgba(18, 22, 28, ${0.80 * cardProgress})`);
    fallbackGrad.addColorStop(Math.min(1.0, blackoutRatio + 0.09), `rgba(45, 55, 70, ${0.28 * cardProgress})`);
    fallbackGrad.addColorStop(1.00, `rgba(180, 195, 215, ${0.08 * cardProgress})`);
    ctx.fillStyle = fallbackGrad;
    ctx.fillRect(curX, curY, curW, curH);
    ctx.restore();
  }

  // 4. Perimeter Snell's Law Specular Glass Rim (Crisp, defined 360° white sharper bezel)
  ctx.save();
  drawRoundedRectPath(ctx, curX, curY, curW, curH, curR);
  const rimGrad = ctx.createLinearGradient(curX, curY, curX, curY + curH);
  rimGrad.addColorStop(0.00, `rgba(255, 255, 255, ${0.38 * cardProgress})`);
  rimGrad.addColorStop(0.40, `rgba(255, 255, 255, ${0.16 * cardProgress})`);
  rimGrad.addColorStop(0.85, `rgba(255, 255, 255, ${0.25 * cardProgress})`);
  rimGrad.addColorStop(1.00, `rgba(255, 255, 255, ${0.60 * cardProgress})`);
  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  // 5. Bottom Grabber Handle ("—") centered in the liquid glass tail
  if (cardProgress > 0.35) {
    const grabberAlpha = Math.min(1.0, (cardProgress - 0.35) / 0.45);
    const grabberW = 68;
    const grabberH = 6;
    const grabberR = 3;
    const grabberX = curX + (curW - grabberW) / 2;
    const grabberY = curY + curH - 22;
    ctx.save();
    drawRoundedRectPath(ctx, grabberX, grabberY, grabberW, grabberH, grabberR);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.55 * grabberAlpha})`;
    ctx.fill();
    ctx.restore();
  }

  // 6. Siri Answer Content (Rendered on 100% deep black with rich markdown styling)
  if (textReveal > 0.01 && cardProgress > 0.75) {
    ctx.save();
    // Safe card interior clip
    drawRoundedRectPath(ctx, curX + 10, curY + 10, curW - 20, curH - 20, curR - 6);
    ctx.clip();
    ctx.textBaseline = "top";
    ctx.textAlign = "left";

    let renderY = curY + topPadding;
    let prevBlockIdx = -1;

    layout.lines.forEach((line, lineIdx) => {
      // Add gap between different blocks
      if (prevBlockIdx !== -1 && line.blockIdx !== prevBlockIdx) {
        renderY += line.badge ? 24 : 20;
      }
      prevBlockIdx = line.blockIdx;

      // Staggered reveal based on line/block index
      const lineStagger = line.blockIdx * 0.12 + (lineIdx % 4) * 0.02;
      const lineProgress = Math.max(0, Math.min(1, (textReveal - lineStagger) / 0.40));
      if (lineProgress <= 0.01) {
        renderY += line.lineHeight;
        return;
      }

      const alpha = lineProgress;
      const offsetY = (1 - lineProgress) * 8;

      // Draw badge if present on first line of block (e.g. "1", "2", "•")
      if (line.badge) {
        ctx.font = getFont(false, 42);
        ctx.fillStyle = `rgba(255, 255, 255, ${0.42 * alpha})`;
        ctx.fillText(line.badge, curX + paddingX, renderY + offsetY);
      }

      // Draw spans with uniform hanging indent for all lines of this block
      let spanX = curX + paddingX + line.indentWidth;
      line.spans.forEach((span) => {
        ctx.font = getFont(span.bold, span.size);
        ctx.fillStyle = `rgba(255, 255, 255, ${(span.bold ? 0.98 : 0.88) * alpha})`;
        ctx.fillText(span.text, spanX, renderY + offsetY);
        spanX += ctx.measureText(span.text).width;
      });

      renderY += line.lineHeight;
    });

    ctx.restore();
  }

  ctx.restore();
}
