'use client'

import { CONTACT_EMAIL } from '@/lib/site'
import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Lock, X } from 'lucide-react'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { createClient } from '@/lib/supabase/client'
import { fireEnrollmentCompleted } from '@/components/analytics/Analytics'
import { errorMessage } from '@/lib/errors'

type RazorpayInstance = {
  on: (event: 'payment.failed', handler: (response: { error: { description?: string } }) => void) => void
  open: () => void
}
type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayInstance

interface EnrollModalProps {
  courseTitle: string
  cohortDates: string
  duration?: string
  price: number
  cohortId: string
  slug: string
  onClose: () => void
}

export default function EnrollModal({
  courseTitle,
  cohortDates,
  duration,
  price,
  cohortId,
  slug,
  onClose
}: EnrollModalProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'timeout'>('idle')
  const [error, setError] = useState<string | null>(null)

  const gst = Math.round(price * 0.18)
  const total = price + gst

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    document.body.appendChild(script)
    return () => {
      document.body.removeChild(script)
    }
  }, [])

  // True while Razorpay's own window is on top of this one.
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  /** Waits up to a minute for the webhook to enroll the student, whatever the network does. */
  const waitForEnrollment = async (orderId: string) => {
    setPaymentStatus('processing')
    const deadline = Date.now() + 60_000

    while (mounted.current && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 3000))
      try {
        const res = await fetch(`/api/enrollments/status?orderId=${encodeURIComponent(orderId)}`, {
          signal: AbortSignal.timeout(10_000),
        })
        const data = await res.json()
        if (data.enrolled) {
          if (!mounted.current) return
          setPaymentStatus('success')
          fireEnrollmentCompleted(slug, total)
          router.push(`/dashboard/courses/${slug}`)
          return
        }
      } catch (err) {
        console.error('Enrollment check failed, trying again:', err)
      }
    }
    if (mounted.current) setPaymentStatus('timeout')
  }

  const handlePayment = async () => {
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()

      if (!session) {
        router.push(`/auth?next=/courses/${slug}`)
        return
      }

      // Create Order
      const res = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cohortId, courseSlug: slug })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create order')
      }

      // Initialize Razorpay Options
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Delta V',
        description: `Enrollment: ${courseTitle}`,
        order_id: data.orderId,
        handler: function () {
          // DO NOT grant access here. Webhook will do it.
          // Start polling for backend confirmation
          setCheckoutOpen(false)
          waitForEnrollment(data.orderId)
        },
        prefill: {
          email: session.user.email
        },
        theme: {
          color: '#FF6B00'
        },
        modal: {
          ondismiss: function () {
            setCheckoutOpen(false)
            setLoading(false)
          }
        }
      }

      const RazorpayCheckout = (window as unknown as { Razorpay?: RazorpayConstructor }).Razorpay
      if (!RazorpayCheckout) throw new Error('Payment window failed to load. Please refresh and try again.')
      const rzp = new RazorpayCheckout(options)
      rzp.on('payment.failed', function (response: { error: { description?: string } }) {
        console.error(response.error)
        setError(response.error.description || 'Payment failed')
        setLoading(false)
      })

      setCheckoutOpen(true)
      rzp.open()
    } catch (err) {
      console.error(err)
      setCheckoutOpen(false)
      setError(errorMessage(err))
      setLoading(false)
    }
  }

  const formattedTotal = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(total)

  return (
    <Modal
      label={`Enroll in ${courseTitle}`}
      onClose={onClose}
      dismissible={paymentStatus === 'idle' && !loading}
      suspended={checkoutOpen}
      className="max-w-[480px]"
    >
        {paymentStatus === 'idle' && (
          <button 
            onClick={onClose}
            disabled={loading}
            className="absolute top-4 right-4 text-text-secondary hover:text-text-primary transition-colors" aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="p-6 md:p-8" aria-live="polite">
          {paymentStatus === 'idle' && (
            <>
              <h2 className="font-display font-semibold text-2xl text-text-primary mb-6">Order Summary</h2>
              
              <div className="mb-6 space-y-1">
                <h3 className="text-text-primary font-medium text-lg leading-tight">{courseTitle}</h3>
                <p className="text-text-secondary text-sm">{cohortDates}{duration ? ` • ${duration}` : ''}</p>
              </div>

              <div className="bg-bg-tertiary border border-border rounded-lg p-4 space-y-3 mb-6">
                <div className="flex justify-between text-text-secondary text-sm">
                  <span>Course fee</span>
                  <span>₹{price.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-text-secondary text-sm">
                  <span>GST (18%)</span>
                  <span>₹{gst.toLocaleString('en-IN')}</span>
                </div>
                <div className="w-full h-[1px] bg-border my-2"></div>
                <div className="flex justify-between text-text-primary font-medium text-lg">
                  <span>Total</span>
                  <span>{formattedTotal}</span>
                </div>
              </div>

              {error && (
                <div role="alert" className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded text-red-500 text-sm">
                  {error}
                </div>
              )}

              <Button 
                onClick={handlePayment} 
                loading={loading}
                className="w-full mb-4 py-3"
              >
                Pay {formattedTotal} via Razorpay →
              </Button>

              <div className="flex flex-col gap-3 text-center">
                <div className="flex items-center justify-center gap-1.5 text-text-muted text-[12px]">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Secured by Razorpay. Delta V does not store your card details.</span>
                </div>
                <p className="text-text-muted text-[12px]">
                  Full refund up to 48 hours before the first session.{' '}
                  <a href="/refunds" target="_blank" className="underline hover:text-text-primary">Refund policy</a>
                </p>
              </div>
            </>
          )}

          {paymentStatus === 'processing' && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent mb-6"></div>
              <h2 className="text-text-primary font-display text-2xl font-semibold mb-2">Processing Payment</h2>
              <p className="text-text-secondary text-sm">
                Please do not close this window or click back.<br/>We are confirming your enrollment.
              </p>
            </div>
          )}

          {paymentStatus === 'success' && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-6">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-text-primary font-display text-2xl font-semibold mb-2">Enrollment Confirmed!</h2>
              <p className="text-text-secondary text-sm mb-6">Redirecting you to the dashboard...</p>
            </div>
          )}

          {paymentStatus === 'timeout' && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-16 h-16 bg-orange/20 text-accent rounded-full flex items-center justify-center mb-6">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-text-primary font-display text-2xl font-semibold mb-2">Payment Received</h2>
              <p className="text-text-secondary text-sm mb-6">
                Your enrollment is still being confirmed, so please do not pay again. Check your dashboard in a few minutes, or email {CONTACT_EMAIL} if it does not appear.
              </p>
              <Button href="/dashboard" className="w-full">
                Go to Dashboard
              </Button>
            </div>
          )}
        </div>
    </Modal>
  )
}
