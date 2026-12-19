#!/usr/bin/env node
// Copies the MediaPipe vision runtime from node_modules into public/mediapipe/wasm so the
// 3D parallax easter egg (lib/parallax/head-tracker.ts) loads it from this site, not a
// third-party CDN: no visitor IP goes to jsDelivr/Google, and the runtime always matches
// the pinned @mediapipe/tasks-vision version. Runs before `next dev` and `next build`;
// the copied files are gitignored. The face model itself is committed
// (public/mediapipe/blaze_face_short_range.tflite, Apache-2.0, ~230 KB).

import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
// The package doesn't export package.json; resolve one of its exported wasm files instead.
const from = path.dirname(require.resolve("@mediapipe/tasks-vision/vision_wasm_internal.wasm"))
const to = path.join(process.cwd(), "public", "mediapipe", "wasm")
// FilesetResolver.forVisionTasks(path) without useModule loads exactly these two.
const files = ["vision_wasm_internal.js", "vision_wasm_internal.wasm"]

fs.mkdirSync(to, { recursive: true })
for (const file of files) {
  const src = path.join(from, file)
  if (!fs.existsSync(src)) {
    console.error(`copy-mediapipe-wasm: missing ${src} — did @mediapipe/tasks-vision change its layout?`)
    process.exit(1)
  }
  fs.copyFileSync(src, path.join(to, file))
}
console.log(`copy-mediapipe-wasm: ${files.length} files → public/mediapipe/wasm`)
