import Link from "next/link";
import { Droplet, Mail, MapPin, Phone } from "lucide-react";

function XLogoIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-3.5 fill-current"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-3.5 fill-none stroke-current"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-3.5 fill-none stroke-current"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="mt-36 pb-6 md:mt-44">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-24 xl:px-32">
        <div className="flex flex-col flex-wrap justify-between gap-12 pb-16 md:flex-row">
          <div className="max-w-[336px]">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                <Droplet className="size-4 fill-white/20" />
              </span>
              <span className="font-[family-name:var(--font-urbanist)] text-xl font-semibold tracking-tight text-zinc-800">
                BloodLink
              </span>
            </Link>
            <p className="mt-4 text-sm/5.5 text-zinc-500">
              Connecting compassionate blood donors with families in urgent need
              across all 64 districts of Bangladesh—fast, verified, and free.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow on X"
                className="flex size-[30px] items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition-colors hover:bg-slate-50 hover:text-zinc-800"
              >
                <XLogoIcon />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow on Facebook"
                className="flex size-[30px] items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition-colors hover:bg-slate-50 hover:text-zinc-800"
              >
                <FacebookIcon />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow on LinkedIn"
                className="flex size-[30px] items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition-colors hover:bg-slate-50 hover:text-zinc-800"
              >
                <LinkedinIcon />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-zinc-800">Quick Links</h3>
            <ul className="mt-4 space-y-3 text-sm text-zinc-500">
              <li>
                <Link href="/emergency" className="hover:text-zinc-800">
                  Emergency Request (OTP)
                </Link>
              </li>
              <li>
                <Link href="/partners" className="hover:text-zinc-800">
                  Partner Blood Clubs
                </Link>
              </li>
              <li>
                <Link href="/donors" className="hover:text-zinc-800">
                  64 Districts Directory
                </Link>
              </li>
              <li>
                <Link href="/transparency" className="hover:text-zinc-800">
                  Transparency Report
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-zinc-800">
                  Search Donors
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-medium text-zinc-800">For Donors</h3>
            <ul className="mt-4 space-y-3 text-sm text-zinc-500">
              <li>
                <Link href="/register" className="hover:text-zinc-800">
                  Join as a Donor
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-zinc-800">
                  Donor Login
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-zinc-800">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/funding" className="hover:text-zinc-800">
                  Community Funding
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-zinc-800">
                  Eligibility FAQs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-medium text-zinc-800">Contact Us</h3>
            <ul className="mt-4 space-y-3 text-sm text-zinc-500">
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-rose-500" />
                <span>support@bloodlink.org</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-4 text-rose-500" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="size-4 text-rose-500" />
                <span>Dhaka, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-zinc-200 pt-5 text-sm text-zinc-400 md:flex-row">
          <p>&copy; 2026 BloodLink. All rights reserved.</p>
          <div className="flex items-center gap-8">
            <Link href="/privacy-policy" className="hover:text-zinc-600">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-zinc-600">
              Terms of Service
            </Link>
            <Link href="/#contact" className="hover:text-zinc-600">
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
