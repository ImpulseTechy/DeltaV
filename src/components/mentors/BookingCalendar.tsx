'use client'

import { useEffect, useRef, useState } from 'react'

/** Height of Calendly's month view. The time list and the form may need more. */
const MONTH_HEIGHT = 602

/** The Calendly calendar in a plain frame, so Calendly runs no code on our page. It is always as tall as its content and never scrolls inside. */
export default function BookingCalendar({ url }: { url: string }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [height, setHeight] = useState(MONTH_HEIGHT)

  useEffect(() => {
    // Calendly tells the page around it how tall it is after every step.
    const onMessage = ({ origin, source, data }: MessageEvent) => {
      if (origin !== 'https://calendly.com' || source !== frame.current?.contentWindow || data?.event !== 'calendly.page_height') return
      const needed = parseInt(data.payload?.height, 10)
      if (needed) setHeight(Math.min(Math.max(needed, MONTH_HEIGHT), 3000))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return (
    <iframe
      ref={frame}
      src={`${url}?embed_type=Inline&embed_domain=www.deltav.in&hide_event_type_details=1`}
      title="Calendar to book a call"
      loading="lazy"
      style={{ height }}
      className="block w-full"
    />
  )
}
