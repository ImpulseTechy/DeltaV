import React from 'react'
import { pageMetadata } from '@/lib/site'
import SectionHeading from '@/components/ui/SectionHeading'

export const metadata = pageMetadata({
  title: 'About Delta V',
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
          subtitle="Delta V provides world-class hands-on education for the next generation of hardware engineers."
        />
        
        <div className="mt-12 text-text-secondary font-body max-w-3xl leading-relaxed space-y-6">
          <p>
            The traditional engineering curriculum often leaves students with strong theoretical knowledge but a significant lack of practical, hands-on experience. At Delta V, we believe that true engineering is learned by building, breaking, and iterating.
          </p>
          <p>
            Born out of Orbital Research Lab, we bring industry-grade tools, workflows, and standards directly into the classroom through our live online cohorts and in-person college workshops.
          </p>
        </div>
      </div>
    </div>
  )
}
