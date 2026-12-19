"use client"

// 3D parallax easter egg — "fish tank VR" (Ware, Arthur & Booth, CHI 1993): when the page
// knows where your head is, layers at different depths shift by different amounts, and a
// flat screen reads as a window with depth behind and in front of it.
//
// Toggle: Konami code (↑ ↑ ↓ ↓ ← → ← → B A), five quick taps on any [data-p3d-trigger]
// element (the homepage portrait), the footer glyph ([data-p3d-toggle]), or ?3d in the URL.
// Breadcrumbs for finding it: a console whisper, a "two more / one more" whisper while
// tapping the portrait, and the footer glyph. Spec + internal note: TrungOPS
// context/website/easter-egg.md. Esc, the same gesture again, or the
// chip's "Turn off" leaves it. Stays on for the tab session (sessionStorage).
//
// Input, best first, falling back gently and per frame:
//   1. webcam head tracking (on-device MediaPipe face detector, lib/parallax/head-tracker.ts)
//   2. phone tilt (DeviceOrientation)
//   3. mouse position
//   4. a slow idle drift
// No camera, camera blocked, model failed or face out of frame: the next source takes
// over with no error state. The page stays fully usable throughout; buttons and links
// stay on the screen plane (depth 0) so nothing slides away from the cursor.
//
// Depth layers are plain CSS (app/globals.css, "3D parallax easter egg"), driven by custom
// properties written here: --p3d-x, --p3d-y, --p3d-z and --p3d-reveal (0 = flat page,
// 1 = full depth; springs open on activation and folds flat on exit). Behind the first
// section a true-perspective room is mounted (lib/parallax/room.ts).

