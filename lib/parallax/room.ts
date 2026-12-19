// The "fish tank" behind the first section of the page: a receding box (back wall + four
// side walls, faint grid) with a few square targets hanging at different depths like a
// mobile, each on a string from the ceiling and casting a shadow onto the gridded floor. This is the cue set that made
// Johnny Lee's 2007 head-tracking demo read as real depth: surfaces at an angle to the
// screen (linear perspective), objects in front of and behind the glass, and moving cast
// shadows (Kersten, Mamassian & Knill, 1997).
//
// Real CSS 3D, not faked translation: the room's perspective-origin is the viewer's eye
// projected onto the screen, so the browser does a true off-axis projection (Kooima,
// "Generalized Perspective Projection", 2008). The box's front edges sit on the screen
// plane (z = 0), so they never move; everything behind or in front of it does.
//
// Built imperatively and only while the easter egg is on. Styles: app/globals.css
// (".p3d-room"). Decorative: aria-hidden, pointer-events none, behind the content.

export type Room = {
  host: HTMLElement
  /** Viewer position in [-1, 1] (z = leaning in). Call once per animation frame. */
  update: (x: number, y: number, z: number) => void
  destroy: () => void
}

// Targets: position in % of the room, depth in px (negative = behind the screen), size in
// px, look. Deep targets converge toward the eye point as they recede, so they are placed
// where they still land clear of the copy at full depth: the column gutter, the right
// edge, below the fold line. "wide" = desktop only; on phones the copy fills the width.
const TARGETS = [
  { x: 56, y: 20, z: -140, s: 26, look: "solid", wide: true },
  { x: 60, y: 80, z: -300, s: 64, look: "line", wide: true },
  { x: 95, y: 13, z: -220, s: 40, look: "sage", wide: true },
  { x: 76, y: 90, z: -420, s: 44, look: "clay", wide: true },
  { x: 96, y: 82, z: 120, s: 30, look: "solid", wide: true },
  { x: 4, y: 90, z: 80, s: 22, look: "clay", wide: true },
  { x: 82, y: 17, z: -160, s: 34, look: "sage", wide: false },
] as const

const DEPTH = 640 // box depth, px
const PERSPECTIVE = 820 // eye to screen, px
const EYE_RANGE = 0.32 // how far the eye travels, as a share of the viewport

export function findRoomHost(): HTMLElement | null {
  return (
    document.querySelector<HTMLElement>("[data-p3d-room]") ??
    document.querySelector<HTMLElement>("main section") ??
    document.querySelector<HTMLElement>("main > *")
  )
}

export function mountRoom(host: HTMLElement): Room {
  const room = document.createElement("div")
  room.className = "p3d-room"
  room.setAttribute("aria-hidden", "true")
  room.style.setProperty("--rd", `${DEPTH}px`)

  for (const wall of ["back", "left", "right", "top", "bottom"]) {
    const el = document.createElement("div")
    el.className = `p3d-wall p3d-wall-${wall}`
    room.appendChild(el)
  }
  for (const t of TARGETS) {
    const vars = `--tx:${t.x}%;--ty:${t.y}%;--tz:${t.z}px;--ts:${t.s}px`
    // Shadows land on the floor, which only exists behind the glass.
    const parts = t.z < 0 ? ["string", "shadow", "tile"] : ["string", "tile"]
    for (const part of parts) {
      const el = document.createElement("div")
      el.className = `p3d-${part}${part === "tile" ? ` p3d-tile-${t.look}` : ""}${t.wide ? " p3d-wide" : ""}`
      el.setAttribute("style", vars)
      room.appendChild(el)
    }
  }

  host.classList.add("p3d-room-host")
  host.prepend(room)

  return {
    host,
    update(x, y, z) {
      // Read before write: one rect per frame, no layout thrash.
      const r = room.getBoundingClientRect()
      const eyeX = window.innerWidth / 2 + x * window.innerWidth * EYE_RANGE - r.left
      const eyeY = window.innerHeight / 2 + y * window.innerHeight * EYE_RANGE - r.top
      room.style.perspectiveOrigin = `${eyeX.toFixed(1)}px ${eyeY.toFixed(1)}px`
      // Leaning in brings the eye closer: the box gets visibly deeper.
      room.style.perspective = `${(PERSPECTIVE * (1 - 0.3 * Math.max(-1, Math.min(1, z)))).toFixed(0)}px`
    },
    destroy() {
      room.remove()
      host.classList.remove("p3d-room-host")
    },
  }
}
