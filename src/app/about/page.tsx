import React from 'react'
import Link from 'next/link'
import { LAB_URL, pageMetadata } from '@/lib/site'
import SectionHeading from '@/components/ui/SectionHeading'

export const metadata = pageMetadata({
  title: 'What Is Delta V? Learning for ECE and EEE',
  description: 'Delta V is an Orbital Research Lab brand dedicated to bringing hands-on engineering education to ECE and EEE students across India.',
  path: '/about',
})

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-bg-primary pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          as="h1"
          label="OUR MISSION" 
          title="Bridging the gap between theory and industry." 
          subtitle="Delta V helps ECE and EEE students learn by building."
        />
        
        <div className="mt-12 text-text-secondary font-body max-w-3xl leading-relaxed space-y-6">
          <p>
            The traditional engineering curriculum often leaves students with strong theoretical knowledge but a significant lack of practical, hands-on experience. At Delta V, we believe that true engineering is learned by building, breaking, and iterating.
          </p>
          <p>
            Born out of Orbital Research Lab, we bring industry-grade tools, workflows, and standards to students through free roadmaps, a virtual electrical lab and in-person college workshops. Live online courses are coming next.
          </p>

          <h2 className="pt-6 font-display text-2xl font-semibold text-text-primary">What is Delta V?</h2>
          <p>
            Delta V is an Indian learning site for ECE and EEE students. It shows what to learn for each core engineering career, in what order, and lets you practise it for free.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li><Link href="/roadmaps" className="text-accent underline">Career roadmaps</Link>: step-by-step paths for embedded, IoT, VLSI, PCB, robotics, automation and more. Free, no account needed.</li>
            <li><Link href="/topics" className="text-accent underline">Topic notes</Link> and <Link href="/interview-questions" className="text-accent underline">interview questions</Link>: key points, practice and answers. Free.</li>
            <li><a href={LAB_URL} className="text-accent underline">DeltaV Lab</a>: a virtual electrical lab in your browser for motor control, switchgear, drives and PLC panels. Free.</li>
            <li><Link href="/book-workshop" className="text-accent underline">College workshops</Link>: hands-on sessions at your college.</li>
            <li><Link href="/courses" className="text-accent underline">Live courses</Link>: upcoming, not on sale yet.</li>
          </ul>
          <p>Delta V is not connected with Emerson&apos;s DeltaV distributed control system.</p>
        </div>
      </div>
    </div>
  )
}
