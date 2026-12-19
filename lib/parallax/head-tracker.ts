// Webcam head tracking for the 3D parallax easter egg. Loaded with a dynamic import, so
// none of this (nor the ~14 MB MediaPipe runtime) reaches a visitor who never turns the
// egg on.
//
// Privacy: frames go from the camera to an off-DOM <video> to the on-device face detector
// and nowhere else. Nothing is drawn on the page (so session replay can't capture it) and
// nothing is sent over the network. Model + runtime are self-hosted under /mediapipe/.

import { OneEuroFilter, faceToViewer } from "./signal.mjs"

export type Viewer = { x: number; y: number; z: number }

export type HeadTracker = {
  /** Latest filtered head position, or null while no face is in view. */
  read: () => Viewer | null
  stop: () => void
}

type Baseline = { cx: number; cy: number; size: number }

const WASM_PATH = "/mediapipe/wasm"
const MODEL_PATH = "/mediapipe/blaze_face_short_range.tflite"
const LOST_AFTER_MS = 700
const CALIBRATION_SAMPLES = 8

/** True when the browser reports at least one camera. Doesn't prompt for permission. */
export async function hasCamera(): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return false
  if (!navigator.mediaDevices.enumerateDevices) return true
  try {
    const devices = await navigator.mediaDevices.enumerateDevices()
    return devices.some((d) => d.kind === "videoinput")
  } catch {
    return true
  }
}

/** Asks for the camera. Resolves with the stream, rejects on denial / no device. */
export function openCamera(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: false,
    // Low resolution is plenty for a face box, and keeps detection cheap.
    video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 30 } },
  })
}

export function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((t) => t.stop())
}

/** Starts detection on an already-open stream. Rejects if the model can't load. */
export async function startHeadTracker(stream: MediaStream): Promise<HeadTracker> {
  const { FaceDetector, FilesetResolver } = await import("@mediapipe/tasks-vision")
  const fileset = await FilesetResolver.forVisionTasks(WASM_PATH)

  const create = (delegate: "GPU" | "CPU") =>
    FaceDetector.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: MODEL_PATH, delegate },
      runningMode: "VIDEO",
      minDetectionConfidence: 0.5,
    })
  let detector: Awaited<ReturnType<typeof create>>
  try {
    detector = await create("GPU")
  } catch {
    detector = await create("CPU")
  }

  const video = document.createElement("video")
  video.muted = true
  video.playsInline = true
  video.srcObject = stream
  await video.play()

  const filters = { x: new OneEuroFilter(), y: new OneEuroFilter(), z: new OneEuroFilter({ minCutoff: 0.5 }) }
  const calibration: Baseline[] = []
  let baseline: Baseline | null = null
  let latest: Viewer | null = null
  let lastSeen = 0
  let lastVideoTime = -1
  let running = true
  let frame = 0

  const tick = () => {
    if (!running) return
    frame = requestAnimationFrame(tick)
    if (video.readyState < 2 || video.currentTime === lastVideoTime) return
    lastVideoTime = video.currentTime
    const now = performance.now()

    let result
    try {
      result = detector.detectForVideo(video, now)
    } catch {
      return
    }
    // The biggest face is the person nearest the screen.
    const box = result.detections
      .map((d) => d.boundingBox)
      .filter((b): b is NonNullable<typeof b> => !!b)
      .sort((a, b) => b.width * b.height - a.width * a.height)[0]

    if (!box) {
      if (now - lastSeen > LOST_AFTER_MS) latest = null
      return
    }
    lastSeen = now
    const dims = { width: video.videoWidth, height: video.videoHeight }

    if (!baseline) {
      // Neutral pose = the average of the first few frames, wherever the person sits.
      const cx = (box.originX + box.width / 2) / dims.width
      const cy = (box.originY + box.height / 2) / dims.height
      calibration.push({ cx, cy, size: box.width / dims.width })
      if (calibration.length < CALIBRATION_SAMPLES) return
      const avg = (k: keyof Baseline) => calibration.reduce((s, c) => s + c[k], 0) / calibration.length
      baseline = { cx: avg("cx"), cy: avg("cy"), size: avg("size") }
    }

    const v = faceToViewer(box, dims, baseline)
    latest = { x: filters.x.filter(v.x, now), y: filters.y.filter(v.y, now), z: filters.z.filter(v.z, now) }
  }
  frame = requestAnimationFrame(tick)

  return {
    read: () => latest,
    stop: () => {
      running = false
      cancelAnimationFrame(frame)
      video.pause()
      video.srcObject = null
      stopStream(stream)
      detector.close()
    },
  }
}
