// Pure signal maths for the 3D parallax easter egg (components/parallax-easter-egg.tsx).
// No DOM, no React: everything here is unit-tested in signal.test.mjs.
//
// Coordinates: the "viewer" position is x, y in [-1, 1] (right / down positive, from the
// viewer's point of view) and z in [-1, 1] (leaning in positive). Every input source
// (webcam, device tilt, pointer, idle drift) maps into this one space, so the CSS only
// ever reads one set of variables.

export const clamp = (v, lo = -1, hi = 1) => Math.min(hi, Math.max(lo, v))

// One Euro filter — Casiez, Roussel & Vogel, "1€ Filter: A Simple Speed-based Low-pass
// Filter for Noisy Input in Interactive Systems", CHI 2012. Low cutoff while the head is
// still (kills detector jitter), higher cutoff while it moves (kills lag).
function smoothingFactor(dtSeconds, cutoffHz) {
  const r = 2 * Math.PI * cutoffHz * dtSeconds
  return r / (r + 1)
}

export class OneEuroFilter {
  constructor({ minCutoff = 1.0, beta = 1.5, dCutoff = 1.0 } = {}) {
    this.minCutoff = minCutoff
    this.beta = beta
    this.dCutoff = dCutoff
    this.reset()
  }

  reset() {
    /** @type {number | null} */
    this.x = null
    this.dx = 0
    /** @type {number | null} */
    this.t = null
  }

  /** @param {number} value @param {number} tMs timestamp in milliseconds @returns {number} */
  filter(value, tMs) {
    if (this.x === null || this.t === null || tMs <= this.t) {
      this.x = value
      this.t = tMs
      return value
    }
    const dt = (tMs - this.t) / 1000
    this.t = tMs
    const rawDx = (value - this.x) / dt
    this.dx += smoothingFactor(dt, this.dCutoff) * (rawDx - this.dx)
    const cutoff = this.minCutoff + this.beta * Math.abs(this.dx)
    this.x += smoothingFactor(dt, cutoff) * (value - this.x)
    return this.x
  }
}

/**
 * Face bounding box (video pixels) → viewer position. The front camera sees a mirror
 * image, so a head moving to the viewer's right shows up on the left of the frame: x is
 * flipped. `baseline` is where the head sat when tracking started (the neutral pose), so
 * someone sitting off-centre still starts from a level page.
 */
export function faceToViewer(box, video, baseline, gain = 2.4) {
  const cx = (box.originX + box.width / 2) / video.width
  const cy = (box.originY + box.height / 2) / video.height
  const size = box.width / video.width
  return {
    x: clamp(-(cx - baseline.cx) * 2 * gain),
    y: clamp((cy - baseline.cy) * 2 * gain),
    z: baseline.size > 0 ? clamp((size / baseline.size - 1) * 2.5) : 0,
    raw: { cx, cy, size },
  }
}

/**
 * Device tilt (DeviceOrientationEvent beta/gamma, degrees) relative to how the phone was
 * held when the effect started. Tilting the phone is the inverse of moving your head, so
 * tilting the right edge away reads as the viewer moving left.
 */
export function tiltToViewer(beta, gamma, baseline, rangeDeg = 20) {
  return {
    x: clamp(-(gamma - baseline.gamma) / rangeDeg),
    y: clamp(-(beta - baseline.beta) / rangeDeg),
    z: 0,
  }
}

/** Pointer position (CSS px) → viewer position: the mouse stands in for the head. */
export function pointerToViewer(clientX, clientY, width, height) {
  return {
    x: clamp((clientX / width) * 2 - 1),
    y: clamp((clientY / height) * 2 - 1),
    z: 0,
  }
}

/** Slow Lissajous drift for devices with no camera, no tilt and no pointer. */
export function driftAt(tMs) {
  const t = tMs / 1000
  return {
    x: 0.55 * Math.sin(t * 0.37),
    y: 0.35 * Math.sin(t * 0.23 + 1.3),
    z: 0,
  }
}

/** Frame-rate independent ease toward a target (critically damped feel). */
export function approach(current, target, dtMs, rate = 10) {
  const k = 1 - Math.exp((-rate * dtMs) / 1000)
  return current + (target - current) * k
}

export const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
]

/** Returns a function that takes key names and reports true when the sequence completes. */
export function sequenceMatcher(sequence = KONAMI) {
  // A rolling window of the last N keys, so a stray repeat ("up up up down...") still matches.
  let recent = []
  return (key) => {
    recent.push(key.length === 1 ? key.toLowerCase() : key)
    if (recent.length > sequence.length) recent.shift()
    if (recent.length === sequence.length && recent.every((k, i) => k === sequence[i])) {
      recent = []
      return true
    }
    return false
  }
}

/**
 * Returns a function that takes tap timestamps and reports how many taps landed inside
 * `windowMs` (so the page can whisper "two more") and whether this tap completed `count`.
 * @returns {(tMs: number) => { taps: number, fired: boolean }}
 */
export function tapMatcher(count = 5, windowMs = 2000) {
  let recent = []
  return (tMs) => {
    recent = recent.filter((t) => tMs - t <= windowMs)
    recent.push(tMs)
    const taps = recent.length
    if (taps >= count) {
      recent = []
      return { taps, fired: true }
    }
    return { taps, fired: false }
  }
}

/** The whisper shown after a tap on the trigger, or null. Starts once a pattern is likely. */
export function tapWhisper(taps, count = 5) {
  const left = count - taps
  if (taps < 3 || left <= 0) return null
  return left === 1 ? "One more." : `${["", "", "Two", "Three", "Four"][left] ?? left} more.`
}
