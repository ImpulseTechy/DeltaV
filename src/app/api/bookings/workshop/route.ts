import { CONTACT_EMAIL } from '@/lib/site'
import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { formatDate } from '@/lib/dates'
import { bookingSchema } from '@/lib/validations/booking'
import { escapeHtml } from '@/lib/auth/requireAdmin'
import { createAdminClient } from '@/lib/supabase/admin'
import { rateLimit, clientIp } from '@/lib/rateLimit'

const resend = new Resend(process.env.RESEND_API_KEY || 're_placeholder_key_1234')

export async function POST(req: NextRequest) {
  try {
    const limited = await rateLimit(req, 'workshop-booking', { limit: 3, windowSeconds: 3600 })
    if (limited) return limited
    const ip = clientIp(req)
    
    // --- Body Validation ---
    const body = await req.json()
    const result = bookingSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json({ error: 'Invalid form data', details: result.error.format() }, { status: 400 })
    }

    const data = result.data

    // Success is only reported once the request is stored in at least one place.
    let saved = false

    // --- Save to database (source of truth for the admin panel) ---
    try {
      const { error: dbError } = await createAdminClient().from('workshop_bookings').insert({
        contact_name: data.contactName,
        designation: data.designation,
        college_name: data.collegeName,
        college_city: data.collegeCity,
        college_state: data.collegeState,
        official_email: data.officialEmail,
        whatsapp_number: data.whatsappNumber,
        workshop_topic: data.workshopTopic,
        preferred_date: data.preferredDate,
        alternate_date: data.alternateDate || null,
        expected_students: data.expectedStudents,
        venue: data.venue,
        additional_notes: data.additionalNotes || null,
        referral_source: data.referralSource,
        ip_address: ip,
        status: 'pending',
      })
      if (dbError) console.error('Failed to save booking to database:', dbError)
      else saved = true
    } catch (e) {
      console.error('Database booking insert error:', e)
    }

    // --- Google Sheets Insertion ---
    const webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL
    if (webhookUrl) {
      try {
        const response = await fetch(webhookUrl, {
          method: 'POST',
          // Note: using text/plain prevents CORS preflight issues when calling Apps Script directly from browsers,
          // but since this is server-side we can safely use application/json.
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            timestamp: new Date().toISOString(),
            ip_address: ip,
            contact_name: data.contactName,
            designation: data.designation,
            college_name: data.collegeName,
            college_city: data.collegeCity,
            college_state: data.collegeState,
            official_email: data.officialEmail,
            whatsapp_number: data.whatsappNumber,
            workshop_topic: data.workshopTopic,
            preferred_date: data.preferredDate,
            alternate_date: data.alternateDate || '',
            expected_students: data.expectedStudents,
            venue: data.venue,
            additional_notes: data.additionalNotes || '',
            referral_source: data.referralSource || ''
          }),
          signal: AbortSignal.timeout(10_000),
        })
        if (response.ok) saved = true
        else console.error('Failed to save to Google Sheets:', response.status)
      } catch (e) {
        console.error('Error sending to Google Sheets Webhook:', e)
      }
    } else {
      console.warn('GOOGLE_SHEET_WEBHOOK_URL is not set. Skipping Google Sheets insertion.')
    }

    if (!saved) {
      return NextResponse.json(
        { error: `We could not save your request. Please try again, or email ${CONTACT_EMAIL}.` },
        { status: 503 }
      )
    }

    // --- Email Sending via Resend ---
    let emailSent = false
    try {
      // Only attempt to send if RESEND_API_KEY is actually configured
      if (process.env.RESEND_API_KEY) {
        const { error: emailError } = await resend.emails.send({
          from: 'Delta V Workshops <bookings@deltav.in>', // Note: domain must be verified in Resend
          replyTo: CONTACT_EMAIL,
          to: data.officialEmail,
          subject: 'Your Delta V workshop request has been received',
          html: `
            <div style="font-family: 'DM Sans', sans-serif; color: #1a1a1a;">
              <h2 style="color: #FF6B00;">Workshop Request Received</h2>
              <p>Dear ${escapeHtml(data.contactName)},</p>
              <p>Thank you for requesting the <strong>${escapeHtml(data.workshopTopic)}</strong> workshop for <strong>${escapeHtml(data.collegeName)}</strong>.</p>
              <p>We have noted your preferred date of <strong>${formatDate(data.preferredDate)}</strong>.</p>
              <p>We'll contact you within 48 hours to confirm the date, finalize the agenda, and arrange the logistics.</p>
              <br/>
              <p>Best regards,</p>
              <p><strong>The Delta V Team</strong><br/>
              <a href="https://deltav.in">deltav.in</a></p>
            </div>
          `
        })
        // Resend reports most failures in the result instead of throwing.
        if (emailError) console.error('Resend email error:', emailError)
        else emailSent = true
      } else {
        console.log('Skipping actual email send: RESEND_API_KEY not configured.')
      }
    } catch (e) {
      console.error('Resend email error:', e)
      // Continue, as returning error might break UI if Resend isn't configured
    }

    return NextResponse.json({ success: true, emailSent })

  } catch (error) {
    console.error('API Route Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
