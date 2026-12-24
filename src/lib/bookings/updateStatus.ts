import { CONTACT_EMAIL } from '@/lib/site'
import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { requireAdmin, escapeHtml } from '@/lib/auth/requireAdmin'
import { createAdminClient } from '@/lib/supabase/admin'
import { formatDate } from '@/lib/dates'

type Decision = { status: 'confirmed' } | { status: 'rejected'; reason: string }

/** Admin approves or rejects a workshop booking, then emails the coordinator. */
export async function updateBookingStatus(id: string, decision: Decision) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { data: booking, error } = await createAdminClient()
    .from('workshop_bookings')
    .update({ status: decision.status })
    .eq('id', id)
    .select('college_name, contact_name, workshop_topic, preferred_date, official_email')
    .maybeSingle()

  if (error) {
    console.error('Booking status update failed:', error)
    return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 })
  }
  if (!booking) return NextResponse.json({ error: 'Booking not found' }, { status: 404 })

  const name = escapeHtml(booking.contact_name)
  const topic = escapeHtml(booking.workshop_topic)
  const college = escapeHtml(booking.college_name)

  const html =
    decision.status === 'confirmed'
      ? `<div style="font-family: 'DM Sans', sans-serif; color: #1a1a1a;">
          <h2 style="color: #10B981;">Workshop Confirmed</h2>
          <p>Dear ${name},</p>
          <p>We are excited to confirm the <strong>${topic}</strong> workshop for <strong>${college}</strong>.</p>
          <p><strong>Date:</strong> ${escapeHtml(formatDate(booking.preferred_date))}</p>
          <p>Our team will reach out shortly to finalize the agenda and logistics.</p>
          <br/><p>Best regards,</p>
          <p><strong>The Delta V Team</strong><br/><a href="https://www.deltav.in">deltav.in</a></p>
        </div>`
      : `<div style="font-family: 'DM Sans', sans-serif; color: #1a1a1a;">
          <p>Dear ${name},</p>
          <p>Thank you for your interest in organizing the <strong>${topic}</strong> workshop at <strong>${college}</strong>.</p>
          <p>Unfortunately, we are unable to accommodate your request at this time.</p>
          <p><strong>Reason:</strong> ${escapeHtml(decision.reason)}</p>
          <p>We appreciate your interest and hope to collaborate in the future.</p>
          <br/><p>Best regards,</p>
          <p><strong>The Delta V Team</strong><br/><a href="https://www.deltav.in">deltav.in</a></p>
        </div>`

  let emailSent = false
  if (process.env.RESEND_API_KEY) {
    try {
      const { error: emailError } = await new Resend(process.env.RESEND_API_KEY).emails.send({
        from: 'Delta V Workshops <bookings@deltav.in>',
        replyTo: CONTACT_EMAIL,
        to: booking.official_email,
        subject:
          decision.status === 'confirmed'
            ? `Confirmed: Delta V Workshop at ${booking.college_name}`
            : 'Update on Delta V Workshop Request',
        html,
      })
      // Resend reports most failures in the result instead of throwing.
      if (emailError) console.error('Booking email failed:', emailError)
      else emailSent = true
    } catch (e) {
      console.error('Booking email failed:', e)
    }
  }

  return NextResponse.json({ success: true, emailSent })
}
