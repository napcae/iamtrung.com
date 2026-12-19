import { test } from "node:test"
import assert from "node:assert/strict"
import {
  OneEuroFilter,
  approach,
  clamp,
  driftAt,
  faceToViewer,
  pointerToViewer,
  sequenceMatcher,
  tapMatcher,
  tapWhisper,
  tiltToViewer,
  KONAMI,
} from "./signal.mjs"

test("clamp keeps values in [-1, 1] by default", () => {
  assert.equal(clamp(3), 1)
  assert.equal(clamp(-3), -1)
  assert.equal(clamp(0.25), 0.25)
})

test("one euro filter passes the first sample through and smooths jitter", () => {
  const f = new OneEuroFilter({ minCutoff: 1, beta: 0 })
  assert.equal(f.filter(0.5, 0), 0.5)
  // Alternating ±0.1 noise around 0.5 at 30 fps should stay well inside the noise band.
  let out = 0.5
  for (let i = 1; i <= 60; i++) out = f.filter(0.5 + (i % 2 ? 0.1 : -0.1), i * 33)
  assert.ok(Math.abs(out - 0.5) < 0.05, `filtered ${out}`)
})

test("one euro filter follows fast movement faster when beta is higher", () => {
  const slow = new OneEuroFilter({ minCutoff: 1, beta: 0 })
  const fast = new OneEuroFilter({ minCutoff: 1, beta: 5 })
  slow.filter(0, 0)
  fast.filter(0, 0)
  let s = 0
  let q = 0
  for (let i = 1; i <= 5; i++) {
    s = slow.filter(1, i * 33)
    q = fast.filter(1, i * 33)
  }
  assert.ok(q > s, `fast ${q} should lead slow ${s}`)
})

test("face to viewer mirrors x so moving right reads as right", () => {
  const video = { width: 320, height: 240 }
  const baseline = { cx: 0.5, cy: 0.5, size: 0.3 }
  // Face drawn on the LEFT of the camera frame = viewer moved to THEIR right.
  const left = faceToViewer({ originX: 40, originY: 72, width: 96, height: 96 }, video, baseline)
  assert.ok(left.x > 0, `x ${left.x}`)
  assert.equal(left.z, 0)
  const centred = faceToViewer({ originX: 112, originY: 72, width: 96, height: 96 }, video, baseline)
  assert.ok(Math.abs(centred.x) < 1e-9 && Math.abs(centred.y) < 1e-9)
})

test("face to viewer reads a bigger face as leaning in", () => {
  const video = { width: 320, height: 240 }
  const baseline = { cx: 0.5, cy: 0.5, size: 0.3 }
  const near = faceToViewer({ originX: 88, originY: 48, width: 144, height: 144 }, video, baseline)
  assert.ok(near.z > 0)
})

test("tilt is relative to the starting pose", () => {
  const v = tiltToViewer(30, 10, { beta: 30, gamma: 10 })
  assert.equal(v.x + 0, 0)
  assert.equal(v.y + 0, 0)
  assert.equal(tiltToViewer(30, 60, { beta: 30, gamma: 10 }).x, -1)
})

test("pointer maps the viewport onto [-1, 1]", () => {
  assert.deepEqual(pointerToViewer(0, 0, 100, 100), { x: -1, y: -1, z: 0 })
  assert.deepEqual(pointerToViewer(50, 50, 100, 100), { x: 0, y: 0, z: 0 })
})

test("drift stays inside the unit square", () => {
  for (let t = 0; t < 60000; t += 777) {
    const d = driftAt(t)
    assert.ok(Math.abs(d.x) <= 1 && Math.abs(d.y) <= 1)
  }
})

test("approach is frame-rate independent", () => {
  let a = 0
  for (let i = 0; i < 4; i++) a = approach(a, 1, 8)
  const b = approach(0, 1, 32)
  assert.ok(Math.abs(a - b) < 1e-9)
})

test("konami matcher fires on the full sequence only, and recovers from a restart", () => {
  const match = sequenceMatcher()
  const fire = (keys) => keys.map(match).some(Boolean)
  assert.equal(fire(KONAMI.slice(0, 9)), false)
  assert.equal(fire(["a"]), true)
  assert.equal(fire(["ArrowUp", "ArrowUp", "ArrowUp", ...KONAMI.slice(2, 8), "B", "A"]), true)
  assert.equal(fire(["ArrowUp", "ArrowUp", "x", ...KONAMI.slice(2)]), false)
})

test("tap matcher needs five taps inside the window, and counts them", () => {
  const tap = tapMatcher(5, 2000)
  assert.deepEqual([0, 300, 600, 900].map((t) => tap(t).taps), [1, 2, 3, 4])
  assert.deepEqual(tap(1200), { taps: 5, fired: true })
  assert.equal(tap(1300).taps, 1, "resets after firing")
  const slow = tapMatcher(5, 2000)
  assert.equal([0, 1000, 2100, 3200, 4300].map(slow).some((r) => r.fired), false)
})

test("tap whisper only speaks once a pattern is likely", () => {
  assert.equal(tapWhisper(1), null)
  assert.equal(tapWhisper(2), null)
  assert.equal(tapWhisper(3), "Two more.")
  assert.equal(tapWhisper(4), "One more.")
  assert.equal(tapWhisper(5), null)
})
