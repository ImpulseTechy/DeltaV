import React from 'react'
import { clsx } from 'clsx'

interface SectionHeadingProps {
  label: string
  title: string
  subtitle?: string
  className?: string
  id?: string
  /** Use h1 when this is the page's main title. */
  as?: 'h1' | 'h2'
}

export default function SectionHeading({
  label,
  title,
  subtitle,
  className,
  id,
  as: Heading = 'h2',
}: SectionHeadingProps) {
  return (
    <div className={clsx('flex flex-col mb-10', className)} id={id}>
      <span className="font-mono text-[11px] text-accent tracking-widest uppercase mb-2">
        {label}
      </span>
      <Heading className="font-display text-3xl md:text-4xl text-text-primary font-semibold leading-tight mb-2">
        {title}
      </Heading>
      {subtitle && (
        <p className="font-body text-base text-text-secondary max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  )
}
