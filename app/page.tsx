import Link from "next/link"
import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { SiteFooter } from "@/components/site-footer"
import { Button } from "@/components/ui/button"
import { Navigation } from "@/components/navigation"
import { AnimatedSection } from "@/components/animated-section"
import { ClinicInvite } from "@/components/clinic-invite"
import { StructuredData, entityDescription } from "@/components/structured-data"
import { defaultOgImage, homeOgDescription } from "@/lib/og"

// Homepage — the page a referred founder checks before replying, and the page a
// partner forwards. Copy source of truth: TrungOPS context/website/entity-pages.md
// (#homepage), decided in decisions/business-positioning/2026-10-20-career-arc-as-public-proof.md.
// Each section answers one buyer question, in the order they ask it.

export const metadata = {
  description: entityDescription,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Trung Nguyen",
    title: "You hired leaders. Decisions still come back to you.",
    description: homeOgDescription,
    images: [defaultOgImage],
  },
}

const fitFor = [
  "Your team still waits for your yes on calls you already handed off.",
  "You've started to wonder whether you hired the wrong person.",
  "Or you're about to make that hire.",
]

const fitNotFor = [
  "You want someone to confirm the hire is the problem without looking at the setup.",
  "You want an interim COO.",
]

const beforeYouDecide = [
  { href: "/essays/what-happens-in-a-diagnostic", title: "What happens during a Founder Bottleneck Diagnostic?" },
  { href: "/essays/not-always-the-founder", title: "How do I know you won't just tell me I'm the bottleneck?" },
]

