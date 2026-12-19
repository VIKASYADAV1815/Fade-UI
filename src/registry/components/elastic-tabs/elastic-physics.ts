/**
 * Dual-Edge Elastomer Spring Physics + Volume-Preserving Hourglass SVG Path Generator
 * Models a real silicone/rubber capsule whose leading and trailing edges obey asymmetric
 * spring dynamics: stretches across tabs with concave Poisson waist necking, snaps free
 * on threshold crossing, compresses on landing with vertical jelly bulge, and supports
 * rubber-band over-stretch at track boundaries.
 */

export interface TabRect {
  left: number;
  width: number;
  right: number;
  center: number;
}

export interface ElasticPillState {
  left: number;
  leftVel: number;
  right: number;
  rightVel: number;
  /** Target rest rect */
  targetLeft: number;
  targetRight: number;
  /** Direction of the latest jump: +1 moving right, -1 moving left, 0 idle */
  travelDir: -1 | 0 | 1;
  /** Vertical elastic bulge (+ = taller on compression impact, - = thinner when stretched) */
  bulgeY: number;
  bulgeVel: number;
  /** Outer track rubber over-stretch offset (px) when pulling past first/last tab */
  trackStretchX: number;
  trackStretchVel: number;
  /** Live normalized stretch tension [0..1+] for sheen & necking */
  tension: number;
  /** Active drag state */
  dragging: boolean;
  /** Anchor index where drag currently clings before snapping */
  anchorLeft: number;
  anchorRight: number;
  /** Pointer pull target edge while dragging */
  dragLeadX: number;
  dragDir: -1 | 0 | 1;
  /** Timestamp for subtle impact settle */
  settled: boolean;
}

export function createElasticState(initial: TabRect): ElasticPillState {
  return {
    left: initial.left,
    leftVel: 0,
    right: initial.right,
    rightVel: 0,
    targetLeft: initial.left,
    targetRight: initial.right,
    travelDir: 0,
    bulgeY: 0,
    bulgeVel: 0,
    trackStretchX: 0,
    trackStretchVel: 0,
    tension: 0,
    dragging: false,
    anchorLeft: initial.left,
    anchorRight: initial.right,
    dragLeadX: initial.center,
    dragDir: 0,
    settled: true,
  };
}

/** Triggers an asymmetric elastic stretch-and-snap transition to a new tab rect */
export function launchElasticJump(
  state: ElasticPillState,
  next: TabRect
): void {
  const prevCenter = (state.left + state.right) * 0.5;
  const nextCenter = next.center;
  const delta = nextCenter - prevCenter;
  const dir: -1 | 0 | 1 = Math.abs(delta) < 1 ? 0 : delta > 0 ? 1 : -1;

  state.targetLeft = next.left;
  state.targetRight = next.right;
  state.anchorLeft = next.left;
  state.anchorRight = next.right;
  state.travelDir = dir;
  state.dragging = false;
  state.settled = false;

  // Subtle, taut leading kick -> crisp elastic stretch without floppy jelly overshoot
  const distScale = Math.min(1.85, Math.abs(delta) / Math.max(52, next.width));
  if (dir > 0) {
    state.rightVel += 165 * distScale;
    state.leftVel -= 22 * distScale;
  } else if (dir < 0) {
    state.leftVel -= 165 * distScale;
    state.rightVel += 22 * distScale;
  }
}

/** Smooth hyperbolic rubber-band resistance curve (feels taut like real elastomer) */
export function rubberBand(offset: number, maxStretch: number): number {
  const abs = Math.abs(offset);
  const sign = offset < 0 ? -1 : 1;
  const damped = (abs * maxStretch) / (abs + maxStretch * 1.45);
  return sign * damped;
}

/**
 * Steps the dual-edge elastomer simulation by `dt` seconds.
 * Returns normalized tension and whether the simulation can safely sleep.
 */
