'use client'

import React from 'react'
import { usePathname } from 'next/navigation'

const isAppArea = (path: string) => /^\/(dashboard|admin)(\/|$)/.test(path)
const isRoadmap = (path: string) => path.startsWith('/roadmaps/')

/** The site header, plus the space it covers. Areas with their own header do not get a second one. */
export function SiteHeader({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  if (isAppArea(path) || isRoadmap(path)) return null
  return (
    <>
      {children}
      <div className="h-16 shrink-0" />
    </>
  )
}

/** The dashboard and admin sidebars would cover the footer. */
export function SiteFooter({ children }: { children: React.ReactNode }) {
  return isAppArea(usePathname()) ? null : children
}
