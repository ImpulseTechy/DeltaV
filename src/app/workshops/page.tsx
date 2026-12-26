import Link from 'next/link'
import { Cpu, Plane, Satellite, Wifi } from 'lucide-react'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import Button from '@/components/ui/Button'
import { publishable } from '@/lib/content/placeholder'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Hands-On Workshops for Engineering Colleges',
  description: 'Hands-on workshops at your college for ECE and EEE students: IoT, MicroPython, rapid prototyping, drones and small satellites.',
  path: '/workshops',
})

const WORKSHOPS = [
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

export default function WorkshopsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Workshops', path: '/workshops' }]} />
      <h1 className="mt-6 font-display text-4xl md:text-5xl font-semibold leading-tight text-text-primary">Workshops for colleges</h1>
      <p className="mt-4 max-w-2xl font-body text-lg leading-relaxed text-text-body">
        We come to your college and your students build real things. We handle the equipment and the teaching. Free for eligible colleges.
      </p>
      <Button variant="primary" size="lg" href="/book-workshop" className="mt-6">Book a Workshop →</Button>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2">
        {WORKSHOPS.map(({ slug, icon: Icon, title, desc, isFlagship }) => (
          <li key={slug}>
            <Link href={`/workshops/${slug}`} className="group flex h-full gap-4 rounded-lg border border-border bg-bg-secondary p-5 transition-colors hover:border-accent/60">
              <Icon aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-accent" />
              <span>
                <span className="block font-display text-lg font-semibold leading-snug text-text-primary group-hover:text-accent-light transition-colors">
                  {title}{isFlagship && ' (Flagship)'}
                </span>
                {publishable(desc) && <span className="mt-1 block font-body text-sm leading-relaxed text-text-secondary">{publishable(desc)}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
