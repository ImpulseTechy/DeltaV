import { NextRequest, NextResponse } from 'next/server'
import { updateBookingStatus } from '@/lib/bookings/updateStatus'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json().catch(() => ({}))
  const reason = typeof body.reason === 'string' ? body.reason.trim().slice(0, 1000) : ''
  if (!reason) {
    return NextResponse.json({ error: 'A rejection reason is required' }, { status: 400 })
  }
  return updateBookingStatus(id, { status: 'rejected', reason })
}
