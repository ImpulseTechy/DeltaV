'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Plus, Edit2, Power, X, Calendar as CalendarIcon, ChevronDown, ChevronRight } from 'lucide-react'
import { clsx } from 'clsx'
import Badge from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { useAdminData } from '@/lib/data/useAdminData'
import type { AdminCourse, AdminCohort } from '@/lib/data/admin'
import { errorMessage } from '@/lib/errors'

const inputCls =
  'w-full bg-[#121212] border border-[#3F3F46] rounded p-2.5 text-white focus:border-brand-primary outline-none'

const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

type CourseForm = {
  id: string
  title: string
  badge: string
  instructor_name: string
  description: string
  price: string
  original_price: string
  is_featured: boolean
  status: 'published' | 'draft'
}

type CohortForm = {
  id: string
  course_id: string
  start_date: string
  end_date: string
  schedule_text: string
  seats: string
  price: string
  status: 'enrolling' | 'active' | 'completed'
}

const emptyCourse: CourseForm = {
  id: '', title: '', badge: '', instructor_name: '', description: '',
  price: '', original_price: '', is_featured: false, status: 'draft',
}

async function send(url: string, method: string, body: unknown) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}

function suggestCohortId(courseId: string, startDate: string) {
  if (!startDate) return ''
  const d = new Date(startDate)
  const month = d.toLocaleDateString('en-US', { month: 'short' }).toLowerCase()
  return `${courseId}-${month}-${d.getFullYear()}`
}

