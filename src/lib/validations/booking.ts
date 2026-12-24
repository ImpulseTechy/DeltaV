import * as z from 'zod'

export const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  // UTs
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 
  'Lakshadweep', 'Delhi', 'Puducherry', 'Ladakh', 'Jammu and Kashmir'
]

export const TOPICS = [
  { value: 'iot-esp32', label: 'IoT with ESP32' },
  { value: 'robotics-embedded', label: 'MicroPython & Hardware Control' },
  { value: 'idea-to-product', label: 'Idea to Product: Rapid Prototyping with IoT' },
  { value: 'drone-workshop', label: 'Drone Workshop' },
  { value: 'build-your-own-satellite', label: 'Build Your Own Satellite (Flagship)' }
]

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))

// Shared Zod schema for workshop booking validation (client + server)
export const bookingSchema = z.object({
  contactName: z.string().trim().min(2, 'Name is required').max(100, 'Name is too long'),
  designation: z.string().min(1, 'Please select a designation').max(50),
  collegeName: z.string().trim().min(2, 'College name is required').max(200, 'College name is too long'),
  collegeCity: z.string().trim().min(2, 'City is required').max(100, 'City is too long'),
  collegeState: z.string().refine((v) => STATES.includes(v), { message: 'State is required' }),
  officialEmail: z.string().trim().email('Invalid email address').max(254, 'Email is too long'),
  whatsappNumber: z.string().regex(/^[0-9]{10}$/, 'Must be a 10-digit number'),
  workshopTopic: z.string().refine((v) => TOPICS.some((t) => t.value === v), { message: 'Please select a topic' }),
  preferredDate: z.string().refine((val) => {
    if (!isDate(val)) return false
    const date = new Date(val)
    const minDate = new Date()
    minDate.setDate(minDate.getDate() + 14)
    minDate.setHours(0, 0, 0, 0)
    return date >= minDate
  }, { message: 'Date must be at least 14 days from today' }),
  alternateDate: z.string().optional().refine((val) => !val || isDate(val), { message: 'Invalid alternate date' }),
  expectedStudents: z.string().min(1, 'Please select expected student count').max(20),
  venue: z.enum(['On-Campus', 'Online'], { message: 'Please select a venue' }),
  additionalNotes: z.string().max(500, 'Notes must be under 500 characters').optional(),
  referralSource: z.string().min(1, 'Please let us know how you found us').max(50),
})

export type BookingFormData = z.infer<typeof bookingSchema>
