'use client'

import { ArrowRight } from 'lucide-react'
import { TrackedLink } from '@/components/tracked-link'

// The monthly Founders Clinic: the open room that comes before any 1:1.
// Copy source of truth: TrungOPS partnerships/host-clinic-q4-run-plan-and-drafts.md
// (*Founders Clinic, recurring Luma page*); motion: TrungOPS pipeline/flow.md (#GTM motion).
// One link everywhere: the recurring Luma page. Dates come from the embedded Luma calendar,
// so nothing here goes stale between deploys.

const LUMA_URL = 'https://luma.com/nqu5bcvm'

// Luma calendar embed, filtered to the Clinic tag (from Trung, 2026-12-15).
const LUMA_EMBED = 'https://luma.com/embed/calendar/cal-Ba6Y0gdYqYZqdIP/events?tag=tag-GUibudH0AELWVU6'

type ClinicInviteProps = {
  placement: 'home' | 'about'
  className?: string
}

export function ClinicInvite({ placement, className = '' }: ClinicInviteProps) {
  const href = `${LUMA_URL}?utm_source=iamtrung&utm_medium=website&utm_content=${placement}`

  return (
    <section id="clinic" className={`py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-earth-light ${className}`}>
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
        <div className="space-y-4">
          <p className="text-sm font-medium uppercase tracking-widest text-earth-clay-text">Founders Clinic</p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl leading-[1.1] text-earth-dark">
            Bring one decision that keeps coming back to you.
          </h2>
        </div>
        <div className="space-y-6">
          <p className="text-xl leading-relaxed font-normal">
            Once a month, up to eight founders with a team meet online for an hour. Everyone names one decision
            that should be off their desk by now. One founder's case gets worked through live, so the room sees
            how the pattern gets read. You leave with one step to test, and next month starts with what happened.
          </p>
          <p className="text-lg text-earth-muted">
            Every first Thursday · 19:00–20:00 Vietnam time (GMT+7) · online · free
          </p>
          <TrackedLink
            href={href}
            event={`clinic_${placement}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center bg-earth-accent hover:bg-earth-green text-white px-8 py-4 font-medium transition-colors"
          >
            Save a seat on Luma
            <ArrowRight className="ml-2 h-4 w-4" />
          </TrackedLink>
          <p className="text-sm text-earth-muted">
            Seats are approved by hand so the room fits. What's said in the room stays in the room.
          </p>
          <iframe
            src={LUMA_EMBED}
            title="Upcoming Founders Clinic dates on Luma"
            loading="lazy"
            className="w-full h-[450px] border border-earth-sand/60 bg-white"
          />
        </div>
      </div>
    </section>
  )
}