export function stepElasticPill(
  state: ElasticPillState,
  dtRaw: number,
  trackWidth: number
): { settled: boolean } {
  const dt = Math.min(0.022, Math.max(0.004, dtRaw));
  const restW = Math.max(24, state.targetRight - state.targetLeft);

  if (state.dragging) {
    // During active drag: leading edge tracks pointer tightly while trailing edge clings elastically!
    let desiredLeft = state.anchorLeft;
    let desiredRight = state.anchorRight;
    let targetTrackStretch = 0;

    if (state.dragDir > 0) {
      // Stretching rightward
      const pullRight = Math.max(state.anchorRight, state.dragLeadX);
      const excessRight = Math.max(0, pullRight - (trackWidth - 4));
      if (excessRight > 0) {
        targetTrackStretch = rubberBand(excessRight, 14);
      }
      desiredRight = Math.min(trackWidth - 4 + targetTrackStretch * 0.4, pullRight);
      // Trailing left edge yields subtly under taut rubber tension before snapping
      const pullDist = Math.max(0, desiredRight - state.anchorRight);
      desiredLeft = state.anchorLeft + rubberBand(pullDist * 0.36, restW * 0.36);
    } else if (state.dragDir < 0) {
      // Stretching leftward
      const pullLeft = Math.min(state.anchorLeft, state.dragLeadX);
      const excessLeft = Math.max(0, 4 - pullLeft);
      if (excessLeft > 0) {
        targetTrackStretch = -rubberBand(excessLeft, 14);
      }
      desiredLeft = Math.max(4 + targetTrackStretch * 0.4, pullLeft);
      const pullDist = Math.max(0, state.anchorLeft - desiredLeft);
      desiredRight = state.anchorRight - rubberBand(pullDist * 0.36, restW * 0.36);
    }

    // Responsive taut springs while dragging
    const kLead = 580;
    const cLead = 40;
    const kTrail = 280;
    const cTrail = 30;

    const kL = state.dragDir < 0 ? kLead : kTrail;
    const cL = state.dragDir < 0 ? cLead : cTrail;
    const kR = state.dragDir > 0 ? kLead : kTrail;
    const cR = state.dragDir > 0 ? cLead : cTrail;

    state.leftVel += ((desiredLeft - state.left) * kL - state.leftVel * cL) * dt;
    state.rightVel += ((desiredRight - state.right) * kR - state.rightVel * cR) * dt;
    state.left += state.leftVel * dt;
    state.right += state.rightVel * dt;

    // Track over-stretch spring
    state.trackStretchVel +=
      ((targetTrackStretch - state.trackStretchX) * 320 -
        state.trackStretchVel * 26) *
      dt;
    state.trackStretchX += state.trackStretchVel * dt;
    state.settled = false;
  } else {
    // Taut, critically-damped elastic snap (clean architectural rubber tension — zero floppy jelly!)
    const fastK = 540;
    const fastC = 35;
    const slowK = 260;
    const slowC = 28;

    let kL = 420;
    let cL = 32;
    let kR = 420;
    let cR = 32;

    if (state.travelDir > 0) {
      kR = fastK;
      cR = fastC;
      kL = slowK;
      cL = slowC;
    } else if (state.travelDir < 0) {
      kL = fastK;
      cL = fastC;
      kR = slowK;
      cR = slowC;
    }

    state.leftVel +=
      ((state.targetLeft - state.left) * kL - state.leftVel * cL) * dt;
    state.rightVel +=
      ((state.targetRight - state.right) * kR - state.rightVel * cR) * dt;

    state.left += state.leftVel * dt;
    state.right += state.rightVel * dt;

    // Prevent inversion on extreme overshoot (enforce clean elastic core width)
    const minCore = Math.min(32, restW * 0.72);
    if (state.right - state.left < minCore) {
      const mid = (state.left + state.right) * 0.5;
      state.left = mid - minCore * 0.5;
      state.right = mid + minCore * 0.5;
    }

    // Track rubber-band rebound back to 0 (taut damped return)
    state.trackStretchVel +=
      ((0 - state.trackStretchX) * 420 - state.trackStretchVel * 32) * dt;
    state.trackStretchX += state.trackStretchVel * dt;
  }

  // Subtle volume-preserving Poisson thinning when stretched (NO exaggerated jelly bounce!)
  const liveW = Math.max(16, state.right - state.left);
  const strain = (liveW - restW) / restW;
  state.tension = Math.max(0, Math.min(1.2, strain));

  const targetBulge =
    strain > 0
      ? -Math.min(1.3, strain * 2.1)
      : Math.min(0.95, Math.abs(strain) * 3.2);

  state.bulgeVel +=
    ((targetBulge - state.bulgeY) * 480 - state.bulgeVel * 34) * dt;
  state.bulgeY += state.bulgeVel * dt;

  // Check sleep convergence
  const posErr =
    Math.abs(state.left - state.targetLeft) +
    Math.abs(state.right - state.targetRight) +
    Math.abs(state.trackStretchX) +
    Math.abs(state.bulgeY);
  const velMag =
    Math.abs(state.leftVel) +
    Math.abs(state.rightVel) +
    Math.abs(state.trackStretchVel) +
    Math.abs(state.bulgeVel);

  const settled = !state.dragging && posErr < 0.08 && velMag < 0.45;
  if (settled) {
    state.left = state.targetLeft;
    state.right = state.targetRight;
    state.leftVel = 0;
    state.rightVel = 0;
    state.bulgeY = 0;
    state.bulgeVel = 0;
    state.trackStretchX = 0;
    state.trackStretchVel = 0;
    state.tension = 0;
    state.travelDir = 0;
    state.settled = true;
  }

  return { settled };
}

