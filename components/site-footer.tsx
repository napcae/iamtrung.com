import Link from "next/link"
import { SocialIcons } from "@/components/social-icons"

// One footer for every page. This used to be copy-pasted JSX in ten files,
// which drifted exactly as you'd expect: /media and /privacy lost their links
// to the essay cluster, and five pages lost the link to the diagnostic. Adding
// a page or a section now means nothing here changes, and nothing gets missed.
//
// `variant` is layout only, not content — the link set is identical either way,
// so a reader lands in the same place from any page.
//   wide   — full-bleed marketing pages (home, about, diagnostic, /d/ pages)
//   narrow — the max-w-2xl reading column (essays, case studies, media)

const LINKS: { href: string; label: string }[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/founder-diagnostic", label: "Diagnostic" },
  { href: "/essays", label: "Essays" },
  { href: "/case-studies", label: "Case studies" },
  { href: "/essays/what-happens-in-a-diagnostic", label: "FAQ" },
  { href: "/media", label: "Media" },
  { href: "/clinic", label: "Clinic" },
  { href: "/the-innernet", label: "InnerNet" },
  { href: "/#contact", label: "Contact" },
]

const linkClass = "text-sm text-earth-muted hover:text-earth-dark transition-colors"

// The one visible breadcrumb to the hidden 3D mode (components/parallax-easter-egg.tsx):
// readers who know the Konami code get the wink, anyone who taps it gets the mode. A real
// button, so it also works from a keyboard or a screen reader. The egg listens for clicks
// on [data-p3d-toggle]; nothing here needs to be a client component.
function EggGlyph() {
  return (
    <button
      type="button"
      data-p3d-toggle
      title="Psst."
      aria-label="Toggle the hidden 3D mode"
      className="text-xs tracking-[0.25em] text-earth-muted hover:text-earth-accent transition-colors print:hidden"
    >
      ↑↑↓↓←→←→BA
    </button>
  )
}

export function SiteFooter({ variant = "wide" }: { variant?: "wide" | "narrow" }) {
  const links = LINKS.map((link) => (
    <Link key={link.href} href={link.href} className={linkClass}>
      {link.label}
    </Link>
  ))

  if (variant === "narrow") {
    return (
      <footer className="py-12 px-6 border-t border-earth-light/50">
        <div className="mx-auto max-w-2xl flex flex-col gap-6">
          <nav className="flex flex-wrap gap-x-6 gap-y-3">{links}</nav>
          <div className="flex justify-between items-center gap-6">
            <p className="text-sm text-earth-muted">© {new Date().getFullYear()} Trung Nguyen</p>
            <div className="flex items-center gap-6">
              <EggGlyph />
              <SocialIcons />
            </div>
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer className="py-12 px-6 md:px-12 lg:px-24 border-t border-earth-light/50">
      <div className="w-full max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <p className="text-sm text-earth-muted">
            © {new Date().getFullYear()} Trung Nguyen. All rights reserved.
          </p>
          <nav className="flex flex-wrap gap-x-8 gap-y-3">{links}</nav>
        </div>
        <div className="mt-8 flex items-center justify-between gap-6">
          <EggGlyph />
          <SocialIcons />
        </div>
      </div>
    </footer>
  )
}
