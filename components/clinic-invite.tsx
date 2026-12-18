'use client'

import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { TrackedLink } from '@/components/tracked-link'

// The monthly Founders Clinic: the open room that comes before any 1:1.
// Copy source of truth: TrungOPS partnerships/host-clinic-q4-run-plan-and-drafts.md
// (*Founders Clinic, recurring Luma page*); motion: TrungOPS pipeline/flow.md (#GTM motion).
// One link everywhere: the recurring Luma page.

const LUMA_URL = 'https://luma.com/nqu5bcvm'

// No Luma iframe (tried 2026-12-15): it rendered blank on mobile until scrolled, and on desktop it brought
// Luma's own tags ("workshop", "Near Capacity") into the page. The date is computed from the fixed rhythm;
// the Luma page stays the one place to register.

// First Thursday of the month, 19:00–20:00 Vietnam time (UTC+7) = 12:00–13:00 UTC.
function firstThursdayEndUtc(year: number, month: number) {
  const firstDay = new Date(Date.UTC(year, month, 1)).getUTCDay()
  const day = 1 + ((4 - firstDay + 7) % 7)
  return new Date(Date.UTC(year, month, day, 13, 0))
}

function nextClinicLabel(now: Date = new Date()) {
  let end = firstThursdayEndUtc(now.getUTCFullYear(), now.getUTCMonth())
  if (end <= now) end = firstThursdayEndUtc(now.getUTCFullYear(), now.getUTCMonth() + 1)
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(end)
}

type ClinicInviteProps = {
  placement: 'home' | 'about' | 'innernet' | 'clinic'
  className?: string
}

export function ClinicInvite({ placement, className = '' }: ClinicInviteProps) {
  // Computed after mount, so the static export never ships a stale date.
  const [next, setNext] = useState<string | null>(null)
  useEffect(() => setNext(nextClinicLabel()), [])

  const href = `${LUMA_URL}?utm_source=iamtrung&utm_medium=website&utm_content=${placement}`
  // On /clinic this section is the top of the page, so its heading is the page's h1.
  const Heading = placement === 'clinic' ? 'h1' : 'h2'

  return (
    <section id="clinic" className={`py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-earth-light ${className}`}>
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
        <div className="space-y-4">
          <p className="text-sm font-medium uppercase tracking-widest text-earth-clay-text">Founders Clinic</p>
          <Heading className="text-3xl md:text-4xl lg:text-5xl leading-[1.1] text-earth-dark">
            Bring one decision that keeps coming back to you.
          </Heading>
        </div>
        <div className="space-y-6">
          <p className="text-xl leading-relaxed font-normal">
            Once a month, up to eight founders with a team meet online for an hour. Everyone names one decision
            that should be off their desk by now. One founder's case gets worked through live, so the room sees
            how the pattern gets read. You leave with one step to test, and next month starts with what happened.
          </p>
          <p className="text-lg text-earth-muted">
            {next ? <>Next: {next} · </> : null}Every first Thursday · 19:00–20:00 Vietnam time (GMT+7) · online · free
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
          {placement !== 'clinic' ? (
            <p className="text-sm">
              <Link href="/clinic#rooms" className="text-earth-accent hover:underline">
                Notes from every room so far →
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
