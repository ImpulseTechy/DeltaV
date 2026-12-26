import Link from 'next/link'
import JsonLd from './JsonLd'
import { SITE_URL } from '@/lib/site'

/** Where this page sits, for visitors and for search engines. The last item is the page itself. */
export default function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="font-body text-sm text-text-secondary">
      <JsonLd data={{
        '@type': 'BreadcrumbList',
        itemListElement: items.map(({ name, path }, i) => ({
          '@type': 'ListItem', position: i + 1, name, item: SITE_URL + path,
        })),
      }} />
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map(({ name, path }, i) => (
          <li key={path} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">›</span>}
            {i < items.length - 1
              ? <Link href={path} className="py-1 hover:text-text-primary transition-colors">{name}</Link>
              : <span aria-current="page" className="text-text-body">{name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}
