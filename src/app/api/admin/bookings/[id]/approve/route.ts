import { NextRequest } from 'next/server'
import { updateBookingStatus } from '@/lib/bookings/updateStatus'

export async function PATCH(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  return updateBookingStatus(id, { status: 'confirmed' })
}