/**
 * Generates a smooth, razor-sharp cubic-Bézier elastomer capsule SVG path.
 * - At rest (tension = 0): exact rounded rectangle pill of radius `r`.
 * - Under stretch (tension > 0): top & bottom spans pinch smoothly inward into a
 *   real volume-preserving silicone hourglass / taffy waist!
 * - Under compression (bulgeY > 0): softly bows outward like compressed rubber jelly!
 */
export function buildElasticPillPath(
  left: number,
  right: number,
  top: number,
  height: number,
  radius: number,
  tension: number,
  bulgeY: number
): string {
  const w = Math.max(radius * 2 + 2, right - left);
  const r = Math.min(radius, height * 0.5, w * 0.5);

  // Subtle elastic vertical thinning/settle (refined, zero jelly wobble)
  const yPad = Math.max(-0.9, Math.min(0.8, bulgeY * 0.32));
  const y0 = top - yPad;
  const y1 = top + height + yPad;
  const h = y1 - y0;
  const cr = Math.min(r, h * 0.5);

  // Taut, architectural elastomer waist pinch when stretched
  const maxPinch = h * 0.135;
  const waistDelta =
    tension > 0.02
      ? Math.min(maxPinch, tension * tension * 2.6 + tension * 2.5)
      : Math.max(-0.55, -bulgeY * 0.25);

  const xL = left;
  const xR = left + w;
  const innerSpan = Math.max(0, w - cr * 2);

  // Cubic Bézier control handle ratio for smooth continuous circular corners
  const k = cr * 0.55228475;
  // Control points along the top & bottom elastomer bridges
  const bridgeC1 = xL + cr + innerSpan * 0.32;
  const bridgeC2 = xR - cr - innerSpan * 0.32;
  const topWaistY = y0 + waistDelta;
  const botWaistY = y1 - waistDelta;

  return [
    `M ${(xL + cr).toFixed(2)} ${y0.toFixed(2)}`,
    // Top elastomer bridge (pinches inward smoothly into an hourglass waist when stretched!)
    `C ${bridgeC1.toFixed(2)} ${topWaistY.toFixed(2)}, ${bridgeC2.toFixed(2)} ${topWaistY.toFixed(2)}, ${(xR - cr).toFixed(2)} ${y0.toFixed(2)}`,
    // Top-right corner
    `C ${(xR - cr + k).toFixed(2)} ${y0.toFixed(2)}, ${xR.toFixed(2)} ${(y0 + cr - k).toFixed(2)}, ${xR.toFixed(2)} ${(y0 + cr).toFixed(2)}`,
    // Right vertical edge
    `L ${xR.toFixed(2)} ${(y1 - cr).toFixed(2)}`,
    // Bottom-right corner
    `C ${xR.toFixed(2)} ${(y1 - cr + k).toFixed(2)}, ${(xR - cr + k).toFixed(2)} ${y1.toFixed(2)}, ${(xR - cr).toFixed(2)} ${y1.toFixed(2)}`,
    // Bottom elastomer bridge
    `C ${bridgeC2.toFixed(2)} ${botWaistY.toFixed(2)}, ${bridgeC1.toFixed(2)} ${botWaistY.toFixed(2)}, ${(xL + cr).toFixed(2)} ${y1.toFixed(2)}`,
    // Bottom-left corner
    `C ${(xL + cr - k).toFixed(2)} ${y1.toFixed(2)}, ${xL.toFixed(2)} ${(y1 - cr + k).toFixed(2)}, ${xL.toFixed(2)} ${(y1 - cr).toFixed(2)}`,
    // Left vertical edge
    `L ${xL.toFixed(2)} ${(y0 + cr).toFixed(2)}`,
    // Top-left corner
    `C ${xL.toFixed(2)} ${(y0 + cr - k).toFixed(2)}, ${(xL + cr - k).toFixed(2)} ${y0.toFixed(2)}, ${(xL + cr).toFixed(2)} ${y0.toFixed(2)}`,
    "Z",
  ].join(" ");
}
