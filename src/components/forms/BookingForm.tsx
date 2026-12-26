'use client'

import React, { useState, useEffect } from 'react'
import { useForm, type FieldErrors } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, Info } from 'lucide-react'
import Button from '@/components/ui/Button'
import { bookingSchema, BookingFormData, STATES, TOPICS } from '@/lib/validations/booking'
import { useSearchParams } from 'next/navigation'
import { fireBookingRequestSubmitted } from '@/components/analytics/Analytics'
import { errorMessage } from '@/lib/errors'

export default function BookingForm() {
  const searchParams = useSearchParams()
  const initialTopic = searchParams?.get('topic') || ''
  
  const [isSuccess, setIsSuccess] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submittedEmail, setSubmittedEmail] = useState('')
  const [emailSent, setEmailSent] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      workshopTopic: initialTopic,
      venue: 'On-Campus',
    }
  })

  /** Registers a field and ties it to its label and error message for screen readers. */
  const field = (name: keyof BookingFormData) => ({
    ...register(name),
    id: name,
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })

  // Set topic if it comes from URL
  useEffect(() => {
    if (initialTopic) {
      // Validate if it's a known topic
      const isValid = TOPICS.some(t => t.value === initialTopic)
      if (isValid) {
        setValue('workshopTopic', initialTopic)
      }
    }
  }, [initialTopic, setValue])

  const onSubmit = async (data: BookingFormData) => {
    setSubmitError(null)
    
    // Additional validation for alternate date
    if (data.alternateDate && data.preferredDate) {
      const pDate = new Date(data.preferredDate)
      const aDate = new Date(data.alternateDate)
      if (aDate <= pDate) {
        setSubmitError('Alternate date must be after preferred date')
        return
      }
    }

    try {
      const res = await fetch('/api/bookings/workshop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || 'Failed to submit booking')
      }

      setSubmittedEmail(data.officialEmail)
      setEmailSent(!!result.emailSent)
      setIsSuccess(true)
      
      // Fire analytics event
      fireBookingRequestSubmitted(data.workshopTopic, data.collegeName)
      
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setSubmitError(errorMessage(err))
    }
  }

  const onError = (formErrors: FieldErrors<BookingFormData>) => {
    console.warn('Form validation failed:', formErrors)
    const errorKeys = Object.keys(formErrors)
    if (errorKeys.length > 0) {
      const firstErrorKey = errorKeys[0]
      const element = document.getElementsByName(firstErrorKey)[0]
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
        if (element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement) {
          element.focus({ preventScroll: true })
        }
      }
    }
  }

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 px-4 bg-bg-secondary rounded-lg border border-border h-full min-h-[500px]">
        <CheckCircle2 className="w-16 h-16 text-ok mb-6" />
        <h2 className="font-display font-bold text-text-primary text-3xl mb-4">Request Received!</h2>
        <p className="font-body text-text-secondary text-lg max-w-md mx-auto mb-8 leading-relaxed">
          {emailSent ? (
            <>We&apos;ve emailed you a confirmation. </>
          ) : (
            <>Your request is saved. </>
          )}
          Our team will contact you at <span className="text-text-primary">{submittedEmail}</span> within 48 hours with next steps.
        </p>
        <Button 
          variant="ghost" 
          onClick={() => {
            setIsSuccess(false)
            setValue('officialEmail', '')
            setValue('contactName', '')
            setValue('whatsappNumber', '')
          }}
        >
          Book Another Workshop
        </Button>
      </div>
    )
  }

  return (
    <div className="bg-bg-primary">
      <form onSubmit={handleSubmit(onSubmit, onError)} className="space-y-6">
        
        {submitError && (
          <div role="alert" className="p-4 rounded border border-red-500/50 bg-red-500/10 text-red-200 font-body text-sm">
            {submitError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Contact Name */}
          <div className="space-y-2">
            <label htmlFor="contactName" className="text-sm font-body text-text-secondary">Contact Name*</label>
            <input 
              {...field('contactName')} 
              placeholder="Prof. Meena Sharma"
              className={`w-full bg-bg-secondary border ${errors.contactName ? 'border-red-500' : 'border-border'} rounded px-4 py-2.5 text-text-primary font-body focus:outline-none focus:border-accent`}
            />
            {errors.contactName && <p id="contactName-error" className="text-red-500 text-xs font-body">{errors.contactName.message}</p>}
          </div>

          {/* Designation */}
          <div className="space-y-2">
            <label htmlFor="designation" className="text-sm font-body text-text-secondary">Designation*</label>
            <select 
              {...field('designation')}
              className={`w-full bg-bg-secondary border ${errors.designation ? 'border-red-500' : 'border-border'} rounded px-4 py-2.5 text-text-primary font-body focus:outline-none focus:border-accent`}
            >
              <option value="">Select Designation</option>
              <option value="TPO">TPO</option>
              <option value="Faculty Advisor">Faculty Advisor</option>
              <option value="Student Club Secretary">Student Club Secretary</option>
              <option value="HOD">HOD</option>
              <option value="Other">Other</option>
            </select>
            {errors.designation && <p id="designation-error" className="text-red-500 text-xs font-body">{errors.designation.message}</p>}
          </div>

          {/* College Name */}
          <div className="space-y-2">
            <label htmlFor="collegeName" className="text-sm font-body text-text-secondary">College Name*</label>
            <input 
              {...field('collegeName')} 
              placeholder="Full college name"
              className={`w-full bg-bg-secondary border ${errors.collegeName ? 'border-red-500' : 'border-border'} rounded px-4 py-2.5 text-text-primary font-body focus:outline-none focus:border-accent`}
            />
            {errors.collegeName && <p id="collegeName-error" className="text-red-500 text-xs font-body">{errors.collegeName.message}</p>}
          </div>

          {/* College City */}
          <div className="space-y-2">
            <label htmlFor="collegeCity" className="text-sm font-body text-text-secondary">College City*</label>
            <input 
              {...field('collegeCity')} 
              placeholder="City"
              className={`w-full bg-bg-secondary border ${errors.collegeCity ? 'border-red-500' : 'border-border'} rounded px-4 py-2.5 text-text-primary font-body focus:outline-none focus:border-accent`}
            />
            {errors.collegeCity && <p id="collegeCity-error" className="text-red-500 text-xs font-body">{errors.collegeCity.message}</p>}
          </div>

          {/* State */}
          <div className="space-y-2">
            <label htmlFor="collegeState" className="text-sm font-body text-text-secondary">State*</label>
            <select 
              {...field('collegeState')}
              className={`w-full bg-bg-secondary border ${errors.collegeState ? 'border-red-500' : 'border-border'} rounded px-4 py-2.5 text-text-primary font-body focus:outline-none focus:border-accent`}
            >
              <option value="">Select State</option>
              {STATES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            {errors.collegeState && <p id="collegeState-error" className="text-red-500 text-xs font-body">{errors.collegeState.message}</p>}
          </div>

          {/* Topic */}
          <div className="space-y-2">
            <label htmlFor="workshopTopic" className="text-sm font-body text-text-secondary">Workshop Topic*</label>
            <select 
              {...field('workshopTopic')}
              className={`w-full bg-bg-secondary border ${errors.workshopTopic ? 'border-red-500' : 'border-border'} rounded px-4 py-2.5 text-text-primary font-body focus:outline-none focus:border-accent`}
            >
              <option value="">Select Topic</option>
              {TOPICS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            {errors.workshopTopic && <p id="workshopTopic-error" className="text-red-500 text-xs font-body">{errors.workshopTopic.message}</p>}
          </div>

          {/* Official Email */}
          <div className="space-y-2">
            <label htmlFor="officialEmail" className="text-sm font-body text-text-secondary">Official Email*</label>
            <input 
              type="email"
              {...field('officialEmail')} 
              placeholder="yourname@college.edu.in"
              className={`w-full bg-bg-secondary border ${errors.officialEmail ? 'border-red-500' : 'border-border'} rounded px-4 py-2.5 text-text-primary font-body focus:outline-none focus:border-accent`}
            />
            {errors.officialEmail && <p id="officialEmail-error" className="text-red-500 text-xs font-body">{errors.officialEmail.message}</p>}
          </div>

          {/* WhatsApp */}
          <div className="space-y-2">
            <label htmlFor="whatsappNumber" className="text-sm font-body text-text-secondary">WhatsApp Number*</label>
            <div className="flex">
              <span className="inline-flex items-center px-3 bg-bg-tertiary border border-r-0 border-border text-text-secondary text-sm rounded-l">
                +91
              </span>
              <input 
                type="tel"
                {...field('whatsappNumber')} 
                placeholder="10 digit number"
                className={`w-full bg-bg-secondary border ${errors.whatsappNumber ? 'border-red-500' : 'border-border'} rounded-r px-4 py-2.5 text-text-primary font-body focus:outline-none focus:border-accent`}
              />
            </div>
            {errors.whatsappNumber && <p id="whatsappNumber-error" className="text-red-500 text-xs font-body">{errors.whatsappNumber.message}</p>}
          </div>

          {/* Preferred Date */}
          <div className="space-y-2">
            <label htmlFor="preferredDate" className="text-sm font-body text-text-secondary">Preferred Date* (min 14 days out)</label>
            <input 
              type="date"
              {...field('preferredDate')} 
              className={`w-full bg-bg-secondary border ${errors.preferredDate ? 'border-red-500' : 'border-border'} rounded px-4 py-2.5 text-text-primary font-body focus:outline-none focus:border-accent`}
            />
            {errors.preferredDate && <p id="preferredDate-error" className="text-red-500 text-xs font-body">{errors.preferredDate.message}</p>}
          </div>

          {/* Alternate Date */}
          <div className="space-y-2">
            <label htmlFor="alternateDate" className="text-sm font-body text-text-secondary">Alternate Date (Optional)</label>
            <input 
              type="date"
              {...field('alternateDate')} 
              className={`w-full bg-bg-secondary border ${errors.alternateDate ? 'border-red-500' : 'border-border'} rounded px-4 py-2.5 text-text-primary font-body focus:outline-none focus:border-accent`}
            />
            {errors.alternateDate && <p id="alternateDate-error" className="text-red-500 text-xs font-body">{errors.alternateDate.message}</p>}
          </div>

          {/* Expected Students */}
          <div className="space-y-2">
            <label htmlFor="expectedStudents" className="text-sm font-body text-text-secondary">Expected Students*</label>
            <select 
              {...field('expectedStudents')}
              className={`w-full bg-bg-secondary border ${errors.expectedStudents ? 'border-red-500' : 'border-border'} rounded px-4 py-2.5 text-text-primary font-body focus:outline-none focus:border-accent`}
            >
              <option value="">Select Count</option>
              <option value="Under 30">Under 30</option>
              <option value="30–60">30–60</option>
              <option value="60–100">60–100</option>
              <option value="100+">100+</option>
            </select>
            {errors.expectedStudents && <p id="expectedStudents-error" className="text-red-500 text-xs font-body">{errors.expectedStudents.message}</p>}
          </div>

          {/* Venue */}
          <fieldset className="space-y-2 md:col-span-2">
            <legend className="text-sm font-body text-text-secondary mb-2">Venue*</legend>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  value="On-Campus" 
                  {...register('venue')} 
                  className="w-4 h-4 text-accent bg-bg-field border-border-light focus:ring-accent/50 focus:ring-2"
                />
                <span className="text-text-primary font-body text-sm">On-Campus</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  value="Online" 
                  {...register('venue')} 
                  className="w-4 h-4 text-accent bg-bg-field border-border-light focus:ring-accent/50 focus:ring-2"
                />
                <span className="text-text-primary font-body text-sm">Online</span>
              </label>
            </div>
            {errors.venue && <p id="venue-error" className="text-red-500 text-xs font-body">{errors.venue.message}</p>}
          </fieldset>

          {/* Notes */}
          <div className="space-y-2 md:col-span-2">
            <label htmlFor="additionalNotes" className="text-sm font-body text-text-secondary">Additional Notes (Optional)</label>
            <textarea 
              {...field('additionalNotes')} 
              rows={4}
              placeholder="Any specific topics, student background, constraints..."
              className={`w-full bg-bg-secondary border ${errors.additionalNotes ? 'border-red-500' : 'border-border'} rounded px-4 py-3 text-text-primary font-body focus:outline-none focus:border-accent resize-none`}
            />
            {errors.additionalNotes && <p id="additionalNotes-error" className="text-red-500 text-xs font-body">{errors.additionalNotes.message}</p>}
          </div>

          {/* Referral */}
          <div className="space-y-2 md:col-span-2">
            <label htmlFor="referralSource" className="text-sm font-body text-text-secondary">How did you hear about us?*</label>
            <select 
              {...field('referralSource')}
              className={`w-full bg-bg-secondary border ${errors.referralSource ? 'border-red-500' : 'border-border'} rounded px-4 py-2.5 text-text-primary font-body focus:outline-none focus:border-accent`}
            >
              <option value="">Select option</option>
              <option value="Instagram">Instagram</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Referred by college">Referred by college</option>
              <option value="Google Search">Google Search</option>
              <option value="Other">Other</option>
            </select>
            {errors.referralSource && <p id="referralSource-error" className="text-red-500 text-xs font-body">{errors.referralSource.message}</p>}
          </div>

        </div>

        <div className="pt-6 border-t border-border">
          <Button 
            type="submit"
            variant="primary" 
            size="lg" 
            className="w-full"
            disabled={isSubmitting}
            loading={isSubmitting}
          >
            Submit Booking Request →
          </Button>

          <div className="mt-4 flex items-center justify-center gap-2 text-text-muted">
            <Info className="w-4 h-4" />
            <span className="font-body text-[12px]">No payment required at this stage. Our team will contact you to confirm details.</span>
          </div>
        </div>
      </form>
    </div>
  )
}
