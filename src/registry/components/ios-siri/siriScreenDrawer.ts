/**
 * Siri Screen Drawer – composites:
 *   1. Authentic iOS 27 Wallpaper (defaults to /ios-siri-animation-main/assets/bg-3.png with iOS 27 widgets)
 *   2. Pure geometric soft-light drop shadow
 *   3. Snell's Law liquid glass Dynamic Island + volumetric spindle wave
 *   4. Clean OLED clipping & high-DPI compositing onto the 3D phone model screen texture
 */

import {
  getSiriIslandEngine,
  drawSvgShadow,
  SIRI_PARAMS,
  SiriWaveTheme,
  SIRI_WAVE_THEMES,
  interpolateThemes,
  generateHarmonicSiriPalette,
} from './siriIslandShader';
import { drawSiriAnswerCard, DEFAULT_SIRI_ANSWER } from './siriAnswerCard';
import {
  drawSiriMessageCard,
  DEFAULT_MESSAGES_HEADING,
  DEFAULT_MESSAGES_SENDER,
  DEFAULT_MESSAGES_INITIALS,
  DEFAULT_MESSAGES_TIME,
  DEFAULT_MESSAGES_BODY,
} from './siriMessageCard';
import {
  drawSiriWeatherCard,
  DEFAULT_WEATHER_HEADING,
  DEFAULT_WEATHER_CITY,
  DEFAULT_WEATHER_TEMP,
  DEFAULT_WEATHER_CONDITION,
  DEFAULT_WEATHER_HIGHLOW,
} from './siriWeatherCard';

export interface SiriScreenSettings {
  wallpaperUrl?: string;
  waveTheme?: SiriWaveTheme;
  siriIdleColor?: string;
  siriListeningColor?: string;
  waveAmp?: number;
  speed?: number;
  questionPrompt?: string;
  answerPrompt?: string;
  questionColor?: string;
  siriMode?: "normal" | "messages" | "weather" | string;
  messagesQuestion?: string;
  messagesQuestionColor?: string;
  messagesHeading?: string;
  messagesSenderName?: string;
  messagesSenderInitials?: string;
  messagesTimestamp?: string;
  messagesBody?: string;
  weatherQuestion?: string;
  weatherHeading?: string;
  weatherCity?: string;
  weatherTemp?: string;
  weatherCondition?: string;
  weatherHighLow?: string;
  blurRatio?: number;
}

// ─── Image Cache ─────────────────────────────────────────────────────────────
const imgCache = new Map<string, HTMLImageElement>();

export function getOrLoadImage(src: string): HTMLImageElement | null {
  if (typeof window === 'undefined' || !src) return null;
  let img = imgCache.get(src);
  if (!img) {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    imgCache.set(src, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export function preloadSiriImage(src: string): Promise<HTMLImageElement | null> {
  if (typeof window === 'undefined' || !src) return Promise.resolve(null);
  const existing = imgCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }
  return new Promise((resolve) => {
    const img = existing || new Image();
    img.crossOrigin = 'anonymous';
    imgCache.set(src, img);
    if (img.complete && img.naturalWidth > 0) {
      resolve(img);
      return;
    }
    img.onload = () => resolve(img);
    img.onerror = () => {
      resolve(null);
    };
    if (!existing) {
      img.src = src;
    }
  });
}

function smoothInterp(a: number, b: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return a + (b - a) * (c * c * (3 - 2 * c));
}

/** Authentic Apple iOS fluid ease-out / snappy spring curve for modal expansions */
function appleFluidEase(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3.6);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  const R = Math.min(r, w / 2, h / 2);
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, R);
  } else {
    ctx.moveTo(x + R, y);
    ctx.lineTo(x + w - R, y);
    ctx.arcTo(x + w, y, x + w, y + R, R);
    ctx.arcTo(x + w, y + h, x + w - R, y + h, R);
    ctx.lineTo(x + R, y + h);
    ctx.arcTo(x, y + h, x, y + h - R, R);
    ctx.arcTo(x, y, x + R, y, R);
  }
  ctx.closePath();
}

/**
 * Draw the complete iOS 27 Siri experience directly onto the phone model's screen canvas.
 */
