import React from 'react'

/** Simple reading page used by Contact, Privacy, Terms and Refunds. */
export default function TextPage({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16 font-body text-text-secondary leading-relaxed">
      <h1 className="font-display font-semibold text-text-primary leading-tight mb-4">{title}</h1>
      <p className="text-lg mb-10">{intro}</p>
      <div className="space-y-8">{children}</div>
    </div>
  )
}

export function TextSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display font-semibold text-text-primary mb-3">{title}</h2>
      <div className="space-y-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-2 [&_a]:text-accent [&_a]:underline [&_a:hover]:text-accent-light">{children}</div>
    </section>
  )
}
