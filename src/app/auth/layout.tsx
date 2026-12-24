import { pageMetadata } from '@/lib/site'

export const metadata = {
  ...pageMetadata({ title: 'Sign In', description: 'Sign in to Delta V to join a course, open your classroom and download certificates.', path: '/auth' }),
  robots: { index: false },
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children
}