export function drawSiriScreen(
  ctx: CanvasRenderingContext2D,
  cw: number,
  ch: number,
  activeBounds: { x: number; y: number; w: number; h: number },
  time: number,
  settings: SiriScreenSettings = {}
) {
  const { x, y, w, h } = activeBounds;

  // 1. Black outer bezel margin
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, cw, ch);

  // 2. Anti-bleeding rounded OLED screen mask
  const screenCornerRadius = Math.round(w * 0.082); // ~38px on 472px width
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, screenCornerRadius);
  ctx.clip();

  // 3. Preload Authentic Wallpaper / Screen Background
  const wpUrl = settings.wallpaperUrl;
  let screenBgImg = wpUrl ? getOrLoadImage(wpUrl) : null;
  if (!screenBgImg && !wpUrl) {
    screenBgImg = getOrLoadImage('/wallpaper.png');
  }

  // 4. Calculate animation timings & choreographed states
  const speed = Number(settings.speed ?? 1.0);
  const effectiveSpeed = Math.max(0.2, speed);
  const cycleDuration = 10.0 / effectiveSpeed;
  // Handle raw time or scaled time gracefully (normalize to effective seconds)
  const normalizedTime = (time % cycleDuration) * effectiveSpeed;

  let prog = 0.0;
  let waveIntro = 0.0;
  let waveActive = false;
  let waveAmpFactor = 1.0;
  let cardProgress = 0.0;
  let textReveal = 0.0;

  // Wave harmonic time
  const waveTime = normalizedTime * (SIRI_PARAMS.speed * 1.25);

  // Unified sequence choreography:
  // 0.00s - 0.90s: Fast, punchy 3D phone entry glide into top view; Dynamic Island rests
  // 0.90s - 1.30s: As "Hey Siri," arrives and wake chime rings, Island squircle morphs open (0.40s)
  // 0.95s - 1.30s: Wave activates in Apple Intelligence Blue
  // 2.50s - 3.80s: As question begins typing with tactile haptic clicks, Siri wave morphs to Solar Flare!
  // 3.80s - 5.10s: Full Solar Flare wave undulation while question completes typing
  // 5.10s - 5.75s: Apple Intelligence Answer Card expands out from the island squircle (0.65s)!
  //                Waves smoothly dissolve over 0.35s without popping
  // 5.75s - 10.0s: Answer Card fully displayed in real liquid glass; SF Pro text revealed
  if (normalizedTime < 0.90) {
    prog = 0.0;
    waveActive = false;
    waveIntro = 0.0;
    cardProgress = 0.0;
  } else if (normalizedTime < 1.30) {
    // Morph open from pill into wave squircle
    const t = (normalizedTime - 0.90) / 0.40;
    prog = smoothInterp(0, 1, t);
    cardProgress = 0.0;
    if (normalizedTime > 0.95) {
      waveActive = true;
      waveIntro = smoothInterp(0, 1, (normalizedTime - 0.95) / 0.35);
    }
  } else if (normalizedTime < 5.10) {
    // Full wave squircle active during pause and while question is typed
    prog = 1.0;
    waveActive = true;
    waveIntro = 1.0;
    cardProgress = 0.0;
  } else if (normalizedTime < 5.64) {
    // Dynamic Island squircle expands into Answer / Message / Weather Card (0.54s Apple fluid morph)
    prog = 1.0;
    const tCard = (normalizedTime - 5.10) / 0.54;
    cardProgress = appleFluidEase(tCard);

    // Waves smoothly dissolve over 0.28s instead of popping
    const decayT = (normalizedTime - 5.10) / 0.28;
    waveAmpFactor = Math.max(0, 1.0 - appleFluidEase(decayT));
    waveActive = waveAmpFactor > 0.005;
    waveIntro = 1.0;
    textReveal = tCard > 0.25 ? appleFluidEase((tCard - 0.25) / 0.75) : 0.0;
  } else {
    // Card fully expanded with answer displayed
    prog = 1.0;
    cardProgress = 1.0;
    waveActive = false;
    waveIntro = 0.0;
    waveAmpFactor = 0.0;
    textReveal = 1.0;
  }

  // Draw Clean Screen Background (Pristine Apple Maps or chosen wallpaper)
  if (screenBgImg && screenBgImg.complete && screenBgImg.naturalWidth > 0) {
    const iw = screenBgImg.naturalWidth;
    const ih = screenBgImg.naturalHeight;
    const sw = w / iw;
    const sh = h / ih;
    const sc = Math.max(sw, sh);
    const dw = iw * sc;
    const dh = ih * sc;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;
    ctx.drawImage(screenBgImg, dx, dy, dw, dh);
  } else {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, '#121218');
    grad.addColorStop(0.5, '#1e1c24');
    grad.addColorStop(1, '#0c0c10');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  }

  // Dynamic Siri Color Progression:
  // Phase 1 / Resting: siriIdleColor (default Apple Intelligence Blue)
  // Phase 2 / Active typing: siriListeningColor (default Apple Solar Flare Orange/Pink)
  const idlePalette = settings.siriIdleColor
    ? generateHarmonicSiriPalette(settings.siriIdleColor)
    : (SIRI_WAVE_THEMES[settings.waveTheme || 'intelligence'] || SIRI_WAVE_THEMES.intelligence);

  const listeningPalette = settings.siriListeningColor
    ? generateHarmonicSiriPalette(settings.siriListeningColor, '#ff0055')
    : SIRI_WAVE_THEMES.solarFlare;

  let activeColors: string[] | undefined = undefined;
  if (normalizedTime < 2.50) {
    activeColors = idlePalette as unknown as string[];
  } else if (normalizedTime < 3.80) {
    const t = smoothInterp(0, 1, (normalizedTime - 2.50) / 1.30);
    activeColors = interpolateThemes(idlePalette as unknown as string[], listeningPalette as unknown as string[], t);
  } else {
    activeColors = listeningPalette as unknown as string[];
  }

  // 5. Dynamic Island & Answer Card Single-Entity Rendering:
  // Ambient drop shadow for the Dynamic Island only when active/expanding (never at rest)
  if (cardProgress < 0.95 && prog > 0.02) {
    ctx.save();
    drawSvgShadow(ctx, prog, x, y, w, h);
    ctx.restore();
  }

  // Authentic Hardware Dynamic Island Cutout (Perfect subpixel alignment matching WebGL island shader)
  if (cardProgress < 0.95) {
    const scaleX = w / 275.0;
    const scaleY = h / 567.0;
    const pillCenterX = x + 137.5 * scaleX;
    const pillCenterY = y + 19.5 * scaleY;
    const pillW = 80.0 * scaleX;
    const pillH = 23.0 * scaleY;
    const pillX = pillCenterX - pillW / 2;
    const pillY = pillCenterY - pillH / 2;
    const pillR = pillH / 2;

    // Solid OLED Black Hardware Cutout
    ctx.save();
    if (prog > 0.002) {
      // Smoothly blend resting pill into expanding WebGL squircle
      ctx.globalAlpha = Math.max(0, 1.0 - prog * 2.0);
    }
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, pillR);
    ctx.fillStyle = '#000000';
    ctx.fill();

    // Physical Camera Lens & TrueDepth Sensor Array Cutouts
    const camX = pillCenterX + pillW * 0.28;
    const camY = pillCenterY;
    ctx.beginPath();
    ctx.arc(camX, camY, 4.6 * scaleX, 0, Math.PI * 2);
    ctx.fillStyle = '#0a0d14';
    ctx.fill();

    // Optical anti-reflective coating reflection dot
    ctx.beginPath();
    ctx.arc(camX + 1.1 * scaleX, camY - 1.1 * scaleY, 1.3 * scaleX, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(70, 110, 180, 0.45)';
    ctx.fill();

    // Left Face ID sensor dot
    const sensorX = pillCenterX - pillW * 0.28;
    ctx.beginPath();
    ctx.arc(sensorX, camY, 3.8 * scaleX, 0, Math.PI * 2);
    ctx.fillStyle = '#060608';
    ctx.fill();

    ctx.restore();
  }

  // Render WebGL Dynamic Island with glowing Siri waves whenever wave is active or morphing
  if (cardProgress < 0.95) {
    try {
      const engine = getSiriIslandEngine();
      const islandCanvas = engine.render({
        progress: prog,
        waveActive,
        waveIntro,
        time: waveTime,
        waveAmp: Number(settings.waveAmp ?? 1.90) * waveAmpFactor,
        customColors: activeColors,
        bgImage: screenBgImg,
      });

      ctx.save();
      // Seamlessly dissolve waves into expanding glass card during the first half of expansion
      if (cardProgress > 0.001) {
        ctx.globalAlpha = Math.max(0, 1.0 - cardProgress * 1.5);
      }
      ctx.drawImage(islandCanvas, x, y, w, h);
      ctx.restore();
    } catch (err) {
      console.warn('drawSiriScreen: island render error:', err);
    }
  }

  // Render expanding glass answer / message / weather card seamlessly on top
  if (cardProgress > 0.001) {
    // Single continuous entity: Answer Card morphs down from the Dynamic Island squircle
    if (settings.siriMode === "messages") {
      drawSiriMessageCard({
        ctx,
        screenX: x,
        screenY: y,
        screenW: w,
        screenH: h,
        cardProgress,
        textReveal,
        time: normalizedTime,
        headingText: settings.messagesHeading || DEFAULT_MESSAGES_HEADING,
        senderName: settings.messagesSenderName || DEFAULT_MESSAGES_SENDER,
        senderInitials: settings.messagesSenderInitials || DEFAULT_MESSAGES_INITIALS,
        timestamp: settings.messagesTimestamp || DEFAULT_MESSAGES_TIME,
        messageBody: settings.messagesBody || DEFAULT_MESSAGES_BODY,
        bgImg: screenBgImg,
        blurRatio: settings.blurRatio,
      });
    } else if (settings.siriMode === "weather") {
      drawSiriWeatherCard({
        ctx,
        screenX: x,
        screenY: y,
        screenW: w,
        screenH: h,
        cardProgress,
        textReveal,
        time: normalizedTime,
        headingText: settings.weatherHeading || DEFAULT_WEATHER_HEADING,
        cityName: settings.weatherCity || DEFAULT_WEATHER_CITY,
        temperature: settings.weatherTemp || DEFAULT_WEATHER_TEMP,
        condition: settings.weatherCondition || DEFAULT_WEATHER_CONDITION,
        highLow: settings.weatherHighLow || DEFAULT_WEATHER_HIGHLOW,
        bgImg: screenBgImg,
        blurRatio: settings.blurRatio,
      });
    } else {
      const answerText = settings.answerPrompt || DEFAULT_SIRI_ANSWER;

      drawSiriAnswerCard({
        ctx,
        screenX: x,
        screenY: y,
        screenW: w,
        screenH: h,
        cardProgress,
        textReveal,
        answerText,
        bgImg: screenBgImg,
        blurRatio: settings.blurRatio,
      });
    }
  }

  ctx.restore();
}
