import React from 'react'
import Button from '@/components/ui/Button'
import CourseCard from '@/components/ui/CourseCard'
import SectionHeading from '@/components/ui/SectionHeading'
import { Wifi, Cpu, Settings, Zap, Video, Plane, Satellite } from 'lucide-react'
import { Metadata } from 'next'
import Image from 'next/image'
import { LAB_URL } from '@/lib/lab'

export async function generateMetadata(): Promise<Metadata> {
  const title = "Hands-on Engineering Courses & Workshops"
  const description = "Stop studying theory. Start building systems. Live IoT, Robotics, and PLC courses for ECE and EEE engineering students in India."
  return {
    title: `${title} | Delta V`,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: `/og?title=${encodeURIComponent(title)}&type=default` }],
      type: 'website'
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`/og?title=${encodeURIComponent(title)}&type=default`]
    }
  }
}

export default function Home() {
  const collegeMarquee = [
    'IIIT Nagpur', 'COEP Pune', 'MIT Aurangabad', 'VIT Pune',
    'RCOEM Nagpur', 'PICT Pune', 'PCE Nagpur', 'VNIT Nagpur'
  ]

  const topics = [
    {
      id: 'WS-01',
      slug: 'iot-esp32',
      icon: Wifi,
      title: 'IoT with ESP32',
      desc: 'Sensors, MQTT, cloud dashboards. Fully hands-on.'
    },
    {
      id: 'WS-02',
      slug: 'robotics-embedded',
      icon: Cpu,
      title: 'MicroPython & Hardware Control',
      desc: '[PLACEHOLDER — content pending]'
    },
    {
      id: 'WS-03',
      slug: 'idea-to-product',
      icon: Cpu,
      title: 'Idea to Product: Rapid Prototyping with IoT',
      desc: 'Students build a personalised Desktop Companion Robot. From idea to a working device, start to finish.'
    },
    {
      id: 'WS-04',
      slug: 'drone-workshop',
      icon: Plane,
      title: 'Drone Workshop',
      desc: 'Build and fly a small ESP32-based learning drone, controlled with Python.'
    },
    {
      id: 'WS-05',
      slug: 'build-your-own-satellite',
      icon: Satellite,
      title: 'Build Your Own Satellite (Flagship)',
      desc: 'Build a functional CubeSat and work with a real ground station setup.',
      isFlagship: true
    }
  ]

  const renderText = (text: string) => {
    if (text.includes('[PLACEHOLDER')) {
      return <span className="italic text-text-muted opacity-80">{text}</span>
    }
    return text
  }

  const steps = [
    {
      num: '01',
      title: 'Discover',
      desc: 'Browse courses or workshop topics. Find what matches your semester plan.'
    },
    {
      num: '02',
      title: 'Enroll or Book',
      desc: 'Pay online for live cohort courses. Or request a free college workshop.'
    },
    {
      num: '03',
      title: 'Build & Certify',
      desc: 'Attend live sessions. Complete projects. Download your verified certificate.'
    }
  ]

  const testimonials = [
    {
      quote: 'Finally understood how I2C and UART actually work — not just pin diagrams, but actual data frames. The ESP32 project is live on my GitHub and on my resume.',
      author: 'Arjun M.',
      meta: '3rd Year ECE, MIT Aurangabad'
    },
    {
      quote: "Our robotics club booked the workshop and 40 students built a line-following robot in one day. The instructor knew the hardware inside out.",
      author: 'Priya K.',
      meta: 'Club Secretary, PICT Pune'
    },
    {
      quote: 'The PLC course is the only reason I got shortlisted for the core EEE role at Havells. The certificate has a verifiable ID — HR actually checked it.',
      author: 'Rahul D.',
      meta: 'Final Year EEE, COEP Pune'
    }
  ]

  return (
    <div className="flex flex-col w-full bg-bg-primary">
      {/* SECTION 1: HERO */}
      <section 
        className="relative w-full min-h-[90vh] flex items-center py-20 border-b border-border bg-[#121212]"
        style={{
          backgroundImage: 'linear-gradient(to right, rgba(63, 63, 70, 0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(63, 63, 70, 0.15) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
      >
        {/* Giant Watermark Delta */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden select-none">
          <span className="font-display font-bold text-[#FF6B00] opacity-[0.04] text-[60vw] leading-none">
            Δ
          </span>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full">
          <div className="max-w-[860px] mx-auto flex flex-col items-center">
            {/* Small tag */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 border border-orange/20 bg-orange-dim text-orange font-mono text-[11px] rounded mb-6 uppercase tracking-wider select-none">
              ECE/EEE Engineering Education
            </div>

            {/* Heading */}
            <h1 className="font-display text-4xl sm:text-6xl md:text-[4rem] text-white tracking-tight uppercase leading-[1.05] font-semibold mb-6">
              Stop Studying Theory.<br />
              <span className="text-orange">Start Building Systems.</span>
            </h1>

            {/* Subheading */}
            <p className="font-body text-[#A1A1AA] text-base sm:text-lg max-w-[600px] leading-[1.7] mb-8">
              Hands-on live courses and college workshops in IoT, Robotics, PLC Automation, and Embedded AI — built for ECE and EEE engineers who want real skills.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto mb-16">
              <Button variant="primary" size="lg" href="#courses" className="px-8">
                Browse Courses →
              </Button>
              <Button variant="ghost" size="lg" href="#workshop-topics" className="px-8">
                Book a Workshop for Your College
              </Button>
            </div>

            {/* Social Proof Stats */}
            <div className="grid grid-cols-3 w-full max-w-2xl border-t border-border/50 pt-8 divide-x divide-border/50">
              <div className="px-2">
                <span className="font-body font-bold text-white text-base sm:text-lg block">1,200+</span>
                <span className="font-body text-[#A1A1AA] text-[12px] sm:text-[13px]">students trained</span>
              </div>
              <div className="px-2">
                <span className="font-body font-bold text-white text-base sm:text-lg block">40+</span>
                <span className="font-body text-[#A1A1AA] text-[12px] sm:text-[13px]">college workshops</span>
              </div>
              <div className="px-2">
                <span className="font-body font-bold text-white text-base sm:text-lg block">6</span>
                <span className="font-body text-[#A1A1AA] text-[12px] sm:text-[13px]">live course topics</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: SCROLLING MARQUEE */}
      <section className="w-full bg-[#0D0D0D] py-4 border-b border-border overflow-hidden select-none">
        <div className="flex whitespace-nowrap overflow-hidden">
          <div className="flex animate-marquee shrink-0 gap-8 min-w-full items-center justify-around font-body text-[13px] text-[#52525B]">
            {collegeMarquee.map((college, idx) => (
              <span key={idx} className="inline-flex items-center gap-4">
                {college} <span className="text-orange font-bold text-xs">Δ</span>
              </span>
            ))}
          </div>
          <div className="flex animate-marquee shrink-0 gap-8 min-w-full items-center justify-around font-body text-[13px] text-[#52525B]" aria-hidden="true">
            {collegeMarquee.map((college, idx) => (
              <span key={`dup-${idx}`} className="inline-flex items-center gap-4">
                {college} <span className="text-orange font-bold text-xs">Δ</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: WORKSHOP TOPICS STRIP */}
      <section className="py-20 md:py-28 bg-[#121212] border-b border-border" id="workshop-topics">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="FOR COLLEGES"
            title="We come to your college. Your students build real things."
            subtitle="Book a free workshop. We handle equipment, delivery, and instruction."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {topics.map((topic, index) => {
              const IconComponent = topic.icon
              return (
                <div 
                  key={index}
                  className={`group flex flex-col bg-[#1A1A1A] border rounded-lg p-5 transition-all duration-300 min-h-[220px] hover:-translate-y-1 hover:bg-[#1E1E1E] ${
                    topic.isFlagship ? 'border-orange hover:border-orange-light shadow-[0_0_15px_rgba(255,107,0,0.1)] hover:shadow-[0_0_25px_rgba(255,107,0,0.25)]' : 'border-border hover:border-orange/60 hover:shadow-[0_0_20px_rgba(255,107,0,0.1)]'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <span className="font-mono text-[10px] text-[#52525B] tracking-wider flex items-center gap-2">
                      [{topic.id}]
                      {topic.isFlagship && <span className="text-orange bg-orange/10 px-1.5 py-0.5 rounded">[FLAGSHIP]</span>}
                    </span>
                    <IconComponent className="w-6 h-6 text-orange transition-transform duration-300 group-hover:scale-110" />
                  </div>
                  <h3 className="font-display text-white text-[1.2rem] uppercase font-semibold mb-2 transition-colors duration-300 group-hover:text-orange-light">
                    {renderText(topic.title)}
                  </h3>
                  <p className="font-body text-[13px] text-[#A1A1AA] leading-relaxed mb-6">
                    {renderText(topic.desc)}
                  </p>
                  <div className="mt-auto pt-2">
                    <Button variant="text" size="sm" href={`/workshops/${topic.slug}`}>
                      View Details →
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: FEATURED COURSES */}
      <section className="py-20 md:py-28 bg-[#121212] border-b border-border" id="courses">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="LIVE COHORT COURSES"
            title="Real instructors. Real projects. Real certificates."
            subtitle="Enroll in a live cohort. Build 2–3 projects. Graduate with a certificate that means something."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <CourseCard
              title="IoT with ESP32"
              topicTag="ECE / IoT"
              duration="6 weeks · 18 sessions"
              nextBatch="July 14 2026"
              price="₹1,999"
              status="open"
              slug="esp32-iot-fundamentals"
            />
            <CourseCard
              title="Embedded Systems & RTOS"
              topicTag="ECE / Embedded"
              duration="8 weeks · 24 sessions"
              nextBatch="August 4 2026"
              price="₹2,499"
              status="upcoming"
              slug="embedded-systems-rtos"
            />
            <CourseCard
              title="PLC & Industrial Automation"
              topicTag="EEE / PLC"
              duration="5 weeks · 15 sessions"
              nextBatch="August 18 2026"
              price="₹1,999"
              status="upcoming"
              slug="plc-industrial-automation"
            />
          </div>
        </div>
      </section>

      {/* SECTION 4B: FREE VIRTUAL LAB */}
      <section className="py-20 md:py-28 bg-[#121212] border-b border-border" id="virtual-lab">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            <div>
              <SectionHeading
                label="FREE VIRTUAL LAB"
                title="Wire real panels in your browser."
                subtitle="Practise what we teach between sessions. Build a star-delta starter, set a VFD, trip a breaker, find a fault with the multimeter — then simulate it and see the motor run."
                className="mb-6"
              />
              <ul className="space-y-3 mb-8">
                {[
                  '6 labs: Motor Control, Switchgear & Protection, Electrical Machines, Wiring & Distribution, Measurements and VFD',
                  '140 hands-on missions with level quizzes and interview questions',
                  'Auto-generated IEC circuit diagram, parts list and wire list for every panel',
                  'Indian R-Y-B colour code. Motor Control Lab is free without sign-in',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3">
                    <Zap className="w-4 h-4 text-orange shrink-0 mt-0.5" />
                    <span className="font-body text-[14px] text-white leading-relaxed">{t}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-4">
                <Button variant="primary" size="lg" href={LAB_URL} className="px-8">
                  Try the lab free →
                </Button>
                <span className="font-body text-[12px] text-text-muted">No install. Works on laptop and phone.</span>
              </div>
            </div>
            <a href={LAB_URL} className="block rounded-xl overflow-hidden border border-border shadow-2xl hover:border-orange/60 transition-colors">
              <Image
                src="/lab/lab-bench.jpg"
                alt="A star-delta starter wired and running in the DeltaV virtual lab: supply, breakers, push buttons, timer, three contactors and a motor"
                width={1400}
                height={1191}
                sizes="(min-width: 1024px) 600px, 100vw"
                className="w-full h-auto"
              />
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 5: HOW IT WORKS */}
      <section className="py-20 md:py-28 bg-[#121212] border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="THE PROCESS"
            title="Simple. No fluff."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-6">
            {steps.map((step, idx) => (
              <div key={idx} className="relative pl-6 pt-12 border-l border-border/30">
                {/* Watermark Number */}
                <div className="absolute top-0 left-4 font-display text-7xl font-bold text-orange opacity-25 leading-none select-none z-0">
                  {step.num}
                </div>
                {/* Content */}
                <div className="relative z-10">
                  <h4 className="font-body font-bold text-white text-lg mb-2">
                    {step.title}
                  </h4>
                  <p className="font-body text-[13px] text-[#A1A1AA] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: TESTIMONIALS */}
      <section className="py-20 md:py-28 bg-[#121212] border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="STUDENT VOICES"
            title="From students who've been through it."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            {testimonials.map((test, idx) => (
              <div key={idx} className="bg-[#1A1A1A] border border-border rounded-lg p-6 flex flex-col min-h-[200px]">
                {/* Quote Mark */}
                <span className="font-display text-4xl text-orange opacity-40 font-bold leading-none mb-2 select-none">
                  &ldquo;
                </span>
                {/* Quote */}
                <p className="font-body italic text-sm text-white leading-relaxed mb-6">
                  {test.quote}
                </p>
                {/* Author Info */}
                <div className="mt-auto">
                  <h5 className="font-body font-medium text-white text-[13px]">
                    {test.author}
                  </h5>
                  <p className="font-body text-[#52525B] text-[12px] mt-0.5">
                    {test.meta}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: BOTTOM CTA BANNER */}
      <section className="w-full bg-[#1A1A1A] border-t-4 border-orange py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl text-white font-semibold uppercase tracking-tight mb-2">
                Are you a college coordinator?
              </h2>
              <p className="font-body text-[#A1A1AA] text-sm leading-relaxed">
                Get a hands-on workshop for your students. Free for eligible colleges. We handle everything.
                After the workshop, your students can keep practising in our free virtual electrical lab.
              </p>
            </div>
            <div className="flex-shrink-0">
              <Button variant="primary" size="lg" href="/book-workshop" className="px-8">
                Book a Free Workshop →
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
