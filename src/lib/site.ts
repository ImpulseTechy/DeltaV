import type { Metadata } from 'next'

/** The public address. deltav.in redirects here, so search engines must be given this one. */
export const SITE_URL = 'https://www.deltav.in'

/**
 * Where students and colleges write to. deltav.in has no mail server (MX record), so mail to
 * hello@deltav.in bounces. Change this once that mailbox exists.
 */
export const CONTACT_EMAIL = 'deltav.admin@gmail.com'

/** The free virtual electrical lab. */
export const LAB_URL = 'https://lab.deltav.in'

/** The Calendly page for mentor calls, such as https://calendly.com/name/event. Leave it empty to pause booking: /mentors then says that it opens soon. */
export const MENTOR_BOOKING_URL: string = 'https://calendly.com/deltav-admin/free-1-1-career-call-for-ece-eee-delta-v'

export const SOCIAL_URLS = {
  instagram: 'https://www.instagram.com/deltav_club/',
  linkedin: 'https://www.linkedin.com/company/126704104',
  youtube: 'https://www.youtube.com/@DeltaV_labs',
}

/** Delta V in structured data. The shared @id tells search engines that every page means the same organisation. */
export const ORGANIZATION = { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'Delta V', url: SITE_URL }

type PageInfo = {
  title: string
  description: string
  /** Path of the page, e.g. "/courses". Becomes the canonical address. */
  path: string
  type?: 'default' | 'course' | 'workshop' | 'roadmap' | 'topic' | 'project' | 'interview'
  /** Text on the share image, when it differs from the title. */
  imageTitle?: string
}

/** Title, description, canonical address and share image for a public page. */
export function pageMetadata({ title, description, path, type = 'default', imageTitle = title }: PageInfo): Metadata {
  const image = `/og?title=${encodeURIComponent(imageTitle)}&type=${type}`
  const fullTitle = `${title} | Delta V`
  return {
    // Search results cut titles at about 60 characters, so a long one keeps its own words.
    title: fullTitle.length <= 65 ? fullTitle : title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: 'Delta V', locale: 'en_IN', images: [{ url: image }], type: 'website' },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

/** Cuts a description at a word, so search results never end in half a word. */
export function shorten(text: string, max = 155): string {
  if (text.length <= max) return text
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[\s,;:.—-]+$/, '')}…`
}
