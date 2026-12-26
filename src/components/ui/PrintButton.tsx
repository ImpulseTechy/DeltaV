'use client'

import { Printer } from 'lucide-react'

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl bg-orange px-5 py-3 font-body text-base font-semibold text-on-orange transition-colors hover:bg-orange-light print:hidden">
      <Printer aria-hidden="true" className="h-5 w-5" /> Print or save as PDF
    </button>
  )
}
