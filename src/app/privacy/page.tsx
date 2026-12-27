import { CONTACT_EMAIL, pageMetadata } from '@/lib/site'
import TextPage, { TextSection } from '@/components/layout/TextPage'

export const metadata = pageMetadata({
  title: 'Privacy Policy',
  description: 'What personal information Delta V collects, why, and who processes it.',
  path: '/privacy',
})

export default function PrivacyPage() {
  return (
    <TextPage
      title="Privacy policy"
      intro="What we collect, why we need it, and how to reach us about it. Delta V is a brand of Orbital Research Lab Pvt. Ltd."
    >
      <TextSection title="What we collect">
        <ul>
          <li><strong className="text-text-primary">Your account:</strong> name and email, and the phone number, college, year and branch you choose to add.</li>
          <li><strong className="text-text-primary">Your learning:</strong> enrollments, certificates and roadmap progress.</li>
          <li><strong className="text-text-primary">Payments:</strong> the course, amount, status and Razorpay reference. We never see or store your card or bank details.</li>
          <li><strong className="text-text-primary">Workshop requests:</strong> the contact, college and event details you enter in the form.</li>
          <li><strong className="text-text-primary">Mentor calls:</strong> your name, email and question, and a phone number or link if you add one when you book.</li>
          <li><strong className="text-text-primary">Notifications:</strong> your email, if you ask us to tell you when a course or roadmap opens.</li>
          <li><strong className="text-text-primary">Your IP address:</strong> when you send a form, to block spam and abuse.</li>
        </ul>
      </TextSection>
      <TextSection title="Why we use it">
        <p>To run your account and courses, suggest roadmaps for your branch and year, take payments, issue and verify certificates, answer workshop requests, hold mentor calls, send the emails you need or asked for, and keep the site secure.</p>
      </TextSection>
      <TextSection title="What is public">
        <p>Anyone who has a certificate ID can see the name, course and dates on that certificate. Your profile, email and phone number are not public.</p>
      </TextSection>
      <TextSection title="Who processes it for us">
        <ul>
          <li>Supabase: accounts and database</li>
          <li>Vercel: website hosting</li>
          <li>Razorpay: payments</li>
          <li>Resend: email</li>
          <li>Calendly and Google Meet: booking and holding mentor calls. The Calendly calendar on our Mentors page sets its own cookies.</li>
          <li>Google: sign-in if you choose it, and spreadsheets for workshop requests</li>
          <li>Google Analytics and Meta Pixel, where enabled: how the site and our adverts are used. These set cookies.</li>
        </ul>
      </TextSection>
      <TextSection title="Cookies and browser storage">
        <p>We use cookies to keep you signed in. Roadmap progress you made here before you had an account stays in your browser until you sign in. If you choose ECE or EEE, your browser remembers that too, and it remembers light or dark mode.</p>
      </TextSection>
      <TextSection title="Your choices">
        <p>
          You can change your details on your Profile page. To get a copy of your data, correct it, have it deleted, or raise a
          complaint, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </TextSection>
    </TextPage>
  )
}
