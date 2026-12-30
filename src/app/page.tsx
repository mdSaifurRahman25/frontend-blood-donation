import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Droplet,
  HeartHandshake,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { FaqAccordion } from "@/components/home/faq-accordion";
import { ContactSection } from "@/components/home/contact-section";
import {
  LiveHeroPreview,
  LiveImpactStats,
} from "@/components/home/live-home-sections";

const FEATURE_CARDS = [
  {
    bg: "bg-[#fff1f2]",
    pill: "Urgent Matching",
    title: "Emergency Blood Requests",
    description:
      "Post verified hospital blood requests with exact district, upazila, and required time so nearby donors can respond immediately.",
    bullets: [
      "All 8 blood groups supported",
      "Hospital & full address details",
      "Clear pending to done workflow",
      "Protected donor contact exchange",
    ],
    ctaLabel: "Browse requests",
    ctaHref: "/donation-requests",
    previewLabel: "Hospital Request",
    previewTitle: "Urgent Blood Coordination",
    previewMeta: "District, Upazila & Exact Hospital Ward",
    previewBadge: "Pending",
    previewBadgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    previewFooter: "Verified hospital request • Direct donor confirmation",
  },
  {
    bg: "bg-[#fff5e6]",
    pill: "Location Filter",
    title: "Verified Donor Search",
    description:
      "Search available donors by blood group, district, and upazila with instant filtering and downloadable PDF directory results.",
    bullets: [
      "Filter by blood group & area",
      "Only active donors displayed",
      "Clean, responsive donor cards",
      "One-click PDF export support",
    ],
    ctaLabel: "Search donors",
    ctaHref: "/search",
    previewLabel: "Donor Directory",
    previewTitle: "64 Districts Coverage",
    previewMeta: "Filter active donors by blood group & upazila",
    previewBadge: "Active Donors",
    previewBadgeClass: "bg-[#ecfdf5] text-[#009767] border-[#a4f4cf]",
    previewFooter: "Instant matching • Downloadable donor list in PDF",
  },
  {
    bg: "bg-[#e6f7ff]",
    pill: "Role Dashboards",
    title: "Track Donation Journey",
    description:
      "Dedicated dashboards for donors, volunteers, and admins to manage requests, status transitions, and user access safely.",
    bullets: [
      "Donor recent & full request tables",
      "Volunteer status coordination",
      "Admin user & analytics overview",
      "Reload-safe private routes",
    ],
    ctaLabel: "Open dashboard",
    ctaHref: "/dashboard",
    previewLabel: "Status Workflow",
    previewTitle: "End-to-End Tracking",
    previewMeta: "Pending → In Progress → Done",
    previewBadge: "Done",
    previewBadgeClass: "bg-[#ecfdf5] text-[#009767] border-[#a4f4cf]",
    previewFooter: "Role-based access for Donors, Volunteers & Admins",
  },
  {
    bg: "bg-[#f4eeff]",
    pill: "Community Support",
    title: "Funding & AI Assistant",
    description:
      "Support platform operations transparently via SSLCommerz and get quick blood-donation guidance from our built-in AI assistant.",
    bullets: [
      "SSLCommerz funding integration",
      "Live total funding dashboard",
      "Bilingual AI eligibility Q&A",
      "Clear medical safety disclaimers",
    ],
    ctaLabel: "View funding",
    ctaHref: "/funding",
    previewLabel: "Community Fund",
    previewTitle: "Transparent Operations",
    previewMeta: "SSLCommerz Verified Contributions",
    previewBadge: "Verified",
    previewBadgeClass: "bg-[#ecfdf5] text-[#009767] border-[#a4f4cf]",
    previewFooter: "100% voluntary blood matching • Community supported",
  },
];

const ELIGIBILITY_ITEMS = [
  "Age between 18 and 60 years old",
  "Body weight at least 50 kg (110 lbs)",
  "At least 3–4 months since your last whole-blood donation",
  "Feeling healthy, well-rested, and hydrated today",
];

