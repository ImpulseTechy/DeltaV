import { CONTACT_EMAIL, pageMetadata } from '@/lib/site'
import Link from 'next/link'
import TextPage, { TextSection } from '@/components/layout/TextPage'

export const metadata = pageMetadata({
  title: 'Terms of Use',
  description: 'The terms for using the Delta V website, courses, workshops and certificates.',
  path: '/terms',
})

export default function TermsPage() {
  return (
    <TextPage
      title="Terms of use"
      intro="These terms apply when you use this website, join a course or book a workshop. Delta V is a brand of Orbital Research Lab Pvt. Ltd."
    >
      <TextSection title="Your account">
        <p>Use your own email address, and enter your real name: it is printed on your certificates. Keep your sign-in codes to yourself.</p>
      </TextSection>
      <TextSection title="Courses and payment">
        <ul>
          <li>A course can be bought only while enrollment for a batch is open.</li>
          <li>Prices are in Indian rupees. GST is added and shown before you pay.</li>
          <li>Payments are handled by Razorpay. Your place is confirmed once Razorpay confirms the payment.</li>
          <li>Enrollment is for you and for the batch you chose. Please do not share class links, recordings or materials.</li>
        </ul>
      </TextSection>
      <TextSection title="Refunds">
        <p>See our <Link href="/refunds">refund and cancellation policy</Link>.</p>
      </TextSection>
      <TextSection title="College workshops">
        <p>A booking request is not a confirmed booking. The date, agenda and arrangements are final once we confirm them with your college.</p>
      </TextSection>
      <TextSection title="Certificates">
        <p>
          Anyone with a certificate ID can <Link href="/verify">check it</Link> and see the name, course and dates on it. We may
          revoke a certificate that was issued by mistake or obtained dishonestly.
        </p>
      </TextSection>
      <TextSection title="Roadmaps and links">
        <p>Roadmaps are free learning guides. They link to other websites that we do not control.</p>
      </TextSection>
      <TextSection title="Questions">
        <p>Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
      </TextSection>
    </TextPage>
  )
}
