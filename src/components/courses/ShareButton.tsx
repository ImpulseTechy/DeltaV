'use client'

import { Share2 } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'

export default function ShareButton({ title }: { title: string }) {
  const { toast } = useToast()

  const share = async () => {
    const url = window.location.origin + window.location.pathname
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
      } else {
        await navigator.clipboard.writeText(url)
        toast('Link copied', 'success')
      }
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return
      toast(`Could not share. Copy this link: ${url}`, 'error')
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="flex items-center gap-3 font-body text-text-secondary hover:text-accent text-[13px] transition-colors"
    >
      <Share2 className="w-4 h-4" /> Share this course
    </button>
  )
}