const sectionClass = "py-24 md:py-32 px-6 md:px-12 lg:px-24"
const headingClass = "text-3xl md:text-4xl lg:text-5xl leading-[1.1] text-earth-dark"
const bodyClass = "text-xl leading-relaxed font-normal"
const textLinkClass = "inline-flex items-center text-earth-accent hover:underline"
const labelClass = "text-sm font-medium uppercase tracking-widest text-earth-clay-text"
// Testimonials: serif italic with a clay hairline (brand/guidelines.md §5)
const quoteClass = "font-serif italic text-2xl md:text-[1.75rem] leading-snug border-l-2 border-earth-clay pl-6"

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-earth-background text-earth-dark">
      <StructuredData />
      <Navigation />

      <main className="flex-1">
        {/* 1. Hero: is this about me? */}
        <AnimatedSection className="min-h-screen flex items-center relative px-6 md:px-12 lg:px-24 pt-24 lg:pt-0">
          <div className="w-full max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
              <div className="space-y-8 order-2 lg:order-1">
                <p className={labelClass} data-depth style={{ ["--d" as string]: 1.5 }}>
                  For founders with a leadership team
                </p>
                <h1 className="text-4xl md:text-5xl lg:text-6xl leading-[1.08]">
                  You hired senior leaders to own the decisions.{" "}
                  <span className="text-earth-accent">They still come back to you.</span>
                </h1>
                <p className="text-lg md:text-xl text-earth-dark max-w-xl font-normal">
                  You'll find out why the decisions route back to you, then we move them to the people you hired
                  to own them. I'm Trung Nguyen, and I work with founder-led companies at exactly this point.
                </p>
                <div className="pt-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <Link href="/founder-diagnostic">
                    <Button
                      variant="outline"
                      size="lg"
                      className="group border-earth-accent text-earth-accent hover:bg-earth-accent/10 hover:border-earth-accent rounded-none px-8 py-6 transition-all duration-300"
                    >
                      How the diagnostic works
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                  <Link href="/about" className="text-sm text-earth-muted hover:text-earth-dark transition-colors">
                    Who is Trung Nguyen? →
                  </Link>
                </div>
                <p className="text-sm text-earth-muted max-w-xl">
                  Before this: one of two people on Contentful's security team, then infrastructure lead at Workpath.
                </p>
              </div>
              {/* Portrait shows on every screen size: a referred founder on a phone should see who they're dealing with.
                  data-p3d-trigger: five quick taps toggle the 3D easter egg (components/parallax-easter-egg.tsx). */}
              <div className="order-1 lg:order-2">
                <div
                  data-p3d-trigger
                  data-depth
                  style={{ ["--d" as string]: -1 }}
                  className="relative w-28 sm:w-36 lg:w-full lg:max-w-[400px] lg:ml-auto aspect-[4/5] overflow-hidden">
                  <Image
                    src="./trung-portrait.jpg"
                    alt="Portrait of Trung Nguyen"
                    fill
                    sizes="(min-width: 1024px) 400px, 144px"
                    className="object-cover"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </AnimatedSection>

        {/* 2. Fit: this is for you if / not for you if */}
        <AnimatedSection id="fit" className={`${sectionClass} bg-earth-light`}>
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <div className="space-y-8">
              <h2 className={headingClass}>This is for you if</h2>
              <ul className="space-y-4 text-lg font-normal list-disc pl-6">
                {fitFor.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-8">
              <h2 className={headingClass}>Not for you if</h2>
              <ul className="space-y-4 text-lg font-normal list-disc pl-6">
                {fitNotFor.map((item) => (
                  <li key={item}>{item}</li>
                ))}
                <li>
                  You don't have a team yet.{" "}
                  <Link href="/founder-diagnostic" className="text-earth-accent hover:underline">
                    Start with the diagnostic on its own.
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </AnimatedSection>

        {/* 3. Mechanism: a stage, not a character flaw */}
        <AnimatedSection id="why-it-happens" className={sectionClass}>
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <h2 className={headingClass}>It's a stage, not a character flaw</h2>
            <div className="space-y-8">
              <p className={bodyClass}>
                Bringing in managers solves the first growth crisis and starts the next one when authority doesn't
                actually move. Larry Greiner described this stage in Harvard Business Review in 1972.
              </p>
              <p className={bodyClass}>
                Sometimes it is the person. Often it's the role or an approval path nobody redesigned. Replace the
                hire without finding out which, and the next one walks into the same setup.
              </p>
              <Link href="/essays/hired-the-task-not-the-problem" className={textLinkClass}>
                I hired someone. Why is the problem still on my desk?
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </AnimatedSection>

        {/* 4. Why me: the three chairs. Claims limited to the Public facts table in TrungOPS
            decisions/business-positioning/2026-10-20-career-arc-as-public-proof.md. Older roles stay unnamed. */}
        <AnimatedSection id="why-me" className={`${sectionClass} bg-earth-light`}>
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <div>
              <h2 className={`${headingClass} mb-12`}>Someone who's sat in all three of your chairs</h2>
              <div className="relative aspect-[3/2] overflow-hidden">
                <Image
                  src="./trung-roundtable.jpg"
                  alt="Trung Nguyen explaining a point at a founder roundtable"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
            <div className="space-y-10">
              <div className="space-y-3">
                <h3 className="text-xl font-medium text-earth-accent">The founder's chair</h3>
                <p className={bodyClass}>
                  I ran a small IT consultancy, said yes to everything, burned out and lost the clients.
                </p>
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-medium text-earth-accent">The chair everything routes through</h3>
                <p className={bodyClass}>
                  At Contentful I was one of two people on the security team while sales took off. More effort
                  didn't fix it. A rule about what reaches the team did.
                </p>
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-medium text-earth-accent">The hired leader's chair</h3>
                <p className={bodyClass}>
                  At Workpath I led infrastructure. A peer review named me as the person the application depended
                  on, and a year later the team ran without me. I'd been given context and goals and left to run
                  it, which is what you hired your leader for.
                </p>
              </div>
              <p className={bodyClass}>
                Since 2025 I've run these diagnostics with founders in SaaS, legal tech, IT services, sports tech and
                e-commerce.
              </p>
              <Link href="/about#background" className={textLinkClass}>
                More about my background
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </AnimatedSection>

        {/* 5. Proof: founders and one hired leader. Alex: first name, website use cleared 2026-10-20; Dung Mai's card cut 2026-10-27 for length (still cleared,
            TrungOPS
            testimonials/wall-of-love.md); German original is the citable source. The hired-leader quote is
            from a public post by the engineer himself; it stays unattributed until he confirms naming. */}
        <AnimatedSection id="proof" className={sectionClass}>
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <h2 className={headingClass}>Who's been where you are</h2>
            <div className="space-y-12">
              <article itemScope itemType="https://schema.org/Review" className="space-y-4">
                <p className={labelClass}>A founder, before</p>
                <blockquote itemProp="reviewBody" className={`${quoteClass} space-y-4`}>
                  <p>
                    &ldquo;Endless chaos from too many projects with the wrong people, paired with my inability to let go.
                    Often whole workdays lost to paralysis.&rdquo;
                  </p>
                </blockquote>
                <footer className="text-earth-muted pl-6">
                  <cite itemProp="author" className="not-italic font-normal text-earth-dark">
                    Alex
                  </cite>
                  , founder of an IT services company, client across two engagements (translated from German)
                </footer>
              </article>
              <article className="space-y-4">
                <p className={labelClass}>A leader I hired</p>
                <blockquote className={quoteClass}>
                  &ldquo;I am deeply thankful for Trung Nguyen's trust in my potential and the chance to prove myself.&rdquo;
                </blockquote>
                <footer className="text-earth-muted pl-6">An engineer I hired at Workpath, writing about it years later</footer>
              </article>
              <Link href="/case-studies" className={textLinkClass}>
                Read the case studies
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </AnimatedSection>

        {/* 6. The path: diagnostic, then The Handoff (buyer-facing name of the Founder Dependency Reset;
            price, guarantee and partner kickoff are never published here) */}
        <AnimatedSection id="how-it-works" className={`${sectionClass} bg-earth-light`}>
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <h2 className={headingClass}>How it works</h2>
            <div className="space-y-12">
              <div className="space-y-4">
                <h3 className="text-2xl font-medium text-earth-accent">1. Founder Bottleneck Diagnostic</h3>
                <p className={bodyClass}>
                  You leave with a written diagnosis and the first change to make. 90 minutes, €750, book and pay
                  directly. It works on its own.
                </p>
                <Link href="/founder-diagnostic" className={textLinkClass}>
                  See the diagnostic
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
              <div className="space-y-4">
                <h3 className="text-2xl font-medium text-earth-accent">2. The Handoff</h3>
                <p className="text-xl leading-relaxed font-medium">30 days to get decisions off your desk and onto your leader's.</p>
                <p className={bodyClass}>
                  You or your hired leader log every decision that reaches you for a week. We change who decides
                  what with your leader in the room, run it for 30 days and compare the count to where you started.
                </p>
                <p className="text-lg text-earth-muted">Scoped and priced per company after the diagnostic.</p>
              </div>
            </div>
          </div>
        </AnimatedSection>

        {/* 7. Before you decide: bottom-of-funnel reading */}
        <AnimatedSection id="before-you-decide" className={sectionClass}>
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <h2 className={headingClass}>Before you decide</h2>
            <ul className="space-y-6">
              {beforeYouDecide.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-xl font-normal text-earth-dark hover:text-earth-accent transition-colors">
                    {item.title} →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </AnimatedSection>

        {/* 7b. The monthly open room: the step before a 1:1 for founders not ready to buy
            (TrungOPS pipeline/flow.md #GTM motion). Never on /founder-diagnostic. */}
        <ClinicInvite placement="home" />

        {/* 8. CTA — keeps id="contact" so existing /#contact links still land here.
            The page's one dark section (brand/guidelines.md §2): a deliberate change of rhythm at the decision point. */}
        <AnimatedSection id="contact" className={`${sectionClass} bg-earth-dark text-earth-background`}>
          <div className="w-full max-w-4xl mx-auto space-y-8">
            <h2 className="text-4xl md:text-5xl leading-[1.1]">
              If this is your company, start with the diagnostic.
            </h2>
            <p className={bodyClass}>
              90 minutes, €750, book and pay directly. Or message me on{" "}
              <a
                href="https://www.linkedin.com/in/ctn1991/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-earth-sand underline underline-offset-4 hover:text-earth-background"
              >
                LinkedIn
              </a>{" "}
              with the word "diagnostic" and one line on what keeps coming back to you.
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <Link href="/founder-diagnostic">
                <Button className="bg-earth-background hover:bg-white text-earth-dark rounded-none px-8 py-6">
                  Book the diagnostic
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/d/partner-one-pager" className="text-sm text-earth-sand hover:text-earth-background transition-colors">
                Referring a founder? Here's the one-pager →
              </Link>
            </div>
          </div>
        </AnimatedSection>
      </main>

      <SiteFooter />
    </div>
  )
}
