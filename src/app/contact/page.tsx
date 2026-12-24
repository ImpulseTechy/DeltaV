import { CONTACT_EMAIL, pageMetadata } from '@/lib/site'
import Link from 'next/link'
import TextPage, { TextSection } from '@/components/layout/TextPage'

export const metadata = pageMetadata({
  title: 'Contact',
  description: 'Get in touch with Delta V about roadmaps, upcoming courses, certificates and college workshops.',
  path: '/contact',
})

export default function ContactPage() {
  return (
    <TextPage title="Contact us" intro="Questions about a roadmap, an upcoming course or a certificate? Write to us and a person will reply.">
      <TextSection title="Email">
        <p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
        <p>If you paid for a course and need help, please write from the email you signed up with and include your Razorpay payment ID if you have it.</p>
      </TextSection>
      <TextSection title="College workshops">
        <p>To bring a workshop to your college, <Link href="/book-workshop">send a booking request</Link>. We reply within 48 hours.</p>
      </TextSection>
      <TextSection title="Certificates">
        <p>Employers and colleges can <Link href="/verify">check a certificate</Link> with its ID, without contacting us.</p>
      </TextSection>
      <TextSection title="Company">
        <p>Delta V is a brand of Orbital Research Lab Pvt. Ltd.</p>
      </TextSection>
    </TextPage>
  )
}