const WHY_ITEMS = [
  {
    icon: ShieldCheck,
    iconStyle: "bg-[#ecfdf5] text-[#009767] border-[#a4f4cf]",
    title: "Safe & Verified Coordination",
    description:
      "Only active users can create requests, and donor details are shared responsibly once a donation is confirmed.",
  },
  {
    icon: MapPin,
    iconStyle: "bg-[#fff1f2] text-rose-600 border-rose-200",
    title: "District & Upazila Precision",
    description:
      "Normalized Bangladesh geocode data helps patients find donors in their exact district and upazila quickly.",
  },
  {
    icon: Clock,
    iconStyle: "bg-[#fff1f2] text-rose-600 border-rose-200",
    title: "Real-Time Status Workflow",
    description:
      "Clear transitions from Pending to In Progress to Done prevent duplicate calls and confusion for families.",
  },
  {
    icon: Sparkles,
    iconStyle: "bg-[#ecfdf5] text-[#009767] border-[#a4f4cf]",
    title: "Built-In AI Donor Guidance",
    description:
      "Instant answers on donor preparation, eligibility, and aftercare—paired with clear reminders to consult doctors.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "We needed O- blood at Dhaka Medical late at night. Within 20 minutes of posting, a verified donor confirmed and reached the ward.",
    name: "Tanvir Ahmed",
    role: "Patient Family, Dhaka",
    initials: "TA",
  },
  {
    quote:
      "The dashboard makes it effortless to track my donation requests and update status from In Progress to Done without confusion.",
    name: "Farhana Islam",
    role: "Regular Donor (B+)",
    initials: "FI",
  },
  {
    quote:
      "Clean, calm interface that doesn't overwhelm you during an emergency. Searching by upazila saved us hours of phone calls.",
    name: "Mahmudul Hasan",
    role: "Volunteer Coordinator, Chattogram",
    initials: "MH",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-zinc-700">
      <Navbar />

      <main>
        {/* 1. HERO SECTION */}
        <section
          id="hero"
          className="bg-[#fff1f2] px-4 pt-36 pb-16 md:px-12 md:pt-44 md:pb-20"
        >
          <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
            <div className="inline-flex h-8 items-center gap-2 rounded-full border border-rose-200 bg-white/85 pr-3.5 text-sm text-zinc-600">
              <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                <Droplet className="size-4 fill-white/20" />
              </span>
              <span>Blood Donation Network</span>
              <span className="hidden items-center gap-1.5 border-l border-zinc-200 pl-2 text-xs font-medium text-[#009767] sm:inline-flex">
                <span className="size-2 rounded-full bg-[#00bb7f]" />
                Active Donors Online
              </span>
            </div>

            <h1 className="mt-6 max-w-5xl text-balance text-[36px] font-medium leading-tight tracking-tight text-zinc-800 sm:text-[46px] lg:text-[54px]">
              Every Drop Connects a Life With Hope
            </h1>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-zinc-600 md:text-base">
              Find verified blood donors across Bangladesh by blood group and
              location, or respond to urgent hospital requests in minutes.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-rose-500"
              >
                Join as a Donor
                <ArrowUpRight className="size-4" />
              </Link>
              <Link
                href="/search"
                className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-6 py-3.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-slate-50"
              >
                <Search className="size-4 text-rose-600" />
                Search Donors
              </Link>
            </div>

            {/* Live Hero Request Preview backed by MongoDB */}
            <LiveHeroPreview />
          </div>
        </section>

        {/* 2. ABOUT / IMPACT + 4 LIVE STAT CARDS */}
        <section id="about" className="mt-32 px-4 md:mt-40">
          <div className="mx-auto flex max-w-7xl flex-col items-center text-center">
            <div className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 pr-3.5 text-sm text-zinc-600">
              <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                <Activity className="size-4" />
              </span>
              <span>About Us</span>
            </div>

            <h2 className="mt-6 max-w-3xl text-[30px] font-medium leading-snug tracking-tight text-zinc-800 md:text-[36px]">
              We connect willing donors and families in crisis through fast
              matching, transparent tracking, and caring community support.
            </h2>

            <Link
              href="/donation-requests"
              className="mt-9 mb-13 inline-flex items-center gap-2 rounded-full bg-zinc-800 px-5 py-3 text-sm font-medium tracking-tight text-white transition-colors hover:bg-zinc-900"
            >
              View Pending Requests
              <ArrowRight className="size-4" />
            </Link>

            <LiveImpactStats />
          </div>
        </section>

        {/* 3. FEATURED PASTEL SPLIT CARDS */}
        <section id="featured" className="mt-32 px-4 md:mt-40">
          <div className="mx-auto max-w-[1128px]">
            <div className="flex flex-col items-center text-center">
              <div className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 pr-3.5 text-sm text-zinc-600">
                <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                  <Award className="size-4" />
                </span>
                <span>Platform Features</span>
              </div>

              <h2 className="mt-5 max-w-4xl text-balance text-3xl font-medium leading-tight tracking-tight text-zinc-800 md:text-[44px]">
                Built for Calm, Reliable Coordination
              </h2>
            </div>

            <div className="mt-14 flex flex-col gap-6">
              {FEATURE_CARDS.map((card) => (
                <div
                  key={card.title}
                  className={`${card.bg} flex flex-col items-start justify-between overflow-hidden rounded-xl border border-zinc-200/70 md:flex-row md:items-center`}
                >
                  <div className="flex-1 p-6 md:p-8 lg:p-11">
                    <span className="inline-block rounded-full border border-zinc-200 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-zinc-600">
                      {card.pill}
                    </span>
                    <h2 className="mt-5 text-balance text-2xl font-medium tracking-tight text-zinc-800 md:text-[34px] lg:text-[36px]">
                      {card.title}
                    </h2>
                    <p className="mt-3 max-w-[412px] text-sm leading-relaxed text-zinc-500">
                      {card.description}
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                      {card.bullets.map((bullet) => (
                        <div key={bullet} className="flex items-center gap-2.5">
                          <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-zinc-600 text-white">
                            <Check className="size-2.5" />
                          </span>
                          <span className="text-sm text-zinc-700">{bullet}</span>
                        </div>
                      ))}
                    </div>

                    <Link
                      href={card.ctaHref}
                      className="mt-8 inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white/90 px-6 py-3 text-sm font-medium text-zinc-600 transition-colors hover:bg-white hover:text-zinc-800"
                    >
                      {card.ctaLabel}
                      <ArrowUpRight className="size-4" />
                    </Link>
                  </div>

                  <div className="w-full p-5 md:w-[440px] lg:w-[480px]">
                    <div className="flex h-[260px] flex-col justify-between rounded-lg border border-zinc-200/80 bg-white p-6 md:h-[320px]">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full border border-rose-200 bg-[#fff1f2] px-3 py-1 text-xs font-medium text-rose-600">
                          {card.previewLabel}
                        </span>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-medium ${card.previewBadgeClass}`}
                        >
                          {card.previewBadge}
                        </span>
                      </div>

                      <div>
                        <p className="font-[family-name:var(--font-urbanist)] text-2xl font-medium text-zinc-800">
                          {card.previewTitle}
                        </p>
                        <p className="mt-1 text-sm text-zinc-500">
                          {card.previewMeta}
                        </p>
                      </div>

                      <div className="space-y-2 border-t border-zinc-100 pt-4">
                        <div className="h-2 w-full rounded-full bg-zinc-100">
                          <div className="h-2 w-3/4 rounded-full bg-rose-400" />
                        </div>
                        <p className="text-xs text-zinc-500">
                          {card.previewFooter}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. WHY CHOOSE US + DONOR ELIGIBILITY CHECKLIST */}
        <section className="mt-32 px-4 md:mt-40">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col items-center text-center">
              <div className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 pr-3.5 text-sm text-zinc-600">
                <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                  <HeartHandshake className="size-4" />
                </span>
                <span>Why BloodLink</span>
              </div>
              <h2 className="mt-5 max-w-4xl text-balance text-3xl font-medium leading-tight tracking-tight text-zinc-800 md:text-[44px]">
                Saving Lives With Clarity & Trust
              </h2>
            </div>

            <div className="mx-auto mt-14 flex max-w-6xl flex-col items-center gap-12 md:mt-18 md:flex-row md:gap-16">
              <div className="flex w-full max-w-[430px] flex-col justify-between rounded-xl border border-rose-200/80 bg-[#fff1f2] p-8 md:min-h-[460px]">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#a4f4cf] bg-[#ecfdf5] px-3 py-1 text-xs font-medium text-[#009767]">
                    <CheckCircle2 className="size-3.5" />
                    Quick Eligibility Guide
                  </span>
                  <h3 className="mt-5 font-[family-name:var(--font-urbanist)] text-3xl font-medium text-zinc-800">
                    Can You Donate Blood Today?
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                    Most healthy adults can donate blood safely in under 15
                    minutes. Check the basic guidelines below before registering:
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-zinc-700">
                    {ELIGIBILITY_ITEMS.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#009767]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <Link
                    href="/register"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-rose-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-500"
                  >
                    Register as a Donor
                    <ArrowUpRight className="size-4" />
                  </Link>
                </div>
              </div>

              <div className="flex max-w-[420px] flex-col gap-10 md:gap-11">
                {WHY_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-4">
                      <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-lg border ${item.iconStyle}`}
                      >
                        <Icon className="size-5" />
                      </span>
                      <div>
                        <h3 className="text-lg font-medium text-zinc-800 lg:text-xl">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-5 text-zinc-500">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 5. TESTIMONIALS (3-COL GRID) */}
        <section id="testimonials" className="mt-32 px-4 md:mt-40">
          <div className="mx-auto max-w-[1080px]">
            <div className="flex flex-col items-center text-center">
              <div className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 pr-3.5 text-sm text-zinc-600">
                <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                  <Star className="size-4" />
                </span>
                <span>Donor Stories</span>
              </div>
              <h2 className="mt-5 max-w-3xl text-balance text-3xl font-medium leading-tight tracking-tight text-zinc-800 md:text-[44px]">
                Trusted by Donors & Families
              </h2>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {TESTIMONIALS.map((item) => (
                <div
                  key={item.name}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 p-6 transition-colors hover:bg-slate-50/50"
                >
                  <div>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="size-4 fill-rose-600 text-rose-600"
                        />
                      ))}
                    </div>
                    <p className="mt-4 text-sm/5.5 text-zinc-600">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-full bg-[#fff1f2] text-sm font-medium text-rose-600">
                      {item.initials}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-zinc-700">
                        {item.name}
                      </p>
                      <p className="text-xs text-zinc-500">{item.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. FAQ ACCORDION */}
        <section id="faq" className="mt-32 px-4 md:mt-40">
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 pr-3.5 text-sm text-zinc-600">
              <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                <Droplet className="size-4" />
              </span>
              <span>Common Questions</span>
            </div>
            <h2 className="mt-5 max-w-3xl text-balance text-3xl font-medium leading-tight tracking-tight text-zinc-800 md:text-[44px]">
              Frequently Asked Questions
            </h2>
          </div>

          <FaqAccordion />
        </section>

        {/* 7. CONTACT US / CTA GRADIENT CARD */}
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}