export default function CourseManagerPage() {
  const { data: courses, loading, error: loadError, reload } = useAdminData<AdminCourse>('courses')
  const { toast } = useToast()

  const [expanded, setExpanded] = useState<string | null>(null)
  const [courseForm, setCourseForm] = useState<CourseForm | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [cohortForm, setCohortForm] = useState<CohortForm | null>(null)
  const [cohortIdTouched, setCohortIdTouched] = useState(false)
  const [saving, setSaving] = useState(false)

  const openNewCourse = () => {
    setEditingId(null)
    setCourseForm(emptyCourse)
  }

  const openEditCourse = (c: AdminCourse) => {
    setEditingId(c.id)
    setCourseForm({
      id: c.id,
      title: c.title,
      badge: c.badge ?? '',
      instructor_name: c.instructor_name ?? '',
      description: c.description ?? '',
      price: String(c.price),
      original_price: c.original_price != null ? String(c.original_price) : '',
      is_featured: c.is_featured,
      status: c.status,
    })
  }

  const openNewCohort = (c: AdminCourse) => {
    setCohortIdTouched(false)
    setCohortForm({
      id: '', course_id: c.id, start_date: '', end_date: '', schedule_text: '',
      seats: '', price: String(c.price), status: 'enrolling',
    })
  }

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!courseForm) return
    setSaving(true)
    try {
      const { id, ...fields } = courseForm
      if (editingId) {
        await send(`/api/admin/courses/${editingId}`, 'PATCH', fields)
        toast('Course updated', 'success')
      } else {
        await send('/api/admin/courses', 'POST', { id, ...fields })
        toast('Course created', 'success')
      }
      setCourseForm(null)
      reload()
    } catch (err) {
      toast(errorMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (c: AdminCourse) => {
    const status = c.status === 'published' ? 'draft' : 'published'
    try {
      await send(`/api/admin/courses/${c.id}`, 'PATCH', { status })
      toast(status === 'published' ? 'Course published' : 'Course moved to draft (hidden from the site)', 'success')
      reload()
    } catch (err) {
      toast(errorMessage(err), 'error')
    }
  }

  const handleSaveCohort = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cohortForm) return
    setSaving(true)
    try {
      await send('/api/admin/cohorts', 'POST', cohortForm)
      toast('Cohort scheduled', 'success')
      setExpanded(cohortForm.course_id)
      setCohortForm(null)
      reload()
    } catch (err) {
      toast(errorMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleCohortStatus = async (h: AdminCohort, status: AdminCohort['status']) => {
    try {
      await send(`/api/admin/cohorts/${h.id}`, 'PATCH', { status })
      toast(`Cohort marked ${status}`, 'success')
      reload()
    } catch (err) {
      toast(errorMessage(err), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-heading font-semibold text-3xl text-white">Course Manager</h1>
          <p className="font-body text-[#A1A1AA] mt-1">
            Manage courses and cohorts. Batch dates, prices and seats here drive the public course pages and checkout.
          </p>
        </div>
        <button
          onClick={openNewCourse}
          className="bg-brand-primary text-white px-4 py-2 rounded-lg font-body text-sm font-bold flex items-center gap-2 hover:bg-[#E66000] transition-colors"
        >
          <Plus className="w-4 h-4" /> New Course
        </button>
      </div>

      <div className="bg-[#1A1A1A] border border-[#3F3F46] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-body text-sm">
            <thead className="bg-[#121212] text-[#A1A1AA]">
              <tr>
                <th className="px-6 py-4 font-medium">Title</th>
                <th className="px-6 py-4 font-medium">Topic</th>
                <th className="px-6 py-4 font-medium">Cohorts</th>
                <th className="px-6 py-4 font-medium">Enrollments</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3F3F46]">
              {(loading || loadError) && (
                <tr>
                  <td colSpan={6} className={`px-6 py-8 text-center ${loadError ? 'text-red-500' : 'text-[#A1A1AA]'}`}>
                    {loadError ? `Could not load courses: ${loadError}` : 'Loading…'}
                  </td>
                </tr>
              )}
              {!loading && !loadError && courses.length === 0 && (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-[#A1A1AA]">No courses yet.</td></tr>
              )}
              {courses.map((course) => (
                <React.Fragment key={course.id}>
                  <tr className="hover:bg-[#121212]/50 transition-colors">
                    <td className="px-6 py-4">
                      <button
                        onClick={() => setExpanded(expanded === course.id ? null : course.id)}
                        className="flex items-start gap-2 text-left"
                      >
                        {expanded === course.id
                          ? <ChevronDown className="w-4 h-4 text-[#A1A1AA] mt-0.5" />
                          : <ChevronRight className="w-4 h-4 text-[#A1A1AA] mt-0.5" />}
                        <span>
                          <span className="block text-white font-medium">{course.title}</span>
                          <span className="block text-xs text-[#A1A1AA] font-mono mt-1">/{course.id}</span>
                        </span>
                      </button>
                    </td>
                    <td className="px-6 py-4 text-[#D4D4D8]">
                      {course.badge && <span className="bg-[#27272A] px-2 py-1 rounded text-xs">{course.badge}</span>}
                    </td>
                    <td className="px-6 py-4 text-[#D4D4D8]">{course.cohorts.length}</td>
                    <td className="px-6 py-4 text-[#D4D4D8]">{course.enrollments}</td>
                    <td className="px-6 py-4">
                      <Badge variant={course.status === 'published' ? 'success' : 'default'}>
                        {course.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openNewCohort(course)}
                        className="p-2 text-blue-400 hover:text-white bg-blue-400/10 hover:bg-blue-500 rounded transition-colors inline-flex items-center gap-1"
                        title="Schedule cohort"
                      >
                        <CalendarIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditCourse(course)}
                        className="p-2 text-[#A1A1AA] hover:text-white bg-[#27272A] hover:bg-[#3F3F46] rounded transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(course)}
                        className={clsx(
                          'p-2 rounded transition-colors',
                          course.status === 'published'
                            ? 'text-yellow-500 hover:text-white bg-yellow-500/10 hover:bg-yellow-600'
                            : 'text-green-500 hover:text-white bg-green-500/10 hover:bg-green-600'
                        )}
                        title={course.status === 'published' ? 'Unpublish' : 'Publish'}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>

                  {expanded === course.id && (
                    <tr className="bg-[#121212]">
                      <td colSpan={6} className="px-6 py-4">
                        {course.cohorts.length === 0 ? (
                          <p className="text-[#A1A1AA]">
                            No cohorts yet. Schedule one with the calendar button; until then the site shows
                            &ldquo;Enrollment opens soon&rdquo;.
                          </p>
                        ) : (
                          <table className="w-full text-sm">
                            <thead className="text-[#71717A]">
                              <tr>
                                <th className="py-2 pr-4 font-medium text-left">Cohort</th>
                                <th className="py-2 pr-4 font-medium text-left">Dates</th>
                                <th className="py-2 pr-4 font-medium text-left">Price</th>
                                <th className="py-2 pr-4 font-medium text-left">Seats</th>
                                <th className="py-2 pr-4 font-medium text-left">Status</th>
                                <th className="py-2 font-medium text-right">Classroom</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#27272A]">
                              {course.cohorts.map((h) => (
                                <tr key={h.id}>
                                  <td className="py-2 pr-4 font-mono text-xs text-white">{h.id}</td>
                                  <td className="py-2 pr-4 text-[#D4D4D8]">
                                    {fmtDate(h.start_date)} – {fmtDate(h.end_date)}
                                    {h.schedule_text && <span className="block text-xs text-[#71717A]">{h.schedule_text}</span>}
                                  </td>
                                  <td className="py-2 pr-4 text-[#D4D4D8]">{inr(h.price)}</td>
                                  <td className="py-2 pr-4 text-[#D4D4D8]">{h.enrolled}{h.seats ? ` / ${h.seats}` : ''}</td>
                                  <td className="py-2 pr-4">
                                    <select
                                      value={h.status}
                                      onChange={(e) => handleCohortStatus(h, e.target.value as AdminCohort['status'])}
                                      className="bg-[#1A1A1A] border border-[#3F3F46] rounded px-2 py-1 text-white text-xs"
                                    >
                                      <option value="enrolling">Enrolling</option>
                                      <option value="active">Active (closed)</option>
                                      <option value="completed">Completed</option>
                                    </select>
                                  </td>
                                  <td className="py-2 text-right">
                                    <Link href={`/admin/cohorts/${encodeURIComponent(h.id)}`} className="text-orange hover:underline">
                                      Manage →
                                    </Link>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Course Drawer (create / edit) */}
      {courseForm && (
        <>
          <div className="fixed inset-0 bg-black/60 z-50" onClick={() => setCourseForm(null)} />
          <div className="fixed inset-y-0 right-0 w-full max-w-md bg-[#1A1A1A] border-l border-[#3F3F46] shadow-2xl z-50 overflow-y-auto">
            <div className="p-6 border-b border-[#3F3F46] flex justify-between items-center sticky top-0 bg-[#121212] z-10">
              <h2 className="font-heading font-semibold text-xl text-white">{editingId ? 'Edit Course' : 'New Course'}</h2>
              <button onClick={() => setCourseForm(null)} className="text-[#A1A1AA] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCourse} className="p-6 space-y-4 font-body text-sm">
              <div>
                <label className="block text-[#A1A1AA] mb-1">Title</label>
                <input required value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className="block text-[#A1A1AA] mb-1">Slug</label>
                <input
                  required
                  disabled={!!editingId}
                  value={courseForm.id}
                  onChange={(e) => setCourseForm({ ...courseForm, id: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                  className={clsx(inputCls, 'font-mono text-xs disabled:opacity-50')}
                  placeholder="e.g. iot-fundamentals"
                />
                <p className="text-xs text-[#71717A] mt-1">
                  {editingId ? 'The slug is the course URL and cannot change.' : 'Becomes the URL: /courses/<slug>. The page content must exist in code for this slug.'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Topic tag</label>
                  <input value={courseForm.badge} onChange={(e) => setCourseForm({ ...courseForm, badge: e.target.value })} className={inputCls} placeholder="ECE / IoT" />
                </div>
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Instructor</label>
                  <input value={courseForm.instructor_name} onChange={(e) => setCourseForm({ ...courseForm, instructor_name: e.target.value })} className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Default price (₹)</label>
                  <input required type="number" min="0" value={courseForm.price} onChange={(e) => setCourseForm({ ...courseForm, price: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Original price (₹)</label>
                  <input type="number" min="0" value={courseForm.original_price} onChange={(e) => setCourseForm({ ...courseForm, original_price: e.target.value })} className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-[#A1A1AA] mb-1">Description</label>
                <textarea rows={4} value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} className={inputCls} />
              </div>
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 text-white">
                  <input type="checkbox" checked={courseForm.is_featured} onChange={(e) => setCourseForm({ ...courseForm, is_featured: e.target.checked })} className="w-4 h-4" />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-white">
                  <input type="checkbox" checked={courseForm.status === 'published'} onChange={(e) => setCourseForm({ ...courseForm, status: e.target.checked ? 'published' : 'draft' })} className="w-4 h-4" />
                  Published
                </label>
              </div>
              <button disabled={saving} type="submit" className="w-full bg-brand-primary text-white font-bold py-3 rounded hover:bg-[#E66000] transition-colors disabled:opacity-50">
                {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Course'}
              </button>
            </form>
          </div>
        </>
      )}

      {/* Cohort Drawer */}
      {cohortForm && (
        <>
          <div className="fixed inset-0 bg-black/60 z-50" onClick={() => setCohortForm(null)} />
          <div className="fixed inset-y-0 right-0 w-full max-w-md bg-[#1A1A1A] border-l border-[#3F3F46] shadow-2xl z-50 overflow-y-auto">
            <div className="p-6 border-b border-[#3F3F46] flex justify-between items-center sticky top-0 bg-[#121212] z-10">
              <h2 className="font-heading font-semibold text-xl text-white">Schedule Cohort</h2>
              <button onClick={() => setCohortForm(null)} className="text-[#A1A1AA] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCohort} className="p-6 space-y-4 font-body text-sm">
              <p className="text-[#A1A1AA]">For <span className="font-mono text-white">{cohortForm.course_id}</span></p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Start date</label>
                  <input
                    required type="date" value={cohortForm.start_date}
                    onChange={(e) => setCohortForm({
                      ...cohortForm,
                      start_date: e.target.value,
                      id: cohortIdTouched ? cohortForm.id : suggestCohortId(cohortForm.course_id, e.target.value),
                    })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[#A1A1AA] mb-1">End date</label>
                  <input required type="date" min={cohortForm.start_date || undefined} value={cohortForm.end_date} onChange={(e) => setCohortForm({ ...cohortForm, end_date: e.target.value })} className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-[#A1A1AA] mb-1">Cohort ID</label>
                <input
                  required value={cohortForm.id}
                  onChange={(e) => { setCohortIdTouched(true); setCohortForm({ ...cohortForm, id: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') }) }}
                  className={clsx(inputCls, 'font-mono text-xs')}
                />
              </div>
              <div>
                <label className="block text-[#A1A1AA] mb-1">Schedule</label>
                <input value={cohortForm.schedule_text} onChange={(e) => setCohortForm({ ...cohortForm, schedule_text: e.target.value })} placeholder="e.g. Mon/Wed/Fri 8–9 PM IST" className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Seats (blank = unlimited)</label>
                  <input type="number" min="1" value={cohortForm.seats} onChange={(e) => setCohortForm({ ...cohortForm, seats: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Price (₹, before GST)</label>
                  <input required type="number" min="0" value={cohortForm.price} onChange={(e) => setCohortForm({ ...cohortForm, price: e.target.value })} className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-[#A1A1AA] mb-1">Status</label>
                <select value={cohortForm.status} onChange={(e) => setCohortForm({ ...cohortForm, status: e.target.value as CohortForm['status'] })} className={inputCls}>
                  <option value="enrolling">Enrolling (open for payment)</option>
                  <option value="active">Active (running, closed)</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <p className="text-xs text-[#71717A]">Zoom links are added per session on the cohort&apos;s classroom page, so only enrolled students can see them.</p>
              <button disabled={saving} type="submit" className="w-full bg-brand-primary text-white font-bold py-3 rounded hover:bg-[#E66000] transition-colors disabled:opacity-50">
                {saving ? 'Saving…' : 'Create Cohort'}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  )
}
