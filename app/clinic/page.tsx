import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import { Navigation } from "@/components/navigation"
import { ClinicInvite } from "@/components/clinic-invite"

// /clinic: a stable home for the monthly Founders Clinic plus a numbered log of every room so far.
// Why: directories, newsletters and co-hosts link here instead of to a Luma page that changes monthly.
// Copy source of truth: TrungOPS context/website/clinic-page.md (*Public copy*), edit there first.
// Room-log rules live there too: patterns never people, a note goes up only after the next room has
// happened, recordings are never published. Registration stays on Luma via ClinicInvite.

export const metadata = {
  title: "Founders Clinic | A monthly room for founders with a team",
  description:
    "A free, one-hour online room on the first Thursday of each month. Bring one decision that keeps coming back to you. Plus notes from every room so far: patterns, never people.",
  alternates: { canonical: "/clinic" },
}

const sectionClass = "py-24 md:py-32 px-6 md:px-12 lg:px-24"
const headingClass = "text-3xl md:text-4xl lg:text-5xl leading-[1.1] text-earth-dark"
const bodyClass = "text-xl leading-relaxed font-normal"
const labelClass = "text-sm font-medium uppercase tracking-widest text-earth-clay-text"

const hourSteps = [
  { title: "Arrive", body: "Phones away, one word for how you're arriving." },
  { title: "A story", body: "A made-up founder built from real patterns, so nobody in the room is the example." },
  {
    title: "Name your decision",
    body: "Everyone writes down one decision that's live this week, not one they've already solved.",
  },
  { title: "One case, live", body: "One founder's decision gets worked through, so the room sees how the pattern gets read." },
  { title: "One step", body: "You leave with one thing to test. Next month starts with what happened." },
]

type Room = { no: string; when: string; name: string; note: string }

// Newest last. A note appears only after the following room has happened.
const rooms: Room[] = [
  {
    no: "01",
    when: "Apr 2025 · in person, Ho Chi Minh City · about 12 founders",
    name: "Founder's Pause, the first edition",
    note: "Ninety minutes, a café, a roundtable. What the feedback named afterwards wasn't an answer. It was a room where saying the problem out loud felt safe.",
  },
  {
    no: "02",
    when: "Mid 2025 · online · three weekly sessions, 6–8 founders",
    name: "Founder's Pause, online cohort",
    note: "What kept coming up: too many priorities and no rule for picking one, winning customers in a crowded market, moving when the next step is unknown, and personal routines that are the first thing to go when work spikes. What I learned as host: invite the quiet people in by name, and take turns.",
  },
  {
    no: "03",
    when: "Autumn 2025 · online · three to four evenings",
    name: "Groundwork",
    note: "One mindset per evening: perfection paralysis, overthinking, burnout. Each person mapped what fills their energy and what drains it. The drains were rarely the hard work. They were unclear communication, repetitive tasks and empty, unstructured time. Weekly turned out to be too often for one host to do it well.",
  },
  {
    no: "04",
    when: "Dec 2025 · in person, Ho Chi Minh City · 8 people",
    name: "Emotional Debugging for Founders",
    note: "The premise: founders rarely burn out from the workload alone. They burn out from misreading what's going on inside them, and a wrong label leads to the wrong fix. We used Plutchik's wheel of emotions and Marc Brackett's RULER (recognize, understand, label, express, regulate). What people took home: naming a feeling isn't suppressing it, and nobody taught us this at school.",
  },
  {
    no: "05",
    when: "Sep 2026 · in person, Ho Chi Minh City · about 8 companies",
    name: "Founders Clinic #1, for a visiting founder delegation",
    note: "Of about eight companies, two brought something to work on: one live decision (whether to enter a new market at all) and one wish (\"more customers\"). A wish isn't a decision yet. Their feedback changed the format: they wanted the session before the trip, so they could arrive with a hypothesis to test.",
  },
  {
    no: "06",
    when: "3 Dec 2026 · online",
    name: "Founders Clinic #2",
    note: "The note goes up after the 7 January room.",
  },
]

export default function ClinicPage() {
  return (
    <div className="flex min-h-screen flex-col bg-earth-background text-earth-dark">
      <Navigation />

      <main className="flex-1 pt-20">
        {/* 1. The room and the one way to register */}
        <ClinicInvite placement="clinic" />

        {/* 2. How an hour runs */}
        <section className={sectionClass}>
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <h2 className={headingClass}>How an hour runs</h2>
            <ol className="space-y-8">
              {hourSteps.map((step, i) => (
                <li key={step.title} className="grid grid-cols-[2.5rem_1fr] gap-4">
                  <span className="text-xl font-medium text-earth-clay-text">{i + 1}.</span>
                  <div className="space-y-1">
                    <h3 className="text-xl font-medium text-earth-accent">{step.title}</h3>
                    <p className="text-lg leading-relaxed">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 3. The room rule, including recordings */}
        <section className={`${sectionClass} bg-earth-light`}>
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <h2 className={headingClass}>The room rule</h2>
            <p className={bodyClass}>
              What's said in the room stays in the room. I write about patterns I see, never about the people who
              brought them, and a note about a room only goes up after the next one has happened. Sometimes I record
              a room for my own notes, and only if everyone says yes at the start. Recordings are never published or
              shared.
            </p>
          </div>
        </section>

        {/* 4. Every room so far, numbered */}
        <section id="rooms" className={sectionClass}>
          <div className="w-full max-w-6xl mx-auto space-y-12">
            <div className="space-y-4 max-w-3xl">
              <p className={labelClass}>Every room so far</p>
              <h2 className={headingClass}>Notes from the rooms</h2>
              <p className={bodyClass}>
                The Clinic grew out of the rooms I've hosted since 2025, under different names. Each note is what came
                up, as a pattern.
              </p>
            </div>
            <ol className="divide-y divide-earth-clay/30 border-y border-earth-clay/30">
              {rooms.map((room) => (
                <li key={room.no} className="grid grid-cols-1 md:grid-cols-[6rem_1fr] gap-4 py-8">
                  <span className="font-serif text-4xl text-earth-clay-text">{room.no}</span>
                  <div className="space-y-2">
                    <h3 className="text-2xl text-earth-dark">{room.name}</h3>
                    <p className="text-sm uppercase tracking-wider text-earth-muted">{room.when}</p>
                    <p className="text-lg leading-relaxed">{room.note}</p>
                  </div>
                </li>
              ))}
              <li className="grid grid-cols-1 md:grid-cols-[6rem_1fr] gap-4 py-8">
                <span className="font-serif text-4xl text-earth-accent">Next</span>
                <div className="space-y-2">
                  <h3 className="text-2xl text-earth-dark">Founders Clinic #3</h3>
                  <p className="text-sm uppercase tracking-wider text-earth-muted">7 Jan 2027 · online</p>
                  <a href="#clinic" className="text-lg text-earth-accent hover:underline">
                    Save a seat ↑
                  </a>
                </div>
              </li>
            </ol>
            <p className="text-lg text-earth-muted">
              In-person evenings in Ho Chi Minh City are on{" "}
              <Link href="/the-innernet" className="text-earth-accent hover:underline">
                The InnerNet
              </Link>
              .
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
