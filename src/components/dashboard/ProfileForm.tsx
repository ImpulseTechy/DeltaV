'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { createClient } from '@/lib/supabase/client'
import { BRANCHES, YEARS, nameProblem } from '@/lib/profile'

type ProfileFields = { name: string; phone: string; college: string; year: string; branch: string }

const inputCls =
  'w-full bg-bg-field border border-border-light text-text-primary rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent disabled:opacity-50'

export default function ProfileForm({ userId, initial }: { userId: string; initial: ProfileFields }) {
  const router = useRouter()
  const { toast } = useToast()
  const [fields, setFields] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const field = (key: keyof ProfileFields) => ({
    id: key,
    value: fields[key],
    disabled: saving,
    className: inputCls,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setFields({ ...fields, [key]: e.target.value }),
  })
  // Keeps a saved value that is not in the list selectable instead of silently dropping it.
  const options = (list: string[], current: string) => (current && !list.includes(current) ? [current, ...list] : list)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const problem = nameProblem(fields.name)
    if (problem) return setError(problem)
    if (fields.phone && !/^\+?[0-9 ]{10,15}$/.test(fields.phone.trim())) {
      return setError('Please enter a valid phone number, or leave it empty.')
    }

    setSaving(true)
    setError(null)
    const name = fields.name.trim()
    const { data, error: saveError } = await createClient()
      .from('profiles')
      .update({
        name,
        full_name: name,
        phone: fields.phone.trim() || null,
        college: fields.college.trim(),
        year: fields.year || null,
        branch: fields.branch || null,
      })
      .eq('id', userId)
      .select('id')
    setSaving(false)

    if (saveError || !data?.length) {
      console.error('Profile update failed:', saveError)
      setError('Could not save your profile. Please try again.')
      return
    }
    toast('Profile saved', 'success')
    router.refresh()
  }

  const labelCls = 'block text-sm font-medium text-text-primary mb-1.5'
  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-bg-secondary border border-border rounded-xl p-6 font-body">
      <div>
        <label htmlFor="name" className={labelCls}>Full name</label>
        <input {...field('name')} type="text" required maxLength={80} autoComplete="name" />
        <p className="text-text-secondary text-xs mt-1.5">
          Printed on certificates, so use English letters. Certificates you already have do not change.
        </p>
      </div>
      <div>
        <label htmlFor="phone" className={labelCls}>Phone (optional)</label>
        <input {...field('phone')} type="tel" autoComplete="tel" />
      </div>
      <div>
        <label htmlFor="college" className={labelCls}>College</label>
        <input {...field('college')} type="text" maxLength={200} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="year" className={labelCls}>Year of study</label>
          <select {...field('year')}>
            <option value="">Not set</option>
            {options(YEARS, initial.year).map((y) => <option key={y}>{y}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="branch" className={labelCls}>Branch</label>
          <select {...field('branch')}>
            <option value="">Not set</option>
            {options(BRANCHES, initial.branch).map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
      </div>
      {error && <p role="alert" className="text-red-500 text-sm">{error}</p>}
      <Button type="submit" loading={saving}>Save changes</Button>
    </form>
  )
}
