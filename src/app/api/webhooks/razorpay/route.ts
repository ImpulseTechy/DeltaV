import { CONTACT_EMAIL } from '@/lib/site'
import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { Resend } from 'resend'
import { createAdminClient } from '@/lib/supabase/admin'

type Admin = ReturnType<typeof createAdminClient>

function hasValidSignature(rawBody: string, signature: string, secret: string) {
  const expected = Buffer.from(crypto.createHmac('sha256', secret).update(rawBody).digest('hex'), 'utf8')
  const received = Buffer.from(signature, 'utf8')
  return expected.length === received.length && crypto.timingSafeEqual(expected, received)
}

async function sendEnrollmentEmail(email: string, amount: number) {
  if (!process.env.RESEND_API_KEY) return
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: 'Delta V <hello@deltav.in>', // Domain must be verified in Resend
      replyTo: CONTACT_EMAIL,
      to: [email],
      subject: "You're enrolled! Here's what's next.",
      html: `
        <h2>Welcome to Delta V!</h2>
        <p>Your payment of ₹${amount} was successful, and your enrollment is confirmed.</p>
        <p>We're excited to have you on board. You can access your course materials and dashboard via the link below:</p>
        <p><a href="https://www.deltav.in/dashboard">Go to Dashboard</a></p>
        <br/>
        <p>If you have any questions, reply to this email.</p>
      `,
    })
    // Resend reports most failures in the result instead of throwing.
    if (error) console.error('Failed to send confirmation email', error)
  } catch (e) {
    console.error('Failed to send confirmation email', e)
  }
}

/**
 * A full refund ends access to the course. Partial refunds change nothing.
 * Throws on a database error so the caller returns 500 and Razorpay retries.
 */
async function handleRefund(
  supabase: Admin,
  entity: { order_id: string; amount: number; amount_refunded?: number }
): Promise<string> {
  if ((entity.amount_refunded ?? 0) < entity.amount) return 'Partial refund ignored'

  const { data: payment, error } = await supabase
    .from('payments')
    .update({ status: 'refunded' })
    .eq('razorpay_order_id', entity.order_id)
    .select('id, user_id, cohort_id')
    .maybeSingle()
  if (error) throw error
  if (!payment) return 'Refund for an unknown order ignored'

  // A student who paid twice and got one payment back keeps their place on the other payment.
  const { data: other, error: otherError } = await supabase
    .from('payments')
    .select('id')
    .eq('user_id', payment.user_id)
    .eq('cohort_id', payment.cohort_id)
    .eq('status', 'captured')
    .limit(1)
  if (otherError) throw otherError

  const { error: enrollmentError } = await supabase
    .from('enrollments')
    .update(other.length > 0 ? { payment_id: other[0].id } : { status: 'suspended' })
    .eq('payment_id', payment.id)
  if (enrollmentError) throw enrollmentError
  return 'Refund recorded'
}

/**
 * The only place enrollments are created. Razorpay retries any non-2xx response, so every step
 * is safe to repeat and a failed step returns 500: a paid student must always end up enrolled.
 */
export async function POST(request: Request) {
  try {
    const rawBody = await request.text()
    const signature = request.headers.get('X-Razorpay-Signature')

    if (!signature) {
      return NextResponse.json({ error: 'Missing Razorpay signature' }, { status: 400 })
    }

    const secret = process.env.RAZORPAY_WEBHOOK_SECRET
    if (!secret) {
      console.error('RAZORPAY_WEBHOOK_SECRET is not set')
      return NextResponse.json({ error: 'Webhook not configured' }, { status: 500 })
    }

    if (!hasValidSignature(rawBody, signature, secret)) {
      console.error('Invalid Razorpay signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    const event = JSON.parse(rawBody)
    if (event.event === 'refund.processed') {
      const message = await handleRefund(createAdminClient(), event.payload.payment.entity)
      return NextResponse.json({ received: true, message })
    }
    if (event.event !== 'payment.captured') {
      return NextResponse.json({ received: true })
    }

    const { order_id: orderId, id: paymentId, amount: paise, currency } = event.payload.payment.entity
    const supabase = createAdminClient()

    // 1. Find the payment record created by /api/orders/create
    const { data: payment, error: fetchError } = await supabase
      .from('payments')
      .select('id, user_id, cohort_id, amount, status')
      .eq('razorpay_order_id', orderId)
      .maybeSingle()

    if (fetchError) {
      console.error('Payment lookup failed:', fetchError)
      return NextResponse.json({ error: 'Payment lookup failed' }, { status: 500 })
    }
    if (!payment) {
      console.error('Payment record not found:', orderId)
      return NextResponse.json({ error: 'Payment record not found' }, { status: 404 })
    }

    // Retrying cannot fix a wrong amount, so acknowledge it and leave it for a person to review.
    if (currency !== 'INR' || paise !== payment.amount * 100) {
      console.error(`[webhook] AMOUNT MISMATCH on ${orderId}: got ${paise} ${currency}, expected ${payment.amount * 100} INR`)
      return NextResponse.json({ received: true, message: 'Amount mismatch' })
    }

    // 2. Record the capture. A refunded payment must not be reopened by a late retry.
    if (payment.status === 'refunded') {
      return NextResponse.json({ received: true, message: 'Payment was refunded' })
    }
    if (payment.status !== 'captured') {
      const { error } = await supabase
        .from('payments')
        .update({ status: 'captured', razorpay_payment_id: paymentId })
        .eq('id', payment.id)
      if (error) {
        console.error('Failed to update payment status', error)
        return NextResponse.json({ error: 'Failed to update payment' }, { status: 500 })
      }
    }

    // 3. Enroll. Runs even when the payment was already captured, because an earlier attempt may
    //    have stopped here. Existing enrollments are left untouched and return no row.
    const { data: created, error: enrollError } = await supabase
      .from('enrollments')
      .upsert(
        { user_id: payment.user_id, cohort_id: payment.cohort_id, payment_id: payment.id, status: 'active' },
        { onConflict: 'user_id,cohort_id', ignoreDuplicates: true }
      )
      .select('id')

    if (enrollError) {
      console.error(`[webhook] PAID BUT NOT ENROLLED, order ${orderId}:`, enrollError)
      return NextResponse.json({ error: 'Failed to create enrollment' }, { status: 500 })
    }

    if (created.length === 0) {
      // Either a repeat delivery, or the student paid twice for the same batch.
      const { data: existing } = await supabase
        .from('enrollments')
        .select('payment_id')
        .eq('user_id', payment.user_id)
        .eq('cohort_id', payment.cohort_id)
        .maybeSingle()
      if (existing && existing.payment_id !== payment.id) {
        console.error(`[webhook] DUPLICATE PAYMENT, refund needed: order ${orderId}, payment ${paymentId}`)
      }
      return NextResponse.json({ received: true, message: 'Already processed' })
    }

    // 4. Confirmation email (best effort, only for a new enrollment)
    const { data: userData } = await supabase.auth.admin.getUserById(payment.user_id)
    if (userData?.user?.email) await sendEnrollmentEmail(userData.user.email, payment.amount)

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}
