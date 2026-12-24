import { CONTACT_EMAIL } from '@/lib/site'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import Razorpay from 'razorpay'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { cohortId, courseSlug } = body

    if (typeof cohortId !== 'string' || typeof courseSlug !== 'string' || !cohortId || !courseSlug) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // 1. Check if already enrolled
    const { data: existingEnrollment } = await supabase
      .from('enrollments')
      .select('id, status')
      .eq('user_id', user.id)
      .eq('cohort_id', cohortId)
      .maybeSingle()

    if (existingEnrollment?.status === 'suspended') {
      return NextResponse.json(
        { error: `Your enrollment in this batch was cancelled. Please email ${CONTACT_EMAIL} to join again.` },
        { status: 409 }
      )
    }
    if (existingEnrollment) {
      return NextResponse.json({ error: 'You are already enrolled in this cohort.' }, { status: 400 })
    }

    // 2. Fetch the cohort and make sure it is open for this course
    const { data: cohort, error: cohortError } = await supabase
      .from('cohorts')
      .select('price, course_id, status, end_date, seats')
      .eq('id', cohortId)
      .maybeSingle()

    if (cohortError || !cohort) {
      return NextResponse.json({ error: 'Cohort not found.' }, { status: 404 })
    }

    if (cohort.course_id !== courseSlug) {
      return NextResponse.json({ error: 'This batch does not belong to this course.' }, { status: 400 })
    }

    // RLS returns only published courses, so a draft course comes back empty.
    const { data: course } = await supabase.from('courses').select('id').eq('id', courseSlug).maybeSingle()
    if (!course) {
      return NextResponse.json({ error: 'This course is not open for enrollment.' }, { status: 409 })
    }

    const today = new Date().toISOString().slice(0, 10)
    if (cohort.status !== 'enrolling' || cohort.end_date < today) {
      return NextResponse.json({ error: 'Enrollment for this batch is closed.' }, { status: 409 })
    }

    if (cohort.seats) {
      const { data: taken } = await supabase.rpc('cohort_seats_taken', { p_cohort_id: cohortId })
      if (typeof taken === 'number' && taken >= cohort.seats) {
        return NextResponse.json({ error: 'This batch is full.' }, { status: 409 })
      }
    }

    // Calculate total including 18% GST
    const price = cohort.price
    const gst = Math.round(price * 0.18)
    const total = price + gst

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || ''
    const keySecret = process.env.RAZORPAY_KEY_SECRET || ''

    if (!keyId || !keySecret) {
      console.error('Razorpay keys are not configured')
      return NextResponse.json({ error: 'Payments are temporarily unavailable.' }, { status: 503 })
    }

    // 3. Create Razorpay order
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret
    })

    // Reuse the student's unpaid order for this batch. Razorpay accepts only one payment per
    // order, so a second tab or a retry cannot charge them twice.
    const admin = createAdminClient()
    const { data: previous } = await admin
      .from('payments')
      .select('razorpay_order_id')
      .eq('user_id', user.id)
      .eq('cohort_id', cohortId)
      .eq('amount', total)
      .eq('status', 'created')
      .order('created_at', { ascending: false })
      .limit(1)
    if (previous?.length) {
      try {
        const order = await razorpay.orders.fetch(previous[0].razorpay_order_id)
        if (order.status === 'paid') {
          return NextResponse.json(
            { error: 'We already received your payment and are confirming it. Please check your dashboard in a few minutes.' },
            { status: 409 }
          )
        }
        return NextResponse.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId })
      } catch (error) {
        // For example an order made with old API keys: start a new one.
        console.error('Could not reuse order, creating a new one:', error)
      }
    }

    const rzpOrder = await razorpay.orders.create({
      amount: total * 100, // Amount in paise
      currency: 'INR',
      receipt: `dv_${user.id}_${cohortId}`.slice(0, 40) // receipt has max length
    })

    if (!rzpOrder || !rzpOrder.id) {
      throw new Error('Failed to create Razorpay order')
    }

    // 4. Save pending order to Supabase
    const { error: paymentError } = await admin
      .from('payments')
      .insert({
        user_id: user.id,
        cohort_id: cohortId,
        razorpay_order_id: rzpOrder.id,
        amount: total,
        status: 'created'
      })

    if (paymentError) {
      console.error('Error saving payment record:', paymentError)
      return NextResponse.json({ error: 'Failed to initialize payment' }, { status: 500 })
    }

    return NextResponse.json({
      orderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: keyId
    })

  } catch (error) {
    console.error('Create Order Error:', error)
    return NextResponse.json({ error: 'Could not start payment. Please try again.' }, { status: 500 })
  }
}
