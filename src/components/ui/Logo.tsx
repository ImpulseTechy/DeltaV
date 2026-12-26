import Image from 'next/image'
import { clsx } from 'clsx'

/** The Delta V mark: white and orange on dark pages, black and orange on light ones. Set the height. */
export default function Logo({ className }: { className?: string }) {
  const size = { width: 299, height: 179 }
  return (
    <>
      <Image {...size} alt="Delta V Logo" src="/logo-cropped.png" className={clsx('w-auto object-contain light:hidden', className)} />
      <Image {...size} alt="Delta V Logo" src="/logo-light.png" className={clsx('hidden w-auto object-contain light:block', className)} />
    </>
  )
}