import { useCallback, useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import {
  approach,
  driftAt,
  pointerToViewer,
  sequenceMatcher,
  tapMatcher,
  tapWhisper,
  tiltToViewer,
} from "@/lib/parallax/signal.mjs"
import type { HeadTracker, Viewer } from "@/lib/parallax/head-tracker"
import { findRoomHost, mountRoom, type Room } from "@/lib/parallax/room"

type Source = "camera" | "tilt" | "pointer" | "drift" | "still"
type CameraState = "idle" | "asking" | "loading" | "ready" | "none" | "blocked" | "failed"
type Via = "konami" | "taps" | "footer" | "url" | "session"

const STORAGE_KEY = "p3d"
const ROOT_CLASS = "parallax-3d"
const POINTER_IDLE_MS = 4000

function trackEvent(ev: string, meta?: Record<string, string>) {
  const w = window as Window & { swetrix?: { track?: (e: { ev: string; meta?: Record<string, string> }) => void } }
  w.swetrix?.track?.({ ev, meta })
}

function isTypingTarget(target: EventTarget | null) {
  const el = target as HTMLElement | null
  return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
}

type OrientationPermission = { requestPermission?: () => Promise<"granted" | "denied"> }

export function ParallaxEasterEgg() {
  const [on, setOn] = useState(false)
  const [source, setSource] = useState<Source>("still")
  const [camera, setCamera] = useState<CameraState>("idle")
  const [found, setFound] = useState(false) // "You found it." for a moment after a find
  const [whisper, setWhisper] = useState<string | null>(null)
  const whisperTimer = useRef(0)
  const foundTimer = useRef(0)

  // Everything the animation loop reads lives in refs, so the loop never re-subscribes.
  const onRef = useRef(false)
  const tracker = useRef<HeadTracker | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const cameraWanted = useRef(false)
  const cameraRun = useRef(0)
  const tilt = useRef<{ beta: number; gamma: number; base: { beta: number; gamma: number } | null; at: number }>({
    beta: 0,
    gamma: 0,
    base: null,
    at: 0,
  })
  const pointer = useRef<{ x: number; y: number; at: number }>({ x: 0, y: 0, at: 0 })
  const current = useRef<Viewer>({ x: 0, y: 0, z: 0 })
  const frame = useRef(0)
  const sourceRef = useRef<Source>("still")
  const reveal = useRef({ value: 0, velocity: 0 })
  const room = useRef<Room | null>(null)
  const pathname = usePathname()

  const stopCamera = useCallback(() => {
    cameraRun.current += 1 // invalidates any start still in flight
    tracker.current?.stop()
    tracker.current = null
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
  }, [])

  const startCamera = useCallback(async () => {
    const run = ++cameraRun.current
    const stale = () => run !== cameraRun.current || !onRef.current
    const { hasCamera, openCamera, startHeadTracker, stopStream } = await import("@/lib/parallax/head-tracker")
    if (stale()) return
    if (!(await hasCamera())) {
      setCamera("none")
      return
    }
    setCamera("asking")
    let s: MediaStream
    try {
      s = await openCamera()
    } catch (err) {
      if (stale()) return
      const name = (err as DOMException)?.name
      setCamera(name === "NotFoundError" || name === "OverconstrainedError" ? "none" : "blocked")
      cameraWanted.current = false
      return
    }
    if (stale()) return stopStream(s)
    stream.current = s
    setCamera("loading")
    try {
      const t = await startHeadTracker(s)
      if (stale()) return t.stop()
      tracker.current = t
      setCamera("ready")
      trackEvent("easter_egg_3d_camera")
    } catch {
      if (stale()) return
      stopStream(s)
      stream.current = null
      setCamera("failed")
    }
  }, [])

  const loop = useCallback(() => {
    let last = performance.now()
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const amplitude = reduced ? 0.4 : 1
    const root = document.documentElement

    const step = (now: number) => {
      const dt = Math.min(100, now - last)
      last = now

      let target: Viewer = { x: 0, y: 0, z: 0 }
      let src: Source = "still"
      if (onRef.current) {
        const head = tracker.current?.read()
        const t = tilt.current
        const p = pointer.current
        if (head) {
          target = head
          src = "camera"
        } else if (t.base && now - t.at < 1000) {
          target = tiltToViewer(t.beta, t.gamma, t.base)
          src = "tilt"
        } else if (p.at && now - p.at < POINTER_IDLE_MS) {
          target = pointerToViewer(p.x, p.y, window.innerWidth, window.innerHeight)
          src = "pointer"
        } else if (!reduced) {
          target = driftAt(now)
          src = "drift"
        }
      }

      const c = current.current
      // Live input follows quickly, drift eases slowly, leaving settles in about a second.
      const rate = !onRef.current ? 5 : src === "drift" || src === "still" ? 2.5 : 9
      c.x = approach(c.x, target.x * amplitude, dt, rate)
      c.y = approach(c.y, target.y * amplitude, dt, rate)
      c.z = approach(c.z, target.z * amplitude, dt, rate)
      root.style.setProperty("--p3d-x", c.x.toFixed(4))
      root.style.setProperty("--p3d-y", c.y.toFixed(4))
      root.style.setProperty("--p3d-z", c.z.toFixed(4))

      // Reveal: an underdamped spring, so the page opens into depth with a slight overshoot
      // and folds back flat on exit. Reduced motion: no overshoot.
      const r = reveal.current
      const goal = onRef.current ? 1 : 0
      const stiffness = 70
      const damping = reduced ? 2 * Math.sqrt(stiffness) : 11
      const s = dt / 1000
      r.velocity += (stiffness * (goal - r.value) - damping * r.velocity) * s
      r.value += r.velocity * s
      root.style.setProperty("--p3d-reveal", Math.max(0, r.value).toFixed(4))
      room.current?.update(c.x, c.y, c.z)

      if (src !== sourceRef.current) {
        sourceRef.current = src
        setSource(src)
      }

      // Turned off: keep animating until the page has eased back flat, then let go.
      const flat = Math.abs(c.x) + Math.abs(c.y) + Math.abs(c.z) < 0.003
      const folded = r.value < 0.002 && Math.abs(r.velocity) < 0.01
      if (!onRef.current && flat && folded) {
        r.value = 0
        r.velocity = 0
        room.current?.destroy()
        room.current = null
        root.classList.remove(ROOT_CLASS)
        ;["--p3d-x", "--p3d-y", "--p3d-z", "--p3d-reveal"].forEach((v) => root.style.removeProperty(v))
        frame.current = 0
        return
      }
      frame.current = requestAnimationFrame(step)
    }
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(step)
  }, [])

  const enable = useCallback(
    (via: Via, gesture: boolean) => {
      if (onRef.current) return
      // iOS only grants motion sensors from inside a user gesture, before any await.
      if (gesture) {
        const perm = (window.DeviceOrientationEvent as unknown as OrientationPermission | undefined)?.requestPermission
        perm?.call(window.DeviceOrientationEvent).catch(() => {})
      }
      onRef.current = true
      tilt.current.base = null
      const root = document.documentElement
      if (!root.classList.contains(ROOT_CLASS)) root.style.setProperty("--p3d-reveal", "0")
      root.classList.add(ROOT_CLASS)
      try {
        sessionStorage.setItem(STORAGE_KEY, "1")
      } catch {}
      setOn(true)
      cameraWanted.current = true
      startCamera()
      loop()
      if (via !== "session") {
        trackEvent("easter_egg_3d", { via })
        setWhisper(null)
        setFound(true)
        window.clearTimeout(foundTimer.current)
        foundTimer.current = window.setTimeout(() => setFound(false), 2600)
      }
    },
    [loop, startCamera],
  )

  const disable = useCallback(() => {
    if (!onRef.current) return
    onRef.current = false
    cameraWanted.current = false
    stopCamera()
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {}
    setOn(false)
    setCamera("idle")
    if (!frame.current) loop()
  }, [loop, stopCamera])

  const toggle = useCallback(
    (via: Via, gesture: boolean) => (onRef.current ? disable() : enable(via, gesture)),
    [disable, enable],
  )

  // Triggers: Konami code, Esc, taps on [data-p3d-trigger], ?3d, session restore.
  useEffect(() => {
    const konami = sequenceMatcher()
    const taps = tapMatcher(5, 2000)

    // The code's own ↓ ↓ scroll the page. Remember where the reader was when the sequence
    // began (keydown fires before the scroll) and glide back there once it completes.
    const scrolls: number[] = []
    const onKey = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return
      if (e.key === "Escape" && onRef.current) return disable()
      scrolls.push(window.scrollY)
      if (scrolls.length > 10) scrolls.shift()
      if (konami(e.key)) {
        toggle("konami", true)
        window.scrollTo({ top: scrolls[0], behavior: "smooth" })
      }
    }
    const onTap = (e: PointerEvent) => {
      const el = e.target as Element | null
      if (!el?.closest?.("[data-p3d-trigger]")) return
      const { taps: count, fired } = taps(performance.now())
      if (fired) return toggle("taps", true)
      // Teach the gesture while it happens, but only on the way in.
      const hint = onRef.current ? null : tapWhisper(count)
      if (!hint) return
      setWhisper(hint)
      window.clearTimeout(whisperTimer.current)
      whisperTimer.current = window.setTimeout(() => setWhisper(null), 1800)
    }
    const onClick = (e: MouseEvent) => {
      const el = e.target as Element | null
      if (el?.closest?.("[data-p3d-toggle]")) toggle("footer", true)
    }
    window.addEventListener("keydown", onKey)
    document.addEventListener("pointerup", onTap)
    document.addEventListener("click", onClick)

    const params = new URLSearchParams(window.location.search)
    let restored = false
    try {
      restored = sessionStorage.getItem(STORAGE_KEY) === "1"
    } catch {}
    if (params.has("3d")) enable("url", false)
    else if (restored) enable("session", false)
    else console.info("%cpsst. ↑ ↑ ↓ ↓ ← → ← → B A", "color:#2F5F48;font-style:italic")

    return () => {
      window.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerup", onTap)
      document.removeEventListener("click", onClick)
      window.clearTimeout(whisperTimer.current)
      window.clearTimeout(foundTimer.current)
    }
  }, [disable, enable, toggle])

  // Fallback inputs, plus camera off whenever the tab is hidden.
  useEffect(() => {
    if (!on) return
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      pointer.current = { x: e.clientX, y: e.clientY, at: performance.now() }
    }
    const onLeave = () => {
      pointer.current.at = 0
    }
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return
      const t = tilt.current
      if (!t.base) t.base = { beta: e.beta, gamma: e.gamma }
      t.beta = e.beta
      t.gamma = e.gamma
      t.at = performance.now()
    }
    const onVisibility = () => {
      if (document.hidden) {
        const wanted = cameraWanted.current
        stopCamera()
        cameraWanted.current = wanted
      } else if (cameraWanted.current && !tracker.current) {
        startCamera()
      }
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    window.addEventListener("deviceorientation", onOrient)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      window.removeEventListener("deviceorientation", onOrient)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [on, startCamera, stopCamera])

  // The room lives in the page's first section, so re-home it on every client navigation.
  // It is torn down by the animation loop once the exit fold has finished, not here.
  useEffect(() => {
    if (!on) return
    const host = findRoomHost()
    if (room.current && (room.current.host === host && host?.isConnected)) return
    room.current?.destroy()
    room.current = host ? mountRoom(host) : null
  }, [on, pathname])

  // Release the camera if the component ever unmounts (also lets React's dev-mode
  // double mount re-run enable() instead of finding it half started).
  useEffect(
    () => () => {
      stopCamera()
      onRef.current = false
      room.current?.destroy()
      room.current = null
    },
    [stopCamera],
  )

  if (!on) {
    if (!whisper) return null
    return (
      <div
        role="status"
        aria-live="polite"
        className="p3d-chip fixed bottom-4 left-4 z-50 bg-earth-dark px-4 py-3 text-xs italic text-earth-background shadow-lg print:hidden"
      >
        {whisper}
      </div>
    )
  }

  const label = (() => {
    if (found) return "You found it."
    if (source === "camera") return "Head tracking. The camera feed stays on this device."
    if (camera === "asking") return "Asking for the camera…"
    if (camera === "loading") return "Warming up head tracking…"
    const fallbackNote =
      camera === "none" ? " (no camera found)" : camera === "blocked" ? " (camera off)" : camera === "failed" ? " (head tracking unavailable)" : ""
    if (camera === "ready") return "Looking for your face…"
    if (source === "tilt") return `Tilt your phone${fallbackNote}`
    if (source === "pointer") return `Following your mouse${fallbackNote}`
    const touch = window.matchMedia("(pointer: coarse)").matches
    return `${touch ? "Drifting gently" : "Move your mouse to look around"}${fallbackNote}`
  })()

  return (
    <div
      role="status"
      aria-live="polite"
      className="p3d-chip fixed bottom-4 left-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-3 bg-earth-dark px-4 py-3 text-xs text-earth-background shadow-lg print:hidden"
    >
      <span
        aria-hidden
        className={`h-2 w-2 shrink-0 ${source === "camera" ? "bg-earth-sand animate-pulse" : "bg-earth-clay"}`}
      />
      <span>
        <span className="font-medium">3D</span> · {label}
      </span>
      <button
        type="button"
        onClick={disable}
        className="ml-1 shrink-0 underline underline-offset-4 hover:text-earth-sand focus-visible:outline focus-visible:outline-1 focus-visible:outline-earth-sand"
      >
        Turn off
      </button>
    </div>
  )
}
