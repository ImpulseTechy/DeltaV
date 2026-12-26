import Button from '@/components/ui/Button'

export const metadata = { title: 'Page Not Found | Delta V' }

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 sm:py-32 text-center">
      <p className="font-mono text-accent text-sm mb-4">404</p>
      <h1 className="font-display font-semibold text-text-primary text-4xl mb-4">We could not find that page</h1>
      <p className="font-body text-text-secondary mb-8">The link may be old or mistyped. These are good places to continue.</p>
      <div className="flex flex-col sm:flex-row justify-center gap-3">
        <Button href="/roadmaps" size="lg">Open the Roadmaps</Button>
        <Button href="/" size="lg" variant="ghost">Go to the Home Page</Button>
      </div>
    </div>
  )
}
