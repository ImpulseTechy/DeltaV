import { CONTACT_EMAIL, pageMetadata } from '@/lib/site'
import TextPage, { TextSection } from '@/components/layout/TextPage'

export const metadata = pageMetadata({
  title: 'Refunds and Cancellation',
  description: 'How to cancel a Delta V course enrollment and get a full refund, up to 48 hours before the first session of your batch.',
  path: '/refunds',
})

export default function RefundsPage() {
  return (
    <TextPage title="Refunds and cancellation" intro="You can cancel and get a full refund up to 48 hours before the first session of your batch.">
      <TextSection title="How to ask for a refund">
        <p>
          Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> from the address you signed up with. Tell us the
          course, the batch and, if you have it, your Razorpay payment ID.
        </p>
      </TextSection>
      <TextSection title="What happens next">
        <ul>
          <li>The refund goes back through Razorpay to the payment method you used.</li>
          <li>Your access to that batch ends once the full refund is processed.</li>
        </ul>
      </TextSection>
      <TextSection title="Paid twice by mistake?">
        <p>Email us and we will refund the extra payment. You keep your place in the course.</p>
      </TextSection>
      <TextSection title="Other situations">
        <p>If the 48-hour point has passed, or a batch is changed or cancelled, email us and we will tell you what options you have.</p>
      </TextSection>
    </TextPage>
  )
}
