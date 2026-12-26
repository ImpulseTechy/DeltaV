import React, { Suspense } from 'react'
import { Check } from 'lucide-react'
import BookingForm from '@/components/forms/BookingForm'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Book a College Workshop',
  description: 'Request a hands-on IoT, robotics, drone or CubeSat workshop for your engineering college. Delta V brings the equipment and instructors.',
  path: '/book-workshop',
})

export default function BookWorkshopPage() {
  return (
    <div className="min-h-screen bg-bg-primary pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-8 lg:gap-12">
          
          {/* LEFT SIDE: Info Panel */}
          <div className="bg-bg-secondary rounded-lg p-8 border border-border h-fit lg:sticky lg:top-24 shadow-2xl">
            <h1 className="font-display font-semibold text-text-primary text-3xl sm:text-4xl leading-tight mb-4">
              Bring Delta V to Your College
            </h1>
            <p className="font-body text-text-secondary text-base leading-relaxed mb-8">
              Submit a request below. Our team responds within 48 hours with a confirmed agenda and proposed date.
            </p>

            <div className="space-y-4 mb-10">
              <div className="flex items-start gap-3">
                <Check className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                <span className="font-body text-text-primary text-sm leading-relaxed">
                  Equipment provided for most workshops — no procurement needed
                </span>
              </div>
            </div>

            <div className="border-t border-border pt-8">
              <h2 className="font-mono text-accent text-[11px] mb-6 tracking-widest uppercase">WHAT HAPPENS NEXT?</h2>
              <div className="relative border-l-2 border-border ml-2 space-y-6 pb-2">
                
                <div className="relative pl-6">
                  <div className="absolute w-3 h-3 bg-orange rounded-full -left-[7px] top-1"></div>
                  <div className="font-body text-text-primary text-sm font-medium">Step 1</div>
                  <div className="font-body text-text-muted text-[13px]">You submit this form</div>
                </div>

                <div className="relative pl-6">
                  <div className="absolute w-3 h-3 bg-border rounded-full -left-[7px] top-1"></div>
                  <div className="font-body text-text-primary text-sm font-medium">Step 2</div>
                  <div className="font-body text-text-muted text-[13px]">We contact you within 48 hrs</div>
                </div>

                <div className="relative pl-6">
                  <div className="absolute w-3 h-3 bg-border rounded-full -left-[7px] top-1"></div>
                  <div className="font-body text-text-primary text-sm font-medium">Step 3</div>
                  <div className="font-body text-text-muted text-[13px]">Date, agenda, logistics confirmed</div>
                </div>

              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Booking Form */}
          <div className="bg-bg-primary">
            <Suspense fallback={<div className="p-8 text-center text-text-muted font-body animate-pulse">Loading form...</div>}>
              <BookingForm />
            </Suspense>
          </div>

        </div>

      </div>
    </div>
  )
}
