import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { SiteFooter } from "@/components/site-footer"
import { Navigation } from "@/components/navigation"
import { ClinicInvite } from "@/components/clinic-invite"
import { TrackedLink } from "@/components/tracked-link"

// The InnerNet: the name the rooms run under (TrungOPS community/event-promo-sop.md, rule 10).
// Rewritten 2026-12-15: the old page promised a weekly 30-minute session that no longer runs.
// Only promise what is on the calendar. The Clinic is the one fixed date; community rooms are
// announced as they come. No diagnostic CTA here: rooms first, business downstream
// (TrungOPS pipeline/flow.md #GTM motion). FRC stays in the host line only, never as a funnel.
// Testimonials: cleared names only (TrungOPS context/website/output/testimonials.json).

export const metadata = {
  title: "The InnerNet | Small rooms for founders",
  description:
    "Small, phone-free rooms for founders, hosted by Trung Nguyen: a monthly online Founders Clinic and occasional in-person rooms in Ho Chi Minh City.",
  alternates: { canonical: "/the-innernet" },
}

const LUMA_CALENDAR = "https://luma.com/calendar/cal-Ba6Y0gdYqYZqdIP"
const WHATSAPP = "https://chat.whatsapp.com/F7bJ8CNxWqYIhZgNSjyOIv"

const sectionClass = "py-24 md:py-32 px-6 md:px-12 lg:px-24"
const headingClass = "text-3xl md:text-4xl lg:text-5xl leading-[1.1] text-earth-dark"
const bodyClass = "text-xl leading-relaxed font-normal"
const labelClass = "text-sm font-medium uppercase tracking-widest text-earth-clay-text"

const roomRules = [
  { title: "Small on purpose", body: "Eight seats for the Clinic, and the community rooms stay small too. Everyone speaks." },
  { title: "Phones away", body: "Each room opens with one word for how you arrive. Then we start." },
  { title: "What's said here stays here", body: "I write about patterns I see, never about the people who brought them." },
  { title: "Nobody pitches", body: "If you sell to founders, come as a founder or not at all." },
]

export default function TheInnernetPage() {
  return (
    <div className="flex min-h-screen flex-col bg-earth-background text-earth-dark">
      <Navigation />

      <main className="flex-1">
        {/* 1. What this is */}
        <section className="pt-40 pb-24 px-6 md:px-12 lg:px-24">
          <div className="w-full max-w-6xl mx-auto space-y-8">
            <p className={labelClass}>The InnerNet</p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl leading-[1.08]">Small rooms for founders.</h1>
            <p className={`${bodyClass} max-w-3xl`}>
              The InnerNet is the name for the rooms I host, online and in Ho Chi Minh City. Some are about how your
              business is built. Some are only about slowing down for an evening. All of them are small, and all of
              them run on the same few rules.
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <TrackedLink
                href={LUMA_CALENDAR}
                event="innernet_calendar_hero"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center bg-earth-accent hover:bg-earth-green text-white px-8 py-4 font-medium transition-colors"
              >
                See upcoming rooms
                <ArrowRight className="ml-2 h-4 w-4" />
              </TrackedLink>
              <a href="#clinic" className="text-earth-accent hover:underline">
                The monthly Founders Clinic ↓
              </a>
            </div>
          </div>
        </section>

        {/* 2. The fixed room */}
        <ClinicInvite placement="innernet" />

        {/* 3. The occasional rooms: no cadence promised */}
        <section className={sectionClass}>
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <div className="space-y-4">
              <p className={labelClass}>Community rooms</p>
              <h2 className={headingClass}>Some evenings have nothing to fix.</h2>
            </div>
            <div className="space-y-6">
              <p className={bodyClass}>
                Now and then there's an in-person room in Ho Chi Minh City, like a sound meditation or a gathering
                at the start of the year. No hot seat and no business talk. They go on the calendar and into the
                WhatsApp community first.
              </p>
              <TrackedLink
                href={WHATSAPP}
                event="innernet_whatsapp"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-earth-accent hover:underline"
              >
                Join the WhatsApp community
                <ArrowRight className="ml-2 h-4 w-4" />
              </TrackedLink>
            </div>
          </div>
        </section>

        {/* 4. How every room runs */}
        <section className={`${sectionClass} bg-earth-light`}>
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <h2 className={headingClass}>How every room runs</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {roomRules.map((rule) => (
                <div key={rule.title} className="space-y-2">
                  <h3 className="text-xl font-medium text-earth-accent">{rule.title}</h3>
                  <p className="text-lg leading-relaxed">{rule.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Proof and host line */}
        <section className={sectionClass}>
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <h2 className={headingClass}>Who's hosting</h2>
            <div className="space-y-10">
              <figure className="space-y-4">
                <blockquote className="font-serif italic text-2xl md:text-[1.75rem] leading-snug border-l-2 border-earth-clay pl-6">
                  "For many years you see something is wrong but you cannot articulate it."
                </blockquote>
                <figcaption className="pl-6 text-earth-muted">Alex, founder, after a Founders Pause room</figcaption>
              </figure>
              <p className={bodyClass}>
                I'm Trung Nguyen. I host these rooms, and I co-host Founders Running Club, 380 founders and
                builders in Ho Chi Minh City.{" "}
                <Link href="/about" className="text-earth-accent hover:underline">
                  More about me
                </Link>
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
