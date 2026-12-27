import React from 'react'
import Link from 'next/link'
import { Mail } from 'lucide-react'
import Logo from '@/components/ui/Logo'
import { CONTACT_EMAIL, LAB_URL, SOCIAL_URLS } from '@/lib/site'

const Instagram = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
)

const Linkedin = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
)

const Youtube = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z" />
    <polygon points="10 15 15 12 10 9" />
  </svg>
)

export default function Footer() {
  return (
    <footer className="print:hidden bg-bg-secondary border-t border-border py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Main Grid: 4 columns on desktop, 2 on mobile */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Column 1: Brand details */}
          <div className="col-span-2 lg:col-span-1 flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-3 group w-fit">
              <Logo className="h-7" />
              <span className="font-display text-text-primary text-lg tracking-tight font-bold">
                Delta V
              </span>
            </Link>
            <p className="font-body text-[15px] text-text-body">
              Learn. Build. Launch.
            </p>
            <p className="font-body text-xs text-text-muted">
              An Orbital Research Lab brand.
            </p>
          </div>

          {/* Column 2: Platform Links */}
          <div className="flex flex-col gap-3">
            <h2 className="font-body text-sm font-semibold tracking-normal text-text-primary">
              Platform
            </h2>
            <ul className="flex flex-col gap-2 font-body text-sm text-text-secondary">
              <li>
                <Link href="/roadmaps" className="hover:text-text-primary transition-colors">
                  Roadmaps
                </Link>
              </li>
              <li>
                <Link href="/topics" className="hover:text-text-primary transition-colors">
                  Topics
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-text-primary transition-colors">
                  Projects
                </Link>
              </li>
              <li>
                <Link href="/notes" className="hover:text-text-primary transition-colors">
                  Short Notes
                </Link>
              </li>
              <li>
                <Link href="/interview-questions" className="hover:text-text-primary transition-colors">
                  Interview Questions
                </Link>
              </li>
              <li>
                <Link href="/night-before" className="hover:text-text-primary transition-colors">
                  Night Before
                </Link>
              </li>
              <li>
                <Link href="/templates" className="hover:text-text-primary transition-colors">
                  Templates
                </Link>
              </li>
              <li>
                <Link href="/mentors" className="hover:text-text-primary transition-colors">
                  Mentors
                </Link>
              </li>
              <li>
                <Link href={LAB_URL} className="hover:text-text-primary transition-colors">
                  DeltaV Lab
                </Link>
              </li>
              <li>
                <Link href="/courses" className="hover:text-text-primary transition-colors">
                  Courses
                </Link>
              </li>
              <li>
                <Link href="/workshops" className="hover:text-text-primary transition-colors">
                  Workshops
                </Link>
              </li>
              <li>
                <Link href="/book-workshop" className="hover:text-text-primary transition-colors">
                  Book a Workshop
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Company Links */}
          <div className="flex flex-col gap-3">
            <h2 className="font-body text-sm font-semibold tracking-normal text-text-primary">
              Company
            </h2>
            <ul className="flex flex-col gap-2 font-body text-sm text-text-secondary">
              <li>
                <Link href="/about" className="hover:text-text-primary transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-text-primary transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/verify" className="hover:text-text-primary transition-colors">
                  Verify Certificate
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Connect Links */}
          <div className="flex flex-col gap-3">
            <h2 className="font-body text-sm font-semibold tracking-normal text-text-primary">
              Connect
            </h2>
            <div className="flex items-center gap-4 text-text-secondary mb-2">
              <a
                href={SOCIAL_URLS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href={SOCIAL_URLS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a
                href={SOCIAL_URLS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="w-5 h-5" />
              </a>
            </div>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="flex items-center gap-2 font-body text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              <Mail className="w-4 h-4 text-accent" />
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-border/30 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-body text-text-muted">
          <span>&copy; {new Date().getFullYear()} Delta V. All rights reserved.</span>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-text-secondary transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-text-secondary transition-colors">
              Terms
            </Link>
            <Link href="/refunds" className="hover:text-text-secondary transition-colors">
              Refunds
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
