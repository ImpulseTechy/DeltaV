import { redirect } from 'next/navigation'

// Workshops are listed on the home page.
export default function WorkshopsPage() {
  redirect('/#workshop-topics')
}
